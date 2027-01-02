// Fine foreground details. These are static world-space instances, sorted
// with the rest of the line so offscreen kilometres cost no draw calls.
const PALEO=(()=>{
  let seed=3570971;
  const r=()=>((seed=seed*16807%2147483647)/2147483647);
  const small=[],built=[],blooms=[],reed=[],stone=[],posts=[],lights=[];
  function batch(list,geo,material,range){
    const m=IM(geo,material,list.length,false,false);
    m.userData.range=range;
    list.forEach(([s,x,y,w,h,d,c,ry,rx],j)=>{
      place(m,j,s,x,y,w,h,d,ry||0,rx||0);
      m.setColorAt(j,C(c));
    });
  }
  const box=(s,x,y,w,h,d,c,ry=0,rx=0)=>built.push([s,x,y,w,h,d,c,ry,rx]);
  const post=(s,x,y,w,h,c)=>posts.push([s,x,y,w,h,w,c]);
  const rock=(s,x,y,h,c)=>stone.push([s,x,y,(.75+r())*h,h,(.91+r())*h,c,r()*5,r()*.32]);
  const tuft=(s,x,h,c,y=.02)=>{
    for(const a of [.29,1.87])reed.push([s,x,y+h*.5,h*1.82,h,1,c,a+r()*.44]);
  };
  const bush=(s,x,h,c,y=.02)=>{
    GROVE.bed(s,x,y,h*1.3,h,r()>.51?5:9);r();r();
    for(const a of [.1,1.66])blooms.push([s,x,y+h*.61,h*1.501,h*.92,1,c,a+.33]);
  };
  const [beach,rice,hill,spa,lake,cape]=THEME.Z;
  const ok=s=>!inStation(s)&&!inRiver(s)&&!nearBridge(s)&&!nearXing(s)&&!inSea(s)&&
    (s<hill.tunnel[0]-13||s>hill.tunnel[1]+13);
  // Low planted beds behind the fence. Different colour mixes follow the
  // hydrangea lanes, mountain trail and hot spring inns.
  const flowers=[0x978adf,0xf5b1c7,0x90b0fa,0xffefc9,0xeb7b96];
  for(let s=83;s<ROUTE_END-530;s+=19+r()*42){
    if(!ok(s)||!ok(s+7))continue;
    const zone=THEME.zoneAt(s),side=r()<.72?-1:1;
    if(zone===rice||zone===cape||zone===lake||zone===beach)continue;
    const x=side<0?-4.7:17.49,urb=!zone,dy=urb?.32:.02,n=3+Math.floor(r()*4);
    if(urb){
      box(s+n*.5,x,.17,.99,.34,n+.95,0xa6a399);
      box(s+n*.5,x,.344,1.08,.073,n+1,0xd7d6c4);
      box(s+n*.5,x,.386,.86,.035,n+.81,0x463428);
    }
    for(let j=0;j<=n;j++){
      const tint=zone===hill?2:zone===spa?(j%2?4:3):Math.floor(r()*5);
      bush(s+j,x+r()*.155,.71+r()*.52,flowers[tint],dy);
    }
  }
  // Painted warning bands on the seawall and small port/starboard beacons.
  for(let s=beach.a+5;s<beach.b-5;s+=8){
    if(!ok(s))continue;
    box(s,18.2,1.137,1.085,.107,8.14,0xd9d1b9);
    box(s,17.68,.69,.068,.182,8.11,0x368885);
    for(const d of [-3.35,3.35])box(s+d,17.649,.971,.095,.112,.348,0xf4d886);
    for(let j=0;j<3;j++)tuft(s+2*j-2,16.99,.61+r()*.6,0xcad390);
  }
  for(const [a,b,offset] of [[SEA_A,SEA_B,-27],[beach.a,beach.b,73],[cape.a,cape.b,91]]){
    for(let s=a+44,k=0;s<b-45;s+=142,k++){
      const x=offset+r()*9,c=k%2?0xb73e29:0x267758;
      const dz=a===SEA_A?BRIDGE_WATER.sea.level-.2:0;
      if(a===SEA_A)BRIDGE_WATER.mark(s,x,k%2);
      post(s,x,dz+.43,1.253,.731,c);post(s,x,dz+.938,.76,.34,0xfff5de);
      post(s,x,dz+1.759,.221,1.759,c);post(s,x,dz+2.39,.443,.66,c);
      lights.push([s,x,dz+2.873,.153,.217,.153,0xffe7aa]);
    }
  }
  // Ditches and sluice gates run alongside the planted rice, below the levees.
  for(let s=rice.a+4;s<rice.b-4;s+=8){
    if(!ok(s))continue;
    for(const x of [-6.15,18.14]){
      box(s,x,.115,1.04,.062,8.18,0x6e9893);
      for(const dx of [-.488,.488])box(s,x+dx,.163,.146,.326,8.13,0xa39f8d);
      for(let j=0;j<4;j++){
        tuft(s-3+2*j,x+(x>0?.77:-.77),.758+r()*.51,j%2?0xd3cb6a:0xacc362,.084);
      }
    }
    if((s-rice.a-4)%48===0){
      const x=-6.15;
      box(s,x,.33,1.27,.38,.13,0x546963);
      for(const d of [-1,1])box(s,x+d*.55,.72,.099,1.38,.125,0x8f4b30);
      box(s,x,1.36,1.32,.134,.154,0xb25f34);post(s,x,1.085,.036,1.13,0x686058);
      post(s,x,1.68,.227,.061,0xb44529);
      box(s+2,x,.365,1.66,.124,1.069,0x999384);
    }
  }
  // Mossy fieldstone along the cut. Leave the hiking trail and tunnel mouth clear.
  for(let s=hill.a+5;s<hill.b-4;s+=1.9){
    if(!ok(s))continue;
    const h=.39+Math.sin(s*.072)*.342+r()*.61;
    rock(s,-7.164,.14,h,0x858d67);
    if(r()>.51)rock(s,19.607,.22,h*1.62,0x677456);
    if(r()<.48)tuft(s,-5.657,.903+r()*.562,0x8eae66);
  }
  // Bamboo screens and rows of small stone path lights on the inn approach.
  for(let s=spa.a+11;s<spa.b-12;s+=31){
    if(!ok(s)||!ok(s+5))continue;
    const x=-5.028;
    for(let j=0;j<6;j++){
      const k=s+j*.713,h=2.1+r()*2.31;
      post(k,x,h*.5,.056,h,0x8a9351);
      GROVE.bed(k,x,h-1.78,.916,1.93,6);
    }
    box(s+1.8,x,.64,.063,.109,4.31,0x6d4b32);
    for(const k of [s-.72,s+4.6]){
      box(k,x,.385,.276,.77,.276,0x756d5a);
      box(k,x,.803,.551,.101,.551,0x554e40);
      lights.push([k,x,1.096,.337,.56,.337,0xffc070]);
      box(k,x,1.411,.622,.103,.622,0x413e34);
      post(k,x,1.51,.111,.17,0x5c4b35);
    }
  }
  // Timber jetties with planking, mooring cleats and life rings at the fishing spots.
  const rings=[],pierSpacing=(lake.b-lake.a)/5;
  for(let j=1;j<=4;j++){
    const s=lake.a+pierSpacing*j;
    for(let n=0;n<56;n++)small.push([s,22.2+n*.424,.566,.407,.054,3.028,n%3?0xa27b54:0x886649]);
    for(const k of [-1,1])for(let i=0;i<6;i++){
      const x=24+i*4.19;
      post(s+k*1.486,x,.636,.159,1.332,0x644931);post(s+k*1.486,x,1.32,.175,.075,0xe2daca);
      post(s+k*1.486,x,1.112,.171,.102,0xba9a6e);
    }
    for(const k of [-1,1]){
      rings.push([s+k*1.53,24.25,1.17,1,1,1,0xe34d23]);
      for(const dx of [-.177,.177])box(s+k*1.54,24.25+dx,1.169,.09,.379,.054,0xffdfa4);
    }
  }
  for(let s=lake.a+8;s<lake.b-4;s+=1.46){
    if(!ok(s)||Math.abs(s-lake.a-Math.round((s-lake.a)/pierSpacing)*pierSpacing)<4)continue;
    if(Math.sin(s*.116)<-.38)continue;
    tuft(s,25.41+r()*2,1.29+r()*.8,0xc5b365,.091);
    if(r()<.41)rock(s,25.83,.151,.248+r()*.48,0x9ba18e);
  }
  // A weathered white rail runs parallel to the cape footpath.
  for(let s=cape.a+7;s<cape.b-8;s+=5){
    if(!ok(s))continue;
    post(s,38.267,.642,.106,1.284,0xeae2d0);
    for(const h of [.51,1.11])box(s+2.5,38.267,h,.109,.118,5.21,0xe1dcc9);
    for(let n=0;n<3;n++)tuft(s+n*1.74,-4.79-r()*.98,.95+r()*.71,0xe8c78c);
    rock(s,67+r()*5,1.25,2.41+r()*3.42,0x928e81);
  }
  // A fixed exhibit clear of the crossings, bridge decks and pedestrian
  // lawns. World coordinates stay put when the train reverses the camera.
  const park=new THREE.Group(),residents=[];
  park.visible=false;scene.add(park);
  const begin=cape.a+78,end=begin+428;
  const species=[
    ['trike',45,-31,.63,3.015],['stego',107,-30,2.167,3.49],
    ['brachio',187,-35,.57,11.25],['raptor',268,-27,1.021,1.22],
    ['raptor',272,-30,.63,1.076],['trex',353,-32,2.327,4.56]
  ];
  const sign=ctex(768,208,(g,w,h)=>{
    g.fillStyle='#24433d';g.fillRect(0,0,w,h);
    g.strokeStyle='#cdac72';g.lineWidth=6;g.strokeRect(12,12,w-24,h-24);
    g.textAlign='center';g.fillStyle='#fff4ce';g.font='bold 88px '+FONT_JP;
    g.fillText('燈野 古生物公園',384,110);
    g.font='bold 33px sans-serif';g.fillStyle='#b6d6bf';g.fillText('T Ō N O    P A L E O    P A R K',384,168);
  });
  for(const s of [begin+7,end-8]){
    const board=new THREE.Mesh(new THREE.PlaneGeometry(6.6,1.78),lam(0xffffff,{map:sign,side:THREE.DoubleSide}));
    P(s,-23.89,2.3,board.position);board.rotation.y=rotY(s)+1.12;park.add(board);
    for(const dir of [-1,1])post(s+dir*2.38,-24+dir*1.13,1.32,.141,2.64,0x604932);
  }
  for(let s=begin;s<=end;s+=4){
    post(s,-24,.619,.104,1.25,0x5d4a38);
    if(s<end)for(const h of [.452,1.035])box(s+2,-24,h,.096,.11,4.32,0x967754);
    if(r()<.76)tuft(s,-24.45+r()*.21,.63+r()*.32,0xa0a849);
    if(r()<.36){
      const scale=.19+r()*.32;
      rock(s,-25.14,scale*.38,scale,0x9d9b8d);
    }
    if(r()<.32)bush(s,-41,.94+r()*2.76,0xb9b173);
  }
  // Layer the path, fern beds and windbreak behind the rail. Geometry
  // joins the existing stone, wood and foliage streams for the whole line.
  const soils=[];
  for(let s=begin-6;s<end+8;s+=3.2){
    const x=-37+2.1*Math.sin(s*.024);
    soils.push([s,-22.47,.026,2.193,1,4.115,0xcdbfa7]);
    for(let j=0;j<4;j++){
      const d=s+r()*3.21,lat=-26.4-r()*13.2,sc=.33+r()*.54;
      tuft(d,lat,sc,r()<.5?0xaab774:0xbabe64);
      if(j<2)tuft(d,-23.813-r()*.45,.327+r()*.19,0xc5be83);
    }
    if(r()<.45)rock(s,x-4.21,.394,.756+r()*1.37,0x8a918d);
    for(let j=0;j<3;j++){
      const h=1+r()*2.597,lat=-40.41-r()*4;
      bush(s+j*.98,lat,h,0xc1977a);
    }
    if(r()<.74){
      const h=4.15+r()*7.72,lat=-47.21-r()*2.57;

      GROVE.tree(s,lat,h,h*.84);
    }
  }
  batch(soils,new THREE.PlaneGeometry().rotateX(-Math.PI/2),lam(0xffffff,{map:SURFACES.rough_concrete}),Q_LOW?102:194);
  for(const [kind,d,x,yaw,height] of species){
    const o=LP.build(kind,{height}),s=begin+d;
    o.visible=false;park.add(o);P(s,x,.021,o.position);o.rotation.y=rotY(s)+yaw;
    residents.push({s,o,height});
  }
  const flowersTex=ctex(256,160,(g,w,h)=>{
    for(let n=0;n<18;n++){
      const u=(n+.5)/18,t=u*5.44,X=13+u*226,Y=99-52*Math.sin(u*3.14)+Math.sin(7*t)*21;
      const radius=8+r()*11;
      for(let k=0;k<61;k++){
        const a=r()*6.28,d=radius*Math.sqrt(r()),x=X+d*Math.cos(a),y=Y+d*Math.sin(a);
        const l=62+r()*25+(Y-y)*1.6;
        g.fillStyle='hsl(0,0%,'+l+'%)';
        g.beginPath();g.ellipse(x,y,2.42,1.88,a,0,6.29);g.fill();
        g.fillStyle='#fff';g.fillRect(x-1,y-1,1.48,1.22);
      }
    }
  });
  const plumes=ctex(256,160,(g,w,h)=>{
    for(let j=0;j<212;j++){
      const x=r()*236,X=x+5+r()*27,y=9+r()*99;
      g.strokeStyle='hsl('+(67+r()*29)+',32%,'+(33+r()*37)+'%)';g.lineWidth=1.85;
      g.beginPath();g.moveTo(x,162);g.quadraticCurveTo(x-12,y+25,X,y);g.stroke();
      if(j%4===0){
        g.fillStyle=j%8?'#fdf2d4':'#efe5b9';g.beginPath();g.ellipse(X,y,2.01,10.77,.81,0,6.29);g.fill();
      }
    }
  });
  const mask=map=>lam(0xffffff,{map,alphaTest:.4,side:THREE.DoubleSide});
  const cube=new THREE.BoxGeometry(),plain=lam(0xffffff);
  const pier=FINISH.surface(lam(0xffffff),'mixed',[0xa27b54,0x886649,0x644931],[0xe2daca]);
  // The banks run across world Z, the road and rail decks follow the bend.
  // Reuse the stone, reed and masonry batches at the crossing.
  for(const road of ROADS){
    for(let z=-27;z<=27;z+=6){
      box(RIVER_S+z,road,-.195,10.36,.38,6.23,0x626869);
      for(const side of [-1,1]){
        const x=road+side*5.09;
        box(RIVER_S+z,x,.68,.092,.095,6.15,0x69777a);
        box(RIVER_S+z,x,1.046,.123,.132,6.15,0x829092);
        for(const d of [-1.5,1.5])box(RIVER_S+z+d,x,.59,.124,.945,.122,0x79878a);
      }
    }
    for(const z of [-13,13])box(RIVER_S+z,road,-.91,9.07,1.52,1.27,0x676c65);
    for(const sign of [-1,1])for(let a=6.8;a<(Q_LOW?83:116);a+=(Q_LOW?1.42:.85)+r()*(a>40?5:2.5)){
      const x=road+Math.sign(road)*a,target=RIVER_S+sign*(20.52+1.03*r());
      let s=target;
      for(let i=0;i<3;i++)s+=target+P(s,x,0).z;
      const h=.34+.61*r();
      rock(s,x,BRIDGE_WATER.river.level-.17,h,r()<.44?0x64634e:0x787c70);
      if(r()<.48)tuft(s,x+.37,h+.35,0x93a053,BRIDGE_WATER.river.level+.14);
    }
  }
  batch(small,cube,pier,Q_LOW?87:147);batch(built,cube,plain,Q_LOW?187:280);
  batch(posts,new THREE.CylinderGeometry(.94,1,1,8),pier,Q_LOW?177:291);
  batch(rings,new THREE.TorusGeometry(.256,.059,6,18),plain,126);
  batch(lights,cube,new THREE.MeshBasicMaterial({toneMapped:false}),Q_LOW?171:258);
  batch(stone,new THREE.DodecahedronGeometry(1,0),lam(0xffffff,{map:SURFACES.gray_rocks}),Q_LOW?182:320);

  batch(blooms,new THREE.PlaneGeometry(),mask(flowersTex),Q_LOW?99:163);
  batch(reed,new THREE.PlaneGeometry(),mask(plumes),Q_LOW?115:199);
  return {residents,update(){
    park.visible=pos>begin-435&&pos<end+213;
    if(!park.visible)return;
    for(const {s,o} of residents){
      const d=s-pos;
      o.visible=d>(Q_LOW?-73:-151)&&d<(Q_LOW?283:411);
      if(o.visible){
        LP.pose(o,'stand',0);
        const q=o.userData.lp,t=performance.now()*.001+q.t*31;
        q.G.rotation.y=.048*Math.sin(t*.45);
        q.G.scale.y=q.k*(1+.006*Math.sin(t*2.2));
      }
    }
  }};
})();
