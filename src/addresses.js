// Street names are local to the fictional Kankai Line. Commercial and
// municipal signs share a street plan, independent of the menu language.
const ADDRESSES=(()=>{
  const {town,roads,box,label,disc,stroke,vertical,sheet}=MACHI;
  const districts=[],blocks=[],posts=[],facilities=[],markers=[];
  const navy='#174272',ivory='#fffdf4',white='#ffffff',red='#bc3526';
  const steel=0x727979,back=0x495152,cream=0xe2e4db;
  const tenant=[
    ['みどり薬局','#107154','薬'],['佐藤歯科','#147e97','歯'],['個別指導青葉塾','#294e85','塾'],
    ['山本眼科','#2e7082','眼'],['つばさ不動産','#194277','住'],['なごみ整骨院','#7b482c','院'],
    ['さくら内科','#894769','医'],['ひかり信用金庫','#215b45','信']
  ];
  const ads=[
    ['海風サイダー','海のまちで生まれた地サイダー。','#175b93','泡'],
    ['環海信用金庫','このまちと、これからも。','#276650','信'],
    ['丸浜水産','朝市直送　鮮魚・干物','#143966','魚'],
    ['星川百貨店','星川駅東口　徒歩二分','#932c37','星'],
    ['青葉不動産','賃貸・売買・ご相談','#1d587b','家'],
    ['杜坂製茶','香り豊かな山のお茶','#3b633c','茶'],
    ['湯ノ花温泉','日帰り入浴もどうぞ','#77342a','湯'],
    ['燈野観光協会','海と灯台のまち　燈野へ','#2d556b','灯']
  ];
  const plaza=[
    ['あおばストア','朝６時開店','#1c6347','#eb9537'],['なぎさマート','24時間営業','#006f75','#edb44d'],
    ['港の売店','お弁当・お茶','#173967','#c7442a'],['星川ストア','24時間営業','#9b3326','#ebc04d'],
    ['なぎさマート','24時間営業','#006f75','#edb44d'],['稲穂商店','食料品・日用品','#614027','#a69a46'],
    ['やまびこ商店','お弁当・飲み物','#284531','#c8ac5d'],['湯ノ花売店','お土産・銘菓','#732d1c','#d89956'],
    ['こはんマート','朝６時開店','#335b78','#32a2a7'],['岬の売店','お土産・飲み物','#16487a','#d77151']
  ];
  const directory=sheet(2048,2048,g=>{
    for(const [i,st] of STATIONS.entries()){
      const [name,rom]=roads[i],[shop,hours,brand,stripe]=plaza[i];
      g.save();g.translate(0,128*i);
      // Enamel street-name plate, intersection name, and the store fascia.
      for(const [x,jp,en,c,f] of [[0,name,rom,navy,white],[512,st.name+'駅前',st.rom+' Sta.',ivory,'#1c4884']]){
        box(g,x,0,512,128,f);box(g,x+4,4,504,120,c);
        box(g,x+8,8,496,112,f);box(g,x+11,11,490,106,c);
        label(g,jp,x+256,50,59,446,f);label(g,en,x+256,97,27,451,f,'Arial',600);
        for(const u of [19,493])disc(g,x+u,65,3,'#878d91');
      }
      box(g,1024,0,512,128,ivory);
      for(const y of [0,112]){
        box(g,1024,y,512,16,brand);box(g,1024,y+6,512,5,stripe);
      }
      box(g,1045,29,68,68,brand);
      if(![1,4].includes(i))label(g,shop[0],1079,63,46,57,ivory,MINCHO);
      else for(let j=0;j<3;j++)stroke(g,ivory,4,1053,50+j*13,1065,45+j*13,1078,50+j*13,1091,45+j*13,1104,50+j*13);
      label(g,shop,1259,63,53,264,brand,i>=5&&i!==8?MINCHO:FONT_JP);
      label(g,st.name+'駅前店',1458,46,21,128,'#202f32');
      label(g,hours,1458,80,19,136,red);
      // Green plate outside local houses, distinct from the blue road name.
      box(g,1536,0,320,128,white);box(g,1541,5,310,118,'#176058');
      label(g,st.name+'一丁目',1696,40,41,285,white);
      label(g,st.rom+'  1-chome',1696,91,26,290,white,'Arial',500);
      box(g,1856,0,192,128,ivory);
      label(g,'駐輪場',1952,42,37,177,navy);
      label(g,st.name+'駅前',1952,90,27,177,'#234342');
      g.restore();
    }
    for(const [i,[jp,tag,col,crest]] of ads.entries()){
      g.save();g.translate((i%4)*512,1280+(i>>2)*190);
      box(g,0,0,512,190,col);box(g,0,134,512,56,ivory);
      disc(g,65,68,47,ivory);disc(g,65,68,42,col);
      label(g,crest,65,67,61,79,ivory,MINCHO);
      label(g,jp,307,67,70,353,ivory,i%2?FONT_JP:MINCHO);
      label(g,tag,256,161,28,459,col);
      for(let j=0;j<10;j++)box(g,51*j,0,1,190,'#00000028');
      g.restore();
    }
    for(const [i,[name,col,mark]] of tenant.entries()){
      const x=i*104;
      box(g,x,1664,104,384,white);box(g,x+4,1668,96,376,col);
      box(g,x+8,1672,88,284,ivory);
      vertical(g,name,x+52,1678,270,66,col,FONT_JP);
      label(g,mark,x+52,2001,57,84,white);
    }
    // A lit shelf with a door frame, posters and a safe band on the glass.
    g.save();g.translate(836,1664);
    box(g,0,0,732,384,'#343839');
    for(let j=0;j<6;j++){
      const x=122*j+6;
      box(g,x,6,110,371,'#dadad0');box(g,x+2,10,106,361,'#516262');
      box(g,x+8,24,96,10,'#fffde6');
      for(let l=0;l<4;l++){
        const y=121+l*53;
        for(let n=0;n<8;n++){
          const h=19+((n+j+l)*7)%17;
          box(g,x+6+12*n,y-h,11,h,['#c88d3c','#c25439','#f6e8bd','#879c7b','#32657c'][(j+n+l)%5]);
          box(g,x+7+12*n,y-h+4,8,6,ivory);
        }
        box(g,x+4,y,101,7,'#c6c0a5');
      }
      box(g,x+3,10,105,360,'#94c7d138');box(g,x,201,110,12,'#006a66');
      if(j===2||j===3){
        box(g,x,201,110,26,'#f1efe3');label(g,'自動ドア',x+54,214,17,84,'#235851');
        box(g,x+9,282,92,74,'#253239c5');
      }else{
        const c=j%2?'#204d67':'#ae3027';
        box(g,x+18,63,74,92,c);
        label(g,['お弁当','新発売','','','お茶','冷たい'][j],x+55,89,21,67,white);
        label(g,['おにぎり','甘味','','','特売','飲み物'][j],x+55,123,18,66,'#fff0a7');
      }
      g.beginPath();g.moveTo(x+4,245);g.lineTo(x+60,12);g.lineTo(x+92,12);g.lineTo(x+6,357);g.fillStyle='#ffffff21';g.fill();
    }
    g.restore();
    // Port signs use ordinary type. They do not imply a live rental service.
    box(g,1574,1664,474,224,'#f9fffc');box(g,1574,1664,474,19,'#1ac2a7');
    label(g,'LUUP',1811,1742,96,418,'#162b2b','Arial',900);
    label(g,'シェアサイクル・電動キックボード',1811,1818,25,440,'#223b38');
    label(g,'ポート内に返却してください',1811,1860,24,421,'#007759');
    box(g,1574,1892,474,156,'#13423f');label(g,'LUUP',1811,1967,122,445,'#f0fffd','Arial',900);
  },.42,Q_LOW?.75:1);
  function lot(s,lat,side,rot=0,hw=0){return {s,lat,side,rot,hw};}
  function piece(b,x,y,z,w,h,d,color,queue=blocks){
    queue.push([b.s,b.lat,0,b.rot,-b.side*(b.hw+x),y,z,w,h,d,0,0,color]);
  }
  function batch(list,geo,mat,range){
    if(!list.length)return;
    const m=IM(geo,mat,list.length,false,true);m.userData.range=range;
    list.forEach((args,i)=>{m.setColorAt(i,C(args.pop()));placeL(m,i,...args);});
  }
  function twoSides(b,x,y,z,w,h,rect){
    piece(b,x,y,z,w+.062,h+.058,.096,back);
    for(const r of [-1,1])directory.put(b,x,y,z+r*.052,w,h,rect,r<0?Math.PI:0);
  }
  const clear=s=>!THEME.zoneAt(s)&&!inSea(s)&&!inRiver(s)&&!nearXing(s);
  function roadMarker(s,i,side,station){
    const b=lot(s,ROADS[side<0?0:1]+side*5.05,side);
    // The white plaque faces traffic. The blue street address can also
    // be read from the side window of the train.
    piece(b,0,2.479,0,.063,4.72,.063,steel,posts);
    piece(b,0,1.148,0,.077,2.022,.077,back,posts);
    piece(b,.013,3.63,0,.085,.654,2.43,steel);
    directory.put(b,.064,3.63,0,2.385,.605,[0,128*i,512,128]);
    if(station){
      piece(b,1.48,4.842,0,3.128,.075,.076,steel);
      twoSides(b,1.689,4.435,0,2.534,.637,[512,128*i,512,128]);
    }else{
      piece(b,0,4.31,0,.077,.884,.079,steel);
      twoSides(b,.92,4.339,0,1.818,.451,[0,128*i,512,128]);
    }
    piece(b,.051,1.93,0,.065,.249,.566,back);
    directory.put(b,.086,1.93,0,.556,.237,[1536,128*i,320,128]);
    markers.push({s,i,side,station});
  }
  for(const [i,st] of STATIONS.entries()){
    roadMarker(st.s-19,i,1,true);
    roadMarker(st.s+44,i,-1,true);
    // One recessed shop on the station square. The three glowing panes
    // and concrete plinth replace the old freestanding flat sign.
    const b=lot(st.s+14,ROADS[1]+6.11,1);
    const [name,,brand,stripe]=plaza[i],accent=parseInt(brand.slice(1),16);
    b.name=name;facilities.push(b);
    piece(b,-2.45,1.973,0,5,3.666,9.211,0xe9e5d7);
    piece(b,-.962,.132,0,4.41,.076,9.57,0xbcbab0);
    piece(b,-1.89,3.9,0,6.391,.212,9.53,back);
    piece(b,.19,3.182,0,.318,1.037,9.363,cream);
    directory.put(b,.356,3.211,0,9.303,.975,[1024,128*i,512,128]);
    directory.put(b,.064,1.44,0,8.774,2.495,[836,1664,732,384]);
    for(let n=-3;n<=3;n++)piece(b,.108,1.44,1.46*n,.123,2.538,.061,steel);
    for(const z of [-4.46,4.46]){
      piece(b,.072,1.475,z,.361,2.597,.201,back);
      piece(b,.809,.464,z,.09,.632,.09,0xc3a95e,posts);
    }
    piece(b,.63,2.717,0,.815,.074,9.079,0xe5e0cf);
    piece(b,.97,2.708,0,.218,.098,9.294,accent);
    // Wrap the fascia around the corner. Recessed service door, compressor
    // grille and skirting keep the end wall legible in the driving view.
    for(const sd of [-1,1]){
      piece(b,-2.385,3.201,sd*4.632,5.174,1.026,.09,cream);
      directory.put(b,-2.385,3.201,sd*4.683,5.148,.98,[1024,128*i,512,128],sd>0?0:Math.PI);
      piece(b,-2.45,.334,sd*4.618,5.002,.376,.103,back);
      piece(b,-3.59,1.318,sd*4.655,1.173,2.373,.113,back);
      piece(b,-3.59,1.318,sd*4.722,1.038,2.226,.038,0x898681);
      piece(b,-3.59,1.815,sd*4.748,.849,.536,.048,0x3b4346);
      piece(b,-3.214,1.102,sd*4.77,.183,.036,.074,cream);
      for(let n=0;n<12;n++)piece(b,-1.61,1.423+.065*n,sd*4.637,1.86,.033,.086,steel);
      piece(b,-.088,1.43,sd*4.674,.08,2.6,.092,steel);
      piece(b,-1.22,.461,sd*4.874,1.082,.747,.467,cream);
      for(let n=0;n<6;n++)piece(b,-1.22,.238+.089*n,sd*5.123,.89,.038,.04,back);
      piece(b,.203,.684,sd*3.648,.159,1.008,1.137,accent);
      piece(b,.294,.875,sd*3.648,.034,.074,1.128,parseInt(stripe.slice(1),16));
    }
    piece(b,.42,.155,0,.724,.042,2.82,back);
  }
  // One street-name repeater per neighbourhood block, with clearances
  // for pedestrian crossings, station entrances, and bridge piers.
  for(let s=217,n=0;s<STATIONS[9].s;s+=238,n++){
    const side=n%2?1:-1;
    if(!clear(s)||nearStation(s)<159||nearBridge(s)||XW.some(w=>Math.abs(w.s-s)<6)||
      FLYOVERS.some(z=>side<0&&Math.abs(z-15-s)<3))continue;
    roadMarker(s,town(s),side,false);
  }
  // Offices have their own narrow light boxes, above the ground floor.
  for(const list of bldPlan)for(const b of list){
    if(!b.front||b.style!==1||!clear(b.s)||b.c>.34)continue;
    const t=(town(b.s)*3+Math.floor(b.c*37))%tenant.length,z=b.dd*.411;
    for(const y of [3.967,5.74])piece(b,1.02,y,z,1.741,.067,.063,steel);
    twoSides(b,1.507,4.838,z,.658,2.345,[104*t,1664,104,384]);
  }
  for(const [j,b] of billboards.entries()){
    if(!clear(b.s))continue;
    const n=(town(b.s)+j)%ads.length,at=lot(b.s,b.lat,b.side,b.rs-rotY(b.s));
    for(const z of [-3,0,3])piece(at,0,b.y+1.8,z,.096,3.58,.083,steel);
    piece(at,0,b.y+3.4,0,.194,3.375,9.09,back);
    directory.put(at,.102,b.y+3.4,0,8.98,3.292,[n%4*512,1280+(n>>2)*190,512,190]);
  }
  // A traditional wooden nameboard and a matching hanging flag for the
  // actual trade of each machiya. Vary names by block along the valley.
  const innNames=[
    ['御菓子司','藤乃屋'],['手打ちそば','山あい庵'],['温泉饅頭','松月堂'],['湯宿','かえで荘'],
    ['甘味処','花むら'],['郷土料理','炉ばたや'],['おみやげ','木の実堂'],['地酒','宮本酒店'],
    ['和菓子','小春堂'],['茶房','木もれ日'],['焼き団子','福よし'],['温泉旅館','山水亭'],
    ['せんべい','亀乃家'],['竹細工','竹の里'],['名物ようかん','水月堂'],['そば処','ささや'],
    ['川魚佃煮','たき川'],['足湯処','ゆらり'],['栗まんじゅう','丸屋'],['湯宿','渓谷の宿'],
    ['手焼おかき','七福堂'],['郷土玩具','こけし屋'],['温泉まんじゅう','桜月堂'],['喫茶室','ことり']
  ];
  const wood=sheet(1536,1280,g=>{
    innNames.forEach(([category,name],i)=>{
      g.save();g.translate(i%3*512,Math.floor(i/3)*128);
      const dark=i%3!==2,fg=dark?'#ffebbc':'#35201a',bg=dark?['#332016','#372421','#593427','#472c1a'][i%4]:'#d8a662';
      box(g,0,0,512,128,bg);
      for(let j=0;j<132;j++)box(g,j*109%429,j*19%127,18+j%117,1,j%3?'#10090725':'#ffdeae26');
      for(const y of [5,122])box(g,5,y,416,1.5,fg);
      label(g,category,211,27,26,291,fg);
      label(g,[...name].join(' '),211,81,68,346,fg,MINCHO);
      box(g,378,54,31,54,'#b32817');vertical(g,'湯印',394,58,44,23,'#fff4d2');
      box(g,428,0,84,128,['#982e1f','#24334c','#375539'][i%3]);
      vertical(g,category,470,6,116,41,ivory);
      g.restore();
    });
    // In the same atlas, bake small window displays corresponding to the
    // store above. Reflections, the valance and the muntins sit in front.
    for(let kind=0;kind<6;kind++){
      g.save();g.translate(kind*256,1024);
      const light=g.createLinearGradient(0,0,0,256);
      light.addColorStop(0,'#4a2a19');light.addColorStop(.36,'#d9a165');light.addColorStop(1,'#6e3c22');
      box(g,0,0,256,256,light);
      if(kind===0||kind===3){
        // Shoji and a silhouette behind the frosted glass of the ryokan.
        for(let j=0;j<6;j++)box(g,0,19+j*34,256,3,'#774321aa');
        for(const x of [48,126,204])box(g,x,0,3,256,'#74402199');
        if(kind===0){
          for(let n=0;n<15;n++){
            const x=32+n*5,y=67+47*Math.sin(n*7.6);
            stroke(g,'#422e20',2,46,187,x,y);
            disc(g,x,y,6,'#304125');disc(g,x+4,y+5,5,'#304125');
          }
          box(g,30,178,53,47,'#433329');
          box(g,108,195,158,12,'#613421');
          box(g,159,152,13,44,'#27160a');box(g,134,116,63,47,'#ffe4a7');
        }else{
          for(let i=0;i<5;i++){
            const x=i*46+23;
            box(g,x,14,34,94,'#fff1d0');
            vertical(g,['ざるそば','天ぷら','お茶','山菜','甘酒'][i],x+17,20,80,21,'#432616');
          }
          box(g,0,207,256,15,'#391b0d');
          for(const x of [10,91,174]){
            disc(g,x+30,165,30,'#292223');box(g,x,151,60,12,'#b13922');
            box(g,x+11,195,45,6,'#331d0f');box(g,x,204,65,3,'#f9dec0');
          }
        }
      }else{
        for(const y of [87,155,223]){
          for(let j=0;j<6;j++){
            const x=13+39*j,c=['#a04423','#24523a','#843932','#ecbf6c','#344056'][(j+y+kind)%5];
            if(kind===1){
              box(g,x+3,y-43,22,43,c);box(g,x+8,y-56,12,16,c);box(g,x+8,y-58,12,4,'#c5ac5b');
              box(g,x+4,y-36,20,31,'#f3dcb1');label(g,'酒',x+14,y-21,17,17,'#332012',MINCHO);
            }else if(kind===2){
              for(const r of [18,37]){
                box(g,x,y-r,34,16,c);box(g,x+11,y-r,8,16,ivory);box(g,x+2,y-r,30,2,'#30110277');
              }
              for(const b of [7,15,23])disc(g,x+b,y-41,5,'#f5deb6');
            }else if(kind===4){
              box(g,x+4,y-35,22,35,c);disc(g,x+15,y-43,15,'#e9bd82');
              for(const u of [10,19])disc(g,x+u,y-43,2,'#312220');
              box(g,x+4,y-31,22,5,'#efe2ce');
            }else{
              box(g,x,y-33,31,32,c);box(g,x+4,y-56,23,23,'#dbcba4');
              box(g,x+9,y-53,13,40,'#fff8cf');label(g,'鮎',x+16,y-34,11,12,'#301d0f');
            }
          }
          box(g,0,y,256,9,'#412113');box(g,0,y,256,2,'#fed585');
        }
      }
      for(const x of [58,194]){
        const flare=g.createRadialGradient(x,22,2,x,22,81);
        flare.addColorStop(0,'#fff3bf');flare.addColorStop(1,'#ffc66700');
        box(g,x-59,0,120,108,flare);box(g,x-26,5,52,7,'#fffbcc');
      }
      for(let i=0;i<4;i++){
        const x=i*63;
        box(g,x,0,5,256,'#351e14');box(g,x+5,0,2,256,'#85562e');
        stroke(g,'#f1fcff1f',12,x,0,x+59,228);
      }
      box(g,0,235,256,21,'#372117');g.restore();
    }
  },.32,Q_LOW?.75:1);
  const index=[0,0],display=[2,3,2,0,2,3,4,1,2,3,2,0,2,4,2,3,5,0,2,0,2,4,2,3];
  for(const [j,[s,x,w]] of THEME.machiya.entries()){
    const sd=Math.sign(x),b=lot(s,x,sd,0,w*.5),side=+(sd>0);
    const k=(index[side]++*5+side*11)%innNames.length,tx=k%3*512,y=Math.floor(k/3)*128;
    for(const sign of [-1,1]){
      const win=lot(s+sign*2.77,x,sd,0,w*.5);
      wood.put(win,.246,1.41,0,1.77,1.89,[display[k]*256,1024,256,256]);
    }
    const h=4.256;
    piece(b,1.167,h,0,.153,1.112,4.241,0x44271b);
    wood.put(b,1.251,h,0,4.138,1.029,[tx,y,424,128]);
    for(const z of [-1.953,1.953])piece(b,.696,h,z,1.189,1.227,.103,0x683d25);
    if(j%3===2){
      piece(b,1.478,1.45,3.583,.037,2.734,.041,0x52412f);
      piece(b,1.478,2.788,3.25,.038,.046,.728,0x52412f);
      wood.put(b,1.492,1.851,3.246,.605,1.78,[tx+428,y,84,128]);
    }
    districts.push({s,x,side:sd,name:innNames[k][1],kind:innNames[k][0]});
  }
  wood.flush(Q_LOW?116:201);
  return {directory,lot,piece,twoSides,batch,blocks,posts,districts,markers,facilities};
})();
