// PEOPLE — one crowd renderer shared by platforms and pavements
// ═══════════════════════════════════════════════════════════════
// Platform life. Before the train arrives people line up at the door marks and
// turn to watch it come in; when the doors open, passengers step off first and
// head for the stairs, then the queue boards. Others sit, chat or stroll.
const people=[], PLAT=[];
STATIONS.forEach((st,i)=>{ for(const side of [-1,1]){
  const edge=side<0?-1.72:5.72, wdt=side<0?6.4:5.4, zS=-(st.s+PLAT_FWD), zE=-(st.s-PLAT_BACK), zc=(zS+zE)/2, L=zE-zS, roofL=L*0.74, rz=zc-L*0.05;
  const stairZ=rz+roofL*0.35, benches=[]; for(let z=zS+25; z<zE-8; z+=24) benches.push(z);
  const doors=[]; if(side<0) for(let c=0;c<6;c++) for(const f of [0.13,0.38,0.62,0.87]) doors.push(-(st.s-(c*20.1+f*19.5)));
  PLAT.push({st:i,side,edge,wdt,stairZ,doors});
  const add=(role,x,z,extra)=>{ const q=Object.assign({st:i,side,edge,role,x,z,x0:x,z0:z,face:side<0?-Math.PI/2:Math.PI/2,sc:0.9+rnd()*0.18,ph:rnd()*20,
    mode:role==='alight'?'hidden':'idle',spd:1.1+rnd()*0.35,stairZ,dir:rnd()<0.5?1:-1,range:6+rnd()*14,pause:0,qi:0,doorZ:0,delay:0},extra||{}); q.face0=q.face; people.push(q); return q; };
  const nWait=side<0?48:28, nWalk=side<0?2:1, nChat=side<0?3:2;
  for(let k=0;k<nWait;k++) add('wait',edge+side*(0.95+rnd()*1.9),-(st.s-4-Math.pow(rnd(),1.7)*(PLAT_BACK-18)));
  for(let k=0;k<(side<0?60:30);k++) add('wait',edge+side*(0.95+rnd()*2.9),-(st.s-4-Math.pow(rnd(),1.3)*(PLAT_BACK-12)),{rush:true});
  for(let k=0;k<nWalk;k++) add('walk',edge+side*(2.0+rnd()*2.2),-(st.s-15-rnd()*(PLAT_BACK-30)));
  for(let k=0;k<nChat;k++){ const z=-(st.s-20-rnd()*(PLAT_BACK-40)), x=edge+side*(2.6+rnd()*1.4);
    const a1=add('chat',x,z-0.45,{face:0}), a2=add('chat',x,z+0.45,{face:Math.PI}); a1.face0=0; a2.face0=Math.PI; }
  benches.slice(0,side<0?3:2).forEach(bz=>{ if(rnd()<0.8) add('sit',edge+side*3.33,bz+(rnd()-0.5)*1.4); });
  if(side<0){ for(let k=0;k<10;k++) add('alight',edge,0); add('staff',edge+side*2.7,-(st.s+5)); }
} });
const doorMarks=[]; PLAT.forEach(q=>q.doors.forEach(dz=>doorMarks.push({x:q.edge+q.side*1.15,z:dz})));
const dmG=new THREE.BoxGeometry(0.95,0.012,0.1), dmM=lam(0x1f9a78), dm=add(new THREE.InstancedMesh(dmG,dmM,doorMarks.length*2),false,true);
const dtM=lam(0xf2f2ee), dt3=add(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16,0.16,0.012,3),dtM,doorMarks.length),false,true);
doorMarks.forEach((d,i)=>{ for(const e of [0,1]){ dummy.position.set(d.x,PLAT_Y+0.01,d.z+(e?0.6:-0.6)); dummy.rotation.set(0,0,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); dm.setMatrixAt(i*2+e,dummy.matrix); }
  dummy.position.set(d.x-0.25,PLAT_Y+0.012,d.z); dummy.rotation.set(0,Math.PI/2,0); dummy.updateMatrix(); dt3.setMatrixAt(i,dummy.matrix); });
// platform screen doors (可動式ホーム柵): low grey barriers with gates at every car door
const HD=[], HG=[]; let hdOpen=0;
STATIONS.forEach((st,i)=>{ for(const side of [-1,1]){ const edge=side<0?-1.72:5.72, x=edge+side*0.5; let ops=[];
  if(side<0) ops=PLAT.find(q=>q.st===i&&q.side<0).doors.slice(); else for(let c=0;c<6;c++) for(const f of [0.13,0.38,0.62,0.87]) ops.push(-(st.s-PLAT_BACK+6+c*20.1+f*19.5));
  ops.sort((a,b)=>a-b); const zS=-(st.s+PLAT_FWD)+2, zE=-(st.s-PLAT_BACK)-1.5, OW=2.0; let z=zS;
  const h0=HD.length; ops.forEach(oz=>{ if(oz-OW/2<zS||oz+OW/2>zE) return; if(oz-OW/2-z>0.3) HD.push({x,z0:z,z1:oz-OW/2}); HG.push({x,oz,st:i,side}); z=oz+OW/2; }); if(zE-z>0.3) HD.push({x,z0:z,z1:zE});
  if(side<0){ const cz=-(st.s-0.75), g=0.5; for(let k=HD.length-1;k>=h0;k--){ const q=HD[k]; if(q.z0<cz-g&&q.z1>cz+g){ HD.splice(k,1,{x,z0:q.z0,z1:cz-g},{x,z0:cz+g,z1:q.z1}); } } } } });
const hdBody=IM(new THREE.BoxGeometry(0.16,0.8,1),lam(0xc9cdd1),HD.length,true,true), hdTop=IM(new THREE.BoxGeometry(0.26,0.1,1),lam(0x7a8288),HD.length,false,false), hdBand=IM(new THREE.BoxGeometry(0.17,0.08,1),lam(0x1f9a78),HD.length,false,false);
HD.forEach((q,k)=>{ const L=q.z1-q.z0, zc=(q.z0+q.z1)/2; for(const [m,y] of [[hdBody,0.4],[hdTop,0.85],[hdBand,0.68]]){ dummy.position.set(q.x,PLAT_Y+y,zc); dummy.rotation.set(0,0,0); dummy.scale.set(1,1,L); dummy.updateMatrix(); m.setMatrixAt(k,dummy.matrix); } });
const hdGate=IM(new THREE.BoxGeometry(0.1,0.74,0.97),lam(0xdfe2e5),HG.length*2,false,false), hdGlass=IM(new THREE.BoxGeometry(0.11,0.3,0.7),lam(0x8aa0b0),HG.length*2,false,false);
function placeGates(k,open,index=k){ const q=HG[k]; for(const e of [-1,1]){ const z=q.oz+e*(0.49+open*0.93); dummy.position.set(q.x,PLAT_Y+0.37,z); dummy.rotation.set(0,0,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); hdGate.setMatrixAt(index*2+(e>0?1:0),dummy.matrix);
  dummy.position.y=PLAT_Y+0.52; dummy.updateMatrix(); hdGlass.setMatrixAt(index*2+(e>0?1:0),dummy.matrix); } }

