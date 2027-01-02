// ═══ more shade: a finer, wider sun shadow, and everything that stands up casts one ═══
if(!Q_LOW){ sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85}); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias=0.025;
  const bb=new THREE.Box3(); scene.traverse(o=>{ if(!o.isMesh||o.castShadow) return; const m=Array.isArray(o.material)?o.material[0]:o.material;
    if(!m||m.isMeshBasicMaterial||m.isSpriteMaterial||m.transparent||m.blending===THREE.AdditiveBlending) return; const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox();
    bb.copy(g.boundingBox); const h=bb.max.y-bb.min.y; if(h>0.4) o.castShadow=true; }); }
// A pair of approach marks inside this line's clearance envelope.
(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#fff';
  ctx.shadowColor='#fff';ctx.shadowBlur=8;
  ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(15,24);ctx.lineTo(241,24);ctx.stroke();
  for(const x of [32,224])for(let i=0;i<3;i++){
    const y=50+65*i;ctx.lineWidth=11;ctx.globalAlpha=1-i*.26;
    ctx.beginPath();ctx.moveTo(x-18,y+39);ctx.lineTo(x,y);ctx.lineTo(x+18,y+39);ctx.stroke();
  }
  const band=new THREE.Mesh(new THREE.PlaneGeometry(2.65,3.4),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false,toneMapped:false,fog:false
  }));
  band.visible=false;scene.add(band);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false})); halo.visible=false; scene.add(halo);
  const COL={85:0xff8a20,55:0xffd23a,45:0xffd23a,0:0xff3a2a};
  // the next restriction ahead of the train
  window.nextRestr=()=>{ const lg=L(), out=[];
    if(pos<lg.limFrom&&effLim(pos)>=LIM_KMH&&effLim(lg.limFrom+.01)===LIM_KMH) out.push({s:lg.limFrom,kmh:LIM_KMH,name:'制限速度',sub:LIM_KMH+' km/h'});
    if((EV.kind==='Y'||EV.kind==='R')&&EV.sig&&pos<EV.sig.s) out.push({s:EV.sig.s,kmh:EV.sig.aspect==='R'?0:55,name:EV.sig.aspect==='R'?txt('閉塞號誌','閉塞信号'):txt('注意號誌','注意信号'),sub:EV.sig.aspect==='R'?txt('停車','停止'):'55 km/h',sig:EV.sig});
    if(EV.kind==='JOKO'&&pos<JK.a) out.push({s:JK.a,kmh:45,name:'徐行',sub:'45 km/h'});
    if(leg===2&&pos<SEA_A) out.push({s:SEA_A,kmh:60,name:'強風規制',sub:'60 km/h'});
    if(EV.kind==='OBST'&&OB.car.visible&&EV.st!=='clear'&&pos<OB.x) out.push({s:OB.x-8,kmh:0,name:'踏切支障',sub:'停止'});
    out.sort((a,b)=>a.s-b.s); const n=out[0]; return n&&n.s-pos<800?n:null; };
  const up=updateLight; updateLight=function(now){ up(now); const n=nextRestr(), t=now/1000;
    if(!n||state!=='run'||camMode!=='cab'||window.DBG_CAM){band.visible=halo.visible=false;return;}
    const col=band.material.color.setHex(COL[n.kmh]??0xffd23a);
    const d=n.s-pos;
    band.visible=d>0&&d<145;
    if(band.visible){
      P(n.s-1.4,0,Y_RT+.052,band.position);
      band.rotation.set(-Math.PI/2,rotY(n.s-1.4),0,'YXZ');
      band.material.opacity=(.88+.11*Math.sin(t*4))*smooth((145-d)/45);
    }
    if(n.sig){ P(n.sig.s,-2.55,4.0,halo.position); halo.material.color.copy(col); const sc=5.5+Math.sin(t*5)*1.5; halo.scale.set(sc,sc,1); halo.visible=true; } else halo.visible=false; };
  window.hintReady=true; })();
