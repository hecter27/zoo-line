// Branches are grown in local metres. Each shoot carries folded leaf blades.
// The middle distance retains the actual fork positions, the far view groups
// the leaves of individual boughs. No pair of planes spans a tree crown.
const GROVE=(()=>{
  let seed=93155;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647),tau=Math.PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const ray=(a,y,d)=>V(d*Math.cos(a),y,d*Math.sin(a));
  const at=(p,a,y,d)=>p.clone().add(ray(a,y,d));
  const sites=[],pi=Math.PI;
  // Keys 0..4: zelkova, camphor, maple, ginkgo, birch.
  // Keys 5..9: azalea, bamboo grass, fern, fountain grass, variegated shrub.
  const tones=[0x82a046,0x638644,0xa1ad44,0xb6bc46,0x85ab57,0x739636,0x9eb956,0x6fa053,0xc5c370,0xaabc72].map(C);
  function register(p,w,h,k,a=0,zone=false){
    const f=rand();
    if(k==null)k=Math.floor(f*5);
    const m=new THREE.Matrix4().makeRotationY(a+tau*rand());
    const q=k<5?5:1;
    m.scale(V(w/q*(.86+.24*rand()),h/q,w/q*(.81+.35*rand()))).setPosition(p);
    sites.push({s:-p.z,p:p.clone(),matrix:m,k,h,zone,colour:new THREE.Color(.68+.42*rand(),.78+.27*rand(),.66+.43*rand())});
  }
  const tree=(s,x,h,w,k,city=false)=>register(P(s,x,.005),w,h,k,0,city);
  const bed=(s,x,y,w,h,k,city=false)=>register(P(s,x,y),w,h,k??5+Math.floor(rand()*5),0,city);
  function pot(q){
    const [s,x,y,a,u,v,z,w,h]=q,A=rotY(s)+a;
    register(P(s,x,y+v-h*.59).add(V(u*Math.cos(A)+z*Math.sin(A),0,z*Math.cos(A)-u*Math.sin(A))),w*1.74,h*1.93,rand()<.5?5:9);
  }

  // A small shared mask carries serrations and veins. Its lower half
  // contains the reduced twig silhouettes used at longer distances.
  const atlas=ctex(1024,512,g=>{
    function blade(k){
      g.beginPath();g.moveTo(0,119);
      if(k===2){
        for(const [x,y] of [[-92,76],[-51,54],[-119,-25],[-45,-11],[-73,-95],[-18,-45],[0,-122],[24,-39],[85,-89],[52,-5],[120,-19],[49,60],[97,76]])g.lineTo(x,y);
      }else if(k===3){
        g.quadraticCurveTo(-27,22,-117,-48);g.quadraticCurveTo(-89,-121,-12,-112);g.lineTo(0,-78);
        g.lineTo(12,-111);g.quadraticCurveTo(85,-117,118,-53);g.quadraticCurveTo(31,29,0,119);
      }else{
        for(let j=1;j<=80;j++){
          const d=(j<=40?j:80-j)/40;
          const x=Math.pow(Math.sin(d*pi),k===1?.65:.89)*(k===0?(j%2?105:116):112);
          g.lineTo((j<=40?-1:1)*x,119-238*d);
        }
      }
      g.closePath();
      const fill=g.createLinearGradient(-112,0,112,20);
      for(const [f,c] of [[0,'#ffe'],[.47,'#d6d7c7'],[.52,'#fffff2'],[1,'#c4c8bf']])fill.addColorStop(f,c);
      g.fillStyle=fill;g.fill();
      g.save();g.clip();g.strokeStyle='#ffffe8';g.lineWidth=3;
      g.beginPath();g.moveTo(0,120);g.lineTo(0,-112);
      for(const d of [-1,1])for(let j=0;j<9;j++){
        const y=103-22*j;
        g.moveTo(0,k>1?112:y);g.quadraticCurveTo(d*45,k>1?35:y-14,d*(k>1?16*j:111),k>1?-117+j*8:y-64);
      }
      g.globalAlpha=.58;g.stroke();g.restore();
    }
    for(let k=0;k<4;k++){
      g.save();g.translate(k*256+128,128);blade(k);g.restore();
      g.save();g.translate(k*256+128,384);
      for(let j=0;j<24;j++){
        const a=j*2.4,d=47+rand()*63;
        g.save();g.rotate(a);
        g.beginPath();g.moveTo(0,23);g.lineTo(0,-d);g.strokeStyle='#898175';g.lineWidth=2;g.stroke();
        for(let n=0;n<9;n++){
          g.save();g.translate(0,-d*(n+1)*.106);g.rotate((n%2?1:-1)*(.56+rand()*.8));
          g.scale(.078+rand()*.062,.135+rand()*.077);
          g.translate(0,-82);blade(k);
          g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,0,'+(rand()*.32+.17-.018*n)+')';g.fill();g.restore();
        }
        g.restore();
      }
      g.restore();
    }
    g.fillStyle='#ffffff';g.fillRect(0,0,13,13);
  });
  const wind={value:0};
  const material=lam(0xffffff,{map:atlas,vertexColors:true,side:THREE.DoubleSide,alphaTest:.32});
  material.onBeforeCompile=shader=>{
    shader.uniforms.breeze=wind;
    shader.fragmentShader='varying vec3 localWood;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // Unpremultiply the mip-filtered alpha edge before lighting.
      diffuseColor.rgb/=max(.115,pow(diffuseColor.a,1.87));
      diffuseColor.rgb=min(diffuseColor.rgb,vec3(.95));
      if(vUv.x<.012&&vUv.y>.97){
        float v=localWood.y, d=1.7*sin(v*6.);
        float grain=sin(localWood.x*275.+localWood.z*167.+d);
        float bark=sin(localWood.z*245.-localWood.x*219.+v*7.+grain);
        diffuseColor.rgb*=.82+.16*bark+.11*grain;
      }
    `).replace('#include <tonemapping_fragment>',`
      // Broad skylight scatters through the thinner blades.
      float blade=1.-step(.964,vUv.y)*step(vUv.x,.012);
      gl_FragColor.rgb+=blade*.243*diffuseColor.rgb*length(vLightFront+vLightBack)*.32;
      gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*.72+reflectedLight.indirectDiffuse*.77,blade);
      #include <tonemapping_fragment>
    `);
    shader.vertexShader='varying vec3 localWood;uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      localWood=position;
      float h=position.y;
      float p=instanceMatrix[3].z*.72+instanceMatrix[3].x;
      float b=sin(p);
      transformed.x+=.076*h*b+.14*position.z*sin(2.3*p+1.4*h);
      transformed.z+=.13*position.x*cos(1.7*p+h);
      // Each tree spreads differently, including two trees of one species.
      float sway=.18*cos(p*.65+position.x*.95+position.z*.47+h*.25);
      transformed.xz+=position.xz*sway;
      transformed.y+=.166*position.z*sin(p*.9+position.x*.32+h*.37);
      transformed.y+=.138*position.x*b+.097*position.z*cos(p);
      float gain=clamp(h*.46,0.,1.);
      transformed.x+=gain*.048*sin(1.37*breeze+p+.76*h);
      if(uv.y<.95)transformed.y+=gain*.016*sin(2.4*breeze+p+position.x*3.+position.z*1.7);
    `);
  };
  // Interleaved shoot pairs, each leaf attached by its own petiole.
  function mesh(k,lod){
    seed=11742+7919*k;
    const p=[],uv=[],tints=[],tri=[],bush=k>=5,pattern=[0,1,2,3,0,1,0,0,0,1][k];
    const coord=(v,u,w,c,lum)=>{p.push(v.x,v.y,v.z);uv.push(u,w);tints.push(c.r*lum,c.g*lum,c.b*lum);};
    const bark=C(bush?0x7a8040:k===4?0xb0a38b:0x70563c);
    function pole(a,b,r,t,n=4){
      const z=b.clone().sub(a).normalize(),f=V(0,0,1).cross(z).normalize(),u=z.clone().cross(f);
      const start=p.length/3;
      for(let i=0;i<n;i++){
        const m=start+i*2,v=start+2*((i+1)%n),d=tau*i/n;
        const s=f.clone().multiplyScalar(Math.cos(d)).addScaledVector(u,Math.sin(d));
        const tone=.68+.31*rand();
        coord(a.clone().addScaledVector(s,r),.006,.988,bark,tone);
        coord(b.clone().addScaledVector(s,t),.006,.988,bark,tone*1.14);
        tri.push(m,v,m+1,m+1,v,v+1);
      }
    }
    function leaf(o,a,e,len,width,brightness,cluster=false,colour=tones[k]){
      const start=p.length/3;
      const dir=ray(a,Math.sin(e),Math.cos(e)),side=ray(a+pi*.5,0,1);
      const normal=side.clone().cross(dir).normalize(),roll=(rand()-.5)*1.82;
      side.applyAxisAngle(dir,roll);normal.applyAxisAngle(dir,roll);
      const col=colour,tip=cluster?.053:.087;
      for(let j=0;j<3;j++)for(let i=0;i<2;i++){
        const u=j*.5,v=o.clone().addScaledVector(dir,i*len).addScaledVector(side,(u-.5)*width);
        v.addScaledVector(normal,(j===1?tip:0)*len-i*len*.035);
        coord(v,((cluster?k%4:pattern)+.011+.978*u)*.25,(cluster?0:.5)+.005+.49*i,col,
          brightness*(.68+.39*i)*(j===1?1.05:.94));
      }
      for(const n of [start,start+2])tri.push(n,n+1,n+2,n+2,n+1,n+3);
    }
    function spray(o,a,y,r,tint){
      const start=at(o,a+pi,-y*.22,r*.12);
      if(lod){
        leaf(start,a,Math.atan2(y,r),r*1.45,r*1.57,tint*1.03,true);
        return;
      }
      const end=at(o,a,y,r);
      pole(o,end,bush?.009:.013,.0026,3);
      const wide=[.52,.55,.96,.93,.43,.54,.225,.295,.122,.54][k];
      for(let i=0;i<12;i++){
        const u=.02+.088*i,point=o.clone().lerp(end,u);
        const tilt=(i%2?1:-1)*(.53+.81*rand())*(1.19-u*.83);
        const l=r*(.287+.238*rand())*(k===6?1.83:1);
        leaf(point,a+tilt,Math.atan2(y,r)*.55+rand()*.84-.54,l,l*wide,tint*(.64+.66*rand())*(.8+.29*u));
      }
    }
    function blade(root,a,bend,h,w,tint){
      const base=p.length/3,side=ray(a+pi*.5,0,1);
      for(let n=0;n<=4;n++){
        const u=n/4,mid=at(root,a,h*(u-.263*u*u*u),bend*u*u);
        for(const i of [-1,1]){
          const q=mid.clone().addScaledVector(side,i*w*(1.016-u*u));
          coord(q,.006,.988,tones[k],tint*(.44+.88*u)*(i<0?.85:1));
        }
        const m=base+n*2;
        if(n)tri.push(m-2,m-1,m,m,m-1,m+1);
      }
    }
    if(!bush){
      let root=V(0,0,0);const axis=[root];
      const radial=[1.83,1.96,1.73,1.19,1.36][k],height=[4.7,4.17,4.34,4.95,5.3][k];
      const lean=(rand()-.5)*.47;
      for(let j=0;j<7;j++){
        const next=V(lean*j/7+.073*Math.sin(k+j),height*(j+1)/7,.09*Math.sin(j*.9));
        pole(root,next,.154-.018*j+(j===0?.057:0),.139-.018*j,lod?7:12);
        root=next;axis.push(next);
      }
      if(!lod)for(let j=0;j<7;j++)pole(V(0,.29,0),ray(j*.898,-.02,.35+rand()*.18),.079,.031);
      for(let j=0;j<14;j++){
        seed=4099*(k+1)+22691*j;
        const a=2.39996*j,d=j/13,u=(1.54+2.58*d)*7/height;
        const from=axis[Math.floor(u)].clone().lerp(axis[Math.ceil(u)],u%1);
        const reach=radial*(.66+rand()*.39)*(1-Math.pow(d,2.86)*.87);
        const rise=(k===0?1.49:k===3?.91:.72)+rand()*.47-d*.32;
        const joint=at(from,a+.16,rise*.58,reach*.42),tip=at(from,a,rise,reach);
        pole(from,joint,.079-.033*d,.046,lod?4:6);
        pole(joint,tip,.048,.019);
        const shade=.68+.39*d+rand()*.16;
        if(lod===2){
          for(let f=0;f<3;f++){
            const ang=a+f*2.09;
            leaf(at(tip,ang+pi,-.48,.74),ang,.53+rand()*.5,2.18,2.34,shade*1.055,true);
          }
          continue;
        }
        for(let f=0;f<5;f++){
          seed=(k+3)*5209+44087*j+13591*f;
          const phi=a+(f-2)*.987,src=joint.clone().lerp(tip,.57+rand()*.43);
          const y=.063+rand()*.54-.18*(f%2),end=at(src,phi,y,.26+rand()*.351);
          pole(src,end,.024,.008,3);
          for(let z=0;z<(lod===1?3:5);z++){
            seed=(k+3)*5209+44087*j+13591*f+34841*z;
            const u=phi+z*2.4;
            spray(end,u,rand()*.53-.17,.319+rand()*.243,shade*(.84+.29*rand()));
          }
        }
      }
    }else{
      const petal=C(0xfa9da7),heart=C(0xffeab4);
      for(let j=0;j<(lod===2?6:k===8?lod?21:36:15);j++){
        seed=15491*k+21169*j;
        const a=j*2.4,r=.19+.37*rand(),h=.99-r*.89+(rand()-.5)*.35;
        const root=ray(a,.022,.115),end=ray(a,h,r);
        if(lod===2){
          if(k===8)for(let f=-1;f<=1;f++)blade(root,a+f*.416,r*1.06,h*1.51,.063,1.04);
          else leaf(root,a,.87,1.14,1.13,1.13,true);
          continue;
        }
        if(k===8){
          for(let n=0;n<(lod?1:3);n++)blade(root,a+n*.36,r*(.85+rand()*.36),h*(1.21+.32*rand()),.019+rand()*.023,.69+.43*rand());
        }else if(k===7){
          let prev=root;
          const count=lod?4:9;
          for(let n=1;n<=count;n++){
            const u=n/count,next=ray(a,h*Math.sin(u*2.26),r*u*1.61);
            pole(prev,next,.008,.005,3);prev=next;
            for(const d of [-1,1])leaf(next,a+d*1.14,.07+rand()*.37,.229-.145*u,.066,.66+.46*u);
          }
        }else{
          pole(root,end,.014,.005);
          if(k===5&&!lod&&j%2===0){
            for(let i=0;i<5;i++)leaf(end,a+i*tau/5,.34+.27*rand(),.069,.061,.96,false,petal);
            leaf(end,a,1.25,.04,.036,1,false,heart);
          }
          for(let i=0;i<3;i++)spray(root.clone().lerp(end,.52+i*.235),a+2.35*i,.025+rand()*.26,.219+rand()*.119,.81+.33*rand());
        }
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [attr,data,size] of [['position',p,3],['uv',uv,2],['color',tints,3]])g.setAttribute(attr,new THREE.Float32BufferAttribute(data,size));
    g.setIndex(tri);g.computeVertexNormals();return g;
  }
  let active=[],batches=[],lastS=Infinity,lastX=Infinity,lastY=Infinity,stats=[0,0,0];
  const planters=[];
  function planter(s,x,k,h){planters.push({s,x,k,h});}
  function ready(){
    for(const {s,x,k,h} of planters)bed(s,x,.464,.482,h,k,true);
    const tunnel=THEME.Z[2].tunnel;
    active=sites.filter(o=>!(o.zone&&(THEME.zoneAt(o.s)||inSea(o.s)||inRiver(o.s)))&&
      !(o.s>tunnel[0]-9&&o.s<tunnel[1]+9&&Math.abs(o.p.x-tx(o.s))<24)).sort((a,b)=>a.s-b.s);
    const floor=active.filter(q=>q.k<5&&!q.zone);
    const shade=IM(new THREE.PlaneGeometry(),shadeMat(.53),floor.length,false,false);
    floor.forEach((q,i)=>{
      dummy.position.copy(q.p);dummy.position.y+=.033;
      dummy.rotation.set(-pi/2,0,0);dummy.scale.set(q.h*1.04,q.h*.97,1);
      dummy.updateMatrix();shade.setMatrixAt(i,dummy.matrix);
    });
    shade.userData.range=Q_LOW?142:190;
    for(let k=0;k<10;k++){
      const row=[];
      for(let j=0;j<3;j++){
        const g=mesh(k,j),m=IM(g,material,[16,48,520][j],false,false);
        m.userData.dynamic=true;m.frustumCulled=false;
        m.count=0;m.visible=false;
        m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3),3);
        row.push(m);
      }
      batches.push(row);
    }
  }
  const nearby=[],view=new THREE.Frustum(),clipMatrix=new THREE.Matrix4();
  const gaze=V(0,0,0),lastGaze=V(0,0,0),sphere=new THREE.Sphere();
  let angle=0,aspect=0,loadTier=-1,wasForward=false;
  function update(){
    wind.value=(performance.now()*.001)%1000;
    const p=camera.position,s=-p.z;
    const tier=Q_LOW&&camMode==='cab'?Math.floor(thermal*.5):0;
    camera.getWorldDirection(gaze);
    const forward=Q_LOW&&camMode==='cab'&&!window.DBG_CAM&&Math.abs(CAB.yaw)<.15;
    if(forward===wasForward&&loadTier===tier&&Math.abs(s-lastS)<1.45&&Math.abs(lastX-p.x)<1.45&&lastGaze.dot(gaze)>.998&&angle===camera.fov&&camera.aspect===aspect&&Math.abs(lastY-p.y)<.76)return;
    wasForward=forward;loadTier=tier;lastGaze.copy(gaze);angle=camera.fov;lastY=p.y;aspect=camera.aspect;
    view.setFromProjectionMatrix(clipMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    lastS=s;lastX=p.x;nearby.length=0;
    for(const row of batches)for(const m of row)m.count=0;
    const span=Q_LOW?238-tier*28:369;
    let left=0,right=active.length;
    while(left<right){const mid=(left+right)>>1;if(active[mid].s<s-span)left=mid+1;else right=mid;}
    for(let j=left;j<active.length&&active[j].s<=s+span;j++){
      const q=active[j],small=q.k>=5,d=q.p.distanceToSquared(p);
      const range=small?(q.h<.54?46:Q_LOW?95:139):span;
      if(d>range*range)continue;
      sphere.center.copy(q.p);sphere.center.y+=q.h*.55;
      // Margin includes crown spread, wind and the maximum distance
      // travelled before the next visibility refresh.
      sphere.radius=forward?q.h*.82+1.8+Math.sqrt(d)*.069:q.h*.94+2.45+Math.sqrt(d)*.094;
      const onScreen=view.intersectsSphere(sphere);
      // Retain only small branches behind the side mirrors.
      if(!onScreen&&(forward||camMode!=='cab'||d>4200||small||s<q.s))continue;
      q.d=onScreen?d:d+9000;nearby.push(q);
    }
    nearby.sort((a,b)=>a.d-b.d);
    let big=0,low=0;stats.fill(0);
    for(const q of nearby){
      const k=q.k,small=k>=5,d=q.d,row=batches[k];
      const driving=forward;
      const near=small?(Q_LOW?12:18):(Q_LOW?(driving?16:27)-tier*3:41);
      const mid=small?(Q_LOW?25:42):(Q_LOW?52:82);
      let level=d<near*near&&(small?low++<(Q_LOW?14-tier*4:26):big++<(Q_LOW?4-tier:9))?0:d<mid*mid?1:2;
      if(row[level].count===row[level].instanceMatrix.count)level=2;
      const m=row[level];
      if(m.count===m.instanceMatrix.count)continue;
      m.setMatrixAt(m.count,q.matrix);m.setColorAt(m.count++,q.colour);stats[level]++;
    }
    for(const row of batches)for(const m of row){
      m.visible=m.count>0;
      if(!m.visible)continue;
      m.instanceColor.updateRange.count=m.count*3;m.instanceMatrix.updateRange.count=m.count*16;
      m.instanceColor.needsUpdate=m.instanceMatrix.needsUpdate=true;
    }
  }
  function specimen(k){
    const trees=active.filter(q=>q.k===k&&q.s>250&&q.h>3.5&&q.p.x-tx(q.s)>0&&q.p.x-tx(q.s)<34);
    return trees[3]||trees[0]||active.find(q=>q.k===k);
  }
  return {tree,bed,pot,planter,ready,update,specimen,counts:()=>stats};
})();
