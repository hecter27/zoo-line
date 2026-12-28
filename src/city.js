// Texture-space detail keeps the same three building batches. Window lights are
// clipped to the glazing, including mullions, curtains and the top lintel.
function masonry(g,rows){
  let seed=83;
  const r=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<rows;i++){
    const y=i*64,sh=g.createLinearGradient(0,y,0,y+17);
    sh.addColorStop(0,'#17141486');sh.addColorStop(1,'#342c2200');
    g.fillStyle=sh;g.fillRect(0,y,256,17);
    g.fillStyle='#fff9e3bf';g.fillRect(0,y+61,256,1.6);
    for(let k=0;k<28;k++){
      g.fillStyle='#432c140d';g.fillRect(r()*256,y,1+r()*5,r()*42);
    }
  }
  for(let i=0;i<2450;i++){
    g.fillStyle=i%3?'#36291618':'#fffae839';g.fillRect(r()*256,r()*256,.5+r()*2,1);
  }
}
function glazing(g,x,y,w,h,k,lit){
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
  const grad=g.createLinearGradient(0,0,w*.32,h);
  if(lit){
    grad.addColorStop(0,['#fff2ce','#b7dae4','#ffc788','#ffe4bd'][k%4]);
    grad.addColorStop(.45,['#d08748','#738784','#da8843','#eeb17c'][k%4]);
    grad.addColorStop(1,'#582e1b');
  }else{
    grad.addColorStop(0,'#263842');grad.addColorStop(.36,'#93a7b3');grad.addColorStop(.56,'#617381');grad.addColorStop(1,'#1f2f39');
  }
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  g.fillStyle=lit?'#2c201963':'#efe5c871';
  if(k%3===0){
    g.fillRect(0,0,w*.22,h);g.fillRect(w*.77,0,w*.23,h);
    for(let i=0;i<3;i++)g.fillRect(3*i,0,1,h);
  }else{
    for(let j=0;j<h*(.14+.135*(k%5));j+=3)g.fillRect(0,j,w,2);
  }
  g.fillStyle=lit?'#211d1aca':'#1f2932aa';
  g.fillRect(0,h-3,w,3);g.fillRect(0,0,2,h);
  if(w>35)g.fillRect(w/2,0,2,h);
  g.fillRect(w*.14,h*.76,w*.24,h*.24);
  g.fillStyle=lit?'#fff4dfdc':'#d4dee44a';g.fillRect(3,2,w*.55,1.5);
  g.restore();
}
function facadeTex(style){return ctex(256,256,(g,w,h)=>{
  g.fillStyle=['#c7cacc','#dfd4c2','#d5cebf'][style];g.fillRect(0,0,w,h);
  g.fillStyle='#513e3116';
  for(let y=0;y<h;y+=8)g.fillRect(0,y,w,1);
  for(let x=0;x<w;x+=32)g.fillRect(x,0,1,h);
  for(let j=0;j<(style===2?3:4);j++){
    const y=j*64;
    if(style===0){
      for(let i=0;i<8;i++)glazing(g,i*32+1,y+11,31,43,(j*3+i*7)%13,false);
      g.fillStyle='#465866';g.fillRect(0,y+53,w,5);g.fillStyle='#e8eae8';g.fillRect(0,y+53,w,1);
    }else{
      for(let i=0;i<(style===1?2:1);i++){
        const x=style===1?i*128+18:40,ww=style===1?70:176;
        g.fillStyle='#594d49';g.fillRect(x-4,y+10,ww+8,44);
        glazing(g,x,y+14,ww,36,7*i+3*j,false);
        if(style===1){
          g.fillStyle='#544f47';g.fillRect(x+90,y+2,3,48);g.fillRect(x+75,y+29,30,25);
          g.fillStyle='#dfdfd7';g.fillRect(x+76,y+27,28,23);
          g.fillStyle='#716f68';g.beginPath();g.arc(x+88,y+38,9,0,6.29);g.fill();
          g.fillStyle='#cecdc5';for(let k=30;k<48;k+=3)g.fillRect(x+79,y+k,18,1);
        }
        g.fillStyle='#918d87';g.fillRect(x-7,y+37,ww+14,3);
        for(let k=-6;k<ww+6;k+=7)g.fillRect(x+k,y+38,1.5,15);
      }
      g.fillStyle='#faf6e6';g.fillRect(0,y+52,w,2);g.fillStyle='#888784';g.fillRect(0,y+54,w,6);
    }
  }
  if(style===2){
    g.fillStyle='#9a9ea2';g.fillRect(16,200,224,56);g.fillStyle='#2f29274d';
    for(let y=204;y<256;y+=5)g.fillRect(16,y,224,1);
    g.fillStyle='#8a3a2a';g.fillRect(0,188,w,10);
  }
  masonry(g,style===2?3:4);
},true);}
function facadeEm(style){return ctex(256,256,(g,w,h)=>{
  g.fillStyle='#000';g.fillRect(0,0,w,h);
  for(let j=0;j<(style===2?3:4);j++){
    if(style===0){for(let i=0;i<8;i++)if(rnd()<.34)glazing(g,i*32+1,j*64+11,31,43,(j*3+i*7)%13,true);}
    else if(style===1){for(let i=0;i<2;i++)if(rnd()<.47||j===3&&i===1)glazing(g,i*128+18,j*64+14,70,36,7*i+3*j,true);}
    else if(rnd()<.5)glazing(g,40,j*64+14,176,34,j*3,true);
  }
  if(style===2){g.fillStyle='#ffcb7f';g.fillRect(0,188,w,10);}
},true);}
const bldMats=[0,1,2].map(st=>lam(0xffffff,{map:facadeTex(st),emissiveMap:facadeEm(st),emissive:C(0xffffff),emissiveIntensity:0.55}));
function bldGeo(w,h,d){ const G=new THREE.BoxGeometry(w,h,d), uv=G.attributes.uv, faces=[[d,h],[d,h],[0,0],[0,0],[w,h],[w,h]];
  for(let f=0;f<6;f++) for(let v=0;v<4;v++){ const i=f*4+v;
    if(f===2||f===3){ uv.setXY(i,0.02,0.98); continue; }
    uv.setXY(i, uv.getX(i)*Math.max(1,Math.round(faces[f][0]/12)), uv.getY(i)*faces[f][1]/12.8); }
  return G; }
// [width(lateral), height, depth(along track), style]
const BTYPES=[[12,34,12,0],[18,22,14,0],[9,14,9,1],[16,44,16,0],[14,11,12,1],[12,9,7,2],[10,18,16,1],[10,26,10,1],[18,12,20,0],[11,8,6,2],[10,12,8,1],[13,10,7,2]];
const bldPlan=BTYPES.map(()=>[]), roofItems=[], signs=[], billboards=[];
// Japanese two-storey houses: [width, height, depth]
const HTYPES=[[8,5.8,8],[7,5.8,9],[9.5,6.2,7.5],[7.5,5.6,7],[6.5,8.4,8]], housePlan=HTYPES.map(()=>[]);
for(const side of [-1,1]){ let s=-320;
  while(s<ROUTE_END+520){
    if(Math.abs(s-RIVER_S)<48){ s+=8; continue; }
    // Keep the station building clear. Outer towns have low eaves and a view of the hills.
    const district=STATIONS.findIndex(a=>s>a.s-228&&s<a.s+82);
    if(side<0&&STATIONS.some(a=>s>a.s-84&&s<a.s+6)){s+=9;continue;}
    if((district>=1&&side>0)||district===5){s+=11;continue;}
    if(district>=4||(!urban(s)&&rnd()<.84)){ const ht=Math.floor(rnd()*HTYPES.length), hd=HTYPES[ht]; s+=hd[2]/2;
      const rows=1+Math.floor(rnd()*3); let lat=side*(22.2+hd[0]/2+rnd()*1.5)+(side>0?RS:0), prevW=hd[0];
      for(let r=0;r<rows;r++){ const t2=r?Math.floor(rnd()*HTYPES.length):ht, d2=HTYPES[t2];
        if(r){ lat+=side*(prevW/2+d2[0]/2+1.4+rnd()*2.4); prevW=d2[0]; }
        housePlan[t2].push({s:s+(r?(rnd()-0.5)*2:0),lat,rot:(rnd()-0.5)*0.05,c:rnd(),rc:rnd(),front:r===0,side,hw:d2[0]/2,dd:d2[2],h:d2[1]}); }
      s+=hd[2]/2+0.8+rnd()*2.2; continue; }
    const t=Math.floor(rnd()*BTYPES.length), d=BTYPES[t], hw=d[0]/2;
    s+=d[2]/2;
    if(rnd()>0.1){
      const lat = side<0 ? -(22.5+hw+rnd()*3) : (23.5+RS+hw+rnd()*3), rot=(rnd()-0.5)*0.05, rs=rotY(s)+rot;
      bldPlan[t].push({s,lat,rot,c:rnd(),front:true,side,hw,dd:d[2],style:d[3]});
      if(d[3]!==2 && rnd()<0.8) roofItems.push({s,lat,y:d[1],w:d[0],dd:d[2],rs,kind:d[3]});
      if(d[1]<32 && rnd()<0.6) signs.push({s:s+(rnd()-0.5)*d[2]*0.6,lat:lat-side*(hw+0.5),y:3.4+rnd()*Math.min(6,d[1]-6),rs});
      if(rnd()<0.06 && d[1]<24) billboards.push({s,lat,y:d[1],rs,side});
      if(rnd()<0.65){ const t2=Math.floor(rnd()*BTYPES.length), d2=BTYPES[t2];
        bldPlan[t2].push({s:s+(rnd()-0.5)*4,lat:lat+side*(hw+d2[0]/2+6+rnd()*18),rot:(rnd()-0.5)*0.2,c:rnd()}); }
    }
    s+=d[2]/2+1.5+rnd()*5;
  } }
// Keep the station plaza clear without changing the seeded town layout.
const onPlaza=(s,r=0)=>STATIONS.some(st=>Math.abs(s-st.s+58)<4.6+r||Math.abs(s-st.s-14)<5.3+r);
const removedRoofs=new Set();
for(const rows of [bldPlan,housePlan])for(const list of rows){
  for(let i=list.length-1;i>=0;i--){
    const b=list[i];
    if(b.front&&b.side===1&&onPlaza(b.s,b.dd*.5)){
      removedRoofs.add(b.s);list.splice(i,1);
    }
  }
}
for(const list of [roofItems,billboards])for(let i=list.length-1;i>=0;i--){
  if(list[i].lat>0&&removedRoofs.has(list[i].s))list.splice(i,1);
}
const TINT=[0xe8e4dc,0xe0d2bc,0xccd2d8,0xc8bca8,0xb4bcc4,0xd8c4a8,0xa89c8a,0xe4dccc,0xc4a88c,0x9aa4ae];
BTYPES.forEach((d,t)=>{ const list=bldPlan[t]; if(!list.length) return;
  const im=IM(bldGeo(d[0],d[1],d[2]),bldMats[d[3]],list.length,true,true);
  list.forEach((b,i)=>{ P(b.s,b.lat,d[1]/2,dummy.position); dummy.rotation.set(0,rotY(b.s)+b.rot,0); dummy.scale.set(1,1,1);
    dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); tmpC.setHex(TINT[Math.floor(b.c*TINT.length)]).convertSRGBToLinear(); im.setColorAt(i,tmpC); }); });
const RN=roofItems.length;
const tank=IM(new THREE.CylinderGeometry(0.75,0.75,1.4,12),phong(0xd8dcdf,0xffffff,40),RN,true,false);
const tankLeg=IM(new THREE.BoxGeometry(1.5,0.9,1.5),lam(0x5a5f64),RN,true,false);
const acBox=IM(new THREE.BoxGeometry(1.0,0.7,0.8),lam(0xe6e6e2),RN*2,true,false);
const antenna=IM(new THREE.CylinderGeometry(0.03,0.03,3.2,4),lam(0x444444),RN,false,false);
const offs=(r,dx,dz)=>({x:Math.cos(r)*dx+Math.sin(r)*dz, z:-Math.sin(r)*dx+Math.cos(r)*dz});
roofItems.forEach((r,i)=>{ P(r.s,r.lat,0,_v); const cx=_v.x, cz=_v.z;
  const o=[offs(r.rs,r.w*0.22,r.dd*0.18),offs(r.rs,-r.w*0.25,-r.dd*0.2),offs(r.rs,-r.w*0.1,r.dd*0.3),offs(r.rs,r.w*0.3,-r.dd*0.3)];
  const has=r.kind===1||rnd()<0.4, set=(m,k,oo,y,sy)=>{ dummy.rotation.set(0,r.rs,0); dummy.scale.set(1,sy,1);
    dummy.position.set(cx+oo.x,r.y+y,cz+oo.z); dummy.updateMatrix(); m.setMatrixAt(k,dummy.matrix); };
  set(tankLeg,i,o[0],0.45,has?1:0.001); set(tank,i,o[0],1.6,has?1:0.001);
  set(acBox,i*2,o[1],0.35,1); set(acBox,i*2+1,o[2],0.35,1); set(antenna,i,o[3],1.6,rnd()<0.4?1:0.001); });
