// Keep the warm audio set small. Decompress announcements for the current and next leg only.
let volume=1,lastSound=-1,voiceData,voiceLeg=-1,duckUntil=0;
const beds={}, decoding=new Map();
const audioFile=async key=>{
  if(CLIPBUF[key])return CLIPBUF[key];
  if(decoding.has(key))return decoding.get(key);
  const task=(async()=>{
    let data;
    if(['roll','rain','doors','platform','coast'].includes(key)){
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
  for(const key of ['platform','roll','rain','coast']){
    audioFile(key).then(buf=>{
      if(!buf)return;
      const src=loopSrc(buf), level=gn(0), pan=hasPan()?ac.createStereoPanner():null;
      if(pan){pan.pan.value=key==='coast'?.5:key==='platform'?-.25:0;wire(src,level,pan,bus);}
      else wire(src,level,bus);
      beds[key]={src,level};
    });
  }
  ['doors','door','c_shuppatsu','hornE','hornA','al_atsp','al_atss','al_eb','c_ats'].forEach(audioFile);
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
  const src=ac.createBufferSource(), gain=gn(vol);
  src.buffer=buf;
  if(/^(dep|arr|app|door$|thanks)/.test(key)){
    wire(src,filt('highpass',230,.6),filt('lowpass',5800,.7),gain,master);
    gain.connect(revSend);
    duckUntil=Math.max(duckUntil,T+buf.duration);
  }else if(/^horn[AE]$/.test(key)){
    wire(src,filt('lowpass',inTunnel()?3700:6400,.65),gain,master);
    gain.connect(revSend);
  }else wire(src,gain,master);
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
    o.level.gain.setTargetAtTime(val,T,.38);
  };
  bed('roll',Math.sqrt(speed)*(closed?1.13:.76));
  if(beds.roll)beds.roll.src.playbackRate.setTargetAtTime(.65+.53*speed,T,.18);
  bed('rain',WX==='rain'&&!closed?.66:0);
  bed('coast',inSea(pos)||zone==='coast'||zone==='cape'?.37:0);
  bed('platform',stationNear()&&TOD!=='night'?(doorOpen?.45:.14)*(1-speed):0);
  bus.gain.setTargetAtTime(duckUntil>T?.28:.57,T,.09);
}
document.addEventListener('visibilitychange',()=>{
  last=0;acc=0;
  if(document.hidden){up(); if(ac)ac.suspend().catch(()=>{});}
  else if(ac&&volume)ac.resume().catch(()=>{});
});
