// The retiring conductor and the successor alight from the rear in turn.
const FAREWELL=(()=>{
  const pi=Math.PI,eye=new THREE.Vector3(),aim=new THREE.Vector3();
  const people=[],grip=new THREE.Vector3(),brim=new THREE.Vector3();
  const glove=new THREE.Vector3(),offset=new THREE.Vector3();
  let guard,senior,junior,arm,receive,cap,banner,flowers,base;
  function build(){
    senior=RELAY.actor('senior');junior=RELAY.actor('junior');
    guard=senior.o;cap=senior.q.head.getObjectByName('serviceCap');
    arm=senior.right;receive=senior.left;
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
      [7,-1.76,-5.16,1],['deer',2.41,-5.52,.88],['elephant',-3.15,-5.98,.68],
      [15,-.45,-5.66,1],[3,.42,-5.72,1],[16,1.36,-5.9,1],[6,-1.36,-5.98,1]]){
      const o=typeof id==='number'?PLATFORM_CAST.actor(id):LP.build(id);
      o.scale.setScalar(scale);scene.add(o);people.push({o,d,x,id});
    }
    const petals=bodyTools();
    for(let i=0;i<15;i++){
      const u=i*2.4,r=.027*Math.sqrt(i),x=Math.cos(u)*r,z=Math.sin(u)*r;
      const y=.232-r*.43+.012*Math.sin(4*i);
      petals.pipe(0x537844,[[0,-.136,0],[0,.05,0],[x,y,z]],.005);
      for(let j=0;j<7;j++){
        const a=j*2*pi/7+.8*i;
        petals.oval([0xffbc68,0xff8397,0xfffae0][i%3],x+.019*Math.sin(a),y+.005*Math.sin(j*3.2),z+.019*Math.cos(a),.027,.023,.027,7,4);
      }
      petals.oval(0xe7a342,x,y+.019,z,.023,.024,.023);
    }
    // Folded paper cone, leaf tips, and a ribbon tied just above the grip.
    const paper=[];
    for(let j=0;j<3;j++)paper.push(Array.from({length:24},(_,i)=>{
      const a=i*pi/12,r=[.019,.061,.11][j]+(i%2)*.006;
      return [r*Math.cos(a),[.012,.092,.142][j]+(j===2?.019*Math.cos(3*a):0),r*Math.sin(a)];
    }));
    petals.skin(0xffdcaf,paper,true);
    for(const s of [-1,1]){
      petals.pipe(0xa72443,[[0,.038,0],[.045*s,.071,.008],[.052*s,.047,.01],[0,.036,0],[.027*s,-.046,.016]],.009);
      petals.oval(0x43733c,.084*s,.167,.041,.042,.082,.015);
    }
    petals.block(0xca3345,0,.035,0,.064,.019,.066);
    flowers=new THREE.Mesh(petals.finish(),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}));
    scene.add(flowers);
  }
  function start(){
    if(!guard)build();
    RELAY.platform(senior);RELAY.platform(junior);
    base=OPEN.rear();camMode='platform';replayS=null;cineT=99;
    const q=guard.userData.lp;
    q.head.add(cap);cap.position.setScalar(0);cap.rotation.set(0,0,0);cap.scale.setScalar(1);
    P(base,-6.78,PLAT_Y,banner.position);banner.rotation.y=rotY(base)+pi/2;
    banner.visible=flowers.visible=true;
    for(const p of people)p.o.visible=true;
    STORY.finish();update(0);
  }
  function update(t){
    // Finish the conversation before the rabbit steps forward.
    const ease=(a,b)=>smooth((t-a)/(b-a)),step=ease(1.12,3.45);
    const cr=ownSet[CAR_N-1].userData.crew;
    cr.m.position.z=cr.z0+.77*ease(0,1)*(1-ease(5.58,6.32));
    guard.visible=t>1.05;
    const q=guard.userData.lp;
    const lookBack=ease(15.7,17)-ease(27.94,29.08);
    const leave=ease(3.51,5.49),aside=ease(5.39,6.82),reply=ease(26.7,27.53)-ease(27.88,28.97);
    const apprentice=junior.o,j=junior.q;
    apprentice.visible=t>3.49;
    P(base+1.15*aside,-.43-2.05*leave-.51*aside,PLAT_Y,apprentice.position);
    apprentice.rotation.y=rotY(base)-pi/2-1.17*(ease(5.09,5.75)-ease(6.34,6.99))+1.22*lookBack;
    j.sill=smooth(1-Math.abs(apprentice.position.x+1.67)/.64);
    LP.pose(apprentice,leave>0&&aside<1?'walk':'stand',t*1.18%1);
    j.head.rotation.set(.055+.14*reply+.02*Math.sin(2*t),.28*lookBack+.16*aside,0);
    j.eyes.morphTargetInfluences[4]=0;
    RELAY.bow(j,.33*reply+.24*(ease(34.25,35.53)-ease(37.04,38.72)));
    RELAY.carry(junior);
    const approach=ease(27.85,29.74),back=ease(31.32,33.35),near=approach-back;
    const offer=ease(28.62,29.95),taken=ease(30.07,30.59),release=ease(30.78,31.45);
    const accept=ease(28.84,29.98),hold=ease(30.77,32.32);
    P(base,-.59-2.41*step,PLAT_Y,guard.position);
    guard.rotation.y=rotY(base)-pi/2-1.19*lookBack;
    q.sill=smooth(1-Math.abs(guard.position.x+1.67)/.64);
    LP.pose(guard,step>0&&step<1?'walk':'stand',(t*1.04)%1);
    q.eyes.morphTargetInfluences[4]=STORY.speaker==='guard'?VOICES.mouth():0;
    const bow=(ease(12.45,13.54)-ease(14.77,15.93))*.56+(ease(34.0,35.3)-ease(37.0,38.78))*.47+.176*(accept-hold);
    RELAY.bow(q,bow);
    q.head.rotation.y=.12*Math.sin(t*1.45)-.1*ease(3.4,4.8)-.12*lookBack;
    q.head.rotation.x=.19*(ease(4.5,5)-ease(7.6,8.2))+.09*bow+.039*Math.sin(t*3)+.18*(offer-hold);
    const reach=ease(9.15,10.23),lift=ease(10.23,10.8),lower=ease(10.8,12.45);
    const shoulder=q.legs[3].g;
    shoulder.position.y=.854+.024*(lift-lower);
    if(t<=3.5){
      arm.bend(-.12);shoulder.rotation.y=0;shoulder.rotation.z=-.06;
    }else{
      shoulder.rotation.set(-.08-1.96*reach-.46*lift+1.80*lower-.12*bow,.25*reach+.03*lower,-.06+.06*reach-.10*lower,'YXZ');
      arm.bend(-.12-.88*reach+.65*lift-1.08*lower);
      q.legs[2].g.rotation.set(-.12-.22*bow-.91*accept+.642*hold,.11*hold,.057+.08*hold,'YXZ');
    }
    receive.bend(-.115-.34*accept-.676*hold);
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
      cap.position.copy(q.head.position).lerp(grip,lift);
      glove.set(0,-.05,.012);receive.wrist.localToWorld(glove);
    }
    // The portrait lens is behind the reception party. Keep the
    // reverse angle clear without moving the guests between shots.
    const reverse=LY.port&&t>=10.1&&t<28.48;
    flowers.visible=!reverse;
    for(const {o,d,x,id} of people){
      o.visible=!reverse;
      if(reverse)continue;
      const l=o.userData.lp,child=id===1;
      const wave=(1-ease(12.5,14))*ease(4.1+Math.abs(d),5.4+Math.abs(d))+ease(31.8,33.8);
      const toes=child?.053*wave*(1+Math.sin(5*t)):0;
      P(base+d-(child?.30*near:0),x+(child?.855*near:0),PLAT_Y+toes,o.position);
      o.rotation.y=rotY(base)+pi/2-Math.atan2(d,-3-x);
      const moving=child&&(approach>0&&approach<1||back>0&&back<1);
      LP.pose(o,moving?'walk':'stand',(2*near)%1);
      if(l.head)l.head.rotation.x+=.22*bow-(child?.16:0);
      if(l.variant!==undefined){
        const r=l.legs[2].g;
        r.rotation.x-=wave*(2.49+.17*Math.sin(t*3.3+4*d));
        r.rotation.z-=wave*((child?.46:.28)+.16*Math.sin(t*4+d));
        if(child){
          const hand=l.legs[3].g;
          hand.rotation.x=-1.21-.13*wave-.291*offer+1.395*release;
          o.updateMatrixWorld(true);
          flowers.position.set(0,-.48,.068);hand.localToWorld(flowers.position);
          // Plant the final step at the actual glove. Anchor to the upper
          // end of the wrap while the guard takes the stems below it.
          if(offer>0){
            offset.subVectors(glove,flowers.position);offset.y=0;
            offset.multiplyScalar(offer*(1-release));
            o.position.add(offset);flowers.position.add(offset);
            glove.y+=.029;
            flowers.position.lerp(glove,taken);
          }
          flowers.rotation.set(.12+.07*hold,0,-.54+.055*Math.sin(t*3)+.88*offer);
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
    else if(t<16&&LY.port)shot(-1.36,-3-Math.max(3.1,1.62*H/W),1.48,.43,-3.15,1.02-.18*bow);
    else if(t<16)shot(-1.56,-4.25,1.4,0,-3,1.09-.29*bow);
    else if(t<28.48){
      const drift=ease(16,28.48);
      shot(.95-.76*drift,LY.port?-3-Math.max(3.14,1.68*H/W):-4.76,1.34,.57,-3,1.065);
    }
    else if(t<32.9){
      lens=LY.port?64:45;
      if(LY.port)shot(-Math.max(3.06,1.85*H/W)+.85*near,-3.89+.18*near,1.22,-.14,-3.86+.42*near,.923);
      else shot(-1.98+.202*near,-3.77+.23*near,1.35-.12*near,-.105,-3.66+.19*near,.985);
    }else{
      const u=ease(32.9,38.8);lens=LY.port?76:49;
      shot(2.47+u*.54,-2.03,1.75+u*.88,0,LY.port?-4.04:-4.58,1.16);
    }
    if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix();}
    window.DBG_CAM={p:eye,t:aim};STORY.finale(t);return t>=43.8;
  }
  function end(){
    STORY.clear();
    const cr=ownSet[CAR_N-1].userData.crew;cr.m.position.z=cr.z0;
    banner.visible=flowers.visible=false;
    senior.q.head.add(cap);cap.position.setScalar(0);cap.rotation.set(0,0,0);
    RELAY.putAway();RELAY.stow(senior);RELAY.stow(junior);
    for(const p of people)p.o.visible=false;
    window.DBG_CAM=null;camera.fov=camFov0;camera.updateProjectionMatrix();
  }
  return {start,update,end};
})();
