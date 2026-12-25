// Shared animal meshes. Joint transforms drive long strides, with local flex and eyelid poses.
const LP=(()=>{
const col=h=>new THREE.Color(h).convertSRGBToLinear();
// stations: [z,y,rx,ry,x]; paint(c,n,base) -> THREE.Color for a face centre c and normal n
function loft(st,seg,base,paint,jit){ const pos=[],cols=[],rings=[]; const b=col(base);
  for(let i=0;i<st.length;i++){ const a=st[Math.max(0,i-1)], nx=st[Math.min(st.length-1,i+1)], q=st[i];
    const t=new THREE.Vector3((nx[4]||0)-(a[4]||0),nx[1]-a[1],nx[0]-a[0]).normalize(); let up=new THREE.Vector3(0,1,0); if(Math.abs(t.dot(up))>0.92) up.set(0,0,-1);
    const sd=new THREE.Vector3(-1,0,0).addScaledVector(t,t.x).normalize(), u2=new THREE.Vector3().crossVectors(sd,t).normalize(), ring=[];
    for(let k=0;k<seg;k++){ const an=k/seg*Math.PI*2+Math.PI/seg, j=1+(jit==null?0.022:jit)*Math.sin(i*7.3+k*3.1)*Math.cos(i*2.1+k*5.7);
      ring.push(new THREE.Vector3(q[4]||0,q[1],q[0]).addScaledVector(sd,Math.cos(an)*q[2]*j).addScaledVector(u2,Math.sin(an)*q[3]*j)); } rings.push(ring); }
  let RI=0; const tri=(A,Bv,Cv)=>{ const cen=A.clone().add(Bv).add(Cv).multiplyScalar(1/3), n=new THREE.Vector3().subVectors(Bv,A).cross(new THREE.Vector3().subVectors(Cv,A)).normalize();
    const c=(paint?paint(cen,n,b,RI):b).clone().multiplyScalar(0.94+0.09*Math.abs(Math.sin(cen.x*41+cen.y*29+cen.z*37)));
    for(const v of [A,Bv,Cv]){ pos.push(v.x,v.y,v.z); cols.push(c.r,c.g,c.b); } };
  for(let i=0;i<rings.length-1;i++){ RI=i; for(let k=0;k<seg;k++){ const A=rings[i][k],Bv=rings[i][(k+1)%seg],D=rings[i+1][k],E=rings[i+1][(k+1)%seg]; tri(A,D,Bv); tri(Bv,D,E); } } RI=-1;
  for(const [ri,dir] of [[0,-1],[rings.length-1,1]]){ const r=rings[ri], cen=r.reduce((m,v)=>m.add(v),new THREE.Vector3()).multiplyScalar(1/seg);
    for(let k=0;k<seg;k++){ if(dir<0) tri(cen,r[(k+1)%seg],r[k]); else tri(cen,r[k],r[(k+1)%seg]); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3)); g.computeVertexNormals();
  const normal=g.attributes.normal, avg=new Map(), ids=[];
  for(let i=0;i<normal.count;i++){
    const key=pos[i*3]+','+pos[i*3+1]+','+pos[i*3+2];ids.push(key);
    if(!avg.has(key))avg.set(key,new THREE.Vector3());
    avg.get(key).add(new THREE.Vector3().fromBufferAttribute(normal,i));
  }
  for(let i=0;i<normal.count;i++){
    const n=avg.get(ids[i]).normalize();normal.setXYZ(i,n.x,n.y,n.z);
  }
  return g; }
const MAT=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.94,envMapIntensity:.28,side:THREE.DoubleSide});
// Directional coat grain in model space. No per-frame allocation or shell layers.
const nap=ctex(256,256,(g,w,h)=>{
  g.fillStyle='#cdcdcd';g.fillRect(0,0,w,h);
  for(let i=0;i<12700;i++){
    const x=Math.random()*w,y=Math.random()*h,a=Math.round(Math.random()*127+128);
    g.strokeStyle='rgba('+a+','+a+','+a+',.62)';g.lineWidth=.5+Math.random()*.8;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(.13*x+.04*y)*1.3,y+2+Math.random()*8);g.stroke();
  }
},true,true);
MAT.onBeforeCompile=shader=>{
  shader.uniforms.coat={value:nap};
  shader.vertexShader='varying vec3 furP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfurP=position;');
  shader.fragmentShader='varying vec3 furP; uniform sampler2D coat;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
    'vec2 uvCoat=vec2(furP.x+furP.z*.67,furP.y+.20*abs(furP.x)); float pile=texture2D(coat,uvCoat*3.4).r; float coatPatch=texture2D(coat,uvCoat*.47).g;'+
    'diffuseColor.rgb*=clamp(.99+(pile-.76)*1.16+(coatPatch-.76)*.63,.58,1.28);');
};
// Morph weights are local to each animal. Only the rest mesh and target are
// shared, so a herd can walk and blink out of phase in the same shader.
const flexible=MAT.clone();flexible.morphTargets=true;flexible.onBeforeCompile=MAT.onBeforeCompile;
function kneeFlex(mesh,front,span){
  const g=mesh.geometry,p=g.attributes.position,b=p.clone();
  for(let i=0;i<p.count;i++){
    const t=clamp(-p.getY(i)/span,0,1);
    const curve=Math.sin(t*Math.PI);
    b.setY(i,p.getY(i)+span*.095*t*t);
    b.setZ(i,p.getZ(i)+span*(front?-.20:.19)*curve);
  }
  g.morphAttributes.position=[b];mesh.material=flexible;mesh.updateMorphTargets();
}
const dens=(st,k)=>{ const out=[]; for(let i=0;i<st.length-1;i++) for(let j=0;j<k;j++){ const t=j/k, a=st[i], b=st[i+1]; out.push(a.map((v,m)=>v+((b[m]||0)-v)*t)); } out.push(st[st.length-1]); return out; };
// paint rules
const belly=(light,th)=>(c,n,b)=>n.y<(th==null?-0.35:th)?col(light):b;
const stripes=(dark,k,th,light)=>(c,n,b)=>Math.sin(c.z*k+Math.sin(c.y*9)*1.2)>th?col(dark):(light&&n.y<-0.35?col(light):b);
const patches=(dark,th)=>(c,n,b)=>Math.sin(c.x*23+c.z*17)*Math.cos(c.y*13+c.z*11)>th?col(dark):b;
const hoof=(dark,h)=>(c,n,b)=>c.y<h?col(dark):b;
function kit(G){ const add=(g,m)=>{ const o=new THREE.Mesh(g,m||MAT); o.castShadow=o.receiveShadow=true; G.add(o); return o; };
  return { body:(st,base,paint,seg,jit)=>add(loft(st,Math.max(10,seg||10),base,paint,jit)),
    leg:(x,pts,base,paint,seg)=>{ const [pz,py]=pts[0], g=new THREE.Bone(); g.position.set(x,py,pz); G.add(g);
      g.userData.start=py;g.userData.type=pts[pts.length-1][1]>py?"upper":"lower";const geo=loft(pts.map(([z,y,r,ry])=>[z-pz,y-py,r,ry||r*1.1,0]),seg||6,base,paint?(c,n,b,i)=>paint(c.clone().add(g.position),n,b,i):null,0.05);
      const o=new THREE.Mesh(geo,MAT); if(G.userData.paws&&py>.09&&g.userData.type==='lower')kneeFlex(o,pz>0,py);o.castShadow=o.receiveShadow=true; g.add(o); (G.userData.legs=G.userData.legs||[]).push({g,front:pz>0,y:py}); return o; },
    cone:(c,r,h,x,y,z,rx,rz,sg)=>{ const o=add(new THREE.ConeGeometry(r,h,sg||4),new THREE.MeshStandardMaterial({color:col(c),flatShading:true,roughness:0.8})); o.position.set(x,y,z); o.rotation.set(rx||0,0,rz||0); return o; },
    blob:(c,r,x,y,z,sx,sy,sz)=>{ const o=add(new THREE.IcosahedronGeometry(r,G.userData.detail?3:1),new THREE.MeshStandardMaterial({color:col(c),flatShading:true,roughness:0.8})); o.position.set(x,y,z); o.scale.set(sx||1,sy||1,sz||1); return o; },
    eye:(x,y,z,r)=>{ const o=add(new THREE.IcosahedronGeometry((r||0.02)*1.15,1),new THREE.MeshStandardMaterial({color:0x111111,roughness:0.3,flatShading:true})); o.position.set(x*1.08,y,z+.22*r);
      o.userData.lid=y; o.scale.set(1,.84,.94);const glint=add(new THREE.IcosahedronGeometry(r*.255,0),new THREE.MeshBasicMaterial({color:0xfff8ee}));
      glint.userData.lid=y;glint.position.set(x*1.08+.44*r*Math.sign(x),y+.44*r,z+1.14*r);return o; } }; }
