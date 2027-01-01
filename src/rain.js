// The blade and the contact patch on the glass share a pivot and sweep.
function bladePose(){
  return {x:W*(LY.port?.28:.324),y:LY.yDash-H*.1,len:Math.min(W*.692,H*.461)};
}
function bladeAngle(){return -.046-2.34*RAIN.wiper();}
const RAIN=(()=>{
  const time={value:0},wet={value:0},light={value:1},speed={value:0};
  const quad=[-1,-1,1,-1,1,1,-1,1];
  function attach(g,m,lines=false){
    const mesh=lines?new THREE.LineSegments(g,m):new THREE.Mesh(g,m);
    mesh.visible=false;mesh.frustumCulled=false;mesh.userData.dynamic=true;
    mesh.renderOrder=lines?5:4;scene.add(mesh);return mesh;
  }
  const film={transparent:true,depthWrite:false,side:THREE.DoubleSide};
  // Downward wind field, wrapped in two world-space volumes. An oriented
  // rectangle for each nearby roof keeps the rain out of sheltered areas.
  const covers=Array.from({length:7},()=>new THREE.Vector4(0,0,1,0));
  const spans=covers.map(()=>new THREE.Vector3(0,0,-1));
  const streakCount=LIGHT?790:Q_LOW?1630:3350;
  function cloud(){
    const g=new THREE.BufferGeometry(),xyz=[],props=[];
    for(let i=0;i<streakCount;i++){
      const a=Math.random(),b=Math.random(),c=Math.random(),far=i%3===0?0:1;
      xyz.push(a,b,c,a,b,c);props.push(0,far,1,far);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('ends',new THREE.Float32BufferAttribute(props,2));
    return attach(g,new THREE.ShaderMaterial({...film,
      uniforms:{time,light,speed,covers:{value:covers},spans:{value:spans}},
      vertexShader:`
        uniform float time,speed,light;
        uniform vec4 covers[7];
        uniform vec3 spans[7];
        attribute vec2 ends;
        varying float alpha;
        void main(){
          vec3 size=mix(vec3(16.,12.,16.),vec3(47.,22.,47.),ends.y);
          float k=fract(73.17*position.x+8.63*position.z);
          float drift=1.13+.35*sin(time*.96);
          vec3 fall=vec3(drift,-7.2-5.3*k,1.3-.68*k);
          vec3 offset=time*fall;
          offset.x=(time+.37*sin(time*.96))*1.13;
          vec3 q=mod(position*size+offset-cameraPosition+.5*size,size)-.5*size;
          vec3 p=cameraPosition+q;
          float nearFade=smoothstep(1.2,3.7,length(q));
          alpha=nearFade*(1.-smoothstep(.35,.5,length(q/size)))*(.21+.35*k)*(.56+.44*light);
          if(p.y<.04)alpha=0.;
          for(int i=0;i<7;i++){
            vec2 d=p.xz-covers[i].xy,axis=covers[i].zw;
            if(p.y<spans[i].z && abs(dot(d,axis))<spans[i].x && abs(dot(d,vec2(-axis.y,axis.x)))<spans[i].y)alpha=0.;
          }
          p-=(fall+vec3(0.,0.,speed))*ends.x*(.013+.017*k);
          alpha*=1.-.81*ends.x;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying float alpha;
        void main(){gl_FragColor=vec4(.79,.876,.963,alpha);}`
    }),true);
  }
  // Each record has one footprint and a repeatable clock. Drainage also
  // has a raised source, so the falling bead and its impact share one phase.
  const capacity=LIGHT?1050:Q_LOW?2350:4260;
  const landing=new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(THREE.DynamicDrawUsage);
  const source=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(THREE.DynamicDrawUsage);
  function splashMesh(){
    const g=new THREE.InstancedBufferGeometry(),xyz=[],index=[];
    for(let j=0;j<4;j++){
      const start=4*j;
      for(let i=0;i<4;i++)xyz.push(quad[i*2],quad[i*2+1],j);
      index.push(start,start+1,start+2,start,start+2,start+3);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));g.setIndex(index);
    g.setAttribute('landing',landing);g.setAttribute('source',source);g.instanceCount=0;
    return attach(g,new THREE.ShaderMaterial({...film,
      uniforms:{time,light},
      vertexShader:`
        uniform float time,light;
        attribute vec4 landing;
        attribute vec3 source;
        varying vec2 uv0;
        varying vec4 stage;
        void main(){
          float h=source.x-landing.y,k=landing.w,r=source.y;
          float mode=position.z,runoff=step(.05,h);
          float flight=sqrt(max(0.,h)*.204);
          float period=mix(.54+.61*k,flight+.55+k*.64,runoff);
          float age=mod(time+k*37.3,period);
          vec3 p=landing.xyz;
          vec2 toEye=cameraPosition.xz-p.xz;
          float distanceToEye=length(cameraPosition-p);
          float fade=1.-smoothstep(12.,32.,distanceToEye);
          float u=age/(.295+.177*k);
          float strength=(.44+.37*light)*fade;
          vec2 horizontal=normalize(vec2(-toEye.y,toEye.x)+.00001);
          uv0=position.xy;
          if(mode<.5){
            // Two expanding wave fronts, almost flat to the surface.
            p.xz+=r*position.xy;
            strength*=(1.-smoothstep(.37,1.,u))*source.z;
          }else if(mode<1.5){
            u*=1.87;
            p.xz+=horizontal*position.x*r*.645;
            p.y+=r*(1.+position.y)*.49;
            strength*=(1.-smoothstep(.43,1.,u))*(.74+runoff*.47);
          }else if(mode<2.5){
            float t=clamp(age-period+flight,0.,flight);
            u=t/max(.001,flight);
            p.y=source.x-4.905*t*t+position.y*(.023+.096*t);
            p.xz+=horizontal*position.x*(.009+.008*k);
            strength*=runoff*step(period-flight,age);
          }else{
            // Meniscus swelling behind the drip edge before release.
            u=min(age/(period-flight),1.);
            p.y=source.x-(1.-position.y)*(.012+.043*u*u+.057*k*k);
            p.xz+=horizontal*position.x*(.015+.008*k);
            strength*=runoff*(.4+.6*u);
          }
          stage=vec4(u,k,mode,strength);
          gl_Position=strength<.012?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying vec4 stage;
        varying vec2 uv0;
        void main(){
          float age=stage.x,k=stage.y,mode=stage.z,a=stage.w;
          vec2 q=uv0;
          vec3 water=vec3(.81,.919,1.);
          float shine;
          if(mode<.5){
            float dist=length(q)+.011*sin(q.x*15.+q.y*9.+k*11.);
            float d=dist-.93*sqrt(age);
            float crest=1.-smoothstep(.013,.091,abs(d));
            float trough=1.-smoothstep(.0,.079,abs(d+.071));
            shine=crest+.47*(1.-smoothstep(.0,.059,abs(d+.159)));
            water=mix(vec3(.072,.112,.153),water,min(1.,shine*1.75));
            a*=.83*(shine+.61*trough)*(.76+.24*sin(11.*q.y+6.*q.x));
          }else if(mode<1.5){
            float y=(1.+q.y)*.5,arc=3.3*age*(1.-age);
            float offset=abs(q.x)-(.084+.62*age);
            float lip=arc*(.63+.34*sin(q.x*10.+k*9.));
            shine=1.-smoothstep(.026,.124,length(vec2(offset,y-lip)));
            float crown=(1.-smoothstep(.02,.19,abs(offset)))*(1.-smoothstep(.02,.15,y-lip))*(1.-smoothstep(.1,.48,age));
            a*=max(shine,crown);
          }else{
            float w=mode<2.5?.68-.32*q.y:.29+.56*exp(-pow(abs(q.y+.63)*3.1,2.));
            float edge=length(vec2(q.x/w,q.y*.85));
            shine=1.-smoothstep(.67,1.,edge);
            a*=shine*(.86-.25*q.y);
            water*=.76+.27*sin(q.x*6.+.5);
          }
          gl_FragColor=vec4(water,a);
        }`
    }));
  }
  const decks=[],v0=new THREE.Vector3(),v1=new THREE.Vector3();
  // Record the same local frame used to place the road viaduct meshes.
  function deck(frame){decks.push(frame);}
  let count=0,coverCount=0,seed=1,dripping=false;
  function rand(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function shelter(x,z,c,sn,w,l,h){
    if(coverCount>=spans.length)return;
    covers[coverCount].set(x,z,c,-sn);spans[coverCount++].set(w,l,h);
  }
  function underRoof(x,z){
    for(let i=0;i<coverCount;i++){
      const a=covers[i],b=spans[i],dx=x-a.x,dz=z-a.y;
      if(Math.abs(dx*a.z+dz*a.w)<b.x&&Math.abs(dz*a.z-dx*a.w)<b.y)return true;
    }
    return false;
  }
  function hit(x,y,z,r,from=0,gloss=1){
    const phase=rand(),radius=r*(.65+rand()*.62);
    if(count>=capacity||(camera.position.x-x)**2+(camera.position.z-z)**2>1024)return;
    if(!from&&y<5&&underRoof(x,z))return;
    if(from)dripping=true;
    landing.setXYZW(count,x,y+.007,z,phase);
    source.setXYZ(count++,from,radius,gloss);
  }
  function floorY(s,x){
    if(Math.abs(x-2)<4.31||Math.abs(x-12.8)<2.5)return inRiver(s)?.37:.34;
    for(const road of ROADS){
      const d=Math.abs(x-road);
      if(d<5.2&&!inSea(s)&&!THEME.killTraffic(s))return d<3.6?.06:.16;
    }
    if(Math.abs(x-8.45)<1.9)return .12;
    if(Math.abs(x+3)<.8||Math.abs(x-15.5)<.8)return .16;
    return -.02;
  }
  function drain(b){
    const {s,w,l,c,sn,o,cross}=b;
    seed=813571+s*271;
    for(let j=-l+1;j<l;j+=.81+rand()*.71){
      const z=j+.53*rand();
      for(const side of [-1,1]){
        const edge=side*(w-.16);
        hit(o.x+c*edge+sn*z,11.209,o.z-sn*edge+c*z,.111);
        if(cross&&[-30.1,-10.15,6.1,16.5,31.7].some(n=>Math.abs(n-z)<1.12))continue;
        if(!cross&&Math.abs(z)>l-1.25)continue;
        for(let k=0;k<2;k++){
          const x=k?side*(w-.63):edge,u=z+k*.28;
          const X=o.x+c*x+sn*u,Z=o.z-sn*x+c*u;
          const y=floorY(-Z,b.lat+(cross?u:x));
          hit(X,y,Z,.157,k?8.5195:9.833);
          if(rand()<.32)hit(X+.026,y,Z+.015,.095,k?8.5195:9.833);
        }
      }
    }
    // Asphalt of the upper deck, including the runnels beside the kerb.
    for(let i=0;i<l*4*(w-.5)*density;i++){
      const x=(rand()*2-1)*(w-.51),z=(rand()*2-1)*l;
      hit(o.x+c*x+sn*z,10.312,o.z-sn*x+c*z,.129);
    }
  }
  function truss(s0,s1,lat,y,thick,low){
    P(s0,lat,0,v0);P(s1,lat,0,v1);
    for(let j=.31;j<s1-s0;j+=.61){
      const u=(j+rand()*.22)/(s1-s0),x=v0.x+(v1.x-v0.x)*u,z=v0.z+(v1.z-v0.z)*u;
      hit(x,y+thick,z,.109);
      const side=rand()<.5?1:-1;
      hit(x+side*(thick-.039),low,z,.135,y-thick);
    }
  }
  function platforms(){
    const len=PLAT_BACK+PLAT_FWD,halfL=len*.37;
    for(const p of PLAT){
      const stop=STATIONS[p.st].s;
      const z=(PLAT_BACK-PLAT_FWD)*.5-len*.05-stop;
      if(Math.abs(camera.position.z-z)>halfL+44)continue;
      const x=p.edge+p.side*(p.wdt*.5+.1);
      shelter(x,z,1,0,p.wdt*.5-.2,halfL,5.03);
      seed=12932+p.st*691+p.side;
      for(let i=-halfL+.5;i<halfL;i+=1.51){
        hit(p.edge+p.side*.25,PLAT_Y,z+i,.101,4.63);
      }
      for(let j=-PLAT_FWD;j<PLAT_BACK;j++){
        if(Math.abs(j-stop-z)<halfL)continue;
        for(let i=0;i<7;i++)hit(p.edge+p.side*(.23+rand()*(p.wdt-.41)),PLAT_Y,j-stop+rand(),.121);
      }
    }
  }
  let density=1;
  function layout(){
    count=coverCount=0;dripping=false;
    const centre=Math.floor(-camera.position.z);
    density=LIGHT?.51:Q_LOW?(thermal>=2?.56:1.08):1.93;
    for(const b of decks)if(Math.abs(-b.o.z-centre)<(b.cross?44:51)){
      shelter(b.o.x,b.o.z,b.c,b.sn,b.w,b.l+.18,10.312);
    }
    for(let i=coverCount;i<spans.length;i++)spans[i].z=-1;
    platforms();
    for(const b of decks)if(Math.abs(-b.o.z-centre)<(b.cross?44:51))drain(b);
    if(Math.abs(centre-RIVER_S)<67){
      seed=12571;
      for(const lat of [-2.35,6.35])truss(RIVER_S-BR_SPAN/2,RIVER_S+BR_SPAN/2,lat,6.9,.18,.8);
    }
    for(let s=SEA_A;s<SEA_B;s+=12){
      if(Math.abs(s+6-centre)>41)continue;
      seed=s*49;
      for(const lat of [-2.9,6.9])truss(s,Math.min(SEA_B,s+12),lat,7.22,.2,.775);
      for(let j=-2.55;j<6.69;j+=.73){
        P(s,j,0,v0);hit(v0.x,7.36,v0.z,.101);hit(v0.x,.34,v0.z,.15,7.08);
      }
    }
    // Re-seed per metre, so moving the active window never teleports a ripple.
    for(let n=0;n<67&&count<capacity;n++){
      const s=centre+(n%2?-1:1)*Math.ceil(n*.5);
      P(s,0,0,v0);P(s,1,0,v1);v1.sub(v0);
      const roadOpen=!inSea(s)&&!THEME.killTraffic(s);
      for(const start of [-16,26,2,12.8,-8,20]){
        if((start===-16||start===26)&&!roadOpen)continue;
        const pavement=start===-16||start===26,rail=start===2||start===12.8;
        const width=pavement?10.4:start===2?8.5:4.9;
        const amount=width*density*(pavement?1.44:rail?.88:.68);
        seed=(s+1680)*9187+start*241;
        for(let i=0;i<amount;i++){
          const a=start+(rand()-.5)*width,z=rand()-.5;
          const X=v0.x+v1.x*a+v1.z*z,Z=v0.z+v1.z*a-v1.x*z;
          if(pavement)hit(X,Math.abs(a-start)<3.6?.06:.16,Z,.135);
          else if(rail){
            if(inRiver(s)&&start===2){
              if(Math.abs(Math.abs(a-(a<2?0:4))-.72)<.16)hit(X,.35,Z,.092,0,.41);
              else hit(X,.06,Z,.132);
            }else hit(X,inRiver(s)?.35:.34,Z,.098,0,.38);
          }
          else if(!inSea(s)&&!inStation(s))hit(X,-.02,Z,.119,0,.65);
        }
      }
    }
    for(const a of [landing,source]){
      a.updateRange.count=count*a.itemSize;a.needsUpdate=true;
    }
    impacts.geometry.instanceCount=count;
    impacts.geometry.setDrawRange(0,dripping?24:12);
  }
  // A single indexed mesh for the three panes. The lens samples a small
  // part of the world pass before the cab is drawn, without CPU readback.
  const limit=LIGHT?238:Q_LOW?468:798;
  // Reuse the lens buffer for a small fan of fading wipe marks.
  const tracks=[.322,.459,.464,.636,.781,.875,.972],segments=12;
  const lensCapacity=limit+tracks.length*segments;
  // The opaque WebGL drawing buffer has no alpha channel. Both WebKit
  // and Chromium require an RGB destination for this framebuffer copy.
  const glassTex=new THREE.DataTexture(null,1,1,THREE.RGBFormat);
  glassTex.minFilter=glassTex.magFilter=THREE.LinearFilter;
  glassTex.generateMipmaps=false;glassTex.needsUpdate=true;
  const copyAt=new THREE.Vector2(),screen={value:new THREE.Vector4(1,1,0,0)};
  let lastCopy=-1e4;
  function refract(now){
    if(!pane?.visible)return;
    const w=glc.width,h=Math.ceil(glc.height*.646);
    const use=!LIGHT&&thermal<2&&w*h<=2100000;
    if(use&&(now-lastCopy>(Q_LOW?106:53)||glassTex.image.width!==w||glassTex.image.height!==h)){
      glassTex.image.width=w;glassTex.image.height=h;
      renderer.copyFramebufferToTexture(copyAt.set(0,glc.height-h),glassTex);
      lastCopy=now;
    }
    screen.value.set(w,h,glc.height-h,use?1:0);
  }
  const lens=new THREE.ShaderMaterial({...film,
    uniforms:{light,screen,behind:{value:glassTex}},
    vertexShader:`
      attribute vec3 shape;
      varying vec3 info;
      varying vec2 p;
      void main(){
        info=shape;p=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 info;
      varying vec2 p;
      uniform sampler2D behind;
      uniform vec4 screen;
      uniform float light;
      void main(){
        if(info.z<0.){
          float haze=(1.-smoothstep(.04,1.,abs(p.y)))*(1.-p.x);
          gl_FragColor=vec4(.57,.69,.76,info.x*haze*(.45+.55*light));
          return;
        }
        vec2 q=p;
        q.x+=sin(q.y*3.7+info.y*12.)*.061;
        q.x*=1.+.16*q.y;
        float rim=length(q);
        float trail=1.-smoothstep(.03,.225,abs(q.x));
        trail*=smoothstep(.22,1.,q.y)*(1.-smoothstep(1.,1.+info.z,q.y))*.54;
        float alpha=1.-smoothstep(.74,1.,rim);
        if(alpha+trail<.008)discard;
        float fresnel=smoothstep(.38,.84,rim);
        vec2 coord=(gl_FragCoord.xy-vec2(0.,screen.z)-q*screen.y*.069)/screen.xy;
        vec3 sky=mix(vec3(.058,.092,.13),vec3(.57,.657,.724),light);
        vec3 env=mix(sky*(.61-.43*q.y),texture2D(behind,clamp(coord,.002,.998)).rgb,screen.w*.74);
        vec3 color=env*(1.-.63*fresnel)+sky*(.12+.27*max(0.,-q.y));
        float glint=1.-smoothstep(.012,.282,length(q-vec2(-.23,.399)));
        float crescent=smoothstep(.14,.75,-q.y)*(1.-smoothstep(.039,.17,abs(rim-.66)));
        color+=vec3(.93,.972,1.)*(glint+.65*crescent)*(.54+.46*light);
        gl_FragColor=vec4(mix(sky*1.24,color,alpha),info.x*max(trail,alpha));
      }`
  });
  let pane,corner,uvs,shape,pivotX,pivotY,radius,wide,top,bottom,sideX;
  const Z=1.274,drops=Array.from({length:limit},()=>({life:0}));
  let next=0,births=0,dry=true,phase=0;
  function mount(shell,{half,roof,border,unit,px,py,blade}){
    sideX=half;wide=half-.072;top=roof-.03;bottom=border+.016;
    pivotX=px(blade.x,Z);pivotY=py(blade.y,Z);radius=unit*Z*blade.len;
    const g=new THREE.BufferGeometry(),indices=[];
    function attr(name,n){
      const a=new THREE.BufferAttribute(new Float32Array(lensCapacity*4*n),n).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(name,a);return a;
    }
    corner=attr('position',3);uvs=attr('uv',2);shape=attr('shape',3);
    for(let i=0;i<lensCapacity*4;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3);
    g.setIndex(indices);pane=new THREE.Mesh(g,lens);
    pane.visible=false;pane.frustumCulled=false;pane.renderOrder=4;shell.add(pane);
    dry=true;
  }
  function spawn(initial){
    const d=drops[next];next=(next+1)%limit;
    d.side=Math.random()<.7?0:Math.random()<.5?-1:1;
    d.x=d.side?Math.random()*1.83-1.174:(Math.random()*2-1)*wide;
    d.y=bottom+Math.random()*(top-bottom);
    d.k=Math.random();d.r=.00238+.0099*Math.pow(Math.random(),2.87);
    d.age=initial?Math.random()*.98:0;d.life=2.7+3.14*Math.random();
    d.fall=0;d.tail=0;d.dx=0;
  }
  function wipe(dt){
    const old=phase;
    if(CTRL.wiper)phase=(phase+dt*.546)%1;
    else phase=phase<.5?Math.max(0,phase-dt*.64):Math.min(1,phase+dt*.64)%1;
    if(ac&&CTRL.wiper&&camMode==='cab'){
      if(old<.5&&phase>=.5){thunk(.035);burst(940,'bandpass',.29,.023,0,1.6);}
      if(old>phase)burst(735,'bandpass',.25,.02,0,1.5);
    }
  }
  function windows(dt,emit){
    if(!pane)return;
    if(camMode==='walk'){pane.visible=false;dry=true;phase=0;return;}
    if(dry){
      for(const d of drops)d.life=0;
      if(emit)for(let i=0;i<limit*.64;i++)spawn(true);
      dry=false;
    }
    const last=bladeAngle();wipe(dt);
    if(camMode!=='cab'){pane.visible=false;return;}
    const now=bladeAngle(),lo=Math.min(last,now),hi=Math.max(last,now);
    if(emit){
      births+=dt*((LIGHT?59:Q_LOW?123:184)+speed.value*2.3);
      while(births>=1){spawn(false);births--;}
    }
    let used=0;
    for(const d of drops){
      if(d.life<=0)continue;
      d.age+=dt;d.life-=dt;
      if(!d.side&&last!==now){
        const x=d.x-pivotX,y=pivotY-d.y,r=x*x+y*y;
        if(r>(radius*.27-d.r)**2&&r<(radius+d.r)**2){
          const a=Math.atan2(y,x);
          if(a>=lo-.023&&a<=hi+.023){
            // Residual beads gather along the arc of the blade tip.
            if(d.k<.85||Math.abs(a-now)>.17){d.life=0;continue;}
            d.x=pivotX+Math.cos(a)*(radius+d.r*1.81);
            d.y=pivotY-Math.sin(a)*(radius+d.r*1.81);
            d.tail=0;d.r*=.78;d.k=.44;
          }
        }
      }
      if(d.age>.16+d.k*.62&&d.r>.00558){
        d.fall=Math.min(.315,d.fall+dt*(d.r-.0055)*68);
        const shift=d.fall*dt*(.69+.33*Math.sin(time.value*7+d.k*31));
        d.dx=d.side?Math.min(2.1,speed.value*.066):Math.sin(39*d.y+d.k*9)*.12+.038;
        d.x+=d.dx*shift;d.y-=shift;d.tail=Math.min(.088,d.tail*Math.exp(-dt*1.1)+shift);
        // A moving drop picks up small beads in its path. Spread the
        // overlap checks over a few frames to bound work on phones.
        if(d.fall>.032&&d.r<.014){
          const step=Math.floor(d.age*60)%9;
          for(let j=step;j<limit;j+=9){
            const b=drops[j];
            if(b.life>0&&b!==d&&b.side===d.side&&b.r<d.r&&Math.abs(b.y-d.y)<d.r+b.r&&Math.abs(b.x-d.x)<d.r){
              d.r=Math.cbrt(d.r**3+b.r**3);b.life=0;break;
            }
          }
        }
      }
      if(d.y<bottom||d.y>top||(d.side?d.x>.69:Math.abs(d.x)>wide)){d.life=0;continue;}
      const h=d.r*(1.03+d.fall*1.48),tail=Math.min(top-d.y,d.tail),length=tail/h;
      const alpha=Math.min(1,d.life*1.62,.42+d.age*6)*(.68+.29*d.k);
      for(let i=0;i<4;i++){
        const x=quad[i*2],y=quad[i*2+1],u=d.x+x*d.r-(y>0?d.dx*tail:0);
        const Y=d.y+y*h+(y>0?tail:0);
        corner.setXYZ(used,d.side?d.side*sideX:u,Y,d.side?u:-Z);
        uvs.setXY(used,x,y>0?1+length:-1);
        shape.setXYZ(used++,alpha,d.k,length+.001);
      }
    }
    if(emit&&last!==now&&thermal<3){
      const wake=Math.sign(last-now)*Math.min(.61,Math.abs(now-last)/Math.max(.016,dt)*.18);
      const end=clamp(now+wake,-2.386,-.046);
      for(const band of tracks){
        const width=band>.94?.0026:.00115;
        for(let j=0;j<segments;j++){
          for(let k=0;k<4;k++){
            const u=(j+(quad[2*k]+1)*.5)/segments,h=quad[2*k+1],a=now+(end-now)*u;
            const r=radius*band+width*h;
            corner.setXYZ(used,pivotX+Math.cos(a)*r,pivotY-Math.sin(a)*r,-Z);
            uvs.setXY(used,u,h);shape.setXYZ(used++,band>.94?.22:.14,0,-1);
          }
        }
      }
    }
    pane.geometry.setDrawRange(0,used*1.5);pane.visible=used>0;
    for(const a of [corner,uvs,shape]){
      a.updateRange.count=used*a.itemSize;a.needsUpdate=true;
    }
  }
  let rain,impacts,anchor=Infinity,small=false;
  function update(dt){
    wet.value=WX==='rain'?1:0;
    if(!wet.value){
      if(rain)rain.visible=impacts.visible=false;
      if(pane)pane.visible=false;
      phase=0;dry=true;anchor=Infinity;return;
    }
    if(!rain){rain=cloud();impacts=splashMesh();}
    time.value+=dt;speed.value=camMode==='cab'?v:0;
    light.value=inTunnel()?.1:TOD==='night'?.28:TOD==='dusk'?.74:1;
    rain.visible=impacts.visible=!inTunnel();
    if(impacts.visible){
      if(Math.abs(camera.position.z-anchor)>5.8||small!==(thermal>=2)){
        small=thermal>=2;layout();anchor=camera.position.z;
      }
      rain.geometry.setDrawRange(0,2*Math.floor(streakCount*(thermal>=2?.61:1)));
    }
    windows(dt,rain.visible&&!underRoof(camera.position.x,camera.position.z));
  }
  return {update,deck,time,wet,mount,refract,wiper:()=>.5-.5*Math.cos(phase*2*Math.PI)};
})();
