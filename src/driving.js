// DRIVING MODEL
// ═══════════════════════════════════════════════════════════════
let notch=0, prevNotch=0;
const LABEL=n=> n>0?'P'+n : n===0?'N' : n===-9?'EB' : 'B'+(-n);
function resist(v){ return v>0 ? 0.012+v*v*0.00018 : 0; }
// Integrate dv/dt = -grip*(brake + .012 + .00018*v²) to standstill.
const BRAKES=[0,.12,.24,.36,.48,.62,.76,.90,1.04,1.50];
const adhesion=()=>(RUSH?.94:1)*(WX==='rain'?.86:1);
function stoppingDistance(level,speed=v){
  return Math.log1p(.00018*speed*speed/(BRAKES[level]+.012))/(.00036*adhesion());
}
function accel(v){ if(SHIFT.fault&&notch>0)return -resist(v); if(typeof CTRL!=='undefined'&&CTRL.cruise&&notch===0&&state==='run') return 0; const a=accel0(v); if(a>0){ let k=RUSH?0.88:1; if(WX==='rain'&&v<6&&notch>=4){ k*=0.8; slipT=0.25; } return a*k; } return a*adhesion(); }
function accel0(v){ const kmh=v*3.6;
  if(notch>0){ const b=[0,0.45,0.75,1.00,1.20,1.35][notch]; return b*Math.max(0.12,1-kmh/122)-resist(v); }
  if(notch<0){ const b=BRAKES[-notch]; return -b-resist(v); }
  return -resist(v); }
let jerkCD=0, bank=20, atsTrip=false, atsTrips=0, ebUsed=false, jerks=0, lastN=0, camMode='cab', cineT=0, finalShown=false;
let perfN=0,pos=0,v=0,t=0,leg=0,state='intro',bellT=0,bellK=0,result=null,limitHit=0,total=0,bump=0,annT=0,annTxt='',approachSaid=false,hornT=0;
let bc=0, mr=8.4, comp=false, doorOpen=true;
function L(){ return LEGS[leg]; }
// Clock offset is separate from elapsed running time t and the printed timetable.
// Allow up to 20s recovery at a delayed stop, preserving a minimum 20s dwell.
let departureDelay=0;
function serviceTime(){return L().dep+departureDelay+t;}
function nextDelay(){return Math.max(0,serviceTime()+20-(L().arr+DWELL));}
// Departure is a sequence, as in a real cab: melody on the platform, the
// door chime, doors close, the door lamp lights — only then can you take power.
let boardT=0, bseq={}, resultT=0, atsWarned=false, atsAlarmT=0, pops=[], hornedFar=false;
function pop(txt,col,big){ pops.push({txt,col:col||'#ffd060',t:0,big:!!big}); }
const BERTH_TOLERANCE=1.5;
const atMarker=()=>Math.abs(L().stopS-pos)<=BERTH_TOLERANCE;
function brakeLocked(){return state==='run'&&(EV.collisionBrake||EV.missedStop||pos>L().stopS+60);}
function repeatApproach(){
  if(!EV.missedStop||v>0||state!=='run'||SHIFT.paused||ebCine)return;
  // This explicitly requested second approach retains the same trip clock,
  // minimum comfort, collision, speed and event records. No doors or scores.
  up();CAB.center(true);pos=L().stopS-100;notch=lastN=-4;lastA=comfA=0;
  EV.missedStop=false;hist=[[t,pos]];lifeTime=1;pops=[];
  pop(txt('重新進站　剩 100 m','入線やり直し　残り 100 m'),'#ffda85');
  document.getElementById('berthRetry').hidden=true;
}
function startLeg(film=true){ OPEN.end();STORY.prepare(); document.getElementById('berthRetry').hidden=true; SHIFT.checkpoint(); lastA=0; comfA=0; slipT=0; comfort=100; comfMin=100; setupEvents(); CTRL.cruise=false; CTRL.ackT=0; jerkCD=0; par.done=false; par.active=false; ebShown=false; ebCine=null; t=0; hist=[]; doorsGo=false; pendingK=null; replayS=null; limitHit=0; result=null; state='boarding'; atsTrip=false; atsTrips=0; ebUsed=false; jerks=0; lastN=0; camMode='cab'; boardT=0; bseq={}; approachSaid=false; atsWarned=false; notch=Math.min(notch,0);
  SALOON.prepare();
  doorOpen=true; EXCHANGE.start(); hornedFar=false; oncoming.active=false; oncoming.passed=false; oncoming.cars.forEach(m=>m.visible=false);
  annTxt=txt('準備發車　','発車準備　')+L().from.name+' → '+L().to.name; annT=3.5;
  if(film&&!SHIFT.practice&&!(DEV.on&&DEV.skip))OPEN.start(leg===0&&!SHIFT.resuming);
}
function boarding(dt){ if(OPEN.on&&OPEN.t<0)return; boardT+=dt; const i=leg;
  if(!bseq.mel){ bseq.mel=Math.max(OPEN.on?(leg?6.18:5.52):0,melody(i)); }
  if(EXCHANGE.occupied()&&boardT>bseq.mel+.28){boardT=bseq.mel+.28;return;}
  if(!bseq.chime && boardT>bseq.mel+0.3){ bseq.chime=true; doorChime(); playClip('door',0.9,true); annTxt=txt('車門即將關閉','ドアが閉まります'); annT=2.4; }
  const since=boardT-bseq.mel;
  if(!bseq.close&&since>3.64&&!EXCHANGE.occupied()){
    bseq.close=true;doorOpen=false;playClip('doors',.74);hiss(.083,.74);
  }
  if(!doorsSecured())return;
  if(bseq.latched==null){bseq.latched=boardT;thunk(.12);playClip('relay',.68);}
  const held=boardT-bseq.latched;
  if(!bseq.checked&&held>.12){bseq.checked=true;playClip('doorscheck',.81);}
  if(!bseq.platform&&held>1.78){bseq.platform=true;playClip('sidecheck',.81);}
  if(!bseq.ready&&held>5.43&&OPEN.secured()){
    bseq.ready=true;note(825,0,.16,.055);note(825,.245,.16,.055);
  }
  if(held>=5.95&&OPEN.on)OPEN.end();
  if(!bseq.clear&&held>6.21&&bseq.ready&&departureClear(leg)){
    bseq.clear=true;callOut('出發，進行！');annTxt=txt('出發號誌，進行！','出発、進行！');annT=1.55;
  }
  if(bseq.clear&&held>7.8&&departureClear(leg)){state='run';t=0;
    bseq.nextStop=true;
    if(EV.kind==='JOKO')VOICES.prime('c_jk_yokoku','c_jk','c_jk_kaijo');
    VOICES.prime('c_yokoku85','c_seigen85','c_heisoku','c_fumikiri','app'+leg);
    annTxt=txt('下一站　','次は　')+L().to.name; annT=3.6; } }
