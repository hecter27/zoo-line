// The fork, both contact patches, grips, footrests and saddle all use the
// same reference frame. Wheels rotate by actual travel rather than frame time.
function makeTwoWheelFleet(){
  const rubber=0x15181c,paint=0xffffff,frame=0x31373e,chrome=0xcbd1d1,lamp=0xe0faff;
  const styles=[
    {radius:.237,axle:.618,coat:0x226467,helmet:0xf6dfbe,reach:.434},
    {radius:.277,axle:.707,coat:0x584536,helmet:0x303840,reach:.406},
    {radius:.314,axle:.725,coat:0x273e5b,helmet:0xb74c2d,reach:.423}
  ];
  function build(k){
    const {radius:r,axle:z,coat,helmet,reach}=styles[k],sport=k===1,moto=k===2;
    const t=bodyTools(),{skin,pipe,block,oval}=t;
    const round=(colour,slices)=>skin(colour,slices.map(([z,y,w,h])=>Array.from({length:14},(_,j)=>{
      const a=j*Math.PI/7;return [w*Math.cos(a),y+h*Math.sin(a),z];
    })),true);
    round(rubber,[[-.196,.736,.02,.027],[-.093,.766,.134,.046],[.132,.77,.182,.073],[.396,.819,.194,.063],[.602,.81,.152,.027],[.633,.795,.031,.01]]);
    round(paint,[[-.147,.513,.106,.082],[.068,.54,.213,.211],[.376,.638,.253,.181],[.591,.71,.207,.104],[.762,.757,.131,.045],[.781,.748,.036,.018]]);
    oval(0xbd1416,0,.731,.753,.313,.093,.085);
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
      oval(rubber,0,.927,-.611,.28,.282,.245);
      oval(chrome,0,.927,-.72,.247,.248,.055);
      oval(lamp,0,.928,-.744,.211,.219,.044);
      block(frame,0,.929,-.773,.178,.014,.015);
    }else{
      round(frame,[[-.566,.374,.087,.065],[-.362,.312,.218,.06],[.191,.342,.217,.085],[.301,.375,.043,.067]]);
      round(paint,[[-.755,.826,.024,.051],[-.69,.795,.175,.174],[-.57,.706,.267,.293],[-.47,.604,.242,.287],[-.343,.393,.146,.086],[-.303,.36,.06,.025]]);
      if(sport){
        round(0x29414e,[[-.682,.965,.208,.049],[-.65,1.062,.224,.099],[-.513,1.329,.162,.042],[-.476,1.364,.105,.011]]);
        round(rubber,[[-.803,.794,.062,.04],[-.762,.824,.184,.105],[-.628,.868,.25,.153],[-.546,.936,.159,.073]]);
      }else{
        oval(paint,0,1.073,-.536,.42,.229,.313);
        oval(chrome,0,1.074,-.664,.28,.211,.09);
        oval(lamp,0,1.074,-.706,.215,.172,.037);
        oval(0xbec4c3,0,.719,-.746,.091,.232,.029);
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
      for(let j=0;j<6;j++)oval(0x333334,d*(.143+j*.004),.405+j*.036,z-(j+2)*.025,.098,.042,.087,7,4);
      if(sport){
        pipe(lamp,[[d*.04,.793,-.803],[d*.153,.844,-.767],[d*.235,.913,-.675]],.022);
        pipe(0x9da7ba,[[d*.218,.342,-.317],[d*.22,.329,.154],[d*.247,.542,.343]],.024);
      }
      oval(0xffa635,d*.205,moto?.951:.779,moto?-.622:-.666,.069,.061,.077);
      pipe(chrome,[[d*.114,.736,.424],[d*.225,.854,.52],[d*.192,.886,.681]],.018);
      if(moto){
        pipe(0x595956,[[d*.087,.548,-.22],[d*.103,.258,-.155],[d*.159,.229,.106],[d*.195,.291,.314]],.031);
        pipe(rubber,[[d*.1,.336,.043],[d*.247,.336,.043]],.023);
        pipe(0x273341,[[d*.174,.784,-.389],[d*.246,.829,-.226],[d*.206,.847,-.173]],.019);
      }else{
        pipe(chrome,[[d*.146,.636,.174],[d*.241,.698,.31],[d*.204,.741,.558]],.011);
      }
      // Anti-glare stripe and fastening on the helmet strap.
      pipe(0x282b2d,[[d*.176,1.546,-.1],[d*.142,1.419,-.124],[d*.086,1.388,-.13]],.017);
      pipe(0xb4b6ae,[[d*.155,1.315,-.121],[d*.205,1.25,-.021],[d*.246,1.198,-.048]],.009);
      // Seated posture with bent knees, jacket cuffs, gloves, and boots.
      pipe(0x232d3c,[[d*.083,.849,.104],[d*.195,.718,-.249],[d*.173,.411,moto?.047:-.076]],.086,8);
      oval(0x243144,d*.189,.704,-.227,.17,.178,.178);
      oval(0x292727,d*.175,.396,moto?-.01:-.153,.149,.141,.273);
      oval(0x88837b,d*.175,.35,moto?-.01:-.153,.15,.046,.277);
      pipe(coat,[[d*.167,1.275,-.036],[d*.259,1.052,-.142],[d*.287,1.062,-reach]],.073,8);
      oval(coat,d*.182,1.263,-.043,.163,.178,.167);
      pipe(0xbac2c1,[[d*.283,1.061,-.349],[d*.286,1.061,-.376]],.067);
      oval(0x282729,d*.291,1.066,-reach,.114,.111,.133);
    }
    pipe(chrome,[[.196,.23,.036],[.227,.3,.322],[.229,.392,.756]],.074,8);
    pipe(frame,[[.221,.279,.281],[.231,.377,.727]],.088,9);
    oval(0x15181c,.229,.394,.748,.131,.138,.048);
    round(coat,[[-.242,1.177,.022,.095],[-.145,1.137,.163,.217],[-.045,1.112,.212,.268],[.091,1.091,.193,.263],[.178,1.043,.149,.196],[.198,.988,.051,.099]]);
    pipe(0xb6aca2,[[0,1.361,-.086],[0,1.277,-.245],[0,1.074,-.244],[0,.921,-.153]],.007);
    if(sport){
      round(0x333338,[[.076,1.111,.099,.158],[.157,1.127,.173,.221],[.242,1.127,.162,.19],[.3,1.118,.101,.147]]);
      pipe(0xb4b3a7,[[-.135,1.094,.274],[0,1.108,.308],[.135,1.094,.274]],.013);
    }
    oval(0x182532,0,.842,.084,.374,.188,.396);
    oval(0x2c353b,0,1.402,-.095,.277,.246,.236);
    oval(helmet,0,1.679,-.119,.482,.255,.474,16,9);
    oval(0x1a2022,0,1.635,-.169,.49,.047,.526,15,4);
    oval(helmet,0,1.662,-.175,.477,.049,.519);
    for(const d of [-1,1]){
      oval(helmet,d*.189,1.549,-.066,.083,.247,.237);
      oval(frame,d*.224,1.548,-.115,.023,.092,.092);
      oval(chrome,d*.235,1.548,-.115,.022,.057,.057);
    }
    return t.finish();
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
  const fleet=styles.map((_,k)=>batch(build(k),SC_N));
  const t=bodyTools();
  for(const [r,w,c] of [[.831,.17,rubber],[.706,.031,chrome],[.502,.024,frame]]){
    const rows=[];
    for(let i=0;i<23;i++){
      const a=Math.PI*i/11;
      rows.push(Array.from({length:8},(_,j)=>{
        const b=j*Math.PI/4,d=r+w*Math.cos(b);
        return [(w*1.235+(.83-r)*.33)*Math.sin(b),Math.cos(a)*d,Math.sin(a)*d];
      }));
    }
    t.skin(c,rows,true);
  }
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    t.pipe(0x8b969e,[[0,0,0],[0,.71*Math.sin(a),.71*Math.cos(a)]],.049,4);
  }
  t.oval(chrome,0,0,0,.61,.394,.394);
  const wheels=batch(t.finish(),2*SC_N),all=[...fleet,wheels],hub=new THREE.Object3D();
  const white=new THREE.Color(1,1,1);
  function draw(dt,pos){
    for(const im of all)im.count=0;
    scooters.forEach((q,j)=>{
      const k=j%3,m=fleet[k],r=styles[k].radius;
      if(!MOTOR.visible(q,pos)){if(q.face)q.face.visible=false;return;}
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
      if(!q.face){
        q.face=add(WILD.head(['shiba','cat','fox','dog'][j%4]));
        q.expression={eyes:q.face,t:j*.173};
        q.face.scale.setScalar(.179);
      }
      q.face.visible=Math.abs(q.s-pos)<(Q_LOW?67:123);
      if(q.face.visible){
        q.face.position.set(0,1.513,-.133).applyMatrix4(dummy.matrix);
        q.face.quaternion.copy(dummy.quaternion);q.face.rotateY(Math.PI+(q.cur<.4?.21:.046)*Math.sin(performance.now()*.002+j));
        WILD.express(q.expression,performance.now(),false);
      }
    });
    for(const m of all){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;}
  }
  return {all,draw};
}
