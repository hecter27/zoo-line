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
const gardenColors=garden.map(()=>new THREE.Color().setHSL(.24+rnd()*.06,.35,.56+rnd()*.147).convertSRGBToLinear());
const hAntM=IM(new THREE.BoxGeometry(0.04,1.6,0.04),lam(0x555555),hAnt.length,false,false); const hAntX=IM(new THREE.BoxGeometry(1.2,0.04,0.04),lam(0x555555),hAnt.length,false,false);
hAnt.forEach((q,i)=>{ place(hAntM,i,q.s,q.lat,q.y+0.8); place(hAntX,i,q.s,q.lat,q.y+1.4); });
const SIGN_TXT=[['歯','科'],['薬','局'],['定','食'],['学','習','塾'],['金','物','店'],['旅','館'],['喫','茶'],['居','酒','屋'],['医','院'],['書','店']];
const SIGN_COL=[['#c8202a','#fff'],['#1d4f9a','#fff'],['#f2c21a','#222'],['#fff','#c8202a'],['#1f7a4a','#fff'],['#6a2a7a','#fff']];
const signGroups=SIGN_TXT.map((txt,k)=>{ const [bg,fg]=SIGN_COL[k%SIGN_COL.length];
  const draw=(glow)=>(g,w,h)=>{ g.fillStyle=glow?'#000':bg; g.fillRect(0,0,w,h);
    if(glow){ g.globalAlpha=0.5; g.fillStyle=bg; g.fillRect(0,0,w,h); g.globalAlpha=1; }
    else { g.strokeStyle='rgba(0,0,0,0.3)'; g.lineWidth=4; g.strokeRect(2,2,w-4,h-4); }
    g.fillStyle=glow?(fg==='#fff'?'#fff':'#ffe'):fg; g.font='bold 44px '+FONT_ZH; g.textAlign='center';
    const step=(h-30)/txt.length; txt.forEach((c,i)=>g.fillText(c,32,34+step*i+step*0.45)); };
  return { m:lam(0xffffff,{map:ctex(64,192,draw(false)),emissiveMap:ctex(64,192,draw(true)),emissive:C(0xffffff),emissiveIntensity:0.75,side:THREE.DoubleSide}), list:[] }; });
signs.forEach(sg=>pick(signGroups).list.push(sg));
signGroups.forEach(gp=>{ if(!gp.list.length) return; const im=IM(new THREE.PlaneGeometry(0.8,2.4),gp.m,gp.list.length,false,false);
  gp.list.forEach((sg,i)=>{ P(sg.s,sg.lat,sg.y,dummy.position); dummy.rotation.set(0,sg.rs,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); }); });
const BB=[['海風サイダー','KAIFU CIDER','#1f6fb4'],['星川不動産','HOSHIKAWA REALTY','#b4441f'],['環海テレコム','KANKAI TELECOM','#1f9a78'],['燈野まつり','TŌNO SUMMER FESTIVAL','#8a2a8a']];
BB.forEach((b,k)=>{ const list=billboards.filter((_,i)=>i%BB.length===k); if(!list.length) return;
  const t=ctex(512,192,(g,w,h)=>{ g.fillStyle=b[2]; g.fillRect(0,0,w,h); g.fillStyle='rgba(255,255,255,0.12)'; g.fillRect(0,0,w,70);
    g.fillStyle='#fff'; g.font='bold 76px '+FONT_ZH; g.textAlign='center'; g.fillText(b[0],w/2,100); g.font='bold 28px Helvetica,Arial'; g.fillText(b[1],w/2,150); });
  const im=IM(new THREE.PlaneGeometry(9,3.4),lam(0xffffff,{map:t,emissiveMap:t,emissive:C(0x666666),side:THREE.DoubleSide}),list.length,true,false);
  const fr=IM(new THREE.BoxGeometry(0.2,3.2,8),lam(0x3a3e42),list.length,true,false);
  list.forEach((bb,i)=>{ P(bb.s,bb.lat,bb.y+3.6,dummy.position); dummy.rotation.set(0,bb.rs+(bb.side<0?Math.PI/2:-Math.PI/2),0);
    dummy.scale.set(1,1,1); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix);
    P(bb.s,bb.lat+bb.side*0.3,bb.y+1.6,dummy.position); dummy.rotation.set(0,bb.rs,0); dummy.updateMatrix(); fr.setMatrixAt(i,dummy.matrix); }); });
const trees=[]; for(let s=-200;s<ROUTE_END+300;s+=5+rnd()*11){ if(nearStation(s)<150||nearXing(s)||nearBridge(s)||Math.abs(s-RIVER_S)<45) continue;
  for(const side of [-1,1]) if(rnd()<0.5) trees.push({s,lat:side<0?-(8.6+rnd()*2.2):(17.6+rnd()*1.6),k:0.8+rnd()*0.6}); }
// The same tree skeleton supports the leaves from both the train and street.
// Bake the branch forks only once and instance the whole skeleton per tree.
const leafCards=(()=>{
  const parts=[],up=new THREE.Vector3(0,1,0),tips=[],barkUV=[];
  function wood(a,b,r,tip){
    const v=b.clone().sub(a),q=new THREE.Quaternion().setFromUnitVectors(up,v.clone().normalize());
    const g=new THREE.CylinderGeometry(tip,r,v.length(),r>.1?11:r>.035?7:5,r>.1?4:1,true).toNonIndexed();
    const p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),y=uv.getY(i),theta=u*Math.PI*2;
      const swell=1+.093*Math.sin(5*theta+2*y)+.065*Math.sin(3*theta-y)+(a.y<0?.56*Math.pow(1-y,6):0);
      p.setX(i,p.getX(i)*swell);p.setZ(i,p.getZ(i)*swell);
      barkUV.push(u*Math.max(.27,6.2*r),y*v.length()*.78);
    }
    parts.push(g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q))
      .translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2));
  }
  const V=(...p)=>new THREE.Vector3(...p);
  wood(V(0,-.04,0),V(.045,1.57,.03),.175,.104);
  wood(V(.045,1.51,.03),V(-.12,3.04,-.09),.115,.066);
  for(let i=0;i<6;i++){
    const a=i*2.4,r=1.28-i*.118,x=r*Math.cos(a),z=r*Math.sin(a),y=2.71+i*.37;
    const elbow=V(x*.53,y-.65,z*.46),tip=V(x,y,z);
    wood(V(.056-i*.031,1.55+.268*i,.027-i*.02),elbow,.085-i*.005,.038);
    wood(elbow,tip,.045,.009);
    wood(elbow,V(x*.8-z*.38,y+.15,z*.8+x*.38),.032,.007);
    const fork=elbow.clone().lerp(tip,.59);
    for(const sd of [-1,1]){
      const sprig=V(x-.32*sd*z,y+.291+sd*.17,z+.32*sd*x);
      wood(fork,sprig,.022,.004);
      wood(fork.clone().lerp(sprig,.49),V(x*1.24-.1*sd*z,y+.51,z*1.24+.12*sd*x),.012,.003);
    }
    wood(V(0,.24,0),V(.47*Math.cos(a),-.036,.47*Math.sin(a)),.073,.023);
    tips.push([tip,a]);
  }
  const trunk=mergeGeos(parts);
  trunk.setAttribute('uv',new THREE.Float32BufferAttribute(barkUV,2));
  const barkMap=ctex(256,512,(g,w,h)=>{
    let n=3941;const R=()=>((n=n*16807%2147483647)/2147483647);
    g.fillStyle='#6a5c4c';g.fillRect(0,0,w,h);
    for(let i=0;i<1970;i++){
      const x=R()*w,y=R()*h,span=4+R()*55,r=R()*3.34;
      g.lineWidth=r;
      for(const d of [-1,1]){
        g.strokeStyle=d<0?'#22171461':'#e7d3ae5f';
        g.beginPath();g.moveTo(x+d*r*.39,y);
        g.quadraticCurveTo(x+4+d*r*.55,y+span*.53,x-2+d*r*.48,y+span);g.stroke();
      }
    }
  },true);
  const bark=IM(trunk,lam(0xffffff,{map:barkMap}),trees.length,false,true);
  bark.userData.range=Q_LOW?184:290;
  // Mipmapped clusters with sunlit tips and darker leaves along each twig.
  // An independent seed keeps the street layout stable across detail levels.
  const resolution=LIGHT?512:1024;
  const leaves=ctex(resolution,resolution,(g,w,h)=>{
    g.scale(w/512,h/512);
    let seed=93;const R=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let j=0;j<148;j++){
      const a=j*2.4,r=Math.sqrt(R())*(.77+.14*Math.cos(a*5)+.075*Math.sin(a*9));
      const x=256+Math.cos(a)*r*224,y=253+Math.sin(a)*r*205;
      const light=29-y*.039+R()*14;
      if(j<28){
        g.beginPath();g.moveTo(256,398);g.quadraticCurveTo(x,315,x,y);
        g.lineWidth=1.6;g.strokeStyle='#66593b';g.stroke();
      }
      // Opposing leaf pairs emerge from a real twig. Each blade has a
      // cambered lit side, darker underside, centre rib and lateral veins.
      for(let n=0;n<8;n++){
        const t=n*2.39+R(),d=17+R()*24;
        g.save();g.translate(x,y);g.rotate(t);
        g.beginPath();g.moveTo(0,0);g.lineTo(d,0);g.lineWidth=.65;g.strokeStyle='#655d32';g.stroke();
        for(let k=0;k<5;k++){
          const l=6.97+R()*10.64,b=l*(.18+R()*.154),c=light+R()*12+k*.97;
          const hue=74+R()*30,sat=27+R()*17;
          g.save();g.translate(d*(.33+k*.16),0);g.rotate((k%2?1:-1)*(.57+R()*.69)*(k===4?.28:1));
          g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.33,-1.48*b,l*.63,-b,l,-b*.21);
          g.quadraticCurveTo(l*.49,-b*.14,0,0);
          g.fillStyle='hsl('+hue+','+sat+'%,'+(c+4.5)+'%)';g.fill();
          g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.26,b*1.36,l*.67,b,l,-b*.21);
          g.quadraticCurveTo(l*.49,-b*.14,0,0);
          g.fillStyle='hsl('+(hue+3)+','+sat+'%,'+(c-5.9)+'%)';g.fill();
          g.beginPath();g.moveTo(-1,0);g.lineTo(l*.935,-b*.18);
          for(let j=1;j<4;j++){
            const q=j*.18*l;
            g.moveTo(q,-b*.1);g.lineTo(q+.21*l,-b*.74);g.moveTo(q,-b*.1);g.lineTo(q+.19*l,b*.59);
          }
          g.lineWidth=.33;g.strokeStyle='#e0e79d94';g.stroke();g.restore();
        }
        g.restore();
      }
    }
  });
  const m=lam(0xffffff,{map:leaves,alphaTest:.37,side:THREE.DoubleSide});
  const cards=IM(new THREE.PlaneGeometry(),m,trees.length*8,false,true);
  cards.userData.range=Q_LOW?285:425;
  const base=new THREE.Matrix4();
  trees.forEach(({s,lat,k},i)=>{
    place(bark,i,s,lat,0,k,k,k,rnd()*6.28);
    bark.getMatrixAt(i,base);
    const spread=.89+rnd()*.22,apex=.91+rnd()*.19;
    const stretch=.88+.22*rnd(),shade=.73+.22*rnd(),tint=.77+.22*rnd(),drift=.42*rnd();
    for(let j=0;j<8;j++){
      const [p,a]=tips[j%6];
      if(j<6)dummy.position.set(p.x*spread,p.y+.25+(apex-1)*p.y*.5,p.z*spread);
      else dummy.position.set(0,3.52+(j-6)*.21,0);
      dummy.rotation.set(.19+.6*Math.sin(j+drift),j<6?a*-1+drift:j*1.57,.26*Math.cos(j*4+s),'YXZ');
      dummy.scale.set(j<6?2.92*stretch:3.74,j<6?2.39:3.25,1);
      dummy.updateMatrix();cards.setMatrixAt(8*i+j,dummy.matrix.premultiply(base));
      cards.setColorAt(8*i+j,tmpC.setRGB(tint,shade+.11,tint*.89).multiplyScalar(j<6?.79+j*.061:.66));
    }
  });
  const shrub=IM(new THREE.PlaneGeometry(),m,garden.length*3,false,true);
  shrub.userData.range=Q_LOW?113:176;
  garden.forEach(({s,lat},i)=>{
    for(let j=0;j<3;j++){
      place(shrub,i*3+j,s,lat,.82,2.19,2.084,1,j*1.047+i,.34*Math.cos(i+j));
      shrub.setColorAt(i*3+j,gardenColors[i]);
    }
  });
  return cards;
})();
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
const carWheel=IM(new THREE.CylinderGeometry(0.33,0.33,0.22,12),lam(0x151515),CARS_N*4,false,false);
const carHead=IM(new THREE.BoxGeometry(0.34,0.14,0.05),lampMat(0xfff0c8),CARS_N*2,false,false);
const carTail=IM(new THREE.BoxGeometry(0.34,0.12,0.05),lampMat(0xff2a1a),CARS_N*2,false,false);
carTail.setColorAt(0,C(0xffffff));
// buses
const busTex=ctex(512,128,(g,w,h)=>{ g.fillStyle='#f2f2ee'; g.fillRect(0,0,w,h); g.fillStyle='#1f6fb4'; g.fillRect(0,h*0.72,w,h*0.12);
  g.fillStyle='#233040'; for(let x=10;x<w-10;x+=46) g.fillRect(x,h*0.18,40,h*0.40); g.fillStyle='#2a2e32'; g.fillRect(w*0.12,h*0.18,30,h*0.72); });