function step(dt){
  SHIFT.incident(dt);
  if(brakeLocked()){notch=EV.collisionBrake||v>0?-9:-5;CTRL.cruise=false;}
  t+=dt;
  if(bseq.nextStop&&t>=1.4){bseq.nextStop=false;playClip('dep'+leg,0.9,true);}
  const v0=v; v=Math.max(0,v+accel(v)*dt); updComfort(v0,dt); if(v===0&&notch>0&&!SHIFT.fault) v=0.01;
  const prev=pos; pos+=v*dt; hist.push([t,pos]); if(hist.length>1400) hist.splice(0,200); updateEvents(prev,dt);
  trackSound(prev,pos);
  if(Math.floor(pos/25)>Math.floor(prev/25))bump=1;
  TURN.forEach(t0=>{ if(prev<t0&&pos>=t0)bump=1.4; });
  const lg=L();
  const blocked=EV.sig?.aspect==='R'&&pos>EV.sig.s-650&&pos<EV.sig.s ||
    EV.kind==='OBST'&&OB.car.visible&&EV.st!=='clear'&&pos>OB.sp-700;
  if(!blocked)BLK.forEach(b=>{ if(prev<b.s-150&&pos>=b.s-150&&b.aspect==='G') callOut('閉塞，進行！'); });
  ALLX.forEach(xs=>{
    if(!blocked&&prev<xs-230&&pos>=xs-230)callOut('平交道，好！');
    if(prev<xs&&pos>=xs){thunk(.13);burst(900,'bandpass',.12,.1,0);}
  });
  if(!blocked&&prev<lg.limTo&&pos>=lg.limTo&&effLim(lg.limTo+.01)===MAX_KMH)callOut('限速解除！');
  if(!blocked&&prev<lg.stopS-430&&pos>=lg.stopS-430)callOut('進站，進行！');
  if(Math.floor((pos-13.8)/25)>Math.floor((prev-13.8)/25)) bump=Math.max(bump,0.6);
  if(!atsWarned && pos>lg.limFrom-260){
    atsWarned=true;
    if(!blocked&&effLim(pos)>=LIM_KMH&&effLim(lg.limFrom+.01)===LIM_KMH){
      playClip('al_atsp',.7);callOut('限速八十五，預告！');
      pop(txt('限速預告  ','速度制限予告  ')+LIM_KMH,'#f2c21a');
    }
  }
  if(!blocked&&prev<lg.limFrom&&pos>=lg.limFrom&&effLim(lg.limFrom+.01)===LIM_KMH)callOut('限速八十五！');
  if(v>effLim(pos)/3.6+0.3){ limitHit+=dt; atsAlarmT-=dt; if(atsAlarmT<=0){ playClip('al_atss',0.6); atsAlarmT=5.5; } } else atsAlarmT=0;
  const kmhN=v*3.6; if(!atsTrip&&kmhN>effLim(pos)+10&&!(CTRL.ackT>0&&notch<0&&kmhN<effLim(pos)+15)){ atsTrip=true; atsTrips++; pop('ATS  非常ブレーキ','#ff5a4a',true); callOut('ATS作動！'); }
  if(atsTrip){ notch=-9; if(v<0.05) atsTrip=false; }
  if(notch===-9&&!atsTrip&&!brakeLocked()&&kmhN>5&&!ebUsed){ ebUsed=true; }
  if(notch===-9&&kmhN>12) startEB();
  jerkCD-=dt; if(Math.abs(notch-lastN)>=7&&kmhN>3&&jerkCD<=0){ jerks++; jerkCD=2; } lastN=notch;
  if(!oncoming.active && !oncoming.passed && pos>lg.startS+lg.dist*0.22){ oncoming.active=true; oncoming.head=pos+620;
    oncoming.type=Math.random()<0.3?'exp':'local'; SETS.local.concat(SETS.exp).forEach(m=>m.visible=false); oncoming.cars=SETS[oncoming.type]; }
  const remain=lg.stopS-pos;
  if(!blocked&&!approachSaid && remain<380){ approachSaid=true; annTxt=txt('即將抵達　','まもなく　')+lg.to.name; annT=3.4;
    VOICES.prime('c_teisha','plat',STORY.active?null:'arr'+leg);
    playClip('app'+leg,0.9,true); }
  if(EV.collisionBrake){
    notch=-9;
    if(v===0){
      EV.collisionBrake=false;
      pop(txt('已停妥　確認後再起步','停車完了　安全確認後に発車'),'#ffce80');
    }
    return;
  }
  if(remain < -BERTH_TOLERANCE){
    if(remain < -60&&!EV.severeOverrun){
      EV.severeOverrun=true;EV.res.push(['オーバーラン',0,-15]);
      pop('オーバーラン　−15 s','#ff6644',true);
    }
    if(EV.severeOverrun&&remain < -60){notch=-9;CTRL.cruise=false;}
    if(v===0&&!EV.missedStop){
      EV.missedStop=true;notch=-5;CTRL.cruise=false;up();
    }
    return;
  }
  if(v===0 && atMarker() && notch<=0 && t>3){ if(notch<=-5){ comfort=Math.max(0,comfort-18); comfMin=Math.min(comfMin,comfort); pop('停車衝動','#ff8a6a'); } const err=(pos-lg.stopS)*100, late=t-lg.run, ae=Math.abs(err), al=Math.abs(late);
    const stopG=ae<=10?'PERFECT':ae<=50?'GREAT':ae<=150?'GOOD':'';
    let score=Math.max(0,Math.round(1000-Math.min(600,ae*3)-Math.min(300,al*12)-Math.min(200,limitHit*40)));
    const bonus=[], pen=[];
    if(stopG==='PERFECT') bonus.push(['停車 PERFECT',300,5]); else if(stopG==='GREAT') bonus.push(['停車 GREAT',150,3]); else if(stopG==='GOOD') bonus.push(['停車 GOOD',50,1]);
    if(al<=1) bonus.push(['定時 PERFECT',200,2]); else if(al<=3) bonus.push(['定時 GREAT',100,1]);
    if(stopG==='PERFECT') perfN++; if(al<=1) perfN++;
    if(!EV.collision&&!EV.severeOverrun&&limitHit<0.2&&!atsTrips&&!ebUsed&&jerks<3) bonus.push(['安全運転',150,1]);
    if(al>3) pen.push([(late<0?'早着 ':'遅延 ')+Math.round(al)+' 秒',0,-Math.min(10,Math.round(al-3))]);
    if(limitHit>=0.2) pen.push(['速度超過',-100,-Math.ceil(limitHit)]);
    if(atsTrips) pen.push(['ATS 作動 ×'+atsTrips,-150*atsTrips,-5*atsTrips]);
    if(ebUsed&&!EV.ebOK) pen.push(['非常ブレーキ',-50,-2]);
    const ride=comfortMark(comfMin,RUSH);
    if(ride.grade)(ride.grade>0?bonus:pen).push([ride.grade>0?'乗り心地 良好':'乗り心地 不良',ride.points,ride.seconds,'comfort']);
    EV.res.forEach(q=>(q[2]>0?bonus:pen).push(q));
    if(jerks>=3) pen.push(['衝動 ×'+jerks,-20*jerks,-1]);
    const all=bonus.concat(pen); all.forEach(q=>score+=q[1]); score=Math.max(0,score);
    const dBank=all.reduce((a,q)=>a+q[2],0); bank+=dBank;
    result={err,late,limit:limitHit,score,bonus,pen,dBank,ride}; total+=score; state='stopped'; resultT=0; annT=0; callOut('停車，好！');
    thunk(0.22); hiss(0.14,1.3); tStop=t; pendingK=leg+1;
    // Commit the whole arrival before replay, even if the tab closes before door opening.
    STORY.recordStop(pendingK);SHIFT.arrived();
    { let i=hist.length-1; while(i>0&&hist[i][1]>lg.stopS-110) i--; rStart=Math.max(hist[i]?hist[i][0]:tStop-9,tStop-16); }
    pop(stopG?'停車  '+stopG:'停車',stopG==='PERFECT'?'#ffe060':stopG==='GREAT'?'#8fe0ff':'#dfe7ec',true);
    pop('持ち時間  '+(dBank>=0?'+':'')+dBank+' 秒',dBank>=0?'#8fe0a0':'#ff8a6a');
    up();camMode='platform'; cineT=0; camFov0=camera.fov; }
}
// arrival: the last seconds of the run are replayed from the platform, then the doors open
const REPLAY=9; let rStart=0; const dtGuard=()=>0.2; let hist=[], tStop=0, pendingK=null, doorsGo=false, replayS=null, camFov0=56;
function openDoors(){
  if(pendingK!==leg+1||state!=='stopped'||v!==0||!atMarker()||brakeLocked())return; const k=pendingK, lg=L(); pendingK=null; doorsGo=true;
  // Preserve the recorded stopping error, then berth at the reference
  // point for the platform sequence. Keep opening on the simulation clock.
  pos=lg.stopS;
  stopClock=0;doorOpen=false;EXCHANGE.open(k);STORY.reach(k);
}
function doorTiming(dt){
  if(!doorsGo||state!=='stopped'||stopClock<0)return;
  const prev=stopClock;stopClock+=dt;
  if(prev<.5&&stopClock>=.5){
    doorOpen=true;thunk(.089);hiss(.061,.68);playClip('dooropen',.67);
    note(1047,0,.4,.044);note(1319,.2,.5,.043);
  }
  if(prev<.9&&stopClock>=.9&&!STORY.active)playClip('arr'+leg,.9,true);
}
function histPos(tt){ if(!hist.length) return pos; if(tt<=hist[0][0]) return hist[0][1]; for(let i=hist.length-1;i>0;i--){ const a=hist[i-1], b=hist[i];
  if(tt>=a[0]){ const u=(tt-a[0])/Math.max(1e-6,b[0]-a[0]); return a[1]+(b[1]-a[1])*clamp(u,0,1); } } return pos; }
function airModel(dt){ const target=notch<0?(notch===-9?4.4:[0,0.5,0.9,1.3,1.7,2.1,2.6,3.0,3.5][-notch]):0;
  const was=bc; bc+=(target-bc)*Math.min(1,dt*(target>bc?2.2:3.0)); if(was-bc>0.004) mr-=(was-bc)*0.05;
  if(mr<7.6) comp=true; if(mr>8.8) comp=false; if(comp) mr+=dt*0.12; mr=Math.min(9,mr);
  if(prevNotch<0 && notch>=0 && bc>0.6) hiss(0.12); prevNotch=notch; }
// ═══════════════════════════════════════════════════════════════
