// Finish tags travel with each merged panel. Keep the rest-space weave on
// the material as sleeves bend, knees flex and luggage swings on its handle.
const TAILOR=(()=>{
  const cotton=1,wool=2,silk=3,denim=4,canvas=5,leather=6,nylon=7,brass=8,knit=9;
  function mark(geo,ids){
    geo.setAttribute('swatch',new THREE.Uint8BufferAttribute(ids,1));
  }
  function palette(geo,base,byColor){
    const colors=geo.attributes.color,ids=new Uint8Array(colors.count);
    const lookup=new Map();
    // Use gamma-encoded keys. Quantizing linear colours to bytes conflates navy cloth and shoes.
    const channel=x=>Math.round(255*Math.sqrt(x));
    const key=c=>(channel(c.r)<<16)|(channel(c.g)<<8)|channel(c.b);
    for(const [hex,kind] of byColor)lookup.set(key(C(hex)),kind);
    const col=new THREE.Color();
    for(let i=0;i<ids.length;i++){
      col.fromBufferAttribute(colors,i);
      ids[i]=lookup.get(key(col))??base;
    }
    mark(geo,ids);return geo;
  }
  function dress(mat,atlas=false){
    return FINISH.extend(mat,'cloth'+atlas,s=>{
      s.uniforms.tailoring=FINISH.fabric;s.uniforms.shopLight=FINISH.light;
      const decl='varying vec3 weaveP;\n';
      s.vertexShader='attribute float swatch;\n'+decl+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        weaveP=vec3(position.x+.73*position.z,position.y+.251*position.z,swatch);
        #ifdef REST_SLEEVE
          weaveP.xy=uv;
        #endif
      `);
      s.fragmentShader=decl+'uniform sampler2D tailoring; uniform vec2 shopLight;\n'+s.fragmentShader;
      if(atlas){
        s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
          vec4 plain=diffuseColor;
          #include <map_fragment>
          if(vUv.y<.16)diffuseColor=plain;
        `);
      }
      s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        float kind=floor(weaveP.z+.5);
        float detail=1.-smoothstep(1.,5.4,vViewPosition.z);
        float nap=.0,polish=.0,grain=.0;
        bool clasp=kind==8.;
        if(kind>0.&&detail>.001){
          vec2 local=weaveP.xy;
          vec2 grid=local*(kind==5.?3.38:kind==9.?2.3:kind==6.?5.78:3.51);
          vec3 threads=texture2D(tailoring,grid).rgb-.5;
          if(kind==1.){
            grain=threads.g*.63;
            nap=.28;
          }else if(kind==2.){
            // Worsted has a broken, directional twill, with sparse pills.
            grain=threads.r*1.17+.22*threads.b;
            nap=.62;
          }else if(kind==3.){
            float rib=sin((local.y-.48*local.x)*650.);
            grain=.44*threads.r+.117*rib;
            polish=.66;
          }else if(kind==4.){
            grain=.92*threads.r+.44*threads.g;
            diffuseColor.rgb+=detail*vec3(.029,.033,.038)*smoothstep(.13,.42,threads.r);
            nap=.45;
          }else if(kind==5.){
            grain=.94*threads.g+.26*threads.r;
            nap=.54;
          }else if(kind==6.){
            // Tumbled hide, burnished ridges and darker pores.
            grain=1.63*threads.b+.075*threads.r;
            polish=clamp(.63+threads.b*2.6,.15,1.);
            diffuseColor.rgb+=detail*vec3(.043,.027,.014)*smoothstep(.05,.26,threads.b);
          }else if(kind==7.){
            vec2 rib=abs(fract(local*105.)-.5);
            grain=threads.g*.38+.226*smoothstep(.36,.49,max(rib.x,rib.y));
            polish=.52;
          }else if(clasp){
            grain=threads.r*.42;
            polish=1.;
          }else{
            grain=threads.r*.82+.245*sin(local.x*514.+.37*sin(local.y*387.));
            nap=.93;
          }
          diffuseColor.rgb*=clamp(1.+detail*grain,.27,1.88);
          roughnessFactor=mix(.89,.35,polish);
        }
      `).replace('#include <tonemapping_fragment>',`
        if(detail>.001&&kind>0.){
          vec3 view=normalize(vViewPosition);
          float rim=1.-clamp(abs(dot(normal,view)),0.,1.);
          float skyY=inverseTransformDirection(reflect(-view,normal),viewMatrix).y;
          float strip=1.-smoothstep(.01,.26,abs(skyY-.23+.23*grain));
          vec3 bloom=vec3(.069,.071,.086)*nap*(rim*rim+.105);
          vec3 highlight=clasp?vec3(.53,.31,.085):vec3(.115,.109,.095);
          gl_FragColor.rgb+=detail*shopLight.x*(bloom+highlight*polish*(.82*strip+.36*rim+.15));
        }
        #include <tonemapping_fragment>
      `);
    });
  }
  function material(map=null,morph=false){
    return dress(new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.87,
      side:THREE.DoubleSide,envMapIntensity:.32,morphTargets:morph}),!!map);
  }
  return {cotton,wool,silk,denim,canvas,leather,nylon,brass,knit,mark,palette,dress,material};
})();