const BUS_N=6, buses=[]; const busBody=IM(new THREE.BoxGeometry(2.5,2.9,11),lam(0xffffff,{map:busTex}),BUS_N,true,false);
for(let i=0;i<BUS_N;i++){ const r=i%2, dir=i<3?1:-1; buses.push({lat:ROADS[r]+(dir>0?1.75:-1.75),dir,v:6+rnd()*2,s:rnd()*800}); }
// moving scooters with riders
const SC_N=Q_LOW?20:38, scooters=[];
const scBody=IM(new THREE.BoxGeometry(0.5,0.42,1.5),phong(0xffffff,0x888888,50),SC_N,true,false);
const scShield=IM(new THREE.BoxGeometry(0.5,0.7,0.14),phong(0xffffff,0x888888,50),SC_N,false,false);
const scWheel=IM(new THREE.CylinderGeometry(0.24,0.24,0.1,10),lam(0x151515),SC_N*2,false,false);
const rider=IM(new THREE.CylinderGeometry(0.19,0.16,0.56,8),lam(0xffffff),SC_N,true,false);
const helmet=IM(new THREE.SphereGeometry(0.155,8,6),phong(0xffffff,0xbbbbbb,70),SC_N,true,false);
const SC_COL=[0xf2f2f0,0x1c1c1e,0xb3272a,0x2d4f7a,0x9aa1a8,0xe8c84a,0x6ab0d8];
for(let i=0;i<SC_N;i++){ const r=i%2, dir=rnd()<0.5?1:-1; scooters.push({lat:ROADS[r]+(dir>0?3.0:-3.0)+(rnd()-0.5)*0.5,dir,v:8+rnd()*6,s:rnd()*800,r});
  tmpC.setHex(pick(SC_COL)).convertSRGBToLinear(); scBody.setColorAt(i,tmpC); scShield.setColorAt(i,tmpC);
  tmpC.setHex(pick(SHIRT)).convertSRGBToLinear(); rider.setColorAt(i,tmpC); tmpC.setHex(pick([0xf2f2f0,0xc8202a,0x1c1c1e,0xe8c84a,0x2d4f7a])).convertSRGBToLinear(); helmet.setColorAt(i,tmpC); }
// parked scooters lined up in front of the arcades
const parked=[]; for(const [r,sd] of [[0,-1],[1,1]]){ let s=-100; while(s<ROUTE_END+200){ if(rnd()<0.28){ const n=4+Math.floor(rnd()*9);
  for(let k=0;k<n;k++) parked.push({s:s+k*0.85,lat:ROADS[r]+sd*5.1,c:pick(SC_COL)}); s+=n*0.85; } s+=16+rnd()*34; } }
// street lamps
const lamps=[]; for(let s=-60;s<ROUTE_END+200;s+=32) for(const [r,sd] of [[0,-1],[1,1]]) lamps.push({s:s+(r?16:0),lat:ROADS[r]+sd*4.9,sd});
const slPole=IM(new THREE.CylinderGeometry(0.07,0.1,7,5,1,true),lam(0x6a6e72),lamps.length,false,false);
const slArm=IM(new THREE.BoxGeometry(1.8,0.08,0.08),lam(0x6a6e72),lamps.length,false,false);
const slHead=IM(new THREE.BoxGeometry(0.6,0.12,0.26),lampMat(0xffe2b0),lamps.length,false,false);
lamps.forEach((q,i)=>{ place(slPole,i,q.s,q.lat,3.5); placeL(slArm,i,q.s,q.lat,0,0,-q.sd*0.9,6.95,0); placeL(slHead,i,q.s,q.lat,0,0,-q.sd*1.6,6.88,0); });
// arcades (騎樓): pillars and the overhang along the street face of low-rise buildings
const arc=[]; BTYPES.forEach((d,t)=>bldPlan[t].forEach(b=>{ if(!b.front||b.style===0||d[1]>30) return;
  const face=b.lat-b.side*b.hw; for(let z=-b.dd/2+1.2; z<=b.dd/2-1.0; z+=3.4) arc.push({s:b.s+z,lat:face-b.side*1.2,top:false});
  arc.push({s:b.s,lat:face-b.side*1.2,top:true,dd:b.dd}); }));
