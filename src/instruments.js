// time of day: the reference video is a bright weekday afternoon; dusk is the golden-hour look
const SKY={ day:[[0,'#5d8ec8'],[0.25,'#8db4e0'],[0.40,'#94c4e2'],[0.47,'#d8e8ea'],[0.50,'#dfe6ea'],[0.52,'#b8b8b0'],[1,'#6a6458']],
            rain:[[0,'#6a727a'],[0.3,'#848c94'],[0.45,'#9aa2aa'],[0.5,'#a4aab0'],[0.52,'#8a8e90'],[1,'#5a5e60']],
            night:[[0,'#050a18'],[0.3,'#0c1630'],[0.44,'#1c2a48'],[0.5,'#2a3450'],[0.52,'#141820'],[1,'#0a0c10']],
            dusk:[[0,'#22427a'],[0.25,'#4d74ac'],[0.40,'#8ca6c8'],[0.465,'#ffb97b'],[0.50,'#ffc697'],[0.52,'#b8a080'],[1,'#5a4c3e']] };
const hemiLight=scene.children.find(o=>o.isHemisphereLight);
let SUN_BASE=3.4;
let lastSky='';
function paintSky(m){
  if(m===lastSky)return;
  lastSky=m;
  const c=skyTex.image.getContext('2d'), w=2048, h=1024;
  c.setTransform(skyTex.image.width/w,0,0,skyTex.image.height/h,0,0);
  const gr=c.createLinearGradient(0,0,0,h);
  SKY[m].forEach(([o,col])=>gr.addColorStop(o,col)); c.fillStyle=gr; c.fillRect(0,0,w,h);
  let seed=77; const r=()=>((seed=seed*16807%2147483647)/2147483647);
  // cumulus: flat bases, soft tops, thinning toward the zenith
  const cloudCol=m==='day'?[255,255,255]:[255,226,196], shade=m==='day'?[196,206,222]:[196,150,130];
  if(m==='night'){
    const mx=w*0.62, my=h*0.28, mg=c.createRadialGradient(mx,my,2,mx,my,60); mg.addColorStop(0,'rgba(255,250,230,1)'); mg.addColorStop(0.12,'rgba(250,245,225,0.95)'); mg.addColorStop(0.2,'rgba(200,210,240,0.25)'); mg.addColorStop(1,'rgba(160,180,230,0)'); c.fillStyle=mg; c.fillRect(mx-60,my-60,120,120);
    const cg=c.createLinearGradient(0,h*0.44,0,h*0.5); cg.addColorStop(0,'rgba(255,170,90,0)'); cg.addColorStop(1,'rgba(255,170,90,0.22)'); c.fillStyle=cg; c.fillRect(0,h*0.44,w,h*0.06); skyTex.needsUpdate=true; return; }
  if(m==='rain'){ for(let k=0;k<60;k++){ const cx=r()*w, cy=h*(0.1+r()*0.38), rw=120+r()*260; const g2=c.createRadialGradient(cx,cy,0,cx,cy,rw); g2.addColorStop(0,'rgba(110,116,122,0.5)'); g2.addColorStop(1,'rgba(110,116,122,0)'); c.fillStyle=g2; c.fillRect(cx-rw,cy-rw,rw*2,rw*2); } skyTex.needsUpdate=true; return; }
  const shade2=m==='day'?[206,214,228]:[200,150,130];
  for(let k=0;k<8;k++){ const cx=r()*w, cy=h*(0.24+r()*0.22), cw=50+r()*170, ch=cw*(0.32+r()*0.22);
    for(const off of [0,w,-w]){ if(cx+off<-cw||cx+off>w+cw) continue;
      for(let j=0;j<26;j++){ const px=cx+off+(r()-0.5)*cw, u=r(), py=cy-u*ch, rr=cw*(0.10+r()*0.16)*(1-u*0.35);
        const col=u>0.45?cloudCol:u>0.2?[(cloudCol[0]+shade2[0])/2,(cloudCol[1]+shade2[1])/2,(cloudCol[2]+shade2[2])/2]:shade2;
        const g2=c.createRadialGradient(px,py,0,px,py,rr); g2.addColorStop(0,`rgba(${col[0]},${col[1]},${col[2]},0.8)`); g2.addColorStop(0.55,`rgba(${col[0]},${col[1]},${col[2]},0.35)`); g2.addColorStop(1,`rgba(${col[0]},${col[1]},${col[2]},0)`);
        c.fillStyle=g2; c.fillRect(px-rr,py-rr,rr*2,rr*2); } } }
  for(let k=0;k<30;k++){ const cy=h*(0.10+r()*0.2), cx=r()*w, L=160+r()*420; c.strokeStyle=`rgba(255,255,255,${m==='day'?0.22:0.16})`; c.lineWidth=2+r()*5; c.lineCap='round';
    c.beginPath(); c.moveTo(cx,cy); c.quadraticCurveTo(cx+L*0.5,cy-8-r()*14,cx+L,cy+r()*10); c.stroke(); }
  { const gb=c.createLinearGradient(0,h*0.42,0,h*0.5); gb.addColorStop(0,'rgba(255,255,255,0)'); gb.addColorStop(1,m==='day'?'rgba(235,238,242,0.55)':'rgba(240,200,170,0.5)'); c.fillStyle=gb; c.fillRect(0,h*0.42,w,h*0.08); }
  for(let k=0;k<10;k++){ const cy=h*(0.12+r()*0.18), cx=r()*w; c.fillStyle=`rgba(255,255,255,${m==='day'?0.10:0.08})`; c.beginPath(); c.ellipse(cx,cy,120+r()*260,5+r()*9,0,0,6.28); c.fill(); }
  horizon(c,w,h,m,r);
  skyTex.needsUpdate=true; }
