// A two-person train: the retiree is the guard at the rear, not the driver.
const FAREWELL=(()=>{
  const pi=Math.PI,eye=new THREE.Vector3(),aim=new THREE.Vector3();
  const people=[],grip=new THREE.Vector3(),brim=new THREE.Vector3();
  let guard,arm,cap,banner,flowers,base;
  function build(){
    guard=LP.build('shibaDriver');scene.add(guard);
    const q=guard.userData.lp;cap=q.head.getObjectByName('serviceCap');
    arm=CREW.bind(q.legs[3].g);CREW.timepiece(q.legs[2].g.getObjectByName('elbow'),clockTex);
    const signs=ctex(1536,200,(g,w,h)=>{
      g.fillStyle='#fff2cf';g.fillRect(0,0,w,h);
      g.fillStyle='#166e5b';g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12);
      g.font='bold 95px '+FONT_JP;g.fillStyle='#78301f';g.textAlign='center';g.textBaseline='middle';
      g.fillText('40年間、お疲れさまでした！',w/2,h/2,w-94);
    });
    banner=new THREE.Group();
    const cloth=new THREE.Mesh(new THREE.PlaneGeometry(5.44,.71),new THREE.MeshBasicMaterial({map:signs,side:THREE.DoubleSide}));
    cloth.position.y=2.35;banner.add(cloth);
    for(const s of [-1,1]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.023,.023,2.8,8),lam(0xb49565));
      pole.position.set(s*2.7,1.4,0);banner.add(pole);
    }
    scene.add(banner);
    // Each returning passenger keeps an individual pose and line of sight.
    for(const [id,d,x,scale] of [[1,0,-4.64,.75],[4,-.88,-4.85,.98],[11,.89,-4.83,1],[5,1.78,-5.14,1],
      [7,-1.76,-5.16,1],['deer',2.7,-5.46,.88],['elephant',-3.15,-5.98,.68],
      [15,-.45,-5.66,1],[3,.42,-5.72,1],[16,1.36,-5.9,1],[6,-1.36,-5.98,1]]){
      const o=typeof id==='number'?PLATFORM_CAST.actor(id):LP.build(id);
      o.scale.setScalar(scale);scene.add(o);people.push({o,d,x,id});
    }
    const petals=bodyTools();
    for(let i=0;i<15;i++){
      const u=i*2.4,r=.027*Math.sqrt(i),x=Math.cos(u)*r,z=Math.sin(u)*r;
      const y=.23-r*.55;
      petals.pipe(0x537844,[[0,-.11,0],[0,.05,0],[x,y,z]],.005);
      for(let j=0;j<5;j++){
        const a=j*2*pi/5;
        petals.oval([0xffbc68,0xff8397,0xfffae0][i%3],x+.019*Math.sin(a),y,z+.019*Math.cos(a),.034,.043,.034,7,5);
      }
      petals.oval(0xe7a342,x,y+.019,z,.023,.024,.023);
    }
    petals.block(0xeb8a65,0,0,0,.06,.035,.065);
    flowers=new THREE.Mesh(petals.finish(),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}));
    scene.add(flowers);
  }
  function start(){
    if(!guard)build();
    base=OPEN.rear();camMode='platform';replayS=null;cineT=99;
    const q=guard.userData.lp;
    q.head.add(cap);cap.position.setScalar(0);cap.rotation.set(0,0,0);cap.scale.setScalar(1);
    P(base,-6.78,PLAT_Y,banner.position);banner.rotation.y=rotY(base)+pi/2;
    banner.visible=flowers.visible=true;
    for(const p of people)p.o.visible=true;
    STORY.finish();update(0);
  }
  function update(t){
    const ease=(a,b)=>smooth((t-a)/(b-a)),turn=ease(3.4,4.8),step=ease(1.12,3.45);
    const cr=ownSet[CAR_N-1].userData.crew;
    cr.m.position.z=cr.z0+.77*ease(0,1)*(1-ease(3.7,4.5));
    guard.visible=t>1.05;
    const q=guard.userData.lp;
    const lookBack=ease(15.7,17)-ease(28,30);
    P(base,-.59-2.41*step,PLAT_Y,guard.position);
    guard.rotation.y=rotY(base)-pi/2+.95*lookBack;
    LP.pose(guard,step>0&&step<1?'walk':'stand',(t*1.04)%1);
    const bow=(ease(12.45,13.54)-ease(14.77,15.93))*.56+(ease(31.2,32.5)-ease(34.2,35.98))*.47;
    q.G.rotation.x=bow;
    q.G.position.z=-.46*q.k*Math.sin(bow);
    q.G.position.y+=.46*q.k*(1-Math.cos(bow));
    for(let j=0;j<2;j++)q.legs[j].g.rotation.x-=bow;
    q.head.rotation.y=.12*Math.sin(t*1.45)-.17*turn+.29*lookBack;
    q.head.rotation.x=.19*(ease(4.5,5)-ease(7.6,8.2))+.09*bow+.039*Math.sin(t*3);
    const reach=ease(9.15,10.23),lift=ease(10.23,10.8),lower=ease(10.8,12.45);
    const shoulder=q.legs[3].g;
    shoulder.position.y=.854+.024*(lift-lower);
    if(t<=3.5){
      arm.bend(-.12);shoulder.rotation.y=0;shoulder.rotation.z=-.06;
    }else{
      shoulder.rotation.set(-.08-1.96*reach-.46*lift+1.80*lower-.12*bow,.25*reach+.03*lower,-.06+.06*reach-.10*lower,'YXZ');
      arm.bend(-.12-.88*reach+.65*lift-1.08*lower);
      q.legs[2].g.rotation.x=-.12-.22*bow;
    }
    if(t<10.23&&cap.parent!==q.head){
      q.head.add(cap);cap.position.setScalar(0);cap.rotation.set(0,0,0);
    }
    if(t>=10.23){
      // Keep the peak in the gloved hand even while the torso bends.
      if(cap.parent!==q.G)q.G.add(cap);
      guard.updateMatrixWorld(true);
      grip.set(0,-.045,0);arm.wrist.localToWorld(grip);q.G.worldToLocal(grip);
      cap.rotation.set(-.24*lift-.81*lower,.24*lower,0);
      grip.sub(brim.set(-.078,.087,.16).applyEuler(cap.rotation));
      cap.position.set(0,1.078,.018).lerp(grip,lift);
    }
    for(const {o,d,x,id} of people){
      const l=o.userData.lp,child=id===1;
      const wave=(1-ease(12.5,14))*ease(4.1+Math.abs(d),5.4+Math.abs(d))+ease(29,31);
      const toes=child?.053*wave*(1+Math.sin(5*t)):0;
      P(base+d,x,PLAT_Y+toes,o.position);
      o.rotation.y=rotY(base)+pi/2-Math.atan2(d,-3-x);
      LP.pose(o,'stand',0);
      if(l.head)l.head.rotation.x+=.22*bow-(child?.16:0);
      if(l.variant!==undefined){
        const r=l.legs[2].g;
        r.rotation.x-=wave*(2.49+.17*Math.sin(t*3.3+4*d));
        r.rotation.z-=wave*((child?.46:.28)+.16*Math.sin(t*4+d));
        if(child){
          const hand=l.legs[3].g;
          hand.rotation.x=-1.21-.13*wave;
          o.updateMatrixWorld(true);
          flowers.position.set(0,-.48,.068);hand.localToWorld(flowers.position);
          flowers.rotation.set(.12,0,-.54+.055*Math.sin(t*3));
        }
      }
    }
    let lens=LY.port?60:43;
    const shot=(offset,lat,y,to,at,h)=>{
      P(base+offset,lat,PLAT_Y+y,eye);P(base+to,at,PLAT_Y+h,aim);
    };
    if(t<4.5)shot(-2.71,-4.66,1.51,.12,-1.83-step,1.06);
    else if(t<8.4)shot(-.75,-3.04,1.12+.06*Math.sin(t),0,-4.72,1.02);
    else if(t<10.1){lens=LY.port?77:58;shot(-.38,-1.89,1.79,.05,-5.31,1.46);}
    else if(t<16)shot(1.53,-4.25,1.4,0,-3,1.09-.29*bow);
    else if(t<29.4)shot(-1.18,-4.08+.23*ease(16,29),1.45,0,-3,1.23);
    else{
      const u=ease(29.4,36);lens=LY.port?76:49;
      shot(2.47+u*.54,-2.03,1.75+u*.88,0,LY.port?-4.04:-4.58,1.16);
    }
    if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix();}
    window.DBG_CAM={p:eye,t:aim};STORY.finale(t);return t>=41;
  }
  function end(){
    STORY.clear();
    const cr=ownSet[CAR_N-1].userData.crew;cr.m.position.z=cr.z0;
    banner.visible=flowers.visible=guard.visible=false;
    for(const p of people)p.o.visible=false;
    window.DBG_CAM=null;camera.fov=camFov0;camera.updateProjectionMatrix();
  }
  return {start,update,end};
})();
