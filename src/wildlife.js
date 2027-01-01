// Local game texture library. All geometry is usable while the images stream.
const SURFACES=(()=>{
  const loader=new THREE.TextureLoader(),tex={};
  for(const key of ['coats','fauna','portraits','neighbours','visitors','market','interiors','streets','shopfronts','plaza','gray_rocks','rough_concrete','gravel_stones','asphalt_02','concrete_pavement_02','grass_ground','worn_concrete_floor']){
    const t=loader.load('assets/detail/'+key+'.webp?v=4.4');
    t.encoding=THREE.sRGBEncoding;
    const atlas=['coats','fauna','portraits','neighbours','visitors','market','interiors','streets','shopfronts','plaza'].includes(key);
    if(!atlas)t.wrapS=t.wrapT=THREE.RepeatWrapping;
    if(atlas&&!renderer.capabilities.isWebGL2){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;}
    t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),Q_LOW?(key==='gray_rocks'?4:2):8);
    tex[key]=t;
  }
  return tex;
})();

// Each species has its own skull cross sections, muzzle depth, brow spacing,
// ear posture and blink target. Geometry is shared by the entire population.
const WILD=(()=>{
  // tile, centre, crown, chin, width, eye line, eye offset, nose, projection, coat, bib
  const data={
    shiba:[0,262,34,465,248,213,90,323,.56,0xbc6826,0xf4dfbd],
    cat:[1,255,65,469,234,237,95,338,.29,0x726962,0xe2dacc],
    dog:[2,261,8,482,171,168,94,312,.62,0xd09156,0xecc799],
    fox:[3,266,17,478,238,230,94,378,.72,0xb6551d,0xf2e2ca],
    rabbit:[4,257,33,481,205,208,123,356,.31,0x99735a,0xeddece],
    wolf:[5,263,26,492,233,207,96,391,.65,0x716859,0xd9c9ad],
    panda:[6,262,31,472,239,227,77,346,.42,0xe6e1d7,0xe3dbcc],
    bear:[7,260,22,473,245,211,88,334,.63,0x684531,0x946943],
    tiger:[8,258,9,493,242,205,87,351,.39,0xb56c32,0xf2e8d8],
    lion:[9,261,14,488,232,174,82,315,.48,0xb67d43,0xe2c494],
    deer:[10,257,65,419,146,197,97,347,.66,0xac794d,0xe7cfae],
    horse:[11,257,15,491,154,158,112,397,.68,0x965431,0x65402d],
    zebra:[12,259,6,506,193,147,155,411,.77,0xcfc7af,0x473f39],
    giraffe:[13,255,4,479,213,135,165,320,.7,0xb9834f,0xe7c189],
    kangaroo:[14,256,8,466,213,156,134,335,.58,0xac6840,0xe7c59b],
    elephant:[15,258,4,504,241,202,178,370,.16,0x867d75,0x97887c],
    hippo:[16,255,7,498,254,105,170,251,.64,0x826254,0xa57c6f],
    penguin:[17,258,4,466,242,177,148,300,.29,0x1f1e23,0xeeeae4],
    redpanda:[18,265,5,480,250,244,94,354,.43,0xac4e1f,0xffefdf],
    raccoon:[19,257,6,468,244,237,101,379,.55,0x7c7468,0xded6c2],
    koala:[20,262,8,496,241,237,123,320,.31,0x91888a,0xe9dacd],
    otter:[21,262,5,474,248,175,126,266,.45,0x6d4935,0xdcc6ac],
    snowcat:[22,261,5,492,248,181,124,350,.445,0xb1a491,0xfaf2e9],
    hamster:[23,263,16,474,239,184,103,308,.185,0xc48249,0xffe8cd],
    capybara:[24,261,6,503,249,121,175,281,.52,0x916039,0xb08051],
    alpaca:  [25,255,6,497,231,171,158,283,.46,0xe8c99e,0xffefdb],
    squirrel:[26,256,7,500,246,177,168,336,.27,0x9a451c,0xffdbb4],
    macaque: [27,257,6,491,227,143,74,308,.38,0x876247,0xbaa189],
    meerkat: [28,256,8,474,232,160,119,306,.62,0xaa8059,0xffefd7],
    sheep:   [29,261,5,505,248,153,153,331,.55,0xf1dcb8,0xfff0db]
  };
  // Directional coat grain in model space. No per-frame allocation or shell layers.
  const nap=ctex(512,512,(g,w,h)=>{
    let seed=8503;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    g.fillStyle='#cdcdcd';g.fillRect(0,0,w,h);
    for(let i=0;i<43500;i++){
      const x=rand()*w,y=rand()*h,shade=Math.round(rand()*127+128),bend=Math.cos(.066*x+.02*y)*2.2;
      const len=3+rand()*15;
      g.lineWidth=.51+rand()*.97;g.strokeStyle='rgba('+shade+','+shade+','+shade+',.76)';
      const fibre=(u,v)=>{g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+bend*.24,v+len*.68,u+bend,v+len);g.stroke();};
      fibre(x,y);if(y+len>h)fibre(x,y-h);if(x<3||x>w-3)fibre(x<3?x+w:x-w,y);
    }
  },true,true);
  // Calibrated to the centres and iris radii on the four 512 px portrait
  // sheets. Each entry is [radius, aperture, iris tone, pupil aspect].
  const optics=[
    [23,.72,0,1],[31,.84,1,.44],[22,.83,0,1],[22,.71,.36,.58],[21,1.22,0,1],[23,.79,.39,1],
    [17,.94,0,1],[16,.87,0,1],[24,.83,.46,1],[22,.76,.51,1],[19,.98,.04,1],[19,.84,.08,1],
    [21,.88,0,1],[20,1.02,.02,1],[23,.91,0,1],[16,.78,.12,1],[17,.96,.22,1],[21,.92,.1,1],
    [21,.89,.11,1],[21,.93,.02,1],[18,1.11,.1,1],[21,1.03,.06,1],[32,.82,1.63,.73],[21,1.13,0,1],
    [17,1.25,.07,1],[24,1.05,.08,1],[23,1.26,.03,1],[27,.76,.1,1],[28,.85,.15,1],[20,.87,.17,1.64]
  ];
  // Render the tear line, iris fibres, two reflected light sources and the
  // natural portrait together. No translucent eyeball meshes or extra draws.
  const lensCode=`
    vec2 uvEye=lens.xy;
    float irisArea=0.;
    float glimmer=0.;
    if(abs(uvEye.x)<1.57 && abs(uvEye.y)<1.54 && lens.z>0.){
      // Keep the window reflection on the same side in both eyes.
      vec2 p=vec2(uvEye.x*sign(slit),uvEye.y*lens.z);
      float r=length(p);
      float aperture=length(uvEye*vec2(.84,1.02))+.081*uvEye.x*uvEye.x;
      irisArea=(1.-smoothstep(.72,1.08,aperture))*(1.-smoothstep(.83,1.09,r));
      float f=atan(p.y,p.x+.00001);
      float ray=sin(42.*f+.76*sin(12.*f))*.074+sin(97.*f)*.03;
      vec3 honey=mix(vec3(.245,.092,.027),vec3(.29,.348,.091),min(lens.w,1.));
      honey=mix(honey,vec3(.154,.31,.365),max(0.,lens.w-1.));
      vec3 radial=honey*(.57+.37*uvEye.y+ray+.26*sin(r*8.-3.));
      float light=clamp(naturalLight,0.,1.);
      float radius=mix(.73,.496,light);
      float pupil=1.-smoothstep(radius-.049,radius+.061,length(p*vec2(1./max(.29,abs(slit)),1.)));
      radial*=.75+.39*smoothstep(-.43,.39,p.y);
      radial+=vec3(.064,.037,.013)*exp(-49.*abs(r-radius))*smoothstep(-.2,.22,p.y);
      vec3 iris=mix(radial,vec3(.003,.005,.009),pupil);
      iris=mix(iris,vec3(.011,.008,.007),smoothstep(.76,.99,r));
      diffuseColor.rgb=mix(diffuseColor.rgb,iris,irisArea*.71);
      float crease=abs(uvEye.y+.78-.5*uvEye.x*uvEye.x);
      float lower=abs(uvEye.y-.78+.44*uvEye.x*uvEye.x);
      float rim=(1.-smoothstep(.74,1.065,abs(uvEye.x)));
      diffuseColor.rgb*=1.-.41*rim*(1.-smoothstep(.045,.27,crease));
      diffuseColor.rgb+=vec3(.082,.063,.053)*rim*(1.-smoothstep(.012,.092,lower));
      vec2 reflectAt=p+vec2(.23,.31)-clamp(normalize(vViewPosition).xy,vec2(-.7),vec2(.7))*.21;
      float key=length(reflectAt*vec2(.89,1.23));
      float paneX=1.-smoothstep(.271,.375,abs(reflectAt.x));
      float paneY=1.-smoothstep(.081,.153,abs(reflectAt.y-.086*reflectAt.x));
      float divider=smoothstep(.006,.034,abs(reflectAt.x-.09));
      float waterline=rim*(1.-smoothstep(.007,.065,lower))*(1.-smoothstep(.37,.72,abs(uvEye.x+.15)));
      glimmer=waterline*.115+irisArea*(.19*paneX*paneY*divider+1.16*(1.-smoothstep(.062,.192,key))+.17*exp(-6.*key*key)
        +.69*(1.-smoothstep(.018,.081,length(reflectAt-vec2(.461,.112))))
        +.082*exp(-88.*pow(abs(r-.76),2.))*smoothstep(.08,.53,p.y));
    }`;
  const cache=new Map(),sunlight={value:1};
  // Both index buffers refer to the same fur, eyelids, irises and ears.
  // Switching a distant passenger never changes its face or pose.
  const distancePairs=new WeakMap();
  function detail(eye,distance2){
    if(!Q_LOW||!eye)return;
    const pair=distancePairs.get(eye.geometry);
    if(!pair)return;
    const near=eye.geometry===pair.near;
    const r=clamp(H*camera.projectionMatrix.elements[5]*.009,8,19);
    const threshold=near?r+1.7:r;
    eye.geometry=distance2>threshold*threshold?pair.far:pair.near;
  }
  const material=new THREE.MeshStandardMaterial({map:SURFACES.coats,roughness:.93,morphTargets:true,vertexColors:true,side:THREE.DoubleSide,envMapIntensity:.16});
  material.onBeforeCompile=s=>{
    s.uniforms.naturalLight=sunlight;s.uniforms.nap={value:nap};
    s.vertexShader='attribute vec4 optics;attribute float pupilRatio;varying vec4 lens;varying float slit;attribute vec2 portraitData; varying vec2 hairMask; varying vec3 furCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhairMask=portraitData;furCoord=position;lens=optics;slit=pupilRatio;');
    s.fragmentShader='varying vec4 lens;varying float slit;varying vec2 hairMask; varying vec3 furCoord; uniform float naturalLight; uniform sampler2D nap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 fleece=vec2(furCoord.x+furCoord.z*.7,furCoord.y+.22*abs(furCoord.x));
      float grain=texture2D(nap,fleece*1.49).r;
      float tufts=texture2D(nap,fleece*.64).r;
      vec3 guardCoat=vColor.rgb*clamp(.99+1.32*(grain-.76)+.81*(tufts-.76),.54,1.45);
      vec2 flow=fleece+vec2(.12*sin(fleece.y*4.),.26*abs(furCoord.x)*abs(furCoord.x));
      // Comb from the bridge of the nose out across each cheek.
      vec2 comb=flow+vec2(.037*sin(5.*flow.y+2.*flow.x),.47*abs(furCoord.x)*smoothstep(-.78,.23,furCoord.y));
      float fibres=texture2D(nap,comb*vec2(1.83,.98)).r;
      float down=texture2D(nap,comb*vec2(.84,.47)-vec2(.13,.36)).r;
      float sheen=smoothstep(.75,.958,fibres);
      // Longer guard hairs catch light against the softer cheek undercoat.
      float combed=smoothstep(.24,.7,abs(furCoord.x))*(1.-hairMask.y);
      float strands=smoothstep(.77,.93,fibres)*smoothstep(.68,.84,tufts);
      float tuft=mix(down,fibres,.68);

      diffuseColor.rgb=mix(guardCoat,diffuseColor.rgb,hairMask.x);
      diffuseColor.rgb*=1.+(tuft-.759)*(1.08-1.06*hairMask.y);
      // Shallow ridges in the undercoat. The nose has damp pebbled skin.
      float closeUp=1.-smoothstep(1.15,4.6,length(vViewPosition));
      float velvet=hairMask.y*(1.-smoothstep(-.22,.12,furCoord.y))*smoothstep(.73,.99,furCoord.z);
      float ridge=texture2D(nap,comb*vec2(1.83,.98)+vec2(.0021,.0004)).r-fibres;
      diffuseColor.rgb*=1.+closeUp*(.97*ridge*(1.-hairMask.y)+.7*(grain-.76)*velvet);
      diffuseColor.rgb+=vec3(.039,.033,.025)*sheen*(1.-hairMask.y);
      diffuseColor.rgb+=vec3(.027,.031,.036)*velvet*smoothstep(.768,.882,tufts);
      ${lensCode}
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(mix(.93,.51,hairMask.y)-.18*velvet,.19,irisArea);
    `).replace('#include <tonemapping_fragment>',`
      float nv=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
      float furEdge=pow(1.-nv,3.)*(1.-hairMask.y);
      vec3 baseCoat=diffuseColor.rgb;
      gl_FragColor.rgb=gl_FragColor.rgb*.54+naturalLight*(baseCoat*.25+vec3(1.,.62,.25)*furEdge*.32);
      vec3 Veye=normalize(vViewPosition);
      float skySpec=pow(max(dot(normal,normalize(Veye+vec3(-.34,.83,.26))),0.),28.);
      gl_FragColor.rgb+=vec3(.109,.118,.134)*skySpec*velvet*naturalLight;
      // Warm light through the edge of short fur, cooler light caught
      // on the lower eyelid. Fade individual strands before they shimmer.
      float lay=smoothstep(.696,.862,fibres)*(.35+.65*smoothstep(.65,.86,down));
      float rimSide=.57-.43*normal.x;
      gl_FragColor.rgb+=vec3(1.,.76,.5)*naturalLight*closeUp*furEdge*rimSide*(.05+lay*.22);
      gl_FragColor.rgb+=combed*closeUp*naturalLight*strands*(1.-irisArea)*vec3(.105,.091,.067)*(.28+furEdge);
      gl_FragColor.rgb+=glimmer*vec3(.93,.981,1.)*(.36+.74*naturalLight);
      #include <tonemapping_fragment>
    `);
  };
  const large=material.clone();
  large.map=SURFACES.fauna;large.onBeforeCompile=material.onBeforeCompile;
  const extra=material.clone();
  extra.map=SURFACES.portraits;extra.onBeforeCompile=material.onBeforeCompile;
  const residents=material.clone();
  residents.map=SURFACES.neighbours;residents.onBeforeCompile=material.onBeforeCompile;
  const visitors=material.clone();
  visitors.map=SURFACES.visitors;visitors.onBeforeCompile=material.onBeforeCompile;
  // Horizontal sections at the parietal crest, temple, orbit, zygoma,
  // cheek, lower cheek and jaw. The sagittal offset is independent of
  // the UV coordinates so a long rostrum never stretches the eye spacing.
  // half widths | skull height, occiput, muzzle projection, breadth, jaw advance
  const skulls={
    shiba:    [[.57,.79,.903,1.01,.955,.68,.341],.898,.926,.557,.497,.301],
    dog:      [[.62,.801,.837,.813,.756,.633,.45],.993,1.06,.734,.549,.34],
    fox:      [[.415,.661,.77,1.058,.804,.451,.221],.857,.948,.723,.439,.374],
    wolf:     [[.481,.714,.823,.977,.928,.563,.326],.971,1.045,.731,.478,.397],
    cat:      [[.597,.842,.913,1.043,.965,.63,.274],.775,.868,.33,.506,.16],
    rabbit:   [[.481,.707,.801,.913,.972,.807,.389],.965,.886,.487,.53,.22],
    panda:    [[.742,.96,1.03,1.112,1.143,.951,.484],.879,.966,.429,.559,.191],
    bear:     [[.504,.783,.898,.963,.923,.704,.369],.997,1.07,.837,.513,.388],
    tiger:    [[.608,.835,.929,1.106,1.07,.772,.403],.961,1.085,.633,.583,.347],
    lion:     [[.651,.895,.978,1.027,.953,.782,.46],1.01,1.027,.677,.641,.385],
    deer:     [[.57,.828,1.026,.925,.701,.534,.32],1.026,1.13,.843,.557,.913],
    horse:    [[.683,.949,.996,.806,.675,.723,.475],1.127,.985,.872,.743,1.24],
    zebra:    [[.635,.898,1.074,.872,.724,.775,.477],1.118,.999,.978,.716,1.15],
    giraffe:  [[.636,.997,1.097,.838,.751,.671,.426],1.049,1.26,1.029,.791,1.02],
    kangaroo: [[.513,.819,.946,.861,.714,.594,.271],1.019,.954,.824,.542,.527],
    elephant: [[.737,.986,1.027,.95,.758,.657,.455],1.084,1.028,.19,.64,.29],
    hippo:    [[.578,.853,.987,1.092,1.174,1.059,.687],.884,1.01,.924,.981,.735],
    penguin:  [[.623,.867,.972,.948,.906,.794,.548],.996,.946,.187,.404,.214],
    redpanda: [[.571,.806,.931,1.111,1.069,.881,.486],.839,.837,.409,.508,.186],
    raccoon:  [[.561,.817,.959,1.097,.892,.604,.294],.807,.924,.785,.382,.417],
    koala:    [[.655,.859,.944,.985,1.027,.938,.482],.979,.926,.267,.556,.096],
    otter:    [[.694,.904,1.042,1.138,1.047,.802,.41],.667,1.059,.596,.667,.313],
    snowcat:  [[.666,.883,.991,1.055,1.016,.86,.514],.921,.974,.483,.632,.266],
    hamster:  [[.56,.795,.953,1.112,1.188,.944,.491],.809,.783,.238,.458,.108],
    capybara: [[.682,.899,.972,1.004,1.029,1.012,.877],.935,.977,.581,.834,.434],
    alpaca:   [[.794,.954,.987,.885,.754,.682,.512],1.13,1.03,.49,.61,.325],
    squirrel: [[.565,.756,.867,.932,1.005,.959,.602],.957,.92,.317,.451,.163],
    macaque:  [[.74,.961,1.026,.992,.948,.86,.693],1.012,.946,.369,.49,.227],
    meerkat:  [[.581,.831,.95,.992,.896,.688,.451],.9,.856,.646,.432,.289],
    sheep:    [[.773,.973,1.084,1.029,.978,.849,.57],1.11,1.014,.595,.54,.45]
  };
  // Length, root spacing, lateral splay, width, root height, root setback.
  const pinnae={
    shiba:[.688,.542,.172,.281,.414,-.137],fox:[1.035,.531,.303,.321,.368,-.218],
    dog:[1.361,.737,.172,.314,.621,-.093],wolf:[.764,.535,.239,.29,.507,-.17],
    cat:[.644,.582,.239,.308,.362,-.143],rabbit:[1.853,.306,.321,.208,.62,-.095],
    panda:[.596,.67,.163,.279,.481,-.145],bear:[.563,.562,.199,.265,.602,-.17],
    tiger:[.493,.795,.131,.227,.537,-.212],lion:[.532,.701,.214,.269,.517,-.128],
    deer:[.57,.683,.883,.211,.498,-.13],horse:[.764,.472,.128,.211,.743,-.174],
    zebra:[.823,.484,.25,.279,.723,-.109],giraffe:[.485,.76,.932,.202,.513,-.157],
    kangaroo:[1.148,.353,.418,.212,.651,-.108],hippo:[.394,.637,.154,.172,.571,-.251],
    redpanda:[.615,.698,.185,.351,.421,-.097],raccoon:[.587,.592,.209,.29,.436,-.124],
    koala:[.791,.81,.276,.439,.153,-.17],otter:[.29,.87,.157,.187,.223,-.223],
    snowcat:[.503,.693,.258,.242,.47,-.17],hamster:[.575,.658,.229,.274,.438,-.206],
    capybara:[.458,.688,.145,.19,.525,-.246],alpaca:[.92,.571,.316,.199,.842,-.244],
    squirrel:[.756,.541,.19,.232,.533,-.258],macaque:[.54,.847,.279,.234,-.117,-.112],
    meerkat:[.431,.784,.196,.217,.025,-.261],sheep:[.161,.795,.875,.283,.454,-.225]
  };
  function spline(p,t){
    const v=clamp(t,0,1)*(p.length-1),k=Math.min(p.length-2,Math.floor(v)),f=v-k;
    const a=p[Math.max(0,k-1)],b=p[k],c=p[k+1],d=p[Math.min(p.length-1,k+2)];
    return b+.5*f*((c-a)+f*((2*a-5*b+4*c-d)+f*(3*(b-c)+d-a)));
  }
  function sculpt(kind,hero){
    const [tile,mid,top,chin,wide,eye,sep,snout,reach,rust,cream]=data[kind];
    const cell=tile%6, narrow=kind==='horse'||kind==='deer'||tile===12||tile===13;
    const P=[],UV=[],I=[],coat=[],mask=[],target=[],lens=[],pupil=[],shift=[],mood=[],ears=[];
    const [radius,aperture,tone,aspect]=optics[tile];
    let face=true;
    const c1=C(rust),c2=C(cream),earC=C(kind==='cat'?0xcd9380:0x6a3926);
    const seg=hero?88:Q_LOW?44:58,rows=hero?62:Q_LOW?32:42;
    function v(x,y,z,px,py,c,a,gloss=0,blinkY=y){
      P.push(x,y,z);UV.push(((cell%3)*512+clamp(px,5,506))/1536,1-(Math.floor(cell/3)*512+clamp(py,5,506))/1024);
      if(face&&z>0&&a>.04){
        const dx=(Math.abs(px-mid)-sep)/radius,dy=(py-eye)/(radius*aperture);
        lens.push(dx,dy,aperture,tone);pupil.push(px<mid?-aspect:aspect);
        const orbit=Math.exp(-.21*(dx*dx+.85*dy*dy));
        const cheek=Math.exp(-((Math.abs(x)-.39)**2*18+(py-snout-62)**2/1900));
        const brow=Math.exp(-.39*dx*dx-.86*(dy+1.54)**2);
        shift.push(x+.045*orbit,y-.009*orbit,z-.021*x*orbit);
        const whiskerPad=cheek*(.28+.72*smooth((Math.abs(x)-.075)*3.5));
        mood.push(x+x*.037*cheek,y+.054*whiskerPad+.055*brow,z+.035*cheek);
      }else{
        lens.push(8,8,0,tone);pupil.push(1);shift.push(x,y,z);mood.push(x,y,z);
      }
      ears.push(x,y,z);
      coat.push(c.r,c.g,c.b);mask.push(a,gloss);target.push(x,blinkY,z-.06*Math.abs(y-blinkY));
    }
    const distant=Q_LOW&&!hero?[]:null;
    function grid(nx,ny,fn){
      const off=P.length/3;
      if(distant){
        // Preserve end rings, UV seams and the centre line of the muzzle.
        const step=nx>30?3:2;
        for(let y=0;y<ny;y+=step)for(let x=0;x<nx;){
          const a=off+y*(nx+1)+x,b=a+Math.min(ny-y,step)*(nx+1);
          const centre=Math.floor(nx/2);
          const w=Math.min(x<centre?centre-x:nx-x,step);
          x+=w;
          distant.push(a,b,b+w,a,b+w,a+w);
        }
      }
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        fn(i/nx,j/ny);
        if(j&&i){const n=off+j*(nx+1)+i;I.push(n-nx-2,n-1,n,n-nx-2,n,n-nx-1);}
      }
    }
    const [breadth,rise,depth,projection,muzzleWidth,jawShift]=skulls[kind];
    const skullWidth=[0,...breadth,0];
    const equine=tile===11||tile===12;
    const canid=[0,2,3,5,19].includes(tile);
    const noseLine=(snout-top)/(chin-top);
    const frontProfile=[0,.505,.718,.793,.755,.718,.635,.431,0];
    const backProfile=[0,.624,.857,.989,1,.939,.777,.48,0];
    let noseDepth;
    function point(u,t){
      const a=(u-.5)*Math.PI*2,sy=Math.cos(t*Math.PI),front=Math.cos(a),l=(1-sy)*.5;
      // Round the poles and use the actual cheek profile rather than an
      // ellipsoid. Flat side planes are pronounced in wolves and horses.
      const round=l<.125?Math.sqrt(l*8)*breadth[0]:l>.875?Math.sqrt(8*(1-l))*breadth[6]:spline(skullWidth,l);
      const w=round*(1+.044*Math.cos(3*a)*Math.sin(l*3.142));
      const x=Math.sin(a)*w,ax=Math.abs(x);
      const py=top+l*(chin-top);
      const span=wide*(1-(tile===13?.18:0)*smooth((py-145)/155));
      const uvWidth=Math.max(1,w*.994);
      const px=mid+x*span/uvWidth+(kind==='shiba'?10*smooth((py-212)/85):0);
      const dx=Math.abs(px-mid),dy=py-eye;
      const lid=Math.exp(-((dx-sep)**2/1350+dy*dy/910));
      const nose=Math.exp(-((dx/54)**2+((py-snout)/50)**2));
      const jaw=smooth((l-(equine?.212:.487))/(equine?.78:.51));
      const pad=Math.exp(-Math.pow(ax/muzzleWidth,2.77));
      const stop=narrow?.362:tile===16?.373:canid?.204:.245;
      const profile=Math.exp(-Math.pow(Math.abs(l-noseLine-.04)/stop,2.49));
      // Bring the bridge up towards the eyes and round the underside
      // of the snout, including the jowl below the nose leather.
      const snub=canid?smooth((l-.47)*3.55)*smooth((1-l)*9)*smooth(front*1.46):0;
      const drop=tile===22?.165:tile===3||tile===5||tile===0?.071:0;
      const y=rise*sy-.052*jaw*(1-front)*.5+snub*pad*(tile===3||tile===5?.154:.089)
        -drop*smooth(front*2.1)*Math.exp(-(((l-.39)/.213)**2));
      let z=jawShift*jaw-.093*(1-l)+front*(front<0?depth*spline(backProfile,l):spline(frontProfile,l));
      if(front>0){
        const pads=Math.exp(-(((ax-muzzleWidth*.405)/(muzzleWidth*.472))**2+((py-snout-39)/41)**2));
        const bridge=Math.exp(-(((dx-sep*.75)/51)**2+((dy+4)/42)**2));
        const brow=Math.exp(-(((dx-sep)/57)**2+((dy+radius*1.48)/26)**2));
        const chin=smooth((1-l)*12.2);
        const edge=smooth(front*1.73);
        z+=edge*chin*(projection*pad*profile+.127*nose+.072*lid-.08*bridge+.075*brow+
          (narrow?.025:.106)*pads+.069*Math.exp(-(((py-eye+27)/69)**2)));
      }
      if(canid){
        // The lower lip has thickness. It tapers into the throat behind
        // the chin while the bridge flattens out above the nose.
        z+=snub*(.088*Math.exp(-Math.pow((ax-.275)/.24,2))-.136*pad);
        if(noseDepth!==undefined&&l>noseLine&&front>0){
          // Roll the lower lip back under the nose leather in profile.
          const t=(l-noseLine)/(1-noseLine),cap=noseDepth-.51*t*t-.27*ax*ax;
          const excess=z-cap;
          z-=.5*(excess+Math.sqrt(excess*excess+.0007));
        }
      }
      // Compress the top coat under the crew cap, leaving the brow untouched.
      const fit=hero&&kind==='shiba'?smooth((y-.41)/.32):0;
      return {x:x*(1-.31*fit),y:y*(1-.24*fit),z:z*(1-.18*fit),px,py,dy,dx,front,lid,nose};
    }
    const noseT=Math.acos(1-2*noseLine)/Math.PI;
    if(canid)noseDepth=point(.5,noseT).z;
    // The featured Shiba is the only speaking model. Anchor the nose,
    // cheekpads and neck while lowering the front of the mandible.
    const mandible=hero&&kind==='shiba'?[]:null;
    grid(seg,rows,(u,t)=>{
      // Spend most of the angular resolution on the muzzle and eyes.
      const p=point(u+.043*Math.sin(2*Math.PI*u),t),{x,y,z,px,py,dy,dx,front,lid,nose}=p;
      const c=c1.clone().lerp(c2,smooth((-y-.025)*2.2)*smooth((front+.3)*1.64));
      // Continue the nape and cheek markings around the back of the head.
      if(tile===18||tile===19||tile===20||tile===23||tile===3||tile===0){
        c.lerp(c2,.83*smooth((-y-.36+.18*Math.abs(x))*3.1));
      }
      if(tile===22){
        const d=Math.cos(x*15+y*4)*Math.cos(y*17-z*6);
        c.multiplyScalar(1-.48*smooth((d-.18)*3.5)*(1-smooth(front*2)));
      }
      const jaw=kind==='rabbit'?smooth((py-15)/105)*smooth((501-py)/46):1;
      let cover=smooth((front+.006)*2.56)*smooth((py-top+5)/52)*smooth((chin-py+6)/42)*jaw;
      if(kind==='rabbit')cover*=1-smooth((dx-135)/56)*smooth((285-py)/91);
      const close=smooth((54-Math.abs(dy))/22)*smooth((55-Math.abs(dx-sep))/17)*smooth(front*3);
      if(mandible)mandible.push(smooth((py-snout-29)/45)*smooth((chin-py)/39)*
        smooth(front*2)*smooth((.62-Math.abs(x))/.38));
      v(x,y,z,px,py,c,cover,smooth(Math.max(lid,nose*.81)),y+dy*(rise*2)/(chin-top)*close);
    });
    face=false;
    if(canid){
      const tip=point(.5,noseT);
      const w=tile===3?.124:tile===5?.163:tile===19?.143:.181;
      grid(22,12,(u,t)=>{
        const a=u*Math.PI*2,r=Math.sin(Math.PI*t),top=Math.cos(Math.PI*t);
        const x=r*Math.sin(a)*(.93+.21*top),z=r*Math.cos(a);
        const pit=Math.exp(-(((Math.abs(x)-.511)/.237)**2+((top-.016)/.281)**2))*smooth(z*3);
        const groove=Math.exp(-((x/.066)**2))*smooth(-top*3)*smooth(z*2);
        const tone=C(0x292528).multiplyScalar(1+.291*top-.91*pit-.59*groove);
        v(w*x,tip.y+w*.703*top,noseDepth+w*(.698*z-.182-.17*pit-.06*groove),0,0,tone,0,.86-.79*pit);
      });
    }
    const earStart=P.length/3;
    // Separate cupped pinnae. The front has a raised pale rim, the reverse
    // shares the guard coat and the dimensions follow the species.
    for(const side of [-1,1]){
      if(tile===17||tile===15)continue;
      const floppy=kind==='dog',long=kind==='rabbit'||kind==='kangaroo',cat=kind==='cat';
      const round=(tile>=6&&tile<=9)||tile===16||tile>=20, deer=kind==='deer'||tile===13||tile===29;
      const capped=hero&&kind==='shiba';
      const [len,root,splay,width,base,back]=capped?[.84,.72,.262,.229,.347,-.096]:pinnae[kind];
      grid(hero?22:13,hero?18:11,(u,t)=>{
        const a=u*Math.PI*2,xx=Math.sin(a),front=Math.cos(a);
        const petal=Math.pow(Math.max(0,Math.sin(Math.PI*t)),deer?.76:.54);
        const r=width*(capped?(.74+.46*petal)*Math.pow(1-t,.57):round||narrow||long?petal:floppy?.392+.68*petal:(1-t)**.66*(.82+.29*petal));
        const outward=tile===29?1.38:tile===27?.51:deer?.89:long?.231:.085;
        const flare=capped?.08*smooth((t-.05)/.32)-.12*(1-smooth(t/.19)):0;
        const x=side*(root+t*splay+flare+(floppy?.078*petal:0))+r*xx*Math.cos(outward);
        const y=base+t*len*(floppy?-1:1)-side*r*xx*Math.sin(outward);
        const z=back+(floppy?.189:0)+.168*petal-.158*t+front*r*.72-.128*Math.max(0,front)**3*petal;
        const inner=smooth((front-.42)*3)*smooth(t*6)*smooth((1-t)*7);
        const c=(kind==='panda'?C(0x191719):tile===18?C(0xffe6c1):c1.clone()).lerp(earC,floppy?0:inner*.84).multiplyScalar(1+.24*Math.cos(6*a));
        const px=floppy?32+xx*24:kind==='shiba'?67+xx*51:48+xx*24;
        v(x,y,z,px,floppy?73+341*t:136-t*129,c,floppy?.61:kind==='shiba'?inner*.91:0);
        const f=t*t*(side<0?1:-.74);
        ears[ears.length-3]+=.052*f;ears[ears.length-1]+=.144*f;
      });
    }
    // Pale recessed ear down and cheek tufts use the same UVs, normals
    // and ear deformation as their roots. No floating transparent shells.
    if(![15,16,17].includes(tile)){
      let seed=939+tile;const unit=()=>((seed=seed*16807%2147483647)/2147483647);
      const count=hero?128:Q_LOW?50:92;
      const nx=hero?22:13,ny=hero?18:11,base=earStart;
      for(let k=0;k<2;k++)for(let j=0;j<count;j++){
        const row=1+Math.floor(unit()*(ny-2)),side=k===1?1:-1;
        const col=unit()<.5?1+Math.floor(unit()*2):nx-1-Math.floor(unit()*2);
        const off=base+k*(nx+1)*(ny+1)+row*(nx+1)+col;
        const n=P.length/3,l=hero?.016+unit()*.046:.026+unit()*.084,dx=(col>nx*.5?1:-1)*l;
        const offset=hero?.034*unit():0;
        const r=unit(),x=P[3*off]+r*(P[3*off+3]-P[3*off]),y=P[3*off+1]+offset,z=P[3*off+2]+r*(P[3*off+5]-P[3*off+2]);
        const c=c1.clone().lerp(c2,kind==='panda'?0:.21+.48*unit());
        if(kind==='panda')c.copy(C(0x242122));
        for(let b=0;b<3;b++){
          v(x+(b===2?dx:0),y+(b===1?(hero?.007:.017):b===2?l*.71:0),z+.006+(b===2?(hero?.016:.028):0),0,0,c,0);
          ears[ears.length-3]+=ears[3*off]-P[3*off];ears[ears.length-1]+=ears[3*off+2]-P[3*off+2];
        }
        I.push(n,n+1,n+2);
      }
    }
    // Wool spirals share the face material. Keep the cut edge behind the brows.
    if(kind==='alpaca'||kind==='sheep'){
      const tuft=(x,y,z,size,i)=>grid(9,7,(u,t)=>{
        const a=u*Math.PI*2,b=Math.PI*t;
        const q=.08*Math.cos(4*a+b*3+i),r=size*Math.sin(b)*(1+q);
        const c=c1.clone().lerp(c2,.28+.22*Math.sin(a*3+b+i)).multiplyScalar(.96+q);
        v(x+r*Math.sin(a),y-size*Math.cos(b)*.94,z+r*Math.cos(a),40+u*114,12+t*61,c,.46);
      });
      for(let i=-4;i<=4;i++){
        const a=i*.33;
        tuft(.811*Math.sin(a),rise*.807-.162*a*a,.556*Math.cos(a),.211+.031*Math.sin(13*i),i);
        tuft(.594*Math.sin(a),rise*.943-.135*a*a,.21*Math.cos(a),.189+.025*Math.cos(7*i),i);
      }
      if(kind==='sheep')for(const side of [-1,1])for(let j=0;j<6;j++){
        tuft(side*(.926-.014*j*j),.094-.176*j,.112+.056*j,.168+.039*Math.cos(j*4),j);
      }
    }
    // Anatomical extensions share the head's vertex buffer, UVs and pivot.
    // Tapered ossicones, curved ivory and the long ears use the same
    // pivot as the moving skull, never the world or torso transform.
    if(tile===15)for(const side of [-1,1])grid(10,11,(u,t)=>{
      const a=u*Math.PI*2,r=.117*(1-t)**.76;
      v(side*(.407+.145*t)+r*Math.cos(a),-.364-.914*t+.73*t*t+r*Math.sin(a),.491+1.263*t,0,0,C(0xd8c9a8),0,.33);
    });
    if(tile===13)for(const side of [-1,1]){
      grid(8,8,(u,t)=>{
        const a=u*Math.PI*2,r=.089+.074*Math.exp(-((t-.85)**2)/.011);
        v(side*.385+.09*t*side+Math.sin(a)*r,.62+.73*t,.02+Math.cos(a)*r,0,0,c1.clone().multiplyScalar(t>.72?.36:.87),0);
      });
    }
    if(tile===17)grid(9,6,(u,t)=>{
      const a=u*Math.PI*2,r=.25*(1-t)**.77;
      v(Math.sin(a)*r,-.19-t*.145+r*Math.cos(a)*.62,.76+t*.77,251,296,C(Math.cos(a)<-.09?0xe18529:0x4b4543),0,.35);
    });
    if(tile===15){
      for(const side of [-1,1])grid(12,13,(u,t)=>{
        const a=u*Math.PI*2,r=Math.sin(Math.PI*t)**.6;
        const x=side*(1.03-.20*t+.64*r*Math.cos(a));
        const z=.14*Math.sin(a)*r-.29*Math.abs(x)+.064*Math.sin(t*16.+a);
        v(x,.76-1.77*t,z,254+102*Math.cos(a),105+225*t,c1.clone().multiplyScalar(.73+.14*Math.sin(t*8.+a)),.31);
      });
      grid(14,24,(u,t)=>{
        const a=u*Math.PI*2,r=(.38-.263*Math.sqrt(t))*(1+.05*Math.sin(t*63.));
        v(r*Math.sin(a)+.22*t*t,-.20-2.52*t+.18*t**6,.756+.45*t+.47*t**5+r*Math.cos(a),
          254+124*Math.sin(a),269+220*t,c1.clone().multiplyScalar(.8+.22*Math.cos(t*36.)),.76);
      });
    }
    if(![15,16,17].includes(tile)){
      // Soft guard hairs wrap around the back of the skull. The short
      // whiskers use the muzzle surface as their root and follow head turns.
      let seed=29+tile;const r=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let j=0;j<(hero?195:Q_LOW?362:578);j++){
        const side=j%2?1:-1;
        const p=point(.5+side*(.158+r()*.326),.17+.657*r());
        const c=c1.clone().lerp(c2,smooth((-p.y+.08)*3)*smooth((p.front+.02)*2)).multiplyScalar(.68+.54*r()),n=P.length/3;
        const ruff=smooth((.44-Math.abs(p.y+.162))*3.8);
        const f=tile===20?.119:.018+.044*r()+ruff*([3,5,8,9,18,22].includes(tile)?.097:.025);
        const pigment=.82*smooth((p.front+.09)*3);
        v(p.x,p.y,p.z,p.px,p.py,c,pigment);v(p.x+.009,p.y+.012,p.z+.004,p.px,p.py,c,pigment);
        v(p.x*(1+f),p.y-.018-r()*.035,p.z*(1+f),p.px,p.py,c,pigment);I.push(n,n+1,n+2);
      }
      if(![10,11,12,13,15,16,17,20,25,27,29].includes(tile))for(const sd of [-1,1])for(let j=0;j<9;j++){
        const p=point(.5+sd*(.047+.014*r()),Math.acos(clamp((chin+top-2*(snout+14+r()*27))/(chin-top),-.94,.94))/Math.PI);
        const c=C(j%3?0xe1cdb8:0x715741),n=P.length/3,len=(canid?.262:.398)+.139*r();
        for(let k=0;k<=4;k++){
          const u=k/4,x=p.x+sd*u*len,y=p.y+(j-4)*u*.049-.106*u*u,z=p.z+u*.088-u*u*.158;
          v(x,y,z,0,0,c,0);v(x,y+.0065*(1-u),z,0,0,c,0);
          if(k){const a=n+2*k;I.push(a-2,a-1,a,a,a-1,a+1);}
        }
      }
    }
    if(hero){
      // Fine tapered guard hairs at the silhouette, sharing the head draw.
      let seed=193;const r=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let i=0;i<780;i++){
        const side=r()>.5?1:-1;
        const p=point(.5+side*(.119+r()*.205),.24+r()*.65);
        const c=c1.clone().lerp(c2,smooth((-p.y+.06)*3)*smooth((p.front+.1)*2)).multiplyScalar(.87+.38*r());
        const n=P.length/3,len=.005+r()*.014;
        v(p.x,p.y,p.z,p.px,p.py,c,0);v(p.x,p.y+.009,p.z+.004,p.px,p.py,c,0);v(p.x+side*len,p.y-.017,p.z-.006,p.px,p.py,c,0);
        if(side>0)I.push(n,n+2,n+1);else I.push(n,n+1,n+2);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,buf,size] of [['position',P,3],['uv',UV,2],['color',coat,3],['portraitData',mask,2],['optics',lens,4],['pupilRatio',pupil,1]])g.setAttribute(key,new THREE.Float32BufferAttribute(buf,size));
    g.setIndex(I);g.computeVertexNormals();
    // UV seams share a normal so a vertical crease never splits the nape.
    const normal=g.attributes.normal;
    for(let j=0;j<=rows;j++){
      const a=j*(seg+1),b=a+seg;
      const n=new THREE.Vector3().fromBufferAttribute(normal,a).add(new THREE.Vector3().fromBufferAttribute(normal,b)).normalize();
      for(const i of [a,b])normal.setXYZ(i,n.x,n.y,n.z);
    }
    for(let i=0;i<=seg;i++){normal.setXYZ(i,0,1,0);normal.setXYZ(rows*(seg+1)+i,0,-1,0);}
    g.morphAttributes.position=[target,shift,mood,ears].map(a=>new THREE.Float32BufferAttribute(a,3));
    if(mandible){
      const open=g.attributes.position.clone();
      mandible.forEach((w,i)=>{
        open.setY(i,open.getY(i)-.105*w);
        open.setZ(i,open.getZ(i)-.031*w);
      });
      g.morphAttributes.position.push(open);
    }
    if(distant){
      const far=new THREE.BufferGeometry();
      for(const [attr,buffer] of Object.entries(g.attributes))far.setAttribute(attr,buffer);
      far.morphAttributes.position=g.morphAttributes.position;
      far.setIndex(distant);g.computeBoundingSphere();far.boundingSphere=g.boundingSphere;
      const pair={near:g,far};distancePairs.set(g,pair);distancePairs.set(far,pair);
    }
    const m=new THREE.Mesh(g,tile>=24?visitors:tile>=18?residents:tile>=12?extra:tile>=6?large:material);m.castShadow=true;m.receiveShadow=true;m.name='liveFace';
    return m;
  }
  function head(kind,hero=false){
    const key=kind+(hero?'Hero':'');
    if(!cache.has(key))cache.set(key,sculpt(kind,hero));
    return cache.get(key).clone();
  }
  function express(q,time,walking){
    const eye=q.eyes;
    if(!eye?.morphTargetInfluences)return;
    const m=eye.morphTargetInfluences,t=time*.001+q.t*9.7;
    const cycle=3.13+q.t*2.42,p=t%cycle;
    // A quick closing stroke followed by a slower reopening.
    const lid=p<.083?smooth(p/.083):1-smooth((p-.083)/.139);
    m[0]=Math.max(lid,q.t>.62?1-smooth(Math.abs(p-.421)/.086):0);
    if(m.length<2)return;
    const glance=Math.tanh(13*Math.sin(t*1.71+.17*Math.sin(t*5.23)));
    const look=.109*glance+.32*Math.tanh(4.2*Math.sin(t*1.11))+.20*Math.sin(t*.69)+.14*Math.tanh(11*Math.sin(t*2.7));
    m[1]=clamp(look+(q.look||0)*1.3,-1,1);
    if(m.length<4)return;
    m[2]=.38+.28*Math.sin(t*1.88)+.26*(walking?1:0);
    m[3]=Math.sin(2.96*t)*(.26+.74*Math.pow(Math.max(0,Math.sin(.81*t)),8));
  }
  return {head,data,sunlight,nap,express,detail};
})();
