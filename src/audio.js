// AUDIO — all synthesised
// ═══════════════════════════════════════════════════════════════
let ac=null, master, bus, revSend, noiseBuf, brownBuf; const A={};
const hasPan=()=>ac && typeof ac.createStereoPanner==='function';
function mkBuf(kind){ const len=ac.sampleRate*3, b=ac.createBuffer(1,len,ac.sampleRate), d=b.getChannelData(0); let l=0;
  for(let i=0;i<len;i++){ const w=Math.random()*2-1; if(kind==='brown'){ l=(l+0.02*w)/1.02; d[i]=l*3.5; } else d[i]=w; } return b; }
function mkIR(sec,dec){ const len=Math.floor(ac.sampleRate*sec), b=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,dec); } return b; }
const loopSrc=buf=>{ const x=ac.createBufferSource(); x.buffer=buf; x.loop=true; x.start(0,Math.random()*2); return x; };
const filt=(type,f,q)=>{ const x=ac.createBiquadFilter(); x.type=type; x.frequency.value=f; if(q!=null) x.Q.value=q; return x; };
const gn=v=>{ const g=ac.createGain(); g.gain.value=v||0; return g; };
const osc=(type,f)=>{ const o=ac.createOscillator(); o.type=type; o.frequency.value=f; o.start(); return o; };
function wire(...n){ for(let i=0;i<n.length-1;i++) n[i].connect(n[i+1]); return n[n.length-1]; }
function audioInit(){
  if(ac){ if(ac.state!=='running') ac.resume(); return; }
  try{ ac=new (window.AudioContext||window.webkitAudioContext)();
    const u=ac.createBufferSource(); u.buffer=ac.createBuffer(1,1,22050); u.connect(ac.destination); u.start(0); if(ac.state!=='running') ac.resume();
    master=gn(.94*volume); const cmp=ac.createDynamicsCompressor(); cmp.threshold.value=-16; cmp.knee.value=10; cmp.ratio.value=5; cmp.attack.value=0.004; cmp.release.value=0.25;
    wire(master,cmp,ac.destination);
    bus=gn(0.55); setTimeout(loadClips,0); const eqL=ac.createBiquadFilter(); eqL.type='lowshelf'; eqL.frequency.value=110; eqL.gain.value=-5;
    const eqH=ac.createBiquadFilter(); eqH.type='highshelf'; eqH.frequency.value=2500; eqH.gain.value=-6; wire(bus,eqL,eqH,master);
    const rev=ac.createConvolver(); rev.buffer=mkIR(Q_LOW?1.15:2.4,3.0); revSend=gn(0.08); wire(eqH,revSend,rev,master);
    noiseBuf=mkBuf('white'); brownBuf=mkBuf('brown');
    // traction: VVVF carrier whine + motor harmonics (also sings under regenerative braking)
    A.invLP=filt('lowpass',1900,0.5); A.invLP.connect(bus);
    A.car=osc('sine',900); A.carF=filt('bandpass',900,0.9); A.carG=gn(); wire(A.car,A.carF,A.carG,A.invLP);
    A.car2=osc('sine',1800); A.car2G=gn(); wire(A.car2,A.car2G,bus);
    A.car3=osc('sine',1530); A.car3F=filt('bandpass',1530,1.2); A.car3G=gn(); wire(A.car3,A.car3F,A.car3G,A.invLP);
    // inverter FM: the carrier is modulated at twice the motor frequency, so its sidebands climb with speed
    A.carMod=osc('sine',10); A.carModG=gn(0); A.carMod.connect(A.carModG); A.carModG.connect(A.car.frequency);
    A.m12=osc('triangle',400); A.m12F=filt('bandpass',400,3); A.m12G=gn(0); wire(A.m12,A.m12F,A.m12G,A.invLP);
    A.fanF=filt('bandpass',170,1.1); A.fanG=gn(0); wire(loopSrc(noiseBuf),A.fanF,A.fanG,bus);
    // running layers: rolling roar that breathes, bogie hunting, rail hum
    const br=osc('sine',0.37), brG=gn(0.045); A.breath=brG; br.connect(brG);
    const hu=osc('sine',1.3), huG=gn(0.03); A.hunt=huG; hu.connect(huG);
    A.hum=osc('triangle',55); A.humF=filt('lowpass',220,0.7); A.humG=gn(); wire(A.hum,A.humF,A.humG,bus);
    // brakes: shoe friction (mid band, not hiss) and the electric-brake hum
    A.frF=filt('bandpass',1250,0.8); A.frG=gn(); wire(loopSrc(noiseBuf),A.frF,A.frG,bus);
    A.frL=filt('bandpass',380,0.9); A.frLG=gn(); wire(loopSrc(brownBuf),A.frL,A.frLG,bus);
    A.gear=osc('sine',260); A.gear2=osc('triangle',484); A.gearG=gn(); A.gear2G=gn(); wire(A.gear,A.gearG,bus); wire(A.gear2,A.gear2G,bus);
    const gw=osc('sine',0.9), gwG=gn(0.25); A.gearAM=gn(1); wire(gw,gwG,A.gearAM.gain); A.gearG.disconnect(); wire(A.gearG,A.gearAM,bus);
    A.roarF=filt('bandpass',520,0.9); A.roarG=gn(); wire(loopSrc(noiseBuf),A.roarF,A.roarG,bus);
    A.mot=osc('triangle',60); A.motG=gn(); wire(A.mot,A.motG,bus);
    A.mot2=osc('sine',180); A.mot2G=gn(); wire(A.mot2,A.mot2G,bus);
    // rolling: body rumble, wheel hiss, wind
    A.rumF=filt('lowpass',420,0.7); A.rumG=gn(); wire(loopSrc(brownBuf),filt('highpass',75,0.7),A.rumF,A.rumG,bus);
    A.midF=filt('bandpass',230,0.8); A.midG=gn(); wire(loopSrc(noiseBuf),A.midF,A.midG,bus);
    A.hissF=filt('bandpass',1800,0.8); A.hissG=gn(); wire(loopSrc(noiseBuf),A.hissF,A.hissG,bus);
    A.windF=filt('bandpass',700,0.5); A.windG=gn(); wire(loopSrc(noiseBuf),A.windF,A.windG,bus);
    A.flF=filt('bandpass',5200,18); A.flG=gn(); wire(loopSrc(noiseBuf),A.flF,A.flG,bus);
    A.brdF=filt('bandpass',300,2.2); A.brdG=gn(); wire(loopSrc(noiseBuf),A.brdF,A.brdG,bus);
    A.rainF=filt('bandpass',3800,0.6); A.rainG=gn(0); wire(loopSrc(noiseBuf),A.rainF,A.rainG,bus); A.rain2F=filt('lowpass',700,0.7); A.rain2G=gn(0); wire(loopSrc(brownBuf),A.rain2F,A.rain2G,bus);
    A.parF=filt('bandpass',420,0.8); A.parG=gn(); A.parP=hasPan()?ac.createStereoPanner():null; if(A.parP){ A.parP.pan.value=0.6; wire(loopSrc(brownBuf),A.parF,A.parG,A.parP,bus); } else wire(loopSrc(brownBuf),A.parF,A.parG,bus);
    const rg1=osc('sine',173), rg2=osc('sine',259); A.ringG=gn(); rg1.connect(A.ringG); rg2.connect(A.ringG); A.ringG.connect(bus);
    // brake squeal just before the stop
    A.sq1=osc('sine',2900); A.sq2=osc('sine',4380); A.sqG=gn(); A.sq1.connect(A.sqG); const s2=gn(0.4); wire(A.sq2,s2,A.sqG); A.sqG.connect(bus);
    const vib=osc('sine',6.5), vibG=gn(38); wire(vib,vibG,A.sq1.frequency); vibG.connect(A.sq2.frequency);
    // air brake friction + compressor
    A.brF=filt('highpass',2400); A.brG=gn(); wire(loopSrc(noiseBuf),A.brF,A.brG,bus);
    A.cpG=gn(); wire(loopSrc(brownBuf),filt('lowpass',170),A.cpG,bus);
    const cpl=osc('sine',23), cplG=gn(0.02); wire(cpl,cplG,A.cpG.gain);
    // cab ambience: air-con hum
    A.acG=gn(0.008); wire(loopSrc(brownBuf),filt('lowpass',420),A.acG,bus); const hum=osc('sine',100), humG=gn(0.004); wire(hum,humG,bus);
    // platform crowd murmur
    A.crG=gn(); const crAM=gn(0.6); wire(loopSrc(brownBuf),filt('bandpass',540,0.6),crAM,A.crG,bus);
    const crl=osc('sine',0.27), crlG=gn(0.35); wire(crl,crlG,crAM.gain);
    const cr2=gn(); wire(loopSrc(noiseBuf),filt('bandpass',1500,1.2),cr2,A.crG); cr2.gain.value=0.15;
  }catch(e){}
}
function carrierFreq(kmh){ const fm=Math.max(1,kmh*2.9);
  if(kmh<9) return 1050+kmh*9;  if(kmh<16) return fm*27; if(kmh<25) return fm*15;
  if(kmh<34) return fm*9;      if(kmh<44) return fm*5;  if(kmh<55) return fm*3; return fm*1.6; }