const quadLegs=(K,xs,fz,hz,top,h,r,base,paint,long)=>{for(const x of xs){const L=long||1;
  if(!long&&r<=.055){
    const a=r/.04;
    K.leg(x,[[fz,top,r*1.2],[fz-.021*a,top*.72,r*.86],[fz-.017*a,top*.52,r*.65],[fz+.008*a,top*.23,r*.55],[fz+.013*a,r*.84,r*.62],[fz+.036*a,r*.67,r*.78,r*.63],[fz+.073*a,r*.49,r*.54,r*.47]],base,paint,7);
    K.leg(x,[[hz,top,r*1.65],[hz+.021*a,top*.77,r*1.48],[hz+.051*a,top*.57,r],[hz-.023*a,top*.31,r*.67],[hz-.017*a,r,r*.55],[hz+.004*a,r*.69,r*.81,r*.64],[hz+.044*a,r*.51,r*.53,r*.45]],base,paint,7);
    continue;
  }
  K.leg(x,[[fz,top,r*1.0],[fz+0.02,top-h*0.35*L,r*0.75],[fz+0.03,h*0.2,r*0.55],[fz+0.05,0.04,r*0.6],[fz+0.09,0.02,r*0.45]],base,paint);
  K.leg(x,[[hz,top,r*1.25],[hz+0.08,top-h*0.38*L,r*0.8],[hz-0.06,h*0.25,r*0.55],[hz-0.03,0.04,r*0.6],[hz+0.01,0.02,r*0.45]],base,paint); } };
const SP={};
// ── companions ──
SP.shiba=K=>{ const c='#c8824a', w='#f2e6d2'; K.body([[-0.34,0.5,0.05,0.06],[-0.3,0.42,0.08,0.08],[-0.26,0.36,0.1,0.11],[-0.12,0.36,0.12,0.13],[0.1,0.38,0.13,0.15],[0.22,0.42,0.1,0.12],[0.28,0.5,0.1,0.1],[0.34,0.52,0.1,0.09],[0.42,0.49,0.05,0.05],[0.45,0.48,0.025,0.025]],c,belly(w));
  K.body([[-.30,.46,.02,.025],[-.35,.52,.043,.047],[-.325,.582,.05,.046],[-.243,.596,.043,.043],[-.208,.552,.033,.035],[-.248,.526,.012,.014]],c,(p,n,b)=>p.y<.55&&p.z>-.26?col(w):b);
  quadLegs(K,[-0.07,0.07],0.18,-0.2,0.34,0.36,0.04,c,hoof(w,0.07)); for(const x of [-0.05,0.05]) K.cone(c,0.03,0.08,x,0.6,0.32,0,x<0?0.2:-0.2); K.eye(-0.05,0.54,0.4,0.012); K.eye(0.05,0.54,0.4,0.012); K.blob('#231916',.018,0,.49,.46,1.24,.82,1);
  for(const sd of [-1,1]){
    K.blob('#f5dfba',.019,sd*.051,.568,.389,1,.47,.52);
    K.blob('#f5e5c9',.04,sd*.04,.476,.396,1,.87,.97);
    K.cone('#623927',.019,.053,sd*.052,.603,.335,-.08,-sd*.18,6);
  } };
SP.dog=K=>{ const c='#e8d8b8', w='#f6f0e2'; K.body([[-0.5,0.45,0.02,0.02],[-0.44,0.5,0.03,0.03],[-0.38,0.5,0.05,0.05],[-0.32,0.5,0.14,0.15],[-0.05,0.5,0.15,0.17],[0.2,0.52,0.16,0.19],[0.3,0.6,0.1,0.12],[0.36,0.7,0.1,0.11],[0.44,0.69,0.08,0.08],[0.52,0.64,0.05,0.05],[0.56,0.63,0.03,0.03]],c,belly(w));
  quadLegs(K,[-0.09,0.09],0.22,-0.28,0.46,0.48,0.05,c); for(const x of [-0.08,0.08]) K.blob('#c8a878',0.04,x,0.68,0.36,0.5,1.4,0.9); K.eye(-0.05,0.72,0.47,0.014); K.eye(0.05,0.72,0.47,0.014); K.blob('#1a1a1a',0.018,0,0.64,0.57); };
SP.cat=K=>{ const c='#6e7278', w='#d8dadc'; K.body([[-0.5,0.62,0.015,0.015],[-0.44,0.5,0.02,0.02],[-0.36,0.36,0.025,0.025],[-0.28,0.3,0.08,0.09],[-0.1,0.29,0.1,0.11],[0.12,0.3,0.1,0.12],[0.2,0.36,0.07,0.08],[0.25,0.42,0.08,0.08],[0.31,0.42,0.07,0.07],[0.35,0.4,0.03,0.03]],c,belly(w));
  K.blob('#bf8273',.011,0,.403,.361);
  for(const sd of [-1,1]){
    K.cone('#ac7f7a',.019,.052,sd*.048,.5,.255,0,-sd*.24,6);
    K.blob('#c2cf85',.015,sd*.036,.442,.321,1.1,.96,.74);
    for(let j=0;j<3;j++)K.blob('#e0d5bd',.001,sd*.054,.387+j*.008,.353,44,.73,.82).rotation.z=sd*(j-1)*.206;
  }
  for(const sd of [-1,1])K.blob('#e3ded5',.024,sd*.02,.391,.34);
  quadLegs(K,[-0.05,0.05],0.14,-0.2,0.27,0.3,0.03,c,hoof(w,0.05)); for(const x of [-0.045,0.045]) K.cone(c,0.028,0.07,x,0.5,0.24,0,x<0?0.25:-0.25); K.eye(-.035,.442,.33,.009);K.eye(.035,.442,.33,.009); };
SP.rabbit=K=>{ const c='#b8aca0', w='#ece6de'; K.body([[-0.2,0.14,0.05,0.05],[-0.16,0.16,0.12,0.13],[-0.05,0.2,0.13,0.15],[0.05,0.25,0.1,0.12],[0.1,0.32,0.07,0.07],[0.14,0.36,0.07,0.07],[0.2,0.34,0.04,0.04]],c,belly(w,-0.2));
  for(const x of [-0.06,0.06]){ K.leg(x,[[-0.1,0.12,0.06],[-0.02,0.04,0.035],[0.06,0.015,0.03]],c); K.leg(x*0.6,[[0.08,0.2,0.03],[0.1,0.1,0.025],[0.11,0.02,0.02]],c); }
  for(const x of [-0.03,0.03]) K.leg(x,[[0.12,0.4,0.02,0.012],[0.1,0.52,0.028,0.012],[0.08,0.62,0.012,0.008]],c); K.blob(w,0.041,0,0.2,-0.21);K.blob('#a76c67',.011,0,.351,.204,1,.65,.76); K.eye(-0.035,0.38,0.17,0.01); K.eye(0.035,0.38,0.17,0.01); };
SP.fox=K=>{ const c='#d0682c', w='#f4ece0'; K.body([[-0.6,0.18,0.03,0.03],[-0.52,0.22,0.08,0.08],[-0.42,0.3,0.08,0.08],[-0.3,0.36,0.09,0.1],[-0.1,0.37,0.1,0.11],[0.14,0.39,0.1,0.12],[0.24,0.44,0.07,0.08],[0.3,0.5,0.07,0.07],[0.38,0.48,0.045,0.04],[0.46,0.46,0.02,0.02]],c,(p,n,b)=>p.z<-0.55?col(w):(n.y<-0.3?col(w):b));
  quadLegs(K,[-0.05,0.05],0.18,-0.22,0.33,0.36,0.03,c,hoof('#2a1a10',0.1)); for(const x of [-0.045,0.045]) K.cone(c,0.035,0.1,x,0.6,0.28,0,x<0?0.22:-0.22); K.eye(-0.04,0.52,0.36,0.011); K.eye(0.04,0.52,0.36,0.011); K.blob('#211711',.014,0,.46,.47);
  for(const sd of [-1,1]){
    K.cone('#31211d',.027,.076,sd*.047,.607,.294,0,-sd*.22,6);
    K.blob(w,.032,sd*.049,.473,.317,1.13,.7,1.24);
  } };