// ── suburban houses: sidings, sliding windows, balconies with laundry, gable roofs ──
const houseTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#e4ddcc'; g.fillRect(0,0,w,h);
  g.fillStyle='rgba(0,0,0,0.05)'; for(let y=0;y<h;y+=5) g.fillRect(0,y,w,1);
  g.fillStyle='rgba(0,0,0,0.22)'; g.fillRect(0,124,w,5);
  const win=(x,y,ww,hh)=>{ g.fillStyle='#8a8a84'; g.fillRect(x-3,y-3,ww+6,hh+6); const gr=g.createLinearGradient(x,y,x+ww,y+hh);
    gr.addColorStop(0,'#3e4a56'); gr.addColorStop(0.5,'#6c7c8a'); gr.addColorStop(1,'#34404a'); g.fillStyle=gr; g.fillRect(x,y,ww,hh);
    g.fillStyle='#9a9a94'; g.fillRect(x+ww/2-1,y,2,hh); g.fillStyle='#b4b0a4'; g.fillRect(x+ww+3,y-3,10,hh+6); };
  win(22,150,90,70); g.fillStyle='#5a4a3a'; g.fillRect(150,146,48,108); g.fillStyle='#c8b060'; g.fillRect(190,200,4,6);
  win(30,28,80,52); win(150,34,56,40);
  glazing(g,22,150,90,70,5,false);glazing(g,30,28,80,52,3,false);glazing(g,150,34,56,40,2,false);
  g.fillStyle='#544d48';g.fillRect(235,0,5,256);g.fillRect(8,0,3,256);
  g.fillStyle='#807971';g.fillRect(235,0,2,256);
  for(let y=24;y<256;y+=52){g.fillStyle='#34312e';g.fillRect(233,y,9,3);}
  const soffit=g.createLinearGradient(0,0,0,32);soffit.addColorStop(0,'#171b22b0');soffit.addColorStop(1,'#20160a00');
  for(const y of [0,128]){g.save();g.translate(0,y);g.fillStyle=soffit;g.fillRect(0,0,256,32);g.restore();}
  g.fillStyle='rgba(120,124,128,0.95)'; g.fillRect(16,92,224,4); for(let x=16;x<=240;x+=8) g.fillRect(x,92,2,30); g.fillRect(16,120,224,3);
  const cols=['#f2f2f0','#6ab0d8','#e8c84a','#d86a6a','#8ac48a','#fff'];
  g.fillStyle='#777'; g.fillRect(30,70,120,2); for(let k=0;k<6;k++){ if(Math.random()<0.7){ g.fillStyle=cols[k]; g.fillRect(34+k*19,72,14,16+Math.random()*10); } }
  g.fillStyle='#cfcfc8'; g.fillRect(214,200,30,22); g.fillStyle='#9a9a94'; for(let y=204;y<220;y+=3) g.fillRect(216,y,26,1); },true);
const houseEm=ctex(256,256,(g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h);
  glazing(g,22,150,90,70,5,true);
  glazing(g,150,34,56,40,2,true);
  g.fillStyle='#ffd089';g.fillRect(160,151,28,8);
},true);
const houseMat=lam(0xffffff,{map:houseTex,emissiveMap:houseEm,emissive:C(0xffffff),emissiveIntensity:0.5});
function houseGeo(w,h,d){ const G=new THREE.BoxGeometry(w,h,d), uv=G.attributes.uv, faces=[[d,h],[d,h],[0,0],[0,0],[w,h],[w,h]];
  for(let f=0;f<6;f++) for(let v=0;v<4;v++){ const i=f*4+v; if(f===2||f===3){ uv.setXY(i,0.02,0.98); continue; }
    uv.setXY(i, uv.getX(i)*Math.max(1,Math.round(faces[f][0]/8)), uv.getY(i)); } return G; }
function roofGeo2(w,d){ const sh=new THREE.Shape(), o=0.5, rh=w*0.27; sh.moveTo(-w/2-o,-0.12); sh.lineTo(w/2+o,-0.12); sh.lineTo(0,rh); sh.closePath();
  const G=new THREE.ExtrudeGeometry(sh,{depth:d+0.8,bevelEnabled:false}); G.translate(0,0,-(d+0.8)/2); return G; }
const ROOF=[0x44484e,0x3a4a66,0x6a4a38,0x8a4a36,0x55595e,0x2e3a4a], WALL=[0xffffff,0xf0e6d4,0xd8dcdc,0xe8d8c0,0xc8c4bc,0xf6f0e4];
const walls=[], garden=[], hAnt=[];
const tileTex=ctex(64,64,(g,w,h)=>{ g.fillStyle='#d8d8d8'; g.fillRect(0,0,w,h); for(let y=0;y<h;y+=16){ const gr=g.createLinearGradient(0,y,0,y+16); gr.addColorStop(0,'#ffffff'); gr.addColorStop(0.8,'#b8b8b8'); gr.addColorStop(1,'#707070');
  g.fillStyle=gr; g.fillRect(0,y,w,16); g.fillStyle='rgba(0,0,0,0.25)'; for(let x=(y/16%2)*8;x<w;x+=16) g.fillRect(x,y,1,16); } },true);
tileTex.repeat.set(1,1); const roofTileM=lam(0xffffff,{map:tileTex});
HTYPES.forEach((d,t)=>{ const list=housePlan[t]; if(!list.length) return;
  const wm=IM(houseGeo(d[0],d[1],d[2]),houseMat,list.length,true,true), rm=IM(roofGeo2(d[0],d[2]),roofTileM,list.length,true,true);
  list.forEach((b,i)=>{ const yaw=rotY(b.s)+b.rot; P(b.s,b.lat,d[1]/2,dummy.position); dummy.rotation.set(0,yaw,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); wm.setMatrixAt(i,dummy.matrix);
    P(b.s,b.lat,d[1],dummy.position); dummy.updateMatrix(); rm.setMatrixAt(i,dummy.matrix);
    tmpC.setHex(WALL[Math.floor(b.c*WALL.length)]).convertSRGBToLinear(); wm.setColorAt(i,tmpC);
    tmpC.setHex(ROOF[Math.floor(b.rc*ROOF.length)]).convertSRGBToLinear(); rm.setColorAt(i,tmpC);
    if(b.front){ walls.push({s:b.s+b.side*b.dd*.15,lat:b.lat-b.side*(b.hw+1.32),dd:b.dd}); if(rnd()<0.55) garden.push({s:b.s+b.dd/2-0.9,lat:b.lat-b.side*(b.hw+0.45)}); }
    if(rnd()<0.45) hAnt.push({s:b.s,lat:b.lat,y:d[1]+d[0]*0.27}); }); });
const blockTex=ctex(128,32,(g,w,h)=>{ g.fillStyle='#a9a598'; g.fillRect(0,0,w,h); g.fillStyle='rgba(0,0,0,0.18)';
  for(let y=0;y<h;y+=10){ g.fillRect(0,y,w,1); for(let x=(y/10%2)*20;x<w;x+=40) g.fillRect(x,y,1,10); } g.fillStyle='#8e8a7e'; g.fillRect(0,0,w,3); },true);
blockTex.repeat.set(4,1);
const bwall=IM(new THREE.BoxGeometry(0.16,1.25,1),lam(0xffffff,{map:blockTex}),walls.length,true,true);
walls.forEach((w,i)=>place(bwall,i,w.s,w.lat,0.406,1,.65,w.dd*.63));
// Reserve the original random draws so plots and roads stay in place.
for(const item of garden){rnd();rnd();}
const hAntM=IM(new THREE.BoxGeometry(0.04,1.6,0.04),lam(0x555555),hAnt.length,false,false); const hAntX=IM(new THREE.BoxGeometry(1.2,0.04,0.04),lam(0x555555),hAnt.length,false,false);
hAnt.forEach((q,i)=>{ place(hAntM,i,q.s,q.lat,q.y+0.8); place(hAntX,i,q.s,q.lat,q.y+1.4); });
// Store and rooftop signs are placed after the district plan is known.
// Preserve the deterministic tree/crossing sequence from prior releases.
for(const sg of signs)rnd();
const trees=[]; for(let s=-200;s<ROUTE_END+300;s+=5+rnd()*11){ if(nearStation(s)<150||nearXing(s)||nearBridge(s)||Math.abs(s-RIVER_S)<45) continue;
  for(const side of [-1,1]) if(rnd()<0.5) trees.push({s,lat:side<0?-(8.6+rnd()*2.2):(17.6+rnd()*1.6),k:0.8+rnd()*0.6}); }
// Preserve the route random stream. Plant shape has its own generator.
for(const {s,lat,k} of trees){
  const tilt=rnd(),spread=rnd(),apex=rnd();
  for(let i=0;i<4;i++)rnd();
  GROVE.tree(s,lat,(4.7+apex)*k,(4.18+spread*1.34)*k,Math.floor(tilt*5),true);
}
// The garden strip between facade and boundary wall is only 1.24 m wide.
for(const {s,lat} of garden)GROVE.bed(s,lat-Math.sign(lat)*.174,.126,.674,1.22,null,true);
const relays=[]; for(let s=80;s<ROUTE_END;s+=90+rnd()*120) if(!inStation(s)&&!nearXing(s)) relays.push(s);
const relay=IM(new THREE.BoxGeometry(0.8,1.3,1.2),lam(0x9aa0a4),relays.length,true,false); relays.forEach((s,i)=>place(relay,i,s,-4.6,0.65));
const kmN=Math.floor(ROUTE_END/100), kmPost=IM(new THREE.BoxGeometry(0.14,0.9,0.14),lam(0xf0f0ea),kmN,true,false);
for(let i=0;i<kmN;i++) place(kmPost,i,i*100+50,-2.55,0.45);
const SHIRT=[0xf2f2f0,0x24344d,0x7c8288,0xc9b79a,0x1c1c1e,0xa8322e,0x8fb2cf,0x5d6b3d,0xe7d9c4,0x3a5f8a,0xd8a0a8,0x2a2a2a,0xe8c84a,0x6a4a8a];
function mergeGeos(list){ const pos=[],nor=[]; list.forEach(g=>{ const q=g.index?g.toNonIndexed():g, P=q.attributes.position, N=q.attributes.normal; for(let i=0;i<P.count;i++){ pos.push(P.getX(i),P.getY(i),P.getZ(i)); nor.push(N.getX(i),N.getY(i),N.getZ(i)); } });
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); return G; }
class Crowd {
  constructor(){ this.all=[]; }
  style(){return {sc:.91+.17*rnd(),slow:.85+.23*rnd()};}
  hide(){} pose(){} flush(){}
}
// ═══════════════════════════════════════════════════════════════
// STREET LIFE — pavements, scooters, buses, crossings, arcades
// ═══════════════════════════════════════════════════════════════
function placeL(im,i,s,lat,y0,yaw,lx,ly,lz,sx,sy,sz,rx,rz){ P(s,lat,y0,_v); const Y=rotY(s)+yaw, c=Math.cos(Y), sn=Math.sin(Y);
  dummy.position.set(_v.x+c*lx+sn*lz, _v.y+ly, _v.z-sn*lx+c*lz); dummy.rotation.set(rx||0,Y,rz||0);
  dummy.scale.set(sx||1,sy||1,sz||1); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); }
const lampMat=(hex)=>new THREE.MeshBasicMaterial({color:C(hex),toneMapped:false});
// car wheels & lights
const carHead=IM(new THREE.BoxGeometry(0.34,0.14,0.05),lampMat(0xfff0c8),CARS_N*2,false,false);
const carTail=IM(new THREE.BoxGeometry(0.34,0.12,0.05),lampMat(0xff2a1a),CARS_N*2,false,false);
carTail.setColorAt(0,C(0xffffff));
// buses
const busTex=ctex(512,128,(g,w,h)=>{ g.fillStyle='#f2f2ee'; g.fillRect(0,0,w,h); g.fillStyle='#1f6fb4'; g.fillRect(0,h*0.72,w,h*0.12);
  g.fillStyle='#233040'; for(let x=10;x<w-10;x+=46) g.fillRect(x,h*0.18,40,h*0.40); g.fillStyle='#2a2e32'; g.fillRect(w*0.12,h*0.18,30,h*0.72); });
