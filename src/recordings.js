// Keep performances on the device. No network writes and no synthesized fallback.
const RECORDINGS=(()=>{
  let db;
  function connect(){
    return db||(db=new Promise((ok,fail)=>{
      const req=indexedDB.open('kankai-voices-v1',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('takes');
      req.onsuccess=()=>ok(req.result);
      req.onerror=()=>fail(req.error);
    }));
  }
  async function store(operation,write=false){
    const conn=await connect();
    return new Promise((ok,fail)=>{
      const tx=conn.transaction('takes',write?'readwrite':'readonly');
      const req=operation(tx.objectStore('takes'));
      tx.oncomplete=()=>ok(req?.result);
      tx.onabort=()=>fail(tx.error);
    });
  }
  async function save(items){
    // WebKit can reject Blob/File in IndexedDB, particularly in private
    // browsing. Finish reading the audio before opening the transaction.
    const data=[];
    for(const [id,audio] of items)data.push([id,audio?{type:audio.type,buffer:await audio.arrayBuffer()}:null]);
    return store(table=>{for(const [id,audio] of data)audio?table.put(audio,id):table.delete(id);},true);
  }
  async function get(id){
    const row=await store(t=>t.get(id));
    return row?.buffer?new Blob([row.buffer],{type:row.type}):row;
  }
  const list=()=>store(t=>t.getAllKeys());
  const decode=(context,blob)=>blob.arrayBuffer().then(buf=>new Promise((ok,fail)=>context.decodeAudioData(buf,ok,fail)));
  return {save,get,list,decode};
})();
