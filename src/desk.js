let LY={}, resizeTimer=0;
const panelCanvas=document.createElement('canvas'), panelPen=panelCanvas.getContext('2d',{willReadFrequently:true});
function queueResize(){clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,90);}
let lastSize;
function resize(force=false){
  W=innerWidth; H=innerHeight; DPR=Math.min(devicePixelRatio,2);
  const css=getComputedStyle(document.documentElement), ios=k=>parseFloat(css.getPropertyValue('--'+k))||0;
  const port=W<H, yDash=Math.round(H*(port?.653:.606)), bottom=Math.max(6,ios('b')), ph=H-yDash-bottom,
    left=Math.max(10,ios('l')+5), right=W-Math.max(8,ios('r')+5), lvW=port?54:65;
  const size=[W,H,DPR,left,right,bottom,ios('t')].join('/');
  if(!force&&size===lastSize)return;
  lastSize=size;
  LY={port,yTop:Math.max(ios('t'),port?15:10),yDash,bottom,ph,left,right,
    lever:{x:right-lvW,y:H*(port?.595:.34),w:lvW,h:H*(port?.405:.66)-bottom-3}};
  renderer.setSize(W,H); camera.aspect=W/H; camFov0=port?58:48;
  camera.fov=FIN.on?(port?54:43):OPEN.on?camFov0:camMode==='platform'&&cineT<REPLAY?34:camFov0;camera.updateProjectionMatrix();
  hud.width=panelCanvas.width=W*DPR;hud.height=panelCanvas.height=H*DPR;hud.style.width=W+'px';hud.style.height=H+'px';
  CTRL.lay(); paintDesk(); CAB.construct();
}
function layoutKeys(C){
  const {left,lever,port,yDash,ph}=LY;
  const x=left+3,w=lever.x-x-9;
  const keys=[['mic','放送'],['head','前照灯'],['wiper','ワイパ'],['ack','ATS確認'],['door','ドア'],['cruise','定速'],['horn','警笛']];
  const rackH=port?Math.min(60,ph*.26):0;
  const gaugeH=ph-rackH-14;
  const right=port?0:Math.min(w*.19,148), leftRack=port?0:Math.min(w*.19,140);
  const first=x+leftRack, inner=w-right-leftRack;
  const dialR=Math.min(gaugeH*.41,inner*(port?.222:.142));
  const cy=yDash+9+gaugeH*.51;
  LY.spd={x:first+(port?.245:.328)*inner,y:cy-(port?gaugeH*.118:0),r:dialR};
  LY.bc={x:port?first+inner*.231:first+inner*.087,y:port?cy+gaugeH*.283:cy,r:Math.min(dialR*.60,inner*.071)};
  LY.tims={x:first+inner*(port?.494:.49),y:yDash+13,w:inner*(port?.493:.493),h:gaugeH-8};
  C.items=keys.map(([k,lab],i)=>{
    const j=i-3, side=i<3;
    const tx=port?x+(i+.5)*w/7:side?x+(.5+i)*leftRack/3:x+w-right+(.5+j%2)*right*.5;
    const ty=port?H-LY.bottom-rackH*.6:yDash+ph*(side?.52:j<2?.30:.72);
    return {x:tx,y:ty,k,lab,r:Math.min(port?15:side?15:14,ph*.111,port?w/18:w*.024)};
  });
  LY.horn=C.items[6];
  const height=Math.min(29,Math.max(22,H*.059));
  LY.indicators={x:left+7,y:yDash-height-2,w:Math.min(w-14,Math.max(219,inner*.62),341),h:height};
}
function keyHit(C,p){
  if(camMode!=='cab'||state==='intro'||ebCine||state==='stopped'&&resultT>2.6)return null;
  let best=Infinity,hit=null;
  for(const q of C.items){const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<Math.max(22,q.r+9)&&d<best){hit=q.k;best=d;}}
  return hit;
}
// Lit enamel desk, glass and gauge faces are cached at the UI resolution.
// Needles and annunciators stay responsive even if the world changes resolution.
function rr(g,x,y,w,h,r){
  const a=Math.max(0,Math.min(w/2,h/2,r));
  g.beginPath();g.moveTo(x+a,y);g.arcTo(x+w,y,x+w,y+h,a);g.arcTo(x+w,y+h,x,y+h,a);
  g.arcTo(x,y+h,x,y,a);g.arcTo(x,y,x+w,y,a);g.closePath();
}
function enamel(g,x,y,w,h,r,fill,edge){
  rr(g,x,y,w,h,r);g.fillStyle=fill;g.fill();
  if(edge){g.lineWidth=1;g.strokeStyle=edge;g.stroke();}
}
function finish(g,y,h,...cols){
  const grad=g.createLinearGradient(0,y,0,y+h);
  cols.forEach((c,i)=>grad.addColorStop(i/(cols.length-1),c));
  return grad;
}
function disc(g,x,y,r,c){
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill();
}
function ink(g,text,x,y,size,color='#eef7f9',align='center',weight=600,width=W){
  g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
  g.font=weight+' '+size+'px Arial,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
  g.fillText(tr(text),x,y,width);
}
function bolt(g,x,y){
  disc(g,x,y,3.5,'#060b0e');disc(g,x,y-.4,2.8,finish(g,y-3,6,'#bcc8cb','#4e585d','#222932'));
  g.fillStyle='#222a2e';g.fillRect(x-1.7,y-.6,3.4,.85);
}
const dialAngle=f=>Math.PI*(.73+f*1.54);
function paintDial(g,q,speed){
  const {x,y,r}=q;
  g.save();g.translate(x,y);
  disc(g,0,2,r*1.13,'#080e11');
  disc(g,0,0,r*1.10,finish(g,-r,2*r,'#a1aeb4','#364049','#161e23','#5a6468'));
  disc(g,0,0,r*1.042,'#070c0e');
  const br=g.createRadialGradient(0,-r*.52,0,0,0,r);
  br.addColorStop(0,'#374752');br.addColorStop(.65,'#16232a');br.addColorStop(1,'#091015');disc(g,0,0,r*.99,br);
  g.scale(r,r);
  for(const [k,color] of [[.975,'#758786'],[.722,'#3a4a4e']]){
    g.strokeStyle=color;g.lineWidth=.012;g.beginPath();g.arc(0,0,k,dialAngle(0),dialAngle(1));g.stroke();
  }
  const div=speed?60:20;
  for(let i=0;i<=div;i++){
    const a=dialAngle(i/div),big=i%(speed?5:2)===0;
    const co=Math.cos(a),si=Math.sin(a),d=big?.78:.87;
    g.strokeStyle=speed&&i>50?'#ff846a':'#e6f2ee';g.lineWidth=big?.028:.012;
    g.beginPath();g.moveTo(co*d,si*d);g.lineTo(co*.94,si*.94);g.stroke();
    if(speed?i%10===0:i%4===0)ink(g,i*(speed?2:.5),co*.635,si*.635,speed?.163:.212);
  }
  ink(g,speed?'km/h':'MR   BC',0,-.29,speed?.144:.189,'#c6dfe0');
  if(!speed)ink(g,'kgf/cm²',0,.36,.168,'#a0c1ca');
  g.restore();
}
function paintDesk(){
  const g=panelPen, {left,right,yDash:y,ph,port,spd,bc,tims:m,lever:l}=LY;
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  // Glass highlights, edge tint, rubber gasket and painted steel pillars.
  const vg=g.createRadialGradient(W*.5,y*.55,y*.26,W*.5,y*.55,Math.max(W*.56,y*.7));
  vg.addColorStop(0,'#86c7d000');vg.addColorStop(.72,'#31525e14');vg.addColorStop(1,'#111c257d');
  g.fillStyle=vg;g.fillRect(0,0,W,y);
  for(const side of [1,-1]){
    g.save();if(side===-1){g.translate(W,0);g.scale(-1,1);}
    const a=(port?12:Math.max(18,left*.62));
    for(const [w,col] of [[a+6,'#070d11'],[a+3,'#657078'],[a,'#1c262c'],[a*.64,'#34434c'],[a*.34,'#151d21']]){
      g.beginPath();g.moveTo(0,0);g.lineTo(w*1.55,0);g.lineTo(w*.84,y);g.lineTo(0,y);g.fillStyle=col;g.fill();
    }
    g.restore();
  }
  g.fillStyle=finish(g,0,12,'#384750','#10171e','#02080b');g.fillRect(0,0,W,10);
  g.fillStyle=finish(g,y-9,16,'#0a1115','#3b494e','#0f161a');g.fillRect(0,y-7,W,18);
  g.fillStyle=finish(g,y,H-y,'#878d8a','#526061','#394448','#273137','#12191d');g.fillRect(0,y,W,H-y);
  for(let i=0;i<W*ph*.048;i++){
    g.fillStyle=i%2?'#ffffff10':'#00000011';g.fillRect(Math.random()*W,y+Math.random()*ph,1.1,.85);
  }
  enamel(g,left,y+4,l.x-left-4,ph-5,8,finish(g,y,ph,'#434e53','#263137','#192228'),'#869091');
  for(const px of [left+7,l.x-11])for(const py of [y+11,y+ph-8])bolt(g,px,py);
  // Powder coat and brushed, countersunk escutcheons are painted once.
  let rng=39043;
  for(let i=0;i<ph*(l.x-left)*.071;i++){
    rng=rng*16807%2147483647;const u=rng/2147483647;
    rng=rng*16807%2147483647;
    g.fillStyle=i%3?'#b7c9b80e':'#00070b2e';
    g.fillRect(left+6+u*(l.x-left-14),y+8+(ph-16)*rng/2147483647,1.3,.78);
  }
  for(const dial of port?[spd]:[spd,bc]){
    const {x,y,r}=dial;
    for(const a of [-1,1])for(const b of [-1,1])bolt(g,x+r*.836*a,y+r*.831*b);
  }
  paintDial(g,spd,true);
  if(!port)paintDial(g,bc,false);
  if(port){
    for(const [i,label] of ['MR','BC'].entries()){
      const py=bc.y+(i-.5)*18;
      ink(g,label,left+12,py,9,i?'#ffb281':'#a4e7ce','left');
      enamel(g,left+32,py-5,m.x-left-80,10,2,'#0b1519');
    }
  }
  enamel(g,m.x-5,m.y-5,m.w+10,m.h+10,6,finish(g,m.y,m.h,'#101617','#252e31','#6a7375'),'#11191d');
  enamel(g,m.x-2,m.y-2,m.w+4,m.h+4,4,'#070e11');
  if(!port){
    const x=CTRL.items[0].x,z=CTRL.items[2].x;
    enamel(g,x-14,y+ph*.108,z-x+28,18,2,'#13191c','#687177');
    ink(g,'E233 － 1742M',(x+z)/2,y+ph*.108+10,10,'#daecee');
    for(let k=0;k<4;k++)enamel(g,x-7,y+ph*.81+k*4,z-x+14,2.5,1,'#0b1215');
  }
  for(const q of CTRL.items){
    const {x,y,r,k}=q;disc(g,x,y+1,r+3.5,'#0008');
    disc(g,x,y,r+3,finish(g,y-r,r*2,'#c5cbca','#707878','#24292d','#a2adae'));
    disc(g,x,y,r+1.7,'#0a1012');
    ink(g,q.lab,x,y+r+10,port?9:Math.min(10,ph*.069),'#ebeeeb');
  }
  CAB.patina(g);
  // Hairline cleaning marks on the acrylic, cached with the dial plate.
  for(const {x,y,r} of port?[spd]:[spd,bc]){
    for(let k=0;k<23;k++){
      const angle=3.18+(k*1.38)%2.45;
      g.strokeStyle=k%3?'#d3d6c428':'#05111164';g.lineWidth=.39;
      g.beginPath();g.arc(x+.04*r,y+.08*r,r*(.67+.195*Math.sin(13*k)),angle,angle+.052+.018*(k%5));g.stroke();
    }
  }
  const {x,w,h}=l,ty=l.y,ax=x+w*.32;
  enamel(g,x-3,ty-6,w+6,h+11,8,finish(g,ty,h,'#526065','#263138','#171e23'),'#929c99');
  enamel(g,x,ty-3,w,h+5,6,'#111a20','#06090c');
  enamel(g,ax-6,ty+6,12,h-12,6,'#030608','#697477');
  // Years of vertical abrasion along the master handle slot.
  g.save();let seed=1451;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(const s of [-1,1]){
    for(let i=0;i<165;i++){
      const t=rand(),len=1+rand()*rand()*16,yy=ty+9+(h-33)*t;
      const xx=ax+s*(6+rand()**2*5);
      g.fillStyle=t>.47?(i%2?'#c4bb999e':'#afa28454'):'#9e988041';
      g.fillRect(xx,yy,.3+rand()*.75,len);
    }
  }
  g.restore();
  for(let n=-9;n<=5;n++){
    const yy=ty+10+(h-20)*(n+9)/14,c=n===-9?'#ff7062':n>0?'#74e3be':n===0?'#fff':'#d7dfe2';
    ink(g,LABEL(n),x+w-12,yy,Math.min(11,(h-20)/18),c);
    g.fillStyle=c;g.fillRect(ax+8,yy-1,5,1.5);
  }
}
function sweep(g,q,f,c){
  const {x,y,r}=q;g.save();g.translate(x,y);g.rotate(dialAngle(clamp(f,0,1)));
  g.scale(r,r);
  function pointer(colour){
    g.beginPath();g.moveTo(-.214,.046);g.lineTo(.28,.031);g.lineTo(.893,.01);g.lineTo(.893,-.011);
    g.lineTo(.28,-.029);g.lineTo(-.214,-.046);g.closePath();g.fillStyle=colour;g.fill();
  }
  g.save();g.translate(.023,.031);pointer('#070c10b3');g.restore();
  pointer(c);g.fillStyle='#fff5cbac';g.fillRect(.108,-.021,.55,.012);
  g.fillStyle='#575e61';g.fillRect(-.235,-.056,.128,.112);
  g.restore();disc(g,x+1,y+1,r*.131,'#030609a6');disc(g,x,y,r*.124,'#121715');
  disc(g,x,y,r*.09,finish(g,y-.09*r,r*.18,'#f0ede0','#9d9988','#544e42'));
  disc(g,x,y,r*.053,'#1d292b');disc(g,x-r*.019,y-r*.017,r*.022,'#cbcdc3');
}
function liveTims(g,q){
  const lg=L(),r=lg.stopS-pos,port=LY.port;
  g.save();g.translate(q.x,q.y);g.scale(q.w/240,q.h/(port?195:120));
  const h=port?195:120;
  g.fillStyle=finish(g,0,h,'#0c2430','#02121b','#0d1d27');g.fillRect(0,0,240,h);
  const atStop=state==='stopped',boarding=state==='boarding';
  const idx=boarding?leg:leg+1,st=STATIONS[idx];
  const cyan='#91e9e2',amber='#ffca78';
  g.fillStyle='#1c4750';g.fillRect(0,0,240,22);
  ink(g,'環海線',8,11,12,'#ddfff1','left');
  ink(g,'1742M',54,11,12,'#d9e4eb','left');
  ink(g,fmtClock(serviceTime(),true),231,11,15,'#fff','right');
  enamel(g,8,27,29,27,5,'#103733','#7cf6cc');
  ink(g,'HH',22.5,34,8,'#84eec8');ink(g,String(idx+1).padStart(2,'0'),22.5,45.5,13,'#fbffef');
  ink(g,st.name,45,41,21,'#fff','left',700,84);
  ink(g,boarding?txt('本站','現在駅'):atStop?'到着':'次駅',232,33,11,cyan,'right');
  ink(g,st.rom.toUpperCase(),232,48,11,'#c9dfe7','right',500,95);
  const p=clamp(1-r/lg.dist,0,1);
  g.fillStyle='#36515b';g.fillRect(10,59,220,2);
  g.fillStyle='#52d7ac';g.fillRect(10,59,220*p,2);
  for(let k=0;k<=10;k++)disc(g,10+22*k,60,k%5?.9:2.1,k*.1<=p?'#9deec5':'#829aa2');
  disc(g,10+220*p,60,3.4,amber);
  if(boarding){
    const isClosing=!doorOpen&&!doorsSecured();
    const ready=bseq.clear&&departureClear(leg);
    const text=ready?txt('出發進行','出発進行'):doorOpen?txt('車門開啟','ドア開'):isClosing?txt('關門中','閉扉中'):txt('車門關妥','戸閉確認');
    const tone=ready?cyan:amber;
    ink(g,text,9,74,12,tone,'left');
    for(let car=0;car<CAR_N;car++){
      const a=9+car*16;enamel(g,a,84,14,13,2,doorsSecured()?'#20594a':'#754927',tone);
      ink(g,car+1,a+7,90.5,10,'#fff');
    }
    ink(g,txt('下一站','次駅'),231,74,11,'#a3bec8','right');
    ink(g,lg.to.name,231,90,16,'#fff','right',700,85);
  }else{
    ink(g,'残り距離',9,73,11,'#a0b6c2','left');ink(g,atStop?txt('實際抵達','到着時刻'):'目標時刻',231,73,11,'#a0b6c2','right');
    ink(g,(r<20?r.toFixed(1):Math.round(r))+' m',8,90,20,r<0?'#ff886e':'#fff','left');
    ink(g,fmtClock(atStop?serviceTime():lg.arr+departureDelay,true),231,90,18,'#dff6ff','right');
  }
  if(port){
    const start=Math.min(leg,6);
    g.fillStyle='#4e8388';g.fillRect(28,128,184,3);
    for(let i=0;i<4;i++){
      const xx=28+i*61.3,st=STATIONS[i+start],next=i+start===idx;
      disc(g,xx,129,6,next?'#74f1c0':'#a7c4c3');
      disc(g,xx,129,3,'#0f1e2a');ink(g,st.name,xx,150,13,next?'#7ffbc9':'#d9e1e8');
    }
    const xx=28+61.3*(leg-start+clamp(1-r/lg.dist,0,1));
    ink(g,'▼',xx,116,14,'#ffcf6a');
  }
  const dy=h-11;
  g.fillStyle='#07161b';g.fillRect(0,dy-10,240,21);
  for(let n=-9;n<=5;n++){
    g.fillStyle=n===notch?(n<0?'#ffa045':'#68f6bc'):'#2d4653';g.fillRect(8+(n+9)*12,dy-4,10,8);
  }
  ink(g,LABEL(notch),230,dy,14,'#ffce80','right');
  g.restore();
}
let leverSmooth=null;
// A hooded glass annunciator sits on the ledge below the line of sight.
// Lamps are evaluated from simulated interlocks, not from the button state.
function annunciator(g,dim){
  const {x,y,w,h}=LY.indicators;
  const trip=atsTrip||notch===-9,fault=SHIFT.fault;
  const lights=[
    [txt('門閉','戸閉'),doorsSecured(),'#81f7be'],
    ['ATS',true,atsTrip?'#ff6b47':atsWarned&&pos<=L().limTo?'#ffca64':'#9de3ae'],
    [txt('煞車','制動'),bc>.22||notch<0,'#ffc268'],
    [txt('定速','定速'),CTRL.cruise,'#95dafa'],
    [fault?txt('故障','故障'):txt('緊急','非常'),fault||trip,'#ff6b47']
  ];
  g.save();g.translate(x,y);
  g.fillStyle=finish(g,0,h,'#b6c2b7','#536561','#293336','#141c1c');g.fillRect(0,0,w,h);
  enamel(g,2,2,w-4,h-4,3,'#0b1212','#29322e');
  const stride=(w-24)/lights.length;
  for(let i=0;i<lights.length;i++){
    const [label,on,tone]=lights[i],a=12+stride*i;
    enamel(g,a,4,stride-2,h-8,2,finish(g,4,h-8,'#22302f','#121b1b','#1b2928'),'#3a4240');
    if(on){
      g.fillStyle=tone+(dim?'52':'3c');g.fillRect(a+1,5,stride-4,h-10);
      g.fillStyle=tone;g.fillRect(a+4,h-7,stride-10,1.6);
    }
    ink(g,label,a+stride*.5-1,h*.5,Math.min(h*.416,11.7),on?tone:'#879694','center',700,stride-8);
  }
  for(const k of [7,w-7])bolt(g,k,h/2);
  g.restore();
}
function dialGlass(g,q,dim){
  const {x,y,r}=q;
  g.save();g.beginPath();g.arc(x,y,r*.969,0,Math.PI*2);g.clip();
  const offset=clamp(CAB.yaw,-1,1)*r*.6;
  const sky=g.createLinearGradient(x-.4*r+offset,y-r,x+.3*r+offset,y+.47*r);
  sky.addColorStop(0,dim?'#78c2e015':'#bdeaff44');
  sky.addColorStop(.43,'#c8dddc0c');sky.addColorStop(.45,'#ffffff14');sky.addColorStop(.49,'#c9f4ea00');
  sky.addColorStop(.89,'#01121c02');sky.addColorStop(1,'#17304111');
  g.fillStyle=sky;g.fillRect(x-r,y-r,r*2,r*2);
  // Window mullion reflections move with the driver's point of view.
  g.save();g.translate(x+offset,y);g.rotate(-.39);
  g.fillStyle=dim?'#99cce514':'#daeff529';
  g.fillRect(-.66*r,-.89*r,.51*r,.255*r);g.fillRect(-.11*r,-.89*r,.64*r,.255*r);
  g.restore();
  g.strokeStyle='#eeeeda5e';g.lineWidth=.77;g.beginPath();g.arc(x,y,.951*r,3.71,4.79);g.stroke();
  g.restore();
}
function writeDeskTexture(g,adaptation=Number(inTunnel()||TOD==='night')){
  const {left,right,yDash,port,spd:s,bc:b,tims:m,lever:l}=LY;
  g.save();g.drawImage(panelCanvas,0,0,W,H);
  const dim=TOD==='night'||inTunnel();
  if(adaptation||TOD==='dusk'){
    g.save();
    if(TOD==='dusk'){g.globalAlpha=1-adaptation;g.fillStyle='#cf581013';g.fillRect(0,yDash,W,H-yDash);}
    g.globalAlpha=adaptation;g.fillStyle='#02122660';g.fillRect(0,yDash,W,H-yDash);g.restore();
  }
  annunciator(g,dim);
  const kmh=v*3.6,limit=effLim(pos),over=kmh>limit+.5;
  g.strokeStyle='#fa775c';g.lineWidth=s.r*.049;g.beginPath();g.arc(s.x,s.y,s.r*.968,dialAngle(limit/120),dialAngle(1));g.stroke();
  // A luminous index on the speed ring marks the active limit.
  g.save();g.translate(s.x,s.y);g.rotate(dialAngle(limit/120));
  g.fillStyle=over?'#ff7250':'#ffda90';
  g.beginPath();g.moveTo(.82*s.r,0);g.lineTo(.982*s.r,-3.2);
  g.lineTo(.982*s.r,3.2);g.closePath();g.fill();g.restore();
  sweep(g,s,kmh/120,'#ff8a58');
  enamel(g,s.x-s.r*.41,s.y+s.r*.22,s.r*.82,s.r*.38,4,'#030e12','#354248');
  ink(g,Math.round(kmh),s.x,s.y+s.r*.416,s.r*.31,over?'#ff805c':'#aeffe1');
  if(!port){sweep(g,b,mr/10,'#f4f7ed');sweep(g,b,bc/10,'#ff805a');}
  else for(const [i,val] of [mr,bc].entries()){
    const py=b.y+(i-.5)*18;
    g.fillStyle=i?'#ffad6c':'#83e4be';g.fillRect(left+34,py-3,(m.x-left-84)*clamp(val/10,0,1),6);
    ink(g,val.toFixed(1),m.x-17,py,11,'#eff8fb','right');
  }
  dialGlass(g,s,dim);if(!port)dialGlass(g,b,dim);
  liveTims(g,m);
  for(const q of CTRL.items){
    const {k,x,y,r}=q,hit=CTRL.press[k]>0;
    const active={ack:CTRL.ackT>0,door:doorOpen,cruise:CTRL.cruise,horn:hornT>0,mic:CTRL.mic,head:CTRL.high,wiper:CTRL.wiper}[k];
    const colors={ack:['#ffd36f','#92601d'],door:['#78eaba','#10634f'],horn:['#fa7858','#942621'],cruise:['#86c8ed','#295571']};
    const col=colors[k]||['#657277','#242e33'];
    const label={ack:'確',door:doorOpen?'開':'閉',cruise:'定',horn:'笛',mic:'PA',head:active?'遠':'近',wiper:active?'入':'切'}[k];
    if(active){g.shadowColor=k==='mic'?'#ff594b':col[0];g.shadowBlur=7;}
    disc(g,x,y+(hit?1:0),r*(hit?.89:1),finish(g,y-r,2*r,col[0],col[1],col[1]));g.shadowBlur=0;
    ink(g,label,x,y+1,r*.86,'#fff');
    g.strokeStyle=hit?'#0d151977':'#f3fff68a';g.lineWidth=1.08;
    g.beginPath();g.arc(x,y,r*.88,Math.PI*1.13,Math.PI*1.68);g.stroke();
    if(active)disc(g,x,y-r+2.5,1.7,k==='mic'?'#ff4b3a':'#fcffe1');
  }
  const yy=l.y+10+(l.h-20)*(notch+9)/14;
  leverSmooth=leverSmooth==null||Math.abs(yy-leverSmooth)>90?yy:leverSmooth+.58*(yy-leverSmooth);
  const cy=leverSmooth,ax=l.x+l.w*.32;
  enamel(g,l.x+l.w-23,yy-7,22,14,3,notch<0?'#ff986b':notch===0?'#f8f8ea':'#66ecc0');
  ink(g,LABEL(notch),l.x+l.w-12,yy+.5,10,'#111920');
  g.restore();
}
function drawDesk(g){
  const {left,right,port}=LY,limit=effLim(pos),over=v*3.6>limit+.5;
  g.save(); CAB.glass(g);
  const y=LY.yTop+5, x=Math.max(left+12,port?25:32),c=comfort;
  const short=port||right-left<655,wide=short?147:170;
  enamel(g,x,y,wide,65,7,'#07171ff0','#778e91');
  const end=x+wide-9;
  ink(g,txt('時間','残り'),x+9,y+12,10,'#b5c7cf','left');
  ink(g,DEV.on&&DEV.inf?'∞':Math.max(0,bank)+'s',x+35,y+12,14,bank<=5?'#ff7156':'#fff','left');
  ink(g,txt('得分','得点'),end-42,y+12,10,'#c6d4da','right');
  ink(g,total,end,y+12,13,'#ffd68c','right',700,40);
  g.fillStyle='#3c5155';g.fillRect(x+9,y+23,wide-18,1);
  ink(g,'乗り心地',x+9,y+36,short?11:12,'#e0e9e9','left');
  ink(g,Math.floor(c)+'%',x+(short?99:116),y+36,short?14:16,comfortColor(c),'right',700);
  ink(g,txt('最低','最低'),end-12,y+31,8.5,'#b2c8cc');
  ink(g,Math.floor(comfMin),end-12,y+43,12,comfortColor(comfMin));
  const bar=wide-18;
  enamel(g,x+9,y+52,bar,5,2,'#384850');
  if(c>0)enamel(g,x+9,y+52,c*bar/100,5,2,comfortColor(c));
  for(const t of [.5,.8]){g.fillStyle='#102127';g.fillRect(x+8+bar*t,y+51,2,7);}
  const rx=right-(port?74:82);
  enamel(g,rx,y,62,41,6,'#0a151be6',over?'#ff6148':'#667c80');
  ink(g,'制限 km/h',rx+31,y+10,9,'#c9dcdf');ink(g,limit,rx+31,y+28,21,over?'#ff6b57':'#fff');
  const warn=state==='run'?nextRestr():null;
  if(warn||over||atsTrip){
    const d=warn?Math.max(0,Math.round(warn.s-pos)):0;
    const bw=Math.min(W-56,short?241:263), by=y+(short?71:1), hot=over||atsTrip||warn?.kmh===0;
    const bx=(W-bw)/2,rim=hot?'#ffac94':'#ffcd78';
    enamel(g,bx,by,bw,31,6,hot?'#76201cf5':'#10212af5',rim);
    if(over||atsTrip){
      ink(g,atsTrip?'ATS 作動　非常ブレーキ':'速度超過　減速してください',W/2,by+16,13,'#fff','center',700,bw-16);
    }else{
      const x=bx+9;
      ink(g,warn.name,x,by+14,12,rim,'left',700,74);
      ink(g,warn.sub,W/2,by+14,14,'#fff','center',700,68);
      ink(g,d+' m',bx+bw-10,by+14,14,rim,'right',700,64);
      // Distance still to run to the restriction. Each division is 100 m.
      const step=(bw-16)/8;
      for(let j=0;j<8;j++){
        g.fillStyle='#7c989d66';g.fillRect(x+j*step,by+25,step-3,2);
        g.fillStyle=rim;g.fillRect(x+j*step,by+25,(step-3)*clamp((warn.s-pos)/100-j,0,1),2);
      }
    }
  }
  if(!STORY.drawPA(g,y+(short?106:39))&&annT>0){
    const by=y+(short?106:39);
    enamel(g,W/2-110,by,220,22,5,'#06151dd6');
    ink(g,annTxt,W/2,by+11,12);
  }
  g.restore();
}