function stationNear(){ return STATIONS.some(st=>pos>st.s-PLAT_BACK-30 && pos<st.s+PLAT_FWD+10); }
function sound(){ if(!ac||!A.car) return; if(ac.currentTime-lastSound<.031) return; lastSound=ac.currentTime; mixScene(); const kmh=v*3.6, T=ac.currentTime, fm=Math.max(1,kmh*2.9);
  const power=notch>0&&state==='run', regen=notch<0&&notch!==-9&&kmh>7, load=power?notch/5:(regen?(-notch)/8*0.8:0);
  const fo=Math.max(0.5,kmh*1.52), mix=clamp((kmh-30)/16,0,1), cf=kmh<4?900+kmh*62:1150;
  A.car.frequency.setTargetAtTime(cf,T,0.03); A.carF.frequency.setTargetAtTime(cf,T,0.05);
  A.carMod.frequency.setTargetAtTime(2*fo,T,0.03); A.carModG.gain.setTargetAtTime(Math.min(cf*0.45,70+fo*3.2),T,0.05);
  A.car2.frequency.setTargetAtTime(2*fo,T,0.03); A.car3.frequency.setTargetAtTime(6*fo,T,0.03); A.car3F.frequency.setTargetAtTime(6*fo,T,0.03);
  A.m12.frequency.setTargetAtTime(12*fo,T,0.03); A.m12F.frequency.setTargetAtTime(12*fo,T,0.03);
  { const on=power||regen; if(on!==A.lastOn){ A.lastOn=on; if(state==='run'){ burst(3200,'highpass',0.035,0.03,0); thunk(0.05); } } }
  A.fanG.gain.setTargetAtTime(load>0.55?0.012+load*0.01:0,T,0.8);
  const gf=kmh*3.8; A.gear.frequency.setTargetAtTime(Math.max(20,gf),T,0.05); A.gear2.frequency.setTargetAtTime(Math.max(40,gf*1.86),T,0.05);
  const gl=kmh>3?Math.min(1,kmh/40)*(0.018+load*0.022):0; A.gearG.gain.setTargetAtTime(gl,T,0.12); A.gear2G.gain.setTargetAtTime(gl*0.45,T,0.12);
  A.roarF.frequency.setTargetAtTime(480+kmh*5,T,0.3); A.roarG.gain.setTargetAtTime(Math.min(0.36,kmh*0.0052),T,0.25);
  const cg=(beds.motor?.67:1)*(load>0?(0.016+load*0.032):(kmh>3?0.0025:0));
  A.carG.gain.setTargetAtTime(cg*0.38*(1-mix*0.85),T,0.09); A.car2G.gain.setTargetAtTime(cg*(0.22+0.45*mix),T,0.09); A.car3G.gain.setTargetAtTime(cg*(0.16+0.32*mix),T,0.09); A.m12G.gain.setTargetAtTime(cg*0.1*(0.5+mix),T,0.09);
  if(!A.lfoOn&&A.breath){ A.lfoOn=true; A.breath.connect(A.roarG.gain); A.hunt.connect(A.rumG.gain); }
  A.hum.frequency.setTargetAtTime(40+kmh*0.9,T,0.3); A.humG.gain.setTargetAtTime(kmh>2?Math.min(0.05,kmh*0.0008):0,T,0.3);
  const bf=notch<0&&v>0.15?clamp(bc/3.5,0,1):0; A.frG.gain.setTargetAtTime(bf*Math.min(1,v/5)*0.05,T,0.12); A.frLG.gain.setTargetAtTime(bf*Math.min(1,v/4)*0.07,T,0.12);
  A.frF.frequency.setTargetAtTime(900+kmh*9,T,0.2);
  A.mot.frequency.setTargetAtTime(fm*2,T,0.05); A.mot2.frequency.setTargetAtTime(fm*6.2,T,0.05);
  A.motG.gain.setTargetAtTime(kmh>0.5?0.010+load*0.030:0,T,0.1); A.mot2G.gain.setTargetAtTime(kmh>0.5?load*0.012:0,T,0.1);
  { const d=par.active?(pos>par.head?pos-par.head:pos<par.head-TRAIN_LEN?par.head-TRAIN_LEN-pos:0):999; A.parG.gain.setTargetAtTime(par.active?Math.max(0,1-d/160)*0.22*Math.min(1,par.v/14):0,T,0.3); A.parF.frequency.setTargetAtTime(260+par.v*14,T,0.3); }
  { const r=WX==='rain'&&!inTunnel(); A.rainG.gain.setTargetAtTime(r?levels.ambient*(.016+v*.00044):0,T,0.6); A.rain2G.gain.setTargetAtTime(r?.025*levels.ambient:0,T,0.6); if(r&&levels.ambient&&Math.random()<0.14) burst(4500+Math.random()*3500,'highpass',0.006+Math.random()*0.01,0.012,0); }
  const ob=onBridge(pos); A.rumF.frequency.setTargetAtTime(260+kmh*6,T,0.2); A.midF.frequency.setTargetAtTime(180+kmh*1.6,T,0.3); A.midG.gain.setTargetAtTime(Math.min(0.24,kmh*0.0035)*(ob?1.4:1),T,0.25); A.rumG.gain.setTargetAtTime(Math.min(0.36,kmh*0.0055*(ob?1.6:1)),T,0.2);
  A.brdG.gain.setTargetAtTime(ob?Math.min(0.16,kmh*0.0034):0,T,0.25); A.ringG.gain.setTargetAtTime(ob?Math.min(0.018,kmh*0.0004):0,T,0.3);
  if(kmh>12 && Math.random()<kmh*0.0007) burst(3800+Math.random()*2000,'highpass',0.02+Math.random()*0.03,0.012+Math.random()*0.014,0);
  A.hissG.gain.setTargetAtTime(Math.min(0.022,kmh*0.00035),T,0.2);
  A.windF.frequency.setTargetAtTime(500+kmh*10,T,0.3); A.windG.gain.setTargetAtTime(Math.pow(kmh/100,2)*0.09,T,0.3);
  const curv=Math.abs(slope(pos+12)-slope(pos-12)); A.flG.gain.setTargetAtTime(kmh>22&&curv>0.018?Math.min(0.05,(curv-0.018)*1.6)*(kmh/60):0,T,0.25);
  const squeal=notch<0&&kmh<11&&kmh>0.4; A.sqG.gain.setTargetAtTime(squeal?0.003+0.006*(1-kmh/11):0,T,squeal?0.15:0.05);
  A.brG.gain.setTargetAtTime(notch<0&&v>0.2&&!regen?Math.min(0.02,(-notch)*0.003)*Math.min(1,v/6):0,T,0.06);
  A.cpG.gain.setTargetAtTime(comp?0.05:0,T,0.4);
  const inSt=stationNear(); A.crG.gain.setTargetAtTime(inSt?0.045*clamp(1-kmh/25,0.15,1):0,T,0.6);
  revSend.gain.setTargetAtTime(inTunnel()?.52:inSt?.26:nearBridge(pos)?.34:.07,T,0.4);
}
// every axle of every car crosses the joint in turn: the "tatan… tatan…" rhythm
const AXLES=[]; for(let c=0;c<CAR_N;c++) for(const b of [-6.9,6.9]) for(const x of [-1.05,1.05]) AXLES.push({d:c*CAR_PITCH+CAR_L/2+b+x,c});
function clackAt(t,vol,c,pan,hardness=1){ try{ const o=ac.createOscillator(), og=ac.createGain(); o.type='sine';
    o.frequency.setValueAtTime((105-c*5)*hardness,t); o.frequency.exponentialRampToValueAtTime(42,t+0.08);
    og.gain.setValueAtTime(vol*1.35,t); og.gain.exponentialRampToValueAtTime(0.0008,t+0.09);
    const s=ac.createBufferSource(); s.buffer=noiseBuf; const f=filt('bandpass',(720-c*50)*hardness,1.1), g=ac.createGain();
    g.gain.setValueAtTime(vol*0.75,t); g.gain.exponentialRampToValueAtTime(0.0008,t+0.045);
    let out=bus; if(pan&&hasPan()){ const p=ac.createStereoPanner(); p.pan.value=pan; p.connect(bus); out=p; }
    o.connect(og); og.connect(out); s.connect(f); f.connect(g); g.connect(out);
    o.start(t); o.stop(t+0.1); s.start(t,Math.random()*2); s.stop(t+0.06); }catch(e){} }
