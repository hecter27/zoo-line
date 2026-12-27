// LOOP
// ═══════════════════════════════════════════════════════════════
setTOD(TOD); addEventListener('resize',queueResize); resize();
let lostGL=false;
glc.addEventListener('webglcontextlost',e=>{
  e.preventDefault(); lostGL=true; up();
  if(ac)ac.suspend().catch(()=>{});
  const info=document.createElement('div');
  info.id='glPause';info.textContent=txt('正在恢復畫面…','描画を復旧中…');
  info.style.cssText='position:absolute;inset:0;background:#081a22dc;display:grid;place-items:center;color:white;font:18px sans-serif;z-index:99';
  document.body.append(info);
});
glc.addEventListener('webglcontextrestored',()=>{
  document.getElementById('glPause')?.remove(); lostGL=false;last=0;acc=0;
  renderer.setPixelRatio(resolution);lastSlice=-1e6;resize();
  if(ac&&!document.hidden&&!SHIFT.paused)ac.resume().catch(()=>{});
});
let accF=0; let last=0, acc=0; const STEP=1/60, camPos=new THREE.Vector3(), look=new THREE.Vector3();
function frame(now){ requestAnimationFrame(frame);
  if(document.hidden||lostGL){last=0;return;}
  if(state==='intro'){if(WALK.active)WALK.render(now);last=0;return;}
  if(SHIFT.paused||state==='over'||state==='done'){SHIFT.controls();last=0;return;}
  if(last&&now-last<frameInterval-1)return;
  SHIFT.controls();
  const elapsed=last?(now-last)/1000:STEP; last=now;
  const dt=elapsed>.5?STEP:Math.min(.12,elapsed); acc+=dt;
  if(elapsed<.5)tuneResolution(elapsed);
  while(acc>=STEP){ acc-=STEP; if(state==='run') step(STEP); else if(state==='boarding') boarding(STEP); airModel(STEP); }
  if(state==='stopped') resultT+=dt; pops.forEach(q=>q.t+=dt); pops=pops.filter(q=>q.t<2.6);
  if(annT>0) annT-=dt; if(hornT>0) hornT-=dt; bump*=0.86;
  doorTiming(dt);updatePools(pos); updateOncoming(dt); updateXings(dt); updateLife(dt); sound();
  const shake=(Math.random()-0.5)*0.006*Math.min(1,v/12), sway=Math.sin(now*0.0011)*0.018*Math.min(1,v/14)+Math.sin(now*0.0027)*0.008*Math.min(1,v/14);
  accF+=( (state==='run'?accel(v):0) - accF)*Math.min(1,dt*2.5);
  P(pos,-0.42+sway,3.05+bump*0.02*Math.min(1,v/10)+shake,camPos); P(pos+45,-0.42,2.15-accF*0.32,look);
  camera.position.copy(camPos); camera.lookAt(look); if(window.DBG_CAM){ camera.position.copy(DBG_CAM.p); camera.lookAt(DBG_CAM.t); } else camera.rotateZ((slope(pos+30)-slope(pos-10))*v*0.022+sway*0.25);
  if(camMode==='platform'&&!window.DBG_CAM){ cineT+=dt; const lgc=L();
    if(cineT<REPLAY){
      const u=clamp(cineT/(REPLAY-1.2),0,1); replayS=histPos(rStart+(tStop-rStart)*u)+(lgc.stopS-pos)*smooth(u); const hs=replayS;
      const fov=cineT<3.25?(LY.port?62:40):34;
      if(camera.fov!==fov){ camera.fov=fov; camera.updateProjectionMatrix(); }
      // A short establishing shot reveals each station before the
      // platform camera picks up the last metres of the stop.
      if(cineT<3.25){
        const u=smooth(cineT/3.25);
        // Stay between the platform edge and the catenary supports.
        P(lgc.stopS+(LY.port?18:15.3)-u*1.87,-6.86+u*1.01,4.91-u*.62,camPos);
        P(lgc.stopS-12,LY.port?-2.17:.38,4.1,look);
      }else{
        P(lgc.stopS+10,-3.4,PLAT_Y+1.6,camPos);P(Math.min(hs,lgc.stopS)-30,-.6,2.2,look);
      }
      camera.position.copy(camPos); camera.lookAt(look); }
    else { if(replayS!=null||pendingK!=null){ replayS=null; openDoors(); camera.fov=camFov0; camera.updateProjectionMatrix(); }
      const k=clamp((cineT-REPLAY)/9,0,1), e=k*k*(3-2*k);
      const marker=pos-DOOR_F[1]*CAR_L;
      P(marker-2.17+e*3.15,LY.port?-6.9:-6.18,PLAT_Y+1.68+e*.231,camPos);
      P(marker,-1.84,PLAT_Y+1.02,look); camera.position.copy(camPos); camera.lookAt(look);
      if(cineT>REPLAY+9.5){ camMode='cab'; resultT=Math.max(resultT,2.7);  } } }
  CAB.orient(dt);updateWorld(); sky.position.copy(camera.position); sunSpr.position.copy(camera.position).addScaledVector(sunDir,Q_LOW?415:770);
  sun.position.copy(camPos).addScaledVector(sunDir,280); P(pos+40,0,0,sun.target.position); sun.target.updateMatrixWorld(); updateLight(now); NIGHT_FX.update(); RAIN.update(dt);
  ATM.tick(dt); VISTA.tick(dt);
  renderer.autoClear=false; renderer.clear(); if(ebCine){ updateEB(dt); const ex=renderer.toneMappingExposure; renderer.toneMappingExposure=ebScene.userData.exposure||ex; renderer.render(ebScene,ebCam); renderer.toneMappingExposure=ex; drawEBHud(); return; } CAB.mirror(now);renderer.render(scene,camera); CAB.render(now); drawCab(); samplePerformance(now); }
updatePools(0); drawPeople(0);
const menu=document.getElementById('intro');
menu.querySelector('.go').firstChild.nodeValue='運転開始 ';
menu.classList.remove('loading'); SHIFT.setup();WALK.setup();
document.getElementById('load3').remove();
requestAnimationFrame(frame);
