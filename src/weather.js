// ═══ light & shade: sky reflections, drifting cloud shade, and the night lighting ═══
const envPM=new THREE.PMREMGenerator(renderer); let envRT=null;
function envFromSky(){ try{ if(Q_LOW) return; skyTex.mapping=THREE.EquirectangularReflectionMapping; if(envRT) envRT.dispose(); envRT=envPM.fromEquirectangular(skyTex); scene.environment=envRT.texture; }catch(e){} }
// stainless bodies and painted cars reflect the sky instead of looking like plastic
{ const swap=new Map();
  for(const k in TMAT){ const T=TMAT[k]; for(const part of ['side','front','tail']){ const o=T[part]; const n=new THREE.MeshStandardMaterial({map:o.map,emissiveMap:o.emissiveMap,emissive:o.emissive,emissiveIntensity:o.emissiveIntensity,
      metalness:part==='side'?0.55:0.35,roughness:part==='side'?0.34:0.22,envMapIntensity:0.9});
      // The LED displays and the metal panels stay clear. Only the window
      // band catches the moving horizon on a passing train.
      n.customProgramCacheKey=()=>part==='side'?'sideGlass':'cabGlass';
      n.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float pane=smoothstep(${part==='side'?'.432,.45':'.43,.45'},vUv.y)*(1.-smoothstep(${part==='side'?'.79,.805':'.81,.843'},vUv.y));
          float glazing=pane*(1.-smoothstep(.11,.34,dot(diffuseColor.rgb,vec3(.3,.53,.17))));
          float highlight=smoothstep(-.03,.195,ray.y);
          gl_FragColor.rgb+=glazing*(.018+highlight*.12)*vec3(.49,.76,1.)*clamp(ambientLightColor.g*3.,.09,1.);
          #include <tonemapping_fragment>
        `);
      };
      swap.set(o,n); T[part]=n; } }
  const roofN=new THREE.MeshStandardMaterial({color:mRoof.color,metalness:0.6,roughness:0.45}); swap.set(mRoof,roofN);
  scene.traverse(o=>{ if(!o.isMesh) return; if(Array.isArray(o.material)) o.material=o.material.map(q=>swap.get(q)||q); else if(swap.has(o.material)) o.material=swap.get(o.material); });
}
let CLOUDF=1;
const NIGHT_FX=(()=>{ const head=new THREE.SpotLight(C(0xfff0d8),5,260,0.3,0.55,1.1); scene.add(head.target);
  const pl=[]; for(let k=0;k<(Q_LOW?2:6);k++) pl.push(new THREE.PointLight(C(0xfff2dc),1.8,26,1.6));
  const lp=new Float32Array(lamps.length*3); lamps.forEach((q,i)=>{ P(q.s,q.lat-q.sd*1.3,6.0,_v); lp.set([_v.x,_v.y,_v.z],i*3); });
  const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(lp,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({map:glowTex,color:C(0xffd8a0),size:4.5,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})); pts.visible=false; pts.frustumCulled=false; scene.add(pts);
  const sp=new Float32Array(900*3); for(let k=0;k<900;k++){ const a=Math.random()*Math.PI*2, e=0.06+Math.pow(Math.random(),0.7)*1.4; sp.set([Math.cos(e)*Math.sin(a)*(Q_LOW?425:795),Math.sin(e)*(Q_LOW?425:795),Math.cos(e)*Math.cos(a)*(Q_LOW?425:795)],k*3); }
  const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:C(0xfff8e8),size:1.6,sizeAttenuation:false,transparent:true,opacity:0.85,depthWrite:false,fog:false,toneMapped:false})); stars.visible=false; stars.frustumCulled=false; stars.renderOrder=-1; scene.add(stars);
  let on=false; return { setHigh(h){ head.intensity=h?5:2.6; head.distance=h?260:110; head.angle=h?0.3:0.42; }, set(n){ stars.visible=n&&WX!=='rain'; if(n===on) return; on=n; pts.visible=n; stars.visible=n&&WX!=='rain'; [head,...pl].forEach(L=>{ if(n) scene.add(L); else scene.remove(L); }); },
    update(){ if(!on) return; stars.position.copy(camPos); P(pos+1,-0.4,2.3,head.position); P(pos+70,0,0.6,head.target.position); head.target.updateMatrixWorld();
      let k0=0,bd=1e9; STATIONS.forEach((st,k)=>{ const d=Math.abs(st.s-60-pos); if(d<bd){ bd=d; k0=k; } }); const st=STATIONS[k0];
      // The two lamp slots available on mobile previously illuminated
      // only the middle of the platform. Reuse them under the active canopy.
      const at=CINEMA.canopy();
      pl.forEach((light,k)=>{
        if(at!==null&&k<2){
          P(at+(k?2.17:-1.72),k?-2.54:-4.81,PLAT_Y+3.12,light.position);
          light.intensity=k?.93:1.32;
        }else{
          const left=k<4,idx=left?k:k-4;
          light.position.set(left?-4.2:8.3,PLAT_Y+3.5,-(st.s-118+idx*(left?40:70)));
          light.intensity=1.8;
        }
      }); } }; })();
function updateLight(now){ if(TOD==='night'||WX==='rain'){ CLOUDF=WX==='rain'?0.7:1; return; } const t=now/1000;
  const n=0.5+0.5*Math.sin(t*0.043)*Math.cos(t*0.027+0.7); CLOUDF=0.8+0.2*n; sun.intensity=SUN_BASE*CLOUDF; }
// ═══ passenger comfort, weather and the rush hour ═══
let comfort=100, comfMin=100, comfA=0, lastA=0, slipT=0, WX='clear', RUSH=false;
function comfortMark(minimum,rush){
  const grade=minimum>=80?1:minimum<50?-1:0;
  return {minimum:Math.floor(minimum),grade,points:grade*(rush?250:150),seconds:grade>0?2:grade<0?-3:0};
}
const comfortColor=value=>value>=80?'#75efc6':value>=50?'#ffd27a':'#ff8066';
function doorsSecured(){return !doorOpen&&ownOpen<.001&&hdOpen<.001&&!EXCHANGE.occupied();}
function updComfort(v0,dt){ const a=(v-v0)/dt; const j=(a-lastA)*Math.min(12,1/dt); lastA+=j*dt; comfA=a;
  if(state!=='run') return; const k=RUSH?1.5:1;
  comfort-=(Math.max(0,Math.abs(j)-1.2)*dt*4+Math.max(0,Math.abs(a)-1.05)*dt*22)*k; if(notch===-9&&v>2) comfort-=dt*12*k;
  comfort=Math.min(100,Math.max(0,comfort+dt*1.2)); comfMin=Math.min(comfMin,comfort); if(slipT>0) slipT-=dt; }
function setRush(on){ RUSH=on; }
const RAIN=(()=>{ const N=Q_LOW?650:1450, pos3=new Float32Array(N*6), sp=[]; for(let i=0;i<N;i++){ sp.push([(Math.random()-0.5)*70,Math.random()*32,-Math.random()*90+10]); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos3,3));
  const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:C(0xc8d0d8),transparent:true,opacity:0.45,depthWrite:false,fog:true})); m.frustumCulled=false; m.visible=false; scene.add(m);
  const drops=[]; let wip=0, wdir=1, wipT=0;
  return { m, drops, update(dt){ if(WX!=='rain'||inTunnel()){ m.visible=false; return; } m.visible=true; m.position.copy(camera.position);
      const fall=22*dt, streak=0.9+v*0.02; for(let i=0;i<N;i++){ const d=sp[i]; d[1]-=fall; d[2]+=v*dt*0.6; if(d[1]<-2){ d[1]+=32; d[2]=-Math.random()*90+10; } if(d[2]>12) d[2]-=100;
        const j=i*6;pos3[j]=d[0];pos3[j+1]=d[1];pos3[j+2]=d[2];pos3[j+3]=d[0]+.05;pos3[j+4]=d[1]+streak;pos3[j+5]=d[2]-v*.02; } g.attributes.position.needsUpdate=true;
      if(Math.random()<dt*(26+v*1.4)) drops.push({x:Math.random(),y:Math.random(),r:1.2+Math.random()*2.6,a:0.8});
      wipT+=dt; if(typeof CTRL!=='undefined'&&!CTRL.wiper){ if(wip>0) wip=Math.max(0,wip-dt*1.5); } else wip+=wdir*dt*1.5; if(wip>1){ wip=1; wdir=-1; if(ac){thunk(.035);burst(940,'bandpass',.29,.023,0,1.6);} } if(wip<0){ wip=0; wdir=1;if(ac)burst(735,"bandpass",.25,.02,0,1.5); }
      if(drops.length>(typeof CTRL!=='undefined'&&!CTRL.wiper?(Q_LOW?210:480):(Q_LOW?108:245))) drops.splice(0,drops.length-(typeof CTRL!=='undefined'&&!CTRL.wiper?(Q_LOW?210:480):(Q_LOW?108:245))); },
    wiper(){ return wip; } }; })();
function setWeather(w){ WX=w; setTOD(TOD); }
function applyWeather(){ const rain=WX==='rain';
  if(rain){ paintSky(TOD==='night'?'night':'rain'); sun.intensity=SUN_BASE=TOD==='night'?0.2:0.55; hemiLight.intensity=TOD==='night'?0.3:1.05; hemiLight.color.copy(TOD==='night'?C(0x2a3446):C(0xb8c0c8));
    scene.fog.color.copy(TOD==='night'?C(0x10141a):C(0x9aa2aa)); scene.fog.near=25; scene.fog.far=TOD==='night'?300:380; renderer.toneMappingExposure=TOD==='night'?1.25:1.0; sunSpr.material.opacity=0; } }
function bladeAngle(){return -.094-(WX==='rain'?RAIN.wiper()*2.46:0);}
function bladePose(){
  return {x:W*.143,y:LY.yDash-H*.09,len:Math.min(W*.675,H*.387)};
}
function drawRainGlass(g){
  if(WX!=='rain')return;
  const yTop=LY.yTop,yDash=LY.indicators.y-4,pw=W*(LY.port?.075:.055);
  const {x:px,y:py,len:Lw}=bladePose(),ang=bladeAngle();
  g.save(); g.beginPath(); g.moveTo(pw,yTop); g.lineTo(W-pw,yTop); g.lineTo(W-pw*0.62,yDash); g.lineTo(pw*0.62,yDash); g.closePath(); g.clip();
  g.fillStyle='rgba(180,190,200,0.08)'; g.fillRect(0,yTop,W,yDash-yTop);
  RAIN.drops.forEach(d=>{ const x=pw+d.x*(W-2*pw), y=yTop+d.y*(yDash-yTop), dx=x-px, dy=y-py, a=Math.atan2(dy,dx);
    if(Math.hypot(dx,dy)<Lw&&a<ang+0.06&&a>ang-0.06) d.a=0; if(d.a<=0) return;
    g.fillStyle=`rgba(210,220,230,${0.35*d.a})`; g.beginPath(); g.ellipse(x,y,d.r,d.r*1.25,0,0,6.28); g.fill(); g.fillStyle=`rgba(255,255,255,${0.5*d.a})`; g.fillRect(x-d.r*0.3,y-d.r*0.5,1,1); });
  for(let i=RAIN.drops.length-1;i>=0;i--) if(RAIN.drops[i].a<=0) RAIN.drops.splice(i,1);
  g.restore(); }
