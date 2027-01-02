// The Kankai uniform. Local +Z is the chest. Each garment is built just
// once, including the folds and piping, and shared by the three crew roles.
const CREW=(()=>{
  const navy=0x1b2e47,lapel=0x2a405c,ink=0x101e30,shoe=0x171b24,white=0xfffcf2;
  const brass=0xe3ac50,gilt=0xffdb86,teal=0x104a51,pi=Math.PI;
  const sides=[-1,1],sample=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
  const formal=TAILOR.material(),movingSleeve=TAILOR.material();
  movingSleeve.defines={...movingSleeve.defines,REST_SLEEVE:1};
  function garment(a,name){
    const g=a.finish(),f=TAILOR;
    const base=name==='whiskers'?0:name==='watch'?f.leather:
      name==='glove'||name==='finger'?f.cotton:f.wool;
    f.palette(g,base,[[brass,f.brass],[gilt,f.brass],[teal,f.silk],[0x10555c,f.silk],
      [0xd2d8dd,f.cotton],[0xf4f5f3,f.cotton],[white,f.cotton],[shoe,f.leather],[0x111724,f.leather]]);
    if(name==='sleeve'){
      // The guard's arm is resculpted in place. Anchor yarn to the rest pose.
      const p=g.attributes.position,uv=new Float32Array(2*p.count);
      for(let i=0;i<p.count;i++){
        uv[i*2]=p.getX(i)+.73*p.getZ(i);uv[i*2+1]=p.getY(i)+.251*p.getZ(i);
      }
      g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    }
    const m=new THREE.Mesh(g,name==='sleeve'?movingSleeve:formal);
    m.name=name;m.castShadow=m.receiveShadow=true;
    return m;
  }
  // A section is [height, half breadth, half depth, fore/aft offset, rake].
  function loft(a,c,rows,n=28,fold){
    a.skin(c,rows.map(([y,w,d,z=0,rake=0])=>Array.from({length:n},(_,j)=>{
      const u=j*2*pi/n,cos=Math.cos(u),f=fold?fold(y,u):1;
      return [w*Math.sin(u)*f,y+rake*cos,z+d*cos*f];
    })),true);
  }
  function wheel(a,x,y,z,r){
    a.oval(0x78502a,x,y,z,r*2.15,r*2.15,.007,22);
    a.oval(gilt,x,y,z+.003,r*2,r*2,.006,22);
    a.oval(ink,x,y,z+.005,r*1.55,r*1.55,.004,22);
    for(let i=0;i<10;i++){
      const u=i*pi/5;
      a.pipe(brass,[[x,y,z+.007],[x+.87*r*Math.sin(u),y+.87*r*Math.cos(u),z+.006]],r*.072);
    }
    a.oval(gilt,x,y,z+.008,r*.69,r*.69,.004);
  }
  function jacket(){
    const a=bodyTools(),chest=[
      [.419,.006,.008],[.419,.163,.109],[.425,.165,.111],[.492,.161,.113],
      [.573,.149,.111],[.612,.148,.11],[.663,.151,.112],[.721,.161,.118],
      [.782,.171,.123],[.834,.181,.122],[.869,.189,.111],[.896,.185,.098],
      [.911,.161,.094],[.926,.113,.089],[.948,.089,.076],[.955,.052,.051]
    ];
    loft(a,navy,chest,48,(y,u)=>1+.022*Math.sin(u*13+y*6)*(1-smooth((y-.49)/.27))+.007*Math.sin(u*17-y*17));
    // The neck sits inside a rolled shirt collar. The jacket collar rises
    // higher at the nape, with its ends folded under the lapels.
    loft(a,0xd7b991,[[.945,.078,.074,.012],[.972,.081,.074,.011],[1.036,.076,.065,.01]]);
    loft(a,0xe3e6e5,[[.894,.083,.082,.009],[.935,.092,.091,.01,-.012],[.965,.088,.085,.01,-.012],[.968,.079,.078,.011,-.012]],40);
    const stand=[[.902,.11,.10],[.93,.105,.099],[.951,.095,.092],[.953,.092,.09]].map(
      ([y,w,d])=>sample(35,t=>{
        const u=.87+t*(2*pi-1.74);
        return [w*Math.sin(u),y-.02*Math.cos(u),.009+d*Math.cos(u)];
      }));
    a.skin(navy,stand);a.pipe(0x22374d,stand[2],.0016);
    const front=(x,y,h=0)=>{
      const i=chest.findIndex(r=>r[0]>=y),p=chest[i-1],q=chest[i];
      const f=(y-p[0])/(q[0]-p[0]),w=p[1]+f*(q[1]-p[1]),d=p[2]+f*(q[2]-p[2]);
      return [x,y,h+d*Math.sqrt(Math.max(0,1-(x/w)**2))];
    };
    // Raised cloth panels follow the fitted chest across the full width.
    function panel(c,rows,h,billow){
      const strips=rows.map(([y,l,r])=>sample(11,t=>front(l+t*(r-l),y,h+billow*Math.sin(t*pi))));
      a.skin(c,strips);return strips;
    }
    panel(0xd2d8dd,[[.674,-.004,.004],[.754,-.034,.034],[.817,-.058,.058],[.88,-.071,.071],[.916,-.073,.073],[.947,-.04,.04]],.005,.007);
    // Cut the regimental stripes out of the same gently ridged silk surface.
    // The knot overlaps the wide end, which runs down behind the lapels.
    const silk=y=>sample(17,t=>{
      const u=2*t-1,w=(.024-.011*smooth((y-.753)/.138))*smooth((y-.642)/.103);
      const v=y+.009*u*smooth((y-.745)/.02);
      return front(u*w,v,.016+.005*Math.cos(u*pi/2)+.001*Math.cos(u*6));
    });
    const hems=[.651,.68,.7,.718,.735,.754,.77,.784,.788,.798,.802,.815,.834,.844,.848,.859,.873,.893];
    for(const [i,y] of hems.entries()){
      if(!i)continue;
      a.skin([.788,.802,.848].includes(y)?gilt:teal,[silk(hems[i-1]),silk(y)]);
    }
    panel(0x10555c,[[.874,-.014,.014],[.895,-.019,.019],[.916,-.023,.023],[.93,-.017,.017]],.023,.009);
    for(const s of sides){
      const cloth=(c,rows,h,f)=>panel(c,rows.map(([y,l,r])=>[y,s*l,s*r]),h,f);
      const fold=cloth(0xf4f5f3,[[.843,.045,.046],[.881,.029,.061],[.916,.017,.074],[.942,.039,.073],[.951,.05,.056]],.021,.009);
      a.pipe(0xb7c4cb,fold.map(row=>row[0]),.00092);
      const lap=cloth(lapel,[[.64,-.003,0],[.701,.012,.043],[.761,.03,.078],[.82,.051,.111],[.861,.066,.124],[.871,.071,.096]],.009,.007);
      const notch=cloth(0x263f5c,[[.855,.068,.076],[.88,.071,.117],[.911,.077,.108],[.936,.07,.083]],.018,.007);
      a.pipe(0xc69e5a,lap.map(r=>r[0]),.0014);a.pipe(0xd8b272,notch.map(r=>r[10]),.00125);
      for(const rows of [lap,notch])a.pipe(ink,rows.map(r=>r[10]),.0016);
      cloth(ink,[[.531,.058,.133],[.552,.052,.133]],.004,.002);
      cloth(0x2a415f,[[.535,.054,.132],[.56,.052,.132]],.007,.002);
      a.pipe(0x364f6a,sample(9,t=>front(s*(.048+.041*t),.433+.117*t,.003)),.001);
    }
    a.pipe(ink,sample(15,t=>front(-.011,.426+.236*t,.003)),.0017);
    for(const y of [.47,.555,.64]){
      const [x,,z]=front(0,y,.005);
      a.oval(ink,x,y-.002,z,.026,.026,.007);a.oval(brass,x,y,z+.003,.021,.021,.009,16);
      a.oval(gilt,x,y+.002,z+.007,.012,.013,.003);
    }
    panel(0x16273e,[[.723,.07,.143],[.736,.068,.143]],.004,.002);
    panel(lapel,[[.727,.069,.143],[.737,.069,.143]],.006,.002);
    const bx=.114,by=.76;
    for(const s of sides)for(let j=0;j<3;j++){
      const y=by+.004-j*.004;
      a.pipe(j===1?brass:gilt,sample(6,t=>front(bx+s*(.008+t*(.023-j*.004)),y+.008*t,.008)),.0021);
    }
    wheel(a,...front(bx,by,.009),.0115);
    return garment(a,'serviceCoat');
  }
  function trousers(){
    const a=bodyTools();
    loft(a,0x17283e,[[-.385,.057,.064,.005],[-.379,.061,.064,.005],[-.344,.053,.056],[-.329,.056,.061],[-.31,.054,.053],[-.236,.053,.059,.008],[-.203,.059,.062,.007],[-.191,.058,.065,.009],[-.104,.066,.071],[-.036,.072,.082],[.049,.07,.072],[.064,.03,.025]],26,
      (y,u)=>1+.025*Math.cos(u*4)+.031*Math.sin(y*72+u*2));
    loft(a,shoe,[[-.46,.049,.092,.039],[-.448,.056,.102,.041],[-.421,.057,.101,.04],[-.405,.054,.089,.035],[-.387,.053,.067,.013],[-.355,.048,.056]],24);
    loft(a,0x11131a,[[-.46,.052,.096,.04],[-.445,.057,.105,.04]]);
    for(let i=0;i<3;i++)a.pipe(0x444853,[[-.026,-.403+i*.006,.099-i*.008],[.026,-.403+i*.006,.099-i*.008]],.002);
    return garment(a,'trousers');
  }
  function cap(){
    const a=bodyTools();
    // High at the badge, low at the nape. The peak dips at the corners.
    loft(a,0x141f31,[[.093,.099,.135],[.102,.101,.137],[.136,.103,.139]],48);
    loft(a,navy,[[.132,.102,.137],[.143,.11,.15,.003,.007],[.159,.116,.156,.004,.015],[.173,.114,.152,.006,.019],[.182,.102,.133,.007,.021],[.187,.066,.092,.005,.015],[.188,0,0]],48);
    loft(a,0x43516a,[[.168,.116,.156,.005,.017],[.171,.115,.155,.005,.018]],48);
    const peak=sample(9,t=>sample(33,u=>{
      const x=u*2-1,f=Math.sqrt(Math.max(0,1-x*x));
      return [.102*x,.099-.017*x*x-.016*t*t,.046+f*(.077+.079*t)];
    }));
    a.skin(0x111724,peak);a.pipe(0x4c453b,peak[8],.0026);
    a.pipe(0x192538,peak[7],.0017);
    for(const k of [0,1]){
      a.pipe(k?brass:gilt,sample(43,t=>{
        const u=(2*t-1)*1.31;
        return [.104*Math.sin(u),.12+.005*k-.009*Math.cos(u),.141*Math.cos(u)];
      }),.0028);
    }
    for(const s of sides)a.oval(brass,.101*s,.121,.039,.01,.016,.016);
    wheel(a,0,.16,.159,.018);
    return garment(a,'serviceCap');
  }
  function whiskers(){
    const a=bodyTools();
    for(const s of sides){
      for(let j=0;j<4;j++)a.pipe(j%2?0xe6c8a6:0x996443,sample(7,f=>[
        s*(.048+(.086+j*.004)*f),-.062+j*.004+.009*f+(-.041+j*.013)*f*f,.211-j*.002-.036*f*f]),.00052,4);
    }
    return garment(a,'whiskers');
  }
  function stationBand(){
    const a=bodyTools();
    loft(a,0xb42330,[[.1,.102,.138],[.132,.104,.14]],48);
    return garment(a,'stationBand');
  }
  function joint(parent,name,y){
    const g=new THREE.Group();g.name=name;g.position.y=y;parent.add(g);return g;
  }
  function arm(g,s){
    const a=bodyTools();
    loft(a,navy,[[-.363,.04,.042],[-.36,.042,.044],[-.33,.043,.045],
      [-.296,.045,.046],[-.249,.048,.049],[-.235,.051,.052],[-.224,.049,.049],
      [-.212,.052,.052],[-.2,.054,.052],[-.188,.052,.051],[-.176,.055,.055],
      [-.159,.052,.054],[-.138,.055,.057],[-.083,.059,.063],[-.04,.061,.064],
      [0,.063,.066],[.013,.06,.063],[.025,.053,.057],[.036,.04,.041],[.043,.021,.023],[.046,0,0]],28,
      (y,u)=>1+.027*Math.cos(u*6+9*y)+.038*Math.sin(u*2+120*y)*Math.exp(-(((y+.2)/.062)**2)));
    loft(a,brass,[[-.347,.044,.046],[-.342,.044,.046]]);
    loft(a,white,[[-.381,.034,.036],[-.378,.037,.039],[-.356,.037,.039]]);
    for(let i=0;i<3;i++)a.oval(brass,.039*s,-.331+i*.013,-.018,.009,.009,.01);
    g.add(garment(a,'sleeve'));
    const elbow=joint(g,'elbow',-.20),wrist=joint(elbow,'wrist',-.179);
    const hand=bodyTools();
    hand.oval(white,0,-.029,0,.062,.098,.076,16,12);
    hand.pipe(white,[[-s*.012,-.022,.019],[-s*.026,-.043,.028],[-s*.024,-.062,.024]],.012,10);
    hand.oval(white,-s*.023,-.061,.024,.025,.024,.023);
    for(let j=0;j<3;j++){
      const z=.008-.017*j,y=-.079+j*.004;
      hand.pipe(white,[[s*.011,-.052,z],[s*.012,y+.006,z],[0,y,z],[-s*.017,y+.008,z]],.01,10);
      hand.oval(white,-s*.016,y+.01,z,.02,.027,.02);
    }
    wrist.add(garment(hand,'glove'));
    const index=joint(wrist,'index',-.056),finger=bodyTools();
    index.position.set(.008*s,-.056,.025);index.rotation.x=-1.64;index.scale.y=.46;
    loft(finger,white,[[-.078,0,0],[-.075,.007,.007],[-.067,.009,.009],[-.044,.01,.01,.001],[-.039,.011,.01,.001],[0,.012,.012],[.011,.004,.005]],12);
    index.add(garment(finger,'finger'));
  }
  function dress(K,source){
    K.biped=true;source.userData.legs=[];
    function limb(x,y){
      const g=joint(source,'',y);g.position.x=x;
      source.userData.legs.push({g,y,front:false});return g;
    }
    source.add(jacket());
    for(const s of sides)limb(s*.072,.46).add(trousers());
    for(const s of [1,-1])arm(limb(s*.161,.854),s);
    const head=K.head=new THREE.Group();head.position.set(0,1.078,.018);
    const skull=WILD.head('shiba',true);skull.scale.set(.184,.184,.181);
    head.add(skull,cap(),whiskers());
  }
  // Only the conductor needs deformable sleeves. Leave the shared
  // templates immutable for the driver portrait and station master.
  function bind(arm){
    const sleeve=arm.getObjectByName('sleeve'),elbow=arm.getObjectByName('elbow');
    const geo=sleeve.geometry=sleeve.geometry.clone();
    const p=geo.attributes.position,n=geo.attributes.normal,rest=p.array.slice();
    p.setUsage(THREE.DynamicDrawUsage);n.setUsage(THREE.DynamicDrawUsage);
    sleeve.frustumCulled=false;
    const weights=Float32Array.from({length:p.count},(_,i)=>smooth((-.126-p.getY(i))/.148));
    function bend(angle){
      if(angle===elbow.rotation.x)return;
      elbow.rotation.x=angle;
      // Spread the bend across the cloth on either side of the elbow.
      for(let i=0;i<p.count;i++){
        if(!weights[i])continue;
        const a=angle*weights[i],c=Math.cos(a),s=Math.sin(a),y=rest[i*3+1]+.2,z=rest[i*3+2];
        p.setY(i,-.2+c*y-s*z);p.setZ(i,s*y+c*z);
      }
      p.needsUpdate=true;geo.computeVertexNormals();
    }
    return {elbow,bend,wrist:arm.getObjectByName('wrist'),index:arm.getObjectByName('index')};
  }
  function timepiece(elbow,texture){
    const a=bodyTools();
    loft(a,0x241f1a,[[-.147,.045,.048],[-.124,.046,.049]]);
    const watch=garment(a,'watch');
    elbow.add(watch);
    const bezel=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.009,32),FINISH.surface(lam(brass)));
    bezel.position.set(0,-.135,.051);bezel.rotation.x=pi/2;
    const dial=new THREE.Mesh(new THREE.CircleGeometry(.023,32),lam(0xfffbe9));
    dial.material.map=texture;dial.position.set(0,-.135,.056);
    watch.add(bezel,dial);
  }
  // Only the veteran wears this wool. Reuse the faded rest geometry
  // between scenes, before bind() gives each sleeve its own moving copy.
  const worn=new WeakMap();
  function weathered(mesh){
    const source=mesh.geometry;
    if(worn.has(source))return worn.get(source);
    const g=source.clone(),{color:c,position:p,swatch:f}=g.attributes;
    const tint=new THREE.Color(),fade=C(0x8a9294);
    const band=(y,h,w)=>Math.max(0,1-Math.abs(y-h)/w);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),cloth=f.getX(i);
      tint.fromBufferAttribute(c,i);
      if(cloth===TAILOR.brass)tint.multiplyScalar(.69);
      if(cloth===TAILOR.wool&&tint.r<.24){
        const touch=mesh.name==='sleeve'?band(y,-.206,.058)+band(y,-.35,.022)+band(y,.02,.07):
          mesh.name==='serviceCap'?band(y,.17,.028):
          mesh.name==='trousers'?band(y,-.195,.07):
          band(y,.896,.068)+band(y,.55,.011)+band(y,.423,.012);
        const nap=.5+.25*Math.sin(111*x-27*y)+.25*Math.cos(85*z+79*y);
        tint.lerp(fade,.089+(.09+.10*nap)*touch);
      }
      c.setXYZ(i,tint.r,tint.g,tint.b);
    }
    worn.set(source,g);return g;
  }
  let silver;
  function veteran(mat){
    if(silver)return silver;
    silver=mat.clone();
    silver.customProgramCacheKey=()=>mat.customProgramCacheKey()+'-silver';
    silver.onBeforeCompile=s=>{
      mat.onBeforeCompile(s);
      const light='diffuseColor.rgb+=vec3(.039,.033,.025)*sheen*(1.-hairMask.y);';
      s.fragmentShader=s.fragmentShader.replace(light,light+`
        // Follow the same combed grain as the underlying Shiba portrait.
        vec3 face=vec3(abs(furCoord.x),furCoord.yz);
        float whiteHair=.22*(fibres+tufts-1.52);
        float brow=1.-smoothstep(.09,.27,length((face.xy-vec2(.37,.26))*vec2(.85,1.6)));
        float cheek=smoothstep(.43,.88,face.x-.28*face.y+whiteHair)*(1.-smoothstep(.34,.84,face.y));
        float beard=1.-smoothstep(-.28,.22,face.y+whiteHair-.14*face.z);
        float age=clamp(.14+.66*cheek+.79*brow+.72*beard+.18*sheen,0.,.94);
        vec3 pearl=vec3(.76,.736,.68)*clamp(.92+1.8*(fibres-.76)+1.1*(down-.76),.56,1.31);
        diffuseColor.rgb=mix(diffuseColor.rgb,pearl,age*(1.-hairMask.y)*(1.-velvet)*.92);
      `);
    };
    return silver;
  }
  function member(role){
    const o=LP.build('shibaDriver'),q=o.userData.lp;
    o.name='crew-'+role;
    if(role==='station'){
      q.head.remove(q.eyes);q.head.remove(q.head.getObjectByName('whiskers'));
      q.eyes=WILD.head('otter');q.eyes.scale.setScalar(.167);
      q.head.add(q.eyes,stationBand());
    }else if(role==='senior'){
      q.eyes.material=veteran(q.eyes.material);
      q.eyes.scale.x*=1.04;q.head.position.y-=.012;
      o.scale.set(1.035,.977,1.04);
      q.G.traverse(m=>{
        if(['serviceCoat','serviceCap','trousers','sleeve'].includes(m.name))m.geometry=weathered(m);
      });
    }else{
      q.eyes.scale.x*=.977;
      // A small two-tone leaf pin on the new conductor's other lapel.
      const pin=bodyTools();
      for(const side of sides){
        const c=side<0?0xffd44a:0x38c595;
        pin.pipe(gilt,[[-.084,.798,.134],[-.084+side*.011,.818,.132]],.006);
        pin.pipe(c,[[-.084,.798,.136],[-.084+side*.011,.818,.134]],.005);
      }
      q.G.add(garment(pin,'newLeaf'));
    }
    return o;
  }
  return {dress,bind,timepiece,stationBand,member};
})();
