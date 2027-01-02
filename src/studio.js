// No network access. A take stays in memory until the performer presses Save.
(()=>{
  const $=id=>document.getElementById(id);
  const {lines,voices,chapters,checks}=REEL;
  const all=Object.values(lines),saved=new Set();
  const groups=[
    ['青嵐　發車確認',checks],
    ...chapters.map(ch=>[ch.stop+'　'+ch.tw,ch.cues]),
    ['駕駛員　指差確認',all.filter(c=>c.who==='driver')],
    ['車站與車內廣播',all.filter(c=>(c.who==='station'||c.who==='train')&&!checks.includes(c))]
  ];
  const group=$('group'),line=$('line'),player=$('listen'),record=$('record');
  let cue=checks[0],take,url,ac,stream,mic,timer,busy=false,leaving=false;
  const notify=(msg,err=false)=>{$('status').textContent=msg;$('status').classList.toggle('error',err);};
  function controls(){
    for(const id of ['group','line','prev','next','record','choose','backup','restore'])$(id).disabled=busy;
    $('save').disabled=busy||!take;
    $('remove').disabled=busy||!saved.has(cue.id);
    $('backup').disabled=busy||!saved.size;
    $('saved').textContent='已儲存 '+saved.size+' / '+all.length+' 句';
  }
  async function work(fn){
    if(busy)return;
    busy=true;controls();
    try{await fn();}
    catch(e){notify(e?.message||'無法完成，請檢查音檔格式與儲存空間。',true);}
    finally{busy=false;controls();}
  }
  function preview(blob){
    player.pause();
    if(url)URL.revokeObjectURL(url);
    player.hidden=!blob;
    if(blob)player.src=url=URL.createObjectURL(blob);
    else{url=null;player.removeAttribute('src');player.load();}
  }
  function options(index){
    const rows=groups[group.selectedIndex][1];
    line.replaceChildren(...rows.map((c,i)=>new Option((saved.has(c.id)?'✓　':'')+(i+1)+'　'+c.jp,c.id)));
    line.selectedIndex=index;
    cue=rows[index];
    $('length').textContent='上限 '+cue.seconds+' 秒';
    $('actor').textContent=cue.who==='guard'&&cue.picture?'ベテラン車掌 ／ 資深柴犬車掌':voices[cue.who].join(' ／ ');
    $('jp').textContent=cue.jp;$('tw').textContent=cue.tw;
    $('count').textContent=(index+1)+' / '+rows.length;
    $('still').src='assets/memory/'+(cue.picture||'desk')+'.webp?v=5.8';
  }
  async function load(index){
    take=null;options(index);
    const blob=await RECORDINGS.get(cue.id);
    preview(blob);
    notify(blob?'這句已有錄音，可試聽或重新錄製。':'這句尚未收錄。請按照上方日文台詞朗讀。');
  }
  function select(g,i){
    if(take&&!confirm('這句尚未儲存，要放棄這次錄音嗎？')){
      group.selectedIndex=groups.findIndex(([,rows])=>rows.includes(cue));line.value=cue.id;return;
    }
    group.selectedIndex=g;work(()=>load(i));
  }
  function turn(d){
    const n=line.length;
    select(group.selectedIndex,(line.selectedIndex+n+d)%n);
  }
  groups.forEach(([name])=>group.add(new Option(name)));
  group.onchange=()=>select(group.selectedIndex,0);
  line.onchange=()=>select(group.selectedIndex,line.selectedIndex);
  $('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
  function context(){
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume().catch(()=>{});
    return ac;
  }
  const fileLimit=2*1024*1024,packLimit=64*1024*1024;
  async function validate(blob,c){
    if(!blob.size||blob.size>fileLimit)throw Error(c.id+'　音檔是空的或超過 2 MB。');
    let audio;
    try{audio=await RECORDINGS.decode(context(),blob);}
    catch(e){throw Error(c.id+'　無法解碼。請改用這台裝置支援的 WAV、MP3 或 M4A 音檔。');}
    const d=audio.duration;
    if(!Number.isFinite(d)||d<.1||d>c.seconds+.005)throw Error(c.id+'　音檔長 '+d.toFixed(2)+' 秒，請控制在 0.1 至 '+c.seconds+' 秒之間。');
    return d;
  }
  async function accept(blob){
    const d=await validate(blob,cue);
    take=blob;preview(take);
    notify('長度 '+d.toFixed(2)+' 秒。試聽後按「儲存這句」套用到遊戲。');
  }
  function release(){
    clearTimeout(timer);
    stream?.getTracks().forEach(t=>t.stop());stream=null;
  }
  function stop(){
    if(mic?.state==='recording')mic.stop();
    release();record.disabled=true;
  }
  async function capture(){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('瀏覽器無法錄音，請選取已錄好的音檔。');
    player.pause();context();
    notify('正在等候麥克風權限…');
    try{
      try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}
      catch(e){throw Error('無法使用麥克風。請檢查權限，或從裝置選取音檔。');}
      if(document.hidden||leaving)return;
      mic=new MediaRecorder(stream);
      const parts=[];
      const data=await new Promise((ok,fail)=>{
        mic.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
        mic.onstop=()=>ok(new Blob(parts,{type:mic.mimeType||parts[0]?.type||'audio/mp4'}));
        mic.onerror=()=>fail(Error('錄音中斷，請重試。'));
        mic.start();record.disabled=false;record.textContent='■　停止錄音';
        record.classList.add('live');notify('錄音中，說完請按停止。');
        timer=setTimeout(stop,Math.max(100,cue.seconds*1000-130));
      });
      if(!leaving)await accept(data);
    }finally{
      release();mic=null;record.classList.remove('live');record.textContent='●　開始錄音';
    }
  }
  record.onclick=()=>mic?stop():work(capture);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){player.pause();if(mic)stop();}});
  window.addEventListener('pagehide',()=>{leaving=true;if(mic)stop();else release();});
  window.addEventListener('pageshow',()=>{leaving=false;});
  function browse(btn,input,action){
    $(btn).onclick=()=>{context();$(input).click();};
    $(input).onchange=e=>{
      const file=e.target.files[0];e.target.value='';
      if(file)work(()=>action(file));
    };
  }
  browse('choose','file',accept);
  $('save').onclick=()=>work(async()=>{
    if(!take||saved.has(cue.id)&&!confirm('要以這次錄音取代已儲存的版本嗎？'))return;
    await RECORDINGS.save([[cue.id,take]]);saved.add(cue.id);take=null;options(line.selectedIndex);
    notify('已儲存在這台裝置。回到遊戲即可聽到這句錄音。');
  });
  $('remove').onclick=()=>work(async()=>{
    if(!confirm('確定刪除這句的本機錄音嗎？'))return;
    await RECORDINGS.save([[cue.id,null]]);saved.delete(cue.id);
    await load(line.selectedIndex);
  });
  function encode(blob){
    return new Promise((ok,fail)=>{
      const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);
      reader.onerror=()=>fail(reader.error);reader.readAsDataURL(blob);
    });
  }
  $('backup').onclick=()=>work(async()=>{
    const clips=[];let size=0;
    for(const id of saved){
      const blob=await RECORDINGS.get(id);
      if(!blob)continue;
      size+=blob.size;
      if(size>47*1024*1024)throw Error('錄音包過大，請將較長的錄音改存為 MP3 或 M4A 再匯出。');
      clips.push([id,blob.type,await encode(blob)]);
    }
    const file=new Blob([JSON.stringify({format:'kankai-voices-v1',clips})],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='kankai-voices.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);notify('已建立錄音包，共 '+clips.length+' 句。');
  });
  browse('restore','pack',async file=>{
    if(file.size>packLimit)throw Error('錄音包超過 64 MB。');
    const pack=JSON.parse(await file.text()),updates=[],seen=new Set();
    const retired=new Set(['c_yokoku','c_seigen','hh1_9','hh1_10']);
    const bad=()=>{throw Error('錄音包有誤，未變更任何錄音。');};
    if(pack?.format!=='kankai-voices-v1'||!Array.isArray(pack.clips)||!pack.clips.length||pack.clips.length>all.length+retired.size)bad();
    for(const row of pack.clips){
      if(!Array.isArray(row)||row.length!==3)bad();
      const [id,type,data]=row;
      if(typeof id!=='string'||(!retired.has(id)&&!Object.prototype.hasOwnProperty.call(lines,id))||seen.has(id)||
        typeof type!=='string'||type.length>100||type&&!/^audio\//i.test(type)||typeof data!=='string'||data.length>2800000)bad();
      seen.add(id);
      if(retired.has(id))continue;
      const blob=new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type});
      await validate(blob,lines[id]);updates.push([id,blob]);
    }
    const skipped=seen.size-updates.length;
    if(!updates.length)throw Error('這份錄音包只有已改寫的舊台詞，無法套用到目前版本。');
    const notice=skipped?'將略過 '+skipped+' 句已改寫的舊台詞。':'';
    const count=updates.filter(([id])=>saved.has(id)).length;
    if(!confirm(notice+'匯入 '+updates.length+' 句，將取代 '+count+' 句已有的錄音。'+(take?'未儲存的試錄將捨棄。':'')+'確定匯入嗎？'))return;
    await RECORDINGS.save(updates);updates.forEach(([id])=>saved.add(id));
    await load(line.selectedIndex);notify('已匯入 '+updates.length+' 句。');
  });
  work(async()=>{
    options(0);
    for(const id of await RECORDINGS.list())if(lines[id])saved.add(id);
    await load(0);
  });
})();
