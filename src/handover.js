// One pair of articulated conductors for the whole service. Seat positions
// are in the last car's local coordinates, even when the cab view culls it.
const RELAY=(()=>{
  const pair={},pi=Math.PI,from=new THREE.Vector3(),to=new THREE.Vector3();
  const ease=(x,a,b)=>smooth((x-a)/(b-a));
  let book;
  function actor(role){
    if(pair[role])return pair[role];
    const o=CREW.member(role),q=o.userData.lp;
    const right=CREW.bind(q.legs[3].g),left=CREW.bind(q.legs[2].g);
    CREW.timepiece(left.elbow,clockTex);
    return pair[role]={o,q,right,left,role};
  }
  function platform(a){
    scene.add(a.o);a.o.visible=true;
    const {q,right,left}=a;
    q.G.rotation.x=q.G.position.z=q.sill=0;
    q.head.rotation.set(0,0,0);
    for(const i of [2,3]){
      q.legs[i].g.position.y=.854;
      q.legs[i].g.rotation.set(0,0,i===2?.08:-.08,'YXZ');
    }
    right.wrist.rotation.x=0;right.index.rotation.x=-1.64;right.index.scale.y=.46;
    left.bend(-.14);right.bend(-.14);
  }
  function stow(a){
    if(!a)return;
    const car=ownSet[CAR_N-1];
    if(a.o.parent!==car)car.add(a.o);
    a.o.position.set(a.role==='senior'?.61:-.4,PLAT_Y-Y_RT,car.userData.crew.z0+.12);
    a.o.rotation.y=pi;a.o.visible=false;
  }
  function inside(a){
    return !a||a.o.parent===ownSet[CAR_N-1]&&Math.abs(a.o.position.x)<1;
  }
  function bow(q,angle){
    q.G.rotation.x=angle;q.G.position.z=-.46*q.k*Math.sin(angle);
    q.G.position.y+=.46*q.k*(1-Math.cos(angle));
    for(let i=0;i<2;i++)q.legs[i].g.rotation.x-=angle;
  }
  function notebook(){
    const g=bodyTools(),cover=0x134538,gold=0xe6b967;
    g.block(0xf1dcae,0,0,0,.025,.207,.152);
    for(const sign of [-1,1])g.block(cover,.015*sign,0,0,.006,.218,.164);
    g.block(cover,0,0,-.08,.036,.218,.01);
    for(const y of [-.102,.102]){
      g.block(gold,-.019,y,0,.002,.002,.15);
      g.block(gold,-.019,y,.074,.003,.012,.014);
    }
    for(const z of [-.074,.074])g.block(gold,-.019,0,z,.002,.205,.002);
    g.block(0x9c3727,0,-.12,.026,.002,.04,.013);
    const m=new THREE.Mesh(g.finish(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.69,side:THREE.DoubleSide}));
    const label=ctex(256,256,(ctx,w,h)=>{
      ctx.textAlign='center';ctx.fillStyle='#ffdd8b';ctx.font='bold 48px '+FONT_JP;
      ctx.fillText('乗務手帳',w/2,142);ctx.font='bold 27px '+FONT_JP;ctx.fillText('環 海 線',w/2,202);
      ctx.strokeStyle='#e2c27f';ctx.lineWidth=6;ctx.beginPath();ctx.arc(128,52,27,0,2*pi);ctx.stroke();
      for(let j=0;j<8;j++){ctx.beginPath();ctx.moveTo(128,52);ctx.lineTo(128+27*Math.cos(j*pi/4),52+27*Math.sin(j*pi/4));ctx.stroke();}
    });
    const stamp=new THREE.Mesh(new THREE.PlaneGeometry(.146,.146),new THREE.MeshBasicMaterial({map:label,transparent:true,depthWrite:false}));
    stamp.position.x=-.021;stamp.rotation.y=-pi/2;m.add(stamp);scene.add(m);
    return m;
  }
  function hold(a,hand,v){
    a.o.updateMatrixWorld(true);
    hand.wrist.localToWorld(v.set(0,-.055,.01));
    v.y+=.055;
  }
  function carry(a){
    if(!book)book=notebook();
    a.q.legs[3].g.rotation.set(-.18,0,-.12);
    a.right.bend(-.49);
    hold(a,a.right,book.position);
    book.rotation.set(0,a.o.rotation.y+.44,0);
    book.visible=a.o.visible;
  }
  function exchange(z,t,old,young,eye,aim){
    if(!book)book=notebook();
    const u=t+STORY.greeting+walkTime,s=z-2.18;
    const rise=ease(u,4.84,7.22),accept=ease(u,6.15,7.85),give=ease(u,7.79,8.54);
    const release=ease(u,8.67,10.33),take=ease(u,8.83,10.51),lower=ease(u,12.72,15.18);
    const walk=ease(t,-3.25,-2.05),turn=ease(t,-2.19,-1.64),enter=ease(t,-1.72,-.13);
    const leaving=ease(t,-3.54,-3.11);
    const nod=ease(u,10.84,11.72)-ease(u,12.03,12.97);
    P(s,-3.04,PLAT_Y,old.o.position);
    old.o.rotation.y=rotY(s)+pi+(.54-.55*rise+.37*release)*(1-leaving);
    const a=old.q;
    LP.pose(old.o,'stand',0);
    a.eyes.morphTargetInfluences[4]=STORY.speaker==='guard'?VOICES.mouth():0;
    a.head.rotation.set(.07+.19*(rise-release)+.12*nod+.024*Math.sin(3.2*u),-.165*(1-leaving),0);
    a.legs[2].g.rotation.set(-.22-1.04*(rise-release),0,.095);
    old.left.bend(-.8-.38*rise+.84*(rise-release)+1.02*release);
    const b=young.q;
    young.o.visible=enter<1;
    P(s+1.13+1.05*walk,-3.04+2.53*enter,PLAT_Y,young.o.position);
    young.o.rotation.y=rotY(s)-.54+.55*accept-.42*take-(pi-.41)*leaving-pi*.5*turn;
    b.sill=smooth(1-Math.abs(young.o.position.x+1.67)/.62);
    LP.pose(young.o,leaving>0&&enter<1?'walk':'stand',u*1.19%1);
    b.eyes.morphTargetInfluences[4]=STORY.speaker==='junior'?VOICES.mouth():0;
    b.head.rotation.set(.025+.22*(accept-take)+.13*nod+.019*Math.sin(3*u),.16*(1-leaving),0);
    bow(b,.33*nod);
    if(!leaving){
      b.legs[3].g.rotation.set(-.08-1.19*accept+1.09*take,0,-.095-.025*lower);
      young.right.bend(-.14-.21*accept-1.62*take+1.48*lower);
    }
    book.visible=young.o.visible;
    if(lower===1)carry(young);
    else{
      hold(old,old.left,from);hold(young,young.right,to);
      book.position.copy(from).lerp(to,give);
      book.rotation.set(.13*(1-rise)-.15*take,rotY(s)+.25*(1-rise)-.36*take+.39*lower,0);
    }
    if(t<=-walkTime){
      const focus=rise-take,port=W<H;
      // On a narrow screen, hold the midpoint between their faces and
      // dolly back based on the horizontal field of view.
      const d=port?Math.max(3.08,1.68*H/W):1.73-.21*focus;
      const pan=.68*(1-rise)-.76*take;
      P(s+.56+pan*(port?.61:1),-3.04-d,PLAT_Y+1.25,eye);
      P(s+.56+(port?.026:.27)*(take+rise-1),-3.04,PLAT_Y+1.073-.008*focus,aim);
    }else if(W<H){
      P(z-2.15,-6.87,PLAT_Y+1.37,eye);P(z-.64,-2.82+.97*enter,PLAT_Y+1,aim);
    }else{
      P(z-2.91,-5.71,PLAT_Y+1.45,eye);P(z-.68,-2.66+enter*.85,PLAT_Y+1,aim);
    }
  }
  const walkTime=3.25;
  return {actor,platform,inside,stow,bow,carry,exchange,walkTime,putAway(){if(book)book.visible=false;}};
})();
