// ═══════════════════════════════════════════════════════════════
// REFINED MODELS (figures & cars) — namespaced so they cannot clash with the scene helpers
// ═══════════════════════════════════════════════════════════════
let PM_LOW=false;
const NO_PILLARS=true;
const PM=(()=>{
// Refined figures and cars for 環海線 運轉士 — preview builders.
// Everything is procedural: lathe-turned torsos, tapered limbs with round joints,
// sculpted hair, layered clothing; cars from extruded side profiles with bevels.
const C3=h=>new THREE.Color(h).convertSRGBToLinear();
const MAT={}; function mat(hex,rough=0.8,metal=0,extra){ const k=hex+'_'+rough+'_'+metal+(extra?JSON.stringify(Object.keys(extra)):'');
  if(!extra&&MAT[k]) return MAT[k]; const m=new THREE.MeshStandardMaterial(Object.assign({color:C3(hex),roughness:rough,metalness:metal},extra||{})); if(!extra) MAT[k]=m; return m; }
function mesh(g,m,parent,x=0,y=0,z=0){ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=true; o.receiveShadow=true; if(parent) parent.add(o); return o; }
function lathe(profile,seg=18){ return new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),seg); }
// a limb segment: tapered, capped with spheres so joints read as round
function limb(parent,r0,r1,L,m){ const g=new THREE.Group(); parent.add(g);
  const c=mesh(new THREE.CylinderGeometry(r1,r0,L,14),m,g,0,-L/2,0); mesh(new THREE.SphereGeometry(r0*0.97,14,10),m,g,0,0,0);
  const end=new THREE.Group(); end.position.y=-L; g.add(end); return {g,end}; }
