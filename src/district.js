// Four street elevations share one texture. Mask only glazed areas for dusk.
// Texture coordinates are in bottom-left WebGL space, canvas starts at the top.
const SHOP_GARDEN=(()=>{
  const lights=ctex(512,512,(g,w,h)=>{
    g.fillStyle='#000';g.fillRect(0,0,w,h);
    function windowPane(x,y,w,h,n,colour){
      for(let i=0;i<n;i++){
        g.fillStyle=i%3===2?'#ad7145':colour||'#f9cf86';
        g.fillRect(x+i*w/n,y,w/n-2,h);
        g.fillStyle='#34291c';g.fillRect(x+i*w/n,y+h*.67,w/n,1);
      }
    }
    windowPane(34,28,156,58,6);windowPane(49,145,101,73,4);
    windowPane(298,32,115,56,6);windowPane(270,136,123,57,18);
    windowPane(412,188,59,45,6);windowPane(34,276,66,34,2);windowPane(153,276,65,34,2);
    windowPane(26,393,167,72,6,'#ffd17f');
    for(let i=0;i<4;i++)for(const x of [302,392])windowPane(x,283+67*i,67,27,3);
  });
  function elevation(mat,apartments){
    mat.map=SURFACES.streets;mat.emissiveMap=lights;
    mat.customProgramCacheKey=()=>'facade31'+apartments;
    mat.onBeforeCompile=s=>{
      const header='varying vec2 originUV;varying float lampSeed;\n';
      s.vertexShader=header+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        lampSeed=fract(dot(instanceMatrix[3].xz,vec2(.134,.372)));
        originUV=${apartments?'vec2(1.,0.)':'lampSeed<.46?vec2(0.,1.):lampSeed<.77?vec2(1.,1.):vec2(0.,0.)'};
      `);
      s.fragmentShader=header+s.fragmentShader.replace('#include <map_fragment>',`
        vec2 local=${apartments?'fract(vUv)':'clamp(vUv,0.,1.)'};
        vec2 stAtlas=(originUV+.012+local*.976)*.5;
        diffuseColor*=mapTexelToLinear(texture2D(map,stAtlas));
        float awning=1.-smoothstep(.0,.10,1.-local.y);
        diffuseColor.rgb*=1.-.31*awning;
      `).replace('#include <emissivemap_fragment>',`
        float room=fract(lampSeed+dot(floor(vUv*vec2(3.,${apartments?'4.':'2.'})),vec2(.461,.731)));
        totalEmissiveRadiance*=emissiveMapTexelToLinear(texture2D(emissiveMap,stAtlas)).rgb;
        totalEmissiveRadiance*=.012+.89*smoothstep(.33,.89,room);
      `);
    };
  }
  elevation(houseMat,false);elevation(bldMats[1],true);
  const items=[],foliage=[],shops=[];
  function part(b,x,y,z,w,h,d,color,tilt=0,queue=items){
    queue.push([b.s,b.lat,0,b.rot,-b.side*(b.hw+x),y,z,w,h,d,0,b.side*tilt,color]);
  }
  const open=b=>b.front&&!THEME.zoneAt(b.s)&&!inSea(b.s)&&!inRiver(b.s)&&!nearXing(b.s);
  // Paved setbacks bridge the curb and the buildings on both sides.
  // All plots share one draw and reuse the pavement map from the track.
  const lots=[];
  for(let s=-50;s<ROUTE_END+80;s+=12){
    if(THEME.zoneAt(s)||inSea(s)||inRiver(s))continue;
    for(const side of [-1,1])lots.push([s,side]);
  }
  const slab=new THREE.PlaneGeometry(18,12.85,6,1).rotateX(-Math.PI/2);
  const colors=[],uv=slab.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const a=[.88,.74,.37,.43,.57,.52,.58][i%7];
    colors.push(a,a,a);uv.setXY(i,uv.getX(i)*8,uv.getY(i)*6);
  }
  slab.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const lotsMesh=IM(slab,lam(0xbab5ac,{map:SURFACES.concrete_pavement_02,vertexColors:true}),lots.length,false,true);
  lots.forEach(([s,side],i)=>place(lotsMesh,i,s,side<0?-29.87:39.87,.058+.003*(i%4),1,1,1,side<0?Math.PI:0));
  lotsMesh.userData.range=Q_LOW?194:330;
  for(const list of housePlan)for(const b of list){
    if(!open(b))continue;
    const v=P(b.s,b.lat,0),seed=v.x*.134+v.z*.372,k=seed-Math.floor(seed);
    const h=b.h,d=b.dd;
    part(b,.034,h*.5,d*.47,.097,h,.095,0x574f43);
    part(b,.18,h-.19,0,.6,.12,d+.76,0x372f2c);
    part(b,.067,.23,0,.17,.45,d,0x746e63);
    if(k<.46){
      part(b,.376,h*.596,-.06*d,.94,.143,d*.72,0xa39a89);
      for(const f of [-.41,-.24,-.06,.115,.29])part(b,.82,h*.596+.49,d*f,.057,.98,.062,0x453f35);
      part(b,.82,h*.596+.97,-.06*d,.09,.063,.71*d,0x4e4740);
      part(b,.24,.78,.302*d,.46,.61,.86,0xc8c4b1);
    }else if(k<.77){
      part(b,.52,h*.543,0,1.18,.13,d+.36,0x494440,.23);
      part(b,1.06,h*.507,0,.08,.12,d+.43,0x262526);
      part(b,.46,h*.43,.393*d,.35,.61,.32,0xe3a466);
      for(const f of [-.46,.08,.46])part(b,.25,h*.25,f*d,.14,h*.5,.15,0x533125);
    }else{
      part(b,.57,h*.54,0,1.32,.086,d*.9,0x2f6757,.20);
      part(b,1.17,h*.506,0,.056,.19,d*.9,0xd8d2b8);
      for(const f of [-.41,.39]){
        part(b,.62,.36,f*d,.45,.7,1.18,0xa45b38);
        part(b,.62,.689,f*d,.478,.061,1.21,0xc8825c);
        part(b,.62,.722,f*d,.387,.009,1.111,0x503828);
        part(b,.62,.79,f*d,.38,.37,.86,0x506032,0,foliage);
        part(b,.77,1.03,f*d,.22,.21,.55,f<0?0xb54b44:0xe3ab57,0,foliage);
      }
    }
  }
  for(const [i,list] of bldPlan.entries())for(const b of list){
    if(!open(b))continue;
    const h=BTYPES[i][1],d=b.dd;
    if(b.style===1){
      for(let y=3.18;y<h;y+=3.2){
        part(b,.38,y,0,.94,.16,d+.16,0xbdb4a3);
        part(b,.8,y+.36,0,.096,.61,d,0xb6a996);
        part(b,.8,y+.986,0,.068,.066,d,0x4c5350);
        for(const k of [-.495,-.17,.17,.495])part(b,.8,y+.784,k*d,.05,.4,.057,0x535758);
      }
      for(const side of [-1,1]){
        part(b,.952,h*.5,side*d*.447,.074,h,.082,0x938977);
        for(let y=3.4;y<h-1;y+=3.2){
          part(b,.458,y,d*.313*side,.655,.494,.934,0xe0dfcb);
          for(let j=0;j<4;j++)part(b,.805,y+.135-.09*j,d*.313*side,.065,.038,.77,0x464c4a);
        }
      }
      part(b,.42,h*.5,d*.46,.8,h,.18,0xc1b7a5);
    }else{
      part(b,.13,1.96,0,.25,3.88,d*.986,0x344443);
      for(let j=-1;j<=1;j++)part(b,.231,1.97,j*d*.325,.18,3.92,.18,0xa59e92);
      part(b,.67,3.7,0,1.53,.148,d+.18,0x635947);
      part(b,1.36,3.54,0,.14,.32,d,b.c<.4?0x765238:0x305747);
      shops.push(b);
    }
  }
  function stream(queue,geo,mat,range){
    if(!queue.length)return;
    const o=IM(geo,mat,queue.length,false,true);o.userData.range=range;
    queue.forEach((p,i)=>{const color=p.pop();placeL(o,i,...p);o.setColorAt(i,C(color));});
  }
  // Subdivide long shop rows into proper storefronts. Coordinates of each
  // storefront are in the parent building's frame, including on curves.
  const groups=Array.from({length:8},()=>[]),cloth=[0xd9cab0,0x262d47,0x678ba3,0x80333a,0x344f71,0x54604b,0x4e342c,0x2f6749];
  for(const b of shops){
    const count=Math.max(1,Math.round(b.dd/4.9)),span=b.dd/count;
    const type=Math.floor(b.c*groups.length);
    for(let j=0;j<count;j++){
      const k=(type+j)%groups.length,d=span*.971,z=(j-(count-1)/2)*span;
      groups[k].push({b,z,d});
      part(b,.27,1.78,z-d*.506,.24,3.55,.106,0x372d26);
      part(b,.72,.095,z,1.05,.19,d,0x888278);
      const awning=[2.563,2.61,2.57,2.565,2.48,2.569,2.658,2.572][k];
      part(b,.86,awning,z,1.248,.083,d-.043,cloth[k],.18);
      part(b,1.433,awning-.189,z,.071,.206,d-.034,cloth[k]);
      for(const side of [-1,1]){
        const l=z+side*(d*.5-.11);
        part(b,.64,awning-.137,l,.87,.044,.048,0x312d2b,-.382);
      }
      if(k===1){
        part(b,1.045,2.56,z+d*.365,.048,.707,.046,0x332a24);
        part(b,1.045,2.256,z+d*.365,.216,.343,.202,0xc63d27,0,foliage);
      }
      if(j===0&&k<4){
        part(b,1.102,.322,z-d*.407,.47,.592,.544,0x87543d);
        part(b,1.102,.607,z-d*.407,.502,.04,.571,0xb58560);
        part(b,1.102,.628,z-d*.407,.417,.01,.483,0x4a3828);
        part(b,1.102,.815,z-d*.407,.377,.437,.348,0x486037,0,foliage);
        part(b,1.117,1.15,z-d*.395,.228,.26,.284,0x637f3e,0,foliage);
      }
    }
  }
  // Small objects disappear before the building. Keep them in three
  // instanced streams, independent of shop count and time of day.
  const fine=[],goods=[],rims=[],flowers=[],fronds=[];
  for(let k=0;k<groups.length;k++)for(const {b,z,d} of groups[k]){
    const boxAt=(x,y,f,w,h,l,c,t=0)=>part(b,x,y,z+f*b.side,w,h,l,c,t,fine);
    const round=(x,y,f,w,h,l,c)=>part(b,x,y,z+f*b.side,w,h,l,c,0,goods);
    const rail=0x473a30,elm=0xa87146,cream=0xffeed2;
    // Rainwater leader, wall brackets and a threshold with a rubber lip.
    boxAt(.953,1.82,.471*d,.07,3.39,.071,0x726e64);
    for(const y of [.41,2.44])boxAt(.953,y,.471*d,.107,.05,.108,rail);
    boxAt(1.121,.197,0,.226,.019,1.19,0x373330);
    if(k===7||k===4){
      const fish=k===4;
      if(!fish)for(let i=-3;i<=3;i++){
        boxAt(.865,2.587,i*d/7,1.249,.087,d/14,cream,.18);
        boxAt(1.44,2.383,i*d/7,.073,.207,d/14,cream);
      }
      for(const side of [-1,1]){
        const at=side*.346*d,color=fish?(side>0?0x39618a:0xe2ddcc):elm,w=d*.236;
        boxAt(1.212,.397,at,.628,.56,w,color);
        for(let i=0;i<4;i++)boxAt(1.537,.243+.115*i,at,.03,.015,w*.964,fish?0x9faeb4:rail);
        boxAt(1.233,.683,at,.628,.037,w,0x3e3324);
        boxAt(1.558,.706,at,.047,.133,w,color);
        for(const n of [-1,1])boxAt(1.224,.725,at+n*w*.48,.672,.126,.036,color);
        if(fish){
          for(let j=-2;j<=2;j++){
            round(1.242,.761,at+j*w*.174,.242,.054,.068,j%2?0x849ea3:0xa7b3be);
            round(1.416,.773,at+j*w*.174,.053,.049,.057,0x495758);
          }
        }else{
          for(let j=0;j<3;j++)for(let i=0;i<5;i++)round(1.018+j*.193,.794-.012*j,
            at+(i-2)*w*.18+.012*(j%2),.105,.116+(side>0?.074:0),w*.096,
            (side>0?[0x779535,0xa8bd53,0x456f38]:[0xf3a121,0xfcc147,0xe3801b])[(i+j*2)%3]);
        }
        boxAt(1.55,.789,at+.14,.032,.095,.174,cream,-.23);
      }
    }else if(k===5){
      for(const side of [-1,1])for(let j=-1;j<2;j++){
        const f=side*d*(.335+.081*j),y=.64-.138*j,x=1.14+.14*j;
        boxAt(x,y*.5+.086,f,.32,y-.162,.317,j===1?0xa36442:0x817257);
        for(const ry of [.19,.246,y-.067])boxAt(x,ry,f,.33,.017,.335,0x6b5236);
        boxAt(x,y,f,.374,.066,.363,0xaa9067);
        for(let i=0;i<6;i++){
          const a=i*2.39,h=y+.225+.112*Math.sin(5*i+j);
          const u=x+.139*Math.cos(a),l=f+.144*Math.sin(a);
          part(b,u,h,z+l*b.side,.081,.227,.091,0x496532,.39*Math.cos(a),fronds);
          part(b,u,h+.179,z+l*b.side,.102,.091,.112,
            [0xf0c5c3,0xcb5481,0xf4bd42,0xffebe0][(i+1+j)%4],0,flowers);
        }
      }
    }else if(k===6){
      boxAt(1.04,2.574,0,.072,.067,d*.716,elm);
      for(let i=-2;i<=2;i++){
        const f=i*d*.126;
        boxAt(1.044,2.331,f,.037,.451,d*.119,0x262743,.055*i);
        boxAt(1.073,2.144,f,.018,.014,d*.11,0xbca887);
      }
      for(const side of [-1,1]){
        const f=side*d*.383;
        part(b,1.31,2.193,z+f,.186,.339,.186,0xc63d27,0,foliage);
        boxAt(1.31,2.656,f,.018,.32,.021,rail);
        for(const y of [1.878,2.496])boxAt(1.31,y,f,.189,.06,.191,rail);
      }
    }
    if((k===0||k===2||k===3)&&z<-.5*d&&b.c<.18&&Math.abs(b.lat)-b.hw-Math.abs(ROADS[b.side>0?1:0])>7.63){
      // A step-through bicycle parked parallel to the shop, with a
      // slanted fork, mudguards, saddle, carrier and a wire basket.
      const x=1.887,tone=k===0?0x347167:0x9e4030;
      const bar=(u,v,p,q,r,c)=>{
        part(b,x,(v+q)/2,z+(u+p)/2,r,Math.hypot(q-v,p-u),r,c,0,fine);
        fine[fine.length-1][10]=Math.atan2(p-u,q-v);
      };
      for(const f of [-.522,.522]){
        for(const [r,c] of [[.294,0x252427],[.266,0xcfc5ae]])part(b,x,.308,z+f,r,r,r,c,0,rims);
        for(let j=0;j<5;j++){
          const l=Math.cos(j*.6283)*.267,h=Math.sin(j*.6283)*.267;
          bar(f-l,.308-h,f+l,.308+h,.006,0x958d7c);
        }
      }
      bar(-.522,.308,-.163,.719,.026,tone);bar(-.522,.308,.045,.276,.024,tone);
      bar(.045,.276,-.217,.883,.04,tone);bar(.045,.276,.43,.695,.048,tone);
      bar(.522,.308,.357,1.031,.035,rail);bar(-.73,.675,-.232,.675,.019,rail);
      boxAt(x,.878,-.21*b.side,.145,.067,.219,0x42322b);
      boxAt(x,1.016,.357*b.side,.438,.041,.044,0x56534c);
      for(let j=0;j<4;j++)boxAt(x,.72+j*.061,.592*b.side,.306,.019,.278,0x564940);
      for(const n of [-1,1])boxAt(x,.81,(.592+n*.124)*b.side,.31,.214,.019,0x665e52);
    }
  }
  // Layered petals and serrated leaves with baked shading. Reuse the
  // cutouts for flower pots on both sides of the street.
  const flowerMap=ctex(256,256,(g,w,h)=>{
    g.translate(128,128);
    for(let i=0;i<61;i++){
      g.rotate(2.39996);
      const r=95-1.45*i;
      g.beginPath();g.ellipse(0,r,11+r*.212,7+r*.28,.11,0,Math.PI*2);
      const wash=g.createLinearGradient(0,r-23,0,r+24);
      wash.addColorStop(0,'#654032');wash.addColorStop(.82,'#fffbf5');wash.addColorStop(1,'#e8d8d1');
      g.fillStyle=wash;g.fill();g.strokeStyle='#ffefd8';g.lineWidth=1.4;g.stroke();
    }
  });
  // Set the front of each blossom at a slightly different angle.
  for(const q of flowers){
    const x=q[4],z=q[6],a=Math.sign(x)*(1.57+.27*Math.sin(z*53));
    q[3]+=a;q[4]=Math.cos(a)*x-Math.sin(a)*z;q[6]=Math.sin(a)*x+Math.cos(a)*z;
    q[7]*=2.57;q[8]*=2.56;q[10]=-.31;
  }
  const petals=lam(0xffffff,{map:flowerMap,alphaTest:.45,side:THREE.DoubleSide});
  stream(flowers,new THREE.PlaneGeometry(),petals,Q_LOW?51:84);
  for(const q of fronds)GROVE.pot(q);
  stream(fine,new THREE.BoxGeometry(),lam(0xffffff),Q_LOW?48:86);
  stream(goods,new THREE.SphereGeometry(1,7,5),lam(0xffffff),Q_LOW?42:75);
  stream(rims,new THREE.TorusGeometry(1,.047,5,20).rotateY(Math.PI/2),FINISH.surface(lam(0xffffff)),Q_LOW?51:84);
  // Cut out the glazed portion of each elevation. Recess the interior by
  // 46 cm and texture the jambs, sill and lintel with the adjoining trim.
  const bays=[[.093,.309,.651,.688],[.168,.239,.633,.55],
    [.394,.241,.625,.681],[.122,.277,.585,.696],
    [.329,.017,.678,.585],[.325,.105,.687,.607],[.233,.039,.76,.469],[.319,.025,.664,.577]];
  function elevationMesh(k){
    const [l,b,r,t]=bays[k],verts=[],tex=[],ix=[],inside=[];
    function quad(a,c,d,e){
      const start=verts.length/3;
      for(const [u,v,z,du=u,dv=v] of [a,c,d,e]){
        verts.push(z,v-.5,.5-u);
        tex.push(k%2*.5+.007+du*.486,(k%4<2?.5:0)+.032+dv*.463);
        inside.push(z<-.4&&u>=l&&u<=r&&v>=b&&v<=t?1:0);
      }
      ix.push(start,start+1,start+2,start,start+2,start+3);
    }
    const plane=(x,y,w,h,z)=>quad([x,y,z],[w,y,z],[w,h,z],[x,h,z]);
    plane(0,0,l,1,0);plane(r,0,1,1,0);plane(l,0,r,b,0);plane(l,t,r,1,0);
    const depth=-.456;
    for(const side of [l,r]){
      const inset=side===l?-.018:.018;
      const a=[side,b,0],c=[side,t,0],d=[side,t,depth,side+inset,t],e=[side,b,depth,side+inset,b];
      if(side===l)quad(a,c,d,e);else quad(e,d,c,a);
    }
    quad([l,b,0],[l,b,depth,l,b-.015],[r,b,depth,r,b-.015],[r,b,0]);
    quad([l,t,0],[r,t,0],[r,t,depth,r,t+.015],[l,t,depth,l,t+.015]);
    inside.fill(0);
    plane(l,b,r,t,depth);
    const o=new THREE.BufferGeometry();
    o.setIndex(ix);o.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    o.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
    o.setAttribute('room',new THREE.Float32BufferAttribute(inside,1));o.computeVertexNormals();
    return o;
  }
  for(let k=0;k<groups.length;k++){
    const rows=groups[k];if(!rows.length)continue;
    const geo=elevationMesh(k);
    const m=lam(0xffffff,{map:k<4?SURFACES.shopfronts:SURFACES.market,emissive:C(0xffdfb1),emissiveIntensity:.51,side:THREE.DoubleSide});
    const [l,b,r,t]=bays[k];
    m.customProgramCacheKey=()=>'retail33'+k;
    m.onBeforeCompile=s=>{
      s.uniforms.insideMap={value:k<4?SURFACES.interiors:SURFACES.market};
      s.uniforms.dayFactor=WILD.sunlight;
      const vary='varying vec3 glassView; varying vec2 roomUV; varying float inside;\n';
      s.vertexShader=vary+'attribute float room;\n'+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec3 eyeRay=cameraPosition-(instanceMatrix*vec4(position,1.)).xyz;
        glassView=vec3(dot(eyeRay,-normalize(instanceMatrix[2].xyz)),eyeRay.y,dot(eyeRay,instanceMatrix[0].xyz));
        roomUV=(vec2(.5-position.z,.5+position.y)-vec2(${l},${b}))/vec2(${r-l},${t-b});
        inside=room;
      `);
      s.fragmentShader=vary+'uniform sampler2D insideMap; uniform float dayFactor;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        vec3 baked=mapTexelToLinear(texture2D(map,vUv)).rgb;
        vec3 ray=normalize(glassView);
        vec2 samplePos=.19+.62*roomUV-.164*ray.xy;
        vec2 uvRoom=vec2(${k%2*.5},${k%4<2?.5:0.})+.5*clamp(samplePos,.01,.99);
        // Damp parallax at the four jambs so the painted door frame
        // stays registered as the train moves across the street.
        vec2 fade=smoothstep(vec2(.0),vec2(.24),min(roomUV,1.-roomUV));
        vec3 shelves=mapTexelToLinear(texture2D(insideMap,${k<4?'uvRoom':'vUv-.0025*ray.xy*fade.x*fade.y'})).rgb;
        float sky=pow(1.-abs(ray.z),3.);
        shelves+=vec3(.044,.067,.074)*(.104+.56*sky)*dayFactor;
        shelves*=.64+.36*smoothstep(.0,.14,min(min(roomUV.x,1.-roomUV.x),1.-roomUV.y));
        diffuseColor.rgb*=mix(baked,shelves,inside);
      `).replace('#include <emissivemap_fragment>',`
        float warmth=smoothstep(.015,.236,diffuseColor.r-.47*diffuseColor.b);
        totalEmissiveRadiance*=diffuseColor.rgb*(.16+.79*warmth+inside*(1.5-.79*dayFactor));
      `);
    };
    const retail=IM(geo,m,rows.length,false,true);retail.userData.range=Q_LOW?175:264;
    rows.forEach(({b:building,z,d},i)=>{
      const yaw=rotY(building.s)+building.rot,c=Math.cos(yaw),sn=Math.sin(yaw),x=-building.side*(building.hw+.827);
      P(building.s,building.lat,1.832,dummy.position);
      dummy.position.x+=x*c+z*sn;dummy.position.z+=-x*sn+z*c;
      dummy.rotation.set(0,yaw+(building.side>0?Math.PI:0),0);dummy.scale.set(1,3.358,d);
      dummy.updateMatrix();retail.setMatrixAt(i,dummy.matrix);
      const at=u=>z+(u-.5)*d*building.side;
      const tone=[0x374532,0x322624,0x617577,0x513329,0x435062,0x5f6650,0x4f3123,0x493228][k];
      const sill=.153+3.358*b,high=(t-b)*3.358;
      for(const u of [l,r,(r+l)/2]){
        part(building,.842,sill+.5*high,at(u),.081,high+.032,.046,tone);
      }
      part(building,.871,sill,at((l+r)/2),.218,.072,d*(r-l)+.11,tone);
      part(building,.846,sill+high,at((l+r)/2),.16,.062,d*(r-l)+.08,tone);
      for(const side of [-1,1])part(building,.553,1.84,z+side*d*.502,.592,3.368,.071,tone);
    });
  }
  MACHI.shopRows(groups,part);
  // Streets behind the first station continue beyond the public platform.
  // Instanced fronts and railings use the same range filter as the route.
  {
    const lots=IM(bldGeo(16,12.8,10),bldMats[1],12,false,true);
    const blocks=[];
    const fixed=(x,y,z,w,h,d,c)=>blocks.push([-z,x,0,0,0,y,0,w,h,d,0,0,c]);
    for(let i=0;i<12;i++){
      const x=-34+18*(i%6),z=193+Math.floor(i/6)*24+Math.sin(i*12.34)*3;
      const h=i<6?12.8:22.4;
      place(lots,i,-z,x,h/2,1,h/12.8,1);
      lots.setColorAt(i,C([0xf9e9cd,0xc6ced1,0xe3d8c6,0xead1b8][i%4]));
      fixed(x,h+.14,z,16.32,.29,10.25,0x817768);
      fixed(x-4,h+.77,z,2.71,1.33,2.3,0xd7cec4);
      for(let f=1;f<5;f++)fixed(x,h*f/4-.16,z-5.22,16,.134,.657,0xa19887);
    }
    for(let i=0;i<19;i++)GROVE.tree(-182-Math.cos(i*5.6)*1.13,-19+3.46*i,6.5+Math.sin(i*1.71)*.92,5.8);
    fixed(2,.61,178,56,1.22,.32,0x79776c);
    fixed(10.53,3.8,180,.212,7.6,.212,0x534c47);
    for(let j=0;j<4;j++){
      fixed(10.53,6.15+.21*j,180,.105,.067,1.5,0x5b5147);
      fixed(8,6.15+.21*j,180,78,.021,.025,0x403831);
    }
    const z=PLAT_BACK-.24;
    for(let j=0;j<=36;j++)fixed(-7.98+j*.17,PLAT_Y+.613,z,j%6?.021:.058,1.19,.052,0x455356);
    for(const y of [.125,1.16,1.21])fixed(-4.917,PLAT_Y+y,z,6.16,.06,.08,y>1.2?0xbbbdad:0x374643);
    const notice=ctex(512,160,g=>{
      g.fillStyle='#f3ede2';g.fillRect(0,0,512,160);g.fillStyle='#ae3325';g.fillRect(6,6,500,86);
      g.textAlign='center';g.fillStyle='#fff9ea';g.font='bold 58px '+FONT_JP;g.fillText('立入禁止',256,68);
      g.fillStyle='#182626';g.font='bold 31px sans-serif';g.fillText('STAFF ONLY',256,137);
    });
    const plate=add(new THREE.Mesh(new THREE.PlaneGeometry(1.27,.397),lam(0xffffff,{map:notice})));
    plate.position.set(-3.982,PLAT_Y+.832,z-.067);plate.rotation.y=Math.PI;
    stream(blocks,new THREE.BoxGeometry(),lam(0xffffff),112);

  }
  // Bus shelters along the service road. Route boards stand perpendicular
  // to the pavement so the station remains readable from the train.
  const stops=[];
  for(const [i,st] of STATIONS.entries()){
    const s=st.s+32.6;
    if(THEME.zoneAt(s)||inSea(s))continue;
    const b={s,lat:ROADS[1]+5.72,side:1,hw:0,rot:0};
    for(const z of [-2.28,2.28]){
      part(b,.07,1.45,z,.087,2.84,.094,0x253938);
      part(b,.72,2.754,z,1.48,.066,.09,0x283433);
      part(b,.73,2.55,z,1.47,.061,.066,0x46544f,-.273);
    }
    part(b,.723,2.856,0,1.86,.1,4.94,0x889492,.04);
    part(b,1.62,2.798,0,.083,.196,4.966,0x155c52);
    part(b,.11,.676,0,.08,1.08,4.53,0x627a77);
    for(const y of [1.21,2.136])part(b,.129,y,0,.088,.065,4.54,0x273e40);
    for(const z of [-1.5,1.5])part(b,.13,1.522,z,.071,2.45,.063,0x273e40);
    part(b,.153,1.683,-1.86,.083,1.14,.713,0x283d41);
    part(b,.202,1.683,-1.86,.012,1.068,.653,0xece6cb);
    part(b,.213,2.11,-1.86,.015,.145,.612,0x188077);
    for(let j=0;j<10;j++)part(b,.213,1.26+.074*j,-1.86,.016,.021,j%3?.56:.399,j%3?0x394d53:0xb55632);
    for(const y of [.78,.89,1])part(b,.281,y,0,.083,.088,2.9,0x72482b);
    for(const z of [-1.23,1.23])part(b,.439,.329,z,.31,.59,.067,0x333939);
    part(b,.45,.635,0,.54,.089,2.89,0x855c3c);
    stops.push({b,i});
  }
  const boardTex=ctex(512,1024,g=>{
    for(const [i,st] of STATIONS.entries()){
      g.save();g.translate(0,102*i);
      g.fillStyle='#f4eed8';g.fillRect(0,0,512,102);
      g.fillStyle='#087664';g.fillRect(0,0,102,102);
      g.fillStyle='#ffffea';g.font='bold 49px sans-serif';g.fillText('12',23,70);
      g.fillStyle='#152c2f';g.font='bold 47px '+FONT_JP;g.fillText(st.name+'駅前',122,55);
      g.font='24px sans-serif';g.fillText(st.rom.toUpperCase()+'  STATION',126,86);
      g.restore();
    }
  });
  const boardMat=new THREE.MeshBasicMaterial({map:boardTex});
  boardMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vUv.y=1.-(floor(instanceColor.r*10.+.5)*102.+4.+(1.-uv.y)*94.)/1024.;
  `).replace('#include <color_vertex>', '#include <color_vertex>\nvColor=vec3(1.);');};
  const boards=IM(new THREE.PlaneGeometry(2.37,.463).rotateY(-Math.PI/2),boardMat,stops.length,false,false);
  stops.forEach(({b,i},j)=>{place(boards,j,b.s,b.lat-1.68,2.6);boards.setColorAt(j,new THREE.Color(i/10,1,1));});
  const signs=FINISH.surface(lam(0xffffff),'mixed',[0x442817],[0x34454a,0x604837,0x454033,0x2c3939]);
  stream(items,new THREE.BoxGeometry(),signs,Q_LOW?135:220);
  const lanterns=[];
  for(const a of foliage){
    if(a[12]===0xc63d27)lanterns.push(a);
    else GROVE.pot(a);
  }
  const ricePaper=ctex(256,256,(g,w,h)=>{
    g.fillStyle='#ffede2';g.fillRect(0,0,w,h);
    for(let j=2;j<h;j+=7){
      g.fillStyle='#693b34';g.fillRect(0,j,w,2);
      g.fillStyle='#ffffff';g.fillRect(0,j+2,w,1);
    }
    for(let j=0;j<4;j++){
      g.fillStyle='#371f17';g.font='bold 39px '+FONT_JP;g.textAlign='center';
      g.fillText('味',32+j*64,142,45);
    }
  });
  const paper=lam(0xffffff,{map:ricePaper,emissiveMap:ricePaper,emissive:C(0xa33a13)});
  stream(lanterns,new THREE.SphereGeometry(1,12,9),paper,96);
  return {paper,petals};
})();

