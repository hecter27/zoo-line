const VOICES=(()=>{
  const available=new Set(),loaded=new Map(),pending=new Map();
  let source,token=0;
  let version=0,ready;
  function refresh(){
    const key=++version;
    available.clear();loaded.clear();pending.clear();
    ready=RECORDINGS.list().then(ids=>{if(key===version)ids.forEach(k=>available.add(k));}).catch(()=>{});
  }
  refresh();
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
  async function take(id){
    await ready;
    if(!ac||!available.has(id))return;
    if(loaded.has(id))return loaded.get(id);
    if(pending.has(id))return pending.get(id);
    const key=version;
    const work=RECORDINGS.get(id).then(blob=>RECORDINGS.decode(ac,blob)).then(decoded=>{
      if(key!==version)return;
      if(loaded.size>=12)loaded.delete(loaded.keys().next().value);
      loaded.set(id,decoded);return decoded;
    }).catch(()=>null).finally(()=>{if(key===version)pending.delete(id);});
    pending.set(id,work);
    return work;
  }
  function stop(){
    token++;duckUntil=0;
    if(source){source.onended=null;source.stop();source.disconnect();source=null;}
  }
  function say(id,level=.91){
    stop();
    if(!id||!ac||!volume||!levels.voice)return;
    const stamp=token;
    take(id).then(buf=>{
      if(!buf||stamp!==token)return;
      const s=ac.createBufferSource();s.buffer=buf;
      wire(s,gn(level*levels.voice),master);
      duckUntil=ac.currentTime+buf.duration;
      source=s;s.onended=()=>{if(source===s)source=null;s.disconnect();};s.start();
    });
  }
  return {say,stop,prepare:lines=>lines.forEach(cue=>take(cue.id))};
})();