function faceTex(opt){ const cv=document.createElement('canvas'); cv.width=cv.height=256; const g=cv.getContext('2d');
  // features sized to real proportions (eye spacing ≈ one eye-width), a little enlarged for readability
  const cx=128, ey=opt.eyeY||112, gap=opt.gap||44, ew=opt.ew||17, eh=opt.closed?2:(opt.eh||11), F=opt.female, kid=opt.kid;
  const brow=opt.browCol||'rgba(46,32,22,0.92)', iris=opt.iris||'#4a2e1c';
  g.lineCap='round'; g.lineJoin='round';
  for(const s of [-1,1]){ g.strokeStyle=brow; g.lineWidth=F?5:7; g.beginPath(); g.moveTo(cx+s*(gap-ew+2),ey-24+(opt.brow||0)); g.quadraticCurveTo(cx+s*(gap+2),ey-33-(opt.brow||0),cx+s*(gap+ew+4),ey-25); g.stroke(); }
  for(const s of [-1,1]){ const ex=cx+s*gap;
    g.fillStyle='#fbf8f4'; g.beginPath(); g.ellipse(ex,ey,ew,eh,0,0,6.28); g.fill();
    if(!opt.closed){ g.save(); g.beginPath(); g.ellipse(ex,ey,ew,eh,0,0,6.28); g.clip();
      const ir=g.createRadialGradient(ex,ey+1,1,ex,ey+1,kid?10:9); ir.addColorStop(0,'#120a06'); ir.addColorStop(0.45,iris); ir.addColorStop(1,'#1a100a');
      g.fillStyle=ir; g.beginPath(); g.arc(ex+s*0.5,ey+1,kid?10:9,0,6.28); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(ex+3,ey-3,2.8,0,6.28); g.fill(); g.beginPath(); g.arc(ex-3,ey+4,1.3,0,6.28); g.fill();
      g.fillStyle='rgba(0,0,0,0.18)'; g.fillRect(ex-ew,ey-eh,ew*2,3); g.restore(); }
    g.strokeStyle='#1e140e'; g.lineWidth=F?3.6:3; g.beginPath(); g.ellipse(ex,ey,ew+0.5,eh+0.5,0,Math.PI*1.02,Math.PI*1.98); g.stroke();
    if(F&&!opt.closed){ for(let k=0;k<3;k++){ const a=Math.PI*(1.08+k*0.1)*(s<0?1:1); const x0=ex+s*(ew-2-k*4), y0=ey-eh+1+k*0.5; g.lineWidth=2; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x0+s*4,y0-4); g.stroke(); } }
    g.strokeStyle='rgba(120,80,60,0.35)'; g.lineWidth=1.6; g.beginPath(); g.ellipse(ex,ey+1,ew-2,eh+1,0,Math.PI*0.15,Math.PI*0.85); g.stroke();
    if(!F&&!kid){ g.strokeStyle='rgba(120,80,60,0.25)'; g.beginPath(); g.moveTo(ex-ew+3,ey-eh-5); g.quadraticCurveTo(ex,ey-eh-8,ex+ew-3,ey-eh-5); g.stroke(); } }
  g.strokeStyle='rgba(150,95,72,0.45)'; g.lineWidth=2.4; g.beginPath(); g.moveTo(cx-2,ey+8); g.quadraticCurveTo(cx-5,ey+30,cx-9,ey+36); g.stroke();
  g.fillStyle='rgba(120,70,55,0.45)'; for(const s of [-1,1]){ g.beginPath(); g.ellipse(cx+s*6,ey+38,3.2,2,0,0,6.28); g.fill(); }
  const my=ey+56+(kid?-4:0), mw=F?15:17;
  if(F){ g.fillStyle=opt.lip||'#c8606a'; g.beginPath(); g.moveTo(cx-mw,my); g.quadraticCurveTo(cx-5,my-5,cx,my-2); g.quadraticCurveTo(cx+5,my-5,cx+mw,my); g.quadraticCurveTo(cx,my+9+(opt.smile||0),cx-mw,my); g.fill(); }
  g.strokeStyle=F?'rgba(120,40,48,0.9)':'rgba(130,70,60,0.85)'; g.lineWidth=F?2.2:3; g.beginPath(); g.moveTo(cx-mw,my); g.quadraticCurveTo(cx,my+4+(opt.smile||0),cx+mw,my); g.stroke();
  if(!F){ g.strokeStyle='rgba(150,95,80,0.35)'; g.lineWidth=2; g.beginPath(); g.moveTo(cx-8,my+9); g.quadraticCurveTo(cx,my+12,cx+8,my+9); g.stroke(); }
  if(opt.blush||F||kid){ for(const s of [-1,1]){ const bg=g.createRadialGradient(cx+s*54,ey+34,1,cx+s*54,ey+34,20); bg.addColorStop(0,'rgba(236,120,120,'+(opt.blush?0.3:0.16)+')'); bg.addColorStop(1,'rgba(236,120,120,0)'); g.fillStyle=bg; g.fillRect(cx+s*54-20,ey+14,40,40); } }
  if(opt.wrinkle){ g.strokeStyle='rgba(120,80,60,0.32)'; g.lineWidth=2; for(const s of [-1,1]){ g.beginPath(); g.moveTo(cx+s*24,ey+34); g.quadraticCurveTo(cx+s*30,ey+50,cx+s*22,ey+66); g.stroke(); g.beginPath(); g.moveTo(cx+s*(gap+ew+2),ey-2); g.lineTo(cx+s*(gap+ew+9),ey-6); g.stroke(); } }
  if(opt.beard){ g.fillStyle='rgba(40,30,24,0.2)'; g.beginPath(); g.ellipse(cx,my+10,34,18,0,0,Math.PI); g.fill(); }
  if(opt.mustache){ g.fillStyle=opt.mustache; g.beginPath(); g.moveTo(cx-18,my-4); g.quadraticCurveTo(cx,my-12,cx+18,my-4); g.quadraticCurveTo(cx,my-2,cx-18,my-4); g.fill(); }
  if(opt.stubble){ g.fillStyle='rgba(50,40,34,0.12)'; for(let k=0;k<260;k++){ const a=Math.random()*Math.PI, rr=28+Math.random()*16; g.fillRect(cx+Math.cos(a)*rr*1.1,my-6+Math.sin(a)*rr*0.7,1.5,1.5); } }
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t; }
// ── the figure ─────────────────────────────────────────────────
// o: {skin, hair, hairStyle, top, bottom, skirt, shoes, jacket, lapel, tie, shirt, collar, pose, lean, h, female, face, extras:[...]}
function buildPerson(o){ const root=new THREE.Group(), s=o.h||1; root.scale.setScalar(s);
  const skin=mat(o.skin||'#e8c4a4',0.62), top=mat(o.top,0.85), bot=mat(o.bottom||o.top,0.85), shoe=mat(o.shoes||'#1a1a1a',0.35,0.05);
  const P=o.pose||{}; const hips=new THREE.Group(); hips.position.y=0.9; root.add(hips);
  // legs (trousers or bare under skirt), knees bend, shoes shaped with a sole
  const legs=[], knees=[], shs=[], els=[]; for(const sd of [-1,1]){ const lp=P[sd<0?'L':'R']||{}; const hip=new THREE.Group(); hip.position.set(sd*0.092,0,0); hips.add(hip);
    hip.rotation.x=lp.th||0; const legM=(o.skirt||o.shorts)&&!o.tights?skin:bot, legM2=o.tights?mat(o.tights,0.5):legM;
    const LB=o.build==='heavy'?1.16:o.build==='slim'?0.9:o.build==='broad'?1.06:1; const th=limb(hip,0.086*LB,0.066*LB,0.42,o.skirt?legM2:bot); const kn=th.end; kn.rotation.x=(lp.kn||0); knees.push(kn);
    const sh=limb(kn,0.062*LB,0.043*LB,0.41,o.sock?mat(o.sock,0.8):(o.skirt||o.shorts?legM2:bot)); const an=sh.end; an.rotation.x=(lp.ft||0);
    const sole=mesh(new THREE.BoxGeometry(0.1,0.025,0.25),mat('#2a2a2a',0.9),an,0,-0.045,0.045);
    const up=mesh(new THREE.SphereGeometry(0.058,14,10),shoe,an,0,-0.012,0.05); up.scale.set(0.85,0.62,2.0);
    legs.push(hip); }
  // pelvis & torso: lathe profiles, flattened front-to-back
  const PB=o.build==='heavy'?1.12:o.build==='slim'?0.93:1; const pelvis=mesh(lathe([[0.05,-0.075],[0.15*PB,-0.07],[0.172*PB,-0.02],[0.174*PB,0.07],[0.162*PB,0.14]],24),bot,hips); pelvis.scale.z=0.74;
  const spine=new THREE.Group(); spine.position.y=0.1; hips.add(spine); spine.rotation.x=o.lean||0;
  const F=o.female, BD={slim:[-0.012,-0.012,-0.01],avg:[0,0,0],heavy:[0.02,0.05,0.025],broad:[0.03,0.01,0.01]}[o.build||'avg'];
  const prof0=F?[[0.155,0],[0.14,0.08],[0.125,0.16],[0.15,0.28],[0.165,0.36],[0.16,0.42],[0.175,0.47],[0.13,0.52],[0.05,0.55]]
                              :[[0.16,0],[0.155,0.1],[0.15,0.2],[0.17,0.32],[0.183,0.42],[0.18,0.47],[0.13,0.53],[0.05,0.56]];
  const prof=prof0.map(([r,y])=>[r+(y>0.36?BD[0]:y>0.1?BD[1]*(1-Math.abs(y-0.22)/0.14*0.6):BD[2]),y]);
  const torso=mesh(lathe(prof,24),o.shirt&&!o.jacket?mat(o.shirt,0.85):top,spine); torso.scale.z=0.66+(o.build==='heavy'?0.08:0);
  if(F){ for(const sd of [-1,1]){ const b=mesh(new THREE.SphereGeometry(0.062,14,10),o.shirt&&!o.jacket?mat(o.shirt,0.85):top,spine,sd*0.062,0.35,0.07); b.scale.set(1,0.8,0.5); } }
  if(o.jacket){ const hem=o.jacketLong?-0.22:-0.1; const jp=mesh(lathe([[0.18,hem],[0.175,0.02],[0.162,0.16],[0.178,0.3],[0.196,0.42],[0.196,0.475],[0.145,0.535],[0.06,0.565]]),mat(o.jacket,0.78),spine); jp.scale.z=0.7;
    // open front showing the shirt and tie, and the lapels
    const vg=new THREE.Shape(); vg.moveTo(-0.055,0); vg.lineTo(0.055,0); vg.lineTo(0,-0.2); vg.closePath();
    const sh=mesh(new THREE.ShapeGeometry(vg),mat(o.shirt||'#f4f4f2',0.7),spine,0,0.535,0.137); sh.rotation.x=-0.12;
    if(o.tie){ const tg=new THREE.Shape(); tg.moveTo(-0.012,0); tg.lineTo(0.012,0); tg.lineTo(0.024,-0.2); tg.lineTo(0,-0.24); tg.lineTo(-0.024,-0.2); tg.closePath();
      const tie=mesh(new THREE.ShapeGeometry(tg),mat(o.tie,0.5),spine,0,0.52,0.142); tie.rotation.x=-0.1; mesh(new THREE.SphereGeometry(0.011,8,6),mat(o.tie,0.5),spine,0,0.518,0.141); }
    for(const sd of [-1,1]){ const lg=new THREE.Shape(); lg.moveTo(0,0); lg.lineTo(sd*0.07,-0.02); lg.lineTo(sd*0.03,-0.2); lg.lineTo(sd*0.005,-0.2); lg.closePath();
      const lp=mesh(new THREE.ShapeGeometry(lg),mat(o.lapel||o.jacket,0.7,0,{side:THREE.DoubleSide}),spine,sd*0.035,0.53,0.14); lp.rotation.x=-0.14; }
    for(const y of [0.24,0.14]) mesh(new THREE.SphereGeometry(0.009,8,6),mat('#111',0.4),spine,0.03,y,0.126); }
  if(o.sailor){ // sailor collar with stripes and a scarf
    const col=mesh(new THREE.BoxGeometry(0.36,0.2,0.02),mat('#1c2440',0.8),spine,0,0.47,-0.1); col.rotation.x=0.25;
    for(const sd of [-1,1]){ const f=mesh(new THREE.BoxGeometry(0.05,0.2,0.012),mat('#1c2440',0.8),spine,sd*0.06,0.42,0.128); f.rotation.set(-0.12,0,sd*0.45); }
    for(const y of [0.395,0.41]) { const st=mesh(new THREE.BoxGeometry(0.34,0.006,0.022),mat('#f4f4f2',0.7),spine,0,y+0.08,-0.108); st.rotation.x=0.25; }
    const sc=mesh(new THREE.ConeGeometry(0.035,0.14,4),mat('#c8202a',0.6),spine,0,0.33,0.132); sc.rotation.x=Math.PI; }
  if(o.cardigan){ const cd=mesh(lathe([[0.19,-0.18],[0.18,0.0],[0.168,0.16],[0.182,0.3],[0.198,0.42],[0.19,0.48],[0.14,0.53],[0.06,0.56]]),mat(o.cardigan,0.95),spine); cd.scale.z=0.72; }
  if(o.hoodie){ const hd=mesh(new THREE.TorusGeometry(0.1,0.04,8,16,Math.PI*1.3),top,spine,0,0.52,-0.03); hd.rotation.set(Math.PI/2+0.3,0,Math.PI*0.85); mesh(new THREE.BoxGeometry(0.18,0.08,0.02),top,spine,0,0.08,0.125); }
  if(o.collar){ for(const sd of [-1,1]){ const c=mesh(new THREE.BoxGeometry(0.06,0.035,0.012),mat(o.collar,0.7),spine,sd*0.035,0.53,0.1); c.rotation.set(-0.3,sd*0.4,sd*0.5); } }
  // skirt: a lathe with pleats
  if(o.skirt){ const pts=[]; const L=o.skirtLen||0.42; for(let k=0;k<=6;k++){ const u=k/6; pts.push([0.165+u*(o.skirtFlare||0.07),0.1-u*L]); }
    const g=lathe(pts,36); if(o.pleats){ const p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i), a=Math.atan2(z,x), r=Math.hypot(x,z), y=p.getY(i);
      const k=1+0.05*Math.max(0,(0.1-y)/L)*Math.sign(Math.sin(a*18)); p.setX(i,Math.cos(a)*r*k); p.setZ(i,Math.sin(a)*r*k); } g.computeVertexNormals(); }
    const sk=mesh(g,mat(o.skirt,0.85,0,{side:THREE.DoubleSide}),hips,0,0,0); sk.scale.z=0.82; }
  // neck & head: ears, nose, a curved face decal, sculpted hair
  const neck=mesh(new THREE.CylinderGeometry(0.043,0.05,0.09,12),skin,spine,0,0.585,0.005);
  const head=new THREE.Group(); head.position.set(0,0.71,0.01); spine.add(head); head.rotation.set(P.headX||0,P.headY||0,P.headZ||0); head.scale.setScalar(o.headScale||(o.h&&o.h<0.75?1.16:1.07));
  const HS=Object.assign({sx:0.92,sy:1.04,sz:0.98,jaw:0.28,sq:0,cheek:0},o.headShape||{});
  const chin=g=>{ const q=g.attributes.position; for(let i=0;i<q.count;i++){ const y=q.getY(i), x=q.getX(i), z=q.getZ(i); if(y<0){ const u=-y/0.1, k=1-HS.jaw*Math.pow(u,1.6);
      const sqk=HS.sq*Math.min(1,u*1.4)*(Math.abs(x)/0.1); q.setX(i,x*(k+sqk*0.12)); q.setZ(i,z*(1-0.08*u*u)); }
      if(HS.cheek&&y>-0.06&&y<0.02) q.setX(i,q.getX(i)*(1+HS.cheek)); } g.computeVertexNormals(); return g; };
  const skull=mesh(chin(new THREE.SphereGeometry(0.1,32,24)),skin,head); skull.scale.set(HS.sx,HS.sy,HS.sz);
  for(const sd of [-1,1]){ const e=mesh(new THREE.SphereGeometry(0.022,10,8),skin,head,sd*0.088,-0.005,0); e.scale.set(0.5,1,0.8); }
  const nz=o.nose||1; const nose=mesh(new THREE.ConeGeometry(0.014*nz,0.036*nz,10),skin,head,0,-0.012,0.1*HS.sz/0.98); nose.rotation.x=Math.PI/2+0.3;
  if(o.cheekbone){ for(const sd of [-1,1]){ const cb=mesh(new THREE.SphereGeometry(0.03,10,8),skin,head,sd*0.06*HS.sx/0.92,-0.02,0.07); cb.scale.set(1,0.7,0.6); } }
  const fd=new THREE.Mesh(chin(new THREE.SphereGeometry(0.1015,28,20,Math.PI*0.16,Math.PI*0.68,Math.PI*0.26,Math.PI*0.52)),new THREE.MeshStandardMaterial({map:faceTex(Object.assign({female:o.female,kid:o.h&&o.h<0.75},o.face||{})),transparent:true,roughness:0.7,polygonOffset:true,polygonOffsetFactor:-2}));
  fd.scale.set(HS.sx,HS.sy,HS.sz); head.add(fd);
  const hairM=mat(o.hair||'#1a1410',0.55,0.05), hs=o.hairStyle||'short';
  const cap=mesh(new THREE.SphereGeometry(hs==='buzz'?0.103:0.108,24,12,0,Math.PI*2,hs==='balding'?Math.PI*0.2:0,hs==='balding'?Math.PI*0.12:Math.PI*0.3),hairM,head,0,0.012,-0.006); cap.scale.set(0.97,1.04,1.02);
  const back=mesh(new THREE.SphereGeometry(0.108,24,12,Math.PI*0.92,Math.PI*1.16,Math.PI*0.28,Math.PI*(hs==='short'||hs==='side'?0.3:0.34)),hairM,head,0,0.012,-0.006); back.scale.set(0.97,1.04,1.02);
  const sideL=(hs==='short'||hs==='side'||hs==='bun')?0.1:0.2;
  for(const sd of [-1,1]){ const sb=mesh(new THREE.SphereGeometry(0.108,10,8,Math.PI*(sd<0?0.72:0.08),Math.PI*0.2,Math.PI*0.28,Math.PI*sideL),hairM,head,0,0.012,-0.006); sb.scale.set(0.97,1.04,1.02); }
  if(hs==='short'||hs==='side'){ const bk=mesh(new THREE.SphereGeometry(0.106,20,12,0,Math.PI*2,Math.PI*0.35,Math.PI*0.35),hairM,head,0,0.0,-0.012); bk.scale.set(0.95,1.05,1.0); bk.rotation.y=Math.PI;
    const fr=mesh(new THREE.SphereGeometry(0.111,18,6,Math.PI*0.15,Math.PI*0.7,Math.PI*0.24,Math.PI*0.08),hairM,head,hs==='side'?0.006:0,0.012,-0.004); fr.scale.set(0.97,1.06,1.03); }
  if(hs==='bob'||hs==='long'||hs==='pony'){ const fr=mesh(new THREE.SphereGeometry(0.111,20,8,Math.PI*0.12,Math.PI*0.76,Math.PI*0.22,Math.PI*0.14),hairM,head,0,0.012,0.0); fr.scale.set(0.96,1.1,1.05); }
  if(hs==='bob'){ const sh=mesh(new THREE.SphereGeometry(0.122,26,12,Math.PI*0.66,Math.PI*1.68,Math.PI*0.3,Math.PI*0.36),mat(o.hair,0.55,0.05,{side:THREE.DoubleSide}),head,0,0.0,-0.006); sh.scale.set(0.96,1.2,1.0); }
  if(hs==='long'){ const hm2=mat(o.hair,0.55,0.05,{side:THREE.DoubleSide}); const sh=mesh(new THREE.SphereGeometry(0.12,26,12,Math.PI*0.68,Math.PI*1.64,Math.PI*0.3,Math.PI*0.4),hm2,head,0,0.0,-0.008); sh.scale.set(0.96,1.2,1.0);
    const fall=mesh(new THREE.CylinderGeometry(0.1,0.13,0.3,20,1,true,Math.PI*0.62,Math.PI*0.76),hm2,head,0,-0.2,-0.02); fall.scale.z=0.75; }
  if(hs==='pony'){ const tl=mesh(new THREE.SphereGeometry(0.05,12,10),hairM,head,0,-0.02,-0.13); tl.scale.set(0.8,2.2,0.9); tl.rotation.x=0.35; mesh(new THREE.TorusGeometry(0.02,0.007,6,12),mat('#c8202a',0.5),head,0,0.06,-0.11); }
  if(hs==='bun'){ mesh(new THREE.SphereGeometry(0.045,12,10),hairM,head,0,0.07,-0.1); }
  if(hs==='perm'){ for(let k=0;k<46;k++){ const a=Math.random()*Math.PI*2, e=Math.random()*1.2-0.15; if(Math.cos(a)>0.2&&e<0.5) continue; const r=0.108+Math.random()*0.012;
      const c=mesh(new THREE.SphereGeometry(0.03+Math.random()*0.012,8,6),hairM,head,Math.sin(a)*Math.cos(e)*r*HS.sx/0.92,0.015+Math.sin(e)*r,Math.cos(a)*Math.cos(e)*r-0.004); } }
  if(hs==='twin'){ for(const sd of [-1,1]){ const tl=mesh(new THREE.SphereGeometry(0.042,12,10),hairM,head,sd*0.1,-0.02,-0.06); tl.scale.set(0.8,2.3,0.8); tl.rotation.z=sd*0.25; mesh(new THREE.TorusGeometry(0.018,0.006,6,12),mat('#e8406a',0.5),head,sd*0.095,0.05,-0.06); } }
  // arms: shoulder ball, upper arm, elbow, forearm, hand with a thumb
  const hands=[]; for(const sd of [-1,1]){ const ap=P[sd<0?'aL':'aR']||{}; const sh=new THREE.Group(); sh.position.set(sd*(F?0.175:0.19),0.465,0); spine.add(sh);
    sh.rotation.set(ap.x||0.05,0,(ap.z||0.1)*sd); shs.push(sh); const sleeve=mat(o.sleeve||o.jacket||o.cardigan||o.top,0.82);
    mesh(new THREE.SphereGeometry(F?0.047:0.054,12,10),sleeve,sh,0,-0.01,0); const ua=limb(sh,F?0.05:0.057,F?0.042:0.047,0.28,sleeve);
    const el=ua.end; el.rotation.x=-(ap.el||0.15); els.push(el); const fa=limb(el,F?0.041:0.046,F?0.033:0.037,0.25,o.shortSleeve?skin:sleeve);
    if(o.cuff&&!o.shortSleeve) mesh(new THREE.CylinderGeometry(0.038,0.038,0.02,10),mat(o.cuff,0.7),fa.end,0,0.015,0);
    const hand=new THREE.Group(); fa.end.add(hand); hand.rotation.x=ap.wr||0; const hm=o.gloves?mat(o.gloves,0.8):o.animal?mat(o.animal.fur,0.9):skin;
    const palm=mesh(new THREE.SphereGeometry(0.042,12,10),hm,hand,0,-0.045,0); palm.scale.set(0.62,1.1,0.95);
    const fg=mesh(new THREE.SphereGeometry(0.036,10,8),hm,hand,0,-0.09,0.01); fg.scale.set(0.6,1.0,0.9);
    const th=mesh(new THREE.SphereGeometry(0.016,8,6),hm,hand,-sd*0.018,-0.04,0.03); th.scale.set(1,1.8,1);
    hands.push(hand); }
  const AH=o.animal?buildAnimalHead(o.animal,head,hips,mat):null;
  const acc={root,head:AH||head,spine,hips,hands,skin}; root.userData.rig={legs,knees,shs,els,head,spine,base:{legs:legs.map(q=>q.rotation.x),knees:knees.map(q=>q.rotation.x),shs:shs.map(q=>q.rotation.x),els:els.map(q=>q.rotation.x)}};
  (o.extras||[]).forEach(fn=>fn(acc));
  return root; }