const BUS_N=6, buses=[]; const busBody=IM(new THREE.BoxGeometry(2.5,2.9,11),lam(0xffffff,{map:busTex}),BUS_N,true,false);
for(let i=0;i<BUS_N;i++){ const r=i%2, dir=i<3?1:-1; buses.push({lat:ROADS[r]-dir*1.75,dir,v:6+rnd()*2,s:rnd()*800}); }
// moving scooters with riders
const SC_N=Q_LOW?6:10, scooters=[];
for(let i=0;i<SC_N;i++){ const r=i%2, dir=rnd()<0.5?1:-1; scooters.push({lat:ROADS[r]-dir*2.96+(rnd()-.5)*.22,dir,v:8+rnd()*6,s:rnd()*800,r});
  // Preserve the route seed used by the old helmet and body colours.
  rnd();rnd();rnd();
}
// No curbside scooter rows. Advance the legacy layout seed without
// constructing those fleets, so unrelated junctions stay in place.
const unusedRiders=(Q_LOW?20:38)-SC_N;
for(let i=0;i<unusedRiders*7;i++)rnd();
for(let side=0;side<2;side++){
  for(let s=-100;s<ROUTE_END+200;s+=16+rnd()*34){
    if(rnd()>=.28)continue;
    const n=4+Math.floor(rnd()*9);
    for(let i=0;i<n;i++)rnd();
    s+=n*.85;
  }
}
// street lamps
const lamps=[];
for(let s=-60;s<ROUTE_END+200;s+=32)for(const [r,sd] of [[0,-1],[1,1]]){
  let at=s+(r?16:0);
  // Offset masts from glazed storefronts and the shelter canopy.
  if(r)for(const st of STATIONS){
    const offset=at-st.s;
    if(Math.abs(offset-14)<5.8)at=st.s+(offset<14?7.6:20.4);
    if(Math.abs(offset-32.6)<3.2)at=st.s+36.1;
  }
  lamps.push({s:at,lat:ROADS[r]+sd*4.9,sd});
}
const slPole=IM(new THREE.CylinderGeometry(0.07,0.1,7,5,1,true),lam(0x6a6e72),lamps.length,false,false);
const slArm=IM(new THREE.BoxGeometry(1.8,0.08,0.08),lam(0x6a6e72),lamps.length,false,false);
const slHead=IM(new THREE.BoxGeometry(0.6,0.12,0.26),lampMat(0xffe2b0),lamps.length,false,false);
lamps.forEach((q,i)=>{ place(slPole,i,q.s,q.lat,3.5); placeL(slArm,i,q.s,q.lat,0,0,-q.sd*0.9,6.95,0); placeL(slHead,i,q.s,q.lat,0,0,-q.sd*1.6,6.88,0); });
// crosswalks with pedestrian signals; cars wait while pedestrians have green
const zebraTex=ctex(512,256,(g,w,h)=>{
  let t=28;const r=()=>((t=t*16807%2147483647)/2147483647);
  g.fillStyle='#dbdbdb';
  for(let i=0;i<8;i++){
    const x=i*64+13;
    for(let j=0;j<256;j+=2)g.fillRect(x+r()*2,j,37-r()*2,2);
  }
  for(let i=0;i<8700;i++){
    g.fillStyle=i%5?'#79797975':'#454545c7';g.globalCompositeOperation='source-atop';
    g.fillRect(r()*w,r()*h,r()*2.4,r()*2.6);
  }
},true,true);
zebraTex.repeat.set(1,1);
const XW=[]; for(const r of [0,1]) for(let s=120+r*70;s<ROUTE_END;s+=170+rnd()*80){ if(nearStation(s)<110||nearXing(s)||nearBridge(s)) continue; XW.push({s,r,off:rnd()*14}); }
// A marked crossing between the station square and the shops. Its mast
// clears the overhead station board at s - 19.
for(const [i,st] of STATIONS.entries())XW.push({s:st.s-13.5,r:1,off:i*1.337,station:i});
const zebra=IM(new THREE.PlaneGeometry(7.2,3.2),lam(0xe5dfcf,{alphaMap:zebraTex,transparent:true,depthWrite:false}),XW.length,false,true);
const stopLine=IM(new THREE.BoxGeometry(3.18,.012,.25),lam(0xe0dcd1),XW.length*2,false,true);
XW.forEach((w,i)=>{ P(w.s,ROADS[w.r],0.07,dummy.position); dummy.rotation.set(-Math.PI/2,rotY(w.s),0,'YXZ'); dummy.scale.set(1,1,1); dummy.updateMatrix(); zebra.setMatrixAt(i,dummy.matrix);
  [-1,1].forEach((e,k)=>{ place(stopLine,i*2+k,w.s-2.19*e,ROADS[w.r]-1.73*e,.066);
  });
});
// Traffic and pedestrians advance on the same simulation clock, including
// after tab suspension. The amber and all-red phases leave time to clear.
let streetTime=0;
const crossingPhase=(w,now)=>(now+w.off)%20;
const pedGreen=(w,now)=>{const p=crossingPhase(w,now);return p<5.8&&(p<4.45||p%.5<.29);};
const roadAspect=(w,now)=>{const p=crossingPhase(w,now);return p<6.8||p>=17.6?2:p<15.1?0:1;};
// Gap measured from the front bumper. Look ahead through the pedestrian
// clearance interval before green, allowing a car already on the bars to pass.
// Populated with visible, signalised crossings after terrain generation.
const crossingsByRoad=[[],[]];
function advanceRoad(o,dt,pos,now){
  const road=o.lat<0?0:1, lane=o.lane,front=o.half;
  let desired=o.v,space=Infinity,stopBefore=Infinity;
  for(const w of crossingsByRoad[road]){
    const d=(w.s-o.s)*o.dir-front;
    if(d<1.64||d>46)continue;
    if(d>=2.54)stopBefore=Math.min(stopBefore,d-2.54);
    const aspect=roadAspect(w,now);
    if(aspect===2||(aspect===1&&d>o.cur*1.15))space=Math.min(space,d-2.54);
  }
  if(o.route12)space=LINE12.approach(o,dt,space);
  if(o.moped)for(const b of buses){
    if(b.dir!==o.dir||Math.abs(b.lat-o.lat)>2)continue;
    const gap=(b.s-o.s)*o.dir-front-5.5;
    if(gap>=0&&gap<41)space=Math.min(space,gap-1.6);
  }
  for(const lead of lane){
    if(lead===o)continue;
    const d=(lead.s-o.s)*o.dir;
    if(d<=0||d>52)continue;
    const gap=d-lead.half-front-1.6;
    // Do not enter a congested crossing until our rear can clear it.
    if(stopBefore<Infinity&&lead.cur<2.1&&gap<stopBefore+4.35+2*front)space=Math.min(space,stopBefore);
    space=Math.min(space,gap);
    desired=Math.min(desired,Math.max(0,lead.cur+(gap-o.cur*.86)*.62));
  }
  desired=Math.min(desired,Math.sqrt(Math.max(0,5.8*space)));
  const speed=o.cur+clamp(desired-o.cur,-dt*4.6,dt*2.2);
  o.braking=desired<o.cur-.32||desired<.8;
  const step=Math.max(0,Math.min(speed*dt,space));
  o.cur=dt>0?step/dt:speed;o.s+=o.dir*step;o.roll+=step;
  const previous=o.s;wrap(o,pos);
  if(Math.abs(previous-o.s)>100){
    if(o.route12)LINE12.reset(o);
    spaceAtSpawn(o,pos);
  }
}

// The initial random positions and positions recycled at a route boundary
// need the same clearance. Search in one direction to avoid bouncing between
// two parked vehicles. No correction is applied to moving traffic.
function spaceAtSpawn(o,pos){
  const sign=o.s<pos+230?1:-1;
  for(let i=0;i<o.lane.length;i++){
    const other=o.lane.find(q=>q!==o&&Math.abs(q.s-o.s)<o.half+q.half+2);
    if(!other)break;
    o.s=other.s+sign*(o.half+other.half+2.04);
  }
}

// pavement pedestrians
const WALK_N=Q_LOW?96:160, walkers=[]; const streetCrowd=new Crowd(WALK_N,true);
for(let i=0;i<WALK_N;i++){ const r=i%2, sd=rnd()<0.5?1:-1; const st=streetCrowd.style(i); walkers.push({r,lat:ROADS[r]+sd*(4.0+rnd()*0.8),s:rnd()*580,dir:rnd()<0.5?1:-1,spd:(1.0+rnd()*0.6)*(st.slow||1),ph:rnd()*6.28,sc:0.9+rnd()*0.18,st}); }
// The signal clock drives both the crosswalk and the animal step cycle.
XW.forEach((x,i)=>{
  const s=x.s+(i%2?.62:-.62);
  walkers.push({crossing:x,s,lat:ROADS[x.r]-4.4,dir:1,r:x.r,spd:1.73});
});
function wrap(o,pos){ if(o.s<pos-80||o.s>pos+540) o.s=pos-80+((o.s-pos+80)%620+620)%620; }
// Preserve the old non-taxi paint draws without allocating a second fleet.
for(let i=0;i<CARS_N;i++)if(i>=18||i%4)rnd();
function bakeGroup(g,keepPaintWhite,filter){ g.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(), pos=[], nor=[], col=[], v=new THREE.Vector3(), n=new THREE.Vector3(), nm=new THREE.Matrix3();
  g.traverse(o=>{ if(!o.isMesh||(filter&&!filter(o))) return; const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld); nm.getNormalMatrix(m);
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry, P=geo.attributes.position, N=geo.attributes.normal, mt=Array.isArray(o.material)?o.material[0]:o.material;
    const c=(mt.map&&!mt.color)?new THREE.Color(1,1,1):(mt.color||new THREE.Color(1,1,1));
    for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(m); pos.push(v.x,v.y,v.z); if(N){ n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor.push(n.x,n.y,n.z); } else nor.push(0,1,0); col.push(c.r,c.g,c.b); } });
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); return G; }
const JCAR_T=i=>['sedan','kei','taxi','cross','van','kei','truck','sedan','cross','van','taxi','truck'][i%12];
const JCAR_COL={ cross:[0xf4f2e9,0xa6543c,0x43564a,0x697483,0x13213b],sedan:[0x275276,0xf2f2f0,0x1a1c20,0x8a1e22,0x2d4f7a,0x6a6e72], taxi:[0x1c2a4a,0x1c2a4a,0xe8c21a], kei:[0xf2f2f0,0x8fb4cf,0xe8c4a0,0xf2e6c8,0x3a3e44,0xc84a4a], truck:[0xf2f2f0], van:[0x4e5f74,0xf4f4f2,0xafb8c2] };
const JIM={};
for(const k of Object.keys(JCAR_COL)){
  const [G,GG]=coachwork(k,PM.CARS[k]);
  G.rotateY(Math.PI/2);GG.rotateY(Math.PI/2);
  const n=traffic.filter((_,i)=>JCAR_T(i)===k).length; JIM[k]={full:G,distant:distantCar(G),m:IM(G,enamel(),Math.max(1,n),false,true),i:0,L:PM.CARS[k].len,g:IM(GG,new THREE.MeshStandardMaterial({color:0x192b38,side:THREE.DoubleSide,transparent:true,opacity:0.42,roughness:0.05,metalness:0.4,depthWrite:false}),Math.max(1,n),false,false)}; }

// A nearby taxi should never force every distant taxi to render its
// full chassis. The two batches still share the same vertex buffers.
for(const j of Object.values(JIM)){
  j.far=IM(j.distant,j.m.material,j.m.instanceMatrix.count,false,true);
  // r128 allocates colour slots from the count at the first setColorAt.
  // Allocate before shrinking the active fleet to what is on screen.
  j.far.setColorAt(0,C(0xffffff));
  j.far.userData.dynamic=true;j.far.visible=false;
}
PM_LOW=false; traffic.forEach((c,i)=>{ c.jt=JCAR_T(i); c.ji=JIM[c.jt].i++; const cl=JCAR_COL[c.jt]; tmpC.setHex(cl[Math.floor(rnd()*cl.length)]).convertSRGBToLinear(); c.paint=tmpC.clone();JIM[c.jt].m.setColorAt(c.ji,tmpC); });
function placeCar(c,i,origin){
  const J=JIM[c.jt],yw=c.dir>0?0:Math.PI;
  const body=Math.abs(c.s-origin)<(Q_LOW?62:112)?J.m:J.far;
  c.ji=body.count++;body.setColorAt(c.ji,c.paint);
  placeL(body,c.ji,c.s,c.lat,.06,yw,0,0,0);
  placeL(J.g,J.g.count++,c.s,c.lat,.06,yw,0,0,0);
  const t=c.braking?1:TOD==='night'?.49:.19;
  tmpC.setRGB(t,t,t);carTail.setColorAt(i*2,tmpC);carTail.setColorAt(i*2+1,tmpC);
  const fz=-J.L/2-.054,bz=J.L/2+.056,model=PM.CARS[c.jt];
  for(let side=0;side<2;side++){
    const x=(2*side-1)*(model.w/2-.246);
    placeL(carHead,i*2+side,c.s,c.lat,.06,yw,x,model.hlY||.73,c.jt==='kei'?fz-.034:fz,.246,.249,.31);
    placeL(carTail,i*2+side,c.s,c.lat,.06,yw,x,model.tlY||.83,bz,.296,.23,.34);
  }
}
// bicycles (mamachari with a front basket) on the pavements
const BIKE_N=30, bikes=[], riderCrowd=new Crowd(BIKE_N,true);
const bkWheel=IM(new THREE.TorusGeometry(0.33,0.028,4,14),lam(0x222222),BIKE_N*2,false,false);
const bkFrame=IM(new THREE.BoxGeometry(0.05,0.05,1.0),lam(0xffffff),BIKE_N,false,false);
const bkBasket=IM(new THREE.BoxGeometry(0.36,0.24,0.3),lam(0x9a9aa0),BIKE_N,false,false);
const BK_COL=[0xf2f2f0,0x2d4f7a,0xb3272a,0x3a3a3a,0x6ab0d8,0x8a9a7a];
for(let i=0;i<BIKE_N;i++){ const r=i%2, sd=rnd()<0.5?1:-1, st=riderCrowd.style(i); st.phone=false; st.para=false; st.side=false;
  bikes.push({r,lat:ROADS[r]+sd*4.7,s:rnd()*600,dir:rnd()<0.5?1:-1,v:3.4+rnd()*1.8,ph:rnd()*6.28,st});
  tmpC.setHex(pick(BK_COL)).convertSRGBToLinear(); bkFrame.setColorAt(i,tmpC); }
