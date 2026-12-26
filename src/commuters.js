// Metre-scale commuters. Each outfit is built once, then cloned with the
// animal's own facial rig. Accessories are merged into the associated limb.
const COMMUTERS=(()=>{
  const looks=[
    ['shiba',1.66,0x26374d,0x273443,0xac4639,0x694735,'office'],
    ['rabbit',1.53,0xb26536,0x3c4f59,0xf0bb54,0x634536,'pack'],
    ['fox',1.73,0x456259,0x353333,0xc94f36,0xdfb772,'scarf'],
    ['panda',1.61,0x2b425b,0x28333e,0x6096ae,0x432f23,'office'],
    ['cat',1.45,0x7a3942,0x324c62,0xe6b456,0x40778d,'pack'],
    ['dog',1.71,0xc5a57b,0x4e4844,0x226268,0x603321,'scarf'],
    ['wolf',1.78,0x4a5058,0x232e39,0x1a7067,0x49362d,'office'],
    ['bear',1.72,0x345573,0x675647,0xb45431,0x84482a,'pack'],
    ['redpanda',1.58,0x355c64,0x25354a,0xe2ad52,0x794528,'scarf'],
    ['raccoon',1.69,0x494353,0x323040,0x8b3141,0x473224,'office'],
    ['koala',1.51,0x9c4c49,0x383e46,0xefe2bb,0x74472a,'scarf'],
    ['otter',1.59,0x5d755d,0x433a33,0xb06e3a,0x92502b,'pack'],
    ['snowcat',1.74,0x213d5a,0x202938,0x4198a5,0x3b3228,'office'],
    ['hamster',1.29,0xdba449,0x46586c,0xb34033,0x4e6463,'pack']
  ];
  function dress(variant,K,kit,bakeTo){
    const [kind,height,coat,trousers,accent,leather,style]=looks[variant];
    const office=style==='office',backpack=style==='pack',fur=WILD.data[kind][9];
    const width=kind==='bear'||kind==='panda'?1.16:kind==='cat'?.89:1;
    function piece(k,c,geo,x,y,z,rz=0,ry=0){
      const m=k.cone(c,1,1,x,y,z);
      m.geometry.dispose();m.geometry=geo;m.rotation.set(0,ry,rz);return m;
    }
    function block(k,c,x,y,z,w,h,d,rz=0,ry=0){
      // Sweep a rounded seam around all twelve edges including the short
      // end of a briefcase. Only the leather panels need this topology.
      const r=Math.min(.032,w*.298,h*.298,d*.298);
      if(r<.011)return piece(k,c,new THREE.BoxGeometry(w,h,d),x,y,z,rz,ry);
      const geo=new THREE.BoxGeometry(w,h,d,5,5,5),p=geo.attributes.position,n=geo.attributes.normal;
      const v=new THREE.Vector3(),q=new THREE.Vector3(),core=new THREE.Vector3(w/2-r,h/2-r,d/2-r);
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i);
        for(const axis of ['x','y','z']){
          const u=v[axis],t=Math.round(Math.abs(u)/(core[axis]+r)*5);
          q[axis]=Math.sign(u)*core[axis];v[axis]=Math.sign(u)*(t-1);
        }
        v.normalize();n.setXYZ(i,v.x,v.y,v.z);
        q.addScaledVector(v,r);p.setXYZ(i,q.x,q.y,q.z);
      }
      return piece(k,c,geo,x,y,z,rz,ry);
    }
    function oval(k,c,x,y,z,a,b,d,rz=0){
      const small=Math.max(a,b,d)<.048;
      const m=piece(k,c,new THREE.SphereGeometry(1,small?7:12,small?5:8),x,y,z,rz);
      m.scale.set(a,b,d);return m;
    }
    const brass=0xd9b674;
    K.biped=true;
    K.body([[0,.704,.132,.094],[0,.731,.161,.115],[0,.79,.16,.122],[0,.861,.145,.107],
      [0,1.035,.15,.117],[0,1.153,.184,.11],[0,1.19,.178,.098],[0,1.235,.081,.067]]
      .map(([z,y,w,d])=>[z,y,w*width,d]),coat,null,20,.001);
    // Woven hems, a tailored shoulder, lapels and a cuff break up the
    // straight coat outline. Bake all trim with its garment.
    for(const sd of [-1,1]){
      oval(K,coat,sd*.154*width,1.147,.001,.076,.062,.079,-sd*.27);
      for(let j=0;j<3;j++)oval(K,coat,sd*.112*width,.778+.018*j,.08,.047,.008,.012,-sd*.14);
      if(office)oval(K,0xd0cac1,sd*.041,1.186,.121,.017,.051,.01,sd*.384);
    }
    oval(K,fur,0,1.246,.018,.09,.084,.086);
    if(office){
      oval(K,0xf4efdb,0,1.143,.107,.073,.107,.019);
      block(K,accent,0,1.12,.13,.033,.18,.01);
      oval(K,accent,0,1.184,.136,.024,.022,.013);
      for(const s of [-1,1])oval(K,coat,s*.059,1.106,.123,.025,.134,.014,-s*.42);
      block(K,0xbecac8,-.098,1.084,.126,.056,.027,.008);
      block(K,0x274850,-.093,1.084,.131,.025,.006,.004);
    }else{
      oval(K,accent,0,1.213,.044,.147,.056,.117);
      oval(K,accent,-.071,1.105,.13,.036,.16,.018,-.19);
      for(const t of [0,.026])block(K,0xf6dcc3,-.091,.994+t,.149,.069,.009,.004,-.19);
    }
    block(K,0x182329,0,.875,.117,.007,.27,.007);
    for(let i=0;i<3;i++)oval(K,brass,.012,.83+i*.078,.123,.009,.009,.004);
    for(const s of [-1,1]){
      block(K,coat,.112*width*s,.844,.091,.069,.028,.039,s*.18);
      const leg=K.leg(s*.086,[[0,.76,.078],[0,.64,.081],[.012,.452,.063],[.021,.405,.066],[.007,.34,.058],
        [0,.164,.05],[0,.116,.055],[-.005,.095,.042],[-.016,.063,.051],[.011,.04,.055,.04],[.079,.043,.054,.039],[.128,.036,.046,.029],[.147,.028,.026,.02]],
        trousers,(p,n,b)=>p.y<.101?C(p.y<.027?0x16191a:office?0x302723:0xece1c9):b,13);
      // Knee flex is an independent morph. This leaves the shoe planted
      // during the weight-bearing half of a step.
      const p=leg.geometry.attributes.position,flex=p.clone();
      for(let i=0;i<p.count;i++){
        const t=clamp(-p.getY(i)/.76,0,1);
        flex.setZ(i,p.getZ(i)+Math.sin(Math.PI*t)*.118-.092*t*t);
        flex.setY(i,p.getY(i)+.093*t*t);
      }
      leg.geometry.morphAttributes.position=[flex];leg.material=COMMUTERS.flex;leg.updateMorphTargets();
    }
    for(const s of [-1,1]){
      const sleeve=K.leg(s*.18*width,[[0,1.16,.041],[0,1.125,.06],[-.018,1.01,.052],
        [-.037,.938,.051],[-.026,.902,.046],[.031,.786,.041],[.042,.744,.043],[.043,.729,.038]],coat,null,13);
      const arm=kit(sleeve.parent);
      oval(arm,office?0xf0eadf:accent,0,-.428,.044,.044,.019,.042);
      for(let i=0;i<3;i++)oval(arm,fur,s*(i-1)*.016,-.514,.071,.013,.023,.014);
      if(office)for(let i=0;i<2;i++)oval(arm,brass,.04*s,-.373-i*.026,.035,.005,.008,.008);
      oval(arm,fur,0,-.48,.049,.041,.061,.044);
      oval(arm,fur,-s*.023,-.479,.081,.018,.037,.018);
      if(!backpack&&s===1){
        const l=0x51382c;
        block(arm,l,0,-.49,.048,.019,.021,.104);
        for(const dz of [-.045,.139])block(arm,l,0,-.535,dz,.017,.11,.018);
        block(arm,leather,0,-.70,.045,.106,.254,.368);
        block(arm,l,0,-.644,.045,.114,.104,.375);
        for(const side of [-1,1]){
          for(const dz of [-.088,.178]){
            block(arm,0x905938,.056*side,-.70,dz,.009,.202,.019);
            oval(arm,brass,.061*side,-.655,dz,.003,.006,.006);
          }
          block(arm,brass,.06*side,-.692,.045,.009,.032,.048);
          block(arm,0x3c2718,.061*side,-.661,.045,.009,.011,.259);
        }
      }
      if(backpack){
        oval(K,leather,.121*s,1.112,.099,.021,.139,.024,-s*.15);
        block(K,brass,.116*s,1.063,.123,.034,.022,.007);
      }
    }
    if(backpack){
      oval(K,leather,0,.976,-.154,.159,.21,.093);
      block(K,leather,0,.96,-.166,.256,.269,.143);
      block(K,accent,0,.911,-.236,.206,.133,.044);
      block(K,0x4a332d,0,.958,-.262,.211,.013,.008);
      block(K,brass,0,.916,-.266,.053,.036,.01);
    }
    const face=new THREE.Group(),h=kit(face);
    K.head=face;face.position.set(0,1.392,.041);
    const r=kind==='rabbit'?.168:kind==='panda'||kind==='koala'?.207:kind==='hamster'?.234:.192;
    if(variant===3||variant===6){
      for(const s of [-1,1]){
        piece(h,0x2b2520,new THREE.TorusGeometry(.044,.0039,4,18),s*.073,.022,variant===6?.158:.177);
        block(h,0x382c23,s*.134,.028,.107,.007,.008,.14,0,s*-.28);
      }
      block(h,brass,0,.032,variant===6?.16:.179,.062,.006,.009);
    }
    if(backpack){
      oval(h,accent,0,.126,0,.164,kind==='rabbit'?.045:.066,.158);
      oval(h,accent,0,.105,.118,.15,.014,.114);
      block(h,0xe9e1c3,0,.134,.156,.052,.025,.009);
    }
    if(variant===10||variant===9){
      // Ear cushions and a narrow padded headband.
      piece(h,0x302e30,new THREE.TorusGeometry(.219,.011,5,23,Math.PI),0,.014,-.034);
      for(const side of [-1,1]){
        oval(h,0x282729,side*.202,-.012,-.031,.041,.082,.067);
        oval(h,accent,side*.229,-.012,-.033,.022,.064,.054);
      }
    }
    if(kind==='redpanda'||kind==='raccoon'){
      const tail=kind==='redpanda'?[0x87321c,0xd38748]:[0x312c2a,0x99846f];
      for(let j=0;j<7;j++){
        oval(K,tail[j%2],.068+.036*j,.822-.054*j,-.165-.046*j,.085-j*.003,.083,.078);
      }
    }
    if(variant===12||variant===9){
      for(const side of [-1,1])block(K,0xe1dfca,.066*side,1.181,.117,.086,.05,.027,side*.5);
      block(K,brass,.112,1.041,.112,.039,.012,.009);
    }
    bakeTo(face);
    const skull=WILD.head(kind);skull.scale.setScalar(r);face.add(skull);
  }
  function stride(Q,walking,u,now){
    const t=now*.001+Q.t*8;
    const lead=Math.sin(u),weight=Math.cos(2*u);
    for(let i=0;i<4;i++){
      const limb=Q.legs[i].g,sign=i%2?1:-1;
      if(i<2){
        const lift=Math.max(0,Math.cos(u)*sign);
        limb.rotation.x=walking?sign*.399*lead:sign*.031;
        limb.children[0].morphTargetInfluences[0]=walking?lift*lift:0;
        limb.scale.y=1/Math.cos(limb.rotation.x);
      }else{
        const short=i===3&&looks[Q.variant][6]!=='pack';
        limb.rotation.x=walking?-sign*lead*(short?.128:.395):-.065+.032*Math.sin(t*1.31+sign);
        limb.rotation.z=sign*.058;
        if(i===2&&Q.hasUmbrella)limb.rotation.x=-.646+.038*lead;
      }
    }
    Q.G.position.y=Q.base+(walking?.012*(1-weight)*Q.k:0);
    Q.G.rotation.y=walking?.067*lead:0;
    Q.G.rotation.z=walking?.024*Math.cos(u):.008*Math.sin(t*.9);
    Q.head.rotation.y=(Q.look||0)+.124*Math.sin(.9*t)-Q.G.rotation.y*.65;
    Q.head.rotation.x=.034*Math.sin(t*1.41)+(walking?.024*weight:0);
    Q.head.rotation.z=.022*Math.sin(.68*t);
  }
  // A single draw for street umbrellas. The handle starts in the free paw,
  // while the roof stays upright even during shoulder sway.
  function makeParasols(count){
    const panels=[],ink=[],v=(x,y,z)=>new THREE.Vector3(x,y,z);
    const hub=v(.043,1.14,-.19),end=hub.clone().multiplyScalar(1.06);
    const shaft=new THREE.CylinderGeometry(.008,.008,end.length()+.098,6,1,true);
    shaft.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion()
      .setFromUnitVectors(v(0,1,0),end.clone().normalize())));
    shaft.translate(end.x*.46,end.y*.46,end.z*.46);
    panels.push(shaft);
    function shade(geo,k){
      const n=geo.index?geo.index.count:geo.attributes.position.count;
      for(let i=0;i<n;i++)ink.push(k,k,k);
    }
    shade(shaft,.094);
    for(let j=0;j<8;j++){
      const cloth=new THREE.SphereGeometry(.63,4,4,j*Math.PI/4,Math.PI/4,0,1.442);
      const p=cloth.attributes.position;
      for(let i=0;i<p.count;i++){
        const seam=Math.sin(i%5*Math.PI/4)*(i/25);
        p.setY(i,.38*p.getY(i)+.041*seam);
      }
      cloth.translate(hub.x,hub.y-.24,hub.z);cloth.computeVertexNormals();
      panels.push(cloth);shade(cloth,j%2?.74:1.06);
    }
    const g=mergeGeos(panels);
    g.setAttribute('color',new THREE.Float32BufferAttribute(ink,3));
    const o=IM(g,lam(0xffffff,{vertexColors:true,side:THREE.DoubleSide}),count,false,false);
    o.userData.dynamic=true;o.frustumCulled=false;
    return o;
  }
  const rainColors=[0x285a83,0xe09a27,0xae3931,0x277a72,0xa7445e,0x215675,0x334257,0x7b4d39,0x227e84,0x82313c,0xd97565,0x8e7415,0x223d60,0xefd364];
  let parasols;
  function rain(street){
    if(WX!=='rain'){if(parasols)parasols.visible=false;return;}
    if(!parasols)parasols=makeParasols(street.length);
    let n=0;
    for(const {o} of street){
      const q=o.userData.lp;
      if(!o.visible||q.variant===undefined)continue;
      const arm=q.legs[2].g;
      arm.updateWorldMatrix(true,false);
      dummy.position.set(.012,-.48,.059).applyMatrix4(arm.matrixWorld);
      dummy.rotation.set(0,o.rotation.y,0);dummy.scale.setScalar(q.k);dummy.updateMatrix();
      parasols.setMatrixAt(n,dummy.matrix);
      parasols.setColorAt(n++,C(rainColors[q.variant]));
    }
    parasols.count=n;parasols.visible=n>0;
    if(n){parasols.instanceMatrix.needsUpdate=true;parasols.instanceColor.needsUpdate=true;}
  }
  return {dress,looks,stride,rain,flex:null};
})();
