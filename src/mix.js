// Alarms and horns are kept separate from the optional recorded performances.
let volume=1,lastSound=-1,signalData,duckUntil=0;
const levels=Object.assign({voice:1,train:1,ambient:1},lsGet('zl_levels',{}));
const beds={}, decoding=new Map();
const vehicleBeds=new Set(['roll','blower','motor','brake','span']);
const loops=['platform','roll','rain','coast','blower','motor','brake','span','city'];
const checks=['clock','platformcheck','doorscheck','sidecheck'];
const effects=new Set([...loops,'relay','doors','passby','release','switch','dooropen']);
const audioFile=async key=>{
  if(CLIPBUF[key])return CLIPBUF[key];
  if(decoding.has(key))return decoding.get(key);
  const task=(async()=>{
    let data;
    if(effects.has(key)){
      data=await (await fetch('audio/'+key+'.mp3')).arrayBuffer();
    }else{
      const j=await signalData;
      if(!j[key])return;
      const raw=atob(j[key]), buf=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);
      data=buf.buffer;
    }
    return CLIPBUF[key]=await new Promise((ok,fail)=>ac.decodeAudioData(data,ok,fail));
  })().catch(()=>null).finally(()=>decoding.delete(key));
  decoding.set(key,task);
  return task;
};
function loadClips(){
  if(signalData)return;
  signalData=fetch('audio/signals.json').then(r=>r.json()).catch(()=>({}));
  // Keep prefetch and decoding from peaking together on the first tap.
  // Requested sounds may still start immediately via audioFile's shared job.
  const warm=['relay','doors','platform',
    ...loops.slice(1),'release','switch','passby','dooropen','hornE','hornA','al_atsp','al_atss','al_eb'];
  async function worker(){
    while(warm.length){
      const key=warm.shift(),buf=await audioFile(key);
      if(!buf||!loops.includes(key))continue;
      const src=loopSrc(buf),level=gn(0),pan=hasPan()?ac.createStereoPanner():null;
      const train=vehicleBeds.has(key),tone=filt('lowpass',train?8400:3700,.56);
      const out=train?bus:master;
      if(pan)wire(src,tone,level,pan,out);else wire(src,tone,level,out);
      beds[key]={src,level,pan,tone};
    }
  }
  for(let i=0;i<(Q_LOW?2:5);i++)worker();
}
function playClip(key,vol=.9,queue=false){
  if(REEL.lines[key]){
    if(checks.includes(key)||key==='door')STORY.check(key);
    else if(!(STORY.active&&(/^arr/.test(key)||key==='thanks')))STORY.announce(key,vol);
    return 0;
  }
  if(!ac||!volume)return 0;
  if(!signalData)loadClips();
  const buf=CLIPBUF[key], startLeg=leg;
  if(!buf){
    audioFile(key).then(b=>{if(b&&startLeg===leg&&(!checks.includes(key)||state==='boarding'))playClip(key,vol,queue);});
    return 0;
  }
  const now=ac.currentTime, T=queue?Math.max(now,clipBusy):now;
  const src=ac.createBufferSource(),gain=gn(vol);
  src.buffer=buf;
  if(/^horn[AE]$/.test(key)){
    wire(src,filt('lowpass',inTunnel()?3700:6400,.65),gain,master);
    gain.connect(revSend);
  }else if(key==='relay'||key==='doors'||key==='dooropen'){
    if(hasPan()){
      const p=ac.createStereoPanner();p.pan.value=camMode==='platform'?.09:-.49;
      wire(src,gain,p,bus);
    }else wire(src,gain,bus);
  }
  else wire(src,gain,master);
  src.start(T);
  if(queue)clipBusy=T+buf.duration+.16;
  return T-now+buf.duration;
}
function mixScene(){
  const T=ac.currentTime;
  if(state==='over'||state==='done'){
    // Match the cached gain to the fade so a retry at the same speed
    // reopens every loop, including constant-speed cab ventilation.
    for(const o of Object.values(beds))if(o.target!==0){
      o.target=0;
      o.level.gain.setTargetAtTime(0,T,.28);
    }
    return;
  }
  const closed=inTunnel(),speed=clamp(v/25,0,1),zone=THEME.zoneAt(pos)?.kind;
  const platform=stationNear(),outside=camMode==='platform',open=outside||doorOpen;
  // Sound from outside is muffled through the cab glass. A roof or concrete
  // overpass returns a shorter, darker echo than the long tunnel.
  const bridge=onBridge(pos),under=nearBridge(pos),power=state==='run'?Math.max(0,notch)/5:0;
  const brake=clamp(bc/3.5,0,1),regen=notch<0&&notch>-9?brake*smooth((v-1)/6):0;
  const turn=Math.sin(CAB.yaw),coast=inSea(pos)||zone==='coast'||zone==='cape';
  const headroom=duckUntil>T?.32:1;
  function bed(k,val,rate,hz,pan=0){
    const o=beds[k];if(!o)return;
    const g=vehicleBeds.has(k)?val:val*levels.ambient*headroom;
    if(g===0&&o.target===0)return;
    // Avoid redundant AudioParam events on long glides and station holds.
    if(g>0&&Math.abs(o.target-g)<.0008&&Math.abs(o.rate-rate)<.002&&
        Math.abs(o.hz-hz)<12&&Math.abs(o.side-pan)<.009)return;
    o.rate=rate;o.hz=hz;o.side=pan;
    o.target=g;
    o.level.gain.setTargetAtTime(g,T,k==='brake'?.083:k==='motor'?.119:.27);
    if(!g)return;
    o.src.playbackRate.setTargetAtTime(rate,T,.127);
    o.tone.frequency.setTargetAtTime(hz,T,.16);
    if(o.pan)o.pan.pan.setTargetAtTime(clamp(pan,-1,1),T,.18);
  }
  const running=smooth(v/2.2), traction=Math.max(power,.53*regen);
  const portal=smooth((Math.min(pos-tunnelBounds[0],tunnelBounds[1]-pos)+18)/30);
  const seaSpan=inSea(pos),girder=onBridge(pos)&&!seaSpan;
  const spanRate=seaSpan?1.12:girder?.83:closed?.92:1;
  bed('blower',outside?.032:.072+.023*(1-speed),comp?1.074:1,3400,.08);
  bed('motor',(.047+.47*traction)*running,.54+.96*Math.pow(speed,.75),1250+2600*traction,-turn*.14);
  bed('brake',brake*running*(.15+.305*(1-speed)+.24*(notch===-9)),.82+.36*speed,closed?5200:7300,.13);
  bed('roll',Math.sqrt(speed)*((bridge?.57:.72)+.24*portal),.59+.68*speed,(under?4300:6400)-3100*portal);
  bed('span',Math.sqrt(speed)*(bridge?(girder?.92:.78):under?.31:.46*portal),(.64+.74*speed)*spanRate,seaSpan?3960:girder?2490:1810);
  bed('rain',WX==='rain'&&!closed?(open?.51:.32)+speed*.074:0,1+.077*speed,open?8600:4700,turn*.27);
  bed('coast',coast?.205:0,1,open?6600:3200,.65-.31*turn);
  bed('city',!zone&&!coast&&!closed?(open?.33:.145)*(1-.56*speed)*(TOD==='night'?.54:1):0,1,open?6700:2000,-.3-.38*turn);
  bed('platform',platform?(open?.281:.086)*(1-speed)*(RUSH?1.57:TOD==='night'?.55:1):0,1,open?7800:2450,-.52-.27*turn);
  soundscape(T);
  bus.gain.setTargetAtTime((duckUntil>T?.26:.58)*levels.train,T,.09);
}
document.addEventListener('visibilitychange',()=>{
  last=0;acc=0;
  if(document.hidden){up(); if(ac)ac.suspend().catch(()=>{});}
  else if(ac&&volume&&!SHIFT.paused&&!STORY.paused)ac.resume().catch(()=>{});
});
// Motion-linked one-shots. Track and ventilation beds do not change pitch
// on the same curve as the passing train or the valve.
let previousS=0,pressurePeak=0,lastVent=-9,whoosh=false,tailAir=false;
function pressureWave(){
  if(!oncoming.active||state!=='run')return 0;
  const d=pos-oncoming.head;
  const nose=Math.exp(-Math.abs(d)/3.6),tail=Math.exp(-Math.abs(d-TRAIN_LEN)/4.65);
  const speed=v+(oncoming.type==='exp'?24:17);
  return (nose-.67*tail)*clamp(speed/45,.32,1.14);
}
function oneShot(id,level,rate,pan,offset){
  if(!ac||!CLIPBUF[id]||!volume)return;
  const source=ac.createBufferSource(),g=gn(level);
  source.buffer=CLIPBUF[id];source.playbackRate.value=rate;
  if(hasPan()){
    const p=ac.createStereoPanner();p.pan.value=pan;wire(source,g,p,bus);
  }else wire(source,g,bus);
  source.start(ac.currentTime,offset||0);
}
function soundscape(T){
  const relative=Math.sin(CAB.yaw);
  if(A.parP)A.parP.pan.setTargetAtTime(.73-.22*relative,T,.165);
  if(state==='run'){
    if(bc>pressurePeak)pressurePeak=bc;
    if(pressurePeak-bc>.6&&T-lastVent>1.7){
      oneShot('release',.16+.085*pressurePeak,1.07-.056*pressurePeak,-.3,.08);
      pressurePeak=bc;lastVent=T;
    }
    const passRate=clamp((v+(oncoming.type==='exp'?24:17))/35,.85,1.42);
    if(!whoosh&&oncoming.active&&(oncoming.head-pos)/(v+(oncoming.type==='exp'?24:17))<2.35/passRate){
      whoosh=true;oneShot('passby',.79,passRate,.78-.23*relative,.83);
    }
    // Schedule the next wheel pair only as each bogie actually passes the
    // driver's ear. An emergency stop changes the length of the pass.
    if(oncoming.active&&oncoming.passed){
      if(!tailAir&&pos-oncoming.head>=TRAIN_LEN-1){
        tailAir=true;
        burst(284,'bandpass',.33,.055+.046*clamp(v/24,0,1),0,.88);
        thunk(.042,.064);
      }
      const gap=pos-oncoming.head,relativeSpeed=v+(oncoming.type==='exp'?24:17);
      while(oncoming.axle<AXLES.length&&AXLES[oncoming.axle].d<=gap){
        const ax=AXLES[oncoming.axle++];
        if(gap-ax.d<2.7)clackAt(T,.067+.032*clamp(relativeSpeed/45,0,1),1,.74-.18*relative);
      }
    }
    if(pos-previousS<6&&pos>previousS&&v>1.4){
      for(const s of [L().startS+91,L().startS+145,L().stopS-233]){
        if(previousS<s&&pos>=s)oneShot('switch',.27+.3*clamp(v/25,0,1),clamp(.57+v/30,.69,1.48),-.1,.34);
      }
    }
  }else{whoosh=tailAir=false;pressurePeak=bc;}
  previousS=pos;
}