// ── animal heads: ears, muzzle, nose, eyes and a tail on a furred head ──
function buildAnimalHead(A,head,hips,mat){
  head.children.slice().forEach(c=>{ if(c.isMesh) c.visible=false; });
  const fur=mat(A.fur,0.9), fur2=mat(A.fur2||A.fur,0.9), dark=mat(A.dark||'#1a1410',0.4), eyeM=mat('#0c0a08',0.15,0.2), inner=mat(A.inner||'#e8a8a8',0.8);
  const K=A.kind, big=A.headScale||1.5; const H=new THREE.Group(); H.scale.setScalar(big); H.position.y=0.02; head.add(H);
  const skull=mesh(new THREE.SphereGeometry(0.1,28,20),fur,H); skull.scale.set(A.sx||1.05,A.sy||0.95,A.sz||1.0);
  const cheek=mesh(new THREE.SphereGeometry(0.075,20,14),fur,H,0,-0.035,0.02); cheek.scale.set(1.25,0.8,1.0);
  // muzzle
  const mz=A.muzzle||{l:0.05,w:1,y:-0.03}; const mu=mesh(new THREE.SphereGeometry(0.05,18,12),fur2,H,0,mz.y,0.075+mz.l*0.4); mu.scale.set(mz.w,0.75,1+mz.l*6);
  if(K!=='frog'&&K!=='penguin'&&K!=='owl'){ const ns=mesh(new THREE.SphereGeometry(A.nose||0.018,12,10),dark,H,0,mz.y+0.018,0.12+mz.l*0.75); ns.scale.set(1.3,0.85,1); }
  if(K==='pig'){ const sn=mesh(new THREE.CylinderGeometry(0.032,0.034,0.03,16),mat('#e89aa8',0.7),H,0,-0.03,0.12); sn.rotation.x=Math.PI/2; for(const sd of [-1,1]) mesh(new THREE.SphereGeometry(0.007,8,6),dark,H,sd*0.012,-0.03,0.136); }
  if(K==='penguin'||K==='owl'){ const bk=mesh(new THREE.ConeGeometry(0.022,0.05,10),mat('#f2b020',0.5),H,0,-0.03,0.11); bk.rotation.x=Math.PI/2; }
  if(K==='elephant'){ const tr=new THREE.Group(); tr.position.set(0,-0.03,0.1); H.add(tr); for(let k=0;k<6;k++){ const sg=mesh(new THREE.SphereGeometry(0.034-k*0.003,12,10),fur,tr,0,-k*0.03,0.02+k*0.012); } }
  if(K==='bird'||K==='owl') {}
  // eyes: glossy dark with a catchlight
  const eg=A.eyeGap||0.045, ey=A.eyeY||0.02, er=A.eye||0.016;
  for(const sd of [-1,1]){ const e=mesh(new THREE.SphereGeometry(er,14,10),eyeM,H,sd*eg,ey,0.088); e.scale.set(1,1.15,0.6);
    mesh(new THREE.SphereGeometry(er*0.3,8,6),mat('#ffffff',0.1),H,sd*eg+er*0.35,ey+er*0.45,0.097);
    if(A.patch) { const pt=mesh(new THREE.SphereGeometry(er*2.1,14,10),mat(A.patch,0.9),H,sd*eg,ey-0.004,0.078); pt.scale.set(1.1,1.3,0.5); } }
  if(K==='frog'){ for(const sd of [-1,1]){ mesh(new THREE.SphereGeometry(0.034,16,12),fur,H,sd*0.05,0.07,0.04); const e=mesh(new THREE.SphereGeometry(0.02,12,10),eyeM,H,sd*0.05,0.08,0.068); } }
  // ears
  const ear=(g,x,y,z,rx,rz,m)=>{ const e=mesh(g,m||fur,H,x,y,z); e.rotation.set(rx||0,0,rz||0); return e; };
  for(const sd of [-1,1]){
    if(K==='cat'||K==='fox'||K==='shiba'){ const L=K==='fox'?0.085:K==='shiba'?0.055:0.06; ear(new THREE.ConeGeometry(0.035,L,4),sd*0.06,0.085+L*0.3,-0.005,0,-sd*0.35); ear(new THREE.ConeGeometry(0.022,L*0.7,4),sd*0.058,0.082+L*0.3,0.008,0,-sd*0.35,inner); }
    if(K==='rabbit'){ const e=ear(new THREE.SphereGeometry(0.03,14,10),sd*0.035,0.2,-0.01,-0.15,-sd*0.12); e.scale.set(0.8,3.6,0.5); const e2=ear(new THREE.SphereGeometry(0.018,12,8),sd*0.035,0.2,0.004,-0.15,-sd*0.12,inner); e2.scale.set(0.8,3.4,0.4); }
    if(K==='bear'||K==='panda'||K==='tanuki'){ const e=ear(new THREE.SphereGeometry(0.03,14,10),sd*0.075,0.08,-0.01,0,0,K==='panda'?mat('#141414',0.9):fur); e.scale.set(1,1,0.6); }
    if(K==='dog'){ const e=ear(new THREE.SphereGeometry(0.035,14,10),sd*0.09,0.01,-0.005,0,sd*0.25,fur2); e.scale.set(0.55,1.6,0.8); }
    if(K==='pig'){ ear(new THREE.ConeGeometry(0.028,0.045,3),sd*0.06,0.085,0.01,0.3,-sd*0.4); }
    if(K==='elephant'){ const e=ear(new THREE.SphereGeometry(0.075,16,12),sd*0.1,0.0,-0.02,0,sd*0.2); e.scale.set(0.25,1.1,1); }
    if(K==='owl'){ ear(new THREE.ConeGeometry(0.02,0.05,4),sd*0.06,0.095,0,0,-sd*0.3); } }
  if(K==='panda'||K==='tanuki'){} 
  // tail from the hips
  const tl=A.tail; if(tl){ const t=new THREE.Group(); t.position.set(0,-0.02,-0.15); hips.add(t);
    if(tl==='long'){ for(let k=0;k<7;k++) mesh(new THREE.SphereGeometry(0.03-k*0.002,10,8),fur,t,0,-0.03-k*0.035+k*k*0.004,-k*0.03); }
    if(tl==='bush'){ const b=mesh(new THREE.SphereGeometry(0.07,14,10),fur,t,0,-0.1,-0.06); b.scale.set(0.8,1.9,0.8); b.rotation.x=0.6; mesh(new THREE.SphereGeometry(0.04,12,8),mat(A.tip||'#f4f4f0',0.9),t,0,-0.25,-0.16); }
    if(tl==='puff'){ mesh(new THREE.SphereGeometry(0.045,14,10),fur2,t,0,-0.02,-0.02); }
    if(tl==='curl'){ const c=mesh(new THREE.TorusGeometry(0.025,0.009,6,12,Math.PI*1.6),fur,t,0,-0.03,-0.02); c.rotation.y=Math.PI/2; } }
  return H; }
