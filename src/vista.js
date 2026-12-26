// Scenery is laid out in metres along the same chainage as the train.
// Register the static streams before prepareBatches, so travelling through
// a town never submits the sections hidden beyond the fog.
const VISTA=(()=>{
  let seed=230027,clock=0;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const tau=2*Math.PI,blocks=[],roof=[],flats=[],trees=[],roofs=[];
  const box=(s,x,y,w,h,d,c,a=0)=>blocks.push([s,x,y,w,h,d,a,0,c]);
  const tree=(s,x,h)=>{
    box(s,x,h*.32,.19,h*.65,.19,0x5a4d3d);
    for(let j=0;j<3;j++)trees.push([s,x,h*.67,h*.84,h*.96,1,j*1.047+random()*.22,0,0xe9eacb]);
  };
  function instances(list,geometry,material,range){
    const o=IM(geometry,material,list.length,false,false);o.userData.range=range;
    list.forEach(([s,x,y,sx,sy,sz,a,b,c],j)=>{
      place(o,j,s,x,y,sx,sy,sz,a,b);o.setColorAt(j,C(c));
    });
    return o;
  }
  // Compact port towns, ridge villages and distant office buildings.
  for(let s=0;s<ROUTE_END;s+=25+random()*34){
    const kind=THEME.zoneAt(s)?.kind;
    for(const side of [-1,1]){
      if(inSea(s)||inRiver(s)||kind==='mountain'||side>0&&['coast','lake','cape'].includes(kind))continue;
      if(kind&&kind!=='lake'){
        if(random()<.42)continue;
        const lat=side*(58+random()*57);
        for(let i=0;i<3;i++){
          const x=lat+random()*7,z=s+i*12,h=3.4+random()*3.4;
          const shade=[0xd5c7ad,0xaca28e,0xc2bcb0][i],color=[0x37414a,0x70493c,0x525760][i];
          box(z,x,h/2,6.74,h,8.56,shade);
          for(const q of [-1,1]){
            box(z+q*4.31,x,h*.644,5.11,.899,.066,0x314347);
            box(z+q*4.32,x,h*.378,6.95,.126,.63,0x55443e);
          }
          for(const e of [-1,1]){
            box(z,x+e*3.38,h*.71,.074,.88,6.47,0x4f5659);
            roofs.push([z+e*2.25,x,h+.626,7.9,.168,4.92,0,e*.36,color]);
          }
          tree(z+5.4,x-side*4.5,5+4.2*random());
        }
      }else{
        const x=side*(94+random()*112),h=22+random()**1.65*52;
        flats.push([s,x,h/2,1+random()*.65,h/48,.74+random()*.7,random()*.26,0,0xd7d6d2]);
        box(s,x,h+1.9,9,4,7,0x8e9191);
        if(h>53){
          box(s,x,h+9,.72,14,.72,0x686569);
          box(s,x,h+16,.93,.96,.93,0xbb4939);
        }
      }
    }
  }
  // High voltage pylons along the rice fields. Two tapered uprights, short
  // porcelain strings and three curving lines per span.
  const wire=[],lattice=[];
  function segment(a,b,r,c,list=lattice){
    const v=b.clone().sub(a);
    dummy.position.lerpVectors(a,b,.5);dummy.quaternion.setFromUnitVectors(up,v.clone().normalize());
    dummy.scale.set(r,v.length(),r);dummy.updateMatrix();list.push([dummy.matrix.clone(),c]);
  }
  const up=new THREE.Vector3(0,1,0);
  const fields=THEME.Z.find(z=>z.kind==='paddy');
  for(let s=fields.a+98,i=0;s<fields.b-50;s+=133,i++){
    const x=89+7*Math.sin(i*.86),pt=(dx,h)=>P(s,x+dx,h).clone();
    for(const side of [-1,1]){
      segment(pt(side*3.7,0),pt(.67*side,28),.203,0x666868);
      for(let j=0;j<7;j++){
        const a=3.7-j*.433,b=a-.433;
        segment(pt(side*a,j*4),pt(-side*b,(j+1)*4),.125,0x6e6c65);
      }
    }
    for(const [j,h] of [18,23,27.6].entries()){
      const w=j===1?6:4.8;
      box(s,x,h,w*2,.32,.45,0x545e61);
      for(const d of [-1,1])segment(pt(0,h+1.7),pt(d*w,h),.14,0x646864);
      if(s+133>=fields.b-50)continue;
      const start=pt(w*(j===1?-1:1),h-.95),end=P(s+133,89+7*Math.sin((i+1)*.86)+w*(j===1?-1:1),h-.95).clone();
      let prev=start;
      for(let k=1;k<=9;k++){
        const a=start.clone().lerp(end,k/9);
        a.y-=3.58*Math.sin(Math.PI*k/9);segment(prev,a,.064,0x434746,wire);prev=a;
      }
    }
  }
  // Distant sailboats have individual bearings and a narrow reflected hull.
  for(const z of THEME.Z.filter(q=>['lake','coast','cape'].includes(q.kind))){
    for(let s=z.a+76;s<z.b-30;s+=111+random()*157){
      const x=109+random()*66,r=1.14+random()*.64;
      box(s,x,.86,2.47*r,.97,7*r,0xe0dccc);
      box(s,x,.4,2.52*r,.35,7.1*r,0x243c4c);
      box(s,x,1.75,2.22,1,3.4,0xa6bac0);
      box(s,x,6.1,.103,10.4,.11,0x655948);
      for(let j=0;j<2;j++){
        const h=j?7.66:9.01,k=j?-1:1;
        const a=P(s+k*.24,x,2.17).clone(),b=P(s+k*3.04*r,x+.74,2.17).clone(),c=P(s+k*.24,x,2.17+h).clone();
        roof.push(...a.toArray(),...b.toArray(),...c.toArray());
      }
    }
  }
  const sailGeometry=new THREE.BufferGeometry();
  sailGeometry.setAttribute('position',new THREE.Float32BufferAttribute(roof,3));sailGeometry.computeVertexNormals();
  add(new THREE.Mesh(sailGeometry,lam(0xfff8e4,{side:THREE.DoubleSide})));
  instances(flats,bldGeo(20,48,22),bldMats[0],Q_LOW?430:676);
  instances([...blocks,...roofs],new THREE.BoxGeometry(),lam(0xffffff),Q_LOW?340:530);
  instances(trees,leafCards.geometry,leafCards.material,Q_LOW?273:414);
  const steel=[...lattice,...wire];
  const pylons=IM(new THREE.BoxGeometry(),lam(0xffffff),steel.length,false,false);
  steel.forEach(([a,c],i)=>{pylons.setMatrixAt(i,a);pylons.setColorAt(i,C(c));});
  pylons.userData.range=Q_LOW?351:501;

  // Two rings of ridged terrain. A second, offset ridge changes the
  // occlusion of the skyline without requiring a kilometre-scale far plane.
  function mountains(n,depth,factor){
    const geo=new THREE.BufferGeometry(),v=[],idx=[],rgb=[],uv=[],m=Q_LOW?5:10;
    const lower=C(n?0x668185:0x879ca5),upper=C(n?0x617b7c:0x8ca3b1),snow=C(0xe3e6dd);
    const N=Q_LOW?768:1432;
    const crest=a=>.107+.036*Math.sin(7*a+n)+.019*Math.sin(19*a+2*n)+.009*Math.sin(36*a)+.003*Math.cos(91*a+n)+.003*Math.cos(176*a)+.0019*Math.sin(399*a)+.002*Math.cos(271*a+n);
    for(let j=0;j<=m;j++)for(let i=0;i<=N;i++){
      const a=i/N*tau,k=j/m,az=a+.026*Math.sin(a*21+k*3+n)*(1-k),e=crest(az);
      const radius=depth*(.94+.055*k+.019*Math.sin(16*a+k*2.7));
      const peak=factor*depth*e;
      const h=-10*(1-k)+k*peak;
      v.push(radius*Math.sin(a),h,-radius*Math.cos(a));
      uv.push(46*az/tau+Math.sin(az*12)*.54,h/66);
      const col=lower.clone().lerp(upper,k).multiplyScalar(.86+.15*Math.cos(az*72+k*3)+random()*.094);
      if(!n)col.lerp(snow,smooth((e*k-.124+random()*.017)*29));
      rgb.push(...col.toArray());
      if(j&&i){const p=j*(N+1)+i;idx.push(p-N-2,p-N-1,p,p-N-2,p,p-1);}
    }
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geo.setIndex(idx);
    const mat=new THREE.MeshBasicMaterial({map:n?SURFACES.grass_ground:SURFACES.gray_rocks,vertexColors:true,side:THREE.DoubleSide,fog:false,toneMapped:false});
    mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        vec3 earth=texture2D(map,vUv).rgb;
        float rock=texture2D(map,vec2(vUv.x*.33,vUv.y*.62)).r;
        diffuseColor.rgb*=.66+.64*earth.g+.27*rock;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.674,.731)*diffuse,.26*(1.-smoothstep(0.,.84,vUv.y)));
      `);
    };
    const ridge=add(new THREE.Mesh(geo,mat));ridge.frustumCulled=false;
    return ridge;
  }
  const ridges=[mountains(0,Q_LOW?414:774,1.13),mountains(1,Q_LOW?325:608,.618)];
  // A lower cumulus deck moves independently of the high cirrus layer.
  const deck=ctex(2048,256,(g,w,h)=>{
    for(let b=0;b<13;b++){
      const cx=b*w/13+random()*73,cy=171+random()*47,size=41+random()*62;
      const parts=[];
      for(let j=0;j<90;j++){
        const u=random()*2-1,r=(.085+.232*random())*size;
        parts.push([cx+u*size,cy-(1-u*u)*size*random()*.71,r]);
      }
      parts.sort((a,b)=>b[1]-a[1]);
      for(const [xx,y,r] of parts)for(const x of [xx,xx-w,xx+w]){
        if(x+r<0||x-r>w)continue;
        const grad=g.createRadialGradient(x-r*.16,y-r*.31,.07*r,x,y,r);
        grad.addColorStop(0,'#fffdf3e6');grad.addColorStop(.39,'#f5f6f5cc');
        grad.addColorStop(.75,'#bad0e374');grad.addColorStop(1,'#c1cfde00');
        g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
      }
    }
    g.globalCompositeOperation='destination-in';const fade=g.createLinearGradient(0,0,0,h);
    fade.addColorStop(.47,'#fff');fade.addColorStop(1,'#fff0');g.fillStyle=fade;g.fillRect(0,0,w,h);
  });
  const cloud=new THREE.Mesh(new THREE.SphereGeometry(Q_LOW?432:791,72,6,0,tau,1.198,.328),
    new THREE.MeshBasicMaterial({map:deck,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.BackSide}));
  cloud.renderOrder=-3;scene.add(cloud);
  // A single dynamic mesh holds all flying birds. Vertices are updated in
  // place; the wrist folds on the upstroke and the outer primaries lag.
  // Four cells of at most six birds, with up to 84 vertices per bird.
  const flockG=new THREE.BufferGeometry(),limit=4*6*84;
  const verts=new THREE.BufferAttribute(new Float32Array(limit*3),3).setUsage(THREE.DynamicDrawUsage);
  const colours=new THREE.BufferAttribute(new Float32Array(limit*3),3).setUsage(THREE.DynamicDrawUsage);
  flockG.setAttribute('position',verts);flockG.setAttribute('color',colours);
  const flock=add(new THREE.Mesh(flockG,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  flock.name='migratingBirds';flock.frustumCulled=false;
  const gull=[1.52,.59,2.61,0xf5f2de,0xb5c4cd,0x313540,0xe8983a];
  const crow=[1.02,.55,3.38,0x262933,0x393844,0x141a20,0x12141c];
  const egret=[1.47,.91,2.21,0xb9b6ac,0xf4f1db,0x757a80,0xcaa455];
  const swallow=[.39,.21,6.4,0x2b4047,0x202e41,0x19283a,0xb4683c];
  for(const b of [gull,crow,egret,swallow])for(let i=3;i<7;i++)b[i]=C(b[i]);
  let count=0,last=-1;
  function flying(s){
    if(clock-last<(Q_LOW?1/32:1/60))return;
    last=clock;count=0;
    const begin=Math.floor(s/98);
    for(let k=begin;k<=begin+3;k++){
      const base=k*98+27;
      const kind=THEME.zoneAt(base)?.kind,sea=inSea(base)||kind==='coast'||kind==='lake'||kind==='cape';
      const b=sea?gull:kind==='paddy'?egret:k%3===2?swallow:crow;
      const group=b===crow?3:b===swallow?6:5;
      const [width,len,rate,body,feathers,outer,beak]=b;
      for(let i=0;i<group;i++){
        const sign=i%2?1:-1,ph=k*5.77+i*.114;
        const f=clock*(b===swallow?.86:.42)+ph;
        const chain=base-i*1.77+13*Math.sin(f);
        const range=chain-s;
        if(range<3||range>238)continue;
        const span=width*.5;
        const x=(sea?8:3)+14*Math.cos(f)+sign*i*1.51;
        const y=(b===swallow?8.1:sea?14.2:b===egret?10:12.7)+2.16*Math.sin(.62*f)+i*.529;
        const yaw=rotY(chain)+Math.PI+f;
        const cp=Math.cos(yaw),sp=Math.sin(yaw),bank=.24*Math.cos(f)+.04*i;
        const origin=P(chain,x,y);
        const lift=(1-smooth((Math.cos(.96*clock+i*.7+k)+.33)*.96))*(b===swallow?.85:.63);
        const beat=clock*tau*rate+i*3.34+ph;
        const reach=1-.16*lift*Math.cos(beat);
        let ink=body;
        function point(dx,dy,dz){
          const xx=dx-bank*dy;
          verts.setXYZ(count,origin.x+cp*xx+sp*dz,origin.y+dy+bank*dx,origin.z-sp*xx+cp*dz);
          colours.setXYZ(count++,ink.r,ink.g,ink.b);
        }
        const tail=b===swallow?-.99:-.68;
        for(const side of [-1,1]){
          const r=side*len*.126;
          ink=body;
          point(0,len*.072,len*.57);point(r,0,0);point(0,0,-len*.494);
          point(0,len*.072,len*.57);point(0,-len*.105,0);point(r,0,0);
          point(0,-len*.105,0);point(0,0,-len*.494);point(r,0,0);
          point(0,0,-len*.27);point(r*1.74,0,len*tail);point(0,0,-len*.573);
          if(b===egret){
            point(0,0,-len*.32);point(r*.27,0,-len*.964);point(r*.43,0,-len*.42);
          }
          ink=beak;
          point(0,len*.083,len*.41);point(r*.48,0,len*.48);point(0,len*.018,len*(b===egret?.749:.607));
          const a=side*span,elbow=Math.sin(beat)*.315*lift*span;
          const wrist=elbow+(.115+Math.sin(beat-.62)*lift*.59)*span;
          const tip=wrist+(.044+Math.sin(beat-1.02)*lift*.33)*span;
          const ex=a*.388,wx=a*.729*reach,tx=a*reach;
          ink=feathers;
          point(0,0,len*.188);point(0,0,-len*.24);point(ex,elbow,len*.262);
          point(ex,elbow,len*.262);point(0,0,-len*.24);point(ex,elbow,-len*.21);
          point(ex,elbow,len*.262);point(ex,elbow,-len*.21);point(wx,wrist,len*.151);
          point(wx,wrist,len*.151);point(ex,elbow,-len*.21);point(wx,wrist,-len*.17);
          ink=outer;
          point(wx,wrist,len*.151);point(wx,wrist,-len*.17);point(tx,tip,-len*(b===swallow?.56:.22));
          if(b===crow||b===egret)for(let j=0;j<3;j++){
            point(wx,wrist,-len*.105);point(tx*(.969-.043*j),tip,-len*(.267+.054*j));point(.819*tx,wrist,-len*.193);
          }
        }
      }
    }
    flockG.setDrawRange(0,count);
    if(count)for(const a of [verts,colours]){a.updateRange.count=3*count;a.needsUpdate=true;}
  }
  const tint=[0xffffff,0xffc8a4,0x8c9dad,0x182139].map(C);
  function tick(dt){
    clock+=dt;
    const outside=!inTunnel(),dark=TOD==='night',rain=WX==='rain',sunset=TOD==='dusk';
    const color=tint[dark?3:rain?2:sunset?1:0];
    const p=camera.position,s=-p.z;
    cloud.visible=outside;flock.visible=outside&&!dark;
    cloud.position.copy(p);cloud.rotation.y=clock*(rain?.021:.0091)+s*.00017;
    cloud.material.color.copy(color);cloud.material.opacity=rain?.72:dark?.42:.84;
    for(let j=0;j<2;j++){
      const ridge=ridges[j];ridge.visible=outside;
      ridge.position.set(p.x*(j?.61:.866),0,p.z);
      ridge.rotation.y=(j?.00069:.00022)*s;
      ridge.material.color.copy(color);
      ridge.position.y=(rain?-13:0)+Math.sin(s*.00113)*3;
    }
    if(flock.visible)flying(s);
  }
  return {tick};
})();