const arcP=arc.filter(a=>!a.top), arcT=arc.filter(a=>a.top);
const arcPil=IM(new THREE.BoxGeometry(0.42,3.5,0.42),lam(0xc9c0b0),arcP.length,false,true);
const arcTop=IM(new THREE.BoxGeometry(2.6,0.5,1),lam(0xd4ccbc),arcT.length,true,true);
arcP.forEach((a,i)=>place(arcPil,i,a.s,a.lat,1.75)); arcT.forEach((a,i)=>place(arcTop,i,a.s,a.lat+(a.lat<0?-0.1:0.1),3.75,1,1,a.dd));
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
const zebra=IM(new THREE.PlaneGeometry(7.2,3.2),lam(0xe5dfcf,{alphaMap:zebraTex,transparent:true,depthWrite:false}),XW.length,false,true);
const stopLine=IM(new THREE.BoxGeometry(3.18,.012,.25),lam(0xe0dcd1),XW.length*2,false,true);
const sgPole=IM(new THREE.CylinderGeometry(0.06,0.06,2.8,6),lam(0x3a3e42),XW.length*2,true,false);
const sgHead=IM(new THREE.BoxGeometry(0.34,0.62,0.22),lam(0x1a1c1e),XW.length*2,false,false);
const sgRed=IM(new THREE.CircleGeometry(0.1,12),lampMat(0xffffff),XW.length*2,false,false);
const sgGrn=IM(new THREE.CircleGeometry(0.1,12),lampMat(0xffffff),XW.length*2,false,false);
sgRed.material.side=sgGrn.material.side=THREE.DoubleSide;
XW.forEach((w,i)=>{ P(w.s,ROADS[w.r],0.07,dummy.position); dummy.rotation.set(-Math.PI/2,rotY(w.s),0,'YXZ'); dummy.scale.set(1,1,1); dummy.updateMatrix(); zebra.setMatrixAt(i,dummy.matrix);
  [-1,1].forEach((e,k)=>{ const lat=ROADS[w.r]+e*4.2; place(stopLine,i*2+k,w.s-2.19*e,ROADS[w.r]+1.73*e,.066);
    place(sgPole,i*2+k,w.s+1.8,lat,1.4);
    const yaw=-e*Math.PI/2;place(sgHead,i*2+k,w.s+1.8,lat,2.9,1,1,1,yaw);
    placeL(sgRed,i*2+k,w.s+1.8,lat,0,yaw,0,3.06,.117); placeL(sgGrn,i*2+k,w.s+1.8,lat,0,yaw,0,2.74,.117); }); });
const pedGreen=(w,now)=>((now/1000+w.off)%14)<6;
function updateSignals(now){ XW.forEach((w,i)=>{ const g=pedGreen(w,now);
  for(let k=0;k<2;k++){ tmpC.setHex(g?0x2a0a0a:0xff3a22).convertSRGBToLinear(); sgRed.setColorAt(i*2+k,tmpC); tmpC.setHex(g?0x3aff9a:0x0a2a18).convertSRGBToLinear(); sgGrn.setColorAt(i*2+k,tmpC); } });
  sgRed.instanceColor.needsUpdate=true; sgGrn.instanceColor.needsUpdate=true; }
// Gap measured from the front bumper. Look ahead through the pedestrian
// clearance interval before green, allowing a car already on the bars to pass.
const crossingsByRoad=[0,1].map(r=>XW.filter(x=>x.r===r));
function advanceRoad(o,dt,pos,now){
  const road=o.lat<0?0:1, lane=o.lane,front=o.half;
  let desired=o.v,space=Infinity;
  for(const w of crossingsByRoad[road]){
    const d=(w.s-o.s)*o.dir-front;
    if(d<1.64||d>46)continue;
    const phase=(now*.001+w.off)%14;
    if(phase<6||(phase>=11.5&&d>o.cur*1.15))space=Math.min(space,d-2.54);
  }
  for(const lead of lane){
    if(lead===o)continue;
    const d=(lead.s-o.s)*o.dir;
    if(d<=0||d>52)continue;
    const gap=d-lead.half-front-1.6;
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
    // On re-entering the streaming interval, find a free space in this lane.
    for(let i=0;i<lane.length;i++){
      const other=lane.find(q=>q!==o&&Math.abs(q.s-o.s)<front+q.half+2);
      if(!other)break;
      o.s=other.s+(o.s<pos?1:-1)*(front+other.half+2.04);
    }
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
// street cars: saloons, taxis, kei cars and small trucks, each with a painted body
const carSideT=ctex(256,64,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); g.fillStyle='rgba(0,0,0,0.5)'; g.fillRect(0,h*0.78,w,h*0.22);
  g.fillStyle='rgba(0,0,0,0.25)'; [0.36,0.62].forEach(x=>g.fillRect(x*w,0,2,h*0.8)); g.fillStyle='rgba(40,40,40,0.8)'; [0.42,0.68].forEach(x=>g.fillRect(x*w,h*0.3,12,4));
  g.fillStyle='#111'; [0.2,0.8].forEach(x=>{ g.beginPath(); g.arc(x*w,h,h*0.42,Math.PI,0); g.fill(); }); });
const carFrontT=ctex(128,64,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); g.fillStyle='#1a1a1a'; g.fillRect(w*0.3,h*0.4,w*0.4,h*0.25);
  g.fillStyle='#e8eef2'; g.fillRect(w*0.05,h*0.3,w*0.2,h*0.2); g.fillRect(w*0.75,h*0.3,w*0.2,h*0.2); g.fillStyle='#f4f4f4'; g.fillRect(w*0.38,h*0.72,w*0.24,h*0.14); g.fillStyle='rgba(0,0,0,0.5)'; g.fillRect(0,h*0.86,w,h*0.14); });
const carBackT=ctex(128,64,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); g.fillStyle='#c81a14'; g.fillRect(w*0.04,h*0.25,w*0.2,h*0.22); g.fillRect(w*0.76,h*0.25,w*0.2,h*0.22);
  g.fillStyle='#f4f4f4'; g.fillRect(w*0.38,h*0.5,w*0.24,h*0.16); g.fillStyle='rgba(0,0,0,0.5)'; g.fillRect(0,h*0.86,w,h*0.14); });
const cabT=ctex(256,64,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); const gl=g.createLinearGradient(0,0,0,h); gl.addColorStop(0,'#1a2430'); gl.addColorStop(1,'#4a5a6a');
  g.fillStyle=gl; g.fillRect(w*0.06,h*0.12,w*0.4,h*0.78); g.fillRect(w*0.52,h*0.12,w*0.42,h*0.78); });
const cabGlassT=ctex(64,64,(g,w,h)=>{ const gl=g.createLinearGradient(0,0,0,h); gl.addColorStop(0,'#1a2430'); gl.addColorStop(1,'#5a6a7a'); g.fillStyle=gl; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.fillRect(0,0,w,5); });
const cargoT=ctex(128,64,(g,w,h)=>{ g.fillStyle='#e4e6e8'; g.fillRect(0,0,w,h); g.fillStyle='rgba(0,0,0,0.08)'; for(let x=0;x<w;x+=8) g.fillRect(x,0,2,h); g.fillStyle='#1f6fb4'; g.fillRect(0,h*0.4,w,h*0.12); });
const pm=(t)=>phong(0xffffff,0x999999,70,{map:t});
const bodyMats=[pm(carSideT),pm(carSideT),pm(carSideT),lam(0x222222),pm(carFrontT),pm(carBackT)], cabMatsC=[pm(cabT),pm(cabT),lam(0xffffff),lam(0x222222),pm(cabGlassT),pm(cabGlassT)];
const CTYPE={ sedan:{b:[1.74,0.62,4.4],by:0.62,c:[1.56,0.55,2.3],cy:1.2,cz:0.25,wb:1.35,L:4.4}, kei:{b:[1.46,0.8,3.3],by:0.7,c:[1.42,0.72,2.25],cy:1.46,cz:-0.2,wb:1.08,L:3.3},
  truck:{b:[2.05,1.9,3.9],by:1.45,c:[1.95,1.4,1.6],cy:1.2,cz:-2.55,wb:1.8,L:6.0} };
const typeOf=i=>i<18?'sedan':i<30?'kei':'truck';
const TIM={}; for(const k in CTYPE){ const n=[...Array(CARS_N).keys()].filter(i=>typeOf(i)===k).length;
  TIM[k]={ body:IM(new THREE.BoxGeometry(...CTYPE[k].b),k==='truck'?[pm(cargoT),pm(cargoT),lam(0xd8dadc),lam(0x222222),lam(0xd8dadc),pm(cargoT)]:bodyMats,n,true,false),
           cab:IM(new THREE.BoxGeometry(...CTYPE[k].c),cabMatsC,n,true,false), idx:0 }; }
const taxiSign=IM(new THREE.BoxGeometry(0.55,0.2,0.22),lam(0xf2e6c0,{emissive:C(0x554422)}),CARS_N,false,false);
carBody.count=0; carCab.count=0;
traffic.forEach((c,i)=>{ c.type=typeOf(i); c.ti=TIM[c.type].idx++; c.taxi=c.type==='sedan'&&i%4===0;
  const col=c.taxi?0x1f5a3a:c.type==='truck'?pick([0xf2f2f0,0x1f6fb4,0x3a3d40]):pick(carCols.concat(c.type==='kei'?[0xe8c4a0,0x8fb2cf,0xf2e6c8]:[]));
  tmpC.setHex(col).convertSRGBToLinear(); if(c.type!=='truck') TIM[c.type].body.setColorAt(c.ti,tmpC); TIM[c.type].cab.setColorAt(c.ti,tmpC); });
