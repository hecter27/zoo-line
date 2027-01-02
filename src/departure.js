// The driver waits for the rear guard's clearance. During the final
// shift the successor rides in the rear compartment as an observer.
const OPEN=(()=>{
  let on=false,t=0,guard,sleeve,right,left,step=0,clock=false,platform=false;
  const eye=new THREE.Vector3(),aim=new THREE.Vector3(),pi=Math.PI;
  const ease=(x,a,b)=>smooth((x-a)/(b-a)),pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
  const rear=()=>pos-TRAIN_LEN+.75;
  let lead,trainee,origin,aboard=true;
  const door=()=>ownSet[CAR_N-1].userData.crew;
  function start(first){
    CAB.center(true);
    origin=first;
    lead=RELAY.actor(STORY.active?'senior':'junior');
    trainee=STORY.active?RELAY.actor('junior'):null;
    RELAY.platform(lead);
    if(trainee){
      if(first)RELAY.platform(trainee);else RELAY.stow(trainee);
    }
    guard=lead.o;sleeve=lead.q.legs[3].g;right=lead.right;left=lead.left;
    on=true;aboard=false;t=first&&trainee?-STORY.greeting-RELAY.walkTime:0;
    step=0;clock=platform=false;camMode='platform';
    camFov0=W<H?58:48;cineT=99;replayS=null;
    camera.fov=camFov0;camera.updateProjectionMatrix();update(0);
  }
  function secure(){
    RELAY.putAway();RELAY.stow(lead);RELAY.stow(trainee);aboard=true;
  }
  function secured(){
    return aboard&&RELAY.inside(lead)&&RELAY.inside(trainee)&&Math.abs(door().m.position.z-door().z0)<.001;
  }
  function end(){
    if(!on)return;
    secure();on=false;STORY.clear();
    door().m.position.z=door().z0;
    window.DBG_CAM=null;camMode='cab';camera.fov=camFov0;camera.updateProjectionMatrix();
  }
  function update(dt){
    if(!on)return;
    const before=t;t+=dt;
    STORY.guard(dt,t<0?t+RELAY.walkTime:t);
    const dr=door();
    if(t<0){
      step=8;
      dr.m.position.z=dr.z0+.77*ease(t,-2.91,-2.14);
      RELAY.exchange(rear(),t,lead,trainee,eye,aim);
      window.DBG_CAM={p:eye,t:aim};return;
    }
    if(before<0){RELAY.putAway();RELAY.stow(trainee);}
    const k=bseq.latched==null?-10:boardT-bseq.latched;
    const open=origin?1:ease(t,0,.67);
    dr.m.position.z=dr.z0+.77*open*(1-ease(k,4.87,5.36));
    if(k>=4.83){
      if(!aboard)secure();
      // Let the guard turn back toward the platform behind the
      // sliding door. Hide the interior only after the leaf has shut.
      guard.rotation.y=-pi/2-pi*ease(k,4.83,5.34);
      guard.visible=k<5.36;
      step=9;return;
    }
    const z=rear(),u=origin?ease(t,0,1.85):ease(t,.74,2.24),enter=ease(k,3.62,4.77);
    const lat=-3.04+2.52*(enter+(origin?0:1-u)),off=origin?-2.18*(1-u):0;
    P(z+off,lat,PLAT_Y,guard.position);
    const walking=u>0&&u<1||enter>0&&enter<1;
    const watch=origin?t:t-.69;
    const reading=pulse(watch,1.44,1.93,2.94,3.38);
    const first=pulse(watch,3.29,3.86,4.95,5.46);
    const latch=pulse(k,-.38,.18,1.25,1.59);
    const scan=pulse(k,1.32,1.88,2.96,3.37);
    const point=first+latch+scan;
    const check=pulse(watch,3.42,3.88,4.08,4.42)+pulse(k,-.24,.15,.34,.68)+pulse(k,1.46,1.8,2.05,2.38);
    const turn=ease(k,3.04,3.73);
    guard.rotation.y=rotY(z)+pi+(origin?0:pi*.5*(1-ease(t,1.89,2.54)))-.37*reading-.39*latch-turn*pi*.5;
    lead.q.sill=smooth(1-Math.abs(lat+1.67)/.62);
    LP.pose(guard,walking?'walk':'stand',t*1.21%1);
    const q=guard.userData.lp,arm=q.legs[2].g;
    q.eyes.morphTargetInfluences[4]=VOICES.mouth();
    q.eyes.morphTargetInfluences[1]=clamp(q.eyes.morphTargetInfluences[1]*.32+.62*reading-.74*first-.43*latch+.74*scan,-1,1);
    q.head.rotation.x=.51*reading+.17*latch+.092*point*Math.sin(t*5.46)+.022*Math.sin(t*2.1);
    q.head.rotation.y=.51*reading-.23*first-.35*latch+.37*scan-.24*turn;
    if(watch>5.46&&k<0)q.head.rotation.y=.36*Math.sin(t*1.8)-.21;
    const gait=walking?Math.sin(t*7.602)*.27:0;
    arm.rotation.set(gait-.87*reading,-.62*reading,.075-.15*reading,'YXZ');
    left.bend(-.12-1.22*reading);
    sleeve.rotation.order='YXZ';sleeve.rotation.set(-.07-gait-point*1.31+check*.71+.18*latch,.13*point,-.082-.19*check,'YXZ');
    right.bend(-.11-.19*point-1.63*check);right.wrist.rotation.x=-.087*point;
    right.index.rotation.x=-1.64*(1-point);right.index.scale.y=.46+.54*point;
    guard.visible=true;
    if(watch>=1.9&&!clock){clock=true;playClip('clock',.83);}
    if(watch>=3.79&&!platform){platform=true;playClip('platformcheck',.85);}
    step=k>=3.31?6:k>=1.52?5:k>=-.01?4:bseq.chime?3:watch>=3.3?2:watch>=1.55?1:origin?0:7;
    const port=W<H;
    if(!origin&&watch<1.63){
      P(z+1.65,-5.41,PLAT_Y+1.44,eye);P(z,-1.56-1.24*u,PLAT_Y+1.04,aim);
    }else if(t<1.63){
      P(z+2.05+u*.44,-4.82,PLAT_Y+1.07,eye);P(z+off,lat,PLAT_Y+1.01,aim);
    }else if(watch<5.52||k>-.1&&k<3.32){
      const d=port?1.62:1.24;
      P(z+d+.1*Math.sin(t*.85),-3.98,PLAT_Y+1.34,eye);
      P(z+.17,lat,PLAT_Y+1.213,aim);
    }else if(k>=3.32){
      const pan=ease(k,3.32,4.8);
      P(z-1.16+.81*pan,port?-5.98:-5.04,PLAT_Y+1.47,eye);
      P(z,-2.63+1.26*pan,PLAT_Y+1.00,aim);
    }else{
      const back=port?2.21:1.46;
      P(z-back,-5.88-.13*Math.cos(t*.81),PLAT_Y+1.48,eye);
      P(z+(port?.48:1.03),lat+.42,PLAT_Y+1.04,aim);
    }
    window.DBG_CAM={p:eye,t:aim};
  }
  function caption(g){
    const rows=[
      ['巡視列車尾端','最後部確認'],['確認發車時刻','発車時刻確認'],
      ['確認月台安全','ホーム安全確認'],['確認乘降與關門','乗降確認・閉扉'],
      ['確認車門關妥','戸閉確認'],['確認列車側面','車側安全確認'],['返回乘務室','乗務員室へ'],
      ['車掌下車確認','車掌降車'],['新任車掌上車','新人車掌が乗車'],['乘務門關閉','乗務員扉を閉めます']
    ];
    const [cn,jp]=rows[step],x=LY.left+11,y=H-LY.bottom-60;
    g.save();const grad=g.createLinearGradient(0,y-28,0,H);grad.addColorStop(0,'#05121400');grad.addColorStop(1,'#040d12fa');
    g.fillStyle=grad;g.fillRect(0,y-28,W,H-y+28);g.fillStyle='#57cead';g.fillRect(x,y+6,3,40);
    ink(g,STATIONS[leg].name+'   /   1742M',x+12,y+14,13,'#c9ebe2','left');
    ink(g,txt(cn,jp),x+12,y+37,17,'#fff','left',650,LY.right-x-120);
    g.restore();
  }
  return {start,end,secured,update,caption,get on(){return on;},get t(){return t;},rear};
})();