let gateCenter=-1e6,gateTarget=-1;
function updateScreenDoors(dt){
  const st=state==='boarding'?leg:leg+1;
  const want=(state==='boarding'||state==='stopped')&&doorOpen?1:0;
  if(gateTarget===st&&hdOpen===want&&Math.abs(pos-gateCenter)<24)return;
  if(gateTarget!==st)hdOpen=0;
  gateTarget=st;gateCenter=pos;
  hdOpen+=(want-hdOpen)*Math.min(1,dt*2.8);
  if(Math.abs(hdOpen-want)<.002)hdOpen=want;
  let n=0;
  HG.forEach((q,k)=>{if(Math.abs(STATIONS[q.st].s-pos)<535)placeGates(k,q.st===st&&q.side<0?hdOpen:0,n++);});
  hdGate.count=hdGlass.count=n*2; hdGate.instanceMatrix.needsUpdate=true; hdGlass.instanceMatrix.needsUpdate=true;
}
const platCrowd=new Crowd();
people.forEach((p,i)=>{ p.st2=platCrowd.style(i,p.role==='staff'?'staff':false); p.st2.sit=p.role==='sit'; p.st2.gest=p.role==='chat'&&rnd()<0.7; if(p.role==='sit') p.st2.para=false; });
function moveTo(p,tx,tz,dt,spd){ const dx=tx-p.x, dz=tz-p.z, d=Math.hypot(dx,dz); if(d<0.06) return true;
  const st=Math.min(d,dt*spd); p.x+=dx/d*st; p.z+=dz/d*st; p.face=Math.atan2(-dx,-dz); return false; }
function faceToward(p,tx,tz,dt){ const want=Math.atan2(-(tx-p.x),-(tz-p.z)); let d=want-p.face; d=Math.atan2(Math.sin(d),Math.cos(d)); p.face+=d*Math.min(1,dt*2.5); }
// ── close-up stand-ins: during the platform scenes the ~30 people nearest the camera are drawn with the refined figures ──
const HERO_VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.72,side:THREE.DoubleSide});
function compactFigure(root){ root.updateMatrixWorld(true); const by=new Map();
  root.traverse(o=>{ if(!o.isMesh) return; const mt=Array.isArray(o.material)?o.material[0]:o.material; if(mt.map) return; if(!by.has(o.parent)) by.set(o.parent,[]); by.get(o.parent).push(o); });
  by.forEach((list,parent)=>{ const pos=[],nor=[],col=[], v=new THREE.Vector3(), n=new THREE.Vector3(), nm=new THREE.Matrix3();
    list.forEach(o=>{ o.updateMatrix(); nm.getNormalMatrix(o.matrix); const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry, P=g.attributes.position, N=g.attributes.normal, c=(Array.isArray(o.material)?o.material[0]:o.material).color;
      for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(o.matrix); pos.push(v.x,v.y,v.z); n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor.push(n.x,n.y,n.z); col.push(c.r,c.g,c.b); }
      parent.remove(o); });
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const m=new THREE.Mesh(G,HERO_VC); m.castShadow=false; m.receiveShadow=true; parent.add(m); });
  return root; }
let stopClock=-1;
function drawPeople(dt){
  const lg=L(), destK=lg.to===STATIONS[leg+1]?leg+1:-1, remain=lg.stopS-pos, arriving=state==='run'&&remain<260&&remain>-5;
  if(state==='stopped'&&doorsGo) stopClock+=dt; else stopClock=-1; updateScreenDoors(dt);
  START_SIG.forEach(q=>{ const red=state==='stopped'&&q.k===leg+1; q.lr.material.color.copy(red?C(0xff3020):C(0x331111)); q.lg.material.color.copy(red?C(0x113322):C(0x40ff90));
    q.gw.material.color.copy(red?C(0xff3020):C(0x40ff90)); q.gw.position.set(0,red?0.22:-0.22,0.18); });
  people.forEach((p,i)=>{ const near=Math.abs(-p.z-pos)<320; if(!near) return; p.drawn=true; p.ph+=dt;
    let moving=false; const here=p.st===destK;
    if(p.rush&&!RUSH){ platCrowd.hide(i); return; }
    if(p.mode==='hidden'||p.mode==='gone'){ platCrowd.hide(i); return; }
    if(p.role==='walk'&&p.mode==='idle'){ if(p.pause>0) p.pause-=dt; else { const tz=p.z0+p.dir*p.range; if(moveTo(p,p.x0,tz,dt,p.spd*0.85)){ p.dir*=-1; p.pause=1+rnd()*4; } else moving=true; } }
    if(p.role==='wait'&&p.mode==='idle'&&here&&p.side<0&&arriving){ const P0=PLAT.find(q=>q.st===p.st&&q.side<0);
      let best=null,bd=1e9; P0.doors.forEach(dz=>{ const d=Math.abs(dz-p.z); if(d<bd){ bd=d; best=dz; } });
      if(best!=null&&bd<14){ P0.q=P0.q||{}; const n=P0.q[best]=(P0.q[best]||0)+1; p.qi=n-1; p.doorZ=best; p.mode='toQueue'; } }
    if(p.mode==='toQueue'){ const row=Math.floor(p.qi/2), tx=p.edge+p.side*(1.05+row*1.5), tz=p.doorZ+(p.qi%2?1.0:-1.0); if(moveTo(p,tx,tz,dt,1.25)){ p.mode='queue'; p.face=p.side<0?-Math.PI/2:Math.PI/2; } else moving=true; }
    if(p.role==='staff'){ p.st2.gest=(arriving&&here)||(replayS!=null&&here); }
    if(p.mode==='queue'||(p.mode==='idle'&&(p.role==='wait'||p.role==='staff'))){
      if(replayS!=null&&here){ const hp=P(replayS,0,2,new THREE.Vector3()); faceToward(p,hp.x,hp.z,dt); }
      else if(arriving&&here&&remain<200){ const cam=P(pos,-0.4,2,new THREE.Vector3()); faceToward(p,cam.x,cam.z,dt); }
      else if(p.mode==='queue'){ faceToward(p,p.edge-p.side*3,p.z,dt); }
      else { p.face+=(p.face0+0.35*Math.sin(p.ph*0.13+i)-p.face)*Math.min(1,dt*0.8); } }
    if(here&&stopClock>=0){
      if(p.role==='alight'&&p.mode==='hidden'){}
      if(p.mode==='queue'&&stopClock>3.2+p.qi*0.8){ p.mode='board'; }
      if(p.mode==='board'){ moving=true; if(moveTo(p,p.edge-p.side*0.55,p.z,dt,1.1)){ p.mode='gone'; platCrowd.hide(i); return; } }
      if(p.mode==='alight'){ moving=true; if(moveTo(p,p.edge+p.side*2.4,p.z,dt,1.3)) p.mode='leave'; }
      if(p.mode==='leave'){ moving=true; if(moveTo(p,p.edge+p.side*2.6,p.stairZ,dt,1.35)){ p.mode='gone'; platCrowd.hide(i); return; } } }
  }); }
