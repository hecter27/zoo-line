// A separate, reusable carriage interior. The camera faces the leading end
// (-Z); people and suspended fittings respond to the same deceleration.
const SALOON=(()=>{
  let room,cast=[],handles,panorama,warning,led,screen,skylight,scheduled=false;
  const white=0xf1ece2,steel=0x999f9e,chrome=0xe0e3dd,dark=0x273235;
  const seating=[1,8,6,3,10,11,9,5];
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
    const fabric=ctex(128,128,(g,w,h)=>{
      g.fillStyle='#949ba0';g.fillRect(0,0,w,h);
      for(let x=0;x<130;x+=4){g.fillStyle='#dbe2d6';g.fillRect(x,0,1,128);g.fillStyle='#696777';g.fillRect(0,x,128,1);}
    },true);
    fabric.repeat.set(4,4);
    const lounge=lam(0x346b8d,{map:fabric}),priority=lam(0xbb584b,{map:fabric});
    const pad=PM.roundBox(.483,.108,.447,.043),back=PM.roundBox(.118,.565,.447,.048);
    const seatGroups=[[],[]];
    led=ctex(768,128,()=>{});screen=new THREE.MeshBasicMaterial({map:led,toneMapped:false});
    const scenery=new THREE.MeshBasicMaterial({map:ctex(512,256,poster),toneMapped:false,side:THREE.DoubleSide});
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
        box(sd*1.405,1.638,z,.066,.031,3.19,steel,metal);
        box(sd*1.23,.221,z,.435,.416,3.225,0x8b9498);
        box(sd*1.079,.086,z,.143,.164,3.245,0x313336);
        for(let i=-3;i<=3;i++){
          const group=seatGroups[red?1:0];
          const m=part(shell,pad,0xffffff,sd*1.178,.453,z+.456*i);m.updateMatrix();group.push(m.matrix);shell.remove(m);
          const b=part(shell,back,0xffffff,sd*1.358,.735,z+.456*i,0,0,-sd*.086);b.updateMatrix();group.push(b.matrix);shell.remove(b);
        }
        for(let j=0;j<6;j++)pipe(sd*(1.025+j*.075),1.878,z,.009,3.29,Math.PI/2);
        for(const edge of [-1,1]){
          box(sd*1.194,.594,z+1.65*edge,.581,1.188,.061,white);
          pipe(sd*.899,1.14,z+1.65*edge,.021,2.27);
          pipe(sd*.927,1.14,z+.683*edge,.016,2.29);
          plane(new THREE.PlaneGeometry(.907,.304),scenery,sd*1.408,2.04,z+edge*.83,-sd*Math.PI/2);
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
          box(sd*1.343,.486,z+e*.049,.018,.911,.062,0xf3b93c);
        }
        box(sd*1.249,.007,z,.439,.01,1.334,0xfcca49);
        box(sd*1.379,2.156,z,.127,.279,1.466,dark);
        plane(new THREE.PlaneGeometry(1.31,.219),screen,sd*1.302,2.152,z,-sd*Math.PI/2);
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
      plane(new THREE.PlaneGeometry(.788,.328),scenery,0,2.054,z);
    }
    for(const [parts,mat] of [[shell,new THREE.MeshLambertMaterial({vertexColors:true})],[metal,new THREE.MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x666666})],[lit,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})]]){
      room.add(new THREE.Mesh(bakeGroup(parts),mat));
    }
    const h=new THREE.Group();box(0,-.142,0,.03,.274,.012,white,h);
    part(h,new THREE.TorusGeometry(.074,.013,7,20),white,0,-.35,0,0,Math.PI/2);
    box(0,-.018,0,.048,.048,.052,dark,h);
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
  function addPassengers(){
    const people=[];
    for(let i=0;i<8;i++)people.push([seating[i],i%2?1.148:-1.148,[.98,1.17,.04,-.27,-.935,-1.129,-3.65,-4.15][i],true]);
    people.push([0,-.35,1.725],[8,.319,.48],[10,-.382,-1.179],[13,.225,-2.53],[12,-.24,-3.83],[3,.34,-5.31],[11,-.15,-6.56]);
    people.push([5,.483,2.38],[2,-.41,-2.39]);
    for(const [i,x,z,sit] of people){
      const [kind,height]=COMMUTERS.looks[i],o=LP.build(kind,{variant:i,height:sit?1.574:height});
      const q=o.userData.lp;if(sit)seated(q);
      const angle=sit?-Math.sign(x)*Math.PI/2:-x*.887;
      o.rotation.y=angle;o.position.set(x,sit?.497-.733*q.k:0,z);room.add(o);
      const blob=new THREE.Mesh(new THREE.PlaneGeometry(.89,.78).rotateX(-Math.PI/2),shadeMat(.81));
      blob.position.set(sit?.727*Math.sign(x):x,.012,z);room.add(blob);
      cast.push({o,x,z,sit,q,angle,phase:cast.length*.053,blob,extra:cast.length>=15});
    }
  }
  function begin(){
    if(!room)make();
    display();
    const night=TOD==='night'||inTunnel();
    skylight.intensity=night?.83:1.14;
    const exterior=room.children.find(o=>o.material?.map===panorama);
    exterior.material.color.copy(C(night?0x39455b:TOD==='dusk'?0xe2ab8e:0xbac9d7));
    ebCine={t:0,at:pos,entrySpeed:v,phi:0,omega:0};
  }
  const shoulder=new THREE.Vector3(),grasp=new THREE.Vector3(),palm=new THREE.Vector3(0,-.48,.049);
  const length=palm.length();palm.normalize();
  function holdRail(arm){
    // The outer arm stays on the seat-end pole as the shoulder pitches.
    // Solve the height of a reachable point on the vertical cylinder.
    arm.parent.updateWorldMatrix(true,false);
    const frame=arm.parent.matrixWorld;
    shoulder.copy(arm.position).applyMatrix4(frame);
    const span=length*arm.parent.scale.y;
    const x=-.899,z=1.65,r2=(x-shoulder.x)**2+(z-shoulder.z)**2;
    grasp.set(x,shoulder.y+Math.sqrt(Math.max(.0001,span*span-r2)),z);
    arm.parent.worldToLocal(grasp).sub(arm.position);
    arm.quaternion.setFromUnitVectors(palm,grasp.normalize());
  }
  function update(dt){
    const b=ebCine;b.t+=dt;const t=b.t;
    const brake=v>.1?clamp(-comfA,0,1.75):0;
    for(let j=0;j<4;j++){
      const torque=brake*Math.cos(b.phi)-9.81*Math.sin(b.phi);
      b.omega+=(torque/.357-1.19*b.omega)*dt*.25;b.phi+=b.omega*dt*.25;
    }
    panorama.offset.x=(pos-b.at)*.026;
    warning.intensity=.34+.24*Math.sin(t*10.5);
    const pulse=1-Math.exp(-t*7),release=1-smooth((t-2.53)/1.36);
    for(let i=0;i<64;i++){
      dummy.position.set(i%2?.669:-.669,2.177,-8.81+(i>>1)*.561);
      dummy.rotation.set(b.phi+.026*Math.sin(5.6*t+i)*pulse,.16*Math.sin(i*16.31),.027*Math.sin(t*5+i*2.68));
      dummy.scale.set(1,.93+.09*Math.sin(i*.34),1);dummy.updateMatrix();handles.setMatrixAt(i,dummy.matrix);
    }
    handles.instanceMatrix.needsUpdate=true;
    for(const a of cast){
      if(a.extra){a.o.visible=RUSH;a.blob.visible=RUSH;if(!RUSH)continue;}
      const {o,q,x,phase,sit}=a,sd=Math.sign(x);
      const age=Math.max(0,t-.086-phase*.263),u=age*6;
      const effort=(1-Math.exp(-u)*Math.cos(u))*(.44+.56*brake/1.56)*release;
      const pitching=(.8+.2*Math.cos(phase*17.3))*effort*(.109+.168*Math.sin(age*6.37)*Math.exp(-age*1.36));
      LP.pose(o,'stand',0);
      q.head.rotation.y=-sd*((sit?.82:.286)*effort+.13*Math.sin(t+phase));
      q.head.rotation.x=.093*effort+.074*Math.sin(t*5)*pulse;
      if(sit){
        o.rotation.z=-sd*pitching*.44;
        q.legs[2].g.rotation.x=-.72-.34*effort;q.legs[3].g.rotation.x=-.58-.141*effort;
      }else{
        o.rotation.x=-pitching;o.position.z=a.z-.077*effort;
        for(let i=0;i<2;i++){
          const leg=q.legs[i].g,bracing=(i===0)===(sd<0);
          leg.rotation.x=bracing?.339*effort:-.184*effort;
          leg.scale.y=1/Math.max(.87,Math.cos(leg.rotation.x-pitching));
        }
        const arm=q.legs[2].g;
        const reach=.6+.4*Math.cos(phase*14.85);
        arm.rotation.x=-.28-(.59+reach*.831)*effort;
        arm.rotation.z=-.089-(.075+reach*.313)*effort;
        arm.rotation.y=(.24-reach*.55)*effort;
        q.legs[3].g.rotation.z=.066+.214*effort;
        q.legs[3].g.rotation.x=-.023-.42*effort;
        if(q.variant===0)holdRail(arm);
        a.blob.position.z=o.position.z;
      }
      if(q.eyes)q.eyes.morphTargetInfluences[0]=Math.max(0,1-Math.abs(age-.209)*12);
    }
    const kick=.057*Math.sin(t*12)*Math.exp(-t*2.25);
    ebCam.aspect=W/H;ebCam.fov=W<H?67:55;ebCam.updateProjectionMatrix();
    ebCam.position.set(.024+.122*Math.sin(.66*t),1.38-.133*pulse+kick,(W<H?4.66:3.56)-.238*pulse-.15*t);
    ebCam.lookAt(-.117,1.16+kick,-.42);ebCam.rotateZ(kick*.32);
    if(t>=4.12)ebCine=null;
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
  ebShown=true;SALOON.begin();oneShot('relay',.95,1.01,-.21,0);
  thunk(.26);burst(812,'bandpass',.53,.214,0);hiss(.13,1.21);
}
function updateEB(dt){SALOON.update(dt);}
function drawEBHud(){
  const g=hx,t=ebCine?.t||0,x=LY.left+10,y=LY.yTop+8,w=LY.right-x-10;
  g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
  g.save();g.globalAlpha=clamp(Math.min(t*7,(4.12-t)*5),0,1);
  const band=g.createLinearGradient(0,H-115,0,H);
  band.addColorStop(0,'#06101700');band.addColorStop(1,'#03121bed');g.fillStyle=band;g.fillRect(0,H-115,W,115);
  enamel(g,x,y,Math.min(262,w),45,6,'#251a1af2','#fe795b');
  enamel(g,x+7,y+7,40,31,3,'#c53928');ink(g,'EB',x+27,y+23,16);
  ink(g,txt('緊急煞車','非常ブレーキ'),x+57,y+14,14,'#fff3e9','left');
  ink(g,txt('請握緊扶手','手すりにおつかまりください'),x+57,y+32,10,'#ffccaf','left',600,115);
  ink(g,Math.round(v*3.6)+' km/h',x+248,y+23,14,'#fff','right');
  const by=H-LY.bottom-42;
  ink(g,txt('乘客舒適度','乗り心地')+'   '+Math.floor(comfort)+'%',x,by,16,comfortColor(comfort),'left');
  enamel(g,x,by+16,149,4,2,'#4b5057');if(comfort>0)enamel(g,x,by+16,comfort*1.49,4,2,comfortColor(comfort));
  ink(g,txt('輕觸返回駕駛艙','タップで運転台へ'),LY.right-12,by+7,12,'#fff','right');g.restore();
}
