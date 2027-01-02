// The r128 renderer does not frustum-cull individual instances. Cache each static
// stream in route order and repack only the nearby slice every 24 metres.
const frameInterval=Q_LOW?1000/30:1000/60;
// Keep the render deadline separate from the simulation timestamp. A 32 ms
// pair of display ticks must not turn a nominal 30 Hz phone into a 20 Hz one.
function frameClock(){
  let next=0;
  return (now,previous)=>{
    if(!previous||now<previous||now-next>=frameInterval){
      next=now+frameInterval;return true;
    }
    if(now+1.8<next)return false;
    next+=frameInterval;return true;
  };
}
const dueToDraw=frameClock();

// A margin covers the displacement between crowd ticks. In inspection
// mode and when the rear mirror is active we keep the full local fleet.
const phoneView=(()=>{
  const view=new THREE.Frustum(),matrix=new THREE.Matrix4(),sphere=new THREE.Sphere();
  let enabled=false;
  function update(){
    enabled=Q_LOW&&state!=='intro'&&(camMode==='platform'||camMode==='cab'&&Math.abs(CAB.yaw)<.13);
    if(!enabled)return;
    camera.updateMatrixWorld(true);
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  }
  function road(o){
    if(!enabled)return true;
    P(o.s,o.lat,1.25,sphere.center);
    sphere.radius=(o.half||5.6)+4+Math.abs(o.s+camera.position.z)*.11;
    return view.intersectsSphere(sphere);
  }
  function person(p){
    if(!enabled)return true;
    sphere.center.set(p.x,PLAT_Y+.91,p.z);
    sphere.radius=2.7+Math.abs(p.z-camera.position.z)*.09;
    return view.intersectsSphere(sphere);
  }
  function walker(point){
    if(!enabled)return true;
    sphere.center.copy(point);sphere.center.y+=1.19;
    sphere.radius=3.6+Math.abs(point.z-camera.position.z)*.095;
    return view.intersectsSphere(sphere);
  }
  function shop(b){
    if(!enabled)return true;
    P(b.s,b.lat-1,1.04,sphere.center);sphere.radius=5;
    return view.intersectsSphere(sphere);
  }
  return {update,road,person,shop,walker};
})();
let lifeTime=1,lastMode='',lastLifePos=-1e6,lastLifeYaw=0;
function updateLife(dt){
  lifeTime+=dt;
  if(Q_LOW&&lifeTime<.048&&camMode==='cab'&&camMode===lastMode&&
     Math.abs(pos-lastLifePos)<2.2&&Math.abs(CAB.yaw-lastLifeYaw)<.16)return;
  lastLifePos=pos;lastLifeYaw=CAB.yaw;
  lastMode=camMode;phoneView.update();
  const elapsed=Math.min(.12,lifeTime);
  updateTraffic(elapsed,pos); drawPeople(elapsed); PALEO.update(); lifeTime=0;
}
const routeBatches=[];
function prepareBatches(){
  const dynamic=new Set([ballast,ballast3,gravel,shoulder,trough,clip,tiePlate,sleeper,railHead,railBody,jointBar,jointBolt,
    fence,post,beam,regArm,insul,road,curb,upole,uarm,trans,carHead,carTail,busBody,...TWINS.all,JK.cone,hdGate,hdGlass,...Object.values(JIM).flatMap(j=>[j.g,j.m])]);
  scene.traverse(m=>{
    if(!m.isInstancedMesh||!m.visible||m.count<8||dynamic.has(m)||m.userData.crowd||m.userData.dynamic)return;
    const matrices=m.instanceMatrix.array,tints=m.instanceColor?.array;
    const idx=[];
    for(let i=0;i<m.count;i++){
      const p=i*16;if(!matrices[p]&&!matrices[p+1]&&!matrices[p+2])continue;
      idx.push(i);
    }
    idx.sort((a,b)=>matrices[b*16+14]-matrices[a*16+14]);
    const range=m.userData.range||(m.geometry.attributes.position.count>150?(Q_LOW?178:255):Q_LOW?430:710);
    // Keep one compact, sorted CPU copy. The GPU only needs the largest
    // span that can be visible in either a forward or a mirror pass.
    const data=new Float32Array(16*idx.length),colors=tints?new Float32Array(3*idx.length):null;
    const windowSize=range+(Q_LOW?110:175);
    let left=0,capacity=1;
    for(let j=0;j<idx.length;j++){
      const i=idx[j];
      for(let k=0;k<16;k++)data[16*j+k]=matrices[16*i+k];
      if(colors)for(let k=0;k<3;k++)colors[3*j+k]=tints[3*i+k];
      while(data[16*left+14]-data[16*j+14]>windowSize+.001)left++;
      capacity=Math.max(capacity,j-left+1);
    }
    const attribute=n=>new THREE.InstancedBufferAttribute(new Float32Array(capacity*n),n).setUsage(THREE.DynamicDrawUsage);
    m.instanceMatrix=attribute(16);
    if(colors)m.instanceColor=attribute(3);
    m.count=0;
    // Only the heavier repeated props benefit from horizontal culling.
    // Use a sphere about the instance origin to cover off-centre geometry.
    let bounds=0;
    if(Q_LOW&&m.parent===scene&&m.geometry.attributes.position.count>=64){
      if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
      const sphere=m.geometry.boundingSphere;
      bounds=sphere.radius+sphere.center.length();
    }
    routeBatches.push({m,data,colors,range,first:-1,bounds});
  });
}
let lastSlice=-1e6,lastBehind=0,lastReverse=false;
const gazeSlice=new THREE.Vector3(),lastView=new THREE.Vector3(),where=new THREE.Vector3();
let previousLens=0;
// The railway is sorted along Z. Trim the ends of each run without
// reordering the instances or separating a transform from its colour.
function outsideStreet(data,i,r,eye,dir,tan,margin){
  const k=i*16,dx=data[k+12]-eye.x,dz=data[k+14]-eye.z;
  const ahead=dx*dir.x+dz*dir.z;
  const cross=Math.abs(dx*dir.z-dz*dir.x);
  if(ahead>0&&cross<ahead*tan+margin)return false;
  const radius=r*Math.sqrt(Math.max(
    data[k]**2+data[k+1]**2+data[k+2]**2,
    data[k+4]**2+data[k+5]**2+data[k+6]**2,
    data[k+8]**2+data[k+9]**2+data[k+10]**2));
  return ahead< -radius-margin||cross>ahead*tan+(radius+margin)*(1+tan);
}
function selectBatches(){
  const s=-camera.position.z;
  // Keep a short margin behind a forward-facing phone. Bring back the
  // rear streets before the mirror comes into view, even at a standstill.
  const behind=!Q_LOW?175:camMode!=='cab'||window.DBG_CAM||Math.abs(CAB.yaw)>.13?110:34;
  // Platform replays look down the train, away from the line ahead.
  if(Q_LOW)camera.getWorldDirection(gazeSlice);
  const reverse=Q_LOW&&camMode==='platform'&&gazeSlice.z>.89;
  const lens=camera.projectionMatrix.elements[0];
  const trim=Q_LOW&&(camMode==='platform'||behind===34)&&Math.abs(gazeSlice.y)<.45;
  const margin=trim?6:24;
  if(Math.abs(lastSlice-s)<margin&&lastBehind===behind&&lastReverse===reverse&&
     previousLens===lens&&(!Q_LOW||where.distanceToSquared(camera.position)<margin*margin&&lastView.dot(gazeSlice)>.995))return;
  previousLens=lens;lastView.copy(gazeSlice);where.copy(camera.position);
  const tan=1.23/lens+.19;
  lastReverse=reverse;
  lastSlice=s;lastBehind=behind;
  for(const batch of routeBatches){
    const {m,data,colors,range}=batch;
    let first=0,end=data.length/16;
    while(first<end){
      const mid=(first+end)>>>1;
      // The far steel profile starts strictly after the last near member.
      // Both passes use the same cached camera position, with no overlap.
      const at=-data[mid*16+14];
      if(m.userData.after?at<=s+m.userData.after:at<s-behind)first=mid+1;
      else end=mid;
    }
    const forward=reverse?Math.min(range,86):range;
    let last=first,rear=first;
    while(last<data.length/16&&-data[last*16+14]<=s+forward){
      if(-data[last*16+14]<s+33)rear=last+1;
      last++;
    }
    if(trim&&batch.bounds){
      while(first<last&&outsideStreet(data,first,batch.bounds,where,lastView,tan,margin))first++;
      while(last>first&&outsideStreet(data,last-1,batch.bounds,where,lastView,tan,margin))last--;
    }
    batch.rearCount=Math.max(0,Math.min(rear,last)-first);
    const n=last-first;
    m.visible=n>0;
    if(batch.first===first&&m.count===n)continue;
    batch.first=first;m.count=n;
    if(!n)continue;
    m.instanceMatrix.array.set(data.subarray(16*first,16*last));
    m.instanceMatrix.updateRange.count=n*16;m.instanceMatrix.needsUpdate=true;
    if(colors){
      m.instanceColor.array.set(colors.subarray(3*first,3*last));
      m.instanceColor.updateRange.count=n*3;m.instanceColor.needsUpdate=true;
    }
  }
}
const tunnelBounds=THEME.Z[2].tunnel;
function inTunnel(){return pos>tunnelBounds[0]&&pos<tunnelBounds[1];}
function updateWorld(){
  const timetable=LEGS[leg];
  if(timetable)setStationClock(serviceTime());
  if(camMode==="cab"&&!window.DBG_CAM){
    camera.projectionMatrix.elements[9]=LY.port?-.19:-.347;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  const forward=Q_LOW&&camMode==='cab'&&!window.DBG_CAM&&Math.abs(CAB.yaw)<.13;
  stationRoots.forEach((g,k)=>{
    const d=STATIONS[k].s+camera.position.z;
    g.visible=d>(forward?-48:-150)&&d<(Q_LOW?515:830);
    if(!g.visible)return;
    g.userData.fixtures.visible=d<PLAT_BACK+(Q_LOW?115:236);
    SIGNS.update(k,d,forward);
    for(const {mesh,edges} of g.userData.sections){
      let n=edges.length;
      if(forward){
        let lo=0;
        while(lo<n){
          const mid=(lo+n)>>>1;
          if(edges[mid]<camera.position.z+8)lo=mid+1;else n=mid;
        }
      }
      mesh.count=n;
    }
  });
  STATION_SHOPS.update();WAY.update();GROVE.update();RAIL.update();LINE_LIGHT.update();shadows();selectBatches();
}
let fpsStart=0,frames=0,slow=0,fast=0,thermal=0;
let frameCost=1/30,settling=0;
function tuneResolution(dt){
  if(!Q_LOW||dt<=0||dt>=.5)return;
  // Compare against the 30 Hz budget over several presents. Alternating
  // short and long compositor ticks shouldn't cause resolution thrashing.
  frameCost+=.12*(Math.min(dt,.083)-frameCost);
  if(settling>0){settling-=dt;return;}
  slow=frameCost>.040?slow+1:Math.max(0,slow-2);
  fast=frameCost<.0355?fast+dt:Math.max(0,fast-3*dt);
  if(slow<9&&fast<7)return;
  const reduce=slow>=9;
  thermal=reduce?Math.min(5,thermal+1):Math.max(0,thermal-1);
  // When fragment scaling alone is insufficient, shed tiny track hardware.
  clip.visible=!LIGHT&&thermal<2;
  jointBolt.visible=!LIGHT&&thermal<2;
  tiePlate.visible=thermal<4;
  const next=clamp(resolution+(reduce?-.16:.08),Math.min(.82,maxRatio),maxRatio);
  slow=fast=0;settling=reduce?.65:1.6;
  if(Math.abs(resolution-next)>.01){resolution=next;renderer.setPixelRatio(next);}
}
const stats=search.get('stats')==='1'?document.createElement('output'):null;
if(stats){document.body.append(stats);stats.style.cssText='position:absolute;top:14%;right:10%;z-index:4;color:#8bfaca;background:#041520d9;padding:5px;font:11px monospace;pointer-events:none';}
function samplePerformance(now){
  if(!stats)return;
  if(!fpsStart||now-fpsStart>2200){fpsStart=now;frames=0;}
  if(++frames&&now-fpsStart>=1000){
    stats.textContent=(frames*1000/(now-fpsStart)).toFixed(1)+' fps · '+glc.width+'×'+glc.height+' · '+renderer.info.render.calls+' calls';
    frames=0;fpsStart=now;
  }
}
// Opaque station hardware shares a unit box. Move fixed parts under a single
// station root so distant stations can be skipped before traversing thousands of parts.
// Static hardware only. Sort by the forward edge, including the full
// projected depth of diagonal braces. This lets the mobile cab drop passed
// furniture with a count change, without uploading vertex data each frame.
function orderFixtures(mesh){
  const data=mesh.instanceMatrix.array,colors=mesh.instanceColor?.array;
  const ends=new Float32Array(mesh.count);
  for(let i=0;i<ends.length;i++){
    const j=i*16;
    ends[i]=data[j+14]-.5*(Math.abs(data[j+2])+Math.abs(data[j+6])+Math.abs(data[j+10]));
  }
  const order=Array.from(ends.keys()).sort((a,b)=>ends[a]-ends[b]);
  const transform=data.slice(),paint=colors?.slice();
  order.forEach((n,i)=>{
    for(let k=0;k<16;k++)data[i*16+k]=transform[n*16+k];
    if(colors)for(let k=0;k<3;k++)colors[i*3+k]=paint[n*3+k];
  });
  return {mesh,edges:Float32Array.from(order,i=>ends[i])};
}
const stationSteel=FINISH.surface(lam(0xffffff),'mixed',[],[0x7a8187,0x5c636a,0x4a5a64,0x2b3036,0xb4b8bb]);
const stationRoots=stationPieces.map((list,i)=>{
  const group=new THREE.Group(),batches=new Map();
  scene.add(group);
  for(const m of list){
    if(m.parent!==scene||m.isInstancedMesh)continue;
    const geo=m.geometry?.type,mat=m.material;
    if(!m.isMesh||!m.visible||(geo!=='BoxGeometry'&&geo!=='PlaneGeometry')||Array.isArray(mat)||mat.transparent){
      group.add(m);continue;
    }
    // Repeated luminaires, signs and beams were built with separate material
    // objects. Share only equivalent opaque finishes, keeping live maps distinct.
    const solid=geo==='BoxGeometry'&&mat.isMeshLambertMaterial&&!mat.userData.dynamic&&
      !mat.map&&!mat.emissiveMap&&!mat.emissive.getHex()&&!mat.vertexColors&&mat.side===THREE.FrontSide&&
      mat.opacity===1&&!mat.alphaTest&&mat.fog&&mat.toneMapped&&mat.onBeforeCompile===THREE.Material.prototype.onBeforeCompile;
    const key=solid?'solid':[geo,mat.isMeshLambertMaterial&&!mat.userData.dynamic?
      [mat.color.getHexString(),mat.emissive.getHexString(),mat.emissiveIntensity,
       mat.map?.id,mat.emissiveMap?.id,mat.side,mat.alphaTest,mat.vertexColors,mat.fog,mat.toneMapped,
       mat.customProgramCacheKey()].join('/'):mat.uuid].join('|');
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(m);
  }
  const block=new THREE.BoxGeometry(),panel=new THREE.PlaneGeometry();
  for(const [key,pieces] of batches){
    if(pieces.length<2){group.add(...pieces);continue;}
    const plane=pieces[0].geometry.type==='PlaneGeometry';
    const im=new THREE.InstancedMesh(plane?panel:block,key==='solid'?stationSteel:pieces[0].material,pieces.length);
    im.userData.dynamic=true;
    pieces.forEach((m,i)=>{
      const d=m.geometry.parameters;
      m.scale.multiply(new THREE.Vector3(d.width,d.height,plane?1:d.depth));m.updateMatrix();
      if(key==='solid')im.setColorAt(i,m.material.color);
      im.setMatrixAt(i,m.matrix);im.castShadow||=m.castShadow;im.receiveShadow||=m.receiveShadow;
      scene.remove(m);m.geometry.dispose();
    });
    group.add(im);
  }
  // Keep the roofs and platform silhouettes but skip small signs and
  // fittings until the train approaches the near end of the station.
  const fixtures=new THREE.Group();
  for(const o of [...group.children]){
    if(!o.isMesh||o.isInstancedMesh)continue;
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
    if(o.geometry.boundingSphere.radius*o.scale.length()<5)fixtures.add(o);
  }
  group.userData.fixtures=fixtures;group.add(fixtures);
  list.length=0;group.updateMatrixWorld(true);
  const sections=group.userData.sections=[];
  group.traverse(o=>{
    if(o.isMesh)o.matrixAutoUpdate=false;
    if(Q_LOW&&o.isInstancedMesh&&o.count>20&&o.geometry.type==='BoxGeometry'&&o.geometry.parameters.depth===1)
      sections.push(orderFixtures(o));
  });
  return group;
});
const floorShade=ctex(128,128,g=>{
  const grad=g.createRadialGradient(64,64,3,64,64,64);
  grad.addColorStop(0,'#131621df');grad.addColorStop(.62,'#10161b79');grad.addColorStop(1,'#0c121d00');
  g.fillStyle=grad;g.fillRect(0,0,128,128);
});
function shadeMat(alpha){
  return new THREE.MeshBasicMaterial({map:floorShade,transparent:true,opacity:alpha,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
}
// Soft contact for stationary vehicles, without per-frame shadow maps.
{
  const occupied=PORTS.flatMap(b=>b.parked);
  const m=IM(new THREE.PlaneGeometry().rotateX(-Math.PI/2),shadeMat(.83),occupied.length,false,false);
  m.userData.range=Q_LOW?68:105;
  occupied.forEach((u,i)=>placeL(m,i,u.s,u.lat,.203,u.rot,0,0,0,1.95,1,.574));
}
const contact=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),shadeMat(.67),128);
contact.userData.dynamic=true;contact.frustumCulled=false;scene.add(contact);
const actors=scene.children.filter(o=>o.userData.lp);
// Riders in boats and farm vehicles are above the ground. Cache only
// individual animals whose root follows the terrain in the scenery pools.
const trailAnimals=[];
for(const p of T2.pools)for(const q of p.it){
  const a=q.o.children.find(c=>c.userData.lp);
  if(!a||a.position.y>.18||q.y>.32||q.bob||Math.abs(a.position.x)>.25||Math.abs(a.position.z)>.25)continue;
  const lp=a.userData.lp;
  trailAnimals.push({node:q.o,len:lp.front+lp.back,y:p.z.kind==='paddy'?.08:.09});
}
for(const q of THEME.ACT)if(q.type==='hike'){
  const lp=q.o.userData.lp;trailAnimals.push({node:q.o,len:lp.front+lp.back,y:.05});
}
function shadows(){
  if(actors.lastLength!==scene.children.length){
    actors.lastLength=scene.children.length;
    for(const a of scene.children)if(a.userData.lp&&!actors.includes(a))actors.push(a);
  }
  let i=0;
  for(const {o,height} of PALEO.residents){
    if(!o.visible||!o.parent.visible)continue;
    const q=o.userData.lp;
    dummy.position.copy(o.position);dummy.position.y=.043;
    dummy.rotation.set(-Math.PI/2,o.rotation.y,0,'YXZ');
    dummy.scale.set(height*1.05,(q.front+q.back)*1.16,1);
    dummy.updateMatrix();contact.setMatrixAt(i++,dummy.matrix);
  }
  for(const a of actors){
    if(i>=128||!a.visible||Math.abs(a.position.z-camera.position.z)>50||a.position.y>.25&&a.position.y<1.62)continue;
    const q=a.userData.lp, size=q.variant===undefined?q.front+q.back:1.03*q.k;
    dummy.position.copy(a.position);dummy.position.y+=.015;
    dummy.rotation.set(-Math.PI/2,a.rotation.y,0,'YXZ');dummy.scale.set(Math.min(1.2,size*.76),size*1.2,1);
    dummy.updateMatrix();contact.setMatrixAt(i++,dummy.matrix);
    if(i>115||q.variant===undefined||a.position.distanceToSquared(camera.position)>180)continue;
    const sn=Math.sin(a.rotation.y),cs=Math.cos(a.rotation.y),k=q.k*a.scale.x;
    for(let j=0;j<2;j++){
      const leg=q.legs[j].g;
      const x=leg.position.x*k,z=(q.seated?.38:.047-.76*Math.sin(leg.rotation.x))*k;
      dummy.position.set(a.position.x+x*cs+z*sn,a.position.y+.021,a.position.z+z*cs-x*sn);
      dummy.scale.set(.327*k,.472*k,1);dummy.updateMatrix();contact.setMatrixAt(i++,dummy.matrix);
    }
  }
  for(const {node,len,y} of trailAnimals){
    if(i>=128||!node.visible||Math.abs(node.position.z-camera.position.z)>56)continue;
    dummy.position.copy(node.position);dummy.position.y=Math.max(y,node.position.y)+.012;
    dummy.rotation.set(-Math.PI/2,node.rotation.y,0,'YXZ');
    dummy.scale.set(Math.min(1.56,len*.77),len*1.32,1);
    dummy.updateMatrix();contact.setMatrixAt(i++,dummy.matrix);
  }
  for(const b of scooters){
    if(i>=128||!MOTOR.visible(b,pos)||Math.abs(b.s-pos)>71)continue;
    P(b.s,b.lat,.084,dummy.position);
    dummy.rotation.set(-Math.PI/2,rotY(b.s),0,'YXZ');dummy.scale.set(1.25,2.773,1);
    dummy.updateMatrix();contact.setMatrixAt(i++,dummy.matrix);
  }
  for(const v of MOTOR.roadFleet){
    if(i>=128||!MOTOR.visible(v,pos)||Math.abs(v.s-pos)>88)continue;
    const model=v.jt?PM.CARS[v.jt]:null;
    P(v.s,v.lat,.079,dummy.position);
    dummy.rotation.set(-Math.PI/2,rotY(v.s),0,'YXZ');
    dummy.scale.set(model?model.w*1.83:3.84,v.half*2.871,1);
    dummy.updateMatrix();contact.setMatrixAt(i++,dummy.matrix);
  }
  contact.count=i;
  if(i){contact.instanceMatrix.updateRange.count=16*i;contact.instanceMatrix.needsUpdate=true;}
}
function plantVerges(){
  const tex=ctex(256,128,(g,w,h)=>{
    for(let i=0;i<790;i++){
      const x=rnd()*w,dy=12+rnd()*rnd()*92;
      g.fillStyle=['#30532d','#99a755','#58632b','#74903d','#baac64'][i%5];
      g.beginPath();g.moveTo(x,h);g.lineTo(x+30*(rnd()-.5),h-dy);g.lineTo(x+4,h);g.fill();
      if(i%27===0){g.fillStyle='#f5eaad';g.fillRect(x,h-dy,3,5);}
    }
  });
  const positions=[],tShade=[];
  for(let s=0;s<ROUTE_END;s+=3.5){
    if(inSea(s)||inStation(s)||inRiver(s)||nearXing(s)||s>tunnelBounds[0]&&s<tunnelBounds[1])continue;
    for(const side of [-1,1]){
      const tall=THEME.zoneAt(s)?1.1:.68;
      P(s,side<0?-3.47:15.95,.21+tall*.32,dummy.position);
      dummy.rotation.set(0,rotY(s)+Math.PI/2+.08*(rnd()-.5),0);
      dummy.scale.set(4.2,tall*(.67+rnd()*.56),1);dummy.updateMatrix();positions.push(dummy.matrix.clone());
    }
  }
  const green=new THREE.InstancedMesh(new THREE.PlaneGeometry(),new THREE.MeshLambertMaterial({map:tex,alphaTest:.52,side:THREE.DoubleSide}),positions.length);
  positions.forEach((p,i)=>green.setMatrixAt(i,p));scene.add(green);
  const shade=new THREE.InstancedMesh(new THREE.PlaneGeometry(),shadeMat(.64),trees.length);
  trees.forEach(({s,lat,k})=>{
    if(THEME.zoneAt(s)||inSea(s))return;
    P(s,lat+.56,-.011,dummy.position);dummy.rotation.set(-Math.PI/2,.18,0);dummy.scale.set(6*k,5*k,1);dummy.updateMatrix();tShade.push(dummy.matrix.clone());
  });
  tShade.forEach((p,i)=>shade.setMatrixAt(i,p));shade.count=tShade.length;scene.add(shade);
}
plantVerges();
if(LIGHT){clip.visible=false;jointBolt.visible=false;}
// Shrubs and windbreaks. One geometry for a clump plus one flat contact shade.
// The same route slice as the city keeps these below a handful of draws.
function plantWindbreaks(){
  const foot=[];
  let seed=22552;
  const r=()=>((seed=seed*16807%2147483647)/2147483647);
  function at(s,x,y,w,h,d){
    P(s,x,y,dummy.position);
    dummy.rotation.set(0,rotY(s)+r()*.52,0);
    dummy.scale.set(w,h,d);dummy.updateMatrix();return dummy.matrix.clone();
  }
  for(const z of THEME.Z){
    if(!['coast','cape','lake','mountain'].includes(z.kind))continue;
    for(let s=z.a;s<z.b;s+=3+r()*8){
      if(nearXing(s)||s>tunnelBounds[0]-30&&s<tunnelBounds[1]+24)continue;
      for(const side of [-1,1]){
        if(z.kind==='lake'&&side<0||r()<.29)continue;
        const x=side<0?-5.9-r()*5:17.9+r()*1.4;
        const size=.37+r()*.77;
        GROVE.bed(s+size,x,.074,1.86*size,size,5+Math.floor(r()*5));
        if(r()<.69)GROVE.bed(s,x+.21,.064,.95*size,.71*size,7);
        foot.push(at(s+size,x,.116,3.65*size,.012,6*size));
        if(side>0||z.kind==='mountain'||r()>.65)continue;
        const far=-47-r()*50, k=3+r()*7;
        GROVE.tree(s,far,k,k*.96);
      }
    }
  }
  const set=(geo,m,ms,colors)=>{
    const o=new THREE.InstancedMesh(geo,m,ms.length);
    ms.forEach((x,i)=>{o.setMatrixAt(i,x);if(colors)o.setColorAt(i,colors[i]);});
    scene.add(o);return o;
  };
  set(new THREE.PlaneGeometry().rotateX(-Math.PI/2),shadeMat(.63),foot).userData.range=185;

}
plantWindbreaks();
LINE_LIGHT.install();
GROVE.ready();
prepareBatches();
// Three r128 normally recalculates all subtree matrices, even for hidden trains
// and crowds. These groups are positioned explicitly before becoming visible.
scene.traverse(o=>{
  if(!o.isGroup||!o.children.length)return;
  const update=o.updateMatrixWorld;
  o.updateMatrixWorld=function(force){
    if(this.visible)update.call(this,force);
  };
});
