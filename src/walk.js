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
      <nav>${modes.map((t,i)=>'<button data-view="'+i+'">'+t+'</button>').join('')}</nav>
    </footer>
    <div class="note41">${txt('拖曳看四周，雙指縮放','ドラッグで見回す　ピンチでズーム')}</div>`;
  document.body.appendChild(root);
  const $=s=>root.querySelector(s),controller=document.getElementById('wander41');
  const light=$('[data-act=light]'),tabs=[...root.querySelectorAll('nav button')];
  const origin=new THREE.Vector3(),target=new THREE.Vector3(),pointers=new Map();
  const lens=$('.lens41');
  let active=false,station=0,mode=0,previous=null,lastFrame=0,cue=0;
  let pan=0,pitch=0,zoom=1,fov=40,anchor=0,base=0,pinch=0;
  function zoomTo(z){
    zoom=clamp(z,.85,2.6);
    $('[data-act=reset]').textContent=Number(zoom.toFixed(1))+'×';
    $('[data-act=in]').disabled=zoom>=2.6;
    $('[data-act=out]').disabled=zoom<=.85;
  }
  function resetLens(){pan=0;pitch=0;zoomTo(1);pointers.clear();pinch=0;}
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
  function open(i=0,m=0,hour=null){
    if(active||state!=='intro')return;
    previous={mode:camMode,tod:TOD,display:hud.style.display,scroll:menu.scrollTop,
      time:streetTime,vehicles:fleet.map(o=>({...o})),walkers:walkers.map(o=>({...o}))};
    active=true;camMode='walk';root.hidden=false;menu.style.display='none';hud.style.display='none';
    if(times.includes(hour)&&hour!==TOD)setTOD(hour);
    point(i,m);
    $('[data-act=close]').focus({preventScroll:true});
    $('.note41').hidden=false;
    cue=setTimeout(()=>$('.note41').hidden=true,2600);
  }
  function close(){
    if(!active)return;
    clearTimeout(cue);active=false;root.hidden=true;pointers.clear();
    streetTime=previous.time;
    fleet.forEach((o,i)=>Object.assign(o,previous.vehicles[i]));
    walkers.forEach((o,i)=>Object.assign(o,previous.walkers[i]));
    camMode=previous.mode;hud.style.display=previous.display;
    if(TOD!==previous.tod)setTOD(previous.tod);
    menu.style.display='';menu.scrollTop=previous.scroll;
    camera.fov=camFov0;camera.updateProjectionMatrix();
    lifeTime=1;lastSlice=-1e6;updatePools(pos);
    ZOO.refreshStreet();previous=null;
    controller.focus({preventScroll:true});
  }
  function render(now){
    if(lastFrame&&now-lastFrame<frameInterval-1)return;
    const dt=lastFrame?clamp((now-lastFrame)/1000,0,.09):1/30;
    if(lastFrame&&now-lastFrame<500)tuneResolution(dt);
    lastFrame=now;
    const savedPos=pos,savedLeg=leg;
    try{
      // Render around the chosen location. Restore the service position
      // even on an interrupted frame or a WebGL context loss.
      pos=anchor;leg=base;
      const f=Math.min(99,2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,1.88/camera.aspect))*180/Math.PI)/zoom;
      if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix();}
      camera.position.copy(origin);camera.lookAt(target);camera.rotateY(pan);camera.rotateX(pitch);
      updatePools(pos);
      lifeTime+=dt;
      if(!Q_LOW||lifeTime>=.048){updateTraffic(Math.min(.097,lifeTime),pos);lifeTime=0;}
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
      case 'light':setTOD(times[(times.indexOf(TOD)+1)%3]);light.textContent='◐　'+lights[times.indexOf(TOD)];break;
      case 'prev':point(station-1,mode);break;
      case 'next':point(station+1,mode);break;
      case 'reset':resetLens();break;
      case 'in':zoomTo(zoom+.25);break;
      case 'out':zoomTo(zoom-.25);break;
    }
  }
  root.addEventListener('click',e=>{
    const el=e.target.closest('button');if(!el)return;
    if(el.dataset.view!==undefined)point(station,+el.dataset.view);
    else change(el.dataset.act);
  });
  $('select').onchange=e=>point(+e.target.value,mode);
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
      pan=clamp(pan+dx*r,-1.21,1.21);pitch=clamp(pitch+dy*r,-.52,.66);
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
    const i=Number(search.get('tour')),v=Number(search.get('view'));
    if(Number.isInteger(i)&&i>=1&&i<=STATIONS.length)open(i-1,Number.isInteger(v)&&v>=0&&v<modes.length?v:0,search.get('light'));
  }
  return {setup,render,get active(){return active;}};
})();