// ── forest ──
SP.wolf=K=>{ const c='#7a7a78', w='#d6d2ca'; K.body([[-0.7,0.3,0.03,0.03],[-0.6,0.36,0.07,0.07],[-0.5,0.46,0.07,0.07],[-0.42,0.52,0.14,0.15],[-0.1,0.54,0.15,0.17],[0.2,0.58,0.17,0.2],[0.32,0.66,0.1,0.12],[0.4,0.72,0.1,0.1],[0.5,0.7,0.07,0.06],[0.6,0.67,0.035,0.03]],c,belly(w));
  quadLegs(K,[-0.08,0.08],0.24,-0.34,0.5,0.52,0.045,c); for(const x of [-0.06,0.06]) K.cone(c,0.04,0.11,x,0.84,0.37,0,x<0?0.18:-0.18); K.eye(-0.05,0.75,0.49,0.013); K.eye(0.05,0.75,0.49,0.013); K.blob('#1a1a1a',0.016,0,0.68,0.61); };
SP.deer=K=>{ const c='#a8784a', w='#efe4d0'; K.body([[-0.5,0.82,0.04,0.05],[-0.44,0.84,0.14,0.16],[-0.1,0.86,0.15,0.17],[0.24,0.9,0.15,0.18],[0.34,1.02,0.08,0.09],[0.42,1.2,0.06,0.07],[0.46,1.3,0.07,0.07],[0.54,1.3,0.06,0.05],[0.64,1.25,0.035,0.03]],c,belly(w));
  quadLegs(K,[-0.08,0.08],0.26,-0.36,0.8,0.82,0.035,c,hoof('#2a1a10',0.05),1.1);
  for(const sd of [-1,1]){ K.leg(sd*0.04,[[0.46,1.36,0.012],[0.44,1.5,0.012],[0.4,1.62,0.01]],'#e8dcc0'); K.leg(sd*0.06,[[0.45,1.46,0.01],[0.52,1.56,0.008]],'#e8dcc0'); K.cone(c,0.035,0.1,sd*0.07,1.36,0.44,0,-sd*0.9); }
  K.eye(-0.05,1.32,0.52,0.012); K.eye(0.05,1.32,0.52,0.012); K.blob(w,.045,0,.86,-.52);K.blob('#32241f',.023,0,1.245,.648,1.26,.7,1);
  for(const sd of [-1,1])for(let j=0;j<7;j++){
    const u=j*.101;
    K.blob(w,.016,sd*.136,.903+.011*Math.cos(j*2.1),-.39+u,1,.73,1.39);
  } };
SP.bear=K=>{ const c='#5a3c28', w='#8a6448'; K.body([[-0.62,0.66,0.05,0.05],[-0.56,0.68,0.26,0.28],[-0.2,0.72,0.3,0.34],[0.2,0.76,0.3,0.36],[0.38,0.76,0.2,0.22],[0.5,0.74,0.17,0.17],[0.62,0.7,0.1,0.09],[0.7,0.68,0.06,0.05]],c);
  quadLegs(K,[-0.16,0.16],0.3,-0.38,0.62,0.66,0.1,c); for(const x of [-0.1,0.1]) K.blob(c,0.05,x,0.9,0.46,1,1,0.6); K.eye(-0.07,0.8,0.6,0.016); K.eye(0.07,0.8,0.6,0.016); K.blob('#1a1a1a',0.03,0,0.71,0.72); };
SP.panda=K=>{ const w='#ece8e0', k='#1a1a1a'; K.body([[-0.56,0.6,0.05,0.05],[-0.5,0.62,0.26,0.28],[-0.15,0.66,0.3,0.34],[0.18,0.7,0.3,0.36],[0.36,0.72,0.2,0.22],[0.48,0.72,0.19,0.18],[0.6,0.7,0.1,0.09],[0.66,0.68,0.05,0.05]],w,(p,n,b)=>(p.z>0.05&&p.z<0.3)?col(k):b);
  quadLegs(K,[-0.16,0.16],0.28,-0.34,0.56,0.6,0.1,k); for(const x of [-0.1,0.1]){ K.blob(k,0.05,x,0.88,0.44,1,1,0.6); K.blob(k,0.035,x*0.7,0.76,0.6,1,1.3,0.5); } K.blob(k,0.03,0,0.69,0.68); };
SP.horse=K=>{ const c='#a8663a', k='#3a2418', sc=1.12, S2=a=>a.map(([z,y,rx,ry,x])=>[z*sc,y*sc,rx*sc,ry*sc,(x||0)*sc]);
  K.body(S2([[-0.78,0.72,0.02,0.06],[-0.72,0.84,0.05,0.07],[-0.66,0.92,0.24,0.26],[-0.2,0.94,0.27,0.3],[0.3,0.96,0.27,0.31],[0.46,1.06,0.13,0.17],[0.56,1.24,0.1,0.12],[0.62,1.34,0.1,0.1],[0.72,1.26,0.08,0.08],[0.8,1.14,0.06,0.055],[0.84,1.1,0.045,0.04]]),c,(p,n,b)=>p.z<-0.8?col(k):b);
  for(const x of [-0.13,0.13]){ K.leg(x,S2([[0.36,0.78,0.08],[0.38,0.5,0.06],[0.4,0.2,0.045],[0.42,0.05,0.05],[0.46,0.02,0.04]]),c,hoof(k,0.1)); K.leg(x,S2([[-0.5,0.8,0.1],[-0.42,0.5,0.065],[-0.54,0.22,0.045],[-0.52,0.05,0.05],[-0.48,0.02,0.04]]),c,hoof(k,0.1)); }
  K.leg(0,S2([[0.44,1.12,0.02,0.07],[0.52,1.3,0.02,0.06],[0.6,1.42,0.015,0.035]]),k); K.body(S2([[-0.74,0.86,0.04,0.04],[-0.84,0.7,0.06,0.06],[-0.88,0.45,0.05,0.05],[-0.9,0.35,0.02,0.02]]),k,null,6);
  for(const x of [-0.045,0.045]) K.cone(c,0.03,0.1,x,1.47*sc,0.6*sc); K.eye(-0.07*sc,1.36*sc,0.68*sc,0.014); K.eye(0.07*sc,1.36*sc,0.68*sc,0.014); };
// ── savanna ──
SP.lion=K=>{ const c='#c8963e', m='#7a4a22'; K.body([[-1.1,0.52,0.02,0.02],[-0.98,0.62,0.03,0.03],[-0.84,0.76,0.04,0.04],[-0.7,0.84,0.1,0.1],[-0.58,0.86,0.2,0.22],[-0.25,0.84,0.22,0.24],[0.15,0.86,0.25,0.3],[0.4,0.93,0.24,0.3],[0.56,1.02,0.18,0.2],[0.7,1.1,0.17,0.18],[0.84,1.08,0.15,0.15],[0.98,1.0,0.09,0.09],[1.05,0.98,0.05,0.05]],c,belly('#e8d0a0'));
  K.body([[0.42,1.0,0.02,0.02],[0.48,1.02,0.3,0.34],[0.62,1.1,0.33,0.36],[0.74,1.14,0.26,0.3],[0.8,1.15,0.02,0.02]],m,null,8,0.12); K.blob(m,0.05,0,0.5,-1.12,1,1.4,1);
  quadLegs(K,[-0.13,0.13],0.36,-0.56,0.84,0.86,0.1,c); for(const x of [-0.09,0.09]) K.cone(c,0.04,0.07,x,1.25,0.74); K.eye(-0.07,1.14,0.92,0.016); K.eye(0.07,1.14,0.92,0.016); K.blob('#3a2414',0.03,0,1.0,1.06); };
SP.tiger=K=>{ const c='#d8742a', k='#1a1410', w='#f4ece0', tb=(p,n,b,i)=>n.y<-0.4?col(w):(i>=0&&i%3===1&&p.z<0.78?col(k):b); K.body(dens([[-1.2,0.5,0.03,0.03],[-1.05,0.62,0.04,0.04],[-0.9,0.74,0.05,0.05],[-0.74,0.8,0.11,0.11],[-0.6,0.82,0.2,0.22],[-0.25,0.8,0.22,0.24],[0.15,0.82,0.24,0.28],[0.4,0.86,0.22,0.26],[0.56,0.92,0.17,0.18],[0.7,0.96,0.17,0.17],[0.84,0.93,0.14,0.13],[0.96,0.88,0.08,0.07],[1.02,0.86,0.04,0.04]],2),c,tb);
  quadLegs(K,[-0.13,0.13],0.36,-0.56,0.8,0.82,0.1,c,(p,n,b)=>n.y<-0.4?col(w):b); for(const x of [-0.09,0.09]) K.cone(c,0.045,0.07,x,1.1,0.66); K.eye(-0.07,1.0,0.84,0.016); K.eye(0.07,1.0,0.84,0.016); K.blob('#e88a90',0.025,0,0.9,1.0); };