// Fire at the current axle position, not at an estimated future time.
// Braking, pausing, retrying or stopping now leaves no queued wheel impacts.
const frogs=[[0,1],[8.5,1.25],[13.5,.8]];
function trackSound(prev,now){
  if(!ac||!volume||v<.3||now<=prev||ac.state!=='running')return;
  const T=ac.currentTime,near=L().startS+48,far=L().stopS-PLAT_BACK-70;
  const count=Q_LOW?(thermal>=3?4:8):16;
  const base=Math.min(.238,.044+v*.011);
  for(let j=0;j<count;j++){
    const {d,c}=AXLES[j],a=prev-d,b=now-d;
    const rail=Math.floor(b/12.5)*12.5;
    if(a<rail&&(rail%25===0||onBridge(rail))){
      const hard=inSea(rail)?1.18:onBridge(rail)?.864:inTunnel()?.94:1;
      clackAt(T,base*Math.pow(.65,c),c,(j%2?.085:-.085),hard);
    }
    const at=b<near+30?near:far;
    if(b<at||a>=at+13.5)continue;
    for(const [x,mult] of frogs){
      if(a<at+x&&b>=at+x)clackAt(T,base*1.16*mult*Math.pow(.69,c),c,x===8.5?.26:-.21,x===8.5?1.46:1.18);
    }
  }
}
function burst(f,type,dur,vol,delay,q){ if(!ac) return; try{ const T=ac.currentTime+(delay||0), x=ac.createBufferSource(); x.buffer=noiseBuf;
  const fl=filt(type,f,q), g=ac.createGain(); g.gain.setValueAtTime(vol,T); g.gain.exponentialRampToValueAtTime(0.001,T+dur);
  x.connect(fl); fl.connect(g); g.connect(bus); x.start(T,Math.random()*2); x.stop(T+dur+0.02); }catch(e){} }