let placeCar=function(c,i){ const T=CTYPE[c.type], M=TIM[c.type], yw=c.dir>0?0:Math.PI;
  placeL(M.body,c.ti,c.s,c.lat,0,yw,0,T.by,c.type==='truck'?0.95:0); placeL(M.cab,c.ti,c.s,c.lat,0,yw,0,T.cy,T.cz);
  placeL(taxiSign,i,c.s,c.lat,0,yw,0,c.taxi?1.58:-20,0.3);
  let k=0; for(const lx of [-T.b[0]/2+0.12,T.b[0]/2-0.12]) for(const lz of [-T.wb,T.wb]) placeL(carWheel,i*4+(k++),c.s,c.lat,0,yw,lx,0.33,lz+(c.type==='truck'?0.2:0),1,1,1,0,Math.PI/2);
  const fz=-T.L/2-0.01, bz=T.L/2+0.01; placeL(carHead,i*2,c.s,c.lat,0,yw,-T.b[0]*0.34,0.66,fz); placeL(carHead,i*2+1,c.s,c.lat,0,yw,T.b[0]*0.34,0.66,fz);
  placeL(carTail,i*2,c.s,c.lat,0,yw,-T.b[0]*0.36,0.72,bz); placeL(carTail,i*2+1,c.s,c.lat,0,yw,T.b[0]*0.36,0.72,bz); }
// ── refined street cars: each type baked into one vertex-coloured mesh, drawn instanced ──
function bakeGroup(g,keepPaintWhite,filter){ g.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(), pos=[], nor=[], col=[], v=new THREE.Vector3(), n=new THREE.Vector3(), nm=new THREE.Matrix3();
  g.traverse(o=>{ if(!o.isMesh||(filter&&!filter(o))) return; const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld); nm.getNormalMatrix(m);
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry, P=geo.attributes.position, N=geo.attributes.normal, mt=Array.isArray(o.material)?o.material[0]:o.material;
    const c=(mt.map&&!mt.color)?new THREE.Color(1,1,1):(mt.color||new THREE.Color(1,1,1));
    for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(m); pos.push(v.x,v.y,v.z); if(N){ n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor.push(n.x,n.y,n.z); } else nor.push(0,1,0); col.push(c.r,c.g,c.b); } });
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); return G; }
const JCAR_T=i=>['sedan','kei','taxi','sedan','van','kei','truck','sedan','kei','van','taxi','truck'][i%12];
const JCAR_COL={ sedan:[0xf2f2f0,0xd8dadc,0x1a1c20,0x8a1e22,0x2d4f7a,0x6a6e72], taxi:[0x1c2a4a,0x1c2a4a,0xe8c21a], kei:[0xf2f2f0,0x8fb4cf,0xe8c4a0,0xf2e6c8,0x3a3e44,0xc84a4a], truck:[0xf2f2f0], van:[0xf4f4f2,0xdcdedf] };
const JIM={};
PM_LOW=true; const isGlass=o=>{ const m=Array.isArray(o.material)?o.material[0]:o.material; return m&&m.roughness!==undefined&&m.roughness<0.1&&m.color&&m.color.r<0.05; };
for(const k of ['sedan','taxi','kei','truck','van']){ const def=Object.assign({},PM.CARS[k],{color:'#ffffff'}); const g=PM.buildCar(def);coachwork(g,k,def); const G=bakeGroup(g,false,o=>!isGlass(o)); G.rotateY(Math.PI/2); const GG=bakeGroup(g,false,isGlass); GG.rotateY(Math.PI/2);
  const n=traffic.filter((_,i)=>JCAR_T(i)===k).length; JIM[k]={m:IM(G,enamel(),Math.max(1,n),false,true),i:0,L:PM.CARS[k].len,g:IM(GG,new THREE.MeshStandardMaterial({color:0x2a3a4a,transparent:true,opacity:0.42,roughness:0.05,metalness:0.4,depthWrite:false}),Math.max(1,n),false,false)}; }
for(const k in TIM){ TIM[k].body.visible=false; TIM[k].cab.visible=false; } taxiSign.visible=false; carWheel.visible=false;
PM_LOW=false; traffic.forEach((c,i)=>{ c.jt=JCAR_T(i); c.ji=JIM[c.jt].i++; const cl=JCAR_COL[c.jt]; tmpC.setHex(cl[Math.floor(rnd()*cl.length)]).convertSRGBToLinear(); c.paint=tmpC.clone();JIM[c.jt].m.setColorAt(c.ji,tmpC); });
placeCar=function(c,i){ const J=JIM[c.jt], yw=c.dir>0?0:Math.PI; placeL(J.m,c.ji,c.s,c.lat,.06,yw,0,0,0);placeL(J.g,c.ji,c.s,c.lat,.06,yw,0,0,0);
  const t=c.braking?1:TOD==='night'?.49:.19;
  tmpC.setRGB(t,t,t);carTail.setColorAt(i*2,tmpC);carTail.setColorAt(i*2+1,tmpC);
  const fz=-J.L/2-.077,bz=J.L/2+.078,model=PM.CARS[c.jt];
  for(let side=0;side<2;side++){
    const x=(2*side-1)*(model.w/2-.246);
    placeL(carHead,i*2+side,c.s,c.lat,.06,yw,x,model.hlY||.72,fz,.82,.69,.64);
    placeL(carTail,i*2+side,c.s,c.lat,.06,yw,x,model.tlY||.82,bz,.78,.64,.64);
  }
};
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
// refined scooters with seated riders, baked like the cars
const SC2=(()=>{ const lowRB=(w,h,d,r)=>{ const sh=new THREE.Shape(), x=-w/2, y=-h/2; sh.moveTo(x+r,y); sh.lineTo(x+w-r,y); sh.quadraticCurveTo(x+w,y,x+w,y+r); sh.lineTo(x+w,y+h-r); sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    sh.lineTo(x+r,y+h); sh.quadraticCurveTo(x,y+h,x,y+h-r); sh.lineTo(x,y+r); sh.quadraticCurveTo(x,y,x+r,y); const G=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:2}); G.translate(0,0,-d/2); return G; };
  const g=new THREE.Group(), W=new THREE.MeshStandardMaterial({color:0xffffff}), D=PM.mat('#1a1a1a',0.6), G2=PM.mat('#9a9ea2',0.4,0.5), ms=PM.mesh;
  const bd=ms(lowRB(1.2,0.34,0.5,0.12),W,g,0,0.55,0.12); bd.rotation.y=Math.PI/2; ms(new THREE.BoxGeometry(0.5,0.06,0.62),D,g,0,0.36,-0.2); const ap=ms(lowRB(.498,.666,.114,.118),W,g,0,.741,-.55); ap.rotation.x=.194;
  ms(lowRB(.422,.207,.158,.081),W,g,0,1.045,-.619);
  ms(lowRB(.262,.146,.06,.052),G2,g,0,1.043,-.681);
  ms(lowRB(.216,.112,.054,.042),PM.mat('#edf3ef',.2),g,0,1.043,-.704);
  ms(lowRB(.15,.096,.052,.024),D,g,0,.797,-.631);
  ms(lowRB(.206,.129,.388,.061),W,g,0,.486,-.659);
  for(const side of [-1,1]){
    const strip=ms(new THREE.BoxGeometry(.024,.318,.03),G2,g,side*.16,.714,-.609);
    strip.rotation.x=.194;
  }
  ms(new THREE.BoxGeometry(0.32,0.1,0.62),D,g,0,0.8,0.22); ms(new THREE.BoxGeometry(0.64,0.05,0.05),G2,g,0,1.14,-0.6);
  ms(new THREE.BoxGeometry(0.24,0.08,0.06),PM.mat('#b8140e',0.3),g,0,0.66,0.72); for(const z of [-0.6,0.58]){ const w=ms(new THREE.CylinderGeometry(0.23,0.23,0.1,10),PM.mat('#161616',0.9),g,0,0.23,z); w.rotation.z=Math.PI/2; }
  const rubber=PM.mat('#1b2022',.84);
  for(const side of [-1,1]){
    const stem=ms(new THREE.BoxGeometry(.022,.20,.022),G2,g,side*.235,1.212,-.588);
    stem.rotation.z=-.33*side;
    const mirror=ms(new THREE.IcosahedronGeometry(1,0),rubber,g,side*.277,1.31,-.59);
    mirror.scale.set(.097,.064,.051);
    for(const z of [-.6,.58]){
      const hub=ms(new THREE.CylinderGeometry(.117,.117,.013,9),G2,g,.054*side,.23,z);
      hub.rotation.z=Math.PI/2;
    }
    ms(new THREE.BoxGeometry(.052,.042,.039),PM.mat('#efa32e',.38),g,.168*side,1.043,-.699);
  }
  const fork=ms(new THREE.BoxGeometry(.056,.34,.066),G2,g,.07,.37,-.585);
  fork.rotation.x=.14;
  ms(new THREE.BoxGeometry(.194,.122,.02),PM.mat('#faf0de',.5),g,0,.55,.731);
  return {body:bakeGroup(g),shell:bakeGroup(g,false,o=>o.material===W),
    trim:bakeGroup(g,false,o=>o.material!==W)};
})();
const scNew=IM(SC2.body,new THREE.MeshPhongMaterial({vertexColors:true,shininess:60}),SC_N,false,true);
// Parked vehicles share two batches. Only the painted shell takes the
// instance colour, keeping tyres, mirrors, chrome and plates independent.
function placeParkedScooters(){
  const shell=IM(SC2.shell,phong(0xffffff,0x898a83,44),parked.length,false,true);
  const trim=IM(SC2.trim,new THREE.MeshLambertMaterial({vertexColors:true}),parked.length,false,true);
  const shade=IM(new THREE.PlaneGeometry(.875,1.98).rotateX(-Math.PI/2),shadeMat(.71),parked.length,false,false);
  shade.userData.range=Q_LOW?89:139;
  shell.userData.range=trim.userData.range=Q_LOW?119:218;
  parked.forEach((q,i)=>{
    if(nearXing(q.s)||inSea(q.s)||THEME.killTraffic(q.s)||
       (q.lat<0&&FLYOVERS.some(s=>Math.abs(s-15-q.s)<1.57))||
       XW.some(w=>(q.lat<0)===(w.r===0)&&Math.abs(w.s-q.s)<2.4)){
      dummy.scale.setScalar(0);dummy.updateMatrix();shell.setMatrixAt(i,dummy.matrix);trim.setMatrixAt(i,dummy.matrix);shade.setMatrixAt(i,dummy.matrix);
      return;
    }
    const yaw=Math.sign(q.lat)*Math.PI/2+.23*Math.sin(q.s*.19)+.075*Math.cos(q.s*61);
    placeL(shell,i,q.s,q.lat,.161,yaw,0,0,0,.94,.91,.94,0,.07);
    trim.setMatrixAt(i,dummy.matrix);
    placeL(shade,i,q.s,q.lat,.165,yaw,0,0,0);
    shell.setColorAt(i,tmpC.setHex(q.c).convertSRGBToLinear());
  });
}
[scBody,scShield,scWheel,rider,helmet].forEach(m=>m.visible=false);
for(let i=0;i<SC_N;i++){ tmpC.setHex(pick([0xf2f2f0,0xc8202a,0x2d4f7a,0x3a3a3a,0xe8c21a,0x8fb4cf])).convertSRGBToLinear(); scooters[i].paint=tmpC.clone();scNew.setColorAt(i,tmpC); tmpC.setHSL(rnd(),0.25,0.5+rnd()*0.3).convertSRGBToLinear();  }
// Buses and cars share lanes. Scooters use their own narrow lane.
for(const fleet of [[...traffic,...buses],scooters]){
  const lanes=new Map();
  for(const o of fleet){
    const id=(o.lat<0?1:2)*o.dir;
    if(!lanes.has(id))lanes.set(id,[]);
    o.lane=lanes.get(id);o.lane.push(o);
    o.half=o.jt?JIM[o.jt].L/2:fleet===scooters?.93:5.5;
    o.cur=o.v;o.roll=0;
  }
}
function updateTraffic(dt,pos){ const now=performance.now();
  for(const j of Object.values(JIM))j.used=0; let lightCount=0;
  traffic.forEach((c,i)=>{
    advanceRoad(c,dt,pos,now);
    if(c.s>pos-40&&c.s<pos+(Q_LOW?166:340)&&!inSea(c.s)&&!THEME.killTraffic(c.s)){
      const j=JIM[c.jt];c.ji=j.used++; j.m.setColorAt(c.ji,c.paint);placeCar(c,lightCount++);
    }
  });
  carHead.count=carTail.count=2*lightCount;
  if(lightCount)carTail.instanceColor.needsUpdate=true;
  for(const j of Object.values(JIM)){
    j.g.count=j.m.count=j.used; j.m.visible=j.g.visible=!!j.used;
    if(j.used)j.m.instanceColor.needsUpdate=true;
  }
  let nb=0,ns=0;
  buses.forEach(b=>{
    advanceRoad(b,dt,pos,now);
    if(!MOTOR.visible(b,pos))return;
    place(busBody,nb++,b.s,b.lat,1.7,1,1,1,b.dir>0?0:Math.PI);
  });
  busBody.count=nb;
  scooters.forEach(q=>{
    advanceRoad(q,dt,pos,now);
    if(!MOTOR.visible(q,pos))return;
    scNew.setColorAt(ns,q.paint);placeL(scNew,ns++,q.s,q.lat,.06,q.dir>0?0:Math.PI,0,0,0);
  });
  scNew.count=ns;scNew.instanceMatrix.needsUpdate=true;if(ns)scNew.instanceColor.needsUpdate=true;
  MOTOR.draw(pos);
  for(const w of walkers){
    if(w.crossing){
      if(Math.abs(pos-w.s)>230)continue;
      const phase=(now*.001+w.crossing.off)%28,sign=phase<14?1:-1;
      const t=clamp((phase%14-.36)/5.1,0,1);
      w.lat=ROADS[w.r]+(t-.5)*8.8*sign;
      w.yaw=(t>.952?-sign:sign)*Math.PI/2;
      w.moving=t>0&&t<1;
      w.elevation=.064+.096*smooth((Math.abs(t-.5)-.396)/.036);
      continue;
    }
    w.s+=w.dir*w.spd*dt;wrap(w,pos);
  }
  [carWheel,carHead,carTail,taxiSign,busBody,scBody,scShield,scWheel,rider,helmet].forEach(m=>m.instanceMatrix.needsUpdate=true); for(const k in JIM){ JIM[k].m.instanceMatrix.needsUpdate=true; JIM[k].g.instanceMatrix.needsUpdate=true; }
  streetCrowd.flush(); updateSignals(now); }
