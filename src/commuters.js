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
    // Cut cloth on a curved surface so pockets, lapels, and the collar
    // stay flush at the shoulder. The tessellated strips share the coat draw.
    function trim(k,c,rows){
      const geo=new THREE.BufferGeometry(),xyz=[],ix=[];
      for(const [y,l,r,z0,z1,rise] of rows){
        const p=xyz.length/3;
        for(let i=0;i<=4;i++){
          const f=i*.25;
          xyz.push(l+(r-l)*f,y,z0+(z1-z0)*f+Math.sin(f*Math.PI)*rise);
          if(i&&p)ix.push(p+i-6,p+i-5,p+i,p+i-6,p+i,p+i-1);
        }
      }
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geo.setIndex(ix);geo.computeVertexNormals();return piece(k,c,geo,0,0,0);
    }
    const tint=(base,amount)=>new THREE.Color(base).multiplyScalar(amount).toArray().map(x=>Math.min(255,Math.round(x*255))).reduce((v,b)=>v*256+b,0);
    const braid=tint(coat,1.29),shadow=tint(coat,.69);
    K.biped=true;
    K.body([[0,.704,.131,.096],[0,.718,.156,.117],[0,.75,.161,.121],[0,.79,.161,.121],[0,.84,.15,.113],
      [0,.866,.147,.11],[0,.877,.146,.107],[0,.898,.149,.112],[0,.927,.146,.108],
      [0,1.035,.157,.119],[0,1.103,.181,.12],[0,1.162,.19,.111],[0,1.196,.174,.101],[0,1.235,.081,.067]]
      .map(([z,y,w,d])=>[z,y,w*width,d]),coat,null,22,.003);
    for(const sd of [-1,1]){
      oval(K,coat,sd*.154*width,1.146,.001,.079,.061,.079,-sd*.27);
      const row=(y,l,r,z0,z1,rise)=>[y,sd*l*width,sd*r*width,z0,z1,rise];
      trim(K,shadow,[row(.791,.049,.136,.119,.065,.011),row(.852,.044,.134,.11,.054,.011)]);
      trim(K,braid,[row(.814,.052,.127,.12,.074,.012),row(.82,.043,.134,.12,.063,.013),row(.851,.043,.134,.118,.062,.014)]);
      trim(K,shadow,[row(.851,.041,.135,.119,.063,.013),row(.855,.041,.135,.118,.062,.013)]);
      oval(K,brass,sd*.091*width,.833,.111,.0056,.0056,.003);
      if(office){
        trim(K,0xeee9dc,[row(1.011,0,.009,.13,.13,.002),row(1.158,0,.081,.138,.112,.004),row(1.218,0,.047,.112,.102,.002)]);
        trim(K,0xfffbeb,[row(1.136,.04,.044,.158,.156,0),row(1.195,.017,.07,.161,.146,.006),row(1.224,.027,.046,.137,.13,.003)]);
        trim(K,braid,[row(.977,0,.011,.122,.122,0),row(1.048,.026,.072,.138,.121,.007),row(1.144,.066,.133,.137,.082,.011),
          row(1.161,.074,.113,.125,.094,.006)]);
        trim(K,tint(coat,1.16),[row(1.144,.073,.104,.144,.111,.005),row(1.174,.061,.124,.138,.094,.004),row(1.218,.042,.079,.114,.091,.004)]);
      }
    }
    oval(K,fur,0,1.246,.018,.09,.084,.086);
    if(office){
      trim(K,accent,[[.986,0,.002,.141,.141,0],[1.002,-.026,.026,.14,.14,.004],[1.171,-.013,.013,.146,.146,.003]]);
      trim(K,tint(accent,1.22),[[1.161,-.012,.012,.159,.159,.004],[1.188,-.022,.022,.164,.164,.005],[1.198,-.018,.018,.162,.162,.005]]);
      block(K,brass,.004,1.047,.15,.041,.005,.003,-.055);
      block(K,0xebe6d1,-.119,1.101,.116,.052,.028,.006,.027,-.48);
      block(K,0x214950,-.118,1.102,.12,.036,.005,.004,.027,-.48);
      oval(K,brass,.115,1.166,.116,.009,.009,.005);
    }else{
      oval(K,accent,0,1.213,.044,.149,.055,.119);
      oval(K,tint(accent,.83),.008,1.18,.051,.141,.033,.102,-.081);
      const end=(y,z)=>[y,-.111+(y-1)*.22,-.044+(y-1)*.22,z,z-.003,.004];
      trim(K,accent,[end(.982,.154),end(1.033,.157),end(1.088,.143),end(1.159,.152),end(1.22,.165)]);
      for(const t of [1.008,1.024])trim(K,0xf6dcc3,[end(t,.16),end(t+.007,.16)]);
      for(let i=0;i<9;i++)block(K,i%2?accent:tint(accent,.8),-.112+.0076*i,.974,.153,.004,.021+(i%3)*.003,.004,-.11);
    }
    trim(K,shadow,[[.72,-.005,.002,.121,.121,0],[.79,-.005,.002,.124,.124,0],
      [.87,-.005,.002,.113,.113,0],[.914,-.005,.002,.116,.116,0],[.995,-.005,.002,.122,.122,0]]);
    for(let i=0;i<3;i++){
      const y=.786+i*.089,z=i===1?.116:.124;
      oval(K,shadow,.012,y,z,.013,.013,.004);
      oval(K,brass,.012,y+.002,z+.004,.008,.008,.003);
    }
    for(const s of [-1,1]){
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
      const sleeve=K.leg(s*.18*width,[[0,1.173,.03],[0,1.153,.056],[0,1.12,.063],[-.018,1.01,.052],
        [-.037,.938,.051],[-.026,.902,.046],[-.02,.887,.051],[-.014,.876,.046],[.024,.8,.041],[.028,.791,.045],[.031,.786,.041],[.042,.744,.043],[.043,.729,.038]],coat,null,13);
      const arm=kit(sleeve.parent);
      oval(arm,office?0xf0eadf:accent,0,-.428,.044,.044,.019,.042);
      for(let i=0;i<3;i++)oval(arm,fur,s*(i-1)*.016,-.514,.071,.013,.023,.014);
      if(office)for(let i=0;i<2;i++)oval(arm,brass,.04*s,-.373-i*.026,.035,.005,.008,.008);
      oval(arm,fur,0,-.48,.049,.041,.061,.044);
      oval(arm,fur,-s*.023,-.479,.081,.018,.037,.018);
      if(!backpack&&s===1){
        const l=0x51382c;
        // The leather handle sits between the palm and curled fingers.
        piece(arm,l,new THREE.TorusGeometry(.071,.009,6,16,Math.PI),0,-.565,.049,0,Math.PI/2);
        for(const dz of [-.022,.12]){
          block(arm,l,0,-.572,dz,.02,.041,.018);
          piece(arm,brass,new THREE.TorusGeometry(.013,.003,4,9),0,-.579,dz,0,Math.PI/2);
        }
        if(office){
          block(arm,leather,0,-.70,.045,.112,.251,.356);
          block(arm,l,0,-.642,.045,.123,.105,.363);
          for(const side of [-1,1]){
            for(const dz of [-.073,.163]){
              block(arm,tint(leather,1.33),.058*side,-.70,dz,.011,.206,.026);
              oval(arm,brass,.065*side,-.644,dz,.004,.006,.006);
              block(arm,brass,.065*side,-.684,dz,.008,.03,.036);
              block(arm,l,.07*side,-.684,dz,.003,.019,.026);
              block(arm,brass,.072*side,-.68,dz,.004,.014,.006);
              for(let a=0;a<7;a++)block(arm,0xd6b991,.064*side,-.719-a*.011,dz+.008,.002,.004,.002);
            }
            block(arm,0x351d12,.061*side,-.69,.045,.007,.005,.307);
            block(arm,0xd2a365,.062*side,-.628,.045,.006,.017,.046);
            for(const x of [-.024,.024])block(arm,0x331d15,x,-.705,.045+.176*side,.004,.171,.005);
          }
        }else{
          // Compact ribbed travel cases with a zip track, tags and wheels.
          const shell=[0x316465,0x875042,0x5a5471,0x445a70][variant%4];
          block(arm,shell,0,-.756,.04,.164,.342,.262);
          block(arm,0x23282a,0,-.756,.04,.021,.344,.267);
          for(const side of [-1,1]){
            for(let j=-2;j<=2;j++)oval(arm,tint(shell,1.15),.079*side,-.763,.04+.043*j,.008,.137,.012);
            for(const z of [-.049,.129])oval(arm,0x222322,.054*side,-.931,z,.021,.026,.026);
          }
          block(arm,0xccb98c,0,-.639,.176,.028,.025,.009);
          block(arm,leather,.052,-.585,.098,.125,.012,.015);
          block(arm,0xf6dfaa,.095,-.641,.098,.008,.084,.048,-.12);
          block(arm,accent,.101,-.652,.098,.006,.014,.049,-.12);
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
      block(K,0x422c26,0,.916,-.273,.034,.017,.005);
      block(K,0x2a2021,0,1.066,-.232,.223,.011,.011);
      for(let i=-7;i<=7;i++)block(K,0xc7b99f,i*.013,1.065,-.24,.005,.009,.003);
      for(const side of [-1,1]){
        block(K,leather,.132*side,.926,-.177,.058,.149,.095);
        block(K,accent,.134*side,.984,-.18,.059,.023,.097);
        block(K,brass,.087*side,1.043,-.245,.013,.044,.009,side*.26);
        block(K,leather,.128*side,1.181,-.069,.043,.045,.136);
      }
      piece(K,leather,new THREE.TorusGeometry(.041,.009,5,12,Math.PI),0,1.167,-.149);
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
      block(h,0x383f40,0,.133,.162,.037,.006,.003);
      oval(h,accent,0,.191,0,.012,.009,.012);
      for(let i=-3;i<=3;i++)block(h,0xe4ceb0,i*.016,.118,.211-.002*i*i,.009,.002,.002);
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
        limb.rotation.z=sign*(short?.113:.058);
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
