// Indices 0–19 are also used by the stop cameras. The other six models
// travel on four paws or flippers. The last costume is for station staff.
const PLATFORM_CAST=(()=>{
  const plain=['shiba','dog','cat','rabbit','fox','penguin','shibaDriver'];
  const staff=COMMUTERS.looks.length+plain.length-1;
  const order=[0,14,1,15,22,2,16,3,17,25,4,18,5,19,20,6,7,8,9,23,10,11,12,24,13,21];
  const columns=21,views=12;
  function actor(id){
    if(id===staff)return CREW.member('station');
    const row=COMMUTERS.looks[id];
    return row?LP.build(row[0],{variant:id,height:row[1]}):LP.build(plain[id-COMMUTERS.looks.length]);
  }
  function assign(){
    for(const group of crowdsAt){
      let i=0;
      for(const p of group){
        p.costume=p.role==='staff'?staff:order[(p.st*7+i++)%order.length];
        if(p.role==='sit'){
          // Pick a commuter without hand luggage and the centre of one
          // of the four seats, clear of both intermediate armrests.
          p.costume=14+(p.id+2*p.st)%6;
          const first=-STATIONS[p.st].s-PLAT_FWD+25;
          const bench=first+24*Math.round((p.z-first)/24);
          p.z=p.z0=bench+((p.id%4)-1.5)*.546;
          p.x=p.x0=p.edge+p.side*3.313;
        }
        p.stature=p.role==='staff'?1:.96+((p.id*37)%17)*.005;
      }
    }
  }
  // A passenger owns their costume, not a slot in the animated model pool.
  // Keep joint animation for the nearest visible passengers. Every other
  // passenger uses a view of the very same model, in one instanced draw.
  const file=Q_LOW?'passengers-mobile':'passengers';
  const map=new THREE.TextureLoader().load('assets/detail/'+file+'.webp?v=5.8');
  map.encoding=THREE.sRGBEncoding;
  RAIL.windows(map);
  function batch(capacity){
    const geometry=new THREE.PlaneGeometry(1.5,2).translate(0,.94,0);
    const tile=new THREE.InstancedBufferAttribute(new Float32Array(capacity*2),2);
    tile.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('tile',tile);
    const cloth=new THREE.MeshBasicMaterial({map,alphaTest:.34,toneMapped:false});
    cloth.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec2 tile;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vUv=(tile+uv*vec2(96.,128.))/2048.;
      `);
    };
    const cards=IM(geometry,cloth,capacity,false,false);
    cards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    cards.userData.dynamic=true;cards.frustumCulled=false;cards.count=0;cards.visible=false;
    function face(i,costume,angle){
      const frame=Math.round(angle*views/(2*Math.PI));
      const cell=costume*views+((frame%views)+views)%views;
      tile.setXY(i,cell%columns*96,2048-(1+Math.floor(cell/columns))*128);
    }
    function flush(used){
      cards.visible=!!used&&!!map.image;cards.count=used;
      if(used){
        const light=TOD==='night'?.29:TOD==='dusk'?.74:WX==='rain'?.61:1;
        cloth.color.setRGB(light,TOD==='dusk'?light*.87:light,TOD==='dusk'?light*.73:light);
        tile.updateRange.count=used*2;tile.needsUpdate=true;
        cards.instanceMatrix.updateRange.count=used*16;cards.instanceMatrix.needsUpdate=true;
      }
    }
    return {cards,face,flush};
  }
  function create(){
    assign();
    const {cards,face,flush}=batch(Math.max(...crowdsAt.map(group=>group.length)));
    const transform=new THREE.Object3D(),lastEye=new THREE.Vector3();
    const bodies=[],active=[],maxActors=Q_LOW?26:44;
    function make(id){
      const o=actor(id),q=o.userData.lp;
      o.visible=false;scene.add(o);
      return {o,kind:q.kind,height:COMMUTERS.looks[id]?.[1]||LP.HEIGHT[q.kind],id,g:0};
    }
    // Keep a single template per costume warm. Duplicates share geometry
    // and materials and are reused as soon as their owners leave the view.
    for(let i=0;i<=staff;i++){
      const a=make(i),q=a.o.userData.lp;
      bodies.push({free:[a],middle:(q.front-q.back)*.5,front:q.front});
    }
    function release(a){
      a.o.visible=false;a.ref.__zoo=null;a.ref=null;bodies[a.id].free.push(a);
    }
    let k0=-1,refresh=0,revision=-1,turn=0;
    const selectable=p=>p.mode!=='hidden'&&p.mode!=='gone'&&(!p.rush||RUSH);
    function allocate(group,c){
      // Match the 12-view atlas to projected character size. Keep real
      // joints on the boarding pair, and when the player zooms in.
      const focus=camMode==='platform'&&!OPEN.on&&!FIN.on;
      const budget=Q_LOW?(focus?14:9)-Math.min(4,thermal):maxActors;
      const focal=H/(2*Math.tan(camera.fov*Math.PI/360));
      const reach=Q_LOW?clamp(focal*1.55/(focus?44:50),14,36):78;
      const near=[];
      for(const p of group){
        if(!selectable(p)||!phoneView.person(p))continue;
        const d=Math.hypot(p.x-c.x,p.z-c.z);
        const door=EXCHANGE.passing(p)||EXCHANGE.leads?.people.includes(p);
        if(d>reach+(p.__zoo?3:0)&&(!door||d>32))continue;
        p.priority=d-(door?6:p.role==='sit'?3:0)-(p.__zoo?1.7:0);near.push(p);
      }
      near.sort((a,b)=>a.priority-b.priority);
      near.length=Math.min(budget,near.length);
      const selected=new Set(near);
      for(let i=active.length-1;i>=0;i--){
        const a=active[i];
        if(!selected.has(a.ref)||a.ref.costume!==a.id){
          release(a);active.splice(i,1);
        }
      }
      for(const p of near){
        if(p.__zoo)continue;
        const a=bodies[p.costume].free.pop()||make(p.costume);
        a.ref=p;p.__zoo=a;a.g=p.ph%1;a.heading=p.face+Math.PI;
        const q=a.o.userData.lp;q.look=q.sill=0;q.pace=1;
        a.o.scale.setScalar(p.stature);active.push(a);
      }
    }
    const empty=[];
    function pose(dt){
      const c=camera.position;
      const yaw=typeof CAB==='undefined'?0:CAB.yaw;
      refresh-=dt;
      if(refresh<=0||lastEye.distanceToSquared(c)>9||Math.abs(yaw-turn)>.08||revision!==EXCHANGE.revision){
        k0=nearest();turn=yaw;lastEye.copy(c);revision=EXCHANGE.revision;
        refresh=state==='stopped'?.091:.155;
        allocate(crowdsAt[k0]||empty,c);
      }
      let used=0;
      const hz=OPEN.on?-OPEN.rear():FIN.on?(STORY.active?-OPEN.rear():-pos+5):null;
      for(const p of crowdsAt[k0]||empty){
        const a=p.__zoo;
        if(!selectable(p)||(hz!==null&&p.x<-.5&&Math.abs(p.z-hz)<(OPEN.on?(OPEN.t<0?3.8:1.2):11))){
          if(a)a.o.visible=false;
          continue;
        }
        if(!a&&(Math.abs(p.z-c.z)>(Q_LOW?238:388)||!phoneView.person(p)))continue;
        const d=Math.hypot(p.x-(p.ax??p.x),p.z-(p.az??p.z));
        p.ax=p.x;p.az=p.z;
        const moving=d>.002,ry=p.face+Math.PI,body=bodies[p.costume];
        const sitting=p.role==='sit';
        const fr=sitting||moving||EXCHANGE.passing(p)?0:Math.max(0,body.front*p.stature-.3);
        const x=p.x-Math.sin(ry)*fr,z=p.z-Math.cos(ry)*fr,y=PLAT_Y;
        if(a){
          a.o.visible=true;
          const q=a.o.userData.lp;
          q.seated=sitting;
          // A short glance at the arriving cab, then back to the door.
          const longitudinal=p.z-c.z,side=p.x-c.x;
          const d2=longitudinal*longitudinal+side*side;
          LP.fabricDetail(q,d2);
          // Feet stay on the reserved path. Turn the shoulders over a short
          // arc and let the gaze lead the turn instead of snapping at a gate.
          const delta=ry-a.heading;
          const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
          a.heading+=clamp(turn,-5.9*dt,5.9*dt);
          const crossing=p.mode==='board'||p.mode==='alight';
          const sill=crossing?smooth(1-Math.abs(p.x+1.67)/.66):0;
          q.sill=sill;
          q.pace=1-.21*sill-.22*Math.min(1,Math.abs(turn));
          const glance=state==='run'&&!moving&&d2<195?
            .29*Math.sin(Math.atan2(-side,-longitudinal)-ry)*(1-d2/195):0;
          const wait=p.mode==='queue'||sitting;
          const gaze=glance+clamp(turn*.38,-.38,.38)+(wait?.115*Math.sin(p.ph*5.4+performance.now()*.00116):0);
          q.look=(q.look||0)+(gaze-(q.look||0))*Math.min(dt*5.7,1);
          a.o.position.set(x,y,z);a.o.rotation.y=a.heading;
          a.g+=Math.min(d,.26)/Math.max(.28,a.height*.76*q.pace);
          LP.pose(a.o,moving?'walk':'stand',a.g%1);
          continue;
        }
        const view=Math.atan2(c.x-x,c.z-z);
        face(used,p.costume,ry-view);
        const shift=body.middle*p.stature;
        transform.position.set(x+Math.sin(ry)*shift,y,z+Math.cos(ry)*shift);
        transform.rotation.y=view;transform.scale.setScalar(p.stature);
        if(sitting){
          // Preserve seated eye height beyond the articulated range.
          transform.scale.y*=.9;transform.position.y-=.019;
        }transform.updateMatrix();
        cards.setMatrixAt(used++,transform.matrix);
      }
      flush(used);
    }
    function nearest(){
      let best=520,k=-1;
      for(let i=0;i<STATIONS.length;i++){
        const d=Math.abs(STATIONS[i].s-60-pos);
        if(d<best){best=d;k=i;}
      }
      return k;
    }
    function clearBackdrop(){
      const visible=[cards,...active.map(a=>a.o)].filter(o=>o.visible);
      visible.forEach(o=>o.visible=false);
      return ()=>visible.forEach(o=>o.visible=true);
    }
    return {pose,clearBackdrop};
  }
  return {staff,actor,views,columns,create,batch,map};
})();
