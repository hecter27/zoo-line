// Explore the existing scene before starting a service. The timetable,
// trip state, scoring, game audio and resume checkpoint are never started.
const WALK=(()=>{
  const root=document.createElement('section');
  root.id='walk41';root.hidden=true;
  root.setAttribute('aria-label','沿線散策');
  const modes=[txt('站前商店','駅前の店'),txt('街口','交差点'),txt('共享車','ポート'),txt('沿線風景','名所'),txt('公車站','バス停')];
  const names=['青嵐中央通り','汐見の観覧車','霧港ふ頭','星川ドーム','白浜マリーナ','稲穂の田園','杜坂の鳥居','湯けむり通り','月見台の湖畔','燈野灯台'];
  const times=['day','dusk','night'],lights=zh?['白天','黃昏','夜晚']:['昼','夕方','夜'];
  const num=i=>String(i+1).padStart(2,'0');
  root.innerHTML=`
    <div class="lens41" aria-hidden="true"></div>
    <header>
      <button data-act="close" aria-label="${txt('返回主選單','メニューへ')}">‹　${txt('返回','戻る')}</button>
      <button data-act="models" aria-pressed="false">${txt('近看模型','模型を見る')}</button>
      <button data-act="weather"></button>
      <button data-act="light"></button>
    </header>
    <div class="adjust41">
      <button data-act="in" aria-label="${txt('放大','拡大')}">＋</button>
      <button data-act="reset" aria-label="${txt('重置視角','視点を戻す')}">1×</button>
      <button data-act="out" aria-label="${txt('縮小','縮小')}">−</button>
    </div>
    <footer>
      <div class="place41">
        <button data-act="prev" aria-label="${txt('上一站','前の駅')}">‹</button>
        <label><span class="number41"></span><span class="where41"><b></b><small></small></span><span class="arrow41">⌄</span>
        <select aria-label="${txt('選擇車站','駅を選ぶ')}">${STATIONS.map((q,i)=>'<option value="'+i+'">HH '+num(i)+'　'+q.name+'</option>').join('')}</select></label>
        <button data-act="next" aria-label="${txt('下一站','次の駅')}">›</button>
      </div>
      <nav>${[...modes,null].map((t,i)=>'<button data-view="'+i+'"'+(t?'':' hidden')+'>'+(t||'')+'</button>').join('')}</nav>
    </footer>
    <div class="note41">${txt('拖曳看四周，雙指縮放','ドラッグで見回す　ピンチでズーム')}</div>`;
  document.body.appendChild(root);
  const $=s=>root.querySelector(s),controller=document.getElementById('wander41');
  const light=$('[data-act=light]'),tabs=[...root.querySelectorAll('nav button')];
  const origin=new THREE.Vector3(),target=new THREE.Vector3(),pointers=new Map();
  const lens=$('.lens41');
  const weather=$('[data-act=weather]');
  function showWeather(){
    weather.textContent=WX==='rain'?txt('☂ 雨天','☂ 雨'):txt('☀ 晴天','☀ 晴');
    weather.setAttribute('aria-label',txt('切換天氣','天候を切り替え'));
    weather.setAttribute('aria-pressed',String(WX==='rain'));
  }
  let active=false,station=0,mode=0,previous=null,lastFrame=0,cue=0;
  let pan=0,pitch=0,zoom=1,fov=40,anchor=0,base=0,pinch=0;
  function zoomTo(z){
    zoom=clamp(z,.85,2.6);
    $('[data-act=reset]').textContent=Number(zoom.toFixed(1))+'×';
    $('[data-act=in]').disabled=zoom>=2.6;
    $('[data-act=out]').disabled=zoom<=.85;
  }
  const isCrew=()=>sample>=0&&views[sample].tab===5;
  const hint=$('.note41'),defaultHint=hint.textContent;
  function resetLens(){INSPECT.turn();pan=0;pitch=0;zoomTo(1);pointers.clear();pinch=0;}
  // Each composition is in longitudinal, lateral and vertical metres.
  function look(s,x,y,to,X,Y,angle){
    anchor=s;P(s,x,y,origin);P(to,X,Y,target);fov=angle;
  }
  // Start each stop with an unobstructed view across the road. The same
  // traffic controller as in the cab then runs continuously, in both lanes.
  const fleet=[...traffic,...buses,...scooters];
  const lanes=[...new Set(fleet.map(o=>o.lane))];
  function approach(){
    const service=mode===4?buses.find(b=>b.route12&&b.dir===1):null;
    for(const b of buses)LINE12.reset(b);
    for(const lane of lanes){
      let k=lane[0].dir>0?.53:.18;
      const spacing=466/lane.length;
      for(const o of lane){
        o.s=anchor+54+spacing*k++;
        o.cur=o.v;
      }
    }
    if(service){
      const q=LINE12.stopList.find(s=>s.i===station&&s.d===1);
      service.s=q.s-11.3;service.cur=6.3;
    }
    if(mode===1){
      const w=XW.find(x=>x.station===station);
      streetTime=40+1.28-w.off;
    }
  }
  const selector=$('select'),stationOptions=selector.innerHTML;
  const toggle=$('[data-act=models]'),{views}=INSPECT;
  let sample=-1,unstage=null;
  function switchPanel(models){
    const list=models?INSPECT.tabs:modes;
    tabs.forEach((el,i)=>{el.hidden=!list[i];el.textContent=list[i]||'';});
    toggle.setAttribute('aria-pressed',String(models));
    toggle.textContent=models?txt('回到車站','駅に戻る'):txt('近看模型','模型を見る');
    selector.innerHTML=models?views.map((v,i)=>'<option value="'+i+'">'+num(i)+'　'+v.title+'</option>').join(''):stationOptions;
    selector.setAttribute('aria-label',models?txt('選擇模型','模型を選ぶ'):txt('選擇車站','駅を選ぶ'));
    $('[data-act=prev]').setAttribute('aria-label',models?txt('上一個','前の模型'):txt('上一站','前の駅'));
    $('[data-act=next]').setAttribute('aria-label',models?txt('下一個','次の模型'):txt('下一站','次の駅'));
  }
  function tree(q){
    anchor=q.s;
    origin.set(-.573*q.h,.489*q.h,.264*q.h).add(q.p);
    target.copy(q.p);target.y+=.784*q.h;fov=44;
  }
  function inspect(i){
    if(sample<0)switchPanel(true);
    if(unstage)unstage();
    sample=(i+views.length)%views.length;
    const v=views[sample];
    if(v.id.startsWith('rain')&&WX!=='rain')setWeather('rain');
    showWeather();
    resetLens();
    hint.textContent=isCrew()?txt('左右拖曳轉身，雙指縮放','左右にドラッグで回転　ピンチでズーム'):defaultHint;
    if(isCrew())showHint();
    // Keep other traffic out of the foreground while the lens is stationary.
    unstage=v.stage({look,tree});
    for(const o of fleet)if(o!==v.vehicle){o.s=anchor+420;o.cur=0;}
    base=Math.max(0,LEGS.findIndex(q=>q.stopS>anchor));
    selector.value=sample;
    $('.number41').textContent=num(sample)+' / '+views.length;
    $('.where41 b').textContent=v.title;
    $('.where41 small').textContent=INSPECT.tabs[v.tab]+'　·　ZOO LINE';
    tabs.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===v.tab)));
    light.textContent='◐　'+lights[times.indexOf(TOD)];
    ZOO.refreshStreet();lastSlice=-1e6;lastFrame=0;lifeTime=1;
  }
  function leaveLens(){
    if(sample<0)return;
    if(unstage)unstage();
    sample=-1;unstage=null;hint.textContent=defaultHint;switchPanel(false);
  }
  function point(i,m){
    station=(i+STATIONS.length)%STATIONS.length;mode=m;resetLens();
    const st=STATIONS[station],s=st.s,shop=ADDRESSES.facilities[station],p=PORTS[station];
    let label=shop.name;
    if(mode===0){
      const side=station===3||station===8?1:-1;
      look(shop.s+side*4.24,21.45,2.41,shop.s,32.14,1.935,30);
    }else if(mode===1){
      label=MACHI.roads[station][0];
      look(s-26.4,21.28,2.514,s-13.5,29.61,2.332,36);
    }else if(mode===2){
      label='LUUP　'+st.name+'駅前';
      look(p.s-4.971,21.383,2.113,p.s,p.lat,1.245,21);
    }else if(mode===4){
      label='環海バス　12系統';
      look(s+35.94,18.52,1.98,s+25.75,24.24,1.568,33);
    }else{
      label=names[station];
      const spots=[
        [-29,22.8,2.8,-18,30.2,2.64,31],[-31,17,8,-74,65,26,57],
        [-154,23,13,-89,62,15.3,45],[-136,19,10,-74,63,11.5,33],
        [-49,31.7,4.2,-25,54,3.2,34],[-106,22,7,-49,56,6.99,27],
        [-60,21.2,3.3,-43,35,4.8,46],null,[-117,38,2.8,-133,56,2.41,36],
        [-121,34,4.1,-74,104,12.8,29]
      ];
      if(station===7){
        const q=ADDRESSES.districts[10];
        look(q.s-3.8,q.x-q.side*13,2.26,q.s,q.x-q.side*5.8,2.577,43);
      }else{
        const [a,x,y,b,X,Y,f]=spots[station];look(s+a,x,y,s+b,X,Y,f);
      }
    }
    base=station===7&&mode===3?6:Math.min(station,LEGS.length-1);
    approach();ZOO.refreshStreet();
    $('select').value=station;
    $('.number41').textContent='HH '+num(station);
    $('.where41 b').textContent=st.name+'　'+st.rom;
    $('.where41 small').textContent=label;
    tabs.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===mode)));
    light.textContent='◐　'+lights[times.indexOf(TOD)];
    lastSlice=-1e6;lifeTime=1;lastFrame=0;
  }
  // Pool bindings and face meshes belong to the live renderer. Restoring a
  // stale binding would leave a walker or driver assigned to two positions.
  function snapshot(o){
    const {__zoo,face,expression,...motion}=o;
    return motion;
  }
  function open(i=0,m=0,hour=null,lens=-1,rain=false){
    if(active||state!=='intro')return;
    previous={mode:camMode,wx:WX,tod:TOD,display:hud.style.display,scroll:menu.scrollTop,
      time:streetTime,vehicles:fleet.map(snapshot),walkers:walkers.map(snapshot)};
    active=true;camMode='walk';root.hidden=false;menu.style.display='none';hud.style.display='none';
    const targetHour=times.includes(hour)?hour:TOD;
    if(rain&&WX!=='rain'){WX='rain';setTOD(targetHour);}
    else if(targetHour!==TOD)setTOD(targetHour);
    showWeather();
    if(lens>=0)inspect(lens);else point(i,m);
    $('[data-act=close]').focus({preventScroll:true});
    if(!isCrew())showHint();
  }
  function showHint(){
    clearTimeout(cue);hint.hidden=false;
    cue=setTimeout(()=>hint.hidden=true,2600);
  }
  function close(){
    if(!active)return;
    leaveLens();clearTimeout(cue);active=false;root.hidden=true;pointers.clear();
    streetTime=previous.time;
    fleet.forEach((o,i)=>Object.assign(o,previous.vehicles[i]));
    walkers.forEach((o,i)=>Object.assign(o,previous.walkers[i]));
    camMode=previous.mode;hud.style.display=previous.display;
    if(WX!==previous.wx||TOD!==previous.tod){WX=previous.wx;setTOD(previous.tod);}
    menu.style.display='';menu.scrollTop=previous.scroll;
    camera.fov=camFov0;camera.updateProjectionMatrix();
    lifeTime=1;lastSlice=-1e6;updatePools(pos);
    ZOO.refreshStreet();previous=null;
    controller.focus({preventScroll:true});
  }
  const dueToWalk=frameClock();
  function render(now){
    if(!dueToWalk(now,lastFrame))return;
    const dt=lastFrame?clamp((now-lastFrame)/1000,0,.09):1/30;
    if(lastFrame&&now-lastFrame<500)tuneResolution(dt);
    lastFrame=now;
    const savedPos=pos,savedLeg=leg;
    try{
      // Render around the chosen location. Restore the service position
      // even on an interrupted frame or a WebGL context loss.
      pos=anchor;leg=base;
      // A jacket and cap are much narrower than a railcar. Keep their
      // individual framings distinct when the phone is held upright.
      const width=isCrew()?.77:1.88;
      const f=Math.min(99,2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,width/camera.aspect))*180/Math.PI)/zoom;
      if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix();}
      camera.position.copy(origin);camera.lookAt(target);camera.rotateY(pan);camera.rotateX(pitch);
      updatePools(pos);phoneView.update();
      lifeTime+=dt;
      if(sample>=0){
        if(isCrew())INSPECT.pose(now);
        if(lifeTime>=1){updateTraffic(0,pos);lifeTime=0;}
        else if(lifeTime>=.068&&views[sample].vehicle){
          // Keep the riders blinking even with the wheels at rest.
          if(views[sample].tab===2)TWINS.draw(0,pos);else ZOO.poseDrivers();
          lifeTime=0;
        }
      }else if(!Q_LOW||lifeTime>=.048){updateTraffic(Math.min(.097,lifeTime),pos);lifeTime=0;}
      updateWorld();sky.position.copy(camera.position);
      sunSpr.position.copy(camera.position).addScaledVector(sunDir,Q_LOW?415:770);
      sun.position.copy(camera.position).addScaledVector(sunDir,280);
      sun.target.position.copy(target);sun.target.updateMatrixWorld();
      updateLight(now);NIGHT_FX.update();RAIN.update(dt);ATM.tick(dt);VISTA.tick(dt);
      renderer.autoClear=false;renderer.clear();renderer.render(scene,camera);
    }finally{pos=savedPos;leg=savedLeg;}
  }
  function change(act){
    switch(act){
      case 'close':close();break;
      case 'weather':setWeather(WX==='rain'?'clear':'rain');showWeather();break;
      case 'light':setTOD(times[(times.indexOf(TOD)+1)%3]);light.textContent='◐　'+lights[times.indexOf(TOD)];break;
      case 'models':if(sample<0)inspect(0);else{leaveLens();point(station,mode);}break;
      case 'prev':if(sample>=0)inspect(sample-1);else point(station-1,mode);break;
      case 'next':if(sample>=0)inspect(sample+1);else point(station+1,mode);break;
      case 'reset':resetLens();break;
      case 'in':zoomTo(zoom+.25);break;
      case 'out':zoomTo(zoom-.25);break;
    }
  }
  root.addEventListener('click',e=>{
    const el=e.target.closest('button');if(!el)return;
    if(el.dataset.view===undefined)change(el.dataset.act);
    else if(sample>=0)inspect(views.findIndex(v=>v.tab===+el.dataset.view));
    else point(station,+el.dataset.view);
  });
  selector.onchange=e=>sample>=0?inspect(+e.target.value):point(+e.target.value,mode);
  function span(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);}
  lens.onpointerdown=e=>{
    lens.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2)pinch=span();
    $('.note41').hidden=true;
  };
  lens.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(pointers.size===2){const d=span();if(pinch>8)zoomTo(zoom*d/pinch);pinch=d;}
    else if(pointers.size===1){
      const r=2*Math.tan(camera.fov*Math.PI/360)/H;
      if(isCrew())INSPECT.turn(dx*2*Math.PI/Math.min(W,H));
      else pan=clamp(pan+dx*r,-1.21,1.21);
      pitch=clamp(pitch+dy*r,-.52,.66);
    }
  };
  lens.onlostpointercapture=lens.onpointercancel=lens.onpointerup=e=>pointers.delete(e.pointerId);
  lens.ondblclick=resetLens;
  lens.addEventListener('wheel',e=>{e.preventDefault();zoomTo(zoom*Math.exp(-e.deltaY*.0012));},{passive:false});
  addEventListener('keydown',e=>{
    if(!active||e.target.tagName==='SELECT')return;
    const act={Escape:'close',ArrowLeft:'prev',ArrowRight:'next','+':'in','-':'out',Home:'reset'}[e.key];
    if(act){e.preventDefault();change(act);}
  });
  function setup(){
    controller.onclick=()=>open();
    // Optional direct link for showing a station without a saved game.
    const id=views.findIndex(v=>v.id===search.get('inspect'));
    if(id>=0){open(0,0,search.get('light'),id,search.get('weather')==='rain');return;}
    const i=Number(search.get('tour')),v=Number(search.get('view'));
    if(Number.isInteger(i)&&i>=1&&i<=STATIONS.length)open(i-1,Number.isInteger(v)&&v>=0&&v<modes.length?v:0,search.get('light'));
  }
  return {setup,render,get active(){return active;}};
})();