function boardAt(k){ const P0=PLAT.find(q=>q.st===k&&q.side<0); if(!P0) return; let n=0;
  people.forEach(p=>{ if(p.st===k&&p.role==='alight'&&p.mode==='hidden'&&n<10){ const dz=P0.doors[Math.floor(rnd()*Math.min(8,P0.doors.length))];
    p.x=p.edge-p.side*0.5; p.z=dz+(rnd()-0.5)*0.5; p.face=p.side<0?Math.PI/2:-Math.PI/2; p.mode='hidden';
    setTimeout(()=>{ if(p.mode==='hidden') p.mode='alight'; },1000+n*380); n++; } });
  people.forEach(p=>{ if(p.st===k&&p.side<0&&p.role==='wait'&&p.mode==='idle'&&Math.abs(-p.z-STATIONS[k].s+60)<62&&rnd()<0.5){ p.mode='toQueue'; p.qi=6; p.doorZ=P0.doors[Math.floor(rnd()*P0.doors.length)]; } }); }
// ═══════════════════════════════════════════════════════════════
// RIVER & TRUSS BRIDGE, BLOCK SIGNALS, ATS COILS, TURNOUTS
// ═══════════════════════════════════════════════════════════════
const BR_SPAN=64;
{ const Rs=RIVER_S, rw=46;
  const waterTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#3c5866'; g.fillRect(0,0,w,h);
    for(let i=0;i<700;i++){ g.fillStyle=`rgba(${rnd()<0.5?200:30},${rnd()<0.5?220:50},${rnd()<0.5?230:60},0.12)`; g.fillRect(rnd()*w,rnd()*h,6+rnd()*22,1); } },true);
  waterTex.repeat.set(60,2);
  const water=add(new THREE.Mesh(new THREE.PlaneGeometry(1900,rw),phong(0xffffff,0xffe0c0,120,{map:waterTex})),false,true);
  water.rotation.x=-Math.PI/2; water.position.set(0,0.06,-Rs);
  // banks and revetment walls stop short of the railway corridor, so nothing crosses the track
  const xL=P(Rs,-4.2,0,new THREE.Vector3()).x, xR=P(Rs,16.8,0,new THREE.Vector3()).x, spans=[[-950,xL],[xR,950]];
  [-1,1].forEach(e=>spans.forEach(([a,b])=>{ const w2=b-a, cx=(a+b)/2;
    const bk=add(new THREE.Mesh(new THREE.BoxGeometry(w2,1.2,4.5),lam(0x6a6656)),false,true); bk.position.set(cx,0.1,-(Rs+e*(rw/2+1.6))); bk.rotation.x=e*0.35;
    const rv=add(new THREE.Mesh(new THREE.BoxGeometry(w2,0.9,0.5),lam(0x8e8a80)),true,true); rv.position.set(cx,0.6,-(Rs+e*(rw/2+3.8))); }));
  // Warren truss sides + overhead lattice: the girders sweep past the windscreen
  const wtTex=ctex(2048,208,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#fff'; g.lineJoin='round';
    g.lineWidth=9; g.strokeRect(5,6,w-10,h-12); const cell=w/10;
    for(let x=0;x<w;x+=cell){ g.lineWidth=8; g.beginPath(); g.moveTo(x,h-6); g.lineTo(x+cell/2,6); g.lineTo(x+cell,h-6); g.stroke();
      g.lineWidth=4; g.beginPath(); g.moveTo(x+cell/2,6); g.lineTo(x+cell/2,h-6); g.stroke(); } },false,true);
  const trussMat=lam(0x6e7a82,{alphaMap:wtTex,alphaTest:0.5,side:THREE.DoubleSide});
  const lattDepth=(am)=>new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,alphaMap:am,alphaTest:0.5,side:THREE.DoubleSide});
  for(const lat of [-2.35,6.35]){ const pl=add(new THREE.Mesh(new THREE.PlaneGeometry(BR_SPAN,6.3),trussMat),true,false);
    P(Rs,lat,0.6+3.15,pl.position); pl.rotation.y=rotY(Rs)+Math.PI/2; pl.customDepthMaterial=lattDepth(wtTex);
    for(const y of [0.62,6.9]){ const ch=add(new THREE.Mesh(new THREE.BoxGeometry(0.34,0.36,BR_SPAN),lam(0x56626a)),true,false); P(Rs,lat,y,ch.position); ch.rotation.y=rotY(Rs); } }
  const ohTex=ctex(1024,256,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#fff'; g.lineCap='round';
    for(let x=0;x<=w;x+=128){ g.lineWidth=10; g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    for(let x=0;x<w;x+=128){ g.lineWidth=4; g.beginPath(); g.moveTo(x,6); g.lineTo(x+128,h-6); g.moveTo(x+128,6); g.lineTo(x,h-6); g.stroke(); }
    g.lineWidth=8; g.strokeRect(4,4,w-8,h-8); },false,true);
  ohTex.wrapS=THREE.RepeatWrapping; ohTex.repeat.set(2,1);
  const oh=add(new THREE.Mesh(new THREE.PlaneGeometry(BR_SPAN,8.7),lam(0x7a868e,{alphaMap:ohTex,alphaTest:0.5,side:THREE.DoubleSide})),true,false);
  oh.customDepthMaterial=lattDepth(ohTex); P(Rs,2,6.95,oh.position); oh.rotation.set(-Math.PI/2,0,rotY(Rs)+Math.PI/2,'YXZ'); oh.rotation.set(-Math.PI/2,0,0); oh.rotateZ(Math.PI/2);
  for(const e of [-1,1]){ const pt=add(new THREE.Mesh(new THREE.BoxGeometry(9.1,1.1,0.5),lam(0x56626a)),true,false); P(Rs+e*BR_SPAN/2,2,6.6,pt.position); pt.rotation.y=rotY(Rs);
    const ab=add(new THREE.Mesh(new THREE.BoxGeometry(12,3.5,3),lam(0x9a968c)),true,true); P(Rs+e*(BR_SPAN/2+1),2,-1.2,ab.position); ab.rotation.y=rotY(Rs); }
  for(const t of TRACKS) for(const e of [-0.72,0.72]){ const gd=add(new THREE.Mesh(new THREE.BoxGeometry(0.34,0.7,BR_SPAN),lam(0x4a5258)),true,true); P(Rs,t+e,0.0,gd.position); gd.rotation.y=rotY(Rs); }
  const walk=add(new THREE.Mesh(new THREE.BoxGeometry(0.9,0.08,BR_SPAN),lam(0x6a6e72)),false,true); P(Rs,-1.6,0.36,walk.position); walk.rotation.y=rotY(Rs);
  // the third track crosses on its own plate-girder span beside the truss
  for(const e of [-0.72,0.72]){ const gd=add(new THREE.Mesh(new THREE.BoxGeometry(0.4,1.6,BR_SPAN),lam(0x3e5a6a)),true,true); P(Rs,12.8+e,-0.4,gd.position); gd.rotation.y=rotY(Rs); }
  const dk3=add(new THREE.Mesh(new THREE.BoxGeometry(4.2,0.3,BR_SPAN),lam(0x8a8a86)),false,true); P(Rs,12.8,0.2,dk3.position); dk3.rotation.y=rotY(Rs);
  for(const e of [-1,1]){ const rl=add(new THREE.Mesh(new THREE.BoxGeometry(0.06,0.9,BR_SPAN),lam(0x3e5a6a)),true,false); P(Rs,12.8+e*2.05,0.8,rl.position); rl.rotation.y=rotY(Rs); }
  for(const e of [-1,1]){ const ab=add(new THREE.Mesh(new THREE.BoxGeometry(5,3.5,3),lam(0x9a968c)),true,true); P(Rs+e*(BR_SPAN/2+1),12.8,-1.2,ab.position); ab.rotation.y=rotY(Rs); }
  const deckS=add(new THREE.Mesh(new THREE.BoxGeometry(8.5,0.34,BR_SPAN),lam(0x8a8a86)),false,true); P(Rs,2,0.2,deckS.position); deckS.rotation.y=rotY(Rs);
}
const onBridge=s=>Math.abs(s-RIVER_S)<BR_SPAN/2||inSea(s);
// automatic block signals, each with its number plate
const BLOCK=[]; for(let s=260;s<ROUTE_END-200;s+=400){ if(nearStation(s)<260||nearXing(s)||Math.abs(s-RIVER_S)<60||nearBridge(s)) continue; BLOCK.push(s); }
const BLK=[];
BLOCK.forEach((s,i)=>{ const lamps=[]; P(s,-2.55,0,_v); box(0.14,4.8,0.14,M.steel,_v.x,2.4,_v.z,true);
  const hd=new THREE.Group(); hd.position.set(_v.x,4.55,_v.z); hd.rotation.y=rotY(s); scene.add(hd);
  box(0.5,1.25,0.28,M.dark,0,0,0,true,false,hd); box(0.9,0.9,0.02,lam(0x111111),0,0,-0.15,false,false,hd);
  [0.37,0,-0.37].forEach((y,k)=>{ const lm=new THREE.Mesh(new THREE.CircleGeometry(0.12,16),new THREE.MeshBasicMaterial({color:k===2?C(0x5dffa8):C(0x281f1f),toneMapped:k!==2}));
    lm.position.set(0,y,0.15); hd.add(lm); lamps.push(lm); const hood=box(0.3,0.04,0.2,M.dark,0,y+0.15,0.24,false,false,hd); });
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x66ffaa),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
  gl.scale.set(1.7,1.7,1); gl.position.set(0,-0.37,0.2); hd.add(gl); BLK.push({s,lamps,gl});
  plane(0.46,0.3,tmat(plainTex(String(12+i*2),'#111','#fff',56,128,80)),0,-0.9,0.15,0,hd); });