SP.giraffe=K=>{ const c='#e0b068'; K.body([[-0.95,1.25,0.02,0.02],[-0.82,1.45,0.03,0.03],[-0.7,1.6,0.05,0.05],[-0.6,1.62,0.2,0.24],[-0.15,1.7,0.24,0.3],[0.3,1.84,0.24,0.34],[0.46,2.05,0.16,0.2],[0.6,2.5,0.11,0.12],[0.72,2.95,0.09,0.1],[0.78,3.18,0.1,0.1],[0.9,3.22,0.09,0.09],[1.05,3.16,0.06,0.06],[1.12,3.12,0.035,0.035]],c,(p,n,b)=>p.y<3.05&&Math.sin(p.x*21+p.z*15)*Math.cos(p.y*12+p.z*9)>0.25?col('#8a4a18'):b);
  quadLegs(K,[-0.14,0.14],0.3,-0.55,1.62,1.62,0.1,c,hoof('#3a2418',0.07),1.4); for(const x of [-0.05,0.05]) K.cone('#6a4a2a',0.025,0.16,x,3.36,0.82); K.eye(-0.07,3.24,0.94,0.016); K.eye(0.07,3.24,0.94,0.016); };
SP.zebra=K=>{ const w='#f4f2ec', k='#1a1a1a', band=(c,n,b,i)=>i<0?b:(i%2?col(k):b);
  K.body(dens([[-0.78,0.72,0.02,0.06],[-0.72,0.84,0.05,0.07],[-0.66,0.92,0.24,0.26],[-0.2,0.94,0.27,0.3],[0.3,0.96,0.27,0.31],[0.46,1.06,0.13,0.17],[0.56,1.24,0.1,0.12],[0.62,1.34,0.1,0.1],[0.72,1.26,0.08,0.08],[0.8,1.14,0.06,0.055],[0.84,1.1,0.045,0.04]],3),w,(c,n,b,i)=>c.z>0.74?col(k):band(c,n,b,i));
  const legB=(c,n,b,i)=>c.y<0.09?col(k):band(c,n,b,i);
  for(const x of [-0.12,0.12]){ K.leg(x,dens([[0.36,0.78,0.08],[0.38,0.5,0.06],[0.4,0.2,0.045],[0.42,0.05,0.05],[0.46,0.02,0.04]],3),w,legB); K.leg(x,dens([[-0.5,0.8,0.1],[-0.42,0.5,0.065],[-0.54,0.22,0.045],[-0.52,0.05,0.05],[-0.48,0.02,0.04]],3),w,legB); }
  K.leg(0,[[0.44,1.12,0.02,0.07],[0.52,1.3,0.02,0.06],[0.6,1.42,0.015,0.035]],k); for(const x of [-0.045,0.045]) K.cone(w,0.03,0.11,x,1.47,0.6); K.eye(-0.07,1.36,0.68,0.014); K.eye(0.07,1.36,0.68,0.014); };
SP.elephant=K=>{ const c='#9098a0'; K.body([[-1.05,1.1,0.03,0.03],[-0.98,1.3,0.05,0.05],[-0.9,1.45,0.1,0.1],[-0.8,1.52,0.42,0.48],[-0.3,1.62,0.5,0.58],[0.3,1.6,0.5,0.6],[0.62,1.62,0.42,0.52],[0.82,1.75,0.34,0.4],[0.98,1.78,0.3,0.34],[1.12,1.66,0.18,0.22],[1.18,1.4,0.12,0.12],[1.2,1.1,0.09,0.09],[1.24,0.8,0.07,0.07],[1.3,0.6,0.06,0.06]],c,null,9);
  for(const sd of [-1,1]) K.body([[0.66,2.02,0.05,0.04,sd*0.34],[0.64,1.82,0.3,0.05,sd*0.58],[0.6,1.5,0.28,0.05,sd*0.62],[0.62,1.22,0.12,0.04,sd*0.52],[0.64,1.1,0.02,0.02,sd*0.44]],'#a4acb4',null,6,0.1);
  quadLegs(K,[-0.3,0.3],0.48,-0.58,1.3,1.3,0.2,c,hoof('#6a7078',0.06)); for(const x of [-0.15,0.15]) K.cone('#f0e8d8',0.045,0.55,x,1.3,1.32,-2.0,0,6); K.eye(-0.26,1.74,1.02,0.02); K.eye(0.26,1.74,1.02,0.02); };
// ── waterside & more ──
SP.hippo=K=>{ const c='#8a7a80', p2='#c8a0a8'; K.body([[-1.0,0.66,0.08,0.08],[-0.92,0.7,0.4,0.36],[-0.4,0.74,0.48,0.42],[0.3,0.74,0.48,0.42],[0.66,0.76,0.36,0.32],[0.84,0.78,0.3,0.26],[1.04,0.72,0.34,0.22],[1.16,0.68,0.3,0.18],[1.22,0.66,0.02,0.02]],c,belly(p2,-0.3),9);
  quadLegs(K,[-0.3,0.3],0.46,-0.62,0.52,0.52,0.15,c); for(const x of [-0.14,0.14]){ K.blob(c,0.05,x,1.0,0.78); K.blob(c,0.06,x,0.9,0.98); K.eye(x,0.96,0.97,0.02); } };
SP.rhino=K=>{ const c='#8a8c88'; K.body([[-1.0,0.9,0.04,0.04],[-0.94,0.94,0.38,0.36],[-0.4,1.0,0.44,0.42],[0.3,1.0,0.44,0.42],[0.64,0.96,0.3,0.3],[0.82,0.86,0.24,0.24],[1.0,0.76,0.2,0.18],[1.12,0.7,0.14,0.12],[1.18,0.68,0.02,0.02]],c,null,9);
  quadLegs(K,[-0.26,0.26],0.44,-0.6,0.72,0.72,0.14,c); K.cone('#e0d8c8',0.08,0.34,0,0.9,1.1,-0.35,0,6); K.cone('#e0d8c8',0.05,0.16,0,0.96,0.92,-0.3,0,6); for(const x of [-0.12,0.12]){ K.cone(c,0.05,0.14,x,1.14,0.66); K.eye(x*1.3,0.9,0.88,0.018); } };
SP.croc=K=>{ const c='#4a6a3a', w='#b8c090'; K.body([[-1.6,0.08,0.02,0.02],[-1.4,0.1,0.07,0.04],[-1.1,0.13,0.12,0.07],[-0.8,0.16,0.18,0.1],[-0.5,0.2,0.26,0.13],[0.0,0.21,0.3,0.14],[0.45,0.2,0.26,0.13],[0.7,0.18,0.16,0.1],[0.9,0.17,0.13,0.08],[1.2,0.14,0.08,0.05],[1.36,0.12,0.04,0.03]],c,belly(w,-0.5),8,0.04);
  for(let z=-1.2;z<0.6;z+=0.14) K.cone('#3a5a2a',0.035,0.07,0,0.3+(z>-0.5?0.04:0),z); for(const sd of [-1,1]){ K.eye(sd*0.1,0.26,0.84,0.02); for(const z of [0.35,-0.4]) K.leg(sd*0.2,[[z,0.18,0.06],[z+0.05,0.12,0.045,0.04].map((v,i)=>i===0?v:v),[z+0.1,0.02,0.04]].map(a=>a),c); } };
SP.penguin=K=>{ const k='#1c1e24', w='#f4f4f0'; K.body([[0,0.04,0.02,0.02],[0,0.08,0.16,0.14],[0.0,0.3,0.2,0.18],[0.0,0.52,0.17,0.15],[0.01,0.66,0.12,0.11],[0.02,0.74,0.1,0.1],[0.03,0.8,0.02,0.02]],k,(p,n,b)=>n.z>0.3&&p.y<0.62?col(w):b);
  for(const sd of [-1,1]){ K.body([[0.0,0.56,0.02,0.02,sd*0.17],[0.0,0.46,0.02,0.07,sd*0.22],[0.02,0.28,0.01,0.04,sd*0.24]],k,null,4); K.blob('#f2a020',0.035,sd*0.07,0.02,0.07,1,0.4,1.6); K.eye(sd*0.05,0.72,0.09,0.012); } K.cone('#f2a020',0.022,0.08,0,0.69,0.13,Math.PI/2); };
