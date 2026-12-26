// The cached car profile faces +X. The fleet turns it once when baking.
function coachwork(g,type,m){
  const solid=new THREE.BoxGeometry(),W=m.w/2,L=m.len/2,materials=new Map();
  const alloy=0xb8c1be,trim=0x1a242a,chrome=0xe2e5de;
  const part=(c,x,y,z,w,h,d,angle=0)=>{
    if(!materials.has(c))materials.set(c,lam(c));
    const o=new THREE.Mesh(solid,materials.get(c));o.scale.set(w,h,d);
    o.position.set(x,y,z);o.rotation.z=angle;g.add(o);
  };
  const [front,top,nose,rear,base,back,post]={
    sedan:[.95,1.4,0,-.92,.943,-1.57,-.432],
    taxi:[1.35,1.57,.79,-2,.992,-2.08,-.487],
    kei:[1.2,1.734,.76,-1.61,1.043,-1.655,-.417],
    van:[1.6,1.878,1.09,.805,1.106,.80,.824],
    truck:[1.36,1.793,1.18,.425,1.216,.4,.423]
  }[type];
  const strut=(a,b,y,Y,z,c,w)=>part(c,(a+b)*.5,(y+Y)*.5,z,Math.hypot(b-a,Y-y),w,.054,Math.atan2(Y-y,b-a));
  if(type==='sedan')part(0xfefefe,-.465,1.431,0,1.022,.078,m.w-.074);
  if(type==='taxi')part(0xe7d19c,-.59,1.755,0,.24,.163,.68);
  const hl=m.hlY||.72;
  part(trim,L+.019,.538,0,.044,.228,m.w*.446);
  for(let j=0;j<4;j++)part(j===3?alloy:0x596365,L+.044,.468+j*.054,0,.028,.018,m.w*.434);
  part(alloy,L+.064,.68,0,.048,.101,.147);
  part(trim,L+.092,.681,0,.013,.063,.109);
  part(trim,-L-.024,.413,0,.031,.064,m.w*.88);
  part(0x484644,-L-.08,.258,-.452,.153,.075,.117);
  for(const side of [-1,1]){
    const z=side*(W-.023),v=side*(W+.012),h=m.handleY||base-.138;
    strut(nose,front,top,base,z,trim,.073);strut(back,rear,base,top,z,trim,.083);
    if(post!==rear)part(trim,post,(base+top)*.5,z,.073,top-base,.056);
    part(chrome,(front+back)/2,base,z,front-back,.024,.075);
    part(trim,(nose+rear)/2,top-.002,z,nose-rear,.043,.061);
    const between=m.wheels[0]-m.wheels[1]-.71;
    part(0x313b40,(m.wheels[0]+m.wheels[1])*.5,.336,v,between,.061,.032);
    if(type!=='truck'){
      part(alloy,(m.wheels[0]+m.wheels[1])*.5,.406,v,between,.016,.018);
      if(type==='taxi')part(0xe0ab45,0,.733,v,4,.097,.026);
    }
    for(const x of m.doors){
      part(0x151b1d,x-.14,h,v,.182,.039,.028);
      part(chrome,x-.142,h+.012,v+side*.018,.159,.027,.036);
    }
    const a=m.mirrorX||.57,b=m.mirrorY||1.045;
    part(trim,a,b-.042,v+side*.031,.12,.07,.144);
    part(0x7995a5,a-.05,b,side*(W+.077),.023,.073,.142);
    part(0xffbf54,a+.046,b-.021,side*(W+.076),.012,.021,.121);
    part(trim,L-.018,hl,side*(W-.24),.08,(m.hlH||.12)+.075,.406);
    part(0xe5962c,L+.035,hl,side*(W-.066),.035,.102,.051);
    part(0xe4f6fc,L+.055,hl-.064,side*(W-.233),.028,.019,.278);
    part(0x841712,-L-.033,m.tlY||.82,side*(W-.212),.051,(m.tlH||.139)+.041,.338);
    part(0xeadaaa,-L-.063,(m.tlY||.82)-.044,side*(W-.213),.012,.023,.291);
    if(type==='van'||type==='kei'){
      const y=type==='van'?2.076:1.922;
      part(trim,-.54,y,side*.509,2.06,.067,.052);
      for(const x of [-1.39,.31])part(alloy,x,y-.028,side*.509,.098,.134,.065);
    }
    if(type==='truck'){
      for(let k=0;k<5;k++)part(alloy,-1.42+k*.392,.815,v,.032,.284,.05);
      part(0x7f4623,-.238,.898,side*.351,.659,.421,.47);
      for(let j=0;j<3;j++)part(0xbd8451,-.242,.782+j*.128,side*.596,.699,.084,.044);
    }
  }
  for(const x of [-.39,.39])part(0x3c4345,nose-.247,base+.147,x,.207,.364,.338);
  for(const s of [-1,1])part(trim,front-.048,base+.069,s*.337,.031,.031,.575);
}
function enamel(){
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.31,envMapIntensity:1});
  mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        // Body panels carry the vehicle colour. Chrome, tyres, indicators
        // and grille retain their own materials even on a black car.
        vColor.xyz=color*mix(vec3(1.),instanceColor,step(.979,min(color.r,min(color.g,color.b))));
      #endif
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`
      vec3 bounce=reflect(-normalize(vViewPosition),normal);
      float horizon=smoothstep(.04,.28,bounce.y)*(1.-smoothstep(.33,.86,bounce.y));
      gl_FragColor.rgb+=vec3(.041,.052,.063)*horizon;
      #include <tonemapping_fragment>
    `);
  };
  return mat;
}