// accessories
const ACC={
  briefcase:(side)=>a=>{ const h=a.hands[side]; const b=mesh(new THREE.BoxGeometry(0.1,0.3,0.4),mat('#1a1614',0.45,0.1),h,0,-0.26,0); mesh(new THREE.TorusGeometry(0.04,0.008,6,12,Math.PI),mat('#111',0.4),h,0,-0.1,0).rotation.y=Math.PI/2; },
  tote:(side,col)=>a=>{ const h=a.hands[side]; const b=mesh(new THREE.BoxGeometry(0.12,0.28,0.34),mat(col||'#c8b89a',0.8),h,0,-0.3,0); for(const z of [-0.08,0.08]){ const st=mesh(new THREE.BoxGeometry(0.01,0.16,0.02),mat('#6a5a4a',0.7),h,0,-0.1,z); } },
  shoulderBag:(col)=>a=>{ const b=mesh(new THREE.BoxGeometry(0.08,0.2,0.26),mat(col||'#6a3a2a',0.55),a.spine,0.2,0.12,0); const st=mesh(new THREE.BoxGeometry(0.02,0.62,0.012),mat(col||'#6a3a2a',0.6),a.spine,0.02,0.34,0.08); st.rotation.z=0.72; },
  backpack:(col)=>a=>{ const b=mesh(new THREE.BoxGeometry(0.3,0.38,0.16),mat(col||'#2a3440',0.7),a.spine,0,0.3,-0.2); b.geometry=roundBox(0.3,0.38,0.16,0.04);
    for(const sd of [-1,1]){ const s=mesh(new THREE.BoxGeometry(0.032,0.24,0.016),mat('#222',0.6),a.spine,sd*0.1,0.41,0.118); s.rotation.set(-0.12,0,-sd*0.12); } },
  randoseru:(col)=>a=>{ const b=mesh(roundBox(0.28,0.3,0.18,0.05),mat(col||'#b8201a',0.35,0.05),a.spine,0,0.28,-0.2); mesh(roundBox(0.29,0.2,0.04,0.02),mat(col||'#b8201a',0.3),a.spine,0,0.35,-0.29);
    mesh(new THREE.BoxGeometry(0.04,0.03,0.01),mat('#d8c040',0.3,0.8),a.spine,0,0.26,-0.31); for(const sd of [-1,1]) mesh(new THREE.BoxGeometry(0.035,0.36,0.02),mat('#2a2a2a',0.6),a.spine,sd*0.09,0.3,0.125); },
  schoolHat:()=>a=>{ mesh(new THREE.SphereGeometry(0.118,20,12,0,Math.PI*2,0,Math.PI*0.5),mat('#f2c21a',0.7),a.head,0,0.03,0); const br=mesh(new THREE.CylinderGeometry(0.17,0.17,0.01,24),mat('#f2c21a',0.7),a.head,0,0.035,0.01); },
  cap:(col)=>a=>{ mesh(new THREE.SphereGeometry(0.113,20,12,0,Math.PI*2,0,Math.PI*0.48),mat(col,0.7),a.head,0,0.03,-0.005); const v=mesh(new THREE.CylinderGeometry(0.09,0.09,0.012,20,1,false,-Math.PI/2,Math.PI),mat(col,0.7),a.head,0,0.035,0.08); v.rotation.x=0.1; },
  staffCap:()=>a=>{ mesh(new THREE.CylinderGeometry(0.12,0.108,0.075,24),mat('#1a2236',0.6),a.head,0,0.1,0); const v=mesh(new THREE.CylinderGeometry(0.09,0.09,0.01,20,1,false,-Math.PI/2,Math.PI),mat('#0a0a0a',0.3),a.head,0,0.065,0.07); v.rotation.x=0.25;
    mesh(new THREE.BoxGeometry(0.2,0.012,0.012),mat('#c8a030',0.3,0.8),a.head,0,0.075,0.108); mesh(new THREE.CircleGeometry(0.018,12),mat('#d8b040',0.3,0.8),a.head,0,0.11,0.121); },
  phone:(side)=>a=>{ const p=mesh(new THREE.BoxGeometry(0.07,0.14,0.01),mat('#1a1a1a',0.2,0.3),a.hands[side],0,-0.08,0.03); p.rotation.x=-0.3; },
  cane:(side)=>a=>{ const c=mesh(new THREE.CylinderGeometry(0.01,0.01,0.86,8),mat('#5a3a24',0.5),a.hands[side],0,-0.45,0.02); mesh(new THREE.TorusGeometry(0.03,0.01,6,10,Math.PI),mat('#5a3a24',0.5),a.hands[side],0.03,-0.04,0.02); },
  glasses:()=>a=>{ for(const sd of [-1,1]) mesh(new THREE.TorusGeometry(0.022,0.004,6,14),mat('#2a2a2a',0.3,0.6),a.head,sd*0.034,0.005,0.098); mesh(new THREE.BoxGeometry(0.02,0.004,0.004),mat('#2a2a2a',0.3,0.6),a.head,0,0.008,0.1); },
  mask:()=>a=>{ const m=mesh(new THREE.CylinderGeometry(0.083,0.083,0.075,20,1,true,-Math.PI*0.36,Math.PI*0.72),mat('#f4f4f2',0.9,0,{side:THREE.DoubleSide}),a.head,0,-0.04,0.012); for(const sd of [-1,1]) mesh(new THREE.TorusGeometry(0.03,0.003,4,10,Math.PI),mat('#f4f4f2',0.9),a.head,sd*0.085,-0.02,0.0).rotation.y=Math.PI/2; },
  stroller:()=>a=>{ const g=new THREE.Group(); g.position.set(0,0,0.62); a.root.add(g); const fr=mat('#2a2e32',0.4,0.6), fab=mat('#6a8aa8',0.8), fab2=mat('#3a4a5a',0.85);
    for(const sd of [-1,1]){ const r1=mesh(new THREE.CylinderGeometry(0.012,0.012,0.95,8),fr,g,sd*0.22,0.5,-0.12); r1.rotation.x=-0.55; const r2=mesh(new THREE.CylinderGeometry(0.012,0.012,0.62,8),fr,g,sd*0.22,0.32,0.18); r2.rotation.x=0.45;
      for(const z of [-0.3,0.34]){ const w=mesh(new THREE.CylinderGeometry(0.075,0.075,0.03,16),mat('#161616',0.9),g,sd*0.23,0.075,z); w.rotation.z=Math.PI/2; } }
    const bar=mesh(new THREE.CylinderGeometry(0.016,0.016,0.5,8),mat('#1a1a1a',0.6),g,0,0.93,-0.38); bar.rotation.z=Math.PI/2;
    const bas=mesh(roundBox(0.44,0.26,0.62,0.1),fab,g,0,0.55,0.12); const hood=mesh(new THREE.SphereGeometry(0.25,20,12,0,Math.PI,0,Math.PI/2),fab2,g,0,0.62,-0.06); hood.rotation.set(-0.3,-Math.PI/2,0); hood.scale.set(1,1,0.9);
    const bb=mesh(new THREE.SphereGeometry(0.075,14,12),mat('#f0cdb0',0.6),g,0,0.72,0.0); mesh(new THREE.SphereGeometry(0.08,14,10,0,Math.PI*2,0,Math.PI*0.5),mat('#f4e8c8',0.8),g,0,0.74,-0.005);
    mesh(roundBox(0.4,0.1,0.34,0.05),mat('#f4d0d8',0.9),g,0,0.69,0.2); },
  suitcase:(col)=>a=>{ const g=new THREE.Group(); g.position.set(0.24,0,-0.43); g.rotation.x=0.42; a.root.add(g); const shell=mat(col||'#8a3a3a',0.3,0.2);
    const b=mesh(roundBox(0.42,0.62,0.26,0.06),shell,g,0,0.37,0); for(let k=-1;k<=1;k++) mesh(new THREE.BoxGeometry(0.004,0.56,0.27),mat('#000',0.4,0,{transparent:true,opacity:0.25}),g,k*0.12,0.37,0);
    for(const sd of [-1,1]){ mesh(new THREE.CylinderGeometry(0.01,0.01,0.5,6),mat('#9a9ea2',0.3,0.8),g,sd*0.1,0.65,-0.1); const w=mesh(new THREE.CylinderGeometry(0.035,0.035,0.03,12),mat('#161616',0.8),g,sd*0.16,0.04,-0.1); w.rotation.z=Math.PI/2; }
    const gr=mesh(new THREE.CylinderGeometry(0.02,0.02,0.24,8),mat('#1a1a1a',0.6),g,0,0.9,-0.1); gr.rotation.z=Math.PI/2; mesh(new THREE.BoxGeometry(0.06,0.04,0.06),mat('#f2c21a',0.6),g,0.14,0.62,0.14); },
  sunHat:(col)=>a=>{ mesh(new THREE.SphereGeometry(0.114,20,12,0,Math.PI*2,0,Math.PI*0.45),mat(col||'#e8dcc0',0.9),a.head,0,0.035,-0.004); const br=mesh(new THREE.CylinderGeometry(0.22,0.23,0.012,28),mat(col||'#e8dcc0',0.9),a.head,0,0.05,0); br.rotation.x=0.08;
    mesh(new THREE.CylinderGeometry(0.117,0.117,0.022,24,1,true),mat('#3a2a2a',0.7),a.head,0,0.065,-0.004); },
  flatCap:(col)=>a=>{ const c=mesh(new THREE.SphereGeometry(0.118,20,10,0,Math.PI*2,0,Math.PI*0.4),mat(col||'#6a5a4a',0.9),a.head,0,0.045,0.0); c.scale.set(1.05,0.75,1.12); const v=mesh(new THREE.CylinderGeometry(0.09,0.09,0.01,20,1,false,-Math.PI/2,Math.PI),mat(col||'#6a5a4a',0.9),a.head,0,0.06,0.075); v.rotation.x=0.2; },
  headphones:(col)=>a=>{ const band=mesh(new THREE.TorusGeometry(0.115,0.012,6,20,Math.PI),mat(col||'#e8e8e8',0.4),a.head,0,0.0,0); band.rotation.y=Math.PI/2; for(const sd of [-1,1]){ const e=mesh(new THREE.CylinderGeometry(0.04,0.04,0.03,16),mat(col||'#e8e8e8',0.4),a.head,sd*0.105,-0.005,0); e.rotation.z=Math.PI/2; } },
  camera:()=>a=>{ const c=mesh(roundBox(0.12,0.08,0.06,0.015),mat('#1a1a1a',0.4),a.spine,0,0.3,0.16); const l=mesh(new THREE.CylinderGeometry(0.025,0.025,0.05,12),mat('#2a2a2a',0.3,0.5),a.spine,0,0.3,0.2); l.rotation.x=Math.PI/2; const st=mesh(new THREE.TorusGeometry(0.12,0.006,4,16,Math.PI),mat('#3a2a1a',0.6),a.spine,0,0.42,0.1); st.rotation.x=Math.PI; },
  umbrella:(side,col)=>a=>{ const g=a.hands[side]; mesh(new THREE.CylinderGeometry(0.008,0.008,0.8,6),mat('#3a3a3a',0.4,0.5),g,0,-0.35,0); const f=mesh(new THREE.ConeGeometry(0.05,0.62,8),mat(col||'#2a3a5a',0.6),g,0,-0.42,0); f.rotation.x=Math.PI; },
};
function roundBox(w,h,d,r){ const s=new THREE.Shape(), x=-w/2, y=-h/2; s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-r*0.6,bevelEnabled:true,bevelSize:r*0.3,bevelThickness:r*0.3,bevelSegments:3,curveSegments:6}); g.translate(0,0,-(d-r*0.6)/2); return g; }
// ── cars ───────────────────────────────────────────────────────
// profile: side-view outline (x forward, y up) for body; glass: outline of the greenhouse
function plateTex(kind){ const cv=document.createElement('canvas'); cv.width=256; cv.height=128; const g=cv.getContext('2d');
  g.fillStyle=kind==='kei'?'#f2d21a':kind==='taxi'?'#1f7a3a':'#f4f4f0'; g.fillRect(0,0,256,128); g.strokeStyle='#333'; g.lineWidth=6; g.strokeRect(3,3,250,122);
  g.fillStyle=kind==='taxi'?'#fff':'#1f6a3a'; g.font='bold 30px sans-serif'; g.textAlign='center'; g.fillText(kind==='kei'?'汐見 580':'汐見 330',128,40); g.font='bold 62px sans-serif'; g.fillText(kind==='taxi'?'あ 17-42':'さ 12-34',128,108);
  const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t; }