// ═══════════════════════════════════════════════════════════════
// STATIONS
// ═══════════════════════════════════════════════════════════════
function nameBoardTex(i){ const st=STATIONS[i], prev=STATIONS[i-1], next=STATIONS[i+1];
  return ctex(1024,384,(g,w,h)=>{ g.fillStyle='#fbfbf8'; g.fillRect(0,0,w,h); g.fillStyle=LINE.color; g.fillRect(0,0,w,18);
    g.fillStyle='#fff'; g.strokeStyle=LINE.color; g.lineWidth=10; g.beginPath(); g.arc(150,150,62,0,6.28); g.fill(); g.stroke();
    g.fillStyle=LINE.color; g.textAlign='center'; g.font='bold 40px Courier New'; g.fillText(LINE.code,150,140);
    g.font='bold 50px Courier New'; g.fillText(String(i+1).padStart(2,'0'),150,192);
    g.fillStyle='#1a1d20'; g.font='bold 148px '+FONT_ZH; g.fillText(st.name,560,190);
    g.fillStyle='#4a5058'; g.font='600 44px Helvetica,Arial,sans-serif'; g.fillText(st.rom,560,250);
    g.fillStyle='#2b3035'; g.fillRect(0,282,w,102); g.fillStyle=LINE.color; g.fillRect(0,282,w,8);
    if(prev){ g.textAlign='left'; g.font='bold 40px '+FONT_ZH; g.fillStyle='#fff'; g.fillText('◀ '+prev.name,34,350); g.font='26px Helvetica'; g.fillStyle='#aab4bc'; g.fillText(prev.rom,210,350); }
    if(next){ g.textAlign='right'; g.font='bold 40px '+FONT_ZH; g.fillStyle='#fff'; g.fillText(next.name+' ▶',w-34,350); g.font='26px Helvetica'; g.fillStyle='#aab4bc'; g.fillText(next.rom,w-190,350); } }); }
function hangTex(i,num){ const st=STATIONS[i]; return ctex(512,160,(g,w,h)=>{ g.fillStyle='#1d2a36'; g.fillRect(0,0,w,h); g.fillStyle=LINE.color; g.fillRect(0,h-10,w,10);
  g.fillStyle='#fff'; g.textAlign='center'; g.font='bold 74px '+FONT_ZH; g.fillText(st.name,w/2+22,92);
  g.fillStyle='#b9c6d0'; g.font='600 28px Helvetica'; g.fillText(st.rom.toUpperCase(),w/2+22,134);
  g.fillStyle='#f2c21a'; g.fillRect(18,34,62,62); g.fillStyle='#111'; g.font='bold 50px Helvetica'; g.fillText(num,49,84); }); }