function notchFX(n0,n1){ if(n0===n1) return; const d=Math.sign(n1-n0), steps=Math.abs(n1-n0), pat=[];
  for(let i=1;i<=steps;i++){ const n=n0+d*i, dl=(i-1)*0.032;
    if(n===-9){ burst(1800,'bandpass',0.05,0.35,dl,1.2); thunk(0.32,dl); }
    else if(n===0){ burst(2400,'bandpass',0.03,0.3,dl,1.4); thunk(0.14,dl); }
    else { burst(3400,'bandpass',0.018,0.22,dl,1.8); burst(1200,'bandpass',0.012,0.08,dl+0.004,1.2); }
    pat.push(n===0?22:n===-9?40:12); if(i<steps) pat.push(20); }
  if(n1===-9) HAPTIC.eb(); else HAPTIC.play(pat); }

function hiss(vol,dur){ burst(3200,'highpass',dur||0.7,vol,0); }
function thunk(vol,delay){ if(!ac) return; try{ const T=ac.currentTime+(delay||0), o=ac.createOscillator(), g=ac.createGain(); o.type='sine';
  o.frequency.setValueAtTime(90,T); o.frequency.exponentialRampToValueAtTime(38,T+0.18); g.gain.setValueAtTime(vol,T); g.gain.exponentialRampToValueAtTime(0.001,T+0.22);
  o.connect(g); g.connect(bus); o.start(T); o.stop(T+0.25); }catch(e){} }
