// Signs use the same metre scale as the trains. Fixed artwork shares one
// texture per station. The service indicators and clock retain their live maps.
const SIGNS=(()=>{
  const kana=['せいらん','しおみ','きりみなと','ほしかわ','しらはま','いなほ','もりざか','ゆのはな','つきみだい','とうの'];
  const css=c=>'#'+c.toString(16).padStart(6,'0');
  const metal=FINISH.surface(new THREE.MeshLambertMaterial({vertexColors:true}),'paint');
  // Bake the falloff once. All light pools at one stop share one transparent draw.
  const falloff=ctex(64,64,g=>{
    const a=g.createRadialGradient(32,32,0,32,32,32);
    a.addColorStop(0,'#fff');a.addColorStop(.35,'#ffffffa0');a.addColorStop(1,'#ffffff00');
    g.fillStyle=a;g.fillRect(0,0,64,64);
  });
  const reflected=[0xbcdfff,0xffce85].map(color=>new THREE.MeshBasicMaterial({
    color,map:falloff,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,toneMapped:false
  }));
  const layouts=[],resident=[];
  const at=(st,k)=>-STATIONS[st].s-PLAT_FWD+(PLAT_BACK+PLAT_FWD)*(.08+.74*k);
  function art(i){
    const st=STATIONS[i],accent=css(TERMINALS[i][0]),age=PATINA.age[i];
    const cells={};
    const map=ctex(1024,1024,g=>{
      // The small gutters keep adjacent panels out of each other's mipmaps.
      function cell(id,x,y,w,h,W,H,paint){
        g.save();g.translate(x,y);g.scale(w/W,h/H);g.beginPath();g.rect(0,0,W,H);g.clip();
        paint();
        const shade=g.createLinearGradient(0,0,0,H);
        for(const [p,c] of [[0,'#070f206b'],[.055,'#16314818'],[.22,'#ffffff08'],[.53,'#ffffff00'],[.92,'#131b2a12'],[1,'#10192162']])shade.addColorStop(p,c);
        g.fillStyle=shade;g.fillRect(0,0,W,H);
        // A metal lip shades the diffuser. Older housings have a warm edge.
        g.strokeStyle=age>.6?'#c795546b':'#eaf6ff55';g.lineWidth=3;g.strokeRect(4,4,W-8,H-8);
        for(const u of [10,W-10])for(const v of [10,H-10]){
          g.fillStyle='#10171d9c';g.beginPath();g.arc(u,v,2.65,0,6.29);g.fill();
          g.fillStyle='#fffbefbd';g.fillRect(u-1.3,v-1,2.6,1.2);
        }
        if(age>.5)for(let j=0;j<64;j++){
          g.fillStyle=j%2?'#71401a41':'#fff1d449';
          g.fillRect((j*j*13+i*17)%W,H-2-(j*41%7),.9+j%5,1.3);
        }
        g.restore();cells[id]=[(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024];
      }
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
      function label(s,x,y,size,col,align='left',max=930,weight=700){
        g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';
        g.font=weight+' '+size+'px Arial,'+FONT_JP;g.fillText(s,x,y,max);
      }
      const white='#fffef6',black='#102334',green=LINE.color;
      const platform=(n,c)=>{
        rect(16,14,91,100,white);
        label(n,61,69,86,c,'center');
      };
      // The stairs are outboard. Left and right swap across the panel.
      function arrow(side,c){
        g.save();g.translate(54,64);g.scale(side,1);g.strokeStyle=c;
        g.lineWidth=10;g.lineJoin='miter';g.lineCap='square';
        g.beginPath();g.moveTo(-25,0);g.lineTo(21,0);g.moveTo(4,-21);g.lineTo(25,0);g.lineTo(4,21);g.stroke();g.restore();
      }
      for(let j=0;j<2;j++){
        const side=j?1:-1,n=j+1,prev=STATIONS[i+side],next=STATIONS[i-side];
        const dest=STATIONS[j?0:STATIONS.length-1];
        const navy=age>.6?'#273945':'#172f40';
        cell('name'+j,512*j,0,512,160,512,160,()=>{
          rect(0,0,512,160,navy);rect(0,143,512,17,green);
          rect(22,22,80,85,'#ffd352');label(n,62,68,72,black,'center');
          label('のりば',62,125,17,white,'center');
          label(st.name,276,67,71,white,'center',294);
          label(st.rom.toUpperCase(),276,118,25,'#d5e5ec','center',322);
          rect(441,33,52,67,green);label('HH',467,51,19,white,'center');label(String(i+1).padStart(2,'0'),467,81,28,white,'center');
        });
        cell('dir'+j,512*j,160,512,128,512,128,()=>{
          const blue='#134582';
          rect(0,0,512,128,blue);rect(494,0,18,128,'#ee6139');platform(n,blue);
          label(next?next.name+(next!==dest?'・'+dest.name:'')+' 方面':'当駅止まり',127,48,41,white,'left',353);
          label(next?'for '+(next!==dest?next.rom+' & ':'')+dest.rom:'Terminating trains only',129,92,23,'#deedfd','left',347,500);
        });
        cell('wall'+j,0,488+j*268,716,268,1024,384,()=>{
          rect(0,0,1024,384,age>.6?'#f9f3df':'#f6f9f5');rect(0,0,1024,14,accent);
          g.beginPath();g.arc(126,146,74,0,6.29);g.lineWidth=10;g.strokeStyle=green;g.stroke();
          label('HH',126,120,42,green,'center');label(String(i+1).padStart(2,'0'),126,175,59,black,'center');
          label(kana[i],545,50,36,black,'center');label(st.name,545,146,136,black,'center',638);
          label(st.rom,545,239,47,'#41505a','center');rect(0,275,1024,109,black);
          rect(0,275,1024,13,green);
          if(prev){label('◀  '+prev.name,31,335,43,white,'left',238);label(prev.rom,277,339,27,'#becfd1','left',216);}
          if(next){label(next.name+'  ▶',994,335,43,white,'right',238);label(next.rom,744,339,27,'#becfd1','right',216);}
        });
        for(let f=0;f<2;f++){
          const right=side*(f?1:-1);
          if(!j)cell('exit'+right,512*f,288,512,128,512,128,()=>{
            rect(0,0,512,128,'#ffcf29');
            arrow(right,black);
            label('出口',108,51,55,black);label('Exit',111,98,27,black);
            rect(248,18,3,92,'#735810');label(TERMINALS[i][3],269,47,34,black,'left',226);
            label('バス・タクシー',269,90,24,black);
          });
          cell('other'+j+f,256*(j*2+f),416,256,72,512,144,()=>{
            rect(0,0,512,144,'#126341');arrow(right,white);
            label('反対ホーム',99,54,45,white);label('Other platform',101,106,27,white);
            rect(393,20,98,104,white);label(2-j,441,77,85,'#11553f','center');
          });
        }
      }
      cell('rear',716,488,308,84,512,138,()=>{
        rect(0,0,512,138,white);rect(13,13,113,112,'#192d40');
        label(CAR_N,70,77,97,white,'center');label('両編成　最後部',140,56,49,black,'left',347);
        label('Rear of train',144,104,26,black);
      });
      cell('stop',716,572,144,144,144,144,()=>{
        rect(0,0,144,144,'#0d1822');rect(6,6,132,132,white);label(CAR_N,72,81,115,black,'center');
      });
      cell('sos',860,572,164,108,328,216,()=>{
        rect(0,0,328,216,white);rect(5,5,318,111,'#c62127');
        label('SOS',164,66,89,white,'center');label('非常停止ボタン',164,161,38,'#b42324','center');
      });
      [100,200,300].forEach((d,k)=>cell('dist'+d,716,716+100*k,158,100,158,100,()=>{
        rect(0,0,158,100,'#1d2930');rect(5,5,148,90,white);label(d,79,54,67,black,'center');
      }));
    });
    return {cells,material:new THREE.MeshBasicMaterial({map,toneMapped:false})};
  }
  // Opaque faces, extrusions and near fittings each have a single index
  // stream. A cut or camera turn only changes a range, never a GPU buffer.
  function batch(parent,material,distance){
    const xyz=[],colors=[],uv=[],runs=[];
    let run;
    function begin(z){run={z,index:[]};runs.push(run);}
    function quad(a,b,c,d,tone,rect){
      const n=xyz.length/3;xyz.push(...a,...b,...c,...d);
      if(rect){
        const [x,y,X,Y]=rect;uv.push(x,y,X,y,X,Y,x,Y);
      }else{
        const tint=C(tone);
        const r=Math.round(255*tint.r),g=Math.round(255*tint.g),b=Math.round(255*tint.b);
        for(let j=0;j<4;j++)colors.push(r,g,b);
      }
      run.index.push(n,n+1,n+2,n,n+2,n+3);
    }
    function seal(){
      if(!xyz.length)return;
      const geo=new THREE.BufferGeometry(),indices=[];
      runs.sort((a,b)=>a.z-b.z);
      for(const r of runs){r.first=indices.length;indices.push(...r.index);r.end=indices.length;delete r.index;}
      geo.setIndex(indices);geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      if(uv.length)geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      if(colors.length){
        geo.setAttribute('color',new THREE.Uint8BufferAttribute(colors,3,true));
        geo.computeVertexNormals();
        const packed=Int8Array.from(geo.attributes.normal.array,v=>Math.round(127*v));
        geo.setAttribute('normal',new THREE.BufferAttribute(packed,3,true));
      }
      const mesh=new THREE.Mesh(geo,material);mesh.name='Station signage';parent.add(mesh);
      parent.userData.streams.push({runs,mesh,distance});
    }
    return {begin,quad,seal};
  }
  function station(i){
    const root=new THREE.Group();root.userData.streams=[];scene.add(root);layouts[i]=root;
    const old=PATINA.age[i]>.6,accent=TERMINALS[i][0];
    const alloy=old?0x85694e:0x62717b,lip=old?0xd1ad79:0xc5cfd1,seal=0x18252a;
    const {cells,material}=art(i);
    root.userData.print=material.map;
    const shell=batch(root,metal,212),detail=batch(root,metal,Q_LOW?32:62),print=batch(root,material,212);
    const light=batch(root,reflected[+old],61);
    const boards=[shell,detail,print,light];
    // Local +Z is the reading side. Separate front and rear vertex order
    // keeps text and the hands of the clock correct when walking back.
    function mount(x,y,z,a=0){
      const sn=Math.sin(a),cs=Math.cos(a);
      const p=(u,v,w)=>[x+cs*u+sn*w,y+v,z-sn*u+cs*w];
      shell.begin(z);detail.begin(z);
      function box(bucket,c,u,v,w,X,Y,Z){
        const left=u-X/2,right=u+X/2,base=v-Y/2,top=v+Y/2,front=w+Z/2,back=w-Z/2;
        const rim=h=>[p(left,base,h),p(right,base,h),p(right,top,h),p(left,top,h)];
        const l=rim(front),r=rim(back);
        bucket.quad(...l,c);bucket.quad(r[3],r[2],r[1],r[0],c);
        for(let k=0;k<4;k++){const j=(k+1)%4;bucket.quad(l[k],r[k],r[j],l[j],c);}
      }
      function face(g,w,h,t,sign,rect){
        g.begin(z);
        const q=(a,b)=>p(a*w*.5*sign,b*h*.5,t*sign);
        g.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),0,rect);
      }
      function hang(span,top){
        const high=PLAT_Y+3.191-y;
        for(const u of span){
          box(shell,alloy,u,(high+top)/2,0,.048,high-top,.057);
          box(detail,lip,u,high-.02,0,.189,.041,.142);
          box(detail,seal,u,top+.032,0,.128,.064,.114);
          box(detail,lip,u,top+.076,0,.075,.025,.081);
          // Bolt heads on the ceiling flanges, and the insulated feed to one hanger.
          for(const a of [-.065,.065])box(detail,seal,u+a,high-.046,0,.022,.013,.026);
          if(u>0){
            box(detail,seal,u+.047,(top+high)*.5,0,.018,high-top,.018);
            box(detail,lip,u+.029,(top+high)*.5,0,.075,.017,.04);
          }
        }
      }
      // An eight-sided extrusion with a sloping return, recessed dark seal
      // and a separate diffuser on each reading side.
      function housing(w,h,d,front,back,opts={}){
        const rim=opts.trim||.042,finish=opts.color||alloy;
        function outline(r,t){
          const a=w/2+r,b=h/2+r,k=Math.max(.001,Math.min(r*.66,.034));
          return [[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]].map(([u,v])=>p(u,v,t));
        }
        function band(f,b,c){
          for(let k=0;k<8;k++){
            const j=(k+1)%8;shell.quad(f[k],b[k],b[j],f[j],c);
          }
        }
        const t=d*.5,q=t-rim*.38;
        const f=outline(rim,q),b=outline(rim,-q);
        band(f,b,finish);
        for(const sign of [1,-1]){
          const tile=sign===1?front:back;
          const u=sign===1?f:b,v=outline(rim*.64,t*sign),inner=outline(-.002,t*sign);
          if(sign>0){band(v,u,lip);band(inner,v,seal);}
          else{band(u,v,lip);band(v,inner,seal);}
          if(tile){
            const live=typeof tile!=='string';
            face(live?tile:print,w,h,t+.001,sign,live?[0,0,1,1]:cells[tile]);
          }else{
            shell.quad(p(w/2,-h/2,-t),p(-w/2,-h/2,-t),p(-w/2,h/2,-t),p(w/2,h/2,-t),finish);
          }
        }
        if(opts.ceiling)hang([-w*.31,w*.31],h*.5+rim);
        if(opts.large){
          // Vent slots, two removable end caps, bottom service latch.
          for(const s of [-1,1]){
            const x=s*(w*.5+rim);
            box(detail,seal,x,0,0,.005,h*.92,.013);
            for(const v of [-.29,.29])box(detail,lip,x,v*h,0,.014,.055,d*.81);
            for(let k=0;k<5;k++)box(detail,seal,x,k*.026-.052,.001,.01,.012,d*.61);
            box(detail,seal,w*s*.402,-h*.5-rim,0,.133,.012,d*.5);
            box(detail,lip,w*s*.402,-h*.5-rim-.009,0,.058,.011,d*.38);
          }
          box(detail,accent,0,-h/2-rim,0,w*.62,.008,d*.28);
          // Recessed screw heads in the two gaskets.
          for(const sign of [-1,1])for(const end of [-1,1])for(const upper of [-1,1]){
            const cx=end*(w*.5+.011),cy=upper*h*.383;
            const at=(i,j)=>p(cx+sign*i*.0075,cy+j*.0075,sign*(t+.002));
            detail.quad(at(-1,-1),at(1,-1),at(1,1),at(-1,1),lip);
          }
        }
      }
      return {p,box,hang,housing};
    }
    function platform(side,edge,width){
      const j=side<0?0:1;
      const ledMap=PLATFORM_INFO.board(i,side);
      const led=batch(root,new THREE.MeshBasicMaterial({map:ledMap,toneMapped:false}),175);
      boards.push(led);
      function suspended(k,off,y,w,h,depth,front,back=front){
        const z=at(i,k),x=edge+side*off;
        const fix=mount(x,PLAT_Y+y,z);
        light.begin(z);
        for(const top of [true,false]){
          const Y=PLAT_Y+(top?3.181:.007),dx=top?1.64:1.43,dz=top?1.06:1.79;
          light.quad([x-dx,Y,z-dz],[x+dx,Y,z-dz],[x+dx,Y,z+dz],[x-dx,Y,z+dz],0,[0,0,1,1]);
        }
        fix.housing(w,h,depth,front,back,{ceiling:true,large:true,color:front===led?0x2b343d:alloy});
      }
      for(const k of [.16,.5,.84])suspended(k,1.98,2.515,2.63,.798,.185,'name'+j);
      for(const k of [.22,.58])suspended(k,1.96,2.517,2.96,.736,.19,'dir'+j);
      for(const k of [.297,.697])suspended(k,2.4,2.51,2.61,.65,.269,led);
      for(const k of [.36,.78])suspended(k,2.76,2.51,2.63,.657,.17,'exit'+side,'exit'+(-side));
      suspended(.552,2.47,2.51,2.57,.679,.174,'other'+j+1,'other'+j+0);
      for(const dz of [30,92]){
        const fix=mount(edge+side*(width-.4),PLAT_Y+1.872,-STATIONS[i].s+dz,-side*Math.PI/2);
        fix.housing(3.17,1.188,.154,'wall'+j,null,{large:true});
        for(const x of [-1.4,1.4]){
          fix.box(shell,alloy,x,-1.11,-.127,.077,1.514,.099);
          fix.box(detail,seal,x,-1.834,-.127,.21,.072,.236);
          fix.box(detail,lip,x,-.779,-.127,.099,.054,.114);
        }
      }
      // The uprights match the actual concourse columns, rather than the
      // legacy placeholder pillars. Keep the emergency button above bags.
      const first=at(i,0)+4;
      for(let n=1;n<14;n+=3){
        const fix=mount(edge+side*(width-.835-.174),PLAT_Y+1.93,first+n*10,-side*Math.PI/2);
        fix.housing(.417,.267,.075,'sos',null,{trim:.018,color:0x9c2221});
        fix.box(shell,alloy,0,-.18,-.042,.155,.62,.055);
        fix.box(shell,0xe6b93e,0,-.423,.018,.164,.24,.115);
        fix.box(detail,seal,0,-.409,.084,.123,.133,.022);
        fix.box(detail,0xdc2929,0,-.406,.104,.089,.091,.024);
      }
      // A double-faced, rimmed station clock with independent dial UVs.
      const fix=mount(edge+side*2.22,PLAT_Y+2.52,at(i,.633));
      fix.hang([0],.365);
      const count=32;
      function ring(radius,z){
        return Array.from({length:count},(_,k)=>{
          const a=k*2*Math.PI/count;return fix.p(radius*Math.cos(a),radius*Math.sin(a),z);
        });
      }
      const f=ring(.368,.079),b=ring(.368,-.079),fl=ring(.333,.098),bl=ring(.333,-.098);
      for(let k=0;k<count;k++){
        const n=(k+1)%count;
        shell.quad(f[k],b[k],b[n],f[n],alloy);
        shell.quad(fl[k],f[k],f[n],fl[n],lip);
        shell.quad(b[k],bl[k],bl[n],b[n],lip);
      }
      for(const s of [1,-1]){
        const dial=new THREE.Mesh(clockFace,clockMat);
        dial.position.set(...fix.p(0,0,s*.098));dial.rotation.y=s>0?0:Math.PI;root.add(dial);
      }
    }
    function marker(x,y,z,a,w,h,id,height,d=.07){
      const fix=mount(x,y,z,a);
      fix.housing(w,h,d,id,null,{trim:.019});
      const len=height+.04;
      fix.box(shell,alloy,0,-height+len*.5,-d/2-.031,.057,len,.062);
      fix.box(detail,lip,0,-height+.065,-d/2-.031,.118,.13,.136);
      for(const v of [-1,1])fix.box(detail,seal,0,v*h*.296,-d/2-.046,w*.72,.032,.031);
    }
    function finish(){
      marker(-2.3,PLAT_Y+1.55,-STATIONS[i].s,0,.553,.553,'stop',1.55);
      // Bolt the rear marker to the trackside portal post instead of placing a pole in the queue.
      const rear=mount(-1.72-6.4*.16,PLAT_Y+2.416,-STATIONS[i].s+PLAT_BACK-12+.179);
      rear.housing(1.53,.404,.095,'rear',null,{trim:.024});
      rear.box(shell,alloy,0,0,-.064,.27,.17,.039);
      if(i)for(const d of [100,200,300]){
        const s=STATIONS[i].s-d,base=d===100?PLAT_Y:0,p=P(s,d===100?-2.19:-2.55,base+1.9);
        marker(p.x,p.y,p.z,rotY(s),.8,.5,'dist'+d,1.9);
      }
      boards.forEach(b=>b.seal());
    }
    return {platform,finish};
  }
  const clockFace=new THREE.CircleGeometry(.335,32);
  let clockMat;
  function begin(i){
    if(!clockMat)clockMat=new THREE.MeshBasicMaterial({map:clockTex,toneMapped:false});
    return station(i);
  }
  function update(k,d,front){
    const root=layouts[k],z=camera.position.z;
    if(!root)return;
    root.visible=d<512;
    if(!root.visible)return;
    // Retain two recent print textures on phones. Their canvas sources
    // remain valid for a return trip or a jump from the inspection menu.
    if(Q_LOW&&resident[0]!==root){
      if(resident[1]===root)resident.reverse();
      else{
        // Stage the sign atlas while the first visible board is still
        // hundreds of metres away. Never warm more than the active pair.
        if(front&&d>272&&renderer.initTexture)renderer.initTexture(root.userData.print);
        resident.unshift(root);
        if(resident.length>2)resident.pop().userData.print.dispose();
      }
    }
    // Looking ahead, keep a margin for the side windows. Restore the
    // entire rear sector before the mirrors are visible.
    for(const {runs,mesh,distance} of root.userData.streams){
      const r=Q_LOW?distance:distance*1.65,hi=z+(front?8:r),lo=z-r;
      let a=0,b=runs.length;
      while(a<b&&runs[a].z<lo)a++;
      while(a<b&&runs[b-1].z>hi)b--;
      if(mesh.material.map===falloff){
        mesh.material.opacity=TOD==='night'?.185:TOD==='dusk'?.105:WX==='rain'?.057:0;
        if(!mesh.material.opacity){mesh.visible=false;continue;}
      }
      mesh.visible=b>a;
      if(mesh.visible)mesh.geometry.setDrawRange(runs[a].first,runs[b-1].end-runs[a].first);
    }
  }
  return {begin,at,update};
})();
