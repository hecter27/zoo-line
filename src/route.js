// ═══════════════════════════════════════════════════════════════
// ROUTE & TIMETABLE
// ═══════════════════════════════════════════════════════════════
const LINE = { name:'環海線', en:'KANKAI LINE', color:'#1f9a78', code:'HH', train:'1742' };
const STATIONS = [
  { name:'青嵐', rom:'Seiran',     s:0     },
  { name:'汐見', rom:'Shiomi',     s:1750  },
  { name:'霧港', rom:'Kiriminato', s:3650  },
  { name:'星川', rom:'Hoshikawa',  s:5350  },
  { name:'白浜', rom:'Shirahama',  s:7150  },
  { name:'稲穂', rom:'Inaho',      s:9000  },
  { name:'杜坂', rom:'Morizaka',   s:10900 },
  { name:'湯ノ花', rom:'Yunohana', s:12700 },
  { name:'月見台', rom:'Tsukimidai', s:14500 },
  { name:'燈野', rom:'Tōno',       s:16400 },
];
// These dimensions drive the rolling stock, the station gates and the sound cues.
const CAR_N=8,CAR_L=19.5,CAR_W=2.95,CAR_PITCH=CAR_L+.6,TRAIN_LEN=CAR_PITCH*(CAR_N-1)+CAR_L;
const DOOR_F=[.13,.38,.62,.87],DOOR_HALF=.666;
const PLAT_BACK=Math.ceil(TRAIN_LEN)+13, PLAT_FWD=15, Y_RT=0.60, PLAT_Y=1.66;
const ROUTE_END = STATIONS[STATIONS.length-1].s + 520;
const DWELL = 40;
const smooth = x => x<=0?0 : x>=1?1 : x*x*(3-2*x);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function nearStation(s){ let m=1e9; for(const st of STATIONS) m=Math.min(m,Math.abs(s-(st.s-60))); return m; }
function tx(s){ const w=smooth((nearStation(s)-210)/190); return w*(24*Math.sin(s/320)+9*Math.sin(s/131+1.3)); }
function slope(s){ return (tx(s+1)-tx(s-1))/2; }
function rotY(s){ return -Math.atan(slope(s)); }
const _v=new THREE.Vector3();
function P(s,lat,y,out){ const k=slope(s), n=Math.sqrt(1+k*k); (out||_v).set(tx(s)+lat/n, y, -s + lat*k/n); return out||_v; }
function inStation(s){ return STATIONS.some(st=> s>st.s-PLAT_BACK-14 && s<st.s+PLAT_FWD+14); }
// line speed and the limit section; the timetable is worked out by a reference run with the same train
const MAX_KMH=100, LIM_KMH=85;
function refRun(d){ const lf=d*0.30, lt=d*0.58; let x=0, v=0, t=0; const dt=0.1;
  const acc=v=>1.35*Math.max(0.12,1-v*3.6/122)-(v>0?0.012+v*v*0.00018:0);
  while(x<d&&t<600){ const rem=d-x, sd=v*v/(2*0.74)+2, cap=((x>lf-180&&x<lt)?LIM_KMH-2:MAX_KMH-4)/3.6;
    let a; if(rem<=sd) a=-0.74; else if(v<cap-0.3) a=acc(v); else if(v>cap+0.2) a=-0.55; else a=-(v>0?0.012+v*v*0.00018:0);
    v=Math.max(0,v+a*dt); if(v===0&&rem<=sd){ break; } x+=v*dt; t+=dt; if(rem<1.5&&v<0.5) break; }
  return Math.round(t*1.02+3); }
