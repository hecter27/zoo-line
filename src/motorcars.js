// Small indexed surfaces shared by the road and railway fleets. Work in
// metres. Varying section widths create the shoulder, tumblehome and rocker.
function bodyTools(filterSmall=false){
  const distant=filterSmall?[]:null;
  let tiny=false;
  const positions=[],shades=[],indices=[],palette=new Map(),V=(...p)=>new THREE.Vector3(...p);
  const point=(a,c)=>{
    if(!palette.has(c))palette.set(c,C(c));
    const tint=palette.get(c);
    shades.push(tint.r,tint.g,tint.b);positions.push(...a);return positions.length/3-1;
  };
  function skin(c,rows,loop=false){
    const offset=positions.length/3,m=rows[0].length;
    rows.forEach((row,i)=>row.forEach((a,j)=>{
      const n=point(a,c);
      if(!i||j===0&&!loop)return;
      const b=j?n-1:n+m-1;
      indices.push(b-m,b,n,n,n-m,b-m);
      if(distant&&!tiny)distant.push(b-m,b,n,n,n-m,b-m);
    }));
  }
  function block(c,x,y,z,w,h,d){
    const rim=y=>[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];
    const a=rim(y-h/2),b=rim(y+h/2);
    tiny=Math.max(w,h,d)<.249;
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      skin(c,[[a[i],a[j]],[b[i],b[j]]]);
    }
    for(const f of [a,b])skin(c,[[f[0],f[1]],[f[3],f[2]]]);
    tiny=false;
  }
  function pipe(c,path,r,n=5){
    let dir;
    const rows=path.map((pt,i)=>{
      const A=V(...path[Math.max(0,i-1)]),B=V(...path[Math.min(path.length-1,i+1)]);
      const dz=B.sub(A).normalize();
      if(!dir)dir=Math.abs(dz.y)>.92?V(1,0,0):V(0,1,0);
      const dx=dir.clone().cross(dz).normalize();dir=dz.clone().cross(dx);
      return Array.from({length:n},(_,k)=>{
        const t=k*2*Math.PI/n;
        return V(...pt).addScaledVector(dx,r*Math.cos(t)).addScaledVector(dir,r*Math.sin(t)).toArray();
      });
    });
    tiny=r<.031;skin(c,rows,true);tiny=false;
  }
  function oval(c,x,y,z,w,h,d,n=10,m=6){
    const rows=[];
    for(let i=0;i<=m;i++){
      const a=(i/m-.5)*Math.PI;
      rows.push(Array.from({length:n},(_,j)=>{
        const b=j*2*Math.PI/n;
        return [x+w*.5*Math.cos(a)*Math.cos(b),y+h*.5*Math.sin(a),z+d*.5*Math.cos(a)*Math.sin(b)];
      }));
    }
    tiny=Math.max(w,h,d)<.264;skin(c,rows,true);tiny=false;
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));g.setIndex(indices);
    if(distant)g.userData.roadIndex=distant;
    g.computeVertexNormals();return g;
  }
  return {block,skin,oval,pipe,finish};
}
PM.CARS.kei.hlY=.728;PM.CARS.van.tlY=1.004;PM.CARS.taxi.hlY=.819;PM.CARS.taxi.tlY=.938;
PM.CARS.cross={len:4.58,w:1.866,wr:.354,wheels:[1.36,-1.336],hlY:.846,tlY:.966};
function coachwork(type,m){
  const a=bodyTools(true),glass=bodyTools(),{block,skin,oval,pipe}=a;
  const metal=0xb6bfca,trim=0x141d24,seal=0x222b32,jet=0x0d131c,white=0xffffff,ice=0xcbf2ff;
  const truck=type==='truck',cab=type==='taxi',van=type==='van',sport=type==='sedan',suv=type==='cross',mini=type==='kei';
  const W=m.w*.5,L=m.len*.5,R=m.wr,lh=m.hlY||.73,th=m.tlY||.83;
  const [back,topBack,topFront,front,sill,high,roof,round]={
    sedan:[-1.844,-.896,.126,1.14,.889,1.416,.795,.36],
    cross:[-2.026,-1.507,.372,1.244,1.021,1.682,.825,.312],
    taxi:[-2.056,-1.823,.659,1.375,1.005,1.714,.848,.263],
    kei:[-1.604,-1.48,.678,1.228,1.017,1.734,.872,.216],
    van:[-2.233,-2.038,.894,1.805,1.06,1.919,.879,.253],
    truck:[.332,.389,1.116,1.44,1.162,1.814,.886,.172]
  }[type];
  // Japanese right-hand driving position, shared with the animated driver.
  const chairX=truck?.747:van?.382:cab?.246:mini?.214:.008,seat=truck?1.103:sill;
  m.driver={x:.363,y:seat+(sport?.238:.261),z:-chairX,roof:high};
  const zAt=x=>{
    const u=clamp((Math.abs(x)-L+round)/round,0,1);
    return W*(1-.046*(x/L)**4)-round*(1-Math.sqrt(1-u*u))*.572;
  };
  const belt=x=>sill+(sport||suv?.092:.043)*clamp(-x/L,0,1)-Math.max(0,x-front)*(.104+(mini?.038:0));
  const edge=x=>Math.min(...m.wheels.map(j=>Math.abs(x-j)));
  const rad=R+.057;
  const shape=x=>{
    const u=edge(x),h=u>rad?.22:R+Math.sqrt(Math.max(0,rad*rad-u*u));
    const top=truck&&x<.326?.816:belt(x);
    const w=zAt(x),b=.022*Math.exp(-u*u/.18);
    const band=(f)=>h+f*(top-h);
    const half=[[h,w-.016+b],[band(.145),w+b],[band(.39),w-.016+b],[band(.79),w+.005+b],[band(.91),w],[top,w*.947],[top+.036,w*.819]];
    return [...half.map(([y,z])=>[x,y,-z]),[x,top+.052,0],...half.reverse().map(([y,z])=>[x,y,z])];
  };
  const samples=new Set([-L,-L+.016,-L+round*.42,-L+round,0,front,back,L-round,L-round*.43,L-.022,L]);
  for(const x of m.wheels){
    for(let j=0;j<=12;j++)samples.add(x+rad*Math.cos(Math.PI*j/12));
    samples.add(x-rad-.024);samples.add(x+rad+.024);
  }
  const rows=[...samples].sort((a,b)=>a-b).map(shape);
  skin(white,rows);
  for(const row of [rows[0],rows[rows.length-1]])skin(white,row.slice(0,8).map((p,i)=>[p,row[14-i]]));
  block(jet,0,.241,0,m.len-.28,.097,m.w-.308);
  // Cabin loft. Pillars follow precisely the same section function as glass.
  function glazing(t,x=0,side=0){
    const flat=1-Math.cos(t*Math.PI*.5),q=t+.31*t*(1-t);
    const A=back+(topBack-back)*q,B=front+(topFront-front)*q;
    const bx=A+(B-A)*x;
    const y=(1-t)*(belt(bx)+.033)+t*(high+.019*Math.sin(x*Math.PI));
    const w=(W*(.948-(.948-roof)*(.65*t+.35*flat))-.032*Math.cos(2*pi*x));
    return [bx,y,w*side];
  }
  const pi=Math.PI,ts=[0,.17,.46,.72,.93,1],xs=[0,.125,.32,.55,.82,1];
  const span=(t,end)=>[-1,-.87,-.58,0,.58,.87,1].map(side=>{
    const u=glazing(t,end,side);
    u[0]+=(end?1:-1)*(.077+.072*(1-t))*(1-side*side);
    u[1]+=.039*(1-side*side);return u;
  });
  for(const end of [0,1]){
    glass.skin(0x253543,ts.map(t=>span(t,end)));
    for(const t of [.02,.984])pipe(trim,span(t,end),.024);
    const lower=span(0,end);
    skin(white,[lower,lower.map(([x,y,z])=>[x,y-.135,z])]);
    if(end){
      for(const arm of [-.46,.22]){
        const windshield=t=>span(t,1);
        const outer=windshield(.128),inner=windshield(.058);
        const a=arm<0?1:3,b=a+2;
        const offset=pt=>[pt[0]+.014,pt[1]+.008,pt[2]];
        pipe(seal,[offset(inner[a]),offset(outer[a+1])],.014);
        pipe(trim,[offset(outer[a]),offset(outer[a+1]),offset(outer[b])],.011);
      }
      block(seal,front-.246,sill+.054,0,.489,.117,m.w*.764);
      oval(trim,topFront+.098,high-.081,0,.072,.082,.248);
    }
  }
  const cap=[span(1,0),...xs.slice(1,-1).map(x=>[-1,-.87,-.58,0,.58,.87,1].map(side=>{
    const p=glazing(1,x,side);p[1]+=.063*(1-side*side)+.027*Math.sin(pi*x);return p;
  })),span(1,1)];
  skin(white,cap);
  for(const f of [-1,1]){
    const arc=(t,x,lift=0)=>{const p=glazing(t,x,f);p[2]+=f*lift;return p;};
    glass.skin(0x293c47,ts.map(t=>xs.map(x=>arc(t,x))));
    for(const x of [0,1])pipe(white,ts.map(t=>arc(t,x)),x?.046:.071,6);
    for(const x of truck?[]:mini||van||cab?[.276,.61]:[.518]){
      skin(trim,ts.map(t=>[arc(t,x-.024,.017),arc(t,x+.024,.017)]));
      pipe(0x52606a,ts.map(t=>arc(t,x-.024,.02)),.008);
    }
    for(const t of [.012,.985])pipe(trim,xs.map(x=>arc(t,x,.009)),.026);
    pipe(metal,xs.map(x=>arc(.012,x,.026)),.012);
    const skirt=van||suv||cab;
    const x1=m.wheels[1]+rad,x2=m.wheels[0]-rad;
    block(skirt?trim:white,(x1+x2)/2,.237,f*(W-.042),x2-x1,.136,.116);
    pipe(metal,[[x1,.294,f*W],[x2,.294,f*W]],.012,4);
    for(const cx of m.wheels){
      const lip=[];
      const tyre=[];
      for(let j=0;j<=16;j++){
        const t=pi*j/16,x=cx+rad*Math.cos(t);
        lip.push([x,R+rad*Math.sin(t),f*(zAt(x)+.009)]);
      }
      pipe(skirt?seal:white,lip,skirt?.034:.024,6);
      skin(jet,lip.map(([x,y,z])=>[[x,y,z],[x,y,z-f*.178]]));
      for(const [r,dx] of [[.1,-.186],[.92,-.175],[1,-.148],[1,-.016],[.92,.016],[.68,.022],[.62,.012],[0,.01]]){
        tyre.push(Array.from({length:22},(_,j)=>{
          const t=j*pi/11;return [cx+R*r*Math.cos(t),R+R*r*Math.sin(t),f*(W+dx)];
        }));
      }
      skin(0x16191c,tyre,true);
      oval(metal,cx,R,f*(W+.023),R*1.194,R*1.194,.009,14,4);
    }
    for(const x of (truck?[.568]:[back+.15,(front+back)/2+.041])){
      const y=belt(x)-.117;
      pipe(0x374249,[[x,belt(x)+.002,f*(zAt(x)*.959)],[x-.025,y-.03,f*(zAt(x)+.012)],[x-.051,Math.max(.308,edge(x)<rad?R*2+.107:.31),f*zAt(x)]],.006,3);
      oval(trim,x+.147,y,f*(zAt(x+.147)+.018),.203,.057,.038,7,4);
      block(metal,x+.146,y+.012,f*(zAt(x+.147)+.037),.17,.026,.023);
    }
    if(cab){block(0xd99b2b,-.09,.673,f*(W+.019),3.492,.075,.029);block(0xe4ba63,-.09,.61,f*(W+.02),3.448,.015,.026);}
    if(suv||van){
      pipe(metal,[.05,.14,.5,.86,.97].map(x=>{const p=arc(1,x);p[1]+=(x===.05||x===.97)?.018:.089;p[2]*=.916;return p;}),.033);
    }
    const u=front-(truck?.127:.311),y=belt(u)+.18;
    pipe(trim,[[u+.05,y-.135,f*(W-.062)],[u,y,f*(W+.094)]],.036,6);
    oval(trim,u,y,f*(W+.089),.181,.145,.235);
    oval(white,u+.021,y+.024,f*(W+.106),.165,.115,.226);
    oval(0x839eac,u-.07,y,f*(W+.095),.025,.091,.182);
    block(0xf7b245,u+.093,y,f*(W+.12),.014,.016,.133);
    const lamp=(d,h,col)=>{
      if(mini&&d===1){
        for(const [r,k,c] of [[.315,.002,seal],[.284,.022,metal],[.247,.036,trim],[.213,.049,ice],[.161,.062,0x7594ab],[.129,.069,0xdaf1fb]]){
          oval(c,L+k,h,f*(W-.246),.047,r,r,14,6);
        }
        block(0xffac33,L+.044,h-.2,f*(W-.236),.035,.044,.137);
        return;
      }
      const cornerLight=van||mini||cab,tail=d<0;
      if(truck||tail&&cornerLight){
        const y=truck?h-.033:h+.042;
        const z=W-.232,height=truck?.229:.355;
        block(trim,d*(L+.009),y,f*z,.057,height,truck?.288:.19);
        block(metal,d*(L+.037),y,f*z,.009,height-.029,truck?.275:.172);
        if(tail){
          block(0xb41518,-L-.046,h,f*z,.021,truck?.154:.248,truck?.254:.159);
          for(const v of [-1,1])block(col,-L-.06,h+.023,f*(z+v*.054),.021,truck?.119:.241,.021);
          block(0xffc760,-L-.063,y+height*.344,f*z,.019,.035,.134);
        }else{
          block(0x68889c,L+.049,h,f*z,.03,.117,.234);
          block(col,L+.064,h,f*z,.021,.077,.192);
          block(0xff9739,L+.048,h-.092,f*z,.036,.037,.218);
        }
        return;
      }
      const rise=tail?.049:Math.min(.072,belt(L)-h-.032);
      const rim=[[0,W-.402,h-.019],[0,W-.196,h],[-.047,zAt(L-.047)-.026,h+rise*.516],[-.213,zAt(L-.213)-.006,h+rise]];
      const line=(y,o)=>rim.map(([x,z,v],i)=>[d*(L+x+o*(1-i*.29)),v+y*(i===3?.49:1),f*(z+o*i*.35)]);
      skin(trim,[line(-.066,.041),line(.061,.044)]);
      pipe(col,line(.039,.052),.013,5);
      pipe(tail?col:metal,line(-.041,.049),.009,4);
      if(cab||van)for(let i=-1;i<=1;i++)oval(ice,L+.045,h,f*(W-.253+i*.068),.045,.069,.063,7,4);
      else oval(tail?0xbd151a:ice,d*(L+.046),h-.008,f*(W-.249),.033,.042,.186,8,4);
    };
    lamp(1,lh,ice);lamp(-1,th,0xff3d32);
    if(!mini&&!truck){
      const duct=[[.307,.521],[.317,.59],[suv?.714:.575,.617],[suv?.735:.559,.519],[.399,.486]];
      const panel=(d,k)=>duct.map(([y,z])=>[L+d,.431+(y-.431)*k,f*((z-.554)*k+.554)*W/.815]);
      skin(seal,[panel(-.069,1.08),panel(.036,1)],true);
      skin(jet,[panel(.036,1),panel(.037,0)],true);
      block(suv?ice:metal,L+.05,suv?.616:.347,f*(W*.678),.031,suv?.07:.024,W*.106);
      if(suv)block(0x73808a,L+.05,.472,f*(W*.678),.022,.078,W*.097);
    }
    block(0xd73524,-L-.032,.323,f*.528,.032,.037,.221);
    const side=f*.363;
    oval(seal,chairX-.184,seat+.039,side,.215,.48,.395);
    oval(0x2a2c30,chairX-.208,seat+.25,side,.136,.207,.236);
    if(f===1){
      oval(0x2a4452,chairX,seat+.041,side,.319,.372,.373);
      const ring=[];
      for(let i=0;i<=12;i++){
        const a=i*pi/6;
        ring.push([chairX+.336-.046*Math.sin(a),seat+.11+.143*Math.sin(a),side+.159*Math.cos(a)]);
      }
      pipe(trim,ring,.017,5);
      for(const d of [-1,1])pipe(0x2a4452,[[chairX,seat+.121,side+d*.137],[chairX+.137,seat+.043,side+d*.188],ring[d<0?5:1]],.048,6);
      pipe(trim,[ring[0],ring[6]],.022);
    }
    if(!truck){
      // Continuous belt crease, rear quarter accent and side marker.
      pipe(metal,[back+.144,(back+front)*.5,front-.082].map(x=>[x,belt(x)-.033,f*(zAt(x)+.005)]),.008,3);
      block(0xcf3325,-L+.144,th+.018,f*(zAt(-L+.144)+.006),.154,.033,.021);
    }
  }
  // Lower intake, upper light bar, parking sensors and plate recesses.
  function grille(x,y,w,h){
    skin(jet,[[[x,y-h,-w],[x,y-h,w]],[[x,y+h,-w*.86],[x,y+h,w*.86]]]);
    for(let i=-2;i<=2;i++)block(0x34414a,x+.012,y+i*h*.349,0,.017,.013,1.82*w-.021*i);
  }
  grille(L+.048,.423,W*.64,.152);
  if(!sport&&!mini&&!truck)grille(L+.026,lh-.109,W*.515,cab?.153:.088);
  if(truck||mini)grille(L+.026,lh-.037,W*.407,.071);
  if(cab)for(let i=-4;i<=4;i++)block(metal,L+.046,.66,i*.089,.029,.274,.018);
  const chin=(y,d)=>[-1,-.88,-.54,0,.54,.88,1].map(z=>[L+d-.149*z**6,y+.06*z**4,z*W*.893]);
  skin(suv?metal:trim,[chin(.203,.035),chin(.221,.072),chin(.26,.051),chin(.266,-.021)]);
  for(const sign of [-1,1]){
    const y=sign*.465;
    oval(0x454c54,L+.053,.365,y,.018,.032,.032,7,3);
    if(!truck)pipe(seal,[[L-.06,belt(L)+.034,sign*W*.53],[front+.123,belt(front+.123)+.042,sign*W*.669],[front,belt(front)+.033,sign*W*.704]],.005,3);
  }
  block(trim,L+.049,lh,0,.023,.049,m.w-.68);
  block(sport||suv?ice:metal,L+.065,lh+.015,0,.019,.016,m.w-.72);
  oval(metal,L+.071,lh-.012,0,.034,.103,.141,9,4);
  oval(0x26323a,L+.087,lh-.013,0,.016,.077,.104,9,4);
  pipe(metal,[[L+.098,lh+.009,-.03],[L+.098,lh-.027,0],[L+.098,lh+.009,.03]],.008,4);
  block(0x24242a,-L-.03,.24,0,.082,.091,m.w-.28);
  if(sport||suv)block(0x9c121a,-L-.036,th+.016,0,.018,.037,m.w-.671);
  for(const d of [-1,1])block(trim,d*(L+.061),d>0?.43:.602,0,.061,.217,.407);
  if(!truck){
    oval(metal,-L-.057,th+.028,0,.022,.076,.109,9,4);
    for(const f of [-1,1])pipe(0x606672,[[-L-.028,.264,f*.42],[-L-.037,.279,f*.567],[-L+.084,.358,f*(W-.082)]],.021,5);
    if(sport||suv){
      const flap=(x,y)=>[-1,-.88,-.51,0,.51,.88,1].map(f=>[x+.153*f**4,y-.039*f*f,f*W*.917]);
      skin(white,[flap(-L+.18,belt(-L)+.035),flap(-L-.049,belt(-L)+.072),flap(-L-.051,belt(-L)+.036)]);
    }
  }
  if(cab){oval(0xffe6a6,-.447,high+.15,0,.244,.205,.61);block(0x2c4939,-.32,high+.149,0,.019,.094,.346);}
  if(truck){
    for(const f of [-1,1]){
      block(metal,-.69,.878,f*(W-.039),2.018,.055,.068);
      for(let i=0;i<4;i++)block(trim,-1.51+.552*i,.581,f*W,.11,.117,.023);
    }
    for(let i=0;i<2;i++){
      block(0xb58657,-.126,.982,i?.3:-.3,.679,.334,.54);
      block(0xe6c096,-.126,.989,i?.3:-.3,.109,.351,.56);
    }
  }else if(!sport)block(white,topBack-.102,high+.016,0,.244,.069,m.w*.763);
  return [a.finish(),glass.finish()];
}
// The remote batch reuses all attributes. Its shorter index skips complete
// mirrors, door handles, wipers and other fittings below a few pixels.
function distantCar(source){
  const g=new THREE.BufferGeometry();
  for(const [name,attribute] of Object.entries(source.attributes))g.setAttribute(name,attribute);
  g.setIndex(source.userData.roadIndex);delete source.userData.roadIndex;
  return g;
}
function enamel(){
  const mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,metalness:.32,roughness:.31,envMapIntensity:1});
  mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        // Body panels carry the vehicle colour. Chrome, tyres, indicators
        // and grille retain their own materials even on a black car.
        vColor.xyz=color*mix(vec3(1.),instanceColor,step(.979,min(color.r,min(color.g,color.b))));
      #endif
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`
      vec3 bounce=reflect(-normalize(vViewPosition),normal);
      float horizon=smoothstep(.04,.28,bounce.y)*(1.-smoothstep(.33,.86,bounce.y));
      gl_FragColor.rgb+=vec3(.041,.052,.063)*horizon;
      #include <tonemapping_fragment>
    `);
  };
  return mat;
}