function plainTex(txt,bg,fg,fs,w,h){ return ctex(w||128,h||128,(g,W2,H2)=>{ g.fillStyle=bg; g.fillRect(0,0,W2,H2); g.lineWidth=6; g.strokeStyle='#222'; g.strokeRect(3,3,W2-6,H2-6);
  g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle'; g.font='bold '+(fs||64)+'px '+FONT_ZH; g.fillText(txt,W2/2,H2/2+4); }); }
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
    const text=(x,y,word,n,c,max)=>{g.fillStyle=c;g.font='bold '+n+'px '+FONT_ZH;g.textAlign='center';g.fillText(word,x,y,max);};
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
const adTex=[['海風サイダー','#1f6fb4'],['星川病院','#1f9a78'],['環海テレコム','#8a2a8a'],['霧港水族館','#b4441f']].map(([t,c])=>ctex(128,256,(g)=>{
  g.fillStyle='#fff'; g.fillRect(0,0,128,256); g.fillStyle=c; g.fillRect(8,8,112,240); g.fillStyle='rgba(255,255,255,0.2)'; g.fillRect(8,8,112,90);
  g.fillStyle='#fff'; g.font='bold 22px '+FONT_ZH; g.textAlign='center'; [...t].forEach((ch,i)=>g.fillText(ch,64,140+i*26-(t.length*13))); }));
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
  g.fillStyle='#fff'; g.fillRect(14,28,w-28,h-56); g.fillStyle='#d8201a'; g.font='bold 30px '+FONT_ZH; g.textAlign='center'; g.fillText('非常停止ボタン',w/2,72); g.fillStyle='#333'; g.font='16px Helvetica'; g.fillText('Emergency stop button ↓',w/2,100); });
const ITV_M=lam(0x000000,{emissive:C(0xffffff),emissiveMap:ctex(128,96,(g,w,h)=>{ g.fillStyle='#8a9098'; g.fillRect(0,0,w,h); g.fillStyle='#b8bcc0'; g.beginPath(); g.moveTo(0,h); g.lineTo(w*0.45,h*0.3); g.lineTo(w*0.55,h*0.3); g.lineTo(w,h); g.fill();
  g.fillStyle='#d8c040'; g.fillRect(w*0.3,h*0.55,w*0.06,h*0.45); for(let k=0;k<9;k++){ g.fillStyle='#2a2e34'; g.fillRect(w*0.52+k*6,h*0.42+k*3,4,10+k*2); } g.fillStyle='rgba(255,255,255,0.8)'; g.font='9px Courier New'; g.fillText('CAM 3',4,10); })});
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
    const nb=tmat(nameBoardTex(i));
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
    box(0.5,2.8,4.2,lam(0x6d747a),edge+side*(wdt-0.9),PLAT_Y+1.4,rz+roofL*0.35,true,true);
    box(0.46,0.5,4.1,lam(0x2a2e33),edge+side*(wdt-0.68),PLAT_Y+2.3,rz+roofL*0.35);
    // departure indicator (発車標): LED rows, double-sided
    const nx=STATIONS[i+1]?STATIONS[i+1]:null, dest=side<0?STATIONS[STATIONS.length-1].name:STATIONS[0].name;
    const dep=ctex(512,128,(g,w,h)=>{ g.fillStyle='#050608'; g.fillRect(0,0,w,h); g.fillStyle='#1a1c1e'; g.fillRect(0,0,w,20);
      g.fillStyle='#cfd8e0'; g.font='bold 14px '+FONT_ZH; g.fillText((side<0?'1':'2')+'番線  '+(dest===st.name?'当駅止まり':dest+' 方面'),10,15);
      const row=(y,typ,col,dst,tm,info)=>{ g.fillStyle=col; g.font='bold 30px '+FONT_ZH; g.fillText(typ,10,y); g.fillStyle='#ff9a2a'; g.fillText(dst,110,y);
        g.fillStyle='#ffb040'; g.font='bold 28px Courier New'; g.fillText(tm,262,y); g.fillStyle='#6fe0a0'; g.font='bold 22px '+FONT_ZH; g.fillText(info,380,y); };
      const end=dest===st.name;
      const departure=side<0?(LEGS[i]?.dep??LEGS[i-1].arr):LEGS[0].dep+3*60+i*120;
      row(56,end?'終着':'各停','#6fe0a0',dest,fmtClock(departure),CAR_N+'両');
      if(!end)row(104,'特急','#ff5a4a',dest,fmtClock(departure+600),'通過');
      g.fillStyle='rgba(0,0,0,0.3)'; for(let y=20;y<h;y+=3) g.fillRect(0,y,w,1); });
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
      const ad=tmat(adTex[Math.floor(Math.abs(z))%adTex.length]); ad.emissive=C(0x2a2a2a); ad.emissiveMap=ad.map;
      box(0.05,1.1,1.7,lam(0x2a2e33),edge+side*(wdt-0.06),PLAT_Y+1.25,z,false,false); plane(1.55,0.95,ad,edge+side*(wdt-0.1),PLAT_Y+1.25,z,side<0?Math.PI/2:-Math.PI/2); }
    // blue direction boards over the platform edge
    const toList=side<0?STATIONS.slice(i+1):STATIONS.slice(0,i).reverse();
    const dirT=ctex(512,128,(g,w,h)=>{ g.fillStyle='#1d4a96'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.fillRect(12,12,84,104); g.fillStyle='#1d4a96';
      g.font='bold 90px Helvetica'; g.textAlign='center'; g.fillText(side<0?'1':'2',54,100); g.fillStyle='#fff'; g.textAlign='left';
      g.font='bold 42px '+FONT_ZH; g.fillText(toList.length?toList[0].name+(toList.length>1?'・'+toList[toList.length-1].name:'')+' 方面':'当駅止まり',114,62);
      g.font='22px Helvetica'; g.fillText(toList.length?'for '+toList[toList.length-1].rom:'Terminal',116,100); g.fillStyle='#e8402a'; g.fillRect(w-14,0,14,h); });
    const dirM=tmat(dirT);
    for(const k of [0.24,0.6]){ const z=rz-roofL/2+roofL*k; plane(3.2,0.8,dirM,edge+side*0.95,3.66+DY,z+0.012,0); plane(3.2,0.8,dirM,edge+side*0.95,3.66+DY,z-0.012,Math.PI);
      box(3.24,0.84,0.02,M.dark,edge+side*0.95,3.66+DY,z); box(0.03,0.5,0.03,M.steel,edge+side*0.95,4.1+DY,z); }
    // yellow exit and green transfer signs hanging over the platform
    const exitT=ctex(512,128,(g,w,h)=>{ g.fillStyle='#f2c21a'; g.fillRect(0,0,w,h); g.fillStyle='#111'; g.font='bold 64px Helvetica'; g.fillText('↑',22,92); g.font='bold 54px '+FONT_ZH; g.fillText('出口',92,76);
      g.font='bold 26px Helvetica'; g.fillText('Exit',96,112); g.fillStyle='#1f6fb4'; g.fillRect(250,20,100,88); g.fillStyle='#fff'; g.font='bold 30px '+FONT_ZH; g.fillText('東口',262,76); g.fillStyle='#111'; g.font='bold 26px '+FONT_ZH; g.fillText('バス・タクシー',362,76); });
    const xferT=ctex(512,128,(g,w,h)=>{ g.fillStyle='#1f8a4a'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.font='bold 50px '+FONT_ZH; g.fillText('のりかえ',24,74); g.font='bold 24px Helvetica'; g.fillText('Transfer',28,108);
      g.fillStyle='#fff'; g.fillRect(250,22,84,84); g.fillStyle='#1f9a78'; g.font='bold 44px Helvetica'; g.textAlign='center'; g.fillText(LINE.code,292,80); g.fillStyle='#fff'; g.font='bold 28px '+FONT_ZH; g.fillText('環海線 →',430,76); });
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
      for(const dy of [0,0.52]){ box(0.64,0.46,0.3,M.dark,edge+side*0.7,PLAT_Y+2.9+dy,mz,true,false); plane(0.54,0.36,ITV_M,edge+side*0.7,PLAT_Y+2.9+dy,mz+0.16,0); }
      const rearMark=-(st.s-TRAIN_LEN); plane(1.6,0.42,tmat(plainTex(CAR_N+'両編成 最後部','#ffffff','#1a1a1a',40,512,128)),edge+side*1.5,3.4+DY,rearMark+0.01,0); box(0.03,0.6,0.03,M.steel,edge+side*1.5,3.9+DY,rearMark);
      const sz=-(st.s+34); box(0.14,4.4,0.14,M.steel,-2.6,2.2,sz,true,false); const hd=new THREE.Group(); hd.position.set(-2.6,4.35,sz); scene.add(hd);
      box(0.46,0.95,0.26,M.dark,0,0,0,true,false,hd); box(0.62,0.62,0.02,lam(0x111111),0,0,-0.14,false,false,hd);
      const mk=c=>{ const m=new THREE.Mesh(new THREE.CircleGeometry(0.11,14),new THREE.MeshBasicMaterial({color:C(c),toneMapped:false})); hd.add(m); return m; };
      const lr=mk(0x331111), lgn=mk(0x113322); lr.position.set(0,0.22,0.14); lgn.position.set(0,-0.22,0.14);
      const gw=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff3020),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})); gw.scale.set(1.3,1.3,1); hd.add(gw);
      START_SIG.push({k:i,lr,lg:lgn,gw}); }
  });
  buildTerminal(i,st);
  plane(0.62,0.62,tmat(plainTex(String(CAR_N),'#fff','#111',70)),-2.3,PLAT_Y+1.55,-st.s+0.01,0); box(0.06,1.3,0.06,M.steel,-2.3,PLAT_Y+0.65,-st.s,true);
  if(i>0){
    [300,200,100].forEach(d=>{ const s=st.s-d; P(s,-2.55,1.9,_v); plane(0.8,0.5,tmat(plainTex(String(d),'#f4f4f0','#111',56,160,100)),_v.x,_v.y,_v.z,rotY(s));
      P(s,-2.55,0.9,_v); box(0.06,1.8,0.06,M.steel,_v.x,_v.y,_v.z,true); });
    const s=st.s-430; P(s,-2.45,0,_v); box(0.14,4.6,0.14,M.steel,_v.x,2.3,_v.z,true);
    const head=box(0.52,1.3,0.3,M.dark,_v.x,4.4,_v.z,true); head.rotation.y=rotY(s);
    [0.38,0,-0.38].forEach((y,k)=>{ const lp=new THREE.Mesh(new THREE.CircleGeometry(0.13,16),new THREE.MeshBasicMaterial({color:k===2?C(0x5dffa8):C(0x281f1f),toneMapped:k!==2}));
      lp.position.set(0,y,0.16); head.add(lp); const hood=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.04,0.2),M.dark); hood.position.set(0,y+0.16,0.25); head.add(hood); });
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x66ffaa),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
    gl.scale.set(1.8,1.8,1); gl.position.set(0,-0.38,0.22); head.add(gl);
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
  const list=vendPos.filter(q=>q.c===k&&!inSea(q.s)&&!inRiver(q.s)&&!nearXing(q.s));
  if(!list.length)return;
  const g=new THREE.BoxGeometry(.72,1.83,.935),uv=g.attributes.uv;
  // On every face except +X, sample plain enamel at the left of the panel.
  for(let i=4;i<uv.count;i++)uv.setXY(i,.021,.19+.783*uv.getY(i));
  const vm=IM(g,lam(0xffffff,{map:t,emissiveMap:t,emissive:C(0x808080)}),list.length,true,false);
  list.forEach((q,i)=>place(vm,i,q.s,q.lat,1.075,1,1,1,q.sd>0?Math.PI:0));
});
const konbini=[]; STATIONS.forEach(st=>{ for(const [r,sd] of [[0,-1],[1,1]]) konbini.push({s:st.s-40+sd*55,lat:ROADS[r]+sd*6.35,sd}); });
const kbT=ctex(512,256,(g,w,h)=>{ g.fillStyle='#f4f4f0'; g.fillRect(0,0,w,h); g.fillStyle='#1f9a4a'; g.fillRect(0,0,w,26); g.fillStyle='#f28c28'; g.fillRect(0,26,w,14); g.fillStyle='#1f5aa8'; g.fillRect(0,40,w,10);
  g.fillStyle='#1f5aa8'; g.font='bold 34px Helvetica,Arial'; g.textAlign='center'; g.fillText('HAPPY MART',w/2,90); g.fillStyle='#222'; g.font='bold 20px '+FONT_ZH; g.fillText('ハッピーマート  24h',w/2,118);
  const gl=g.createLinearGradient(0,130,0,h); gl.addColorStop(0,'#fff6e0'); gl.addColorStop(1,'#d8cfb8'); g.fillStyle=gl; g.fillRect(12,132,w-24,h-140);
  g.fillStyle='rgba(60,60,60,0.5)'; for(let x=12;x<w-12;x+=62) g.fillRect(x,132,3,h-140); g.fillStyle='rgba(40,80,120,0.35)'; for(let k=0;k<6;k++) g.fillRect(30+k*78,170,50,60); });