const FEAT=[{x:[0.36,0.64],b:0.84},{x:[0.28,0.74],b:0.88,r:0.50},{x:[0.42,0.68],b:0.16},{x:[0.34,0.56,0.80],b:0.12},{x:[0.3,0.62],b:0.85},{x:[0.5],b:0.2},{x:[0.66],b:0.3},{x:[0.35,0.6,0.82],b:0.14},{x:[0.34,0.7],b:0.5}];
const LEGS=STATIONS.slice(0,-1).map((st,k)=>{ const to=STATIONS[k+1], d=to.s-st.s;
  return { from:st, to, k, startS:st.s, stopS:to.s, dist:d, run:refRun(d)+[17,14,46,26,14,16,39,27,12][k],
           limFrom:st.s+d*0.30, limTo:st.s+d*0.58, lim:LIM_KMH/3.6, xings:FEAT[k].x.map(f=>st.s+d*f), xing:st.s+d*FEAT[k].x[0], bridge:st.s+d*FEAT[k].b, river:FEAT[k].r?st.s+d*FEAT[k].r:null }; });
{ let clk=17*3600+42*60; LEGS.forEach(l=>{ l.dep=clk; l.arr=clk+l.run; clk=l.arr+DWELL; }); }
const SEA_A=3950, SEA_B=5050, inSea=s=>s>SEA_A&&s<SEA_B; LEGS[2].xings=[];
const ALLX=LEGS.flatMap(l=>l.xings); const nearXing=s=>ALLX.some(x=>Math.abs(s-x)<9);
const RIVER_S=LEGS[1].river, inRiver=s=>Math.abs(s-RIVER_S)<32;
const urban=s=>nearStation(s)<330;
const nearBridge=s=>LEGS.some(l=>Math.abs(s-l.bridge)<12);
const fmtClock=(sec,withS)=>{ sec=Math.floor(sec); const h=Math.floor(sec/3600)%24, m=Math.floor(sec/60)%60, s=sec%60;
  return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(withS?':'+String(s).padStart(2,'0'):''); };
// ═══════════════════════════════════════════════════════════════
// RENDERER
// ═══════════════════════════════════════════════════════════════
const search=new URLSearchParams(location.search);
const MOBILE=matchMedia('(pointer:coarse)').matches||/iPhone|iPad|Android/.test(navigator.userAgent);
const Q_LOW=MOBILE||search.get('q')==='low';
const LIGHT=search.get('q')==='low';
const maxRatio=Math.min(devicePixelRatio,LIGHT?1:MOBILE?1.45:search.get('q')==='high'?2:1.6);
let resolution=maxRatio;
const glc=document.getElementById('gl');
const renderer=new THREE.WebGLRenderer({canvas:glc, antialias:!LIGHT, powerPreference:'high-performance'});
renderer.setPixelRatio(resolution);
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=0.92;
renderer.shadowMap.enabled=!Q_LOW; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const scene=new THREE.Scene();
const FOG=0xc6ad8e;
scene.fog=new THREE.Fog(C(FOG),90,720);
const camera=new THREE.PerspectiveCamera(56,1,0.5,Q_LOW?486:860);
const hud=document.getElementById('hud'), hx=hud.getContext('2d');
let W=1,H=1,DPR=1;
scene.add(new THREE.HemisphereLight(C(0xb8cae2),C(0x4a3a2a),0.72));
const sunDir=new THREE.Vector3(-0.72,0.34,-0.60).normalize();
const sun=new THREE.DirectionalLight(C(0xffd2a0),3.3);
sun.castShadow=!Q_LOW; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:5,far:560});
sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.03; sun.shadow.camera.updateProjectionMatrix();
scene.add(sun); scene.add(sun.target);
function ctex(w,h,fn,rep,lin){ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d',{willReadFrequently:true}),w,h);
  const t=new THREE.CanvasTexture(c); t.anisotropy=Math.min(Q_LOW?2:6,renderer.capabilities.getMaxAnisotropy());
  if(!lin) t.encoding=THREE.sRGBEncoding; if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; } return t; }
