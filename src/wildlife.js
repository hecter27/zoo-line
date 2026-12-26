// Local game texture library. All geometry is usable while the images stream.
const SURFACES=(()=>{
  const loader=new THREE.TextureLoader(),tex={};
  for(const key of ['coats','fauna','portraits','neighbours','interiors','streets','shopfronts','gray_rocks','rough_concrete','gravel_stones','asphalt_02','concrete_pavement_02','grass_ground','worn_concrete_floor']){
    const t=loader.load('assets/detail/'+key+'.webp?v=3.4');
    t.encoding=THREE.sRGBEncoding;
    const atlas=['coats','fauna','portraits','neighbours','interiors','streets','shopfronts'].includes(key);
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
    deer:[10,257,65,419,127,197,97,347,.66,0xac794d,0xe7cfae],
    horse:[11,257,15,491,115,158,112,397,.68,0x965431,0x65402d],
    zebra:[12,259,6,506,193,147,155,411,.77,0xcfc7af,0x473f39],
    giraffe:[13,255,4,479,184,135,165,320,.7,0xb9834f,0xe7c189],
    kangaroo:[14,256,8,466,213,156,134,335,.58,0xac6840,0xe7c59b],
    elephant:[15,258,4,504,241,202,178,370,.16,0x867d75,0x97887c],
    hippo:[16,255,7,498,254,105,170,251,.64,0x826254,0xa57c6f],
    penguin:[17,258,4,466,242,177,148,300,.29,0x1f1e23,0xeeeae4],
    redpanda:[18,265,5,480,250,244,94,354,.43,0xac4e1f,0xffefdf],
    raccoon:[19,257,6,468,244,237,101,379,.55,0x7c7468,0xded6c2],
    koala:[20,262,8,496,241,237,123,320,.31,0x91888a,0xe9dacd],
    otter:[21,262,5,474,248,175,126,266,.45,0x6d4935,0xdcc6ac],
    snowcat:[22,261,5,492,248,181,124,350,.445,0xb1a491,0xfaf2e9],
    hamster:[23,263,16,474,239,184,103,308,.185,0xc48249,0xffe8cd]
  };
  // Directional coat grain in model space. No per-frame allocation or shell layers.
  const nap=ctex(256,256,(g,w,h)=>{
    g.fillStyle='#cdcdcd';g.fillRect(0,0,w,h);
    for(let i=0;i<12700;i++){
      const x=Math.random()*w,y=Math.random()*h,a=Math.round(Math.random()*127+128);
      g.strokeStyle='rgba('+a+','+a+','+a+',.62)';g.lineWidth=.5+Math.random()*.8;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(.13*x+.04*y)*1.3,y+2+Math.random()*8);g.stroke();
    }
  },true,true);
  const cache=new Map(),sunlight={value:1};
  const material=new THREE.MeshStandardMaterial({map:SURFACES.coats,roughness:.93,morphTargets:true,vertexColors:true,side:THREE.DoubleSide,envMapIntensity:.16});
  material.onBeforeCompile=s=>{
    s.uniforms.naturalLight=sunlight;s.uniforms.nap={value:nap};
    s.vertexShader='attribute vec2 portraitData; varying vec2 hairMask; varying vec3 furCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhairMask=portraitData;furCoord=position;');
    s.fragmentShader='varying vec2 hairMask; varying vec3 furCoord; uniform float naturalLight; uniform sampler2D nap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 fleece=vec2(furCoord.x+furCoord.z*.7,furCoord.y+.22*abs(furCoord.x));
      float grain=texture2D(nap,fleece*1.49).r;
      float tufts=texture2D(nap,fleece*.64).r;
      vec3 guardCoat=vColor.rgb*clamp(.99+1.32*(grain-.76)+.81*(tufts-.76),.54,1.45);
      diffuseColor.rgb=mix(guardCoat,diffuseColor.rgb,hairMask.x);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.97,.69,hairMask.y);
    `).replace('#include <tonemapping_fragment>',`
      float nv=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
      float furEdge=pow(1.-nv,3.)*(1.-hairMask.y);
      vec3 baseCoat=diffuseColor.rgb;
      gl_FragColor.rgb=gl_FragColor.rgb*.54+naturalLight*(baseCoat*.25+vec3(1.,.62,.25)*furEdge*.32);
      #include <tonemapping_fragment>
    `);
  };
  const large=material.clone();
  large.map=SURFACES.fauna;large.onBeforeCompile=material.onBeforeCompile;
  const extra=material.clone();
  extra.map=SURFACES.portraits;extra.onBeforeCompile=material.onBeforeCompile;
  const residents=material.clone();
  residents.map=SURFACES.neighbours;residents.onBeforeCompile=material.onBeforeCompile;
  function sculpt(kind,hero){
    const [tile,mid,top,chin,wide,eye,sep,snout,reach,rust,cream]=data[kind];
    const cell=tile%6, narrow=kind==='horse'||kind==='deer'||tile===12||tile===13;
    const P=[],UV=[],I=[],coat=[],mask=[],target=[];
    const c1=C(rust),c2=C(cream),earC=C(kind==='cat'?0xcd9380:0x6a3926);
    const seg=hero?88:Q_LOW?32:46,rows=hero?62:Q_LOW?22:32;
    function v(x,y,z,px,py,c,a,gloss=0,blinkY=y){
      P.push(x,y,z);UV.push(((cell%3)*512+clamp(px,5,506))/1536,1-(Math.floor(cell/3)*512+clamp(py,5,506))/1024);
      coat.push(c.r,c.g,c.b);mask.push(a,gloss);target.push(x,blinkY,z-.06*Math.abs(y-blinkY));
    }
    function grid(nx,ny,fn){
      const off=P.length/3;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        fn(i/nx,j/ny);
        if(j&&i){const n=off+j*(nx+1)+i;I.push(n-nx-2,n-1,n,n-nx-2,n,n-nx-1);}
      }
    }
    function point(u,t){
      const a=(u-.5)*Math.PI*2,sy=Math.cos(t*Math.PI),front=Math.cos(a);
      const w=Math.pow(Math.sin(t*Math.PI),narrow?.6:tile===16?.53:.87)*
        (1+(tile===13?.39:tile===12?.09:narrow?.35:tile===16?-.21:-.09)*sy+(kind==='rabbit'?.11:0));
      const y=.86*sy,x=Math.sin(a)*w;
      const py=(chin+top)*.5-sy*(chin-top)*.5;
      const width=tile===13?wide*(1-.24*smooth((py-145)/155)):wide;
      const px=mid+x*width+(snout>300&&kind==='shiba'?10*smooth((py-212)/85):0);
      const dx=Math.abs(px-mid),dy=py-eye;
      const lid=Math.exp(-((dx-sep)**2/1350+dy*dy/910));
      const nose=Math.exp(-((dx/54)**2+((py-snout)/50)**2));
      const muzzle=Math.exp(-1.06*((x/(tile===16?.86:kind==='fox'?.40:.49))**2+((py-snout-18)/(tile===16?187:106))**2)**1.42);
      const forehead=(py-eye+13)/70;
      let z=front*w*.828;
      if(front>0){
        z+=smooth(front*1.52)*(reach*muzzle+.085*nose+.042*lid+.064*Math.exp(-forehead*forehead));
      }
      return {x,y,z,px,py,dy,dx,front,lid,nose};
    }
    grid(seg,rows,(u,t)=>{
      const p=point(u,t),{x,y,z,px,py,dy,dx,front,lid,nose}=p;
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
      v(x,y,z,px,py,c,cover,smooth(Math.max(lid,nose*.81)),y+dy*1.67/(chin-top)*close);
    });
    // Separate cupped pinnae. The front has a raised pale rim, the reverse
    // shares the guard coat and the dimensions follow the species.
    for(const side of [-1,1]){
      if(tile===17||tile===15)continue;
      const floppy=kind==='dog',long=kind==='rabbit'||kind==='kangaroo',cat=kind==='cat';
      const round=(tile>=6&&tile<=9)||tile===16||tile>=20, deer=kind==='deer'||tile===13;
      const len=tile===21?.27:tile===20?.66:tile===23?.48:tile===18?.72:tile===14?.89:tile===16?.45:round?.52:deer?.37:narrow?.51:floppy?1.32:kind==='rabbit'?1.63:long?1.23:cat?.63:hero?.94:.68;
      grid(hero?22:13,hero?18:11,(u,t)=>{
        const a=u*Math.PI*2,xx=Math.sin(a),front=Math.cos(a);
        const baseRound=hero?smooth((t+.07)*5.):1;
        const r=tile===16?.155*Math.sin(Math.PI*t)**.5:round?(tile===20?.388:tile===21?.155:.262)*Math.sin(Math.PI*t)**.55:narrow?.19*Math.sin(Math.PI*t)**.6:floppy?.24*(.36+Math.sin(Math.PI*t)**.68):long?.18*Math.sin(Math.PI*t)**.65:.32*(1-t)**.61*baseRound;
        const x=side*((floppy?.77:long?.32:hero?.73:.63)+t*(round?.11:deer?.77:long?.29:hero?.294:.23))+r*xx;
        const y=(floppy?.55:narrow?.57:round?.455:.39)+t*len*(floppy?-1:1);
        const z=.025+(floppy?.16:hero?.068:0)-.122*t+front*r*.60-.118*Math.max(0,front)**3*Math.sin(t*Math.PI);
        const inner=smooth((front-.42)*3)*smooth(t*6)*smooth((1-t)*7);
        const c=(kind==='panda'?C(0x191719):tile===18?C(0xffe6c1):c1.clone()).lerp(earC,floppy?0:inner*.84).multiplyScalar(1+.24*Math.cos(6*a));
        const px=floppy?32+xx*24:kind==='shiba'?67+xx*51:48+xx*24;
        v(x,y,z,px,floppy?73+341*t:136-t*129,c,floppy?.61:kind==='shiba'?inner*.91:0);
      });
    }
    // Anatomical extensions share the head's vertex buffer, UVs and pivot.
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
    if(!hero){
      // Soft guard hairs wrap around the back of the skull. The short
      // whiskers use the muzzle surface as their root and follow head turns.
      let seed=29+tile;const r=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let j=0;j<(Q_LOW?129:311);j++){
        const p=point(r()<.5?r()*.287:.713+r()*.287,.17+.657*r());
        const c=c1.clone().multiplyScalar(.62+.57*r()),n=P.length/3;
        const f=tile===20?.084:.022+.037*r();
        v(p.x,p.y,p.z,0,0,c,0);v(p.x+.013,p.y+.018,p.z+.007,0,0,c,0);
        v(p.x*(1+f),p.y-.018-r()*.035,p.z*(1+f),0,0,c,0);I.push(n,n+1,n+2);
      }
      if(![10,11,12,13,15,16,17,20].includes(tile))for(const sd of [-1,1])for(let j=0;j<7;j++){
        const p=point(.5+sd*(.047+.014*r()),Math.acos(clamp((chin+top-2*(snout+14+r()*27))/(chin-top),-.94,.94))/Math.PI);
        const c=C(j%3?0xe1cdb8:0x715741),n=P.length/3,len=.57+.14*r();
        for(let k=0;k<=4;k++){
          const u=k/4,x=p.x+sd*u*len,y=p.y+(j-3)*u*.052-.106*u*u,z=p.z+u*.088-u*u*.158;
          v(x,y,z,0,0,c,0);v(x,y+.009*(1-u),z,0,0,c,0);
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
    for(const [key,buf,size] of [['position',P,3],['uv',UV,2],['color',coat,3],['portraitData',mask,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(buf,size));
    g.setIndex(I);g.computeVertexNormals();
    // UV seams share a normal so a vertical crease never splits the nape.
    const normal=g.attributes.normal;
    for(let j=0;j<=rows;j++){
      const a=j*(seg+1),b=a+seg;
      const n=new THREE.Vector3().fromBufferAttribute(normal,a).add(new THREE.Vector3().fromBufferAttribute(normal,b)).normalize();
      for(const i of [a,b])normal.setXYZ(i,n.x,n.y,n.z);
    }
    for(let i=0;i<=seg;i++){normal.setXYZ(i,0,1,0);normal.setXYZ(rows*(seg+1)+i,0,-1,0);}
    g.morphAttributes.position=[new THREE.Float32BufferAttribute(target,3)];
    const m=new THREE.Mesh(g,tile>=18?residents:tile>=12?extra:tile>=6?large:material);m.castShadow=true;m.receiveShadow=true;m.name='liveFace';
    return m;
  }
  function head(kind,hero=false){
    const key=kind+(hero?'Hero':'');
    if(!cache.has(key))cache.set(key,sculpt(kind,hero));
    return cache.get(key).clone();
  }
  return {head,data,sunlight,nap};
})();