function updateBikes(dt,pos,now){ bikes.forEach((b,i)=>{ b.s+=b.dir*b.v*dt;wrap(b,pos);b.ph+=dt*5.2;
    const yw=b.dir>0?0:Math.PI, Y=rotY(b.s)+yw;
    placeL(bkWheel,i*2,b.s,b.lat,0,yw+Math.PI/2,0.52,0.34,0); placeL(bkWheel,i*2+1,b.s,b.lat,0,yw+Math.PI/2,-0.52,0.34,0);
    placeL(bkFrame,i,b.s,b.lat,0,yw,0,0.6,0); placeL(bkBasket,i,b.s,b.lat,0,yw,0,0.92,-0.66);
    P(b.s,b.lat,0,_v); const bx=_v.x+Math.sin(Y)*0.12, bz=_v.z+Math.cos(Y)*0.12;
    riderCrowd.pose(i,bx,0.95-0.86*(b.st.sc||1),bz,Y,1,b.ph,true,b.st,true); });
  bkWheel.instanceMatrix.needsUpdate=true; bkFrame.instanceMatrix.needsUpdate=true; bkBasket.instanceMatrix.needsUpdate=true; riderCrowd.flush(); }
const TWINS=makeTwoWheelFleet();

for(let i=0;i<SC_N;i++){ tmpC.setHex(pick([0xf2f2f0,0xc8202a,0x2d4f7a,0x3a3a3a,0xe8c21a,0x8fb4cf])).convertSRGBToLinear(); scooters[i].paint=tmpC.clone(); tmpC.setHSL(rnd(),0.25,0.5+rnd()*0.3).convertSRGBToLinear();  }
for(let i=0;i<unusedRiders*3;i++)rnd();
// Buses and cars share lanes. Scooters use their own narrow lane.
for(const fleet of [[...traffic,...buses],scooters]){
  const lanes=new Map();
  for(const o of fleet){
    const id=(o.lat<0?1:2)*o.dir;
    if(!lanes.has(id))lanes.set(id,[]);
    o.moped=fleet===scooters;o.lane=lanes.get(id);o.lane.push(o);
    o.half=o.jt?JIM[o.jt].L/2:fleet===scooters?.93:5.5;
    o.cur=o.v;o.roll=0;
    wrap(o,0);
  }
  for(const o of fleet)spaceAtSpawn(o,0);
}
function updateTraffic(dt,pos){ const now=streetTime=(streetTime+dt)%4000;
  for(const j of Object.values(JIM))j.m.count=j.far.count=j.g.count=0;
  let lightCount=0;
  traffic.forEach((c,i)=>{
    advanceRoad(c,dt,pos,now);
    if(MOTOR.visible(c,pos)){
      placeCar(c,lightCount++,pos);
    }
  });
  carHead.count=carTail.count=2*lightCount;
  if(lightCount)carTail.instanceColor.needsUpdate=true;
  for(const j of Object.values(JIM)){
    for(const m of [j.m,j.far,j.g]){
      m.visible=m.count>0;if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
    }
  }
  let nb=0;
  buses.forEach(b=>{
    advanceRoad(b,dt,pos,now);
    if(!MOTOR.visible(b,pos))return;
    place(busBody,nb++,b.s,b.lat,1.7,1,1,1,b.dir>0?0:Math.PI);
  });
  busBody.count=nb;
  for(const q of scooters)advanceRoad(q,dt,pos,now);
  TWINS.draw(dt,pos);
  MOTOR.draw(pos);
  for(const w of walkers){
    if(w.crossing){
      if(Math.abs(pos-w.s)>230)continue;
      const phase=(now+w.crossing.off)%40,sign=phase<20?1:-1;
      const t=clamp((phase%20-.36)/5.1,0,1);
      w.lat=ROADS[w.r]+(t-.5)*8.8*sign;
      w.yaw=(t>.952?-sign:sign)*Math.PI/2;
      w.moving=t>0&&t<1;
      w.elevation=.064+.096*smooth((Math.abs(t-.5)-.396)/.036);
      continue;
    }
    w.s+=w.dir*w.spd*dt;wrap(w,pos);
  }
  [carHead,carTail,busBody].forEach(m=>m.instanceMatrix.needsUpdate=true);
  streetCrowd.flush(); JUNCTIONS.draw(now,pos);LINE12.draw(pos); }
// ═══════════════════════════════════════════════════════════════
// STATIONS
// ═══════════════════════════════════════════════════════════════
function nameBoardTex(i,side){ const st=STATIONS[i], prev=STATIONS[i+side], next=STATIONS[i-side];
  const scale=Q_LOW?.75:1;
  return ctex(1024*scale,384*scale,(g,w,h)=>{ g.scale(scale,scale);w=1024;h=384; g.fillStyle='#fbfbf8'; g.fillRect(0,0,w,h); g.fillStyle=LINE.color; g.fillRect(0,0,w,18);
    g.fillStyle='#fff'; g.strokeStyle=LINE.color; g.lineWidth=10; g.beginPath(); g.arc(150,150,62,0,6.28); g.fill(); g.stroke();
    g.fillStyle=LINE.color; g.textAlign='center'; g.font='bold 40px Courier New'; g.fillText(LINE.code,150,140);
    g.font='bold 50px Courier New'; g.fillText(String(i+1).padStart(2,'0'),150,192);
    g.fillStyle='#1a1d20'; g.font='bold 148px '+FONT_JP; g.fillText(st.name,560,190);
    g.fillStyle='#4a5058'; g.font='600 44px Helvetica,Arial,sans-serif'; g.fillText(st.rom,560,250);
    g.fillStyle='#2b3035'; g.fillRect(0,282,w,102); g.fillStyle=LINE.color; g.fillRect(0,282,w,8);
    if(prev){ g.textAlign='left'; g.font='bold 40px '+FONT_JP; g.fillStyle='#fff'; g.fillText('◀ '+prev.name,34,350,189); g.font='26px Helvetica'; g.fillStyle='#aab4bc'; g.fillText(prev.rom,236,350,245); }
    if(next){ g.textAlign='right'; g.font='bold 40px '+FONT_JP; g.fillStyle='#fff'; g.fillText(next.name+' ▶',w-34,350,189); g.font='26px Helvetica'; g.fillStyle='#aab4bc'; g.fillText(next.rom,w-236,350,245); } }); }
function hangTex(i,num){ const st=STATIONS[i]; return ctex(512,160,(g,w,h)=>{ g.fillStyle='#1d2a36'; g.fillRect(0,0,w,h); g.fillStyle=LINE.color; g.fillRect(0,h-10,w,10);
  g.fillStyle='#fff'; g.textAlign='center'; g.font='bold 74px '+FONT_JP; g.fillText(st.name,w/2+22,92);
  g.fillStyle='#b9c6d0'; g.font='600 28px Helvetica'; g.fillText(st.rom.toUpperCase(),w/2+22,134);
  g.fillStyle='#f2c21a'; g.fillRect(18,34,62,62); g.fillStyle='#111'; g.font='bold 50px Helvetica'; g.fillText(num,49,84); }); }