// ATS ground coils: the yellow boxes between the rails
const coilS=[...BLOCK.map(s=>s-28), ...STATIONS.map(st=>st.s-22), ...STATIONS.slice(1).map(st=>st.s-455), ...LEGS.map(l=>l.limFrom-30)];
// (ATS coils removed: from the cab they read as debris on the line)
// crossovers before and after every station — you hear them as a burst of clatter
const TURN=[]; STATIONS.forEach((st,i)=>{ if(i>0) TURN.push(st.s-PLAT_BACK-70); if(i<STATIONS.length-1) TURN.push(st.s+48); });
const XO_L=30, xoK=4/XO_L, xoN=Math.ceil(XO_L/3);
// (crossover rails removed from view; their clatter is still heard)
// ═══ things that happen on the way: signal aspects, a slow section with track workers, a blocked crossing ═══
function setAspect(b,a){ const on={G:0,Y:1,R:2}[a], col=[0x5dffa8,0xffc040,0xff3a2a]; b.lamps.forEach((m,k)=>{ m.material.color.copy(k===on?C(col[k]):C(0x281f1f)); m.material.toneMapped=k!==on; m.material.needsUpdate=true; });
  b.gl.position.y=[0.37,0,-0.37][on]; b.gl.material.color.copy(C(col[on])); b.aspect=a; }
BLK.forEach(b=>setAspect(b,'G'));
const EV={res:[],kind:null};
const EVK=['Y','JOKO','R','OBST','JOKO','Y','R','OBST','Y'];
// the slow section (leg 2): track workers, cones, flashing lamps and the boards
const JK=(()=>{ const l=LEGS[1], a=l.startS+l.dist*0.12, b=a+320, A=PM.ACC;
  const flag=col=>q=>{ const h=q.hands[1]; PM.mesh(new THREE.CylinderGeometry(0.008,0.008,0.6,5),PM.mat('#6a4a2a',0.6),h,0,-0.2,0.04); const f=PM.mesh(new THREE.PlaneGeometry(0.34,0.26),PM.mat(col,0.8,0,{side:THREE.DoubleSide}),h,0.17,0.02,0.04); };
  const vest={top:'#f27a1a',bottom:'#3a4a5a',shoes:'#2a2a2a',skin:'#dcb08c',hair:'#16110c',hairStyle:'short'};
  const crew=[]; [[a-140,0,'#c8201a',true],[a+60,Math.PI/2,null,false],[a+130,Math.PI/2+0.4,null,false],[a+210,Math.PI/2-0.3,'#1f9a4a',false]].forEach(([s,ry,fc,look])=>{
    const o=Object.assign({},vest,{pose:look?{aR:{x:-2.6,z:0.2,el:0.1}}:{aR:{x:0.1,z:0.1,el:0.4}},extras:[A.schoolHat()].concat(fc?[flag(fc)]:[])});
    const f=compactFigure(PM.buildPerson(o)); f.visible=false; P(s,-3.25,0.08,f.position); f.rotation.y=rotY(s)+ry; scene.add(f); crew.push({f,s,look,base:f.userData.rig?f.userData.rig.shs[1].rotation.x:0}); });
  const cones=[]; for(let s=a;s<b;s+=12) cones.push(s); const cone=IM(new THREE.ConeGeometry(0.18,0.55,8),lam(0xf27a1a),cones.length,false,false); cones.forEach((s,i)=>place(cone,i,s,-2.95,0.36)); cone.visible=false;
  const lamps=[]; for(let s=a;s<b;s+=40){ P(s,-2.95,0.9,_v); const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xffb020),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})); g.position.copy(_v); g.scale.set(1.2,1.2,1); g.visible=false; scene.add(g); lamps.push(g); }
  const sg=(s,txt,bg,fg)=>{ P(s,-2.6,2.2,_v); const m=plane(0.7,0.7,tmat(plainTex(txt,bg,fg,40,128,128)),_v.x,_v.y,_v.z,rotY(s)); m.visible=false; return m; };
  const signs=[sg(a-300,'徐予','#f2c21a','#111'),sg(a,'45','#f2c21a','#111'),sg(b,'解','#1f9a4a','#fff')];
  return {a,b,crew,cone,lamps,signs}; })();
