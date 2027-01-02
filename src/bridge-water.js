// The river and the channel use the same optical model. In a single pass
// blend light returned from the submerged bed with the reflected sky.
const BRIDGE_WATER=(()=>{
  const river={a:RIVER_S-23,b:RIVER_S+23,level:-.73};
  const sea={a:SEA_A,b:SEA_B,level:-.82};
  const crossings=[river,sea],markers=[];
  const time={value:0},wet={value:0},sunlight={value:1},tint={value:new THREE.Color()};
  const marker={value:new THREE.Vector3(1e4,0,0)},low={value:0};
  const wakes=Array.from({length:3},()=>new THREE.Vector4());
  // A small periodic slope field, independent of the route's random seed.
  // RG = normal slopes, B = whitewater breakup, A = focused light on the bed.
  function makeTile(){
    const N=128,h=new Float32Array(N*N),data=new Uint8Array(N*N*4);
    const wave=i=>Math.sin(i*2*Math.PI/N);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const a=x+2.6*wave(y*2+x)+1.4*wave(y*5-2*x);
      const b=y+2.1*wave(x*2-y)+1.7*wave(4*x+y);
      const i=y*N+x;
      h[i]=wave(5*a+2*b)+.61*wave(7*b-3*a)+.32*wave(12*a-5*b)+
        .19*wave(9*a+14*b)+.091*wave(28*b+7*a)+.058*wave(23*a-21*b);
      data[4*i+2]=clamp(128+46*h[i]+37*wave(13*a+17*b)+25*wave(41*b-29*a),0,255);
      const ridge=Math.abs(wave(6*a+5*b)+wave(7*b-5*a)+.72*wave(11*b+a));
      data[4*i+3]=255/(1+ridge*ridge*24);
    }
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const i=4*(y*N+x);
      data[i]=clamp(128+112*(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N]),0,255);
      data[i+1]=clamp(128+112*(h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x]),0,255);
    }
    const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;
    t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
    return t;
  }
  const tile=makeTile();
  const vertexShader=`
    #include <fog_pars_vertex>
    uniform float clockT, rain;
    attribute float centreX;
    varying vec3 surface;
    varying vec3 slopeAndOffset;
    void main(){
      vec2 p=position.xz;
      #ifdef OCEAN
        vec2 k1=vec2(.265,.135), k2=vec2(.112,-.337);
        vec2 phase=vec2(dot(k1,p),dot(k2,p))-clockT*vec2(1.64,1.85);
        vec2 amp=vec2(.129,.063);
      #else
        vec2 k1=vec2(.716,.32), k2=vec2(.54,-.91);
        vec2 phase=vec2(dot(k1,p),dot(k2,p))-clockT*vec2(1.03,1.47);
        vec2 amp=vec2(.035,.016);
      #endif
      amp*=1.+.24*rain;
      vec2 d=amp*cos(phase);
      vec3 pt=position;
      pt.y+=dot(amp,sin(phase));
      slopeAndOffset=vec3(k1*d.x+k2*d.y,p.x-centreX);
      surface=(modelMatrix*vec4(pt,1.)).xyz;
      vec4 mvPosition=viewMatrix*vec4(surface,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`;
  const fragmentShader=`
    #include <fog_pars_fragment>
    uniform sampler2D flowMap, bedMap, skyMap;
    uniform vec3 keyLight, tint, skyDir, buoy;
    uniform vec2 roads;
    uniform float clockT, rain, lightPower, reduced, centreS, halfSpan;
    varying vec3 surface;
    varying vec3 slopeAndOffset;
    #ifdef OCEAN
      uniform vec4 wakes[3];
    #endif
    float fresnel(float x){
      float m=1.-clamp(x,0.,1.);
      return .021+.979*m*m*m*m*m;
    }
    // Short-lived rings travelling outwards from staggered drop impacts.
    vec3 shower(vec2 p,float t){
      vec2 g=floor(p);
      vec3 v=fract(g.xyx*vec3(.1031,.103,.0973));
      v+=dot(v,v.yzx+33.33);
      vec2 r=fract((v.xx+v.yz)*v.zy);
      float cycle=t*(1.18+.77*r.y)+r.x*7.+r.y*3.;
      float age=fract(cycle);
      // Move the impact within its cell on every cycle. Vary the size,
      // strength and timing so drops never pulse in unison.
      vec2 hit=fract(r+floor(cycle)*vec2(.38197,.75488));
      float radius=.137+.131*hit.x;
      vec2 delta=fract(p)-radius-(1.-2.*radius)*hit.yx;
      float offset=length(delta)-radius*age;
      float ring=(1.-smoothstep(.002,.048,abs(offset)))*(1.-age)*(.24+.76*r.y);
      return vec3(delta*ring*(offset*64.),ring);
    }
    void main(){
      float t=clockT;
      vec3 toEye=cameraPosition-surface;
      float dist=max(.1,length(toEye));
      vec3 V=toEye/dist;
      vec2 p=surface.xz+vec2(0.,centreS);
      float x=slopeAndOffset.z;
      float edge=halfSpan-abs(p.y);
      float nearField=1.-smoothstep(22.,95.-reduced*33.,dist);
      float foam=0.;
      #ifdef OCEAN
        vec2 q=p*vec2(.052,.096)-t*vec2(.041,.017);
        vec2 q2=mat2(.73,-.68,.68,.73)*p*vec2(.158,.31)-t*vec2(.063,-.046);
        float chop=.165;
        float pierZ=abs(mod(halfSpan-p.y,60.)-30.)-1.60;
        float pierX=min(abs(x-2.)-6.,abs(x-12.8)-2.60);
        float pier=max(pierZ,pierX);
        float shallow=min(edge-5.,min(abs(x)*.53+2.,max(0.,pier)));
      #else
        vec2 q=p*vec2(.123,.069)-t*vec2(.129,.008);
        vec2 q2=mat2(.91,-.414,.414,.91)*(p-vec2(t*.79,0.))*vec2(.43,.21);
        float chop=.094;
        float shallow=edge;
      #endif
      vec4 a=texture2D(flowMap,q);
      vec4 b=texture2D(flowMap,q2+.082*(a.rg-.5));
      vec2 slope=slopeAndOffset.xy+chop*(1.+rain*.32)*
        (a.rg-.5+vec2(.78*b.r-.52*b.g,.52*b.r+.78*b.g)-vec2(.13,.65));
      float flicker=.67*b.b+.33*a.b;
      float drops=0.;
      if(nearField>0.&&reduced<.5){
        vec4 micro=texture2D(flowMap,p*vec2(.73,.93)-t*vec2(.156,.091)+.12*b.gr);
        slope+=(micro.rg-.5)*nearField*(.052+.033*rain);
        flicker=mix(flicker,micro.b,.26*nearField);
        if(rain>.5&&dist<23.){
          vec3 rings=shower(mat2(.84,.54,-.54,.84)*p*1.61,t)*(1.-smoothstep(9.,23.,dist));
          slope+=rings.xy;drops=rings.z;
        }
      }
      vec2 dB=surface.xz-buoy.xy;
      #ifdef OCEAN
        // Red and green channel marks have disturbed water at their bases.
        float rangeB=length(dB);
        if(rangeB<5.){
          float phase=rangeB*7.2-t*3.3+3.55*a.b+1.9*b.r;
          float spread=1.-smoothstep(.82,4.9,rangeB);
          slope+=.057*cos(phase)*dB/max(.6,rangeB)*spread;
          foam+=.78*spread*smoothstep(.49,.79,flicker+.18*sin(phase)+.16*spread);
        }
        // The two western courses and one eastern course are disjoint.
        // Only evaluate the wake in the lane occupied by its hull.
        if(abs(p.x)>55.&&reduced<.5){
          vec4 ship=p.x>0.?wakes[2]:(p.x< -199.?wakes[1]:wakes[0]);
          vec2 delta=surface.xz-ship.xy;
          if(dot(delta,delta)<1936.){
            float speed=max(.01,length(ship.zw));
            vec2 aim=ship.zw/speed;
            float aft=10.-dot(aim,delta);
            float side=abs(dot(vec2(-aim.y,aim.x),delta));
            float trail=smoothstep(0.,7.,aft)*(1.-smoothstep(8.,24.+6.*speed,aft));
            float curl=side-.29*aft+.9*(a.b-.5);
            float wake=1.-smoothstep(.3,1.5+.031*max(aft,0.),abs(curl));
            wake+=.57*smoothstep(14.,20.,aft)*(1.-smoothstep(1.,4.,side));
            foam+=wake*trail*smoothstep(.29,.68,flicker)*min(1.,speed*.43);
          }
        }
        foam+=.86*(1.-smoothstep(.02,1.26,min(edge-5.47,pier)+.58*(a.b-.5)))*smoothstep(.32,.71,flicker);
        foam+=.76*smoothstep(.756,.947,flicker+.063*sin(q.x*9.+q.y*5.));
      #else
        foam+=.54*(1.-smoothstep(.23,1.5,edge))*smoothstep(.25,.63,flicker);
      #endif
      vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
      float facing=clamp(dot(V,N),.012,1.);
      vec3 ray=reflect(-V,N);
      // Reflect the same sky texture used by the camera. A dark lower band
      // follows the distant ridgeline and breaks up as the normals change.
      float az=atan(ray.z,-ray.x);
      vec2 skyUV=vec2(fract(az*.15915494+1.),.5+asin(clamp(abs(ray.y),0.,1.))*.31830989);
      // Avoid picking the coarsest mip when adjacent samples straddle
      // the longitude seam of the equirectangular sky.
      float bias=-10.*smoothstep(.44,.49,abs(skyUV.x-.5));
      vec3 sky=texture2D(skyMap,skyUV,bias).rgb;
      sky=sky*sky;
      float ridge=.083+.026*sin(7.*az)+.017*sin(19.*az);
      float openSky=smoothstep(ridge-.042,ridge+.048,ray.y);
      vec3 env=sky*mix(vec3(.102,.171,.19),vec3(.85,.95,1.),openSky);
      float shadow=1.-smoothstep(4.5,7.5,abs(x-2.));
      shadow=max(shadow,1.-smoothstep(1.5,3.3,abs(x-12.8)));
      #ifdef OCEAN
        float shelf=clamp(shallow*.084,0.,1.);
        float depth=.68+4.5*shelf+(.66*a.b+.34*b.b-.48)*.47;
        vec3 body=vec3(.008,.119,.166);
        vec3 loss=vec3(1.14,.526,.419);
      #else
        float depth=.28+1.72*smoothstep(.0,13.,shallow)+.22*(a.b-.5);
        vec3 body=vec3(.014,.122,.114);
        vec3 loss=vec3(1.28,.743,.862);
        // Road spans at both sides of the railway shade the river.
        shadow=max(shadow,1.-smoothstep(4.5,6.,min(abs(x-roads.x),abs(x-roads.y))));
        // Project the reflected ray onto the undersides of the parallel
        // spans. The ripples break up their silhouettes in the river.
        float underside=x+ray.x*.73/max(.058,ray.y);
        float deck=min(abs(underside-2.)-4.45,abs(underside-12.8)-2.1);
        deck=min(deck,min(abs(underside-roads.x),abs(underside-roads.y))-5.2);
        env*=.27+.73*smoothstep(-.3,.24,deck);
        env*=1.-.53*(1.-smoothstep(.08,.45,ray.y))*smoothstep(9.,20.,abs(p.y));
      #endif
      vec3 through=body;
      if(nearField>.0){
        // Snell refraction into the channel. Sand and gravel are fixed in
        // the world. Only the refracted sightline and caustics move.
        vec3 refracted=refract(-V,N,.7502);
        vec2 bed=p+refracted.xz*(depth/max(.42,-refracted.y));
        vec3 gravel=texture2D(bedMap,bed*.194).rgb;
        vec4 sand=texture2D(flowMap,bed*.064);
        float sunLines=texture2D(flowMap,bed*.288+.09*a.gr+.06*b.rg+t*vec2(.015,-.042)).a;
        vec3 bottom=mix(gravel*gravel,vec3(.54,.436,.257),.16+.46*sand.b);
        bottom*=.85+lightPower*(.23+.69*sunLines);
        vec3 transmission=exp(-loss*depth*(1.+.27*(1.-facing)));
        through=mix(body,bottom,transmission*nearField);
      }
      through*=tint*(.85+.33*a.b)*(1.-.59*shadow);
      float F=fresnel(facing);
      vec3 color=mix(through,env,F);
      // A broken glitter path narrows towards the sun. The broad lobe
      // keeps highlights stable as distant wavelengths fall below a pixel.
      vec3 H=normalize(V+skyDir);
      float spec=clamp(dot(N,H),0.,1.);
      float glint=pow(spec,127.)*.39+pow(spec,1460.)*3.6;
      color+=keyLight*lightPower*glint*(1.-.74*shadow)*(.26+.74*flicker);
      #ifdef OCEAN
        if(rangeB<32.){
          vec2 along=normalize(V.xz+vec2(.0001));
          float z=dot(dB,along),side=abs(dot(dB,vec2(-along.y,along.x))+slope.x*(1.+.62*max(z,0.)));
          float streak=(1.-smoothstep(.29,1.1,side))*smoothstep(-.4,.54,z)*(1.-smoothstep(1.,16.,z));
          vec3 paint=buoy.z>.5?vec3(.49,.039,.018):vec3(.009,.18,.084);
          color=mix(color,paint*tint,streak*(.92-.54*b.b));
          float lamp=(1.-smoothstep(.04,.49,side))*smoothstep(.74,3.4,z)*(1.-smoothstep(4.,18.,z));
          color+=vec3(1.,.52,.13)*lamp*smoothstep(.4,.76,flicker)*(1.-min(1.,tint.g));
        }
      #endif
      color=mix(color,tint*vec3(.75,.89,.91),clamp(foam+.37*drops,0.,1.));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
    }`;
  // Concentrate the grid near the line. Far water still shares the same
  // normal field, but doesn't need metre-scale geometry beyond the fog.
  function create(channel){
    const ocean=channel===sea,mid=(channel.a+channel.b)*.5,len=channel.b-channel.a;
    const n=ocean?(Q_LOW?210:330):(Q_LOW?14:30);
    const positive=ocean?[3,6,9,12,15,18,21,24,27,30,34,39,45,53,66,86,120,180,300,560,950]:
      Q_LOW?[3,6,9,12,15,18,21,24,27,30,35,42,53,68,91,145,235,440,950]:
      [2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,33,37,42,49,57,69,87,116,168,255,440,950];
    const cols=[...positive.map(x=>-x).reverse(),0,...positive],stride=cols.length;
    const vertices=[],centres=[],idx=[];
    for(let row=0;row<=n;row++){
      const s=channel.a+row*len/n,centre=tx(s);
      for(let i=0;i<stride;i++){
        const x=cols[i],at=row*stride+i;
        vertices.push(x+centre*(1-smooth((Math.abs(x)-45)/90)),0,mid-s);
        centres.push(centre);
        if(row&&i)idx.push(at-stride-1,at-stride,at,at-stride-1,at,at-1);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('centreX',new THREE.Float32BufferAttribute(centres,1));
    geo.setIndex(idx);geo.computeBoundingSphere();geo.boundingSphere.radius+=.36;
    const uniforms={
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      flowMap:{value:tile},skyMap:{value:skyTex},bedMap:{value:null},
      skyDir:{value:sunDir},keyLight:{value:sun.color},clockT:time,rain:wet,lightPower:sunlight,tint,
      reduced:low,centreS:{value:mid},halfSpan:{value:len*.5},buoy:marker,
      wakes:{value:wakes},roads:{value:new THREE.Vector2(...ROADS)}
    };
    const mat=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,
      defines:ocean?{OCEAN:1}:{},fog:true});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(0,channel.level,-mid);mesh.renderOrder=1;
    channel.mesh=mesh;channel.step=len/n;channel.count=n;channel.row=(stride-1)*6;
    return mesh;
  }
  // Keep the original verge UVs, dropping the ground below the waterline.
  // Leave the channel floor to the optical shader instead of drawing grass.
  function banks(width,height){
    const s0=-ground.position.z;
    const rows=Array.from({length:121},(_,i)=>s0+height*(.5-i/120));
    for(const {a,b} of crossings)rows.push(a-1,a+1.9,b-1.9,b+1);
    rows.sort((a,b)=>b-a);
    const geo=new THREE.PlaneGeometry(width,height,8,rows.length-1);
    const {position,uv}=geo.attributes;
    for(let j=0;j<rows.length;j++){
      const s=rows[j];
      let elevation=0;
      for(const {a,b} of crossings)if(s>a-1&&s<b+1)
        elevation=-2.8*clamp(Math.min(s-a+1,b+1-s)/2.9,0,1);
      for(let i=j*9;i<j*9+9;i++){
        position.setY(i,s-s0);position.setZ(i,elevation);uv.setY(i,.5+(s-s0)/height);
      }
    }
    geo.computeVertexNormals();return geo;
  }
  function mark(s,lat,red){
    const p=P(s,lat,0);
    markers.push(new THREE.Vector3(p.x,p.z,red?1:0));
  }
  function tick(dt){
    time.value+=dt;
    const s=-camera.position.z,range=camera.far+4,forward=Q_LOW&&camMode==='cab'&&!window.DBG_CAM&&Math.abs(CAB.yaw)<.13;
    let any=false;
    for(const water of crossings){
      const {a,b,mesh,step,count,row}=water;
      mesh.visible=s+range>=a&&s-(forward?12:range)<=b;
      if(!mesh.visible)continue;
      any=true;
      const start=Math.max(0,Math.floor((s-(forward?12:range)-a)/step));
      const end=Math.min(count,Math.ceil((s+range-a)/step));
      mesh.geometry.setDrawRange(start*row,(end-start)*row);
      mesh.material.uniforms.bedMap.value=SURFACES.gravel_stones;
    }
    if(!any)return;
    wet.value=WX==='rain'?1:0;
    const night=TOD==='night',dusk=TOD==='dusk';
    sunlight.value=wet.value ? 0 : night ? .12 : dusk ? 1.47 : CLOUDF;
    const c=tint.value;
    if(night)c.setRGB(.072,.099,.175);
    else if(wet.value)c.setRGB(.51,.61,.72);
    else if(dusk)c.setRGB(1.07,.68,.51);
    else c.setRGB(.93,1.,1.07);
    low.value=LIGHT||thermal>=3?1:0;
    if(sea.mesh.visible){
      let best=Infinity;
      for(const p of markers){
        const dz=Math.abs(p.y+s);
        if(dz<best){marker.value.copy(p);best=dz;}
      }
    }
  }
  return {create,mark,river,sea,banks,tick,wakes};
})();