function plainTex(txt,bg,fg,fs,w,h){ return ctex(w||128,h||128,(g,W2,H2)=>{ g.fillStyle=bg; g.fillRect(0,0,W2,H2); g.lineWidth=6; g.strokeStyle='#222'; g.strokeRect(3,3,W2-6,H2-6);
  g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle'; g.font='bold '+(fs||64)+'px '+FONT_JP; g.fillText(txt,W2/2,H2/2+4); }); }
let dialMinute=-1;
function stationClock(g,seconds){
  dialMinute=Math.floor(seconds/60);
  g.fillStyle='#fafaf6';g.fillRect(0,0,128,128);g.save();g.translate(64,64);
  g.beginPath();g.arc(0,0,60,0,6.29);g.lineWidth=6;g.strokeStyle='#212827';g.stroke();
  g.fillStyle='#192725';
  for(let i=0;i<60;i++){
    g.save();g.rotate(i*Math.PI/30);if(i%5)g.fillRect(-.7,-55,1.4,3);else g.fillRect(-2,-55,4,9);g.restore();
  }
  for(const [unit,len,w] of [[43200,31,6],[3600,44,3.5]]){
    g.save();g.rotate(seconds*2*Math.PI/unit);g.fillRect(-w*.5,-len,w,len+6);g.restore();
  }
  g.beginPath();g.arc(0,0,4,0,6.29);g.fillStyle='#ae4233';g.fill();g.restore();
}
const clockTex=ctex(128,128,g=>stationClock(g,LEGS[0].dep));
function setStationClock(seconds){
  if(dialMinute===Math.floor(seconds/60))return;
  stationClock(clockTex.image.getContext('2d'),seconds);clockTex.needsUpdate=true;
}
const tactileTex=ctex(128,128,(g,w,h)=>{
  g.fillStyle='#a18736';g.fillRect(0,0,w,h);
  g.fillStyle='#f6d657';g.fillRect(1,1,124,124);
  g.fillStyle='#e5bb30';g.fillRect(2,2,123,123);
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const x=14+i*25,y=14+j*25;
    for(const [dx,r,c] of [[2,8,'#ba871b'],[0,8,'#fee783'],[0,6,'#f2c633']]){
      g.fillStyle=c;g.beginPath();g.arc(x+dx,y+dx,r,0,Math.PI*2);g.fill();
    }
  }
},true);
// The lid of a BoxGeometry uses U across the strip, V down the platform.
tactileTex.repeat.set(1,Math.round((PLAT_BACK+PLAT_FWD)/.34));
// One illuminated face per vending machine, with a painted metal back.
// Keep the sample choice independent from the rest of the street plan.
function drinks(k){
  const paints=['#ab2222','#1e5486','#e9e4d8','#337757'];
  return ctex(256,512,(g,w,h)=>{
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const text=(x,y,word,n,c,max)=>{g.fillStyle=c;g.font='bold '+n+'px '+FONT_JP;g.textAlign='center';g.fillText(word,x,y,max);};
    const shade=(x,y,w,h,a,b,c)=>{
      const grad=g.createLinearGradient(x,y,x+w,y);
      grad.addColorStop(0,a);grad.addColorStop(.37,b);grad.addColorStop(1,c);rect(x,y,w,h,grad);
    };
    rect(0,0,w,h,paints[k]);rect(5,4,245,3,'#ffffff85');
    text(128,34,['海風サイダー','環海の天然水','コーヒー','杜坂のお茶'][k],22,k===2?'#534433':'#fff6de',214);
    rect(12,45,232,251,'#2f3431');rect(16,49,224,241,'#eff3e9');
    for(let r=0;r<3;r++){
      const y=53+80*r;
      rect(18,y+52,220,25,'#a6b6bb');rect(18,y+52,220,13,r<2?'#2263ac':'#c34322');
      rect(18,y+73,220,4,'#546068');
      for(let i=0;i<7;i++){
        const x=23+i*31,m=(r+k+Math.floor(i/2))%6;
        const col=['#216396','#a34d19','#6f9247','#e99d35','#7fb4d3','#4d3628'][m];
        const n=(i+k+r)%3===1?16:6;
        if(n===6){rect(x+7,y,11,4,col);rect(x+6,y+4,13,8,'#abb8b5');}
        shade(x+2,y+n,22,51-n,'#697372','#f5fcfd','#829396');
        rect(x+2,y+n+4,22,42-n,col);rect(x+5,y+n+4,4,42-n,'#ffffff59');
        text(x+13,y+37,['水','紅','茶','柚','海','珈'][m],14,'white',18);
        text(x+13,y+63,i<4?'130':'150',11,'white',28);
        rect(x+5,y+66,16,6,'#262933');rect(x+7,y+67,12,2,'#94ffff');
      }
    }
    rect(21,310,121,68,'#e6e5da');
    text(81,338,'つめた〜い',17,'#12609c',109);text(81,364,'あったかい',16,'#b63321',106);
    rect(155,304,83,90,'#353b39');rect(161,311,70,34,'#171d22');
    text(196,334,'¥ 0000',17,'#9dd059',66);rect(168,355,49,7,'#bbb4a1');rect(206,370,23,16,'#eda53a');
    rect(23,408,208,65,'#1d211d');rect(28,414,198,43,'#363b3d');rect(26,454,204,9,'#737875');
    rect(0,492,256,20,'#252a29');for(let i=0;i<24;i++)rect(13+10*i,479,6,9,'#342d2b');
  });
}
// Preserve the placement seed for trees, crossings and scheduled traffic.
for(let j=0;j<20;j++)rnd();
const vendCols=[0xb8202a,0x1f6fb4,0xf2f2f0,0x2a7a4a],vendTex2=vendCols.map((_,i)=>drinks(i));
// Landscape posters on the rear fence. Typography, scenery and trim
// are painted into a shared print per destination.
const adTex=[
  ['白浜','海と、ひと休み。','SHIRAHAMA','#96dbda','#126a84','#efddaa'],
  ['星川','星空の下を歩く。','HOSHIKAWA','#33436d','#152544','#5b78a4'],
  ['稲穂','実りの里へ。','INAHO','#b9ddc3','#365c4b','#edbc51'],
  ['湯ノ花','湯けむりの町へ。','YUNOHANA','#ed996f','#7b3433','#dc6347'],
  ['杜坂','木漏れ日の坂道。','MORIZAKA','#aecbb3','#12464a','#65906a'],
  ['霧港','灯りのともる港。','KIRIMINATO','#8cabbe','#224456','#446b85']
].map(([title,tag,roman,sky,ink,land],id)=>ctex(512,320,(g,w,h)=>{
  const night=id===1;
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  function poly(c,...xy){
    g.beginPath();g.fillStyle=c;
    for(let j=0;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);
    g.closePath();g.fill();
  }
  const paper='#fff5dc';
  const sun=g.createLinearGradient(0,0,0,280);
  sun.addColorStop(0,sky);sun.addColorStop(1,night?'#f59977':'#ffeabf');
  fill(sun,0,0,w,h);dot(386,94,52,paper);
  if(night)for(let i=1;i<72;i++)dot(16+(i*113)%480,12+(i*i*13)%118,i%4?.94:2,paper);
  poly(ink+'90',0,220,117,155,220,194,359,107,453,155,512,124,512,320,0,320);
  poly(ink,0,180,172,209,302,175,399,205,512,156,512,320,0,320);
  fill(land,0,212,512,108);
  if(id===0||id===5){
    if(!id)poly('#24a3ae',0,212,512,212,512,256,352,234,160,227,0,289);
    for(let i=0;i<38;i++)fill(paper+'9c',314+(i*61)%188,213+(i*13)%21,i%4*6+4,1.6);
    if(id===5){
      poly(paper,355,183,368,95,390,95,403,183);
      fill('#b64537',364,92,30,14);fill('#15374b',362,104,34,7);
      fill('#ee9d3a',369,81,19,11);poly(ink,361,81,379,68,398,81);
    }else{
      poly(paper,365,206,365,152,332,206);poly('#e65a36',369,207,369,169,386,207);
      poly(ink,326,209,392,209,379,218,339,218);
    }
  }else if(id===2||id===4){
    for(let i=0;i<8;i++)poly(ink+'6f',326+i*21,213,104+i*78,320,66+i*78,320);
    for(let x=305;x<514;x+=23){
      const y=100+45*Math.sin(x*9)+(id===2?60:0);
      fill(ink,x-3,y,6,223-y);poly(ink,x,y-15,x+27,y+62,x-27,y+62);
    }
  }else{
    for(let j=0;j<9;j++){
      const x=190+39*j,y=140+(j*41)%57;
      fill(ink,x,y,46,76);poly(ink,x-9,y,x+22,y-22,x+56,y);
      for(let k=0;k<3;k++)fill('#ffd18b',x+6+k*12,y+9,6,12);
      fill(ink+'73',x,216,22,22);
    }
  }
  const text=night?paper:ink;
  g.fillStyle=text;g.font='900 67px '+FONT_JP;g.fillText(title,30,86);
  g.font='bold 16px sans-serif';g.fillText(roman.split('').join(' '),35,113);
  g.font='bold 24px '+FONT_JP;g.fillText(tag,33,153);
  fill(ink,0,265,w,55);fill(paper,32,278,34,24);
  g.fillStyle=ink;g.font='bold 17px Arial';g.fillText('HH',36,296);
  g.fillStyle=paper;g.font='bold 20px '+FONT_JP;g.fillText('環海線で、会いに行こう。',81,298);
  g.font='italic bold 19px Arial';g.fillText('ZOO LINE',374,298);
  g.strokeStyle=paper;g.lineWidth=11;g.strokeRect(0,0,w,h);
}));
const fenceLining=[false,true].map(wood=>{
  const tex=ctex(512,128,(g,w,h)=>{
    const n=wood?24:6;
    for(let j=0;j<n;j++){
      const x=j*w/n;
      const light=g.createLinearGradient(x,0,x+w/n,0);
      const colours=wood?['#39251a','#b68557','#ae8159','#8e5b41','#603d2a']:['#606971','#cdcfcc','#b5bab7','#abb2b0','#8e9496'];
      colours.forEach((c,k)=>light.addColorStop([0,.033,.12,.91,1][k],c));
      g.fillStyle=light;g.fillRect(x,0,w/n+1,h);
      for(let i=0;i<14;i++){
        g.fillStyle=wood?'#3c2c1c33':'#3847570e';
        g.fillRect(x+((j*47+i*31)%100)*w/n/100,(i*37)%104,.78,12+(i*17)%114);
      }
      g.fillStyle='#434949';for(const y of [9,104])g.fillRect(x+5,y,1.7,1.8);
    }
    const stain=g.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#1418168c'],[.16,'#121e2100'],[.75,'#0e191900'],[1,'#0e19227f']])stain.addColorStop(t,c);
    g.fillStyle=stain;g.fillRect(0,0,w,h);
  });
  tex.wrapS=THREE.RepeatWrapping;tex.repeat.x=Math.round((PLAT_FWD+PLAT_BACK)/4.8);
  return lam(0xffffff,{map:tex});
});
const M={ side:lam(0x7d7a74), edge:lam(0xe4e1da), yel:lam(0xffffff,{map:tactileTex}),
  roof:lam(0x5c636a), roofU:lam(0xb4b8bb), steel:lam(0x7a8187), dark:lam(0x2b3036), bench:lam(0x2f6b8a), stripe:lam(0x1f9a78),
  light:new THREE.MeshBasicMaterial({color:C(0xfff4de),toneMapped:false}), glass:phong(0x6a8090,0xffffff,80,{transparent:true,opacity:0.35}) };
function box(w,h,d,m,x,y,z,cast,recv,parent){ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.position.set(x,y,z); shadowy(o,cast,recv); (parent||scene).add(o); return o; }
function plane(w,h,m,x,y,z,ry,parent){ const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); o.position.set(x,y,z); o.rotation.y=ry||0; (parent||scene).add(o); return o; }
const tmat=(t,o)=>lam(0xffffff,Object.assign({map:t},o||{}));
const START_SIG=[], numCache={};
function numTex(n){ if(numCache[n]) return numCache[n]; return numCache[n]=ctex(64,72,(g,w,h)=>{ g.fillStyle='#f4f4f0'; g.fillRect(0,0,w,h); g.strokeStyle='#333'; g.lineWidth=3; g.strokeRect(2,2,w-4,h-4);
  g.fillStyle='#1a1a1a'; g.font='bold 42px Helvetica'; g.textAlign='center'; g.fillText(String(n),w/2,52); }); }
const stopBtnTex=ctex(256,154,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); for(let x=-h;x<w;x+=28){ g.fillStyle='#d8201a'; g.beginPath(); g.moveTo(x,0); g.lineTo(x+14,0); g.lineTo(x+14+h,h); g.lineTo(x+h,h); g.fill(); }
  g.fillStyle='#fff'; g.fillRect(14,28,w-28,h-56); g.fillStyle='#d8201a'; g.font='bold 30px '+FONT_JP; g.textAlign='center'; g.fillText('非常停止ボタン',w/2,72); g.fillStyle='#333'; g.font='16px Helvetica'; g.fillText('Emergency stop button ↓',w/2,100); });
// The same louvred signal heads are used for departures and automatic blocks.
// One baked housing per type, one shared lens, independent aspect colours.
const SIGNAL_HEAD=(()=>{
  const lens=new THREE.CircleGeometry(.118,24),optics=ctex(96,96,g=>{
    const v=g.createRadialGradient(42,35,6,48,48,50);
    v.addColorStop(0,'#fff');v.addColorStop(.8,'#f7f7f7');v.addColorStop(1,'#aaa');
    g.fillStyle=v;g.fillRect(0,0,96,96);g.fillStyle='#3339';
    for(let x=0;x<96;x+=7)for(let y=0;y<96;y+=7)g.fillRect(x,y,2,2);
  });
  const steel=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  function shell(levels){
    const root=new THREE.Group(),h=levels[0]*2;
    const piece=(shape,c,x,y,z,rx=0,rz=0)=>{
      const m=new THREE.Mesh(shape,lam(c));m.position.set(x,y,z);m.rotation.set(rx,0,rz);root.add(m);
    };
    piece(new THREE.BoxGeometry(.54,h,.24),0x22272a,0,0,0);
    for(const a of [-1,1]){
      piece(new THREE.CylinderGeometry(.27,.27,.24,18),0x22272a,0,a*h*.5,0,Math.PI/2);
      piece(new THREE.BoxGeometry(.11,.055,.084),0x687376,a*.258,0,-.075);
    }
    for(const y of levels){
      piece(new THREE.TorusGeometry(.135,.019,5,22),0x535c61,0,y,.14);
      piece(new THREE.CylinderGeometry(.154,.178,.226,20,1,true,-Math.PI/2,Math.PI),
        0x14191b,0,y+.005,.24,-Math.PI/2);
      for(const a of [-1,1])piece(new THREE.CylinderGeometry(.012,.012,.022,6),0xa2a399,.207*a,y,.125,Math.PI/2);
    }
    return bakeGroup(root);
  }
  const start=shell([.22,-.22]),block=shell([.37,0,-.37]);
  const plate=tmat(plainTex('出 発','#f8f8ed','#111820',65,256,96));
  return (root,two)=>{
    root.add(new THREE.Mesh(two?start:block,steel));
    if(two)plane(.48,.18,plate,0,-.644,.148,0,root);
    return (two?[.22,-.22]:[.37,0,-.37]).map(y=>{
      const m=new THREE.Mesh(lens,new THREE.MeshBasicMaterial({map:optics,color:C(0x281f1f),toneMapped:false}));
      m.position.set(0,y,.152);root.add(m);return m;
    });
  };
})();