// move a scene object along the line by ds metres, keeping its offset from the track and its heading relative to it
function shiftAlong(o,ds){ const s0=-o.position.z, lat=o.position.x-tx(s0); const r0=o.rotation.y-rotY(s0); P(s0+ds,lat,o.position.y,o.position); o.rotation.y=rotY(s0+ds)+r0; }
JK.moveTo=function(na){ const d=na-JK.a; if(Math.abs(d)<0.5) return; JK.crew.forEach(c=>{ shiftAlong(c.f,d); c.s+=d; }); JK.lamps.forEach(g=>shiftAlong(g,d)); JK.signs.forEach(m=>shiftAlong(m,d));
  for(let i=0;i<JK.cone.count;i++) place(JK.cone,i,na+i*12,-2.95,0.36); JK.cone.instanceMatrix.needsUpdate=true; JK.a=na; JK.b=na+320; };
// the blocked crossing (leg 4): a car stuck on the rails and the special signal that warns the driver
const OB=(()=>{ const l=LEGS[3], x=l.xings[1]||l.xings[0], car=PM.buildCar(PM.CARS.kei); P(x,0.6,0.55,car.position); car.rotation.y=rotY(x)+0.25; car.visible=false; scene.add(car);
  const sp=x-640; P(sp,-2.8,0,_v); const pole=box(0.14,4.2,0.14,M.steel,_v.x,2.1,_v.z,true);
  const hd=new THREE.Group(); hd.position.set(_v.x,4.1,_v.z); hd.rotation.y=rotY(sp); scene.add(hd); box(0.9,0.9,0.2,lam(0x111111),0,0,0,false,false,hd);
  const lm=[]; for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; const m=new THREE.Mesh(new THREE.CircleGeometry(0.1,12),new THREE.MeshBasicMaterial({color:C(0x331111),toneMapped:false})); m.position.set(Math.sin(a)*0.28,Math.cos(a)*0.28,0.11); hd.add(m);
    const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff2a14),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,opacity:0})); g.scale.set(1.3,1.3,1); g.position.copy(m.position).z+=0.05; hd.add(g); lm.push({m,g}); }
  const O={x,car,sp,lm,cx0:car.position.x,pole,hd};
  O.moveTo=nx=>{ const d=nx-O.x; if(Math.abs(d)<0.5) return; P(nx,0.6,0.55,car.position); car.rotation.y=rotY(nx)+0.25; if(pole) shiftAlong(pole,d); shiftAlong(hd,d); O.x=nx; O.sp=nx-640; O.cx0=car.position.x; };
  return O; })();
function effLim(p){ const lg=L(); let q=(p>lg.limFrom&&p<lg.limTo)?LIM_KMH:MAX_KMH;
  if((EV.kind==='Y'||EV.kind==='R')&&EV.sig&&EV.sig.aspect==='Y'&&p>EV.sig.s-5&&p<EV.end) q=Math.min(q,55);
  if(EV.kind==='JOKO'&&p>JK.a&&p<JK.b) q=Math.min(q,45);
  return q; }
function setupEvents(){ const lg=L(); EV.kind=SHIFT.exercise==='crossing'?'OBST':SHIFT.exercise==='red'?'R':SHIFT.practice?'free':EVK[leg]; EV.res=[]; EV.ebOK=false; EV.st='idle'; EV.said={}; EV.wait=0; EV.sig=null;
  BLK.forEach(b=>setAspect(b,'G'));
  if(EV.kind==='Y'||EV.kind==='R'){ const c=BLK.filter(b=>b.s>lg.startS+lg.dist*0.3&&b.s<lg.stopS-450); EV.sig=c.length?c[Math.floor(c.length/2)]:null;
    if(EV.sig){ setAspect(EV.sig,EV.kind); const nx=BLK.find(b=>b.s>EV.sig.s+50); EV.end=nx?nx.s:EV.sig.s+400; } }
  if(EV.kind==='JOKO') JK.moveTo(lg.startS+lg.dist*0.12); if(EV.kind==='OBST'){ const xs=lg.xings[1]||lg.xings[0]; if(xs) OB.moveTo(xs); }
  const jk=EV.kind==='JOKO'; JK.crew.forEach(c=>c.f.visible=jk); JK.cone.visible=jk; JK.lamps.forEach(g=>g.visible=jk); JK.signs.forEach(m=>m.visible=jk);
  const ob=EV.kind==='OBST'; OB.car.visible=ob; OB.car.position.x=OB.cx0; EV.hornT=0; }
function once(k,f){ if(!EV.said[k]){ EV.said[k]=true; f(); } }
function updateEvents(prev,dt){ const lg=L(), kmh=v*3.6, now=performance.now();
  if(EV.sig){ const b=EV.sig;
    if(EV.kind==='Y'&&prev<b.s-600&&pos>=b.s-600) once('y',()=>{ playClip('c_chui',0.8); pop('閉塞  注意  55','#ffc040'); });
    if(EV.kind==='R'){ if(b.aspect==='R'){ if(prev<b.s-650&&pos>=b.s-650) once('r',()=>{ playClip('c_teishi',0.8); pop('閉塞  停止信号','#ff5a4a',true); });
        if(v<0.05&&pos>b.s-220&&pos<b.s){ EV.wait+=dt; if(EV.wait>7){ setAspect(b,'Y'); playClip('c_chui',0.8); pop('閉塞  注意  55','#ffc040'); EV.res.push(['停止信号 遵守',100,2]); } }
        if(prev<b.s&&pos>=b.s){ atsTrip=true; atsTrips++; EV.res.push(['信号冒進',-300,-10]); pop('信号冒進  ATS','#ff3a2a',true); setAspect(b,'Y'); } } }
    if(prev<EV.end&&pos>=EV.end&&b.aspect==='Y') once('ye',()=>{ playClip('c_heisoku',0.8); }); }
  if(EV.kind==='JOKO'){ if(prev<JK.a-300&&pos>=JK.a-300) once('j1',()=>{ playClip('c_jk_yokoku',0.8); pop('徐行予告  45','#f2c21a'); });
    if(prev<JK.a&&pos>=JK.a) once('j2',()=>{ playClip('c_jk',0.8); EV.jmax=0; }); if(pos>JK.a&&pos<JK.b) EV.jmax=Math.max(EV.jmax||0,kmh);
    if(prev<JK.b&&pos>=JK.b) once('j3',()=>{ playClip('c_jk_kaijo',0.8); if((EV.jmax||0)<=46) EV.res.push(['徐行 遵守',100,2]); });
    if(hornT>0&&pos>JK.a-420&&pos<JK.a) once('jh',()=>{ setTimeout(()=>playClip('c_keiteki',0.8),600); EV.res.push(['警笛 合図',50,1]); });
    JK.crew.forEach(c=>{ if(!c.f.userData.rig) return; const near=pos>c.s-280&&pos<c.s+10; c.f.userData.rig.shs[1].rotation.x=c.look?(near?-2.6+Math.sin(now/180)*0.4:-0.2):(near?-2.4:c.base); });
    JK.lamps.forEach((g,i)=>g.material.opacity=Math.floor(now/450+i)%2?0.95:0.15); }
  if(EV.kind==='OBST'){ const blocked=OB.car.visible&&EV.st!=='clear', flash=blocked&&pos>OB.sp-900;
    OB.lm.forEach((q,k)=>{ const on=flash&&Math.floor(now/140)%5===k; q.m.material.color.copy(on?C(0xff2a14):C(0x331111)); q.g.material.opacity=on?1:0; });
    if(flash&&pos>OB.sp-700) once('o1',()=>{ playClip('c_tokuhatsu',0.85); pop('特殊信号  停止','#ff3a2a',true); EV.ebOK=true; });
    if(blocked&&v<0.05&&pos<OB.x-6&&pos>OB.sp-300){ EV.wait+=dt; if(EV.wait>5){ EV.st='clear'; EV.res.push(['踏切支障 停止',150,3]); pop('障害物 除去  進行','#8fe0a0'); } }
    if(EV.st==='clear'&&OB.car.visible){ OB.car.position.x+=dt*4; if(OB.car.position.x>OB.cx0+14) OB.car.visible=false; }
    if(blocked&&prev<OB.x-5&&pos>=OB.x-5&&v>0.5){ EV.st='clear'; OB.car.visible=false; EV.res.push(['踏切 衝突',-400,-20]); pop('踏切障害  衝突','#ff3a2a',true); thunk(0.5); burst(500,'bandpass',0.6,0.4,0); } } }
