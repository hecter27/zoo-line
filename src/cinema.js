// A stop is filmed at one actual pair of doors. The three cast numbers
// refer to COMMUTERS.looks, shared with the normal platform population.
// Camera coordinates are longitudinal offset, distance from track, eye height.
const CINEMA=(()=>{
  const shots=[null,
    {gate:1, cast:[19,0,5],  from:[-2.45,5.82,1.39],to:[ .84,5.63,1.68],lens:42,accent:'#62dccd'}, // 汐見
    {gate:4, cast:[14,11,1],from:[ 2.28,5.49,1.81],to:[ .64,5.72,1.24],lens:43,accent:'#79c6f0'}, // 霧港
    {gate:2, cast:[2,8,4],  from:[-.72,5.85,1.12], to:[-2.4,5.37,1.51],lens:42,accent:'#ffae87'}, // 星川
    {gate:3, cast:[16,19,7],from:[ 2.9,5.61,1.15], to:[-.78,5.93,1.25],lens:44,accent:'#6be0ee'}, // 白浜
    {gate:6, cast:[18,1,13],from:[-1.52,5.68,1.62], to:[-.88,5.57,1.35],lens:41,accent:'#edcd75'}, // 稲穂
    {gate:5, cast:[7,3,10], from:[ .72,5.85,1.54], to:[ 2.6,5.67,1.92],lens:42,accent:'#a6d780'}, // 杜坂
    {gate:0, cast:[17,15,9],from:[-1.1,5.65,1.76], to:[ 1.5,5.84,1.08],lens:43,accent:'#ff9984'}, // 湯ノ花
    {gate:7, cast:[12,9,2], from:[-1.51,5.61,1.82], to:[ .26,5.92,1.64],lens:41,accent:'#c2b0fa'}, // 月見台
    {gate:8, cast:[0,13,16],from:[ 1.14,5.67,1.23],to:[ 3.5,5.62,1.83],lens:41,accent:'#ffc97d'}  // 燈野
  ];
  // Keep the first boarder consistent with the memories and the farewell.
  const guests=[null,4,11,1,5,null,null,7,null,null];
  const scenes=shots.map((s,k)=>guests[k]==null?s:{...s,cast:[s.cast[0],guests[k],s.cast[2]]});
  const shot=k=>STORY.active?scenes[k]:shots[k];
  const marker=k=>{
    const g=shots[k].gate;
    return STATIONS[k].s-Math.floor(g/4)*CAR_PITCH-DOOR_F[g%4]*CAR_L;
  };
  function canopy(){
    if(OPEN.on)return OPEN.rear();
    if(FIN.on)return STORY.active?OPEN.rear():pos-2;
    return state==='stopped'&&camMode==='platform'&&cineT>=REPLAY?marker(leg+1):null;
  }
  const button=document.getElementById('skipScene');
  const mode=()=>ebCine?'eb':OPEN.on?'guard':FIN.on?'final':state==='stopped'&&camMode==='platform'?(cineT<REPLAY?'replay':'doors'):'';
  let shown='',pressed='',unlock=0,settled=0;
  function sync(){
    const next=mode();
    if(next===shown)return;
    shown=next;pressed='';
    button.hidden=!next;
    if(!next)return;
    button.textContent=next==='replay'?txt('跳過回放','リプレイをスキップ'):txt('跳過','スキップ');
  }
  function finish(){
    STORY.stopScene();
    camMode='cab';replayS=null;camera.fov=camFov0;camera.updateProjectionMatrix();
    resultT=Math.max(resultT,2.7);
  }
  function begin(){
    replayS=null;settled=0;openDoors();
  }
  // Suppress a second finger or double tap carrying into the result screen.
  button.addEventListener('pointerdown',e=>{e.stopPropagation();pressed=shown;});
  button.addEventListener('click',e=>{
    e.stopPropagation();e.preventDefault();
    if(!shown||shown!==mode()||(e.detail&&pressed!==shown)||performance.now()<unlock)return;
    unlock=performance.now()+380;up();
    if(shown==='eb')ebCine=null;
    else if(shown==='guard')OPEN.end();
    else if(shown==='final')FIN.skip();
    else if(shown==='replay'){STORY.stopPA();cineT=REPLAY;begin();}
    else {EXCHANGE.settle();finish();}
    sync();
  });
  function arrival(dt){
    if(pendingK!==null)begin();
    const q=shot(leg+1),anchor=marker(leg+1);
    const e=smooth((cineT-REPLAY)/(RUSH?17:10.6)),at=i=>q.from[i]+(q.to[i]-q.from[i])*e;
    const focus=smooth((EXCHANGE.clock-.08)/1.48)*(1-smooth((EXCHANGE.clock-1.68)/1.55));
    const fov=LY.port?60:q.lens;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    P(anchor+at(0),-at(1)-(LY.port?.68:0),PLAT_Y+at(2),camPos);
    P(anchor,-1.96-.85*focus,PLAT_Y+(LY.port?.98:.86)+.11*focus,look);
    camera.position.copy(camPos);camera.lookAt(look);
    // Wait for the final passenger to clear the paired doors. Never use
    // the camera clock to decide when a train is safe to depart.
    settled=EXCHANGE.complete()?settled+dt:0;
    const talking=STORY.station(stopClock);
    if(settled>.72&&!talking)finish();
  }
  function caption(g){
    STORY.drawPA(g,LY.yTop+8);
    const k=leg+1,q=shot(k),x=LY.left+11,y=H-LY.bottom-61;
    const st=STATIONS[k],wide=LY.right-LY.left>545;
    const phase=cineT<REPLAY?txt('進站回放','入線リプレイ'):
      k===LEGS.length?(EXCHANGE.complete()?txt('全員下車完成','降車完了'):txt('終點站・只下車','終点・降車専用')):
      !EXCHANGE.clock?txt('停穩開門','ドア開扉'):EXCHANGE.complete()?txt('乘降完成','乗降完了'):
      EXCHANGE.unloading()?txt('旅客下車','降車中'):txt('旅客上車','乗車中');
    g.save();
    const bg=g.createLinearGradient(0,y-28,0,H-LY.bottom);
    bg.addColorStop(0,'#02111900');bg.addColorStop(1,'#021119f5');
    g.fillStyle=bg;g.fillRect(0,y-28,W,H-y+28);g.fillStyle=q.accent;g.fillRect(x,y+6,3,40);
    ink(g,'HH '+String(k+1).padStart(2,'0')+'    '+st.rom,x+12,y+12,12,q.accent,'left');
    ink(g,st.name+'   /   '+phase,x+12,y+36,16,'#fff','left',700,LY.right-x-145);
    pops.slice(-2).forEach((p,i)=>{
      g.globalAlpha=clamp(Math.min(p.t*5,(2.6-p.t)/.6),0,1);
      ink(g,p.txt,wide?W/2:x,wide?y+12+23*i:LY.yTop+22+23*i,15,p.col,wide?'center':'left');
    });
    g.restore();
  }
  return {sync,shot,canopy,arrival,caption,blocking:()=>!!mode()||performance.now()<unlock};
})();