// Read the same door and interlock state as the driver. Redraw the
// two four-car monitors and platform LED strips only at state changes.
const PLATFORM_INFO=(()=>{
  const boards=[];
  const monitors=[0,4].map(()=>new THREE.MeshBasicMaterial({map:ctex(256,160,()=>{}),toneMapped:false}));
  const returnTimes=[];
  let time=LEGS[0].dep+180;
  for(let k=LEGS.length;k>=0;k--){
    returnTimes[k]=time;
    if(k)time+=LEGS[k-1].run+DWELL;
  }
  function board(k,side){
    const dest=side<0?STATIONS.length-1:0,end=k===dest;
    const texture=ctex(512,128,g=>{
      g.fillStyle='#090e11';g.fillRect(0,0,512,128);
      g.fillStyle='#1e2e34';g.fillRect(0,0,512,26);
      g.fillStyle='#eee';g.font='bold 18px '+FONT_JP;
      g.fillText((side<0?'1':'2')+'番線    '+STATIONS[k].name+'    '+(end?'到着案内   Arrivals':'発車案内   Departures'),10,20);
      g.fillStyle=end?'#ff9d51':'#66ffbb';g.font='bold 33px '+FONT_JP;
      g.fillText(end?'当駅止まり':'各駅停車',10,68);
      if(!end){
        g.fillStyle='#ffb147';g.fillText(STATIONS[dest].name,164,68,134);
        g.font='bold 34px monospace';g.fillText(fmtClock(side<0?LEGS[k].dep:returnTimes[k]),307,68);
      }
      g.fillStyle='#92efcc';g.font='bold 26px '+FONT_JP;g.fillText(CAR_N+'両',440,66);
    });
    function show(phase){
      const g=texture.image.getContext('2d');
      g.fillStyle='#0b1216';g.fillRect(0,76,512,52);
      g.fillStyle=end||phase==='close'?'#ff8362':phase==='ready'?'#77ef9c':'#ffc16d';
      g.font='bold 28px '+FONT_JP;
      const label=end?'ご乗車になれません':phase==='close'?'ドアが閉まります':phase==='near'?'まもなく 電車がまいります':phase==='open'?'乗降中　足もとにご注意ください':phase==='ready'?'発車します':phase==='lock'?'戸閉確認中':'次は　'+STATIONS[k-side].name+'　です';
      g.fillText(label,12,113,488);
      g.fillStyle='#0005';for(let y=77;y<128;y+=3)g.fillRect(0,y,512,1);
      texture.needsUpdate=true;
    }
    show('idle');
    if(side<0)boards[k]=show;
    return texture;
  }
  let last=-1,old='';
  function refresh(){
    const k=state==='intro'||state==='boarding'||state==='run'&&pos<STATIONS[leg].s+34?leg:leg+1;
    const ready=departureClear(k);
    const phase=state==='intro'?'idle':ready?'ready':state==='run'||state==='stopped'&&!doorsGo?'near':
      state==='boarding'&&bseq.chime&&!doorsSecured()?'close':doorsSecured()?'lock':
      hdOpen>.995&&ownOpen>.995?'open':'moving';
    if(k===last&&old===phase)return;
    if(last>=0&&k!==last)boards[last]('idle');
    old=phase;last=k;boards[k](phase);
    const status={idle:'待機',ready:'出発可',close:'閉扉予告',near:'進入',lock:'戸閉',open:'乗降中',moving:doorOpen?'開扉中':'閉扉中'}[phase];
    monitors.forEach(({map},i)=>{
      const g=map.image.getContext('2d'),col=ready||phase==='lock'?'#6affbf':phase==='near'?'#b3c9d6':phase==='close'?'#ff8153':'#ffe082';
      g.fillStyle='#07181d';g.fillRect(0,0,256,160);g.fillStyle=col;
      g.font='bold 33px '+FONT_JP;g.fillText(status,8,39);
      g.font='bold 18px '+FONT_JP;g.fillText('1番線',184,34);
      for(let j=0;j<4;j++){
        const x=8+j*61;
        g.fillStyle='#34505b';g.fillRect(x,55,56,48);
        g.fillStyle=col;
        for(let d=0;d<4;d++)g.fillRect(x+4+d*13,65,9,26);
        g.font='bold 23px monospace';g.fillText(String(1+j+i*4),x+20,134);
      }
      g.fillRect(8,146,239,4);map.needsUpdate=true;
    });
  }
  return {board,monitors,refresh};
})();
const exitT=ctex(512,128,(g,w,h)=>{ g.fillStyle='#f2c21a'; g.fillRect(0,0,w,h); g.fillStyle='#111'; g.font='bold 64px Helvetica'; g.fillText('↑',22,92); g.font='bold 54px '+FONT_JP; g.fillText('出口',92,76);
      g.font='bold 26px Helvetica'; g.fillText('Exit',96,112); g.fillStyle='#1f6fb4'; g.fillRect(250,20,100,88); g.fillStyle='#fff'; g.font='bold 30px '+FONT_JP; g.fillText('東口',262,76); g.fillStyle='#111'; g.font='bold 26px '+FONT_JP; g.fillText('バス・タクシー',362,76,138); });
const xferT=ctex(512,128,(g,w,h)=>{ g.fillStyle='#1f8a4a'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.font='bold 50px '+FONT_JP; g.fillText('のりかえ',24,74); g.font='bold 24px Helvetica'; g.fillText('Transfer',28,108);
      g.fillStyle='#fff'; g.fillRect(250,22,84,84); g.fillStyle='#1f9a78'; g.font='bold 44px Helvetica'; g.textAlign='center'; g.fillText(LINE.code,292,80); g.fillStyle='#fff'; g.font='bold 28px '+FONT_JP; g.fillText('環海線 →',430,76); });
const stationPieces=[];
STATIONS.forEach((st,i)=>{ const start=scene.children.length;const DY=PLAT_Y-1.12;
  const style=PATINA.deck(i),zS=-(st.s+PLAT_FWD), zE=-(st.s-PLAT_BACK), zc=(zS+zE)/2, L=zE-zS;
  [[-1,'1'],[1,'2']].forEach(([side,num])=>{
    const edge=side<0?-1.72:5.72, wdt=side<0?6.4:5.4, cx=edge+side*wdt/2;
    box(wdt,PLAT_Y-0.04,L,M.side,cx,(PLAT_Y-0.04)/2,zc,false,true);
    box(wdt-0.5,0.04,L,style.floor,cx+side*0.25,PLAT_Y-0.02,zc,false,true);
    box(0.5,0.05,L,style.rim,edge+side*0.25,PLAT_Y-0.015,zc,false,true);
    box(0.34,0.05,L,M.yel,edge+side*0.75,PLAT_Y-0.01,zc,false,true);
    box(0.08,0.9,L,M.dark,edge+side*0.04,0.5,zc);
    const roofL=L*0.74, rz=zc-L*0.05, rcx=cx+side*0.1;
    box(wdt-0.4,0.14,roofL,M.roof,rcx,4.42+DY,rz,true,false); box(wdt-0.6,0.04,roofL,style.ceiling,rcx,4.33+DY,rz);
    box(0.08,0.42,roofL,lam(TERMINALS[i][0]),edge+side*0.25,4.3+DY,rz,true,false);
    let n=0; for(let z=rz-roofL/2+4; NO_PILLARS?false:z<rz+roofL/2; z+=10,n++){ box(0.26,3.2,0.26,M.steel,cx+side*1.3,PLAT_Y+1.6,z,true,false);
      if(n%2===0){ const ad=tmat(adTex[(n/2+i)%adTex.length],{emissive:C(0x505050)}); ad.emissiveMap=ad.map;
        box(0.06,1.3,0.66,ad,cx+side*1.3-side*0.16,PLAT_Y+1.5,z); } }
    for(let z=rz-roofL/2+3; z<rz+roofL/2; z+=5) box(0.12,0.04,2.0,M.light,edge+side*1.6,4.30+DY,z);
    const ht=tmat(hangTex(i,num));
    for(const k of [0.16,0.5,0.84]){ const z=rz-roofL/2+roofL*k; plane(2.8,0.875,ht,edge+side*1.9,3.55+DY,z+0.01,0); plane(2.8,0.875,ht,edge+side*1.9,3.55+DY,z-0.01,Math.PI);
      box(2.84,0.9,0.015,M.dark,edge+side*1.9,3.55+DY,z); box(0.03,0.62,0.03,M.steel,edge+side*1.9,4.0+DY,z); }
    const czz=rz+roofL*0.1, clk=new THREE.Mesh(new THREE.CircleGeometry(0.34,24),tmat(clockTex,{side:THREE.DoubleSide}));
    clk.position.set(edge+side*2.6,3.7+DY,czz); scene.add(clk); box(0.03,0.5,0.03,M.steel,edge+side*2.6,4.1+DY,czz);
    const nb=tmat(nameBoardTex(i,side));
    for(const zz of [-(st.s-30), -(st.s-92)]){ const bx=edge+side*(wdt-.36);
      plane(3.2,1.2,nb,bx,PLAT_Y+1.85,zz,side<0?Math.PI/2:-Math.PI/2);
      box(0.08,1.9,0.08,M.steel,bx+side*0.05,PLAT_Y+0.95,zz-1.45,true); box(0.08,1.9,0.08,M.steel,bx+side*0.05,PLAT_Y+0.95,zz+1.45,true); }
    for(let z=zS+25; z<zE-8; z+=24){ const seat=PATINA.age[i]>.6?M.dark:M.bench; box(0.5,0.08,2.2,seat,edge+side*3.4,PLAT_Y+0.46,z,true); box(0.08,0.4,2.2,seat,edge+side*3.66,PLAT_Y+0.72,z,true);
      box(0.5,0.46,0.08,M.steel,edge+side*3.4,PLAT_Y+0.23,z-1.0,true); box(0.5,0.46,0.08,M.steel,edge+side*3.4,PLAT_Y+0.23,z+1.0,true);
      box(0.4,0.8,0.4,lam(0x4a5a64),edge+side*3.4,PLAT_Y+0.4,z+2.4,true); }
    const vz=-st.s+47.87;
    for(const j of [0,1]){
      const vc=vendTex2[(i+j)%4],vm=tmat(vc,{emissive:C(0xaaaaaa),emissiveMap:vc});
      box(.694,1.801,.949,lam(vendCols[(i+j)%4]),edge+side*(wdt-.51),PLAT_Y+.917,vz+j*1.05,true);
      plane(.948,1.795,vm,edge+side*(wdt-.86),PLAT_Y+.918,vz+j*1.05,-side*Math.PI/2);
    }
    box(0.06,1.2,L,M.steel,edge+side*wdt,PLAT_Y+0.6,zc);
    plane(L,1.176,fenceLining[+(i>=5&&i<=7)],edge+side*(wdt-.037),PLAT_Y+.596,zc,-side*Math.PI/2);
    box(0.5,2.8,4.2,lam(0x6d747a),edge+side*(wdt-0.9),PLAT_Y+1.4,rz+roofL*0.35,true,true);
    box(0.46,0.5,4.1,lam(0x2a2e33),edge+side*(wdt-0.68),PLAT_Y+2.3,rz+roofL*0.35);
    // departure indicator (発車標): LED rows, double-sided
    const dep=PLATFORM_INFO.board(i,side);
    const depM=lam(0x000000,{emissiveMap:dep,emissive:C(0xffffff)});
    for(const k of [0.32,0.68]){ const z=rz-roofL/2+roofL*k;
      box(2.7,0.72,0.14,M.dark,edge+side*2.4,3.62+DY,z,true,false); plane(2.6,0.65,depM,edge+side*2.4,3.62+DY,z+0.075,0); plane(2.6,0.65,depM,edge+side*2.4,3.62+DY,z-0.075,Math.PI);
      box(0.04,0.55,0.04,M.steel,edge+side*1.6,4.12+DY,z); box(0.04,0.55,0.04,M.steel,edge+side*3.2,4.12+DY,z); }
    // steel roof beams under the canopy
    for(let z=rz-roofL/2+2; z<rz+roofL/2; z+=5) box(wdt-0.8,0.16,0.14,lam(0x4a5058),rcx,4.26+DY,z,false,false);
    box(0.14,0.22,roofL,lam(0x4a5058),cx+side*1.3,4.24+DY,rz,false,false);
    // framed posters on the back fence
    for(let z=zS+10; z<zE-6; z+=14){ const dz=z+st.s;
      if(Math.abs(dz-39)<6.3||Math.abs(dz-103)<6.3||Math.abs(dz-92)<2.7)continue;
      const ad=tmat(adTex[(Math.round((z-zS-10)/14)+i)%adTex.length]); ad.emissive=C(0x2a2a2a); ad.emissiveMap=ad.map;
      box(0.05,1.1,1.7,lam(0x2a2e33),edge+side*(wdt-0.06),PLAT_Y+1.25,z,false,false); plane(1.55,0.95,ad,edge+side*(wdt-0.1),PLAT_Y+1.25,z,side<0?Math.PI/2:-Math.PI/2); }
    // blue direction boards over the platform edge
    const toList=side<0?STATIONS.slice(i+1):STATIONS.slice(0,i).reverse();
    const dirT=ctex(512,128,(g,w,h)=>{ g.fillStyle='#1d4a96'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.fillRect(12,12,84,104); g.fillStyle='#1d4a96';
      g.font='bold 90px Helvetica'; g.textAlign='center'; g.fillText(side<0?'1':'2',54,100); g.fillStyle='#fff'; g.textAlign='left';
      g.font='bold 42px '+FONT_JP; g.fillText(toList.length?toList[0].name+(toList.length>1?'・'+toList[toList.length-1].name:'')+' 方面':'当駅止まり',114,62,372);
      g.font='22px Helvetica'; g.fillText(toList.length?'for '+toList[toList.length-1].rom:'Terminal',116,100); g.fillStyle='#e8402a'; g.fillRect(w-14,0,14,h); });
    const dirM=tmat(dirT);
    for(const k of [0.24,0.6]){ const z=rz-roofL/2+roofL*k; plane(3.2,0.8,dirM,edge+side*0.95,3.66+DY,z+0.012,0); plane(3.2,0.8,dirM,edge+side*0.95,3.66+DY,z-0.012,Math.PI);
      box(3.24,0.84,0.02,M.dark,edge+side*0.95,3.66+DY,z); box(0.03,0.5,0.03,M.steel,edge+side*0.95,4.1+DY,z); }
    // yellow exit and green transfer signs hanging over the platform
    [[0.36,exitT],[0.52,xferT],[0.78,exitT]].forEach(([k,t])=>{ const z=rz-roofL/2+roofL*k, m=tmat(t); plane(2.9,0.72,m,edge+side*2.9,3.7+DY,z+0.012,0); plane(2.9,0.72,m,edge+side*2.9,3.7+DY,z-0.012,Math.PI);
      box(2.94,0.76,0.02,M.dark,edge+side*2.9,3.7+DY,z); box(0.03,0.45,0.03,M.steel,edge+side*2.9,4.15+DY,z); });
    for(let z=rz-roofL/2+2.5; z<rz+roofL/2; z+=5) box(0.12,0.04,2.0,M.light,edge+side*3.4,4.30+DY,z);
    // car numbers on the pillars; emergency-stop button signs
    let pn=0; for(let z=rz-roofL/2+4; NO_PILLARS?false:z<rz+roofL/2; z+=10,pn++){ const fc=side<0?Math.PI/2:-Math.PI/2, px=cx+side*1.3-side*0.136;
      plane(0.24,0.26,tmat(numTex(1+pn)),px,PLAT_Y+2.3,z,fc);
      if(pn%3===1){ plane(0.5,0.3,tmat(stopBtnTex),px,PLAT_Y+2.75,z,fc); box(0.08,0.14,0.14,lam(0xd8201a,{emissive:C(0x300000)}),px-side*0.03,PLAT_Y+1.45,z,false,false); } }
    // the inner warning line, extra purlins, speakers and cameras under the canopy
    box(0.05,0.012,L,lam(0xe0bf2c),edge+side*1.03,PLAT_Y+0.004,zc,false,true);
    for(const dx of [0.8,2.0,3.2,4.4]) if(dx<wdt-0.6) box(0.06,0.1,roofL,lam(0x4a5058),edge+side*dx,4.22+DY,rz,false,false);
    for(let z=rz-roofL/2+8; z<rz+roofL/2; z+=20){ box(0.24,0.18,0.32,lam(0xd8d8d4),edge+side*1.25,4.06+DY,z,false,false); box(0.14,0.14,0.28,lam(0x1a1a1a),edge+side*0.7,4.08+DY,z+6,false,false); }
    if(side<0){ // ITV monitors for the driver, the "rear of train" sign, and the starting signal
      const mz=-(st.s+14); box(0.1,3.2,0.1,M.steel,edge+side*0.7,PLAT_Y+1.6,mz,true,false);
      for(const dy of [0,0.52]){ box(0.64,0.46,0.3,M.dark,edge+side*0.7,PLAT_Y+2.9+dy,mz,true,false); plane(0.54,0.36,PLATFORM_INFO.monitors[dy?0:1],edge+side*0.7,PLAT_Y+2.9+dy,mz+0.16,0); }
      const rearMark=-(st.s-TRAIN_LEN); plane(1.6,0.42,tmat(plainTex(CAR_N+'両編成 最後部','#ffffff','#1a1a1a',40,512,128)),edge+side*1.5,3.4+DY,rearMark+0.01,0); box(0.03,0.6,0.03,M.steel,edge+side*1.5,3.9+DY,rearMark);
      const sz=-(st.s+34); box(0.14,4.4,0.14,M.steel,-2.6,2.2,sz,true,false); const hd=new THREE.Group(); hd.position.set(-2.6,4.35,sz); scene.add(hd);
      const [lgn,lr]=SIGNAL_HEAD(hd,true);
      const gw=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff3020),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})); gw.scale.set(1.3,1.3,1); hd.add(gw);
      START_SIG.push({k:i,lr,lg:lgn,gw}); }
  });
  buildTerminal(i,st);
  plane(0.62,0.62,tmat(plainTex(String(CAR_N),'#fff','#111',70)),-2.3,PLAT_Y+1.55,-st.s+0.01,0); box(0.06,1.3,0.06,M.steel,-2.3,PLAT_Y+0.65,-st.s,true);
  if(i>0){
    [300,200,100].forEach(d=>{ const s=st.s-d; P(s,-2.55,1.9,_v); plane(0.8,0.5,tmat(plainTex(String(d),'#f4f4f0','#111',56,160,100)),_v.x,_v.y,_v.z,rotY(s));
      P(s,-2.55,0.9,_v); box(0.06,1.8,0.06,M.steel,_v.x,_v.y,_v.z,true); });
    const s=st.s-430; P(s,-2.45,0,_v); box(0.14,4.6,0.14,M.steel,_v.x,2.3,_v.z,true);
    const head=new THREE.Group();head.position.set(_v.x,4.4,_v.z);head.rotation.y=rotY(s);scene.add(head);
    const lamps=SIGNAL_HEAD(head,false);
    lamps[0].material.color.copy(C(0x5dffa8));
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x66ffaa),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
    gl.scale.set(1.8,1.8,1); gl.position.set(0,.37,.24); head.add(gl);
  }
  stationPieces.push(scene.children.slice(start));
});
LEGS.forEach(l=>{ [[l.limFrom-260,String(LIM_KMH),'#f2c21a','#111'],[l.limFrom,String(LIM_KMH),'#fff','#111'],[l.limTo,'解','#fff','#c8202a']].forEach(([s,t,bg,fg])=>{
  P(s,-2.6,2.2,_v); plane(0.62,0.62,tmat(plainTex(t,bg,fg,t.length>1?58:70)),_v.x,_v.y,_v.z,rotY(s)); P(s,-2.6,1.0,_v); box(0.07,2.0,0.07,M.steel,_v.x,_v.y,_v.z,true); }); });
