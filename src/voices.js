// The optional bundled clips are remasters of the original Japanese synthetic
// calls. Performances imported on this device always take precedence.
const VOICES=(()=>{
  const stock=new Set([
    'clock','platformcheck','doorscheck','sidecheck','door','thanks',
    ...'ats chui fumikiri heisoku jk jk_kaijo jk_yokoku jonai kaijo keiteki seigen85 shuppatsu teisha teishi yokoku85'.split(' ').map(k=>'c_'+k),
    ...REEL.stops.slice(1).flatMap((_,i)=>['dep'+i,'app'+i,'arr'+i])
  ]);
  const available=new Set(),loaded=new Map(),pending=new Map();
  let source,token=0,version=0,ready,enabled=lsGet('zl_builtin52',true);
  function refresh(){
    const key=++version;
    available.clear();loaded.clear();pending.clear();
    ready=RECORDINGS.list().then(ids=>{if(key===version)ids.forEach(k=>available.add(k));}).catch(()=>{});
  }
  refresh();
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
  const bundled=id=>enabled&&stock.has(id)&&!available.has(id);
  async function clip(id){
    if(available.has(id))return RECORDINGS.get(id);
    const res=await fetch('audio/ja/'+id+'.mp3?v=5.2');
    if(!res.ok)throw Error('Missing clip');
    return res.blob();
  }
  // One RMS envelope per guard take. No per-frame analysis or microphone.
  function envelope(buf){
    const data=buf.getChannelData(0),step=Math.round(buf.sampleRate/50);
    const frames=new Float32Array(Math.ceil(data.length/step)+1);
    let peak=.035;
    for(let i=0,j=0;i<data.length;i+=step,j++){
      let sum=0;
      for(let k=i;k<Math.min(i+step,data.length);k+=3)sum+=data[k]*data[k];
      frames[j]=Math.sqrt(sum*3/step);peak=Math.max(peak,frames[j]);
    }
    for(let i=0;i<frames.length;i++)frames[i]=Math.min(1,Math.max(0,frames[i]/peak-.035)*1.68);
    return frames;
  }
  async function take(id,stamp){
    await ready;
    if(stamp!==undefined&&stamp!==token)return;
    if(!ac||!available.has(id)&&!bundled(id))return;
    if(loaded.has(id))return loaded.get(id);
    if(pending.has(id))return pending.get(id);
    const key=version;
    const work=clip(id).then(blob=>RECORDINGS.decode(ac,blob)).then(buf=>{
      if(key!==version)return;
      const data={buf,lips:['guard','junior'].includes(REEL.lines[id].who)?envelope(buf):null};
      if(loaded.size>=14)loaded.delete(loaded.keys().next().value);
      loaded.set(id,data);return data;
    }).catch(()=>null).finally(()=>{if(key===version)pending.delete(id);});
    pending.set(id,work);
    return work;
  }
  const warm=new Set();
  let workers=0;
  async function worker(){
    workers++;
    while(warm.size){
      const id=warm.values().next().value;warm.delete(id);
      await take(id);
    }
    workers--;
  }
  function prepare(rows){
    if(!volume||!levels.voice)return;
    for(const c of rows)if(c)warm.add(c.id);
    while(workers<2&&warm.size)worker();
  }
  function stop(){
    token++;duckUntil=0;
    if(!source)return;
    const {s,g}=source,now=ac.currentTime;
    source=null;
    g.gain.cancelScheduledValues(now);
    g.gain.setTargetAtTime(0,now,.007);s.stop(now+.035);
  }
  // A small, filtered early reflection places a voice in the carriage
  // or under the canopy. Keep the driver's safety calls close and dry.
  function reflection(g,who){
    if(who==='driver'||!ac.createDelay)return;
    const canopy=who==='station'||who==='guard';
    const tap=ac.createDelay(.06),wall=ac.createBiquadFilter();
    tap.delayTime.value=canopy?.027:.012;
    wall.type='lowpass';wall.frequency.value=canopy?3100:4100;wall.Q.value=.55;
    wire(g,tap,wall,gn(canopy?.097:.061),master);
  }
  function say(id,level=.91){
    stop();
    if(!id||!ac||!volume||!levels.voice)return;
    const stamp=token,t0=ac.currentTime;
    take(id,stamp).then(data=>{
      if(!data||stamp!==token||!levels.voice||!volume)return;
      const {buf,lips}=data,now=ac.currentTime;
      // A slow connection must never carry a call into the next cue.
      if(now-t0>Math.min(1,Math.max(.28,REEL.lines[id].seconds-buf.duration+.09)))return;
      const s=ac.createBufferSource(),g=gn(0);s.buffer=buf;
      wire(s,g,master);
      if(bundled(id)&&id!=='door')reflection(g,REEL.lines[id].who);
      g.gain.setTargetAtTime(level*levels.voice,now,.006);
      duckUntil=now+buf.duration;
      source={s,g,lips,start:now};
      s.onended=()=>{if(source?.s===s)source=null;s.disconnect();g.disconnect();};s.start();
    });
  }
  function mouth(){
    const a=source?.lips;if(!a)return 0;
    const t=(ac.currentTime-source.start)*50,i=Math.floor(t);
    if(i<0||i>=a.length-1)return 0;
    const lo=.52*a[i]+.24*((a[i-1]||0)+a[i+1]);
    const hi=.52*a[i+1]+.24*(a[i]+(a[i+2]||0));
    return lo+(hi-lo)*(t-i);
  }
  function toggle(){
    enabled=!enabled;lsSet('zl_builtin52',enabled);
    stop();warm.clear();
  }
  return {say,stop,prepare,mouth,prime:(...ids)=>prepare(ids.map(id=>REEL.lines[id])),toggle,bundled,get enabled(){return enabled;}};
})();
