// Layered painted mountain silhouettes generated once per time of day.
function horizon(g,w,h,mode,rand){
  const warm=mode==='dusk';
  const x0=w*.791,y0=h*.445;
  if(warm){
    const a=g.createRadialGradient(x0,y0,2,x0,y0,220);
    a.addColorStop(0,'#fffedf');a.addColorStop(.034,'#fff5ba');a.addColorStop(.042,'#ffda91ab');a.addColorStop(.35,'#ffaf5f56');a.addColorStop(1,'#fa8e4500');
    g.fillStyle=a;g.fillRect(x0-220,y0-220,440,440);
  }
  const palette=warm?['#d19d84','#b28a78','#937576','#696073']:['#adc5d5','#92b1c1','#7897a6','#5d8089'];
  palette.forEach((col,k)=>{
    g.fillStyle=col;g.globalAlpha=.68;g.beginPath();g.moveTo(0,h/2+2);
    let fine=0;
    for(let x=0;x<=w;x++){
      const d=x*2*Math.PI/w;
      let ridge=0;
      for(let j=0;j<7;j++)ridge+=Math.sin(d*(9+k*3)*2**j+k*8+j*2.3)*(17/1.82**j);
      fine=fine*.75+(rand()-.52)*1.5;
      g.lineTo(x,h*.5-(34-7*k+ridge*.56+fine*.68+5*Math.sin(d*(3+k))));
    }
    g.lineTo(w,h/2+2);g.closePath();g.fill();
  });
  g.globalAlpha=1;
  const air=g.createLinearGradient(0,h*.456,0,h*.504);
  air.addColorStop(0,'#bed2dc00');air.addColorStop(1,warm?'#ffd59b9f':'#cedfe5b8');
  g.fillStyle=air;g.fillRect(0,h*.456,w,h*.048);
}
let seedTexture=null,oceanTexture=null;
function seedlings(){
  if(!seedTexture)seedTexture=ctex(256,256,(g,w,h)=>{
    g.fillStyle='#b6cda7';g.fillRect(0,0,w,h);
    for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=8){
      const r=.5+.5*Math.sin(2.311*x+y);
      g.fillStyle='#4c6f3e';g.fillRect(x+r,y,6,4);g.fillStyle='#95b858';g.fillRect(x+1,y-2*r,5,3);
    }
  },true);
  seedTexture.repeat.set(2.5,2.5);return seedTexture;
}
function rippleTexture(){
  if(!oceanTexture){
    oceanTexture=ctex(256,256,(g,w,h)=>{
      g.fillStyle='#b5d3dd';g.fillRect(0,0,w,h);
      for(let i=0;i<3400;i++){
        const x=rnd()*w,y=rnd()*h;g.fillStyle=i%7?'#428c9f40':'#f4ffff9f';
        g.fillRect(x,y,2+18*rnd(),.5+rnd()*1.7);
      }
    },true);
    oceanTexture.repeat.set(23,48);
  }
  return oceanTexture;
}
// ═══ themed scenery for the outer legs: coast, rice paddies, mountains with a tunnel, a hot-spring town, a lake, a cape ═══
const THEME=(()=>{ const machiya=[], KINDS=['coast','paddy','mountain','onsen','lake','cape'], Z=[];
  for(let k=3;k<9;k++) Z.push({k,kind:KINDS[k-3],a:STATIONS[k].s+70,b:STATIONS[k+1].s-PLAT_BACK-60});
  const zoneAt=s=>Z.find(z=>s>z.a&&s<z.b), V=new THREE.Vector3(), M4=new THREE.Matrix4(), ZERO=new THREE.Matrix4().makeScale(0,0,0), UP=new THREE.Vector3(0,1,0);
  const C2=h=>new THREE.Color(h).convertSRGBToLinear(), std=(c,r,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C2(c),roughness:r==null?0.85:r},o||{}));
  const flat=c=>new THREE.MeshStandardMaterial({color:C2(c),roughness:0.9,flatShading:true});
  // which side of the line each theme clears: 'both', 'right' (lake/coast side) ...
  const CLEAR={coast:'both',paddy:'both',mountain:'both',onsen:'both',lake:'right',cape:'both'};
  const keep=(x,z)=>{ const s=-z, lat=x-tx(s), zn=zoneAt(s); if(!zn) return true; if(lat>-4.4&&lat<16.6) return true; const c=CLEAR[zn.kind]; return c==='right'?lat<0:false; };
  scene.traverse(o=>{ if(o.isInstancedMesh){ let ch=false; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M4); V.setFromMatrixPosition(M4); if(!keep(V.x,V.z)){ o.setMatrixAt(i,ZERO); ch=true; } } if(ch) o.instanceMatrix.needsUpdate=true; }
    else if(o.isMesh&&o.parent===scene){ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if(o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.z)>250) return; if(!keep(o.position.x,o.position.z)) o.visible=false; } });
  const G=new THREE.Group(); scene.add(G); const unit=new THREE.BoxGeometry(1,1,1);
  const countryHouse=unit.clone(),countryUV=countryHouse.attributes.uv;
  for(let i=0;i<countryUV.count;i++)
    countryUV.setXY(i,.507+countryUV.getX(i)*.486,.509+countryUV.getY(i)*.482);
  const at=(s,lat,y)=>{ P(s,lat,y,V); return V.clone(); };
  const mtx=(s,lat,y,sx,sy,sz,ry)=>new THREE.Matrix4().compose(at(s,lat,y),new THREE.Quaternion().setFromAxisAngle(UP,rotY(s)+(ry||0)),new THREE.Vector3(sx,sy,sz));
  const inst=(geo,mat,list,shadow,colors)=>{ if(!list.length) return null; const m=new THREE.InstancedMesh(geo,mat,list.length); list.forEach((q,i)=>{ m.setMatrixAt(i,q); if(colors) m.setColorAt(i,colors[i]); }); m.castShadow=shadow!==false; m.receiveShadow=true; G.add(m); return m; };
  // Blend patches of moss, gravel and grass. The same tile is shared by all zones.
  const soil=ctex(256,256,(g,w,h)=>{
    const pixels=g.createImageData(w,h),buf=pixels.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=x*Math.PI/128,b=y*Math.PI/128,i=4*(x+y*w);
      const k=197+14*Math.sin(2*b+Math.cos(a*4))+9*Math.cos(a*2+Math.cos(b*7))+11*Math.sin(a*15+Math.sin(3*b))+40*(Math.random()-.5);
      buf[i]=k+6;buf[i+1]=k;buf[i+2]=k-9;buf[i+3]=255;
    }g.putImageData(pixels,0,0);
  },true);
  // Sample each cross section on the same curve as the beachgoers and piers.
  // Keep the outer sea parallel to the shoreline instead of bending a kilometre
  // of water through the inside of a tight curve. ATM displaces local Z.
  const ground=(z,color,l0,l1,y)=>{
    const L=z.b-z.a,mid=(z.a+z.b)/2,w=l1-l0,water=l1>800;
    const geom=new THREE.PlaneGeometry(w,L+20,water?32:8,Math.ceil((L+20)/9));
    const {position,uv}=geom.attributes;
    for(let i=0;i<position.count;i++){
      const s=mid+position.getY(i),lat=(l0+l1)/2+position.getX(i);
      const anchor=clamp(lat,-70,70),v=P(s,anchor,0,V);
      position.setXYZ(i,v.x+lat-anchor,-v.z-mid,0);
      if(!water)uv.setXY(i,uv.getX(i)*w/12,uv.getY(i)*L/12);
    }
    const g=new THREE.Mesh(geom,std(color,.95,{map:soil,polygonOffset:true,polygonOffsetFactor:-1}));
    g.rotation.x=-Math.PI/2;g.position.set(0,y||.012,-mid);
    g.receiveShadow=true;G.add(g);return g;
  };
  const R=(()=>{ let s=12345; return ()=>((s=s*16807%2147483647)/2147483647); })();
  const roofPrism=(()=>{ const g=new THREE.CylinderGeometry(0.72,0.72,1,3,1); g.rotateZ(Math.PI/2); g.rotateX(Math.PI/2); g.scale(1,0.55,1); g.translate(0,0.18,0); return g; })();
  // Break up the skyline into overlapping forested ridges.
  const hill=new THREE.SphereGeometry(1,36,16);
  {
    const {position,uv}=hill.attributes;
    for(let j=0;j<position.count;j++){
      const x=position.getX(j),z=position.getZ(j),h=position.getY(j);
      const ridge=.18*Math.sin(6*x+3.2*z)+.094*Math.cos(14*z-1.8*x)+.065*Math.sin(21*x+9*z);
      position.setY(j,h*(.82+ridge));
      uv.setXY(j,4.3*x+z*1.82,7.3*z+.54*x);
    }
    hill.computeVertexNormals();
  }
  // houses: a body and a pitched roof, as two instanced meshes
  const houses=(list,wall,roof)=>{ const B=[],Rf=[],cw=[],cr=[]; list.forEach(([s,lat,w,d,h,ry])=>{ B.push(mtx(s,lat,h/2,w,h,d,ry)); Rf.push(mtx(s,lat,h,w*1.12,h*0.55,d*1.12,ry)); cw.push(C2(wall[Math.floor(R()*wall.length)])); cr.push(C2(roof[Math.floor(R()*roof.length)])); });
    inst(countryHouse,new THREE.MeshStandardMaterial({map:SURFACES.streets,roughness:0.85}),B,true,cw); inst(roofPrism,new THREE.MeshStandardMaterial({roughness:0.7,flatShading:true}),Rf,true,cr); };
  function crown(matrices,s,x,h,w){
    for(let j=0;j<3;j++)matrices.push(mtx(s,x,h*.65,w,h*.92,1,j*1.047+s%1));
  }
  const forest=(z,l0,l1,step,hmin,hmax)=>{
    const T=[],K=[];
    for(let s=z.a;s<z.b;s+=step)for(let lat=l0;lat<l1;lat+=step){
      const ss=s+(R()-.5)*step,ll=lat+(R()-.5)*step,h=hmin+R()*(hmax-hmin);
      crown(K,ss,ll,h,h*.739);T.push(mtx(ss,ll,h*.24,.214,h*.48,.214));
    }
    inst(leafCards.geometry,leafCards.material.clone(),K,false).userData.range=Q_LOW?275:475;
    inst(new THREE.CylinderGeometry(.52,1,1,6),flat('#5a3e28'),T,false);
  };
  const hills=(z,side,col,big)=>{ const H=[]; for(let s=z.a-60;s<z.b+60;s+=big*0.9){ const lat=side*(big*1.5+R()*big*0.6); H.push(mtx(s,lat,-big*0.18,big*(0.6+R()*0.4),big*(0.3+R()*0.22),big*(0.6+R()*0.35))); } const m=inst(hill,lam(0xffffff,{color:C2(col),map:soil}),H,false);m.userData.range=Q_LOW?535:824; };
  const water=(z,l0,l1,col)=>{ const g=ground(z,col,l0,l1,0.18); g.material=new THREE.MeshStandardMaterial({map:rippleTexture(),color:C2(col).multiplyScalar(0.92),roughness:0.55,metalness:0.0,envMapIntensity:0.25,polygonOffset:true,polygonOffsetFactor:-2}); ATM.water(g.material);return g; };
  const sprites=[];
  Z.forEach(z=>{ const L=z.b-z.a;
    if(z.kind==='coast'){ ground(z,'#ffedbc',16.6,30.6,.035); water(z,30,900,'#1c5a7a'); ground(z,'#7a9a52',-400,-4.4);
      const wall=[]; for(let s=z.a;s<z.b;s+=8) wall.push(mtx(s,18.2,0.6,1.0,1.0,8.2)); inst(unit,std('#b8b4aa',0.95),wall);
      // The palms below own this strip. Preserve the seeded positions of the houses.
      for(let s=z.a;s<z.b;s+=14+R()*10)R();
      const hs=[]; for(let s=z.a+40;s<z.b-40;s+=38+R()*30) hs.push([s,-30-R()*40,6+R()*3,5+R()*2,3.2+R()*1.2,R()*0.3]); houses(hs,['#c8b89a','#a89878','#d8d0c0'],['#3a4a5a','#5a3a2a','#2a3a4a']);
      const boats=[]; for(let i=0;i<5;i++) boats.push(mtx(z.a+R()*L,60+R()*300,0.5,3,1.2,8,R()*3)); inst(unit,std('#f2f0ea',0.6),boats); }
    if(z.kind==='paddy'){ ground(z,'#6f8f48',-500,500,0.008);
      const P2=[], cols=[]; for(let s=z.a;s<z.b;s+=22) for(const side of [-1,1]) for(let j=0;j<10;j++){ const lat=side>0?28+j*22:-16-j*22; P2.push(mtx(s+11,lat-side*0,0.05,20,0.06,20)); cols.push(C2(['#9ec4cc','#a8ccd0','#7fae6a','#94bcc4'][Math.floor(R()*4)])); }
      inst(unit,new THREE.MeshStandardMaterial({map:seedlings(),roughness:0.69,metalness:0,envMapIntensity:.26}),P2,false,cols);
      const ridge=[]; for(let s=z.a;s<z.b;s+=22) for(const side of [-1,1]) for(let j=0;j<11;j++){ const lat=side>0?17+j*22:-5-j*22; ridge.push(mtx(s,lat,0.14,0.9,0.3,22)); ridge.push(mtx(s+11,lat+side*11,0.14,22,0.3,0.9)); } inst(unit,std('#5f8a3e',0.95),ridge,false);
      const fh=[]; for(let s=z.a+60;s<z.b-60;s+=160+R()*120){ const side=R()<0.5?-1:1; fh.push([s,side*(60+R()*120),9,7,3.6,R()]); } houses(fh,['#e8e0d0','#d8ccb4'],['#2a2c30','#3a3c40']);
      hills(z,-1,'#5a7a5a',140); hills(z,1,'#5f7f5c',150); }
    if(z.kind==='mountain'){ ground(z,'#4e6a3a',-600,600,0.008); hills(z,-1,'#3e5e36',70); hills(z,1,'#42623a',80); forest(z,-60,-8,9,6,12); forest(z,22,70,9,6,12);
      // a tunnel through the middle third
      let ta=z.a+L*0.4, best=1e9; for(let s0=z.a+260;s0<z.b-420;s0+=10){ const c=Math.abs(rotY(s0+300)-rotY(s0-200))+Math.abs(rotY(s0+120)-rotY(s0-200)); if(c<best){ best=c; ta=s0; } }
const tb=ta+300; z.tunnel=[ta,tb]; }
    if(z.kind==='onsen'){ ground(z,'#7a6e5a',-300,300,0.008); hills(z,-1,'#3e5e36',90); hills(z,1,'#42623a',95);
      const bathS=z.a+L*0.55; const mh=machiya; for(let s=z.a+20;s<z.b-20;s+=11+R()*4) for(const side of [-1,1]){ if(nearXing(s)||side<0&&Math.abs(s-bathS)<24)continue; mh.push([s,side>0?25.17+R()*.33:-14.48-R()*.33,9,8,6.4+R()*1.6,0]); }
      houses(mh,['#6a4a32','#5a3e2a','#7a5a3a'],['#2a2c30','#34363a']);
      const ln=[]; mh.forEach(([s,lat])=>{ if(R()<0.6){ ln.push(mtx(s-1.66,lat>0?lat-4.86:lat+4.86,2.46,.122,.168,.122)); } }); inst(new THREE.SphereGeometry(1,10,8),new THREE.MeshStandardMaterial({color:C2('#e83a2a'),emissive:C2('#c82010'),emissiveIntensity:0.9}),ln,false);
      const ts=z.a+L*0.3, tor=[mtx(ts,-9,4.5,0.6,9,0.6),mtx(ts,21,4.5,0.6,9,0.6),mtx(ts,6,9.3,36,0.8,1.1),mtx(ts,6,8.2,32,0.5,0.7)]; inst(unit,std('#c8301e',0.6),tor);
      for(let i=0;i<14;i++){ const s=z.a+R()*L, lat=(R()<0.5?-1:1)*(20+R()*40); P(s,lat,3,V); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,opacity:0.35,depthWrite:false})); sp.position.copy(V); sp.scale.set(8,10,1); G.add(sp); sprites.push({sp,y0:V.y,ph:R()*6}); } }
    if(z.kind==='lake'){ ground(z,'#91b465',16.6,26.5,.035); water(z,26,1200,'#2a6a7a'); hills(z,1,'#496c5a',144);
      const pier=[]; for(let i=0;i<4;i++){ const s=z.a+L*(0.2+i*0.2); pier.push(mtx(s,34,0.4,3,0.3,24,Math.PI/2)); } inst(unit,std('#8a6a4a',0.8),pier);
      const sw=[]; for(let i=0;i<8;i++) sw.push(mtx(z.a+R()*L,45+R()*200,0.6,1.6,1.2,2.4,R()*6)); inst(new THREE.SphereGeometry(1,10,8),std('#f4f4f2',0.6),sw);
      const tr=[]; for(let s=z.a;s<z.b;s+=70+R()*60) crown(tr,s,20+R()*4,6.2,5.6); inst(leafCards.geometry,leafCards.material.clone(),tr,false); }
    if(z.kind==='cape'){
      const lawn=ground(z,'#86a65a',-400,70);
      const lawnUV=lawn.geometry.attributes.uv;
      for(let j=0;j<lawnUV.count;j++)lawnUV.setXY(j,lawnUV.getX(j)*2.4/380,lawnUV.getY(j)*12/(ROUTE_END+2200));
      lawn.material.map=SURFACES.grass_ground;lawn.material.color.copy(C(0xc8d49a));
      water(z,70,1200,'#1a5a7a'); hills(z,-1,'#6a8a52',120);
      const cl=[]; for(let s=z.a;s<z.b;s+=16) cl.push(mtx(s,72,-3,10,8,17)); inst(unit,flat('#9a8a72'),cl,false); }
  });
  // ── animal scenes: surfers on the swell, tractors in the paddies, hikers, a hot-spring bath, anglers and swan boats ──
  const ACT=[]; const zk=k=>Z.find(z=>z.kind===k);
  const animal=(kind,sc)=>{ const o=LP.build(kind,{scale:sc||1}); o.userData.wild=true; G.add(o); return o; };
  { const z=zk('coast'), L=z.b-z.a;
    // waves: white foam lines rolling in toward the beach, with surfers riding the crest
    for(let i=0;i<14;i++){ const s=z.a+50+i*(L-100)/14+(R()-0.5)*30, len=55+R()*55, w=new THREE.Group(); G.add(w);
      ATM.breaker(w,len);
      const surf=[];
      for(let k=0;k<(i%3?1:2);k++){
        const rider=SURF.make(i,k);w.add(rider);surf.push(rider);
      }
      ACT.push({type:'wave',w,s,len,ph:R(),surf}); }
    // shore break: a ribbon of tumbling foam along the waterline, and scattered whitecaps further out
    for(let s0=z.a;s0<z.b;s0+=60){ const m=new THREE.Mesh(new THREE.PlaneGeometry(60,3.8).rotateZ(Math.PI/2).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:ATM.foam,depthWrite:false,transparent:true,opacity:.86})); G.add(m); ACT.push({type:'swash',m,s:s0+30,ph:R()*6}); }
    { const wc=[]; for(let i=0;i<90;i++) wc.push(mtx(z.a+R()*L,40+R()*220,0.22,1.5+R()*3,0.05,0.5+R()*1.2,(R()-0.5)*0.4)); inst(unit,new THREE.MeshStandardMaterial({color:0xf4f8fa,roughness:0.7}),wc,false); }
    // the beach: parasols, towels, and sunbathers
    const par=[], pole=[], tow=[], tc=[];
    for(let i=0;i<20;i++){ const s=z.a+40+R()*(L-80), lat=21+R()*7; par.push(mtx(s,lat,2.3,1.6,0.6,1.6)); pole.push(mtx(s,lat,1.15,0.05,2.3,0.05)); tow.push(mtx(s+1.5,lat+0.6,0.04,1.0,0.04,1.9,R())); tc.push(C2(['#e85a4a','#3a8ae0','#f2c21a','#2aa87a'][i%4]));
      { const a=animal(['bear','panda','rabbit','dog','cat','penguin','shiba','fox'][i%8],0.65); P(s+1.5,lat+0.6,0.05,a.position); a.rotation.y=rotY(s)+R()*6; } }
    inst(new THREE.ConeGeometry(1,1,10),new THREE.MeshStandardMaterial({roughness:0.6}),par,true,tc); inst(new THREE.CylinderGeometry(1,1,1,6),std('#e8e8e4',0.4),pole); inst(unit,new THREE.MeshStandardMaterial({roughness:0.8}),tow,false,tc); }
  { const z=zk('paddy'), L=z.b-z.a;
    // tractors driven by bears and pandas, and a fox walking behind a hand tiller
    for(let i=0;i<7;i++){ const g=new THREE.Group(); G.add(g); const body=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.0,2.4),std('#d83a2a',0.5)); body.position.set(0,1.2,0.3); g.add(body);
      const hood=new THREE.Mesh(new THREE.BoxGeometry(1.0,0.8,1.4),std('#d83a2a',0.5)); hood.position.set(0,1.1,1.6); g.add(hood); const st=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.9,0.06),std('#2a2a2a',0.5)); st.position.set(0.3,1.9,1.6); g.add(st);
      for(const [x,z2,r] of [[-0.85,-0.4,0.8],[0.85,-0.4,0.8],[-0.7,1.7,0.45],[0.7,1.7,0.45]]){ const wh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.45,14),std('#1a1a1a',0.8)); wh.rotation.z=Math.PI/2; wh.position.set(x,r,z2); g.add(wh); }
      const drv=animal(i%2?'panda':'bear',0.62); drv.position.set(0,1.55,-0.2); g.add(drv); LP.pose(drv,'stand',0);
      g.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); ACT.push({type:'tractor',g,s:z.a+120+i*(L-240)/7,lat:(i%2?1:-1)*(28+R()*30),ph:R()*6}); }
    for(let i=0;i<6;i++){ const g=new THREE.Group(); G.add(g); const eng=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.5,0.8),std('#2a7ac8',0.5)); eng.position.y=0.7; g.add(eng);
      const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,0.7,12),std('#1a1a1a',0.8)); wh.rotation.z=Math.PI/2; wh.position.set(0,0.35,0.2); g.add(wh);
      for(const x of [-0.25,0.25]){ const h=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.05,1.3),std('#8a8e94',0.4,{metalness:0.6})); h.position.set(x,1.0,-0.8); h.rotation.x=-0.35; g.add(h); }
      const f=animal(['fox','shiba','wolf','dog','cat','rabbit'][i],0.7); f.position.set(0,0,-1.9); g.add(f); g.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); ACT.push({type:'tiller',g,f,s:z.a+200+i*(L-300)/6,lat:(i%2?-1:1)*(18+R()*24),ph:R()*6}); }
    for(let i=0;i<10;i++){ const s=z.a+60+R()*(L-120), lat=(R()<0.5?-1:1)*(14+R()*36), a=animal(['rabbit','cat','shiba','panda','fox','dog','penguin','bear'][i%8],0.7); P(s,lat,0.04,a.position); a.rotation.y=rotY(s)+R()*6;
      const hat=new THREE.Mesh(new THREE.ConeGeometry(Math.min(.39,LP.HEIGHT[a.userData.lp.kind]*.27),.14,14),std('#d8b860')); a.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(a); hat.position.set(a.position.x,bb.max.y+0.06,a.position.z); hat.position.x+=Math.sin(a.rotation.y)*a.userData.lp.front*.7;hat.position.z+=Math.cos(a.rotation.y)*a.userData.lp.front*.7;G.add(hat); }
    for(let i=0;i<5;i++){ const s=z.a+R()*L, lat=(R()<0.5?-1:1)*(12+R()*40); const c=new THREE.Group(); P(s,lat,0,c.position); G.add(c);
      const p1=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.2,6),std('#7a5a3a')); p1.position.y=1.1; c.add(p1); const p2=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,1.6,6),std('#7a5a3a')); p2.rotation.z=Math.PI/2; p2.position.y=1.7; c.add(p2);
      const hd=new THREE.Mesh(new THREE.SphereGeometry(0.28,10,8),std('#f2ead8')); hd.position.y=2.25; c.add(hd); const hat=new THREE.Mesh(new THREE.ConeGeometry(0.5,0.3,12),std('#d8b860')); hat.position.y=2.55; c.add(hat); } }
  { const z=zk('mountain'), L=z.b-z.a, trail=[]; for(let s=z.a;s<z.b;s+=6) trail.push(mtx(s,-13,0.03,1.6,0.04,6.2)); inst(unit,std('#9a8664',0.95),trail,false);
    for(let gp=0;gp<6;gp++){ const s0=z.a+R()*L, sp=(R()<0.5?1:-1)*(0.9+R()*0.4); const n=gp<4?3:2; for(let i=0;i<n;i++){ const a=animal(['deer','bear','fox','wolf','rabbit','panda','shiba','dog'][(gp*3+i)%8],1); ACT.push({type:'hike',o:a,s:s0-i*2.6*Math.sign(sp),sp}); } } }
  { const z=zk('onsen'), L=z.b-z.a, s0=z.a+L*0.55, c=at(s0,-30,0);
    const pool=new THREE.Mesh(new THREE.CylinderGeometry(7,7,0.3,24),new THREE.MeshStandardMaterial({color:C2('#7ab8c0'),roughness:0.15})); pool.position.set(c.x,0.35,c.z); G.add(pool);
    const rk=[]; for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; rk.push(new THREE.Matrix4().compose(new THREE.Vector3(c.x+Math.cos(a)*7.4,0.45,c.z+Math.sin(a)*7.4),new THREE.Quaternion(),new THREE.Vector3(1.1,0.8,1.0))); } inst(new THREE.IcosahedronGeometry(1,0),flat('#6a6660'),rk);
    ['bear','panda','rabbit','penguin','shiba','cat','fox','dog','wolf'].forEach((k,i)=>{ const a=animal(k,0.95), ang=i/9*Math.PI*2; a.position.set(c.x+Math.cos(ang)*4,Math.max(.05,.56-LP.HEIGHT[k]*.55),c.z+Math.sin(ang)*4); a.rotation.y=-ang-Math.PI/2;
      const tw=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.08,0.3),std('#ffffff',0.8)); a.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(a); tw.position.set(a.position.x-Math.cos(ang)*a.userData.lp.front*.7,bb.max.y+0.01,a.position.z-Math.sin(ang)*a.userData.lp.front*.7); G.add(tw); });
    for(let i=0;i<6;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,opacity:0.4,depthWrite:false})); sp.position.set(c.x+(R()-0.5)*8,1.5,c.z+(R()-0.5)*8); sp.scale.set(5,6,1); G.add(sp); sprites.push({sp,y0:1.2,ph:R()*6}); } }
  { const z=zk('lake'), L=z.b-z.a;
    // A single local frame keeps a visitor, line and rod stand together.
    // Each pair stands inside the edge posts and faces clear water.
    for(let j=1;j<=4;j++)for(const sd of [-1,1]){
      const s=z.a+L*j/5+sd*.71,g=new THREE.Group();
      P(s,sd<0?43.31:39.7,.594,g.position);g.rotation.y=rotY(s)+Math.PI/2+(sd<0?-.31:.93);G.add(g);
      const angler=LP.build(['fox','bear','shiba','dog','panda','wolf','rabbit','penguin'][2*j-(sd<0?2:1)],{scale:.91});
      g.add(angler);LP.pose(angler,'stand',.22);
      const strut=(x,y,d,r,h,c,a=0)=>{
        const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.76,r,h,7),lam(c));
        o.position.set(x,y,d);o.rotation.x=a;g.add(o);
      };
      strut(.31,.366,.592,.032,.736,0x6a5c43);
      strut(.31,.761,.592,.063,.131,0xaa5023);
      strut(.31,1.246,1.324,.022,3.47,0x332826,.987);
      strut(.31,.588,.334,.039,.684,0x975b32,.987);
      strut(.31,.907,2.764,.004,2.602,0xd8e3e5);
      strut(-.48,.154,.611,.177,.304,j%2?0xf4dcca:0x569bb0);
      ACT.push({type:'fishing',g,s});
    }
    for(let i=0;i<12;i++){ const g=new THREE.Group(); G.add(g); const hull=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),std('#f4f4f2',0.5)); hull.scale.set(1.2,0.7,2); hull.position.y=0.5; g.add(hull);
      const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.25,1.6,8),std('#f4f4f2',0.5)); neck.position.set(0,1.4,1.5); neck.rotation.x=-0.25; g.add(neck); const beak=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.4,8),std('#f2a020',0.5)); beak.rotation.x=Math.PI/2; beak.position.set(0,2.1,1.85); g.add(beak);
      const a=animal(['rabbit','panda','penguin','cat','shiba','fox'][i%6],0.6); a.position.set(0,0.9,-0.3); g.add(a); ACT.push({type:'boat',g,s:z.a+R()*L,lat:45+R()*120,ph:R()*6}); } }
  function act(t,dt){ ACT.forEach(q=>{
    if(q.type==='wave')SURF.wave(q,t);
    if(q.type==='swash'){ const u=Math.sin(t*0.9+q.ph); P(q.s,31.2+u*1.4,0.28,q.m.position); q.m.rotation.y=rotY(q.s); q.m.scale.x=0.7+0.5*(u*0.5+0.5); q.m.material.opacity=0.55+0.35*(0.5-0.5*u); }
    if(q.type==='tractor'){ const u=Math.sin(t*0.08+q.ph), s=q.s+u*45; P(s,q.lat,0,q.g.position); q.g.rotation.y=rotY(s)+(Math.cos(t*0.08+q.ph)>0?Math.PI:0); }
    if(q.type==='tiller'){ const u=Math.sin(t*0.06+q.ph), s=q.s+u*20; P(s,q.lat,0,q.g.position); q.g.rotation.y=rotY(s)+(Math.cos(t*0.06+q.ph)>0?Math.PI:0); LP.pose(q.f,'walk',(t*0.9)%1); }
    if(q.type==='hike'){ q.s+=q.sp*dt; const route=zk('mountain');if(q.s>route.b)q.s=route.a;else if(q.s<route.a)q.s=route.b; P(q.s,-13,0.05,q.o.position); q.o.rotation.y=rotY(q.s)+(q.sp>0?Math.PI:0); LP.pose(q.o,'walk',(t*0.8)%1); }
    if(q.type==='boat'){ const s=q.s+Math.sin(t*0.03+q.ph)*30; P(s,q.lat,0.2,q.g.position); q.g.position.y=0.2+Math.sin(t*1.2+q.ph)*0.08; q.g.rotation.y=rotY(s)+(Math.cos(t*0.03+q.ph)>0?0:Math.PI); } }); }
  // the lighthouse at the end of the line
  { const s=STATIONS[9].s-60; P(s,48,0,V); const lh=new THREE.Group(); lh.position.copy(V); G.add(lh); const lw=std('#f4f2ec',0.6), lr=std('#c83a32',0.6);
    for(let k=0;k<6;k++){ const t=new THREE.Mesh(new THREE.CylinderGeometry(2.2-k*0.15,2.35-k*0.15,3,14),k%2?lr:lw); t.position.y=1.5+k*3; t.castShadow=true; lh.add(t); }
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,1.8,12),new THREE.MeshStandardMaterial({color:0xfff4c0,emissive:0xffe080,emissiveIntensity:0.9})); lamp.position.y=19; lh.add(lamp);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(1.8,1.8,12),lr); cap.position.y=20.8; lh.add(cap); }
  // keep street traffic out of the mountains, the paddies' far side, and off the water
  const killTraffic=s=>{ const zn=zoneAt(s); return zn&&(zn.kind==='onsen'||zn.kind==='paddy'||zn.kind==='mountain'||zn.kind==='coast'||zn.kind==='lake'||zn.kind==='cape'); };
  let lastT=0; function update(t){ const dt=Math.min(0.1,Math.max(0,t-lastT)); lastT=t; sprites.forEach(q=>{ q.sp.position.y=q.y0+((t*0.6+q.ph)%4); q.sp.material.opacity=0.35*(1-((t*0.6+q.ph)%4)/4); }); act(t,dt); }
  return {Z,zoneAt,update,killTraffic,ACT,machiya}; })();
{ const ut4=updateTraffic; updateTraffic=function(dt,p){ ut4(dt,p); THEME.update(performance.now()/1000); }; }
// GROUNDFIX: the base ground is one 19 km quad; subdivide it so its depth stays precise at the driver's low angle
{ const p=ground.geometry.parameters; ground.geometry.dispose(); ground.geometry=new THREE.PlaneGeometry(p.width,p.height,8,120); }
// ═══ THEME2: busy crowds — pooled animals ride a window around the train, so every scenic spot is always full ═══
const T2=(()=>{ const Z=k=>THEME.Z.find(z=>z.kind===k), UP=new THREE.Vector3(0,1,0), V=new THREE.Vector3(), M4=new THREE.Matrix4(), ZERO=new THREE.Matrix4().makeScale(0,0,0);
  const C2=h=>new THREE.Color(h).convertSRGBToLinear(), std=(c,r)=>new THREE.MeshStandardMaterial({color:C2(c),roughness:r==null?0.8:r}), flat=c=>new THREE.MeshStandardMaterial({color:C2(c),roughness:0.9,flatShading:true});
  const G=new THREE.Group(); scene.add(G); const unit=new THREE.BoxGeometry(1,1,1);
  const H=(a,b)=>{ const x=Math.sin(a*127.1+b*311.7)*43758.5453; return x-Math.floor(x); };
  const R=(()=>{ let s=777; return ()=>((s=s*16807%2147483647)/2147483647); })(), pk=a=>a[Math.floor(R()*a.length)];
  const mtx=(s,l,y,sx,sy,sz,ry,rx,rz)=>new THREE.Matrix4().compose(P(s,l,y,new THREE.Vector3()),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,rotY(s)+(ry||0),rz||0,'YXZ')),new THREE.Vector3(sx,sy,sz));
  const inst=(geo,mat,list,cols,shadow)=>{ if(!list.length) return; const m=new THREE.InstancedMesh(geo,mat,list.length); list.forEach((q,i)=>{ m.setMatrixAt(i,q); if(cols) m.setColorAt(i,cols[i]); }); m.castShadow=shadow!==false; m.receiveShadow=true; G.add(m); };
  // clear old instanced scenery inside a zone between two lateral offsets (used for pines on the beach road and trees on the hiking trail)
  const clear=(z,l0,l1,ymin)=>scene.traverse(o=>{ if(!o.isInstancedMesh||o.parent===G) return; let ch=false; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M4); V.setFromMatrixPosition(M4); const s=-V.z, lat=V.x-tx(s); if(s>z.a-5&&s<z.b+5&&lat>l0&&lat<l1&&V.y>ymin){ o.setMatrixAt(i,ZERO); ch=true; } } if(ch) o.instanceMatrix.needsUpdate=true; });
  // ── animal helpers ──
  const BEACH=['shiba','dog','cat','rabbit','fox','bear','panda','penguin','lion','tiger','zebra','giraffe','elephant','kangaroo','horse','deer','hippo','wolf'];
  const settle=o=>{ o.updateMatrixWorld(true); const b=new THREE.Box3().setFromObject(o); o.position.y-=b.min.y; return b; };
  const topOf=o=>{ o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o).max.y; };
  const HAT={straw:[new THREE.ConeGeometry(0.42,0.2,10),std('#d8b860')],cap:[new THREE.CylinderGeometry(0.2,0.22,0.14,10),null],towel:[new THREE.BoxGeometry(0.42,0.08,0.3),std('#ffffff')],sun:[new THREE.CylinderGeometry(0.26,0.4,0.12,10),std('#f4ead0')]};
  const capM=['#e85a4a','#3a8ae0','#f2c21a','#2aa87a','#ffffff'].map(c=>std(c,0.6));
  const hat=(g,a,kind)=>{ const [geo,m]=HAT[kind]; const h=new THREE.Mesh(geo,m||pk(capM)); h.scale.setScalar(clamp(LP.HEIGHT[a.userData.lp.kind]*.72,.42,1.35)); h.position.set(a.position.x,topOf(a)+0.025,a.position.z); g.add(h); return h; };
  const pools=[]; const pool=(zk,W,back)=>{ const p={z:Z(zk),W,back,it:[]}; pools.push(p); return p; };
  // one pooled item: a group (animal + props) placed at window offset u along the zone, lateral lat; sp>0 walks forward
  const add=(p,o,u,lat,opt)=>{ if(Q_LOW&&((p.serial=(p.serial||0)+1)%3!==1))return; o.visible=false; G.add(o); o.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); p.it.push(Object.assign({o,u,lat,y:0,sp:0,ry:R()*6.28,bob:0,ph:R()*6,wf:0.9},opt)); };
  const animal=(kind,sc,mode)=>{ const g=new THREE.Group(), a=LP.build(kind,{scale:sc||1}); g.add(a); if(mode) LP.pose(a,mode,0); return [g,a]; };

  // ═══ COAST: a Waikiki-style beach — rows of parasols, sunbathers, swimmers, paddle-boarders, beach walkers, palms and hotel towers ═══
  { const z=Z('coast'), L=z.b-z.a, D=8, K=45, W=D*K, ROW=[20.6,23.8,27.0];
    const cell=(k,r)=>({ds:(H(k,r)-0.5)*3.4, dl:(H(k,r+3)-0.5)*1.0, on:H(k,r+7)>0.16});
    const pal=['#e8402e','#1e7ae0','#f2c21a','#14a87a','#ff5a8a','#f4f4f0','#ff8a1a','#e8402e'];
    const par=[],pc=[],pole=[],tow=[],tc=[],bd=[],bc=[],cool=[];
    for(let c=0;c*D<L;c++){ const k=c%K; for(let r=0;r<3;r++){ const q=cell(k,r); if(!q.on) continue; const s=z.a+c*D+q.ds, lat=ROW[r]+q.dl, col=C2(pal[Math.floor(H(k,r+13)*pal.length)]);
        par.push(mtx(s,lat,2.45,1.5,0.5,1.5,0,0,(H(k,r+5)-0.5)*0.3)); pc.push(col); pole.push(mtx(s,lat,1.15,0.05,2.3,0.05));
        tow.push(mtx(s+1.3,lat+0.3,0.03,0.95,0.04,2.0,H(k,r+9)*0.6)); tc.push(C2(pal[Math.floor(H(k,r+17)*pal.length)]));
        if(H(k,r+21)<0.28){ bd.push(mtx(s-1.2,lat-0.8,1.05,0.28,1.1,0.05,H(k,r)*3)); bc.push(col); }
        if(H(k,r+25)<0.3) cool.push(mtx(s+0.4,lat-1.0,0.22,0.55,0.42,0.38,H(k,r)*3)); } }
    inst(new THREE.ConeGeometry(1,1,10),new THREE.MeshStandardMaterial({roughness:0.6}),par,pc); inst(new THREE.CylinderGeometry(1,1,1,6),std('#e8e8e4',0.4),pole);
    inst(unit,new THREE.MeshStandardMaterial({roughness:0.8}),tow,tc,false); inst(new THREE.SphereGeometry(1,10,6),new THREE.MeshStandardMaterial({roughness:0.4}),bd,bc); inst(unit,std('#3a8ae0',0.5),cool);
    // palms: on the beach edge and replacing the pines along the shore road
    clear(z,-24,-6,0.5); const pt=[],pf=[]; const palm=(s,lat,h,lean)=>{ const o=new THREE.Object3D(); P(s,lat,0,o.position); o.rotation.set(0,rotY(s)+R()*6,lean); o.updateMatrixWorld(true);
        const tr=new THREE.Object3D(); o.add(tr); tr.position.y=h/2; tr.scale.set(0.22,h,0.22); tr.updateMatrixWorld(true); pt.push(tr.matrixWorld.clone());
        for(let i=0;i<7;i++){ const f=new THREE.Object3D(); o.add(f); f.position.y=h; f.rotation.set(0,i/7*6.28+R()*0.4,0); const ff=new THREE.Object3D(); f.add(ff); ff.rotation.x=-.12+R()*.62; ff.position.set(0,0,0); const fx=new THREE.Object3D(); ff.add(fx); fx.position.z=1.52; fx.scale.set(.86,1,3.04); o.updateMatrixWorld(true); pf.push(fx.matrixWorld.clone()); } };
    for(let s=z.a+10;s<z.b;s+=20+R()*14) palm(s,18.9+R()*0.4,6+R()*3,(R()-0.3)*0.25);
    for(let s=z.a;s<z.b;s+=11+R()*9) palm(s,-7-R()*16,6.5+R()*4,(R()-0.5)*0.2);
    const trunk=ctex(64,256,(g,w,h)=>{
      g.fillStyle='#80654d';g.fillRect(0,0,w,h);
      for(let j=0;j<32;j++){
        g.fillStyle=j%3?'#463627':'#574336';g.fillRect(0,j*8,w,2);
        g.fillStyle='#b4996f';g.fillRect(0,j*8+2,w,1);
        g.fillStyle='#665140';g.fillRect(43*j%59,j*8,7,5);
      }
    });
    inst(new THREE.CylinderGeometry(.66,1,1,9),lam(0xffffff,{map:trunk}),pt); {
      const blade=new THREE.PlaneGeometry(1,1,2,8);
      const a=blade.attributes.position;
      for(let i=0;i<a.count;i++){
        const z=a.getY(i),u=z+.5,x=a.getX(i);
        a.setXYZ(i,x*(.04+Math.sin(u*Math.PI)**.72),.65*Math.sin(3.9*u)-.23*Math.abs(x),z);
      }
      blade.computeVertexNormals();
      const frond=ctex(128,256,(g,w,h)=>{
        for(const sign of [-1,1])for(let n=0;n<48;n++){
          const y=254-n*5.26,bend=Math.sin(n*28.174),tip=sign*(54+bend*9);
          g.fillStyle=['#608838','#3f672d','#567831','#849e40','#4c7625'][n%5];
          g.beginPath();g.moveTo(64,y+5);g.quadraticCurveTo(64+tip*.72,y-2,64+tip,y-17+bend*5);
          g.quadraticCurveTo(64+tip*.67,y-9,64,y-2);g.fill();
        }
        g.fillStyle='#a3ab51';g.fillRect(62,0,4,256);
      });
      inst(blade,lam(0xffffff,{map:frond,alphaTest:.39,side:THREE.DoubleSide}),pf,false);
    }
    // lifeguard towers and hotel towers on the far side
    const lg=[],lr=[]; for(let s=z.a+150;s<z.b;s+=330){ for(const [dx,dz] of [[-0.8,-0.8],[0.8,-0.8],[-0.8,0.8],[0.8,0.8]]) lg.push(mtx(s+dx,25.4+dz,1.1,0.12,2.2,0.12)); lr.push(mtx(s,25.4,2.7,2.2,1.4,2.2)); lr.push(mtx(s,25.4,3.6,2.8,0.2,2.8)); }
    inst(unit,std('#f4f2ec',0.6),lg); inst(unit,std('#f2c21a',0.5),lr);
    const ht=[],hc=[]; for(let s=z.a;s<z.b;s+=55+R()*40){ const h=22+R()*36; ht.push(mtx(s,-95-R()*120,h/2,16+R()*10,h,12+R()*6)); hc.push(C2(pk(['#f4f2ec','#ece4d4','#f4e0d8','#e4ecf0']))); } inst(unit,new THREE.MeshStandardMaterial({roughness:0.7}),ht,hc);
    const p=pool('coast',W,70);
    // sunbathers lying on the towels (aligned with the parasol grid), and friends sitting under the parasols
    for(let k=0;k<K;k++){ const rs=[0,1,2].filter(r=>cell(k,r).on); if(!rs.length) continue; const r=rs[Math.floor(H(k,31)*rs.length)], q=cell(k,r);
      if(H(k,33)<0.72){ const [g,a]=animal(pk(BEACH),1.0); a.rotation.z=Math.PI/2*(H(k,35)<0.5?1:-1); settle(a); g.children[0].rotation.y=0; add(p,g,k*D+q.ds+1.3,ROW[r]+q.dl+0.3,{ry:Math.PI/2+H(k,r)*0.6}); if(H(k,37)<0.4) hat(g,a,'sun'); }
      if(H(k,39)<0.4){ const [g,a]=animal(pk(BEACH),1.0,'sit'); settle(a); add(p,g,k*D+q.ds-0.6,ROW[r]+q.dl+0.9,{ry:-Math.PI/2+(R()-0.5)}); if(R()<0.5) hat(g,a,'straw'); } }
    // walkers on the wet sand and the promenade on the far side
    for(let i=0;i<30;i++){ const [g,a]=animal(pk(BEACH),1.05); settle(a); if(R()<0.4) hat(g,a,'cap'); if(R()<0.3){ const b=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),std(pk(pal),0.4)); b.scale.set(0.3,0.04,1.1); b.rotation.z=Math.PI/2; b.position.set(0.45,0.7,0); g.add(b); }
      add(p,g,R()*W,i<20?28.6+R()*1.6:-6.2-R()*1.4,{sp:(R()<0.5?1:-1)*(0.9+R()*0.5),ry:0,a,walk:true}); }
    // swimmers with rings, and stand-up paddle boarders further out
    const ring=new THREE.TorusGeometry(0.55,0.17,8,16);
    for(let i=0;i<14;i++){ const [g,a]=animal(pk(BEACH),1.0); settle(a); a.position.y-=0.8; if(i<9){ const t=new THREE.Mesh(ring,std(pk(pal),0.5)); t.rotation.x=Math.PI/2; t.position.y=0.05; g.add(t); } add(p,g,R()*W,32.5+R()*12,{y:0.18,bob:0.12}); }
    for(let i=0;i<5;i++){ const [g,a]=animal(pk(['kangaroo','penguin','shiba','bear','fox']),0.85); settle(a); a.position.y+=0.1; const b=new THREE.Mesh(unit,std(pk(pal),0.4)); b.scale.set(0.8,0.1,3.0); b.position.y=0.05; g.add(b);
      const pd=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,2.2,5),std('#2a2a2a')); pd.position.set(0.5,1.0,0.3); pd.rotation.x=0.4; g.add(pd); add(p,g,R()*W,50+R()*40,{y:0.2,bob:0.06,ry:(R()-0.5)*0.6}); } }

  // ═══ PADDY: every field near the line has a farmer or two at work; far fields get light silhouette farmers; rice transplanters ═══
  // paddy water: tone down the sky reflection so the fields read as shallow green water, not snow
  scene.children.forEach(gr=>{ if(gr.isGroup) gr.children.forEach(o=>{ if(o.isInstancedMesh&&o.material.roughness===0.12&&o.material.metalness===0.1){ o.material.color=C2('#6f9478'); o.material.envMapIntensity=0.35; o.material.roughness=0.3; } }); });
  { const z=Z('paddy'), D=22, K=16, W=D*K, p=pool('paddy',W,80), FARM=['rabbit','cat','shiba','panda','fox','dog','bear','deer','wolf','kangaroo'];
    const farmer=()=>{ const [g,a]=animal(pk(FARM),1.0); a.rotation.x=0.5; settle(a); hat(g,a,'straw'); return g; };
    // pooled fields: [centre lat, spread, which rows]
    const COLS=[[23,4,k=>true],[-13,3.5,k=>true],[42,8,k=>k%2===0],[-30,8,k=>k%2===1]];
    for(let k=0;k<K;k++) COLS.forEach(([lat,sp,use],ci)=>{ if(!use(k)) return; const n=H(k,ci+40)<0.7?2:1; for(let i=0;i<n;i++) add(p,farmer(),k*D+11+(H(k,ci*3+i)-0.5)*14,lat+(H(k+i,ci+9)-0.5)*2*sp,{y:0.06,ry:(H(k,ci+i+20)<0.5?1:-1)*Math.PI/2+(H(k,i)-0.5)*0.6}); });
    for(let i=0;i<16;i++){ const [g,a]=animal(pk(['shiba','dog','bear','panda','fox','rabbit','deer']),0.95); settle(a); hat(g,a,R()<0.6?'straw':'cap'); add(p,g,R()*W,i<8?9.2+22:9.2+44,{sp:(R()<0.5?1:-1)*(0.7+R()*0.3),ry:0,a,walk:true,y:0.28}); }
    // rice transplanters: orange body, seedling trays at the back, a driver; they crawl along the field
    for(let i=0;i<6;i++){ const g=new THREE.Group(), o=std('#e8702a',0.5);
      const b=new THREE.Mesh(unit,o); b.scale.set(1.3,0.7,1.7); b.position.set(0,0.95,0.4); g.add(b); const hd=new THREE.Mesh(unit,o); hd.scale.set(1.0,0.6,0.8); hd.position.set(0,1.0,1.5); g.add(hd);
      for(const [x,zz,r] of [[-0.75,1.2,0.42],[0.75,1.2,0.42],[-0.75,-0.3,0.55],[0.75,-0.3,0.55]]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.18,12),std('#1a1a1a',0.8)); w.rotation.z=Math.PI/2; w.position.set(x,r,zz); g.add(w); }
      const fr=new THREE.Mesh(unit,std('#d8d8d4',0.5)); fr.scale.set(2.6,0.25,0.5); fr.position.set(0,0.45,-1.1); g.add(fr);
      const tray=new THREE.Mesh(unit,std('#5aa83a',0.9)); tray.scale.set(2.4,0.12,1.2); tray.position.set(0,1.55,-0.9); tray.rotation.x=-0.5; g.add(tray);
      const seat=new THREE.Mesh(unit,std('#2a2a2a')); seat.scale.set(0.6,0.15,0.5); seat.position.set(0,1.38,0.2); g.add(seat);
      const [dg,da]=animal(pk(FARM),0.62); settle(da); da.position.y=1.42; da.position.z=0.2; g.add(dg); hat(dg,da,'straw');
      // planted rows behind it
      const rows=new THREE.Mesh(unit,std('#4f9a36',0.9)); rows.scale.set(2.4,0.05,9); rows.position.set(0,0.1,-6.2); g.add(rows);
      add(p,g,i*60+R()*25,[42,-30,64,-52,42,-30][i]+(R()-0.5)*4,{sp:0.45*(i%2?1:-1),ry:Math.PI,y:0.04}); }
    // far fields: one or two silhouette farmers per field, three instanced draws for the whole valley
    const bod=[],hed=[],hat2=[],bc=[]; const O=new THREE.Object3D(), Bo=new THREE.Object3D(), He=new THREE.Object3D(), Ha=new THREE.Object3D(); O.add(Bo); O.add(He); O.add(Ha);
    Bo.position.set(0,0.62,0); Bo.rotation.x=0.6; Bo.scale.set(0.34,0.36,0.52); He.position.set(0,0.62,0.52); He.scale.setScalar(0.24); Ha.position.set(0,0.86,0.52); Ha.scale.set(0.5,0.18,0.5);
    const FUR=['#c8823a','#f2ede4','#3a3430','#8a6a4a','#d8a060','#9a9a9a','#e8c890'];
    for(let s=z.a;s<z.b-11;s+=D) for(const side of [-1,1]) for(let j=2;j<7;j++){ const lat=side>0?20+j*22:-8-j*22, n=R()<0.4?2:1; for(let i=0;i<n;i++){
        P(s+11+(R()-0.5)*14,lat+(R()-0.5)*14,0.05,O.position); O.rotation.y=R()*6.28; O.updateMatrixWorld(true); bod.push(Bo.matrixWorld.clone()); hed.push(He.matrixWorld.clone()); hat2.push(Ha.matrixWorld.clone()); bc.push(C2(pk(FUR))); } }
    inst(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:0.9,flatShading:true}),bod,bc,false); inst(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:0.9,flatShading:true}),hed,bc,false); inst(new THREE.ConeGeometry(1,1,8),std('#d8b860'),hat2,null,false); }

  // ═══ MOUNTAIN: open up the trail and fill it with hiking parties (backpacks, hats), plus a rest stop ═══
  { const z=Z('mountain'), p=pool('mountain',400,80); clear(z,-18.5,-8,0.5);
    const pack=new THREE.BoxGeometry(0.42,0.5,0.32);
    for(let gp=0;gp<14;gp++){ const u=gp*28+R()*10, sp=(gp%3===2?-1:1)*(0.9+R()*0.3), n=3+Math.floor(R()*3); for(let i=0;i<n;i++){ const [g,a]=animal(pk(['deer','bear','fox','wolf','rabbit','panda','shiba','dog','kangaroo','horse']),0.95); const b=settle(a);
        const bp=new THREE.Mesh(pack,std(pk(['#e85a4a','#3a6ac8','#f2c21a','#2a8a5a','#ff8a2a']),0.6)); bp.position.set(0,b.max.y*0.72,0); g.add(bp); hat(g,a,R()<0.5?'cap':'sun');
        add(p,g,u-i*2.4*Math.sign(sp),-13+(i%2?0.35:-0.35),{sp,ry:0,a,walk:true,y:0.03}); } } }

  // ═══ ONSEN: the old street — strollers with towels on their heads, a foot bath with bathers, a rickshaw ═══
  // Old façades and the timber shells share the same chainage. The bath
  // and rickshaws stay in the reserved plaza, never in the walking lanes.
  { const z=Z('onsen'), L=z.b-z.a, p=pool('onsen',300,60);
    const fixed=(g,offset,x,y,angle)=>{
      const s=z.a+L*.55+offset;
      P(s,x,y,g.position);g.rotation.y=rotY(s)+angle;
      G.add(g);p.it.push({o:g,fixed:s});
    };
    for(let j=0;j<(Q_LOW?1:2);j++){ const g=new THREE.Group(); const tub=new THREE.Mesh(unit,std('#6a4a32',0.8)); tub.scale.set(1.6,0.45,7); tub.position.y=0.22; g.add(tub); const w=new THREE.Mesh(unit,new THREE.MeshStandardMaterial({color:C2('#8ac8c8'),roughness:0.15})); w.scale.set(1.3,0.05,6.6); w.position.y=0.46; g.add(w);
      const rf=new THREE.Mesh(unit,std('#2a2c30',0.7)); rf.scale.set(3.4,0.2,8.4); rf.position.y=2.8; g.add(rf); for(const dz of [-3.6,3.6]) for(const dx of [-1.4,1.4]){ const ps=new THREE.Mesh(unit,std('#5a3e2a')); ps.scale.set(0.15,2.7,0.15); ps.position.set(dx,1.35,dz); g.add(ps); }
      for(let i=0;i<5;i++){ const a=LP.build(pk(BEACH),{scale:0.85}); LP.pose(a,'sit',0); a.position.set(0.9,0.0,-2.6+i*1.3); a.rotation.y=-Math.PI/2; g.add(a); }
      fixed(g,j?6:-6,-12.1,.026,0); }
    for(let j=0;j<2;j++){ const g=new THREE.Group(); const cart=new THREE.Mesh(unit,std('#1a1a1a',0.5)); cart.scale.set(1.2,0.9,1.3); cart.position.set(0,1.1,-1.2); g.add(cart);
      const hood=new THREE.Mesh(unit,std('#b82a2a',0.6)); hood.scale.set(1.25,0.15,1.0); hood.position.set(0,2.1,-1.4); g.add(hood); for(const x of [-0.75,0.75]){ const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.75,0.08,16),std('#3a2a1a')); wh.rotation.z=Math.PI/2; wh.position.set(x,0.75,-1.2); g.add(wh); }
      const [pg,pa]=animal('shiba',0.95); pa.position.z=0.9; settle(pa); g.add(pg); const rd=LP.build(pk(['panda','cat','rabbit']),{scale:0.7}); LP.pose(rd,'sit',0); rd.position.set(0,1.0,-1.3); g.add(rd); hat(g,pa,'straw');
      fixed(g,j?15:-15,-10.8,.031,j?Math.PI:0); } }

  // ═══ ONSEN 2: shopfronts on every machiya — lit shop, noren, lattice windows, signboards, banners, goods tables, red benches & parasols, queues ═══
  { const p=pool('onsen',300,60),HS=THEME.machiya.map(([s,lat,w,d,h])=>({s,lat,h}));
    const fa=[],fl=[],eave=[],pane=[],bar=[],tbl=[],good=[],gc=[],bench=[],pole=[],umb=[],nob=[],nobP=[]; const signs={};
    const SG=[['土産','#2a1a10','#f4e4c0'],['温泉饅頭','#9a2a1e','#ffffff'],['甘味処','#1e2a5a','#ffffff'],['旅館','#1a1a1a','#e8d090'],['湯','#2a4a8a','#ffffff'],['射的','#3a5a2a','#fff4c0'],['地酒','#3a2a1a','#ffffff'],['食事処','#5a3a1a','#ffe8b0'],['蕎麦','#1a1a1a','#ffffff']];
    const tex=(txt,bg,fg,w,h,vert)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.fillStyle=bg; g.fillRect(0,0,w,h); g.strokeStyle=fg; g.lineWidth=6; g.strokeRect(8,8,w-16,h-16); g.fillStyle=fg;
      const F='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Noto Sans CJK JP",serif'; g.textAlign='center'; g.textBaseline='middle';
      if(vert){ const n=txt.length, fs=Math.min(w*0.62,(h-40)/n); g.font=`bold ${fs}px ${F}`; [...txt].forEach((ch,i)=>g.fillText(ch,w/2,20+fs*(i+0.5)+(h-40-fs*n)/2)); } else { const fs=Math.min(h*0.62,(w-40)/txt.length); g.font=`bold ${fs}px ${F}`; g.fillText(txt,w/2,h/2+2); }
      const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; };
    HS.forEach((q,i)=>{ const d=q.lat>0?-1:1, F=q.lat+d*4.5, o=x=>F+d*x, ry=d>0?Math.PI/2:-Math.PI/2, s=q.s;
      fa.push(mtx(s,o(0.03),1.35,0.06,2.7,6.6)); fl.push(mtx(s,o(0.02),0.04,1.2,0.08,6.8));
      eave.push(mtx(s,o(0.85),3.15,1.8,0.14,8.6,0,0,d*0.22));
      for(const ds of [-2.1,2.1]){ pane.push(mtx(s+ds,o(0.03),q.h*0.66,0.05,1.3,2.2)); for(let b=0;b<6;b++) bar.push(mtx(s+ds-1.0+b*0.4,o(0.07),q.h*0.66,0.06,1.4,0.07)); bar.push(mtx(s+ds,o(0.07),q.h*0.66+0.7,0.06,0.08,2.3)); }
      const k=SG[i%SG.length][0]; (signs[k]=signs[k]||[]).push(new THREE.Matrix4().compose(P(s,o(0.28),3.85,new THREE.Vector3()),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,rotY(s)+ry,0,'YXZ')),new THREE.Vector3(4.2,0.95,1)));
      if(i%2===0){ tbl.push(mtx(s-1.8,o(1.0),0.4,0.9,0.8,2.0)); for(let g2=0;g2<5;g2++){ good.push(mtx(s-2.6+g2*0.4,o(1.0),0.9,0.5,0.18,0.32)); gc.push(C2(pk(['#f4e8d0','#e85a4a','#f2c21a','#8ac85a','#d8a0c0']))); } }
      if(i%3===1){ const bs=s+2.2; bench.push(mtx(bs,o(2.0),0.45,0.9,0.1,2.0)); pole.push(mtx(bs+1.1,o(2.39),1.4,0.06,2.8,0.06)); umb.push(mtx(bs+1.1,o(2.39),2.8,1.6,0.45,1.6)); }
      if(i%3===2){ nobP.push(mtx(s+3.6,o(1.4),1.6,0.06,3.2,0.06)); nob.push(new THREE.Matrix4().compose(P(s+3.6,o(1.42),1.75,new THREE.Vector3()),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,rotY(s)+ry,0,'YXZ')),new THREE.Vector3(0.6,2.2,1))); }
      q.d=d; q.F=F; });
    inst(unit,new THREE.MeshStandardMaterial({color:C2('#3a2414'),emissive:C2('#c8781e'),emissiveIntensity:0.55,roughness:0.9}),fa,null,false); inst(unit,std('#4a3a2a',0.9),fl,null,false);
    inst(unit,std('#34363a',0.7),eave);
    inst(unit,new THREE.MeshStandardMaterial({color:C2('#f4e0b0'),emissive:C2('#e8b060'),emissiveIntensity:0.45}),pane,null,false); inst(unit,std('#2a1a10',0.8),bar,null,false);
    inst(unit,std('#7a5a3a',0.8),tbl); inst(unit,new THREE.MeshStandardMaterial({roughness:0.7}),good,gc);
    inst(unit,std('#c8281e',0.8),bench); inst(unit,std('#3a2a1a'),pole,null,false); inst(new THREE.ConeGeometry(1,1,12),std('#d8281e',0.7),umb);
    inst(unit,std('#3a2a1a'),nobP,null,false); { const m=new THREE.MeshBasicMaterial({map:tex('名物温泉まんじゅう','#c8281e','#ffffff',96,384,true),side:THREE.DoubleSide}); inst(new THREE.PlaneGeometry(1,1),m,nob,null,false); }
    SG.forEach(([k,bg,fg])=>{ if(!signs[k]) return; inst(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:tex(k,bg,fg,512,116),roughness:0.8}),signs[k],null,false); });
    // vertical "ゆ" signs on a few inns
    { const vs=[]; HS.forEach((q,i)=>{ if(i%4===3) vs.push(new THREE.Matrix4().compose(P(q.s-3.7,q.F+q.d*0.6,4.9,new THREE.Vector3()),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,rotY(q.s)+(q.d>0?Math.PI/2:-Math.PI/2),0,'YXZ')),new THREE.Vector3(0.7,2.4,1))); });
      inst(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex('ゆ宿','#f2ede0','#9a2a1e',96,320,true),side:THREE.DoubleSide}),vs,null,false); }
    // Even spacing per lane keeps slow walkers out of both shop furniture
    // and passing pedestrians. On phones build only the visible third.
    const lanes=[-5.65,16.63,-6.65,17.52];
    for(let j=0;j<64;j+=Q_LOW?3:1){
      const row=j>>2,lane=j%4,dir=lane<2?1:-1;
      let a,g;
      if(j%8===0||j%8===3||j%8===5){
        [g,a]=animal(pk(['cat','shiba','rabbit','fox','panda']),.94);
        settle(a);hat(g,a,j%2?'towel':'straw');
      }else{
        const variant=(j*5+4)%COMMUTERS.looks.length,[kind,height]=COMMUTERS.looks[variant];
        a=LP.build(kind,{variant,height});g=new THREE.Group();g.add(a);
      }
      if(Q_LOW)p.serial=j;
      add(p,g,(row*18.75+lane*7.3+R()*5)%300,lanes[lane],
        {y:.086,ry:0,sp:dir*(.93+.084*lane),a,walk:true,wf:.85+.065*lane});
    }
  }

  // ═══ LAKE: the lakeside promenade — joggers, strollers, picnics; swan boats pulled in closer ═══
  { const z=Z('lake'), p=pool('lake',360,70);
    for(let i=0;i<50;i++){ const fast=i<8; const [g,a]=animal(pk(BEACH),1.05); settle(a); if(R()<0.5) hat(g,a,fast?'cap':'sun'); add(p,g,R()*360,18.5+R()*5.5,{sp:(R()<0.5?1:-1)*(fast?2.6:0.9+R()*0.3),ry:0,a,walk:true,wf:fast?1.8:0.9}); }
    const pal=['#e85a4a','#3a8ae0','#f2c21a','#2aa87a','#ff8ab0'];
    for(let j=0;j<10;j++){ const g=new THREE.Group(); const m=new THREE.Mesh(unit,std(pk(pal),0.9)); m.scale.set(2.4,0.04,2.4); m.position.y=0.03; g.add(m);
      for(let i=0;i<3;i++){ const a=LP.build(pk(BEACH),{scale:0.95}); LP.pose(a,'sit',0); const an=i/3*6.28; a.position.set(Math.cos(an)*0.8,0,Math.sin(an)*0.8); a.rotation.y=-an-Math.PI/2; g.add(a); }
      const bs=new THREE.Mesh(unit,std('#c8a060')); bs.scale.set(0.5,0.35,0.35); bs.position.y=0.2; g.add(bs); add(p,g,j*36+R()*12,24.5+R()*1.0); }
    THEME.ACT.filter(q=>q.type==='boat').forEach((q,i)=>{ q.lat=52+(i%6)*7+R()*5;q.s=clamp(q.s,Z('lake').a+34,Z('lake').b-34); }); }

  // ═══ CAPE: visitors at the lighthouse — a viewing deck, a photo crowd, walkers on the cliff path ═══
  { const z=Z('cape'), p=pool('cape',360,70), ls=z.b-260, LL=50;
    { const o0=P(STATIONS[9].s-60,48,0,new THREE.Vector3()); scene.traverse(o=>{ if(o.isGroup&&o!==G&&o.position.distanceTo(o0)<0.5) o.visible=false; });
      const lh=new THREE.Group(); P(ls,LL+12,0,lh.position); G.add(lh); const lw=std('#f4f2ec',0.6), lr=std('#c83a32',0.6);
      for(let k=0;k<6;k++){ const t=new THREE.Mesh(new THREE.CylinderGeometry(2.2-k*0.15,2.35-k*0.15,3,14),k%2?lr:lw); t.position.y=1.5+k*3; t.castShadow=true; lh.add(t); }
      const lamp=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,1.8,12),new THREE.MeshStandardMaterial({color:0xfff4c0,emissive:0xffe080,emissiveIntensity:0.9})); lamp.position.y=19; lh.add(lamp);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(1.8,1.8,12),lr); cap.position.y=20.8; lh.add(cap); const gal=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.0,0.2,14),std('#2a2a2a')); gal.position.y=18.1; lh.add(gal); }
    const deck=[]; for(let i=0;i<14;i++) deck.push(mtx(ls-14+i*2,LL+20,0.6,0.08,1.2,0.08)); deck.push(mtx(ls,LL+20,1.15,28,0.08,0.08)); inst(unit,std('#f4f2ec',0.6),deck);
    const path=[]; for(let s=z.a;s<z.b;s+=6) path.push(mtx(s,40,0.03,2.2,0.04,6.2)); for(let l=17;l<LL+8;l+=4) path.push(mtx(ls,l,0.03,2.2,0.04,4.2,Math.PI/2)); inst(unit,std('#c8b48a',0.95),path,null,false);
    for(let i=0;i<28;i++){ const a=LP.build(pk(BEACH),{scale:1.0}); P(ls-16+R()*32,LL-2+R()*12,0,a.position); a.rotation.y=rotY(ls)+Math.PI/2+(R()-0.5)*1.4; G.add(a); a.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); if(i%3===0){ LP.pose(a,'point',0); } }
    for(let i=0;i<22;i++){ const [g,a]=animal(pk(BEACH),1.05); settle(a); if(R()<0.5) hat(g,a,R()<0.5?'cap':'sun'); add(p,g,R()*360,40+(R()-0.5)*1.2,{sp:(R()<0.5?1:-1)*(0.8+R()*0.4),ry:0,a,walk:true}); } }

  // ═══ PADDY 2: a gravel farm road between the fields, with white kei trucks (軽トラ) and a tractor at work speed ═══
  { const z=Z('paddy'), RL=-19.5, road=[]; for(let s=z.a;s<z.b;s+=6) road.push(mtx(s,RL,0.07,3.0,0.06,6.2)); inst(unit,std('#b9ab8c',0.95),road,null,false);
    const p=pool('paddy',420,90), FARM=['shiba','dog','bear','panda','fox','rabbit'];
    const wheel=(g,x,z,r)=>{ const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.2,12),std('#1a1a1a',0.8)); w.rotation.z=Math.PI/2; w.position.set(x,r,z); g.add(w); };
    const kei=load=>{ const g=new THREE.Group(), wh=std('#f2f2ee',0.4), gl=std('#2a3440',0.2);
      const cab=new THREE.Mesh(unit,wh); cab.scale.set(1.45,1.15,1.25); cab.position.set(0,1.05,1.05); g.add(cab);
      const ws=new THREE.Mesh(unit,gl); ws.scale.set(1.3,0.5,0.05); ws.position.set(0,1.35,1.69); ws.rotation.x=-0.18; g.add(ws);
      for(const sd of [-1,1]){ const sw=new THREE.Mesh(unit,gl); sw.scale.set(0.05,0.42,0.7); sw.position.set(sd*0.73,1.32,1.05); g.add(sw); }
      const bed=new THREE.Mesh(unit,wh); bed.scale.set(1.45,0.12,1.9); bed.position.set(0,0.66,-0.6); g.add(bed);
      for(const [x,z,w,d] of [[-0.7,-0.6,0.06,1.9],[0.7,-0.6,0.06,1.9],[0,-1.53,1.45,0.06],[0,0.36,1.45,0.06]]){ const sd=new THREE.Mesh(unit,wh); sd.scale.set(w,0.36,d); sd.position.set(x,0.88,z); g.add(sd); }
      const bump=new THREE.Mesh(unit,std('#9a9a9a',0.5)); bump.scale.set(1.5,0.16,0.12); bump.position.set(0,0.55,1.72); g.add(bump);
      for(const sd of [-1,1]){ const hl=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({color:0xfff6d8})); hl.scale.set(0.22,0.14,0.04); hl.position.set(sd*0.5,0.78,1.69); g.add(hl); }
      wheel(g,-0.68,1.05,0.3); wheel(g,0.68,1.05,0.3); wheel(g,-0.68,-0.95,0.3); wheel(g,0.68,-0.95,0.3);
      if(load==='seedling') for(let i=0;i<6;i++){ const t=new THREE.Mesh(unit,std('#5aa83a',0.9)); t.scale.set(0.55,0.08,0.3); t.position.set(i<3?-0.32:0.32,0.8+((i%3)*0.1),-0.6+(i%3-1)*0.15); g.add(t); }
      else for(let i=0;i<4;i++){ const sb=new THREE.Mesh(unit,std('#e8dcc0',0.9)); sb.scale.set(0.55,0.28,0.4); sb.position.set(i%2?0.3:-0.3,0.86,-0.3-Math.floor(i/2)*0.6); g.add(sb); }   // rice bags
      const [dg,da]=animal(pk(FARM),0.55); settle(da); da.position.set(-0.3,0.62,1.0); g.add(dg); hat(dg,da,'cap');
      return g; };
    for(let i=0;i<4;i++) add(p,kei(i%2?'seedling':'bags'),i*105+R()*30,RL+(i%2?0.75:-0.75),{sp:(i%2?1:-1)*(3.5+R()*1.2),ry:0,y:0.08});
    // a red tractor creeping along the road, and farmers walking it with hoes over the shoulder
    { const g=new THREE.Group(), rd=std('#c8322a',0.5); const b=new THREE.Mesh(unit,rd); b.scale.set(1.0,0.8,2.0); b.position.set(0,1.0,0.3); g.add(b);
      const roof=new THREE.Mesh(unit,std('#2a2a2a')); roof.scale.set(1.4,0.08,1.2); roof.position.set(0,2.35,-0.5); g.add(roof); for(const x of [-0.62,0.62]){ const pl=new THREE.Mesh(unit,std('#2a2a2a')); pl.scale.set(0.06,1.0,0.06); pl.position.set(x,1.85,-0.5); g.add(pl); }
      wheel(g,-0.7,1.0,0.38); wheel(g,0.7,1.0,0.38); wheel(g,-0.78,-0.6,0.62); wheel(g,0.78,-0.6,0.62);
      const [dg,da]=animal(pk(FARM),0.62); settle(da); da.position.set(0,1.35,-0.45); g.add(dg); hat(dg,da,'straw'); add(p,g,260,RL+0.6,{sp:1.6,ry:0,y:0.08}); }
    for(let i=0;i<10;i++){ const [g,a]=animal(pk(FARM),0.95); settle(a); hat(g,a,'straw'); const hoe=new THREE.Mesh(unit,std('#8a6a40',0.8)); hoe.scale.set(0.05,0.05,1.3); hoe.position.set(0.22,1.05,-0.1); hoe.rotation.x=0.6; g.add(hoe);
      add(p,g,R()*420,RL+(R()<0.5?1.2:-1.2),{sp:(R()<0.5?1:-1)*(0.7+R()*0.25),ry:0,a,walk:true,y:0.1}); } }

  // ═══ LAKE 2: anglers on the shore: rod set in a holder at the water's edge, bucket and tackle box beside them ═══
  { const p=pool('lake',360,70);
    for(let i=0;i<10;i++){ const g=new THREE.Group(), [ag,a]=animal(pk(['bear','shiba','dog','cat','fox','panda','wolf']),1.0); settle(a); a.position.z=-0.5; g.add(ag);
      const hd=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.7,6),std('#5a5a5a',0.6)); hd.position.set(0.2,0.35,0.55); hd.rotation.x=0.5; g.add(hd);
      const rod=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.022,3.4,5),std('#2a2a2a',0.5)); rod.position.set(0.2,1.15,1.55); rod.rotation.x=1.0; g.add(rod);
      const ln=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.004,2.3,3),new THREE.MeshBasicMaterial({color:0xdddddd})); ln.position.set(0.2,1.05,2.95); g.add(ln);
      const bk=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.14,0.32,10),std('#e8e4d8',0.6)); bk.position.set(-0.55,0.16,0.15); g.add(bk);
      const tb=new THREE.Mesh(unit,std('#2a7ac8',0.6)); tb.scale.set(0.45,0.25,0.3); tb.position.set(0.7,0.13,-0.3); g.add(tb);
      if(R()<0.7) hat(g,a,R()<0.5?'cap':'sun'); add(p,g,i*36+R()*20,25.3,{ry:Math.PI/2}); } }

  // ═══ CAPE 2: visitors come up the cliff path from the station, so: a small kiosk by the deck, and a guide with a flag leading a group ═══
  { const z=Z('cape'), ls=z.b-260, ks=ls+22, kl=44;
    const k=new THREE.Group(); P(ks,kl,0,k.position); k.rotation.y=rotY(ks)-Math.PI/2; G.add(k);
    const wall=new THREE.Mesh(unit,std('#efe6d2',0.8)); wall.scale.set(3.4,2.3,2.4); wall.position.y=1.15; k.add(wall);
    const roof=new THREE.Mesh(unit,std('#3a6a9a',0.6)); roof.scale.set(3.9,0.18,3.0); roof.position.set(0,2.4,0.2); roof.rotation.x=0.12; k.add(roof);
    const cnt=new THREE.Mesh(unit,std('#c8a060',0.7)); cnt.scale.set(3.0,0.12,0.5); cnt.position.set(0,1.05,1.35); k.add(cnt);
    const opn=new THREE.Mesh(unit,new THREE.MeshStandardMaterial({color:C2('#ffe9b0'),emissive:C2('#ffd070'),emissiveIntensity:0.4})); opn.scale.set(2.6,0.9,0.05); opn.position.set(0,1.6,1.21); k.add(opn);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,0.5),new THREE.MeshStandardMaterial({map:(()=>{ const c=document.createElement('canvas'); c.width=256; c.height=56; const g=c.getContext('2d'); g.fillStyle='#c83a32'; g.fillRect(0,0,256,56); g.fillStyle='#fff'; g.font='bold 34px "Hiragino Sans","Noto Sans JP",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('売店・ソフトクリーム',128,30); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; })()})); sg.position.set(0,2.15,1.24); k.add(sg);
    const sv=LP.build('rabbit',{scale:0.9}); sv.position.set(0,0.2,0.7); k.add(sv);
    k.traverse(q=>{ if(q.isMesh) q.castShadow=true; });
    for(let i=0;i<3;i++){ const a=LP.build(pk(BEACH),{scale:1.0}); P(ks+2.3,kl-1.6-i*1.2,0,a.position); a.rotation.y=rotY(ks)+Math.PI/2; G.add(a); }
    // the guided group on the cliff path: the guide (flag) walks in front, the group follows at the same pace
    const p=pool('cape',360,70), sp=0.85, u0=60;
    const [gg,ga]=animal('shiba',1.0); settle(ga); hat(gg,ga,'cap'); const fl=new THREE.Group(); const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,1.7,5),std('#8a8a8a')); pl.position.y=0.85; fl.add(pl);
    const fg=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.28),new THREE.MeshStandardMaterial({color:C2('#f2c21a'),side:THREE.DoubleSide})); fg.position.set(0,1.55,0.21); fg.rotation.y=Math.PI/2; fl.add(fg); fl.position.set(0.32,0.6,0.2); gg.add(fl);
    add(p,gg,u0,40,{sp,ry:0,a:ga,walk:true});
    for(let i=0;i<8;i++){ const [g,a]=animal(pk(BEACH),1.0); settle(a); if(R()<0.5) hat(g,a,R()<0.5?'cap':'sun'); add(p,g,u0-1.6-Math.floor(i/2)*1.3,40+(i%2?0.55:-0.55),{sp,ry:0,a,walk:true}); } }

  // ═══ MORE PEOPLE on the open side of the coast and the cape: promenade strollers, picnicking families, kite flyers (all on foot, on grass or paths) ═══
  { const picnic=(p,u,lat,n)=>{ const g=new THREE.Group(), PAL=['#e85a4a','#3a8ae0','#f2c21a','#2aa87a','#ff8ab0']; const m=new THREE.Mesh(unit,std(pk(PAL),0.9)); m.scale.set(2.6,0.04,2.6); m.position.y=0.03; g.add(m);
      for(let i=0;i<n;i++){ const a=LP.build(pk(BEACH),{scale:i<2?1.0:0.7}); LP.pose(a,'sit',0); const an=i/n*6.28; a.position.set(Math.cos(an)*0.9,0,Math.sin(an)*0.9); a.rotation.y=-an-Math.PI/2; g.add(a); }
      const bs=new THREE.Mesh(unit,std('#c8a060')); bs.scale.set(0.5,0.35,0.35); bs.position.y=0.2; g.add(bs); add(p,g,u,lat,{ry:R()*6.28}); };
    const kite=(p,u,lat)=>{ const [g,a]=animal(pk(BEACH),1.0); settle(a); const k=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.9),new THREE.MeshStandardMaterial({color:C2(pk(['#e85a4a','#f2c21a','#3a8ae0'])),side:THREE.DoubleSide}));
      k.position.set(0,7.5,6); k.rotation.set(-0.6,0,Math.PI/4); g.add(k); const ln=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,9.5,3),new THREE.MeshBasicMaterial({color:0xeeeeee})); ln.position.set(0,4.2,3.0); ln.rotation.x=0.66; g.add(ln);
      add(p,g,u,lat,{ry:R()*6.28,bob:0.3}); };
    { const p=pool('coast',360,70);
      for(let i=0;i<10;i++){ const [g,a]=animal(pk(BEACH),1.05); settle(a); if(R()<0.5) hat(g,a,R()<0.5?'cap':'sun'); add(p,g,R()*360,-6.4-R()*1.4,{sp:(R()<0.5?1:-1)*(0.85+R()*0.4),ry:0,a,walk:true}); }
      for(let j=0;j<4;j++) picnic(p,j*90+R()*30,-16-R()*10,3+Math.floor(R()*2)); }
    { const p=pool('cape',360,70);
      for(let j=0;j<5;j++) picnic(p,j*72+R()*25,-12-R()*8,3+Math.floor(R()*2));
      for(let j=0;j<4;j++) kite(p,j*90+R()*30,-17-R()*4);
      for(let i=0;i<8;i++){ const [g,a]=animal(pk(BEACH),1.0); settle(a); if(R()<0.5) hat(g,a,'sun'); add(p,g,R()*360,-10-R()*12,{sp:(R()<0.5?1:-1)*(0.7+R()*0.3),ry:0,a,walk:true}); } } }

