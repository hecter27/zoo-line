// Car-local front is +Z. The passenger platform is on the +X side.
const EMU=(()=>{
  const shells=new Map(),hardware=new Map();
  const R=CAR_W/2,L=CAR_L/2,H=1.375;
  function shell(own,front,tail,type){
    const id=[own,front,tail,type==='exp'].join('-'),a0=front?RAIL.corner(type):0,a1=tail?RAIL.corner(type):0;
    if(shells.has(id))return shells.get(id);
    const g=new THREE.BufferGeometry(),xyz=[],uv=[],indices=[];
    function quad(p,a,b,c,d){
      const n=xyz.length/3;
      xyz.push(...p.flat());uv.push(a,b,c,b,c,d,a,d);
      indices.push(n,n+1,n+2,n,n+2,n+3);
    }
    function panel(a,b,y=-H,h=H){
      a=Math.max(a,a0);b=Math.min(b,CAR_L-a1);if(b<=a)return;
      quad([[R,y,L-a],[R,y,L-b],[R,h,L-b],[R,h,L-a]],a/CAR_L,.5+y/2.75,b/CAR_L,.5+h/2.75);
    }
    if(own){
      const holes=DOOR_F.map(f=>[f*CAR_L,DOOR_HALF]);
      if(front)holes.unshift([.75,.371]);
      if(tail)holes.push([CAR_L-.75,.371]);
      let last=0;
      for(const [z,r] of holes){
        panel(last,z-r);panel(z-r,z+r,.7);panel(z-r,z+r,-H,-1.342);
        last=z+r;
      }
      panel(last,CAR_L);
    }else panel(0,CAR_L);
    quad([[-R,-H,-L+a1],[-R,-H,L-a0],[-R,H,L-a0],[-R,H,-L+a1]],a1/CAR_L,0,1-a0/CAR_L,1);
    g.addGroup(0,indices.length,0);
    for(const e of [1,-1]){
      const start=indices.length;
      if(e>0?front:tail){
        const span=RAIL.profile(type);
        for(const y of [-H,-1.17,-.51,-.19,.07,.73,1.19,H]){
          for(let j=0;j<span.length;j++){
            const x=span[j],n=xyz.length/3,m=n-span.length;
            xyz.push(e*x,y,e*RAIL.face(type,x,y+2.395));
            uv.push(.5+x/CAR_W,.5+y/2.75);
            if(j&&y!==-H)indices.push(m-1,m,n,n,n-1,m-1);
          }
        }
      }else quad([[-e*R,-H,e*L],[e*R,-H,e*L],[e*R,H,e*L],[-e*R,H,e*L]],0,0,1,1);
      g.addGroup(start,indices.length-start,e===1?1:2);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    shells.set(id,g);return g;
  }
  const paint=new Map(),unit=new THREE.BoxGeometry();
  function details(group,type,front,tail,own){
    const boxAt=(x,y,z,w,h,d,colour,rx=0,rz=0)=>{
      if(!paint.has(colour))paint.set(colour,lam(colour));
      const o=new THREE.Mesh(unit,paint.get(colour));
      o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);group.add(o);
    };
    const steel=0x9fa9ab,edge=0x434c50,belt=0x20292f,light=0xd9deda;
    const cut=(front||tail)?RAIL.corner(type):0,shift=(tail?1:-1)*cut*.5;
    boxAt(0,1.009,shift,2.94,.116,CAR_L-cut,0x706969);
    for(const side of [-1,1]){
      boxAt(1.472*side,3.748,shift,.065,.065,CAR_L-cut,edge);
      boxAt(1.472*side,3.698,shift,.042,.021,CAR_L-cut,light);
      boxAt(1.443*side,1.006,shift,.088,.096,CAR_L-cut,belt);
      // Rain channel and HVAC louvres share the baked car hardware.
      boxAt(side*1.326,3.921,shift,.041,.058,CAR_L-cut,steel);
      for(const z of RAIL.coolers(type)){
        boxAt(side*1.054,4.24,z,.026,.238,2.73,edge);
        for(let i=-2;i<=2;i++)boxAt(side*1.073,4.24+i*.045,z,.029,.017,2.76,steel);
        for(const a of [-1,1])boxAt(side*1.081,4.24,z+a*.702,.026,.255,.038,light);
      }
      for(const b of [-6.9,6.9]){
        boxAt(side*1.135,.55,b,.2,.16,2.79,0x363b3f);
        for(const a of [-1,1]){
          boxAt(side*1.188,.491,b+a*1.05,.21,.291,.33,edge);
          boxAt(side*1.307,.496,b+a*1.05,.053,.165,.175,0x282b2d);
          boxAt(side*1.182,.739,b+.46*a,.17,.31,.202,0x535d5e);
        }
      }
      for(const f of TRAIN_TYPES[type].doors){
        const z=L-f*CAR_L,x=side*1.477;
        boxAt(x,3.145,z,.061,.084,1.465,edge);
        for(const a of [-1,1])boxAt(x,2.078,z+a*.695,.055,2.06,.052,steel);
        boxAt(x,1.066,z,.1,.044,1.39,0x43464a);
        boxAt(x,3.438,z,.038,.078,.24,0x272c2f);
        boxAt(x+side*.022,3.438,z,.02,.041,.16,0xd59349);
      }
      if(front||tail){
        const e=front?1:-1;
        boxAt(side*.904,1.738,e*(L+.039),.64,.258,.088,0x242a30);
        boxAt(side*.904,1.592,e*(L+.087),.63,.03,.062,steel);
        const face=(x,y,d,w,h,th,c,angle=0)=>boxAt(side*x,y,e*(L+d),w,h,th,c,0,angle*side);
        // Pantograph-style paired wiper arms, offset from the glass.
        face(.622,2.211,.043,1.229,.044,.046,belt);
        face(.311,2.232,.068,.135,.076,.082,edge);
        for(const offset of [0,.052])face(.492+offset,2.335,.094,.028,.428,.028,belt,-1.04);
        face(.754,2.436,.126,.898,.035,.03,0x151a1d,.098);
        face(.754,2.454,.13,.655,.009,.032,steel,.098);
        face(.678,2.442,.143,.064,.05,.022,edge);
        face(.897,1.737,.09,.54,.192,.024,steel);
        face(.897,1.737,.103,.502,.167,.013,belt);
        for(let i=0;i<3;i++)face(.924,1.514-i*.048,.021,.544,.023,.026,edge);
        face(.376,1.054,.323,.106,.096,.155,steel);
        const points=[[.372,1.055,.388],[.326,.89,.441],[.463,.671,.412],[.646,.758,.397],[.648,.947,.376]];
        const hose=new THREE.CatmullRomCurve3(points.map(([x,y,d])=>new THREE.Vector3(x*side,y,(L+d)*e)));
        group.add(new THREE.Mesh(new THREE.TubeGeometry(hose,10,.03,6,false),paint.get(belt)));
        face(.644,.955,.388,.075,.083,.065,side>0?0xd4a248:0x9d332a);

        boxAt(side*.465,.842,e*(L+.327),.095,.482,.106,belt,0,side*.236);
      }
    }
    if(front||tail){
      const e=front?1:-1;
      boxAt(0,1.035,e*(L+.726),.439,.312,.103,edge);
      boxAt(0,1.035,e*(L+.791),.356,.243,.052,belt);
      boxAt(-.081,1.034,e*(L+.835),.117,.158,.073,steel);
      boxAt(.105,1.043,e*(L+.825),.079,.172,.055,0x171c20);
      boxAt(0,.845,e*(L+.615),.323,.066,.25,steel);
      boxAt(0,1.207,e*(L+.159),2.644,.056,.161,belt);
    }
    for(const z of [-5,0,5])for(let n=-3;n<=3;n++)boxAt(-1.158,.813,z+n*.244,.034,.19,.062,belt);
    if(!own)return;
    if(front||tail){
      const z=(front?1:-1)*(L-.75);
      boxAt(1.537,1.045,z,.369,.042,.769,0xbba262);
      // Guard compartment and switch cabinet visible through the open
      // crew door. Leave a clear passage to the cab floor.
      // Recess the operator's switchboard into the passenger-side face
      // of the bulkhead. All relief must clear the crew's path and handrail.
      const wall=L-cut-.037-.153/2,dir=tail?-1:1;
      const panel=(x,y,d,w,h,depth,c)=>boxAt(x,y,dir*(wall-d),w,h,depth,c);
      panel(.24,2.23,.008,1.46,2.256,.019,0x2e3639);
      panel(.24,2.231,.022,1.392,2.194,.022,0x757e7a);
      panel(.24,2.476,.037,1.271,1.245,.022,0x464f50);
      panel(.24,2.57,.054,1.192,.957,.019,0x222e32);
      for(let j=0;j<8;j++){
        panel(.24,1.41+j*.044,.042,1.116,.029,.023,0x253035);
        panel(.24,1.423+j*.044,.048,1.126,.008,.029,0xadb4ad);
      }
      for(let j=0;j<6;j++){
        const x=-.235+j*.19;
        panel(x,1.977,.059,.161,.099,.023,0x1d2426);
        panel(x,1.992,.079,.094,.042,.03,[0x75908c,0xe1b353,0x48565a,0xb55034,0x5cac92,0x92bd95][j]);
        for(let i=0;i<3;i++){
          const y=2.27+i*.254;
          panel(x,y,.078,.119,.157,.029,0x4e5c60);
          panel(x,y+.01,.102,.068,.096,.029,0x131d24);
          panel(x,y+.024,.129,.056,.029,.039,i===0&&j===2?0xdb5038:0xd8d9c9);
          panel(x,y-.109,.069,.137,.043,.014,0xe2e2d5);
        }
      }
      for(const x of [-.415,.895])for(const y of [1.28,1.81,2.34,3.24])
        panel(x,y,.047,.023,.023,.026,0xd5d9cf);
      panel(1.128,2.536,.025,.277,.576,.042,0x243037);
      panel(1.13,2.536,.052,.158,.417,.033,0x64737a);
      for(const y of [2.368,2.698])panel(1.13,y,.106,.142,.116,.093,0x171e21);
      panel(1.13,2.538,.134,.101,.341,.063,0x30393e);
      panel(1.13,1.97,.016,.223,.097,.025,0xb0402e);
      for(const x of [1.081,1.144,1.207])panel(x,1.978,.032,.038,.044,.015,0xffecd9);
      for(const a of [-1,1]){
        boxAt(1.483,2.085,z+.395*a,.038,2.099,.025,0x172022);
        boxAt(1.508,2.126,z+.404*a,.049,1.111,.041,0xa8aaa0);
        for(const y of [1.59,2.658])boxAt(1.489,y,z+.404*a,.086,.047,.056,0x636b69);
      }
      boxAt(1.501,3.15,z,.148,.061,.919,0x485456);
      boxAt(1.506,3.116,z,.092,.018,.835,0x929890);
      for(const a of [-1,1])boxAt(1.442,2.079,z+.393*a,.075,2.042,.037,0x636764);
    }
    // The floor bridges the gap. Passengers turn along the aisle behind
    // a solid partition, so there is no painted wall across the entrance.
    for(const end of [-1,1]){
      const inset=(end===1?front:tail)?cut+.037:.087;
      boxAt(0,2.258,(L-inset)*end,2.816,2.329,.153,(end===1?front:tail)?0x535d5e:0x96948d);
    }
    boxAt(-1.376,2.32,0,.084,2.54,CAR_L-cut*2,0xaca994);
    boxAt(-1.31,2.543,0,.091,.877,CAR_L-cut*2,0x344757);
    boxAt(0,3.639,0,2.87,.108,CAR_L-cut*2,0xcfc9af);
    // Leave a real gap at each double door, including on the far side.
    for(let j=1;j<DOOR_F.length;j++){
      const mid=L-CAR_L*(DOOR_F[j]+DOOR_F[j-1])*.5;
      const len=CAR_L*(DOOR_F[j]-DOOR_F[j-1])-1.866;
      boxAt(-.921,1.504,mid,.666,.135,len,0x386580);
      boxAt(-1.216,1.784,mid,.099,.496,len,0x2c5370);
    }
    for(const f of DOOR_F){
      const z=L-CAR_L*f;
      boxAt(1.543,1.044,z,.362,.038,1.35,0xcbb873);
      boxAt(1.368,1.07,z,.102,.013,1.342,0xf2bc34);
      // Recessed sill, grooved threshold, header and handrails sit in
      // front of the far wall and behind the actual sliding leaves.
      boxAt(.445,1.071,z,1.58,.012,1.362,0x716f64);
      for(const x of [1.261,1.302,1.423])boxAt(x,1.081,z,.021,.008,1.36,0x444844);
      boxAt(.46,3.424,z,1.59,.053,1.589,0x999d94);
      for(const x of [.124,.677])boxAt(x,3.373,z,.064,.044,1.364,0xfff1cd);
      boxAt(.874,3.391,z,.144,.05,1.36,0xfffbe7);
      for(const e of [-1,1]){
        boxAt(1.372,2.082,z+e*.709,.2,2.024,.085,0x606462);
        boxAt(1.338,2.078,z+e*.762,.039,1.762,.035,light);
        boxAt(1.324,2.221,z+e*.784,.05,.417,.054,0xedb244);
        boxAt(1.177,2.907,z+e*.959,.157,.045,.527,steel);
        boxAt(1.217,2.02,z+e*.953,.068,1.787,.541,0xddd6c2);
        boxAt(-.55,2.154,z+e*.908,.045,2.055,.045,0xb7b7aa);
        boxAt(-.39,2.981,z+e*.867,.034,.386,.031,light);
        boxAt(-.39,2.766,z+e*.867,.041,.04,.148,0xffbf44);
        for(const k of [-1,1])boxAt(-.39,2.842,z+e*.867+k*.058,.023,.131,.024,0xf5e5c7,k*.264);
        boxAt(.673,2.185,z+e*.874,.032,2.29,.032,steel);
        for(const y of [1.179,2.155,3.062])boxAt(.673,y,z+e*.874,.046,.064,.046,edge);
        boxAt(.715,1.562,z+e*.949,.513,.963,.095,0xb8b8a8);
        boxAt(.711,2.054,z+e*.949,.528,.035,.099,steel);
      }
    }
  }
  const equipMat=FINISH.surface(new THREE.MeshLambertMaterial({vertexColors:true}),'stock');
  function assemble(group,key,body,roof,build){
    if(!hardware.has(key)){
      build();
      const solid=o=>o.isMesh&&o!==body&&o!==roof;
      hardware.set(key,bakeGroup(group,false,solid));
      for(const part of [...group.children])if(solid(part))group.remove(part);
    }
    const m=new THREE.Mesh(hardware.get(key),equipMat);m.castShadow=true;group.add(m);return m;
  }
  // Project four detailed panes into the existing materials. The same
  // painted windows feed night emission, so the mullions stay dark.
  const vestibule=ctex(512,352,(g,w,h)=>{g.fillStyle='#8c8e8d';g.fillRect(0,0,w,h);});
  let roomPhoto,paintLeaf;
  function glaze(fleet,types){
    const img=new Image();
    function paint(tex,scale,draw){
      const src=tex.image,canvas=document.createElement('canvas');
      canvas.width=src.width*scale;canvas.height=src.height*scale;
      const g=canvas.getContext('2d');g.scale(scale,scale);g.drawImage(src,0,0);
      draw(g);tex.image=canvas;tex.needsUpdate=true;
    }
    img.onload=()=>{
      roomPhoto=img;
      if(paintLeaf)paintLeaf();
      const room=vestibule.image;
      room.getContext('2d').drawImage(img,778,517,748,501,0,0,room.width,room.height);
      vestibule.needsUpdate=true;
      for(const [name,m] of Object.entries(fleet)){
        const t=types[name];
        // Register the face and the emitting pixels on the same LED grid.
        for(const end of [m.front,m.tail]){
          for(const lit of [false,true])paint(lit?end.emissiveMap:end.map,2,g=>{
            const y=t.mask?15:29;
            if(!lit){
              const top=t.mask?39:53;
              g.drawImage(img,4,5,760,502,t.mask?10:16,top,t.mask?236:224,t.mask?107:84);
              const glaze=g.createLinearGradient(0,top,0,top+103);
              glaze.addColorStop(0,'#8ec4ea3a');glaze.addColorStop(.62,'#21354112');glaze.addColorStop(1,'#071621ad');
              g.fillStyle=glaze;g.fillRect(17,top,222,t.mask?106:84);
              g.fillStyle='#bddaf416';
              for(const x of [19,138]){g.beginPath();g.moveTo(x,top);g.lineTo(x+34,top);g.lineTo(x+82,top+82);g.lineTo(x+67,top+82);g.fill();}
              g.fillStyle='#26323b';g.fillRect(14,y-1,45,22);g.fillRect(62,y-1,132,25);
            }else{g.fillStyle='#000';g.fillRect(0,0,256,53);}
            g.fillStyle=lit?'#000':'#080e10';g.fillRect(15,y,43,20);g.fillRect(63,y,130,23);
            g.textAlign='center';g.fillStyle=lit?'#ef7b14':'#efab41';
            g.font='bold 13px monospace';g.fillText(t.run,39,y+15,36);
            const [service,stop]=t.dest.split(' ');
            g.fillStyle=t.mask?(name==='keihin'?'#2078a0':'#1c654b'):'#aa3922';
            g.fillRect(66,y+1,42,21);
            g.fillStyle=lit?'#ffe3ac':'#f9fff4';g.font='bold 16px '+FONT_JP;g.fillText(service,87,y+17,39);
            g.fillStyle=lit?'#f59031':'#ffc969';g.font='bold 18px '+FONT_JP;g.fillText(stop,151,y+18,73);
            g.fillStyle='#00000055';for(let i=1;i<22;i+=2)g.fillRect(63,y+i,130,.5);
            if(!lit){
              const stripe=t.mask?148:140;
              g.fillStyle=t.band;g.fillRect(0,stripe,256,19);
              g.fillStyle=t.band2;g.fillRect(0,stripe+19,256,4);
              g.fillStyle='#dae7e6';g.fillRect(0,stripe+2,256,1);
              g.fillStyle='#131b1e';g.fillRect(201,y,33,19);
              g.fillStyle='#cdeae4';g.font='bold 10px Helvetica';g.fillText(t.mask?'HH':'EX',217,y+13);
              g.fillStyle='#131b1e';g.fillRect(230,y,4,19);
              g.fillStyle='#f4fff9';g.font='italic bold 9px Helvetica';g.fillText('ZL',211,stripe+14);
              g.fillStyle='#20313e';g.font='italic bold 10px Helvetica';g.fillText('ZOO LINE',128,195);
            }
          });
        }
        function windows(g,lights){
          if(lights){g.fillStyle='#000';g.fillRect(0,0,1024,200);}
          let left=25.6,index=0;
          for(const edge of [...t.doors.map(d=>d*1024-41.792),998.4]){
            const n=Math.max(1,Math.round((edge-left)/(t.mask?95:103)));
            const width=(edge-left)/n;
            for(let j=0;j<n&&width>=30;j++){
              const x=left+j*width+2,w=width-4,h=t.mask?72:62;
              const odd=index++%2;
              g.drawImage(img,odd?774:6,odd?6:518,756,500,x,39,w,h);
              g.fillStyle=lights?'rgba(0,0,0,.26)':'rgba(17,36,53,.31)';g.fillRect(x,39,w,h);
              if(!lights){
                g.fillStyle='#b6d5eb26';g.beginPath();g.moveTo(x+w*.09,39);g.lineTo(x+w*.34,39);
                g.lineTo(x+w*.72,39+h);g.lineTo(x+w*.615,39+h);g.fill();
                g.strokeStyle='#101b22';g.lineWidth=2;g.strokeRect(x,39,w,h);
                g.fillStyle='#dae4e4';g.fillRect(x,40+h,w,.9);
              }
              if(t.mask){g.fillStyle='#171f24';g.fillRect(x+w/2-.86,39,1.72,h);}
            }
            left=edge+83.584;
          }
          for(const x of [248,692]){
            g.fillStyle=lights?'#000':'#2a3438';g.fillRect(x,7,82,16);
            g.fillStyle='#080c10';g.fillRect(x+2,8,78,14);
            g.fillStyle=lights?'#db6617':'#ffb748';g.font='bold 12px '+FONT_ZH;
            g.textAlign='center';g.fillText(t.dest,x+41,19,74);g.textAlign='left';
          }
        }
        paint(m.side.map, 2,g=>{
          for(let i=0;i<184;i++){
            g.fillStyle=i%3?'#37444b0d':'#fff4e131';g.fillRect(0,i,1024,.55);
          }
          for(const d of t.doors){
            const x=d*1024;
            for(const sign of [-1,1]){
              g.fillStyle='#666e73';g.fillRect(x+35*sign,19,1,167);
              g.fillStyle='#eff6f0';g.fillRect(x+35*sign+1,19,1,167);
              g.fillStyle='#f6f6ee';g.fillRect(x+sign*13-8,83,16,9);
              g.fillStyle='#412d21';g.font='4px '+FONT_JP;g.fillText('注意',x+sign*13-4,90);
              g.fillStyle='#af321d';g.fillRect(x+sign*13-8,83,16,3);
              g.fillStyle='#d09732';g.fillRect(x+sign*2,25,1,158);
            }
            g.fillStyle='#1f3039';g.fillRect(x-.8,20,1.6,167);
          }
          windows(g,false);
          g.fillStyle='#536368';g.fillRect(0,179,1024,1);
          g.fillStyle='#ffffffa5';g.fillRect(0,180,1024,1.3);
          g.fillStyle='#205e91';g.fillRect(192,50,33,13);
          g.fillStyle='#fff';g.font='bold 9px '+FONT_ZH;g.fillText('優先席',195,60);
        });
        paint(m.side.emissiveMap,1,g=>windows(g,true));
      }
    };
    img.src='assets/detail/railcar.webp?v=4.4';
  }
  // Only entrances within view of the platform cameras need these
  // fittings. All four doors per car share the same two draw calls.
  let leaves,interiors,hardwareNear,treads;
  function doorway(){
    const {block,pipe,finish}=bodyTools();
    const steel=0xb8c1c3,ivory=0xeae2cc,navy=0x24405b;
    for(const side of [-1,1]){
      const z=side*.867;
      block(0x87857d,-.927,1.454,z,.574,.75,.068);
      block(ivory,-.928,1.49,z,.542,.797,.086);
      block(0xb6a992,-.917,1.17,z,.544,.133,.096);
      pipe(steel,[[-1.196,1.87,z],[-1.173,1.929,z],[-.736,1.929,z],[-.661,1.883,z],[-.65,1.198,z]],.024,8);
      pipe(steel,[[-.65,1.91,z],[-.65,2.792,z],[-.634,2.947,z],[-.574,3.089,z],[-.531,3.357,z]],.019,8);
      for(const y of [1.969,2.327,2.682])block(0xefad28,-.65,y,z,.046,.052,.046);
      for(const x of [-.465,.504]){
        pipe(steel,[[x,3.127,side*.702],[x,3.127,side*2.17]],.018,7);
        for(const pos of [1.25,1.68]){
          const u=side*pos;
          block(0xe1d2b0,x,2.994,u,.019,.286,.037);
          block(0x707477,x,3.104,u,.048,.058,.046);
          pipe(0xffe4ad,[[x,2.856,u],[x,2.754,u-.063],[x,2.728,u-.052],[x,2.728,u+.052],[x,2.754,u+.063],[x,2.856,u]],.014,6);
        }
      }
      for(const x of [-1,1]){
        block(0x6d7478,x*1.031,1.186,side*1.426,.52,.216,.94);
        block(navy,x*.941,1.364,side*1.426,.644,.234,.957);
        block(0x427795,x*.941,1.53,side*1.426,.621,.117,.951);
        block(0x325c84,x*1.18,1.813,side*1.426,.124,.483,.947);
        block(0x84a4bd,x*.626,1.553,side*1.426,.014,.018,.925);
        for(let q=0;q<2;q++){
          const a=side*(1.186+.468*q);
          block(0x4d85a3,x*1.112,1.803,a,.028,.399,.447);
          block(0x305170,x*1.11,1.995,a,.038,.02,.438);
          block(0x5685a1,x*.868,1.588,a,.428,.027,.441);
        }
      }
      pipe(steel,[[1.244,1.254,z],[1.18,1.308,z],[1.18,2.663,z],[1.244,2.718,z]],.016,8);
      block(0xffbb23,1.187,2.176,z,.046,.213,.05);
    }
    block(0xfffce6,-.47,3.369,0,.136,.036,2.473);
    hardwareNear=IM(finish(),FINISH.surface(lam(0xffffff,{vertexColors:true,side:THREE.DoubleSide,emissive:C(0x24201a)}),'stock'),12,false,false);
    const floor=ctex(512,256,(g,w,h)=>{
      const pool=g.createLinearGradient(0,0,w,0);
      for(const [t,c] of [[0,'#524f4a'],[.21,'#84827d'],[.53,'#b9afa0'],[.9,'#999588'],[1,'#65625e']])pool.addColorStop(t,c);
      g.fillStyle=pool;g.fillRect(0,0,w,h);
      let seed=273;
      const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let j=0;j<10530;j++){
        g.fillStyle=j%2?'#2f303439':'#f7f4d84f';g.fillRect(w*r(),h*r(),.6+r()*2,.6+r()*1.8);
      }
      for(const side of [0,1]){
        g.save();g.translate(side*w,0);g.scale(1-2*side,1);
        g.fillStyle='#f2b633';g.fillRect(0,0,22,h);
        for(let i=0;i<h;i+=5){
          g.fillStyle='#79482664';g.fillRect(2,i,18,1);
          g.fillStyle='#fff8b8a0';g.fillRect(2,i+1,18,1);
        }
        for(const x of [23,29,34]){
          g.fillStyle='#585654';g.fillRect(x,0,2,h);
          g.fillStyle='#eee5d1';g.fillRect(x+2,0,1,h);
        }
        g.restore();
      }
      const shade=g.createLinearGradient(0,0,0,h);
      for(const [t,a] of [[0,.51],[.18,.06],[.52,0],[.82,.06],[1,.51]])shade.addColorStop(t,'rgba(14,19,23,'+a+')');
      g.fillStyle=shade;g.fillRect(0,0,w,h);
    });
    treads=IM(new THREE.PlaneGeometry(2.557,1.785).rotateX(-Math.PI/2),
      lam(0xffffff,{map:floor,emissiveMap:floor,emissive:C(0x494137)}),12,false,false);
  }
  function slide(cars,show,f){
    if(!show&&!leaves)return;
    if(!leaves){
      const tex=ctex(256,768,(g,w,h)=>{
        g.save();g.scale(2,2);w/=2;h/=2;
        const grad=g.createLinearGradient(0,0,w,0);
        for(const [a,b] of [[0,'#52585a'],[.06,'#c0cacb'],[.67,'#e2e5e2'],[.96,'#98a3a6'],[1,'#2c3338']])grad.addColorStop(a,b);
        g.fillStyle=grad;g.fillRect(0,0,w,h);
        for(let i=0;i<h;i+=2){g.fillStyle=i%6?'#43515b12':'#fffcf343';g.fillRect(0,i,w,1);}
        // Window gasket, reflected sky, safety decal and matching waist stripe.
        function pane(x,y,w,h,r,ink){
          g.beginPath();g.moveTo(x+r,y);
          g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
          g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);
          g.fillStyle=ink;g.fill();
        }
        pane(13,49,102,168,14,'#f8fbf2');
        pane(13,48,102,168,14,'#677678');
        pane(14,49,100,166,13,'#101b20');
        pane(19,54,90,156,9,'#536569');
        const sky=g.createLinearGradient(0,55,0,208);
        for(const [p,c] of [[0,'#13232b'],[.35,'#55717b'],[.69,'#334951'],[1,'#182a33']])sky.addColorStop(p,c);
        pane(21,56,86,152,8,sky);g.save();g.clip();
        // Opposite window, overhead rail, hanging straps and reflected canopy.
        pane(26,89,69,66,6,'#1b2b32');pane(29,92,63,59,4,'#465e63');
        g.fillStyle='#202f36';g.fillRect(69,92,3,59);g.fillRect(18,119,110,3);
        g.fillStyle='#bdc9bb';g.fillRect(18,65,106,2);
        for(const x of [42,89]){
          g.strokeStyle='#d8daceb0';g.lineWidth=1.5;
          g.beginPath();g.moveTo(x,67);g.lineTo(x,80);g.lineTo(x+5,88);g.lineTo(x-5,88);g.lineTo(x,80);g.stroke();
        }
        g.restore();
        paintLeaf=()=>{
          g.save();g.setTransform(2,0,0,2,0,0);
          if(roomPhoto){
            pane(21,56,86,152,8,sky);g.clip();
            g.drawImage(roomPhoto,1006,521,298,497,21,56,86,152);
            g.fillStyle='#0d2c40a2';g.fillRect(21,56,86,152);
          }
          g.fillStyle='#c8ede93a';g.beginPath();g.moveTo(5,55);g.lineTo(49,55);g.lineTo(112,206);g.lineTo(86,206);g.fill();
          g.fillStyle='#cae8ea4a';g.fillRect(20,104,90,4);g.fillRect(20,110,90,1);
          g.restore();
          g.save();g.setTransform(2,0,0,2,0,0);
          g.fillStyle='#f4f2e3';g.fillRect(30,161,68,34);g.fillStyle='#be4227';g.fillRect(30,161,68,13);
          g.font='bold 10px '+FONT_JP;g.fillStyle='#fff';g.fillText('ドアに注意',38,172);
          g.fillStyle='#3c4142';g.font='bold 8px Arial';g.fillText('CAUTION',46,186);
          g.fillStyle='#1f9a78';g.fillRect(0,227,128,39);g.fillStyle='#16614c';g.fillRect(0,266,128,6);
          for(const x of [3,120]){g.fillStyle='#f3b944';g.fillRect(x,6,4,363);}
          g.fillStyle='#4e5a60';g.fillRect(0,366,w,18);g.fillStyle='#bbc1be';g.fillRect(0,368,w,3);
          g.restore();tex.needsUpdate=true;
        };
        g.restore();
      });
      paintLeaf();
      leaves=IM(new THREE.PlaneGeometry(DOOR_HALF+.009,2.041).rotateY(Math.PI/2),FINISH.surface(phong(0xffffff,0x838688,38,{map:tex}),'train'),cars.length*8,false,false);
      interiors=IM(new THREE.PlaneGeometry(3.36,2.315).rotateY(Math.PI/2),
        lam(0xf2e9d8,{map:vestibule,emissiveMap:vestibule,emissive:C(0xaca590)}),cars.length*DOOR_F.length,false,false);
      doorway();
      for(const m of [leaves,interiors,hardwareNear,treads]){m.userData.dynamic=true;m.frustumCulled=false;}
    }
    leaves.visible=show;
    interiors.visible=hardwareNear.visible=treads.visible=show&&f>0;
    if(!show)return;
    let i=0,j=0,n=0;
    for(const car of cars){
      car.updateMatrix();
      for(const q of car.userData.leaves){
        dummy.position.set(R+.019,2.078,q.z0+q.sg*.694*f);
        dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
        leaves.setMatrixAt(i++,dummy.matrix.premultiply(car.matrix));
        if(q.sg===1&&f>0){
          const z=q.z0-DOOR_HALF*.5;
          dummy.position.set(-1.221,2.223,z);
          dummy.updateMatrix();interiors.setMatrixAt(j++,dummy.matrix.premultiply(car.matrix));
          if(n<12&&Math.abs(dummy.matrix.elements[14]-camera.position.z)<19){
            dummy.position.set(0,0,z);dummy.updateMatrix();
            hardwareNear.setMatrixAt(n,dummy.matrix.premultiply(car.matrix));
            dummy.position.set(.055,1.087,z);dummy.updateMatrix();
            treads.setMatrixAt(n++,dummy.matrix.premultiply(car.matrix));
          }
        }
      }
    }
    leaves.instanceMatrix.needsUpdate=true;
    if(f>0){
      interiors.instanceMatrix.needsUpdate=true;
      hardwareNear.count=treads.count=n;
      if(n)hardwareNear.instanceMatrix.needsUpdate=treads.instanceMatrix.needsUpdate=true;
    }
  }
  return {shell,details,assemble,slide,glaze};
})();
