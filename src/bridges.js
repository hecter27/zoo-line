// Road viaducts. Both the long parallel sections and the nine overpasses
// use the same cast concrete, expansion joints and galvanised hardware.
(()=>{
  const solid=[],metal=[],stripes=[],frames=new Map();
  // Span centre to centre along a chord. The road, railings, pipes and
  // drainage must all use the same end points, including on the bends.
  function frame(s,lat,yaw,width,length,cross){
    let o=P(s,lat,0,new THREE.Vector3()),angle=rotY(s)+yaw;
    if(!cross){
      const a=P(s-length*.5,lat,0,new THREE.Vector3()),b=P(s+length*.5,lat,0,new THREE.Vector3());
      o.lerpVectors(a,b,.5);
      length=a.distanceTo(b);
      angle=Math.atan2(a.x-b.x,a.z-b.z);
    }
    const f={s,lat,cross,w:width*.5,l:length*.5,o,c:Math.cos(angle),sn:Math.sin(angle),angle};
    frames.set(s+':'+yaw,f);
    RAIN.deck(f);return length;
  }
  const put=(list,s,lat,yaw)=>(x,y,z,w,h,d,c,bank=0)=>{
    list.push([s,lat,yaw,x,y,z,w,h,d,c,bank]);
  };
  const stone=0xaaa79f,weather=0x888681,edge=0x646663,gun=0x344346,
        green=0x3c655f,rust=0x704d38,pipe=0x999e99,cap=0xc1c0b8;
  function section(s,lat,yaw,width,length,cross){
    length=frame(s,lat,yaw,width,length,cross);
    const a=put(solid,s,lat,yaw),b=put(metal,s,lat,yaw),paint=put(stripes,s,lat,yaw);
    const half=width*.5,z=length*.5;
    a(0,10.02,0,width,.51,length+.38,stone);
    b(0,10.289,0,width-.63,.044,length+.34,0x404345);
    for(let j=-2;j<=2;j++){
      const x=j*(width-.95)/4;
      b(x,9.285,0,.169,.99,length+.21,green);
      b(x,8.79,0,.552,.101,length+.29,0x2d4d49);
      b(x,9.739,0,.496,.073,length+.19,gun);
    }
    for(let j=-z+2.5;j<z;j+=5){
      b(0,9.39,j,width-.93,.57,.14,0x355752);
      for(const side of [-1,1]){
        const x=side*(half-.394);
        b(x,9.252,j,.14,.936,.083,0x87a29b);
        b(x,9.634,j,.167,.081,.184,rust);
        b(x,8.868,j,.167,.071,.184,rust);
      }
      paint(0,10.321,j,.113,.016,2.52,0xebdcc0);
    }
    for(const side of [-1,1]){
      const x=(half-.156)*side;
      a(x,10.661,0,.352,.968,length+.294,cap);
      a(x,10.21,0,.478,.16,length+.39,weather);
      b(x,11.176,0,.393,.066,length+.4,edge);
      b(x,11.685,0,.08,.071,length+.4,gun);
      b(x,11.442,0,.054,.038,length+.4,pipe);
      b(x-side*.034,9.902,0,.366,.138,length+.36,edge);
      b(x-side*.474,8.586,0,.151,.133,length+.33,pipe);
      paint(x-side*.525,10.324,0,.121,.011,length+.18,0xf5eddf);
      for(let p=-z;p<z-.5;p+=2.5){
        b(x,11.421,p,.081,.596,.087,0x545e5c);
        b(x+side*.19,10.736,p,.026,.841,.032,weather);
        b(x-side*.492,8.7,p,.22,.12,.062,gun);
        if(Math.round((p+z)/2.5)%4===0)b(x+side*.216,10.593,p+.36,.063,.13,.295,0xe4a02f);
      }
      b(x+side*.03,10.486,-z+.141,.41,1.336,.089,0x454546);
    }
    function pier(z){
      // Straddle the two-lane road. The cross-line spans have their
      // own support locations, clear of all three running tracks.
      a(0,7.926,z,width-.41,1.02,2.15,stone);
      a(0,8.381,z,width-.21,.209,2.247,weather);
      for(let j=-2;j<=2;j++)b(j*(width-.95)/4,8.607,z,.629,.278,.855,gun);
      for(const x of (cross?[0]:[-5.03,5.03])){
        const w=cross?1.34:.684;
        a(x,4.145,z,w,8.28,1.75,stone);
        a(x,.38,z,w+.143,.73,1.97,weather);
        for(let n=0;n<4;n++){
          a(x*.811,7.23-n*.295,z,cross?width*.69-n*1.82:2.73-.413*n,.322,1.913,weather);
          b(x,1.496+n*1.5,z,w+.016,.027,1.77,0x706e67);
        }
        const pipeX=x+(w*.5+.08)*(x<0?-1:1);
        b(pipeX,3.644,z+.611,.154,7.203,.148,pipe);
        for(const y of [.95,2.4,4.2,5.88])b(pipeX,y,z+.61,.222,.075,.229,gun);
        for(const side of [-1,1]){
          b(x+side*(w*.5+.035),1.126,z,.054,.729,1.728,0xe4b641);
          for(let j=-2;j<=2;j++)b(x+side*(w*.5+.069),1.128,z+j*.349,.025,.659,.151,0x2c302d);
        }
      }
    }
    if(cross){for(const p of [-30.1,-10.15,6.1,16.5,31.7])pier(p);}
    else if(!nearXing(s-z)&&!XW.some(q=>!q.r&&Math.abs(q.s-(s-z))<3.4))pier(z);
    for(let n=-z+6;n<z;n+=24){
      b(half-.38,12.91,n,.093,4.03,.108,gun);
      b(half-1.025,14.923,n,1.374,.088,.098,gun);
      b(half-1.71,14.896,n,.962,.129,.35,0x7a8585);
      b(half-1.738,14.816,n,.777,.04,.302,0xf9edc3);
    }
  }
  for(const s of FLYOVERS)section(s,ROADS[0],0,10.81,30,false);
  for(const l of LEGS)section(l.bridge,2,Math.PI/2,12.83,74,true);
  function batch(list,mat,range){
    const o=IM(new THREE.BoxGeometry(),mat,list.length,false,true);
    list.forEach(([s,lat,yaw,x,y,z,w,h,d,c,rz],i)=>{
      const f=frames.get(s+':'+yaw);
      dummy.position.set(f.o.x+f.c*x+f.sn*z,y,f.o.z-f.sn*x+f.c*z);
      dummy.rotation.set(0,f.angle,rz);
      const lap=!f.cross&&d>=f.l*2?.61:0;
      dummy.scale.set(w,h,d+lap);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
      o.setColorAt(i,C(c));
    });
    o.userData.range=range;
  }
  const concrete=lam(0xffffff,{map:SURFACES.rough_concrete});
  concrete.onBeforeCompile=s=>{
    s.uniforms.raining=RAIN.wet;
    const decl='varying vec3 bridgeP; varying vec3 bridgeLocal;\n';
    s.vertexShader=decl+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      bridgeP=(instanceMatrix*vec4(position,1.)).xyz;bridgeLocal=position;
    `);
    s.fragmentShader=decl+'uniform float raining;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 panel=vec2(bridgeP.x+bridgeP.z,bridgeP.y+bridgeP.z*.19);
      vec3 concreteTint=mapTexelToLinear(texture2D(map,panel*.291)).rgb;
      float stains=texture2D(map,panel*vec2(.7,.074)).r;
      float seam=smoothstep(.006,.022,abs(fract(panel.x*.333)-.5));
      float toe=smoothstep(.01,.69,bridgeP.y);
      float damp=.77+.23*smoothstep(.03,.492,bridgeLocal.y+.5);
      if(raining>.5){
        float run=texture2D(map,vec2(panel.x*.85,bridgeP.y*.026)).r;
        float washed=smoothstep(.38,.73,run)*(.68+.32*sin(panel.x*11.+stains*6.));
        damp*=.79-.34*washed-.09*(1.-smoothstep(.08,1.1,bridgeP.y));
        diffuseColor.rgb*=vec3(.88,.944,1.);
      }
      diffuseColor.rgb*=(.54+concreteTint*1.85)*(.73+.42*stains)*(.74+.26*seam)*(.5+.5*toe)*damp;
    `);
  };
  batch(solid,concrete,Q_LOW?405:690);
  const steel=lam(0xffffff,{map:SURFACES.asphalt_02});
  steel.onBeforeCompile=s=>{
    s.uniforms.raining=RAIN.wet;s.uniforms.runTime=RAIN.time;
    const decl='varying vec3 girder; varying vec3 panelUV;\n';
    s.vertexShader=decl+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      girder=(instanceMatrix*vec4(position,1.)).xyz;panelUV=position;
    `);
    s.fragmentShader=decl+'uniform float raining; uniform float runTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 roadSheen=vec3(0.);
      vec3 eyeDir=normalize(cameraPosition-girder);
      float fresnel=pow(1.-abs(eyeDir.y),3.);
      if(abs(girder.y-10.311)<.004&&panelUV.y>.499){
        vec2 uv=girder.xz;
        vec3 roadTex=texture2D(map,uv*.215).rgb;
        float x=abs(panelUV.x),tyre=1.-smoothstep(.012,.049,abs(abs(x-.22)-.063));
        float pits=texture2D(map,uv*.061).r;
        float basin=sin(uv.x*1.7+uv.y*.78)*.039+sin(uv.x*.84-uv.y*.68)*.051;
        float water=smoothstep(.185,.37,pits+basin+.087*smoothstep(.31,.46,x)-tyre*.074);
        diffuseColor.rgb*= (.47+1.78*roadTex)*(.89-.14*tyre)*(1.-.41*raining);
        float lines=sin(uv.x*3.+uv.y*.161+roadTex.r)*.22+.79;
        vec3 sheen=vec3(.162,.202,.254)*raining*water*lines*(.26+fresnel);
        roadSheen=sheen*.46;
        diffuseColor.rgb+=sheen*.64;
      }else if(raining>.5){
        float streak=texture2D(map,vec2((girder.x+girder.z)*.81,girder.y*.047-runTime*.039)).r;
        diffuseColor.rgb*=.63+.39*streak;
        diffuseColor.rgb+=vec3(.048,.063,.089)*fresnel*smoothstep(.23,.57,streak);
      }
    `).replace('#include <tonemapping_fragment>',`
      gl_FragColor.rgb+=roadSheen;
      #include <tonemapping_fragment>
    `);
  };
  FINISH.surface(steel,'road');
  if(Q_LOW){
    // Keep continuous handrails, pipes, girders and the wet road in the far
    // view. Small fixings and pier bands resolve only at shorter distances.
    const frame=[],fittings=[];
    for(const part of metal){
      const [,,,,,,w,h,d]=part;
      (Math.max(w,h,d)<2.8&&Math.min(w,h,d)<.18?fittings:frame).push(part);
    }
    batch(frame,steel,268);
    batch(fittings,steel,105);
  }else batch(metal,steel,416);
  batch(stripes,lam(0xffffff),184);
})();
