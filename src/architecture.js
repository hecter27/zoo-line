// Accent, cladding, roof, local attraction, folded roof section (eave to rear).
const TERMINALS=[
  [0x126c60,0xdfe4de,0x33575c,'中央広場',[.25,.08,1.22,.58]],
  [0x236387,0xe6eef0,0x3a657c,'潮風通り',[.33,.64,.71,.59,.32,.08]],
  [0xa83f2d,0xbd7555,0x4c5259,'赤れんが倉庫',[.06,1.19,.06,1.19,.06]],
  [0x2a537a,0xb3c6d1,0x33485d,'星の橋',[.14,.65,.94,1.03,.94,.65,.14]],
  [0x087f8b,0xf2e1bf,0x56989c,'白浜海岸',[1.08,.37,.08,.25,.62]],
  [0x946121,0xe2c590,0x635544,'田園の小径',[.07,.59,1.26,.59,.07]],
  [0x305941,0xb19668,0x29493a,'杜坂登山口',[.07,1.87,.07]],
  [0x91342b,0x9a613d,0x343b42,'温泉街',[.23,.29,.58,1.18,.58,.29,.23]],
  [0x584981,0xd2cbb9,0x464468,'湖畔遊歩道',[.18,.73,1.08,1.19,1.08,.73,.18]],
  [0x9d4131,0xf1ece0,0x383e4a,'燈野灯台',[.32,.33,1.26,1.26,.33,.32]]
];
function buildTerminal(i,st){
  const [ink,wall,roof,landmark,profile]=TERMINALS[i];
  const wood=i>=5&&i<=7,beam=wood?0x623f2b:0x364850,light=0xffefd0,edge=wood?0xc19060:0xdce4df;
  const base=-st.s,span=PLAT_BACK+PLAT_FWD,len=span*.74,cz=base-PLAT_FWD+span*.45,top=PLAT_Y+3.39;
  const pieces=[];
  function block(x,y,z,w,h,d,c,angle=0,rx=0){pieces.push([x,y,z,w,h,d,c,angle,rx]);}
  function brace(x,y,X,Y,z,th,d,c){block((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),th,d,c,Math.atan2(Y-y,X-x));}
  const css=n=>'#'+n.toString(16).padStart(6,'0');
  const name=ctex(768,192,(g,w,h)=>{
    g.fillStyle=css(ink);g.fillRect(0,0,w,h);
    g.fillStyle=css(wall);g.fillRect(0,h-12,w,12);
    g.fillStyle='#fff';g.textAlign='center';g.font='bold 77px '+FONT_JP;g.fillText(st.name+'駅',392,94);
    g.font='bold 33px sans-serif';g.fillText(st.rom.toUpperCase()+'   /   '+landmark,392,151,503);
    g.lineWidth=5;g.strokeStyle='#fff';g.strokeRect(24,38,96,98);
    g.font='bold 27px sans-serif';g.fillText('HH',72,75);g.font='bold 47px sans-serif';g.fillText(('0'+(i+1)).slice(-2),72,121);
    g.save();g.translate(686,90);g.lineWidth=7;
    const line=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();};
    if(i===5){for(const s of [-1,1])for(let n=0;n<4;n++)line(0,n*21-19,32*s,n*21-43);line(0,58,0,-50);}
    else if(i===6||i===0){for(let n=-1;n<=1;n++){line(n*26,40,n*26-17,40);line(n*26-17,40,n*26,-23-25*(1-Math.abs(n)));line(n*26,-23-25*(1-Math.abs(n)),n*26+17,40);}}
    else if(i===7){for(let x=-23;x<35;x+=23){g.beginPath();g.moveTo(x,-44);g.bezierCurveTo(x+22,-27,x-22,-18,x,10);g.stroke();}g.beginPath();g.ellipse(0,16,44,23,0,-.32,Math.PI+.32);g.stroke();}
    else if(i===9){for(const s of [-1,1]){line(s*12,-12,s*22,48);line(s*20,-29,s*48,-39);}g.fillRect(-15,-43,30,29);line(-34,50,34,50);}
    else if(i===2){line(-50,-39,51,-39);line(-33,-39,-47,44);line(3,-39,18,44);line(31,-40,31,-3);g.fillRect(9,-4,46,34);}
    else if(i===3){for(let j=0;j<5;j++){line(0,-53,31,39);g.rotate(Math.PI*2/5);}}
    else if(i===8){g.beginPath();g.arc(0,-4,39,0,6.29);g.fill();g.fillStyle=css(ink);g.beginPath();g.arc(16,-17,33,0,6.29);g.fill();line(-37,-45,-37,-15);line(-52,-30,-22,-30);}
    else if(i===1){g.beginPath();g.arc(0,-10,33,0,6.29);g.stroke();line(-22,37,0,-9);line(22,37,0,-9);line(-36,42,36,42);for(let j=0;j<8;j++){line(0,-10,34*Math.sin(Math.PI*j/4),-10+34*Math.cos(Math.PI*j/4));}}
    else for(let y=-22;y<40;y+=24){g.beginPath();g.moveTo(-51,y);g.bezierCurveTo(-16,y-33,15,y+33,51,y);g.stroke();}
    g.restore();
  });
  const placard=tmat(name,{emissive:C(0x73736d),emissiveMap:name});
  const face=ctex(512,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#172126');grad.addColorStop(.36,wood?'#e9ae66':'#7794a0');grad.addColorStop(.63,wood?'#9c6940':'#314850');grad.addColorStop(1,'#191f21');g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let k=0;k<15;k++){g.fillStyle='#182528a8';g.fillRect(8+34*k,89+(k*37)%67,27,150);}
    g.fillStyle='#ffe3a9';for(let k=0;k<4;k++)g.fillRect(24+k*126,31,84,5);
    g.fillStyle='#eff9ff2b';for(let x=0;x<w;x+=145){g.beginPath();g.moveTo(x,0);g.lineTo(x+45,0);g.lineTo(x+130,256);g.lineTo(x+110,256);g.fill();}
    for(let x=0;x<=w;x+=wood?16:64){g.fillStyle=css(beam);g.fillRect(x-3,0,6,h);g.fillStyle='#ffffff57';g.fillRect(x+3,0,2,h);}
    for(const y of [0,74,223,250]){g.fillStyle=css(beam);g.fillRect(0,y,w,6);}
  });
  const glass=tmat(face,{emissive:C(wood?0x998068:0x605e54),emissiveMap:face});
  for(const side of [-1,1]){
    const w=side<0?6.4:5.4,b=side<0?-1.72:5.72;
    const x=u=>b+side*(.11+u*(w-.12));
    // Long folded canopies with a truss and ridge caps on every change of slope.
    for(let j=1;j<profile.length;j++){
      const a=x((j-1)/(profile.length-1)),c=x(j/(profile.length-1)),y=top+profile[j-1],Y=top+profile[j];
      brace(a,y,c,Y,cz,.103,len+.21,roof);
      block(a,y+.06,cz,.105,.117,len+.35,edge);
      for(const sign of [-1,1])brace(a,y-.06,c,Y-.06,cz+sign*(len/2+.14),.26,.21,ink);
    }
    block(x(.016),top-.289,cz,.106,.372,len+.14,ink);
    block(x(.011),top-.469,cz,.139,.046,len+.26,edge);
    block(x(.99),top-.18,cz,.131,.402,len+.21,beam);
    for(let n=0;n<14;n++){
      const z=cz-len/2+4+n*10,peak=top+Math.max(...profile);
      const k=x(.82);
      block(k,top-.39,z,.206,.73,.222,beam);
      block(x(.5),top-.06,z,w-.23,.148,.154,beam);
      if(wood||i===2||i===3){
        brace(x(.03),top,x(.5),peak-.1,z,.109,.162,edge);
        brace(x(.5),peak-.1,x(.97),top,z,.109,.162,edge);
        block(x(.5),(top+peak)/2,z,.079,peak-top,.099,beam);
      }else{
        const mast=i===4?1.42:.91;
        block(k,top+.61,z,.12,2*mast,.12,ink);
        brace(k,top+.55+mast,x(.02),top+.21+profile[0],z,.048,.052,edge);
      }
      if(i===7||i===2){
        const px=x(.157);block(px,top-.56,z,.053,.48,.053,beam);
        block(px,top-.864,z,.31,.431,.31,0xce4e32);
        for(const y of [-1,1])block(px,top-.864+y*.224,z,.278,.045,.279,beam);
      }
    }
    // Separate traditional timber coffers from recessed metal light rails.
    for(const u of [.209,.49,.796]){
      block(x(u),top-.247,cz,wood?.154:.088,.127,len,wood?beam:edge);
      if(!wood&&i!==2)block(x(u),top-.322,cz,.051,.043,len-.05,light);
    }
    // A freestanding entrance and a glazed waiting room on the back edge.
    for(const z of [base-3.2,base+PLAT_BACK-12]){
      const h=i===6||i===9?4.26:3.84;
      for(const u of [.16,.84]){
        block(x(u),PLAT_Y+(h+.7)/2,z,.198,h+.7,.226,beam);
        block(x(u),PLAT_Y+.31,z,.302,.62,.351,wall);
        block(x(u),PLAT_Y+2.1,z,.205,.39,.245,ink);
      }
      const cap=PLAT_Y+h-w*.117;
      // Timber brackets, enamel trims and narrow lights below the station name.
      for(const u of [.16,.84]){
        const k=x(u);
        block(k,cap-.081,z,.31,.164,.339,beam);
        block(k,cap-.23,z,.234,.093,.258,ink);
        brace(k,cap-.808,x(u<.5?.28:.72),cap-.02,z,.095,.133,beam);
        for(const j of [-1,1])block(k,PLAT_Y+.61+j*.084,z,.313,.043,.36,beam);
        if(i===7||i===2){
          block(k,cap-.286,z-.266,.053,.516,.056,beam);
          block(k,cap-.696,z-.265,.255,.419,.266,0xd84c2d);
          for(const j of [-1,1])block(k,cap-.696+j*.22,z-.265,.24,.056,.255,beam);
        }
      }
      block(x(.5),cap-.01,z,w*.93,.079,.39,beam);
      block(x(.5),cap-.057,z,w*.46,.031,.146,light);
      block(x(.5),PLAT_Y+h,z,w*.91,w*.234,.22,beam);
      for(const a of [-1,1])plane(w*.88,w*.22,placard,x(.5),PLAT_Y+h,z+a*.118,a<0?Math.PI:0);
      const head=PLAT_Y+h+w*.117;
      if(wood||i===2){
        const pitch=i===6?1.26:i===7?.79:.63,slate=i===2?0x714431:0x474540;
        // Batten ends, flashing, folded ridges and the open truss above the enamel.
        const bays=i===2?2:1;
        for(let m=0;m<bays;m++){
          const peak=x((m+.5)/bays),low=head+.06;
          block(peak,low+pitch*.5,z,.108,pitch,.226,beam);
          for(const u of [m/bays,(m+1)/bays]){
            const tip=x(u);
            brace(tip,low,peak,low+pitch,z,.165,1.74,roof);
            brace(tip,low-.104,peak,low+pitch-.104,z,.117,1.48,edge);
            brace(tip,low-.016,peak,low+pitch-.016,z,.079,1.82,slate);
            brace(peak,head,tip*.42+peak*.58,low+pitch*.55,z,.094,.18,beam);
            for(let t=.06;t<1;t+=bays*.089){
              const px=tip*(1-t)+peak*t,py=low+pitch*t;
              block(px,py+.088,z,.084,.058,1.813,slate);
              if(i===7||i===6)block(px,py-.132,z,.105,.139,1.59,beam);
            }
            if(i===7){
              const wing=tip+Math.sign(tip-peak)*.17;
              brace(tip,low,wing,low+.147,z,.16,1.79,roof);
              block(wing,low+.199,z,.087,.119,1.83,edge);
            }
          }
          block(peak,low+pitch+.079,z,.242,.201,1.918,roof);
          for(const a of [-1,1])block(peak,low+pitch+.12,z+a*.856,.262,.235,.08,edge);
        }
        for(const u of [.16,.84]){
          const k=x(u);
          for(let n=0;n<3;n++)block(k,cap-.45+.13*n,z,.36+n*.126,.064,.373+n*.052,n%2?ink:beam);
          for(const a of [-1,1]){
            for(const y of [.107,.477,1.94,2.258])block(k,PLAT_Y+y,z+.181*a,.243,.042,.048,0x4b3931);
            block(k,PLAT_Y+1.306,z+a*.12,.124,1.12,.019,wood?0xa47147:0xa45c3d);
          }
        }
      }else{
        const rib=i===9?0xa04a40:i===4?0x47acaf:ink;
        block(x(.5),head+.08,z,w*.99,.15,1.16,edge);
        // A ribbed sunshade shaped to the waterfront, observatory or city concourse.
        const f=u=>head+.211+(i===1||i===4?.134*Math.cos(u*6.283):i===3||i===8?.413*Math.sin(u*3.142):i===9?.12:.09*u);
        for(let j=0;j<16;j++){
          const u=j/16,v=(j+1)/16;
          brace(x(u),f(u),x(v),f(v),z,.062,1.379,rib);
          block(x((u+v)/2),f((u+v)/2)-.03,z,.051,.145,1.415,edge);
          if(j%4===1)block(x(u),head+(f(u)-head)*.5,z,.079,f(u)-head,.572,beam);
        }
        for(const u of [.16,.84]){
          block(x(u),cap+.011,z,.29,.083,.47,rib);
          for(const a of [-1,1]){
            block(x(u),cap-1.17,z+a*.124,.089,1.85,.028,rib);
            block(x(u),cap-1.23,z+a*.145,.025,1.63,.021,light);
            block(x(u),PLAT_Y+.311,z+a*.186,.241,.48,.031,beam);
          }
        }
        for(const a of [-1,1])block(x(.5),head-.004,z+a*.528,w*.942,.059,.097,light);
      }
    }
    // Two low planters at each end, outside the walking line. Their leaves
    // are included with the trackside vegetation in VISTA.
    const planter=b+side*(w-1.04);
    for(const z of [base-PLAT_FWD+3,base+PLAT_BACK-3]){
      block(planter,PLAT_Y+.267,z,1.08,.424,1.82,wood?0x97623d:wall);
      block(planter,PLAT_Y+.464,z,1.15,.079,1.89,beam);
      block(planter,PLAT_Y+.512,z,.954,.03,1.649,0x43362a);
      for(const d of [-1,1])block(planter,PLAT_Y+.061,z+d*.65,.94,.122,.238,ink);
    }
    // A capped handrail and kick plate tie the poster boards to the back wall.
    block(x(1),PLAT_Y+1.21,base+(PLAT_BACK-PLAT_FWD)/2,.127,.087,span,beam);
    block(x(1),PLAT_Y+.15,base+(PLAT_BACK-PLAT_FWD)/2,.112,.18,span,ink);
    for(let z=base-13;z<base+PLAT_BACK;z+=6)block(x(1),PLAT_Y+.58,z,.138,1.17,.117,edge);
    for(const dz of [39,103]){
      const z=base+dz,px=x(1)+side*.998;
      block(px,PLAT_Y+1.55,z,1.934,3.1,10.69,wall);
      block(px,PLAT_Y+3.08,z,2.81,.178,11.152,roof);
      block(x(.992),PLAT_Y+.711,z,.22,.2,10.68,ink);
      for(const a of [-1,1]){
        plane(4.76,2.01,glass,x(.979),PLAT_Y+1.829,z+a*2.54,-side*Math.PI/2);
        block(x(.981),PLAT_Y+1.831,z+a*5.08,.187,2.51,.216,beam);
      }
      block(x(.981),PLAT_Y+1.819,z,.217,2.48,.325,beam);
    }
  }
  // Streetside station building, with deep window reveals and a landmark tower.
  const z=base+40,h=[12,9,10,12,7,7,8,8,9,10][i];
  block(-33,h/2,z,21.6,h,37.5,wall);
  for(let j=-2;j<=2;j++){
    const zz=z+j*7.3;
    block(-22,(h-.4)/2,zz+3.61,.56,h-.4,.44,beam);
    for(let f=0;f<Math.floor(h/3.3);f++)plane(6.77,2.41,glass,-22.16,1.75+3.34*f,zz,Math.PI/2);
    if(i===2||wood){
      brace(-22.22,h,-32.87,h+(i===6?4:2.15),zz,.18,7.53,roof);
      brace(-32.87,h+(i===6?4:2.15),-43.94,h,zz,.18,7.53,roof);
    }
  }
  block(-32.9,h,z,22.74,.39,38.1,roof);
  block(-21.2,3.32,z,2.57,.21,34,ink);
  block(-21.85,h-1.5,z,.542,2.62,10.6,beam);
  plane(10.14,2.45,placard,-21.57,h-1.5,z,Math.PI/2);
  if(i===0||i===2||i===3||i===8||i===9){
    const tx=-26,tz=z+12.5,th=i===9?12:6.7;
    block(tx,h+th/2,tz,5.7,th,5.7,wall);
    for(let k=1;k<=3;k++)block(tx,h+th*k/4,tz,5.84,i===9?1.16:.163,5.84,ink);
    if(i===0){
      const dial=tmat(clockTex,{emissive:C(0x48453e),emissiveMap:clockTex});
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2;
        const clock=new THREE.Mesh(new THREE.CircleGeometry(2.23,36),dial);
        clock.position.set(tx+2.95*Math.sin(a),h+th*.5,tz+2.95*Math.cos(a));
        clock.rotation.y=a;scene.add(clock);
      }
    }
    block(tx,h+th,tz,6.79,.427,6.79,roof);
    block(tx,h+th+1.14,tz,4,2.05,4,light);
    for(const a of [-1,1])for(const b of [-1,1])block(tx+a*2,h+th+1.1,tz+b*2,.24,2.2,.24,beam);
    block(tx,h+th+2.19,tz,5.23,.445,5.23,ink);
    block(tx,h+th+3.69,tz,.119,3,.119,beam);
  }
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(),PATINA.finish(i),pieces.length);
  im.userData.dynamic=true;im.frustumCulled=false;im.castShadow=!Q_LOW;im.receiveShadow=true;
  pieces.forEach(([x,y,z,w,h,d,c,a,r],n)=>{
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(r,0,a);dummy.updateMatrix();
    im.setMatrixAt(n,dummy.matrix);im.setColorAt(n,C(c));
  });
  const shell=new THREE.Group();shell.add(im);scene.add(shell);
}
