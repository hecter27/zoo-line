// One slowly rotating cloud band. All the density and edge lighting are baked
// into an RGBA texture. No ray marching, render target or per-frame painting.
const ATM=(()=>{
  let seed=7187;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function field(w,h,step){
    const a=new Float32Array(w*h);
    for(let s=step,amp=1;s>=2;s/=2,amp*=.55){
      const cols=w/s,rows=h/s,lut=Float32Array.from({length:cols*rows},()=>rand()-.5);
      for(let y=0;y<h;y++){
        const j=Math.floor(y/s)*cols,k=(j+cols)%lut.length,v=smooth((y%s)/s);
        for(let x=0;x<w;x++){
          const i=Math.floor(x/s),p=(i+1)%cols,u=smooth((x%s)/s);
          a[x+w*y]+=amp*((1-v)*(lut[j+i]*(1-u)+lut[j+p]*u)+v*(lut[k+i]*(1-u)+lut[k+p]*u));
        }
      }
    }
    return a;
  }
  const mist=ctex(1024,128,(g,w,h)=>{
    const a=field(w,h,64),img=g.createImageData(w,h),d=img.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x,b=4*i,t=y/h;
      const shade=clamp(.72-t*.34+2.5*(a[i]-a[Math.max(0,y-5)*w+(x+5)%w]),0,1);
      d[b]=165+90*shade;d[b+1]=183+72*shade;d[b+2]=204+51*shade;
      d[b+3]=248*smooth((a[i]+.16-.38*(t-.53)**2)/.35)*smooth(t*5)*smooth((1-t)*7);
    }
    g.putImageData(img,0,0);
  });
  const haze=new THREE.MeshBasicMaterial({map:mist,side:THREE.BackSide,fog:false,transparent:true,depthWrite:false,toneMapped:false});
  const cirrus=new THREE.Mesh(new THREE.SphereGeometry(Q_LOW?435:794,48,8,0,2*Math.PI,Math.PI*.327,Math.PI*.133),haze);
  scene.add(cirrus);cirrus.renderOrder=-4;
  // One tile also supplies the crest spray and the fine water highlights.
  const noise=ctex(256,256,(g,w,h)=>{
    const a=field(w,h,32),img=g.createImageData(w,h),d=img.data;
    for(let i=0;i<a.length;i++){
      d[i*4]=128+162*a[i]+38*(rand()-.5);
      d[i*4+1]=128+162*a[a.length-i-1];d[i*4+2]=255;d[i*4+3]=255;
    }
    g.putImageData(img,0,0);
  },true,true);
  const foam=ctex(256,128,(g,w,h)=>{
    const f=field(w,h,32),im=g.createImageData(w,h),d=im.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=x+w*y,edge=1-Math.abs(2*y/h-1);
      d[4*i]=223;d[4*i+1]=246;d[4*i+2]=248;
      d[4*i+3]=235*smooth(edge*1.45-.16+f[i]+.32*(rand()-.5))*smooth(edge*6);
    }
    g.putImageData(im,0,0);
  },true);
  foam.repeat.x=5;
  const whitecap=foam.clone();
  whitecap.repeat.set(9,1);whitecap.needsUpdate=true;
  const clock={value:0},reflection={value:new THREE.Color()},dust={value:noise};
  function water(mat){
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{tide:clock,glint:reflection,detailMap:dust});
      const head='uniform float tide; varying vec2 coastXY;\n';
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        coastXY=position.xy;
        float swell=sin(dot(coastXY,vec2(.19,.06))+tide*1.24);
        float wave=sin(dot(coastXY,vec2(.23,-.13))+tide*1.78);
        transformed.z+=.072*swell+.036*wave;
      `);
      s.fragmentShader=head+'uniform vec3 glint; uniform sampler2D detailMap;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
        vec2 p=coastXY*vec2(.061,.025);
        vec2 n=texture2D(detailMap,p+vec2(tide*.033,tide*.007)).rg;
        float ripple=texture2D(detailMap,p.yx*vec2(1.8,2.1)+.052*n-vec2(tide*.014,tide*.023)).r;
        float rim=1.-smoothstep(70.,360.,length(vViewPosition));
        float sparkle=smoothstep(.65,.82,.55*n.x+.45*ripple);
        // Longer swell below the wind ripples. Ribbons of reflected
        // sky break into fine glints at the crests.
        float swell=sin(.27*coastXY.y+.061*coastXY.x+2.2*n.y+tide*1.07);
        float crest=smoothstep(.62,.89,ripple*.63+.37*n.y+.115*swell);
        float spec=.024+.09*n.y+.05*ripple+.44*sparkle+.34*crest;
        float spread=sin(.036*coastXY.x-.054*coastXY.y+.4*swell+tide*.24);
        gl_FragColor.rgb*=1.+(.095*spread+.053*swell)*rim;
        gl_FragColor.rgb+=glint*spec*rim;
        #include <tonemapping_fragment>
      `);
    };
    return mat;
  }
  // Smooth, tapered wave crest with a broken whitewater edge.
  const ridge=new THREE.PlaneGeometry(1,1,10,32),band=new THREE.PlaneGeometry(1,1,5,32);
  function shape(geo,edge){
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const s=p.getY(i),u=p.getX(i),k=Math.cos(Math.PI*s),x=edge?u*.57-.14:u*2;
      const a=1.03+.14*Math.sin(17*s)+.08*Math.cos(44*s);
      p.setXYZ(i,x*3.6+.51*Math.sin(21*s)+.14*Math.sin(55*s),k**.45*a*Math.exp(-6*(x+.1)**2)+(edge?.018:0)-.09,s);
    }
    if(edge){
      const uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));
    }
    geo.computeVertexNormals();
  }
  shape(ridge,false);shape(band,true);
  const sea=new THREE.MeshStandardMaterial({color:C(0x388397),roughness:.43,side:THREE.DoubleSide});
  const froth=new THREE.MeshLambertMaterial({map:whitecap,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  sea.onBeforeCompile=s=>{
    s.uniforms.tide=clock;s.uniforms.bubbles=dust;
    s.vertexShader='varying vec2 surfUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfUV=uv;');
    s.fragmentShader='varying vec2 surfUV;uniform sampler2D bubbles;uniform float tide;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
      vec2 flow=surfUV*vec2(1.4,14.);
      float foamPattern=texture2D(bubbles,flow+vec2(.29*tide,.043*tide)).r;
      float crest=1.-smoothstep(.02,.197,abs(surfUV.x-.455+(foamPattern-.48)*.117));
      gl_FragColor.rgb=mix(vec3(.021,.12,.215),gl_FragColor.rgb,crest*.76+.18);
      gl_FragColor.rgb+=vec3(.52,.61,.61)*crest*smoothstep(.43,.76,foamPattern);
      #include <tonemapping_fragment>
    `);
  };
  function breaker(group,len){
    for(const [geo,mat] of [[ridge,sea],[band,froth]]){
      const m=new THREE.Mesh(geo,mat);m.scale.z=len;group.add(m);
    }
  }
  function tick(dt){
    clock.value+=dt;FINISH.tick();BRIDGE_WATER.tick(dt);SEA.sail(clock.value);
    cirrus.visible=!inTunnel();cirrus.position.copy(camera.position);
    cirrus.rotation.y+=dt*(WX==='rain'?.0065:.0027);
    const night=TOD==='night',wet=WX==='rain',dusk=TOD==='dusk';
    haze.color.copy(night?tints[0]:wet?tints[1]:dusk?tints[2]:tints[3]);haze.opacity=wet?.63:night?.38:dusk?.53:.62;
    reflection.value.copy(night?tints[4]:wet?tints[5]:dusk?tints[6]:tints[7]);
    if(oceanTexture)oceanTexture.offset.y=(clock.value*.016)%1;
  }
  // Decorrelate repeated lit windows across floors and buildings in one batch.
  for(const m of [...bldMats,houseMat]){
    m.onBeforeCompile=s=>{
      s.vertexShader='varying float roomSeed;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        roomSeed=0.;
        #ifdef USE_INSTANCING
          roomSeed=fract(dot(instanceMatrix[3].xz,vec2(.02113,.3611)));
        #endif
      `);
      s.fragmentShader='varying float roomSeed;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float room=fract(roomSeed+dot(floor(vUv*vec2(2.,4.)),vec2(.213,.761)));
        totalEmissiveRadiance*=.015+smoothstep(.34,.86,room)*.93;
      `);
    };
  }
  const tints=[0x364566,0x647889,0xffcfac,0xffffff,0x1b2334,0x69808f,0xffc08e,0x9fcade].map(C);
  return {tick,water,breaker,foam};
})();
