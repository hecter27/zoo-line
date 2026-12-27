// The fork, both contact patches, grips, footrests and saddle all use the
// same reference frame. Wheels rotate by actual travel rather than frame time.
function makeTwoWheelFleet(){
  const rubber=0x15181c,paint=0xffffff,frame=0x31373e,chrome=0xcbd1d1,lamp=0xe0faff;
  const styles=[
    {radius:.237,axle:.618,coat:0x226467,helmet:0xf6dfbe},
    {radius:.277,axle:.707,coat:0x584536,helmet:0x303840},
    {radius:.314,axle:.725,coat:0x273e5b,helmet:0xb74c2d}
  ];
  const palette=styles.map(s=>C(s.helmet));
  function build(k){
    const {radius:r,axle:z,coat}=styles[k],sport=k===1,moto=k===2;
    const t=bodyTools(true),{skin,pipe,block,oval}=t;
    const round=(colour,slices)=>skin(colour,slices.map(([z,y,w,h])=>Array.from({length:14},(_,j)=>{
      const a=j*Math.PI/7;return [w*Math.cos(a),y+h*Math.sin(a),z];
    })),true);
    const stripe=[0xd7c479,0xdfc3a3,0xeae5d7][k],denim=0x293749,boot=0x2c292b;
    // Vary the cross-section at knee, elbow and cuff. The sleeve and
    // trouser leg remain one continuous surface as they turn the corner.
    function cloth(c,pts){
      const rings=pts.map(([x,y,z,r,w=r],i)=>{
        const p=pts[Math.max(0,i-1)],q=pts[Math.min(i+1,pts.length-1)];
        const angle=Math.atan2(q[2]-p[2],q[1]-p[1]);
        return Array.from({length:12},(_,j)=>{
          const a=j*Math.PI/6;
          return [x+r*Math.cos(a),y-w*Math.sin(a)*Math.sin(angle),z+w*Math.sin(a)*Math.cos(angle)];
        });
      });
      skin(c,rings,true);
    }
    round(rubber,[[-.196,.736,.02,.027],[-.093,.766,.134,.046],[.132,.77,.182,.073],[.396,.819,.194,.063],[.602,.81,.152,.027],[.633,.795,.031,.01]]);
    round(paint,[[-.147,.513,.106,.082],[.068,.54,.213,.211],[.376,.638,.253,.181],[.591,.71,.207,.104],[.762,.757,.131,.045],[.781,.748,.036,.018]]);
    // Stitched saddle, tail cowl and a red strip with inset segments.
    for(const d of [-1,1]){
      pipe(0x82776a,[[d*.104,.781,-.096],[d*.154,.801,.146],[d*.161,.848,.396],[d*.114,.835,.599]],.006);
      pipe(0x202326,[[d*.218,.652,.211],[d*.247,.689,.372],[d*.18,.748,.582],[d*.081,.762,.718]],.021);
      pipe(chrome,[[d*.228,.663,.214],[d*.253,.693,.372],[d*.184,.754,.582]],.006);
    }
    oval(frame,0,.736,.756,.344,.105,.091);
    for(let i=-3;i<=3;i++)oval(0xd21316,.042*i,.742+.002*i*i,.798-.003*i*i,.046,.056,.028,8,4);
    // The licence plate and the luggage rail attach to the tail.
    pipe(frame,[[0,.762,.644],[0,.729,.763],[0,.529,.758]],.038,6);
    pipe(chrome,[[-.192,.886,.681],[0,.897,.724],[.192,.886,.681]],.018);
    block(0xf6edd8,0,.57,.79,.223,.128,.026);
    block(0x155742,0,.592,.806,.146,.017,.011);
    for(let i=-2;i<=2;i++)block(0x245143,i*.035,.548,.807,.017,.038,.008);
    oval(frame,0,.427,.109,.399,.372,.436);
    if(moto){
      round(paint,[[-.49,.812,.057,.054],[-.399,.838,.211,.152],[-.235,.837,.243,.172],[-.058,.779,.104,.066]]);
      oval(chrome,0,.996,-.286,.095,.029,.086);
      for(let j=0;j<6;j++)block(0x696f72,0,.444+j*.038,-.118,.39,.02,.209);
      // Separate heat shields and header tubes, fork brace and a split
      // projector headlamp with a machined bezel.
      for(const d of [-1,1]){
        oval(frame,d*.191,.45,.042,.068,.221,.254);
        oval(0x848789,d*.224,.45,.042,.017,.182,.19);
        oval(rubber,d*.232,.45,.042,.019,.113,.121);
        pipe(frame,[[d*.15,.737,-.319],[d*.192,.597,-.148],[d*.221,.651,.133],[d*.143,.796,.349]],.028,7);
        pipe(chrome,[[d*.044,.536,-.237],[d*.073,.478,-.268],[d*.084,.316,-.218],[d*.126,.259,-.141],[d*.192,.259,.108]],.029,8);
      }
      oval(rubber,0,.927,-.611,.295,.301,.251);
      for(const [size,z0,c] of [[.135,-.704,chrome],[.119,-.747,rubber],[.105,-.757,lamp]]){
        pipe(c,Array.from({length:25},(_,j)=>[Math.cos(j*Math.PI/12)*size,.927+Math.sin(j*Math.PI/12)*size,z0]),.012,6);
      }
      oval(0x394f61,0,.927,-.747,.22,.222,.037,16,8);
      for(const h of [-1,1])oval(lamp,0,.927+h*.037,-.765,.158,.041,.026);
      oval(frame,0,1.039,-.521,.195,.119,.133);
    }else{
      round(frame,[[-.566,.374,.087,.065],[-.362,.312,.218,.06],[.191,.342,.217,.085],[.301,.375,.043,.067]]);
      round(paint,[[-.755,.826,.024,.051],[-.69,.795,.175,.174],[-.57,.706,.267,.293],[-.47,.604,.242,.287],[-.343,.393,.146,.086],[-.303,.36,.06,.025]]);
      if(sport){
        for(const d of [-1,1]){
          pipe(frame,[[d*.174,.889,-.673],[d*.216,1.05,-.655],[d*.188,1.149,-.591]],.015);
          skin(paint,[[[d*.033,.748,-.808],[d*.209,.824,-.758],[d*.279,.919,-.598],[d*.166,.914,-.449]],
            [[d*.055,.681,-.76],[d*.192,.712,-.721],[d*.279,.793,-.567],[d*.159,.746,-.414]],
            [[d*.109,.6,-.622],[d*.173,.642,-.605],[d*.195,.695,-.557],[d*.141,.617,-.401]]]);
          skin(rubber,[[[d*.04,.791,-.801],[d*.153,.844,-.767],[d*.235,.913,-.675],[d*.275,.918,-.606]],
            [[d*.033,.748,-.808],[d*.209,.824,-.758],[d*.261,.873,-.675],[d*.279,.919,-.598]]]);
          oval(0x527084,d*.144,.881,-.754,.133,.084,.047);
          oval(lamp,d*.142,.884,-.772,.086,.052,.028);
          pipe(rubber,[[d*.107,.661,-.72],[d*.229,.743,-.668],[d*.269,.825,-.539]],.014);
        }
        round(rubber,[[-.803,.794,.062,.04],[-.762,.824,.184,.105],[-.628,.868,.25,.153],[-.546,.936,.159,.073]]);
      }else{
        oval(paint,0,1.073,-.536,.42,.229,.313);
        oval(chrome,0,1.074,-.664,.28,.211,.09);
        oval(0x45535b,0,1.074,-.706,.23,.184,.04,20,9);
        oval(lamp,0,1.074,-.72,.148,.103,.025,16,7);
        pipe(lamp,Array.from({length:25},(_,j)=>[.104*Math.sin(j*Math.PI/12),1.074+.081*Math.cos(j*Math.PI/12),-.723]),.008,6);
        oval(0xbec4c3,0,.719,-.746,.091,.232,.029);
        oval(0x365861,0,.763,-.761,.061,.065,.018);
        for(let i=0;i<4;i++)block(frame,0,.717-i*.021,-.761,.052,.007,.009);
        for(const d of [-1,1]){
          pipe(chrome,[[d*.081,.933,-.654],[d*.167,.883,-.67],[d*.24,.726,-.605],[d*.246,.576,-.491],[d*.186,.434,-.426]],.009);
          oval(chrome,d*.184,.792,-.697,.063,.13,.056);
          oval(0xf7972d,d*.185,.794,-.712,.049,.098,.047);
        }
      }
    }
    for(const d of [-1,1]){
      const path=[];
      for(let j=0;j<=12;j++){
        const a=-1.148+j*.179;
        path.push([[-.081,r+(r+.022)*Math.cos(a),d*z+(r+.027)*Math.sin(a)],
          [0,r+(r+.051)*Math.cos(a),d*z+(r+.046)*Math.sin(a)],
          [.081,r+(r+.022)*Math.cos(a),d*z+(r+.027)*Math.sin(a)]]);
      }
      skin(d<0?paint:rubber,path);
      // Lower fork caliper, braided line, controls, lever and reservoir.
      block(moto?0xa44728:0x43474b,d*.084,r+.06,-z+.105,.055,.093,.071);
      pipe(rubber,[[d*.099,r+.06,-z+.105],[d*.121,r+.189,-z+.092],[d*.147,.748,-.543],[d*.119,.887,-.488],[d*.241,1.059,-.429]],.008);
      oval(chrome,d*.111,r,-z,.043,.058,.063);
      for(const h of [.562,.603,.749])oval(moto?0xc2893f:frame,d*.097,h,-z+(z-.493)*(h-r)/(.87-r),.083,.032,.085);
      block(frame,d*.218,1.066,-.443,.081,.088,.092);
      block(0x9a3327,d*.221,1.097,-.41,.047,.021,.027);
      oval(chrome,d*.37,1.052,-.365,.044,.053,.046);
      pipe(frame,[[0,.982,-.453],[d*.196,1.076,-.475],[d*.353,1.052,-.37]],.023);
      pipe(rubber,[[d*.204,1.071,-.475],[d*.367,1.052,-.366]],.031);
      pipe(chrome,[[d*.184,1.084,-.496],[d*.275,1.08,-.513],[d*.356,1.061,-.467]],.009);
      pipe(rubber,[[d*.185,1.074,-.475],[d*.264,1.21,-.549],[d*.371,1.239,-.536]],.012);
      oval(frame,d*.374,1.25,-.536,.167,.097,.059);
      oval(0x86a8b7,d*.374,1.25,-.51,.144,.075,.029);
      pipe(chrome,[[d*.097,r,-z],[d*.097,.87,-.493]],.031,7);
      pipe(rubber,[[d*.098,r-.012,-z],[d*.098,.565,-z+.065]],.043,7);
      pipe(frame,[[d*.115,r,z],[d*.132,.39,.12]],.046);
      pipe(chrome,[[d*.133,r,z],[d*.174,.706,.38]],.029);
      const spring=[];
      for(let j=0;j<38;j++){
        const a=j*Math.PI/3,u=.32+.591*j/37;
        spring.push([d*(.133+.041*u+.039*Math.cos(a)),r+(.706-r)*u+.012*Math.sin(a),z+(.38-z)*u+.034*Math.sin(a)]);
      }
      pipe(moto?0xb45437:0x646768,spring,.008,4);
      for(const dist of [.297,.924])oval(frame,d*(.133+.041*dist),r+(.706-r)*dist,z+(.38-z)*dist,.102,.061,.094,8,4);
      if(sport){
        pipe(lamp,[[d*.04,.793,-.803],[d*.153,.844,-.767],[d*.235,.913,-.675]],.022);
        pipe(0x9da7ba,[[d*.218,.342,-.317],[d*.22,.329,.154],[d*.247,.542,.343]],.024);
      }
      if(sport||moto)oval(0xffa635,d*.205,moto?.951:.779,moto?-.622:-.666,.069,.061,.077);
      pipe(chrome,[[d*.114,.736,.424],[d*.225,.854,.52],[d*.192,.886,.681]],.018);
      if(moto){
        pipe(0x595956,[[d*.087,.548,-.22],[d*.103,.258,-.155],[d*.159,.229,.106],[d*.195,.291,.314]],.031);
        pipe(rubber,[[d*.1,.336,.043],[d*.247,.336,.043]],.023);
        pipe(0x273341,[[d*.174,.784,-.389],[d*.246,.829,-.226],[d*.206,.847,-.173]],.019);
      }else{
        pipe(chrome,[[d*.146,.636,.174],[d*.241,.698,.31],[d*.204,.741,.558]],.011);
      }
      // Bent knees and shaped boots. Pegs and floorboards have different
      // toe positions even though they use the same rider skeleton.
      const foot=moto?.047:-.076;
      cloth(denim,[[d*.081,.849,.118,.084],[d*.132,.817,-.036,.098],[d*.181,.752,-.18,.09],
        [d*.194,.725,-.23,.095],[d*.196,.683,-.239,.088],[d*.195,.647,-.211,.071],
        [d*.191,.615,-.183,.077],[d*.185,.572,foot-.122,.068],[d*.181,.48,foot-.041,.056],[d*.18,.445,foot,.059]]);
      pipe(0x445669,[[d*.209,.791,-.087],[d*.271,.721,-.221],[d*.263,.652,-.209],[d*.237,.494,foot-.048]],.005);
      oval(boot,d*.178,.438,foot,.143,.184,.156);
      pipe(0x867563,[[d*.24,.472,foot-.036],[d*.247,.441,foot-.01],[d*.242,.403,foot-.036]],.005);
      oval(boot,d*.176,.39,foot-.08,.148,.101,.263,12,7);
      oval(0x12151a,d*.176,.353,foot-.078,.156,.049,.276,12,6);
      for(let j=0;j<3;j++)pipe(0xa89a84,[[d*.134,.429+j*.009,foot-.137+j*.03],[d*.181,.451+j*.011,foot-.125+j*.03],[d*.218,.426+j*.01,foot-.116+j*.03]],.004);
      cloth(coat,[[d*.117,1.27,-.06,.063],[d*.155,1.255,-.054,.092],[d*.192,1.209,-.057,.087],
        [d*.211,1.146,-.074,.078],[d*.235,1.108,-.101,.071],[d*.241,1.092,-.112,.079],
        [d*.253,1.061,-.145,.077],[d*.26,1.046,-.189,.071],[d*.265,1.05,-.218,.074],
        [d*.272,1.054,-.289,.062],[d*.279,1.06,-.325,.059]]);
      oval(coat,d*.191,1.223,-.052,.168,.183,.172,12,8);
      pipe(stripe,[[d*.155,1.342,-.055],[d*.247,1.26,-.056],[d*.279,1.184,-.061],[d*.301,1.126,-.106],[d*.32,1.08,-.151]],.009);
      pipe(0x242c30,[[d*.302,1.124,-.087],[d*.318,1.07,-.123],[d*.326,1.03,-.173],[d*.332,1.069,-.224]],.006);
      pipe(0x26292e,[[d*.278,1.06,-.306],[d*.284,1.065,-.368]],.06,10);
      pipe(stripe,[[d*.28,1.061,-.325],[d*.281,1.062,-.342]],.062,10);
      oval(0x22252a,d*.29,1.084,-.392,.137,.101,.129);
      oval(0x414145,d*.295,1.12,-.39,.097,.032,.092);
      for(let j=0;j<4;j++){
        const dx=d*(.251+j*.026);
        pipe(0x23262a,[[dx,1.097,-.422],[dx,1.078,-.451],[dx,1.043,-.457],[dx,1.024,-.419]],.013,6);
      }
      oval(0x28272a,d*.241,1.043,-.39,.047,.058,.094);
    }
    pipe(chrome,[[.196,.23,.036],[.227,.3,.322],[.222,.412,.759]],.076,9);
    pipe(frame,[[.221,.279,.281],[.23,.406,.73]],.086,10);
    for(const i of [.31,.68])pipe(chrome,[[.228,.286+(i-.31)*.285,i],[.228,.297+(i-.31)*.285,i+.035]],.089,10);
    oval(rubber,.222,.411,.757,.128,.128,.048);
    // Jacket panels meet under the arm and overlap the waistband.
    const waist=(y,x,z,depth)=>Array.from({length:18},(_,j)=>{
      const a=j*Math.PI/9;return [x*Math.cos(a),y,z+depth*Math.sin(a)];
    });
    skin(coat,[[.839,.156,.055,.147],[.909,.167,.032,.161],[.944,.189,.027,.167],[.976,.179,.023,.169],
      [1.008,.188,.012,.163],[1.113,.193,-.02,.161],[1.224,.213,-.036,.167],[1.286,.194,-.06,.155],
      [1.342,.142,-.079,.127],[1.359,.094,-.084,.093]].map(args=>waist(...args)),true);
    skin(0x242b32,[waist(.866,.167,.051,.157),waist(.924,.18,.032,.169)],true);
    skin(stripe,[waist(1.198,.216,-.037,.169),waist(1.221,.218,-.037,.17)],true);
    pipe(0xaab4b2,[[0,1.351,-.21],[0,1.241,-.214],[0,1.074,-.192],[0,.921,-.145]],.006);
    for(const d of [-1,1]){
      pipe(0x1c2124,[[d*.096,1.129,-.169],[d*.121,1.106,-.159],[d*.154,1.063,-.123]],.008);
      if(sport)pipe(0x212127,[[d*.139,1.04,-.127],[d*.118,1.312,-.185],[d*.131,1.342,-.093],[d*.104,1.29,.148]],.022,7);
    }
    if(sport){
      round(0x333338,[[.076,1.111,.099,.158],[.157,1.127,.173,.221],[.242,1.127,.162,.19],[.3,1.118,.101,.147]]);
      pipe(0xb4b3a7,[[-.135,1.094,.274],[0,1.108,.308],[.135,1.094,.274]],.013);
    }
    oval(0x182532,0,.842,.084,.374,.188,.396);
    oval(0x2c353b,0,1.402,-.095,.277,.246,.236);
    skin(0x252e39,[waist(1.31,.136,-.077,.131),waist(1.385,.143,-.086,.138),waist(1.405,.115,-.091,.121)],true);
    const g=t.finish();
    const textile=[coat,denim,boot,stripe,0x242b32,0x333338,0x22252a].map(c=>C(c));
    const colors=g.attributes.color,mask=new Uint8Array(colors.count);
    for(let i=0;i<mask.length;i++){
      const r=colors.getX(i),b=colors.getZ(i);
      if(textile.some(c=>Math.abs(c.r-r)+Math.abs(c.b-b)<.00001))mask[i]=1;
    }
    g.setAttribute('fabric',new THREE.BufferAttribute(mask,1));
    return g;
  }
  // Helmet and visor share a head pivot with the animal. These pieces
  // are independent of the chassis and reused across all three bikes.
  function helmetMesh(){
    const {oval,skin,pipe,finish}=bodyTools();
    const edge=(a,y,w,d,z)=>[w*Math.sin(a),y,z-d*Math.cos(a)];
    const rim=(y,w,d,z,arc=Math.PI)=>Array.from({length:25},(_,j)=>edge((j/12-1)*arc,y,w,d,z));
    skin(paint,[[.099,.231,.246,.003],[.132,.235,.251,.006],[.194,.218,.235,.015],
      [.242,.169,.187,.021],[.278,.094,.11,.02],[.29,.002,.002,.018]].map(a=>rim(...a)));
    skin(rubber,[rim(.077,.234,.261,-.021),rim(.098,.239,.262,-.019),rim(.109,.232,.245,.008)]);
    skin(paint,[rim(.123,.227,.241,.004,1.62),rim(.091,.247,.307,-.046,1.62),rim(.082,.242,.306,-.045,1.62)]);
    for(const d of [-1,1]){
      oval(paint,d*.186,.046,.066,.103,.271,.281,14,9);
      oval(rubber,d*.23,.049,.009,.03,.094,.092);
      oval(chrome,d*.242,.049,.009,.022,.059,.062);
      oval(rubber,d*.25,.048,.008,.011,.027,.024);
      pipe(0x161b21,[[d*.173,.026,-.015],[d*.159,-.074,-.026],[d*.088,-.134,.003]],.016);
      pipe(0x2a3033,[[d*.071,.171,-.224],[d*.079,.225,-.186],[d*.079,.258,-.126]],.012);
      pipe(0xddd9c8,[[d*.134,.118,-.203],[d*.19,.121,-.147],[d*.228,.125,-.041],[d*.232,.126,.062],[d*.196,.126,.149],[d*.111,.126,.229],[0,.126,.26]],.007);
    }
    oval(paint,0,.042,.176,.402,.236,.151,14,8);
    return finish();
  }
  function shield(visor){
    const g=bodyTools();
    const row=(y,w,d,z)=>Array.from({length:17},(_,j)=>{
      const a=(j/8-1)*(visor?1.475:1.11);
      return [w*Math.sin(a),y,z-d*Math.cos(a)];
    });
    const data=visor?[[.116,.229,.31,-.02],[.054,.244,.343,-.014],[-.023,.241,.352,-.012],[-.066,.228,.345,-.009]]:
      [[.927,.247,.127,-.622],[1.056,.263,.142,-.566],[1.226,.236,.146,-.469],[1.354,.191,.136,-.392]];
    g.skin(0xffffff,data.map(q=>row(...q)));
    return g.finish();
  }
  const material=enamel(),coat=material.onBeforeCompile;
  material.onBeforeCompile=(shader,renderer)=>{
    coat(shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
      // The cyan-white lens and red tail keep their own colour at night.
      gl_FragColor.rgb+=step(.72,vColor.r)*step(.944,vColor.g)*step(.999,vColor.b)*vec3(.82,.83,.77);
      gl_FragColor.rgb+=step(.49,vColor.r)*(1.-step(.012,vColor.g))*(1.-step(.012,vColor.b))*vec3(.64,.014,.007);
      #include <tonemapping_fragment>
    `);
  };
  const batch=(geo,n)=>{
    const m=IM(geo,material,n,false,true);
    m.userData.dynamic=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3*n),3).setUsage(THREE.DynamicDrawUsage);
    m.count=0;return m;
  };
  // Keep clearcoat on the bodywork, soften the cuffs, boots and jacket.
  const riding=material.clone();
  riding.onBeforeCompile=(s,r)=>{
    material.onBeforeCompile(s,r);
    s.vertexShader='attribute float fabric; varying float weave;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nweave=fabric;');
    s.fragmentShader='varying float weave;\n'+s.fragmentShader
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.84,weave);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-weave;')
      .replace('*(horizon+glint*.82)','*(1.-.88*weave)*(horizon+glint*.82)');
  };
  const fleet=styles.map((_,k)=>{
    const full=build(k),m=batch(full,SC_N);
    m.material=riding;
    m.userData.full=full;m.userData.distant=distantCar(full);
    return m;
  });
  const helmets=batch(helmetMesh(),SC_N),visors=batch(shield(true),SC_N),screens=batch(shield(false),SC_N);
  for(const m of [visors,screens])m.material=new THREE.MeshPhongMaterial({
    color:0x789eb2,transparent:true,side:THREE.DoubleSide,opacity:m===visors?.185:.53,depthWrite:false,shininess:97
  });
  const t=bodyTools();
  for(const [r,w,c] of [[.831,.17,rubber],[.706,.031,chrome],[.502,.024,frame]]){
    const rows=[];
    for(let i=0;i<29;i++){
      const a=Math.PI*i/14;
      rows.push(Array.from({length:8},(_,j)=>{
        const b=j*Math.PI/4,d=r+w*Math.cos(b);
        return [(w*1.235+(.83-r)*.33)*Math.sin(b),Math.cos(a)*d,Math.sin(a)*d];
      }));
    }
    t.skin(c,rows,true);
  }
  // Cast Y spokes and a drilled brake rotor rotate with the hub.
  for(let i=0;i<6;i++){
    const pos=(a,r)=>[0,r*Math.sin(a),r*Math.cos(a)],a=i*Math.PI/3;
    t.pipe(frame,[pos(a,0),pos(a+.085,.43)],.069,5);
    for(const d of [-1,1])t.pipe(chrome,[pos(a+.085,.38),pos(a+d*.207,.704)],.032,4);
  }
  for(const side of [-1,1]){
    const ring=(a,r)=>[.195*side,r*Math.cos(a),r*Math.sin(a)];
    const hoop=r=>Array.from({length:25},(_,i)=>ring(i*Math.PI/12,r));
    t.skin(0x858a90,[hoop(.298),hoop(.477)]);
    t.skin(0x454851,[hoop(.139),hoop(.298)]);
    for(let i=0;i<15;i++){
      const a=i*Math.PI/7.5;
      t.skin(rubber,[[ring(a,.361),ring(a+.117,.361)],[ring(a,.426),ring(a+.117,.426)]].map(row=>row.map(([x,y,z])=>[x*1.021,y,z])));
    }
  }
  t.oval(chrome,0,0,0,.61,.394,.394);
  const wheels=batch(t.finish(),2*SC_N),all=[...fleet,wheels,helmets,visors,screens],hub=new THREE.Object3D();
  const white=new THREE.Color(1,1,1);
  function draw(dt,pos){
    for(const im of all)im.count=0;
    for(const m of fleet)m.geometry=m.userData.distant;
    scooters.forEach((q,j)=>{
      const k=j%3,m=fleet[k],r=styles[k].radius;
      if(!MOTOR.visible(q,pos)){if(q.face)q.face.visible=false;return;}
      const near=Math.abs(q.s-pos)<(Q_LOW?67:123);
      if(near)m.geometry=m.userData.full;
      const a=rotY(q.s)+(q.dir>0?0:Math.PI);
      const target=clamp((rotY(q.s+6)-rotY(q.s-6))*q.cur*q.cur/80,-.104,.104)*q.dir;
      q.lean=(q.lean||0)+(target-(q.lean||0))*Math.min(1,dt*4);
      placeL(m,m.count,q.s,q.lat,.064,a,0,0,0,1,1,1,0,q.lean);
      m.setColorAt(m.count++,q.paint);
      for(const d of [-1,1]){
        hub.rotation.set(-q.roll/r,0,0);hub.scale.setScalar(r);
        hub.position.set(0,r,d*styles[k].axle);hub.updateMatrix();hub.matrix.premultiply(dummy.matrix);
        wheels.setMatrixAt(wheels.count,hub.matrix);wheels.setColorAt(wheels.count++,white);
      }
      if(k===1){screens.setMatrixAt(screens.count,dummy.matrix);screens.setColorAt(screens.count++,white);}
      if(!q.face){
        q.face=add(WILD.head(['shiba','cat','fox','dog'][j%4]));
        q.expression={eyes:q.face,t:j*.173};q.face.scale.setScalar(.179);
      }
      const now=performance.now();
      q.pitch=(q.pitch||0)+((q.braking&&q.cur>1?.127:0)-(q.pitch||0))*Math.min(1,dt*6);
      hub.rotation.set(-q.pitch+.012*Math.sin(now*.003+j),(q.cur<.4?.19:.039)*Math.sin(now*.002+j),0,'YXZ');
      hub.position.set(0,1.513-.053*q.pitch,-.133-.129*q.pitch);
      hub.scale.setScalar(1);hub.updateMatrix();hub.matrix.premultiply(dummy.matrix);
      helmets.setMatrixAt(helmets.count,hub.matrix);helmets.setColorAt(helmets.count++,palette[k]);
      q.face.visible=near;
      if(near){
        visors.setMatrixAt(visors.count,hub.matrix);visors.setColorAt(visors.count++,white);
        q.face.position.setFromMatrixPosition(hub.matrix);
        q.face.quaternion.copy(dummy.quaternion).multiply(hub.quaternion);q.face.rotateY(Math.PI);
        WILD.express(q.expression,performance.now(),false);
      }
    });
    for(const m of all){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;}
  }
  return {all,draw};
}
