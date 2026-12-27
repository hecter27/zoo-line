// Shared animal meshes. Joint transforms drive long strides, with local flex and eyelid poses.
const LP=(()=>{
const col=h=>new THREE.Color(h).convertSRGBToLinear();
// stations: [z,y,rx,ry,x]; paint(c,n,base) -> THREE.Color for a face centre c and normal n
function loft(st,seg,base,paint,jit,crisp=false){ const pos=[],cols=[],rings=[]; const b=col(base);
  for(let i=0;i<st.length;i++){ const a=st[Math.max(0,i-1)], nx=st[Math.min(st.length-1,i+1)], q=st[i];
    const t=new THREE.Vector3((nx[4]||0)-(a[4]||0),nx[1]-a[1],nx[0]-a[0]).normalize(); let up=new THREE.Vector3(0,1,0); if(Math.abs(t.dot(up))>0.92) up.set(0,0,-1);
    const sd=new THREE.Vector3(-1,0,0).addScaledVector(t,t.x).normalize(), u2=new THREE.Vector3().crossVectors(sd,t).normalize(), ring=[];
    for(let k=0;k<seg;k++){ const an=k/seg*Math.PI*2+Math.PI/seg, j=1+(jit==null?0.022:jit)*Math.sin(i*7.3+k*3.1)*Math.cos(i*2.1+k*5.7);
      ring.push(new THREE.Vector3(q[4]||0,q[1],q[0]).addScaledVector(sd,Math.cos(an)*q[2]*j).addScaledVector(u2,Math.sin(an)*q[3]*j)); } rings.push(ring); }
  let RI=0; const tri=(A,Bv,Cv)=>{ const cen=A.clone().add(Bv).add(Cv).multiplyScalar(1/3), n=new THREE.Vector3().subVectors(Bv,A).cross(new THREE.Vector3().subVectors(Cv,A)).normalize();
    const c=(paint?paint(cen,n,b,RI):b).clone().multiplyScalar(0.991+0.012*Math.abs(Math.sin(cen.x*41+cen.y*29+cen.z*37)));
    for(const v of [A,Bv,Cv]){ pos.push(v.x,v.y,v.z); cols.push(c.r,c.g,c.b); } };
  for(let i=0;i<rings.length-1;i++){ RI=i; for(let k=0;k<seg;k++){ const A=rings[i][k],Bv=rings[i][(k+1)%seg],D=rings[i+1][k],E=rings[i+1][(k+1)%seg]; tri(A,D,Bv); tri(Bv,D,E); } } RI=-1;
  for(const [ri,dir] of [[0,-1],[rings.length-1,1]]){ const r=rings[ri], cen=r.reduce((m,v)=>m.add(v),new THREE.Vector3()).multiplyScalar(1/seg);
    for(let k=0;k<seg;k++){ if(dir<0) tri(cen,r[(k+1)%seg],r[k]); else tri(cen,r[k],r[(k+1)%seg]); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3)); g.computeVertexNormals();
  const normal=g.attributes.normal, avg=new Map(), ids=[],tones=new Map(),tint=g.attributes.color;
  for(let i=0;i<normal.count;i++){
    const key=pos[i*3]+','+pos[i*3+1]+','+pos[i*3+2];ids.push(key);
    if(!avg.has(key)){avg.set(key,new THREE.Vector3());tones.set(key,new THREE.Vector4(0,0,0,0));}
    const t=tones.get(key);t.x+=tint.getX(i);t.y+=tint.getY(i);t.z+=tint.getZ(i);t.w++;
    avg.get(key).add(new THREE.Vector3().fromBufferAttribute(normal,i));
  }
  for(let i=0;i<normal.count;i++){
    const n=avg.get(ids[i]).normalize();normal.setXYZ(i,n.x,n.y,n.z);
    // Soften the borders of the coat across adjoining triangles. Preserve
    // enough contrast in the small markings and the tips of paws.
    if(crisp)continue;
    const t=tones.get(ids[i]),w=.87/t.w;
    tint.setXYZ(i,.13*tint.getX(i)+t.x*w,.13*tint.getY(i)+t.y*w,.13*tint.getZ(i)+t.z*w);
  }
  return g; }
const MAT=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.94,envMapIntensity:.28,side:THREE.DoubleSide});
const nap=WILD.nap;
MAT.onBeforeCompile=shader=>{
  shader.uniforms.coat={value:nap};shader.uniforms.coatDay=WILD.sunlight;
  shader.vertexShader='varying vec3 furP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfurP=position;');
  shader.fragmentShader='varying vec3 furP; uniform sampler2D coat;uniform float coatDay;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
    'vec2 uvCoat=vec2(furP.x+furP.z*.67,furP.y+.20*abs(furP.x)); float pile=texture2D(coat,uvCoat*3.4).r; float coatPatch=texture2D(coat,uvCoat*.47).g;'+
    'diffuseColor.rgb*=clamp(.99+(pile-.76)*1.16+(coatPatch-.76)*.63,.58,1.28);').replace('#include <tonemapping_fragment>',`
      float grazing=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
      gl_FragColor.rgb=gl_FragColor.rgb*.72+coatDay*(diffuseColor.rgb*.115+vec3(.108,.079,.047)*grazing*grazing);
      #include <tonemapping_fragment>`);
};
// Morph weights are local to each animal. Only the rest mesh and target are
// shared, so a herd can walk and blink out of phase in the same shader.
const flexible=MAT.clone();flexible.morphTargets=true;flexible.onBeforeCompile=MAT.onBeforeCompile;
COMMUTERS.flex=flexible;
const suiting=MAT.clone();suiting.map=COMMUTERS.textile;
suiting.onBeforeCompile=shader=>{
  MAT.onBeforeCompile(shader);
  shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb*=clamp(.99+',`
    float d=length(vViewPosition);
    vec2 yarn=furP.xy+vec2(.32,.27)*furP.z;
    float visibility=1.-smoothstep(.46,2.9,d);
    float weave=sin(1450.*yarn.x+530.*yarn.y)*sin(1340.*yarn.y);
    if(vUv.y<.158 && vUv.x>.51 && vUv.x<.738){
      if(vUv.x<.565){
        weave=sin(yarn.x*1270.)*cos(yarn.y*1380.);
      }else if(vUv.x<.632){
        float rib=sin(356.*(furP.y-.51*furP.x));
        diffuseColor.rgb*=1.+.36*smoothstep(.66,.93,rib)+.19*pow(max(.0,sin(147.*furP.x+.41)),4.);
        weave=sin(1640.*(yarn.y-.58*yarn.x));
      }else weave=sin(1200.*(yarn.x+yarn.y))*cos(700.*(yarn.y-yarn.x));
    }
    diffuseColor.rgb*=1.+.096*weave*visibility;
    diffuseColor.rgb*=clamp(.99+`);
};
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
  return { body:(st,base,paint,seg,jit)=>add(loft(st,Math.max(14,seg||14),base,paint,jit)),
    leg:(x,pts,base,paint,seg,crisp)=>{ const [pz,py]=pts[0], g=new THREE.Bone(); g.position.set(x,py,pz); G.add(g);
      g.userData.start=py;g.userData.type=pts[pts.length-1][1]>py?"upper":"lower";const profile=pts.map(([z,y,r,ry])=>[z-pz,y-py,r,ry||r*1.1,0]);
      const geo=loft(G.userData.softPaws?curvedSpine(profile):profile,Math.max(10,seg||10),base,paint?(c,n,b,i)=>paint(c.clone().add(g.position),n,b,i):null,.009,crisp);
      const o=new THREE.Mesh(geo,MAT); if(G.userData.paws&&py>.09&&g.userData.type==='lower')kneeFlex(o,pz>0,py);o.castShadow=o.receiveShadow=true; g.add(o); (G.userData.legs=G.userData.legs||[]).push({g,front:pz>0,y:py}); return o; },
    cone:(c,r,h,x,y,z,rx,rz,sg)=>{ const o=add(new THREE.ConeGeometry(r,h,sg||4),new THREE.MeshStandardMaterial({color:col(c),flatShading:true,roughness:0.8})); o.position.set(x,y,z); o.rotation.set(rx||0,0,rz||0); return o; },
    blob:(c,r,x,y,z,sx,sy,sz)=>{ const o=add(new THREE.SphereGeometry(r,G.userData.detail?18:10,G.userData.detail?12:7),new THREE.MeshStandardMaterial({color:col(c),flatShading:true,roughness:0.8})); o.position.set(x,y,z); o.scale.set(sx||1,sy||1,sz||1); return o; },
    eye:(x,y,z,r=.02)=>{
      // Construct a tear rim, an iris and two pinpoints on the same blink
      // rig. Turn the cornea outwards on animals with lateral vision.
      const sd=Math.sign(x),kind=G.userData.species;
      const reptile=['croc','raptor','stego','trike','trex','brachio'].includes(kind);
      const yaw=sd*(reptile?.94:kind==='rhino'?.76:.46);
      const c=Math.cos(yaw),sn=Math.sin(yaw);
      function ring(tone,a,b,d,ox,oy,oz,n=10){
        const o=add(new THREE.SphereGeometry(1,n,6),new THREE.MeshStandardMaterial({color:col(tone)}));
        o.position.set(x*1.08+r*(c*ox+sn*oz),y+oy*r,z+r*(.22+c*oz-sn*ox));
        o.scale.set(a*r,b*r,d*r);o.rotation.y=yaw;o.userData.lid=y;
        if(oz>.9)o.userData.gaze=[c*r*.237,-sn*r*.237];
        return o;
      }
      const eye=ring(0x231b15,1.39,1.09,1.01,0,0,0,12);
      ring(reptile?0xce893b:0x975b35,1.088,.909,.47,0,0,.62,12);
      ring(reptile?0x856329:0x613d22,.953,.812,.31,0,-.01,.801,12);
      ring(0x060a0e,kind==='croc'?.237:reptile?.474:.666,.772,.263,0,.04,.923,12);
      ring(0xd1a75c,.54,.065,.113,.065,-.627,.982,8);
      ring(0xfaf9f3,.213,.176,.123,-.28,.39,1.084,7);
      ring(0xc2dded,.092,.083,.061,.35,.218,1.137,6);
      return eye;
    } }; }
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
SP.rhino=K=>{
  const c='#857f77',fold='#615952';
  K.body([[-1.05,.93,.07,.08],[-.996,.923,.263,.286],[-.783,.939,.439,.418],[-.491,.963,.48,.446],
    [-.195,.944,.456,.464],[.141,.959,.47,.468],[.369,1.014,.442,.493],[.523,1.001,.409,.48],
    [.641,.999,.323,.342],[.745,.934,.284,.315],[.861,.907,.287,.278],[.988,.84,.26,.234],
    [1.136,.738,.239,.211],[1.255,.684,.223,.181],[1.32,.673,.16,.141],[1.358,.674,.043,.051]],c,null,22);
  K.blob('#756c65',.178,0,.692,1.254,1.337,.836,.706);
  K.blob(fold,.133,0,.603,1.278,1.51,.164,.803);
  K.blob('#726961',.137,0,.566,1.232,1.418,.424,.956);
  for(const sd of [-1,1]){
    // Round the eye socket over the cheek and seat the cornea on its outer lip.
    K.blob('#8b8176',.101,sd*.233,.934,.952,.73,.884,1.21);
    K.blob(fold,.058,sd*.275,.946,1.009,.677,.84,1.32).rotation.y=sd*.64;
    K.eye(sd*.265,.952,1.029,.031);
    K.blob('#a49785',.046,sd*.281,.994,1.024,.638,.39,1.253).rotation.y=sd*.695;
    K.blob('#999286',.082,sd*.154,.734,1.312,.813,.754,.912);
    K.blob('#302720',.041,sd*.169,.741,1.365,.614,.866,.45).rotation.y=sd*.43;
    // A cupped pinna with an uneven rolled rim and a dark concha.
    K.body([[.801,1.071,.058,.063,sd*.188],[.805,1.174,.051,.043,sd*.233],
      [.794,1.253,.08,.049,sd*.268],[.773,1.312,.068,.04,sd*.289],[.742,1.362,.015,.019,sd*.304]],
      c,(p,n,b)=>n.z>.55?col('#483636'):b,17,.026);
    K.blob('#54443e',.068,sd*.266,1.252,.831,.719,1.2,.194).rotation.z=-sd*.42;
    // The mouth corners and nostril rims follow the upper lip.
    K.blob('#4f463d',.038,sd*.189,.617,1.247,.34,.3,2.45).rotation.y=sd*.24;
    K.blob('#a3937f',.041,sd*.177,.768,1.361,.73,.32,.519).rotation.z=sd*.37;
    K.blob('#231f1e',.028,sd*.175,.744,1.379,.66,.945,.341).rotation.y=sd*.49;
    K.blob('#574c43',.043,sd*.276,.908,.994,.341,.21,1.1).rotation.y=sd*.3;
    for(const z of [-.649,.401]){
      const leg=K.leg(sd*.282,[[z,.893,.185,.221],[z+.018,.694,.196,.224],[z-.019,.507,.144,.166],
        [z-.032,.386,.149,.176],[z-.056,.281,.114,.141],[z-.013,.154,.138,.156],
        [z+.04,.082,.16,.151],[z+.087,.046,.145,.096],[z+.168,.045,.118,.041]],c,hoof('#504a43',.089),14);
      const foot=kit(leg.parent);
      for(let i=-1;i<=1;i++)foot.blob('#514b41',.059,.084*i,-.838,.157-.034*Math.abs(i),.9,.76,.913);

    }
  }
  K.body([[1.199,.816,.124,.122],[1.201,.976,.088,.085],[1.218,1.091,.054,.054],
    [1.249,1.179,.025,.027],[1.306,1.272,.004,.005]],'#b3a181',
    (p,n,b)=>b.clone().multiplyScalar(.676+.47*smooth((p.y-.89)*5)+.088*Math.sin(111*p.y)),19);
  K.body([[1.065,.963,.089,.083],[1.06,1.071,.068,.06],[1.065,1.163,.027,.028],
    [1.079,1.196,.006,.007]],'#ac9c84',null,14);
};
SP.croc=K=>{
  const hide='#625f3e',chin='#c4aa75',scute='#464634';
  const spine=[[-1.71,.041,.004,.006,.15],[-1.51,.058,.032,.035,.124],
    [-1.16,.09,.086,.073,.061],[-.8,.124,.155,.096,.018],[-.57,.167,.226,.132,0],
    [-.33,.207,.252,.148,0],[0,.202,.287,.155,0],[.36,.196,.255,.144,0],
    [.53,.207,.178,.117,0],[.67,.232,.159,.096,0],[.795,.25,.127,.074,0]];
  K.body(curvedSpine(spine),hide,(p,n,b)=>n.y<-.44?col(chin):b,14,.012);
  // Paired dorsal ridges follow the cross section and the curving tail.
  for(const side of [-1,1]){
    for(let i=1;i<spine.length-1;i++){
      const [z,y,w,h,x]=spine[i],b=spine[i+1],count=Math.ceil((b[0]-z)/.123);
      for(let j=0;j<count;j++){
        const t=j/count,lerp=(a,k)=>a+(b[k]-a)*t;
        const r=lerp(w,2),d=lerp(h,3),l=lerp(z,0);
        K.body([[l-.056,0,.002,.003],[l-.01,.024,r*.148,.031],[l+.034,.013,r*.162,.026],[l+.066,-.009,.005,.004]]
          .map(([q,p,a,c])=>[q,lerp(y,1)+.903*d+p,a,c,lerp(x,4)+side*r*.37]),scute,null,6,.02);
      }
    }
    for(const z of [.365,-.42]){
      const s=z>0?1:-1;
      const limb=K.leg(side*.174,[[z,.212,.081],[z-s*.044,.148,.069],[z-s*.061,.108,.062],
        [z+.021,.053,.042],[z+.064,.033,.052,.03],[z+.145,.027,.039,.018]],hide,null,8);
      limb.parent.rotation.z=side*.72;
      const toes=kit(limb.parent);
      for(let j=-1;j<=1;j++){
        const claw=toes.blob('#685f40',.026,j*.039,-.186,.165,.68,.63,2.55);
        claw.rotation.set(0,j*.28,-side*.72);
      }
    }
    K.blob(hide,.066,side*.125,.322,.758,1.02,.88,1.46);
    K.blob('#a78946',.032,side*.157,.342,.794,.91,.81,1);
    K.eye(side*.151,.345,.811,.015);
    K.body([[.685,.312,.008,.009,side*.112],[.728,.362,.031,.034,side*.126],
      [.792,.365,.032,.028,side*.134],[.861,.317,.024,.023,side*.118],
      [1.065,.258,.016,.017,side*.067],[1.256,.265,.009,.012,side*.064]],'#6b6840',null,12,.019);
    K.blob('#767246',.026,side*.055,.266,1.28,.941,.836,1.34);
    K.blob('#231e18',.016,side*.057,.281,1.288,.766,.523,1.09);
    for(let j=0;j<9;j++){
      const z=.84+j*.056,x=.145-.0047*j;
      K.blob('#453724',.006,side*x,.223-.006*Math.sin(j),z,.96,1.13,1.7);
      if(j===5||j===2||j===7)K.cone('#e6d7b0',.011,j===5?.073:.043,side*(x+.002),.181,z+.026,.13,0,9);
    }
    for(let j=0;j<8;j++){
      const z=.856+j*.057,r=.016+.005*Math.cos(j*2);
      K.cone('#e3dabc',.009,r*2,side*(.142-.0056*j),.188-.017*j/8,z,Math.PI,0,8);
    }
  }
  const jaw=[[.554,.234,.142,.087],[.722,.26,.189,.089],[.821,.258,.164,.066],
    [1.04,.226,.113,.04],[1.209,.219,.108,.043],[1.286,.226,.118,.053],[1.346,.203,.075,.031],[1.361,.203,.008,.008]];
  K.body(jaw,hide,null,14,.009);
  K.body(jaw.map(([z,y,w,h])=>[z,.184+.025*(1.27-z),w*.947,h*.248]),'#34251d',null,10,.007);
  K.body(jaw.map(([z,y,w,h])=>[z,.143+.022*(1.27-z),w*.934,h*.686]),chin,null,12,.008);
};
SP.penguin=K=>{ const k='#1c1e24', w='#f4f4f0'; K.body([[0,0.04,0.02,0.02],[0,0.08,0.16,0.14],[0.0,0.3,0.2,0.18],[0.0,0.52,0.17,0.15],[0.01,0.66,0.12,0.11],[0.02,0.74,0.1,0.1],[0.03,0.8,0.02,0.02]],k,(p,n,b)=>n.z>0.3&&p.y<0.62?col(w):b);
  for(const sd of [-1,1]){ K.body([[0.0,0.54,0.044,0.06,sd*0.136],[0.0,0.46,0.038,0.078,sd*0.177],[0.012,0.34,0.021,0.062,sd*0.221],[0.02,0.26,0.009,0.024,sd*0.229]],k,null,4); K.blob('#f2a020',0.035,sd*0.07,0.02,0.07,1,0.4,1.6); K.eye(sd*0.05,0.72,0.09,0.012); } K.cone('#f2a020',0.022,0.08,0,0.69,0.13,Math.PI/2); };
SP.kangaroo=K=>{ const c='#b8855a', w='#e8d0b0'; K.body([[-0.7,0.06,0.03,0.03],[-0.5,0.14,0.07,0.06],[-0.3,0.26,0.1,0.1],[-0.15,0.4,0.2,0.2],[0.0,0.62,0.16,0.18],[0.06,0.86,0.11,0.12],[0.08,0.98,0.07,0.07],[0.12,1.04,0.08,0.07],[0.22,1.02,0.05,0.04],[0.28,1.0,0.02,0.02]],c,belly(w,-0.1));
  for(const sd of [-1,1]){ K.leg(sd*0.12,[[-0.1,0.36,0.1],[0.0,0.2,0.06],[-0.1,0.06,0.04],[0.12,0.02,0.03]],c); K.leg(sd*0.1,[[0.08,0.8,0.03],[0.16,0.7,0.025],[0.2,0.62,0.02]],c); K.cone(c,0.03,0.12,sd*0.05,1.14,0.1,0,-sd*0.2); K.eye(sd*0.05,1.06,0.17,0.012); } };
// The five animals in the cape paddock use different silhouettes. Bake the
// keratin and soft tissue together, leaving the feet and eye poses mobile.
function mottled(light,freq){
  const pale=col(light);
  return (p,n,b)=>{
    const a=smooth((-.22-n.y)*1.82);
    const bars=Math.sin(p.z*freq+2*Math.sin(4*p.y+3*p.x));
    return b.clone().lerp(pale,a*.78).multiplyScalar(1-.39*smooth((bars-.15)*1.5)*smooth(n.y+.55));
  };
}
function theropod(K,swift){
  const c=swift?'#885130':'#676346',under=swift?'#d8b584':'#cfb88c';
  const trim=swift?'#33231e':'#4d422e',paint=mottled(under,swift?24:11);

  const body=swift?
    [[-2.34,1.05,.008,.01],[-1.72,1.03,.043,.059],[-1.02,1,.09,.106],[-.57,.992,.119,.142],
      [-.25,.996,.194,.205],[.093,.996,.164,.188],[.292,1.087,.121,.146],[.389,1.245,.085,.093],
      [.458,1.354,.094,.091],[.53,1.368,.059,.067]]:
    [[-4.25,1.03,.012,.017],[-3.58,1.128,.074,.082],[-2.61,1.349,.144,.161],[-1.65,1.521,.237,.238],
      [-1.13,1.598,.367,.335],[-.608,1.647,.486,.481],[-.23,1.664,.514,.527],[.144,1.683,.455,.503],
      [.492,1.814,.37,.398],[.68,2.061,.28,.305],[.862,2.274,.288,.284],[1.013,2.33,.191,.21]];
  K.body(curvedSpine(body),c,paint,20,.008);
  const sz=swift?.378:1,pt=(z,y,w,d,x=0)=>[z*sz+(swift?.127:0),y*sz+(swift?.481:0),w*sz,d*sz,x*sz];
  const jaw=rows=>rows.map(a=>pt(...a));
  K.body(jaw([[.75,2.284,.102,.13],[.929,2.345,.276,.241],[1.143,2.362,.287,.259],
    [1.305,2.326,.249,.205],[1.564,2.279,.192,.164],[1.734,2.253,.184,.152],[1.812,2.218,.106,.085],[1.823,2.192,.05,.032]]),c,null,21);
  K.body(jaw([[.887,2.124,.118,.111],[1.103,2.052,.25,.132],[1.403,2.03,.195,.075],
    [1.661,2.03,.159,.069],[1.784,2.052,.078,.028]]),under,belly('#b99c71',-.35),15);
  K.body(jaw([[.889,2.166,.108,.05],[1.118,2.124,.246,.051],[1.575,2.115,.185,.056],[1.776,2.102,.121,.042]]),'#45231b',null,13);
  for(const sd of [-1,1]){
    const mark=(tone,z,y,x,r,a,b,d)=>{
      const [pz,py,,,px]=pt(z,y,0,0,x*sd);return K.blob(tone,r*sz,px,py,pz,a,b,d);
    };
    mark(trim,1.189,2.404,.252,.082,.52,1.2,1.35);
    const [ez,ey,,,ex]=pt(1.225,2.407,0,0,.259*sd);
    K.eye(ex,ey,ez,.041*sz);
    mark(c,1.181,2.469,.252,.063,1.09,.751,2.12).rotation.x=.19;
    mark(trim,1.669,2.284,.171,.044,.64,.77,1.21);
    mark('#241b18',1.682,2.291,.192,.024,.55,.75,1.09);
    for(let j=0;j<11;j++){
      const [z,y,,,x]=pt(1.217+.052*j,2.106-.014*j/10,0,0,sd*(.237-.0088*j));
      K.cone('#e0ca9d',.017*sz,(.073+.026*Math.sin(j*1.52))*sz,x,y,z,3.3,0,8);
    }
    const leg=swift?[[-.246,.983,.134],[-.193,.801,.124],[-.059,.601,.073],[-.129,.472,.069],[-.314,.325,.041],[-.22,.076,.033],[-.106,.032,.058,.032],[.051,.019,.028,.017]]:
      [[-.458,1.742,.259],[-.399,1.558,.319],[-.236,1.276,.263],[-.087,1.048,.191],[-.179,.872,.164],
        [-.491,.582,.137],[-.561,.481,.114],[-.47,.284,.082],[-.362,.111,.116],[-.216,.074,.144,.073],[.034,.051,.066,.045]];
    const limb=K.leg(sd*(swift?.128:.374),curvedSpine(leg),c,paint,16);
    const foot=kit(limb.parent),[z0,y0]=leg[0],r=swift?.41:1;
    for(let j=-1;j<=1;j++){
      const tip=.06-Math.abs(j)*.081*r;
      foot.blob(trim,.062*r,j*.107*r,.052*r-y0,tip-z0,1,.78,2.31).rotation.y=j*.287;
      foot.cone('#30271b',.043*r,.157*r,j*.134*r,.05*r-y0,tip-z0+.125*r,1.788,0,8);
    }
    K.leg(sd*(swift?.133:.323),swift?[[.222,1,.056],[.196,.801,.041],[.339,.733,.035],[.514,.672,.011]]:
      [[.393,1.732,.084],[.389,1.529,.071],[.49,1.456,.052],[.648,1.508,.034],[.697,1.431,.013]],c);
    if(swift)for(let j=0;j<10;j++){
      const feather=K.blob(j%2?trim:c,.061,sd*.07,1.045+.006*j,-1.71-.061*j,1.29,.29,3.1);
      feather.rotation.y=-sd*.34;
    }
  }
}
SP.trex=K=>theropod(K,false);
SP.raptor=K=>theropod(K,true);
function pillar(K,c,x,z,y,r){
  const foot=K.leg(x,[[z,y,r*1.05],[z,y*.862,r*1.26],[z+.44*r,y*.661,r*.97],
    [z+.32*r,y*.539,r*.83],[z-.43*r,y*.39,r*.72],[z-.46*r,y*.23,r*.65],
    [z-.08*r,y*.127,r*.79],[z+.18*r,y*.06,r*.91],[z+.21*r,.009,r*.889]],c,hoof('#615549',.058),14);
  const toes=kit(foot.parent);
  for(let j=-1;j<=1;j++)toes.blob('#9d896b',r*.31,j*r*.428,.207*r-y,.99*r-Math.abs(j)*r*.11,.79,.7,1);
}
SP.trike=K=>{
  const c='#865f45',frill='#9d5235',ivory='#dec398';
  K.body(curvedSpine([[-2.487,.768,.019,.02],[-1.84,.893,.155,.164],[-1.15,1.151,.341,.328],
    [-.584,1.232,.558,.582],[.13,1.216,.582,.576],[.65,1.241,.484,.531],
    [1.094,1.202,.382,.394],[1.362,1.097,.338,.328],[1.692,.916,.238,.225],[1.909,.859,.091,.124]]),c,mottled('#c9ab77',10),22,.012);
  K.blob(frill,.629,0,1.526,.944,1.072,1.011,.268).rotation.x=-.445;
  for(let i=-8;i<=8;i++){
    const a=i*.215;
    K.blob(i%2?c:frill,.068,.64*Math.sin(a),1.521+.559*Math.cos(a),.942-.26*Math.cos(a),1,.99,.83);
  }
  K.blob('#382a22',.115,0,.817,1.897,1.08,1,1.12);
  for(const sd of [-1,1]){
    pillar(K,c,sd*.361,.636,1.185,.189);pillar(K,c,sd*.346,-.645,1.231,.217);
    K.blob('#c57c4c',.183,sd*.388,1.695,.985,.8,1.432,.436).rotation.x=-.444;
    K.body([[1.194,1.381,.154,.159,sd*.243],[1.391,1.548,.126,.129,sd*.29],[1.692,1.732,.078,.08,sd*.345],
      [1.998,1.894,.035,.034,sd*.384],[2.152,2.027,.005,.005,sd*.37]],ivory,null,16);
    K.blob('#593921',.092,sd*.321,1.194,1.398,.534,.987,1.11);
    K.eye(sd*.308,1.212,1.436,.041);
    K.blob('#392c22',.049,sd*.186,.937,1.794,.677,.823,1.515);
  }
  K.cone(ivory,.091,.413,0,1.249,1.728,.61,0,13);
};
SP.brachio=K=>{
  const c='#657c76';
  K.body(curvedSpine([[-5.72,1.072,.012,.018],[-4.168,1.321,.121,.118],[-2.376,1.902,.309,.283],
    [-1.297,2.183,.617,.651],[-.52,2.188,.752,.839],[.182,2.298,.748,.895],[.893,2.468,.633,.771],
    [1.37,2.68,.462,.598],[1.81,3.082,.369,.397],[2.208,3.91,.255,.291],[2.647,4.744,.181,.218],
    [3.03,5.216,.144,.172],[3.278,5.305,.189,.204],[3.469,5.272,.164,.142],[3.62,5.233,.063,.061]]),c,mottled('#c1b697',6),20,.008);
  for(const sd of [-1,1]){
    pillar(K,c,sd*.48,.815,2.414,.298);pillar(K,c,sd*.447,-1.065,2.068,.346);
    K.eye(sd*.16,5.346,3.356,.031);
    K.blob('#263331',.021,sd*.112,5.298,3.538);
  }
};
SP.stego=K=>{
  const c='#677348';
  K.body(curvedSpine([[-3.046,.967,.014,.015],[-2.44,.868,.069,.08],[-1.807,.901,.188,.187],
    [-1.202,1.054,.325,.353],[-.6,1.25,.513,.527],[-.13,1.287,.509,.53],[.484,1.144,.425,.439],
    [.973,.91,.265,.277],[1.357,.713,.151,.169],[1.582,.633,.141,.123],[1.752,.584,.076,.076]]),c,mottled('#c8ba91',8),18,.012);
  const ridge=[.92,.967,1.041,1.174,1.308,1.461,1.633,1.737,1.8,1.81,1.782,1.691,1.573,1.387,1.19,1,.864];
  ridge.forEach((y,i)=>{
    const z=-2.416+i*.231,r=.668-.064*Math.abs(i-8),x=i%2?.078:-.078;
    K.body([[z,y-.17,.063,.123,x],[z-.012,y,.078,.211,x],[z-.035,y+r*.41,.069,.225,x*1.45],
      [z-.079,y+r*.783,.043,.125,x*1.65],[z-.131,y+r,.005,.013,x*1.87]],i%2?'#a75b3a':'#b96a3f',null,11,.024);
  });
  for(const sd of [-1,1]){
    pillar(K,c,sd*.279,.641,.986,.139);pillar(K,c,sd*.308,-.613,1.232,.178);
    for(const z of [-2.423,-2.72])K.cone('#dac294',.047,.647,sd*.284,1.021,z,-.81,-sd*1.02,9);
    K.eye(sd*.117,.669,1.584,.023);
  }
};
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
    ell(K,'#0c152a',.127*side,.915,.032,.061,.012,.052,-side*.2);
    for(let i=0;i<3;i++)ell(K,gold,(.129+i*.012)*side,.926-i*.0025,.038,.004,.005,.046,-side*.2);
    ell(K,gold,.088*side,.934,.04,.009,.006,.009);
    ell(K,'#f3f1d9',.041*side,.886,.12,.021,.051,.006,-side*.51);
    ell(K,'#0e1d2b',.088*side,.632,.086,.051,.018,.006,-side*.095);
    ell(K,'#253754',.088*side,.64,.091,.05,.014,.006,-side*.095);
    ell(K,gold,.087*side,.636,.098,.005,.005,.004);
    K.leg(side*.072,[[0,.46,.066],[0,.31,.059],[.008,.233,.05],[.002,.067,.047],[.02,.041,.052],[.098,.034,.047]],navy,(p,n,b)=>p.y<.072?col(pitch):b,10);
  }
  for(let y=.535;y<.77;y+=.066)ell(K,gold,0,y,.112,.012,.012,.007);
  ell(K,gold,-.106,.776,.106,.041,.012,.005);
  ell(K,'#274153',-.106,.776,.109,.036,.009,.004);
  ell(K,gold,0,.78,.147,.022,.003,.003);
  for(const sd of [1,-1]){
    const sleeve=K.leg(sd*.173,[[0,.89,.056],[.01,.8,.05],[.025,.71,.045],[.038,.615,.039],[.044,.597,.039],[.05,.585,.037],[.057,.544,.042],[.07,.51,.03]],navy,(c,n,b)=>c.y<.585?col('#ffffff'):c.y<.617&&c.y>.596?col(gold):b,10);
    const lKit=kit(sleeve.parent);
    ell(lKit,'#fffbef',0,-.35,.07,.039,.056,.046);
    ell(lKit,'#fffbef',-sd*.03,-.34,.092,.018,.034,.022);
  }
  // A peaked wool service cap, brass braid and radial enamel badge.
  const face=new THREE.Group();face.position.set(0,1.096,.018);
  K.head=face;face.userData.detail=true;
  const H=kit(face);
  const band=(y,r1,r2,h,c)=>{
    const o=H.cone(c,1,1,0,y,0);
    o.geometry.dispose();o.geometry=new THREE.CylinderGeometry(r1,r2,h,48);o.scale.z=.96;
  };
  band(.115,.151,.146,.046,'#111624');band(.144,.176,.15,.026,navy);
  band(.166,.181,.176,.021,'#192035');band(.183,.162,.181,.016,'#1e2639');
  band(.192,.148,.163,.003,'#485164');
  band(.098,.149,.149,.004,'#443825');
  for(const d of [-1,1])band(.121+d*.003,.153,.153,.004,d===1?'#c58e41':'#ffcd76');
  ell(H,pitch,0,.094,.115,.146,.009,.101).rotation.x=.095;
  ell(H,'#3e3022',0,.157,.172,.025,.025,.007);
  ell(H,gold,0,.157,.177,.0225,.0225,.006);
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    ell(H,'#a86520',.012*Math.sin(t),.157+.012*Math.cos(t),.182,.0011,.0076,.001,-t);
  }
  ell(H,'#f4c76e',0,.157,.184,.006,.006,.0018);
  for(const sd of [-1,1]){
    ell(H,gold,.134*sd,.118,.073,.009,.009,.006);
    // Tapered whiskers sit above the muzzle, visible in profile.
    for(let j=0;j<4;j++){
      const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(.051*sd,-.062+j*.004,.211-j*.002),new THREE.Vector3(.108*sd,-.064+j*.007,.201),new THREE.Vector3((.134+j*.004)*sd,-.095+j*.017,.175));
      const w=H.cone(j%2?'#d7bb91':'#9a684a',1,1,0,0,0);w.geometry.dispose();w.geometry=new THREE.TubeGeometry(curve,6,.00051,3,false);
    }
  }
  bakeTo(face);
  const skull=WILD.head('shiba',true);skull.scale.set(.184,.184,.181);face.add(skull);
  ell(K,cream,0,.95,.02,.109,.07,.093);
};

// The neck ends inside the cranium so a small head turn keeps a continuous
// silhouette in profile. Companions use the same gait rig as the large animals.
function companion(kind,K){
  const [w,y,z,hr,c,b,hip,fore,back,r]={
    shiba:[.112,.517,.301,.102,'#b66429','#f3ddb9',.345,.166,-.204,.043],
    cat:[.079,.384,.237,.077,'#726762','#dfd8c9',.261,.135,-.186,.028],
    fox:[.092,.492,.29,.091,'#b85721','#f0dac4',.344,.175,-.264,.032],
    wolf:[.141,.731,.415,.132,'#7b7469','#e5d7bc',.533,.254,-.348,.054],
    dog:[.151,.689,.383,.132,'#cd8947','#edd0a0',.46,.221,-.301,.052],
    rabbit:[.11,.314,.136,.089,'#9d7960','#ecd6ba',.18,.077,-.103,.044]
  }[kind];

  const coat=(profile,paint,seg=16)=>K.body(curvedSpine(profile),c,paint,seg,.004);
  coat([[back-w*.94,hip,.018,.046],[back-w*.67,hip+.02,w*.76,w*.86],[back,hip+.03,w,w*1.12],
    [back*.44,hip+.023,w*(kind==='rabbit'?.98:.834),w*(kind==='wolf'||kind==='fox'?.85:.979)],[fore*.63,hip+.015,w,w*1.302],[fore,hip+.042,w,w*1.242],
    [fore+.042,y-hr*.62,w*.787,w*.833],[z,y,hr*.62,hr*.61]],(p,n,base)=>{
    const k=smooth((-n.y+.21*n.z+.1)*1.24);
    const a=base.clone().lerp(col(b),k);
    if(kind==='dog'||kind==='wolf'){
      const saddle=smooth((p.y-hip+.01)/w)*smooth((fore-p.z)/w);
      a.multiplyScalar(1-saddle*(kind==='dog'?.16:.35));
    }
    if(kind==='cat'&&n.y>-.38)a.multiplyScalar(.86+.23*Math.sin(p.z*69+n.y*4));
    return a;
  },18);
  if(kind==='shiba')coat([[-.26,.4,.031,.03],[-.332,.484,.046,.051],[-.323,.544,.057,.053],[-.249,.581,.058,.058],[-.209,.548,.043,.046],[-.231,.512,.011,.027]],belly(b,0));
  else if(kind==='rabbit'){K.blob(b,.041,0,.207,-.228);}
  else if(kind==='cat')coat([[-.216,.31,.022,.024],[-.328,.356,.022,.023],[-.392,.477,.018,.019],[-.39,.583,.017,.016],[-.35,.609,.008,.01]],stripes('#403935',73,.31));
  else coat([[back,hip+.061,w*.45,w*.48],[back-w,hip+.021,w*.59,w*.54],[back-w*1.81,hip-.092,w*.66,w*.64],[back-w*3.01,hip-.146,w*.52,w*.53],[back-w*3.75,hip-.169,.013,.022], [back-w*3.93,hip-.176,.006,.008]],(p,n,a)=>{
    const end=smooth(((back-p.z)/w-2.06)*1.17);
    return a.clone().lerp(col(b),end*(kind==='fox'?1:.45)).multiplyScalar(.94+.09*n.y);
  });
  if(kind==='rabbit'){
    for(const x of [-.061,.061]){
      K.leg(x,[[-.1,.156,.056],[-.018,.064,.043],[-.04,.028,.028],[.051,.018,.022]],c);
      K.leg(x*.64,[[.063,.204,.036],[.094,.092,.025],[.109,.017,.02]],c);
    }
  }else quadLegs(K,[-w*.59,w*.59],fore,back,hip,hip,r,c,hoof(kind==='fox'?'#351e16':b,.069));
  const skull=WILD.head(kind);
  K.head=new THREE.Group();K.head.position.set(0,y,z);skull.scale.set(hr,hr,hr);K.head.add(skull);
}
// Neck attachment in metres. Reuse the jointed legs and tails, with independent
// head pivot and an open view of the portrait even when the neck turns.
const headSizes={
  zebra:[1.254,.706,.135,.214,.182],giraffe:[3.183,.88,.136,.175,.19],
  elephant:[1.726,.912,.369,.442,.393],hippo:[.795,.895,.348,.341,.327],
  kangaroo:[1.047,.148,.101,.111,.112],penguin:[.735,.038,.126,.127,.124],
  deer:[1.29,.48,.106,.147,.144],horse:[1.398,.785,.133,.25,.209],
  bear:[.766,.51,.216,.217,.227],panda:[.73,.48,.228,.217,.224],
  lion:[1.09,.815,.251,.246,.215],tiger:[.996,.737,.21,.215,.206]
};
function curvedSpine(spine){
  const out=[];
  for(let i=1;i<spine.length;i++){
    const a=spine[Math.max(0,i-2)],b=spine[i-1],c=spine[i],d=spine[Math.min(spine.length-1,i+1)];
    out.push(b,b.map((v,j)=>{
      const mid=.5625*(v+c[j])-.0625*(a[j]+d[j]);
      // Do not overshoot the soles or invert a taper at a narrow tip.
      return clamp(mid,Math.min(v,c[j]),Math.max(v,c[j]));
    }));
  }
  out.push(spine[spine.length-1]);return out;
}
function wildlifeBody(kind,K){
  const [y,z,w,h,d]=headSizes[kind];
  let first=true;
  SP[kind]({...K,eye(){},cone(){},
    leg(x,points,base,paint,seg){
      if(['horse','giraffe','deer'].includes(kind)){
        if(!x)return;
        const [z,hip]=points[0],fore=z>0;
        const r=kind==='horse'?.084:kind==='deer'?.049:.076;
        const profile=[[0,1.19,.64],[0,1.05,fore?1.47:1.93],[0,.93,fore?1.26:1.92],
          [fore?-.14:.77,.76,fore?.93:1.42],[fore?.17:.64,.62,.853],
          [fore?.31:-.64,.45,.64],[fore?.21:-.74,.412,.67],[fore?.205:-.68,.36,.479],
          [fore?.21:-.64,.184,.427],[fore?.267:-.605,.139,.523],
          [fore?.48:-.435,.096,.505],[fore?.65:-.224,.071,.684],
          [fore?.79:-.09,.011,.773],[fore?.81:-.06,.004,.757]];
        return K.leg(x,profile.map(([dz,dy,a])=>[z+r*dz,hip*dy,r*a,r*a*(dy>.69?1.21:1.09)]),
          base,(p,n,b)=>p.y<hip*.08?col('#382d26'):p.y<hip*.265?col(kind==='horse'?'#533625':'#bc9666'):b,12);
      }
      if(kind==='zebra'&&x!==0){
        const [z,hip]=points[0],fore=z>0;
        const profile=[[0,1,fore?.087:.112],[.029,.86,.079],[.052,.7,.058],
          [fore?.04:-.026,.51,.05],[fore?.041:-.049,.45,.054],[fore?.04:-.038,.33,.039],
          [fore?.039:-.03,.2,.034],[fore?.048:-.02,.122,.036],[fore?.067:.012,.093,.048],
          [fore?.071:.018,.032,.056],[fore?.073:.024,.008,.055]];
        return K.leg(x,dens(profile.map(([dz,dy,r])=>[z+dz,dy*hip,r]),2),base,
          (p,n,b,i)=>p.y<.079?col('#3a302a'):i%2?col('#181715'):b,8,true);
      }
      if(kind==='elephant'||kind==='hippo'){
        const [z,hip]=points[0],big=kind==='elephant',r=big?.193:.145;
        // A broad heel and short toes carry the weight of a columnar leg.
        const profile=[[0,1,1.11],[.08,.77,1.01],[.03,.58,.88],[.07,.44,.85],
          [.14,.28,.77],[.14,.18,.74],[.18,.12,.8],[.25,.058,.91],[.25,.012,.89]];
        return K.leg(x,profile.map(([dz,dy,s])=>[z+dz*r,hip*dy,s*r]),
          big?'#776f67':'#825f56',(p,n,b)=>p.y<hip*.075&&n.z>.35?col('#b89d84'):b,12);
      }
      if(!['lion','panda','tiger','bear'].includes(kind))return K.leg(x,points,base,paint,seg);
      // Forelegs taper through elbow and carpus. The hind hock points
      // backwards, with the paws resting flat on the platform.
      const [z,hip]=points[0],cat=kind==='tiger'||kind==='lion';
      const radius=cat?.084:.096;
      const chain=z>0?
        [[0,1,1.32],[-.36,.8,1.15],[-.51,.61,.82],[-.07,.37,.64],[.1,.17,.59]]:
        [[0,1,1.49],[.61,.78,1.35],[.79,.59,.96],[-.19,.32,.69],[-.11,.17,.58]];
      const p=chain.map(([a,b,c])=>[z+radius*a,hip*b,radius*c]);
      // Tuck a rounded shoulder inside the torso at the pivot. The limb
      // can swing through the full stride without exposing a flat end cap.
      p.unshift([z,hip+.105,radius*.38],[z,hip+.065,radius*1.01]);
      p.push([z+.009,.083,.062],[z+.024,.052,.074,.053],[z+.071,.043,.082,.043],[z+.112,.035,.061,.033],[z+.139,.031,.029,.02]);
      const legPaint=(v,n,b)=>{
        if(v.y<.02)return col('#3d3027');
        if(kind==='tiger'&&v.y>.26&&Math.sin(v.y*59.+v.z*18)> .73)return col('#301e15');
        if(kind==='lion')return col('#b98648');
        return paint?paint(v,n,b):b;
      };
      return K.leg(x,p,base,legPaint,12);
    },
    blob(c,r,x,cy,cz,...scale){if(kind==='lion')return;if((kind==='penguin'&&cy<.1)||cz<z-d*.8)K.blob(c,r,x,cy,cz,...scale);},
    body(st,base,paint,seg,jit){
      if(!first&&kind==='lion'){
        return K.body(curvedSpine([[.27,.976,.09,.139],[.411,.983,.26,.327],[.54,1,.33,.393],
          [.62,1.041,.355,.391],[.73,1.095,.314,.334],[.819,1.11,.228,.233],[.84,1.126,.09,.145]]),
          '#804426',(p,n,b)=>b.clone().multiplyScalar(.95+.28*n.y+.16*Math.sin(p.x*37+p.y*26)),22,.021);
      }
      if(!first&&kind==='horse')return;
      if(!first&&kind==='elephant')return; // Ears turn with the head.
      if(!first)return K.body(st,base,paint,seg,jit);
      first=false;
      const spine=st.filter(r=>kind==='penguin'?r[1]<.69:r[0]<z-.044);
      if(kind==='lion'||kind==='tiger'){
        spine.splice(0,spine.findIndex(t=>t[0]>=-.7),[-.785,.82,.022,.036],[-.72,.847,.146,.165]);
      }
      if(kind==='elephant')base='#857d74';
      if(kind==='hippo')base='#825f56';
      spine.push([z,y,w*.63,h*.56]);
      return K.body(curvedSpine(spine),kind==='lion'?'#b98648':base,paint,16,.007);
    }
  });
  if(kind==='horse'){
    const mane='#432a1c';
    K.body(curvedSpine([[.177,1.289,.025,.046],[.343,1.35,.044,.12],[.468,1.465,.063,.116],
      [.584,1.532,.058,.102],[.714,1.584,.034,.061]]),mane,null,13,.025);
    for(let i=-1;i<=1;i++){
      K.body([[-.771,1.135,.044,.06,0],[-.924,1.01,.046,.067,i*.041],[-.991,.763,.042,.077,i*.049],
        [-1.041,.472,.035,.061,i*.04],[-1.09,.248+i*.062,.004,.009,i*.03]],mane,null,10,.017);
    }
  }
  if(kind==='lion'||kind==='tiger'){
    const lion=kind==='lion';
    K.body([[-.653,.893,.058,.063,0],[-.786,.842,.048,.047,0],[-.881,.676,.033,.039,.014],
      [-.95,.412,.029,.033,.091],[-1.006,.276,.03,.032,.175],[-1.096,.249,.031,.031,.263],
      [-1.174,.315,.032,.035,.313],[-1.2,.405,.021,.024,.314],[-1.192,.458,.005,.006,.294]],
      lion?'#b38143':'#d37632',null,12,.004);
    if(lion)K.blob('#42271c',.052,.308,.401,-1.198,.93,1.74,.9);
  }
  const skull=WILD.head(kind);
  K.head=new THREE.Group();K.head.position.set(0,y,z);skull.scale.set(w,h,d);K.head.add(skull);
}
// Painted markings follow the moving torso in model coordinates. The material
// is shared by every animal of this species and costs no additional draw.
const markings={
  shiba:`
    float chest=smoothstep(.08,.3,p.z)*(1.-smoothstep(.355,.501,p.y));
    float side=1.-smoothstep(.27,.334,p.y+.019*sin(p.z*14.));
    base=mix(base,vec3(.924,.807,.62),max(side*.54,chest*.44));
    base*=1.-.18*smoothstep(.41,.49,p.y)*smoothstep(.14,.96,1.-p.z);
  `,
  fox:`
    float splash=1.-smoothstep(.21,.288,p.y+.024*sin(11.*p.z));
    base=mix(base,vec3(.915,.863,.69),splash*.6);
  `,
  deer:`
    vec2 pt=vec2(p.z*9.5,p.y*15.7);pt.x+=.5*floor(pt.y);
    float speck=1.-smoothstep(.12,.211,length(fract(pt)-.5));
    base=mix(base,vec3(.95,.84,.61),speck*.68*smoothstep(.84,.95,p.y)*(1.-smoothstep(.22,.32,p.z)));
  `,
  penguin:`
    vec2 grid=vec2(p.x*72.+p.z*43.,p.y*84.);
    grid.x+=.5*floor(grid.y);
    float scale=length(fract(grid)-.5);
    base*=.902+.19*smoothstep(.23,.56,scale);
  `,
  panda:`
    float bib=smoothstep(.04,.067,p.z-.094*sin(4.*p.y))*smoothstep(-.355,-.312,-p.z);
    base=mix(vec3(.66,.63,.57),vec3(.016,.014,.015),bib);
  `,
  tiger:`
    float stroke=sin(p.z*44.+sin(p.y*16.+p.z*9.)*.83+sin(p.y*8.)*1.7);
    float twig=.64*sin(p.z*19.+p.y*4.)+.33*sin(p.z*22.-p.y*11.);
    float black=smoothstep(.49,.68,stroke-.32*twig+.23*(pile-.71));
    black*=1.-.64*smoothstep(.44,.93,twig)*smoothstep(.73,.88,p.y);
    float flank=smoothstep(.565,.76,p.y);
    base=mix(vec3(.82,.69,.49),vec3(.551,.165,.032),flank);
    base=mix(base,vec3(.018,.012,.009),black*smoothstep(.54,.71,p.y+.04*sin(37.*p.z)));
    if(p.z<-.745)base=mix(vec3(.58,.19,.045),vec3(.023,.018,.016),smoothstep(.19,.47,sin(45.*p.y-23.*p.z)));
  `,
  zebra:`
    float stripe=sin(p.z*46.+3.1*sin(p.y*5.+p.z*2.5)+.62*sin(18.*p.x+6.*p.y));
    base=mix(vec3(.019,.017,.015),vec3(.81,.753,.642),smoothstep(-.17,.11,stripe));
  `,
  giraffe:`
    vec2 cell=vec2(p.y*4.7,(p.z+p.x*.42)*4.49);
    cell.x+=sin(cell.y*2.2)*.14;cell.y+=sin(cell.x*3.2)*.18;
    vec2 tile=abs(fract(cell)-.5);
    float edge=max(tile.x,tile.y)+.18*min(tile.x,tile.y);
    base=mix(vec3(.276,.087,.023),vec3(.868,.62,.31),smoothstep(.412,.493,edge));
  `,
  elephant:`
    float folds=sin(91.*p.y+3.*sin(p.z*13.)+2.2*sin(p.x*12.));
    base*=.85+.062*folds+.32*(pile-.68);
  `,
  croc:`
    vec2 cell=vec2(17.*p.z+4.*p.x,p.x*21.+p.y*19.);
    cell*=1.+.51*smoothstep(.7,1.31,p.z);
    cell+=.138*sin(cell.yx*1.69)+.24*(pile-.728);
    cell.y+=.43*floor(cell.x);
    vec2 tile=abs(fract(cell)-.5);
    float edge=max(tile.x,tile.y)+.157*min(tile.x,tile.y);
    float seam=smoothstep(.39,.533,edge);
    float blotch=sin(floor(cell.x)*18.+floor(cell.y)*31.);
    base*=1.15-.46*seam+.149*blotch+.118*(1.-seam)*sin(cell.x*6.28);
    base*=.89+.14*sin(p.z*21.+p.y*8.)+.22*coatPatch;
  `,
  rhino:`
    float folds=sin(85.*p.y+1.72*sin(13.*p.x)+2.2*sin(7.*p.z));
    float crease=abs(sin(13.*p.z+2.3*p.y+sin(4.76*p.y)));
    vec2 skin=vec2(p.z*36.+p.x*31.,p.y*43.+p.z*6.);
    skin+=.21*sin(skin.yx*2.2)+vec2(pile,coatPatch);
    vec2 tile=abs(fract(skin)-.5);
    float lines=smoothstep(.43,.56,max(tile.x,tile.y)+.23*min(tile.x,tile.y));
    float lip=abs(p.y-.618-.023*sin(11.*p.z));
    float socket=length(vec2(p.y-.953,(p.z-1.034)*.773));
    base*=1.031+.055*folds+.195*(pile-.67)-.157*lines;
    if(p.z<.854)base*=1.-.256*(1.-smoothstep(.0,.208,crease));
    else base*=1.-.19*exp(-lip*46.)+.072*sin(159.*socket)*exp(-socket*8.);
  `
};
// A second set of short tapered guard hairs sits on the *actual* curved
// spine. Roots sample triangle colours and inherit the smoothed coat normal.
// Added before baking, so it costs no extra draw call or moving node.
function naturalFleece(kind,source){
  if(!['shiba','fox','dog','cat','rabbit','wolf','bear','panda','lion','tiger','deer','kangaroo','horse','zebra','giraffe'].includes(kind))return;
  const lengths={lion:.047,bear:.032,panda:.027,wolf:.024,fox:.018,shiba:.013,dog:.016,cat:.009,rabbit:.009};
  const xyz=[],normals=[],rgb=[];
  let seed=4321+kind.charCodeAt(0)*71;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const p=new THREE.Vector3(),n=new THREE.Vector3(),c=new THREE.Vector3(),temp=new THREE.Vector3();
  const span=new THREE.Vector3(),dir=new THREE.Vector3(),axis=new THREE.Vector3();
  function sample(buf,k,a,b,d,out){
    out.fromBufferAttribute(buf,k).multiplyScalar(a);
    out.addScaledVector(temp.fromBufferAttribute(buf,k+1),b);
    return out.addScaledVector(temp.fromBufferAttribute(buf,k+2),d);
  }
  for(const body of source.children){
    if(!body.isMesh||body.geometry.index)continue;
    const {position,normal,color}=body.geometry.attributes;
    if(!color||position.count<160)continue;
    const mane=kind==='lion'&&position.count>1100&&body!==source.children[0];
    const shag=!!lengths[kind];
    const count=Math.min(position.count,(Q_LOW?1:1.7)*(mane?1024:shag?730:213));
    for(let i=0;i<count;i++){
      const k=3*Math.floor(rand()*(position.count/3)),u=Math.sqrt(rand()),v=rand();
      const a=1-u,b=u*(1-v),d=u*v;
      sample(position,k,a,b,d,p);sample(normal,k,a,b,d,n).normalize();sample(color,k,a,b,d,c);
      if(n.lengthSq()<.9)continue;
      axis.set(.11*p.x,-.23-.35*rand(),mane?-.31:p.z>.25&&n.z>.46?.28:-.81);
      dir.copy(axis).addScaledVector(n,-axis.dot(n)).normalize();
      span.crossVectors(dir,n).normalize();
      const length=(mane?.105:lengths[kind]||.013)*(.42+rand()),r=length*(.032+.044*rand());
      const tone=.79+.31*rand();
      for(let j=0;j<3;j++){
        temp.copy(p).addScaledVector(span,j===2?0:j?r:-r);
        if(j===2)temp.addScaledVector(n,length*(mane?.8:.54)).addScaledVector(dir,length);
        else temp.addScaledVector(n,-.00032);
        xyz.push(temp.x,temp.y,temp.z);normals.push(n.x,n.y,n.z);
        const t=tone*(j===2?1.27:.82);rgb.push(c.x*t,c.y*t,c.z*t);
      }
    }
  }
  if(!xyz.length)return;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  source.add(new THREE.Mesh(g,MAT));
}

function patternedBody(kind,source){
  const plate=['trike','trex','brachio','raptor','stego','rhino','hippo','elephant'].includes(kind);
  const pattern=markings[kind]||(plate?`
    vec2 hide=vec2(p.x*.91+p.z,p.y*.92+p.x*.23)*${['hippo','elephant','rhino'].includes(kind)?31:19}.;
    hide.x+=.5*floor(hide.y)+.23*sin(hide.y*.78);
    float scute=length(fract(hide)-.5);
    float scale=.79+.23*smoothstep(.6,.72,1.-scute);
    base*=mix(1.,scale,${['hippo','elephant','rhino'].includes(kind)?.41:.87});
  `:null);
  if(!pattern&&!WILD.data[kind])return;
  const o=source.children.find(m=>m.isMesh);
  if(!o)return;
  const mat=o.material.clone();
  mat.customProgramCacheKey=()=>'coat38'+(pattern||kind==='penguin'||kind==='croc'?kind:'fur');
  mat.onBeforeCompile=shader=>{
    MAT.onBeforeCompile(shader);
    shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb*=clamp(',`
      vec3 p=furP;
      if(${kind==='panda'?'p.z<.48':kind==='giraffe'?'p.y<3.08':kind==='zebra'?'p.z<.68':kind==='tiger'?'p.z<.74':WILD.data[kind]?'true':'vColor.r>.06 && vColor.r<.51'}){
        vec3 base=diffuseColor.rgb;
        ${pattern||''}
        diffuseColor.rgb=base;
      }
      ${plate||kind==='croc'||kind==='penguin'?`
        vec2 hideUV=vec2(p.x+.72*p.z,p.y+.34*p.z);
        float skin=texture2D(coat,hideUV*2.627).g;
        diffuseColor.rgb*=.962+.22*(skin-.62)+.043*sin(82.*hideUV.y+7.*skin);
      `:`
        vec2 lay=vec2(p.z+p.x*.56,p.y+.29*abs(p.x)-.26*p.z);
        lay.x+=.138*sin(4.3*lay.y+2.7*lay.x);
        float clump=texture2D(coat,lay*vec2(1.64,.45)).r;
        float tip=texture2D(coat,lay*vec2(3.75,1.14)).r;
        float wisps=texture2D(coat,vec2(lay.x*4.8+.093*clump,lay.y*1.8)).g;
        float strands=clump*.48+tip*.34+wisps*.18;
        diffuseColor.rgb*=1.+1.67*(strands-.755);
        diffuseColor.rgb+=vec3(.041,.034,.027)*smoothstep(.76,.91,tip);
      `}
      diffuseColor.rgb*=clamp(`);
  };
  o.material=mat;
}
const NAMES={capybara:'カピバラ',alpaca:'アルパカ',squirrel:'リス',macaque:'ニホンザル',meerkat:'ミーアキャット',sheep:'ヒツジ',shibaDriver:'運転士',shiba:'柴犬',dog:'犬',cat:'猫',rabbit:'兔',fox:'狐',wolf:'狼',deer:'鹿',bear:'熊',panda:'パンダ',horse:'馬',lion:'獅子',tiger:'虎',giraffe:'キリン',zebra:'シマウマ',elephant:'象',hippo:'カバ',rhino:'サイ',croc:'ワニ',penguin:'ペンギン',kangaroo:'カンガルー',trex:'ティラノサウルス',trike:'トリケラトプス',brachio:'ブラキオサウルス',stego:'ステゴサウルス',raptor:'ヴェロキラプトル'};
// Total silhouette heights, including ears and antlers. Dinosaurs and
// the uniformed driver use a scaled fantasy size to fit the railway.
const HEIGHT={capybara:1.54,alpaca:1.79,squirrel:1.36,macaque:1.57,meerkat:1.5,sheep:1.61,shibaDriver:1.58,shiba:.59,dog:.84,cat:.425,rabbit:.385,fox:.64,wolf:.99,deer:1.6,bear:1.46,panda:1.02,horse:1.95,lion:1.25,tiger:1.15,giraffe:4.75,zebra:1.74,elephant:3.05,hippo:1.47,rhino:1.66,croc:.51,penguin:.93,kangaroo:1.68,raptor:1.26,trex:3.15,trike:2.25,stego:2.9,brachio:5.3};
const templates=new Map();
// merge every part of one piece (the body, or one leg) into a single vertex-coloured mesh
function bakeTo(parent){ const meshes=parent.children.filter(o=>o.isMesh); if(meshes.length<2) return; const pos=[],nor=[],cols=[],lids=[],uv=meshes.some(m=>m.geometry.attributes.cloth)?[]:null;
  meshes.forEach(m=>{ m.updateMatrix(); let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(); g.applyMatrix4(m.matrix); if(!g.attributes.normal) g.computeVertexNormals();
    const P=g.attributes.position, N=g.attributes.normal, C=g.attributes.color, mc=m.material.color||new THREE.Color(1,1,1);
    if(uv){
      const cloth=g.attributes.cloth;
      for(let j=0;j<P.count;j++)uv.push(cloth?cloth.getX(j):.875,cloth?cloth.getY(j):.125);
    }
    if(m.userData.lid!=null)lids.push([pos.length/3,P.count,m.userData.lid,m.userData.gaze]);
    for(let i=0;i<P.count;i++){ pos.push(P.getX(i),P.getY(i),P.getZ(i)); nor.push(N.getX(i),N.getY(i),N.getZ(i)); if(C&&m.material.vertexColors) cols.push(C.getX(i),C.getY(i),C.getZ(i)); else cols.push(mc.r,mc.g,mc.b); }
    parent.remove(m); });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  if(lids.length){
    const b=g.attributes.position.clone(),look=b.clone();
    for(const [start,n,y,shift] of lids)for(let j=start;j<start+n;j++){
      b.setY(j,y+.02*(b.getY(j)-y));b.setZ(j,b.getZ(j)-.002);
      if(shift){look.setX(j,look.getX(j)+shift[0]);look.setZ(j,look.getZ(j)+shift[1]);}
    }
    g.morphAttributes.position=[b,look];
  }
  if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const o=new THREE.Mesh(g,uv?suiting:lids.length?flexible:MAT);o.castShadow=o.receiveShadow=true;parent.add(o);
}
function build(kind,opt={}){
  if(opt.variant==null&&WILD.data[kind]?.[0]>=18){
    const variant=COMMUTERS.looks.findIndex(row=>row[0]===kind);
    if(variant>=0)opt={...opt,variant,height:opt.height||COMMUTERS.looks[variant][1]};
  }
  const citizen=Number.isInteger(opt.variant);
  const key=citizen?'local'+opt.variant:opt.distant?kind+'Low':kind;let tpl=templates.get(key);
  if(!tpl){
    const source=new THREE.Group(),K=kit(source);
    if(kind==='shibaDriver')source.userData.detail=true;
    source.userData.paws=['shiba','dog','fox','wolf','cat','rabbit','deer','horse','zebra','tiger','lion','panda','bear','giraffe'].includes(kind);
    if(citizen)COMMUTERS.dress(opt.variant,K,kit,bakeTo);
    else if(opt.distant||!WILD.data[kind]){
      // Animals without a portrait keep their long muzzles and jaws.
      // Interpolate the main spine but keep horns, plates and teeth rigid.
      source.userData.species=kind;
      const draw=K.body;
      if(!opt.distant)K.body=(pts,base,paint,n,jitter)=>draw(
        pts.length>4&&pts.every(a=>a.length===4)&&!paint?curvedSpine(pts):pts,
        base,paint,Math.max(n||0,18),jitter??.007);
      SP[kind](K);
    }
    else if(headSizes[kind])wildlifeBody(kind,K);
    else {source.userData.softPaws=true;companion(kind,K);}
    const limbs=source.userData.legs||[];
    if(K.head)source.add(K.head);
    if(!citizen&&!opt.distant)naturalFleece(kind,source);
    bakeTo(source);limbs.forEach(l=>bakeTo(l.g));
    if(!opt.distant&&!citizen)patternedBody(kind,source);
    delete source.userData.legs;
    source.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(source);
    tpl={source,bounds,biped:!!K.biped,head:source.children.indexOf(K.head),
      limbs:limbs.map(l=>({index:source.children.indexOf(l.g),front:l.front,y:l.y}))};
    templates.set(key,tpl);
  }
  const G=tpl.source.clone(),bb=tpl.bounds,root=new THREE.Group();
  const k=(opt.height||HEIGHT[kind])/(bb.max.y-bb.min.y)*(opt.scale||1);
  G.scale.setScalar(k); G.position.y=-bb.min.y*k;
  root.add(G); G.userData.biped=tpl.biped;
  const legs=tpl.limbs.map(l=>({...l,g:G.children[l.index]}));
  root.userData.lp={G,legs,k,kind,variant:opt.variant,eyes:G.getObjectByName('liveFace')||G.children.find(m=>m.isMesh&&m.morphTargetInfluences),head:G.children[tpl.head],base:G.position.y,t:Math.random(),front:bb.max.z*k,back:-bb.min.z*k};
  return root;
}
function pose(root,mode,ph){
  const Q=root.userData.lp,bi=Q.G.userData.biped,walk=mode==='walk',u=2*Math.PI*ph;
  const now=performance.now();
  WILD.express(Q,now,walk);
  if(Q.variant!==undefined)return COMMUTERS.stride(Q,walk,u,now);
  Q.legs.forEach((l,i)=>{
    const ear=Q.kind==='rabbit'&&i>3;
    const phase=Q.kind==='rabbit'?(i%2)*1.25:bi?i%2*Math.PI:[0,Math.PI*.68,Math.PI,Math.PI*1.68][i%4];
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
      const reach=Q.kind==='trex'||Q.kind==='raptor'?(i%2?.089:.202):Q.kind==='rabbit'?.29:Q.kind==='elephant'?.18:Q.kind==='croc'?.22:Q.kind==='horse'?.31:.34;
      a=reach*Math.sin(u+phase);
      const scale=Math.cos(a);
      l.g.scale.y=(Q.kind==='croc'?1.36:1)*(1-(flex?.051:.145)*lift*lift)/Math.max(.84,scale);
    }else l.g.scale.y=Q.kind==='croc'?1.36:1;
    l.g.rotation.x=a;
  });
  Q.G.position.y=Q.base+(bi&&mode==='sit'?-.34*Q.k:walk?Math.abs(Math.sin(u))*.019*Q.k:0);
  const breath=now*.0025+Q.t*9;
  Q.G.scale.y=Q.k*(1+.004*Math.sin(breath));
  Q.G.rotation.z=walk?.017*Math.sin(u):.004*Math.sin(breath*.6);
  if(Q.head){
    const scan=Math.sin(breath*.58)*.11+.062*Math.sin(breath*1.19)+.063*Math.tanh(Math.sin(breath*1.81)*4);
    Q.head.rotation.y=mode==='point'?.12:Q.kind==='elephant'?scan*.54:scan+(Q.look||0);
    Q.head.rotation.x=mode==='point'?.04*Math.sin(u):walk?.035*Math.sin(2*u):.026*Math.sin(breath);
    Q.head.rotation.z=walk?-.015*Math.sin(u):.023*Math.sin(.74*breath);
  }
}
return {build,pose,NAMES,SP,HEIGHT};
})();
// ═══════════════════════════════════════════════════════════════
// ANIMALS — every passer-by, passenger, rider and driver is a cute animal
// ═══════════════════════════════════════════════════════════════
const ZOO=(()=>{ const R=Math.random, pk=a=>a[Math.floor(R()*a.length)];
  // one animal, its parts merged into a handful of meshes so dozens can be drawn cheaply
  // Platform residents fit the loading gauge, including their ears and tails.
  const PLAT=['shiba','dog','rabbit','fox','cat','penguin','shiba','rabbit','cat','fox'];
  const STREET=['shiba','dog','cat','fox','panda','shiba','rabbit','deer','dog','fox','wolf','deer','bear','panda','lion','tiger','zebra','horse','giraffe','elephant','hippo','rhino','croc','kangaroo'];
  const SMALL=['shiba','cat','fox','rabbit','dog'];
  // Interleave the locals so the short mobile pool still shows every new arrival.
  const passengers=[0,14,1,15,2,16,3,17,4,18,5,19,6,7,8,9,10,11,12,13];
  function make(scale,list,i){
    const citizen=list===PLAT?i%5!==4:list===STREET&&i%3!==2;
    const variant=citizen?passengers[(i-Math.floor(i/(list===PLAT?5:3))+(list===STREET?1:0))%passengers.length]:undefined;
    const [kind,height]=citizen?COMMUTERS.looks[variant]:[pk(list),undefined];
    const k=scale*(.95+R()*.1);
    const o=list===SMALL?WILD.head(kind):LP.build(kind,{variant,height,scale:k});
    o.visible=false;scene.add(o);return {o,kind,height:height||LP.HEIGHT[kind],rest:'stand',p:null,g:R()};
  }
  const pool=(n,scale,list)=>Array.from({length:n},(_,i)=>make(scale,list,i));
  const plat=pool(Q_LOW?26:44,1,PLAT), street=pool(Q_LOW?22:36,1,STREET), drv=pool(10,1,SMALL);

  // the people they replace are never drawn
  [...streetCrowd.all,...xingCrowd.all,...riderCrowd.all,bkWheel,bkFrame,bkBasket].forEach(m=>{ m.visible=false; });
  let tA=0, tS=0, k0=-1, lastRevision=-1;
  // Keep individual identities stable. Reserve the nearest models for the open doors.
  function stable(pool,items,R){ const dOf=new Map(items.map(q=>[q.it,q.d]));
    pool.forEach(a=>{ if(a.ref&&(!dOf.has(a.ref)||dOf.get(a.ref)>R*1.25)){ a.ref.__zoo=null; a.ref=null; a.o.visible=false; } });
    const free=pool.filter(a=>!a.ref), want=items.filter(q=>!q.it.__zoo&&q.d<R).sort((x,y)=>x.d-y.d);
    let steals=4; want.forEach(q=>{ let a=free.shift();
      if(!a&&steals>0){ let far=null; pool.forEach(b=>{ if(b.ref&&(!far||dOf.get(b.ref)>dOf.get(far.ref))) far=b; }); const margin=pool===plat&&q.d<12?3:25; if(far&&dOf.get(far.ref)>q.d+margin){ far.ref.__zoo=null; far.ref=null; far.o.visible=false; a=far; steals--; } }
      if(!a) return; a.ref=q.it; q.it.__zoo=a; }); }
  function nearestStation(){ let bd=1e9, k=-1; STATIONS.forEach((st,i)=>{ const d=Math.abs(st.s-60-pos); if(d<bd){ bd=d; k=i; } }); return bd>520?-1:k; }
  // One shared silhouette for distant commuters. Keep the same standing
  // height and stance when swapping to the articulated model.
  const distant=(()=>{
    const parts=new THREE.Group(),sphere=new THREE.SphereGeometry(1,7,5),small=new THREE.SphereGeometry(1,6,4);
    function piece(x,y,z,w,h,d,color,angle=0){
      const mesh=new THREE.Mesh(w>.12?sphere:small,lam(color));
      mesh.scale.set(w,h,d);mesh.position.set(x,y,z);mesh.rotation.z=angle;parts.add(mesh);
    }
    piece(0,.973,0,.207,.343,.146,0xffffff);
    piece(0,1.385,.026,.193,.181,.194,0xecbd8a);
    piece(0,1.334,.177,.122,.076,.101,0xf9edde);
    piece(0,1.355,.263,.044,.031,.031,0x211811);
    for(const sd of [-1,1]){
      piece(sd*.121,1.532,.026,.062,.107,.05,0xa3613b,-sd*.316);
      piece(sd*.074,1.425,.195,.021,.029,.022,0x171214);
      piece(sd*.2,.966,.016,.055,.275,.073,0xffffff,.089*sd);
      piece(sd*.083,.395,0,.077,.411,.093,0x3e4145);
      piece(sd*.083,.048,.052,.066,.056,.119,0x252525);
    }
    const mat=new THREE.MeshLambertMaterial({vertexColors:true});
    mat.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
        #include <color_vertex>
        vColor.xyz=mix(color.xyz,vColor.xyz,smoothstep(.97,1.,color.b));
      `);
    };
    const m=IM(bakeGroup(parts),mat,Math.max(...crowdsAt.map(a=>a.length)),true,true);
    m.userData.dynamic=true;m.frustumCulled=false;
    const palette=[0x894438,0xb7a48d,0xb8793d,0x21465b,0x55516a,0x3e7663,0x302f35].map(C);
    return {m,palette};
  })();
  const BLOB=distant.m,BD=new THREE.Object3D();
  BLOB.setColorAt(0,distant.palette[0]);
  let assigned=null;
  function featurePassengers(){
    const group=EXCHANGE.leads;
    if(!group||assigned===group||group.k!==k0)return;
    assigned=group;
    // Reuse existing articulated models at the cut, only once per stop.
    group.people.forEach((p,i)=>{
      const a=plat.find(m=>m.o.userData.lp.variant===group.cast[i]);
      if(!a)return;
      if(a.ref)a.ref.__zoo=null;
      if(p.__zoo){p.__zoo.ref=null;p.__zoo.o.visible=false;}
      a.ref=p;p.__zoo=a;
    });
  }
  function posePlat(dt){ tA-=dt; const c=camera.position;
    if(lastRevision!==EXCHANGE.revision){lastRevision=EXCHANGE.revision;tA=0;}
    if(tA<=0){ tA=state==='stopped'?.13:.32; const k=nearestStation(); if(k!==k0){ plat.forEach(a=>{ if(a.ref) a.ref.__zoo=null; a.ref=null; a.o.visible=false; }); k0=k; }
      if(k0>=0){
        const near=[];
        // A long view down the platform sees the whole station at once.
        // Reserve joint animation and the fur shader for close animals.
        const reach=Q_LOW&&OPEN.on?19:Q_LOW?42:78;
        for(const p of crowdsAt[k0]){
          if(p.mode==='gone'||(p.rush&&!RUSH))continue;
          // Preassign arriving passengers while they are still behind
          // closed doors. Keep them invisible until they own the lane.
          if(p.mode==='hidden'&&!(doorsGo&&p.st===leg+1))continue;
          const d=Math.hypot(p.x-c.x,p.z-c.z);
          if(d<1.25*reach)near.push({it:p,d});
        }
        featurePassengers();
        stable(plat,near,reach);
      }
    }
    const hz=OPEN.on?-OPEN.rear():FIN.on?-pos+5:null; let bUsed=0;
    if(k0<0){BLOB.visible=false;return;}
    crowdsAt[k0].forEach(p=>{ const i=p.id,show=!p.__zoo&&p.mode!=='hidden'&&p.mode!=='gone'&&(!p.rush||RUSH)&&!(hz!==null&&p.x<-0.5&&Math.abs(p.z-hz)<(OPEN.on?1.2:11));
      if(show&&Math.abs(p.z-c.z)<(Q_LOW?162:388)){ const sc=.875+((i*37)%10)/47; BD.position.set(p.x,PLAT_Y,p.z); BD.rotation.set(0,p.face+Math.PI,0); BD.scale.setScalar(sc); BD.updateMatrix(); BLOB.setColorAt(bUsed,distant.palette[i%distant.palette.length]);BLOB.setMatrixAt(bUsed++,BD.matrix); } });
    if(bUsed)BLOB.instanceColor.needsUpdate=true;
    BLOB.instanceMatrix.needsUpdate=true; BLOB.count=bUsed; BLOB.visible=bUsed>0;
    crowdsAt[k0].forEach(p=>{ const a=p.__zoo; if(!a) return;
      if(p.mode==='gone'||p.mode==='hidden'||p.rush&&!RUSH){a.o.visible=false;return;}
      if(hz!==null&&Math.abs(p.z-hz)<(OPEN.on?1.2:11)&&p.x<-0.5){ a.o.visible=false; return; }
      const d=Math.hypot(p.x-(p.ax??p.x),p.z-(p.az??p.z)); p.ax=p.x; p.az=p.z; const mv=d>0.002; a.o.visible=true;
      const sit=p.role==='sit', ry=p.face+Math.PI, fr=mv||EXCHANGE.passing(p)?0:Math.max(0,a.o.userData.lp.front*a.o.scale.x-0.3);
      const q=a.o.userData.lp;q.look=p.mode==='queue'?.13*Math.sin(p.ph*1.37):0;
      a.o.position.set(p.x-Math.sin(ry)*fr,PLAT_Y+(sit?0.02:0),p.z-Math.cos(ry)*fr); a.o.rotation.y=ry; a.g+=d/Math.max(.28,a.height*.76); LP.pose(a.o,mv?'walk':'stand',a.g%1); });
    platCrowd.flush(); }
  const V=new THREE.Vector3();
  function at(s,lat,y0,yaw,lx,ly,lz){ P(s,lat,y0,V); const Y=rotY(s)+yaw, c=Math.cos(Y), sn=Math.sin(Y); V.x+=c*lx+sn*lz; V.y+=ly; V.z+=-sn*lx+c*lz; return Y; }
  // At 52 m a pedestrian occupies about 14 pixels on a 390 pt display.
  // Keep its own head, coat colour and height, but batch the jacket and
  // limbs together. Retain the animated arms for umbrellas in the rain.
  const shirtColors=COMMUTERS.looks.map(v=>C(v[2]));
  const midParts=new THREE.Group();
  const addShape=(x,y,z,w,h,d,c)=>{
    const piece=new THREE.Mesh(new THREE.SphereGeometry(1,7,5),lam(c));
    piece.position.set(x,y,z);piece.scale.set(w,h,d);midParts.add(piece);
  };
  addShape(0,.964,0,.192,.334,.142,0xffffff);
  addShape(0,1.248,0,.101,.122,.098,0x94643b);
  for(const side of [-1,1]){
    addShape(side*.191,.93,.018,.059,.26,.062,0xffffff);
    addShape(side*.085,.411,0,.081,.414,.082,0x37404a);
    addShape(side*.085,.044,.049,.066,.054,.119,0x292525);
  }
  const middle=IM(bakeGroup(midParts),distant.m.material,street.length,false,true);
  middle.userData.dynamic=true;middle.frustumCulled=false;
  // r128 allocates instanceColor from the current visible count. Reserve
  // the whole pool before an empty street or a rainy frame sets it to zero.
  middle.setColorAt(0,C(0xffffff));middle.count=0;middle.visible=false;
  for(const a of street){
    const q=a.o.userData.lp;
    if(q.variant!==undefined)a.body=q.G.children.filter(m=>m!==q.head);
  }
  function poseStreet(dt){ const c=camera.position; tS-=dt;let simplified=0;
    if(tS<=0){ tS=.32; const items=[]; walkers.forEach(w=>{ if(Math.abs(pos-w.s)>180||inSea(w.s)||THEME.killTraffic(w.s)||(w.crossing&&THEME.zoneAt(w.s))) return; P(w.s,w.lat,0,V); items.push({it:w,d:Math.hypot(V.x-c.x,V.z-c.z)}); });
      XINGS.forEach(x=>{ if(x.down>0.15) x.people.forEach(q=>{ items.push({it:q,d:Math.hypot(q.waitAt.x-c.x,q.waitAt.z-c.z)}); }); }); stable(street,items,130); }
    street.forEach(a=>{ const w=a.ref; if(!w){ a.o.visible=false; return; } a.o.visible=true;
      a.o.userData.lp.hasUmbrella=WX==='rain';
      if(w.spd!==undefined){
        P(w.s,w.lat,w.elevation??.16,V);a.o.position.copy(V);
        const heading=rotY(w.s)+(w.yaw??(w.dir>0?Math.PI:0));
        const turn=heading-a.o.rotation.y;
        if(a.last!==w||!w.crossing)a.o.rotation.y=heading;
        else a.o.rotation.y+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-4*dt,4*dt);
        const actor=a.o.userData.lp;
        const glance=w.moving===false?.61*Math.sin(performance.now()*.0021+actor.t*9):
          Math.abs(pos-w.s)<15?.26*(w.lat<0?-w.dir:w.dir):0;
        actor.look=(actor.look||0)+(glance-(actor.look||0))*Math.min(1,dt*4);
        a.last=w;
        if(w.moving!==false)a.g+=w.spd*dt/Math.max(.45,a.height*.91);
        LP.pose(a.o,w.moving===false?'stand':'walk',a.g%1);
      }
      else { a.o.position.copy(w.waitAt); a.o.rotation.y=w.face+Math.PI; LP.pose(a.o,'stand',0); }
      if(!a.body)return;
      const q=a.o.userData.lp,far=WX!=='rain'&&a.o.position.distanceToSquared(c)>(Q_LOW?52*52:95*95);
      if(far!==a.far){
        a.far=far;
        for(const part of a.body)part.visible=!far;
      }
      if(far){
        BD.position.copy(a.o.position);BD.rotation.copy(a.o.rotation);
        BD.scale.setScalar(q.k);BD.updateMatrix();middle.setMatrixAt(simplified,BD.matrix);
        middle.setColorAt(simplified++,shirtColors[q.variant]);
      }
    });
    middle.visible=simplified>0;middle.count=simplified;
    if(simplified){middle.instanceMatrix.needsUpdate=true;middle.instanceColor.needsUpdate=true;}
    COMMUTERS.rain(street);
  }
  function poseDrivers(){
    const range=Q_LOW?48:72;
    stable(drv,traffic.map(c=>({it:c,d:MOTOR.visible(c,pos)?Math.abs(c.s-pos):1e9})),range);
    const now=performance.now();
    for(const a of drv){
      const c=a.ref;
      if(!c||!MOTOR.visible(c,pos)||Math.abs(c.s-pos)>range){a.o.visible=false;continue;}
      const seat=PM.CARS[c.jt].driver;
      const Y=at(c.s,c.lat,.06,c.dir>0?0:Math.PI,seat.x,seat.y,seat.z);
      if(!a.expression){
        const geo=a.o.geometry;
        if(!geo.boundingBox)geo.computeBoundingBox();
        a.crown=geo.boundingBox.max.y;
        a.expression={eyes:a.o,t:a.g};
      }
      a.o.position.copy(V);a.o.rotation.y=Y+Math.PI+.074*Math.sin(now*.0013+a.g*5);
      a.o.scale.setScalar(Math.min(.188,(seat.roof-seat.y-.014)/a.crown));
      a.o.visible=true;WILD.express(a.expression,now,false);
    }
  }
  return {posePlat,poseStreet,poseDrivers,refreshStreet(){tS=0;}}; })();
{ const dp=drawPeople; drawPeople=function(dt){ dp(dt); ZOO.posePlat(dt||0.016); };
  const ut=updateTraffic; updateTraffic=function(dt,p){ ut(dt,p); ZOO.poseStreet(dt||0.016); ZOO.poseDrivers(); }; }