function setTOD(m){ TOD=m; paintSky(WX==='rain'&&m!=='night'?'rain':m);
  if(m==='day'){ sunDir.set(-0.38,0.70,-0.60).normalize(); sun.color.copy(C(0xfff6e8)); sun.intensity=2.7; hemiLight.color.copy(C(0xc8dcf0)); hemiLight.groundColor.copy(C(0x6a6050)); hemiLight.intensity=1.15;
    scene.fog.color.copy(C(0xd8e0e6)); scene.fog.near=55; scene.fog.far=Q_LOW?430:700; renderer.toneMappingExposure=.89; sunSpr.material.opacity=0.75; }
  else if(m==='dusk'){ sunDir.set(-.24,.18,-.92).normalize(); sun.color.copy(C(0xffd2a0)); sun.intensity=2.65; hemiLight.color.copy(C(0xb8cae2)); hemiLight.groundColor.copy(C(0x4a3a2a)); hemiLight.intensity=0.72;
    scene.fog.color.copy(C(0xc6ad8e)); scene.fog.near=42; scene.fog.far=Q_LOW?425:620; renderer.toneMappingExposure=0.92; sunSpr.material.opacity=1; }
  else { sunDir.set(0.35,0.62,-0.5).normalize(); sun.color.copy(C(0x9fb6e0)); sun.intensity=0.42; hemiLight.color.copy(C(0x3a4c70)); hemiLight.groundColor.copy(C(0x16140f)); hemiLight.intensity=0.38;
    scene.fog.color.copy(C(0x141a26)); scene.fog.near=60; scene.fog.far=420; renderer.toneMappingExposure=1.3; sunSpr.material.opacity=0; }
  SUN_BASE=sun.intensity; const night=m==='night';
  const em=m==='day'?0.08:night?1.25:0.55; bldMats.forEach(mm=>mm.emissiveIntensity=em); for(const k in TMAT) TMAT[k].side.emissiveIntensity=m==='day'?0.12:night?1.0:0.5; houseMat.emissiveIntensity=m==='day'?0.05:night?1.1:0.5;
  try{ NIGHT_FX.set(night); }catch(e){} try{ applyWeather(); }catch(e){} try{ envFromSky(); }catch(e){}
   }
