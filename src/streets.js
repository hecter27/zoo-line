// The white bars, pedestrian signal and the three vehicle lamps all refer
// to the same crossing. Only the lenses in view need updating.
const JUNCTIONS=(()=>{
  const {piece,posts,lot}=ADDRESSES;
  const {box,disc,stroke,label,sheet}=MACHI;
  const iron=0x666a69,mid=0x919590,lip=0x323838,back=0x172126;
  const walk=sheet(512,256,g=>{
    box(g,258,0,250,80,'#eeeeea');label(g,'歩行者用',383,38,47,223,'#142233');
    // Covers for street-side junction boxes.
    box(g,0,134,186,122,'#c2c4be');box(g,4,138,178,114,'#868989');
    box(g,5,140,175,111,'#b9b9b1');
    for(let j=0;j<6;j++)box(g,12,144+j*7,67,3,'#363837');
    box(g,94,146,75,38,'#3c4754');label(g,'信号機',131,165,19,62,'#fff');
    box(g,83,215,16,29,'#505553');
  },.47);
  const items=[];
  for(const w of XW){
    if(THEME.zoneAt(w.s)||inSea(w.s)||inRiver(w.s))continue;
    crossingsByRoad[w.r].push(w);
    const centre=ROADS[w.r];
    for(const d of [-1,1]){
      const b=lot(w.s+2.104*d,centre-d*3.857,-d);
      // Both vehicle approach heads have red on the driver's right.

      const at=(x,y,z,a,h,l,col,q)=>piece(b,x,y,z,a,h,l,col,q);
      at(0,2.88,0,.068,5.583,.068,mid,posts);
      at(0,.675,0,.105,1.061,.105,iron,posts);
      at(0,3.69,0,.081,.088,.081,lip,posts);
      at(1.12,5.251,0,2.338,.089,.074,iron);
      at(2.05,5.009,0,.086,.453,.084,iron);
      at(2.05,4.68,0,1.345,.466,.225,lip);
      at(2.05,4.68,.122*d,1.258,.409,.061,back);
      for(const dy of [-.2,.2])at(2.05,4.68+dy,.137*d,1.305,.018,.046,mid);
      for(let j=0;j<3;j++){
        const x=2.05+(j-1)*.411;
        at(x,4.851,.237*d,.337,.031,.238,lip);
        for(const f of [-1,1])at(x+f*.161,4.779,.216*d,.022,.125,.161,lip);
        items.push({w,d,j,s:b.s,lat:b.lat+d*x,y:4.68,z:d*.165});
      }
      // The red standing person and green walking person face the
      // opposite sidewalk. The sign can be read across the carriageway.
      at(.116,2.911,d*1.074,.091,.064,2.233,iron);
      at(.166,2.652,d*1.927,.171,.867,.467,lip);
      at(.156,3.189,d*1.927,.16,.174,.605,iron);
      walk.put(b,.241,3.189,d*1.927,.58,.154,[258,0,250,80]);
      for(let j=0;j<2;j++){
        const y=2.855-j*.413;
        at(.299,y+.189,d*1.927,.22,.038,.432,lip);
        items.push({w,d,j:3+j,s:b.s,lat:b.lat+d*.256,y,z:d*1.927});
      }
      at(-.16,1.288,0,.332,.631,.53,iron);
      walk.put(b,.012,1.304,0,.474,.527,[0,134,186,122]);
      // Tactile warning blocks link the kerb to the continuous guide.
      at(-.253,.169,2.1*d,.811,.015,.765,0xd9a534);
      for(let j=0;j<4;j++)at(-.235,.181,d*(1.862+j*.153),.684,.011,.037,0xe9bd55);
    }
  }
  walk.flush(Q_LOW?113:179);
  items.sort((a,b)=>a.s-b.s);
  // Size the dynamic buffers to the densest visible interval.
  let left=0,capacity=1;
  for(let i=0;i<items.length;i++){
    while(items[i].s-items[left].s>285)left++;
    capacity=Math.max(capacity,i+1-left);
  }
  const lamps=IM(new THREE.CircleGeometry(1,14),new THREE.MeshBasicMaterial({color:0xffffff}),capacity,false,false);
  lamps.userData.dynamic=true;lamps.count=0;
  lamps.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  lamps.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(THREE.DynamicDrawUsage);
  const colours=[0x12ffbc,0xffac0e,0xff301a,0xff392d,0x1affb1].map(C);
  const off=[0x112927,0x392c17,0x341514,0x371a1a,0x142422].map(C);
  // Both icons share the same small alpha mask.
  const peopleTex=ctex(128,256,g=>{
    for(let j=0;j<2;j++){
      const w=64,c='#ffffff';g.save();g.translate(0,j*128);
      g.lineCap='round';disc(g,64,22,12,c);
      if(j===0){
        stroke(g,c,12,45,69,45,44,83,44,83,69);box(g,w-12,36,24,40,c);
        for(const x of [54,74])stroke(g,c,15,x,69,x,110);
      }else{
        stroke(g,c,21,65,43,58,72);stroke(g,c,12,25,64,45,46,63,42,85,59,103,45);
        stroke(g,c,15,22,108,58,70,80,81,80,110);
      }
      g.restore();
    }
  });
  const people=[];
  for(let j=0;j<2;j++){
    const geo=new THREE.PlaneGeometry(.364,.364),uv=geo.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setY(k,uv.getY(k)*.5+(1-j)*.5);
    const icon=IM(geo,new THREE.MeshBasicMaterial({map:peopleTex,alphaTest:.47}),Math.ceil(capacity/5),false,false);
    icon.userData.dynamic=true;icon.count=0;
    icon.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3*Math.ceil(capacity/5)),3).setUsage(THREE.DynamicDrawUsage);
    icon.instanceMatrix.setUsage(THREE.DynamicDrawUsage);people.push(icon);
  }
  function draw(now,p){
    lamps.count=people[0].count=people[1].count=0;
    let lo=0,hi=items.length;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(items[mid].s<p-48)lo=mid+1;else hi=mid;
    }
    for(let i=lo;i<items.length&&items[i].s<=p+(Q_LOW?149:227);i++){
      const a=items[i];
      const {w,j,d,s,lat,y,z}=a,vehicle=j<3,im=vehicle?lamps:people[j-3];
      const on=vehicle?roadAspect(w,now)===j:j===3?crossingPhase(w,now)>=5.8:pedGreen(w,now);
      P(s,lat,y,dummy.position);const angle=rotY(s);
      dummy.position.x+=Math.sin(angle)*z;dummy.position.z+=Math.cos(angle)*z;
      dummy.rotation.set(0,angle+(vehicle?(d>0?0:Math.PI):d*Math.PI/2),0);
      dummy.scale.setScalar(vehicle?.142:1);dummy.updateMatrix();
      const n=im.count++;im.setMatrixAt(n,dummy.matrix);im.setColorAt(n,on?colours[j]:off[j]);
    }
    for(const m of [lamps,...people])if(m.count)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  }
  return {draw};
})();

