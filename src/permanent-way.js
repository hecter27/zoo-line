// Profiles in metres. The rails have a foot, web, tapered head and a separate
// polished contact strip. The same section is instanced on every track.
const WAY=(()=>{
  function profile(path,length,cap=false){
    const xyz=[],colors=[],uv=[],idx=[];
    for(let j=1;j<path.length;j++){
      const n=xyz.length/3;
      for(const [x,y,tone] of [path[j-1],path[j]])for(const d of [-1,1]){
        const z=d*length*.5;
        xyz.push(x,y,z);
        colors.push(tone,tone,tone);
        uv.push(x,(d+1)*.5);
      }
      idx.push(n,n+1,n+2,n+2,n+1,n+3);
      if(cap){
        for(const [x,y] of [path[j-1],path[j]])for(const level of [-.061,y]){
          xyz.push(x,level,length*.5);uv.push(x,level);colors.push(.68,.68,.68);
        }
        idx.push(n+4,n+6,n+5,n+5,n+6,n+7);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [k,a,l] of [['position',xyz,3],['uv',uv,2],['color',colors,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,l));
    g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const section=profile([[-.076,.006,.36],[-.076,.018,.62],[-.011,.036,1],[-.009,.128,.6],[-.034,.139,.38],[-.035,.166,1],[-.026,.174,1.4],[.026,.174,1.4],[.035,.166,1],[.034,.139,.38],[.009,.128,.6],[.011,.036,1],[.076,.018,.62],[.076,.006,.36]],RAIL_L+.046);
  const stone=profile([[-1.2,-.051,.3],[-1.16,.058,.76],[-1.09,.077,.89],[-.59,.077,.89],[-.34,.048,.72],[.34,.048,.72],[.59,.077,.89],[1.09,.077,.89],[1.16,.058,.76],[1.2,-.051,.3]],.245,true);
  function swap(m,g){m.geometry.dispose();m.geometry=g;m.material.vertexColors=true;}
  swap(railBody,section);swap(sleeper,stone);
  // Clip path follows the rail foot, rises over the base plate and doubles back.
  const spring=new THREE.CatmullRomCurve3([
    [-.04,.004,-.055],[.012,.042,-.05],[.043,.028,-.024],[.01,.014,.002],[-.026,.053,.018],[.018,.048,.053],[.039,.019,.049]
  ].map(a=>new THREE.Vector3(...a)));
  clip.geometry.dispose();clip.geometry=new THREE.TubeGeometry(spring,Q_LOW?7:9,.011,Q_LOW?3:4,false);
  clip.material.color.copy(C(0x5f4632));tiePlate.material.color.copy(C(0x483932));
  ground.material.map=SURFACES.grass_ground;
  SURFACES.grass_ground.repeat.set(380,(ROUTE_END+2200)/5);
  ground.material.color.setRGB(.53,.8,.55);
  const wet={value:0},day={value:1},bridgeAt={value:0};
  const vertexHeader='varying vec3 surfaceLocal; varying vec3 surfaceWorld;\n';
  const common=`
    float distanceToEye=distance(cameraPosition,surfaceWorld);
    float nearBlend=1.-smoothstep(11.,54.,distanceToEye);
    float u=abs(surfaceLocal.x);
    float along=surfaceWorld.z;
    float lineS=-along-surfaceWorld.x*.34;
    float pole=abs(mod(lineS+12.,50.)-25.);
    float shade=1.-.26*(1.-smoothstep(.075,.46,pole));
    float brush=sin(lineS*.14)+.63*sin(lineS*.428+2.)+.32*sin(lineS*.643);
    shade*=1.-.21*smoothstep(.6,1.38,brush);
    // Project the 12 m crossbeams and their diagonal bracing onto the
    // track. Fade before the stripe spacing drops below a screen pixel.
    if(-along>${SEA_A}. && -along<${SEA_B}. && distanceToEye<96.){
      float z=-along;
      float centre=24.*sin(z/320.)+9.*sin(z/131.+1.3);
      float offset=surfaceWorld.x-centre;
      float edge=1.-smoothstep(4.8,5.4,abs(offset-2.));
      float crossTie=abs(mod(z-${SEA_A}.+5.,12.)-6.);
      float brace=abs(mod(z-${SEA_A}.+5.-(offset+2.9)*1.22449,12.)-6.);
      float blur=.115+distanceToEye*.008;
      float mask=min(smoothstep(.08,.19+blur,crossTie),smoothstep(.04,.11+blur,brace));
      shade*=1.-.43*edge*skyLevel*(1.-mask)*(1.-smoothstep(32.,96.,distanceToEye));
    }
    float grain=diffuseColor.r;
    shade*=.52+.48*smoothstep(4.7,10.7,abs(along+bridgeAt+.94));

  `;
  // Project continuous surface grain in world space across the moving pool.
  function coat(o,tex,tint,coord,pattern){
    const mat=o.material;
    if(tex)mat.map=tex;
    mat.color.copy(C(tint));mat.needsUpdate=true;
    mat.onBeforeCompile=s=>{
      s.uniforms.bridgeAt=bridgeAt;s.uniforms.trackWet=wet;s.uniforms.skyLevel=day;
      s.vertexShader=vertexHeader+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        surfaceLocal=position;
        surfaceWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        ${coord?'vUv='+coord+';':''}
      `);
      s.fragmentShader=vertexHeader+'uniform float bridgeAt;uniform float trackWet; uniform float skyLevel;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',common+pattern+`
        gl_FragColor.rgb*=shade;
        #include <tonemapping_fragment>
      `);
    };
    mat.customProgramCacheKey=()=>'track31'+coord+pattern;
  }
  const stones=SURFACES.gray_rocks,cement=SURFACES.rough_concrete,asphalt=SURFACES.asphalt_02;
  const stoneUV='surfaceWorld.xz*vec2(.74,.74)';
  for(const o of [ballast,ballast3,gravel,shoulder]){
    const gap=o===ballast?'abs(u-2.)':'u';
    const shading=o===ballast||o===ballast3?`
      float line=${gap};
      float railGap=abs(line-.7175);
      float tieShade=abs(mod(along+.31,.62)-.31);
      float under=(1.-smoothstep(.12,.25,tieShade))*nearBlend;
      shade*=1.-.47*under*(1.-smoothstep(1.1,1.4,line));
      shade*=.63+.37*smoothstep(.06,.28,railGap);
      float oxide=1.-smoothstep(.08,.58,railGap);
      gl_FragColor.rgb*=mix(vec3(1.),vec3(1.13,.78,.6),oxide);
      shade*=.78+.22*smoothstep(.02,.46,line);
    `:'';
    coat(o,o===gravel?SURFACES.gravel_stones:stones,0xb0afb3,stoneUV,shading+`
      shade*=.97+.12*sin(along*.64+u*1.5)+.07*sin(along*3.4);
      float chips=clamp(1.+(grain-.098)*4.,.52,1.7);
      shade*=mix(1.,chips,nearBlend)*(.94-trackWet*.33);
      gl_FragColor.rgb+=vec3(.02,.03,.048)*trackWet*skyLevel;
    `);
  }
  coat(sleeper,cement,0xaaa39c,'vec2(surfaceWorld.x,surfaceWorld.z+surfaceWorld.y)*1.25',`
    float seat=abs(u-.7175);
    shade*=.93*(.54+.46*smoothstep(.065,.24,seat));
    shade*=1.-.2*smoothstep(.068,.123,abs(surfaceLocal.z));
    shade*=.91+.09*sin(floor(-along/.62+.5)*63.7);
    gl_FragColor.rgb*=mix(vec3(.96,.96,.95),vec3(.9,.59,.39),1.-smoothstep(.06,.23,seat));
    shade*=1.-.29*trackWet;
    gl_FragColor.rgb+=vec3(.044,.043,.042)*skyLevel;
    float sideGap=abs(seat-.095);
    float plug=(1.-smoothstep(.018,.037,length(vec2(sideGap,surfaceLocal.z))));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.065,.048,.038)*skyLevel,plug*.93*nearBlend);
  `);
  coat(railBody,null,0x935e46,'',`
    shade*=1.04*(.84+.16*sin(along*.76));
    gl_FragColor.rgb+=vec3(.043,.021,.012)*(1.-trackWet*.3);
  `);
  railHead.material.shininess=68;railHead.material.specular.copy(C(0xb3b6b7));
  coat(railHead,null,0xacafb3,'',`
    float polished=1.-smoothstep(.019,.029,u);
    float reflection=.52+.45*sin(along*.53+surfaceWorld.x*.73);
    float gap=1.-smoothstep(.009,.031,abs(mod(along+12.5,25.)-12.5));
    shade*=1.-gap*.63*nearBlend;
    gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(.68))*mix(.29,.71,polished)+vec3(.46,.54,.65)*skyLevel*polished*(.13+reflection*.47);
  `);
  for(const m of [railHead,railBody,jointBar,jointBolt,tiePlate,clip,post,beam,regArm])
    FINISH.surface(m.material,'rail');
  coat(road,asphalt,0xdadce0,'surfaceWorld.xz*.26',`
    float soffit=step(surfaceWorld.x,7.)*max(
      smoothstep(1160.,1200.,-along)*(1.-smoothstep(2125.,2155.,-along)),
      smoothstep(5070.,5110.,-along)*(1.-smoothstep(5758.,5798.,-along)));
    shade*=1.-soffit*(.32+.12*clamp(cos(along*.2094),0.,1.));
    float worn=texture2D(map,surfaceWorld.xz*vec2(.91,.67)).g;
    float tar=smoothstep(.21,.64,worn);
    float joint=abs(mod(along+2.1*sin(floor(u*1.2)),7.6)-3.8);
    float roadPatch=(1.-smoothstep(.846,.874,abs(surfaceLocal.x-1.62)))*(1.-smoothstep(1.73,1.79,joint));
    shade*=mix(1.,.79+.39*tar-.19*roadPatch,nearBlend);
    float seam=abs(u-2.947-.019*sin(along*4.37)-.025*tar);
    shade*=1.-nearBlend*.39*(1.-smoothstep(.012,.031,seam));
    float tyres=abs(abs(u-1.75)-.72);
    shade*=(.76+.24*smoothstep(.08,.58,tyres))*(.63+.37*smoothstep(.0,.32,3.6-u));
    float centre=(1.-smoothstep(.046,.087,u))*step(.44,fract((surfaceLocal.z+5.)*.1));
    float edge=1.-smoothstep(.044,.091,abs(u-3.19));
    float gutter=smoothstep(3.31,3.38,u);
    float slot=step(.54,fract(along*9.))*step(.87,fract(along*.122));
    gl_FragColor.rgb*=1.-.32*trackWet;
    gl_FragColor.rgb+=vec3(.075,.075,.066)*gutter*(1.-slot)*skyLevel;
    gl_FragColor.rgb+=vec3(.37,.352,.292)*max(edge,centre)*(.31+smoothstep(.012,.15,grain))*(.65+.38*tar)*skyLevel;
    float grazing=1.-abs(normalize(cameraPosition-surfaceWorld).y);
    float pool=trackWet*smoothstep(.12,.65,worn+gutter*.36);
    gl_FragColor.rgb+=mix(vec3(.15,.19,.23),vec3(.65,.398,.2),smoothstep(.7,1.,cos(along*.73))*(1.-skyLevel))
      *pool*(.32+skyLevel)*pow(grazing,3.)*(.38+.33*sin(along*2.+u)+.38*tyres);
    // Cast-iron utility covers. Place one in every second parking lane,
    // breaking up the repeated road slabs with staggered repairs and tar seams.
    float cell=floor((along+11.)/31.);
    vec2 cover=vec2(surfaceLocal.x-(mod(cell,2.)-.5)*4.89,mod(along+11.,31.)-15.5);
    float dist=length(cover);
    if(nearBlend>.0&&dist<.62){
      float iron=1.-smoothstep(.303,.324,dist);
      float hatch=sin((cover.x+cover.y)*103.)*sin((cover.x-cover.y)*103.);
      float tread=smoothstep(-.16,.52,hatch)*(1.-smoothstep(6.,16.,distanceToEye));
      float lip=1.-smoothstep(.008,.022,abs(dist-.263));
      shade*=1.-nearBlend*.35*(1.-smoothstep(.005,.048,abs(dist-.341)));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.082,.091,.10)*(.7+.45*tread+lip)*(.39+.65*skyLevel),iron*nearBlend);
    }
    float lowSpot=smoothstep(2.52,3.41,u)*smoothstep(.22,.69,.46+.32*sin(along*.702+u)+.23*tar);
    gl_FragColor.rgb+=vec3(.136,.172,.187)*lowSpot*trackWet*nearBlend*grazing;
    shade*=1.-.2*gutter*slot;
  `);
  coat(curb,SURFACES.concrete_pavement_02,0xebe7e2,'vec2(surfaceLocal.x*.606,surfaceWorld.z*.61)',`
    // Running-bond paving stones, individual bevels and a tactile guide.
    float x=surfaceLocal.x;
    vec2 tile=vec2((x+.8)/.196,along/.388);
    tile.y+=.5*mod(floor(tile.x),2.);
    vec2 cell=fract(tile);
    float gap=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)*2.);
    float mortar=1.-smoothstep(.012,.045,gap);
    float bevel=smoothstep(.02,.07,min(cell.x,cell.y*2.))*(1.-smoothstep(.07,.12,gap));
    float ash=fract(52.982*fract(dot(floor(tile),vec2(.06711,.00584))));
    float top=step(.075,surfaceLocal.y);
    float border=smoothstep(.58,.629,u);
    float expansion=1.-smoothstep(.008,.016,abs(mod(along,1.19)-.595));
    float joints=mix(mortar,expansion,border);
    vec3 brick=mix(vec3(.76,.715,.67),vec3(1.13,.983,.856),ash);
    gl_FragColor.rgb*=mix(vec3(.79),mix(brick,vec3(.91),border),top);
    shade*=1.-.25*trackWet;
    if(trackWet>.5){
      float glint=1.-abs(normalize(cameraPosition-surfaceWorld).y);
      float film=smoothstep(.11,.41,grain+.095*sin(along*1.73+x*4.2));
      gl_FragColor.rgb+=vec3(.076,.104,.139)*glint*glint*film*top*skyLevel;
    }
    shade*=1.-.46*nearBlend*joints-.46*(1.-smoothstep(.006,.019,abs(u-.615)));
    shade+=nearBlend*.13*bevel*(1.-border);
    float guides=1.-smoothstep(.145,.157,abs(x-.1));
    vec2 relief=fract(vec2((x-.1)*16.+.5,along/.31));
    float rib=smoothstep(.137,.27,relief.x)*(1.-smoothstep(.58,.8,relief.x))*step(.07,relief.y);
    float bump=1.-smoothstep(.2,.36,length(fract(vec2(x,along)*18.)-.5));
    float warning=1.-smoothstep(.24,.31,abs(mod(along,6.2)-3.1));
    float raised=mix(rib,bump,warning);
    vec3 yellow=vec3(.584,.345,.045)*(.25+skyLevel*.75)*(.9+.21*raised*nearBlend);
    yellow*=1.-.36*nearBlend*(1.-smoothstep(.005,.026,relief.y));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,yellow,guides*top*.87);
  `);
  coat(trough,cement,0x96948d,'vec2(surfaceWorld.x+surfaceWorld.y,surfaceWorld.z)*.8',`
    shade*=.68+.32*smoothstep(.005,.03,abs(mod(along+.5,1.)-.5));
  `);
  coat(fence,cement,0x9e9d93,'vec2(surfaceWorld.z*.44,surfaceWorld.y*.46)',`
    float seam=abs(mod(along+1.25,2.5)-1.25);
    shade*=.91*(.43+.57*smoothstep(.0,.036,seam));
    shade*=.68+.32*smoothstep(.0,.46,surfaceWorld.y);
    shade*=.56+.44*smoothstep(.0,.03,abs(surfaceWorld.y-1.308));
  `);
  // Continuous road and ballast strips. Remove buried and internal
  // faces on mobile. Curbs still have both exposed vertical sides.
  if(Q_LOW){
    for(const m of [road,curb,ballast,ballast3,gravel,shoulder,trough]){
      const geo=m.geometry;
      if(geo.type!=='BoxGeometry')continue;
      // r128 BoxGeometry groups are +X, -X, +Y, -Y, +Z, -Z.
      const topOnly=m===road;
      geo.setDrawRange(topOnly?12:0,topOnly?6:18);
    }
  }
  // Beyond the first 30 metres a tie is only a few pixels high.
  // Retain the crown and the front lip with continuous ballast shading.
  let extend;
  if(Q_LOW){
    const farCount=SLP_N-DETAIL_TIES,span=RAIL_N-detailedRailCount;
    const farTies=IM(profile([[-1.17,.064,.76],[1.17,.064,.76]],.245,true),
      sleeper.material,farCount*3,false,true);
    const farRails=IM(profile([[-.035,.021,.49],[-.035,.174,1.32],[.035,.174,1.32],[.035,.021,.49]],RAIL_L+.046),
      railBody.material,span*6,false,true);
    const ties=rollingRows([farTies],farCount,3,tieRow(farTies,[0],.36));
    const rails=rollingRows([farRails],span,6,railRow(farRails,null));
    extend=(a,b)=>{ties(a+DETAIL_TIES);rails(b+detailedRailCount);};
  }
  return {extend,update(){
    bridgeAt.value=L().bridge;
    wet.value=WX==='rain'?1:0;
    day.value=inTunnel()?.05:TOD==='night'?.09:TOD==='dusk'?.74:wet.value?.61:1;
    WILD.sunlight.value=day.value;
  }};
})();
