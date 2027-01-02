// Permanent-way team for both 45 km/h work sites. The actors share one
// articulated work suit. The helmets follow the skull, including on a nod.
const JK=(()=>{
  const navy=0x264058,ink=0x162538,rubber=0x252833,orange=0xfa691d,glove=0xf3f2e4;
  const silver=0xe5e8de,lemon=0xe0eb44,sample=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)));
  const fabric=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide});
  const resin=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,side:THREE.DoubleSide});
  function loft(a,c,rows,n=24,wrinkle=0){
    a.skin(c,rows.map(([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>{
      const u=2*Math.PI*i/n,r=1+wrinkle*(.55*Math.cos(6*u+3*y)+.45*Math.sin(2*u+91*y));
      return [x+w*Math.sin(u)*r,y,z+d*Math.cos(u)*r];
    })),true);
  }
  function uniform(){
    const a=bodyTools();
    for(const s of [-1,1]){
      const x=s*.102;
      // Pleated cargo trousers, waterproof gaiters and toe caps.
      loft(a,navy,[[.12,.071,.077,0,x],[.172,.068,.072,0,x],[.208,.075,.079,0,x],
        [.241,.065,.071,0,x],[.306,.071,.081,.021,x],[.337,.082,.086,.026,x],
        [.371,.074,.081,.02,x],[.456,.083,.088,.011,x],[.641,.096,.11,0,x*.87],
        [.732,.086,.094,0,x*.81]],16,.041);
      a.block(ink,x*1.763,.496,0,.032,.14,.129);
      a.block(navy,x*1.823,.55,.008,.033,.043,.14);
      loft(a,rubber,[[.006,.068,.132,.044,x],[.03,.076,.143,.044,x],[.063,.074,.144,.044,x],
        [.08,.067,.129,.048,x],[.097,.063,.088,.018,x],[.15,.071,.081,0,x]],20);
      loft(a,0x171e29,[[.004,.073,.142,.044,x],[.028,.077,.147,.044,x]],20);
      loft(a,silver,[[.166,.072,.076,0,x],[.19,.076,.08,0,x]],16);
      for(let j=0;j<3;j++)a.block(0x64656b,x,.099+j*.008,.116-.014*j,.072,.009,.011);
    }
    loft(a,navy,[[.598,.152,.109],[.664,.185,.128],[.824,.168,.122],
      [1.046,.21,.136],[1.094,.215,.127],[1.16,.107,.086],[1.228,.086,.083]],28,.023);
    const shell=[[.635,.196,.141],[.648,.201,.144],[.729,.19,.14],[.831,.186,.138],
      [.917,.2,.146],[1.02,.209,.145],[1.09,.21,.132],[1.137,.158,.11],[1.151,.122,.095]];
    loft(a,orange,shell,32,.014);
    // Continuous reflective trim around the back, chest and shoulder.
    for(const y of [.721,.857]){
      loft(a,lemon,[[y-.032,.201,.148],[y+.032,.201,.148]]);
      loft(a,silver,[[y-.019,.202,.15],[y+.019,.202,.15]]);
    }
    for(const s of [-1,1]){
      for(const [c,w,offset] of [[lemon,.033,.009],[silver,.02,.011]]){
        const path=shell.slice(3).map(([y,b,d])=>[y,b,d]);
        const band=side=>path.map(([y,b,d])=>[-1,0,1].map(f=>{
          const x=(.119+(y-.9)*.031)*s+f*w;
          return [x,y,side*(offset+d*Math.sqrt(Math.max(.14,1-(x/b)**2)))];
        }));
        a.skin(c,[...band(1),...band(-1).reverse()]);
      }
      a.block(0xdb4d1c,s*.105,.794,.129,.109,.051,.021);
      a.block(ink,s*.105,.805,.143,.017,.012,.008);
    }
    a.pipe(ink,[[0,.642,.15],[0,.831,.15],[0,1.04,.15],[0,1.15,.101]],.009);
    a.block(silver,0,1.027,.161,.014,.036,.009);
    // Radio, grille and clipped microphone.
    a.block(ink,-.119,.985,.146,.079,.118,.044);
    a.pipe(rubber,[[-.137,1.024,.137],[-.145,1.16,.092]],.006);
    for(let i=0;i<6;i++)a.block(0x566175,-.119,.978+i*.008,.17,.047,.0028,.004);
    a.block(0x82ec92,-.105,.95,.17,.018,.006,.006);
    a.block(ink,.103,.985,.146,.105,.063,.013);
    a.block(silver,.103,.985,.155,.09,.048,.01);
    for(let i=0;i<3;i++)a.block(navy,.116,.998-i*.012,.162,.043-i*.007,.004,.005);
    a.block(0x167962,.076,.985,.162,.016,.031,.005);
    loft(a,ink,[[1.114,.12,.106],[1.17,.112,.105],[1.195,.099,.091]]);
    return a.finish();
  }
  function sleeve(side){
    const a=bodyTools();
    loft(a,navy,[[-.451,.044,.049,.056],[-.427,.044,.05,.052],[-.395,.05,.056,.043],
      [-.316,.056,.061,.015],[-.288,.058,.063,.008],[-.258,.055,.061,0],
      [-.245,.064,.069,-.008],[-.227,.057,.062,-.009],[-.205,.067,.071,-.008],
      [-.095,.066,.071],[-.037,.076,.079],[.012,.074,.077],[.044,.057,.06],[.061,.006,.009]],20,.036);
    loft(a,ink,[[-.456,.048,.052,.058],[-.421,.048,.055,.05]]);
    for(const [y,z,r] of [[-.149,0,.071],[-.369,.034,.055]]){
      loft(a,silver,[[y-.014,r,r+.006,z],[y+.014,r+.003,r+.009,z]],16);
    }
    if(side<0){
      a.oval(glove,0,-.497,.066,.107,.125,.062,16,10);
      a.oval(glove,.05,-.516,.059,.036,.091,.041);
      for(let i=0;i<4;i++){
        const length=[.077,.098,.107,.094][i];
        a.oval(glove,(i-1.5)*.025,-.538-length*.29,.064,.026,length,.033);
      }
    }else{
      a.oval(glove,0,-.491,.062,.103,.139,.099,14,9);
      a.oval(glove,-.038,-.489,.096,.052,.084,.054);
      for(let i=0;i<4;i++)a.oval(glove,(i-1.5)*.022,-.54,.077,.028,.056,.076);
    }
    const geo=a.finish();
    if(side<0){
      // Fold one continuous sleeve around the elbow. The hand follows
      // the forearm rigidly and the material yields around the seam.
      const bent=geo.clone(),pts=bent.attributes.position;
      for(let i=0;i<pts.count;i++){
        const y=pts.getY(i)+.243,z=pts.getZ(i)+.007;
        const u=-1.02*smooth((.062-y)/.124);
        pts.setY(i,y*Math.cos(u)-z*Math.sin(u)-.243);
        pts.setZ(i,z*Math.cos(u)+y*Math.sin(u)-.007);
      }
      bent.computeVertexNormals();
      geo.morphAttributes.position=[pts];
      geo.morphAttributes.normal=[bent.attributes.normal];
    }
    return geo;
  }
  function hardhat(){
    const a=bodyTools(),yellow=0xffc12e;
    // Profile of the shell, with a rolled edge and a projecting peak.
    loft(a,yellow,[[.092,.195,.201],[.104,.202,.214],[.137,.195,.201],
      [.179,.177,.18],[.207,.151,.151],[.231,.106,.108],[.242,.043,.052],[.243,.001,.001]],40);
    loft(a,ink,[[.093,.203,.217],[.103,.205,.218]],40);
    loft(a,0xffd565,[[.102,.21,.229,.008],[.112,.211,.229,.008]],40);
    a.skin(yellow,sample(6,t=>sample(30,u=>{
      const x=u*2-1,z=Math.sqrt(1-x*x);
      return [x*.19,.107-t*.023,.049+z*(.144+t*.103)];
    })));
    for(const side of [-1,1]){
      a.pipe(0xffd155,sample(19,t=>{
        const u=(t-.5)*2.32;
        return [side*.055,.123+Math.cos(u)*.114,Math.sin(u)*.191];
      }),.009,8);
      a.pipe(ink,[[side*.18,.096,.034],[side*.179,.042,.018],[side*.177,-.04,.02],
        [side*.128,-.11,.052],[side*.062,-.146,.075],[0,-.154,.082]],.009);
      for(let j=0;j<3;j++)a.oval(0x805132,side*(.181-.006*Math.abs(j-1)),.158,.042*(j-1),.014,.012,.029);
      a.block(silver,side*.2,.125,0,.007,.019,.107);
    }
    a.oval(0xfffbeb,0,.159,.191,.084,.082,.022,20,10);
    a.block(0x137f50,0,.16,.204,.015,.053,.006);
    a.block(0x137f50,0,.16,.204,.052,.016,.006);
    return a.finish();
  }
  const softSleeve=fabric.clone();
  softSleeve.morphTargets=softSleeve.morphNormals=true;
  const jacket=uniform(),cap=hardhat(),sleeves=[sleeve(-1),sleeve(1)];
  TAILOR.dress(fabric);TAILOR.dress(softSleeve);
  for(const g of [jacket,...sleeves])TAILOR.palette(g,TAILOR.canvas,
    [[silver,TAILOR.brass],[lemon,TAILOR.nylon],[glove,TAILOR.cotton],[rubber,TAILOR.leather]]);
  function worker(kind,scale,width,phase,flag){
    const f=new THREE.Group(),head=new THREE.Group();
    f.scale.set(scale*width,scale,scale);
    f.add(new THREE.Mesh(jacket,fabric),head);
    head.position.set(0,1.329,.022);
    const eyes=WILD.head(kind);eyes.scale.setScalar(.183);
    const hat=new THREE.Mesh(cap,resin);
    if(kind==='otter')hat.scale.set(.97,.84,.96);
    if(kind==='raccoon')hat.scale.set(.927,.947,.965);
    hat.position.y=kind==='otter'?.008:kind==='bear'?.018:.02;
    head.add(eyes,hat);
    const arms=sleeves.map((geo,i)=>{
      const arm=new THREE.Mesh(geo,i?fabric:softSleeve);arm.position.set(i?.209:-.209,1.05,0);
      arm.rotation.z=i?.124:-.124;f.add(arm);return arm;
    });
    // Keep a furled signal flag at the hip. A raised white glove
    // acknowledges the driver without displaying a false stop aspect.
    if(flag){
      const a=bodyTools();
      a.pipe(0x674023,[[.015,-.425,.102],[.015,-.821,.094]],.012);
      loft(a,flag,[[-.811,.027,.021,.094,.016],[-.578,.018,.022,.094,.016]],10,.116);
      loft(a,ink,[[-.64,.025,.026,.094,.016],[-.623,.025,.026,.094,.016]]);
      arms[1].add(new THREE.Mesh(TAILOR.palette(a.finish(),TAILOR.nylon,[]),fabric));
    }
    f.name='保線 '+kind;f.visible=false;scene.add(f);
    return {f,head,arms,kind,eyes,t:phase,raise:0};
  }
  const crew=[
    worker('otter',.967,.99,.26,0xc02b1b),
    worker('raccoon',.939,1,.47),
    worker('panda',1.019,1.13,.67),
    worker('bear',1.07,1.154,.88,0x13885b)
  ];
  const offsets=[-140,60,130,210],facing=[.29,1.13,.89,.341];
  function pose(c,now,amount){
    const t=now*.002+c.t*13;
    c.head.rotation.y=.092*Math.sin(t*.71)-amount*.17;
    c.head.rotation.x=.052*Math.sin(t)-amount*.045;
    c.head.rotation.z=.031*Math.sin(t*.725);
    WILD.express(c,now,false);
    c.arms[0].rotation.set(-.137-amount*1.618+.051*Math.sin(t),-.11-.384*amount,-.152-amount*(.082+.079*Math.sin(t*2.3)),'YXZ');
    c.arms[0].morphTargetInfluences[0]=smooth(amount*1.14);
    c.arms[1].rotation.x=-.16+.063*Math.sin(t*.83);
  }
  const cone=IM(new THREE.ConeGeometry(.18,.55,8),lam(0xf27a1a),27,false,false);
  const lamps=Array.from({length:8},()=>{
    const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xffb020),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
    g.scale.set(1.2,1.2,1);scene.add(g);return g;
  });
  const sign=(label,bg,fg)=>plane(.7,.7,tmat(plainTex(label,bg,fg,40,128,128)),0,0,0,0);
  const signs=[sign('徐予','#f2c21a','#111'),sign('45','#f2c21a','#111'),sign('解','#1f9a4a','#fff')];
  let a,b;
  function moveTo(start){
    if(start===a)return;
    a=start;b=a+320;
    crew.forEach((c,i)=>{
      c.s=a+offsets[i];P(c.s,-3.04,.12,c.f.position);
      c.f.rotation.y=rotY(c.s)+facing[i];c.raise=0;
    });
    lamps.forEach((o,i)=>P(a+i*40,-2.95,.9,o.position));
    signs.forEach((o,i)=>{
      const s=[a-300,a,b][i];
      P(s,-2.6,2.2,o.position);o.rotation.y=rotY(s);
    });
    for(let i=0;i<cone.count;i++)place(cone,i,a+i*12,-2.95,.395);
    cone.instanceMatrix.needsUpdate=true;
  }
  function show(on){
    cone.visible=on;
    for(const c of crew){c.f.visible=on;c.raise=0;}
    for(const g of lamps)g.visible=on;
    for(const m of signs)m.visible=on;
  }
  function tick(now,dt){
    for(const c of crew){
      const d=c.s-pos;
      c.f.visible=d>-55&&d<(Q_LOW?184:308);
      if(!c.f.visible)continue;
      const target=smooth((80-d)/37)*smooth((d+13)/11);
      c.raise+=(target-c.raise)*(1-Math.exp(-dt*6));
      pose(c,now,c.raise);
    }
    lamps.forEach((g,i)=>g.material.opacity=Math.floor(now/450+i)%2?.95:.15);
  }
  const first=LEGS[1];
  moveTo(first.startS+first.dist*.12);show(false);
  return {get a(){return a;},get b(){return b;},crew,cone,moveTo,show,pose,tick};
})();
