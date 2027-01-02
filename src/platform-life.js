// Station kiosks, waiting-room maps and display cases. Use local metres
// from the platform edge so every object stays behind the boarding lanes.
(()=>{
  const stalls=[
    ['青嵐スタンド','SEIRAN   ·   DAILY','朝のサンド','カフェラテ','新聞・雑誌'],
    ['潮風サンド','SHIOMI   ·   DELI','たまごサンド','カツサンド','レモネード'],
    ['港の駅弁','KIRIMINATO   ·   EKIBEN','鯛めし','焼きさば弁当','あなご飯'],
    ['星川文庫','HOSHIKAWA   ·   BOOKS','新刊','文庫・雑誌','旅の地図'],
    ['浜のジェラート','SHIRAHAMA   ·   GELATO','塩ミルク','いちご','甘夏'],
    ['稲穂のおむすび','INAHO   ·   RICE','鮭','梅しそ','焼きおにぎり'],
    ['杜坂茶屋','MORIZAKA   ·   TEA','ほうじ茶','抹茶ラテ','草だんご'],
    ['温泉まんじゅう','YUNOHANA   ·   SWEETS','黒糖','こしあん','栗あん'],
    ['湖畔珈琲','TSUKIMIDAI   ·   ROAST','湖畔ブレンド','アイスコーヒー','トースト'],
    ['燈野みやげ','TŌNO   ·   GIFTS','灯台もなか','海の塩','絵はがき']
  ];
  const dark=0x293338,pearl=0xf3ead9,gold=0xc49c5a;
  const signs=[],cases=[],details=[],rounds=[],flowers=[],lights=[],containers=[];
  const atlas=ctex(1536,1280,(g,w,h)=>{
    // Ten slots. Each has a fascia, a menu and a route diagram.
    g.textAlign='center';g.textBaseline='middle';
    function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
    function label(x,y,word,size,c,w,face=FONT_JP){
      g.fillStyle=c;g.font='bold '+size+'px '+face;g.fillText(word,x,y,w);
    }
    function disc(x,y,r,c){
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.29);g.fill();
    }
    for(const [i,[title,en,...menu]] of stalls.entries()){
      const base='#'+TERMINALS[i][0].toString(16).padStart(6,'0'),old=PATINA.age[i]>.6;
      const ink=old?base:'#faf2dc',paper=old?'#e8c996':base;
      g.save();g.translate(i%2*768,Math.floor(i/2)*256);
      rect(0,0,768,112,paper);
      for(let k=0;k<360;k++)rect(k*197%767,k*79%111,old?52:6,1,k%2?'#2f0e0315':'#f5efe62d');
      for(const y of [6,104])rect(5,y,756,2,ink);
      disc(68,55,39,ink);disc(68,55,35,paper);disc(68,55,31,ink);
      label(68,55,title[0],42,paper,55,'serif');
      label(389,45,title.split('').join(' '),59,ink,498,old?'serif':FONT_JP);
      label(389,87,en,18,ink,487,'Arial');
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)if((k+j)%2===0)rect(668+j*19,28+k*19,18,18,ink);
      rect(0,112,768,54,'#252b29');
      for(let j=0;j<3;j++){
        label(130+254*j,140,menu[j],31,'#ffe7ad',220);
        if(j)rect(254*j,127,2,26,'#b19562');
      }
      rect(0,166,768,90,'#f0efe8');
      rect(16,176,97,71,base);label(65,194,'環海線',20,'#fffff0',94);
      label(65,224,LINE.code+' '+String(i+1).padStart(2,'0'),26,'#fffff0',89,'Arial');
      rect(150,225,567,8,'#277965');
      STATIONS.forEach(({name},j)=>{
        const x=150+63*j;
        if(i===j)rect(x-30,170,60,41,'#b23324');
        label(x,192,name,18,i===j?'white':'#172b32',58);
        disc(x,229,i===j?14:10,i===j?'#b23324':'#215542');
        disc(x,229,i===j?6:7,'#fefdef');
      });
      g.restore();
    }
  });
  const material=lam(0xffffff,{map:atlas,emissiveMap:atlas,emissive:C(0xdad2c7),emissiveIntensity:.58});
  material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      float tile=floor(instanceColor.r*255.+.5);
      vUv.x=(.007+.986*vUv.x+mod(tile,2.))*.5;
      vUv.y=1.-(floor(tile*.5)+instanceColor.g+(1.-vUv.y)*instanceColor.b)*.2;
    `).replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
  };
  for(const {st,side,edge,wdt} of PLAT){
    const [accent,wall,roof]=TERMINALS[st],old=PATINA.age[st]>.6;
    const wood=old?0x734428:dark,trim=old?0xb78552:0xb3bec0;
    const box=(d,y,dz,w,h,l,color,rz=0,list=cases)=>{
      list.push([edge+d*side,PLAT_Y+y,dz-STATIONS[st].s,w,h,l,color,rz*side,0]);
    };
    const fine=(d,y,z,w,h,l,c,rz=0)=>box(d,y,z,w,h,l,c,rz,details);
    const oval=(d,y,z,w,h,l,c)=>box(d,y,z,w,h,l,c,0,rounds);
    const sign=(d,y,z,w,h,top,span)=>signs.push([
      edge+d*side,PLAT_Y+y,z-STATIONS[st].s,w,h,1,
      new THREE.Color(st/255,(top+2)/256,(span-4)/256),0,-side*Math.PI/2
    ]);
    for(const z of [39,103]){
      const frame=wdt-.225;
      // Keep the room glazing visible either side of a projecting light box.
      for(let j=-3;j<=3;j++)box(frame+.047,1.77,z+1.269*j,.084,2.086,.041,wood);
      box(frame,2.792,z,.178,.109,10.27,trim);
      box(frame,.823,z,.212,.078,10.21,wood);
      box(frame-.097,1.876,z,.162,.673,4.22,wood);
      sign(frame-.184,1.876,z,4.097,.578,166,90);
      for(const j of [-1,1]){
        const at=z+j*3.24;
        box(frame-.037,.526,at,.392,.391,2.018,old?wood:wall);
        box(frame-.037,.712,at,.443,.061,2.112,trim);
        for(const off of [-.771,.771]){
          box(frame-.037,.176,at+off,.292,.349,.119,wood);
          box(frame-.037,.041,at+off,.349,.082,.197,trim);
        }
        for(let k=0;k<7;k++){
          const y=.823+.066*Math.sin(k*2.6);
          const x=edge+side*(frame-.045),pz=at-.834+.282*k-STATIONS[st].s;
          GROVE.bed(-pz,x,PLAT_Y+.7,.362,y-.446,(st+k)%3===0?9:5);
          for(let n=0;n<2;n++){
            flowers.push([x-side*.116,PLAT_Y+y+.071+.089*n,pz-.079+.14*n,.176,.177,1,
              [0xffb658,0xf36b65,pearl,0xc2a6ff][(st+k+n)%4],.23*k,-side*1.57]);
          }
        }
      }
    }
    if(side!==-1)continue;
    // Recessed back counter, sill and eaves. Keep a gap on both sides of
    // the shop to the structural columns on the ten-metre grid.
    const c=19,d=wdt-1.21;
    const unit=(depth,y,u,w,h,l,col,rz=0)=>box(d+depth,y,c-u,w,h,l,col,rz);
    const detail=(depth,y,u,w,h,l,col,rz=0)=>fine(d+depth,y,c-u,w,h,l,col,rz);
    const rounded=(depth,y,u,w,h,l,col)=>oval(d+depth,y,c-u,w,h,l,col);
    unit(1.08,1.367,0,.178,2.724,4.49,wood);
    unit(.969,1.462,0,.056,1.654,4.226,0x251d1b);
    unit(.522,.469,0,1.036,.901,4.437,wall);
    unit(.011,.495,0,.089,.705,4.399,old?wood:accent);
    unit(.474,.921,0,1.245,.102,4.619,trim);
    unit(-.161,.884,0,.058,.106,4.632,wood);
    unit(.011,.113,0,.136,.206,4.46,dark);
    for(let j=-12;j<=12;j++){
      detail(-.041,.504,j*.173,.019,.63,old?.024:.009,old?0xa0764b:0x253e42);
    }
    if(!old)for(let j=0;j<3;j++)detail(-.047,.308+.182*j,0,.018,.009,4.385,wall);
    for(const s of [-1,1]){
      unit(.522,1.738,s*2.154,1.061,1.592,.136,wood);
      unit(-.024,1.699,s*2.156,.092,1.401,.042,trim);
      unit(.478,2.674,2.155*s,1.169,.682,.094,wood);
    }
    unit(.412,2.637,0,1.249,.676,4.491,roof);
    sign(d-.224,2.65,c,4.276,.577,0,112);
    unit(.205,2.999,0,1.841,.102,4.812,wood);
    unit(.129,2.301,0,1.251,.069,4.594,trim);
    unit(.309,2.244,0,.118,.037,3.845,0xffefc6);
    sign(d+.833,2.027,c,3.919,.321,112,54);
    unit(.864,2.027,0,.047,.39,4.031,trim);
    for(let j=-1;j<=1;j++)unit(.671,1.103+.324*(j+1),0,.626,.059,4.123,trim);
    const palette=[0x9b2c1e,pearl,0x507343,0xffb438,0x663f2c,0x5690a3,0xd3bd81,0xd56538];
    const books=st===3,ice=st===4;
    for(let row=0;row<2;row++)for(let j=0;j<20;j++){
      const at=-1.882+j*.198,y=1.263+row*.324,col=palette[(st+row*5+j*3)%8];
      if(books||st===9){
        const h=.171+.084*Math.cos(7*j+row);
        detail(.497,y-.13+h/2,at,.225,h,.18,col);
        detail(.376,y-.106+h/2,at,.016,.028,.15,pearl);
      }else{
        if(row===1||j<6){
          const x=edge+side*(d+.492),z=c-at-STATIONS[st].s;
          containers.push([x,PLAT_Y+y-.128,z,1,1,1,new THREE.Color(((st+row+Math.floor(j/4))%4)/4,0,0),0,Math.PI/2]);
        }else{
          detail(.51,y-.074,at,.159,.118,.146,col);
          detail(.51,y-.003,at,.176,.03,.16,pearl);
          detail(.424,y-.065,at,.015,.068,.082,accent);
        }
      }
    }
    // Glazed counter rail and merchandise selected for each part of the line.
    unit(.016,1.279,-.543,.294,.041,2.883,trim);
    for(let j=0;j<3;j++)unit(-.121,1.117,-1.966+j*1.421,.024,.332,.024,trim);
    for(let j=0;j<6;j++){
      const u=-1.737+j*.479;
      if(books){
        for(let t=0;t<3;t++)detail(.051,.998+t*.062,u,.282,.055,.353,palette[(j+t)%8]);
      }else if(ice||st===7||st===6){
        detail(.064,.999,u,.292,.046,.431,wood);
        for(let k=-1;k<=1;k++)rounded(.038,1.075,u+k*.129,.071,ice?.111:.06,.066,ice?[pearl,0xe7aaa1,0xfab84e,0xbdd797,0x6c3c29,0xefcf84][j]:st===7?0xcf9963:0x8fa759);
      }else{
        detail(.061,1.034,u,.265,.101,.392,st===2?0x763d2e:pearl);
        detail(.061,1.097,u,.279,.03,.402,palette[(j+st)%8]);
        detail(.061,1.112,u,.293,.025,.093,0xf1dfaa);
      }
      detail(-.142,.878,u,.015,.063,.133,pearl);
    }
    unit(.009,1.059,1.47,.276,.168,.463,dark);
    unit(.011,1.22,1.47,.063,.184,.391,0x474e4d,.119);
    detail(-.033,1.234,1.47,.011,.104,.316,0x91b9ad,.119);
    // A narrow foot shadow, brass price holders, and under-counter molding.
    unit(-.036,.152,0,.095,.027,4.472,trim);
    unit(.359,.016,0,1.243,.025,4.482,0x352e2a);
    for(let j=-5;j<=5;j++){
      detail(-.074,.499,j*.336,.028,.025,.025,gold);
      detail(-.074,.22,j*.336,.028,.025,.025,gold);
    }
    if(old){
      for(let j=-3;j<=3;j++){
        unit(-.312,2.2,.614*j,.028,.269,.582,accent);
        detail(-.332,2.092,.614*j,.015,.019,.566,pearl);
      }
      for(const s of [-1,1]){
        const u=s*1.971;
        lights.push([edge+side*(d-.342),PLAT_Y+1.805,c-u-STATIONS[st].s,.112,.201,.113,0xe24319,0,.74]);
        for(const h of [1.601,2.003])detail(-.342,h,u,.123,.034,.122,wood);
        detail(-.342,2.142,u,.016,.236,.012,dark);
      }
    }else{
      for(let j=0;j<13;j++){
        unit(-.582,2.19,(j-6)*.344,.587,.062,.342,j%2?accent:pearl,.271);
        unit(-.855,2.064,(j-6)*.344,.044,.124,.342,j%2?accent:pearl);
      }
    }
  }
  function batch(list,geo,mat,range){
    const m=IM(geo,mat,list.length,false,true);m.userData.range=range;
    list.forEach(([x,y,z,w,h,l,col,rz,ry],i)=>{
      dummy.position.set(x,y,z);dummy.rotation.set(0,ry,rz,'YXZ');
      dummy.scale.set(w,h,l);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
      m.setColorAt(i,typeof col==='number'?C(col):col);
    });
  }
  // A single lathed mesh for all 260 drink bottles, including the cap.
  const bottle=new THREE.LatheGeometry([[0,0],[.052,0],[.063,.011],[.063,.162],[.057,.185],
    [.031,.211],[.031,.224],[.035,.227],[.035,.245],[0,.245]].map(p=>new THREE.Vector2(...p)),10);
  const label=ctex(512,128,(g,w,h)=>{
    for(let j=0;j<4;j++){
      g.save();g.translate(j*128,0);
      g.fillStyle=['#8e441d','#95b667','#653521','#93b8c5'][j];g.fillRect(0,0,128,128);
      for(const y of [2,9,76,118]){g.fillStyle='#f8e6cc';g.fillRect(0,y,128,4);}
      g.fillStyle='#ffe8be';g.fillRect(0,80,128,31);
      g.fillStyle='#30251d';g.font='bold 24px '+FONT_JP;g.textAlign='center';
      for(const x of [16,47,80,111])g.fillText(['紅','茶','珈','水'][j],x,104);
      g.restore();
    }
  });
  const bottles=lam(0xffffff,{map:label});
  bottles.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvUv.x=instanceColor.r+.005+.24*vUv.x;')
      .replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
  };
  batch(containers,bottle,bottles,Q_LOW?37:62);
  batch(flowers,new THREE.PlaneGeometry(),SHOP_GARDEN.petals,Q_LOW?52:91);

  batch(lights,new THREE.SphereGeometry(1,12,9),SHOP_GARDEN.paper,94);
  const counter=FINISH.surface(lam(0xffffff),'mixed',[0x734428,0xb78552,0x97623d],[dark,0xb3bec0,gold]);
  batch(cases,new THREE.BoxGeometry(),counter,Q_LOW?98:166);
  batch(details,new THREE.BoxGeometry(),counter,Q_LOW?46:82);
  batch(rounds,new THREE.SphereGeometry(1,7,5),lam(0xffffff),Q_LOW?52:97);
  batch(signs,new THREE.PlaneGeometry(),material,Q_LOW?99:168);
})();
