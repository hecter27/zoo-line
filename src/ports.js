// Park shared vehicles on a marked apron behind the footway. Both models
// use one baked mesh per vehicle type, only streamed at short distances.
const PORTS=(()=>{
  const {piece,lot,directory,blocks,posts,batch}=ADDRESSES;
  const {label,vertical}=MACHI;
  const mint=0x15c7aa,teal=0x117363,dark=0x222c31,rubber=0x171c20,steel=0x848e90,white=0xeff6ee;
  const portList=[],bikes=[],kicks=[];
  function vehicle(bike){
    const g=new THREE.Group(),up=new THREE.Vector3(0,1,0);
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);
    function add(geo,c,x,y,z){
      const m=new THREE.Mesh(geo,lam(c));
      m.position.set(x,y,z);g.add(m);return m;
    }
    function cube(x,y,z,w,h,d,c){return add(new THREE.BoxGeometry(w,h,d),c,x,y,z);}
    function bar(x,y,z,X,Y,Z,r,c){
      const d=V(X-x,Y-y,Z-z);
      add(new THREE.CylinderGeometry(r,r,d.length(),6,1,true),c,(x+X)/2,(y+Y)/2,(z+Z)/2)
        .quaternion.setFromUnitVectors(up,d.normalize());
    }
    const r=bike?.222:.108,a=bike?.488:.426,h=bike?1.014:1.176;
    for(const x of [-a,a]){
      const t=bike?.027:.031;
      add(new THREE.TorusGeometry(r-t,t,5,bike?18:12),rubber,x,r,0);
      add(new THREE.TorusGeometry(r-2*t,.009,4,16),steel,x,r,0);
      bar(x,r,-.043,x,r,.043,bike?.038:.057,dark);
      if(bike){
        for(let i=0;i<6;i++){
          const dx=.164*Math.cos(i*Math.PI/6),dy=.164*Math.sin(i*Math.PI/6);
          bar(x+dx,r+dy,0,x-dx,r-dy,0,.004,steel);
        }
      }
    }
    const stem=a-.115;
    for(const sd of [-1,1]){
      const z=sd*.042;
      bar(a,r,z,a-.053,r*2.15,z,.016,dark);
      bar(stem,h,.14*sd,stem,h,.296*sd,.021,rubber);
      if(bike){
        bar(-a,r,z,-.159,.56,z,.014,mint);
        bar(-a,r,z,-.025,.252,z,.014,teal);
        // Basket, with open sides and a solid base.
        cube(.568,.711,.129*sd,.307,.156,.013,dark);
        bar(.414,.827,.133*sd,.724,.827,.133*sd,.011,dark);
        for(const x of [.422,.552,.712])bar(x,.712,.13*sd,x,.83,.13*sd,.009,dark);
      }
    }
    bar(stem,h,-.174,stem,h,.174,.016,dark);
    bar(a-.053,r*2.1,0,stem,h,0,.028,mint);
    bar(stem,h-.119,0,stem,h,0,.031,dark);
    cube(stem-.036,h+.031,0,.118,.025,.09,dark).rotation.z=.37;
    cube(stem-.041,h+.043,0,.093,.014,.075,steel).rotation.z=.37;
    cube(stem,h-.007,-.114,.054,.062,.031,dark);
    if(bike){
      bar(-.181,.744,0,-.014,.231,0,.03,dark);
      bar(-.144,.621,0,-.014,.231,0,.042,mint);
      bar(-.033,.241,0,.196,.291,0,.042,mint);
      bar(.196,.291,0,.421,.641,0,.044,mint);
      cube(-.18,.394,0,.105,.312,.106,dark).rotation.z=.301;
      cube(-.194,.766,0,.223,.067,.154,rubber);
      cube(-.485,.361,0,.328,.154,.117,teal);
      cube(-.485,.439,0,.327,.018,.12,mint);
      cube(-.652,.407,0,.023,.043,.101,0xd5341f);
      bar(-.025,.24,-.121,-.025,.24,.121,.027,dark);
      for(const e of [-1,1]){
        bar(-.025,.24,.098*e,.073*e-.025,.24-.069*e,.098*e,.013,steel);
        cube(.073*e-.025,.24-.069*e,.129*e,.058,.022,.079,dark);
      }
      cube(.565,.628,0,.311,.026,.279,dark);
      cube(.719,.698,0,.012,.143,.272,dark);
      cube(.722,.782,0,.014,.044,.267,mint);
      cube(.573,.56,0,.071,.06,.093,white);
    }else{
      cube(-.056,.121,0,.806,.082,.17,mint);
      cube(-.056,.165,0,.782,.025,.172,dark);
      bar(.253,.119,0,a-.056,.277,0,.041,dark);
      cube(-.414,.226,0,.219,.035,.107,dark);
      cube(-.517,.19,0,.029,.056,.138,0xc12c24);
      cube(-.539,.136,0,.018,.086,.163,white).rotation.z=.28;
      bar(stem+.011,h-.12,0,stem+.09,h-.12,0,.041,dark);
      cube(stem+.095,h-.12,0,.012,.057,.069,white);
      cube(stem,h+.029,.193,.069,.042,.067,mint);
      cube(stem+.036,.622,0,.068,.267,.078,teal).rotation.z=.061;
    }
    bar(-.161,bike?.242:.118,0,-.212,.005,.132,.011,dark);
    return bakeGroup(g);
  }
  const word=[1574,1892,474,156];
  for(const [i,st] of STATIONS.entries()){
    const b=lot(st.s-58,ROADS[1]+6.524,1),n=[7,6,6,7,5,4,4,5,5,4][i],pitch=.856,len=n*pitch;
    b.bikes=0;b.kicks=0;b.bays=n;b.parked=[];
    portList.push(b);
    piece(b,0,.096,0,2.298,.174,len+.427,0xa1a8a5);
    piece(b,0,.175,0,2.187,.025,len+.29,0x515b59);
    piece(b,.922,.19,0,.173,.012,len+.07,mint);
    piece(b,-.874,.19,0,.05,.012,len,white);
    for(let j=0;j<=n;j++){
      const z=(j-n/2)*pitch;
      piece(b,-.018,.19,z,1.805,.012,.043,white);
      if(j===n)break;
      const oz=z+pitch*.5;
      piece(b,-.785,.239,oz,.128,.108,.438,teal);
      if(j===(i+1)%n||(n===7&&j===5))continue;
      const bike=j===0||(i+j)%3===1,arr=bike?bikes:kicks;
      const ang=.19+.037*(j%3),u=lot(b.s-oz,b.lat,1,ang);
      b[bike?'bikes':'kicks']++;
      arr.push(u);b.parked.push(u);
      if(bike)for(const d of [-1,1])directory.put(u,.485,.557,d*.062,.312,.105,word,d<0?Math.PI:0);
      else for(const d of [-1,1])directory.put(u,-.348,.814,d*.041,.235,.071,word,d<0?Math.PI:0,Math.PI*.48);
    }
    for(const e of [-1,1]){
      const z=e*(len/2+.071);
      for(const x of [-.999,.824]){
        piece(b,x,.555,z,.042,.761,.042,steel,posts);
        piece(b,x,.826,z,.043,.1,.043,mint,posts);
      }
      piece(b,-.088,.935,z,1.922,.063,.063,steel);
      piece(b,-.999,1.33,.719*e,.038,2.29,.038,steel,posts);
    }
    piece(b,-.998,.834,0,.071,.065,len+.147,steel);
    piece(b,-.958,2.004,0,.077,.92,1.876,dark);
    directory.put(b,-.913,2.004,0,1.833,.876,[1574,1664,474,224]);
    piece(b,-.956,1.292,0,.061,.471,.69,steel);
    directory.put(b,-.92,1.292,0,.665,.438,[1856,128*i,192,128]);
  }
  for(const list of [bikes,kicks]){
    const mesh=IM(vehicle(list===bikes),FINISH.surface(new THREE.MeshLambertMaterial({vertexColors:true}),'chrome'),list.length,false,true);
    mesh.userData.range=Q_LOW?68:105;
    list.forEach((u,i)=>placeL(mesh,i,u.s,u.lat,.194,u.rot,0,0,0));
  }
  // A single left-lane stop bar and an upright sign at each approach.
  const stopTex=ctex(256,240,g=>{
    function triangle(x,y,w,c){
      g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w/2,y+w*.868);g.closePath();g.fill();
    }
    triangle(2,9,252,'#f9f8ef');triangle(13,15,230,'#b91313');
    label(g,'止まれ',128,61,44,152,'#fff');label(g,'STOP',128,105,33,95,'#fff','Arial');
  });
  const paint=ctex(128,384,g=>vertical(g,'止まれ',64,5,374,121,'#f6f2e9',FONT_JP));
  const count=ALLX.length*2;
  const face=IM(new THREE.PlaneGeometry(.865,.811),lam(white,{map:stopTex,alphaTest:.6}),count,false,true);
  const marking=IM(new THREE.PlaneGeometry(1.015,3.025).rotateX(-Math.PI/2),lam(white,{map:paint,alphaTest:.47}),count,false,true);
  face.userData.range=Q_LOW?123:208;marking.userData.range=Q_LOW?68:119;
  // The crossing deck sits at rail height. Close the exposed sides.
  for(const s of ALLX)piece(lot(s,0,1),-(.5+RS/2),.253,0,33+RS,.497,5.986,0x616361);
  let k=0;
  for(const s of ALLX)for(const d of [-1,1]){
    const b=lot(s,0,1),x=d>0?-5.6:18.1;
    // Waiting apron and tactile strip just outside the vehicle lane.
    piece(b,-x+d*2.445,.324,-3.931*d,7.92,.648,1.87,0x858886);
    piece(b,-x-.131*d,.651,-4.078*d,.529,.012,1.316,0xe2b844);
    piece(b,-x+d*2.445,.646,-4.81*d,7.92,.111,.137,0xb9bbb2);
    piece(b,-x,.601,-1.5*d,.276,.012,2.837,white);
    piece(b,-x,1.444,-3.311*d,.039,2.922,.039,white,posts);
    placeL(face,k,s,x-.049*d,0,-d*Math.PI/2,-3.311,2.813,0);
    placeL(marking,k,s,x-d*2.13,0,-d*Math.PI/2,-1.5,.617,0);
    k++;
  }
  directory.flush(Q_LOW?159:245);
  // Streetname posts, pedestrian signals and bike docks share the same
  // stream. Leave the enamel sign faces and road markings untouched.
  const fittings=FINISH.surface(lam(0xffffff),'mixed',[0x44271b,0x683d25,0x52412f],
    [steel,0x727979,0x495152,0x666a69,0x919590,0x323838]);
  batch(blocks,new THREE.BoxGeometry(),fittings,Q_LOW?164:250);
  batch(posts,new THREE.CylinderGeometry(1,1,1,8),fittings,Q_LOW?132:216);
  return portList;
})();
