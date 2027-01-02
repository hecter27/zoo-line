// A separate, reusable carriage interior. The camera faces the leading end
// (-Z); people and suspended fittings respond to the same deceleration.
const EB_DURATION=7.6;
const SALOON=(()=>{
  let room,cast=[],handles,panorama,warning,led,screen,skylight,scheduled=false;
  const windowRain={value:0},windowTime={value:0};
  const white=0xf1ece2,steel=0x999f9e,chrome=0xe0e3dd,dark=0x273235;
  const seating=[16,14,6,3,19,11,15,5];
  function poster(g,w,h){
    g.fillStyle='#123d46';g.fillRect(0,0,w,h);
    g.fillStyle='#ffdc90';g.beginPath();g.arc(417,81,53,0,6.29);g.fill();
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(0,h);
      for(let i=0;i<=w;i+=4)g.lineTo(i,h*.59+j*26+Math.sin(i/62+j)*20+Math.sin(.07*i+j)*3);
      g.lineTo(w,h);g.fillStyle=['#7dabb3','#417784','#315567','#192d40'][j];g.fill();
    }
    g.fillStyle='#fff5d6';g.font='bold 58px '+FONT_ZH;g.fillText('海の休日',20,82);
    g.font='23px '+FONT_ZH;g.fillText('環海線　白浜へ。',23,122);g.fillStyle='#d9e8db';g.font='bold 16px Arial';g.fillText('K A N K A I    R A I L W A Y',22,226);
  }
  function decal(priority){
    // Print both signs once. Station names and numbers follow the timetable.
    return new THREE.MeshBasicMaterial({toneMapped:false,map:ctex(384,288,(g,w,h)=>{
      const colour=priority?'#174777':'#0f594e';
      g.fillStyle='#f8f6ea';g.fillRect(0,0,w,h);
      g.fillStyle=colour;g.fillRect(0,0,w,86);
      g.textAlign='center';g.fillStyle='#fff';g.font='bold 44px '+FONT_ZH;
      g.fillText(priority?'優先席':'環海線',w/2,49);
      g.font='bold 21px Arial';g.fillText(priority?'Priority Seats':'KANKAI LINE',w/2,76);
      g.lineCap='round';g.lineJoin='round';
      const line=(col,size,...points)=>{
        g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
        g.strokeStyle=col;g.lineWidth=size;g.stroke();
      };
      const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
      if(priority){
        for(let j=0;j<4;j++){
          const x=19+j*89;
          g.fillStyle='#dfe9f2';g.fillRect(x,101,79,122);
          circle(x+32,121,12,colour);
          line(colour,17,x+28,145,x+25,177,x+53,177,x+59,209);
          line('#ce732d',6,x+10,154,x+10,190,x+42,190);
          if(!j){line(colour,7,x+29,145,x+50,161,x+64,158);line(colour,4,x+63,158,x+70,212);}
          if(j===1){circle(x+53,144,10,colour);line(colour,8,x+26,147,x+42,162,x+56,151);}
          if(j===2)circle(x+40,160,13,colour);
          if(j===3){line(colour,6,x+52,128,x+71,208,x+65,128);line(colour,7,x+29,142,x+40,153,x+63,146);}
        }
        g.fillStyle=colour;g.font='bold 25px '+FONT_ZH;g.fillText('お席をお譲りください',192,263);
      }else{
        const x=i=>44+74*(i<5?i:9-i);
        line('#188a71',11,x(0),128,365,128,365,219,x(9),219);
        STATIONS.forEach((st,i)=>{
          const y=i<5?128:219;
          circle(x(i),y,23,colour);circle(x(i),y,19,'#fff');
          g.fillStyle=colour;g.font='bold 23px Arial';g.fillText(('0'+(i+1)).slice(-2),x(i),y+8);
          g.font='bold 21px '+FONT_ZH;g.fillText(st.name,x(i),y+49,69);
        });
      }
    })});
  }
  function hills(g,w,h){
    g.fillStyle='#ffe0aa';g.fillRect(0,0,w,h);
    g.fillStyle='#e35e37';g.beginPath();g.arc(396,77,58,0,6.29);g.fill();
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=4)g.lineTo(x,h*.5+28*j+Math.cos(x*.012-j)*39+Math.sin(.18*x)*3);
      g.lineTo(w,h);g.fillStyle=['#efab66','#b56036','#663539','#203438'][j];g.fill();
    }
    g.fillStyle='#543838';g.font='bold 54px '+FONT_ZH;g.fillText('湯ノ花温泉',19,68);
    g.fillStyle='#fffde9';g.font='bold 20px Arial';g.fillText('YUNOHANA   /   KANKAI LINE',20,232);
  }
  function display(){
    const g=led.image.getContext('2d');
    g.fillStyle='#10202c';g.fillRect(0,0,768,128);g.fillStyle='#eeb445';g.fillRect(2,2,12,124);
    g.font='bold 34px '+FONT_ZH;g.fillStyle='#c5d2df';g.fillText('環海線　1742M',34,49);
    g.fillStyle='#fff';g.font='bold 45px '+FONT_ZH;g.fillText('次は　'+L().to.name,34,105);
    g.fillStyle='#b33028';g.fillRect(409,6,353,116);g.fillStyle='#fff';g.font='bold 46px '+FONT_ZH;
    g.fillText('急停車します',440,65);g.font='bold 24px Arial';g.fillText('HOLD ON',525,102);led.needsUpdate=true;
  }
  function make(){
    room=ebScene=new THREE.Scene();room.background=C(0x8599a1);room.userData.exposure=1.03;
    ebCam=new THREE.PerspectiveCamera(57,1,.035,35);
    skylight=new THREE.HemisphereLight(0xfff8ed,0xb6b0ae,1.12);room.add(skylight);
    const sun=new THREE.DirectionalLight(0xffefd8,1.08);sun.position.set(-5,4,3);room.add(sun);
    const shell=new THREE.Group(),metal=new THREE.Group(),lit=new THREE.Group(),paints=new Map();
    function part(group,geo,c,x,y,z,rx=0,ry=0,rz=0){
      if(!paints.has(c))paints.set(c,lam(c));
      const o=new THREE.Mesh(geo,paints.get(c));o.position.set(x,y,z);o.rotation.set(rx,ry,rz);group.add(o);return o;
    }
    const cube=new THREE.BoxGeometry(),rod=new THREE.CylinderGeometry(1,1,1,12);
    function box(x,y,z,w,h,d,c,group=shell){const o=part(group,cube,c,x,y,z);o.scale.set(w,h,d);return o;}
    const pipe=(x,y,z,r,h,rx=0)=>{const o=part(metal,rod,steel,x,y,z,rx);o.scale.set(r,h,r);return o;};
    const plane=(geo,material,x,y,z,ry=0)=>{
      const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.y=ry;room.add(m);return m;
    };
    const vinyl=ctex(256,256,(g,w,h)=>{
      g.fillStyle='#918a80';g.fillRect(0,0,w,h);
      for(let i=0;i<7700;i++){g.fillStyle=i%2?'#ddd6bc51':'#28394335';g.fillRect(Math.random()*w,Math.random()*h,1.6,1.2);}
      g.fillStyle='#26282832';g.fillRect(0,0,w,2);
    },true);
    vinyl.repeat.set(3,18);
    plane(new THREE.PlaneGeometry(2.95,19.5).rotateX(-Math.PI/2),lam(0xffffff,{map:vinyl}),0,0,0);
    for(const d of [-1,1]){
      box(d*.88,.003,0,.019,.005,19.4,0xb3aca0);
      box(d*.696,2.342,0,.177,.053,19.4,steel);
      box(d*.696,2.308,0,.148,.017,19.3,0xfffbec,lit);
      for(let j=-9;j<10;j++)box(d*.696,2.293,j,.174,.025,.019,steel);
      for(let j=0;j<5;j++)box(d*(.27+j*.038),2.353,0,.018,.009,19.4,0x555e61);
    }
    box(0,2.403,0,3,.089,19.52,0xe3dfd3);
    const end=0xb7b3a9;
    box(0,1.2,-9.69,3,2.4,.09,end);box(0,1.02,-9.611,1.21,2.06,.11,dark);
    box(0,1.02,-9.54,1.12,2.01,.06,steel);box(0,1.37,-9.493,.93,.99,.048,0x303b43);
    const out=ctex(2048,256,(g,w,h)=>{
      const paint=()=>{const source=SURFACES.streets.image;
        if(!source)return;
        for(let i=0;i<7;i++)g.drawImage(source,(i%2)*source.width/2,0,source.width/2,source.height/2,300*i,0,302,h);
        g.fillStyle='#b2c1d96b';g.fillRect(0,0,w,h);
        g.fillStyle='#56676f';for(let i=0;i<5;i++)g.fillRect(i*433,0,18,h);
        g.fillStyle='#273d4964';g.fillRect(0,169,w,6);
      };
      g.fillStyle='#a1bdc8';g.fillRect(0,0,w,h);paint();
    },true);
    panorama=out;
    const glass=new THREE.MeshBasicMaterial({map:out,color:0xd4e3ee,toneMapped:false});
    // Fix the beads to the carriage, independently of the passing city.
    glass.onBeforeCompile=s=>{
      s.uniforms.rain=windowRain;s.uniforms.now=windowTime;
      const decl='varying vec2 paneP;\n';
      s.vertexShader=decl+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        paneP=(modelMatrix*vec4(position,1.)).zy;
      `);
      s.fragmentShader=decl+'uniform float rain,now;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        if(rain>.5){
          vec2 tile=paneP*vec2(14.,7.);
          tile.x+=tile.y*.43;
          float id=fract(sin(dot(floor(tile),vec2(12.933,52.1)))*1234.567);
          float age=fract(now*(.32+.45*id)+913.7*id);
          vec2 d=fract(tile)-vec2(.14+.71*id,.84-.68*age*age);
          d.y*=1.49;
          float r=length(d);
          float fade=smoothstep(.01,.16,age)*(1.-smoothstep(.79,1.,age));
          float bead=(1.-smoothstep(.058,.134,r))*fade;
          float trail=(1.-smoothstep(.004,.033,abs(d.x)))*step(0.,d.y)*(1.-smoothstep(.0,.57*age+.01,d.y));
          diffuseColor.rgb*=1.-bead*.64;
          float highlight=1.-smoothstep(.0,.062,length(d-vec2(.017,.042)));
          diffuseColor.rgb+=vec3(.8,.91,1.)*(highlight*bead+.076*trail*fade);
        }
      `);
    };
    const fabric=ctex(128,128,(g,w,h)=>{
      g.fillStyle='#949ba0';g.fillRect(0,0,w,h);
      for(let x=0;x<130;x+=4){g.fillStyle='#dbe2d6';g.fillRect(x,0,1,128);g.fillStyle='#696777';g.fillRect(0,x,128,1);}
      for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=16){
        g.fillStyle='#fddcb05e';g.fillRect(x+4+(y%64?7:0),y+5,4,7);
        g.fillStyle='#293e5664';g.fillRect(x+5,y+18,7,3);
      }
    },true);
    fabric.repeat.set(2,2);
    const lounge=lam(0x346b8d,{map:fabric}),priority=lam(0xbb584b,{map:fabric});
    const pad=PM.roundBox(.483,.108,.447,.043),back=PM.roundBox(.118,.565,.447,.048);
    const seatGroups=[[],[]];
    led=ctex(768,128,()=>{});screen=new THREE.MeshBasicMaterial({map:led,toneMapped:false});
    const scenery=new THREE.MeshBasicMaterial({map:ctex(512,256,poster),toneMapped:false,side:THREE.DoubleSide});
    const autumn=new THREE.MeshBasicMaterial({map:ctex(512,256,hills),toneMapped:false,side:THREE.DoubleSide});
    const signs=[decal(true),decal(false)],placard=new THREE.PlaneGeometry(.39,.2925);
    const bag=PM.roundBox(.276,.258,.503,.042);
    const bench=[-4.774,0,4.774];
    for(const sd of [-1,1]){
      const wall=sd*1.455;
      box(wall,.46,0,.049,.92,19.4,end);box(wall,2.12,0,.048,.578,19.4,0xdedacf);
      box(sd*1.325,2.278,0,.34,.16,19.4,white).rotation.z=sd*.45;
      for(const y of [.935,1.847])box(sd*1.411,y,0,.06,.04,19.4,steel,metal);
      for(const z of bench){
        const red=z<0;
        box(wall,1.387,z,.052,.91,3.47,dark);
        const pane=new THREE.PlaneGeometry(3.155,.829);
        const uv=pane.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,.33*uv.getX(i)+z*.1);
        plane(pane,glass,sd*1.418,1.39,z,-sd*Math.PI/2);
        for(const off of [-1.596,0,1.596])box(sd*1.405,1.393,z+off,.064,.89,.048,steel,metal);
        for(const y of [.972,1.785]){
          box(sd*1.392,y,z,.051,.021,3.18,0x373f43);
          box(sd*1.371,y+.014,z,.016,.011,3.18,chrome,metal);
        }
        for(const edge of [-1,1]){
          const u=z+.776*edge;
          box(sd*1.381,1.644,u,.038,.046,.158,0x4c5657,metal);
          box(sd*1.354,1.653,u,.033,.021,.109,chrome,metal);
          for(const r of [-1,1])box(sd*1.346,1.642,u+r*.057,.012,.016,.016,0x414445);
        }
        box(sd*1.405,1.638,z,.066,.031,3.19,steel,metal);
        box(sd*1.23,.221,z,.435,.416,3.225,0x8b9498);
        box(sd*1.079,.086,z,.143,.164,3.245,0x313336);
        for(let i=-3;i<=3;i++){
          const group=seatGroups[red?1:0];
          const m=part(shell,pad,0xffffff,sd*1.178,.453,z+.456*i);m.updateMatrix();group.push(m.matrix);shell.remove(m);
          const b=part(shell,back,0xffffff,sd*1.358,.735,z+.456*i,0,0,-sd*.086);b.updateMatrix();group.push(b.matrix);shell.remove(b);
        }
        for(let j=0;j<6;j++)pipe(sd*(1.025+j*.075),1.878,z,.009,3.29,Math.PI/2);
        for(let j=-3;j<=3;j++){
          const u=z+.456*j;
          box(sd*.945,.391,u,.029,.019,.436,steel,metal);
          box(sd*.936,.363,u,.019,.012,.382,0x384854);
          box(sd*1.195,1.879,u,.436,.021,.023,chrome,metal);
          for(const edge of [-1,1])box(sd*.944,.455,u+.201*edge,.016,.058,.01,red?0xe0865d:0x69959e);
        }
        box(sd*1.011,1.891,z,.032,.046,3.37,chrome,metal);
        if(z<=0){
          const base=z+(sd===1?-.702:.447);
          part(shell,bag,sd===1?0x7b4d34:0x316560,sd*1.197,2.025,base);
          for(const e of [-1,1]){
            box(sd*1.197,2.024,base+.168*e,.282,.266,.025,0x372d2a);
            box(sd*1.051,2.04,base+.168*e,.011,.059,.032,0xc49c55,metal);
            box(sd*1.171,2.171,base+.073*e,.027,.044,.02,dark);
          }
          box(sd*1.171,2.196,base,.027,.02,.158,dark);
        }
        for(const edge of [-1,1]){
          box(sd*1.194,.594,z+1.65*edge,.581,1.188,.061,white);
          const face=z+1.65*edge;
          box(sd*1.194,1.19,face,.581,.028,.078,steel,metal);
          box(sd*1.184,.17,face,.551,.31,.072,steel,metal);
          for(let j=0;j<4;j++)box(sd*1.185,.201+j*.028,face,.431,.012,.079,dark);
          box(sd*1.185,.673,face,.544,.012,.066,0x718782);
          if(edge===1&&z<=0){
            box(sd*1.147,.968,face+.033,.408,.312,.012,0x82918f);
            plane(placard,signs[sd<0?0:1],sd*1.147,.968,face+.042);
          }
          pipe(sd*.899,1.14,face,.021,2.27);
          for(const y of [.472,1.179,1.88])pipe(sd*.899,y,face,.029,.059);
          if(red)box(sd*.898,1.373,face,.051,.304,.051,0xf1ac36);
          box(sd*.955,1.879,face,.162,.035,.04,steel,metal);
          pipe(sd*.927,1.14,z+.683*edge,.016,2.29);
          plane(new THREE.PlaneGeometry(.907,.304),edge*sd===1?scenery:autumn,sd*1.408,2.04,z+edge*.83,-sd*Math.PI/2);
        }
      }
      for(const f of DOOR_F){
        const z=(f-.5)*CAR_L;
        box(wall,1.032,z,.11,2.069,1.43,dark);
        for(const e of [-1,1]){
          const centre=z+e*.335;
          box(sd*1.386,1.014,centre,.046,2.028,.644,0x9da6a4,metal);
          box(sd*1.359,1.365,centre,.029,.806,.452,dark);
          plane(new THREE.PlaneGeometry(.39,.741),glass,sd*1.334,1.37,centre,-sd*Math.PI/2);
          box(sd*1.342,1.02,z+e*.016,.028,2.027,.033,dark);
          box(sd*1.337,.896,centre,.021,.039,.63,chrome,metal);
          box(sd*1.352,.118,centre,.046,.159,.64,steel,metal);
          box(sd*1.343,.486,z+e*.049,.018,.911,.062,0xf3b93c);
        }
        box(sd*1.249,.007,z,.439,.01,1.334,0xfcca49);
        box(sd*1.379,2.156,z,.127,.279,1.466,dark);
        plane(new THREE.PlaneGeometry(1.31,.219),screen,sd*1.302,2.152,z,-sd*Math.PI/2);
      }
      for(let i=-8;i<=8;i++){
        const z=i*1.09;
        box(sd*.862,2.311,z,.181,.032,1.021,0xabb6b5,metal);
        for(let n=0;n<4;n++)box(sd*(.806+n*.037),2.287,z,.015,.018,.993,0x495259);
        box(sd*.502,2.305,z,.017,.017,1.081,chrome,metal);
      }
      pipe(sd*.669,2.177,0,.017,19.33,Math.PI/2);
    }
    for(let i=0;i<2;i++){
      const matrices=seatGroups[i];
      for(let k=0;k<2;k++){
        const im=new THREE.InstancedMesh(k?back:pad,i?priority:lounge,matrices.length/2);
        for(let j=k;j<matrices.length;j+=2)im.setMatrixAt(j>>1,matrices[j]);
        im.frustumCulled=false;room.add(im);
      }
    }
    for(const z of [-7.6,-5.32,-2.9,.13,3.2]){
      for(const sd of [-1,1])box(sd*.376,2.259,z,.012,.225,.012,dark);
      if(z===.13||z===-5.32){
        box(0,2.08,z,1.17,.238,.083,dark);
        box(0,1.963,z,1.172,.016,.087,steel,metal);
        plane(new THREE.PlaneGeometry(1.11,.194),screen,0,2.08,z+.045);
      }else plane(new THREE.PlaneGeometry(.788,.328),z===-2.9?autumn:scenery,0,2.054,z);
      box(0,2.345,z,.46,.026,1.374,0xc9c6bd);
      for(let i=-6;i<=6;i++)box(0,2.329,z+i*.091,.39,.007,.021,0x696c68);
    }
    for(const [parts,mat] of [[shell,new THREE.MeshLambertMaterial({vertexColors:true})],[metal,new THREE.MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x666666})],[lit,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})]]){
      if(parts===metal)FINISH.surface(mat);
      room.add(new THREE.Mesh(bakeGroup(parts),mat));
    }
    const h=new THREE.Group();box(0,-.142,0,.03,.274,.012,white,h);
    part(h,new THREE.TorusGeometry(.074,.013,7,20),white,0,-.35,0,0,Math.PI/2);
    box(0,-.018,0,.048,.048,.052,dark,h);
    box(0,-.247,0,.038,.056,.021,0x86634a,h);
    for(const sd of [-1,1]){
      box(0,-.077,sd*.008,.021,.079,.006,0xc9bca4,h);
      box(0,-.244,sd*.012,.013,.012,.006,chrome,h);
    }
    handles=new THREE.InstancedMesh(bakeGroup(h),new THREE.MeshPhongMaterial({vertexColors:true,shininess:29}),64);
    handles.frustumCulled=false;room.add(handles);
    warning=new THREE.PointLight(0xff6c37,0,4);warning.position.set(.58,2.2,1.25);room.add(warning);
    addPassengers();
  }
  function seated(q){
    // Pose the thigh horizontally around the hip. Each copy owns its
    // deformed legs, while clothes and heads still use the common meshes.
    for(const limb of q.legs.slice(0,2)){
      const m=limb.g.children[0],g=m.geometry.clone(),a=g.attributes.position;
      for(let i=0;i<a.count;i++){
        const y=a.getY(i),z=a.getZ(i),f=smooth((-y-.285)/.096);
        a.setY(i,THREE.MathUtils.lerp(z+.056*y,y+.322,f));
        a.setZ(i,THREE.MathUtils.lerp(-y,.353+z,f));
      }
      g.morphAttributes={};g.computeVertexNormals();g.computeBoundingSphere();
      m.geometry=g;m.material=lam(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
    }
  }
  // The right paw is wrapped around a fixed grab pole. Solve in carriage
  // coordinates so the grip stays fixed even when the torso pitches and turns.
  function ridingGrip(q){
    const V=THREE.Vector3,arm=q.legs[2].g;
    arm.visible=false;
    const root=new THREE.Group(),round=new THREE.SphereGeometry(1,14,10);
    function pad(color,x,y,z,w,h,d,tilt=0){
      const p=new THREE.Mesh(round,lam(color));p.scale.set(w,h,d);
      p.position.set(x,y,z);p.rotation.z=tilt;root.add(p);
    }
    // Thumb opposes the curled digits on the train side of the stanchion.
    pad(0xd68a46,.029,-.014,.016,.041,.052,.033,.53);
    pad(0xe5a15e,.027,.016,-.017,.023,.032,.017,.64);
    for(let j=0;j<4;j++){
      const y=.031-.017*j;
      pad(j===3?0xbd7239:0xe09754,-.007,y,.029,.032-j*.001,.011,.015,.08);
      pad(0xd78843,-.031,y,.012,.012,.011,.023);
    }
    const mat=new THREE.MeshLambertMaterial({vertexColors:true});
    const palm=new THREE.Mesh(bakeGroup(root),mat);
    palm.position.set(-.899,1.376,1.65);room.add(palm);
    const s=new V(),w=new V(-.846,1.331,1.664),e=new V(),axis=new V(),hint=new V();
    const count=42,sides=18,geo=new THREE.BufferGeometry();
    const rings=Array.from({length:count},()=>new V());
    const positions=new THREE.BufferAttribute(new Float32Array(count*sides*3),3).setUsage(THREE.DynamicDrawUsage);
    const index=[],colours=[],radii=[],cs=[],sn=[];
    const wool=C(COMMUTERS.looks[0][2]),shirt=C(0xe0e0d6);
    for(let j=0;j<sides;j++){cs.push(Math.cos(2*Math.PI*j/sides));sn.push(Math.sin(2*Math.PI*j/sides));}
    for(let i=0;i<count;i++){
      const u=i/(count-1);
      for(let j=0;j<sides;j++){
        const a=i*sides+j,b=i*sides+(j+1)%sides;
        if(i)index.push(a-sides,b-sides,a,a,b-sides,b);
        const crease=Math.exp(-(((u-.536)*10)**2))*Math.sin(113*u+sn[j]*3);
        const cuff=i>=count-3,hem=i===count-4;
        const shoulder=.071+.013*Math.exp(-(((u-.118)*10)**2));
        const radius=(cuff?.036:hem?.045:shoulder-.029*u)*(.37+.63*smooth(u/.14));
        radii.push(radius*(1+.045*crease+.012*Math.sin(85*u+cs[j]*4)));
        const tone=(cuff?shirt:wool).clone().multiplyScalar((hem?.69:1)+.102*crease+.027*Math.sin(13*j+u*15));
        colours.push(tone.r,tone.g,tone.b);
      }
    }
    geo.setAttribute('position',positions);geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    geo.setIndex(index);
    const fabric=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:9,specular:0x080a0d}));
    fabric.frustumCulled=false;room.add(fabric);
    const upper=new V(),lower=new V(),tan=new V(),N=new V(),B=new V(),p=new V(),up=new V(0,0,1);
    const t0=.36,t1=.70;
    return tension=>{
      q.G.updateWorldMatrix(true,false);
      s.copy(arm.position);s.x+=.033;s.y-=.047-.012*tension;s.z+=.014;
      s.applyMatrix4(q.G.matrixWorld);
      axis.subVectors(w,s);
      const distance=axis.length(),a=.226*q.k,b=.214*q.k;
      axis.normalize();
      // Bend outward and below the line from shoulder to wrist. A small
      // rearward component leaves room between the sleeve and the muzzle.
      hint.set(-.52,-1.37,-.59+.094*tension);
      hint.addScaledVector(axis,-hint.dot(axis)).normalize();
      const along=(distance*distance+a*a-b*b)/(2*distance);
      e.copy(s).addScaledVector(axis,along).addScaledVector(hint,Math.sqrt(Math.max(0,a*a-along*along)));
      upper.lerpVectors(s,e,t0/.53);lower.lerpVectors(e,w,(t1-.53)/.47);
      for(let i=0;i<count;i++){
        const u=i/(count-1),r=rings[i];
        if(u<t0)r.lerpVectors(s,upper,u/t0);
        else if(u>t1)r.lerpVectors(lower,w,(u-t1)/(1-t1));
        else{
          const f=(u-t0)/(t1-t0);
          r.copy(upper).multiplyScalar((1-f)**2).addScaledVector(e,2*f*(1-f)).addScaledVector(lower,f*f);
        }
      }
      // Transport a continuous cuff-to-shoulder frame along the elbow arc.
      N.copy(up);
      for(let i=0;i<count;i++){
        tan.subVectors(rings[Math.min(count-1,i+1)],rings[Math.max(0,i-1)]).normalize();
        B.crossVectors(tan,N).normalize();N.crossVectors(B,tan).normalize();
        for(let j=0;j<sides;j++){
          const n=i*sides+j,r=radii[n];
          p.copy(rings[i]).addScaledVector(N,r*cs[j]).addScaledVector(B,r*sn[j]);
          positions.setXYZ(n,p.x,p.y,p.z);
        }
      }
      positions.needsUpdate=true;geo.computeVertexNormals();
    };
  }
  function addPassengers(){
    const people=[];
    for(let i=0;i<8;i++)people.push([seating[i],i%2?1.148:-1.148,[.98,1.17,.04,-.27,-.935,-1.129,-3.65,-4.15][i],true]);
    people.push([0,-.47,1.61],[8,.264,1.17],[10,-.382,-1.179],[17,.225,-2.53],[18,-.24,-3.83],[3,.34,-5.31],[11,-.15,-6.56]);
    people.push([5,.49,-.293],[2,-.41,-2.39]);
    for(const [i,x,z,sit] of people){
      const [kind,height]=COMMUTERS.looks[i],o=LP.build(kind,{variant:i,height:sit?1.574:height});
      const q=o.userData.lp;if(sit)seated(q);
      // Bags are on the racks. Mirror the empty sleeve without cloning
      // the entire character or changing the street and platform meshes.
      const left=q.legs[2].g.children[0],right=q.legs[3].g.children[0];
      right.geometry=left.geometry;right.scale.x=-1;
      if(!sit&&i===8){
        hinge(q.legs[0].g,-.35,.017,2.18);
        hinge(q.legs[1].g,-.35,.017,2.18);
      }
      for(const arm of q.legs.slice(2))hinge(arm.g,-.238,-.037,-1.2);
      const angle=sit?-Math.sign(x)*Math.PI/2:i===8?0:i===0?.15:-x*.887;
      o.rotation.y=angle;o.position.set(x,sit?.497-.733*q.k:0,z);room.add(o);
      const blob=new THREE.Mesh(new THREE.PlaneGeometry(.89,.78).rotateX(-Math.PI/2),shadeMat(.81));
      blob.position.set(sit?.727*Math.sign(x):x,.012,z);room.add(blob);
      cast.push({o,x,z,sit,q,angle,hold:!sit&&i===0?ridingGrip(q):null,phase:cast.length*.053,blob,extra:cast.length>=15});
    }
  }
  function begin(){
    if(!room)make();
    display();
    const night=TOD==='night'||inTunnel();
    windowRain.value=WX==='rain'&&!inTunnel()?1:0;
    skylight.intensity=night?.83:windowRain.value?.94:1.14;
    const exterior=room.children.find(o=>o.material?.map===panorama);
    exterior.material.color.copy(C(night?0x39455b:windowRain.value?0x839ba8:TOD==='dusk'?0xe2ab8e:0xbac9d7));
    ebCine={t:0,at:pos,entrySpeed:v,halt:null,brace:0,phi:0,omega:0};
  }
  // Smoothly weight the sleeve and trouser fabric across the joint.
  // Reuse each morph on both sides and only allocate during cabin setup.
  const joints=new WeakMap();
  function hinge(limb,y,z,angle){
    const m=limb.children[0],source=m.geometry;
    if(!joints.has(source)){
      const g=source.clone(),p=g.attributes.position,b=p.clone();
      for(let i=0;i<p.count;i++){
        const dy=p.getY(i)-y,dz=p.getZ(i)-z,k=angle*smooth((.058-dy)/.117);
        b.setY(i,y+dy*Math.cos(k)-dz*Math.sin(k));
        b.setZ(i,z+dy*Math.sin(k)+dz*Math.cos(k));
      }
      g.morphAttributes.position=[b];g.computeBoundingSphere();joints.set(source,g);
    }
    m.geometry=joints.get(source);m.material=COMMUTERS.flex;m.updateMorphTargets();
  }
  const hand=new THREE.Vector3(),goal=new THREE.Vector3();
  const grip=new THREE.Quaternion(),offset=new THREE.Vector3();
  // The same elbow rotation used in hinge() gives the palm's rest vector
  // at any morph weight. The shoulder only supplies the remaining rotation.
  function aim(arm,x,y,z,bend,weight=1){
    const dy=-.242,dz=.086,c=Math.cos(-1.2),s=Math.sin(-1.2);
    hand.set(0,-.48+bend*(dy*c-dz*s-dy),.049+bend*(dy*s+dz*c-dz));
    const m=arm.children[0];m.morphTargetInfluences[0]=bend;
    arm.parent.updateWorldMatrix(true,false);
    goal.set(x,y,z);arm.parent.worldToLocal(goal).sub(arm.position);
    const extension=clamp(goal.length()/hand.length(),.96,1.05);
    grip.setFromUnitVectors(hand.normalize(),goal.normalize());
    arm.quaternion.slerp(grip,weight);arm.scale.setScalar(1+(extension-1)*weight);
  }
  // Solve the knee against the actual shoe in world space. Animated
  // vertex heights are linear in the morph weight, so the largest required
  // weight puts the lowest point on the floor without iterative IK.
  function plant(leg,lift){
    const m=leg.children[0],g=m.geometry,p=g.attributes.position,b=g.morphAttributes.position[0];
    m.updateWorldMatrix(true,false);
    const e=m.matrixWorld.elements;
    let bend=0;
    for(let j=0;j<p.count;j++){
      const y=p.getY(j),z=p.getZ(j),rise=(b.getY(j)-y)*e[5]+(b.getZ(j)-z)*e[9];
      if(rise<=.0001)continue;
      const h=e[13]+p.getX(j)*e[1]+y*e[5]+z*e[9];
      bend=Math.max(bend,(lift-h)/rise);
    }
    m.morphTargetInfluences[0]=Math.min(1,bend);
  }
  function stumble(a,t){
    const {q,o,x,z,blob}=a,k=q.k;
    // First foot plants, palms break the fall, then weight transfers back
    // from one hand to the feet before the shoulders come upright.
    const step=smooth((t-.14)/.55),drop=smooth((t-.47)/.82),rise=smooth((t-3.16)/2.25);
    const down=drop*(1-rise),brace=smooth((t-.56)/.61);
    const lurch=step*(1-smooth((t-4.01)/1.96)),press=.039*Math.exp(-(((t-1.32)*9)**2));
    const kneel=smooth((t-2.62)/.67)*(1-smooth((t-3.34)/1.18));
    const sway=smooth((t-4.91)/.75)*(1-smooth((t-5.73)/.88));
    const pitch=.269*lurch+1.093*down+press-.013*Math.sin(6*t)*down-.074*sway;
    const hipY=q.base+k*(.76-.067*lurch-.262*down-.51*press+.027*kneel);
    const hipZ=z+.158*step+.236*down-.104*kneel-.057*sway;
    o.rotation.set(pitch,0,.039*lurch*(1-drop)+.052*kneel-.025*sway);
    offset.set(0,q.base+.76*k,0).applyQuaternion(o.quaternion);
    o.position.set(x,hipY,hipZ).sub(offset);
    q.head.rotation.x=-.59*down+.143*lurch-.19*kneel+.055*sway;
    q.head.rotation.y=-.21*down-.36*smooth((t-2.1)/.8)+.47*smooth((t-5)/1.74);
    for(let i=0;i<2;i++){
      const side=i?1:-1,leg=q.legs[i].g,arm=q.legs[i+2].g;
      const split=i?Math.sin(Math.PI*step)*.323:.16*kneel;
      leg.rotation.x=-pitch-.41*down+split-.165*lurch;
      leg.scale.y=1-.074*lurch;
      plant(leg,.003+(i?.061*Math.sin(Math.PI*step):.057*Math.sin(Math.PI*rise)));
      const catching=brace*(1-smooth((t-3.12-i*.19)/1.19));
      arm.rotation.x=-1.36*lurch-.079+.16*sway;arm.rotation.z=side*(.26*lurch+.13*sway);
      aim(arm,x+side*.223,.064,hipZ+.489*k+side*.027,.123+.022*down+.11*kneel,catching);
    }
    blob.position.z=hipZ+.211*down;blob.scale.set(1+.16*down,1+.51*down,1);
  }
  function update(dt){
    const b=ebCine;b.t+=dt;const t=b.t;
    const brake=v>.1?clamp(-comfA,0,1.75):0;
    // The hand stays braced briefly as the train settles at zero speed.
    b.brace+=(brake-b.brace)*(1-Math.exp(-dt*(brake>b.brace?15:7)));
    if(v<=.1&&b.halt===null)b.halt=t;
    const stopAge=b.halt===null?0:t-b.halt;
    const recoil=Math.sin(stopAge*7)*Math.exp(-stopAge*2.8);
    for(let j=0;j<4;j++){
      const torque=brake*Math.cos(b.phi)-9.81*Math.sin(b.phi);
      b.omega+=(torque/.357-1.19*b.omega)*dt*.25;b.phi+=b.omega*dt*.25;
    }
    windowTime.value=t;
    panorama.offset.x=(pos-b.at)*.026;
    warning.intensity=.34+.24*Math.sin(t*10.5);
    const pulse=1-Math.exp(-t*7),release=1-smooth((t-4.68)/2.32);
    for(let i=0;i<64;i++){
      dummy.position.set(i%2?.669:-.669,2.177,-8.81+(i>>1)*.561);
      dummy.rotation.set(b.phi+.026*Math.sin(5.6*t+i)*pulse,.16*Math.sin(i*16.31),.027*Math.sin(t*5+i*2.68));
      dummy.scale.set(1,.93+.09*Math.sin(i*.34),1);dummy.updateMatrix();handles.setMatrixAt(i,dummy.matrix);
    }
    handles.instanceMatrix.needsUpdate=true;
    for(const a of cast){
      if(a.extra){a.o.visible=RUSH;a.blob.visible=RUSH;if(!RUSH)continue;}
      const {o,q,x,phase,sit}=a,sd=Math.sign(x);
      const age=Math.max(0,t-.086-phase*.39),u=age*5.72;
      const watch=smooth((age-.82-phase*.39)/.87)*(1-smooth((age-4.61)/1.73));
      const breathe=Math.sin(age*3.09+phase*14.2)*.017;
      const effort=(1-Math.exp(-u)*Math.cos(u))*(.44+.56*b.brace/1.56)*release-.26*recoil;
      const pitching=(.8+.2*Math.cos(phase*17.3))*effort*(.109+.168*Math.sin(age*6.37)*Math.exp(-age*1.36));
      LP.pose(o,'stand',0);
      q.head.rotation.y=-sd*((sit?.82:.286)*effort+.13*Math.sin(t+phase))+(sit?-.27*sd:.18)*watch;
      q.head.rotation.x=.093*effort+.043*Math.sin(age*5)*pulse+.241*watch+breathe;
      if(!sit&&q.variant===8&&b.entrySpeed>=7){
        stumble(a,t);
      }else if(sit){
        for(const j of [2,3])q.legs[j].g.children[0].morphTargetInfluences[0]=.57+.19*effort;
        o.rotation.z=-sd*(pitching*.58+breathe);o.rotation.x=.096*watch;
        q.legs[2].g.rotation.x=-.72-.34*effort;q.legs[3].g.rotation.x=-.58-.141*effort;
      }else{
        o.rotation.x=pitching+.026*watch+breathe;o.rotation.z=-sd*.032*watch;o.position.set(x,0,a.z+.047*effort);
        a.blob.scale.setScalar(1);
        q.legs[2].g.scale.setScalar(1);q.legs[3].g.scale.setScalar(1);
        for(let i=0;i<2;i++){
          const leg=q.legs[i].g,bracing=(i===0)===(sd<0);
          leg.rotation.x=bracing?-.295*effort:.103*effort;
          leg.scale.y=1/Math.max(.87,Math.cos(leg.rotation.x+pitching));
        }
        const arm=q.legs[2].g;
        const reach=.6+.4*Math.cos(phase*14.85);
        arm.rotation.x=-.125-(.461+reach*.421)*effort;
        arm.rotation.z=-.089-(.075+reach*.313)*effort;
        arm.rotation.y=(.24-reach*.55)*effort;
        q.legs[3].g.rotation.z=.066+.214*effort;
        q.legs[3].g.rotation.x=-.023-.42*effort;
        arm.children[0].morphTargetInfluences[0]=.19+.26*effort;
        q.legs[3].g.children[0].morphTargetInfluences[0]=.12+.59*effort;
        if(a.hold){
          // Shift weight through bent hips, rather than swinging from the ankles.
          const lean=.64*pitching+.022*watch;
          o.rotation.set(lean+breathe*.4,a.angle-.09*effort,.017*effort);
          o.position.z=a.z+.032*effort;
          o.position.y=-.017*effort;
          for(let i=0;i<2;i++){
            const foot=q.legs[i].g;
            foot.rotation.x=(i?.132:-.213)*effort-lean;
            foot.scale.y=(1-.022*effort)/Math.cos(foot.rotation.x+lean);
          }
          a.hold(effort);
        }
        a.blob.position.z=o.position.z;
      }
      if(q.eyes)q.eyes.morphTargetInfluences[0]=Math.max(0,1-Math.abs(age-.209)*12,1-Math.abs(age-1.06-phase*.68)*10,1-Math.abs(age-4.3-phase)*11);
    }
    const kick=.048*Math.sin(t*12)*Math.exp(-t*2.25)-.038*recoil;
    const fast=b.entrySpeed>=7;
    const follow=fast?smooth((t-.31)/.98)*(1-smooth((t-3.43)/2.15)):0;
    const push=smooth((t-.18)/3.18),pull=smooth((t-4.88)/2.62);
    ebCam.aspect=W/H;ebCam.fov=(W<H?63:54)+4*follow-2*push+2*pull;
    ebCam.updateProjectionMatrix();
    ebCam.position.set(.06+.17*push-.31*pull,1.345-.34*follow+kick,(W<H?4.91:3.95)-.18*push+.42*pull);
    ebCam.lookAt(-.024+.12*follow,1.21-.626*follow+kick,.632);ebCam.rotateZ(kick*.38);
    if(t>=EB_DURATION)ebCine=null;
  }
  function prepare(){
    if(scheduled||room)return;
    scheduled=true;
    const build=()=>{if(!room)make();};
    if(window.requestIdleCallback)window.requestIdleCallback(build,{timeout:2400});
    else setTimeout(build,650);
  }
  return {begin,update,prepare};
})();
function startEB(){
  if(ebShown||ebCine||camMode!=='cab')return;
  up();ebShown=true;SALOON.begin();oneShot('relay',.95,1.01,-.21,0);
  thunk(.26);burst(812,'bandpass',.53,.214,0);hiss(.13,1.21);
}
function updateEB(dt){SALOON.update(dt);}
function drawEBHud(){
  const g=hx,t=ebCine?.t||0,x=LY.left+10,y=LY.yTop+8,w=LY.right-x-10;
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  g.save();g.globalAlpha=clamp(Math.min(t*7,(EB_DURATION-t)*5),0,1);
  const band=g.createLinearGradient(0,H-115,0,H);
  band.addColorStop(0,'#06101700');band.addColorStop(1,'#03121bed');g.fillStyle=band;g.fillRect(0,H-115,W,115);
  enamel(g,x,y,Math.min(262,w),45,6,'#251a1af2','#fe795b');
  enamel(g,x+7,y+7,40,31,3,'#c53928');ink(g,'EB',x+27,y+23,16);
  ink(g,EV.collisionBrake?txt('碰撞・緊急煞車','衝突・非常制動'):txt('緊急煞車','非常ブレーキ'),x+57,y+14,14,'#fff3e9','left');
  ink(g,txt('請握緊扶手','手すりにおつかまりください'),x+57,y+32,10,'#ffccaf','left',600,115);
  ink(g,Math.round(v*3.6)+' km/h',x+248,y+23,14,'#fff','right');
  const by=H-LY.bottom-42;
  ink(g,'乗り心地   '+Math.floor(comfort)+'%',x,by,16,comfortColor(comfort),'left');
  enamel(g,x,by+16,149,4,2,'#4b5057');if(comfort>0)enamel(g,x,by+16,comfort*1.49,4,2,comfortColor(comfort));
  g.restore();
}