function extrudeProfile(pts,width,bevel){ const s=new THREE.Shape(); s.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++){ const p=pts[i]; if(p.length===4) s.quadraticCurveTo(p[2],p[3],p[0],p[1]); else s.lineTo(p[0],p[1]); } s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:width-bevel*2,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:PM_LOW?2:4,curveSegments:PM_LOW?5:10}); g.translate(0,0,-(width-bevel*2)/2); return g; }
function wheel(parent,x,z,r,w,rimCol){ const g=new THREE.Group(); g.position.set(x,r,z); parent.add(g);
  const tire=mesh(new THREE.CylinderGeometry(r,r,w,PM_LOW?12:24),mat('#161616',0.9),g); tire.rotation.x=Math.PI/2;
  const side=Math.sign(z); const rim=mesh(new THREE.CylinderGeometry(r*0.64,r*0.64,0.02,20),mat(rimCol||'#b8bcc0',0.25,0.9),g,0,0,side*(w/2+0.004)); rim.rotation.x=Math.PI/2;
  for(let k=0;k<5;k++){ const sp=mesh(new THREE.BoxGeometry(r*1.1,0.03,0.012),mat('#8a8e92',0.3,0.8),g,0,0,side*(w/2+0.012)); sp.rotation.z=k*Math.PI/5; }
  const hub=mesh(new THREE.CylinderGeometry(r*0.16,r*0.16,0.03,12),mat('#6a6e72',0.3,0.8),g,0,0,side*(w/2+0.015)); hub.rotation.x=Math.PI/2; return g; }