// Route 12 calls on the seaward road. The rear boarding door and front
// exit have distinct markings. Stop coordinates are measured at the body
// centre with the midpoint between the two doors aligned to the shelter.
const LINE12=(()=>{
  const {piece,lot,posts}=ADDRESSES;
  const {sheet,box,label,disc}=MACHI;
  const stopList=[];
  const signs=sheet(1024,1024,g=>{
    for(let i=0;i<10;i++){
      g.save();g.translate(203*(i%5),Math.floor(i/5)*510);
      box(g,0,0,202,510,'#f6f4e7');box(g,0,0,202,45,'#065953');
      label(g,'環 海 バ ス',101,22,26,186,'#ffffff');
      label(g,STATIONS[i].name+'駅前',101,78,39,185,'#14393c');
      box(g,9,110,184,49,'#0f7063');label(g,'12',39,134,37,46,'#fff');
      label(g,'のりば',126,134,23,118,'#fff');
      label(g,'平日・土休日',101,182,21,164,'#503222');
      for(let t=0;t<10;t++){
        const y=202+t*27;
        box(g,10,y,181,25,t%2?'#efe9db':'#d6ded3');
        box(g,10,y,45,25,'#197669');
        label(g,String(t+7),32,y+12,18,34,'#fff');
        label(g,t%3?'05  25  45':'10  30  50',123,y+12,18,130,'#1b2526');
      }
      label(g,'後乗り・前降り',101,490,20,173,'#952f21');g.restore();
    }
  });
  for(const [i,st] of STATIONS.entries()){
    for(const d of [1,-1]){
      const s=st.s+(d<0?32.6:27.4),sd=-d,b=lot(s,ROADS[1]+sd*3.85,sd);
      stopList.push({d,s:s-1.7625*d,i});
      // Place the pole between doors, outside both boarding paths.
      const z=-d*1.29;
      piece(b,0,1.373,z,.038,2.456,.038,0x637374,posts);
      piece(b,0,.333,z,.139,.33,.139,0x5a6260,posts);
      piece(b,0,1.837,z,.102,1.535,.641,0x15534e);
      for(const u of [-1,1])signs.put(b,u*.057,1.837,z,.595,1.482,[i%5*203,i<5?0:510,202,510],u*d*Math.PI/2);
      for(const end of [-1,1]){
        piece(b,1.892,.068,d*1.76+end*6.294,2.48,.012,.093,0xe6e3d6);
        for(let k=0;k<6;k++)piece(b,3.111,.068,d*1.76+end*(.639+k*1.042),.096,.012,.674,0xe6e3d6);
      }
    }
  }
  signs.flush(Q_LOW?96:161);
  const glass=ctex(1024,1024,g=>{
    for(let n=0;n<2;n++)for(let j=0;j<2;j++){
      g.save();g.translate(j*256,n*512);g.scale(1,.5);
      box(g,0,0,256,1024,'#142329');
      const light=g.createLinearGradient(0,0,160,904);
      light.addColorStop(0,'#77939c');light.addColorStop(.43,'#354d5b');light.addColorStop(1,'#1d2b2f');
      box(g,15,27,226,949,light);
      for(let i=0;i<3;i++)box(g,36+i*62,81+i*59,33,290,'#a2bbbf1a');
      box(g,17,607,222,13,'#0b1f26');
      box(g,19,430,218,152,n?'#16715a':'#1e466a');
      label(g,(n?'入口':'出口')[j],128,504,107,167,'#fff');
      box(g,7,981,242,16,'#efb644');g.restore();
    }
    // The unused right half holds a perspective view from each door.
    for(let n=0;n<2;n++){
      g.save();g.translate(512,n*512);g.scale(1,.5);
      box(g,0,0,512,1024,'#474344');
      box(g,4,6,504,154,'#98998e');box(g,49,28,414,25,'#f7f5ce');
      box(g,20,151,472,363,'#273539');
      box(g,38,173,436,295,'#7b9198');box(g,38,314,436,154,'#667b76');
      box(g,38,292,436,16,'#1a2c30');box(g,252,163,15,318,'#273539');
      for(let j=0;j<3;j++){
        const x=95+157*j;
        box(g,x,86,8,89,'#ded6bc');
        g.lineWidth=10;g.strokeStyle='#f2edda';g.beginPath();g.arc(x+4,216,39,0,Math.PI*2);g.stroke();
      }
      box(g,0,541,512,483,'#474a46');
      for(const side of [-1,1]){
        const x=side>0?338:0;
        box(g,x,452,174,179,'#215359');box(g,x,444,174,27,'#36808a');
        box(g,x,583,174,109,'#1c3d41');box(g,x,705,174,40,'#333a37');
        box(g,x+(side>0?0:158),338,15,336,'#ed9e26');
      }
      if(!n){
        box(g,0,405,210,396,'#323b40');box(g,13,420,179,89,'#86aab1');
        box(g,18,452,159,30,'#172e32');box(g,49,548,126,119,'#ffd638');disc(g,112,603,39,'#2a5069');
        label(g,'IC',112,602,38,59,'#ffffff');
      }
      for(let k=0;k<3;k++){
        const y=810+k*73;
        box(g,0,y,512,53,'#7f7971');box(g,0,y+44,512,12,'#eeb94f');
      }
      g.restore();
    }
  });
  const panels=IM(new THREE.PlaneGeometry(.52,2.089),lam(0xffffff,{map:glass,emissiveMap:glass,emissive:C(0x646c73)}),6*BUS_N,false,false);
  panels.userData.dynamic=true;panels.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  panels.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(18*BUS_N),3).setUsage(THREE.DynamicDrawUsage);
  panels.material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvUv=uv*vec2(instanceColor.r>.4?.49:.24,.49)+vec2(.005)+instanceColor.rg;')
      .replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
  };
  const reset=b=>{b.served=null;b.halt=null;b.dwell=0;b.open=0;b.lat=b.baseLat;};
  for(const b of buses){b.baseLat=b.lat;b.route12=b.lat>0;reset(b);}
  function approach(b,dt,space){
    let gap=Infinity,target=null;
    for(const q of stopList){
      if(q.d!==b.dir||q===b.served)continue;
      const d=(q.s-b.s)*q.d;
      if(d>=-.001&&d<44&&d<gap){gap=d;target=q;}
    }
    if(b.halt){
      b.dwell+=dt;
      b.open=smooth(clamp(Math.min((b.dwell-.37)/.83,(6.45-b.dwell)/.94),0,1));
      if(b.dwell>=6.89){b.served=b.halt;b.halt=null;b.open=0;}
      return 0;
    }
    if(b.served&&(b.s-b.served.s)*b.dir>15)b.served=null;
    const curb=b.served?1-smooth(clamp(Math.abs(b.s-b.served.s)/14,0,1)):smooth(clamp(1-gap/14,0,1));
    b.lat=b.baseLat-b.dir*.34*curb;
    if(target&&gap<.012&&b.cur<.12){
      b.halt=target;b.dwell=0;b.s=target.s;return 0;
    }
    return Math.min(space,gap);
  }
  function draw(pos){
    let count=0;
    for(const b of buses){
      if(!MOTOR.visible(b,pos))continue;
      const a=rotY(b.s)+(b.dir>0?0:Math.PI),c=Math.cos(a),sn=Math.sin(a);
      for(let n=0;n<2;n++)for(const side of [-1,0,1]){
        if(!side&&b.open<.001)continue;
        const offset=side?-1.307:-1.274;
        const z=(n?1.175:-4.7)+side*(.264+.232*b.open);
        P(b.s,b.lat,1.523,dummy.position);
        dummy.position.x+=offset*c+sn*z;dummy.position.z+=z*c-sn*offset;
        dummy.rotation.set(0,a-Math.PI*.5,0);dummy.scale.set(side?1-b.open*.913:1.84,side?1:.96,1);dummy.updateMatrix();
        panels.setMatrixAt(count,dummy.matrix);panels.setColorAt(count++,tmpC.setRGB(!side?.5:side<0?0:.25,n?0:.5,1));
      }
    }
    panels.count=count;
    if(count)panels.instanceColor.needsUpdate=panels.instanceMatrix.needsUpdate=true;
  }
  return {approach,draw,reset,stopList};
})();