const kbM=lam(0xffffff,{map:kbT,emissiveMap:kbT,emissive:C(0x888888)});
konbini.forEach(k=>{ P(k.s,k.lat,2.2,_v); const pl=plane(10,4.4,kbM,_v.x,_v.y,_v.z,rotY(k.s)+(k.sd<0?Math.PI/2:-Math.PI/2)); });
// ═══ an elevated expressway running beside the line in the town sections ═══
const FLYOVERS=[];
for(const [k,a,b] of [[1,-560,380],[3,-260,420]]){
  for(let s=STATIONS[k].s+a;s<STATIONS[k].s+b;s+=30)FLYOVERS.push(s);
}
// ═══ street furniture: post boxes, guardrails, 止まれ, manholes, bus stops, pots, AC units, bicycle parking ═══
{ const RB=PM.roundBox, far=s=>Math.abs(s-RIVER_S)<50||nearXing(s);
  // red post boxes
  const pb=[]; for(let s=60;s<ROUTE_END;s+=90+rnd()*80){ if(far(s)) continue; const r=rnd()<0.5?0:1, sd=r?1:-1; pb.push({s,lat:ROADS[r]+sd*5.25}); }
  const pbBody=IM(RB(0.44,0.62,0.4,0.08),lam(0xc8201a),pb.length,true,false), pbTop=IM(new THREE.CylinderGeometry(0.22,0.22,0.4,12,1,false,0,Math.PI),lam(0xc8201a),pb.length,false,false), pbLeg=IM(new THREE.BoxGeometry(0.14,0.42,0.14),lam(0x2a2a2a),pb.length,false,false);
  const pbSlot=IM(new THREE.BoxGeometry(0.46,0.03,0.2),lam(0x1a1a1a),pb.length,false,false);
  pb.forEach((q,i)=>{ place(pbLeg,i,q.s,q.lat,0.37); place(pbBody,i,q.s,q.lat,0.89); placeL(pbTop,i,q.s,q.lat,0,Math.PI/2,0,1.2,0,1,1,1,Math.PI/2,0); place(pbSlot,i,q.s,q.lat,1.02); });
  // white pipe guardrails along the kerb in short runs
  const gpost=[], grail=[]; for(let s=0;s<ROUTE_END;s+=140+rnd()*90){ if(far(s)) continue; for(const [r,sd] of [[0,-1],[1,1]]){ if(rnd()<0.4) continue; for(let k=0;k<14;k++){ const ss=s+k*2; gpost.push({s:ss,lat:ROADS[r]+sd*3.62}); if(k<13) grail.push({s:ss+1,lat:ROADS[r]+sd*3.62}); } } }
  const gP=IM(new THREE.CylinderGeometry(0.035,0.035,0.8,6),lam(0xf2f2f0),gpost.length,false,false), gR=IM(new THREE.CylinderGeometry(0.03,0.03,2,6),lam(0xf2f2f0),grail.length*2,false,false);
  gpost.forEach((q,i)=>place(gP,i,q.s,q.lat,0.56)); grail.forEach((q,i)=>{ for(const e of [0,1]) placeL(gR,i*2+e,q.s,q.lat,0,0,0,e?0.9:0.55,0,1,1,1,Math.PI/2,0); });
  // manhole covers
  const mh=[]; for(let s=20;s<ROUTE_END;s+=36+rnd()*30){ if(far(s)) continue; mh.push({s,lat:ROADS[rnd()<0.5?0:1]+(rnd()-0.5)*2.5}); }
  const mhT=ctex(128,128,(g,w,h)=>{ g.fillStyle='#4a4c4e'; g.beginPath(); g.arc(64,64,62,0,6.28); g.fill(); g.strokeStyle='#6a6c6e'; g.lineWidth=3; for(let r=14;r<60;r+=12){ g.beginPath(); g.arc(64,64,r,0,6.28); g.stroke(); }
    for(let a=0;a<6.28;a+=0.52){ g.beginPath(); g.moveTo(64,64); g.lineTo(64+Math.cos(a)*60,64+Math.sin(a)*60); g.stroke(); } });
  const mhM=IM(new THREE.CylinderGeometry(0.32,0.32,0.012,16),lam(0xffffff,{map:mhT}),mh.length,false,true); mh.forEach((q,i)=>place(mhM,i,q.s,q.lat,0.063));
  // 止まれ at every level crossing: sign on a pole and the lettering on the road
  const tomT=ctex(128,112,(g,w,h)=>{ g.fillStyle='#fff'; g.beginPath(); g.moveTo(4,4); g.lineTo(124,4); g.lineTo(64,108); g.closePath(); g.fill(); g.fillStyle='#c8201a'; g.beginPath(); g.moveTo(14,10); g.lineTo(114,10); g.lineTo(64,98); g.closePath(); g.fill();
    g.fillStyle='#fff'; g.font='bold 24px '+FONT_ZH; g.textAlign='center'; g.fillText('止まれ',64,44); },false,true);
  const roadT=ctex(256,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='rgba(255,255,255,0.92)'; g.font='bold 92px '+FONT_ZH; g.textAlign='center'; g.fillText('止まれ',w/2,100); },false,true);
  const tomM=new THREE.MeshLambertMaterial({map:tomT,transparent:true,alphaTest:0.3,side:THREE.DoubleSide}), roadM=new THREE.MeshLambertMaterial({map:roadT,transparent:true,depthWrite:false});
  ALLX.forEach(xs=>{ for(const [lat,d] of [[-9.6,1],[13.6+RS,-1]]){ P(xs+d*4.4,lat,0,_v); box(0.07,2.3,0.07,M.steel,_v.x,1.15,_v.z,true,false);
      const sg=new THREE.Mesh(new THREE.PlaneGeometry(0.8,0.7),tomM); sg.position.set(_v.x,2.1,_v.z); sg.rotation.y=rotY(xs)+(d>0?Math.PI/2:-Math.PI/2); scene.add(sg);
      P(xs,lat+d*0.8,0.61,_v); const rm=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.6),roadM); rm.position.copy(_v); rm.rotation.set(-Math.PI/2,0,rotY(xs)+(d>0?-Math.PI/2:Math.PI/2),'YXZ'); rm.rotation.set(-Math.PI/2,0,0); rm.rotateZ(d>0?Math.PI/2:-Math.PI/2); scene.add(rm);
      P(xs,lat+d*2.1,0.612,_v); const sl=new THREE.Mesh(new THREE.PlaneGeometry(0.35,5.6),new THREE.MeshLambertMaterial({color:0xf4f4f0})); sl.position.copy(_v); sl.rotation.set(-Math.PI/2,0,0); scene.add(sl); } });
  // a bus stop near each station
  const busT=ctex(128,160,(g,w,h)=>{ g.fillStyle='#fff'; g.beginPath(); g.arc(64,64,60,0,6.28); g.fill(); g.strokeStyle='#1f6fb4'; g.lineWidth=10; g.stroke(); g.fillStyle='#1f6fb4'; g.font='bold 30px '+FONT_ZH; g.textAlign='center'; g.fillText('バス停',64,76);
    g.fillStyle='#f4f4f0'; g.fillRect(24,128,80,30); g.fillStyle='#333'; g.font='14px '+FONT_ZH; g.fillText('時刻表',64,148); },false,true);
  STATIONS.forEach(st=>{ const s=st.s+30, lat=ROADS[1]+4.9; P(s,lat,0,_v); box(0.08,2.6,0.08,M.steel,_v.x,1.3,_v.z,true,false);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.78),new THREE.MeshLambertMaterial({map:busT,transparent:true,alphaTest:0.3,side:THREE.DoubleSide})); sg.position.set(_v.x,2.3,_v.z); sg.rotation.y=rotY(s); scene.add(sg);
  });
  // potted plants and air-conditioner units at the house fronts
  const pots=[], acs=[]; walls.forEach((w,i)=>{ if(rnd()<0.6) pots.push({s:w.s+(rnd()-0.5)*w.dd*0.6,lat:w.lat+(w.lat>0?-0.35:0.35)}); if(rnd()<0.5) acs.push({s:w.s+w.dd/2+0.6,lat:w.lat+(w.lat>0?0.9:-0.9)}); });
  const potM=IM(new THREE.CylinderGeometry(0.2,0.15,0.3,10),lam(0xa8583a),pots.length,true,false), plM=IM(new THREE.IcosahedronGeometry(0.3,1),new THREE.MeshPhongMaterial({color:0xffffff,flatShading:true,shininess:5}),pots.length,true,false);
  pots.forEach((q,i)=>{ place(potM,i,q.s,q.lat,0.31); place(plM,i,q.s,q.lat,0.62,1,0.9,1); tmpC.setHSL(0.25+rnd()*0.08,0.4,0.25+rnd()*0.1).convertSRGBToLinear(); plM.setColorAt(i,tmpC); });
  const acT=ctex(64,48,(g,w,h)=>{ g.fillStyle='#e8e6e0'; g.fillRect(0,0,w,h); g.fillStyle='#9a9a94'; g.beginPath(); g.arc(24,24,17,0,6.28); g.fill(); g.strokeStyle='#e8e6e0'; g.lineWidth=2; for(let a=0;a<6.28;a+=0.6){ g.beginPath(); g.moveTo(24,24); g.lineTo(24+Math.cos(a)*17,24+Math.sin(a)*17); g.stroke(); }
    g.fillStyle='rgba(0,0,0,0.12)'; for(let y=4;y<h;y+=4) g.fillRect(46,y,14,1); });
  const acM=IM(new THREE.BoxGeometry(0.28,0.55,0.78),lam(0xffffff,{map:acT}),acs.length,true,false); acs.forEach((q,i)=>place(acM,i,q.s,q.lat,0.43));
  // bicycle parking near the stations
  const pk2=[]; STATIONS.forEach(st=>{ for(let k=0;k<26;k++) pk2.push({s:st.s-70+k*0.62,lat:ROADS[0]-5.05,c:k}); });
  const pbW=IM(new THREE.TorusGeometry(0.31,0.025,4,12),lam(0x2a2a2a),pk2.length*2,false,false), pbF=IM(new THREE.BoxGeometry(0.05,0.05,0.95),lam(0xffffff),pk2.length,false,false), pbK=IM(new THREE.BoxGeometry(0.3,0.2,0.28),lam(0x9a9aa0),pk2.length,false,false);
  pk2.forEach((q,i)=>{ const yw=Math.PI/2+(rnd()-0.5)*0.12; placeL(pbW,i*2,q.s,q.lat,0,yw+Math.PI/2,0.48,0.32,0); placeL(pbW,i*2+1,q.s,q.lat,0,yw+Math.PI/2,-0.48,0.32,0); placeL(pbF,i,q.s,q.lat,0,yw,0,0.58,0); placeL(pbK,i,q.s,q.lat,0,yw,0,0.88,-0.6);
    tmpC.setHex(pick([0xf2f2f0,0x2d4f7a,0xb3272a,0x3a3a3a,0x6ab0d8,0xe8c4a0])).convertSRGBToLinear(); pbF.setColorAt(i,tmpC); });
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
  g.fillStyle='#e8e8e8'; [(-6.5+15)/34,(10.5+15)/34].forEach(u=>g.fillRect(u*w-2,0,4,h)); });
