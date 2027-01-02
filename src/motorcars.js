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
    }));
    if(!distant||tiny)return;
    // The far model references the same vertices and normals. Keep end
    // caps, changes in ride height and wheel-arch edges locked to the body.
    const hull=Q_LOW&&m===25&&rows.length>42;
    const step=Q_LOW&&loop&&m>=10&&m%2===0?(m===30?3:2):1;
    for(let i=1,prev=0;i<rows.length;i++){
      if(hull&&i%2&&i<rows.length-1&&
         Math.abs(rows[i+1][0][1]-rows[i-1][0][1])<.145&&
         Math.abs(rows[i+1][8][1]-rows[i-1][8][1])<.065)continue;
      const a=offset+prev*m,b=offset+i*m;
      for(let j=0;j<(loop?m:m-1);j+=step){
        const n=(j+step)%m;
        distant.push(a+j,b+j,b+n,b+n,a+n,a+j);
      }
      prev=i;
    }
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
Object.assign(PM.CARS.sedan,{hlY:.677,tlY:.839,wr:.339,w:1.823});
Object.assign(PM.CARS.kei,{hlY:.707,wr:.29});
PM.CARS.van.wr=.329;PM.CARS.taxi.wr=.319;PM.CARS.truck.wr=.285;
PM.CARS.van.tlY=1.004;PM.CARS.taxi.hlY=.819;PM.CARS.taxi.tlY=.938;
PM.CARS.cross={len:4.58,w:1.866,wr:.354,wheels:[1.36,-1.336],hlY:.821,tlY:.966};
function coachwork(type,m){
  const a=bodyTools(true),glass=bodyTools(),{block,skin,oval,pipe}=a;
  const metal=0xb6bfca,trim=0x141d24,seal=0x222b32,jet=0x0d131c,white=0xffffff,ice=0xcbf2ff;
  const truck=type==='truck',cab=type==='taxi',van=type==='van',sport=type==='sedan',suv=type==='cross',mini=type==='kei';
  const W=m.w*.5,L=m.len*.5,R=m.wr,lh=m.hlY||.73,th=m.tlY||.83;
  const [back,topBack,topFront,front,sill,high,roof,round]={
    sedan:[-1.823,-.714,.013,1.076,.879,1.362,.747,.427],
    cross:[-2.072,-1.233,.218,1.164,1.008,1.556,.772,.425],
    taxi:[-2.031,-1.61,.398,1.303,.989,1.646,.799,.358],
    kei:[-1.54,-1.218,.464,1.172,.94,1.531,.8,.31],
    van:[-2.139,-1.819,.631,1.737,1.043,1.824,.816,.344],
    truck:[.332,.473,.997,1.467,1.125,1.692,.818,.233]
  }[type];
  // Japanese right-hand driving position, shared with the animated driver.
  const chairX=truck?.747:van?.382:cab?.246:mini?.214:.008,seat=truck?1.103:sill;
  m.driver={x:.363,y:seat+(sport?.238:.261),z:-chairX,roof:high};
  const fast=sport||suv;
  // A crowned bonnet runs into a rounded nose. Both the shoulder section
  // and the track taper towards the corners, leaving space for the wheels.
  const zAt=x=>{
    const u=clamp((Math.abs(x)-L+round)/round,0,1);
    return W*(1-.061*(x/L)**4)-round*(1-Math.sqrt(1-u*u))*.497;
  };
  const belt=x=>{
    const nose=clamp((x-front)/(L-front),0,1);
    return sill+(fast?.109:.053)*smooth(-x/L)-(.012+ (fast?.019:.009))*Math.sin(Math.PI*x/L)
      -(sport?.165:suv?.118:mini?.127:van?.142:.085)*(.49*nose+.51*nose**3);
  };
  const edge=x=>Math.min(...m.wheels.map(j=>Math.abs(x-j)));
  const rad=R+.043;
  function shape(x){
    const u=edge(x),h=u>rad?.198:R+Math.sqrt(Math.max(0,rad*rad-u*u));
    const top=truck&&x<.326?.816:belt(x);
    const w=zAt(x),b=.016*Math.exp(-u*u/.145),depth=smooth((top-h)/.57);
    const band=f=>h+f*(top-h);
    const half=[[h,w-.012*depth+b],[band(.09),w+b],[band(.21),w-.002+b],
      [band(.36),w-.021*depth+b],[band(.63),w-.004*depth+b],[band(.74),w+.004+b],
      [band(.8),w+.009+b],[band(.93),w-.004+b],[top,w*.949],
      [top+.029+b*.47,w*.806],[top+.041,w*.694],[top+.041,w*.608]];
    const crown=clamp((Math.abs(x)-L+.24)/.24,0,1)**2;
    const profile=([y,z])=>[x+Math.sign(x)*crown*(.029-.066*(z/W)**2-.04*smooth((.43-y)/.23)-.075*smooth((y-top+.061)/.119)),y,z];
    return [...half.map(([y,z])=>profile([y,-z])),profile([top+.062,0]),...half.reverse().map(profile)];
  }
  const samples=new Set([-L,-L+.012,-L+.055,-L+round*.45,-L+round,0,front,back,L-round,L-round*.43,L-.05,L-.009,L]);
  for(let i=0;i<=14;i++)samples.add((i/7-1)*L);
  if(truck){samples.add(.324);samples.add(.326);}
  for(const x of m.wheels){
    for(let j=0;j<=16;j++)samples.add(x+rad*Math.cos(Math.PI*j/16));
    samples.add(x-rad-.026);samples.add(x+rad+.026);
  }
  const rows=[...samples].sort((a,b)=>a-b).map(shape);
  skin(white,rows);
  for(const row of [rows[0],rows[rows.length-1]])skin(white,row.slice(0,13).map((p,i)=>[p,row[24-i]]));
  block(jet,0,.241,0,m.len-.28,.097,m.w-.308);
  // Cabin loft. Pillars follow precisely the same section function as glass.
  function glazing(t,x=0,side=0){
    // The upper screen rolls into the roof. Side windows bow out at
    // elbow level then wrap back in towards the roof rail.
    const u=t*(1-.29*(1-t)),h=1-(1-t)**(fast?1.56:1.4);
    const A=back+(topBack-back)*u,B=front+(topFront-front)*u;
    const bx=A+(B-A)*x;
    const y=(1-h)*(belt(bx)+.031)+h*(high+.046*Math.sin(x*Math.PI));
    const w=W*(.93-(.93-roof)*(.42*t+.58*t*t))-.043*Math.cos(2*pi*x)+.016*Math.sin(t*pi);
    return [bx,y,w*side];
  }
  const pi=Math.PI,ts=[0,.13,.27,.44,.61,.74,.86,.951,1],xs=[0,.075,.181,.337,.5,.677,.806,.926,1];
  const span=(t,end)=>[-1,-.87,-.58,0,.58,.87,1].map(side=>{
    const u=glazing(t,end,side);
    u[0]+=(end?1:-1)*(.042+.106*(1-t))*(1-side*side);
    u[1]+=.047*(1-side*side);return u;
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
    const p=glazing(1,x,side);p[1]+=(.047+.025*Math.sin(pi*x))*(1-side*side);return p;
  })),span(1,1)];
  skin(mini||suv?seal:white,cap);
  for(const f of [-1,1]){
    const arc=(t,x,lift=0)=>{const p=glazing(t,x,f);p[2]+=f*lift;return p;};
    glass.skin(0x293c47,ts.map(t=>xs.map(x=>arc(t,x))));
    const blackRoof=mini||suv;
    // A solid sail panel fills the varying rear quarter, with a thin
    // continuation of the lower window trim up to the rear screen.
    const quarter=t=>(fast?.121:.084)*(1-.75*t);
    skin(blackRoof?seal:white,ts.map(t=>[arc(t,0,.013),arc(t,quarter(t)*.5,.017),arc(t,quarter(t),.014)]));
    pipe(blackRoof?seal:white,ts.map(t=>arc(t,0)),.036,7);
    pipe(blackRoof?seal:white,ts.map(t=>arc(t,1)),.042,7);
    pipe(trim,ts.map(t=>arc(t,quarter(t),.019)),.014);
    for(const x of truck?[]:mini||van||cab?[.316,.628]:[.517]){
      skin(trim,ts.map(t=>[arc(t,x-.021,.019),arc(t,x+.022,.019)]));
      pipe(0x4b525b,ts.map(t=>arc(t,x-.021,.022)),.007);
    }
    for(const t of [.008,.976])pipe(trim,xs.map(x=>arc(t,x,.008)),.023);
    pipe(blackRoof?trim:white,xs.map(x=>arc(1,x,.01)),.035,7);
    pipe(metal,xs.map(x=>arc(.018,x,.026)),.009);
    if(!truck){
      pipe(metal,ts.map(t=>arc(t,quarter(t),.028)),.007);
      pipe(trim,[arc(0,.805,.026),arc(.5,.943,.027),arc(.63,.999,.02)],.014);
    }
    const skirt=van||suv||cab;
    const x1=m.wheels[1]+rad,x2=m.wheels[0]-rad;
    const sillLine=[[x1,.282],[x1+.17,.253],[(x1+x2)*.5,.227],[x2-.121,.22],[x2,.251]];
    skin(skirt?trim:white,sillLine.map(([x,y])=>[[x,.179,f*(W-.033)],[x,y-.032,f*(W+.018)],[x,y+.049,f*(W-.008)]]));
    pipe(skirt?metal:seal,sillLine.map(([x,y])=>[x,y-.019,f*(W+.018)]),.011,5);
    if(!truck){
      // Rocker relief and wheel-to-wheel character line.
      const ledge=[x1,x1+.168,x1+.587,x2-.514,x2-.204,x2];
      skin(white,ledge.map((x,j)=>{
        const top=.349+.102*(1-j/5)**2;
        return [[x,.259,f*(W-.01)],[x,top-.046,f*(W+.005)],[x,top,f*(W-.012)]];
      }));
    }
    for(const cx of m.wheels){
      const lip=[];
      const tyre=[];
      for(let j=0;j<=22;j++){
        const t=pi*j/22,x=cx+rad*Math.cos(t);
        lip.push([x,R+rad*Math.sin(t),f*(zAt(x)+.009)]);
      }
      pipe(skirt?seal:white,lip,skirt?.032:.019,6);
      skin(jet,lip.map(([x,y,z])=>[[x,y,z],[x,y,z-f*.178]]));
      for(const [r,dx] of [[.1,-.186],[.92,-.175],[1,-.148],[1,-.016],[.92,.016],[.68,.022],[.62,.012],[0,.01]]){
        tyre.push(Array.from({length:30},(_,j)=>{
          const t=j*pi/15;return [cx+R*r*Math.cos(t),R+R*r*Math.sin(t),f*(W+dx)];
        }));
      }
      skin(0x16191c,tyre,true);
      oval(metal,cx,R,f*(W+.023),R*1.194,R*1.194,.009,14,4);
    }
    const post=glazing(0,mini||van||cab?.628:.517)[0];
    const seams=truck?[back+.065,front-.114]:[back+(fast?.403:.363),post,front-.082];
    for(const x of seams){
      const y=belt(x)-.103;
      // Trace every change in section instead of drawing through the
      // fender when a door edge finishes above a wheel.
      const curve=shape(x).slice(16);
      pipe(0x353e46,curve.slice(0,edge(x)>rad+.04?8:7).map(([bx,by,bz])=>[bx,by,f*(bz+.005)]),.0048,4);
      if(x===seams[seams.length-1])continue;
      const z=f*(zAt(x+.167)+.013+.014*Math.exp(-(edge(x+.167)**2)/.14));
      oval(seal,x+.167,y,z,.197,.047,.019,10,4);
      oval(fast?metal:white,x+.167,y+.006,z+f*.009,.177,.031,.035,10,4);
    }
    if(cab){
      for(const [y,d,c] of [[.699,.062,0xe3aa39],[.65,.013,0xffd06f]]){
        skin(c,Array.from({length:19},(_,i)=>{
          const x=-1.915+.204*i;
          return [[x,y-d/2,f*(zAt(x)+.024)],[x,y+d/2,f*(zAt(x)+.024)]];
        }));
      }
    }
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
      // Taper each LED blade around the fender. Three little reflector
      // cups sit in a dark housing beneath the continuous running light.
      const rise=tail?.063:Math.min(.094,belt(L)-h+.017);
      const rim=[[.038,W-.481,-.02],[.023,W-.314,-.005],[.009,W-.218,.003],
        [-.038,zAt(L-.038)-.044,rise*.44],[-.142,zAt(L-.142)+.001,rise*.77],[-.337,zAt(L-.337)+.009,rise+.018]];
      const line=(y,o)=>rim.map(([x,z,v],i)=>[d*(L+x+o*(1-i*.17)),h+v+y*[.49,1,1,.85,.59,.07][i],f*(z+o*i*.29)]);
      skin(jet,[line(-.071,.026),line(.003,.034),line(.055,.026)]);
      pipe(tail?0xfb272c:ice,line(.039,.043),tail?.015:.012,6);
      pipe(tail?0xcb1517:metal,line(-.051,.036),.008,4);
      for(let j=0;j<3;j++){
        const z=f*(W-.354+.071*j),x=L+.06-.009*j;
        oval(tail?0xba0e1c:0x596b7c,d*x,h-.009,z,.038,.059,.064,8,4);
        oval(tail?col:ice,d*(x+.013),h-.011,z,.021,.031,.048,7,4);
      }
      pipe(tail?0xb31219:0xffae4a,line(-.015,.05).slice(3),.008);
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
      if(!mini&&!van&&!cab)block(0xcf3325,-L+.144,th+.018,f*(zAt(-L+.144)+.006),.154,.033,.021);
    }
  }
  // Lower intake, upper light bar, parking sensors and plate recesses.
  function grille(x,y,w,h){
    const slat=u=>[-1,-.93,-.72,-.4,0,.4,.72,.93,1].map(z=>[
      x-.046*z*z-.009*u*u,y+h*u*(1-.199*z**8),z*w*(.925-.075*u)]);
    skin(jet,[-1,-.7,0,.7,1].map(slat));
    for(let i=-2;i<=2;i++)pipe(0x41474e,slat(i*.314).map(([x,y,z])=>[x+.009,y,z]),.008,4);
    for(const j of [-1,1])pipe(trim,slat(j),.016);
  }
  grille(L+.062,.405,W*(sport?.76:.657),sport?.131:.148);
  if(!sport&&!mini&&!truck)grille(L+.058,lh-.119,W*.515,cab?.152:.082);
  if(truck||mini)grille(L+.05,lh-.037,W*.407,.069);
  if(cab)for(let i=-4;i<=4;i++)block(metal,L+.076,.655,i*.084,.029,.28,.018);
  const chin=(y,d)=>[-1,-.88,-.54,0,.54,.88,1].map(z=>[L+d-.149*z**6,y+.06*z**4,z*W*.893]);
  skin(suv?metal:trim,[chin(.203,.035),chin(.221,.072),chin(.26,.051),chin(.266,-.021)]);
  for(const sign of [-1,1]){
    const y=sign*.465;
    oval(0x454c54,L+.053,.365,y,.018,.032,.032,7,3);
    if(!truck){
      const ridge=Array.from({length:13},(_,i)=>{
        const x=L-.135-(L-front-.294)*i/12;
        return [x,belt(x)+.046,sign*zAt(x)*(.549+i*.013)];
      });
      skin(white,ridge.map(([x,y,z])=>[[x,y-.009,z-sign*.061],[x,y+.006,z],[x,y-.027,z+sign*.086]]));
    }
  }
  const bridge=[-1,-.66,0,.66,1].map(i=>[L+.066-.018*i*i,lh+.006-.023*i*i,i*(W-.393)]);
  pipe(trim,bridge,.026,6);
  pipe(sport||suv?ice:metal,bridge.map(([x,y,z])=>[x+.022,y+.009,z]),.009);
  oval(metal,L+.071,lh-.012,0,.034,.103,.141,9,4);
  oval(0x26323a,L+.087,lh-.013,0,.016,.077,.104,9,4);
  pipe(metal,[[L+.098,lh+.009,-.03],[L+.098,lh-.027,0],[L+.098,lh+.009,.03]],.008,4);
  const apron=(y,d)=>[-1,-.93,-.71,-.36,0,.36,.71,.93,1].map(i=>[-L-d+.178*i**6,y+.049*i**4,i*W*.947]);
  skin(trim,[apron(.193,.016),apron(.265,.069),apron(.346,.026),apron(.36,-.054)]);
  for(let j=-3;j<=3;j++)block(seal,-L-.002,.229,.107*j,.153,.081,.018);
  if(fast){
    pipe(0x84131b,apron(th,.052).slice(2,7),.023);
    pipe(0xf03d37,apron(th+.011,.071).slice(2,7),.009);
  }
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
  }else if(!sport){
    const wing=span(1,0);
    skin(mini||suv?seal:white,[wing,wing.map(([x,y,z])=>[x-.19,y+.018,z]),wing.map(([x,y,z])=>[x-.19,y-.025,z]),wing]);
    block(0xb21515,topBack-.233,high+.047,0,.03,.016,.407);
  }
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
      vec3 bounce=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float horizon=smoothstep(.04,.28,bounce.y)*(1.-smoothstep(.33,.86,bounce.y));
      float clearCoat=smoothstep(.94,1.,normal.z);
      float glint=pow(max(0.,1.-abs(bounce.y-.22)),24.);
      gl_FragColor.rgb+=vec3(.067,.084,.103)*(horizon+glint*.82)*(1.-.73*clearCoat);
      #include <tonemapping_fragment>
    `);
  };
  return FINISH.surface(mat,'chrome');
}