// One baked city bus body plus batched spinning wheels and destination signs.
// Local origin matches the existing route bus centre, 1.70 m above ground.
const MOTOR=(()=>{
  const bus=new THREE.Group();
  function panel(c,x,y,z,w,h,d){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(c));
    m.position.set(x,y-1.7,z);bus.add(m);return m;
  }
  const black=0x1c2528,cream=0xe9e5d8,green=0x076054;
  panel(0x222221,0,.43,0,1.95,.36,10.5);
  panel(cream,0,1.68,0,2.4,2.67,10.9);
  panel(green,0,.92,0,2.41,.32,10.94);
  panel(0xd29737,0,1.165,0,2.418,.066,10.96);
  panel(black,0,2.022,0,2.426,1.408,10.965);
  panel(0xbdbdb8,0,3.053,0,2.32,.146,10.69);
  panel(cream,0,3.21,.3,1.57,.244,3.4);
  for(const sign of [-1,1]){
    for(let i=0;i<9;i++){
      const z=i*1.175-4.7;
      if(sign<0&&(i===0||i===5)){
        panel(black,sign*1.234,1.47,z,.046,2.28,1.1);
        // Lit vestibule, step and grab poles behind the movable leaves.
        panel(0x52453b,-1.259,1.55,z,.024,1.995,.955);
        panel(0xdce1cb,-1.278,2.482,z,.02,.053,.856);
        for(const f of [-1,1]){
          panel(0xf9ae3d,-1.277,1.53,z+.379*f,.024,1.728,.024);
        }
        panel(0x1c2427,-1.282,.61,z,.018,.024,.913);
        panel(0xf1b746,sign*1.262,.39,z,.05,.074,1.06);
      }else{
        panel(0x314249,sign*1.222,2,z,.022,1.19,1.098);
        panel(0x596f78,sign*1.235,2.298,z,.012,.527,1.092);
        panel(0x151d23,sign*1.25,2.255,z,.022,.043,1.084);
      }
    }
    for(const z of [-3.18,3.02]){
      // Recessed wheel well and continuous raised trim above the tyre.
      const well=new THREE.Mesh(new THREE.CylinderGeometry(.516,.516,.027,24),lam(0x121516));
      well.position.set(sign*1.22,.51-1.7,z);well.rotation.z=Math.PI/2;bus.add(well);
      const lip=new THREE.Mesh(new THREE.TorusGeometry(.538,.036,5,19,Math.PI),lam(0x495053));
      lip.position.set(sign*1.236,.51-1.7,z);lip.rotation.y=Math.PI/2;bus.add(lip);
      for(const end of [-1,1])panel(0x42494d,sign*1.231,.429,z+.538*end,.056,.201,.064);
      const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.265,24),lam(0x121314));
      tyre.position.set(sign*1.119,.51-1.7,z);tyre.rotation.z=Math.PI/2;bus.add(tyre);
    }
    panel(0x9badae,sign*1.218,2.746,0,.051,.043,10.777);
    panel(0xd8dccf,sign*1.16,3.004,0,.102,.113,10.637).rotation.z=sign*.53;
    for(const z of [-3.872,-2.38,-.669,2.162,3.829,5.231]){
      panel(0x494941,sign*1.216,.533,z,.016,.38,.015);
      panel(0xe69e38,sign*1.229,.47,z+.092,.038,.052,.129);
    }
    for(const z of [-4.97,4.95])panel(0xffc25a,sign*1.223,2.88,z,.036,.065,.205);
    for(let i=0;i<5;i++)panel(black,sign*1.225,.62+i*.082,4.52,.035,.041,1.404);
    panel(black,sign*1.405,2.63,-5.2,.44,.042,.056);
    panel(black,sign*1.6,2.391,-5.2,.13,.464,.196);
    panel(0xf7e9bd,sign*.9,.712,-5.506,.477,.161,.067);
    panel(0xb71c13,sign*1.066,.91,5.49,.15,.53,.061);
    panel(0xf2a928,sign*1.066,1.12,5.522,.15,.125,.032);
    panel(black,0,.386,sign*5.456,2.46,.148,.16);
    panel(0x195240,0,.622,sign*5.518,.407,.204,.042);
    panel(0x415561,0,1.901,sign*5.49,2.18,1.12,.022);
  }
  panel(black,0,2,-5.52,.045,1.34,.035);
  for(const sign of [-1,1]){
    // Twin wiper arms and rubber blades resting on the windscreen.
    panel(black,.545*sign,1.559,-5.515,.79,.024,.024).rotation.z=.31;
    panel(black,.645*sign,1.424,-5.517,.496,.024,.024).rotation.z=.54;
    panel(0xe1e4da,sign*.655,1.98,-5.504,.032,.955,.012);
    panel(0x232e2d,sign*.91,.698,-5.512,.582,.304,.019);
    for(const y of [.648,.739])panel(0xffecd1,sign*.878,y,-5.545,.41,.058,.028);
    panel(0xf5a231,sign*1.133,.701,-5.546,.068,.165,.024);
  }
  for(let i=0;i<4;i++)panel(0x24282b,0,.741+.073*i,-5.49,1,.037,.072);
  busBody.geometry.dispose();busBody.geometry=bakeGroup(bus);
  busBody.material=new THREE.MeshPhongMaterial({vertexColors:true,shininess:23,specular:C(0x34373a)});
  FINISH.surface(busBody.material,'chrome');
  // Four wheel designs on a single texture. Only the UV offset varies
  // across instances, so every car and bus stays in the same wheel pass.
  const rim=ctex(1024,256,g=>{
    for(let k=0;k<4;k++){
      g.save();g.translate(128+k*256,128);
      function disk(r,c,x=0,y=0){
        g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
      }
      const spoke=[5,6,8,10][k],r=[94,92,84,77][k];
      const alloy=g.createLinearGradient(0,-r,0,r);
      ['#f8fafb','#a2b3bb','#677179','#d1dbe0','#939fa6'].forEach((c,i)=>alloy.addColorStop(i/4,c));
      const tyre=g.createRadialGradient(0,0,r,0,0,128);
      ['#101115','#202125','#303338','#18191c','#101114'].forEach((c,i)=>tyre.addColorStop(i/4,c));
      disk(127,tyre);disk(r+2,'#0b1013');disk(r,alloy);disk(r-5,'#101417');
      disk(r*.787,'#565f66');disk(r*.73,'#40464b');disk(r*.53,'#17191e');
      for(let j=0;j<50;j++){
        g.rotate(Math.PI/25);disk(2,'#13161a',0,r*.677);g.fillStyle='#333539';g.fillRect(-1,117,3,6);
      }
      if(k===3){
        disk(69,alloy);
        for(let i=0;i<10;i++){g.rotate(Math.PI/5);disk(10,'#22252a',0,51);}
      }else for(let i=0;i<spoke;i++){
        g.rotate(2*Math.PI/spoke);
        for(const side of [-1,1]){
          g.beginPath();g.moveTo(-5,21);g.lineTo(side*9,48);
          g.lineTo(side*(k===2?11:21),r-5);g.lineTo(side*(k===2?15:32),r-8);
          g.lineTo(side*16,46);g.lineTo(10,22);g.closePath();
          g.fillStyle=side<0&&k===1?'#414e5a':alloy;g.fill();
          g.lineWidth=1.4;g.strokeStyle=side<0?'#8e9395':'#c7d1d7';g.stroke();
        }
      }
      disk(28,alloy);disk(16,'#283236');disk(12,'#97a2a6');disk(9,'#252729');
      for(let j=0;j<5;j++){g.rotate(Math.PI*.4);disk(4.5,'#292c30',0,21);disk(2.6,'#adb9b8',0,21);}
      g.restore();
    }
  });
  const led=ctex(512,192,g=>{
    g.fillStyle='#121314';g.fillRect(0,0,512,192);g.fillStyle='#ffb745';
    g.font='bold 62px '+FONT_JP;g.textAlign='center';g.fillText('12  '+STATIONS[STATIONS.length-1].name+'駅前',256,70);
    g.fillText('12  '+STATIONS[0].name+'駅前',256,166);
    g.fillStyle='#0005';for(let i=0;i<512;i+=4)g.fillRect(i,0,1,192);
  });
  function moving(geo,mat,n){
    const o=IM(geo,mat,n,false,false);o.count=0;o.userData.dynamic=true;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);return o;
  }
  // One atlas and one rigid mesh for all close bus glazing and lettering.
  // The left-side front exit and middle entrance remain clear for LINE12.
  const panes=ctex(512,512,(g,w,h)=>{
    const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const rail=(x,y,u,v,c,b=2)=>{
      g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
    };
    for(let i=0;i<4;i++){
      g.save();g.translate(i%2*256,i>1?208:0);
      const sky=g.createLinearGradient(0,0,0,208);
      for(const [k,c] of [[0,'#27343f'],[.33,'#7c9196'],[.56,'#5d7376'],[.72,'#273b41'],[1,'#132834']])sky.addColorStop(k,c);
      fill(0,0,256,208,sky);
      for(let j=0;j<8;j++){
        const y=39+((i+5)*(j+9)*17)%45;
        fill(j*37,y,36,114,'#23334155');
        for(let k=0;k<3;k++)fill(j*37+4,y+6+17*k,27,10,'#15263043');
      }
      if(i<2){
        fill(0,28,256,8,'#cfdddb65');fill(0,39,256,5,'#293734a7');
        for(const x of [49,169]){
          rail(x,33,x,59,'#dbdace9d',4);
          rail(x,59,x-11,75,'#efecda9d',4);rail(x,59,x+11,75,'#efecda9d',4);
          rail(x-11,75,x+11,75,'#efecda9d',4);
          fill(x-27,139+9*i,91,63,'#13212cc2');fill(x-19,144+9*i,75,43,'#22425d');
          fill(x-14,144+9*i,66,8,'#a8bac1a8');
        }
        const x=i?199:31;
        fill(x,22,8,179,'#20242b');fill(x+1,22,5,167,'#e4a448aa');
        fill(0,65,256,7,'#18262a');fill(0,65,256,1,'#b7ccce');
      }else{
        fill(0,154,256,54,'#10202baf');
        for(let j=0;j<4;j++)fill(27+54*j,125,39,40,'#1b303d91');
        if(i===2){
          fill(190,172,40,24,'#1f5541');fill(144,163,65,9,'#30383b');
          fill(15,16,59,27,'#d1e6dd83');fill(21,23,47,10,'#1d373e');
        }
      }
      for(const [x,b] of [[34+i*23,38],[87+i*23,9],[188-i*35,24]]){
        g.fillStyle='#bce0eb28';g.beginPath();g.moveTo(x,0);g.lineTo(x+b,0);g.lineTo(x+b-59,208);g.lineTo(x-47,208);g.fill();
      }
      fill(0,0,256,11,'#19232d58');fill(0,192,256,16,'#101e2690');
      g.restore();
    }
    fill(0,416,512,96,'#06594e');fill(15,428,65,65,'#fffdf0');
    g.font='italic 900 34px sans-serif';g.fillStyle='#07574d';g.fillText('HH',20,473);
    g.fillStyle='#fff9df';g.font='bold 55px '+FONT_JP;g.fillText('環海バス',104,483);
    g.font='bold 18px Arial';g.fillText('KANKAI BUS',346,461);
    g.font='bold 14px '+FONT_JP;g.fillText('ノンステップバス',344,482);
    fill(6,499,500,4,'#e3bd77');
  });
  function coachWindows(){
    const verts=[],uv=[],idx=[];
    function pane(x,y,z,angle,w,h,u,v,sw,sh){
      const n=verts.length/3;
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
        verts.push(x+(a-.5)*w*Math.cos(angle),y-1.7+(b-.5)*h,z-(a-.5)*w*Math.sin(angle));
        uv.push((u+2+(sw-4)*a)/512,1-(v+2+(sh-4)*(1-b))/512);
      }
      idx.push(n,n+1,n+2,n,n+2,n+3);
    }
    for(const sign of [-1,1]){
      for(let i=0;i<9;i++){
        if(sign<0&&(i===0||i===5))continue;
        pane(1.263*sign,2,i*1.175-4.7,sign*Math.PI/2,1.078,1.18,(i%2)*256,0,256,208);
      }
      pane(1.215*sign,.921,-1.04,sign*Math.PI/2,1.812,.315,0,416,512,96);
      pane(0,1.901,sign*5.502,sign>0?0:Math.PI,2.16,1.109,sign>0?256:0,208,256,208);
    }
    const geo=new THREE.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();return geo;
  }
  const coachGlass=moving(coachWindows(),lam(0xfdfdfd,{map:panes,emissiveMap:panes,emissive:C(0x484744)}),BUS_N);
  const wheels=moving(new THREE.PlaneGeometry(),lam(0xffffff,{map:rim,alphaTest:.62}),4*(BUS_N+CARS_N));
  const styles={sedan:0,cross:1,kei:2,taxi:2,van:1,truck:3};
  wheels.material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vUv.x=.25*vUv.x+instanceColor.r;')
      .replace('#include <color_vertex>','#include <color_vertex>\n vColor.xyz=vec3(1.);');
  };
  const displays=moving(new THREE.PlaneGeometry(2.1,.39),new THREE.MeshBasicMaterial({map:led}),BUS_N*2);
  displays.material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvUv.y=vUv.y*.5+instanceColor.r;')
      .replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
  };
  const outbound=new THREE.Color(.5,1,1),inbound=new THREE.Color(0,1,1);
  const numbers=ctex(512,512,g=>{
    for(let j=0;j<16;j++){
      g.save();g.translate(j%2*256,Math.floor(j/2)*64);g.scale(1,.5);
      const bg=j%4===0?'#f5ca21':j%4===1?'#164335':'#f4f1e1';
      g.fillStyle=bg;g.fillRect(0,0,256,128);g.strokeStyle=g.fillStyle=j%4===1?'#fff6d3':'#184032';
      g.lineWidth=6;g.strokeRect(4,4,248,120);g.textAlign='center';g.font='bold 31px '+FONT_JP;
      g.fillText(['白浜','青嵐','汐見','燈野'][j%4]+' '+(300+j),128,40);
      g.font='bold 27px '+FONT_JP;g.fillText('あさかみ'[j%4],28,89);
      g.font='bold 67px monospace';g.fillText((12+j*3)+'-'+(75-j*2),145,108);g.restore();
    }
  });
  const licenceMat=lam(0xffffff,{map:numbers});
  licenceMat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      float serial=floor(instanceColor.r*255.+.5);
      vUv=(uv*.98+.01+vec2(mod(serial,2.),7.-floor(serial*.5)))*vec2(.5,.125);`)
      .replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
  };
  const tags=moving(new THREE.PlaneGeometry(.371,.191),licenceMat,CARS_N*2);
  // r128 sizes the colour attribute from the *current* draw count.
  // All pools start empty. Reserve every tyre, plate and display per
  // vehicle, even if no bus is visible on the very first frame.
  for(const pool of [tags,displays,wheels]){
    pool.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3*pool.instanceMatrix.count),3);
    pool.instanceColor.setUsage(THREE.DynamicDrawUsage);
  }
  traffic.forEach((c,i)=>c.tag=(i%4)*4+(c.jt==='kei'||c.jt==='truck'?0:c.jt==='taxi'?1:c.jt==='sedan'?2:3));
  const busModel={w:2.53,wr:.45,wheels:[3.18,-3.02]};
  const roadFleet=[...traffic,...buses];
  for(const j of Object.values(JIM)){
    const m=j.g.material;m.opacity=.86;m.metalness=.29;
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`
        vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float sky=smoothstep(-.03,.36,r.y);
        float stripe=smoothstep(.0,.035,r.y)*(1.-smoothstep(.09,.21,r.y));
        gl_FragColor.rgb+=vec3(.048,.084,.128)*sky+vec3(.042,.053,.067)*stripe;
        float horizon=1.-smoothstep(.02,.08,abs(r.y-.053));
        gl_FragColor.rgb+=vec3(.027,.039,.043)*horizon;
        gl_FragColor.a=.537+.222*sky;
        #include <tonemapping_fragment>
      `);
    };
  }
  const visible=(o,p)=>o.s>p-40&&o.s<p+(Q_LOW?166:340)&&!inSea(o.s)&&!THEME.killTraffic(o.s)&&phoneView.road(o);
  function draw(p){
    let n=0,m=0,plates=0,coaches=0;
    for(const o of roadFleet){
      if(!visible(o,p)||Math.abs(o.s-p)>(Q_LOW?74:126))continue;
      const car=o.jt?PM.CARS[o.jt]:busModel;
      const a=rotY(o.s)+(o.dir>0?0:Math.PI),c=Math.cos(a),s=Math.sin(a);
      if(!o.jt)place(coachGlass,coaches++,o.s,o.lat,1.7,1,1,1,o.dir>0?0:Math.PI);
      const centre=P(o.s,o.lat,0);
      for(const side of [-1,1]){
        if(o.jt){
          const l=side*(car.len/2+.103);
          dummy.position.set(centre.x+s*l,side<0?.492:.664,centre.z+c*l);
          dummy.rotation.set(0,a+(side>0?0:Math.PI),0);dummy.scale.setScalar(1);dummy.updateMatrix();
          tags.setColorAt(plates,tmpC.setRGB(o.tag/255,1,1));tags.setMatrixAt(plates++,dummy.matrix);
        }else{
          dummy.position.set(centre.x+s*side*5.538,2.68,centre.z+c*side*5.538);
          dummy.rotation.set(0,a+(side>0?0:Math.PI),0);
          dummy.scale.set(1,1,1);dummy.updateMatrix();displays.setColorAt(m,o.dir>0?outbound:inbound);
          displays.setMatrixAt(m++,dummy.matrix);
        }
        for(const f of car.wheels){
          const x=side*(car.w*.5+.033),r=car.wr;
          dummy.position.set(centre.x+c*x-s*f,r+.06,centre.z-s*x-c*f);
          dummy.rotation.set(0,a+side*Math.PI*.5,-side*o.roll/r,'YXZ');
          dummy.scale.set(2*r,2*r,1);dummy.updateMatrix();wheels.setColorAt(n,tmpC.setRGB((styles[o.jt]??3)*.25,1,1));wheels.setMatrixAt(n++,dummy.matrix);
        }
      }
    }
    coachGlass.count=coaches;
    if(coaches)coachGlass.instanceMatrix.needsUpdate=true;
    tags.count=plates;
    if(plates){tags.instanceMatrix.needsUpdate=true;tags.instanceColor.needsUpdate=true;}
    wheels.count=n;displays.count=m;
    if(n)wheels.instanceMatrix.needsUpdate=wheels.instanceColor.needsUpdate=true;
    if(m)displays.instanceMatrix.needsUpdate=displays.instanceColor.needsUpdate=true;
  }
  return {visible,draw,roadFleet};
})();