// Crossings sit right beside the track, as in Japan, so they are in view from the cab.
const xingCrowdN=ALLX.length*8, xingCrowd=new Crowd(xingCrowdN,false); let xcI=0;
const bikeMat=lam(0x2a2e32);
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
  // waiting traffic on both sides: a car, a bicycle, a few people
  [[-9.0,1],[12.0+RS,-1]].forEach(([lat,d])=>{ const c=new THREE.Group(); P(s+d*1.5,lat,0,c.position); c.rotation.y=rotY(s)+Math.PI/2*d; scene.add(c);
    box(1.8,0.72,4.3,phong(pick(carCols),0x888888,60),0,0.62,0,true,false,c); box(1.62,0.56,2.3,phong(0x1a2028,0x999999,90),0,1.25,0.2,true,false,c);
    for(const lx of [-0.86,0.86]) for(const lz of [-1.35,1.35]){ const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.33,0.33,0.22,10),lam(0x151515)); wh.rotation.z=Math.PI/2; wh.position.set(lx,0.33,lz); c.add(wh); }
    for(const lx of [-0.6,0.6]){ const hl=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.14,0.05),lampMat(0xfff0c8)); hl.position.set(lx,0.66,-2.16*d*0+(-2.16)); c.add(hl); }
    c.visible=false; x.cars.push(c);
    const bk=new THREE.Group(); P(s-d*1.4,lat+d*1.6,0,bk.position); bk.rotation.y=rotY(s)+Math.PI/2*d; scene.add(bk);
    for(const z of [-0.52,0.52]){ const wh=new THREE.Mesh(new THREE.TorusGeometry(0.33,0.03,5,16),bikeMat); wh.rotation.y=Math.PI/2; wh.position.set(0,0.35,z); bk.add(wh); }
    box(0.05,0.05,1.05,bikeMat,0,0.62,0,false,false,bk); box(0.05,0.5,0.05,bikeMat,0,0.62,0.18,false,false,bk); box(0.3,0.1,0.3,lam(0x9a9aa0),0,0.9,-0.62,false,false,bk);
    bk.visible=false; x.cars.push(bk);
    for(let k=0;k<4;k++){ const i=xcI++; if(i>=xingCrowdN) break; const st=xingCrowd.style(i);
      x.people.push({i,s:s+(k-1.5)*1.1+(rnd()-0.5)*0.4,lat:lat+d*(1.2+rnd()*1.8),face:rotY(s)+(d>0?-Math.PI/2:Math.PI/2)+(rnd()-0.5)*0.5,sc:0.85+rnd()*0.2,st}); } });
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
    x.people.forEach(q=>{ if(x.down>0.15){ P(q.s,q.lat,0,_v); xingCrowd.pose(q.i,_v.x,0,_v.z,q.face,q.sc,performance.now()/900+q.i,false,q.st); } else xingCrowd.hide(q.i); }); });
  xingCrowd.flush();
  bellT-=dt; if(bellT<=0){ bellT=0.42; bellK^=1; XINGS.forEach(x=>{ if(x.active){ const vol=0.07*clamp(1-x.dist/340,0,1); if(vol>0.004) xingStrike(bellK,vol,bellK?-0.5:0.5); } }); } }
const BRIDGE_NAMES=[['青嵐跨線橋','SEIRAN OVERPASS'],['港南陸橋','KONAN BRIDGE'],['霧港跨線橋','MUKO OVERPASS'],['星川陸橋','HOSHIKAWA BRIDGE'],['白浜跨線橋','SHIRAHAMA OVERPASS'],['稲穂陸橋','INAHO BRIDGE'],['杜坂跨線橋','MORIZAKA OVERPASS'],['湯ノ花橋','YUNOHANA BRIDGE'],['月見台陸橋','TSUKIMIDAI BRIDGE']];
LEGS.forEach(l=>{ const s=l.bridge;
  const nm=BRIDGE_NAMES[l.k], nt=ctex(512,128,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#f4f2ec'); gr.addColorStop(1,'#dcd8ce'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.strokeStyle='#5a5a54'; g.lineWidth=6; g.strokeRect(3,3,w-6,h-6); g.fillStyle='#1a1a18'; g.textAlign='center'; g.font='bold 58px '+FONT_ZH; g.fillText(nm[0],w/2,68);
      g.fillStyle='#4a4a44'; g.font='600 24px Helvetica,Arial'; g.fillText(nm[1],w/2,106); g.fillStyle='rgba(90,70,40,0.12)'; g.fillRect(0,h-18,w,18); });
  const bs=plane(3.4,0.85,tmat(nt),0,0,0,0); P(s-6.62,2,9.35,bs.position); bs.rotation.y=rotY(s);
  const hs=plane(1.1,0.55,tmat(plainTex('高さ制限 4.6m','#f2c21a','#111',40,256,128)),0,0,0,0); P(s-6.62,-5.2,8.9,hs.position); hs.rotation.y=rotY(s); });
// ═══════════════════════════════════════════════════════════════
