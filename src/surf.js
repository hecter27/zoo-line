// Surfboards ride the same analytic crest as ATM.breaker. Feet stay fixed
// to the deck. Each knee is the intersection of two equal length leg bones.
const SURF=(()=>{
  const wetsuit=0x172937,hem=0xf6efe0,kit=[0xff743a,0x159d9f,0xf8bd37,0xe63d59];
  const species=['shiba','redpanda','otter','fox','dog','raccoon','snowcat','cat'];
  const rubber=new THREE.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x353c41});
  const sphere=new THREE.SphereGeometry(1,10,7),rod=new THREE.CylinderGeometry(1,1,1,8);
  const mats=new Map(),templates=new Map();
  function part(parent,shape,c,x,y,z,w,h,d){
    if(!mats.has(c))mats.set(c,lam(c));
    const o=new THREE.Mesh(shape,mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
  }
  function built(group,key,assemble){
    if(!templates.has(key)){
      const sub=new THREE.Group();assemble(sub);templates.set(key,bakeGroup(sub));
    }
    const mesh=new THREE.Mesh(templates.get(key),rubber);group.add(mesh);return mesh;
  }
  function make(i,k){
    const n=i*2+k,kind=species[n%species.length],c=kit[n%4],hair=WILD.data[kind][9];
    const g=new THREE.Group(),pivot=new THREE.Group();g.add(pivot);
    built(pivot,'board'+c,m=>{
      const deck=part(m,new THREE.SphereGeometry(1,28,10),hem,0,0,0,1.336,.072,.382);
      const a=deck.geometry.attributes.position;
      for(let j=0;j<a.count;j++)a.setY(j,a.getY(j)+1.71*Math.pow(Math.abs(a.getX(j)),4));
      deck.geometry.computeVertexNormals();
      part(m,sphere,c,0,.043,0,1.12,.044,.319);
      part(m,sphere,0xffffff,.067,.077,0,1,.018,.04);
      part(m,sphere,wetsuit,.427,.083,0,.337,.017,.241);
      for(const side of [-1,1]){
        part(m,sphere,wetsuit,side*.328,.149,.023,.091,.064,.159).rotation.y=-.26;
        part(m,sphere,hem,side*.328,.115,.023,.094,.029,.162).rotation.y=-.26;
        part(m,sphere,hem,.857,-.089,side*.114,.154,.166,.018).rotation.z=.4;
      }
    });
    const torso=new THREE.Group();pivot.add(torso);
    built(torso,'suit'+c,m=>{
      part(m,sphere,wetsuit,0,.086,0,.19,.222,.142);
      part(m,sphere,c,0,.314,0,.213,.284,.143);
      part(m,sphere,wetsuit,0,.527,0,.125,.116,.108);
      part(m,sphere,hem,.092,.412,.118,.037,.035,.016);
      for(const sign of [-1,1]){
        part(m,sphere,wetsuit,.168*sign,.281,-.017,.047,.196,.126).rotation.z=-sign*.108;
        part(m,sphere,c,sign*.204,.436,0,.095,.096,.1);
      }
    });
    const head=WILD.head(kind);head.position.set(0,.732,.041);head.scale.setScalar(.242);torso.add(head);
    const face={eyes:head,t:n*.063};
    const limbs=[];
    for(const sign of [-1,1]){
      const arm=built(torso,'arm'+kind+c,m=>{
        part(m,sphere,c,0,-.095,0,.082,.159,.083);
        part(m,rod,hem,0,-.194,0,.064,.032,.064);
        part(m,sphere,wetsuit,0,-.311,.038,.056,.162,.056).rotation.x=-.35;
        part(m,sphere,hair,0,-.483,.104,.056,.088,.043).rotation.x=-.37;
        part(m,sphere,hair,-.046,-.455,.128,.026,.054,.027);
      });
      arm.position.set(sign*.221,.437,0);
      const thigh=built(pivot,'thigh',m=>{part(m,sphere,wetsuit,0,0,0,.099,.225,.1);});
      const shin=built(pivot,'shin',m=>{
        part(m,sphere,wetsuit,0,0,0,.078,.212,.077);
        part(m,rod,0x5ab8bd,0,-.116,0,.068,.029,.067);
      });
      limbs.push({sign,arm,thigh,shin});
    }
    const foam=built(pivot,'foam',m=>{
      for(let j=0;j<28;j++){
        const f=(j%14)/14;
        part(m,sphere,0xd8eff0,.43+f*1.36,.036+f*(.065+.148*Math.sin(j*87)),(j<14?1:-1)*(.302+.391*f),.115,.031,.041);
      }
    });
    const hip=new THREE.Vector3(),foot=new THREE.Vector3(),knee=new THREE.Vector3(),dir=new THREE.Vector3();
    const up=new THREE.Vector3(0,1,0),forward=new THREE.Vector3();
    function bone(mesh,a,b){
      mesh.position.lerpVectors(a,b,.5);dir.subVectors(a,b).normalize();mesh.quaternion.setFromUnitVectors(up,dir);
    }
    g.userData.ride=(t,u,len,sy)=>{
      const phase=t*1.52+n*2.589,carve=Math.sin(phase),bend=.5+.5*Math.cos(phase*1.13);
      const along=(k?.157:-.157)+.091*Math.sin(.91*t+n);
      const y=Math.pow(Math.cos(Math.PI*along),.45)*(1.03+.14*Math.sin(17*along)+.08*Math.cos(44*along));
      g.position.set(-.36+.51*Math.sin(21*along)+.14*Math.sin(55*along),y-.084,along*len);
      g.scale.set(1,1/sy,1);
      pivot.rotation.set(.132*carve,.36*carve+.23,-.042+.056*Math.cos(phase*.7),'YXZ');
      foam.scale.x=.83+.33*bend;
      head.rotation.y=-.85+.3*carve;head.rotation.x=.042*Math.cos(phase)-.079;
      WILD.express(face,t*1000,false);
      torso.position.set(.065*carve,.635+.121*bend,-.009);
      torso.rotation.set(.25-.099*bend,-.24,.179+.125*carve);
      for(const {sign,arm,thigh,shin} of limbs){
        arm.rotation.z=sign*(1.18+.176*bend)+.362*carve;arm.rotation.x=.095*sign+.127*Math.sin(phase);
        hip.set(torso.position.x+sign*.096,torso.position.y,.008);
        foot.set(sign*.328,.182,.016);
        dir.subVectors(foot,hip);const d2=dir.lengthSq();dir.normalize();
        forward.set(sign*.44,0,1);forward.addScaledVector(dir,-forward.dot(dir)).normalize();
        knee.lerpVectors(hip,foot,.5).addScaledVector(forward,Math.sqrt(Math.max(.002,.36*.36-.25*d2)));
        bone(thigh,hip,knee);bone(shin,knee,foot);
      }
    };
    return g;
  }
  function wave(q,t){
    const u=(t*.074+q.ph)%1,lat=83-u*50;
    const a=smooth(Math.min(u*12,(1-u)*14));
    const sy=.65+.46*Math.sin(Math.PI*u);
    P(q.s,lat,.158-(1-a)*2.86,q.w.position);q.w.rotation.y=rotY(q.s);q.w.scale.set(1,sy,1);
    const near=Math.abs(pos-q.s)<(Q_LOW?137:221);
    for(const g of q.surf){
      g.visible=near&&TOD!=='night'&&WX!=='rain'&&a>.64;
      if(g.visible)g.userData.ride(t,u,q.len,sy);
    }
  }
  return {make,wave};
})();
