// Keep the warm audio set small. Decompress announcements for the current and next leg only.
let volume=1,lastSound=-1,voiceData,voiceLeg=-1,duckUntil=0;
const levels=Object.assign({voice:1,train:1,ambient:1},lsGet('zl_levels',{}));
const beds={}, decoding=new Map();
const audioFile=async key=>{
  if(CLIPBUF[key])return CLIPBUF[key];
  if(decoding.has(key))return decoding.get(key);
  const task=(async()=>{
    let data;
    if(['roll','rain','doors','platform','coast','blower','passby','release','switch'].includes(key)){
      data=await (await fetch('audio/'+key+'.mp3')).arrayBuffer();
    }else{
      const j=await voiceData;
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
  if(voiceData)return;
  voiceData=fetch('audio/voice.json').then(r=>r.json()).catch(()=>({}));
  for(const key of ['platform','roll','rain','coast','blower']){
    audioFile(key).then(buf=>{
      if(!buf)return;
      const src=loopSrc(buf), level=gn(0), pan=hasPan()?ac.createStereoPanner():null;
      if(pan){pan.pan.value=key==='coast'?.5:key==='platform'?-.25:0;wire(src,level,pan,['roll','blower'].includes(key)?bus:master);}
      else wire(src,level,['roll','blower'].includes(key)?bus:master);
      beds[key]={src,level,pan};
    });
  }
  ['release','switch','passby','doors','door','c_shuppatsu','hornE','hornA','al_atsp','al_atss','al_eb','c_ats'].forEach(audioFile);
  voiceData.then(async j=>{
    for(const key of Object.keys(j)){
      if(!/^(dep|arr|app)\d/.test(key)){
        await audioFile(key);
        await new Promise(r=>setTimeout(r,35));
      }
    }
  });
}
function playClip(key,vol=.9,queue=false){
  if(!ac||!volume)return 0;
  if(!voiceData)loadClips();
  const buf=CLIPBUF[key], startLeg=leg;
  if(!buf){
    audioFile(key).then(b=>{if(b&&startLeg===leg)playClip(key,vol,queue);});
    return 0;
  }
  const now=ac.currentTime, T=queue?Math.max(now,clipBusy):now;
  const announcement=/^(dep|arr|app|door$|thanks|plat$|c_)/.test(key);
  const src=ac.createBufferSource(), gain=gn(vol*(announcement?levels.voice:1));
  src.buffer=buf;
  if(/^(dep|arr|app|door$|thanks)/.test(key)){
    wire(src,filt('highpass',230,.6),filt('lowpass',5800,.7),gain,master);
    gain.connect(revSend);
    duckUntil=Math.max(duckUntil,T+buf.duration);
  }else if(/^horn[AE]$/.test(key)){
    wire(src,filt('lowpass',inTunnel()?3700:6400,.65),gain,master);
    gain.connect(revSend);
  }else if(key==='doors')wire(src,gain,bus);
  else wire(src,gain,master);
  src.start(T);
  if(queue)clipBusy=T+buf.duration+.16;
  return T-now+buf.duration;
}
function mixScene(){
  const T=ac.currentTime;
  if((state==='over'||state==='done')&&beds.roll){
    for(const o of Object.values(beds))o.level.gain.setTargetAtTime(0,T,.28);
    return;
  }
  if(voiceData&&voiceLeg!==leg){
    voiceLeg=leg;
    for(const prefix of ['dep','arr','app']){
      for(let k=0;k<LEGS.length;k++){
        if(k===leg||k===leg+1)audioFile(prefix+k);
        else delete CLIPBUF[prefix+k];
      }
    }
  }
  const closed=inTunnel(),speed=clamp(v/24,0,1);
  const zone=THEME.zoneAt(pos)?.kind;
  const bed=(k,val)=>{
    const o=beds[k];if(!o)return;
    o.level.gain.setTargetAtTime(val*(k==='roll'||k==='blower'?1:levels.ambient*(duckUntil>T?.25:.54)),T,.38);
  };
  bed('blower',.082+.037*(1-speed));
  soundscape(T);
  bed('roll',Math.sqrt(speed)*(closed?1.13:.76));
  if(beds.roll)beds.roll.src.playbackRate.setTargetAtTime(.65+.53*speed,T,.18);
  bed('rain',WX==='rain'&&!closed?.66:0);
  bed('coast',inSea(pos)||zone==='coast'||zone==='cape'?.37:0);
  bed('platform',stationNear()&&TOD!=='night'?(doorOpen?.45:.14)*(1-speed):0);
  bus.gain.setTargetAtTime((duckUntil>T?.26:.58)*levels.train,T,.09);
}
document.addEventListener('visibilitychange',()=>{
  last=0;acc=0;
  if(document.hidden){up(); if(ac)ac.suspend().catch(()=>{});}
  else if(ac&&volume&&!SHIFT.paused)ac.resume().catch(()=>{});
});
// Motion-linked one-shots. Track and ventilation beds do not change pitch
// on the same curve as the passing train or the valve.
let previousS=0,pressurePeak=0,lastVent=-9,whoosh=false;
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
  if(beds.coast?.pan)beds.coast.pan.pan.setTargetAtTime(.65-.31*relative,T,.21);
  if(beds.platform?.pan)beds.platform.pan.pan.setTargetAtTime(-.52-.27*relative,T,.2);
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
    if(pos-previousS<6&&pos>previousS&&v>1.4){
      for(const s of [L().startS+91,L().startS+145,L().stopS-233]){
        if(previousS<s&&pos>=s)oneShot('switch',.27+.3*clamp(v/25,0,1),clamp(.57+v/30,.69,1.48),-.1,.34);
      }
    }
  }else{whoosh=false;pressurePeak=bc;}
  previousS=pos;
}