// ═══════════════════════════════════════════════════════════════
let TOD='day';
function drawCab(){ if(FIN.on)return; const g=hx; g.textBaseline='alphabetic'; g.setTransform(DPR,0,0,DPR,0,0); g.clearRect(0,0,W,H); const lg=L();
  if(state==='intro') return;
  if(STORY.subtitle)return;
  if(OPEN.on){OPEN.caption(g);return;}
  if(camMode==='platform'){CINEMA.caption(g);return;}
  drawDesk(g); drawStopGauge(g); drawPops(g); SHIFT.guidance(g);
  if(state==='stopped'&&result&&resultT>2.6){ const rows=[['停止誤差',(result.err>=0?'+':'')+result.err.toFixed(0)+' cm'],['定時誤差',(result.late>=0?'+':'')+result.late.toFixed(1)+' 秒']];
    const r=result.ride,signed=n=>(n>0?'+':'')+n;
    if(r)rows.push(['乗り心地  最低 '+r.minimum+'%',signed(r.points)+' 点  '+signed(r.seconds)+' 秒',r.grade>0?'#12654e':r.grade<0?'#ac392a':'#68491c']);
    for(const q of [...result.bonus,...result.pen]){
      if(q[3]==='comfort')continue;
      rows.push([q[0],(q[1]?signed(q[1])+' 点   ':'')+signed(q[2])+' 秒',q[2]>0?'#1f7a4a':'#b8201a']);
    }
    rows.push(['持ち時間',(result.dBank>=0?'+':'')+result.dBank+' 秒  →  '+Math.max(0,bank)+' 秒',result.dBank>=0?'#1f7a4a':'#b8201a']);
    panel(result.over?'オーバーラン':'到着  '+lg.to.name,rows,result.score,SHIFT.practice?txt('輕觸查看練習結果','タップで練習結果へ'):bank<=0?'持ち時間切れ · タップ':leg<LEGS.length-1?'タップで発車':'タップで結果へ'); }
}
// the Densha-de-GO-style stop gauge: appears inside 70 m, zooms to centimetres inside 8 m
function drawStopGauge(g){
  const r=L().stopS-pos;
  if(state!=='run'||r>70||r<-6||Math.abs(CAB.yaw)>.12)return;
  const fine=r<8,scale=fine?10:70,left=W*(LY.port?.085:.07),right=LY.lever.x-10;
  const w=Math.min(right-left-16,440),x=(left+right-w)*.5,y=LY.yDash-91;
  const at=m=>x+w*(.82-.78*m/scale);
  const cur=clamp(at(r),x,x+w),ok=Math.abs(r)<=.5;
  const tone=ok?'#83fcb0':r< -BERTH_TOLERANCE?'#ff7b67':'#ffd58b';
  g.save();enamel(g,x-8,y,w+16,63,7,finish(g,y,63,'#153239f7','#07151ef5'),fine?'#e5c875':'#538a87');
  ink(g,txt('停車位置','停止位置'),x,y+11,11,'#b5d9d5','left');
  ink(g,fine?Math.round(r*100)+' cm':r.toFixed(1)+' m',x+w,y+11,15,tone,'right');
  const step=fine?1:10;
  g.fillStyle='#41565c';g.fillRect(x,y+21,w,1);
  const band=fine?.5:BERTH_TOLERANCE;
  if(fine){g.fillStyle='#e3bf5733';g.fillRect(at(BERTH_TOLERANCE),y+24,at(-BERTH_TOLERANCE)-at(BERTH_TOLERANCE),22);}
  g.fillStyle='#4ad79e66';g.fillRect(at(band),y+24,at(-band)-at(band),22);
  for(let i=-2;i<=10;i++){
    const m=i*step,u=at(m);if(u<x-1||u>x+w)continue;
    g.fillStyle=i?'#91a5ad':'#fff';g.fillRect(u-1,y+(i?37:24),i?1:2,i?9:22);
    ink(g,m,u,y+54,10,m<0?'#ff9980':i?'#cee1e1':'#9af3c4');
  }
  // Same deceleration curve as the simulation, including adhesion in rain.
  // A hollow diamond is the projected stop. The solid pointer is the cab.
  if(v>.15&&notch<0&&SHIFT.showPrediction()){
    // The simulation updates speed before position. Correct the half
    // tick of travel that a continuous integral includes at the start.
    const runout=Math.max(0,stoppingDistance(-notch)-v*STEP*.5);
    const rest=r-runout,end=at(rest);
    const px=clamp(end,cur,x+w-2),py=y+31;
    const color=Math.abs(rest)<=band?'#8fffc7':rest < -band?'#ff9076':'#8bdaf1';
    g.strokeStyle=color;g.lineWidth=1.5;g.beginPath();
    g.moveTo(cur,py);g.lineTo(px-4,py);g.stroke();
    if(end>x+w-2){
      g.fillStyle=color;g.beginPath();g.moveTo(px-6,py-4);g.lineTo(px,py);
      g.lineTo(px-6,py+4);g.closePath();g.fill();
    }else if(px-cur>7){
      g.fillStyle='#07222b';g.beginPath();g.moveTo(px,py-4.6);g.lineTo(px+4.6,py);
      g.lineTo(px,py+4.6);g.lineTo(px-4.6,py);g.closePath();g.fill();g.stroke();
    }
  }
  g.fillStyle=tone;g.fillRect(x,y+44,cur-x,2);
  g.beginPath();g.moveTo(cur,y+43);g.lineTo(cur-6,y+26);g.lineTo(cur+6,y+26);g.closePath();g.fill();
  g.restore();
}
function drawPops(g){ let y=LY.yTop+H*(LY.port?0.22:0.23); const cx=(W*0.07+LY.lever.x)/2;
  pops.forEach(q=>{ const a=q.t<0.2?q.t/0.2:q.t>2.0?Math.max(0,(2.6-q.t)/0.6):1, rise=q.t*6;
    g.globalAlpha=a; g.font='bold '+(q.big?26:17)+'px '+FONT_ZH; g.textAlign='center';
    g.lineWidth=5; g.strokeStyle='rgba(0,0,0,0.75)'; g.strokeText(q.txt,cx,y-rise); g.fillStyle=q.col; g.fillText(q.txt,cx,y-rise);
    y+=q.big?34:26; }); g.globalAlpha=1; }
