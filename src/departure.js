// Two-person operation on the fictional Kankai line. The guard works from
// the rear, then the driver acknowledges the starting signal in the cab.
const OPEN=(()=>{
  let on=false,t=0,guard,sleeve,elbow,wrist,index,watch,step=0,clock=false,platform=false;
  const eye=new THREE.Vector3(),aim=new THREE.Vector3(),pi=Math.PI;
  const ease=(x,a,b)=>smooth((x-a)/(b-a)),pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
  const rear=()=>pos-TRAIN_LEN+.75;
  function makeGuard(){
    guard=LP.build('shibaDriver');scene.add(guard);
    const q=guard.userData.lp;
    // Right arm has three joints. The glove curls, then the index extends.
    sleeve=q.legs[3].g;sleeve.clear();
    const joint=(parent,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);parent.add(o);return o;};
    elbow=joint(sleeve,0,-.201,0);wrist=joint(elbow,0,-.182,0);index=joint(wrist,.009,-.061,.023);
    function solid(o,geo,c,x,y,z){
      const m=new THREE.Mesh(geo,lam(c));m.position.set(x,y,z);o.add(m);return m;
    }
    function bulb(o,c,x,y,z,a,b,d){
      const m=solid(o,new THREE.SphereGeometry(1,14,10),c,x,y,z);m.scale.set(a,b,d);return m;
    }
    const tube=(o,c,y,r1,r2,h)=>solid(o,new THREE.CylinderGeometry(r1,r2,h,20),c,0,y,0);
    const jacket=0x1d2c44,white=0xfffcf2,brass=0xdca75a;
    bulb(sleeve,jacket,0,-.024,0,.056,.064,.058);
    tube(sleeve,jacket,-.118,.055,.046,.173);
    bulb(elbow,jacket,0,0,0,.047,.048,.048);
    tube(elbow,jacket,-.081,.046,.038,.165);
    tube(elbow,white,-.172,.036,.033,.024);
    for(const y of [-.134,-.15])tube(elbow,brass,y,.041,.041,.006);
    bulb(wrist,white,0,-.033,0,.032,.049,.037);
    bulb(wrist,white,.02,-.039,.021,.02,.034,.017).rotation.z=-.38;
    for(let j=0;j<3;j++)bulb(wrist,white,.011,-.065,-.024+j*.016,.023,.023,.011);
    bulb(index,white,0,-.032,0,.011,.043,.011);
    // Station watch and a red conductor's band distinguish the guard.
    const left=q.legs[2].g;
    watch=joint(left,.028,-.28,.083);
    tube(watch,0x25282f,0,.043,.043,.019).position.z=-.04;
    solid(watch,new THREE.CylinderGeometry(.027,.027,.008,28),brass,0,0,0).rotation.x=pi/2;
    const dial=solid(watch,new THREE.CircleGeometry(.023,32),0xfffbe9,0,0,.005);
    dial.material.map=clockTex;
    const band=tube(left,0xbc2b28,-.106,.057,.056,.052);band.position.z=.012;
    for(const y of [-.131,-.08])tube(left,brass,y,.056,.057,.004).position.z=.012;
    const tag=solid(left,new THREE.BoxGeometry(.075,.039,.007),0xffffff,0,-.104,.067);
    tag.material.map=ctex(128,64,g=>{g.fillStyle='#a42221';g.fillRect(0,0,128,64);g.fillStyle='#fff';g.font='bold 47px '+FONT_ZH;g.fillText('車掌',16,49);});
  }
  function start(){
    CAB.center(true);if(!guard)makeGuard();
    on=true;t=step=0;clock=platform=false;guard.visible=true;camMode='platform';
    camFov0=W<H?58:48;cineT=99;replayS=null;
    camera.fov=camFov0;camera.updateProjectionMatrix();update(0);
  }
  function end(){
    if(!on)return;
    on=false;guard.visible=false;
    const cr=ownSet[CAR_N-1].userData.crew;cr.m.position.z=cr.z0;
    window.DBG_CAM=null;camMode='cab';camera.fov=camFov0;camera.updateProjectionMatrix();
  }
  function update(dt){
    if(!on)return;t+=dt;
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
    q.head.rotation.x=.51*reading+.17*latch+.092*point*Math.sin(t*5.46)+.022*Math.sin(t*2.1);
    q.head.rotation.y=.51*reading-.4*first-.35*latch+.37*scan-.24*turn;
    if(t>5.46&&k<0)q.head.rotation.y=.36*Math.sin(t*1.8)-.21;
    const gait=walking?Math.sin(t*7.602)*.27:0;
    arm.rotation.x=gait-1.63*reading;arm.rotation.z=-.12*reading;arm.rotation.y=-.72*reading;
    sleeve.rotation.order='YXZ';sleeve.rotation.set(-.07-gait-point*1.23+check*.69+.18*latch,.13*point,-.082-.19*check,'YXZ');
    elbow.rotation.x=-.11-.15*point-1.69*check;wrist.rotation.x=-.087*point;
    index.rotation.x=-1.64*(1-point);index.scale.y=.46+.54*point;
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
      ['最後尾巡視','最後部確認','車掌　1742M'],
      ['確認發車時刻','発車時刻確認','時刻、よし！'],
      ['確認月台安全','ホーム安全確認','ホーム、よし！'],
      ['關門預告與乘降確認','乗降確認・閉扉','ドアが閉まります'],
      ['確認車門關妥','戸閉確認','戸閉め、よし！'],
      ['確認列車側面','車側安全確認','側面、よし！'],
      ['返回乘務室','乗務員室へ','車掌　1742M']
    ];
    const [cn,jp,call]=rows[step],x=LY.left+11,y=H-LY.bottom-60;
    g.save();const grad=g.createLinearGradient(0,y-28,0,H);grad.addColorStop(0,'#05121400');grad.addColorStop(1,'#040d12fa');
    g.fillStyle=grad;g.fillRect(0,y-28,W,H-y+28);g.fillStyle='#57cead';g.fillRect(x,y+6,3,40);
    ink(g,STATIONS[leg].name+'   /   '+txt(cn,jp),x+12,y+14,13,'#c9ebe2','left');
    ink(g,call,x+12,y+37,18,'#fff','left');
    ink(g,txt('輕觸略過','タップでスキップ'),LY.right-9,y+37,11,'#dedbd3','right');g.restore();
  }
  return {start,end,update,caption,get on(){return on;},get t(){return t;},rear};
})();