SP.kangaroo=K=>{ const c='#b8855a', w='#e8d0b0'; K.body([[-0.7,0.06,0.03,0.03],[-0.5,0.14,0.07,0.06],[-0.3,0.26,0.1,0.1],[-0.15,0.4,0.2,0.2],[0.0,0.62,0.16,0.18],[0.06,0.86,0.11,0.12],[0.08,0.98,0.07,0.07],[0.12,1.04,0.08,0.07],[0.22,1.02,0.05,0.04],[0.28,1.0,0.02,0.02]],c,belly(w,-0.1));
  for(const sd of [-1,1]){ K.leg(sd*0.12,[[-0.1,0.36,0.1],[0.0,0.2,0.06],[-0.1,0.06,0.04],[0.12,0.02,0.03]],c); K.leg(sd*0.1,[[0.08,0.8,0.03],[0.16,0.7,0.025],[0.2,0.62,0.02]],c); K.cone(c,0.03,0.12,sd*0.05,1.14,0.1,0,-sd*0.2); K.eye(sd*0.05,1.06,0.17,0.012); } };
// ── dinosaurs ──
SP.trex=K=>{ const c='#3e6a3a', w='#d8d8c0'; K.body([[-2.2,0.7,0.03,0.03],[-1.8,0.95,0.08,0.09],[-1.3,1.25,0.16,0.18],[-0.8,1.5,0.3,0.34],[-0.3,1.62,0.38,0.42],[0.2,1.8,0.32,0.38],[0.5,2.05,0.2,0.24],[0.7,2.3,0.22,0.24],[0.95,2.35,0.24,0.22],[1.25,2.26,0.18,0.16],[1.45,2.2,0.1,0.1],[1.52,2.18,0.03,0.03]],c,belly(w,-0.3),9);
  for(const sd of [-1,1]){ K.leg(sd*0.28,[[-0.4,1.5,0.2],[-0.2,1.0,0.16],[-0.5,0.5,0.1],[-0.3,0.08,0.09],[0.0,0.03,0.08]],c,null,7); K.leg(sd*0.22,[[0.35,1.7,0.05],[0.5,1.55,0.035],[0.62,1.5,0.025]],c); K.eye(sd*0.18,2.42,1.0,0.03); } K.body([[0.8,2.12,0.02,0.02],[1.0,2.12,0.16,0.04],[1.3,2.1,0.12,0.03],[1.45,2.1,0.02,0.02]],'#c84a3a',null,6,0.02); };
SP.trike=K=>{ const c='#8a7a4a', f='#b86a3a'; K.body([[-1.8,0.7,0.03,0.03],[-1.5,0.85,0.12,0.12],[-1.1,1.05,0.3,0.32],[-0.5,1.2,0.5,0.5],[0.2,1.2,0.52,0.52],[0.7,1.1,0.4,0.42],[1.0,1.02,0.28,0.28],[1.3,0.92,0.2,0.18],[1.48,0.84,0.1,0.08],[1.56,0.82,0.02,0.02]],c,null,9);
  K.body([[0.92,1.2,0.02,0.02],[0.86,1.3,0.5,0.45],[0.8,1.4,0.55,0.5],[0.76,1.46,0.02,0.02]],f,null,9,0.08); quadLegs(K,[-0.34,0.34],0.6,-0.6,1.0,1.0,0.16,c,hoof('#4a4030',0.06));
  for(const x of [-0.16,0.16]) K.cone('#efe6d0',0.06,0.6,x,1.28,1.42,-1.1,0,6); K.cone('#efe6d0',0.05,0.25,0,0.98,1.52,-1.0,0,6); K.eye(-0.18,1.12,1.2,0.025); K.eye(0.18,1.12,1.2,0.025); };
SP.brachio=K=>{ const c='#6a8aa0', w='#c8d4dc'; K.body([[-2.2,0.9,0.03,0.03],[-1.8,1.3,0.12,0.12],[-1.3,1.8,0.3,0.3],[-0.7,2.2,0.55,0.55],[0.1,2.4,0.6,0.62],[0.7,2.6,0.4,0.45],[1.0,3.2,0.24,0.26],[1.2,4.0,0.16,0.17],[1.35,4.7,0.13,0.13],[1.45,5.0,0.16,0.15],[1.65,5.0,0.12,0.1],[1.8,4.94,0.06,0.05]],c,belly(w,-0.3),9);
  quadLegs(K,[-0.36,0.36],0.5,-0.9,2.1,2.3,0.2,c,hoof('#3a4a5a',0.08),1.2); K.eye(-0.12,5.06,1.6,0.03); K.eye(0.12,5.06,1.6,0.03); };
SP.stego=K=>{ const c='#6a7a3a', p='#c86a3a'; K.body([[-1.8,0.5,0.03,0.03],[-1.4,0.7,0.1,0.1],[-0.9,1.0,0.3,0.3],[-0.3,1.3,0.45,0.5],[0.3,1.2,0.42,0.45],[0.7,0.9,0.26,0.26],[0.95,0.72,0.14,0.13],[1.12,0.62,0.08,0.07],[1.2,0.58,0.02,0.02]],c,belly('#b8b890',-0.3),9);
  for(let i=0;i<9;i++){ const z=-1.2+i*0.25, y=[0.9,1.15,1.5,1.8,1.9,1.8,1.6,1.3,1.0][i], s=[0.12,0.16,0.22,0.28,0.3,0.28,0.22,0.16,0.12][i]; const pl=K.cone(p,s,s*2,0,y,z,0,0,4); pl.scale.set(0.25,1,1); }
  for(const sd of [-1,1]) K.cone('#e8dcc0',0.04,0.4,sd*0.1,0.72,-1.6,-0.5,sd*1.1,6); quadLegs(K,[-0.28,0.28],0.5,-0.55,0.9,0.95,0.13,c); K.eye(-0.08,0.7,1.08,0.02); K.eye(0.08,0.7,1.08,0.02); };
SP.raptor=K=>{ const c='#8a6a3a', k='#4a3a2a', w='#e0d0b0'; K.body([[-1.2,0.8,0.02,0.02],[-0.9,0.86,0.05,0.05],[-0.5,0.9,0.1,0.11],[-0.2,0.92,0.16,0.18],[0.15,1.0,0.14,0.16],[0.3,1.18,0.07,0.08],[0.38,1.32,0.07,0.07],[0.5,1.34,0.08,0.07],[0.66,1.3,0.05,0.04],[0.74,1.28,0.02,0.02]],c,(p,n,b)=>n.y<-0.3?col(w):(Math.sin(p.z*18)>0.6?col(k):b));
  for(const sd of [-1,1]){ K.leg(sd*0.1,[[-0.2,0.86,0.08],[-0.08,0.55,0.055],[-0.24,0.3,0.035],[-0.16,0.04,0.03],[0.02,0.02,0.025]],c); K.leg(sd*0.1,[[0.2,0.96,0.03],[0.3,0.86,0.02],[0.36,0.8,0.015]],c); K.eye(sd*0.05,1.38,0.52,0.013); } };
