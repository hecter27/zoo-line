// Platform joinery and safety markings. Static additions are instanced in
// world coordinates. All signs face a waiting passenger on the left platform.
(()=>{
  let seed=540119;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const steel=0x747d7f,black=0x293439,ivory=0xdddacf,oak=0xaf7647;
  const blocks=[],screws=[],chairs=[],floor=[],markers=[],icons=[];
  function write(list,geo,mat,far){
    const o=IM(geo,mat,list.length,false,true);o.userData.range=far;
    list.forEach(([x,y,z,w,h,d,c,rx,ry,rz],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
      dummy.rotation.set(rx||0,ry||0,rz||0,'YXZ');dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
      o.setColorAt(i,C(c));
    });return o;
  }
  function grain(g,w,h,n){
    for(let i=0;i<n;i++){
      g.fillStyle=i%2?'#ffffff24':'#2d271f19';g.fillRect(rnd()*w,rnd()*h,2+rnd()*9,1.2);
    }
  }
  function rivet(g,x,y){
    for(const [r,c] of [[6,'#1b2223'],[4,'#9c9f97']]){
      g.beginPath();g.arc(x,y,r,0,6.29);g.fillStyle=c;g.fill();
    }
    g.fillStyle='#373936';g.fillRect(x-3,y-1,6,2);
  }
  // Black gasket, service hatches, drainage slots, rubber kick strip.
  const casing=ctex(512,256,(g,w,h)=>{
    const wash=g.createLinearGradient(0,0,0,h);
    ['#888f90','#e4e0d3','#cccac6','#f0eee9','#a7a6a0'].forEach((c,i)=>wash.addColorStop(i*.25,c));
    g.fillStyle=wash;g.fillRect(0,0,w,h);grain(g,w,h,1300);
    g.strokeStyle='#786f62';g.lineWidth=2;g.strokeRect(8,71,494,151);
    for(let x=0;x<2;x++){
      g.fillStyle='#484e4f';g.fillRect(507*x,0,4,h);
      for(const y of [16,83,210])rivet(g,19+473*x,y);
    }
    for(let i=0;i<7;i++){
      g.fillStyle='#353b3a';g.fillRect(356,133+9*i,108,4);
      g.fillStyle='#fbf5db';g.fillRect(356,137+9*i,108,2);
    }
    g.fillStyle='#323c40';g.fillRect(0,236,w,20);g.fillRect(83,187,99,18);
    g.fillStyle='#efe9d9';g.font='bold 12px monospace';g.fillText('HH   PSD-08',92,201);
    g.fillStyle='#ccd0ca';g.fillRect(220,101,58,29);
    g.fillStyle='#343b40';g.fillRect(224,104,50,17);
  },true);
  hdBody.material=lam(0xffffff,{map:casing});
  hdBody.material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vUv.x*=max(1.,floor(length(instanceMatrix[2].xyz)/1.55+.5));`);
  };
  hdTop.material=FINISH.surface(phong(0x707b7c,0xc5c6ba,67));
  FINISH.surface(hdBody.material,'paint');
  hdGlass.material=phong(0xffffff,0x889bac,71,{map:ctex(256,128,(g,w,h)=>{
    g.fillStyle='#263236';g.fillRect(0,0,w,h);
    const glass=g.createLinearGradient(0,0,60,h);glass.addColorStop(0,'#3b535c');glass.addColorStop(1,'#9dafb5');
    g.fillStyle=glass;g.fillRect(6,6,244,116);g.fillStyle='#f1f8ff39';
    for(const x of [40,86,190]){g.beginPath();g.moveTo(x,6);g.lineTo(x+20,6);g.lineTo(x+65,122);g.lineTo(x+45,122);g.fill();}
    for(let i=0;i<19;i++)g.fillRect(13+13*i,87,6,5);
    g.fillStyle='#f2c74a';g.fillRect(5,4,247,5);
  })});
  hdGate.material=lam(0xffffff,{map:ctex(256,256,(g,w,h)=>{
    g.fillStyle='#d6d9d5';g.fillRect(0,0,w,h);grain(g,w,h,1120);
    g.fillStyle='#435358';g.fillRect(0,0,8,h);g.fillRect(w-8,0,8,h);g.fillRect(0,226,256,30);
    g.fillStyle='#188771';g.fillRect(8,155,240,24);
    for(const x of [21,235])for(const y of [18,207])rivet(g,x,y);
  })});
  const strip=ctex(512,64,(g,w,h)=>{
    g.fillStyle='#3a4041';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){g.fillStyle='#737871';g.fillRect(x,0,6,h);g.fillStyle='#b1b2a9';g.fillRect(x,0,2,h);}
    for(let y=0;y<=63;y+=30){g.fillStyle='#acaeab';g.fillRect(0,y,w,5);}
    rivet(g,14,31);rivet(g,498,31);
  },true);strip.repeat.x=130;
  const blue=ctex(512,256,(g,w,h)=>{
    g.fillStyle='#fcf6dc';g.fillRect(0,0,w,h);g.fillStyle='#b33c2c';g.fillRect(0,0,w,86);
    g.font='bold 52px '+FONT_JP;g.fillStyle='#fff';g.textAlign='center';g.fillText('ドアに注意',256,61);
    g.fillStyle='#252c2e';g.font='bold 37px '+FONT_JP;g.fillText('乗り降りはゆっくり',256,149);
    g.fillStyle='#635943';g.font='bold 28px sans-serif';g.fillText('MIND THE GAP',256,212);
    grain(g,w,h,340);
  });
  // Each horizontal car marker and each upright door plaque uses the
  // same 8-cell atlas. Encode the cell in the streamed instance colour.
  const plates=ctex(1024,512,g=>{
    for(let i=0;i<CAR_N;i++){
      g.save();g.translate((i%4)*256,Math.floor(i/4)*256);
      g.fillStyle='#f5f2df';g.fillRect(0,0,256,256);g.fillStyle='#17494a';g.fillRect(6,6,244,244);
      g.fillStyle='#34a78b';g.fillRect(6,178,244,72);
      g.fillStyle='#fffde9';g.textAlign='center';g.font='bold 149px Arial';g.fillText(i+1,128,145);
      g.font='bold 39px '+FONT_JP;g.fillText('号 車',128,229);
      g.restore();
    }
  });
  const mat=lam(0xffffff,{map:plates});
  mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      float tile=floor(instanceColor.r*255.+.5);
      vUv=(vUv*.96+.02+vec2(mod(tile,4.),1.-floor(tile/4.)))*vec2(.25,.5);`)
    .replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
  };
  for(const {side,edge,st,doors,wdt} of PLAT){
    const accent=TERMINALS[st][0],old=PATINA.age[st]>.6,timber=st>=5&&st<=7;
    const x=d=>edge+d*side,z0=-STATIONS[st].s-PLAT_FWD;
    const span=PLAT_BACK+PLAT_FWD,centre=z0+span/2,roof=span*.74,rz=centre-span*.05;
    const panel=(d,y,z,w,h,l,c,rx=0,rz=0)=>blocks.push([x(d),PLAT_Y+y,z,w,h,l,c,rx,0,rz]);
    floor.push([x(.117),PLAT_Y+.014,centre,span,.149,1,0xffffff,-Math.PI/2,Math.PI/2]);
    // Base plates, square columns, cantilevers and stainless downpipes.
    for(let z=rz-roof/2+4;z<rz+roof/2;z+=10){
      const d=wdt-.835;
      panel(d,.125,z,.48,.25,.415,black);
      panel(d,1.558,z,.233,3.001,.215,timber?0x603725:old?0x744338:0x879598);
      panel(d-.118,1.476,z,.021,2.293,.179,timber?0x91603a:old?0x976551:0xadb4af);
      panel(d+.142,1.53,z+.15,.085,3.062,.085,steel);
      panel(d,1.17,z,.25,.182,.24,accent);
      panel(d,2.991,z,.49,.152,.343,black);
      panel(wdt/2,3.012,z,wdt-.52,.115,.185,steel);
      panel(d-.757,2.682,z,1.67,.092,.118,steel,0,-.446*side);
      for(const a of [-1,1])panel(d-.135,.15,z+.111*a,.084,.266,.03,0xe1b346);
    }
    for(let z=z0+25;z<z0+span-8;z+=24){
      if(old){
        for(let k=0;k<5;k++){
          panel(3.186+k*.099,.534,z,.092,.071,2.22,k%2?0x996341:0xb3794d);
          panel(3.606+.015*k,.609+k*.094,z,.091,.082,2.22,k%3?0x926038:0xa46c44);
          for(const off of [-.95,.95]){
            screws.push([x(3.186+k*.099),PLAT_Y+.57,z+off,.016,.004,.016,steel],
              [x(3.56+.015*k),PLAT_Y+.609+k*.094,z+off,.016,.004,.016,steel,0,0,Math.PI/2]);
          }
        }
        for(const off of [-.95,.95])panel(3.687,.773,z+off,.075,.623,.08,black);
      }else for(let i=-1.5;i<=1.5;i++){
        const a=z+i*.546,colour=i===1.5?0x587479:accent;
        chairs.push([x(3.37),PLAT_Y+.529,a,.5,.102,.497,colour]);
        chairs.push([x(3.597),PLAT_Y+.784,a,.119,.47,.497,colour,0,0,-.154*side]);
        panel(3.548,.918,a,.056,.061,.36,0x457c99);
      }
      for(const a of [z-1.086,z,z+1.086]){
        panel(3.365,.62,a,.038,.29,.037,steel);
        panel(3.404,.771,a,.44,.039,.053,oak);
      }
    }
    if(side>0)continue;
    doors.forEach((z,j)=>{
      const i=Math.floor(j/DOOR_F.length);
      // Marks face the queue. Keep every added part clear of the door.
      markers.push([x(1.411),PLAT_Y+.023,z,.443,.443,1,0,-Math.PI/2,-Math.PI/2,0,i]);
      markers.push([x(.588),PLAT_Y+.384,z-1.289,.316,.316,1,0,0,-Math.PI/2,0,i]);
      icons.push([x(.59),PLAT_Y+.402,z+1.29,.428,.214,1,0xffffff,0,-Math.PI/2]);
      for(const a of [-1,1]){
        panel(.5,.397,z+1.02*a,.195,.788,.05,black);
        panel(.5,.755,z+1.022*a,.201,.119,.058,0xe8b246);
        panel(.5,.907,z+1.163*a,.121,.025,.175,0xfad681);
      }
    });
  }
  const frameFinish=FINISH.surface(lam(0xffffff),'mixed',
    [oak,0x603725,0x91603a,0x996341,0xb3794d,0x926038,0xa46c44],
    [black,steel,0x879598,0xadb4af,0x744338,0x976551,0x457c99]);
  write(blocks,new THREE.BoxGeometry(),frameFinish,Q_LOW?119:192);
  write(screws,new THREE.CylinderGeometry(.43,.5,1,8),FINISH.surface(lam(0x979c96)),Q_LOW?16:26);
  write(chairs,PM.roundBox(1,1,1,.121),lam(0xffffff),Q_LOW?63:94);
  write(floor,new THREE.PlaneGeometry(),lam(0xffffff,{map:strip}),312);
  const signs=write(markers,new THREE.PlaneGeometry(),mat,Q_LOW?98:170);
  markers.forEach((q,i)=>signs.setColorAt(i,new THREE.Color(q[10]/255,1,1)));
  write(icons,new THREE.PlaneGeometry(),lam(0xffffff,{map:blue}),Q_LOW?81:121);
})();
