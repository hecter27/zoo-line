// Two-person operation on the fictional Kankai line. The guard works from
// the rear, then the driver acknowledges the starting signal in the cab.
const OPEN=(()=>{
  let on=false,t=0,guard,sleeve,right,left,step=0,clock=false,platform=false;
  const eye=new THREE.Vector3(),aim=new THREE.Vector3(),pi=Math.PI;
  const ease=(x,a,b)=>smooth((x-a)/(b-a)),pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
  const rear=()=>pos-TRAIN_LEN+.75;
  function makeGuard(){
    guard=LP.build('shibaDriver');scene.add(guard);
    const q=guard.userData.lp;
    sleeve=q.legs[3].g;
    right=CREW.bind(sleeve);left=CREW.bind(q.legs[2].g);
    CREW.timepiece(left.elbow,clockTex);
  }
  function start(){
    CAB.center(true);if(!guard)makeGuard();
    on=true;t=-STORY.greeting;step=0;clock=platform=false;guard.visible=true;camMode='platform';
    camFov0=W<H?58:48;cineT=99;replayS=null;
    camera.fov=camFov0;camera.updateProjectionMatrix();update(0);
  }
  function end(){
    if(!on)return;
    on=false;guard.visible=false;STORY.clear();
    const cr=ownSet[CAR_N-1].userData.crew;cr.m.position.z=cr.z0;
    window.DBG_CAM=null;camMode='cab';camera.fov=camFov0;camera.updateProjectionMatrix();
  }
  function update(dt){
    if(!on)return;t+=dt;
    STORY.guard(dt,t);
    if(t<0){
      // The new driver's eye line on the platform before the dispatch checks.
      const s=rear()-2.18,u=t+STORY.greeting;
      const nod=pulse(u,2.1,2.45,2.56,3.04),gesture=pulse(u,4.35,5.32,6.58,7.98),leave=ease(t,-1.12,0);
      P(s,-3.04,PLAT_Y,guard.position);guard.rotation.y=rotY(s)+pi+.67*(1-leave);
      LP.pose(guard,'stand',0);
      const q=guard.userData.lp;
      q.eyes.morphTargetInfluences[4]=VOICES.mouth();
      q.head.rotation.x=.18*nod+.023*Math.sin(u*3.1)-.095*gesture;
      q.head.rotation.y=.19*gesture-.18*(1-leave)+.055*Math.sin(u*2);
      sleeve.rotation.set(-.06-gesture*.83,.12,-.065-gesture*.52,'YXZ');
      right.bend(-.14-gesture*.86);left.bend(-.16);
      right.index.rotation.x=-1.62;right.index.scale.y=.46;
      P(s+(W<H?1.85:1.38)+leave*2.6,-3.99-.15*Math.cos(u*.48)-leave*.8,PLAT_Y+1.46,eye);
      P(s,-3.04,PLAT_Y+1.17,aim);window.DBG_CAM={p:eye,t:aim};return;
    }
    const k=bseq.latched==null?-10:boardT-bseq.latched;
    const dr=ownSet[CAR_N-1].userData.crew;
    dr.m.position.z=dr.z0+.77*(1-ease(k,4.79,5.27));
    const z=rear(),u=ease(t,0,1.85),enter=ease(k,3.62,4.77);
    const lat=-3.04+2.52*enter,off=-2.18*(1-u);
    P(z+off,lat,PLAT_Y,guard.position);
    const walking=t<1.82||k>3.56;
    const reading=pulse(t,1.44,1.93,2.94,3.38);
    const first=pulse(t,3.29,3.86,4.95,5.46);
    const latch=pulse(k,-.38,.18,1.25,1.59);
    const scan=pulse(k,1.32,1.88,2.96,3.37);
    const point=first+latch+scan;
    const check=pulse(t,3.42,3.88,4.08,4.42)+pulse(k,-.24,.15,.34,.68)+pulse(k,1.46,1.8,2.05,2.38);
    const turn=ease(k,3.04,3.73);
    guard.rotation.y=rotY(z)+pi-.37*reading-.39*latch-turn*pi*.5;
    LP.pose(guard,walking?'walk':'stand',t*1.21%1);
    const q=guard.userData.lp,arm=q.legs[2].g;
    q.eyes.morphTargetInfluences[4]=VOICES.mouth();
    q.eyes.morphTargetInfluences[1]=clamp(q.eyes.morphTargetInfluences[1]*.32+.62*reading-.74*first-.43*latch+.74*scan,-1,1);
    q.head.rotation.x=.51*reading+.17*latch+.092*point*Math.sin(t*5.46)+.022*Math.sin(t*2.1);
    q.head.rotation.y=.51*reading-.23*first-.35*latch+.37*scan-.24*turn;
    if(t>5.46&&k<0)q.head.rotation.y=.36*Math.sin(t*1.8)-.21;
    const gait=walking?Math.sin(t*7.602)*.27:0;
    arm.rotation.set(gait-.87*reading,-.62*reading,.075-.15*reading,'YXZ');
    left.bend(-.12-1.22*reading);
    sleeve.rotation.order='YXZ';sleeve.rotation.set(-.07-gait-point*1.31+check*.71+.18*latch,.13*point,-.082-.19*check,'YXZ');
    right.bend(-.11-.19*point-1.63*check);right.wrist.rotation.x=-.087*point;
    right.index.rotation.x=-1.64*(1-point);right.index.scale.y=.46+.54*point;
    guard.visible=k<4.84;
    if(t>=1.9&&!clock){clock=true;playClip('clock',.83);}
    if(t>=3.79&&!platform){platform=true;playClip('platformcheck',.85);}
    step=k>=3.31?6:k>=1.52?5:k>=-.01?4:bseq.chime?3:t>=3.3?2:t>=1.55?1:0;
    const port=W<H;
    if(t<1.63){
      P(z+2.05+u*.44,-4.82,PLAT_Y+1.07,eye);P(z+off,lat,PLAT_Y+1.01,aim);
    }else if(t<5.52||k>-.1&&k<3.32){
      const d=port?1.62:1.24;
      P(z+d+.1*Math.sin(t*.85),-3.98,PLAT_Y+1.34,eye);
      P(z+.17,lat,PLAT_Y+1.213,aim);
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
      ['確認車門關妥','戸閉確認'],['確認列車側面','車側安全確認'],['返回乘務室','乗務員室へ']
    ];
    const [cn,jp]=rows[step],x=LY.left+11,y=H-LY.bottom-60;
    g.save();const grad=g.createLinearGradient(0,y-28,0,H);grad.addColorStop(0,'#05121400');grad.addColorStop(1,'#040d12fa');
    g.fillStyle=grad;g.fillRect(0,y-28,W,H-y+28);g.fillStyle='#57cead';g.fillRect(x,y+6,3,40);
    ink(g,STATIONS[leg].name+'   /   1742M',x+12,y+14,13,'#c9ebe2','left');
    ink(g,txt(cn,jp),x+12,y+37,17,'#fff','left',650,LY.right-x-120);
    g.restore();
  }
  return {start,end,update,caption,get on(){return on;},get t(){return t;},rear};
})();