if(!Q_LOW){
  // ═══ STATIC CROWDS: standing / sitting people drawn instanced. Each animal (one kind, one pose) is merged into a single geometry and
  //     placed hundreds of times; the zone is cut into 300 m chunks so far chunks are culled. Same models as everyone else, just not walking. ═══
  const CROWD=(()=>{ const reg=new Map(), CH=450, Q=new THREE.Quaternion(), E=new THREE.Euler(), S3=new THREE.Vector3(), W=new THREE.Vector3(), M=new THREE.Matrix4();
    const tmpl=(kind,pose,bend)=>{ const key=kind+'|'+pose+'|'+(bend||0); if(reg.has(key)) return reg.get(key);
      const a=LP.build(kind,{scale:1,distant:true}); if(pose) LP.pose(a,pose,0); if(bend){ const L=a.userData.lp; if(L&&L.G) L.G.rotation.x=bend; } a.updateMatrixWorld(true);
      const parts={position:[],normal:[],color:[]}; let mat=null, cs=3;
      a.traverse(q=>{ if(!q.isMesh) return; mat=mat||q.material; const g=(q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone()); g.applyMatrix4(q.matrixWorld); if(!g.attributes.normal) g.computeVertexNormals();
        parts.position.push(g.attributes.position.array); parts.normal.push(g.attributes.normal.array);
        if(g.attributes.color){ cs=g.attributes.color.itemSize; parts.color.push(g.attributes.color.array); } else parts.color.push(new Float32Array(g.attributes.position.count*cs).fill(1)); });
      const cat=arr=>{ const n=arr.reduce((x,y)=>x+y.length,0), o=new Float32Array(n); let k=0; arr.forEach(x=>{ o.set(x,k); k+=x.length; }); return o; };
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(cat(parts.position),3)); geo.setAttribute('normal',new THREE.BufferAttribute(cat(parts.normal),3)); geo.setAttribute('color',new THREE.BufferAttribute(cat(parts.color),cs));
      const t={geo,mat}; reg.set(key,t); return t; };
    // list: [{kind,pose,bend,s,lat,ry,sc}]
    function build(z,list){ const groups=new Map(); list.forEach(q=>{ if(q.s<z.a||q.s>z.b) return; const k=q.kind+'|'+(q.pose||'')+'|'+(q.bend||0)+'|'+Math.floor((q.s-z.a)/CH); if(!groups.has(k)) groups.set(k,[]); groups.get(k).push(q); });
      groups.forEach((arr,k)=>{ const q0=arr[0], t=tmpl(q0.kind,q0.pose,q0.bend), g2=new THREE.BufferGeometry(); for(const n in t.geo.attributes) g2.setAttribute(n,t.geo.attributes[n]);
        const ci=+k.split('|')[3], cs=z.a+(ci+0.5)*CH; P(cs,0,0,W); g2.boundingSphere=new THREE.Sphere(W.clone(),CH*0.5+60); g2.userData.crowd=true;
        const im=new THREE.InstancedMesh(g2,t.mat,arr.length); arr.forEach((q,i)=>{ P(q.s,q.lat,q.y||0,W); E.set(0,rotY(q.s)+(q.ry||0),0); Q.setFromEuler(E); S3.setScalar(q.sc||1); M.compose(W,Q,S3); im.setMatrixAt(i,M); });
        im.castShadow=false; im.receiveShadow=true; im.frustumCulled=true; im.userData.crowd={zone:z.kind,pose:q0.pose||'stand'}; G.add(im); }); }   // r128 InstancedMesh turns culling off by default; our chunk spheres are exact, so turn it back on
    return {build}; })();
  { const pl=(z,n,f)=>{ const out=[]; for(let i=0;i<n*.45;i++){ const q=f(i); if(q) out.push(q); } CROWD.build(z,out); };
    // a curated set keeps the number of draws small: every (kind, pose) pair costs one draw per chunk
    const ANY=['shiba','cat','rabbit','fox','panda','bear','deer','lion'].filter(k=>LP.SP[k]);
    const SMALL=['shiba','cat','rabbit','fox','panda','bear'].filter(k=>LP.SP[k]);
    const FACE_R=Math.PI/2, FACE_L=-Math.PI/2;   // ry so the model faces +lat (toward the sea / lake / right-hand shops) or -lat
    // coast: friends sitting on the sand between the parasol rows, people standing at the water's edge, strollers resting on the promenade (left)
    { const z=Z('coast'), L=z.b-z.a;
      pl(z,Math.floor(L/2.2),i=>({kind:pk(SMALL),pose:'sit',s:z.a+R()*L,lat:21+R()*7,ry:R()*6.28,sc:0.95+R()*0.15}));
      pl(z,Math.floor(L/4),i=>({kind:pk(ANY),pose:'stand',s:z.a+R()*L,lat:30.5+R()*1.5,ry:FACE_R+(R()-0.5)*1.2,sc:1}));
      pl(z,Math.floor(L/4),i=>({kind:pk(ANY),pose:'stand',s:z.a+R()*L,lat:-6.4-R()*1.6,ry:FACE_R+(R()-0.5)*1.4,sc:1}));
      pl(z,Math.floor(L/5),i=>({kind:pk(SMALL),pose:'sit',s:z.a+R()*L,lat:-12-R()*16,ry:R()*6.28,sc:0.9+R()*0.2})); }
    // Keep stationary customers in the open space between shop entrances.
    { const z=Z('onsen'), visitors=[];
      THEME.machiya.forEach(([s,x],i)=>{
        if(i%3===0||nearXing(s+4.6))return;
        visitors.push({kind:pk(ANY),pose:'stand',s:s+4.6,lat:x<0?-8.44:19.22,y:.086,
          ry:(x<0?FACE_L:FACE_R)+(R()-.5)*.81,sc:1.01});
      });
      CROWD.build(z,visitors);
    }
    // lake: people sitting on the grass by the water and standing at the railing, facing the lake
    { const z=Z('lake'), L=z.b-z.a;
      pl(z,Math.floor(L/3),i=>({kind:pk(SMALL),pose:'sit',s:z.a+R()*L,lat:22.5+R()*2.4,ry:FACE_R+(R()-0.5)*1.0,sc:1}));
      pl(z,Math.floor(L/4),i=>({kind:pk(ANY),pose:'stand',s:z.a+R()*L,lat:18.8+R()*2,ry:FACE_R+(R()-0.5)*1.6,sc:1})); }
    // cape: the meadow on the open side, and sightseers on the cliff path looking out to sea
    { const z=Z('cape'), L=z.b-z.a;
      pl(z,Math.floor(L/3),i=>({kind:pk(SMALL),pose:R()<0.6?'sit':'stand',s:z.a+R()*L,lat:-10-R()*12,ry:R()*6.28,sc:0.95+R()*0.15}));
      pl(z,Math.floor(L/4),i=>({kind:pk(ANY),pose:'stand',s:z.a+R()*L,lat:41.5+R()*2,ry:FACE_R+(R()-0.5)*1.0,sc:1})); }
    // mountain: hikers resting along the trail (sitting on the verge)
    { const z=Z('mountain'), L=z.b-z.a, HK=['deer','bear','fox','panda','shiba'];
      pl(z,Math.floor(L/4),i=>({kind:pk(HK),pose:'sit',s:z.a+R()*L,lat:-15.6-R()*1.2,ry:FACE_R+(R()-0.5)*0.8,sc:0.95}));
      pl(z,Math.floor(L/5),i=>({kind:pk(HK),pose:'stand',s:z.a+R()*L,lat:-11.2-R()*0.6,ry:FACE_R+(R()-0.5)*1.2,sc:0.95})); }
    // paddy: more farmers bent over in the near fields
    { const z=Z('paddy'), L=z.b-z.a; pl(z,Math.floor(L/5),i=>{ const c=pk([[23,4],[-13,3.5],[42,8],[-30,8]]); return {kind:pk(['shiba','bear','panda','fox']),pose:'stand',bend:0.5,s:z.a+R()*L,lat:c[0]+(R()-0.5)*2*c[1],ry:(R()<0.5?1:-1)*Math.PI/2,y:0.06,sc:1}; }); } }
}

  function update(t){ const cp=pos; pools.forEach(p=>{ const on=cp>p.z.a-450&&cp<p.z.b+150, st=cp-p.back;
    p.it.forEach(q=>{
      if(q.fixed!==undefined){q.o.visible=on&&q.fixed>cp-p.back&&q.fixed<cp+(Q_LOW?126:p.W-p.back);return;}
      if(!on){ q.o.visible=false; return; } const u=p.z.a+q.u+q.sp*t; const s=st+(((u-st)%p.W)+p.W)%p.W; if(s<p.z.a||s>p.z.b||(Q_LOW&&(s<cp-28||s>cp+126))){ q.o.visible=false; return; }
      q.o.visible=true; P(s,q.lat,q.y+(q.bob?Math.sin(t*1.5+q.ph)*q.bob:0),q.o.position); q.o.rotation.set(0,rotY(s)+q.ry+(q.sp>0?Math.PI:0),0); if(q.walk) LP.pose(q.a,'walk',(t*q.wf+q.ph)%1); }); }); }
  const n={}; pools.forEach(p=>n[p.z.kind]=p.it.length);
  return {update,pools,n};
})();
{ const U0=THEME.update; THEME.update=t=>{ U0(t); T2.update(t); }; }
// who is out depends on the hour and the weather: nobody plants rice, sunbathes or flies kites at night; beaches and picnics empty in the rain
const SCENE_RULES=(()=>{ let crowds=null;
  const hidePool=(k,q,night,rain)=>{ if(k==='onsen') return false; if(night) return !(k==='lake'&&q.walk); if(rain) return k==='coast'||((k==='cape'||k==='lake')&&!q.walk); return false; };
  const hideCrowd=(c,night,rain)=>{ if(c.zone==='onsen') return false; if(night) return true; if(rain) return c.zone==='coast'||c.zone==='cape'||c.zone==='lake'||(c.zone==='mountain'&&c.pose==='sit'); return false; };
  const hideAct=(q,night,rain)=>q.type==='fishing'?(night||rain||Math.abs(pos-q.s)>(Q_LOW?104:193)):night?q.type!=='swash':(rain&&q.type==='boat');
  return { apply(){ const night=TOD==='night', rain=WX==='rain';
    T2.pools.forEach(p=>{ const k=p.z.kind; p.it.forEach(q=>{ if(q.o.visible&&hidePool(k,q,night,rain)) q.o.visible=false; }); });
    if(!crowds){ crowds=[]; scene.traverse(o=>{ if(o.isInstancedMesh&&o.userData.crowd) crowds.push(o); }); }
    crowds.forEach(o=>{ o.visible=!hideCrowd(o.userData.crowd,night,rain); });
    THEME.ACT.forEach(q=>{ const h=hideAct(q,night,rain); if(q.type==='wave')return; else if(q.g) q.g.visible=!h; else if(q.o) q.o.visible=!h; else if(q.a) q.a.visible=!h; }); } }; })();
{ const U1=THEME.update; THEME.update=t=>{ U1(t); SCENE_RULES.apply(); }; }
const overheadBeam=beam;
// ═══ TUNNEL (稲穂→杜坂): an arched concrete bore under a real hillside, wall lamps, a dark interior the eye adapts to, and headlights ═══
const TUN=(()=>{ const z=THEME.Z.find(q=>q.kind==='mountain'); if(!z||!z.tunnel) return {update(){},k:0,expMul:1};
  const ta=z.tunnel[0], tb=z.tunnel[1], C0=6.2, WI=10.6, SPR=2.6, CR=8.2, WO=11.6, TOP=9.6, G=new THREE.Group(); scene.add(G);
  const C2=h=>new THREE.Color(h).convertSRGBToLinear(), V=new THREE.Vector3(), T=new THREE.Vector3(), O=new THREE.Object3D(), M4=new THREE.Matrix4(), ZERO=new THREE.Matrix4().makeScale(0,0,0);
  const at=(o,s,lat,y,ry)=>{ P(s,lat,y,o.position); o.rotation.set(0,rotY(s)+Math.PI+(ry||0),0); };      // local +z runs along the line (+s)
  const tex=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; };
  const radial=(a0,a1)=>tex(128,128,(g,w,h)=>{ const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,'rgba(255,240,210,'+a0+')'); gr.addColorStop(0.45,'rgba(255,230,190,'+a1+')'); gr.addColorStop(1,'rgba(255,220,180,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  // ── cross-section: horseshoe bore (vertical walls to the springline, elliptical vault to the crown) cut out of a concrete block ──
  const bore=(sh,wi,spr,cr)=>{ sh.moveTo(-wi,0); sh.lineTo(-wi,spr); for(let i=0;i<=24;i++){ const a=Math.PI-i/24*Math.PI; sh.lineTo(Math.cos(a)*wi,spr+Math.sin(a)*(cr-spr)); } sh.lineTo(wi,0); sh.lineTo(-wi,0); };
  const section=(wo,top,depth)=>{ const outer=new THREE.Shape(); outer.moveTo(-wo,-0.3); outer.lineTo(wo,-0.3); outer.lineTo(wo,top); outer.lineTo(-wo,top); outer.lineTo(-wo,-0.3);
    const hole=new THREE.Path(); bore(hole,WI,SPR,CR); outer.holes.push(hole); return new THREE.ExtrudeGeometry(outer,{depth,bevelEnabled:false,curveSegments:24}); };
  // lining: 6 m rings, alternating shade so the construction joints read
  { const SEG=6, n=Math.ceil((tb-ta)/SEG), geo=section(WO,TOP,SEG+0.05), im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.92}),n), c=new THREE.Color();
    for(let i=0;i<n;i++){ at(O,ta+i*SEG,C0,0); O.updateMatrix(); im.setMatrixAt(i,O.matrix); c.set(i%2?'#8e8a80':'#a29d92').convertSRGBToLinear(); if(i%5===3) c.multiplyScalar(0.86); im.setColorAt(i,c); }
    im.frustumCulled=false; G.add(im); }
  // portals: a thicker concrete headwall with wing walls, then the hillside rises above and around it
  { const geo=section(14.5,12,1.6), mat=new THREE.MeshStandardMaterial({color:C2('#b4aea2'),roughness:0.85});
    for(const [ps,dz] of [[ta,-1.6],[tb,0]]){ const m=new THREE.Mesh(geo,mat); at(m,ps+dz,C0,0); G.add(m);
      const cap=new THREE.Mesh(new THREE.BoxGeometry(29.6,0.6,2.2),mat); at(cap,ps+dz+0.8,C0,12.2); G.add(cap);
      for(const sd of [-1,1]){ const w=new THREE.Mesh(new THREE.BoxGeometry(1.2,7,14),mat); at(w,ps+(ps===ta?-7:7),C0+sd*14.8,3.4,sd*(ps===ta?0.35:-0.35)); G.add(w); } } }
  // the mountain: lumps sitting on the bore (never inside it) plus flanks that reach the valley floor
  { const hill=new THREE.IcosahedronGeometry(1,2), mats=['#3e5e36','#46663c','#3a5832'].map(h=>new THREE.MeshStandardMaterial({color:C2(h),roughness:1,flatShading:true})); let k=0;
    const lump=(s,lat,y,sx,sy,sz)=>{ const m=new THREE.Mesh(hill,mats[k++%3]); P(s,lat,y,m.position); m.scale.set(sx,sy,sz); m.rotation.y=rotY(s); G.add(m); };
    for(let s=ta+14;s<tb-10;s+=26){ const sy=16+Math.sin(s*0.07)*5; lump(s,C0+Math.sin(s*0.05)*3,TOP-0.6+sy,24,sy,28); }   // bottom of each lump rests on the lining
    for(let s=ta-30;s<tb+40;s+=34){ lump(s,-34+Math.sin(s*0.09)*4,0,20,24+Math.sin(s*0.13)*7,40); lump(s+12,44+Math.sin(s*0.08)*4,0,20,26+Math.cos(s*0.1)*7,40); }   // flanks stay outside lat -10…24
    for(const ps of [ta,tb]){ const d=ps===ta?1:-1; lump(ps+d*9,C0,12.4+3,34,7,11); lump(ps+d*16,C0-6,12+8,26,10,14); lump(ps+d*16,C0+8,12+7,26,9,14); lump(ps+d*4,-20,0,11,15,12); lump(ps+d*4,32,0,11,15,12); } }   // low, wide slope resting on the headwall
  // inside: cable troughs, refuge niches, catenary drop brackets, wall lamps with their pools of light
  const lampMat=new THREE.MeshBasicMaterial({color:0xfff4dc,toneMapped:false}), pool=radial(0.55,0.22), poolW=new THREE.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  { const tr=[], br=[], ni=[], nf=[], lamps=[], wallP=[], flP=[];
    for(let s=ta+2;s<tb-2;s+=3) for(const sd of [-1,1]) tr.push([s,C0+sd*(WI-0.55),0.35,0.9,0.5,3.05]);
    for(let s=ta+20;s<tb-10;s+=50) br.push([s,C0-1.0,CR-0.9,0.16,1.8,0.16],[s,6.2-4.1,CR-1.9,8.4,0.14,0.14]);
    for(let s=ta+30,i=0;s<tb-20;s+=40,i++){ const sd=i%2?1:-1; ni.push([s,C0+sd*(WI-0.05),1.2,0.12,2.4,1.6]); nf.push([s,C0+sd*(WI-0.12),2.5,0.12,0.12,1.9],[s-0.9,C0+sd*(WI-0.12),1.25,0.12,2.5,0.12],[s+0.9,C0+sd*(WI-0.12),1.25,0.12,2.5,0.12]); }
    for(let s=ta+9,i=0;s<tb-6;s+=18,i++){ const sd=i%2?1:-1, lat=C0+sd*(WI-0.25); lamps.push([s,lat,4.1,0.18,0.16,1.3]); wallP.push([s,C0+sd*(WI-0.08),3.6,sd]); flP.push([s,C0+sd*(WI-3.2),0.32]); }
    const put=(list,mat,box)=>{ const im=new THREE.InstancedMesh(box||new THREE.BoxGeometry(1,1,1),mat,list.length); list.forEach((q,i)=>{ at(O,q[0],q[1],q[2]); O.scale.set(q[3],q[4],q[5]); O.updateMatrix(); im.setMatrixAt(i,O.matrix); }); im.frustumCulled=false; G.add(im); return im; };
    put(tr,new THREE.MeshStandardMaterial({color:C2('#6e6a62'),roughness:0.95})); put(br,new THREE.MeshStandardMaterial({color:C2('#4a4c50'),roughness:0.6,metalness:0.4}));
    put(ni,new THREE.MeshStandardMaterial({color:C2('#2a2826'),roughness:1})); put(nf,new THREE.MeshStandardMaterial({color:C2('#e8e4d8'),roughness:0.8})); put(lamps,lampMat);
    const wq=new THREE.InstancedMesh(new THREE.PlaneGeometry(5,4.2),poolW,wallP.length); wallP.forEach((q,i)=>{ at(O,q[0],q[1],q[2],q[3]>0?-Math.PI/2:Math.PI/2); O.scale.set(1,1,1); O.updateMatrix(); im_set(wq,i); }); wq.frustumCulled=false; G.add(wq);
    const fq=new THREE.InstancedMesh(new THREE.PlaneGeometry(6,6),poolW.clone(),flP.length); fq.material.opacity=0.6; flP.forEach((q,i)=>{ P(q[0],q[1],q[2],O.position); O.rotation.set(-Math.PI/2,0,rotY(q[0])); O.updateMatrix(); im_set(fq,i); }); fq.frustumCulled=false; G.add(fq);
    function im_set(im,i){ im.setMatrixAt(i,O.matrix); } }
  // the bright exit (and entrance, seen from inside) — over-exposed daylight filling the opening
  const glowT=tex(256,128,(g,w,h)=>{ const gr=g.createRadialGradient(w/2,h*0.62,4,w/2,h*0.62,w*0.55); gr.addColorStop(0,'rgba(255,255,252,1)'); gr.addColorStop(0.7,'rgba(252,252,246,1)'); gr.addColorStop(1,'rgba(246,246,238,0.9)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  const glow=[]; for(const [ps,face] of [[tb+0.2,Math.PI],[ta-0.2,0]]){ const sh=new THREE.Shape(); bore(sh,WI+0.3,SPR,CR+0.3); const m=new THREE.Mesh(new THREE.ShapeGeometry(sh,24),new THREE.MeshBasicMaterial({map:glowT,transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false}));
    const uv=m.geometry.attributes.uv; for(let i=0;i<uv.count;i++){ uv.setXY(i,(uv.getX(i)+WI)/(2*WI),uv.getY(i)/CR); } at(m,ps,C0,0,face); m.visible=false; G.add(m); glow.push(m); }
  // from outside, the bore reads as a dark hole
  const hole=new THREE.Mesh(new THREE.ShapeGeometry((()=>{ const sh=new THREE.Shape(); bore(sh,WI-0.1,SPR,CR-0.1); return sh; })(),24),new THREE.MeshBasicMaterial({color:0x050505,transparent:true,opacity:0.9,depthWrite:false,fog:false}));
  at(hole,ta+46,C0,0,Math.PI); G.add(hole);
  // headlight: one spot that lives in the scene all the time (adding lights later would recompile every shader)
  const head=new THREE.SpotLight(0xfff0d8,0,170,0.34,0.55,1.15); scene.add(head); scene.add(head.target);
  const beam=new THREE.Mesh(new THREE.ConeGeometry(3.2,70,24,1,true),new THREE.MeshBasicMaterial({color:0xfff2d8,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide}));
  beam.geometry.rotateX(Math.PI/2); beam.geometry.translate(0,0,35); G.add(beam);
  // clear masts, fences, signals and trees that the city/forest pools put inside the bore
  const tall=o=>{ if(!o.isInstancedMesh||o.parent===G) return false; let ch=false; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M4); const e=M4.elements; if(e[0]===0&&e[5]===0) continue; V.setFromMatrixPosition(M4); const s=-V.z; if(s<ta-1||s>tb+1) continue;
      const lat=V.x-tx(s), sy=Math.hypot(e[4],e[5],e[6]); if(lat<-5.5||lat>18.2) continue; if(sy<1.4&&V.y<1.2) continue; if(V.y>CR+0.5&&sy<1.4) continue; o.setMatrixAt(i,ZERO); ch=true; } if(ch) o.instanceMatrix.needsUpdate=true; return ch; };
  scene.traverse(o=>{ if(o.isInstancedMesh) tall(o); });
  { const ver=new Map(), UP=updatePools; updatePools=function(p){ UP(p); if(p<ta-700||p>tb+200) return; [post,overheadBeam,insul,regArm,upole,uarm,trans,fence].forEach(o=>{ if(!o.isInstancedMesh) return; const v=o.instanceMatrix.version; if(ver.get(o)===v) return; tall(o); ver.set(o,o.instanceMatrix.version); }); }; }
  // ── per frame: eye adaptation, glow, headlight ──
  let k=0, mul=1; const sm=u=>{ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); };
  function update(dt,snap){ const s=pos;G.visible=s>ta-720&&s<tb+190; let want=0;
    if(s>ta-12&&s<tb+6) want=sm((s-(ta-12))/40)*(1-0.55*sm((s-(tb-90))/90)); if(s>=tb+6) want=0;
    k=snap?want:k+(want-k)*Math.min(1,dt*(want>k?1.6:0.9)); mul=1-0.95*k;
    const gc=TOD==='night'?0x1c2640:TOD==='dusk'?0xffc890:WX==='rain'?0xc8ccd0:0xffffff; glow[0].material.color.setHex(gc); const inside=s>ta-4&&s<tb+4; glow[0].visible=inside||(s>ta-4&&s<tb+30); glow[0].material.opacity=Math.min(1,0.25+k*1.2)*(s<tb+2?1:Math.max(0,1-(s-tb-2)/10))*(TOD==='night'?0.7:1); glow[1].visible=false;
    hole.visible=s<ta+44; hole.material.opacity=0.92*sm((ta+40-s)/60);
    const on=CTRL.high&&k>0.05; head.intensity=on?3.6/Math.max(0.07,mul):0; P(s+0.6,-0.6,2.2,head.position); P(s+60,-0.6,0.5,head.target.position); head.target.updateMatrixWorld();
    beam.visible=on; beam.material.opacity=on?0.035*k:0; P(s+0.8,-0.6,2.0,beam.position); beam.lookAt(head.target.position); }
  // the frame sets the exposure itself; scale it only while drawing the world
  { const RR=renderer.render.bind(renderer); renderer.render=(sc,cam)=>{ if(sc!==scene||mul>=0.999) return RR(sc,cam); const e=renderer.toneMappingExposure; renderer.toneMappingExposure=e*mul; RR(sc,cam); renderer.toneMappingExposure=e; }; }
  return {update,get k(){ return k; },get expMul(){ return mul; },ta,tb}; })();
{ const uo3=updateOncoming; updateOncoming=function(dt){ uo3(dt); TUN.update(dt); }; }