function buildCar(o){ const root=new THREE.Group(); const W=o.w||1.7, bev=0.05;
  const paint=mat(o.color,o.rough||0.28,o.metal!=null?o.metal:0.35,{envMapIntensity:1.0});
  const body=mesh(extrudeProfile(o.body,W,bev),paint,root);
  const glass=mesh(extrudeProfile(o.glass,W-0.1,0.02),mat('#1a2430',0.08,0.2,{envMapIntensity:1.4}),root);
  if(o.pillars) o.pillars.forEach(([x,y,h,ang])=>{ const p=mesh(new THREE.BoxGeometry(0.08,h,W-0.08),paint,root,x,y,0); p.rotation.z=ang||0; });
  // lights, grille, bumpers, mirrors, plates
  const L=o.len, fx=o.frontX!=null?o.frontX:L/2, rx=-L/2;
  for(const sd of [-1,1]){ const hl=mesh(new THREE.BoxGeometry(0.06,o.hlH||0.1,0.34),mat('#e8eef4',0.1,0.5,{emissive:C3('#ffffff'),emissiveIntensity:0.25}),root,fx-0.01,o.hlY||0.72,sd*(W/2-0.28));
    const tl=mesh(new THREE.BoxGeometry(0.05,o.tlH||0.12,0.3),mat('#b8140e',0.2,0.1,{emissive:C3('#600000')}),root,rx+0.01,o.tlY||0.82,sd*(W/2-0.22));
    const mr=mesh(roundBox(0.08,0.1,0.18,0.03),paint,root,o.mirrorX||0.55,o.mirrorY||1.05,sd*(W/2+0.07)); }
  mesh(new THREE.BoxGeometry(0.04,o.grH||0.14,W*0.42),mat('#1a1a1a',0.4),root,fx-0.005,o.grY||0.56,0);
  mesh(roundBox(0.14,0.16,W+0.02,0.05),mat(o.bumper||'#2a2a2a',0.6),root,fx-0.04,0.36,0); mesh(roundBox(0.14,0.16,W+0.02,0.05),mat(o.bumper||'#2a2a2a',0.6),root,rx+0.04,0.38,0);
  const pt=plateTex(o.plate||'std'); const pl=mesh(new THREE.PlaneGeometry(0.33,0.165),new THREE.MeshStandardMaterial({map:pt,roughness:0.4}),root,fx+0.035,0.42,0); pl.rotation.y=Math.PI/2;
  const pr=mesh(new THREE.PlaneGeometry(0.33,0.165),new THREE.MeshStandardMaterial({map:pt,roughness:0.4}),root,rx-0.035,0.62,0); pr.rotation.y=-Math.PI/2;
  // door seams and handles
  (o.doors||[]).forEach(x=>{ for(const sd of [-1,1]){ mesh(new THREE.BoxGeometry(0.012,o.doorH||0.62,0.004),mat('#1a1a1a',0.5),root,x,o.doorY||0.72,sd*(W/2+0.001)); mesh(new THREE.BoxGeometry(0.1,0.025,0.02),mat('#c8ccd0',0.3,0.8),root,x-0.18,o.handleY||0.88,sd*(W/2+0.008)); } });
  // wheel arches read as dark recesses
  for(const wx of o.wheels){ for(const sd of [-1,1]){ const ar=mesh(new THREE.CylinderGeometry(o.wr+0.05,o.wr+0.05,0.06,20,1,false,0,Math.PI),mat('#0e0e0e',0.9),root,wx,o.wr+0.02,sd*(W/2-0.02)); ar.rotation.set(Math.PI/2,0,Math.PI/2); }
    for(const sd of [-1,1]) wheel(root,wx,sd*(W/2-0.12),o.wr,0.2,o.rim); }
  (o.extras||[]).forEach(fn=>fn(root,paint,W));
  return root; }