const FONT_JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP","Noto Sans JP",sans-serif';
const MINCHO='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
const FONT_ZH="'PingFang TC','Noto Sans CJK TC','Noto Sans TC','Microsoft JhengHei',sans-serif";
const rnd=(()=>{ let x=20260905; return ()=>((x=Math.imul(x^x>>>15,x|1)^(x+Math.imul(x^x>>>7,x|61)))>>>0)/4294967296; })();
// Legacy gravel, paving and grass generators consumed random numbers
// before lane planning. Keep the route seed stable without painting four
// disposable canvases. The final road/track maps live in permanent-way.js.
function advanceSeed(draws){for(let i=0;i<draws;i++)rnd();}
const pick=a=>a[Math.floor(rnd()*a.length)];
const lam=(hex,o)=>new THREE.MeshLambertMaterial(Object.assign({color:C(hex)},o||{}));
const phong=(hex,sp,sh,o)=>new THREE.MeshPhongMaterial(Object.assign({color:C(hex),specular:C(sp),shininess:sh},o||{}));
function shadowy(o,cast,recv){ o.castShadow=!!cast; o.receiveShadow=!!recv; return o; }
function add(o,cast,recv){ shadowy(o,cast,recv); scene.add(o); return o; }
const dummy=new THREE.Object3D(); dummy.rotation.order='YXZ';
const tmpC=new THREE.Color();
// ═══════════════════════════════════════════════════════════════
// SKY / SUN / CLOUDS / GROUND
// ═══════════════════════════════════════════════════════════════
const skyTex=ctex(Q_LOW?1024:2048,Q_LOW?512:1024,()=>{});
const sky=new THREE.Mesh(new THREE.SphereGeometry(Q_LOW?450:810,64,32),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));
scene.add(sky);
const glowTex=ctex(128,128,(g,w,h)=>{ const r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba(255,250,232,1)'); r.addColorStop(0.14,'rgba(255,226,170,0.95)');
  r.addColorStop(0.45,'rgba(255,184,110,0.25)'); r.addColorStop(1,'rgba(255,160,90,0)'); g.fillStyle=r; g.fillRect(0,0,w,h); });
const sunSpr=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,fog:false,depthWrite:false,blending:THREE.AdditiveBlending,transparent:true,toneMapped:false}));
sunSpr.scale.set(Q_LOW?110:205,Q_LOW?110:205,1); scene.add(sunSpr);
advanceSeed(45000);
const ground=add(new THREE.Mesh(new THREE.PlaneGeometry(1900,ROUTE_END+2200),lam(0xffffff)),false,true);
ground.rotation.x=-Math.PI/2; ground.position.set(0,-0.02,-(ROUTE_END/2));
// ═══════════════════════════════════════════════════════════════
// POOLED TRACKSIDE — follows the train
// ═══════════════════════════════════════════════════════════════
function place(im,i,s,lat,y,sx,sy,sz,ry,rx){ P(s,lat,y,dummy.position); dummy.rotation.set(rx||0,rotY(s)+(ry||0),0);
  dummy.scale.set(sx||1,sy||1,sz||1); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); }
function IM(geo,mat,n,cast,recv){ return add(new THREE.InstancedMesh(geo,mat,n),cast,recv); }
const TRACKS=[0,4,12.8], RS=9;
advanceSeed(31400);
const BAL_N=84, BAL_L=5;
const ballast=IM(new THREE.BoxGeometry(9.2,0.34,BAL_L+0.3),lam(0xffffff),BAL_N,false,true);
const shoulder=IM(new THREE.BoxGeometry(1.5,0.08,BAL_L+0.3),lam(0xd8d0c4),BAL_N*2,false,true);
advanceSeed(2700);
const SLP_N=Q_LOW?258:360, SLP_D=0.62;
const DETAIL_TIES=Q_LOW?56:SLP_N;
const DETAIL_RAILS=Q_LOW?15:76;
const sleeper=IM(new THREE.BoxGeometry(2.4,0.16,0.24),lam(0xffffff),DETAIL_TIES*TRACKS.length,false,true);
const CLIP_N=Q_LOW?24:78, clip=IM(new THREE.TorusGeometry(0.035,0.011,3,5,Math.PI*1.3),lam(0x2a2826),CLIP_N*4*TRACKS.length,false,false);
const RAIL_N=Q_LOW?76:86, RAIL_L=4;
const railProf=(()=>{ const sh=new THREE.Shape(), P2=[[-0.0725,0],[0.0725,0],[0.0725,0.012],[0.02,0.026],[0.0085,0.04],[0.0085,0.13],[0.03,0.14],[0.0325,0.15],[0.0325,0.174],[-0.0325,0.174],[-0.0325,0.15],[-0.03,0.14],[-0.0085,0.13],[-0.0085,0.04],[-0.02,0.026],[-0.0725,0.012]];
  sh.moveTo(P2[0][0],P2[0][1]); P2.slice(1).forEach(q=>sh.lineTo(q[0],q[1])); sh.closePath(); const G=new THREE.ExtrudeGeometry(sh,{depth:RAIL_L+0.04,bevelEnabled:false}); G.translate(0,0,-(RAIL_L+0.04)/2); return G; })();
