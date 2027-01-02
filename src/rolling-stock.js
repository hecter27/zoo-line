// End profiles, rooftop equipment and running gear. Dimensions are relative
// to rail level. Each car shares one indexed accessory mesh per detail level.
const RAIL=(()=>{
  const L=CAR_L/2,R=CAR_W/2,cache=new Map(),caps=new Map(),fleet=[];
  const dark=0x1c242a,rubber=0x31363a,iron=0x4d575e,steel=0x95a2a9,silver=0xcdd6d6,light=0xe7ebdf;
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  // Lens colours are reserved in the indexed accessory palette. An
  // emissive core stays visible even when the cab faces away from the sun.
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`
      float head=step(.91,vColor.g)*step(.76,vColor.r)*step(.80,vColor.b);
      float tail=step(.99,vColor.r)*(1.-step(.06,vColor.g));
      gl_FragColor.rgb+=head*vec3(.99,.97,.88)+tail*vec3(.97,.036,.009);
      #include <tonemapping_fragment>
    `);
  };
  FINISH.surface(mat,'stock');
  const lens=(color,opacity)=>new THREE.SpriteMaterial({
    map:glowTex,color:C(color),blending:THREE.AdditiveBlending,
    transparent:true,depthWrite:false,toneMapped:false,opacity
  });
  const beam=lens(0xfff3d7,.65),marker=lens(0xff3513,.41);
  const corner=t=>t==='exp'?.355:.265;
  const coolers=t=>t==='exp'?[-3.32,3.32]:[-3.98,3.98];
  function profile(t){
    const r=corner(t),half=[.36,.72,1,R-r];
    for(let i=1;i<=6;i++)half.push(R-r+r*Math.sin(Math.PI*i/12));
    return [...half.map(v=>-v).reverse(),0,...half];
  }
  function face(t,x,y){
    const r=corner(t),k=Math.max(0,Math.abs(x)-R+r);
    const depth=Math.sqrt(Math.max(0,r*r-k*k));
    const rake=(t==='exp'?.195:.072)*smooth((y-2.19)/1.69);
    return L-r+depth*(1-rake/r)+(.02+.053*(t==='exp'))*(1-Math.min(1,Math.pow(x/(R-r),2)));
  }
  function roof(base,t,front,tail){
    if(!(front||tail))return base;
    const e=front?1:-1,id=[t==='exp',e].join();
    if(!caps.has(id)){
      const g=base.clone(),p=g.attributes.position;
      for(let i=0;i<p.count;i++)if(e*p.getZ(i)>0){
        const x=p.getX(i),y=p.getY(i);
        p.setZ(i,e*(face(t,x,3.77)-.035-y*.41));
      }
      g.computeVertexNormals();caps.set(id,g);
    }
    return caps.get(id);
  }
  function build(type,front,tail,panto,quality,own){
    const t=TRAIN_TYPES[type],id=[t.band,front,tail,panto,quality,own&&quality===2&&(front||tail)].join(':');
    if(cache.has(id))return cache.get(id);
    const {block:B,pipe:P,skin:S,oval:O,finish}=bodyTools();
    const near=quality===2,far=quality===0,exp=!t.mask;
    const pair=[-1,1],band=t.band,accent=t.band2;
    if(far){
      B(rubber,0,.831,0,2.25,.536,18.7);
      for(const j of pair)B(dark,0,.362,6.9*j,2.21,.4,3.24);
      for(const z of coolers(type))B(steel,0,4.25,z,2.1,.36,3);
      if(!front)B(rubber,0,2.3,L+.28,1.5,2.5,.69);
    }
    if(front||tail){
      const e=front?1:-1,xs=profile(type);
      const contour=(y,o)=>xs.map(x=>[x,y,e*(face(type,x,y)+o)]);
      // Rolled roof brow, the windshield reveal and the skirt lip follow the same curve.
      S(iron,[contour(3.718,.009),contour(3.766,.045),contour(3.816,-.004),contour(3.86,-.113)]);
      S(silver,[contour(3.746,.041),contour(3.762,.05)]);
      S(dark,[contour(1.061,.1),contour(1.14,.142),contour(1.208,.035)]);
      if(!far){
        S(exp?band:rubber,[contour(exp?2.236:2.174,.016),contour(2.198,.039)]);
        const post=(x,off)=>[2.202,2.41,2.94,3.46,3.74].map(y=>[x,y,e*(face(type,x,y)+off)]);
        const top=exp?3.196:3.343;
        P(iron,[...post(0,.018).slice(0,3),[0,top,e*(face(type,0,top)+.018)]],.02);
        for(const j of pair){
          const x=exp?1.287:1.332;
          P(dark,post(j*x,.015),.051,7);
          P(steel,post(j*(x+.022),.057),.011,5);
        }
      }
      for(const j of pair){
        const row=(y,d,k=0)=>[[.445+k,d],[.91,d-.018],[1.186,d-.064],[1.329,d-.153],[1.407,-.082],[1.407,-.553]].map(([x,z])=>[x*j,y,e*(L+z)]);
        S(exp?band:0x7d8a92,[row(.52,.269,.18),row(.61,.405,.038),row(.932,.353),row(1.134,.222)]);
        S(iron,[row(.499,.264,.18),row(.545,.314,.133)]);
        S(silver,[row(.93,.359),row(1.038,.307)]);
        {
          for(const [x,c] of [[.754,front?0xfffbea:0x402d24],[.921,front?0xe1f5ff:0x513737],[1.078,front?0x841412:0xff392b]]){
            O(dark,x*j,1.738,e*(L+.115),.153,.156,.047,10,4);
            O(steel,x*j,1.738,e*(L+.134),.136,.135,.052,10,4);
            O(c,x*j,1.738,e*(L+.15),.11,.112,.055,10,4);
          }
          if(far)continue;
          const turn=[[.573,1.63,.141],[.573,1.871,.142],[1.211,1.87,.134],[1.326,1.909,-.022],[1.406,1.985,-.07],[1.466,2.02,-.194]];
          P(exp?accent:light,turn.map(([x,y,z])=>[j*x,y,e*(L+z)]),exp?.022:.011);
        }
        if(!near)continue;
        // Commuter access hatches. Keep the working platform leaf clear.
        if(!exp&&(!own||j<0)){
          const z=e*(L-.822),x=j*(R+.012);
          B(iron,x,2.083,z,.023,2.012,.829);
          B(silver,x+j*.014,2.09,z,.011,1.96,.782);
          B(dark,x+j*.025,2.523,z,.017,.877,.542);
          B(0x244152,x+j*.037,2.543,z,.012,.779,.488);
          B(band,x+j*.025,1.972,z,.026,.207,.794);
          B(accent,x+j*.025,1.852,z,.027,.033,.794);
          B(dark,x+j*.041,1.684,z-.29,.019,.233,.044);
          B(steel,x+j*.061,1.686,z-.29,.022,.172,.026);
          B(steel,x+j*.042,1.056,z,.159,.023,.845);
        }
        if(exp){
          const sideLight=[[.657,1.569,.128],[1.15,1.569,.13],[1.284,1.619,.062],[1.393,1.735,-.066],[1.455,1.83,-.195]];
          P(front?0xe1f5ff:0xff392b,sideLight.map(([x,y,z])=>[x*j,y,e*(L+z)]),.012);
        }
        P(steel,[[.727,.65,.386],[.81,.605,.421],[1.098,.605,.386],[1.19,.658,.343]].map(([x,y,z])=>[j*x,y,e*(L+z)]),.017);
        for(let i=0;i<4;i++)B(iron,j*.937,.696+i*.048,e*(L+.391-i*.009),.38,.022,.016);
        for(const x of [.549,1.199])for(const y of [.929,1.034])O(silver,j*x,y,e*(L+.365-.12*(x-.55)-(y-.929)*.45),.03,.03,.019,6,3);
        P(steel,[[.253,1.298,.046],[.263,1.4,.104],[.49,1.4,.078],[.512,1.308,.035]].map(([x,y,z])=>[x*j,y,e*(L+z)]),.014);
        B(dark,j*.192,1.074,e*(L+.799),.044,.222,.046);
        for(const y of [.957,1.145])O(steel,j*.173,y,e*(L+.836),.045,.045,.033,7,3);
        B(iron,j*1.39,.421,e*(L-.536),.138,.068,.82);
        P(steel,[[1.361,.956,-.761],[1.367,.412,-.766],[1.38,.405,-.261],[1.38,.955,-.254]].map(([x,y,z])=>[j*x,y,e*(L+z)]),.024);
      }
    }
    if(!front&&!far){
      // Bellows bridge the 600 mm gap. Folds remain attached on curves.
      for(const j of pair){
        const pleat=Array.from({length:13},(_,i)=>[j*(i%2?.871:.785),L+i*.05]);
        S(rubber,[1.116,3.474].map(y=>pleat.map(([x,z])=>[x,y,z])));
        for(const z of [L+.035,L+.552])B(iron,j*.87,2.293,z,.079,2.437,.065);
      }
      B(rubber,0,3.48,L+.286,1.73,.096,.61);
      B(iron,0,.886,L+.29,.61,.24,.793);
      if(near){
        B(steel,0,.759,L+.31,.242,.146,.443);
        B(dark,0,.726,L+.305,.306,.128,.156);
        for(const j of pair){
          P(iron,[[j*.515,.961,L],[j*.515,.613,L+.147],[j*.463,.547,L+.316],[j*.468,.689,L+.55],[j*.557,.979,L+.60]],.026,5);
          B(j<0?0xa13725:0xc3a24e,j*.514,.809,L+.083,.081,.062,.085);
        }
      }
      if(near)for(const j of pair)P(dark,[[j*.674,.932,L-.04],[j*.71,.476,L+.19],[j*.715,.472,L+.416],[j*.717,.879,L+.629]],.042);
    }
    if(panto){
      // Staggered catenary remains at 5.35 m above the track bed.
      const top=5.35-Y_RT,z=panto*7.109;
      B(iron,0,4.173,z,1.291,.094,1.29);
      for(const j of pair){
        if(!far){
          for(const a of pair){
            const cz=z+a*.51;
            B(0x6a4133,j*.497,4.251,cz,.107,.196,.109);
            for(let k=0;k<3;k++)B(0x98614b,j*.497,4.211+k*.055,cz,.144,.021,.144);
          }
          B(steel,j*.481,4.361,z,.091,.06,1.139);
        }
        const to=(x,y,d)=>[j*x,y,z+panto*d];
        P(iron,[to(.373,4.34,-.337),to(.186,4.491,1.073)],.046);
        P(dark,[to(.186,4.491,1.073),to(.284,top-.115,-.773)],.033);
        P(steel,[to(.176,4.452,.93),to(.241,top-.158,-.804)],.016,4);
        B(iron,j*.291,top-.088,z-panto*.788,.091,.132,.344);
        for(const a of pair)P(iron,[[j*.61,top-.03,z-panto*.788+a*.127],[j*.829,top-.065,z-panto*.788+a*.127],[j*.974,top-.157,z-panto*.788+a*.127]],.021);
        B(dark,0,top-.019,z-panto*.788+j*.127,1.373,.038,.087);
        O(0xb66c39,j*.192,4.49,z+panto*1.07,.115,.127,.123,6,3);
      }
      B(iron,0,4.348,z-panto*.337,1.1,.074,.094);
    }
    if(near){
      for(const j of pair){
        // Wiring ducts and ventilation equipment.
        B(steel,.872*j,4.094,0,.079,.1,17.23);
        for(const z of [-8.46,-5.69,-2,0,2,5.69,8.46])B(iron,j*.872,4.121,z,.131,.057,.067);
        for(const z of coolers(type)){
          B(iron,j*.895,4.435,z,.16,.022,2.699);
          for(let i=0;i<16;i++)B(steel,j*.895,4.448,z-1.244+i*.166,.162,.011,.08);
          const cz=z+.654*j;
          const ring=(r,y)=>Array.from({length:20},(_,i)=>[r*Math.cos(i*Math.PI/10),y,cz+r*Math.sin(i*Math.PI/10)]);
          S(iron,[ring(.609,4.424),ring(.542,4.478),ring(.512,4.468),ring(.502,4.446)],true);
          S(dark,[ring(.51,4.444),ring(0,4.444)],true);
          for(let k=-5;k<=5;k++){
            const radius=Math.sqrt(.258-k*k*.0081);
            B(steel,0,4.468,cz+.09*k,2*radius,.014,.019);
          }
          for(let i=0;i<7;i++){
            const a=Math.PI*2*i/7;
            const tip=(r,b)=>[Math.cos(a+b)*r,4.453,cz+Math.sin(a+b)*r];
            S(0x68757b,[[tip(.076,0),tip(.076,.523)],[tip(.471,.459),tip(.457,.771)]]);
          }
          B(silver,0,4.474,cz,.054,.013,1.077);
          O(iron,0,4.471,cz,.223,.044,.223,9,3);
        }
        for(const z of [-5,0,5]){
          B(iron,j*1.154,.769,z,.04,.415,3.063);
          for(const a of pair){
            const v=z+a*.743;
            B(rubber,j*1.173,.78,v,.03,.372,1.422);
            B(0x535d60,j*1.197,.774,v,.034,.332,1.391);
            for(const f of pair)B(steel,j*1.219,.787,v+f*.598,.021,.104,.04);
            for(let i=-2;i<=2;i++)B(rubber,j*1.22,.784+i*.046,v,.017,.021,.876);
          }
        }
        for(const b of [-6.9,6.9]){
          B(iron,j*1.214,.644,b,.176,.124,2.74);
          // Air spring seat, brake cylinder, piston, inspection stripe and equalising line.
          B(rubber,j*1.208,.859,b,.31,.155,.516);
          B(steel,j*1.225,.941,b,.337,.029,.568);
          B(iron,j*1.316,.553,b,.114,.133,.438);
          B(silver,j*1.376,.563,b,.036,.053,.688);
          B(0xd8a349,j*1.381,.585,b,.024,.107,.044);
          P(dark,[[j*1.27,.854,b-.73],[j*1.354,.705,b-.45],[j*1.376,.711,b+.39],[j*1.29,.821,b+.66]],.022,5);
          for(const a of pair){
            const z=b+a*1.05;
            const disc=(x,r)=>Array.from({length:16},(_,i)=>[j*x,.43+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)]);
            // Machined rim and recessed wheel web, concentric with the axle.
            S(steel,[disc(.791,.429),disc(.798,.391)],true);
            S(iron,[disc(.798,.391),disc(.81,.346),disc(.795,.298)],true);
            S(rubber,[disc(.795,.298),disc(.827,.207)],true);
            for(let k=0;k<4;k++){
              const angle=Math.PI*(k+.5)/2;
              B(steel,j*1.394,.43+.092*Math.cos(angle),z+.092*Math.sin(angle),.026,.026,.026);
            }
            S(iron,[disc(1.292,.177),disc(1.358,.176),disc(1.375,.134)],true);
            S(steel,[disc(1.375,.134),disc(1.379,.119)],true);
            S(rubber,[disc(1.379,.119),disc(1.384,0)],true);
            O(iron,j*1.387,.43,z,.053,.157,.157,7,4);
            B(0xd8a349,j*1.416,.451,z,.012,.021,.112);
            B(iron,j*1.288,.453,z-a*.35,.104,.227,.075);
            const v=b+.458*a;
            for(let i=0;i<4;i++)O(i%2?0x454b50:0x23292f,j*1.203,.691+i*.066,v,.327,.104,.379,7,3);
            P(steel,[[j*1.264,.57,v],[j*1.308,.882,b+.176*a]],.04,6);
            P(dark,[[j*1.18,.57,v],[j*1.247,.32,v],[j*1.294,.285,z-a*.085],[j*1.267,.404,z]],.016);
          }
        }
        for(const f of t.doors){
          const z=(.5-f)*CAR_L;
          // Jambs are outside the leaf opening on the boarding side.
          for(const a of pair){
            B(dark,j*1.503,2.091,z+.673*a,.017,2.058,.017);
            B(silver,j*1.513,2.087,z+.704*a,.02,2.096,.024);
          }
          B(silver,j*1.52,1.065,z,.072,.025,1.381);
          B(steel,j*1.508,3.18,z,.071,.024,1.527);
          B(dark,j*1.493,3.362,z,.032,.044,.169);
        }
      }
      if(front||tail){
        const z=(front?1:-1)*8.277;
        B(iron,0,4.121,z,.391,.09,.616);
        B(light,0,4.239,z,.09,.194,.359);
        P(iron,[[.434,4.077,z],[.434,4.411,z],[.434,4.417,z-.442]],.02);
      }
    }
    const geo=finish();cache.set(id,geo);return geo;
  }
  // A single draw for the near-side car numbers of all passing consists.
  let signs;
  function labels(){
    const atlas=ctex(512,1024,(g,w,h)=>{
      g.textAlign='center';g.textBaseline='middle';
      for(const item of fleet){
        const {type,index,front,tail,panto,slot}=item;
        const t=TRAIN_TYPES[type],series=t.num.split('-')[0].slice(2);
        const designation=(front||tail?'クハ':panto?'モハ':'サハ')+series;
        const y=slot*32+16;
        if(y>h)break;
        g.fillStyle='#243337';g.font='bold 27px '+FONT_JP;
        g.fillText(designation+'-'+(Number(t.num.split('-')[1])+index),212,y,247);
        g.fillStyle=t.band2;g.fillRect(346,y-14,84,28);
        g.fillStyle='#fff';g.font='bold 21px '+FONT_JP;
        g.fillText((index+1)+' 号車',388,y,77);
      }
    });
    const ink=lam(0xffffff,{map:atlas,alphaTest:.28});
    ink.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vUv.y=1.-(instanceColor.r*32.+1.-uv.y)/32.;
      `).replace('#include <color_vertex>','vColor=vec3(1.);');
    };
    signs=IM(new THREE.PlaneGeometry(3.4,.244),ink,fleet.length,false,false);
    signs.userData.dynamic=true;signs.count=0;signs.visible=false;
    signs.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(fleet.length*3),3);
  }
  // One instanced layer behind the reflected light on the nearest windows.
  // Crop each portrait to the clear pane so it cannot spill over a sash,
  // priority-seat decal, door or destination panel as the car rocks.
  let riders,panes;
  function windows(map){
    const geometry=new THREE.PlaneGeometry(1,1);
    panes=new THREE.InstancedBufferAttribute(new Float32Array(fleet.length*4*4),4);
    panes.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('pane',panes);
    const ink=new THREE.MeshBasicMaterial({map,color:0xc5d6dd,transparent:true,
      opacity:.955,alphaTest:.34,depthWrite:false,toneMapped:false});
    ink.onBeforeCompile=s=>{
      s.vertexShader='attribute vec4 pane;\n'+s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec2 crop=vec2(.5+(uv.x-.5)*.54+pane.z*uv.y,.97-(1.-uv.y)*pane.w);
        vUv=(pane.xy+crop*vec2(96.,128.))/2048.;
      `);
    };
    riders=IM(geometry,ink,fleet.length*4,false,false);
    riders.userData.dynamic=true;riders.frustumCulled=false;
    riders.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    riders.count=0;riders.visible=false;
  }
  function occupants(f,j,n,now){
    const {type,index,slot,car}=f;
    if(type==='local'&&leg===LEGS.length-1&&state==='stopped')return n;
    const express=type==='exp';
    // Window centres use the same door spacing as EMU.glaze.
    const cells=express?8:6;
    const load=RUSH?4:2;
    for(let k=0;k<load;k++){
      const seed=slot*7+k*13,cell=(index*5+1+(k%2)*(cells/2)+2*(k>>1))%cells;
      const seat=express||k%2===0;
      const id=(seed*3+Math.floor(seed/8)+k*5)%20;
      const tile=id*12+[0,1,11,5,0][seed%5];
      const h=seat?.49:.79,side=seed%2?1:-1;
      let u;
      if(express)u=.1208125+(cell+.5)*.758375/8;
      else {
        const d=DOOR_F[cell>>1],next=DOOR_F[(cell>>1)+1];
        u=d+.0408125+((cell%2)+.5)*(next-d-.081625)/2;
      }
      const slide=express?0:(cell===0?1:side)*.384;
      const z=j*(L-CAR_L*u-slide);
      const roll=type==='local'?clamp(accF,-1,1)*.038:0;
      const lean=(roll+.025*Math.sin(now*2.1+seed*.4)+.013*Math.sin(now*1.12+slot))*(seat?.47:1);
      const y0=express?2.425:2.268;
      dummy.position.set(j*(R+.006),y0+h*.5,z).applyQuaternion(car.quaternion).add(car.position);
      dummy.scale.set(.606,h,1);dummy.updateMatrix();
      riders.setMatrixAt(n,dummy.matrix);
      panes.setXYZW(n++,tile%21*96,2048-(1+Math.floor(tile/21))*128,lean,h/1.536);
    }
    return n;
  }
  function fit(car,equipment,type,front,tail,panto,own){
    const versions=[0,1,2].map(q=>build(type,front,tail,panto,q,own));
    const part=new THREE.Mesh(versions[1],mat);
    car.add(part);
    if(front||tail)for(const j of [-1,1]){
      const lamp=new THREE.Sprite(front?beam:marker);
      lamp.position.set(j*(front?.844:1.078),1.738,(front?1:-1)*(L+.231));
      lamp.scale.setScalar(front?1.253:.673);car.add(lamp);
    }
    const index=fleet.length%CAR_N,slot=['local','inbound','exp','keihin'].indexOf(type)*CAR_N+index;
    fleet.push({car,equipment,part,versions,type,index,front,tail,panto,slot});
  }
  function update(){
    beam.opacity=TOD==='night'?.92:TOD==='dusk'?.77:.435;
    marker.opacity=TOD==='night'?.69:.28;
    const driving=Q_LOW&&camMode==='cab';
    const close=driving?29-Math.min(5,thermal):Q_LOW?42:68,mid=driving?85:Q_LOW?108:162;
    let n=0,people=0;
    const now=performance.now()*.001,ready=riders?.material.map.image;
    for(const f of fleet)if(f.car.visible){
      const d=camera.position.distanceToSquared(f.car.position);
      const quality=d<close*close?2:d<mid*mid?1:0;
      f.equipment.visible=quality>0;
      f.part.geometry=f.versions[quality];
      if(quality===2){
        const dp=dummy.position.copy(camera.position).sub(f.car.position);
        const j=dp.x*Math.cos(f.car.rotation.y)-dp.z*Math.sin(f.car.rotation.y)>0?1:-1;
        dummy.position.set(j*(R+.014),1.559,0).applyQuaternion(f.car.quaternion).add(f.car.position);
        dummy.scale.set(1,1,1);dummy.rotation.set(0,f.car.rotation.y+j*Math.PI/2,0);dummy.updateMatrix();
        signs.setMatrixAt(n,dummy.matrix);signs.setColorAt(n++,tmpC.setRGB(f.slot/32,1,1));
        if(ready)people=occupants(f,j,people,now);
      }
    }
    if(riders){
      riders.visible=people>0;riders.count=people;
      if(people){
        panes.updateRange.count=people*4;panes.needsUpdate=true;
        riders.instanceMatrix.updateRange.count=people*16;riders.instanceMatrix.needsUpdate=true;
      }
    }
    signs.visible=n>0;signs.count=n;
    if(n)signs.instanceColor.needsUpdate=signs.instanceMatrix.needsUpdate=true;
  }
  return {labels,windows,corner,coolers,face,profile,roof,fit,update};
})();