// ═══════════════════════════════════════════════════════════════
// ONCOMING TRAIN
// ═══════════════════════════════════════════════════════════════
const CAR_L=19.5, CAR_W=2.95;
// Japanese EMUs: a commuter set in the E233 manner, and a limited express
const TRAIN_TYPES={
  local:{ body:['#d4d8dc','#eef0f2','#b4b9be'], band:'#1f9a78', band2:'#16614c', doors:[0.13,0.38,0.62,0.87], dest:'各停 燈野', num:'クハE233-12', mask:true },
  keihin:{ body:['#d4d8dc','#eef0f2','#b4b9be'], band:'#00a7db', band2:'#006fa8', doors:[0.13,0.38,0.62,0.87], dest:'快速 燈野', num:'クハE233-1022', mask:true },
  exp:  { body:['#f2f2ee','#ffffff','#d8d8d2'], band:'#2a3f8a', band2:'#c8a020', doors:[0.08,0.92], dest:'特急 あまみ', num:'クハE257-5', mask:false } };
function jpSide(T){ return ctex(1024,200,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,T.body[0]); gr.addColorStop(0.45,T.body[1]); gr.addColorStop(1,T.body[2]);
  g.fillStyle=gr; g.fillRect(0,0,w,h);
  if(T.mask){ g.fillStyle='rgba(0,0,0,0.05)'; for(let x=0;x<w;x+=5) g.fillRect(x,h*0.68,1,h*0.24); }
  const dw=0.066*w, dx=T.doors.map(d=>d*w);
  const glass=(x0,x1,y0,y1)=>{ const gg=g.createLinearGradient(0,y0,0,y1); gg.addColorStop(0,'#2a3644'); gg.addColorStop(0.45,'#6a7e90'); gg.addColorStop(1,'#1e2832');
    g.fillStyle='#101418'; g.fillRect(x0-3,y0-3,x1-x0+6,y1-y0+6); g.fillStyle=gg; g.fillRect(x0,y0,x1-x0,y1-y0); };
  const segs=[]; let prev=w*0.025; dx.forEach(x=>{ segs.push([prev,x-dw/2-8]); prev=x+dw/2+8; }); segs.push([prev,w*0.975]);
  segs.forEach(([a,b])=>{ if(b-a<30) return; const n=T.mask?Math.max(1,Math.round((b-a)/95)):1; for(let k=0;k<n;k++){ const x0=a+(b-a)*k/n+4, x1=a+(b-a)*(k+1)/n-4;
    glass(x0,x1,h*0.2,h*(T.mask?0.55:0.5)); if(T.mask){ g.fillStyle='#101418'; g.fillRect((x0+x1)/2-1,h*0.2,2,h*0.35); } } });
  dx.forEach(x=>{ g.fillStyle=T.mask?'#c4c9ce':'#e8e8e4'; g.fillRect(x-dw/2,h*0.1,dw,h*0.84); g.fillStyle='#8a9096'; g.fillRect(x-1,h*0.1,2,h*0.84);
    glass(x-dw/2+7,x-3,h*0.2,h*0.52); glass(x+3,x+dw/2-7,h*0.2,h*0.52); g.strokeStyle='#4a5056'; g.lineWidth=2; g.strokeRect(x-dw/2,h*0.1,dw,h*0.84);
    g.fillStyle='#e8c21a'; g.fillRect(x-dw/2+4,h*0.6,8,8); });
  g.fillStyle=T.band; g.fillRect(0,h*0.58,w,h*0.075); g.fillStyle=T.band2; g.fillRect(0,h*0.655,w,h*(T.mask?0.012:0.03));
  if(T.mask){ g.fillStyle=T.band; g.fillRect(0,h*0.13,w,h*0.02); }
  g.fillStyle='#2a2e32'; g.font='bold 13px Helvetica'; g.fillText(T.num,w*0.47,h*0.83);
  g.fillStyle='#1f6fb4'; g.fillRect(w*0.2,h*0.24,18,12); g.fillStyle='#fff'; g.font='bold 9px '+FONT_ZH; g.fillText('優先席',w*0.2+1,h*0.24+10);
  g.fillStyle='#3a3e42'; g.fillRect(0,h*0.93,w,h*0.07); }); }
function jpSideEm(T){ return ctex(1024,200,(g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h); g.fillStyle='#f0dcb8';
  const dw=0.066*w; let prev=w*0.025; T.doors.map(d=>d*w).forEach(x=>{ g.fillRect(prev+4,h*0.22,x-dw/2-8-prev-8,h*0.3); prev=x+dw/2+8; }); g.fillRect(prev+4,h*0.22,w*0.975-prev-8,h*0.3); }); }