// street vending machines and convenience stores
const vendPos=[]; for(const [r,sd] of [[0,-1],[1,1]]){ let s=-50; while(s<ROUTE_END){ s+=40+rnd()*70; if(Math.abs(s-RIVER_S)<50) continue; const n=1+Math.floor(rnd()*3);
  for(let k=0;k<n;k++) vendPos.push({s:s+k*0.95,lat:ROADS[r]+sd*5.95,sd,c:k}); } }
for(let j=0;j<80;j++)rnd();
vendTex2.forEach((t,k)=>{
  const list=vendPos.filter(q=>q.c===k&&!(q.sd>0&&onPlaza(q.s,.61))&&!inSea(q.s)&&!inRiver(q.s)&&!nearXing(q.s));
  if(!list.length)return;
  const g=new THREE.BoxGeometry(.72,1.83,.935),uv=g.attributes.uv;
  // On every face except +X, sample plain enamel at the left of the panel.
  for(let i=4;i<uv.count;i++)uv.setXY(i,.021,.19+.783*uv.getY(i));
  const vm=IM(g,lam(0xffffff,{map:t,emissiveMap:t,emissive:C(0x808080)}),list.length,true,false);
  list.forEach((q,i)=>place(vm,i,q.s,q.lat,1.075,1,1,1,q.sd>0?Math.PI:0));
});
// ═══ an elevated expressway running beside the line in the town sections ═══
const FLYOVERS=[];
for(const [k,a,b] of [[1,-560,380],[3,-260,420]]){
  for(let s=STATIONS[k].s+a;s<STATIONS[k].s+b;s+=30)FLYOVERS.push(s);
}
// ═══ street furniture: post boxes, guardrails, 止まれ, manholes, bus stops, pots, AC units, bicycle parking ═══
{ const RB=PM.roundBox, far=s=>Math.abs(s-RIVER_S)<50||nearXing(s);
  // red post boxes
  const pb=[]; for(let s=60;s<ROUTE_END;s+=90+rnd()*80){ if(far(s)) continue; const r=rnd()<0.5?0:1, sd=r?1:-1; if(sd<0||!onPlaza(s,.3))pb.push({s,lat:ROADS[r]+sd*5.25}); }
  const pbBody=IM(RB(0.44,0.62,0.4,0.08),lam(0xc8201a),pb.length,true,false), pbTop=IM(new THREE.CylinderGeometry(0.22,0.22,0.4,12,1,false,0,Math.PI),lam(0xc8201a),pb.length,false,false), pbLeg=IM(new THREE.BoxGeometry(0.14,0.42,0.14),lam(0x2a2a2a),pb.length,false,false);
  const pbSlot=IM(new THREE.BoxGeometry(0.46,0.03,0.2),lam(0x1a1a1a),pb.length,false,false);
  pb.forEach((q,i)=>{ place(pbLeg,i,q.s,q.lat,0.37); place(pbBody,i,q.s,q.lat,0.89); placeL(pbTop,i,q.s,q.lat,0,Math.PI/2,0,1.2,0,1,1,1,Math.PI/2,0); place(pbSlot,i,q.s,q.lat,1.02); });
  // white pipe guardrails along the kerb in short runs
  const gpost=[], grail=[]; for(let s=0;s<ROUTE_END;s+=140+rnd()*90){ if(far(s)) continue; for(const [r,sd] of [[0,-1],[1,1]]){ if(rnd()<0.4) continue; for(let k=0;k<14;k++){ const ss=s+k*2; gpost.push({s:ss,lat:ROADS[r]+sd*3.62}); if(k<13) grail.push({s:ss+1,lat:ROADS[r]+sd*3.62}); } } }
  const gP=IM(new THREE.CylinderGeometry(0.035,0.035,0.8,6),lam(0xf2f2f0),gpost.length,false,false), gR=IM(new THREE.CylinderGeometry(0.03,0.03,2,6),lam(0xf2f2f0),grail.length*2,false,false);
  gpost.forEach((q,i)=>place(gP,i,q.s,q.lat,0.56)); grail.forEach((q,i)=>{ for(const e of [0,1]) placeL(gR,i*2+e,q.s,q.lat,0,0,0,e?0.9:0.55,0,1,1,1,Math.PI/2,0); });
  // manhole covers
  const mh=[]; for(let s=20;s<ROUTE_END;s+=36+rnd()*30){ if(far(s)) continue; mh.push({s,lat:ROADS[rnd()<0.5?0:1]+(rnd()-0.5)*2.5}); }
  const mhT=ctex(256,256,(g,w,h)=>{
    g.translate(128,128);
    function ring(r,ink,lw){
      g.strokeStyle=ink;g.lineWidth=lw;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
    }
    g.fillStyle='#3b3f42';g.fillRect(-128,-128,w,h);
    for(let r=38;r<=104;r+=16){
      const n=Math.round(r*.32);
      for(let j=0;j<n;j++){
        g.rotate(Math.PI*2/n);g.fillStyle='#1e242a';g.fillRect(-7,r-5,14,9);
        g.fillStyle='#737770';g.fillRect(-6,r-3,12,7);g.fillStyle='#a0a098';g.fillRect(-6,r+3,12,1);
      }
      g.rotate(.19);
    }
    ring(116,'#161c22',8);ring(122,'#898a83',2);ring(27,'#242729',6);ring(25,'#989892',2);
    g.fillStyle='#c1beb0';g.font='bold 29px sans-serif';g.textAlign='center';g.fillText('水',0,10);
    for(let j=0;j<4;j++){
      g.rotate(Math.PI/2);g.fillStyle='#282e32';g.fillRect(-12,93,24,14);
      g.fillStyle='#161a1d';g.fillRect(-9,95,18,9);
    }
  });
  const mhM=IM(new THREE.CylinderGeometry(0.32,0.32,0.012,28),lam(0xffffff,{map:mhT}),mh.length,false,true); mh.forEach((q,i)=>place(mhM,i,q.s,q.lat,0.063));
  // Stop markings, street nameplates and local bus shelters use the
  // same district registry in addresses.js and district.js.
  // potted plants and air-conditioner units at the house fronts
  const pots=[], acs=[]; walls.forEach((w,i)=>{ if(rnd()<0.6) pots.push({s:w.s+(rnd()-0.5)*w.dd*0.6,lat:w.lat+(w.lat>0?-0.35:0.35)}); if(rnd()<0.5) acs.push({s:w.s+w.dd/2+0.6,lat:w.lat+(w.lat>0?0.9:-0.9)}); });
  const potM=IM(new THREE.CylinderGeometry(.2,.15,.3,12),lam(0xa8583a),pots.length,true,false);
  const rims=IM(new THREE.CylinderGeometry(.218,.211,.052,12),lam(0xc07551),pots.length,false,false);
  const soil=IM(new THREE.CylinderGeometry(.187,.187,.007,12),lam(0x473328),pots.length,false,false);
  pots.forEach((q,i)=>{
    place(potM,i,q.s,q.lat,.31);place(rims,i,q.s,q.lat,.443);place(soil,i,q.s,q.lat,.47);
    // Reuse the two colour draws as species and height variation.
    GROVE.planter(q.s,q.lat,5+Math.floor(5*rnd()),.39+.27*rnd());
  });
  const acT=ctex(64,48,(g,w,h)=>{ g.fillStyle='#e8e6e0'; g.fillRect(0,0,w,h); g.fillStyle='#9a9a94'; g.beginPath(); g.arc(24,24,17,0,6.28); g.fill(); g.strokeStyle='#e8e6e0'; g.lineWidth=2; for(let a=0;a<6.28;a+=0.6){ g.beginPath(); g.moveTo(24,24); g.lineTo(24+Math.cos(a)*17,24+Math.sin(a)*17); g.stroke(); }
    g.fillStyle='rgba(0,0,0,0.12)'; for(let y=4;y<h;y+=4) g.fillRect(46,y,14,1); });
  const acM=IM(new THREE.BoxGeometry(0.28,0.55,0.78),lam(0xffffff,{map:acT}),acs.length,true,false); acs.forEach((q,i)=>place(acM,i,q.s,q.lat,0.43));
  // Station parking is now in marked bays, separate from the pavement.
  for(let i=0;i<STATIONS.length*52;i++)rnd();
}
// ═══════════════════════════════════════════════════════════════
// LEVEL CROSSINGS & OVERPASSES
// ═══════════════════════════════════════════════════════════════
const XINGS=[];
const stripeTex=ctex(256,16,(g,w,h)=>{ for(let x=0;x<w;x+=32){ g.fillStyle='#f2c21a'; g.fillRect(x,0,16,h); g.fillStyle='#161616'; g.fillRect(x+16,0,16,h); } },true);
stripeTex.repeat.set(2,1);
const xbuckTex=ctex(128,128,(g)=>{ g.translate(64,64); [0.78,-0.78].forEach(a=>{ g.save(); g.rotate(a); g.fillStyle='#fff'; g.fillRect(-60,-11,120,22);
  g.fillStyle='#c8202a'; for(let x=-60;x<60;x+=24) g.fillRect(x,-11,12,22); g.restore(); }); });
