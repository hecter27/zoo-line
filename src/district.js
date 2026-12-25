// Four street elevations share one texture. Mask only glazed areas for dusk.
// Texture coordinates are in bottom-left WebGL space, canvas starts at the top.
(()=>{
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
  stream(items,new THREE.BoxGeometry(),lam(0xffffff),Q_LOW?136:220);
  stream(foliage,new THREE.IcosahedronGeometry(1,0),lam(0xffffff),96);
  // Recessed shop fronts with timber frames or a green florist awning.
  const storefront=new THREE.PlaneGeometry().rotateY(Math.PI/2),uv=storefront.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.014+uv.getX(i)*.472,.006+uv.getY(i)*.284);
  const retail=IM(storefront,lam(0xffffff,{map:SURFACES.streets}),shops.length,false,true);
  retail.userData.range=Q_LOW?160:260;
  shops.forEach((b,i)=>{
    const yaw=rotY(b.s)+b.rot;
    P(b.s,b.lat,1.78,dummy.position);
    dummy.position.x-=b.side*Math.cos(yaw)*(b.hw+.267);dummy.position.z+=b.side*Math.sin(yaw)*(b.hw+.267);
    dummy.rotation.set(0,yaw+(b.side>0?Math.PI:0),0);dummy.scale.set(1,3.51,b.dd*.961);
    dummy.updateMatrix();retail.setMatrixAt(i,dummy.matrix);
    retail.setColorAt(i,C([0xffe5b5,0xe5eef6,0xf2dfcc,0xe0e8ca][i%4]));
  });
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
        for(const f of [-1,1])panel(0x43545a,sign*1.265,1.57,z+.253*f,.024,1.79,.43);
        panel(0xf1b746,sign*1.262,.39,z,.05,.074,1.06);
      }else{
        panel(0x314249,sign*1.222,2,z,.022,1.19,1.098);
        panel(0x596f78,sign*1.235,2.298,z,.012,.527,1.092);
        panel(0x151d23,sign*1.25,2.255,z,.022,.043,1.084);
      }
    }
    for(const z of [-3.18,3.02]){
      const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.265,16),lam(0x121314));
      tyre.position.set(sign*1.119,.51-1.7,z);tyre.rotation.z=Math.PI/2;bus.add(tyre);
    }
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
  for(let i=0;i<4;i++)panel(0x24282b,0,.741+.073*i,-5.49,1,.037,.072);
  busBody.geometry.dispose();busBody.geometry=bakeGroup(bus);
  busBody.material=new THREE.MeshPhongMaterial({vertexColors:true,shininess:23,specular:C(0x34373a)});
  const rim=ctex(128,128,g=>{
    g.translate(64,64);
    function circle(r,c){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();}
    circle(64,'#201f1f');circle(58,'#111214');circle(47,'#313235');circle(42,'#929390');circle(37,'#181b1c');
    for(let i=0;i<7;i++){g.rotate(2*Math.PI/7);g.fillStyle='#bdc2bf';g.fillRect(-6,4,12,35);g.fillStyle='#777873';g.fillRect(-6,4,2,35);}
    circle(16,'#999a95');circle(9,'#484945');
  });
  const led=ctex(512,96,g=>{
    g.fillStyle='#121314';g.fillRect(0,0,512,96);g.fillStyle='#ffb745';
    g.font='bold 62px '+FONT_ZH;g.textAlign='center';g.fillText('12  青嵐駅前',256,70);
    g.fillStyle='#0005';for(let i=0;i<512;i+=4)g.fillRect(i,0,1,96);
  });
  function moving(geo,mat,n){
    const o=IM(geo,mat,n,false,false);o.count=0;o.userData.dynamic=true;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);return o;
  }
  const wheels=moving(new THREE.PlaneGeometry(),lam(0xffffff,{map:rim,alphaTest:.62}),4*(BUS_N+CARS_N));
  const displays=moving(new THREE.PlaneGeometry(2.1,.39),new THREE.MeshBasicMaterial({map:led}),BUS_N*2);
  const busModel={w:2.53,wr:.45,wheels:[3.18,-3.02]};
  const roadFleet=[...traffic,...buses];
  for(const j of Object.values(JIM)){
    const m=j.g.material;m.opacity=.72;m.metalness=.16;
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`
        float reflectSky=smoothstep(-.24,.76,reflect(-normalize(vViewPosition),normal).y);
        gl_FragColor.rgb+=vec3(.054,.092,.123)*reflectSky;
        #include <tonemapping_fragment>
      `);
    };
  }
  const visible=(o,p)=>o.s>p-40&&o.s<p+(Q_LOW?166:340)&&!inSea(o.s)&&!THEME.killTraffic(o.s);
  function draw(p){
    let n=0,m=0;
    for(const o of roadFleet){
      if(!visible(o,p)||Math.abs(o.s-p)>(Q_LOW?74:126))continue;
      const car=o.jt?PM.CARS[o.jt]:busModel;
      const a=rotY(o.s)+(o.dir>0?0:Math.PI),c=Math.cos(a),s=Math.sin(a);
      const centre=P(o.s,o.lat,0);
      for(const side of [-1,1]){
        if(!o.jt){
          dummy.position.set(centre.x+s*side*5.538,2.68,centre.z+c*side*5.538);
          dummy.rotation.set(0,a+(side>0?0:Math.PI),0);
          dummy.scale.set(1,1,1);dummy.updateMatrix();displays.setMatrixAt(m++,dummy.matrix);
        }
        for(const f of car.wheels){
          const x=side*(car.w*.5+.017),r=car.wr;
          dummy.position.set(centre.x+c*x-s*f,r+.06,centre.z-s*x-c*f);
          dummy.rotation.set(0,a+side*Math.PI*.5,-side*o.roll/r,'YXZ');
          dummy.scale.set(2*r,2*r,1);dummy.updateMatrix();wheels.setMatrixAt(n++,dummy.matrix);
        }
      }
    }
    wheels.count=n;displays.count=m;
    if(n)wheels.instanceMatrix.needsUpdate=true;
    if(m)displays.instanceMatrix.needsUpdate=true;
  }
  return {visible,draw,roadFleet};
})();