function jpFront(T,tail){ return [ctex(256,256,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,T.body[1]); gr.addColorStop(1,T.body[2]); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle='#0a0d10'; g.beginPath(); if(T.mask){ g.moveTo(6,10); g.lineTo(250,10); g.lineTo(246,148); g.lineTo(10,148); } else { g.moveTo(14,24); g.lineTo(242,24); g.quadraticCurveTo(256,110,236,138); g.lineTo(20,138); g.quadraticCurveTo(0,110,14,24); } g.closePath(); g.fill();
    const rf=g.createLinearGradient(0,20,w,140); rf.addColorStop(0,'rgba(150,180,210,0.3)'); rf.addColorStop(0.4,'rgba(255,255,255,0.04)'); rf.addColorStop(1,'rgba(150,180,210,0.2)'); g.fillStyle=rf; g.fill();
    g.fillStyle='#050505'; g.fillRect(64,T.mask?16:30,128,22); g.fillStyle='#050505'; g.fillRect(16,T.mask?16:30,34,18);
    g.fillStyle=T.band; g.fillRect(0,154,w,18); g.fillStyle=T.band2; g.fillRect(0,172,w,T.mask?4:8);
    g.fillStyle='#1a1c1e'; g.fillRect(22,186,54,22); g.fillRect(180,186,54,22); g.fillStyle='#e8e8e8'; g.fillRect(26,190,26,14); g.fillRect(184,190,26,14);
    g.fillStyle='#8a1a14'; g.fillRect(54,190,18,14); g.fillRect(212,190,18,14);
    g.fillStyle='#2a2e32'; g.font='bold 14px Helvetica'; g.textAlign='center'; g.fillText('1742',128,236); }),
  ctex(256,256,(g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h);
    if(!tail){ g.fillStyle='#ff9a2a'; g.font='bold 17px '+FONT_ZH; g.textAlign='center'; g.fillText(T.dest,128,T.mask?33:47); g.fillStyle='#ff9a2a'; g.font='bold 13px Courier New'; g.fillText('17M',33,T.mask?30:44);
      g.fillStyle='#fffaf0'; g.fillRect(26,190,26,14); g.fillRect(184,190,26,14); }
    else { g.fillStyle='#ff2a14'; g.fillRect(54,190,18,14); g.fillRect(212,190,18,14); } })]; }
const endTex=ctex(128,128,(g)=>{ g.fillStyle='#c4c8cc'; g.fillRect(0,0,128,128); g.fillStyle='#5a6066'; g.fillRect(38,12,52,116); g.fillStyle='#2e3c4a'; g.fillRect(46,22,36,36); });
const mRoof=lam(0x8e959b), mUnder=lam(0x2a2d30), mBogie=lam(0x1e2124), mWheel=phong(0x3a3a3a,0x777777,40), mEnd=lam(0xffffff,{map:endTex}), mPanto=lam(0x3a3e42);
const roofShape=new THREE.Shape(); roofShape.moveTo(-CAR_W/2,0);
for(let k=0;k<=12;k++){ const a=Math.PI*(k/12); roofShape.lineTo(-Math.cos(a)*CAR_W/2,Math.sin(a)*0.34); }
const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:CAR_L,bevelEnabled:false}); roofGeo.translate(0,0,-CAR_L/2);
const TMAT={}; for(const k in TRAIN_TYPES){ const T=TRAIN_TYPES[k], fr=jpFront(T,false), tl=jpFront(T,true);
  TMAT[k]={ side:phong(0xffffff,0xcccccc,70,{map:jpSide(T),emissiveMap:jpSideEm(T),emissive:C(0xffffff),emissiveIntensity:0.5}),
    front:phong(0xffffff,0xeeeeee,110,{map:fr[0],emissiveMap:fr[1],emissive:C(0xffffff)}), tail:phong(0xffffff,0xeeeeee,110,{map:tl[0],emissiveMap:tl[1],emissive:C(0xffffff)}) }; }
function makeCar(type,front,tail,panto){ const g=new THREE.Group(), M=TMAT[type];
  const body=new THREE.Mesh(new THREE.BoxGeometry(CAR_W,2.75,CAR_L),[M.side,M.side,mRoof,mUnder,front?M.front:mEnd,tail?M.tail:mEnd]);
  body.position.y=2.395; shadowy(body,true,true); g.add(body);
  const roof=new THREE.Mesh(roofGeo,mRoof); roof.position.y=3.77; shadowy(roof,true,false); g.add(roof);
  for(const z of (type==='exp'?[-4,4]:[-5.5,5.5])) box(2.1,0.36,3.0,lam(0xb8bcc0),0,4.25,z,true,false,g);
  for(const z of [-5,0,5]) box(2.3,0.5,3.2,mUnder,0,0.78,z,true,false,g);
  for(const bz of [-6.9,6.9]){ box(2.25,0.32,2.6,mBogie,0,0.72,bz,true,false,g);
    for(const wz of [-1.05,1.05]) for(const wx of [-0.72,0.72]){ const wl=new THREE.Mesh(new THREE.CylinderGeometry(0.43,0.43,0.13,14),mWheel); wl.rotation.z=Math.PI/2; wl.position.set(wx,0.43,bz+wz); g.add(wl); } }
  if(panto){ const pz=panto*6.4; box(1.2,0.12,1.3,mUnder,0,4.16,pz,false,false,g);
    for(const x of [-0.45,0.45]){ const ins=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.18,8),lam(0x6a3a2a)); ins.position.set(x,4.3,pz); g.add(ins); }
    const a1=box(0.08,0.08,1.35,mPanto,0,4.6,pz+0.4,false,false,g); a1.rotation.x=-0.55;       // single-arm: lower arm
    const a2=box(0.06,0.06,1.5,mPanto,0,5.0,pz-0.25,false,false,g); a2.rotation.x=0.5;         // upper arm
    box(1.75,0.06,0.16,lam(0x2a2e32),0,5.32,pz-0.85,false,false,g); }
  if(front||tail){ const z=(front?1:-1)*(CAR_L/2+0.2);
    const sk=box(2.7,0.55,0.12,lam(0x3a3e42),0,0.95,z,true,false,g); sk.rotation.x=(front?-1:1)*0.35;
    box(0.36,0.3,0.7,mBogie,0,1.05,z+(front?0.2:-0.2),false,false,g); }
  if(!front) box(1.2,2.1,0.7,mUnder,0,2.25,CAR_L/2+0.25,false,false,g);
  // All rigid untextured underfloor, wheel and pantograph geometry shares a draw.
  const solid=o=>o.isMesh&&o!==body&&o!==roof;
  const equipment=new THREE.Mesh(bakeGroup(g,false,solid),new THREE.MeshLambertMaterial({vertexColors:true}));
  for(const part of [...g.children])if(solid(part))g.remove(part);
  equipment.castShadow=true;g.add(equipment);
  return g; }