function panel(title,rows,score,foot){ const g=hx, pw=Math.min(W*0.86,360), rh=Math.min(21,(H*.86-118)/rows.length), phh=Math.min(H*0.86,118+rows.length*rh), px=W/2-pw/2, py=Math.max(10,(H-phh)/2-14);
  g.fillStyle='rgba(0,0,0,0.45)'; g.fillRect(0,0,W,H); g.save(); g.shadowColor='rgba(0,0,0,0.6)'; g.shadowBlur=18; g.fillStyle='#efe9da'; g.fillRect(px,py,pw,phh); g.restore();
  g.fillStyle='rgba(0,0,0,0.04)'; for(let y=py;y<py+phh;y+=3) g.fillRect(px,y,pw,1); g.fillStyle=LINE.color; g.fillRect(px,py,pw,6);
  g.fillStyle='#222'; g.textAlign='center'; g.font='bold 17px '+FONT_ZH; g.fillText(title,W/2,py+32);
  g.font='10px '+FONT_ZH; g.fillStyle='#777'; g.fillText('運転記録 · '+LINE.name+' '+LINE.train+'M',W/2,py+48);
  rows.forEach((r,i)=>{ const y=py+72+i*rh; g.font=Math.min(13,rh-.4)+'px '+FONT_ZH; g.fillStyle='#414749'; g.textAlign='left'; g.fillText(r[0],px+15,y,pw*.53-15);
    g.fillStyle=r[2]||'#111'; g.textAlign='right'; g.fillText(r[1],px+pw-15,y,pw*.47-19); });
  g.textAlign='center'; g.fillStyle='#b8201a'; g.font='bold 30px Courier New'; g.fillText(score,W/2-14,py+phh-18);
  g.strokeStyle='#b8201a'; g.lineWidth=2; g.beginPath(); g.arc(W/2+60,py+phh-28,17,0,6.28); g.stroke(); g.font='bold 12px '+FONT_ZH; g.fillText('検',W/2+60,py+phh-24);
  g.fillStyle='#ddd'; g.font='12px '+FONT_ZH; g.fillText(foot,W/2,Math.min(H-8,py+phh+24)); }
