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
    ['hamster',1.29,0xdba449,0x46586c,0xb34033,0x4e6463,'pack'],
    ['capybara',1.54,0x315070,0x3c4149,0xe0a25a,0x7d4b29,'apron'],
    ['alpaca',1.79,0x963344,0x514046,0xeabe75,0x692f24,'poncho'],
    ['squirrel',1.36,0xf2af23,0x3e595a,0xffe096,0x8d3c25,'rain'],
    ['macaque',1.57,0x294161,0x262b3f,0xa6854e,0x3b2e27,'jinbei'],
    ['meerkat',1.5,0x7d8655,0x76654f,0xead094,0x5c3024,'field'],
    ['sheep',1.61,0x96c3d5,0x243953,0xb03231,0x633a21,'sailor']
  ];
  // One continuous wrap for each jacket. Seams, easing, wool, pocket welts
  // and the shirt share UVs, including the folds under the lapels.
  const textile=ctex(Q_LOW?1536:2048,Q_LOW?1536:2048,(ctx,w,h)=>{
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.scale(w/2048,h/(384*6));
    const dye=(c,k=1)=>'rgb('+[16,8,0].map(i=>Math.round((c>>i&255)*k)).join(',')+')';
    looks.forEach(([,height,coat,trousers,accent,leather,style],idx)=>{
      const g=ctx,formal=style==='office',sport=style==='pack',base=dye(coat),dark=dye(coat,.56);
      g.save();g.translate((idx%4)*512,(idx>>2)*384);g.beginPath();g.rect(0,0,512,384);g.clip();
      g.fillStyle=base;g.fillRect(0,0,512,384);g.lineJoin='round';
      function path(c,s,...v){
        g.beginPath();for(let j=0;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);
        if(s){g.lineWidth=s;g.strokeStyle=c;g.stroke();}else{g.closePath();g.fillStyle=c;g.fill();}
      }
      const stitch=(...p)=>{g.setLineDash([2,2]);path('#fff4cf63',.8,...p);g.setLineDash([]);};
      const shadow=(a,b,c,d,r)=>{
        const shade=g.createLinearGradient(a,b,c,d);
        shade.addColorStop(0,'#05070b50');shade.addColorStop(1,'#10121500');g.fillStyle=shade;g.fillRect(a,b,c-a,r);
      };
      // Continuous patterns follow the curved panel from the back seam
      // round to the placket. No separate translucent clothing planes.
      if(formal&&idx%2===0){
        for(let y=-12;y<399;y+=6)for(let x=0;x<512;x+=18){
          path('#eaf1ee15',1.4,x,y,x+9,y+7,x+18,y);
          path('#03091421',1.3,x,y+2,x+9,y+9,x+18,y+2);
        }
      }else if(!sport){
        for(let j=0;j<512;j+=34){
          path('#190e1730',3,j,0,j,384);path('#ffe1c237',1,j+3,0,j+3,384);
          path('#080b1630',2,0,j,512,j);path('#f7e4ce32',1,0,j+3,512,j+3);
        }
      }
      for(let j=0;j<512;j+=formal?10:17){
        path('#eef7fa13',.8,j,0,j+Math.sin(j)*5,384);
        if(!formal&&idx%2)path('#1219281f',1,0,j,512,j);
      }
      for(const side of [-1,1]){
        g.save();g.translate(256,0);g.scale(side,1);
        const welt=formal?264:280;
        path(dark,1.8,79,26,72,96,69,195,76,372);stitch(75,94,72,195,79,369);
        path('#040a1430',1.4,35,150,32,220,38,375);
        // Shallow diagonal creases between button and side seam.
        for(const y of [199,213,310]){
          path('#13152135',0,7,y,71,y-25,35,y-9);
          path('#fff8dd10',0,10,y-2,72,y-27,47,y-20);
        }
        if(!sport){
          path('#030a1087',4,21,welt+2,72,welt-8);
          path(dye(coat,1.19),0,20,welt-8,72,welt-18,72,welt-8,20,welt+2);
          stitch(21,welt,70,welt-10);
        }else{
          path(dark,6,37,304,64,227);path(dye(coat,1.42),2,39,304,66,227);
          path('#ddd2bd',2,57,239,58,251);
          for(let y=110;y<372;y+=46){path('#11213242',1,4,y,72,y-9);path('#faf6ee1a',2,4,y+2,71,y-6);}
        }
        if(formal){
          if(side===1)path('#e6dfcb',0,29,138,34,127,39,134,44,125,51,135);
          path('#13192580',4,25,141,55,135);
          path(dye(coat,1.16),4,25,138,55,132);
        }
        path('#17202c66',1,116,4,133,67,176,92,254,98);stitch(121,4,136,66,177,89,254,95);
        g.restore();
      }
      path('#14192185',3,253,3,253,374);stitch(249,38,249,373);stitch(5,366,509,366);
      shadow(253,170,267,170,201);
      if(formal){
        // Underlap remains visible behind the two free lapels.
        path('#070b125c',0,201,0,311,0,256,198);
      }else if(sport){
        path('#1b242b',5,256,22,256,374);g.setLineDash([2,1]);path('#c6b288',2,256,38,256,372);g.setLineDash([]);
        g.fillStyle='#d3cabb';g.fillRect(254,85,5,19);
      }else{path(dye(coat,1.25),0,253,26,266,18,263,355,253,369);stitch(261,133,261,352);}
      if(!sport)for(let j=0;j<3;j++){
        const y=205+j*62;
        path(dark,3,250,y,264,y);
        for(const [r,dy,c] of [[6,2,'#141412a0'],[4.3,0,'#c6af84'],[3.4,.3,'#393127'],[1.4,-1.7,'#ffe9ac']]){
          g.fillStyle=c;g.beginPath();g.arc(257,y+dy,r,0,6.29);g.fill();
        }
      }
      // Tension at the closures and a turned hem, with a shaded fold
      // behind each button. Puff jackets have horizontal quilt channels.
      for(const sign of [-1,1]){
        g.save();g.translate(256,0);g.scale(sign,1);
        const roll=g.createLinearGradient(0,0,112,0);
        roll.addColorStop(0,'#050d2118');roll.addColorStop(.35,'#fff9e20e');
        roll.addColorStop(.67,'#fff9eb02');roll.addColorStop(1,'#06101f55');
        g.fillStyle=roll;g.fillRect(0,143,110,238);
        if(sport){
          for(let y=95;y<364;y+=41){
            const b=g.createLinearGradient(0,y,0,y+40);
            for(const [a,t] of [[0,'#02092063'],[.23,'#fbfaf52a'],[.6,'#fffae005'],[1,'#160f2440']])b.addColorStop(a,t);
            g.fillStyle=b;g.fillRect(4,y,249,40);stitch(5,y,245,y);
          }
        }else for(let k=0;k<3;k++){
          const y=204+62*k,dx=35+19*k;
          path('#0a0f1b49',0,6,y,dx+19,y-16,dx,y-8);
          path('#ede8d51c',0,5,y+1,dx,y-7,dx+15,y+4);
        }
        g.restore();
      }
      // Patterns follow the cut panels through the hem. The last atlas row
      // remains white for solid accessories and yarn samples.
      if(idx>=14){
        g.fillStyle=base;g.fillRect(0,0,512,384);
        if(style==='apron'){
          g.fillStyle='#ecdcbc';g.fillRect(0,0,512,133);
          for(let j=0;j<512;j+=17){
            path('#91443255',6,j,0,j,133);path('#67301d66',1,j+5,0,j+5,133);
            if(j<133)path('#71483264',5,0,j,512,j);
          }
          g.fillStyle=base;g.fillRect(209,69,94,117);
          for(let j=-256;j<512;j+=3)path('#fbf8dd27',1,j,384,j+192,71);
          for(const x of [211,301])stitch(x,72,x,166);
          for(const y of [73,147,351,356])path('#d2a779',1.4,209,y,303,y);
        }
        if(style==='poncho'){
          for(const y of [24,116,208,300]){
            for(let x=-16;x<530;x+=32){
              path('#f6e2af',0,x-16,y+37,x,y+6,x+16,y+37,x,y+68);
              path('#622634',0,x-12,y+37,x,y+16,x+12,y+37,x,y+58);
              for(let t=0;t<8;t++){
                const a=t*Math.PI/4;
                path('#ffd583',2,x,y+37,x+8*Math.cos(a),y+37+13*Math.sin(a));
              }
              for(let j=0;j<4;j++)path('#ffe3b1',2,x+j*8,y+80,x+j*8+4,y+73,x+j*8+8,y+80);
            }
            for(const j of [-9,0,5])path('#fabf6e',j===0?5:2,0,y+j,512,y+j);
          }
        }
        if(style==='jinbei'){
          for(let y=0;y<=420;y+=15)for(let x=(y%30?0:-16);x<542;x+=32){
            for(const r of [5,10,14,16]){
              g.beginPath();g.arc(x,y,r,Math.PI,Math.PI*2);g.strokeStyle='#bacfe28a';g.lineWidth=1.25;g.stroke();
            }
          }
        }
        if(style==='sailor')for(const y of [259,275,348,361])path('#f7fcffce',4,0,y,512,y);
        if(style==='field'||style==='rain'){
          for(const x of [249,263,166,346]){
            path(dark,3,x,4,x,382);stitch(x+3,4,x+3,382);
          }
          for(let y=0;y<384;y+=5)path('#31332b70',2,252,y,260,y-1);
          for(const x of [204,308]){
            path(dark,6,x-22,258,x+22,246);path(dye(coat,1.23),4,x-22,254,x+22,242);
          }
        }
        for(let y=2;y<384;y+=4)path('#fff3dd20',.85,0,y,512,y);
      }
      if(idx===4){
        g.font='bold 51px serif';g.strokeStyle='#e3bf7b';g.lineWidth=5;
        g.strokeText('K',282,139);g.fillStyle='#f8edcb';g.fillText('K',282,139);
      }
      const shade=g.createLinearGradient(0,0,0,384);
      for(const [a,c] of [[0,'#090d207a'],[.24,'#ffffff08'],[.7,'#00000014'],[.95,'#ffffff04'],[1,'#00000064']])shade.addColorStop(a,c);
      g.fillStyle=shade;g.fillRect(0,0,512,384);g.restore();
    });
  });
  function coatMesh(piece,K,idx,width,office,puff){
    const cut=[[.694,.141,.105],[.702,.159,.121],[.716,.163,.124],[.756,.162,.124],[.817,.155,.119],
      [.866,.151,.117],[.89,.147,.109],[.912,.153,.118],[.942,.152,.114],[.982,.156,.119],
      [1.031,.165,.121],[1.075,.176,.121],[1.123,.189,.118],[1.158,.198,.113],[1.183,.185,.102],[1.207,.144,.087],[1.235,.089,.076]];
    const N=Q_LOW?32:44,xyz=[],uv=[],ids=[];
    cut.forEach(([y,w,d],j)=>{
      for(let k=0;k<=N;k++){
        const u=k/N,t=(u-.5)*Math.PI*2,front=Math.max(0,Math.cos(t)),h=(y-.694)/.541;
        const lapel=office&&y>.965?.012*Math.exp(-Math.pow((Math.abs(t)-2.25*(y-.965))*8,2)):0;
        const drape=(1-h)*(.004*Math.sin(7*t+4*h)+.003*Math.sin(12*t-5*h));
        const ripple=.003*Math.cos(5*t+y*24)*(1-h)+.003*Math.sin(13*t+h*8);
        const quilt=Math.cos(2*Math.PI*((1-h)*374+5-95)/41);
        const extra=puff?.014-.006*quilt:0;
        const fold=.006*Math.sin(t*7-h*11)*Math.exp(-Math.pow((y-.887)*18,2));
        const tension=.005*front**5*Math.sin(58*y+4.7*Math.abs(t)+.32)*Math.exp(-Math.pow((y-.87)*6,2));
        // Tuck the inner layer into the waistband. Otherwise crests of
        // the jacket folds poke through the outer apron and pleated skirt.
        const tuck=(idx===14||idx===17||idx===19)?.026*smooth((.852-y)*10):0;
        const hem=puff?Math.max(0,.181-width*w)*(1.-smooth((y-.714)*10))/width:0;
        const r=extra+drape+ripple+fold+tension-tuck+hem;
        xyz.push((w+r)*width*Math.sin(t),y+.007*Math.cos(t*3)*(1-h)+.016*Math.pow(front,36)*(1-h),Math.cos(t)*(d+r+lapel));
        uv.push(((idx%4)+(4+504*u)/512)/4,1-((idx>>2)+(5+(1-h)*374)/384)/6);
        const p=j*(N+1)+k;if(j&&k)ids.push(p-N-2,p-N-1,p,p-N-2,p,p-1);
      }
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('cloth',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(ids);geo.computeVertexNormals();
    piece(K,0xffffff,geo,0,0,0);
  }
  function dress(variant,K,kit,bakeTo){
    const [kind,height,coat,trousers,accent,leather,style]=looks[variant];
    const office=style==='office',backpack=style==='pack',fur=WILD.data[kind][9];
    const F=TAILOR;
    const outer=office?F.wool:style==='rain'?F.nylon:style==='apron'||variant===7?F.denim:
      style==='poncho'||variant===10?F.knit:style==='field'||variant===1?F.canvas:backpack?F.nylon:F.cotton;
    const bag=variant===11||variant===13?F.nylon:variant===1||variant===4?F.canvas:F.leather;
    let base=outer;
    const width=[.99,.88,.923,1.16,.89,1.04,1.063,1.165,1.012,.96,1.066,.93,1.04,.934,1.122,.952,.891,1.021,.856,1.017][variant];
    function piece(k,c,geo,x,y,z,rz=0,ry=0){
      const m=k.cone(c,1,1,x,y,z);
      m.geometry.dispose();m.geometry=geo;m.rotation.set(0,ry,rz);
      m.userData.swatch=c===brass?F.brass:c===leather||c===0x51382c||c===0x834529?F.leather:c===fur?0:base;
      return m;
    }
    function block(k,c,x,y,z,w,h,d,rz=0,ry=0){
      // Sweep a rounded seam around all twelve edges including the short
      // end of a briefcase. Only the leather panels need this topology.
      const r=Math.min(.032,w*.298,h*.298,d*.298);
      if(r<.011){
        const m=piece(k,c,new THREE.BoxGeometry(w,h,d),x,y,z,rz,ry);
        m.userData.trim=Math.max(w,h,d)<.128;return m;
      }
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
      m.scale.set(a,b,d);m.userData.trim=small&&Math.max(a,b,d)<.032;return m;
    }
    const brass=0xd9b674;
    const tint=(base,amount)=>new THREE.Color(base).multiplyScalar(amount).toArray().map(x=>Math.min(255,Math.round(x*255))).reduce((v,b)=>v*256+b,0);
    K.biped=true;
    coatMesh(piece,K,variant,width,office,backpack);
    K.body([[.012,1.193,.084,.075],[.017,1.236,.072,.067],[.022,1.276,.075,.07],
      [.034,1.342,.093,.085]],fur,(p,n,b)=>b.clone().multiplyScalar(.55+.34*n.z),20,.003);
    if(office){
      // Separate cloth layers. The spare atlas tile identifies cotton,
      // silk and worsted. The pieces still bake into the jacket's draw.
      function panel(color,rows,material,roll,side=1){
        const xyz=[],uv=[],indices=[],N=12;
        rows.forEach(([y,l,r,depth],j)=>{
          for(let k=0;k<=N;k++){
            const t=k/N,x=l+(r-l)*t,z=depth-1.65*x*x+roll(t,y);
            xyz.push(width*x*side,y,z);
            uv.push(.532+.067*material,.115);
            const i=xyz.length/3-1;
            if(j&&k){
              if(side>0)indices.push(i-N-2,i-N-1,i,i-N-2,i,i-1);
              else indices.push(i,i-N-1,i-N-2,i-1,i,i-N-2);
            }
          }
        });
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        g.setAttribute('cloth',new THREE.Float32BufferAttribute(uv,2));
        g.setIndex(indices);g.computeVertexNormals();piece(K,color,g,0,0,0).userData.swatch=[F.cotton,F.silk,F.wool][material];
      }
      const neck=[];
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12;
        neck.push(new THREE.Vector3(.089*width*Math.sin(a),1.229-.024*Math.cos(a),.013+.085*Math.cos(a)));
      }
      piece(K,0xc5d0d4,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neck,true),24,.017,7,true),0,0,0);
      panel(0xb5c3c9,[[.96,-.004,.004,.133],[1.02,-.033,.033,.135],[1.095,-.058,.058,.136],
        [1.148,-.071,.071,.132],[1.193,-.068,.068,.118],[1.218,-.071,.071,.103]],
        0,(t,y)=>.0025*Math.sin(23*t+y*5)+.002*Math.sin(39*t-y*13));
      const arch=t=>Math.sin(t*Math.PI);
      panel(accent,[[.975,-.001,.001,.143],[.997,-.021,.021,.141],[1.052,-.019,.019,.143],
        [1.112,-.016,.016,.145],[1.153,-.011,.011,.143],[1.171,-.013,.013,.136]],
        1,(t,y)=>.005*arch(t)-.007*Math.pow(arch(t),6)*smooth((y-1.103)*15));
      panel(tint(accent,1.14),[[1.15,-.011,.011,.147],[1.157,-.014,.014,.15],[1.18,-.022,.022,.145],[1.19,-.014,.014,.13]],
        1,t=>.01*arch(t));
      block(K,brass,0,1.04,.152,.046,.005,.003,.092);
      for(const side of [-1,1]){
        panel(0xe2e4df,[[1.108,.039,.043,.156],[1.158,.018,.071,.155],[1.184,.01,.076,.144],
          [1.202,.033,.071,.116],[1.216,.063,.073,.096]],0,t=>.009*arch(t)-.012*t*t,side);
        const edge=[[.953,.002,.009,.132],[1.012,.018,.054,.144],[1.08,.043,.092,.151],
          [1.133,.061,.113,.144],[1.147,.064,.078,.138],[1.158,.065,.105,.136],[1.19,.068,.087,.124],[1.214,.065,.075,.1]];
        panel(tint(coat,1.19),edge,2,t=>.01*Math.sin(t*Math.PI*1.36),side);
        const line=edge.map(([y,x,,z])=>new THREE.Vector3(x*side*width,y,z-1.65*x*x));
        piece(K,tint(coat,1.39),new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line),24,.0022,5),0,0,0);
      }
    }
    if(variant>=14){
      const trim=(color,r,...ps)=>piece(K,color,new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(ps.map(p=>new THREE.Vector3(...p))),12,r,6),0,0,0);
      // Separate flared, pleated and gathered hems. Use one stitched
      // surface around the body, with a turned-under bottom edge.
      function panel(rows,lobes,amplitude,col,pattern=false){
        const count=lobes*4,P=[],U=[],I=[];
        rows.forEach(([y,w,d,phase],j)=>{
          for(let i=0;i<=count;i++){
            const u=i/count,a=(u-.5)*Math.PI*2;
            const fold=phase*amplitude*Math.cos(a*lobes+.34*phase);
            const drape=phase*(.009*Math.cos(a*3)+.013*Math.sin(a*2));
            P.push((w+fold)*Math.sin(a),y+drape,(d+fold)*Math.cos(a));
            U.push((variant%4+.012+.976*u)/4,1-((variant>>2)+.98-.96*(y-rows[0][0])/(rows[rows.length-1][0]-rows[0][0]))/6);
            if(i&&j){const q=P.length/3-1;I.push(q-count-2,q-count-1,q,q-count-2,q,q-1);}
          }
        });
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();
        if(pattern)geo.setAttribute('cloth',new THREE.Float32BufferAttribute(U,2));
        piece(K,col,geo,0,0,0);
      }
      if(style==='apron'){
        panel([[.535,.176,.145,1],[.533,.186,.156,1],[.58,.186,.152,.86],[.736,.181,.13,.48],[.835,.173,.125,0]],8,.005,coat);
        for(const s of [-1,1]){
          trim(coat,.022,[s*.116,1.195,-.082],[s*.123,1.217,0],[s*.101,1.181,.084],[s*.095,1.106,.121]);
          oval(K,brass,s*.096,1.109,.139,.011,.011,.005);
        }
        block(K,0x456483,0,.88,.128,.185,.145,.026);
        for(const y of [.944,.935,.817])block(K,0xd2af7b,0,y,.143,.172,.002,.002);
        for(let j=0;j<2;j++)block(K,j?0xedb032:0xcf6145,.053-j*.023,.962,.122,.011,.084,.01,-.15+j*.27);
        block(K,0xeac082,-.05,.917,.143,.051,.021,.004);
      }
      if(style==='poncho'){
        panel([[.895,.244,.17,1],[.889,.264,.184,1],[.96,.267,.179,.91],[1.085,.26,.166,.61],[1.168,.244,.139,.39],[1.212,.172,.126,.25],[1.26,.121,.111,0]],12,.009,0xffffff,true);
        for(let j=0;j<28;j++){
          const a=j*Math.PI/14;
          oval(K,j%2?accent:0xf9e5bf,.26*Math.sin(a),.873+.009*Math.cos(a*3)+.013*Math.sin(a*2),.181*Math.cos(a),.012,.034,.013,.11*Math.sin(j));
        }
        trim(0xffdf9b,.018,[-.12,1.225,-.03],[-.106,1.214,.082],[0,1.207,.136],[.106,1.214,.082],[.12,1.225,-.03]);
      }
      if(style==='rain'){
        oval(K,0xc67b11,0,1.112,-.128,.19,.155,.116);
        for(const s of [-1,1]){
          trim(coat,.043,[s*.05,1.133,-.194],[s*.146,1.202,-.083],[s*.129,1.192,.058],[s*.051,1.135,.127]);
          trim(0xffefcd,.004,[s*.064,1.167,.134],[s*.05,1.086,.139],[s*.06,1.025,.131]);
        }
        for(let j=0;j<3;j++){
          const y=1.073-j*.105;
          block(K,leather,0,y,.136,.094,.016,.012);
          oval(K,0xefe3bf,.01,y,.145,.024,.008,.008,-.22);
        }
        K.body([[-.125,.71,.04,.04,.048],[-.218,.653,.06,.067,.146],[-.268,.71,.081,.079,.221],
          [-.285,.893,.108,.098,.256],[-.284,1.044,.096,.094,.215],[-.288,1.162,.066,.072,.158],[-.304,1.225,.007,.012,.067]],
          0xb25924,(p,n,b)=>b.clone().lerp(C(0xfcdfb2),.7*smooth(-n.x+.19)),17,.007);
      }
      if(style==='jinbei'){
        trim(0xede4cd,.022,[.11,1.2,.011],[.091,1.173,.097],[-.027,1.039,.124]);
        trim(0x162941,.026,[.138,1.2,.011],[.114,1.167,.094],[.009,1.037,.132]);
        trim(0xede4cd,.021,[-.109,1.2,.011],[-.091,1.173,.097],[.022,1.045,.154],[.117,.927,.091]);
        trim(0x162941,.027,[-.133,1.2,.011],[-.114,1.165,.099],[-.009,1.025,.154],[.082,.925,.12]);
        panel([[.816,.17,.135,0],[.825,.173,.137,0],[.94,.166,.129,0],[.948,.151,.113,0]],12,.003,accent);
        for(const y of [.832,.887,.927])trim(0x663b23,.006,[-.156,y,.052],[-.101,y,.112],[0,y,.14],[.101,y,.112],[.157,y,.054]);
        oval(K,0xb44d34,.048,.884,.14,.025,.019,.009);
        panel([[.567,.184,.151,1],[.563,.194,.16,1],[.678,.181,.142,.59],[.826,.165,.13,.16]],8,.005,0xffffff,true);
      }
      if(style==='field'){
        for(const s of [-1,1]){
          block(K,0x737a51,s*.078,.841,.101,.099,.111,.038,0,s*.34);
          block(K,0x9a9e6c,s*.078,.871,.123,.107,.04,.014,0,s*.34);
          oval(K,brass,s*.078,.865,.132,.008,.009,.004);
          trim(leather,.011,[s*.093,1.187,-.04],[s*.095,1.223,.021],[s*.101,1.157,.117],[s*.068,1.014,.158]);
        }
        base=0;
        block(K,0x232328,0,1,.156,.166,.105,.058);
        block(K,0xb2b2a4,0,1.04,.158,.171,.027,.064).userData.swatch=F.brass;
        block(K,0x323235,0,1.059,.158,.069,.03,.054);
        for(const [r,z,c] of [[.048,.188,0x171819],[.044,.208,0x767375],[.04,.22,0x12161a],[.032,.226,0x274458]]){
          piece(K,c,new THREE.CylinderGeometry(r,r,.021,14),0,1,z).rotation.x=Math.PI/2;
        }
        oval(K,0x9dd8de,-.009,1.011,.237,.009,.005,.002,.25);
        base=outer;
      }
      if(style==='sailor'){
        panel([[.537,.188,.154,1],[.534,.204,.168,1],[.69,.191,.149,.79],[.829,.168,.135,0],[.835,.154,.119,0]],16,.011,trousers);
        for(const s of [-1,1]){
          trim(trousers,.036,[s*.158,1.159,-.076],[s*.16,1.192,.013],[s*.096,1.146,.124],[0,1.036,.145]);
          trim(0xfefae9,.005,[s*.18,1.184,-.058],[s*.175,1.218,.016],[s*.107,1.16,.153],[0,1.028,.18]);
          oval(K,accent,s*.047,1.076,.171,.05,.026,.021,s*.42);
          oval(K,accent,s*.028,1.004,.155,.022,.068,.015,s*.38);
        }
        oval(K,0x92201d,0,1.052,.183,.022,.022,.019);
        block(K,leather,0,.963,-.178,.294,.279,.139);
        block(K,0x834529,0,.997,-.249,.296,.181,.04);
        block(K,brass,0,.917,-.273,.041,.038,.009);
        for(const side of [-1,1]){
          for(let i=0;i<13;i++)block(K,0xd8a36c,side*.135,.933+i*.011,-.2695,.002,.005,.002);
          oval(K,brass,side*.12,.931,-.271,.006,.006,.003);
        }
        for(let i=-10;i<=10;i++)block(K,0xd8a36c,i*.012,1.073,-.2695,.006,.002,.002);
        for(const s of [-1,1])trim(leather,.014,[s*.122,1.082,-.15],[s*.136,1.207,-.024],[s*.153,1.185,.082],[s*.145,1.046,.082],[s*.159,.895,-.057],[s*.114,.866,-.157]);
      }
    }
    if(!office&&variant<14){
      // Wrapped rib-knit collar and a free, tapered end, with a raised hem.
      const loop=[];
      for(let i=0;i<20;i++){
        const a=i*.314159;
        loop.push(new THREE.Vector3(.115*width*Math.sin(a),1.212+.018*Math.sin(a)-.031*Math.cos(a),.029+.105*Math.cos(a)));
      }
      const path=new THREE.CatmullRomCurve3(loop,true);
      piece(K,accent,new THREE.TubeGeometry(path,32,.034,8,true),0,0,0).userData.swatch=F.knit;
      piece(K,tint(accent,.86),new THREE.TubeGeometry(path,32,.026,8,true),0,-.03,.007).userData.swatch=F.knit;
      // Contrasting woven threads follow the scarf instead of forming blocks.
      piece(K,tint(accent,1.18),new THREE.TubeGeometry(path,30,.0036,5,true),0,.011,.031).userData.swatch=F.knit;
      if(!backpack){
        const drop=[[.128,1.192,.033,.017,-.017],[.155,1.145,.043,.017,-.036],[.132,1.086,.043,.014,-.058],
          [.131,1.026,.041,.014,-.069],[.129,1.012,.041,.014,-.071],[.13,.999,.042,.014,-.072],[.134,.986,.042,.014,-.073],[.135,.97,.042,.014,-.074]];
        K.body(drop,accent,(p,n,b,i)=>i===4||i===6?C(0xf5dcb4):b,14,.003).userData.swatch=F.knit;
        for(let i=0;i<9;i++)block(K,i%2?accent:tint(accent,.8),-.107+.0083*i,.96,.135,.004,.023+(i%3)*.004,.004,-.11);
      }
    }
    for(const s of [-1,1]){
      const leg=K.leg(s*.086,[[0,.76,.078],[0,.64,.081],[.012,.467,.064],[.019,.433,.065],[.021,.402,.065],[.018,.382,.061],[.008,.354,.063],[.007,.34,.058],
        [0,.164,.05],[0,.116,.055],[-.005,.095,.042],[-.016,.063,.051],[.011,.04,.055,.04],[.079,.043,.054,.039],[.128,.036,.046,.029],[.147,.028,.026,.02]],
        trousers,(p,n,b)=>p.y<.101?C(p.y<.027?0x16191a:office?0x302723:0xece1c9):b.clone().multiplyScalar(
          .92+.092*Math.cos(47*p.x)+.07*Math.sin(107*p.y+24*p.z)-.17*Math.max(0,-n.z)*Math.exp(-((p.y-.397)**2)*518)),13);
      // Knee flex is an independent morph. This leaves the shoe planted
      // during the weight-bearing half of a step.
      const p=leg.geometry.attributes.position,flex=p.clone(),seat=p.clone();
      for(let i=0;i<p.count;i++){
        const t=clamp(-p.getY(i)/.76,0,1);
        flex.setZ(i,p.getZ(i)+Math.sin(Math.PI*t)*.118-.092*t*t);
        flex.setY(i,p.getY(i)+.093*t*t);
        // Bend at the hip and knee. Blend the two frames near the
        // kneecap so the trousers stay continuous down to the shoe.
        const d=-p.getY(i),z=p.getZ(i),u=clamp((d-.297)/.116,0,1),w=u*u*(3-2*u);
        seat.setY(i,(-.26*d+.94*z)*(1-w)+(-.094-(d-.36)*1.365)*w);
        seat.setZ(i,(.952*d+.28*z)*(1-w)+(.335+z)*w);
      }
      F.mark(leg.geometry,Uint8Array.from({length:p.count},(_,i)=>
        p.getY(i)<-.66?(office?F.leather:F.canvas):office?F.wool:F.denim));
      leg.geometry.morphAttributes.position=[flex,seat];leg.material=COMMUTERS.flex;leg.updateMorphTargets();
    }
    for(const s of [-1,1]){
      const sleeve=K.leg(s*.178*width,[[0,1.188,.019],[0,1.178,.041],[0,1.158,.059],[0,1.129,.066],[-.004,1.092,.063],[-.014,1.045,.056],[-.018,1.012,.051],[-.024,.998,.055],[-.029,.985,.051],
        [-.034,.958,.052],[-.036,.937,.052],[-.032,.916,.05],[-.024,.899,.048],[-.02,.887,.049],[-.014,.876,.046],[.024,.8,.041],[.028,.791,.045],[.031,.786,.041],[.042,.744,.043],[.043,.729,.038]],variant===4?0xf2ddbe:style==='apron'?0xe4d1af:coat,(p,n,b)=>{
        // Shade the armhole and gather the fabric toward the inner elbow.
        const inner=Math.max(0,-s*n.x),fold=Math.sin(p.y*111+s*p.x*43+22*p.z);
        return b.clone().multiplyScalar(1-.31*inner+.125*fold*Math.exp(-((p.y-.942)**2)*115));
      },14);
      // Elbow compression and a curved sleeve crease around the inner arm.
      sleeve.userData.swatch=style==='apron'?F.cotton:outer;
      const pos=sleeve.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const cuff=Math.exp(-Math.pow((y+.234)*14,2));
        const seam=Math.cos(s*32*x+6*y-29*z);
        const r=1+.034*seam+cuff*(.062*Math.sin(y*144+s*x*39+z*29)+.038*Math.cos(82*y+43*z));
        pos.setXYZ(i,x*r-s*.015*smooth((y+.085)/.085),y,(z+.021)*r-.021);
      }
      const arm=kit(sleeve.parent);
      // A pair of woven lines down the outside seam follows the sleeve.
      const foldLine=[[.064,-.059,.001],[.056,-.128,-.013],[.052,-.194,-.027],[.048,-.26,-.033],[.043,-.328,.001],[.041,-.378,.025]];
      for(let row=0;row<2;row++){
        const path=new THREE.CatmullRomCurve3(foldLine.map(([x,y,z])=>new THREE.Vector3(s*x,y,z+row*.004)));
        const tone=variant===4?0xf2ddbe:style==='apron'?0xe4d1af:coat;
        piece(arm,tint(tone,row?1.22:.66),new THREE.TubeGeometry(path,9,.00145,3,false),0,0,0).userData.trim=true;
      }
      const welt=new THREE.TorusGeometry(.043,.0025,4,16);
      piece(arm,tint(coat,1.3),welt,0,-.39,.029).rotation.x=Math.PI/2;
      if(!office)for(let j=0;j<3;j++){
        piece(arm,tint(coat,j%2?.73:1.12),new THREE.TorusGeometry(.043,.003,4,16),0,-.415+.007*j,.039).rotation.x=1.55;
      }
      oval(arm,office?0xf0eadf:accent,0,-.428,.044,.044,.019,.042);
      for(let i=0;i<3;i++)oval(arm,fur,s*(i-1)*.016,-.514,.071,.013,.023,.014);
      if(office)for(let i=0;i<2;i++)oval(arm,brass,.04*s,-.373-i*.026,.035,.005,.008,.008);
      oval(arm,fur,0,-.48,.049,.041,.061,.044);
      oval(arm,fur,-s*.023,-.479,.081,.018,.037,.018);
      if(!backpack&&s===1&&variant<14){
        base=office?F.leather:0;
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
        base=outer;
      }
      if(backpack){
        oval(K,leather,.121*s,1.112,.099,.021,.139,.024,-s*.15);
        block(K,brass,.116*s,1.063,.123,.034,.022,.007);
      }
    }
    if(backpack){
      base=bag;
      const piping=tint(leather,.69),contrast=bag===F.leather?0xdfac77:0xf1d49e;
      // Full gusset, bound edges and a reinforced heel under the front pocket.
      // One continuous, softly squared crown with a flat base. The pack
      // front stays clear of the zip track and the two patch pockets.
      const body=bodyTools(),N=24;
      const section=v=>Math.sign(v)*Math.pow(Math.abs(v),.58);
      const rings=[[.818,.01,.013],[.821,.112,.056],[.837,.129,.068],[.874,.136,.074],
        [.94,.14,.077],[1.031,.135,.074],[1.075,.13,.071],[1.111,.12,.061],
        [1.14,.098,.05],[1.158,.069,.034],[1.164,.032,.016],[1.166,.001,.001]];
      body.skin(leather,rings.map(([y,w,d])=>Array.from({length:N},(_,i)=>{
        const a=i*2*Math.PI/N;
        return [w*section(Math.sin(a)),y,-.158-d*section(Math.cos(a))];
      })),true);
      const shell=body.finish();
      // bakeTo reads vertex colours only on shaded clothing. Keep this
      // piece's colour on the mesh like the other solid panels.
      shell.deleteAttribute('color');
      piece(K,leather,shell,0,0,0).userData.swatch=bag;
      block(K,piping,0,.843,-.178,.266,.061,.138).userData.swatch=F.leather;
      block(K,accent,0,.911,-.236,.206,.133,.044);
      function seam(points,z,r,color,closed=false){
        const path=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,z)),closed);
        const m=piece(K,color,new THREE.TubeGeometry(path,closed?32:16,r,4,closed),0,0,0);
        m.userData.trim=true;m.userData.swatch=F.leather;
      }
      seam([[-.091,.971],[-.099,.94],[-.098,.862],[-.082,.85],[0,.85],[.082,.85],
        [.098,.862],[.099,.94],[.091,.971],[0,.973]],-.256,.0037,piping,true);
      seam([[-.099,.943],[-.056,.937],[0,.934],[.056,.937],[.099,.943]],-.26,.0022,piping);
      block(K,tint(leather,1.2),0,.929,-.262,.043,.083,.009).userData.swatch=F.leather;
      const buckle=tint(brass,.84);
      block(K,piping,0,.914,-.267,.032,.056,.008).userData.swatch=F.leather;
      for(const y of [.897,.933])block(K,buckle,0,y,-.273,.051,.005,.006).userData.swatch=F.brass;
      for(const side of [-1,1])block(K,buckle,.023*side,.915,-.273,.006,.035,.006).userData.swatch=F.brass;
      block(K,brass,0,.923,-.275,.004,.022,.003);
      oval(K,brass,0,.947,-.268,.0038,.0038,.002);
      for(const y of [.888,.905,.915])oval(K,0x251e1a,0,y,-.272,.0024,.0024,.0014);
      seam([[-.118,1.045],[-.091,1.057],[0,1.062],[.091,1.057],[.118,1.045]],-.233,.0062,0x281f19);
      for(let i=-14;i<=14;i++)block(K,0xbca98a,i*.008,1.062-.000061*i*i,-.239,.0038,.006,.003,-.017*i).userData.swatch=F.brass;
      // Rolled top seams follow the gusset up and over the crest.
      for(const [z,r,c] of [[-.187,.004,piping],[-.18,.002,contrast]]){
        seam([[-.13,1.01],[-.128,1.069],[-.111,1.12],[-.078,1.147],[0,1.162],
          [.078,1.147],[.111,1.12],[.128,1.069],[.13,1.01]],z,r,c);
      }
      // Short trim goes in the existing near range, never separate draw calls.
      for(let i=-8;i<=8;i++){
        block(K,contrast,.010*i,.858,-.259,.005,.0017,.0018);
        if(Math.abs(i)>2)block(K,contrast,.01*i,.941+.000096*i*i,-.259,.005,.0017,.0018);
      }
      for(const side of [-1,1]){
        for(let i=0;i<9;i++)block(K,contrast,.089*side,.868+i*.01,-.259,.0016,.005,.0018);
        oval(K,brass,.086*side,.958,-.26,.005,.005,.003);
        block(K,leather,.132*side,.926,-.177,.058,.149,.095).userData.swatch=bag;
        block(K,accent,.134*side,.986,-.18,.059,.036,.097);
        block(K,piping,.134*side,.971,-.18,.06,.005,.098);
        oval(K,brass,.143*side,.982,-.23,.004,.004,.002);
        block(K,brass,.087*side,1.04,-.244,.012,.039,.007,side*.26);
        oval(K,brass,.083*side,1.055,-.243,.009,.007,.004);
        block(K,piping,.085*side,1.035,-.251,.006,.013,.004,side*.26).userData.swatch=F.leather;
        // Sculpt the one-piece shoulder strap along the shoulder, from
        // the front buckle to a sewn and riveted anchor on the pack.
        const curve=new THREE.CatmullRomCurve3([[.118,1.075,.103],[.126,1.18,.086],
          [.132,1.218,.026],[.131,1.209,-.056],[.115,1.16,-.122],[.09,1.116,-.18],
          [.082,1.093,-.228]].map(([x,y,z])=>new THREE.Vector3(side*x,y,z)));
        const strap=new THREE.TubeGeometry(curve,20,.019,8);
        const pos=strap.attributes.position;
        for(let j=0;j<pos.count;j++){
          const p=curve.getPointAt(Math.floor(j/9)/20);
          pos.setXYZ(j,p.x+1.1*(pos.getX(j)-p.x),p.y+.47*(pos.getY(j)-p.y),p.z+.47*(pos.getZ(j)-p.z));
        }
        strap.computeVertexNormals();
        piece(K,piping,strap,0,0,0).userData.swatch=F.leather;
        oval(K,brass,.084*side,1.099,-.23,.005,.005,.003);
      }
      piece(K,leather,new THREE.TorusGeometry(.041,.009,5,12,Math.PI),0,1.153,-.149);
      base=outer;
    }
    const face=new THREE.Group(),h=kit(face);
    // Refit the neck and headwear to the animal's skull and jaw.
    const r=[.173,.154,.165,.191,.154,.183,.182,.198,.174,.172,.19,.169,.181,.182,.196,.162,.162,.181,.158,.171][variant];
    const drop=[.155,.165,.145,.183,.136,.182,.177,.191,.151,.151,.178,.126,.169,.172,.181,.184,.154,.182,.138,.189][variant];
    K.head=face;face.position.set(0,1.209+drop,.034);
    if(variant===3||variant===6){
      base=0;
      for(const s of [-1,1]){
        piece(h,0x2b2520,new THREE.TorusGeometry(.044,.0039,4,18),s*.073,.022,variant===6?.193:.181);
        block(h,0x382c23,s*.134,.028,.107,.007,.008,.175,0,s*-.28);
      }
      block(h,brass,0,.032,variant===6?.195:.183,.062,.006,.009);
    }
    if(backpack){
      oval(h,accent,0,.126,0,.164,kind==='rabbit'?.045:.066,.158);
      oval(h,accent,0,.105,.118,.15,.014,.114);
      block(h,0xe9e1c3,0,.134,.156,.052,.025,.009);
      block(h,0x383f40,0,.133,.162,.037,.006,.003);
      oval(h,accent,0,kind==='rabbit'?.169:.191,0,.012,.009,.012);
      for(let i=-3;i<=3;i++)block(h,0xe4ceb0,i*.016,.118,.211-.002*i*i,.009,.002,.002);
    }
    if(style==='field'){
      oval(h,0x55593f,0,.134,0,.178,.092,.171);
      oval(h,0x968557,0,.115,0,.242,.021,.233);
      oval(h,leather,0,.14,0,.181,.025,.174);
    }
    if(variant===10||variant===9){
      base=F.leather;
      // Ear cushions and a narrow padded headband.
      piece(h,0x302e30,new THREE.TorusGeometry(.219,.011,5,23,Math.PI),0,.014,-.034);
      for(const side of [-1,1]){
        oval(h,0x282729,side*.202,-.012,-.031,.041,.082,.067);
        oval(h,accent,side*.229,-.012,-.033,.022,.064,.054);
      }
    }
    if(kind==='redpanda'||kind==='raccoon'){
      base=0;
      const tail=kind==='redpanda'?[0x87321c,0xd38748]:[0x312c2a,0x99846f];
      for(let j=0;j<7;j++){
        oval(K,tail[j%2],.068+.036*j,.822-.054*j,-.165-.046*j,.085-j*.003,.083,.078);
      }
    }
    bakeTo(face);
    const gear=r/(kind==='hamster'?.19:kind==='rabbit'?.168:kind==='panda'||kind==='koala'?.207:.192);
    face.children.forEach(m=>{m.scale.multiplyScalar(gear);m.position.multiplyScalar(gear);});
    const skull=WILD.head(kind);skull.scale.setScalar(r);face.add(skull);
  }
  function stride(Q,walking,u,now){
    const t=now*.001+Q.t*8;
    const lead=Math.sin(u),weight=Math.cos(2*u),step=Q.sill||0;
    const pace=walking?(Q.pace??1):0;
    for(let i=0;i<4;i++){
      const limb=Q.legs[i].g,sign=i%2?1:-1;
      if(i<2){
        const lift=Math.max(0,Math.cos(u)*sign);
        limb.rotation.x=walking?sign*.399*lead*pace:sign*.031;
        limb.children[0].morphTargetInfluences[0]=walking?lift*lift*(pace+.39*step):0;
        limb.children[0].morphTargetInfluences[1]=Q.seated?1:0;
        if(Q.seated)limb.rotation.x=.022*Math.sin(t*1.14+sign);
        limb.scale.y=1/Math.cos(limb.rotation.x);
      }else{
        const short=i===3&&looks[Q.variant][6]!=='pack';
        limb.rotation.x=walking?-sign*(lead-.15*Math.cos(u))*(short?.113:.342)*pace-.06*step:-.065+.032*Math.sin(t*1.31+sign);
        limb.rotation.z=sign*((short?.117:.06)+.022*step+.014*Math.sin(t*1.6+sign));
        if(Q.seated){
          limb.rotation.x=-.547+.025*Math.cos(t+.2*sign);
          limb.rotation.z=-sign*.098;
        }
        if(i===2&&Q.hasUmbrella)limb.rotation.x=-.646+.038*lead;
      }
    }
    Q.G.position.y=Q.base+(.012*(1-weight)*pace+.016*step)*Q.k;
    if(Q.seated)Q.G.position.y=.647-.76*Q.k;
    Q.G.rotation.y=.054*lead*pace;
    Q.G.rotation.x=.032*step;
    Q.G.rotation.z=walking?.024*Math.cos(u):.008*Math.sin(t*.9);
    Q.head.rotation.y=(Q.look||0)+.124*Math.sin(.9*t)-Q.G.rotation.y*.65;
    Q.head.rotation.x=.034*Math.sin(t*1.41)+.024*weight*pace+.141*step;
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
  const rainColors=[0x285a83,0xe09a27,0xae3931,0x277a72,0xa7445e,0x215675,0x334257,0x7b4d39,0x227e84,0x82313c,0xd97565,0x8e7415,0x223d60,0xefd364,0x204b69,0x923857,0xfac044,0x384d69,0x666937,0x7cb4ca];
  let parasols;
  function rain(street){
    if(WX!=='rain'){if(parasols)parasols.visible=false;return;}
    if(!parasols){parasols=makeParasols(street.length);parasols.setColorAt(0,C(0xffffff));}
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
  return {dress,textile,looks,stride,rain,flex:null};
})();