const railBody=IM(Q_LOW?new THREE.BoxGeometry(.061,.174,RAIL_L+.045).translate(0,.087,0):railProf,phong(0x6a5444,0x333333,20),RAIL_N*2*TRACKS.length,true,true);
const railHead=IM(new THREE.BoxGeometry(0.058,0.006,RAIL_L+0.04),phong(0xd8dbe0,0xffffff,120),RAIL_N*2*TRACKS.length,false,false);
const PLATE_N=Q_LOW?56:SLP_N;
const tiePlate=IM(new THREE.BoxGeometry(0.276,0.019,0.195),lam(0x3a3632),PLATE_N*2*TRACKS.length,false,true);
const JNT_N=Q_LOW?4:8, jointBar=IM(new THREE.BoxGeometry(0.02,0.08,0.62),lam(0x4a4440),JNT_N*4*TRACKS.length,false,false), jointBolt=IM(new THREE.CylinderGeometry(0.014,0.014,0.06,6),lam(0x3a3632),JNT_N*4*TRACKS.length*2,false,false);
const trough=IM(new THREE.BoxGeometry(0.46,0.26,5.05),lam(0x9a968c),BAL_N*2,true,true);
const ballast3=IM(new THREE.BoxGeometry(5.0,0.34,BAL_L+0.3),lam(0xffffff),BAL_N,false,true), gravel=IM(new THREE.BoxGeometry(3.8,0.12,BAL_L+0.3),lam(0xb8b0a4),BAL_N,false,true);
const FEN_N=84, FEN_L=5;
const fenceTex=ctex(128,64,(g,w,h)=>{ g.fillStyle='#8e8a82'; g.fillRect(0,0,w,h);
  g.fillStyle='rgba(0,0,0,0.14)'; for(let x=0;x<w;x+=16) g.fillRect(x,0,2,h); g.fillStyle='rgba(255,255,255,0.08)'; g.fillRect(0,4,w,3); });
const fence=IM(new THREE.BoxGeometry(0.16,1.4,FEN_L+0.04),lam(0xffffff,{map:fenceTex}),FEN_N*2,true,true);
const trussTex=ctex(256,32,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#fff'; g.lineWidth=4; g.strokeRect(2,2,w-4,h-4);
  for(let x=0;x<w;x+=32){ g.beginPath(); g.moveTo(x,2); g.lineTo(x+32,h-2); g.stroke(); g.beginPath(); g.moveTo(x,2); g.lineTo(x,h-2); g.stroke(); } },true,true);