// ═══════════════════════════════════════════════════════════════
// Public leaderboard on the production host, with a local best list.
// ═══════════════════════════════════════════════════════════════
const lsGet=(k,d)=>{ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } };
const lsSet=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
let finalScore=0, finalStations=0, finalEntry=null, myName=lsGet('drive_name',null);
if(!myName){ myName='HH'+Math.floor(1000+Math.random()*9000); lsSet('drive_name',myName); }
// difficulty multipliers: rain and the commuter rush are harder, so they pay more
const MULT={rain:1.2,rush:1.15};
function multOf(wx,rush){ return +(((wx==='rain')?MULT.rain:1)*(rush?MULT.rush:1)).toFixed(2); }
// title from the average points per leg driven and the share of PERFECTs (stop + on-time, two chances per leg)
function titleOf(avg,pr,clear){ return clear&&avg>=1500&&pr>=0.7?'名人':avg>=1250&&pr>=0.4?'ベテラン':avg>=900?'一人前':'見習い'; }
const reachTxt=st=>st>=STATIONS.length-1?STATIONS[st].name+'まで · 全線':STATIONS[st].name+'まで';
const rkOf=e=>e.st*1e6+e.score;   // first by stations reached, then by score
const normE=q=>{ const st=clamp((q.st??q.stations)|0,0,STATIONS.length-1); return {name:String(q.name||'—').slice(0,8),st,score:q.score|0,perf:q.perf|0,title:q.title||'',wx:q.wx||'',rush:!!q.rush,rk:st*1e6+(q.score|0)}; };
const SUPA={ url:'https://eyhqfkbajoltsyxbneps.supabase.co', key:'sb_publishable_UQ1KJiNvlOaInbguwZxrjA_KmvH-WfV' };
// one anonymous id per device: the board keeps each device's best run
const DEVICE_ID=(()=>{ let id=lsGet('drive_dev_id',''); if(!id){ id=(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16))); lsSet('drive_dev_id',id); } return id; })();
var runT0=performance.now();   // set when a run starts; the server rejects runs that were impossibly short
const SB=(()=>{ const on=()=>!!(SUPA.url&&SUPA.key)&&location.hostname==='hecter27.github.io';
  const hdr=()=>{ const h={'apikey':SUPA.key,'Content-Type':'application/json'}; if(/^eyJ/.test(SUPA.key)) h.Authorization='Bearer '+SUPA.key; return h; };
  const base=()=>SUPA.url.replace(/\/+$/,'');
  async function top(){ if(!on()) return null; try{ const r=await fetch(base()+'/rest/v1/scores?select=name,st,score,perf,title,wx,rush&order=st.desc,score.desc&limit=30',{headers:hdr()}); if(!r.ok) return null; return (await r.json()).map(normE); }catch(e){ return null; } }
  async function submit(e){ if(!on()||DEV.on||SHIFT.practice) return false; try{ const r=await fetch(base()+'/rest/v1/rpc/submit_score',{method:'POST',headers:hdr(),body:JSON.stringify({p_id:DEVICE_ID,p_name:e.name,p_st:e.st,p_score:e.score,p_perf:e.perf,p_title:e.title||'',p_wx:e.wx||'',p_rush:!!e.rush,p_secs:Math.round((performance.now()-runT0)/1000)})});
      if(!r.ok){ const t=await r.text(); SB.last=/NG_NAME/.test(t)?'name':/TOO_SOON/.test(t)?'soon':'bad'; return false; } SB.last=''; return true; }catch(err){ SB.last='net'; return false; } }
  return {on,top,submit,last:''}; })();
function renderList(rows,hdr,mine){ document.getElementById('lbH').textContent=hdr; const ol=document.getElementById('lbList'); ol.innerHTML='';
  if(!rows.length){ const li=document.createElement('li'); li.textContent='まだ記録がありません'; ol.appendChild(li); return; }
  rows.forEach((q,i)=>{ const li=document.createElement('li'); if(mine&&q.name===mine.name&&q.score===mine.score&&q.st===mine.st) li.className='me';
    const a=document.createElement('div'); a.className='l1'; const n=document.createElement('span'); n.textContent=(i+1)+'. '+q.name; const s=document.createElement('span'); s.textContent=q.score.toLocaleString()+' 点'; a.append(n,s);
    const b=document.createElement('div'); b.className='l2'; b.textContent=reachTxt(Math.min(q.st,STATIONS.length-1))+' · PERFECT '+q.perf+(q.title?' · '+q.title:'')+(q.wx==='rain'?' · 雨':'')+(q.rush?' · ラッシュ':''); li.append(a,b); ol.appendChild(li); }); }
