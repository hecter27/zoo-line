// Local, metre-based grain. Transforms in the instance buffers already
// contain the lengths and orientation of individual beams, planks and seats.
// Keep the finish in the original draw, including on mobile.
const FINISH=(()=>{
  const load=name=>{
    const t=new THREE.TextureLoader().load('assets/detail/'+name+'.webp?v=5.7');
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=Q_LOW?1:Math.min(4,renderer.capabilities.getMaxAnisotropy());
    return {value:t};
  };
  const steel=load('steel-grain'),wood=load('cedar-grain'),fabric=load('tailoring');
  const light={value:new THREE.Vector2(1,0)};
  function tick(){
    const rain=WX==='rain';
    light.value.set(TOD==='night'?.155:rain?.57:TOD==='dusk'?.76:1,rain?1:0);
  }
  function extend(mat,key,apply){
    const previous=mat.onBeforeCompile,base=mat.customProgramCacheKey();
    mat.onBeforeCompile=function(s,r){previous.call(this,s,r);apply(s);};
    mat.customProgramCacheKey=()=>base+'|finish57:'+key;
    return mat;
  }
  // Match the indexed palettes of mixed batches before lighting or tint.
  // No new instance attributes are needed when the route window is sliced.
  const palette=colors=>colors.map(n=>'distance(instanceColor,vec3('+
    C(n).toArray().map(c=>c.toFixed(6)).join(',')+'))<.0002').join('||')||'false';
  function surface(mat,mode='alloy',timber=[],hardware=[]){
    const mixed=mode==='mixed',lath=mode==='woodSlats'||mode==='steelSlats';
    const woodOnly=mode==='timber'||mode==='woodSlats',board=woodOnly||mixed,truss=mode==='truss';
    const box=board||truss||mode==='box'||mode==='road',rail=mode==='rail';
    const woodMask=palette(timber),steelMask=palette(hardware);
    const decl='varying vec4 finishP; varying vec3 finishLight;\n';
    return extend(mat,[mode,woodMask,steelMask].join(':'),s=>{
      s.uniforms.finishSun=light;
      if(!woodOnly)s.uniforms.steelGrain=steel;
      if(board)s.uniforms.woodGrain=wood;
      s.vertexShader=decl+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        {
          vec3 lookDir=normalize(mvPosition.xyz);
          vec3 nrm=normalize(transformedNormal);
          vec3 reflected=inverseTransformDirection(reflect(lookDir,nrm),viewMatrix);
          finishLight=vec3(reflected.y,1.-abs(dot(lookDir,nrm)),-mvPosition.z);
          vec3 pLocal=position;
          vec2 coords;
          float edge=1.,style=${woodOnly?'2.':mode==='paint'||truss||mode==='road'?'3.':'1.'};
          ${lath?`
          coords=vec2(vUv.y*1.176,vUv.x*4.8);
          edge=0.;
          `:box?`
          #ifdef USE_INSTANCING
            vec3 spans=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
            vec3 metres=position*spans;
            vec3 across=abs(normal);
            vec2 q=across.x>.5?metres.yz:(across.y>.5?metres.xz:metres.xy);
            vec2 wh=across.x>.5?spans.yz:(across.y>.5?spans.xz:spans.xy);
            if(wh.x<wh.y){q=q.yx;wh=wh.yx;}
            // Signed cross-section, normalised to the width. Calculate
            // edge fade after interpolation, never at the eight box corners.
            edge=q.y/max(.0001,wh.y);
            vec3 at=instanceMatrix[3].xyz;
            coords=q+fract(vec2(dot(at,vec3(.718,.25,.113)),dot(at,vec3(.318,.77,.064))))*2.;
            ${mixed?`style=(${woodMask})?2.:((${steelMask})?1.:0.);`:''}
            ${mode==='road'?'if(abs((instanceMatrix*vec4(position,1.)).y-10.311)<.004&&position.y>.499)style=0.;':''}
          #else
            coords=position.zy+position.xx*vec2(.11,1.);
          #endif`:rail?`
          vec3 line=position;
          #ifdef USE_INSTANCING
            line=(instanceMatrix*vec4(position,1.)).xyz;
          #endif
          coords=vec2(line.z,line.y+line.x);
          `:`
          coords=vec2(pLocal.z+pLocal.x*.81,pLocal.y+.31*pLocal.x-.08*pLocal.z);
          ${mode==='stock'||mode==='chrome'?`
            float grey=max(max(color.r,color.g),color.b)-min(min(color.r,color.g),color.b);
            if(grey>.174||color.g<${mode==='chrome'?'.19':'.038'}||color.g>.895)style=0.;
          `:''}
          ${mode==='train'?'coords=vec2(position.z+.67*position.x,position.y+.19*position.x);':''}
          `}
          finishP=vec4(coords,edge,style);
        }
      `);
      s.fragmentShader=decl+'uniform vec2 finishSun; uniform sampler2D steelGrain,woodGrain;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
        {
          float proximity=1.-smoothstep(${truss?'20.,72.':'8.,35.'},finishLight.z);
          float style=finishP.w;
          ${mode==='train'?`
          float tintRange=max(max(diffuseColor.r,diffuseColor.b),diffuseColor.g)-min(min(diffuseColor.r,diffuseColor.b),diffuseColor.g);
          if(tintRange>.19||diffuseColor.g<.13||diffuseColor.g>.91)style=0.;`:''}
          if(proximity>.001&&style>.5){
            vec2 grainUV=finishP.xy;
            float lip=${lath?'smoothstep(.42,.5,abs(fract(grainUV.y*5.)-.5))':box?'smoothstep(.375,.497,abs(finishP.z))':'0.'};
            float skyBand=finishLight.x;
            float grazing=clamp(finishLight.y,0.,1.);
            float energy=finishSun.x;
            vec3 original=gl_FragColor.rgb;
            vec3 result=original;
            ${board?`
            if(style>1.5&&style<2.5){
              vec3 cut=texture2D(woodGrain,grainUV*vec2(.84,2.94)).rgb;
              float wear=smoothstep(.32,.8,cut.g+.246*lip);
              float lightwood=clamp(cut.r*1.74+.03,.14,1.65);
              result*=mix(vec3(.93,.84,.78),vec3(1.18,1.25,1.31),wear)*lightwood;
              // Wear cuts into the finish, showing pale fibres along edges.
              result+=vec3(.058,.043,.024)*energy*smoothstep(.49,.78,cut.g)*(.46+.54*lip);
              result+=energy*vec3(.097,.061,.03)*wear*(.21+lip)*(.32+cut.r);
              float wax=1.-smoothstep(.01,.44,abs(skyBand-.18+(cut.b-.5)*.52));
              result+=vec3(.047,.041,.032)*energy*wax*(.11+.89*wear)*(.29+.71*grazing);
            }`:''}
            ${woodOnly?'':`
            if(style<1.5||style>2.5){
              vec3 finish=texture2D(steelGrain,grainUV*vec2(1.24,3.8)).rgb;
              float painted=step(2.5,style);
              float brushed=finish.r-.5,weather=finish.g-.5;
              float scratch=1.-smoothstep(.038,.21,finish.b);
              float chip=smoothstep(.198,.428,weather+.185*lip+.26*scratch)*painted;
              ${mode==='interior'?'chip=0.;brushed*=.52;weather*=.37;scratch*=.48;':''}
              float silver=brushed*${mode==='chrome'?'.29':'.61'}+weather*(.37+.49*painted);
              float gleam=skyBand+.16*brushed+.063*weather;
              float line=1.-smoothstep(.006,.157,abs(gleam-.215));
              float sky=smoothstep(-.06,.27,gleam);
              float sheen=(.042*sky+.155*line+.084*grazing*grazing+.047*scratch)*(.68+finish.r);
              result*=.92+silver+.15*sky+.18*lip-.13*painted;
              result=mix(result,energy*vec3(.235,.086,.031)*(.5+finish.g),chip*.86);
              result+=vec3(.69,.845,1.)*energy*(sheen*(1.-.58*painted)+lip*(.064+.144*scratch))*(1.-.69*chip);
              ${truss||mode==='road'||mode==='box'?`
                result+=energy*finishSun.y*(line*vec3(.095,.115,.135)+.02*sky);
                result*=1.-.17*finishSun.y;
              `:''}
            }`}
            gl_FragColor.rgb=mix(original,result,proximity);
          }
        }
        #include <tonemapping_fragment>
      `);
    });
  }
  // Rolled wide-flange section, local +Y runs along each member.
  function girder(){
    const g=new THREE.BufferGeometry(),p=[],idx=[];
    const profile=[[-.5,-.5],[.5,-.5],[.5,-.393],[.071,-.393],[.071,.393],[.5,.393],
      [.5,.5],[-.5,.5],[-.5,.393],[-.071,.393],[-.071,-.393],[-.5,-.393]];
    for(let i=0;i<profile.length;i++){
      const [x,z]=profile[i],[X,Z]=profile[(i+1)%profile.length],k=p.length/3;
      p.push(x,-.5,z,x,.5,z,X,.5,Z,X,-.5,Z);idx.push(k,k+1,k+2,k,k+2,k+3);
    }
    for(const side of [-1,1])for(const [x,z,Z] of [[.5,-.5,-.393],[.071,-.393,.393],[.5,.393,.5]]){
      const y=side*.5,k=p.length/3;
      p.push(-x,y,z,-x,y,Z,x,y,Z,x,y,z);
      if(side===1)idx.push(k,k+1,k+2,k,k+2,k+3);
      else idx.push(k,k+2,k+1,k,k+3,k+2);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
    return g;
  }
  return {extend,surface,tick,girder,fabric,light};
})();