// ── the driver: a shiba standing on its hind legs in a JR-style uniform ──
// Tailored uniform and a separately posed head. Dimensions are in model metres.
SP.shibaDriver=K=>{
  const russet='#b96126', cream='#f6dfb8', navy='#182740', pitch='#101922', gold='#e1b459';
  K.biped=true;
  K.body([[0,.4,.12,.094],[0,.49,.145,.102],[0,.66,.137,.11],[0,.82,.166,.115],[0,.904,.175,.092],[0,.95,.085,.075]],navy,null,14,.006);
  const ell=(k,c,x,y,z,a,b,d,rz=0)=>{
    const obj=k.blob(c,1,x,y,z,a,b,d);obj.rotation.z=rz;return obj;
  };
  ell(K,'#f2f4f3',0,.87,.101,.081,.085,.019);
  K.body([[.126,.9,.028,.01],[.138,.864,.016,.009],[.133,.762,.026,.009],[.123,.735,.002,.004]],'#15545a',null,8,0);
  for(const side of [-1,1]){
    ell(K,'#2b3e58',.077*side,.81,.107,.039,.137,.016,-side*.48);
    ell(K,gold,.118*side,.908,.068,.048,.006,.021,-side*.2);
    K.leg(side*.072,[[0,.46,.066],[0,.31,.059],[.008,.233,.05],[.002,.067,.047],[.02,.041,.052],[.098,.034,.047]],navy,(p,n,b)=>p.y<.072?col(pitch):b,10);
  }
  for(let y=.535;y<.77;y+=.066)ell(K,gold,0,y,.112,.012,.012,.007);
  ell(K,gold,-.106,.776,.106,.041,.012,.005);
  for(const sd of [1,-1]){
    const sleeve=K.leg(sd*.173,[[0,.89,.056],[.01,.8,.05],[.025,.71,.045],[.038,.615,.039],[.044,.597,.039],[.05,.585,.037],[.057,.544,.042],[.07,.51,.03]],navy,(c,n,b)=>c.y<.585?col('#ffffff'):c.y<.617&&c.y>.596?col(gold):b,10);
    const lKit=kit(sleeve.parent);
    ell(lKit,'#fffbef',0,-.35,.07,.039,.056,.046);
    ell(lKit,'#fffbef',-sd*.03,-.34,.092,.018,.034,.022);
  }
  // Head in local coordinates, with the eyes proud of the cheek fur.
  const face=new THREE.Group(); face.position.set(0,1.097,.01);
  K.head=face;
  face.userData.detail=true;
  const H=kit(face),lids=new THREE.Group(),eyeKit=kit(lids);
  lids.position.y=.012;face.add(lids);lids.name='eyes';
  // Fine guard hairs around cheeks and brow, baked once into the head.
  let dseed=37;
  const random=()=>((dseed=dseed*16807%2147483647)/2147483647);
  const tufts=[],hues=[];
  const strand=(x,y,z,dx,dy,dz,rgb,w=.0011)=>{
    const c=col(rgb).multiplyScalar(.73+random()*.46);
    if(dy<0)w=-w;tufts.push(x-w,y,z,x+w,y,z,x+dx,y+dy,z+dz);
    for(let k=0;k<3;k++)hues.push(c.r,c.g,c.b);
  };
  // Continuous coat from temples to throat. Blend the cream mask in the
  // vertex colours so the cheek contours follow the skull as the head turns.
  const skull=new THREE.SphereGeometry(1,54,34),sP=skull.attributes.position,tone=[];
  const orange=col(russet),pale=col(cream),sable=col('#813912');
  for(let i=0;i<sP.count;i++){
    let x=sP.getX(i),y=sP.getY(i),z=sP.getZ(i),ax=Math.abs(x);
    const mask=smooth((-.045-.135*z+.139*ax-y+random()*.055)*5+.38);
    const fur=orange.clone().lerp(sable,smooth(.43+y*.54-.45*z)).lerp(pale,mask);
    fur.multiplyScalar(.85+random()*.30);tone.push(fur.r,fur.g,fur.b);
    const wide=1+.071*Math.exp(-10*(y+.17)**2)-.084*Math.max(-y,0);
    const bridge=.053*Math.exp(-10*x*x-17*(y+.26)**2)*Math.max(z,0);
    sP.setXYZ(i,x*.17*wide,y*.159,z*(.148+.033*ax)+bridge);
  }
  skull.setAttribute('color',new THREE.Float32BufferAttribute(tone,3));skull.computeVertexNormals();
  face.add(new THREE.Mesh(skull,MAT));
  for(const sd of [-1,1]){
    const ear=H.cone(russet,.077,.186,sd*.159,.148,-.009,-.12,-sd*.29,8);ear.scale.z=.73;
    const inner=H.cone('#743c2a',.046,.126,sd*.164,.158,.022,-.11,-sd*.29,6);inner.scale.z=.68;
    for(let j=0;j<850;j++){
      const a=.73+random()*1.13,b=-.96+random()*1.46;
      const x=Math.sin(a)*Math.cos(b),z=Math.cos(a)*Math.cos(b),y=Math.sin(b);
      const wide=1+.071*Math.exp(-10*(y+.17)**2)-.084*Math.max(-y,0);
      strand(sd*.169*x*wide,.159*y,z*(.146+.033*x),
        sd*(.002+.004*random()),-.003-.006*random(),.001+random()*.003,
        y<-.045-.135*z+.139*x?'#eed5ac':random()>.6?'#c2662a':'#a85323',.00096);
    }
    ell(H,'#613319',sd*.075,.012,.132,.035,.022,.018,sd*.23);
    ell(H,'#ce7333',sd*.071,.032,.133,.042,.011,.014,sd*.24);
    ell(H,'#3f2518',sd*.073,.012,.139,.028,.0037,.008,sd*.21);
    ell(eyeKit,'#211713',sd*.073,0,.142,.025,.016,.014,sd*.22);
    ell(eyeKit,'#713814',sd*.073,.0005,.146,.0185,.014,.013,sd*.22);
    ell(eyeKit,'#09090b',sd*.072,.001,.151,.013,.013,.01);
    ell(eyeKit,'#fff9e9',sd*.072-.005,.007,.1605,.004,.004,.0021);
    ell(eyeKit,'#d9c8ae',sd*.072+.005,-.005,.160,.0017,.0017,.001);
    for(let i=0;i<12;i++){
      const a=.02+.037*random(),q=.044+.022*random(),z=.176+.060*Math.sqrt(Math.max(0,1-((a-.036)/.054)**2-((q-.055)/.041)**2));
      ell(H,'#80553a',sd*a,-q,z,.0011,.0014,.0014);
      if(i<6)strand(sd*a,-q,z,sd*(.078+random()*.047),random()*.043-.022,.013,'#d1b38c',.00061);
    }
    ell(H,cream,sd*.076,.054,.133,.026,.009,.009,sd*.25);
  }
  ell(H,'#bc6328',0,-.029,.134,.067,.056,.081);
  ell(H,'#4d3126',0,-.079,.183,.071,.016,.05);
  for(const sd of [-1,1])ell(H,cream,.036*sd,-.055,.176,.054,.041,.06,.16*sd);
  ell(H,'#211c19',0,-.032,.229,.042,.024,.022);
  for(const s of [-1,1])ell(H,'#070404',s*.022,-.032,.246,.0105,.005,.0037,-s*.29);
  ell(H,'#32231b',0,-.067,.233,.0021,.019,.0035);
  ell(H,'#ecdbbf',0,-.094,.176,.056,.018,.046);
  ell(H,'#493128',0,-.088,.193,.055,.003,.032);
  const hair=new THREE.BufferGeometry();
  hair.setAttribute('position',new THREE.Float32BufferAttribute(tufts,3));hair.setAttribute('color',new THREE.Float32BufferAttribute(hues,3));
  const strandNormals=[];
  for(let j=0;j<tufts.length;j+=3){
    const n=new THREE.Vector3(tufts[j],tufts[j+1],tufts[j+2]).normalize();
    strandNormals.push(n.x,n.y,n.z);
  }
  hair.setAttribute('normal',new THREE.Float32BufferAttribute(strandNormals,3));
  face.add(new THREE.Mesh(hair,MAT));bakeTo(lids);
  ell(H,'#565454',-.007,-.019,.238,.018,.005,.006);
  function band(y,r1,r2,h,c){
    const mesh=H.cone(c,1,1,0,y,0);
    mesh.geometry=new THREE.CylinderGeometry(r1,r2,h,32);
  }
  band(.127,.161,.155,.062,navy);band(.172,.188,.165,.047,navy);
  band(.15,.171,.164,.009,gold);band(.111,.159,.158,.009,gold);
  ell(H,pitch,0,.096,.143,.155,.014,.104).rotation.x=.09;
  ell(H,gold,0,.159,.179,.028,.028,.007);
  ell(H,'#714319',0,.159,.185,.02,.019,.004);
  ell(H,gold,0,.159,.19,.012,.014,.002);
  bakeTo(face);
};