// ═══ the sea crossing between Kiriminato and Hoshikawa ═══
const SEA=(()=>{ const band=(x,z)=>{ const sv=-z, lat=x-tx(sv); return lat>-4.4&&lat<16.6; };
  const inZ=z=>-z>SEA_A-2&&-z<SEA_B+2;
  // 1. clear the town out of the water
  const M4=new THREE.Matrix4(), V=new THREE.Vector3(), ZERO=new THREE.Matrix4().makeScale(0,0,0);
  scene.traverse(o=>{ if(o.isInstancedMesh){ let ch=false; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M4); V.setFromMatrixPosition(M4); if(inZ(V.z)&&!band(V.x,V.z)){ o.setMatrixAt(i,ZERO); ch=true; } } if(ch) o.instanceMatrix.needsUpdate=true; }
    else if(o.isMesh&&o.parent===scene){ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if(o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.z)>250) return;
      if(inZ(o.position.z)&&!band(o.position.x,o.position.z)) o.visible=false; } });
  const G=new THREE.Group(); scene.add(G); const C2=h=>new THREE.Color(h).convertSRGBToLinear();
  const std=(c,r,m)=>new THREE.MeshStandardMaterial({color:C2(c),roughness:r==null?0.7:r,metalness:m||0});
  const L=SEA_B-SEA_A;
  G.add(BRIDGE_WATER.create(BRIDGE_WATER.sea));
  for(const sz of [SEA_A,SEA_B]){ P(sz,0,0,V); const sh=new THREE.Mesh(new THREE.BoxGeometry(1600,0.5,10),std('#c8b890',0.95)); sh.position.set(V.x,0.15,V.z); G.add(sh);
    const qw=new THREE.Mesh(new THREE.BoxGeometry(1900,2.6,1.2),std('#9a9a94',0.9)); qw.position.set(0,-.3,V.z+(sz===SEA_A?-5:5)); G.add(qw); }
  // 3. the bridge: a steel truss over the main pair, a plate girder for the third track, piers every 60 m
  const unit=new THREE.BoxGeometry(1,1,1), mem=[], rails=[], GRN=FINISH.surface(lam(0x436a76),'truss');
  const A=new THREE.Vector3(), B=new THREE.Vector3(), UP=new THREE.Vector3(0,1,0), Q=new THREE.Quaternion();
  const bar=(s1,l1,y1,s2,l2,y2,t)=>{ P(s1,l1,y1,A); P(s2,l2,y2,B); const d=B.clone().sub(A), len=d.length(); Q.setFromUnitVectors(UP,d.normalize()); const m=new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5),Q,new THREE.Vector3(t,len,t)); (t<.15?rails:mem).push(m); };
  const PL=12, H=6.6, LS=[-2.9,6.9];
  // Paint one enamelled gusset. Both faces of every upright share the
  // plate, so the rivet pattern and flaked paint cost one draw per pass.
  const plate=document.createElement('canvas');plate.width=128;plate.height=256;
  const ink=plate.getContext('2d');
  const enamel=ink.createLinearGradient(0,0,128,255);
  for(const [x,c] of [[0,'#83b7bf'],[.46,'#527e88'],[1,'#355462']])enamel.addColorStop(x,c);
  ink.fillStyle=enamel;ink.fillRect(0,0,128,256);
  ink.strokeStyle='#203d46';ink.lineWidth=4;ink.strokeRect(2,2,124,252);
  ink.fillStyle='#192e35';ink.fillRect(36,7,56,242);
  for(let y=10;y<220;y+=57){
    ink.fillStyle='#ffcb58';ink.beginPath();ink.moveTo(37,y+23);ink.lineTo(91,y);
    ink.lineTo(91,y+26);ink.lineTo(37,y+49);ink.fill();
  }
  for(let y=19;y<256;y+=44)for(const x of [19,109]){
    ink.fillStyle='#81361e69';ink.fillRect(x-4,y,7,13+(y%18));
    for(const [d,c] of [[3,'#19343f'],[0,'#99b8b9'],[-2,'#56858b']]){
      ink.fillStyle=c;ink.beginPath();ink.arc(x,y+d,d<0?6:8,0,Math.PI*2);ink.fill();
    }
  }
  for(let i=1;i<=720;i++){
    ink.fillStyle=i%3?'#0c272e32':'#e3c59338';
    ink.fillRect(i*53.8%128,i*i*11.6%256,1+i%3,2);
  }
  const paint=new THREE.CanvasTexture(plate);paint.encoding=THREE.sRGBEncoding;
  const fittings=new THREE.InstancedMesh(unit,FINISH.surface(lam(0xffffff,{map:paint}),'box'),2*Math.ceil(L/PL));
  const matrix=new THREE.Matrix4(),scale=new THREE.Vector3(.405,.83,.387);
  fittings.userData.range=Q_LOW?125:240;fittings.receiveShadow=true;G.add(fittings);
  for(let s0=SEA_A; s0<SEA_B; s0+=PL){ const s1=Math.min(SEA_B,s0+PL), k=Math.round((s0-SEA_A)/PL);
    for(const l of LS){ bar(s0,l,0.62,s0,l,0.62+H,0.32); bar(s0,l,0.62+H,s1,l,0.62+H,0.4); bar(s0,l,0.5,s1,l,0.5,0.55); if(k%2) bar(s0,l,0.62,s1,l,0.62+H,0.26); else bar(s0,l,0.62+H,s1,l,0.62,0.26); }
    for(let j=0;j<2;j++){
      const l=LS[j];
      P(s0,l,1.34,A);
      matrix.compose(A,Q.setFromAxisAngle(UP,rotY(s0)),scale);fittings.setMatrixAt(k*2+j,matrix);
      // Continuous safety handrail, stanchions and toe board.
      for(const y of [1.16,1.67])bar(s0,l,y,s1,l,y,.064);
      for(let s=s0+3;s<s1;s+=3)bar(s,l,.72,s,l,1.675,.066);
      bar(s0,l,.81,s1,l,.81,.127);
    }
    bar(s0,LS[0],0.62+H,s0,LS[1],0.62+H,0.28); bar(s0,LS[0],0.62+H,s1,LS[1],0.62+H,0.16); }
  for(const l of LS)bar(SEA_B,l,.62,SEA_B,l,.62+H,.32);
  bar(SEA_B,LS[0],.62+H,SEA_B,LS[1],.62+H,.28);
  const guard=new THREE.InstancedMesh(unit,FINISH.surface(lam(0x68919b),'box'),rails.length);
  rails.forEach((m,i)=>guard.setMatrixAt(i,m));guard.userData.range=Q_LOW?137:262;G.add(guard);
  // One sorted row per beam. When its flanges fall below a pixel, the
  // mobile renderer uses the same transform with a solid profile.
  const truss=new THREE.InstancedMesh(FINISH.girder(),GRN,mem.length);
  mem.forEach((m,i)=>truss.setMatrixAt(i,m));
  truss.userData.range=Q_LOW?72:520;
  truss.castShadow=true;truss.receiveShadow=true;G.add(truss);
  if(Q_LOW){
    const distant=new THREE.InstancedMesh(unit,lam(0x436a76),mem.length);
    distant.instanceMatrix.copy(truss.instanceMatrix);
    distant.userData.range=242;distant.userData.after=truss.userData.range;
    distant.receiveShadow=true;G.add(distant);
  }
  const gird=[]; const gb=(s1,l1,y1,s2,l2,y2,t)=>{ bar(s1,l1,y1,s2,l2,y2,t); gird.push((t<.15?rails:mem).pop()); };
  for(let s0=SEA_A; s0<SEA_B; s0+=30){ const s1=Math.min(SEA_B,s0+30); for(const l of [11.0,14.6]){ gb(s0,l,0.3,s1,l,0.3,1.1); gb(s0,l,1.25,s1,l,1.25,0.08); } }
  const gm=new THREE.InstancedMesh(unit,FINISH.surface(lam(0x5a8a6a),'box'),gird.length); gird.forEach((m,i)=>gm.setMatrixAt(i,m)); gm.castShadow=true; G.add(gm);
  const piers=[]; for(let s0=SEA_A+30; s0<SEA_B-10; s0+=60){ P(s0,2,0,V); const m=new THREE.Matrix4().compose(new THREE.Vector3(V.x,-2.6,V.z),new THREE.Quaternion().setFromAxisAngle(UP,rotY(s0)),new THREE.Vector3(12,6,3.2)); piers.push(m);
    P(s0,12.8,0,V); piers.push(new THREE.Matrix4().compose(new THREE.Vector3(V.x,-2.6,V.z),new THREE.Quaternion().setFromAxisAngle(UP,rotY(s0)),new THREE.Vector3(5.2,6,3.2))); }
  const pm=new THREE.InstancedMesh(unit,std('#b8b4aa',0.95),piers.length); piers.forEach((m,i)=>pm.setMatrixAt(i,m)); G.add(pm);
  // 4. the harbour at Kiriminato: a quay, container stacks, two gantry cranes
  const quay=(s,lat,w,d)=>{ P(s,lat,0,V); const q=new THREE.Mesh(new THREE.BoxGeometry(w,2.5,d),std('#a8a49a',0.9)); q.position.set(V.x,-.25,V.z); G.add(q); return V.clone(); };
  const qc=quay(SEA_A+45,-95,110,70); const CC=['#c84a3a','#3a6ab8','#e8a020','#2a8a6a','#8a8a8a','#d86a2a'];
  const ctr=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,2.6,6),new THREE.MeshStandardMaterial({roughness:0.7}),96); let ci=0;
  for(let r=0;r<8;r++) for(let c=0;c<4;c++) for(let h=0;h<3;h++){ if(ci>=96) break; const m=new THREE.Matrix4().makeTranslation(qc.x-38+r*9,1.0+1.3+h*2.6,qc.z+12+c*6.4); ctr.setMatrixAt(ci,m); ctr.setColorAt(ci,C2(CC[(r*7+c*3+h)%CC.length])); ci++; }
  ctr.count=ci; ctr.castShadow=true; G.add(ctr);
  const crane=(x,z)=>{ const w=std('#d84030',0.6,0.3), wh=std('#f2f0ea',0.6,0.3), g=new THREE.Group(); g.position.set(x,1,z); G.add(g);
    for(const [dx,dz] of [[-7,-5],[7,-5],[-7,5],[7,5]]){ const lg=new THREE.Mesh(new THREE.BoxGeometry(1,24,1),(dx>0)?w:wh); lg.position.set(dx,12,dz); g.add(lg); }
    const bm=new THREE.Mesh(new THREE.BoxGeometry(2,2,52),w); bm.position.set(0,25,-12); g.add(bm); const cab=new THREE.Mesh(new THREE.BoxGeometry(4,3,4),wh); cab.position.set(0,22.5,-14); g.add(cab);
    g.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); };
  crane(qc.x-30,qc.z-26); crane(qc.x+12,qc.z-26);
  // 5. an island with a lighthouse near Hoshikawa, and boats on the water
  P(SEA_B-170,95,0,V); const isl=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:C2('#6a7a4a'),flatShading:true,roughness:0.95})); isl.scale.set(34,7,24); isl.position.set(V.x,-1.5,V.z); G.add(isl);
  const lh=new THREE.Group(); lh.position.set(V.x+6,4.5,V.z); G.add(lh); const lw=std('#f4f2ec',0.6), lr=std('#c83a32',0.6);
  for(let k=0;k<5;k++){ const t=new THREE.Mesh(new THREE.CylinderGeometry(1.7-k*0.12,1.82-k*0.12,2.4,14),k%2?lr:lw); t.position.y=1.2+k*2.4; t.castShadow=true; lh.add(t); }
  const lamp=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,1.4,12),new THREE.MeshStandardMaterial({color:0xfff4c0,emissive:0xffe080,emissiveIntensity:0.8})); lamp.position.y=12.9; lh.add(lamp);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(1.4,1.4,12),lr); cap.position.y=14.3; lh.add(cap);
  const boats=[]; for(const [s0,lat,sp,c] of [[SEA_A+380,-140,4,'#f2f0ea'],[SEA_A+760,-260,-3,'#c84a3a'],[SEA_A+540,150,2.5,'#2a5a8a']]){ const b=new THREE.Group(); G.add(b);
    const hull=new THREE.Mesh(new THREE.BoxGeometry(5,1.6,16),std(c,0.6)); hull.position.y=0.8; b.add(hull); const bow=new THREE.Mesh(new THREE.ConeGeometry(2.5,4,4),std(c,0.6)); bow.rotation.x=Math.PI/2; bow.rotation.y=Math.PI/4; bow.position.set(0,0.8,10); bow.scale.set(1,1,0.6); b.add(bow);
    const cab=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.4,4.5),std('#f4f4f2',0.6)); cab.position.set(0,2.8,-3); b.add(cab); b.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); boats.push({b,s0,lat,sp}); }
  // 6. keep traffic and walkers off the water every frame
  const DYN=()=>{ const a=[busBody,...TWINS.all,carHead,carTail]; for(const k in JIM){ a.push(JIM[k].m,JIM[k].far,JIM[k].g); } return a; }; let dyn=null;
  // Move along a smooth offshore course. Keep the bow aligned to travel,
  // with slower pitch and roll than the wavelets. The walk camera shares it.
  function sail(t){
    for(let i=0;i<boats.length;i++){
      const q=boats[i];
      q.b.visible=BRIDGE_WATER.sea.mesh.visible;
      if(!q.b.visible)continue;
      const phase=t*q.sp/142+q.lat;
      const s=q.s0+142*Math.sin(phase),bearing=Math.cos(phase)*q.sp;
      q.b.position.set(tx(q.s0)+q.lat+17*Math.cos(phase),BRIDGE_WATER.sea.level-.23+.097*Math.sin(t*1.48+phase),-s);
      const vx=-17*Math.sin(phase)*q.sp/142;
      BRIDGE_WATER.wakes[i].set(q.b.position.x,-s,vx,-bearing);
      q.b.rotation.set(.018*Math.sin(t*1.24+phase),Math.atan2(vx,-bearing),.039*Math.cos(t*1.55+phase),'YXZ');
    }
  }
  function update(dt,t){
    if(!dyn) dyn=DYN(); dyn.forEach(o=>{ if(!o||!o.isInstancedMesh) return; let ch=false; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M4); V.setFromMatrixPosition(M4); if((inZ(V.z)||THEME.killTraffic(-V.z))&&V.y>-50){ M4.elements[13]=-500; o.setMatrixAt(i,M4); ch=true; } } if(ch) o.instanceMatrix.needsUpdate=true; }); }
  // windsock and a "strong wind 60" board at the bridge head
  const sock=new THREE.Group(); P(SEA_A-20,-4.2,0,V); sock.position.copy(V); G.add(sock); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,6,8),std('#d8dcdf',0.4,0.6)); pole.position.y=3; sock.add(pole);
  const bag=new THREE.Group(); bag.position.set(0,5.8,0); sock.add(bag); for(let k=0;k<4;k++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.32-k*0.06,0.38-k*0.06,0.5,10,1,true),std(k%2?'#f4f4f0':'#d83a2a',0.7)); c.material.side=THREE.DoubleSide; c.rotation.z=Math.PI/2; c.position.x=0.25+k*0.5; bag.add(c); }
  const bt=document.createElement('canvas'); bt.width=128; bt.height=160; { const g=bt.getContext('2d'); g.fillStyle='#f2c21a'; g.fillRect(0,0,128,160); g.fillStyle='#111'; g.fillRect(6,6,116,148); g.fillStyle='#f2c21a'; g.font='bold 34px sans-serif'; g.textAlign='center'; g.fillText('強風',64,52); g.font='bold 64px Helvetica'; g.fillText('60',64,128); }
  const bTex=new THREE.CanvasTexture(bt); bTex.encoding=THREE.sRGBEncoding; const board=new THREE.Mesh(new THREE.PlaneGeometry(0.8,1.0),new THREE.MeshBasicMaterial({map:bTex})); P(SEA_A-60,-3.6,3.0,V); board.position.copy(V); board.rotation.y=rotY(SEA_A-60); G.add(board);
  const bp=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.6,8),std('#9aa0a6',0.5,0.5)); bp.position.set(V.x,1.3,V.z+0.02); G.add(bp);
  // sea sounds: gusting wind, the odd gull, a whoosh as each truss panel passes
  let A2=null, lastPanel=-1, warned=false, gullT=3;
  function audio(dt,t){ if(!ac||!bus) return; if(!A2){ A2={}; A2.wF=filt('bandpass',420,0.6); A2.wG=gn(0); wire(loopSrc(brownBuf),A2.wF,A2.wG,bus); A2.hF=filt('highpass',2400,0.5); A2.hG=gn(0); wire(loopSrc(noiseBuf),A2.hF,A2.hG,bus); }
    const T=ac.currentTime, on=inSea(pos)||Math.abs(pos-(SEA_A+SEA_B)/2)<(SEA_B-SEA_A)/2+150, wind=leg===2, gust=0.5+0.5*Math.sin(t*0.7)*Math.sin(t*0.23+1);
    A2.wG.gain.setTargetAtTime(on?(0.035+0.05*gust)*(wind?1.6:1)+v*0.0007:0,T,0.4); A2.wF.frequency.setTargetAtTime(300+gust*380,T,0.5); A2.hG.gain.setTargetAtTime(on?0.006+0.012*gust*(wind?1.5:1):0,T,0.4);
    if(inSea(pos)&&state==='run'){ const pn=Math.floor((pos-SEA_A)/12); if(pn!==lastPanel&&lastPanel>=0&&v>3) burst(650+v*14,'bandpass',0.09,Math.min(0.07,v*0.0028),0,0.7); lastPanel=pn; } else lastPanel=-1;
    gullT-=dt; if(on&&gullT<=0){ gullT=4+Math.random()*7; const n=2+Math.floor(Math.random()*2); for(let k=0;k<n;k++){ const t0=T+k*0.32, o=ac.createOscillator(), f=filt('bandpass',1900,2.5), g=ac.createGain(); o.type='triangle';
        o.frequency.setValueAtTime(1500,t0); o.frequency.linearRampToValueAtTime(2400,t0+0.07); o.frequency.linearRampToValueAtTime(1300,t0+0.24); g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.03,t0+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t0+0.26);
        o.connect(f); f.connect(g); g.connect(bus); if(revSend) g.connect(revSend); o.start(t0); o.stop(t0+0.3); } }
    if(leg===2&&state==='run'&&!warned&&pos>SEA_A-420&&pos<SEA_A){ warned=true; playClip('al_atsp',0.7); pop('強風規制  60km/h','#f2c21a'); } if(leg!==2) warned=false; }
  const up0=update; function update2(dt,t){ up0(dt,t); bag.rotation.y=0.25*Math.sin(t*1.7); bag.rotation.z=-0.08+0.06*Math.sin(t*3.1); audio(dt,t); }
  return {update:update2,inZ,band,sail}; })();
{ const ef0=effLim; effLim=function(p){ const l=ef0(p); return (leg===2&&inSea(p))?Math.min(l,60):l; }; }
{ const ut3=updateTraffic; updateTraffic=function(dt,p){ ut3(dt,p); SEA.update(dt||0.016,performance.now()/1000); }; }