function note(fq,at,dur,vol,type){ if(!ac) return; try{ const T=ac.currentTime+at, o=ac.createOscillator(), g=ac.createGain(); o.type=type||'sine'; o.frequency.value=fq;
  g.gain.setValueAtTime(0.0001,T); g.gain.exponentialRampToValueAtTime(vol,T+0.015); g.gain.exponentialRampToValueAtTime(0.0008,T+dur);
  o.connect(g); g.connect(bus); o.start(T); o.stop(T+dur+0.05); }catch(e){} }
const mf=m=>440*Math.pow(2,(m-69)/12);
function bellNote(m,at,vol){ const f=mf(m); note(f,at,1.5,vol); note(f*2,at,0.9,vol*0.5); note(f*3,at,0.5,vol*0.25); note(f*4.2,at,0.3,vol*0.12); note(f/2,at,1.2,vol*0.35); }
// a different departure melody for every station
const MELODY=[[[72,1],[76,1],[79,1],[84,2],[81,1],[79,1],[76,2],[79,3]],
  [[69,1],[72,1],[76,2],[74,1],[72,1],[74,2],[76,1],[79,3]],
  [[76,1],[74,1],[72,1],[74,1],[76,2],[76,2],[79,1],[81,3]],
  [[67,1],[71,1],[74,1],[79,2],[78,1],[76,1],[74,2],[71,3]],
  [[74,2],[78,1],[81,1],[83,2],[81,1],[78,1],[76,1],[74,3]]];