const NAMES={shibaDriver:'運転士',shiba:'柴犬',dog:'犬',cat:'猫',rabbit:'兔',fox:'狐',wolf:'狼',deer:'鹿',bear:'熊',panda:'パンダ',horse:'馬',lion:'獅子',tiger:'虎',giraffe:'キリン',zebra:'シマウマ',elephant:'象',hippo:'カバ',rhino:'サイ',croc:'ワニ',penguin:'ペンギン',kangaroo:'カンガルー',trex:'ティラノサウルス',trike:'トリケラトプス',brachio:'ブラキオサウルス',stego:'ステゴサウルス',raptor:'ヴェロキラプトル'};
// Total silhouette heights, including ears and antlers. Dinosaurs and
// the uniformed driver use a scaled fantasy size to fit the railway.
const HEIGHT={shibaDriver:1.58,shiba:.59,dog:.84,cat:.425,rabbit:.385,fox:.64,wolf:.99,deer:1.6,bear:1.46,panda:1.02,horse:1.95,lion:1.25,tiger:1.15,giraffe:4.75,zebra:1.74,elephant:3.05,hippo:1.47,rhino:1.66,croc:.51,penguin:.93,kangaroo:1.68,raptor:1.26,trex:3.15,trike:2.25,stego:2.9,brachio:5.3};
const templates=new Map();
// merge every part of one piece (the body, or one leg) into a single vertex-coloured mesh
function bakeTo(parent){ const meshes=parent.children.filter(o=>o.isMesh); if(meshes.length<2) return; const pos=[],nor=[],cols=[],lids=[];
  meshes.forEach(m=>{ m.updateMatrix(); let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(); g.applyMatrix4(m.matrix); if(!g.attributes.normal) g.computeVertexNormals();
    const P=g.attributes.position, N=g.attributes.normal, C=g.attributes.color, mc=m.material.color||new THREE.Color(1,1,1);
    if(m.userData.lid!=null)lids.push([pos.length/3,P.count,m.userData.lid]);
    for(let i=0;i<P.count;i++){ pos.push(P.getX(i),P.getY(i),P.getZ(i)); nor.push(N.getX(i),N.getY(i),N.getZ(i)); if(C&&m.material.vertexColors) cols.push(C.getX(i),C.getY(i),C.getZ(i)); else cols.push(mc.r,mc.g,mc.b); }
    parent.remove(m); });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  if(lids.length){
    const b=g.attributes.position.clone();
    for(const [start,n,y] of lids)for(let j=start;j<start+n;j++){
      b.setY(j,y+.02*(b.getY(j)-y));b.setZ(j,b.getZ(j)-.002);
    }
    g.morphAttributes.position=[b];
  }
  const o=new THREE.Mesh(g,lids.length?flexible:MAT);o.castShadow=o.receiveShadow=true;parent.add(o);
}
function build(kind,opt={}){
  let tpl=templates.get(kind);
  if(!tpl){
    const source=new THREE.Group(),K=kit(source);
    if(kind==='shibaDriver')source.userData.detail=true;
    source.userData.paws=['shiba','dog','fox','wolf','cat','rabbit','deer','horse','zebra','tiger','lion','panda','bear','giraffe'].includes(kind);
    SP[kind](K);
    const limbs=source.userData.legs||[];
    if(K.head)source.add(K.head);
    bakeTo(source); limbs.forEach(l=>bakeTo(l.g));
    delete source.userData.legs;
    source.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(source);
    tpl={source,bounds,biped:!!K.biped,head:source.children.indexOf(K.head),
      limbs:limbs.map(l=>({index:source.children.indexOf(l.g),front:l.front,y:l.y}))};
    templates.set(kind,tpl);
  }
  const G=tpl.source.clone(),bb=tpl.bounds,root=new THREE.Group();
  const k=(opt.height||HEIGHT[kind])/(bb.max.y-bb.min.y)*(opt.scale||1);
  G.scale.setScalar(k); G.position.y=-bb.min.y*k;
  root.add(G); G.userData.biped=tpl.biped;
  const legs=tpl.limbs.map(l=>({...l,g:G.children[l.index]}));
  root.userData.lp={G,legs,k,kind,eyes:G.children.find(m=>m.isMesh&&m.morphTargetInfluences),head:G.children[tpl.head],base:G.position.y,t:Math.random(),front:bb.max.z*k,back:-bb.min.z*k};
  return root;
}
function pose(root,mode,ph){
  const Q=root.userData.lp,bi=Q.G.userData.biped,walk=mode==='walk',u=2*Math.PI*ph;
  const now=performance.now();
  if(Q.eyes){
    const d=(now*.001+Q.t*4.7)%(3.41+Q.t*2.2);
    Q.eyes.morphTargetInfluences[0]=Math.max(0,1-Math.abs(d-.13)/.095);
  }
  Q.legs.forEach((l,i)=>{
    const ear=Q.kind==='rabbit'&&i>3;
    const phase=bi?i%2*Math.PI:[0,Math.PI*.68,Math.PI,Math.PI*1.68][i%4];
    if(l.g.userData.type==='upper'){
      l.g.rotation.x=ear?.055*Math.sin(Q.t*13+now*.0024+i):0;return;
    }
    let a=walk?(ear?.08:bi&&i>=2?.32:.38)*Math.sin(u+phase):0;
    if(bi&&mode==='point'&&i===2)a=-1.46;
    if(bi&&mode==='sit'&&i<2)a=-1.45;
    const lift=Math.max(0,Math.cos(u+phase));
    const flex=l.g.children[0]?.morphTargetInfluences;
    if(flex)flex[0]=walk?lift*lift:0;
    if(walk&&!bi){
      const reach=Q.kind==='rabbit'?.29:Q.kind==='elephant'?.18:Q.kind==='horse'?.31:.34;
      a=reach*Math.sin(u+phase);
      const scale=Math.cos(a);
      l.g.scale.y=(1-(flex?.051:.145)*lift*lift)/Math.max(.84,scale);
    }else l.g.scale.y=1;
    l.g.rotation.x=a;
  });
  Q.G.position.y=Q.base+(bi&&mode==='sit'?-.34*Q.k:walk?Math.abs(Math.sin(u))*.019*Q.k:0);
  const breath=now*.0025+Q.t*9;
  Q.G.scale.y=Q.k*(1+.004*Math.sin(breath));
  Q.G.rotation.z=walk?.017*Math.sin(u):.004*Math.sin(breath*.6);
  if(Q.head){
    const lids=Q.head.getObjectByName('eyes');
    if(lids){const blink=(now*.001+Q.t*3)%3.84; lids.scale.y=1-.97*Math.max(0,1-Math.abs(blink-.14)/.096);}
  }
  if(Q.head){Q.head.rotation.y=mode==='point'?.16:.082*Math.sin(breath*.53);Q.head.rotation.x=mode==='point'?.04*Math.sin(u):.025*Math.sin(2*u);}
}
return {build,pose,NAMES,SP,HEIGHT};
})();
// ═══════════════════════════════════════════════════════════════
// ANIMALS — every passer-by, passenger, rider and driver is a cute animal
// ═══════════════════════════════════════════════════════════════
const ZOO=(()=>{ const R=Math.random, pk=a=>a[Math.floor(R()*a.length)];
  const suit=()=>({jacket:pk(['#2a3450','#3a3e4a','#4a4e56']),tie:pk(['#d8404a','#4a8ae0','#e0a030'])});
  const bags=()=>R()<0.3?{backpack:pk(['#3a6ac8','#c84a4a','#e8b020','#2a2a2a','#6a7a5a'])}:R()<0.45?{sling:pk(['#e8b880','#5a4030','#c86a6a','#3a3a3a'])}:{};
  const LOOKS=[()=>['shiba',suit()],()=>['shiba',{vest:'#7a9a6a'}],()=>['dog',{scarf:pk(['#ff8aa0','#5aa0e8'])}],()=>['dog',suit()],()=>['cat',{vest:'#2a3a6a'}],()=>['cat2',{scarf:'#5aa0e8'}],()=>['cat2',suit()],
    ()=>['fox',suit()],()=>['tanuki',{vest:'#7a9a6a',cap:'#6a5a4a'}],()=>['bear',{cap:pk(['#e05a4a','#3a6ac8'])}],()=>['panda',{scarf:'#ffd040'}],()=>['pig',{vest:'#a8c8f0'}],
    ()=>['rabbit',{hat:'#ffd23a'}],()=>['koala',{glasses:true,vest:'#8a7a6a'}],()=>['elephant',suit()]];
  // one animal, its parts merged into a handful of meshes so dozens can be drawn cheaply
  const PLAT=['shiba','shiba','dog','dog','cat','cat','rabbit','fox','fox','wolf','deer','bear','panda','lion','tiger','zebra','horse','kangaroo','penguin','penguin','raptor'];
  const STREET=['shiba','dog','cat','fox','wolf','deer','bear','panda','lion','tiger','zebra','horse','giraffe','elephant','hippo','rhino','croc','kangaroo','trex','trike','stego','raptor'];
  const SMALL=['shiba','cat','fox','rabbit','dog'];
  function make(scale,list){ const kind=pk(list||PLAT); const o=LP.build(kind,{scale:scale*(.95+R()*.1)}); o.visible=false; scene.add(o); return {o,kind,rest:'stand',p:null,g:0}; }
  const pool=(n,scale,list)=>{ const a=[]; for(let k=0;k<n;k++) a.push(make(scale,list)); return a; };
  const plat=pool(Q_LOW?26:44,1,PLAT), street=pool(Q_LOW?14:24,1,STREET), drv=pool(10,1,SMALL), ride=pool(8,1,SMALL);
  drv.forEach(a=>a.o.scale.setScalar(.92)); ride.forEach(a=>a.o.scale.setScalar(.96));
  // the people they replace are never drawn
  [...streetCrowd.all,...xingCrowd.all,...riderCrowd.all,rdNew,bkWheel,bkFrame,bkBasket].forEach(m=>{ m.visible=false; });
  let tA=0, tS=0, k0=-1;
  // keep each person's animal for as long as they stay in range; only free slots go to newcomers
  function stable(pool,items,R){ const dOf=new Map(items.map(q=>[q.it,q.d]));
    pool.forEach(a=>{ if(a.ref&&(!dOf.has(a.ref)||dOf.get(a.ref)>R*1.25)){ a.ref.__zoo=null; a.ref=null; a.o.visible=false; } });
    const free=pool.filter(a=>!a.ref), want=items.filter(q=>!q.it.__zoo&&q.d<R).sort((x,y)=>x.d-y.d);
    let steals=4; want.forEach(q=>{ let a=free.shift();
      if(!a&&steals>0){ let far=null; pool.forEach(b=>{ if(b.ref&&(!far||dOf.get(b.ref)>dOf.get(far.ref))) far=b; }); if(far&&dOf.get(far.ref)>q.d+25){ far.ref.__zoo=null; far.ref=null; far.o.visible=false; a=far; steals--; } }
      if(!a) return; a.ref=q.it; q.it.__zoo=a; }); }
  function nearestStation(){ let bd=1e9, k=-1; STATIONS.forEach((st,i)=>{ const d=Math.abs(st.s-60-pos); if(d<bd){ bd=d; k=i; } }); return bd>520?-1:k; }
  // far away, everyone else is a soft low-poly silhouette in one instanced draw
  const BLOB=(()=>{ const b=new THREE.IcosahedronGeometry(1,1); b.scale(0.26,0.3,0.46); b.translate(0,0.62,0); const h=new THREE.IcosahedronGeometry(0.2,1); h.translate(0,0.98,0.36);
    const legs=new THREE.CylinderGeometry(0.2,0.24,0.45,6); legs.translate(0,0.24,0); const g=mergeGeos([b.toNonIndexed(),h.toNonIndexed(),legs.toNonIndexed()]);
    const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({flatShading:true,roughness:0.95}),people.length); m.userData.dynamic=true;m.castShadow=true; m.frustumCulled=false; scene.add(m);
    const pal=['#8a7a6a','#9a8a70','#6a6a68','#b0a490','#7a6450','#c8c0b4','#5a5048','#a8906a'].map(h=>new THREE.Color(h).convertSRGBToLinear());
    people.forEach((p,i)=>{ m.setColorAt(i,pal[i%pal.length]); }); m.instanceColor.needsUpdate=true; return m; })();
  const BZ=new THREE.Matrix4().makeScale(0,0,0), BD=new THREE.Object3D();
  function posePlat(dt){ tA-=dt; const c=camera.position;
    if(tA<=0){ tA=.32; const k=nearestStation(); if(k!==k0){ plat.forEach(a=>{ if(a.ref) a.ref.__zoo=null; a.ref=null; a.o.visible=false; }); k0=k; }
      if(k0>=0) stable(plat,people.filter(p=>p.st===k0&&p.mode!=='gone'&&p.mode!=='hidden'&&(!p.rush||RUSH)).map(p=>({it:p,d:Math.hypot(p.x-c.x,p.z-c.z)})),Q_LOW?42:78); }
    const hz=(OPEN.on||FIN.on)?(P(pos-5,0,0,V),V.z):null; let bUsed=0;
    people.forEach((p,i)=>{ const show=k0>=0&&p.st===k0&&!p.__zoo&&p.mode!=='hidden'&&p.mode!=='gone'&&(!p.rush||RUSH)&&!(hz!==null&&p.x<-0.5&&Math.abs(p.z-hz)<11);
      if(show){ const sc=0.9+((i*37)%10)/40; BD.position.set(p.x,PLAT_Y,p.z); BD.rotation.set(0,p.face+Math.PI,0); BD.scale.setScalar(sc*1.15); BD.updateMatrix(); BLOB.setMatrixAt(bUsed++,BD.matrix); } });
    BLOB.instanceMatrix.needsUpdate=true; BLOB.count=bUsed; BLOB.visible=bUsed>0;
    if(k0<0) return; people.forEach((p,i)=>{ if(p.st!==k0) return; platCrowd.hide(i); const a=p.__zoo; if(!a) return; if(hz!==null&&Math.abs(p.z-hz)<11&&p.x<-0.5){ a.o.visible=false; return; }
      const d=Math.hypot(p.x-(p.ax??p.x),p.z-(p.az??p.z)); p.ax=p.x; p.az=p.z; const mv=d>0.002; a.o.visible=true;
      const sit=p.role==='sit', ry=p.face+Math.PI, fr=mv?0:Math.max(0,a.o.userData.lp.front*a.o.scale.x-0.3);
      a.o.position.set(p.x-Math.sin(ry)*fr,PLAT_Y+(sit?0.02:0),p.z-Math.cos(ry)*fr); a.o.rotation.y=ry; a.g+=d/Math.max(.28,LP.HEIGHT[a.kind]*.82); LP.pose(a.o,mv?'walk':'stand',a.g%1); });
    platCrowd.flush(); }
  const V=new THREE.Vector3();
  function at(s,lat,y0,yaw,lx,ly,lz){ P(s,lat,y0,V); const Y=rotY(s)+yaw, c=Math.cos(Y), sn=Math.sin(Y); V.x+=c*lx+sn*lz; V.y+=ly; V.z+=-sn*lx+c*lz; return Y; }
  function poseStreet(dt){ const c=camera.position; tS-=dt;
    if(tS<=0){ tS=0.5; const items=[]; walkers.forEach(w=>{ if(inSea(w.s)||THEME.killTraffic(w.s)) return; P(w.s,w.lat,0,V); items.push({it:w,d:Math.hypot(V.x-c.x,V.z-c.z)}); });
      XINGS.forEach(x=>{ if(x.down>0.15) x.people.forEach(q=>{ P(q.s,q.lat,0,V); items.push({it:q,d:Math.hypot(V.x-c.x,V.z-c.z)}); }); }); stable(street,items,130); }
    street.forEach(a=>{ const w=a.ref; if(!w){ a.o.visible=false; return; } a.o.visible=true;
      if(w.spd!==undefined){ P(w.s,w.lat,0.16,V); a.o.position.copy(V); a.o.rotation.y=rotY(w.s)+(w.dir>0?0:Math.PI)+Math.PI; a.g+=w.spd*dt/Math.max(.28,LP.HEIGHT[a.kind]*.82); LP.pose(a.o,'walk',a.g%1); }
      else { P(w.s,w.lat,0,V); a.o.position.copy(V); a.o.rotation.y=w.face+Math.PI; LP.pose(a.o,'stand',0); } }); }
  function poseDrivers(){ stable(drv,traffic.map(c=>({it:c,d:inSea(c.s)||THEME.killTraffic(c.s)||c.s<pos-40||c.s>pos+(Q_LOW?166:340)?1e9:Math.abs(c.s-pos)})),200);
    drv.forEach(a=>{ const c=a.ref; if(!c){ a.o.visible=false; return; } const yw=c.dir>0?0:Math.PI, fwd=c.jt==='truck'?-1.25:-0.3, hy=c.jt==='kei'||c.jt==='van'?0.62:0.5;
      const Y=at(c.s,c.lat,0,yw,0.36,hy,fwd); a.o.position.copy(V); a.o.rotation.y=Y+Math.PI; a.o.visible=true; LP.pose(a.o,'stand',0); }); }
  function poseRiders(){ stable(ride,scooters.map(q=>({it:q,d:inSea(q.s)||THEME.killTraffic(q.s)?1e9:Math.abs(q.s-pos)})),180);
    ride.forEach(a=>{ const q=a.ref; if(!q){ a.o.visible=false; return; } const yw=q.dir>0?0:Math.PI; const Y=at(q.s,q.lat,0,yw,0,0.62,0.12); a.o.position.copy(V); a.o.rotation.y=Y+Math.PI; a.o.visible=true; LP.pose(a.o,'stand',0); }); }
  return {posePlat,poseStreet,poseDrivers,poseRiders}; })();
{ const dp=drawPeople; drawPeople=function(dt){ dp(dt); ZOO.posePlat(dt||0.016); };
  const ut=updateTraffic; updateTraffic=function(dt,p){ ut(dt,p); ZOO.poseStreet(dt||0.016); ZOO.poseDrivers(); ZOO.poseRiders(); }; }
