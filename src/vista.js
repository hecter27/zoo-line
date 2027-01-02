// Scenery is laid out in metres along the same chainage as the train.
// Register the static streams before prepareBatches, so travelling through
// a town never submits the sections hidden beyond the fog.
const VISTA=(()=>{
  let seed=230027,clock=0;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const tau=2*Math.PI,blocks=[],roof=[],flats=[],roofs=[];
  const box=(s,x,y,w,h,d,c,a=0)=>blocks.push([s,x,y,w,h,d,a,0,c]);
  const tree=(s,x,h)=>{
    GROVE.tree(s,x,h,h*.84);
    for(let j=0;j<3;j++)random();
  };
  function instances(list,geometry,material,range){
    const o=IM(geometry,material,list.length,false,false);o.userData.range=range;
    list.forEach(([s,x,y,sx,sy,sz,a,b,c],j)=>{
      place(o,j,s,x,y,sx,sy,sz,a,b);o.setColorAt(j,C(c));
    });
    return o;
  }
  // Compact port towns, ridge villages and distant office buildings.
  for(let s=0;s<ROUTE_END;s+=25+random()*34){
    const stop=STATIONS.findIndex(q=>s>q.s-256&&s<q.s+104);
    const kind=THEME.zoneAt(s)?.kind||(stop>=4?'village':null);
    for(const side of [-1,1]){
      if((stop>=0&&side>0)||stop===5||inSea(s)||inRiver(s)||kind==='mountain'||side>0&&['coast','lake','cape'].includes(kind))continue;
      if(kind&&kind!=='lake'){
        if(random()<.42)continue;
        const lat=side*(58+random()*57);
        for(let i=0;i<3;i++){
          const x=lat+random()*7,z=s+i*12,h=3.4+random()*3.4;
          const shade=[0xd5c7ad,0xaca28e,0xc2bcb0][i],color=[0x37414a,0x70493c,0x525760][i];
          box(z,x,h/2,6.74,h,8.56,shade);
          for(const q of [-1,1]){
            box(z+q*4.31,x,h*.644,5.11,.899,.066,0x314347);
            box(z+q*4.32,x,h*.378,6.95,.126,.63,0x55443e);
          }
          for(const e of [-1,1]){
            box(z,x+e*3.38,h*.71,.074,.88,6.47,0x4f5659);
            roofs.push([z+e*2.25,x,h+.626,7.9,.168,4.92,0,e*.36,color]);
          }
          tree(z+5.4,x-side*4.5,5+4.2*random());
        }
      }else{
        const x=side*(94+random()*112),h=22+random()**1.65*52;
        // Buildings on the outside of a curve can project back into
        // the water even when their track station is clear of the bank.
        let lot=s;
        if(Math.abs(s-RIVER_S)<96){
          const sideOfRiver=Math.sign(s-RIVER_S);
          for(let i=0;i<3;i++){
            const gap=sideOfRiver*(-P(lot,x,0).z-RIVER_S);
            if(gap>=48)break;
            lot+=sideOfRiver*(48-gap);
          }
        }
        flats.push([lot,x,h/2,1+random()*.65,h/48,.74+random()*.7,random()*.26,0,0xd7d6d2]);
        box(lot,x,h+1.9,9,4,7,0x8e9191);
        if(h>53){
          box(lot,x,h+9,.72,14,.72,0x686569);
          box(lot,x,h+16,.93,.96,.93,0xbb4939);
        }
      }
    }
  }
  // High voltage pylons along the rice fields. Two tapered uprights, short
  // porcelain strings and three curving lines per span.
  const wire=[],lattice=[];
  function segment(a,b,r,c,list=lattice){
    const v=b.clone().sub(a);
    dummy.position.lerpVectors(a,b,.5);dummy.quaternion.setFromUnitVectors(up,v.clone().normalize());
    dummy.scale.set(r,v.length(),r);dummy.updateMatrix();list.push([dummy.matrix.clone(),c]);
  }
  const up=new THREE.Vector3(0,1,0);
  // Leave a view across the opposite platform. Scenery and steelwork use
  // the same distance-sliced instance buffers as the surrounding town.
  const drums=[],domes=[],harbours=[];
  STATIONS.forEach(({s},i)=>{
    for(const x of [-7.08,10.08])for(const z of [s+PLAT_FWD-3,s-PLAT_BACK+3]){
      for(let k=0;k<3;k++)GROVE.bed(z+.499*(k-1),x,PLAT_Y+.33,.95,k===1?1.03:.88,5+k);
    }
    const p=s-74, pale=0xe3e4d5,iron=0x425862,red=0xb64732;
    const pt=(z,x,h)=>P(p+z,x,h).clone();
    const mast=(z,x,h,r,c)=>drums.push([p+z,x,h*.5,r,h,r,0,0,c]);
    const garden=(n,x,h)=>{for(let j=0;j<n;j++)tree(p+92-j*180/n,x+random()*7,h*(.69+.52*random()));};
    if(i===0){
      garden(16,53,9);
      // Tall stepped, glazed business district behind the station.
      for(let j=0;j<4;j++){
        const x=73+14*(j%2),z=p+j*35-37,h=[42,65,51,32][j];
        box(z,x,h/2,20,h,24,0x496570);
        for(let k=1;k<h/3.6;k++)box(z,x,k*3.6,20.34,.69,24.35,0xbfc4bc);
        for(const a of [-1,1])for(const b of [-1,1])box(z+a*12,x+b*10,h/2,.83,h,.83,pale);
        box(z,x,h+1,14,2,16,0x859291);
      }
    }
    if(i===1){
      // A wheel facing diagonally across the tracks, with hanging gondolas.
      garden(13,38,6);
      const at=(a,r,b)=>pt(r*Math.cos(a)*.77+b*.64,65+r*Math.cos(a)*.64-b*.77,30+r*Math.sin(a));
      for(const side of [-1,1]){
        for(const dir of [-1,1])segment(at(0,0,side*2.5),pt(dir*11+side*4,65+dir*9-side*5,0),1.03,iron);
        for(let k=0;k<28;k++){
          const a=tau*k/28,b=a+tau/28,H=side*1.35;
          segment(at(a,24,H),at(b,24,H),.34,pale);
          segment(at(a,24,H),at(0,0,H),.127,pale);
          if(side<0)continue;
          segment(at(a,24,H),at(a,24,-H),.28,iron);
          const z=p+18.48*Math.cos(a),x=65+15.36*Math.cos(a),h=30+24*Math.sin(a);
          const c=[red,0xfab539,0x388f86,0x2875a8][k%4];
          box(z,x,h-1.3,2.5,1.7,2.5,c);box(z,x,h-1.06,2.56,.81,2.56,iron);
          box(z,x,h-.57,2.73,.14,2.73,c);
          for(const e of [-1,1])box(z+e*.77,x,h-1,.085,.89,2.61,pale);
          segment(at(a,24,0),at(b,21.8,0),.16,red);
          segment(at(a,21.8,0),at(b,21.8,0),.19,red);
        }
      }
      box(p,65,1,34,2,40,0xc6c0a4);
      box(p,65,3.55,9,3.1,29,0xe9e6d5);box(p,65,5.24,11,.39,31,red);
      for(let k=-6;k<=6;k++)box(p+2*k,60.45,3.74,.15,1.93,1.89,iron);
      segment(at(0,0,-4.2),at(0,0,4.2),3.4,red);
    }
    if(i===2){
      box(p,66,.05,64,.16,163,0x8e928f);
      for(let j=0;j<19;j++){
        const z=p+j*8-74,x=40+random()*6;
        for(let k=0;k<1+j%3;k++){
          box(z,x,1.37+k*2.52,2.5,2.48,6.3,[red,0x356c7c,0x8f9a84,0xb49351][(k+j)%4]);
          box(z,x,2.59+k*2.52,2.54,.12,6.33,iron);
        }
      }
      for(let j of [-35,25]){
        for(const e of [-1,1]){
          for(const d of [-1,1])segment(pt(j+e*7,65+15*d,0),pt(j+e*4,65+10*d,23),1.45,red);
          segment(pt(j+e*4,65,37),pt(j+e*4,35,22),.35,iron);
          segment(pt(j+e*4,65,37),pt(j+e*4,99,22),.35,iron);
          box(p+j+e*4,65,30,1.5,15,1.5,red);box(p+j+e*4,67,22,68,1.75,1.53,red);
          box(p+j+e*4,50,15,.16,14,.16,iron);
        }
        box(p+j,65,22,10,4,12,pale);box(p+j,50,8,3,1,10,iron);
      }
    }
    if(i===3){
      garden(18,38,8);
      mast(0,63,10,21,0xc1ccd0);mast(0,63,8.7,21.3,0x405369);mast(0,63,6,21.45,pale);
      domes.push([p,63,9,19,17,19,0,0,0x628393]);
      for(let k=0;k<26;k++)box(p+21.3*Math.sin(k*tau/26),63+21.3*Math.cos(k*tau/26),4.7,.7,9.5,.7,pale);
      for(let j=0;j<12;j++){
        const a=tau*j/12;
        const arc=t=>pt(19.1*Math.cos(t)*Math.sin(a),63+19.1*Math.cos(t)*Math.cos(a),9+17.1*Math.sin(t));
        for(let k=0;k<8;k++)segment(arc(k*.19635),arc((k+1)*.19635),.18,iron);
      }
      for(const z of [-36,36]){
        mast(z,64,15,8.2,0x99a9ad);domes.push([p+z,64,15,8.1,8.1,8.1,0,0,0xbcbfb7]);
        segment(pt(z,64,20),pt(z+3,59,28),1.35,iron);
      }
    }
    if([4,8,9].includes(i)){
      // Carry the nearby coastal water into each harbour. Keep the
      // shoreline fixed in route coordinates, well clear of the pavement.
      const surface=new THREE.PlaneGeometry(298,304,29,41);
      const {position,uv}=surface.attributes;
      for(let j=0;j<position.count;j++){
        const s=p-7+position.getY(j),lat=position.getX(j)+189;
        const a=Math.min(lat,66),q=P(s,a,0);
        position.setXYZ(j,q.x+lat-a,-q.z-p+7,0);
        uv.setXY(j,uv.getX(j)*.37,uv.getY(j)*.25);
      }
      const mat=new THREE.MeshStandardMaterial({map:rippleTexture(),roughness:.58,
        color:C(i===8?0x326775:i===4?0x196d86:0x1a5873),envMapIntensity:.23});
      ATM.water(mat);
      const sea=add(new THREE.Mesh(surface,mat));
      sea.rotation.x=-Math.PI/2;sea.position.set(0,.131,-p+7);sea.visible=false;
      harbours.push(sea);
      box(p-7,37,.146,9,.18,304,i===4?0xe5ce98:0xb9b49e);
      for(let j=0;j<24;j++){
        const z=p+random()*260-130,x=58+random()*109;
        box(z,x,.09,.22,.02,5+random()*13,0x9fc7c7);
      }
      // Marina piers, small moored boats and masts.
      for(const z of [p-67,p+45]){
        box(z,56,.69,34,.38,3,0x7b6654);
        for(let k=0;k<72;k++)box(z,39.24+k*.472,.89,.452,.052,3.04,k%3?0x856a50:0x917653);
        for(const d of [-1,1]){
          box(z+d*1.48,56,.684,34,.16,.163,0x46372b);
          for(let j=0;j<8;j++)box(z+d*1.4,40+j*4.53,.431,.245,1.28,.231,0x45362a);
        }
        for(let k=0;k<6;k++){
          const x=43+k*5;
          box(z,x,.68,.27,1.47,.27,iron);
          if(k%2===0)continue;
          domes.push([z+3.7,x,.42,3.8,.69,1.34,0,0,0xf4eee3]);
          const u=z+3.7;
          box(u,x,5,.1,10,.1,pale);box(u,x,1,3,.59,1.49,iron);
          box(u,x,.725,7.03,.19,2.09,k===1?red:0x1e4761);
          box(u,x,1.352,3.23,.116,1.68,pale);
          for(const d of [-1,1]){
            segment(P(u,x,9.58).clone(),P(u+d*3.28,x,.89).clone(),.036,iron);
            box(u+d*1.27,x,1.14,.12,.32,1.51,pale);
          }
          box(u-.99,x,2.29,2.1,.286,.26,k===1?0x324a74:0xe6e3d1);
          if(k===3&&i!==8){
            for(const d of [-1,1]){
              const a=P(u+.15*d,x,2.52).clone(),b=P(u+d*2.86,x+.89,2.52).clone(),c=P(u+.15*d,x,d>0?8:9.47).clone();
              roof.push(...a.toArray(),...b.toArray(),...c.toArray());
            }
          }
          for(let j=0;j<6;j++)box(u+Math.cos(j*11),x-1.45+.27*j,.132,1.56+Math.sin(j)*.78,.025,.105,0xb3d8cc);
          box(z,x,1.49,.34,.235,.34,0xe4d8b6);
        }
      }
      if(i===8)garden(13,33,7);
      if(i===9){
        // Offshore beacon on the outer breakwater.
        box(p,74,.41,70,.8,6.1,iron);
        mast(0,104,23,3.2,pale);
        for(let h of [7,15,22])drums.push([p,104,h,3.23,2.25,3.23,0,0,red]);
        for(let h of [23,27])drums.push([p,104,h,4.1,.66,4.1,0,0,iron]);
        mast(0,104,27,2.64,0xffdf8e);
        // Glazed lantern, gallery rail, rain cap and access windows.
        for(let k=0;k<16;k++){
          const a=tau*k/16,b=a+tau/16;
          const rim=(t,r,h)=>pt(r*Math.sin(t),104+r*Math.cos(t),h);
          segment(rim(a,3.91,23),rim(a,3.91,24.3),.093,iron);
          for(const h of [23.76,24.3])segment(rim(a,3.91,h),rim(b,3.91,h),.111,iron);
          if(k%2===0)segment(rim(a,2.665,23.1),rim(a,2.665,27),.17,iron);
        }
        for(let k=0;k<6;k++)drums.push([p,104,27.44+k*.32,3.58-.56*k,.4,3.58-.56*k,0,0,iron]);
        mast(0,104,31.56,.137,iron);
        for(const h of [5,10,13,18,20])box(p,100.77,h,.18,1.22,.66,iron);
        box(p,100.69,2.1,.28,2.68,1.31,iron);
        for(const side of [-1,1])for(let j=0;j<17;j++){
          const x=41+j*3.89,z=p+side*2.77;
          box(z,x,1.28,.113,1.1,.114,pale);
          box(z,x+1.86,1.79,3.97,.118,.119,pale);
          box(z+side, x,.53,3.4,.92,2.64,0x697775,j*1.37);
          box(z+side*2.04,x+1.21,.316,1.73,.551,1.947,0x536868,j*1.03);
          box(z+side*3.1,x,.132,2.66,.031,.32,0xc8e9db);
        }
      }
    }
    if(i===5){
      for(const side of [-1,1])for(let j=0;j<7;j++){
        const z=p+40*j-122;
        box(z,side*94,.075,112,.14,38,[0xadab4e,0xd0ab47,0x8b9a49][j%3]);
        for(let n=0;n<8;n++)box(z-16+4.3*n,side*94,.21,111,.19,.15,0xf4ce6b);
      }
      for(let k=0;k<4;k++){
        const z=p+16+k*9;mast(z-p,56,13,4,0xc2bcab);
        domes.push([z,56,13,4.16,2,4.16,0,0,0x586669]);
        for(let y=4;y<=12;y+=4)drums.push([z,56,y,4.06,.2,4.06,0,0,iron]);
      }
      box(p+29,56,15.8,.76,1.3,32,iron);box(p+50,56,9,7,18,5,0xdcd2ae);
    }
    if(i===6){
      for(let j=0;j<4;j++)garden(23,36+j*12,10+j*4);
      // Leave the approach through the torii clear. Shade-loving ferns
      // grow beside the stone edging, with azaleas farther beneath the trees.
      for(const side of [-1,1])for(let n=0;n<17;n++){
        const z=p+31+side*(7.35+n*1.73);
        box(z,35.94,.072,2.49,.158,1.728,n%2?0x4a4034:0x504735);
        box(z,34.72,.098,.173,.258,1.71,n%3===0?0x797974:0x87847d);
        box(z,37.19,.094,.15,.242,1.706,0x747572);
        if(n===0||n===16)box(z+side*(n?.787:-.787),35.946,.088,2.49,.247,.159,0x757573);
        GROVE.bed(z,36.1+.4*Math.sin(n),.141,1.59,.96+.29*Math.sin(n*1.17),n%3?5:9);
        GROVE.bed(z-.47,35.34,.141,1.18,.586+.14*Math.cos(n),n%2?7:8);
      }
      for(const e of [-1,1])box(p+31+e*5,35,4.8,.87,9.6,.87,red);
      for(const e of [-1,1]){
        mast(31+e*5,35,1.12,.841,iron);
        box(p+31+e*5,35,9.02,1.53,.169,1.86,iron);
        for(let j=0;j<12;j++){
          const t=k=>pt(31+e*k*.407,34.443,5.54+.82*(k/12)**2);
          segment(t(j),t(j+1),.138,0xb28946);
          if(j%3===2){
            const a=t(j),b=a.clone();b.y-=.62;b.z+=.211;segment(a,b,.148,pale);
          }
        }
      }
      box(p+31,34.522,8.17,.23,1.86,1.32,0xa78142);
      box(p+31,34.39,8.17,.066,1.626,1.109,iron);
      box(p+31,35,7.1,.64,.66,14,red);box(p+31,35,9.25,1.15,.91,15,red);box(p+31,35,9.83,1.69,.29,16,iron);
    }
    if(i===7){
      garden(18,39,8);garden(18,67,12);
      for(let k=0;k<5;k++){
        const y=k*5.6,w=14-k*1.76;
        box(p,59,y+2.28,w,4.56,w,0xe4d1af);
        for(const a of [-1,1])for(const b of [-1,1])box(p+a*w/2,59+b*w/2,y+2.3,.61,4.6,.61,red);
        for(let j=0;j<6;j++)box(p,59,y+4.1+j*.37,w+6-1.43*j,.41,w+6-1.43*j,j===0?0x643a26:0x343942);
      }
      box(p,59,32,.52,11,.52,0xb18c44);
      for(let j=0;j<8;j++)box(p,59,30+j*.68,2-j*.16,.17,2-j*.16,0xb18c44);
    }
  });
  instances(drums,new THREE.CylinderGeometry(1,1,1,20),lam(0xffffff),Q_LOW?337:514);
  instances(domes,new THREE.SphereGeometry(1,16,10),lam(0xffffff),Q_LOW?340:530);
  const fields=THEME.Z.find(z=>z.kind==='paddy');
  for(let s=fields.a+98,i=0;s<fields.b-50;s+=133,i++){
    const x=89+7*Math.sin(i*.86),pt=(dx,h)=>P(s,x+dx,h).clone();
    for(const side of [-1,1]){
      segment(pt(side*3.7,0),pt(.67*side,28),.203,0x666868);
      for(let j=0;j<7;j++){
        const a=3.7-j*.433,b=a-.433;
        segment(pt(side*a,j*4),pt(-side*b,(j+1)*4),.125,0x6e6c65);
      }
    }
    for(const [j,h] of [18,23,27.6].entries()){
      const w=j===1?6:4.8;
      box(s,x,h,w*2,.32,.45,0x545e61);
      for(const d of [-1,1])segment(pt(0,h+1.7),pt(d*w,h),.14,0x646864);
      if(s+133>=fields.b-50)continue;
      const start=pt(w*(j===1?-1:1),h-.95),end=P(s+133,89+7*Math.sin((i+1)*.86)+w*(j===1?-1:1),h-.95).clone();
      let prev=start;
      for(let k=1;k<=9;k++){
        const a=start.clone().lerp(end,k/9);
        a.y-=3.58*Math.sin(Math.PI*k/9);segment(prev,a,.064,0x434746,wire);prev=a;
      }
    }
  }
  // Distant sailboats have individual bearings and a narrow reflected hull.
  for(const z of THEME.Z.filter(q=>['lake','coast','cape'].includes(q.kind))){
    for(let s=z.a+76;s<z.b-30;s+=111+random()*157){
      const x=109+random()*66,r=1.14+random()*.64;
      box(s,x,.86,2.47*r,.97,7*r,0xe0dccc);
      box(s,x,.4,2.52*r,.35,7.1*r,0x243c4c);
      box(s,x,1.75,2.22,1,3.4,0xa6bac0);
      box(s,x,6.1,.103,10.4,.11,0x655948);
      for(let j=0;j<2;j++){
        const h=j?7.66:9.01,k=j?-1:1;
        const a=P(s+k*.24,x,2.17).clone(),b=P(s+k*3.04*r,x+.74,2.17).clone(),c=P(s+k*.24,x,2.17+h).clone();
        roof.push(...a.toArray(),...b.toArray(),...c.toArray());
      }
    }
  }
  const sailGeometry=new THREE.BufferGeometry();
  sailGeometry.setAttribute('position',new THREE.Float32BufferAttribute(roof,3));sailGeometry.computeVertexNormals();
  add(new THREE.Mesh(sailGeometry,lam(0xfff8e4,{side:THREE.DoubleSide})));
  instances(flats,bldGeo(20,48,22),bldMats[0],Q_LOW?430:676);
  instances([...blocks,...roofs],new THREE.BoxGeometry(),lam(0xffffff),Q_LOW?340:530);

  const steel=[...lattice,...wire];
  const pylons=IM(new THREE.BoxGeometry(),FINISH.surface(lam(0xffffff),'box'),steel.length,false,false);
  steel.forEach(([a,c],i)=>{pylons.setMatrixAt(i,a);pylons.setColorAt(i,C(c));});
  pylons.userData.range=Q_LOW?351:501;

  // Two rings of ridged terrain. A second, offset ridge changes the
  // occlusion of the skyline without requiring a kilometre-scale far plane.
  function mountains(n,depth,factor){
    const geo=new THREE.BufferGeometry(),v=[],idx=[],rgb=[],uv=[],m=Q_LOW?5:10;
    const lower=C(n?0x668185:0x879ca5),upper=C(n?0x617b7c:0x8ca3b1),snow=C(0xe3e6dd);
    const N=Q_LOW?768:1432;
    const crest=a=>.107+.036*Math.sin(7*a+n)+.019*Math.sin(19*a+2*n)+.009*Math.sin(36*a)+.003*Math.cos(91*a+n)+.003*Math.cos(176*a)+.0019*Math.sin(399*a)+.002*Math.cos(271*a+n);
    for(let j=0;j<=m;j++)for(let i=0;i<=N;i++){
      const a=i/N*tau,k=j/m,az=a+.026*Math.sin(a*21+k*3+n)*(1-k),e=crest(az);
      const radius=depth*(.94+.055*k+.019*Math.sin(16*a+k*2.7));
      const peak=factor*depth*e;
      const h=-10*(1-k)+k*peak;
      v.push(radius*Math.sin(a),h,-radius*Math.cos(a));
      uv.push(46*az/tau+Math.sin(az*12)*.54,h/66);
      const col=lower.clone().lerp(upper,k).multiplyScalar(.86+.15*Math.cos(az*72+k*3)+random()*.094);
      if(!n)col.lerp(snow,smooth((e*k-.124+random()*.017)*29));
      rgb.push(...col.toArray());
      if(j&&i){const p=j*(N+1)+i;idx.push(p-N-2,p-N-1,p,p-N-2,p,p-1);}
    }
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    if(Q_LOW){
      // Store the ring in azimuth order. The extra turn lets a single
      // draw span north without moving any vertex data as the cab turns.
      const ring=new Uint16Array(idx.length*2);
      for(let x=0;x<N;x++)for(let y=0;y<m;y++){
        for(let k=0;k<6;k++)ring[(x*m+y)*6+k]=idx[(y*N+x)*6+k];
      }
      ring.set(ring.subarray(0,idx.length),idx.length);
      geo.setIndex(new THREE.BufferAttribute(ring,1));
      geo.userData.cells=N;geo.userData.stride=m*6;geo.setDrawRange(0,idx.length);
    }else geo.setIndex(idx);
    const mat=new THREE.MeshBasicMaterial({map:n?SURFACES.grass_ground:SURFACES.gray_rocks,vertexColors:true,side:THREE.DoubleSide,fog:false,toneMapped:false});
    mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        vec3 earth=texture2D(map,vUv).rgb;
        float rock=texture2D(map,vec2(vUv.x*.33,vUv.y*.62)).r;
        diffuseColor.rgb*=.66+.64*earth.g+.27*rock;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.674,.731)*diffuse,.26*(1.-smoothstep(0.,.84,vUv.y)));
      `);
    };
    const ridge=add(new THREE.Mesh(geo,mat));ridge.frustumCulled=false;
    return ridge;
  }
  const bearing=new THREE.Vector3();
  const ridges=[mountains(0,Q_LOW?414:774,1.13),mountains(1,Q_LOW?325:608,.618)];
  // A lower cumulus deck moves independently of the high cirrus layer.
  const deck=ctex(2048,256,(g,w,h)=>{
    for(let b=0;b<13;b++){
      const cx=b*w/13+random()*73,cy=171+random()*47,size=41+random()*62;
      const parts=[];
      for(let j=0;j<90;j++){
        const u=random()*2-1,r=(.085+.232*random())*size;
        parts.push([cx+u*size,cy-(1-u*u)*size*random()*.71,r]);
      }
      parts.sort((a,b)=>b[1]-a[1]);
      for(const [xx,y,r] of parts)for(const x of [xx,xx-w,xx+w]){
        if(x+r<0||x-r>w)continue;
        const grad=g.createRadialGradient(x-r*.16,y-r*.31,.07*r,x,y,r);
        grad.addColorStop(0,'#fffdf3e6');grad.addColorStop(.39,'#f5f6f5cc');
        grad.addColorStop(.75,'#bad0e374');grad.addColorStop(1,'#c1cfde00');
        g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
      }
    }
    g.globalCompositeOperation='destination-in';const fade=g.createLinearGradient(0,0,0,h);
    fade.addColorStop(.47,'#fff');fade.addColorStop(1,'#fff0');g.fillStyle=fade;g.fillRect(0,0,w,h);
  });
  const cloud=new THREE.Mesh(new THREE.SphereGeometry(Q_LOW?432:791,72,6,0,tau,1.198,.328),
    new THREE.MeshBasicMaterial({map:deck,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:THREE.BackSide}));
  cloud.renderOrder=-3;scene.add(cloud);
  // A single dynamic mesh holds all flying birds. Vertices are updated in
  // place; the wrist folds on the upstroke and the outer primaries lag.
  // Four cells of at most six birds, with up to 84 vertices per bird.
  const flockG=new THREE.BufferGeometry(),limit=4*6*84;
  const verts=new THREE.BufferAttribute(new Float32Array(limit*3),3).setUsage(THREE.DynamicDrawUsage);
  const colours=new THREE.BufferAttribute(new Float32Array(limit*3),3).setUsage(THREE.DynamicDrawUsage);
  flockG.setAttribute('position',verts);flockG.setAttribute('color',colours);
  const flock=add(new THREE.Mesh(flockG,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  flock.name='migratingBirds';flock.frustumCulled=false;
  const gull=[1.52,.59,2.61,0xf5f2de,0xb5c4cd,0x313540,0xe8983a];
  const crow=[1.02,.55,3.38,0x262933,0x393844,0x141a20,0x12141c];
  const egret=[1.47,.91,2.21,0xb9b6ac,0xf4f1db,0x757a80,0xcaa455];
  const swallow=[.39,.21,6.4,0x2b4047,0x202e41,0x19283a,0xb4683c];
  for(const b of [gull,crow,egret,swallow])for(let i=3;i<7;i++)b[i]=C(b[i]);
  let count=0,last=-1;
  function flying(s){
    if(clock-last<(Q_LOW?1/32:1/60))return;
    last=clock;count=0;
    const begin=Math.floor(s/98);
    for(let k=begin;k<=begin+3;k++){
      const base=k*98+27;
      const kind=THEME.zoneAt(base)?.kind,sea=inSea(base)||kind==='coast'||kind==='lake'||kind==='cape';
      const b=sea?gull:kind==='paddy'?egret:k%3===2?swallow:crow;
      const group=b===crow?3:b===swallow?6:5;
      const [width,len,rate,body,feathers,outer,beak]=b;
      for(let i=0;i<group;i++){
        const sign=i%2?1:-1,ph=k*5.77+i*.114;
        const f=clock*(b===swallow?.86:.42)+ph;
        const chain=base-i*1.77+13*Math.sin(f);
        const range=chain-s;
        if(range<3||range>238)continue;
        const span=width*.5;
        const x=(sea?8:3)+14*Math.cos(f)+sign*i*1.51;
        const y=(b===swallow?8.1:sea?14.2:b===egret?10:12.7)+2.16*Math.sin(.62*f)+i*.529;
        const yaw=rotY(chain)+Math.PI+f;
        const cp=Math.cos(yaw),sp=Math.sin(yaw),bank=.24*Math.cos(f)+.04*i;
        const origin=P(chain,x,y);
        const lift=(1-smooth((Math.cos(.96*clock+i*.7+k)+.33)*.96))*(b===swallow?.85:.63);
        const beat=clock*tau*rate+i*3.34+ph;
        const reach=1-.16*lift*Math.cos(beat);
        let ink=body;
        function point(dx,dy,dz){
          const xx=dx-bank*dy;
          verts.setXYZ(count,origin.x+cp*xx+sp*dz,origin.y+dy+bank*dx,origin.z-sp*xx+cp*dz);
          colours.setXYZ(count++,ink.r,ink.g,ink.b);
        }
        const tail=b===swallow?-.99:-.68;
        for(const side of [-1,1]){
          const r=side*len*.126;
          ink=body;
          point(0,len*.072,len*.57);point(r,0,0);point(0,0,-len*.494);
          point(0,len*.072,len*.57);point(0,-len*.105,0);point(r,0,0);
          point(0,-len*.105,0);point(0,0,-len*.494);point(r,0,0);
          point(0,0,-len*.27);point(r*1.74,0,len*tail);point(0,0,-len*.573);
          if(b===egret){
            point(0,0,-len*.32);point(r*.27,0,-len*.964);point(r*.43,0,-len*.42);
          }
          ink=beak;
          point(0,len*.083,len*.41);point(r*.48,0,len*.48);point(0,len*.018,len*(b===egret?.749:.607));
          const a=side*span,elbow=Math.sin(beat)*.315*lift*span;
          const wrist=elbow+(.115+Math.sin(beat-.62)*lift*.59)*span;
          const tip=wrist+(.044+Math.sin(beat-1.02)*lift*.33)*span;
          const ex=a*.388,wx=a*.729*reach,tx=a*reach;
          ink=feathers;
          point(0,0,len*.188);point(0,0,-len*.24);point(ex,elbow,len*.262);
          point(ex,elbow,len*.262);point(0,0,-len*.24);point(ex,elbow,-len*.21);
          point(ex,elbow,len*.262);point(ex,elbow,-len*.21);point(wx,wrist,len*.151);
          point(wx,wrist,len*.151);point(ex,elbow,-len*.21);point(wx,wrist,-len*.17);
          ink=outer;
          point(wx,wrist,len*.151);point(wx,wrist,-len*.17);point(tx,tip,-len*(b===swallow?.56:.22));
          if(b===crow||b===egret)for(let j=0;j<3;j++){
            point(wx,wrist,-len*.105);point(tx*(.969-.043*j),tip,-len*(.267+.054*j));point(.819*tx,wrist,-len*.193);
          }
        }
      }
    }
    flockG.setDrawRange(0,count);
    if(count)for(const a of [verts,colours]){a.updateRange.count=3*count;a.needsUpdate=true;}
  }
  const tint=[0xffffff,0xffc8a4,0x8c9dad,0x182139].map(C);
  function tick(dt){
    clock+=dt;
    const outside=!inTunnel(),dark=TOD==='night',rain=WX==='rain',sunset=TOD==='dusk';
    const color=tint[dark?3:rain?2:sunset?1:0];
    const p=camera.position,s=-p.z;
    for(const sea of harbours)sea.visible=Math.abs(sea.position.z-p.z)<(Q_LOW?420:665);
    cloud.visible=outside;flock.visible=outside&&!dark;
    cloud.position.copy(p);cloud.rotation.y=clock*(rain?.021:.0091)+s*.00017;
    cloud.material.color.copy(color);cloud.material.opacity=rain?.72:dark?.42:.84;
    const trim=Q_LOW&&camMode==='cab'&&Math.abs(CAB.yaw)<.18&&!window.DBG_CAM;
    if(trim)camera.getWorldDirection(bearing);
    for(let j=0;j<2;j++){
      const ridge=ridges[j];ridge.visible=outside;
      ridge.position.set(p.x*(j?.61:.866),0,p.z);
      ridge.rotation.y=(j?.00069:.00022)*s;
      if(Q_LOW){
        const geo=ridge.geometry,{cells,stride}=geo.userData;
        let first=0,count=cells;
        if(trim&&Math.abs(bearing.y)<.36){
          const centre=Math.atan2(bearing.x,-bearing.z)+ridge.rotation.y;
          const half=Math.atan(1/camera.projectionMatrix.elements[0])+.34;
          first=(Math.floor((centre-half)*cells/tau)%cells+cells)%cells;
          count=Math.min(cells,Math.ceil(2*half*cells/tau)+2);
        }
        geo.setDrawRange(first*stride,count*stride);
      }
      ridge.material.color.copy(color);
      ridge.position.y=(rain?-13:0)+Math.sin(s*.00113)*3;
    }
    if(flock.visible)flying(s);
  }
  return {tick};
})();