function melody(i){ let at=0.1; const m=MELODY[i%MELODY.length], beat=0.23;
  for(let r=0;r<2;r++) m.forEach(([n,d])=>{ bellNote(n,at,0.085); at+=d*beat; }); return at; }
function doorChime(){ for(let k=0;k<3;k++){ note(1320,k*0.55,0.32,0.08); note(1047,k*0.55+0.22,0.4,0.08); } }
function atsDing(){ note(1760,0,1.4,0.07); note(2637,0,0.9,0.03); }
let hornAt=0, hornAir=false; function horn(){ hornT=.5; playClip('hornE',.95); hornAt=performance.now(); hornAir=false; }
function xingStrike(k,vol,pan){ if(!ac) return; try{ const T=ac.currentTime; let out=bus;
  if(hasPan()){ const p=ac.createStereoPanner(); p.pan.value=pan; p.connect(bus); out=p; }
  [[k?780:880,1],[k?1250:1400,0.5],[k?2010:2230,0.25]].forEach(([f,a])=>{ const o=ac.createOscillator(), g=ac.createGain(); o.type='sine'; o.frequency.value=f;
    g.gain.setValueAtTime(vol*a,T); g.gain.exponentialRampToValueAtTime(0.0006,T+0.34); o.connect(g); g.connect(out); o.start(T); o.stop(T+0.36); }); }catch(e){} }
function passBy(){
  oncoming.axle=0;
  if(!ac)return;
  const T=ac.currentTime,dt=TRAIN_LEN/(v+(oncoming.type==='exp'?24:17));
  const air=ac.createBufferSource(),filter=filt('lowpass',3700,.63),g=gn(.0001);
  air.buffer=noiseBuf;air.loop=true;
  filter.frequency.exponentialRampToValueAtTime(890,T+dt);
  g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(.242,T+.081);
  g.gain.exponentialRampToValueAtTime(.076,T+dt-.19);
  g.gain.exponentialRampToValueAtTime(.0001,T+dt+.52);
  if(hasPan()){
    const pan=ac.createStereoPanner();pan.pan.value=.68-.16*Math.sin(CAB.yaw);
    wire(air,filter,g,pan,bus);
  }else wire(air,filter,g,bus);
  air.start(T);air.stop(T+dt+.58);
}
function farHorn(){ if(!ac) return; try{ const T=ac.currentTime;
  [[392,0.07],[494,0.045]].forEach(([f,vol])=>{ const o=ac.createOscillator(), g=ac.createGain(); o.type='sawtooth';
    o.frequency.setValueAtTime(f*1.06,T); o.frequency.linearRampToValueAtTime(f*0.94,T+1.3);
    g.gain.setValueAtTime(0.0001,T); g.gain.exponentialRampToValueAtTime(vol,T+0.05); g.gain.exponentialRampToValueAtTime(0.001,T+1.3);
    const lp=filt('lowpass',1800); o.connect(lp); lp.connect(g); g.connect(bus); o.start(T); o.stop(T+1.35); }); }catch(e){} }
// the driver's pointing-and-calling — the voice of every Japanese cab video
let callVoice=null;
// recorded Japanese announcements and the driver's calls, decoded once the audio is unlocked
const CLIPBUF={}; let clipBusy=0;
const CALLS={'出發，進行！':'c_shuppatsu','閉塞，進行！':'c_heisoku','平交道，好！':'c_fumikiri','限速八十五！':'c_seigen85','限速解除！':'c_kaijo','進站，進行！':'c_jonai','停車，好！':'c_teisha','ATS作動！':'c_ats','限速八十五，預告！':'c_yokoku85'};
function callOut(txt){ const k=CALLS[txt]; if(k) playClip(k,0.8); }
