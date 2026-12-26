// Car-local front is +Z. The passenger platform is on the +X side.
const EMU=(()=>{
  const shells=new Map(),hardware=new Map();
  const R=CAR_W/2,L=CAR_L/2,H=1.375;
  function shell(own,front,tail){
    const id=own?(front?'cab':tail?'guard':'open'):'closed';
    if(shells.has(id))return shells.get(id);
    const g=new THREE.BufferGeometry(),xyz=[],uv=[],indices=[];
    function quad(p,a,b,c,d){
      const n=xyz.length/3;
      xyz.push(...p.flat());uv.push(a,b,c,b,c,d,a,d);
      indices.push(n,n+1,n+2,n,n+2,n+3);
    }
    function panel(a,b,y=-H,h=H){
      if(b<=a)return;
      quad([[R,y,L-a],[R,y,L-b],[R,h,L-b],[R,h,L-a]],a/CAR_L,.5+y/2.75,b/CAR_L,.5+h/2.75);
    }
    if(own){
      const holes=DOOR_F.map(f=>[f*CAR_L,DOOR_HALF]);
      if(front)holes.unshift([.75,.371]);
      if(tail)holes.push([CAR_L-.75,.371]);
      let last=0;
      for(const [z,r] of holes){
        panel(last,z-r);panel(z-r,z+r,.7);panel(z-r,z+r,-H,-1.342);
        last=z+r;
      }
      panel(last,CAR_L);
    }else panel(0,CAR_L);
    quad([[-R,-H,-L],[-R,-H,L],[-R,H,L],[-R,H,-L]],0,0,1,1);
    g.addGroup(0,indices.length,0);
    for(const e of [1,-1]){
      g.addGroup(indices.length,6,e===1?1:2);
      quad([[-e*R,-H,e*L],[e*R,-H,e*L],[e*R,H,e*L],[-e*R,H,e*L]],0,0,1,1);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    shells.set(id,g);return g;
  }
  const paint=new Map(),unit=new THREE.BoxGeometry();
  function details(group,type,front,tail,own){
    const boxAt=(x,y,z,w,h,d,colour,rx=0,rz=0)=>{
      if(!paint.has(colour))paint.set(colour,lam(colour));
      const o=new THREE.Mesh(unit,paint.get(colour));
      o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);group.add(o);
    };
    const steel=0x9fa9ab,edge=0x434c50,belt=0x20292f,light=0xd9deda;
    boxAt(0,1.009,0,2.94,.116,CAR_L,0x706969);
    for(const side of [-1,1]){
      boxAt(1.472*side,3.748,0,.065,.065,CAR_L,edge);
      boxAt(1.472*side,3.698,0,.042,.021,CAR_L,light);
      boxAt(1.443*side,1.006,0,.088,.096,CAR_L,belt);
      for(const b of [-6.9,6.9]){
        boxAt(side*1.135,.55,b,.2,.16,2.79,0x363b3f);
        for(const a of [-1,1]){
          boxAt(side*1.188,.491,b+a*1.05,.21,.291,.33,edge);
          boxAt(side*1.307,.496,b+a*1.05,.053,.165,.175,0x282b2d);
          boxAt(side*1.182,.739,b+.46*a,.17,.31,.202,0x535d5e);
        }
      }
      for(const f of TRAIN_TYPES[type].doors){
        const z=L-f*CAR_L,x=side*1.477;
        boxAt(x,3.145,z,.061,.084,1.465,edge);
        for(const a of [-1,1])boxAt(x,2.078,z+a*.695,.055,2.06,.052,steel);
        boxAt(x,1.066,z,.1,.044,1.39,0x43464a);
        boxAt(x,3.438,z,.038,.078,.24,0x272c2f);
        boxAt(x+side*.022,3.438,z,.02,.041,.16,0xd59349);
      }
      if(front||tail){
        const e=front?1:-1;
        boxAt(side*1.387,2.912,e*(L+.026),.072,1.54,.106,edge);
        boxAt(side*.904,1.738,e*(L+.039),.64,.258,.088,0x242a30);
        boxAt(side*.904,1.592,e*(L+.087),.63,.03,.062,steel);
        boxAt(side*.931,1.74,e*(L+.09),.328,.142,.043,front?0xfffae7:0xac2022);
        boxAt(side*1.14,1.74,e*(L+.09),.073,.139,.037,0xcc472c);
        boxAt(side*1.021,.787,e*(L+.276),.54,.323,.196,0x555d60);
        boxAt(side*.465,.842,e*(L+.327),.095,.482,.106,belt,0,side*.236);
      }
    }
    if(front||tail){
      const e=front?1:-1;
      boxAt(0,3.768,e*(L+.013),2.81,.087,.15,edge);
      boxAt(0,2.898,e*(L+.035),.053,1.028,.047,0x34404b);
      boxAt(0,1.207,e*(L+.159),2.644,.056,.161,belt);
    }
    for(const z of [-5,0,5])for(let n=-3;n<=3;n++)boxAt(-1.158,.813,z+n*.244,.034,.19,.062,belt);
    if(!own)return;
    if(front||tail){
      const z=(front?1:-1)*(L-.75);
      boxAt(1.537,1.045,z,.369,.042,.769,0xbba262);
      // Guard compartment and switch cabinet visible through the open
      // crew door. Leave a clear passage to the cab floor.
      const end=(tail?-1:1)*(L-.209);
      boxAt(.218,2.349,end,1.204,1.822,.126,0x525d5f);
      boxAt(.218,2.349,end*.995,1.143,1.765,.098,0x969d95);
      boxAt(.218,2.494,end*.989,.874,.507,.031,0x17222a);
      for(let j=0;j<5;j++){
        boxAt(.218,2.006+j*.034,end*.989,.85,.016,.044,0x2f3b3a);
        boxAt(.224+j*.145,2.327,end*.986,.084,.05,.018,j===3?0xf5b741:0x53b485);
      }
      for(let j=0;j<3;j++)boxAt(.218,2.474+j*.063,end*.986,.706,.019,.019,0x788a88);
      for(const a of [-1,1]){
        boxAt(1.483,2.085,z+.395*a,.038,2.099,.025,0x172022);
        boxAt(1.508,2.126,z+.404*a,.049,1.111,.041,0xa8aaa0);
        for(const y of [1.59,2.658])boxAt(1.489,y,z+.404*a,.086,.047,.056,0x636b69);
      }
      boxAt(1.501,3.15,z,.148,.061,.919,0x485456);
      boxAt(1.506,3.116,z,.092,.018,.835,0x929890);
      for(const a of [-1,1])boxAt(1.442,2.079,z+.393*a,.075,2.042,.037,0x636764);
    }
    // The floor bridges the gap. Passengers turn along the aisle behind
    // a solid partition, so there is no painted wall across the entrance.
    for(const end of [-1,1])boxAt(0,2.258,(L-.087)*end,2.897,2.329,.153,0x96948d);
    boxAt(-1.376,2.32,0,.084,2.54,CAR_L,0xaca994);
    boxAt(-1.31,2.543,0,.091,.877,CAR_L,0x344757);
    boxAt(0,3.639,0,2.87,.108,CAR_L,0xcfc9af);
    boxAt(-.921,1.504,0,.666,.135,CAR_L-.36,0x386580);
    boxAt(-1.216,1.784,0,.099,.496,CAR_L-.36,0x2c5370);
    for(const f of DOOR_F){
      const z=L-CAR_L*f;
      boxAt(1.543,1.044,z,.362,.038,1.35,0xcbb873);
      boxAt(1.368,1.07,z,.102,.013,1.342,0xf2bc34);
      boxAt(.874,3.391,z,.144,.05,1.36,0xfffbe7);
      for(const e of [-1,1]){
        boxAt(1.372,2.082,z+e*.709,.2,2.024,.085,0x606462);
        boxAt(1.217,2.02,z+e*.953,.068,1.787,.541,0xddd6c2);
        boxAt(-.55,2.154,z+e*.908,.045,2.055,.045,0xb7b7aa);
        boxAt(-.39,2.981,z+e*.443,.034,.386,.031,light);
        boxAt(-.39,2.766,z+e*.443,.041,.04,.148,0xffbf44);
      }
    }
  }
  const equipMat=new THREE.MeshLambertMaterial({vertexColors:true});
  function assemble(group,key,body,roof,build){
    if(!hardware.has(key)){
      build();
      const solid=o=>o.isMesh&&o!==body&&o!==roof;
      hardware.set(key,bakeGroup(group,false,solid));
      for(const part of [...group.children])if(solid(part))group.remove(part);
    }
    const m=new THREE.Mesh(hardware.get(key),equipMat);m.castShadow=true;group.add(m);
  }
  // Project four detailed panes into the existing materials. The same
  // painted windows feed night emission, so the mullions stay dark.
  const vestibule=ctex(512,352,(g,w,h)=>{g.fillStyle='#8c8e8d';g.fillRect(0,0,w,h);});
  function glaze(fleet,types){
    const img=new Image();
    function paint(tex,scale,draw){
      const src=tex.image,canvas=document.createElement('canvas');
      canvas.width=src.width*scale;canvas.height=src.height*scale;
      const g=canvas.getContext('2d');g.scale(scale,scale);g.drawImage(src,0,0);
      draw(g);tex.image=canvas;tex.needsUpdate=true;
    }
    img.onload=()=>{
      const room=vestibule.image;
      room.getContext('2d').drawImage(img,778,517,748,501,0,0,room.width,room.height);
      vestibule.needsUpdate=true;
      for(const [name,m] of Object.entries(fleet)){
        const t=types[name];
        for(const end of [m.front,m.tail])paint(end.map,2,g=>{
          g.drawImage(img,4,5,760,502,t.mask?10:16,t.mask?39:53,t.mask?236:224,t.mask?107:84);
        });
        function windows(g,lights){
          if(lights){g.fillStyle='#000';g.fillRect(0,0,1024,200);}
          let left=25.6,index=0;
          for(const edge of [...t.doors.map(d=>d*1024-41.792),998.4]){
            const n=Math.max(1,Math.round((edge-left)/(t.mask?95:103)));
            const width=(edge-left)/n;
            for(let j=0;j<n&&width>=30;j++){
              const x=left+j*width+2,w=width-4,h=t.mask?72:62;
              const odd=index++%2;
              g.drawImage(img,odd?774:6,odd?6:518,756,500,x,39,w,h);
              g.fillStyle=lights?'rgba(0,0,0,.26)':'rgba(17,36,53,.31)';g.fillRect(x,39,w,h);
              if(t.mask){g.fillStyle='#171f24';g.fillRect(x+w/2-.86,39,1.72,h);}
            }
            left=edge+83.584;
          }
        }
        paint(m.side.map, name==='local'?2:1,g=>{
          windows(g,false);
          g.fillStyle='#205e91';g.fillRect(192,50,33,13);
          g.fillStyle='#fff';g.font='bold 9px '+FONT_ZH;g.fillText('優先席',195,60);
        });
        paint(m.side.emissiveMap,1,g=>windows(g,true));
      }
    };
    img.src='assets/detail/railcar.webp?v=3.4';
  }
  let leaves,interiors;
  function slide(cars,show,f){
    if(!leaves){
      const tex=ctex(128,384,(g,w,h)=>{
        const grad=g.createLinearGradient(0,0,w,0);
        for(const [a,b] of [[0,'#52585a'],[.06,'#c0cacb'],[.67,'#e2e5e2'],[.96,'#98a3a6'],[1,'#2c3338']])grad.addColorStop(a,b);
        g.fillStyle=grad;g.fillRect(0,0,w,h);
        g.fillStyle='#18262c';g.fillRect(15,27,98,156);g.fillStyle='#586b73';g.fillRect(21,33,86,144);
        g.fillStyle='#354950';g.fillRect(21,104,86,73);g.fillStyle='#e0e4e2';g.fillRect(24,126,38,22);
        g.fillStyle='#c7552d';g.fillRect(25,127,36,6);g.fillStyle='#148466';g.fillRect(0,176,128,39);
        g.fillStyle='#12594d';g.fillRect(0,214,128,7);g.fillStyle='#ffc458';g.fillRect(5,4,4,376);
        g.fillStyle='#5b6063';g.fillRect(0,372,128,12);
      });
      leaves=IM(new THREE.PlaneGeometry(DOOR_HALF+.009,2.041).rotateY(Math.PI/2),phong(0xffffff,0x838688,38,{map:tex}),cars.length*8,false,false);
      interiors=IM(new THREE.PlaneGeometry(3.36,2.315).rotateY(Math.PI/2),
        lam(0xf2e9d8,{map:vestibule,emissiveMap:vestibule,emissive:C(0xaca590)}),cars.length*DOOR_F.length,false,false);
      for(const m of [leaves,interiors]){m.userData.dynamic=true;m.frustumCulled=false;}
    }
    leaves.visible=show;interiors.visible=show&&f>0;if(!show)return;
    let i=0,j=0;
    for(const car of cars){
      car.updateMatrix();
      for(const q of car.userData.leaves){
        dummy.position.set(R+.019,2.078,q.z0+q.sg*.694*f);
        dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
        leaves.setMatrixAt(i++,dummy.matrix.premultiply(car.matrix));
        if(q.sg===1&&f>0){
          dummy.position.set(-.571,2.223,q.z0-DOOR_HALF*.5);
          dummy.updateMatrix();interiors.setMatrixAt(j++,dummy.matrix.premultiply(car.matrix));
        }
      }
    }
    leaves.instanceMatrix.needsUpdate=true;
    if(f>0)interiors.instanceMatrix.needsUpdate=true;
  }
  return {shell,details,assemble,slide,glaze};
})();
