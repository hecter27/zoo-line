// an emergency stop in a carriage full of cute animals — tumbling, rolling, legs in the air
(()=>{ let stars=[], hats=[];
  // ── a realistic E233-style saloon ──
  function buildRoom(){ const S=new THREE.Scene(); S.background=new THREE.Color(0xc8c4ba); const CW=2.95, HW=CW/2; S.userData.exposure=0.82;
    const M=(c,r,m,x)=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r==null?0.7:r,metalness:m||0},x||{}));
    const T=(w,h,fn,rep)=>{ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; fn(cv.getContext('2d'),w,h); const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep[0],rep[1]); } return t; };
    const box=(w,h,d,m,x,y,z,par)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; (par||S).add(o); return o; };
    const cyl=(r,h,m,x,y,z,rx,par)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),m); o.position.set(x,y,z); if(rx) o.rotation.x=rx; o.castShadow=true; (par||S).add(o); return o; };
    const pmr=new THREE.PMREMGenerator(renderer); const envC=document.createElement('canvas'); envC.width=64; envC.height=32; { const g=envC.getContext('2d'), gr=g.createLinearGradient(0,0,0,32); gr.addColorStop(0,'#ffffff'); gr.addColorStop(0.5,'#e8eef2'); gr.addColorStop(1,'#6a6e72'); g.fillStyle=gr; g.fillRect(0,0,64,32); }
    const envT=new THREE.CanvasTexture(envC); envT.mapping=THREE.EquirectangularReflectionMapping; if(!Q_LOW) S.environment=pmr.fromEquirectangular(envT).texture; pmr.dispose(); envT.dispose();
    const steel=M('#d8dcdf',0.2,1.0), wallM=M('#cdc8bd',0.62), whiteM=M('#d9d6cf',0.5), darkM=M('#2a2c2e',0.5);
    // lights: soft interior fill, ceiling strips, and sun through the windows
    S.add(new THREE.HemisphereLight(0xf4f6f8,0x7a7670,0.42)); const sun=new THREE.DirectionalLight(0xfff0dc,1.25); sun.position.set(-6,5,2); sun.target.position.set(0,0,0); S.add(sun.target);
    sun.castShadow=!Q_LOW; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-10,right:10,top:6,bottom:-6,near:0.5,far:30}); sun.shadow.bias=-0.0004; S.add(sun);
    for(let z=-8;z<=8;z+=Q_LOW?8:4){ const pl=new THREE.PointLight(0xf4f6ff,0.22,6); pl.position.set(0,2.05,z); S.add(pl); }
    // floor
    const floorT=T(256,256,(g,w,h)=>{ g.fillStyle='#77726a'; g.fillRect(0,0,w,h); for(let i=0;i<3000;i++){ const c=90+Math.random()*60|0; g.fillStyle=`rgba(${c+6},${c+2},${c-4},0.5)`; g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5); } },[3,16]);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(CW,20),M('#ffffff',0.85,0,{map:floorT})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; S.add(fl);
    const aisle=new THREE.Mesh(new THREE.PlaneGeometry(0.9,20),M('#8a857b',0.8,0,{map:floorT})); aisle.rotation.x=-Math.PI/2; aisle.position.y=0.002; aisle.receiveShadow=true; S.add(aisle);
    // curved ceiling with LED strips and a diffuser line
    const ceil=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,20,40,1,true,-0.62,1.24),M('#e2ded4',0.65,0,{side:THREE.BackSide})); ceil.rotation.x=Math.PI/2; ceil.rotation.z=Math.PI/2; ceil.rotation.y=Math.PI/2; ceil.position.set(0,-0.22,0);
    ceil.rotation.set(Math.PI/2,0,Math.PI); S.add(ceil);
    for(const x of [-0.72,0.72]){ const ls=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.02,19),new THREE.MeshBasicMaterial({color:0xefeee6})); ls.position.set(x,2.2,0); S.add(ls); }
    box(0.12,0.02,19,M('#c8ccd0',0.4,0.6),0,2.28,0);
    // stations of the car: doors at ±2.35 and ±6.95, seven-seat benches between
    const doorsZ=[-6.95,-2.35,2.35,6.95], benches=[[-4.65,true],[0,false],[4.65,false]], BL=3.3;
    // outside view through the windows
    const outT=T(512,128,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#bcd6ec'); gr.addColorStop(0.55,'#e8f0f4'); gr.addColorStop(1,'#a8aca8'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=18+Math.random()*30){ const bh=30+Math.random()*60, c=150+Math.random()*60|0; g.fillStyle=`rgba(${c},${c+5},${c+10},0.8)`; g.fillRect(x,h*0.62-bh,14+Math.random()*26,bh); }
      g.fillStyle='rgba(110,130,90,0.8)'; for(let x=0;x<w;x+=12) g.beginPath(),g.arc(x,h*0.66,8+Math.random()*6,0,6.28),g.fill(); });
    const glassM=new THREE.MeshBasicMaterial({map:outT}), blindM=M('#e8dcc4',0.9);
    const adTop=['霧港水族館 夏の特別展','星川不動産','海風サイダー 新発売','環海テレコム 5G','燈野まつり 8/15','ハッピーマート'];
    const adTex=(txt,col,k)=>T(256,96,(g,w,h)=>{ g.fillStyle='#ffffff'; g.fillRect(0,0,w,h); g.fillStyle=col; g.fillRect(0,0,w,26); g.fillStyle='#fff'; g.font='bold 18px sans-serif'; g.fillText(txt.slice(0,10),8,19);
      g.fillStyle=col; g.globalAlpha=0.25; g.fillRect(10,34,90,52); g.globalAlpha=1; g.fillStyle='#333'; g.font='14px sans-serif'; g.fillText('詳しくは駅で',112,54); g.fillText('0120-'+(100+k*37),112,76); });
    for(const sd of [-1,1]){ const wx=sd*HW;
      // lower wall behind the seats, the window band, upper wall with ad frames
      box(0.04,0.95,20,wallM,wx,0.475,0); box(0.04,0.2,20,wallM,wx,1.95,0);
      for(let z=-9;z<=9;z+=1.1){ if(doorsZ.some(d=>Math.abs(d-z)<0.9)) continue; const w=new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.85),glassM); w.position.set(wx-sd*0.03,1.43,z); w.rotation.y=-sd*Math.PI/2; S.add(w);
        box(0.06,0.9,0.12,M('#c8ccd0',0.35,0.6),wx-sd*0.03,1.43,z+0.55); }
      box(0.08,0.06,20,M('#c8ccd0',0.35,0.6),wx-sd*0.05,1.0,0); box(0.08,0.06,20,M('#c8ccd0',0.35,0.6),wx-sd*0.05,1.87,0);
      for(let z=-8.5;z<=8.5;z+=1.45){ const a=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.3),M('#ffffff',0.6,0,{map:adTex(adTop[Math.abs(Math.round(z*7))%adTop.length],['#1f6fb4','#c84a4a','#1f9a78','#8a2a8a','#e89a20'][Math.abs(Math.round(z*3))%5],Math.abs(Math.round(z)))}));
        a.position.set(wx-sd*0.06,2.0,z); a.rotation.y=-sd*Math.PI/2; a.rotation.x=0; S.add(a); }
      // doors: stainless leaves with windows, rubber edge, yellow floor line, stickers, handrails, LCDs above
      doorsZ.forEach(dz=>{ for(const e of [-1,1]){ const leaf=box(0.05,1.9,0.64,steel,wx-sd*0.02,0.95,dz+e*0.33); const win=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.75),glassM); win.position.set(wx-sd*0.05,1.38,dz+e*0.33); win.rotation.y=-sd*Math.PI/2; S.add(win);
          box(0.055,1.9,0.02,M('#1a1a1a',0.9),wx-sd*0.02,0.95,dz); }
        const yl=new THREE.Mesh(new THREE.PlaneGeometry(0.28,1.3),M('#f2c21a',0.7)); yl.rotation.x=-Math.PI/2; yl.position.set(wx-sd*0.2,0.004,dz); S.add(yl);
        for(const e of [-1,1]) cyl(0.017,1.4,steel,wx-sd*0.12,1.05,dz+e*0.75);
        const lcd=box(0.06,0.24,0.9,darkM,wx-sd*0.04,2.07,dz);
        const scr=T(256,64,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#0a3a8a'); gr.addColorStop(1,'#1a5ab8'); g.fillStyle=gr; g.fillRect(0,0,w/2-2,h); g.fillStyle='#fff'; g.font='bold 16px sans-serif'; g.fillText('次は',10,24); g.font='bold 26px sans-serif'; g.fillText('汐見',10,54);
          g.fillStyle='#e8f4ff'; g.fillRect(w/2+2,0,w/2-2,h); g.fillStyle='#e05a4a'; g.fillRect(w/2+8,8,40,48); g.fillStyle='#333'; g.font='12px sans-serif'; g.fillText('海風サイダー',w/2+54,30); g.fillText('新発売',w/2+54,48); });
        const sc2=new THREE.Mesh(new THREE.PlaneGeometry(0.82,0.2),new THREE.MeshBasicMaterial({map:scr})); sc2.position.set(wx-sd*0.075,2.07,dz); sc2.rotation.y=-sd*Math.PI/2; S.add(sc2);
        const stk=T(64,64,(g,w,h)=>{ g.fillStyle='#ffd23a'; g.beginPath(); g.arc(32,32,30,0,6.28); g.fill(); g.fillStyle='#222'; g.font='bold 11px sans-serif'; g.textAlign='center'; g.fillText('指を',32,28); g.fillText('はさまない',32,42); });
        const st=new THREE.Mesh(new THREE.PlaneGeometry(0.12,0.12),new THREE.MeshBasicMaterial({map:stk,transparent:true})); st.position.set(wx-sd*0.051,1.05,dz+0.2); st.rotation.y=-sd*Math.PI/2; S.add(st); });
      // benches: bucket cushions, backrest, big end partitions, stanchions, luggage rack
      benches.forEach(([bz,prio])=>{ const seatM=M(prio?'#c84a4a':'#2a5aa8',0.9), backM=M(prio?'#b84040':'#244e98',0.9);
        for(let k=0;k<7;k++){ const z=bz-BL/2+BL*(k+0.5)/7; const c=box(0.46,0.1,BL/7-0.02,seatM,wx-sd*0.3,0.46,z); c.geometry=PM.roundBox(0.46,0.1,BL/7-0.02,0.04); }
        box(0.46,0.36,BL,M('#a8acb0',0.4,0.5),wx-sd*0.3,0.23,bz); const bk=box(0.1,0.46,BL,backM,wx-sd*0.08,0.78,bz); bk.rotation.z=sd*0.1;
        for(const e of [-1,1]){ const pz=bz+e*(BL/2+0.03); const pt=box(0.6,1.25,0.05,whiteM,wx-sd*0.32,0.66,pz); pt.geometry=PM.roundBox(0.6,1.25,0.05,0.12);
          const gl=new THREE.Mesh(new THREE.PlaneGeometry(0.46,0.5),M('#cfe2ea',0.1,0,{transparent:true,opacity:0.35})); gl.position.set(wx-sd*0.32,1.55,pz); S.add(gl); cyl(0.018,2.0,steel,wx-sd*0.62,1.0,pz); }
        for(const e of [-1,1]) cyl(0.017,2.0,steel,wx-sd*0.62,1.0,bz+e*BL*0.2);
        const rack=box(0.36,0.015,BL,M('#b8bcc0',0.3,0.8,{transparent:true,opacity:0.7}),wx-sd*0.2,1.8,bz); cyl(0.015,BL,steel,wx-sd*0.38,1.8,bz,Math.PI/2);
        if(prio){ const pt=T(128,48,(g,w,h)=>{ g.fillStyle='#f2c21a'; g.fillRect(0,0,w,h); g.fillStyle='#222'; g.font='bold 22px sans-serif'; g.textAlign='center'; g.fillText('優先席',64,32); });
          const sg=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.15),new THREE.MeshBasicMaterial({map:pt})); sg.position.set(wx-sd*0.06,1.12,bz); sg.rotation.y=-sd*Math.PI/2; S.add(sg); } });
      // strap bar and straps
      cyl(0.016,20,steel,sd*0.66,1.98,0,Math.PI/2);
      for(let z=-9.3;z<=9.3;z+=0.52){ const st=new THREE.Group(); st.position.set(sd*0.66,1.98,z); S.add(st); st.userData.ph=z*3+sd; const pr=z<-2.9&&z>-6.4;
        box(0.028,0.2,0.012,M(pr?'#f2c21a':'#f4f4f2',0.7),0,-0.1,0,st); const ring=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.012,8,3),M(pr?'#f2c21a':'#ffffff',0.5)); ring.position.y=-0.26; ring.rotation.z=Math.PI/2; st.add(ring); ebStraps.push(st); } }
    // hanging centre ads (中吊り)
    const hangAds=[['燈野まつり','#8a2a8a'],['霧港水族館','#1f6fb4'],['星川病院','#1f9a78'],['英会話 はじめよう','#e89a20'],['週刊 環海','#c84a4a']];
    for(let z=-8;z<=3;z+=2.2){ const [t2,c]=hangAds[Math.abs(Math.round(z))%hangAds.length]; const g=new THREE.Group(); g.position.set(0,2.2,z); S.add(g); g.userData.ph=z;
      const tx=T(256,128,(q,w,h)=>{ q.fillStyle='#fff'; q.fillRect(0,0,w,h); q.fillStyle=c; q.fillRect(0,0,w,36); q.fillStyle='#fff'; q.font='bold 24px sans-serif'; q.fillText(t2,10,27); q.fillStyle=c; q.globalAlpha=0.3; q.fillRect(10,48,110,70); q.globalAlpha=1; q.fillStyle='#333'; q.font='15px sans-serif'; q.fillText('好評につき',132,70); q.fillText('期間延長！',132,94); });
      const pm=new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.48),M('#ffffff',0.6,0,{map:tx,side:THREE.DoubleSide})); pm.position.y=-0.3; g.add(pm); ebStraps.push(g); }
    // gangway end with a door window showing the next car
    box(CW,2.3,0.06,wallM,0,1.15,-9.8); const gw=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.9),new THREE.MeshBasicMaterial({color:0xf4f8ff})); gw.position.set(0,1.4,-9.76); S.add(gw); box(0.8,1.95,0.04,steel,0,0.97,-9.74).material=steel;
    return S; }
  buildEB=function(){ ebStraps.length=0; ebCast.length=0; stars=[]; hats=[]; ebScene=buildRoom(); ebCam=new THREE.PerspectiveCamera(58,1,0.05,60);
    const bag=new THREE.Mesh(PM.roundBox(0.3,0.22,0.12,0.04),new THREE.MeshStandardMaterial({color:0x8a3a3a,roughness:0.5})), ph=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.14,0.01),new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:0.2}));
    ebScene.add(bag); ebScene.add(ph); ebFly=[{m:bag,p0:[0.3,1.25,1.0],v:[0.2,1.4,2.6],r:[3,2,4]},{m:ph,p0:[-0.1,1.3,0.9],v:[-0.3,1.1,3.2],r:[6,3,5]}];
    const L=Math.PI/2, Rr=-Math.PI/2;
    const cast=[ // kind, cloth, start [x,y,z], facing, how they fall, delay, scale
      ['panda',{scarf:'#ffd040'},[-1.1,0.45,-0.9],L,'seat',0.12,1.3],
      ['pig',{vest:'#a8c8f0',sling:'#e8b880'},[1.1,0.45,-0.4],Rr,'seat',0.15,1.3],
      ['cat',{vest:'#2a3a6a',backpack:'#3a6ac8'},[1.1,0.45,0.7],Rr,'seat',0.1,1.2],
      ['rabbit',{sling:'#e04040'},[-1.1,0.45,0.8],L,'seat',0.18,1.15],
      ['koala',{glasses:true,backpack:'#6a7a5a'},[-1.1,0.45,3.4],L,'seat',0.2,1.2],
      ['tanuki',{cap:'#6a5a4a',sling:'#5a4030'},[1.1,0.45,3.6],Rr,'seat',0.16,1.25],
      ['shiba',{jacket:'#2a3450',tie:'#d8404a',sling:'#4a3020'},[0.3,0,0.2],Math.PI,'flip',0.0,1.5],
      ['fox',{jacket:'#4a4e56',tie:'#4a8ae0',backpack:'#2a2a2a'},[0.5,0,-1.7],Math.PI+0.2,'slide',0.1,1.5],
      ['bear',{cap:'#e05a4a',backpack:'#c84a4a',backpack2:'#8a2a2a'},[0.45,0,1.7],Math.PI,'flip',0.1,1.35],
      ['dog',{scarf:'#ff8aa0',sling:'#c86a6a'},[-0.35,0,-2.5],Math.PI,'fly',0.18,1.4],
      ['cat2',{backpack:'#e8b020'},[-0.45,0,1.1],Math.PI+0.4,'roll',0.08,1.4]];
    const starT=(()=>{ const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d'); g.fillStyle='#ffd23a'; g.beginPath();
      for(let i=0;i<10;i++){ const r=i%2?12:28, a=i*Math.PI/5-Math.PI/2; g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r); } g.closePath(); g.fill(); g.strokeStyle='#e89a10'; g.lineWidth=3; g.stroke(); const t=new THREE.CanvasTexture(cv); return t; })();
    cast.forEach(([kind0,cloth,[x,y,z],ry,how,delay,sc0])=>{ const hatCol=null, kind={pig:'penguin',koala:'rabbit',tanuki:'fox',cat2:'cat'}[kind0]||kind0, sc=sc0*0.6;
      const p=LP.build(kind,{scale:sc0/1.5}); ebScene.add(p);
      const q={p,x,y,z,ry,tilt:0,fall:0,how,delay,sc,seed:Math.random()*10,legs:p.userData.lp.legs.map(l=>l.g)}; ebCast.push(q);
      if(hatCol){ const h=new THREE.Mesh(new THREE.SphereGeometry(0.12*sc,20,12,0,Math.PI*2,0,Math.PI*0.5),new THREE.MeshStandardMaterial({color:new THREE.Color(hatCol).convertSRGBToLinear(),roughness:0.7})); ebScene.add(h); hats.push({h,q}); }
      const ss=[]; for(let k=0;k<3;k++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:starT,transparent:true,depthWrite:false})); sp.scale.setScalar(0.13); sp.visible=false; ebScene.add(sp); ss.push(sp); } stars.push({ss,q}); });
    ebCast.forEach(q=>q.anim=true); };
  const U=updateEB; updateEB=function(dt){ U(dt); const t=ebCine?ebCine.t:0;
    ebCast.forEach(q=>{ if(!q.anim) return; const tt=Math.max(0,t-q.delay), k=Math.min(1,tt/0.85), e=1-Math.pow(1-k,3), p=q.p, E=new THREE.Euler(), sc=q.sc;
      let x=q.x, y=q.y, z=q.z, rx=0, rz=0, flail=0;
      if(q.how==='flip'){ rx=-Math.PI*e*1.02; y=q.y+Math.sin(Math.PI*k)*0.3*sc+e*0.62*sc; z=q.z+1.3*e; flail=1; }
      else if(q.how==='fly'){ const air=Math.min(1,tt/1.1); rx=-Math.PI*2.5*Math.min(1,air*1.05); y=q.y+Math.max(0,Math.sin(Math.PI*air)*1.0)+air*0.62*sc; z=q.z+2.0*air; rz=Math.sin(tt*6)*0.4*(1-air); flail=1; if(air>=1) rx=-Math.PI; }
      else if(q.how==='roll'){ rz=(q.x>0?-1:1)*(Math.PI*1.5)*e; z=q.z+0.9*e; x=q.x+(q.x>0?-0.35:0.35)*e; y=q.y+Math.abs(Math.sin(rz))*0.24*sc; flail=0.6; }
      else if(q.how==='slide'){ rx=-0.9*e; z=q.z+1.6*e; y=q.y+0.2*sc*e; q.legs.forEach((g,i)=>{ g.rotation.x=(i<2?-1.4:1.4)*e+Math.sin(t*20+i)*0.15; }); }
      else if(q.how==='seat'){ const a=Math.min(1,tt/0.9); rx=-Math.PI*1.1*a; const dir=q.x>0?-1:1; x=q.x+dir*0.55*a; z=q.z+0.8*a; y=q.y*(1-a)+Math.sin(Math.PI*a)*0.3+a*0.62*sc; flail=1; }
      p.position.set(x,y,z); E.set(0,q.ry,0); p.quaternion.setFromEuler(E); p.rotateX(rx); p.rotateZ(rz);
      if(flail) q.legs.forEach((g,i)=>{ g.rotation.x=Math.sin(t*(16+i*2)+q.seed+i)*0.9*flail; g.rotation.z=Math.cos(t*13+i)*0.3*flail; });
      p.userData.lp.G.rotation.z=Math.sin(t*9+q.seed)*0.12*(1-Math.min(1,tt/2)); });
    hats.forEach(({h,q})=>{ const tt=Math.max(0,t-q.delay), a=Math.min(tt,1.2); h.position.set(q.x+0.1,Math.max(0.03,q.y+0.9*q.sc*0.55+2.2*a-4.9*a*a),q.z+2.4*a); h.rotation.set(a*7,a*3,a*5); });
    stars.forEach(({ss,q})=>{ const tt=t-q.delay; const on=tt>1.0; const c=q.p.position; ss.forEach((sp,i)=>{ sp.visible=on; const a=t*5+i*2.09; sp.position.set(c.x+Math.cos(a)*0.2*q.sc,c.y+0.35*q.sc+0.05*Math.sin(a*2),c.z+Math.sin(a)*0.2*q.sc); }); });
    if(t<0.7){ ebCam.position.x+=(Math.random()-0.5)*0.12*(0.7-t); ebCam.position.y+=(Math.random()-0.5)*0.12*(0.7-t); } };
})();
// ═══ more shade: a finer, wider sun shadow, and everything that stands up casts one ═══
if(!Q_LOW){ sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85}); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias=0.025;
  const bb=new THREE.Box3(); scene.traverse(o=>{ if(!o.isMesh||o.castShadow) return; const m=Array.isArray(o.material)?o.material[0]:o.material;
    if(!m||m.isMeshBasicMaterial||m.isSpriteMaterial||m.transparent||m.blending===THREE.AdditiveBlending) return; const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox();
    bb.copy(g.boundingBox); const h=bb.max.y-bb.min.y; if(h>0.4) o.castShadow=true; }); }