const xroadTex=ctex(512,64,(g,w,h)=>{ g.fillStyle='#3a3c3e'; g.fillRect(0,0,w,h);
  for(let i=0;i<2500;i++){ const c=50+rnd()*40|0; g.fillStyle=`rgba(${c},${c},${c},0.35)`; g.fillRect(rnd()*w,rnd()*h,1,1); }
  g.fillStyle='#e8e2c8'; for(let x=0;x<w;x+=28) g.fillRect(x,31,16,2);
});
// Crossings sit right beside the track, as in Japan, so they are in view from the cab.
const xingCrowdN=ALLX.length*8, xingCrowd=new Crowd(xingCrowdN,false); let xcI=0;
// Reuse the moving cars' paint and glazing at the barrier. A stopped
// car faces the tracks and is positioned by its bumper, not its centre.
function atBarrier(s,d,kind,paint){
  const model=JIM[kind],c=new THREE.Group();
  const x=(d>0?-5.6:18.1)-d*(1.05+model.L*.5),a=rotY(s),z=-1.5*d;
  P(s,0,.596,c.position);
  c.position.x+=x*Math.cos(a)+z*Math.sin(a);
  c.position.z+=z*Math.cos(a)-x*Math.sin(a);
  c.rotation.y=a-Math.PI/2*d;
  fixedCar(c,model,paint);
  c.visible=false;scene.add(c);return c;
}
function fixedCar(c,model,paint){
  const body=new THREE.InstancedMesh(model.full,model.m.material,1);
  body.setMatrixAt(0,new THREE.Matrix4());body.setColorAt(0,C(paint));
  c.add(body,new THREE.Mesh(model.g.geometry,model.g.material));
}
ALLX.forEach(s=>{
  const rw=add(new THREE.Mesh(new THREE.BoxGeometry(33+RS,0.1,6),lam(0xffffff,{map:xroadTex})),false,true); P(s,0.5+RS/2,0.545,rw.position); rw.rotation.y=rotY(s);
  for(const t of TRACKS){ const pn=box(1.3,0.05,5.8,lam(0x3a3a38),0,0,0,false,true); P(s,t,0.573,pn.position); pn.rotation.y=rotY(s);
    for(const e of [-1,1]){ const gd=box(0.1,0.06,5.8,lam(0x222222),0,0,0,false,false); P(s,t+e*0.78,0.58,gd.position); gd.rotation.y=rotY(s); } }
  const x={s,arms:[],lamps:[],arrows:[],cars:[],people:[],down:0,active:false,dist:1e9,react:null};
  for(const lat of [-3.55,16.1]) for(const side of [-1,1]){
    const ps=s+side*3.6; P(ps,lat,0,_v); const px=_v.x, pz=_v.z;
    box(0.14,3.1,0.14,lam(0x1a1a1a),px,1.55,pz,true);
    const stripe=box(0.16,0.9,0.16,tmat(stripeTex),px,0.45,pz); stripe.rotation.y=rotY(ps);
    const cb=new THREE.Mesh(new THREE.PlaneGeometry(1.35,1.35),tmat(xbuckTex,{transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
    cb.position.set(px,3.45,pz); cb.rotation.y=rotY(ps)+(side<0?0.35:-0.35); scene.add(cb);
    const head=new THREE.Group(); head.position.set(px,2.6,pz); head.rotation.y=rotY(ps)+(side<0?0.55:Math.PI-0.55); scene.add(head);
    box(0.95,0.34,0.12,lam(0x111111),0,0,0,false,false,head);
    x.lamps.push([-0.3,0.3].map(dx=>{ const hood=box(0.3,0.3,0.14,lam(0x151515),dx,0,0.1,false,false,head);
      const m=new THREE.Mesh(new THREE.CircleGeometry(0.12,16),new THREE.MeshBasicMaterial({color:C(0x3a1010),toneMapped:false})); m.position.set(dx,0,0.08); head.add(m);
      const gw=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff3020),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,opacity:0}));
      gw.scale.set(1.5,1.5,1); gw.position.set(dx,0,0.14); head.add(gw); return {m,gw}; }));
    const ar=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.16),new THREE.MeshBasicMaterial({color:C(0x2a1a08),toneMapped:false}));
    ar.position.set(0,-0.3,0.07); head.add(ar); box(0.6,0.22,0.08,lam(0x111111),0,-0.3,0.02,false,false,head); x.arrows.push(ar);
    const pv=new THREE.Group(); pv.position.set(px,0.95,pz); pv.userData.yaw=rotY(ps)+(side<0?Math.PI/2:-Math.PI/2); scene.add(pv);
    box(3.1,0.09,0.09,tmat(stripeTex),1.6,0,0,true,false,pv); box(0.45,0.28,0.28,lam(0x222222),-0.25,0,0,false,false,pv);
    for(let k=0;k<5;k++) box(0.02,0.35,0.02,lam(0x222222),0.5+k*0.6,-0.2,0,false,false,pv);
    x.arms.push(pv); }
  for(const d of [1,-1]){
    const kind=['kei','sedan','van','kei','truck'][(XINGS.length+(d>0?0:2))%5];
    x.cars.push(atBarrier(s,d,kind,pick(carCols)));
    for(let k=0;k<4;k++){ const i=xcI++; if(i>=xingCrowdN) break; const st=xingCrowd.style(i);
      // Passengers wait on the raised apron, clear of both the stop post
      // and the swept area of the barrier. Offset from the crossing axis.
      const localX=(d>0?-6.41:18.91)-d*(k*1.116+rnd()*.19);
      const localZ=-d*(3.928+rnd()*.34),a=rotY(s);
      P(s,0,.655,_v);
      const waitAt=new THREE.Vector3(_v.x+localX*Math.cos(a)+localZ*Math.sin(a),_v.y,
        _v.z-localX*Math.sin(a)+localZ*Math.cos(a));
      x.people.push({i,s:s-localZ,lat:localX,waitAt,face:rotY(s)+(d>0?-Math.PI/2:Math.PI/2)+(rnd()-0.5)*0.5,sc:0.85+rnd()*0.2,st}); } }
  // crossing-active indicator for the driver, 230 m before the crossing
  { const rs=s-230; P(rs,-2.8,0,_v); box(0.12,3.4,0.12,M.steel,_v.x,1.7,_v.z,true);
    const hd=new THREE.Group(); hd.position.set(_v.x,3.5,_v.z); hd.rotation.y=rotY(rs); scene.add(hd);
    box(0.5,0.5,0.2,lam(0x111111),0,0,0,false,false,hd);
    const lm=new THREE.Mesh(new THREE.CircleGeometry(0.16,16),new THREE.MeshBasicMaterial({color:C(0x333333),toneMapped:false})); lm.position.set(0,0,0.11); hd.add(lm);
    const gw=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xfff6e0),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,opacity:0}));
    gw.scale.set(1.6,1.6,1); gw.position.set(0,0,0.15); hd.add(gw);
    const pl=plane(0.5,0.3,tmat(plainTex('踏','#fff','#111',60,128,80)),0,-0.45,0.11,0,hd); x.react={lm,gw,s:rs}; }
  XINGS.push(x); });
function updateXings(dt){ const flash=Math.floor(performance.now()/420)%2===0;
  XINGS.forEach(x=>{ const d=x.s-pos; x.active=d<300 && d>-25; x.dist=Math.abs(d);
    x.down=clamp(x.down+(x.active?1:-1)*dt*0.55,0,1);
    x.arms.forEach(pv=>pv.rotation.set(0,pv.userData.yaw,(1-x.down)*1.4));
    x.lamps.forEach(pair=>pair.forEach((Lp,k)=>{ const lit=x.active && ((k===0)===flash);
      Lp.m.material.color.copy(lit?C(0xff4028):C(0x3a1010)); Lp.gw.material.opacity=lit?0.95:0; }));
    x.cars.forEach(c=>c.visible=x.down>0.15);
    x.arrows.forEach(ar=>ar.material.color.copy(x.active?C(0xffa020):C(0x2a1a08)));
    const rf=x.active && Math.floor(performance.now()/300)%2===0; x.react.lm.material.color.copy(rf?C(0xfff6e0):C(0x333333)); x.react.gw.material.opacity=rf?0.9:0;
    x.people.forEach(q=>{ if(x.down>0.15){ xingCrowd.pose(q.i,q.waitAt.x,q.waitAt.y,q.waitAt.z,q.face,q.sc,performance.now()/900+q.i,false,q.st); } else xingCrowd.hide(q.i); }); });
  xingCrowd.flush();
  bellT-=dt; if(bellT<=0){ bellT=0.42; bellK^=1; XINGS.forEach(x=>{ if(x.active){ const vol=0.07*clamp(1-x.dist/340,0,1); if(vol>0.004) xingStrike(bellK,vol,bellK?-0.5:0.5); } }); } }
const BRIDGE_NAMES=[['青嵐跨線橋','SEIRAN OVERPASS'],['汐見陸橋','SHIOMI BRIDGE'],['霧港跨線橋','KIRIMINATO OVERPASS'],['星川陸橋','HOSHIKAWA BRIDGE'],['白浜跨線橋','SHIRAHAMA OVERPASS'],['稲穂陸橋','INAHO BRIDGE'],['杜坂跨線橋','MORIZAKA OVERPASS'],['湯ノ花橋','YUNOHANA BRIDGE'],['月見台陸橋','TSUKIMIDAI BRIDGE']];
LEGS.forEach(l=>{ const s=l.bridge;
  const nm=BRIDGE_NAMES[l.k], nt=ctex(512,128,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#f4f2ec'); gr.addColorStop(1,'#dcd8ce'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.strokeStyle='#5a5a54'; g.lineWidth=6; g.strokeRect(3,3,w-6,h-6); g.fillStyle='#1a1a18'; g.textAlign='center'; g.font='bold 58px '+FONT_JP; g.fillText(nm[0],w/2,68);
      g.fillStyle='#4a4a44'; g.font='600 24px Helvetica,Arial'; g.fillText(nm[1],w/2,106); g.fillStyle='rgba(90,70,40,0.12)'; g.fillRect(0,h-18,w,18); });
  const bs=plane(3.4,0.85,tmat(nt),0,0,0,0); P(s-6.62,2,9.35,bs.position); bs.rotation.y=rotY(s);
  const hs=plane(1.1,0.55,tmat(plainTex('高さ制限 4.6m','#f2c21a','#111',40,256,128)),0,0,0,0); P(s-6.62,-5.2,8.9,hs.position); hs.rotation.y=rotY(s); });
// ═══════════════════════════════════════════════════════════════