const CARS={
  sedan:{ color:'#d8dadc', len:4.4, w:1.74, wr:0.31, wheels:[1.38,-1.32], doors:[0.55,-0.45], mirrorX:0.62,
    body:[[-2.2,0.3],[2.18,0.3],[2.22,0.62],[2.0,0.8,2.2,0.76],[0.95,0.94],[-1.6,0.95],[-2.18,0.86,-2.18,0.92],[-2.2,0.3]],
    glass:[[0.95,0.93],[0.0,1.4,0.55,1.36],[-0.9,1.42],[-1.55,0.96,-1.4,1.3],[0.95,0.93]], hlY:0.72, tlY:0.84 },
  kei:{ color:'#8fb4cf', len:3.4, w:1.48, wr:0.28, wheels:[1.08,-1.08], doors:[0.3,-0.55], mirrorX:0.95, mirrorY:1.1, plate:'kei', bumper:'#3a3a3a',
    body:[[-1.7,0.3],[1.7,0.3],[1.72,0.68],[1.55,0.96,1.72,0.9],[1.2,1.04],[-1.66,1.05],[-1.7,0.3]],
    glass:[[1.2,1.03],[0.78,1.72,0.9,1.6],[-1.62,1.76],[-1.66,1.06],[1.2,1.03]], hlY:0.88, hlH:0.14, tlY:1.0, tlH:0.3,
    extras:[(r,p,W)=>{ mesh(extrudeProfile([[0.72,1.72],[-1.64,1.76],[-1.66,1.86],[0.62,1.84]],W-0.04,0.04),p,r); mesh(new THREE.BoxGeometry(0.012,0.8,0.004),mat('#1a1a1a'),r,-0.55,1.1,W/2+0.002); }] },
  taxi:{ color:'#1c2a4a', len:4.4, w:1.7, wr:0.3, wheels:[1.36,-1.3], doors:[0.5,-0.55], mirrorX:1.3, mirrorY:1.0, plate:'taxi', rim:'#2a2a2a',
    body:[[-2.2,0.3],[2.2,0.3],[2.22,0.66],[1.9,0.84,2.18,0.8],[1.35,0.96],[-2.1,1.02],[-2.2,0.3]],
    glass:[[1.35,0.95],[0.8,1.55,1.0,1.45],[-2.0,1.62],[-2.1,1.03],[1.35,0.95]],
    extras:[(r,p,W)=>{ mesh(extrudeProfile([[0.74,1.56],[-2.0,1.62],[-2.02,1.7],[0.66,1.66]],W-0.04,0.04),p,r);
      const cv=document.createElement('canvas'); cv.width=256; cv.height=96; const g=cv.getContext('2d'); g.fillStyle='#f4e8c8'; g.fillRect(0,0,256,96); g.fillStyle='#b8201a'; g.font='bold 58px sans-serif'; g.textAlign='center'; g.fillText('TAXI',128,70);
      const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; const lm=new THREE.MeshStandardMaterial({map:t,emissive:C3('#886644'),emissiveMap:t,roughness:0.4});
      const ln=mesh(new THREE.BoxGeometry(0.46,0.16,0.14),[lm,lm,mat('#f4e8c8'),mat('#f4e8c8'),lm,lm],r,-0.6,1.78,0); ln.rotation.y=Math.PI/2;
      for(const sd of [-1,1]) mesh(new THREE.BoxGeometry(2.6,0.03,0.005),mat('#c8a030',0.3,0.8),r,-0.2,0.66,sd*(W/2+0.003)); }] },
  truck:{ color:'#f2f2f0', len:3.4, w:1.48, wr:0.27, wheels:[1.02,-1.05], doors:[0.95], mirrorX:1.55, mirrorY:1.2, plate:'kei', doorY:0.95, handleY:1.05,
    body:[[0.35,0.3],[1.7,0.3],[1.72,0.62],[1.6,1.18,1.74,1.0],[1.35,1.2],[0.35,1.22],[0.35,0.3]],
    glass:[[1.36,1.2],[1.18,1.78,1.26,1.66],[0.42,1.8],[0.4,1.22],[1.36,1.2]], hlY:0.72, tlY:0.62, frontX:1.72,
    extras:[(r,p,W)=>{ mesh(extrudeProfile([[1.18,1.78],[0.4,1.8],[0.38,1.88],[1.12,1.86]],W-0.04,0.04),p,r);
      mesh(new THREE.BoxGeometry(2.1,0.08,W),mat('#9a9ea2',0.5,0.5),r,-0.7,0.62,0); for(const sd of [-1,1]) mesh(new THREE.BoxGeometry(2.1,0.3,0.04),mat('#9a9ea2',0.5,0.5),r,-0.7,0.8,sd*(W/2-0.02));
      mesh(new THREE.BoxGeometry(0.04,0.3,W),mat('#9a9ea2',0.5,0.5),r,-1.72,0.8,0); mesh(new THREE.BoxGeometry(0.04,0.55,W),mat('#9a9ea2',0.5,0.5),r,0.33,0.92,0);
      mesh(roundBox(0.6,0.35,0.5,0.06),mat('#3a6a3a',0.8),r,-0.9,0.84,0.1); }] },
  van:{ color:'#f4f4f2', len:4.7, w:1.7, wr:0.3, wheels:[1.55,-1.45], doors:[1.05,-0.2], mirrorX:1.5, mirrorY:1.15, rough:0.4, metal:0.1,
    body:[[-2.35,0.3],[2.35,0.3],[2.36,0.7],[2.1,1.02,2.36,0.95],[1.6,1.1],[-2.32,1.12],[-2.35,0.3]],
    glass:[[1.6,1.09],[1.1,1.84,1.25,1.7],[0.8,1.94],[0.78,1.12],[1.6,1.09]], hlY:0.78,
    extras:[(r,p,W)=>{ mesh(extrudeProfile([[0.8,1.12],[0.78,1.96],[-2.3,2.0],[-2.32,1.12]],W,0.05),p,r); mesh(extrudeProfile([[1.1,1.84],[0.8,1.96],[0.78,2.0],[1.02,1.92]],W-0.04,0.04),p,r);
      const cv=document.createElement('canvas'); cv.width=512; cv.height=160; const g=cv.getContext('2d'); g.clearRect(0,0,512,160); g.fillStyle='#1f9a4a'; g.fillRect(0,58,512,16); g.fillStyle='#f28c28'; g.fillRect(0,78,512,8);
      g.fillStyle='#1f6a3a'; g.font='bold 44px sans-serif'; g.fillText('汐見運輸',30,46); g.font='22px sans-serif'; g.fillStyle='#333'; g.fillText('0120-17-4200',300,130);
      const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; for(const sd of [-1,1]){ const d=mesh(new THREE.PlaneGeometry(2.6,0.8),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:0.5}),r,-0.8,1.45,sd*(W/2+0.052)); d.rotation.y=sd<0?Math.PI:0; } }] },
};
return {buildPerson,ACC,buildCar,CARS,roundBox,mat,mesh,C3,lathe,faceTex,extrudeProfile};
})();