trussTex.repeat.set(4,1);
const POLE_N=10, POLE_D=50;
const postMat=lam(0x6c7278);
const post=IM(new THREE.BoxGeometry(0.34,7.6,0.26),postMat,POLE_N*2,true,false);
const beam=IM(new THREE.BoxGeometry(1,0.62,0.18),lam(0x6c7278,{alphaMap:trussTex,alphaTest:0.5,side:THREE.DoubleSide}),POLE_N,true,false);
const regArm=IM(new THREE.BoxGeometry(0.05,0.05,1.3),lam(0x3a3e42),POLE_N*TRACKS.length,false,false);
const insul=IM(new THREE.CylinderGeometry(0.04,0.04,0.28,8),lam(0x3a3e42),POLE_N*TRACKS.length,false,false);
const WIRE_SEG=86;
const wireGeo=new THREE.BufferGeometry(), wirePos=new Float32Array(WIRE_SEG*6*TRACKS.length*3);
wireGeo.setAttribute('position',new THREE.BufferAttribute(wirePos,3).setUsage(THREE.DynamicDrawUsage));
const wires=new THREE.LineSegments(wireGeo,new THREE.LineBasicMaterial({color:C(0x20252a)})); wires.frustumCulled=false; scene.add(wires);
advanceSeed(10500);
const ROAD_N=Q_LOW?52:84, ROAD_L=10, ROADS=[-16,17+RS];
const road=IM(new THREE.BoxGeometry(7.2,0.06,ROAD_L+.34),lam(0xffffff),ROAD_N*2,false,true);
const curb=IM(new THREE.BoxGeometry(1.6,0.16,ROAD_L+.16),lam(0xa9a59c),ROAD_N*4,false,true);
const UP_N=22, UP_D=36;
const upole=IM(new THREE.CylinderGeometry(0.13,0.17,9.5,8),lam(0x8f8b84),UP_N*2,true,false);
const uarm =IM(new THREE.BoxGeometry(1.6,0.1,0.1),lam(0x6a6660),UP_N*2,false,false);
const trans=IM(new THREE.CylinderGeometry(0.28,0.28,0.8,10),lam(0x7c858c),UP_N*2,true,false);
const swGeo=new THREE.BufferGeometry(), swPos=new Float32Array(UP_N*2*3*8*6);
swGeo.setAttribute('position',new THREE.BufferAttribute(swPos,3).setUsage(THREE.DynamicDrawUsage));
const streetWires=new THREE.LineSegments(swGeo,new THREE.LineBasicMaterial({color:C(0x1a1c1e)})); streetWires.frustumCulled=false; scene.add(streetWires);
const base={};
function pooled(k,v){ if(base[k]===v) return false; base[k]=v; return true; }
// Distances along the timetable parameter are not chord lengths. At a
// bend the outer rail runs farther than the inner one. Use the same two
// cross sections for each consecutive span, including the third track.
const spanFrom=new THREE.Vector3(),spanTo=new THREE.Vector3();
function spanAlong(im,index,s,lat,y,length,sy=1){
  P(s-length*.5,lat,y,spanFrom);P(s+length*.5,lat,y,spanTo);
  const dx=spanTo.x-spanFrom.x,dz=spanTo.z-spanFrom.z;
  dummy.position.addVectors(spanFrom,spanTo).multiplyScalar(.5);
  dummy.rotation.set(0,Math.atan2(-dx,-dz),0);
  dummy.scale.set(1,sy,Math.sqrt(dx*dx+dz*dz)/length);
  dummy.updateMatrix();im.setMatrixAt(index,dummy.matrix);
}
// Each row has a permanent slot, including rows before the zero marker.
// Update the part entering the window, not all three tracks on every shift.
// A full refill is needed only on a seek, a cut or a jump to another station.
function rollingRows(objects,size,perRow,write){
  for(const m of objects){
    m.userData.dynamic=true;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  return rollingBuffer(objects.map(m=>m.instanceMatrix),size,16*perRow,
    (row,slot)=>write(row,slot*perRow));
}
function rollingBuffer(attributes,size,stride,write){
  let origin=NaN;
  return start=>{
    if(origin===start)return;
    const distance=start-origin,amount=Math.min(size,Math.abs(distance))||size;
    const first=distance>0?start+size-amount:start;
    const slot=((first%size)+size)%size;
    for(let i=0;i<amount;i++)write(first+i,(slot+i)%size);
    for(const attr of attributes){
      const range=attr.updateRange;
      // WebGL1 exposes only a single dirty interval. Keep pending changes
      // if the previous frame was hidden (mirror, emergency, low power).
      const wrap=slot+amount>size,offset=wrap?0:slot*stride;
      const end=wrap?attr.array.length:offset+amount*stride;
      if(range.count>=0){
        const stop=Math.max(end,range.offset+range.count);
        range.offset=Math.min(offset,range.offset);range.count=stop-range.offset;
      }else{range.offset=offset;range.count=end-offset;}
      attr.needsUpdate=true;
    }
    origin=start;
  };
}
// All parts on a sleeper share one tangent. Avoid recalculating the route
// slope, nearest station and rotation for each fastener.
function tieRow(m,offsets,y){
  return (row,index)=>{
    const s=row*SLP_D,x=tx(s),k=slope(s),co=1/Math.sqrt(1+k*k),sn=-k*co;
    const a=m.instanceMatrix.array;
    let i=16*index;
    for(const t of TRACKS)for(const dx of offsets){
      const lat=t+dx,flip=m===clip?Math.sign(dx)*(Math.abs(dx)>.7175?1:-1):1;
      a[i]=co*flip;a[i+1]=0;a[i+2]=-sn*flip;a[i+3]=0;
      a[i+4]=0;a[i+5]=1;a[i+6]=0;a[i+7]=0;
      a[i+8]=sn*flip;a[i+9]=0;a[i+10]=co*flip;a[i+11]=0;
      a[i+12]=x+lat*co;a[i+13]=y;a[i+14]=-s-lat*sn;a[i+15]=1;
      i+=16;
    }
  };
}
const rollTies=rollingRows([sleeper],DETAIL_TIES,3,tieRow(sleeper,[0],.36));
const rollPlates=rollingRows([tiePlate],PLATE_N,6,tieRow(tiePlate,[-.7175,.7175],.449));
const rollClips=rollingRows([clip],CLIP_N,12,tieRow(clip,[-.8175,-.6175,.6175,.8175],.46));
function railRow(body,head){
  return (row,index)=>{
    const s=row*RAIL_L+RAIL_L/2;
    for(const t of TRACKS)for(const d of [-.7175,.7175]){
      spanAlong(body,index,s,t+d,.445,RAIL_L);
      if(head){dummy.matrix.elements[13]=.623;head.setMatrixAt(index,dummy.matrix);}
      index++;
    }
  };
}
const detailedRailCount=Q_LOW?DETAIL_RAILS:RAIL_N;
railBody.count=railHead.count=detailedRailCount*6;
const rollRails=rollingRows([railBody,railHead],detailedRailCount,6,railRow(railBody,railHead));
// Contact wire, messenger and dropper stay in the same 5 m slot.
const wireStride=TRACKS.length*18;
const rollWires=rollingBuffer([wireGeo.attributes.position],WIRE_SEG,wireStride,(row,slot)=>{
  const start=row*5;
  let out=slot*wireStride;
  for(const t of TRACKS){
    // The dropper meets both straight spans at their actual midpoint.
    const first=out;
    for(let j=0;j<2;j++){
      const s=start+5*j;
      const p=P(s,t+.18*Math.sin(s/POLE_D*Math.PI),0);
      const sag=.38*Math.sin((((s-13)%POLE_D)+POLE_D)%POLE_D*Math.PI);
      const i=first+3*j;
      wirePos[i]=wirePos[i+6]=p.x;wirePos[i+2]=wirePos[i+8]=p.z;
      wirePos[i+1]=5.35;wirePos[i+7]=6.55-sag;
    }
    for(let line=0;line<2;line++)for(let i=0;i<3;i++){
      const a=first+line*6+i;
      wirePos[first+12+line*3+i]=(wirePos[a]+wirePos[a+3])*.5;
    }
    out+=18;
  }
});
function updatePools(pos){
  const bB=Math.floor((pos-25)/BAL_L);
  if(pooled('b',bB)){ for(let i=0;i<BAL_N;i++){ const s=(bB+i)*BAL_L, hid=inStation(s)||nearXing(s)||inRiver(s)?0.001:1;
      const rv=inRiver(s)?.001:1,st2=inStation(s)?.001:1;
      spanAlong(ballast,i,s,2,.17,BAL_L,rv);
      spanAlong(shoulder,i*2,s,-3,.08,BAL_L,rv);spanAlong(shoulder,i*2+1,s,15.5,.08,BAL_L,rv);
      spanAlong(ballast3,i,s,12.8,.17,BAL_L,rv);
      spanAlong(gravel,i,s,8.45,.06,BAL_L,Math.min(rv,st2));
      spanAlong(trough,i*2,s,-3.15,.13,BAL_L,hid);spanAlong(trough,i*2+1,s,15.75,.13,BAL_L,hid); }
    [ballast,ballast3,gravel,shoulder,trough].forEach(m=>m.instanceMatrix.needsUpdate=true); }
  const sB=Math.floor((pos-(Q_LOW?4:12))/SLP_D);
  rollTies(sB);rollPlates(sB);
  if(clip.visible)rollClips(sB);
  const rB=Math.floor((pos-(Q_LOW?6:12))/RAIL_L);
  rollRails(rB);
  if(Q_LOW)WAY.extend(sB,rB);
  const j0=Math.floor((pos-10)/25);
  if(pooled('j',j0)){
    let q=0, b2=0; for(let i=0;i<JNT_N;i++){ const s=(j0+i)*25; for(const t of TRACKS) for(const d of [-0.7175,0.7175]) for(const e of [-1,1]){ place(jointBar,q++,s,t+d+e*0.03,0.5);
      for(const dz of [-0.18,0.18]) placeL(jointBolt,b2++,s,t+d+e*0.045,0,0,0,0.5,dz,1,1,1,0,Math.PI/2); } }
    jointBar.instanceMatrix.needsUpdate=true; jointBolt.instanceMatrix.needsUpdate=true; }
  const fB=Math.floor((pos-25)/FEN_L);
  if(pooled('f',fB)){ for(let i=0;i<FEN_N;i++){ const s=(fB+i)*FEN_L+FEN_L/2, hid=inStation(s)||nearXing(s+2)||nearXing(s-2)||inRiver(s)?0.0001:1;
      const height=hid*(inSea(s)?.3:nearStation(s)<162?1:.55);
      spanAlong(fence,i,s,-3.75,height*.7,FEN_L,height);spanAlong(fence,FEN_N+i,s,16.3,height*.7,FEN_L,height); }
    fence.instanceMatrix.needsUpdate=true; }
  const pB=Math.floor((pos-20)/POLE_D);
  if(pooled('p',pB)){ for(let i=0;i<POLE_N;i++){ const s=(pB+i)*POLE_D+13, st=inStation(s), L=st?-8.9:-2.9, R=st?17.2:16.4, rv=inRiver(s)?0.001:1;
      place(post,i*2,s,L,3.8,1,rv,1); place(post,i*2+1,s,R,3.8,1,rv,1); place(beam,i,s,(L+R)/2,7.3,(R-L)*rv,1,1);
      TRACKS.forEach((t,j)=>{ place(regArm,i*TRACKS.length+j,s,t,6.9,1,0.001,1); place(insul,i*TRACKS.length+j,s,t,7.0); }); }
    [post,beam,regArm,insul].forEach(m=>m.instanceMatrix.needsUpdate=true); }
  rollWires(Math.floor((pos-10)/5));
  // The bus-stop and observation-wheel cameras look back down the street.
  const roB=Math.floor((pos-(camMode==='walk'?ROAD_N*ROAD_L*.44:40))/ROAD_L);
  if(pooled('ro',roB)){ for(let i=0;i<ROAD_N;i++){ const s=(roB+i)*ROAD_L;
      const level=inSea(s)||THEME.killTraffic(s)?-20:0;
      ROADS.forEach((lat,j)=>{
        spanAlong(road,i*2+j,s,lat,.03+level,ROAD_L);
        spanAlong(curb,i*4+j*2,s,lat-4.4,.08+level,ROAD_L);
        spanAlong(curb,i*4+j*2+1,s,lat+4.4,.08+level,ROAD_L);
      });
    }
    road.instanceMatrix.needsUpdate=true; curb.instanceMatrix.needsUpdate=true; }
  const uB=Math.floor((pos-30)/UP_D);
  if(pooled('u',uB)){ let o=0; const a=new THREE.Vector3(), b=new THREE.Vector3();
    for(let i=0;i<UP_N;i++){ const s=(uB+i)*UP_D,skip=inSea(s)||THEME.killTraffic(s),yy=skip?-40:0;
      [[ROADS[0]+3.88,0],[ROADS[1]-3.88,1]].forEach(([lat,j])=>{ place(upole,i*2+j,s,lat,4.75+yy); place(uarm,i*2+j,s,lat,8.9+yy);
        place(trans,i*2+j,s,lat+(j?-0.35:0.35),7.4+yy,1,(i%3===0)?1:0.001,1);
        if(!skip&&i<UP_N-1&&!inSea(s+UP_D)&&!THEME.killTraffic(s+UP_D)) for(const dl of [-0.7,0,0.7]) for(let q=0;q<8;q++){ const s0=s+UP_D*q/8, s1=s+UP_D*(q+1)/8, sg=x=>0.55*Math.sin((x-s)/UP_D*Math.PI);
          P(s0,lat+dl,8.9-sg(s0),a); P(s1,lat+dl,8.9-sg(s1),b); swPos.set([a.x,a.y,a.z,b.x,b.y,b.z],o); o+=6; } }); }
    [upole,uarm,trans].forEach(m=>m.instanceMatrix.needsUpdate=true); swGeo.attributes.position.needsUpdate=true; swGeo.setDrawRange(0,o/3); }
}
const CARS_N=Q_LOW?31:48, carCols=[0xf2f2f0,0x1c1c1e,0x9aa1a8,0xb3272a,0x2d4f7a,0xd8d2c0,0x3a3d40,0xe7e7e7];
const traffic=[];
for(let i=0;i<CARS_N;i++){ const side=i%2, dir=rnd()<0.5?1:-1;
  traffic.push({lat:ROADS[side]-dir*1.75,dir,v:7+rnd()*7,s:rnd()*800});
  rnd(); } // Keep the original colour draw in the route seed.
// ═══════════════════════════════════════════════════════════════
// CITY