async function showBoard(mine){ const local=lsGet('drive_lb',[]).map(normE).sort((x,y)=>y.rk-x.rk).slice(0,10); renderList(local,'ランキング · この端末',mine);
  const e=finalEntry;
  const remote=await SB.top();
  if(remote&&remote.length&&finalEntry===e)renderList(remote,'世界ランキング',mine);
}
function showFinal(clear){ if(finalShown) return; for(const track of Object.values(beds))track.level.gain.setTargetAtTime(0,ac.currentTime,.22); if(bus&&ac)bus.gain.setTargetAtTime(0,ac.currentTime,.3); finalShown=true; finalStations=clear?LEGS.length:leg+(state==='stopped'||clear?1:0);
  const st=Math.min(finalStations,STATIONS.length-1), k0=DEV.on?DEV.start:0, legs=Math.max(1,st-k0), rain=WX==='rain', mult=multOf(WX,RUSH);
  const bonus=clear?Math.max(0,bank)*50:0, base=total+bonus; finalScore=Math.round(base*mult);
  const avg=total/legs, pr=perfN/(2*legs), title=titleOf(avg,pr,clear);
  finalEntry={name:myName,st,score:finalScore,perf:perfN,title,wx:rain?'rain':'',rush:!!RUSH}; finalEntry.rk=rkOf(finalEntry);
  document.getElementById('lbT').textContent=clear?'全線運転完了':'運転終了';
  document.getElementById('lbR').textContent=title; document.getElementById('lbS').textContent=finalScore.toLocaleString()+' 点';
  const ch=document.getElementById('lbC'); ch.innerHTML=''; [['到達',reachTxt(st)],['PERFECT',perfN+' / '+legs*2],['倍率','×'+mult.toFixed(2)+(rain?' 雨':'')+(RUSH?' ラッシュ':'')]].forEach(([k,v])=>{ const d=document.createElement('div'); d.className='chip'; const a=document.createElement('b'); a.textContent=k; const b=document.createElement('span'); b.textContent=v; d.append(a,b); ch.appendChild(d); });
  const parts=['各駅得点 '+total.toLocaleString()]; if(clear) parts.push('持ち時間 '+Math.max(0,bank)+' 秒 × 50'); let sub=parts.join(' + ')+(mult!==1?'  → ×'+mult.toFixed(2):''); if(!clear) sub+=(bank<=0?' · 持ち時間切れ':'');
  const devRun=DEV.on||SHIFT.practice; if(devRun) sub+=' · 開発モードのため登録されません';
  document.getElementById('lbSub').textContent=sub;
  document.getElementById('lbName').value=myName; document.getElementById('lbIn').style.display=devRun?'none':''; document.getElementById('lb').style.display='flex'; document.getElementById('lb').scrollTop=0;
  if(clear){ playClip('thanks',0.9,true); } showBoard(null);SHIFT.finish(clear); }
document.getElementById('lbGo').addEventListener('click',async e=>{ e.stopPropagation(); if(DEV.on||SHIFT.practice||!finalEntry)return; const nm=(document.getElementById('lbName').value||myName).toUpperCase().replace(/[^A-Z0-9\u3040-\u30ff\u4e00-\u9fff]/g,'').slice(0,8)||myName;
  myName=nm; lsSet('drive_name',nm); const mine=Object.assign({},finalEntry,{name:nm}); const lb=lsGet('drive_lb',[]).map(normE); lb.push(mine); lsSet('drive_lb',lb.sort((x,y)=>y.rk-x.rk).slice(0,30));
  document.getElementById('lbIn').style.display='none'; document.getElementById('lbH').textContent='登録中…';
  if(SB.on()){
    const ok=await SB.submit(mine);
    if(!ok){document.getElementById('lbSub').textContent+=zh?' · 僅儲存於本機':' · この端末にのみ保存';}
  }
  showBoard(mine); });

document.getElementById('lbAgain').addEventListener('click',e=>{ e.stopPropagation(); resetAll(); });
['touchstart','mousedown'].forEach(ev=>document.getElementById('lb').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
// ═══════════════════════════════════════════════════════════════
// EMERGENCY BRAKE — a cut to the passenger saloon: straps swing, people are thrown forward
// ═══════════════════════════════════════════════════════════════
let ebCine=null,ebScene=null,ebCam=null,ebShown=false;