// warnings you can see — a glowing band on the rails, a halo round the signal, a countdown banner
(()=>{ const bandT=(()=>{ const cv=document.createElement('canvas'); cv.width=64; cv.height=256; const g=cv.getContext('2d'); const gr=g.createLinearGradient(0,0,0,256);
    gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(0.42,'rgba(255,255,255,0.9)'); gr.addColorStop(0.5,'rgba(255,255,255,1)'); gr.addColorStop(0.58,'rgba(255,255,255,0.9)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,256); return new THREE.CanvasTexture(cv); })();
  const band=new THREE.Mesh(new THREE.PlaneGeometry(6,16),new THREE.MeshBasicMaterial({map:bandT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));
  band.rotation.x=-Math.PI/2; band.visible=false; scene.add(band);
  const curT=(()=>{ const cv=document.createElement('canvas'); cv.width=64; cv.height=128; const g=cv.getContext('2d'); const gr=g.createLinearGradient(0,128,0,0); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.35,'rgba(255,255,255,0.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,128); return new THREE.CanvasTexture(cv); })();
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(6,4.5),new THREE.MeshBasicMaterial({map:curT,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,fog:false}));
  wall.visible=false; scene.add(wall);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false})); halo.visible=false; scene.add(halo);
  const COL={85:0xff8a20,55:0xffd23a,45:0xffd23a,0:0xff3a2a};
  // the next restriction ahead of the train
  window.nextRestr=()=>{ const lg=L(), out=[];
    if(pos<lg.limFrom) out.push({s:lg.limFrom,kmh:LIM_KMH,name:'制限速度',sub:LIM_KMH+' km/h'});
    if((EV.kind==='Y'||EV.kind==='R')&&EV.sig&&pos<EV.sig.s) out.push({s:EV.sig.s,kmh:EV.sig.aspect==='R'?0:55,name:EV.sig.aspect==='R'?'閉塞 停止':'閉塞 注意',sub:EV.sig.aspect==='R'?'停止':'55 km/h',sig:EV.sig});
    if(EV.kind==='JOKO'&&pos<JK.a) out.push({s:JK.a,kmh:45,name:'徐行',sub:'45 km/h'});
    if(leg===2&&pos<SEA_A) out.push({s:SEA_A,kmh:60,name:'強風規制',sub:'60 km/h'});
    if(EV.kind==='OBST'&&OB.car.visible&&EV.st!=='clear'&&pos<OB.x) out.push({s:OB.x-8,kmh:0,name:'踏切支障',sub:'停止'});
    out.sort((a,b)=>a.s-b.s); const n=out[0]; return n&&n.s-pos<800?n:null; };
  const up=updateLight; updateLight=function(now){ up(now); const n=nextRestr(), t=now/1000;
    if(!n){ band.visible=wall.visible=halo.visible=false; return; }
    const col=new THREE.Color(COL[n.kmh]??0xffd23a), pulse=0.6+0.4*Math.sin(t*4);
    P(n.s,0,0.64,band.position); band.rotation.set(-Math.PI/2,0,rotY(n.s)); band.position.x+=Math.cos(rotY(n.s))*0; band.material.color.copy(col).multiplyScalar(0.7+0.5*pulse); band.visible=true;
    P(n.s,2.0,0,band.position); band.position.y=0.64;
    P(n.s,2.0,2.8,wall.position); wall.rotation.set(0,rotY(n.s),0); wall.material.color.copy(col); wall.material.opacity=0.12+0.15*pulse; wall.visible=true;
    if(n.sig){ P(n.sig.s,-2.55,4.0,halo.position); halo.material.color.copy(col); const sc=5.5+Math.sin(t*5)*1.5; halo.scale.set(sc,sc,1); halo.visible=true; } else halo.visible=false; };
  window.hintReady=true; })();
// ═══ the sea crossing between Kiriminato and Hoshikawa ═══
const SEA=(()=>{ const band=(x,z)=>{ const sv=-z, lat=x-tx(sv); return lat>-4.4&&lat<16.6; };
  const inZ=z=>-z>SEA_A-2&&-z<SEA_B+2;
  // 1. clear the town out of the water
  const M4=new THREE.Matrix4(), V=new THREE.Vector3(), ZERO=new THREE.Matrix4().makeScale(0,0,0);
  scene.traverse(o=>{ if(o.isInstancedMesh){ let ch=false; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M4); V.setFromMatrixPosition(M4); if(inZ(V.z)&&!band(V.x,V.z)){ o.setMatrixAt(i,ZERO); ch=true; } } if(ch) o.instanceMatrix.needsUpdate=true; }
    else if(o.isMesh&&o.parent===scene){ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if(o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.z)>250) return;
      if(inZ(o.position.z)&&!band(o.position.x,o.position.z)) o.visible=false; } });
  const G=new THREE.Group(); scene.add(G); const C2=h=>new THREE.Color(h).convertSRGBToLinear();
  const std=(c,r,m)=>new THREE.MeshStandardMaterial({color:C2(c),roughness:r==null?0.7:r,metalness:m||0});
  const L=SEA_B-SEA_A, cs=(SEA_A+SEA_B)/2; P(cs,0,0,V); const cx=V.x, cz=V.z;
  // 2. the water: a reflective sheet with drifting ripples
  const nc=document.createElement('canvas'); nc.width=nc.height=256; { const g=nc.getContext('2d'), im=g.createImageData(256,256);
    for(let y=0;y<256;y++) for(let x=0;x<256;x++){ const a=Math.sin(x*0.098+Math.sin(y*0.05)*2)+Math.sin(y*0.073+x*0.02)*0.8+Math.sin((x+y)*0.21)*0.3, b=Math.cos(y*0.088+Math.sin(x*0.06)*2)+Math.cos(x*0.061-y*0.03)*0.8;
      const i=(y*256+x)*4; im.data[i]=128+a*28; im.data[i+1]=128+b*28; im.data[i+2]=255; im.data[i+3]=255; } g.putImageData(im,0,0); }
  const nt=new THREE.CanvasTexture(nc); nt.wrapS=nt.wrapT=THREE.RepeatWrapping; nt.repeat.set(60,40);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(1600,L,120,70),new THREE.MeshStandardMaterial({color:C2('#164a68'),roughness:0.3,metalness:0.0,normalMap:nt,normalScale:new THREE.Vector2(0.45,0.45),envMapIntensity:0.55}));
  ATM.water(water.material);water.rotation.x=-Math.PI/2; water.position.set(cx,0.2,cz); water.receiveShadow=true; G.add(water);
  for(const sz of [SEA_A,SEA_B]){ P(sz,0,0,V); const sh=new THREE.Mesh(new THREE.BoxGeometry(1600,0.5,10),std('#c8b890',0.95)); sh.position.set(V.x,0.15,V.z); G.add(sh);
    const qw=new THREE.Mesh(new THREE.BoxGeometry(1600,1.2,1.2),std('#9a9a94',0.9)); qw.position.set(V.x,0.4,V.z+(sz===SEA_A?-5:5)); G.add(qw); }
  // 3. the bridge: a steel truss over the main pair, a plate girder for the third track, piers every 60 m
  const unit=new THREE.BoxGeometry(1,1,1), mem=[], GRN=std('#4a7a8a',0.45,0.55);
  const A=new THREE.Vector3(), B=new THREE.Vector3(), UP=new THREE.Vector3(0,1,0), Q=new THREE.Quaternion();
  const bar=(s1,l1,y1,s2,l2,y2,t)=>{ P(s1,l1,y1,A); P(s2,l2,y2,B); const d=B.clone().sub(A), len=d.length(); Q.setFromUnitVectors(UP,d.normalize()); const m=new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5),Q,new THREE.Vector3(t,len,t)); mem.push(m); };
  const PL=12, H=6.6, LS=[-2.9,6.9];
  for(let s0=SEA_A; s0<SEA_B; s0+=PL){ const s1=Math.min(SEA_B,s0+PL), k=Math.round((s0-SEA_A)/PL);
    for(const l of LS){ bar(s0,l,0.62,s0,l,0.62+H,0.32); bar(s0,l,0.62+H,s1,l,0.62+H,0.4); bar(s0,l,0.5,s1,l,0.5,0.55); if(k%2) bar(s0,l,0.62,s1,l,0.62+H,0.26); else bar(s0,l,0.62+H,s1,l,0.62,0.26); }
    bar(s0,LS[0],0.62+H,s0,LS[1],0.62+H,0.28); bar(s0,LS[0],0.62+H,s1,LS[1],0.62+H,0.16); }
  const truss=new THREE.InstancedMesh(unit,GRN,mem.length); mem.forEach((m,i)=>truss.setMatrixAt(i,m)); truss.castShadow=true; truss.receiveShadow=true; G.add(truss);
  const gird=[]; const gb=(s1,l1,y1,s2,l2,y2,t)=>{ bar(s1,l1,y1,s2,l2,y2,t); gird.push(mem.pop()); };
  for(let s0=SEA_A; s0<SEA_B; s0+=30){ const s1=Math.min(SEA_B,s0+30); for(const l of [11.0,14.6]){ gb(s0,l,0.3,s1,l,0.3,1.1); gb(s0,l,1.25,s1,l,1.25,0.08); } }
  const gm=new THREE.InstancedMesh(unit,std('#5a8a6a',0.5,0.4),gird.length); gird.forEach((m,i)=>gm.setMatrixAt(i,m)); gm.castShadow=true; G.add(gm);
  const piers=[]; for(let s0=SEA_A+30; s0<SEA_B-10; s0+=60){ P(s0,2,0,V); const m=new THREE.Matrix4().compose(new THREE.Vector3(V.x,-2.6,V.z),new THREE.Quaternion().setFromAxisAngle(UP,rotY(s0)),new THREE.Vector3(12,6,3.2)); piers.push(m);
    P(s0,12.8,0,V); piers.push(new THREE.Matrix4().compose(new THREE.Vector3(V.x,-2.6,V.z),new THREE.Quaternion().setFromAxisAngle(UP,rotY(s0)),new THREE.Vector3(5.2,6,3.2))); }
  const pm=new THREE.InstancedMesh(unit,std('#b8b4aa',0.95),piers.length); piers.forEach((m,i)=>pm.setMatrixAt(i,m)); G.add(pm);
  // 4. the harbour at Kiriminato: a quay, container stacks, two gantry cranes
  const quay=(s,lat,w,d)=>{ P(s,lat,0,V); const q=new THREE.Mesh(new THREE.BoxGeometry(w,1.0,d),std('#a8a49a',0.9)); q.position.set(V.x,0.5,V.z); G.add(q); return V.clone(); };
  const qc=quay(SEA_A+45,-95,110,70); const CC=['#c84a3a','#3a6ab8','#e8a020','#2a8a6a','#8a8a8a','#d86a2a'];
  const ctr=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,2.6,6),new THREE.MeshStandardMaterial({roughness:0.7}),96); let ci=0;
  for(let r=0;r<8;r++) for(let c=0;c<4;c++) for(let h=0;h<3;h++){ if(ci>=96) break; const m=new THREE.Matrix4().makeTranslation(qc.x-38+r*9,1.0+1.3+h*2.6,qc.z+12+c*6.4); ctr.setMatrixAt(ci,m); ctr.setColorAt(ci,C2(CC[(r*7+c*3+h)%CC.length])); ci++; }
  ctr.count=ci; ctr.castShadow=true; G.add(ctr);
  const crane=(x,z)=>{ const w=std('#d84030',0.6,0.3), wh=std('#f2f0ea',0.6,0.3), g=new THREE.Group(); g.position.set(x,1,z); G.add(g);
    for(const [dx,dz] of [[-7,-5],[7,-5],[-7,5],[7,5]]){ const lg=new THREE.Mesh(new THREE.BoxGeometry(1,24,1),(dx>0)?w:wh); lg.position.set(dx,12,dz); g.add(lg); }
    const bm=new THREE.Mesh(new THREE.BoxGeometry(2,2,52),w); bm.position.set(0,25,-12); g.add(bm); const cab=new THREE.Mesh(new THREE.BoxGeometry(4,3,4),wh); cab.position.set(0,22.5,-14); g.add(cab);
    g.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); };
  crane(qc.x-30,qc.z-26); crane(qc.x+12,qc.z-26);
  // 5. an island with a lighthouse near Hoshikawa, and boats on the water
  P(SEA_B-170,95,0,V); const isl=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:C2('#6a7a4a'),flatShading:true,roughness:0.95})); isl.scale.set(34,7,24); isl.position.set(V.x,-1.5,V.z); G.add(isl);
  const lh=new THREE.Group(); lh.position.set(V.x+6,4.5,V.z); G.add(lh); const lw=std('#f4f2ec',0.6), lr=std('#c83a32',0.6);
  for(let k=0;k<5;k++){ const t=new THREE.Mesh(new THREE.CylinderGeometry(1.7-k*0.12,1.82-k*0.12,2.4,14),k%2?lr:lw); t.position.y=1.2+k*2.4; t.castShadow=true; lh.add(t); }
  const lamp=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,1.4,12),new THREE.MeshStandardMaterial({color:0xfff4c0,emissive:0xffe080,emissiveIntensity:0.8})); lamp.position.y=12.9; lh.add(lamp);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(1.4,1.4,12),lr); cap.position.y=14.3; lh.add(cap);
  const boats=[]; for(const [s0,lat,sp,c] of [[SEA_A+380,-140,4,'#f2f0ea'],[SEA_A+760,-260,-3,'#c84a3a'],[SEA_A+540,150,2.5,'#2a5a8a']]){ const b=new THREE.Group(); G.add(b);
    const hull=new THREE.Mesh(new THREE.BoxGeometry(5,1.6,16),std(c,0.6)); hull.position.y=0.8; b.add(hull); const bow=new THREE.Mesh(new THREE.ConeGeometry(2.5,4,4),std(c,0.6)); bow.rotation.x=Math.PI/2; bow.rotation.y=Math.PI/4; bow.position.set(0,0.8,10); bow.scale.set(1,1,0.6); b.add(bow);
    const cab=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.4,4.5),std('#f4f4f2',0.6)); cab.position.set(0,2.8,-3); b.add(cab); b.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); boats.push({b,s0,lat,sp}); }
  // 6. keep traffic and walkers off the water every frame
  const DYN=()=>{ const a=[busBody,scNew,carHead,carTail]; for(const k in JIM){ a.push(JIM[k].m,JIM[k].g); } return a; }; let dyn=null;
  function update(dt,t){ nt.offset.x=(t*0.004)%1; nt.offset.y=(t*0.0025)%1; boats.forEach(q=>{ const z=q.s0+((t*q.sp)%300); P(Math.min(SEA_B-40,Math.max(SEA_A+40,z)),q.lat,0,q.b.position); q.b.rotation.y=rotY(z)+(q.sp<0?Math.PI:0); q.b.position.y=0.15+Math.sin(t*1.3+q.lat)*0.15; });
    if(!dyn) dyn=DYN(); dyn.forEach(o=>{ if(!o||!o.isInstancedMesh) return; let ch=false; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M4); V.setFromMatrixPosition(M4); if((inZ(V.z)||THEME.killTraffic(-V.z))&&V.y>-50){ M4.elements[13]=-500; o.setMatrixAt(i,M4); ch=true; } } if(ch) o.instanceMatrix.needsUpdate=true; }); }
  // windsock and a "strong wind 60" board at the bridge head
  const sock=new THREE.Group(); P(SEA_A-20,-4.2,0,V); sock.position.copy(V); G.add(sock); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,6,8),std('#d8dcdf',0.4,0.6)); pole.position.y=3; sock.add(pole);
  const bag=new THREE.Group(); bag.position.set(0,5.8,0); sock.add(bag); for(let k=0;k<4;k++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.32-k*0.06,0.38-k*0.06,0.5,10,1,true),std(k%2?'#f4f4f0':'#d83a2a',0.7)); c.material.side=THREE.DoubleSide; c.rotation.z=Math.PI/2; c.position.x=0.25+k*0.5; bag.add(c); }
  const bt=document.createElement('canvas'); bt.width=128; bt.height=160; { const g=bt.getContext('2d'); g.fillStyle='#f2c21a'; g.fillRect(0,0,128,160); g.fillStyle='#111'; g.fillRect(6,6,116,148); g.fillStyle='#f2c21a'; g.font='bold 34px sans-serif'; g.textAlign='center'; g.fillText('強風',64,52); g.font='bold 64px Helvetica'; g.fillText('60',64,128); }
  const bTex=new THREE.CanvasTexture(bt); bTex.encoding=THREE.sRGBEncoding; const board=new THREE.Mesh(new THREE.PlaneGeometry(0.8,1.0),new THREE.MeshBasicMaterial({map:bTex})); P(SEA_A-60,-3.6,3.0,V); board.position.copy(V); board.rotation.y=rotY(SEA_A-60); G.add(board);
  const bp=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.6,8),std('#9aa0a6',0.5,0.5)); bp.position.set(V.x,1.3,V.z+0.02); G.add(bp);
  // sea sounds: gusting wind, the odd gull, a whoosh as each truss panel passes
  let A2=null, lastPanel=-1, warned=false, gullT=3;
  function audio(dt,t){ if(!ac||!bus) return; if(!A2){ A2={}; A2.wF=filt('bandpass',420,0.6); A2.wG=gn(0); wire(loopSrc(brownBuf),A2.wF,A2.wG,bus); A2.hF=filt('highpass',2400,0.5); A2.hG=gn(0); wire(loopSrc(noiseBuf),A2.hF,A2.hG,bus); }
    const T=ac.currentTime, on=inSea(pos)||Math.abs(pos-(SEA_A+SEA_B)/2)<(SEA_B-SEA_A)/2+150, wind=leg===2, gust=0.5+0.5*Math.sin(t*0.7)*Math.sin(t*0.23+1);
    A2.wG.gain.setTargetAtTime(on?(0.035+0.05*gust)*(wind?1.6:1)+v*0.0007:0,T,0.4); A2.wF.frequency.setTargetAtTime(300+gust*380,T,0.5); A2.hG.gain.setTargetAtTime(on?0.006+0.012*gust*(wind?1.5:1):0,T,0.4);
    if(inSea(pos)&&state==='run'){ const pn=Math.floor((pos-SEA_A)/12); if(pn!==lastPanel&&lastPanel>=0&&v>3) burst(650+v*14,'bandpass',0.09,Math.min(0.07,v*0.0028),0,0.7); lastPanel=pn; } else lastPanel=-1;
    gullT-=dt; if(on&&gullT<=0){ gullT=4+Math.random()*7; const n=2+Math.floor(Math.random()*2); for(let k=0;k<n;k++){ const t0=T+k*0.32, o=ac.createOscillator(), f=filt('bandpass',1900,2.5), g=ac.createGain(); o.type='triangle';
        o.frequency.setValueAtTime(1500,t0); o.frequency.linearRampToValueAtTime(2400,t0+0.07); o.frequency.linearRampToValueAtTime(1300,t0+0.24); g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.03,t0+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t0+0.26);
        o.connect(f); f.connect(g); g.connect(bus); if(revSend) g.connect(revSend); o.start(t0); o.stop(t0+0.3); } }
    if(leg===2&&state==='run'&&!warned&&pos>SEA_A-420&&pos<SEA_A){ warned=true; playClip('al_atsp',0.7); pop('強風規制  60km/h','#f2c21a'); } if(leg!==2) warned=false; }
  const up0=update; function update2(dt,t){ up0(dt,t); bag.rotation.y=0.25*Math.sin(t*1.7); bag.rotation.z=-0.08+0.06*Math.sin(t*3.1); nt.offset.x+=leg===2?dt*0.004:0; audio(dt,t); }
  return {update:update2,inZ,band}; })();
{ const ef0=effLim; effLim=function(p){ const l=ef0(p); return (leg===2&&inSea(p))?Math.min(l,60):l; }; }
{ const ut3=updateTraffic; updateTraffic=function(dt,p){ ut3(dt,p); SEA.update(dt||0.016,performance.now()/1000); }; }
