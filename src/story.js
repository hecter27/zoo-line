// Stories have their own clock. Only the slide prologue and album freeze
// simulation. At a stop the real door queues keep moving underneath.
const STORY=(()=>{
  const {chapters,voices,checks}=REEL,$=id=>document.getElementById(id);
  const art=key=>'assets/memory/'+key+'.webp?v=5.8';
  const num=k=>String(k+1).padStart(2,'0');
  const history=new Set(lsGet('zl_album50',[0]));
  const screen=$('memory50'),album=$('album50'),pic=$('still50'),bar=$('sub50');
  const tag=$('tag50'),line=$('line52'),mark=$('mark50');
  const words=c=>txt(c.tw,c.jp);
  const owner=c=>c.who==='guard'&&(active||c.picture)?txt('資深柴犬車掌','ベテラン車掌'):txt(voices[c.who][1],voices[c.who][0]);
  const fromMenu=$('intro'),go=fromMenu.querySelector('.go');
  let active=false,free=false,current=null,show=null,lastTick=0,arrival=-1;
  let checkLeft=0,checkId=null,average=[],announcement=null,remaining=0;
  const total=rows=>rows.reduce((s,c)=>s+c.seconds,0);
  const opening=chapters[0].cues.slice(0,8),greet=chapters[0].cues.slice(8);
  const greetLength=total(greet);
  const cached=new Map();
  function preload(key){
    if(!key||cached.has(key))return;
    const im=new Image();im.decoding='async';im.src=art(key);cached.set(key,im);
    if(cached.size>4)cached.delete(cached.keys().next().value);
  }
  function clear(){
    if(current)VOICES.stop();
    current=null;bar.hidden=true;pic.hidden=true;screen.hidden=true;
    checkLeft=0;checkId=null;
  }
  function render(c,k,style){
    if(!c){clear();return;}
    if(c===current)return;
    announcement=null;current=c;screen.hidden=bar.hidden=false;
    screen.className=style;
    const ch=chapters[k];
    // Keep short clauses together without duplicating text for screen
    // readers. Long clauses remain breakable on narrow phone screens.
    const parts=words(c).match(/[^、。，！？]+[、。，！？]*/gu)||[words(c)];
    line.replaceChildren(...parts.map(part=>{
      const span=document.createElement('span');span.textContent=part;return span;
    }));
    bar.dataset.who=c.who;
    tag.textContent=owner(c);
    const key=c.picture;
    pic.hidden=!key||style==='live'||style==='call';
    if(!pic.hidden){
      if(pic.dataset.key!==key){pic.src=art(key);pic.dataset.key=key;}
      pic.alt=words(ch);
    }
    mark.textContent='HH '+num(k)+'　'+ch.stop+'　 /　'+(style==='call'?txt('發車確認','出発確認'):txt(ch.tw,ch.jp));
    if(key==='handover')mark.textContent=txt('青嵐站　 /　師徒交接','青嵐駅　 /　引き継ぎ');
    if(style==='full'&&k===0){
      const labels={handover:['今日・師徒交接','今日・引き継ぎ'],flood:['八十年前','八十年前'],rope:['八十年前','八十年前'],rescue:['八十年前','八十年前'],tracks:['鋪設鐵路','線路の敷設'],group:['環海線通車','環海線開通'],rookie:['四十年前','四十年前'],desk:['今日・最後一次勤務','今日・最後の乗務']};
      mark.textContent=txt('環海線的記憶','環海線の記憶')+'　 /　'+txt(...labels[key]);
    }
    VOICES.say(c.id);
  }
  function playAt(rows,t,k,style){
    for(let i=0;i<rows.length;i++){
      const c=rows[i];
      if(t<c.seconds-(i===rows.length-1?0:1e-7)){
        if(c!==current){
          render(c,k,typeof style==='function'?style(i):style);
          if(style!=='live')preload(rows[i+1]?.picture);
        }
        return i;
      }
      t-=c.seconds;
    }
    clear();return -1;
  }
  function unlock(k){if(!history.has(k)){history.add(k);lsSet('zl_album50',[...history]);}}
  function bed(next){
    for(const key of ['rain','coast','platform']){
      const b=beds[key];
      if(b&&b.story!==next){
        b.story=next;b.level.gain.setTargetAtTime(key===next?.22*levels.ambient:0,ac.currentTime,.32);
      }
    }

  }
  function screenPlay(k,rows,done,isAlbum=false){
    VOICES.prepare(rows);lastTick=0;
    show={k,rows,done,isAlbum,t:0,length:total(rows),paused:false,index:-1};
    updateReader(0);
    $('page50').hidden=false;
    $('exit50').textContent=isAlbum?txt('回到相簿','アルバムへ'):txt('跳過序章','序章をスキップ');
    $('hold50').textContent=txt('暫停','一時停止');
    $('progress50').style.transform='scaleX(0)';
    playAt(rows,0,k,'full');
  }
  function updateReader(index){
    if(!show||index===show.index)return;
    show.index=index;
    $('count52').textContent=num(index)+' / '+String(show.rows.length).padStart(2,'0');
    $('back52').disabled=index===0;
    $('next52').disabled=index===show.rows.length-1;
  }
  // Seeking is available only while simulation is frozen. Never advance
  // the dispatch animation, door timers or the live stopping sequence.
  function seek(delta){
    const q=show;if(!q)return;
    const i=q.index+delta;
    if(i<0||i>=q.rows.length)return;
    q.t=total(q.rows.slice(0,i));lastTick=0;
    render(q.rows[i],q.k,'full');
    preload(q.rows[i+1]?.picture);updateReader(i);
    $('progress50').style.transform='scaleX('+q.t/q.length+')';
  }
  function stopScreen(){
    if(!show)return;
    const cb=show.done;show=null;lastTick=0;
    clear();bed('');$('page50').hidden=true;last=0;acc=0;
    if(ac&&volume&&!document.hidden&&ac.state==='suspended')ac.resume().catch(()=>{});
    cb();
  }
  function tick(now){
    const q=show;
    if(!q)return;
    if(!q.paused){
      if(lastTick&&now-lastTick<32)return;
      q.t+=lastTick?Math.min(.2,(now-lastTick)*.001):0;
      if(q.t>=q.length){stopScreen();return;}
      const i=playAt(q.rows,q.t,q.k,'full');
      updateReader(i);
      bed(!q.k&&i<4?'rain':!q.k&&i<6||q.k===9?'coast':'platform');
      $('progress50').style.transform='scaleX('+q.t/q.length+')';
    }
    lastTick=now;
  }
  function hold(){
    if(!show)return;
    show.paused=!show.paused;lastTick=0;
    $('hold50').textContent=show.paused?txt('繼續','再生'):txt('暫停','一時停止');
    if(ac)(show.paused?ac.suspend():ac.resume()).catch(()=>{});
  }
  function book(){
    album.hidden=false;fromMenu.style.display='none';
    const grid=$('chapters50');grid.replaceChildren();
    $('albumTitle').textContent=txt('回憶相簿','思い出アルバム');
    $('bookHelp').textContent=txt('選擇已抵達的車站，回顧沿途的故事。','到着した駅を選んで、旅の思い出を振り返れます。');
    chapters.forEach(ch=>{
      const k=ch.k,b=document.createElement('button');
      b.disabled=!history.has(k);
      b.innerHTML='<span>HH '+num(k)+'　'+ch.stop+'</span><strong>'+(b.disabled?txt('尚未抵達','未到着'):txt(ch.tw,ch.jp))+'</strong>';
      if(!b.disabled)b.style.backgroundImage='linear-gradient(0deg,#041715 0%,#07141410 95%),url('+art(ch.cover)+')';
      b.onclick=()=>{
        audioInit();album.hidden=true;
        screenPlay(k,ch.cues,()=>{album.hidden=false;b.focus();},true);
      };
      grid.appendChild(b);
    });
    $('return50').focus();
  }
  function syncVoice(){
    const on=VOICES.enabled,b=$('built52');
    b.setAttribute('aria-pressed',String(on));
    b.textContent=txt('日語合成音　'+(on?'開':'關'),'合成音声　'+(on?'オン':'オフ'));
    b.title=txt('僅用於口令與廣播，優先播放你的錄音。','指差喚呼・放送のみ。収録した音声が優先されます。');
  }
  function switchVoice(){VOICES.toggle();syncVoice();}
  function setup(){
    bar.lang=zh?'zh-Hant':'ja';
    $('page50').querySelector('nav').setAttribute('aria-label',txt('播放控制','再生操作'));
    $('back52').setAttribute('aria-label',txt('上一句','前の台詞'));
    $('next52').setAttribute('aria-label',txt('下一句','次の台詞'));
    $('back52').onclick=()=>seek(-1);$('next52').onclick=()=>seek(1);
    go.firstChild.nodeValue=txt('劇情模式 ','物語モード ');
    go.setAttribute('aria-label',go.firstChild.nodeValue);
    go.querySelector('span').textContent=txt('環海線的記憶','環海線の記憶');
    $('free50').textContent=txt('自由駕駛','自由運転');
    $('free50').onclick=()=>{free=true;go.click();free=false;};
    $('book50').textContent=txt('回憶相簿','思い出アルバム');
    $('book50').onclick=book;
    $('return50').textContent=txt('返回','戻る');
    $('return50').onclick=()=>{album.hidden=true;fromMenu.style.display='';$('book50').focus();};
    $('exit50').onclick=stopScreen;$('hold50').onclick=hold;
    $('record50').textContent=txt('日語錄音室','音声収録');
    $('audioInfo50').textContent=txt('繁中字幕','日本語字幕');
    $('credits52').textContent=txt('部分動物模型','動物モデルの一部')+'　PixelMannen (CC BY 4.0)';
    $('built52').onclick=switchVoice;syncVoice();
    preload('flood');
    if(new URLSearchParams(location.search).get('album')==='1'&&!WALK.active)book();
  }
  function choose(saved){
    active=!(DEV.on||SHIFT.practice)&&(SHIFT.resuming?!!saved?.story:!free);
    average=(SHIFT.resuming&&Array.isArray(saved?.comfort))?saved.comfort.slice(0,saved.leg):[];
    if(active&&SHIFT.resuming)for(let k=0;k<=saved.leg;k++)unlock(k);
    arrival=-1;
  }
  function start(done){
    announcement=null;VOICES.stop();VOICES.prepare(checks);
    if(!active||SHIFT.resuming){done();return;}
    unlock(0);
    screenPlay(0,opening,()=>{runT0=performance.now();VOICES.prepare(greet);done();});
  }
  function prepare(){
    announcement=null;arrival=-1;VOICES.stop();
    VOICES.prime('door','doorscheck','sidecheck','c_shuppatsu','dep'+leg);
    if(!active)return;
    const next=chapters[leg+1];
    if(next)preload(next.cover);
  }
  function recordStop(k){
    if(!active)return;
    if(k<9)unlock(k);
    average[k-1]=Number.isFinite(comfMin)?comfMin:100;
  }
  function reach(k){
    if(!active)return;
    arrival=k;
    if(!Number.isFinite(average[k-1]))recordStop(k);
    VOICES.prepare(chapters[k].cues);
  }
  function stopPA(){announcement=null;remaining=0;VOICES.stop();}
  function stopScene(){arrival=-1;stopPA();clear();}
  function station(t){
    if(arrival<1)return false;
    const rows=chapters[arrival].cues;
    if(t<1.12)return true;
    if(arrival===9){
      if(t<1.12+rows[0].seconds){render(rows[0],9,'live');return true;}
      clear();return false;
    }
    return playAt(rows,t-1.12,arrival,'stop')>=0;
  }
  // The small cab strip uses the same bilingual source without localizing
  // individual words, and never replaces the speed, signals or brake guide.
  // A posted emergency or restrictive signal takes priority over a
  // routine call that happens to fall on the same section of track.
  const urgent=new Set(['c_ats','c_tokuhatsu','c_teishi','c_chui','c_jk_yokoku','c_jk']);
  function announce(key,level){
    const c=REEL.lines[key];
    if(current||!c||FIN.on)return;
    if(announcement&&remaining>.22&&urgent.has(announcement.id)&&!urgent.has(key))return;
    announcement=c;remaining=c.seconds;
    VOICES.say(key,level);
  }
  function updatePA(dt){
    if(announcement&&(remaining-=dt)<=0){announcement=null;VOICES.stop();}
  }
  function drawPA(g,top){
    if(!announcement)return false;
    let copy=words(announcement);
    const x=W*.5,id=announcement.id;
    // The original PA takes end at the station name. Follow them with
    // a silent safety reminder. Local full-length takes follow the script.
    if(/^arr[0-8]$/.test(id)&&VOICES.bundled(id)){
      const name=REEL.stops[Number(id[3])+1];
      copy=remaining<2.9?txt('下車時請留意腳步。','お降りの際は足元にご注意ください。'):
        id==='arr8'?txt('終點站燈野到了。','燈野、終点です。'):txt(name+'到了。',name+'です。');
    }
    g.save();
    g.font='600 14px '+(zh?'"PingFang TC","Noto Sans CJK TC"':'"Hiragino Sans","Noto Sans CJK JP"')+',sans-serif';
    const available=Math.min(W-42,530),segments=[copy];
    if(g.measureText(copy).width>available){
      // Two lines of the same language, split at a clause boundary.
      const cuts=Array.from(copy.matchAll(/[，、。！]/gu),m=>m.index+1)
        .filter(i=>i<copy.length).sort((a,b)=>Math.abs(a-copy.length/2)-Math.abs(b-copy.length/2));
      const mid=cuts[0]||Math.ceil(copy.length/2);
      segments.splice(0,1,copy.slice(0,mid),copy.slice(mid));
    }
    const w=Math.min(available+24,Math.max(142,...segments.map(s=>g.measureText(s).width+24)));
    enamel(g,x-w/2,top,w,10+segments.length*19,7,'#04161cf2','#648686');
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff9e8';
    for(let i=0;i<segments.length;i++)g.fillText(segments[i],x,top+15+19*i,w-18);
    g.restore();return true;
  }
  function check(key){
    const cue=REEL.lines[key];if(!cue)return;
    if(!OPEN.on){
      announce(key);
      return;
    }
    checkId=key;checkLeft=cue.seconds;
    render(cue,leg,'call');
  }
  function guard(dt,time){
    if(time<0){playAt(greet,greetLength+time,0,'live');return;}
    if(!checkId){if(current)clear();return;}
    checkLeft-=dt;
    if(checkLeft<=0)clear();
  }
  function finish(){
    unlock(9);VOICES.prepare(chapters[9].cues);
    // Older snapshots can have missing entries, serialized as null.
    const recorded=average.filter(Number.isFinite);
    const mean=recorded.reduce((s,n)=>s+n,0)/Math.max(1,recorded.length);
    const message=mean>=85?['ずっと、揺れが少なくて乗りやすかったよ。','一路上都很平穩，坐起來很舒服。']:
      ['次もまた、あなたの電車に乗るね。','下次，我還要搭你開的電車。'];
    $('note50').textContent=txt(message[1],message[0]);
  }
  function finale(t){
    const cuts=[4.5,9,16,23,32.8];
    const i=cuts.findIndex((at,n)=>at<=t&&t<at+chapters[9].cues[n+1].seconds);
    if(i>=0)render(chapters[9].cues[i+1],9,'live');
    else if(t>=38.8){
      if(!current){
        current={};screen.hidden=false;screen.className='full end50';bar.hidden=true;
        pic.src=art('coast');pic.alt='燈野';pic.dataset.key='coast';pic.hidden=false;
        mark.textContent='HH 10　燈野　 /　'+txt('小兔的留言','子ウサギからのメッセージ');
      }
    }else if(current)clear();
  }
  return {setup,switchVoice,choose,start,prepare,recordStop,reach,station,announce,drawPA,updatePA,check,guard,finish,finale,clear,stopScene,stopPA,tick,
    retry(){average=[];arrival=-1;},get active(){return active;},get frozen(){return !!show;},get paused(){return !!show?.paused;},
    get speaker(){return current?.who;},get subtitle(){return !!current;},get greeting(){return active?greetLength:0;},
    get summary(){return {story:active,comfort:average.slice()};}};
})();
