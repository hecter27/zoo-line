// The pedestrian street reuses the exact origins of the timber houses. The
// shop fronts and the visitors are positioned relative to the street edge.
(()=>{
  const blocks=[],lanterns=[],stone=[],shopWindows=[],cloth=[],green=[];
  const timber=0x4d2f21,larch=0x916442,plaster=0xead9b9;
  let seed=137;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function put(list,s,x,y,w,h,d,c,ry=0,rx=0,rz=0){list.push([s,x,y,w,h,d,c,ry,rx,rz]);}
  function batch(list,geo,material,range){
    const o=IM(geo,material,list.length,false,true);o.userData.range=range;
    list.forEach(([s,x,y,w,h,d,c,ry,rx,rz],i)=>{
      P(s,x,y,dummy.position);dummy.scale.set(w,h,d);dummy.rotation.set(rx,rotY(s)+ry,rz,'YXZ');
      dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,C(c));
    });
  }
  const paving=ctex(512,512,(g,w,h)=>{
    g.fillStyle='#615954';g.fillRect(0,0,w,h);
    for(let i=0;i<12;i++)for(let j=-1;j<6;j++){
      const x=(j+(i%2)*.5)*w/6,y=i*h/12,c=124+rnd()*42;
      g.fillStyle='rgb('+c+','+(c-7)+','+(c-15)+')';g.fillRect(x+1,y+1,w/6-2,h/12-2);
      g.fillStyle='#fff5d947';g.fillRect(x+1,y+1,w/6-2,2);
    }
    for(let j=0;j<21000;j++){g.fillStyle=j%2?'#fff3db2b':'#170e1126';g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,2);}
    for(const x of [6,490]){g.fillStyle='#373d3b';g.fillRect(x,0,15,h);for(let y=0;y<h;y+=5){g.fillStyle='#8f8a80';g.fillRect(x,y,15,2);}}
  },true);
  const shop=ctex(512,320,(g,w,h)=>{
    const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#281910');a.addColorStop(.4,'#bc7643');a.addColorStop(1,'#372118');
    g.fillStyle=a;g.fillRect(0,0,w,h);
    for(const y of [112,193,274]){
      g.fillStyle='#301e17';g.fillRect(0,y,512,15);g.fillStyle='#edbc78';g.fillRect(0,y,512,3);
      for(let j=0;j<12;j++){
        const x=14+j*41,H=27+rnd()*30;
        g.fillStyle=['#415644','#88422b','#65503a','#b07a32'][j%4];
        g.fillRect(x,y-H,25,H);g.fillRect(x+6,y-H-11,13,13);g.fillStyle='#fae1af';g.fillRect(x+2,y-H*.74,20,H*.49);
        g.fillStyle='#352311';g.font='bold 14px '+FONT_ZH;g.fillText('茶酒湯米'[j%4],x+5,y-H*.29);
      }
    }
    for(let k=0;k<3;k++){
      const x=85+170*k;
      const r=g.createRadialGradient(x,18,4,x,20,133);r.addColorStop(0,'#ffedbf');r.addColorStop(1,'#ffb44c00');
      g.fillStyle=r;g.fillRect(x-144,0,288,163);
      g.fillStyle='#fff0c3';g.fillRect(x-43,7,86,13);
    }
    for(let i=0;i<6;i++){
      const x=84*i;g.fillStyle='#eef2ff1e';g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+103,h);g.lineTo(x+91,h);g.fill();
      g.fillStyle='#311f17';g.fillRect(x,0,9,h);g.fillStyle='#996038';g.fillRect(x+9,0,2,h);
    }
  });
  const noren=ctex(512,160,(g,w,h)=>{
    g.fillStyle='#fff';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=2){g.fillStyle='rgba(12,4,0,'+rnd()*.25+')';g.fillRect(x,0,1,h);}
    g.fillStyle='#000';g.lineWidth=6;g.strokeStyle='#000';g.font='bold 79px '+FONT_ZH;g.textAlign='center';
    for(let i=0;i<3;i++){const x=85+171*i;g.beginPath();g.arc(x,77,57,0,Math.PI*2);g.stroke();g.fillText('湯ノ花'[i],x,104);}
    g.clearRect(168,20,5,141);g.clearRect(339,20,5,141);
  });
  const fabric=lam(0xffffff,{map:noren,alphaTest:.5,side:THREE.DoubleSide});
  fabric.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      diffuseColor.rgb=mix(vec3(.96,.84,.6),vColor.rgb,diffuseColor.r);`);
  };
  const zone=THEME.Z.find(z=>z.kind==='onsen');
  for(let s=zone.a;s<zone.b;s+=4.5)for(const d of [-1,1]){
    const x=d>0?-7.64:18.62;
    put(stone,s,x,.082,5.62,4.69,1,0xffffff,0,-Math.PI/2);
    const kerb=x+d*2.7;
    put(blocks,s,kerb,.163,.219,.27,4.61,0x776d5f);
    if(nearXing(s))continue;
    put(blocks,s,kerb,.517,.149,.89,.149,timber);
    put(blocks,s,kerb,.967,.223,.104,.223,0x303537);
    for(const y of [.527,.877])put(blocks,s,kerb,y,.095,.085,4.61,larch);
  }
  for(const [i,[s,x,w,depth,h]] of THEME.machiya.entries()){
    const d=x<0?1:-1,F=x+d*w/2;
    const mark=(n,y,b,width,height,l,c,rz=0)=>put(blocks,s+n,F+d*b,y,width,height,l,c,0,0,rz);
    mark(0,h*.64,.012,.1,h*.66,7.92,plaster);
    mark(0,3.18,.145,.306,.23,8.11,timber);
    mark(0,h-.145,.212,.31,.234,8.28,timber);
    for(const n of [-3.92,-1.66,1.66,3.92]){
      mark(n,h*.491,.154,.28,h,.166,timber);
      mark(n,.271,.17,.372,.51,.32,0x706761);
    }
    for(const sign of [-1,1]){
      mark(sign*2.77,1.37,.165,.126,2.38,1.96,timber);
      put(shopWindows,s+sign*2.77,F+d*.243,1.41,1.77,1.89,1,0xffffff,d*Math.PI/2);
      mark(sign*2.77,.435,.358,.439,.103,2.17,larch);
      mark(sign*2.77,2.445,.276,.344,.107,2.17,larch);
      mark(sign*2.111,h*.66,.164,.111,1.516,2.89,0xeece98);
      for(let j=0;j<9;j++)mark(sign*2.111+(j-4)*.309,h*.66,.253,.111,1.625,.051,timber);
      for(const off of [-.74,.74])mark(sign*2.111,h*.66+off,.243,.16,.113,2.97,timber);
      if(i%3!==0){
        mark(2.42*sign,h*.66-.802,.52,1.044,.11,2.91,larch);
        for(let k=0;k<8;k++)mark(sign*2.42+(k-3.5)*.361,h*.66-.439,.953,.071,.798,.062,timber);
        mark(sign*2.42,h*.66-.032,.953,.116,.108,2.99,timber);
      }
    }
    mark(0,1.367,.096,.086,2.615,3.139,0x231918);
    for(let j=0;j<12;j++)mark((j-5.5)*.249,1.297,.184,.107,2.537,.046,larch);
    put(cloth,s,F+d*.477,2.256,3.14,.809,1,[0x244466,0x913028,0x2b6152,0x632941][i%4],d*Math.PI/2);
    mark(0,2.698,.446,.113,.081,3.47,timber);
    for(let j=0;j<12;j++)mark((j-5.5)*.699,3.192,.926,2.068,.099,.103,timber,d*.21);
    mark(0,2.939,1.914,.167,.146,8.517,0x364146);
    for(const n of [-3.61,3.61]){
      mark(n,2.723,1.598,.039,.428,.038,timber);
      put(lanterns,s+n,F+d*1.598,2.284,.236,.324,.236,i%3?0xe95432:0xffdeb2);
      for(const t of [-1,1])mark(n,2.284+.309*t,1.598,.239,.062,.239,0x241e1b);
    }
    if(i%2===0){
      // Cedar trays and paper wrapping bands on the boxes of sweets.
      mark(-1.8,.819,1.01,.97,.036,2.06,larch);
      for(const u of [.57,1.448])mark(-1.8,.873,u,.038,.13,2.08,timber);
      for(let j=0;j<5;j++){
        const n=-2.6+j*.4;
        mark(n,.919,1,.523,.037,.339,0xb48355);
        mark(n,.918,1,.516,.191,.068,0xffecd3);
        mark(n,1.012,1,.154,.009,.063,0x98391d);
      }
    }
    if(i%3===1)for(const dir of [-1,1])mark(2.2+dir*.827,.243,2,.751,.322,.113,timber);
    if(i%3===0){
      const t=5.48;
      mark(t,.286,.917,.856,.506,.858,0x643e29);
      mark(t,.553,.917,.935,.078,.895,larch);
      mark(t,1.507,.917,.128,2.571,.136,0x443220);
      for(let j=0;j<7;j++){
        const a=j*2.4,dz=Math.cos(a)*.52,dx=Math.sin(a)*.48,y=2.37+j*.21;
        mark(t+dz*.5,y-.53,.917+dx*.47,.07,1.06,.074,0x443220,-d*dx);
        put(green,s+t+dz,F+d*(.917+dx),y,2.09,1.68,1,[0xdb582d,0xf7b336,0xc43a1d,0xff9a42][j%4],a,.38*Math.cos(j));
      }
    }
  }
  const unit=new THREE.BoxGeometry(),pane=new THREE.PlaneGeometry();
  batch(blocks,unit,lam(0xffffff),Q_LOW?96:150);
  batch(lanterns,new THREE.SphereGeometry(1,10,7),lam(0xffffff,{emissive:C(0xb23612)}),160);
  batch(stone,pane,lam(0xffffff,{map:paving}),239);
  batch(shopWindows,pane,lam(0xffffff,{map:shop,emissiveMap:shop,emissive:C(0x917452)}),125);
  batch(cloth,pane,fabric,139);
  // Crossed, mipmapped sprays keep small gaps between the maple leaves.
  const maple=ctex(256,256,g=>{
    for(let j=0;j<72;j++){
      const a=j*2.4,r=Math.sqrt(rnd())*(.78+.18*Math.cos(5*a));
      const x=128+108*r*Math.sin(a),y=128+91*r*Math.cos(a);
      if(j%5===0){
        g.strokeStyle='#4b443f';g.beginPath();g.moveTo(128,189);g.quadraticCurveTo(x,128,x,y);g.stroke();
      }
      for(let n=0;n<24;n++){
        const b=rnd()*6.28,l=rnd()*20,v=clamp(206+.47*(96-y)+rnd()*72-32,79,255);
        g.fillStyle='rgb('+v+','+v+','+v+')';
        g.save();g.translate(x+Math.cos(b)*l,y+Math.sin(b)*l);g.rotate(b);
        g.beginPath();
        for(let k=0;k<10;k++){
          const size=k%2?.4:1,u=k*.628;
          g.lineTo(size*6*Math.sin(u),size*7*Math.cos(u));
        }
        g.closePath();g.fill();g.restore();
      }
    }
  });
  batch(green,pane,lam(0xffffff,{map:maple,alphaTest:.35,side:THREE.DoubleSide}),159);
})();