function makeSet(type){ const set=[]; for(let j=0;j<6;j++){ const c=makeCar(type,j===0,j===5,j===1?1:(j===4?-1:0)); c.visible=false; scene.add(c); set.push(c); } return set; }
const SETS={local:makeSet('local'),exp:makeSet('exp'),keihin:makeSet('keihin')};
// a rapid on the parallel line: it drifts alongside, overtakes or falls behind
const par={head:-1e9,v:0,active:false,done:false,t:0,bias:0};
function updateParallel(dt){ const lg=L();
  if(!par.active&&!par.done&&state==='run'&&pos>lg.startS+80&&pos<lg.startS+lg.dist*0.45){ par.active=true; par.done=true; const ahead=Math.random()<0.5;
    par.head=pos+(ahead?40:-150); par.v=Math.max(10,v); par.t=0; par.bias=ahead?-2:5; }
  if(par.active){ par.t+=dt; const tgt=clamp(v*3.6+par.bias+Math.sin(par.t*0.11)*7,25,95)/3.6; par.v+=(tgt-par.v)*Math.min(1,dt*0.25); par.head+=par.v*dt;
    if(par.head>pos+800||par.head<pos-950) par.active=false; }
  SETS.keihin.forEach((c,j)=>{ c.visible=par.active; if(!par.active) return; const s=par.head-(j*(CAR_L+0.6)+CAR_L/2); P(s,12.8,Y_RT,c.position); c.rotation.set(0,rotY(s)+Math.PI,0); }); }
const oncoming={cars:SETS.local,head:1e9,active:false,passed:false,type:'local'};
const hLamps=[0,1].map(()=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xfff2d0),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
  s.scale.set(2.6,2.6,1); s.visible=false; scene.add(s); return s; });
// a train standing at the opposite platform of some stations
const standSet=makeSet('local'), STAND_AT=[1,3];
function updateStanding(){ const k=leg+1, st=STATIONS[k], show=STAND_AT.includes(k)&&Math.abs(pos-st.s)<520;
  standSet.forEach((m,j)=>{ m.visible=show; if(!show) return; const s=st.s-PLAT_BACK+6+j*(CAR_L+0.6)+CAR_L/2; P(s,4,Y_RT,m.position); m.rotation.set(0,rotY(s),0); }); }
// our own train, seen only from the platform during the arrival scene: sliding doors and a lit interior
const DOOR_F=[0.13,0.38,0.62,0.87];
const leafTex=ctex(64,192,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#b8bdc2'); gr.addColorStop(0.5,'#dfe2e5'); gr.addColorStop(1,'#aeb3b8');
  g.fillStyle=gr; g.fillRect(0,0,w,h); g.fillStyle='#101418'; g.fillRect(10,26,44,78); const gl=g.createLinearGradient(0,26,0,104); gl.addColorStop(0,'#2a3644'); gl.addColorStop(1,'#5a6e80'); g.fillStyle=gl; g.fillRect(13,29,38,72);
  g.fillStyle='#e8c21a'; g.fillRect(8,120,10,10); g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(0,0,3,h); });
const interiorTex=ctex(128,192,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#fff4dc'); gr.addColorStop(0.18,'#c8b89a'); gr.addColorStop(0.75,'#8a7c68'); gr.addColorStop(1,'#5a524a');
  g.fillStyle=gr; g.fillRect(0,0,w,h); g.fillStyle='#d8d8d0'; g.fillRect(58,10,8,h-30); g.fillStyle='#2a5a8a'; g.fillRect(0,110,34,40); g.fillRect(94,110,34,40);
  g.fillStyle='#6a6a64'; g.fillRect(0,h-20,w,20); g.fillStyle='#e8c21a'; g.fillRect(0,h-22,w,3); });
const leafMat=phong(0xffffff,0xdddddd,80,{map:leafTex}), interiorMat=new THREE.MeshBasicMaterial({map:interiorTex});
const ownSet=[]; let ownOpen=0;
for(let j=0;j<6;j++){ const c=makeCar('local',j===0,j===5,j===1?1:(j===4?-1:0)); c.visible=false; c.userData.leaves=[];
  DOOR_F.forEach(f=>{ const z=CAR_L/2-f*CAR_L;
    const inn=new THREE.Mesh(new THREE.PlaneGeometry(1.28,1.95),interiorMat); inn.rotation.y=Math.PI/2; inn.position.set(CAR_W/2+0.008,2.05,z); c.add(inn);
    for(const sg of [-1,1]){ const lf=new THREE.Mesh(new THREE.BoxGeometry(0.03,1.95,0.645),leafMat); lf.position.set(CAR_W/2+0.022,2.05,z+sg*0.322); lf.castShadow=true; c.add(lf); c.userData.leaves.push({m:lf,z0:z+sg*0.322,sg}); } });
  if(j===0){ const z=CAR_L/2-0.75, cm=new THREE.MeshBasicMaterial({color:0x2a2e34});
    const inn=new THREE.Mesh(new THREE.PlaneGeometry(0.62,1.82),cm); inn.rotation.y=Math.PI/2; inn.position.set(CAR_W/2+0.008,2.02,z); c.add(inn);
    const lf=new THREE.Mesh(new THREE.BoxGeometry(0.03,1.82,0.62),leafMat); lf.position.set(CAR_W/2+0.024,2.02,z); lf.castShadow=true; c.add(lf); c.userData.crew={m:lf,z0:z}; }
  if(j===0) for(const lx of [-1.05,1.05]){ const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xfff4dc),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
    hl.scale.set(1.6,1.6,1); hl.position.set(lx,1.72,CAR_L/2+0.3); c.add(hl); const fl=hl.clone(); fl.material=hl.material.clone(); fl.material.opacity=0.35; fl.scale.set(6,4,1); c.add(fl); }
  scene.add(c); ownSet.push(c); }
function updateOwn(dt){ const show=camMode==='platform'; ownOpen+=((doorOpen&&state==='stopped'?1:0)-ownOpen)*Math.min(1,dt*1.7); const base=replayS!=null?replayS:pos;
  ownSet.forEach((c,j)=>{ c.visible=show; if(!show) return; const s=base-(j*(CAR_L+0.6)+CAR_L/2); P(s,0,Y_RT,c.position); c.rotation.set(0,rotY(s)+Math.PI,0);
    c.userData.leaves.forEach(q=>q.m.position.z=q.z0+q.sg*0.64*ownOpen); }); }
function updateOncoming(dt){ updateStanding(); updateOwn(dt); updateParallel(dt); if(!oncoming.active) return; oncoming.head-=(oncoming.type==='exp'?24:17)*dt;
  oncoming.cars.forEach((m,j)=>{ const s=oncoming.head+j*(CAR_L+0.6)+CAR_L/2; P(s,4,Y_RT,m.position); m.rotation.set(0,rotY(s),0); m.visible=true; });
  P(oncoming.head-0.15,4-1.05,1.8,hLamps[0].position); P(oncoming.head-0.15,4+1.05,1.8,hLamps[1].position); hLamps.forEach(l=>l.visible=true);
  if(!hornedFar && oncoming.head<pos+160){ hornedFar=true; if(Math.random()<0.6) farHorn(); }
  if(!oncoming.passed && oncoming.head<pos){ oncoming.passed=true; passBy(); }
  if(oncoming.head+130<pos-40){ oncoming.active=false; oncoming.cars.forEach(m=>m.visible=false); hLamps.forEach(l=>l.visible=false); } }
// ═══════════════════════════════════════════════════════════════
