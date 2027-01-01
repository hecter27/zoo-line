// Separate near camera in train coordinates. It shares the outside field of
// view, eye point and yaw, but not the track's long-distance depth range.
const CAB=(()=>{
  const interior=new THREE.Scene(), eye=new THREE.PerspectiveCamera(48,1,.015,8);
  const rear=new THREE.PerspectiveCamera(55,.79,.25,230);
  const screen=document.createElement('canvas'),pen=screen.getContext('2d',{alpha:false});
  const tex=new THREE.CanvasTexture(screen);
  tex.encoding=THREE.sRGBEncoding;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;
  const face=new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide});
  const alloy=new THREE.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x303132,side:THREE.DoubleSide});
  const sheen=new THREE.MeshPhongMaterial({color:C(0xb7b4a2),shininess:80,specular:0x878c8d});
  const reflected=new THREE.WebGLRenderTarget(Q_LOW?128:224,Q_LOW?162:284,{minFilter:THREE.LinearFilter,generateMipmaps:false});
  reflected.texture.encoding=THREE.sRGBEncoding;
  const silver=new THREE.MeshBasicMaterial({map:reflected.texture,toneMapped:false,side:THREE.DoubleSide});
  const mainL=new THREE.DirectionalLight(0xfff2dc,.85), fill=new THREE.HemisphereLight(0xcddce1,0x818992,1.03);
  mainL.position.set(-2,3,2);interior.add(mainL,fill);
  const shell=new THREE.Group();interior.add(shell);
  let y=0,goal=0,grip,rod,leftRear,rightRear,fovX,fovY,cy,roof,lastMirror=-1e5,side=0,offsetY=0,down=null,lastTexture=0,stamp='',factor=1,reflex,readout;
  const enabled=()=>camMode==='cab'&&!window.DBG_CAM&&!ebCine&&['run','boarding','stopped'].includes(state);
  const layers=(geo,material,p,r)=>{
    const m=new THREE.Mesh(geo,material);
    if(p)m.position.set(...p);if(r)m.rotation.set(...r);
    shell.add(m);return m;
  };
  function patina(g){
    // Repolished paint, dings in primer, screwdriver tracks and hand contact.
    let seed=71832;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const {lever:l,ph,left,yDash:top}=LY;
    g.save();g.beginPath();g.rect(left+2,top+5,l.x-left-8,ph-7);g.clip();
    const stain=(x,y,r,a)=>{
      const v=g.createRadialGradient(x,y,0,x,y,r);
      v.addColorStop(0,'rgba(227,202,151,'+a+')');v.addColorStop(.66,'rgba(166,149,117,'+(a*.6)+')');v.addColorStop(1,'rgba(132,130,110,0)');
      g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);
    };
    function chip(x,y,w,angle){
      g.save();g.translate(x,y);g.rotate(angle);g.fillStyle='#080806a8';g.fillRect(0,0,w+1,1.4);
      g.fillStyle=rand()>.36?'#cfcbbb9b':'#9c70499c';g.fillRect(.25,.65,w,.85+rand()*.93);g.restore();
    }
    for(const k of CTRL.items){
      let a=k.r+5, strong=['horn','ack','door','cruise'].includes(k.k);
      stain(k.x+3,k.y+2,a*1.71,strong?.28:.14);
      // A fingertip sweeps the lower arc more often than the top.
      g.lineCap='round';
      for(let i=0;i<22;i++){
        const t=.25+rand()*1.87;
        g.strokeStyle=i%2?'#ffe8c64a':'#0f11184a';g.lineWidth=.35+rand()*.7;
        g.beginPath();g.arc(k.x,k.y,a-1+rand()*(strong?5:3),t,t+rand()*.9);g.stroke();
      }
      for(let j=0;j<(strong?51:20);j++){
        let t=rand()*6.28,d=a-3.2+rand()**3*9;
        chip(k.x+d*Math.cos(t),k.y+d*Math.sin(t),.2+rand()*3,t+1.52);
      }
    }
    for(let j=0;j<240;j++){
      const px=left+rand()*(l.x-left-9),py=rand()>.44?top+ph-3-rand()**5*7:top+5+rand()**4*5;
      chip(px,py,rand()*4,rand()*.36-.18);
    }
    for(let j=0;j<71;j++){
      const px=rand()>.5?l.x-8-rand()**3*27:left+5+rand()**3*20,py=top+rand()*ph;
      chip(px,py,rand()*5,rand()*.55+1.2);
    }
    for(let i=0;i<12;i++){
      const x=left+(l.x-left)*rand(),y=top+rand()*ph;
      if(x>CTRL.items[2].x+24&&x<LY.tims.x+LY.tims.w)continue;
      g.strokeStyle='#efe6c751';g.lineWidth=.45;g.beginPath();g.moveTo(x,y);g.lineTo(x-18*rand(),y+19*rand());g.stroke();
    }
    g.restore();
  }
  function gripFinish(){
    const map=ctex(256,128,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h);
      ['#0d1618','#524f47','#242520','#22241f','#191d1c','#626058','#25221e'].forEach((c,i)=>grad.addColorStop(i/6,c));
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      for(let i=0;i<5400;i++){g.fillStyle=i%2?'#ffffff18':'#00000026';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,.7);}
      const o=g.createRadialGradient(132,63,0,132,63,85);
      o.addColorStop(0,'#cab995aa');o.addColorStop(.65,'#796e5c8c');o.addColorStop(1,'#796e5c00');
      g.fillStyle=o;g.fillRect(0,0,w,h);
      for(let j=0;j<184;j++){
        const x=22+Math.random()*210,y=36+Math.random()*48;
        g.fillStyle=j%3?'#eddfbb50':'#10141975';g.fillRect(x,y,.5+Math.random()*13,.65);
      }
      // Polished stripes where fingers curl around the grip, darker seams at the ends.
      for(const y of [23,49,75,101]){
        const strip=g.createLinearGradient(0,y-12,0,y+12);
        strip.addColorStop(0,'#090e1047');strip.addColorStop(.41,'#e9cf9135');strip.addColorStop(1,'#16171422');
        g.fillStyle=strip;g.fillRect(0,y-12,w,24);
        for(let x=0;x<w;x+=7){
          g.fillStyle='#e4e2c72a';g.fillRect(x,y-8,.67,3);
          g.fillStyle='#1314137a';g.fillRect(x+1,y-8,.7,3);
        }
      }
      for(const x of [8,13,235,240]){g.fillStyle='#dbc99c';g.fillRect(x,0,2,h);}
    },true);
    return new THREE.MeshPhongMaterial({map,shininess:56,specular:0x827865});
  }
  const gripMat=gripFinish();
  // Die-stamped metal door insert with seal, latch wear and safety placard.
  const doorPaint=new THREE.MeshPhongMaterial({shininess:17,specular:0x1a1b1b,map:ctex(1024,256,(g,w,h)=>{
    const fade=g.createLinearGradient(0,0,0,h);
    ['#313a3b','#6f7d78','#76817e','#626c6a','#515b5a'].forEach((c,i)=>fade.addColorStop(i*.25,c));
    g.fillStyle=fade;g.fillRect(0,0,w,h);
    for(let i=0;i<6600;i++){
      g.fillStyle=i%3?'#ffffff11':'#19130a17';g.fillRect(Math.random()*w,Math.random()*h,Math.random()*3,1);
    }
    for(const x of [48,264,755,975]){
      g.fillStyle='#1b2223';g.fillRect(x,0,4,h);g.fillStyle='#b8bcb0';g.fillRect(x+4,0,2,h);
      for(const y of [25,132,229]){g.fillStyle='#252c2e';g.fillRect(x+11,y,6,6);g.fillStyle='#c4beb0';g.fillRect(x+11,y,5,3);}
    }
    const spot=g.createRadialGradient(515,65,35,515,65,119);
    spot.addColorStop(0,'#dbccb388');spot.addColorStop(1,'#aeb1a100');
    g.fillStyle=spot;g.fillRect(380,0,290,185);
    for(let i=0;i<470;i++){
      const x=405+214*Math.random(),y=36+75*Math.random();
      g.fillStyle=i%2?'#c7bca882':'#37291f73';g.fillRect(x,y,Math.random()*7,1);
    }
    g.fillStyle='#e2dfcd';g.fillRect(85,42,136,58);g.fillStyle='#953522';g.fillRect(89,46,128,19);
    g.fillStyle='#ffffec';g.font='bold 13px '+FONT_ZH;g.fillText('乗 務 員 室',117,61);
    g.fillStyle='#172729';g.font='bold 14px '+FONT_ZH;g.fillText('走行中 開扉厳禁',99,87);
    g.fillStyle='#242c2b';g.fillRect(810,40,120,28);g.fillStyle='#c7cabb';g.font='14px monospace';g.fillText('HH  E233-17',824,59);
  })});
  // The printed working timetable is generated from the same station clock
  // as the in-cab display. It is fixed to the left door, under the window.
  const schedule=new THREE.MeshPhongMaterial({shininess:5,map:ctex(512,512,(g,w,h)=>{
    g.fillStyle='#283336';g.fillRect(0,0,w,h);g.fillStyle='#e4dcc0';g.fillRect(10,10,w-20,h-20);
    g.fillStyle='#203539';g.font='bold 30px '+FONT_ZH;g.fillText('環海線   1742M     運転時刻表',29,56);
    g.fillStyle='#2a524c';g.fillRect(28,74,454,40);
    g.fillStyle='#f5efdc';g.font='bold 23px '+FONT_ZH;g.fillText('駅 名                 着 時 刻          発 時 刻',43,102);
    STATIONS.forEach((st,i)=>{
      const yy=117+36*i;
      if(i%2===0){g.fillStyle='#38615720';g.fillRect(28,yy,454,36);}
      g.fillStyle='#203236';g.font='23px '+FONT_ZH;g.fillText(st.name,44,yy+27);
      g.font='22px monospace';g.fillText(i?fmtClock(LEGS[i-1].arr,true):'   —',184,yy+27);
      g.fillText(i<LEGS.length?fmtClock(LEGS[i].dep,true):'   —',342,yy+27);
    });
    for(const x of [28,161,319,480]){g.fillStyle='#47463994';g.fillRect(x,75,1.6,402);}
    g.strokeStyle='#963923';g.lineWidth=4;g.beginPath();g.ellipse(327,52,30,21,.12,0,Math.PI*2);g.stroke();
  })});
  // Nickel-cased railway watch. The winding crown, bezel and clip are
  // part of the main casting. Only the three hands need to move.
  let hands=[],wiper;
  const watchMat=new THREE.MeshBasicMaterial({map:ctex(256,256,g=>{
    g.translate(128,128);
    const enamel=g.createRadialGradient(-38,-52,11,0,0,127);
    enamel.addColorStop(0,'#fffef0');enamel.addColorStop(.84,'#eee6cc');enamel.addColorStop(1,'#aba089');
    g.fillStyle=enamel;g.fillRect(-128,-128,256,256);
    g.fillStyle='#171b1f';g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<60;i++){
      g.save();g.rotate(i*Math.PI/30);
      if(i%5)g.fillRect(-1,-117,2,7);
      else g.fillRect(-2.4,-118,4.8,13);
      g.restore();
    }
    g.font='bold 32px serif';
    for(let j=1;j<=12;j++)g.fillText(j,84*Math.sin(j*Math.PI/6),-84*Math.cos(j*Math.PI/6)+2);
    g.font='bold 13px serif';g.fillText('KANKAI',0,-39);g.font='10px sans-serif';g.fillText('1742',0,44);
  })});
  const handMat=[0x142021,0x172224,0xb43927].map(color=>new THREE.MeshBasicMaterial({color}));
  const brassPlate=lam(0xffffff,{map:ctex(512,128,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,512,122);
    ['#958974','#e1d0a6','#ada48e','#ebe0be','#aaa189'].forEach((c,i)=>grad.addColorStop(i*.25,c));
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let j=0;j<460;j++){g.fillStyle=j%2?'#40302119':'#fffde723';g.fillRect((j*147)%507,(j*153.3)%128,26+j%85,.7);}
    g.fillStyle='#1d2928';g.strokeStyle=g.fillStyle;g.lineWidth=4;g.strokeRect(9,8,494,112);
    g.textAlign='center';g.font='bold 47px '+FONT_ZH;g.fillText('指差確認  喚呼徹底',256,69);
    g.font='bold 23px '+FONT_ZH;g.fillText('環 海 線   •   青 嵐 乗 務 区',256,103);
    for(const x of [30,482]){g.fillStyle='#514d41';g.beginPath();g.arc(x,64,9,0,6.29);g.fill();g.fillStyle='#cfbf9e';g.fillRect(x-7,62,14,3);}
  })});
  alloy.onBeforeCompile=s=>{
    s.uniforms.casting={value:SURFACES.rough_concrete};
    s.vertexShader='varying vec2 stipple;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      stipple=(position.xy+position.zz*vec2(.537,.874))*vec2(2.9,5.2);`);
    s.fragmentShader='uniform sampler2D casting; varying vec2 stipple;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb*=.74+.57*texture2D(casting,stipple).g;`);
  };
  function construct(){
    shell.traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material?.userData.unique){q.material.map.dispose();q.material.dispose();}});
    shell.clear();
    fovY=Math.tan(camFov0*Math.PI/360); fovX=fovY*W/H;cy=H*(LY.port?.405:.3265);
    const px=(x,z)=>(x*2/W-1)*z*fovX,py=(q,z)=>(cy-q)*2/H*z*fovY;
    const unit=2*fovY/H,top=LY.yDash,lever=LY.lever;
    const d=.94,border=py(top,d),half=Math.max(.66,1.25*fovX),toward=1.3;
    roof=py(11,toward);
    // Bake the stationary structure to one draw.
    const verts=[],ns=[],cs=[];
    function bake(geo,col,x,y,z,rx=0,ry=0,rz=0){
      geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);
      const a=geo.index?geo.toNonIndexed():geo,c=C(col),p=a.attributes.position.array,n=a.attributes.normal.array;
      for(let i=0;i<p.length;i+=3){verts.push(p[i],p[i+1],p[i+2]);ns.push(n[i],n[i+1],n[i+2]);cs.push(c.r,c.g,c.b);}
      if(a!==geo)a.dispose();geo.dispose();
    }
    const box=(x,y,z,w,h,l,c,...rot)=>bake(new THREE.BoxGeometry(w,h,l),c,x,y,z,...rot);
    const pipe=(x,y,z,r,h,c,rx=0,rz=0)=>bake(new THREE.CylinderGeometry(r,r,h,12),c,x,y,z,rx,0,rz);
    // Windscreen seal, canopy, louvres, scuffed sill and the two side doors.
    box(0,roof+.09,-toward,2*half+.3,.21,.18,0x495455);
    box(0,roof-.013,-1.218,2*half,.018,.035,0x14191b);
    box(0,roof+.15,-.37,half*2,.06,2.6,0xabae9f);
    box(0,border-.05,-1.148,half*2,.106,.356,0x313c3b);
    box(0,border+.007,-1.24,half*2,.022,.034,0x14191a);
    box(0,border+.006,-1.19,half*2,.008,.059,0x677170);
    box(0,border-.275,-1.18,half*2,.47,.19,0x53605e);
    box(0,border-.36,-.995,half*1.96,.69,.107,0x273030);
    box(0,border-.014,-.989,half*1.95,.032,.072,0x455353);
    pipe(0,border+.01,-.949,.006,half*1.97,0xa9a59b,0,Math.PI/2);
    for(const s of [-1,1]){
      const a=s*half;
      box(a,0,-1.251,.119,1.63,.128,0x6b756f);
      box(a-s*.064,0,-1.23,.034,1.63,.047,0x101719);
      box(a-s*.041,0,-1.16,.021,1.63,.062,0x252e30);
      box(a-s*.024,0,-1.145,.007,1.63,.009,0xa7a397);
      const bot=border-.081;
      if(s<0){
        const z=.125;
        box(a+.062,bot-.195,z,.022,.333,.333,0x1c282a);
        layers(new THREE.PlaneGeometry(.32,.32),schedule,[a+.075,bot-.195,z],[0,Math.PI/2,0]);
        box(a+.079,bot-.043,z,.02,.03,.124,0x83847b);
        box(a+.086,bot-.048,z,.013,.009,.131,0xc6c2b2);
      }
      box(a,bot-.34,-.245,.063,.68,1.99,0x67706b);
      layers(new THREE.PlaneGeometry(1.98,.49),doorPaint,[a-s*.033,bot-.247,-.245],[0,-s*Math.PI/2,0]);
      for(const z of [-.65,.31]){
        box(a-s*.039,bot-.28,z,.015,.55,.018,0x353f40);
        pipe(a-s*.054,bot-.12,z,.012,.109,0x919388);
      }
      for(const z of [-.372,-.126])pipe(a-s*.085,bot-.117,z,.005,.008,0xb1afa5,0,Math.PI/2);
      box(a,roof+.1,-.25,.056,.178,2.1,0x737f7a);
      box(a,roof-.011,-.25,.065,.043,2.1,0x222a2d);
      box(a,bot,-.25,.121,.05,2.1,0x394340);
      box(a,bot+.03,-.25,.103,.022,2.1,0xa6aa9e);
      box(a,bot+.052,-.25,.069,.017,2.1,0x111b20);
      for(const z of [-.64,.31]){
        box(a,0,z,.073,1.4,.081,0x445253);
        box(a-s*.042,0,z,.024,1.4,.019,0xa7a99c);
        box(a-s*.035,0,z-.048,.033,1.4,.017,0x121a1b);
      }
      pipe(a-s*.078,bot+.108,-.17,.011,.86,0xbec1b8,Math.PI/2);
      for(const z of [-.58,.235])box(a-s*.051,bot+.09,z,.068,.069,.024,0x969c97);
      box(a-s*.053,bot-.117,-.25,.061,.064,.26,0x303939);
      box(a-s*.088,bot-.117,-.25,.026,.026,.181,0xc6beb0);
      for(let i=0;i<6;i++)box(a-s*.036,bot-.235-i*.014,-.13,.017,.007,.284,0x292f30);
      box(a*.887,.005,-half*.55,.046,.312,.254,0x162024);
      pipe(a*.964,.097,-half*.55,.012,.19,0x626d6b,0,Math.PI/2);
      const mirror=layers(new THREE.PlaneGeometry(.218,.276),silver,[a*.887-s*.025,.005,-half*.55],[0,-s*Math.PI/2,0]);
      const uv=mirror.geometry.attributes.uv;
      for(let i=0;i<4;i++)uv.setX(i,1-uv.getX(i));
      if(s<0)leftRear=mirror;else rightRear=mirror;
    }
    // Perspective-aligned enamel fascia, TIM monitor and separate master unit.
    offsetY=Math.floor(Math.min(top-12,lever.y-12));
    factor=Math.min(DPR,Q_LOW?1.55:2,Math.max(1,1600/W));screen.width=Math.ceil(W*factor);screen.height=Math.ceil((H-offsetY)*factor);
    function surface(x,y,w,h,z){
      const geo=new THREE.PlaneGeometry(w*unit*z,h*unit*z),uv=geo.attributes.uv;
      for(let i=0;i<4;i++)uv.setXY(i,(x+w*uv.getX(i))/W,1-(y-offsetY+(1-uv.getY(i))*h)/(H-offsetY));
      return layers(geo,face,[px(x+w*.5,z),py(y+h*.5,z),-z]);
    }
    surface(0,top,W,H-top,d);
    const led=LY.indicators,zi=.898,mid=led.x+led.w*.5;
    const bx=px(mid,zi),by=py(led.y+led.h/2,zi),lw=led.w*unit*zi,lh=led.h*unit*zi;
    box(bx,by,-zi-.025,lw+.012,lh+.011,.045,0x243334);
    box(bx,by+lh*.5+.005,-zi-.009,lw+.019,.008,.052,0x414f4e);
    surface(led.x,led.y,led.w,led.h,zi);
    // Bezel lips and fluted switch rings are baked with the fixed cabin.
    const panel=LY.tims,zm=d-.032;
    for(const s of [-1,1]){
      const x=px(panel.x+panel.w/2+s*(panel.w/2+3.8),zm);
      box(x,py(panel.y+panel.h/2,zm),-zm-.006,unit*zm*3.7,unit*zm*(panel.h+6),.016,0x333d3b);
      for(const side of [-1,1]){
        const k=py(panel.y+panel.h*.5+side*(panel.h*.5+3.1),zm);
        pipe(x,k,-zm+.004,unit*zm*1.53,.006,0xa29d8f,Math.PI/2);
      }
    }
    surface(lever.x-4,lever.y-8,lever.w+8,lever.h+15,.845);
    box(px(lever.x+lever.w/2,.855),py(lever.y+lever.h/2,.855),-.862,(lever.w+5)*unit*.854,(lever.h+12)*unit*.854,.031,0x262f30);
    const q=LY.tims;surface(q.x-4,q.y-4,q.w+8,q.h+8,d-.026);
    box(px(q.x+q.w/2,d-.026),py(q.y+q.h/2,d-.026),-d+.012,unit*d*(q.w+7),unit*d*(q.h+8),.026,0x141b1a);
    for(const dial of LY.port?[LY.spd]:[LY.spd,LY.bc]){
      const r=dial.r*unit*(d-.012);
      bake(new THREE.TorusGeometry(r*1.012,r*.025,6,44),0x232928,px(dial.x,d-.012),py(dial.y,d-.012),-d+.014);
      bake(new THREE.TorusGeometry(r*1.084,r*.021,6,44),0xc1b69f,px(dial.x,d-.012),py(dial.y,d-.012),-d+.012);
      bake(new THREE.TorusGeometry(r*1.055,r*.044,7,48),0x8c9088,px(dial.x,d-.012),py(dial.y,d-.012),-d+.012);
    }
    for(const {x,y,r} of CTRL.items){
      const z=.921;
      bake(new THREE.TorusGeometry(unit*z*(r+2.6),unit*z*.73,4,24),0xaba697,px(x,z),py(y,z),-z-.002);
      pipe(px(x,z),py(y,z),-z-.011,unit*z*(r+2.2),.021,0x77766d,Math.PI/2);
      const geo=new THREE.CircleGeometry((r+2.15)*unit*z,28),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(x+(uv.getX(i)-.5)*(r+2.15)*2)/W,1-(y-offsetY+(.5-uv.getY(i))*(r+2.15)*2)/(H-offsetY));
      layers(geo,face,[px(x,z),py(y,z),-z]);
    }
    // A recessed demister, rubber lip and clamps on the lower windshield.
    const leftEnd=led.x+led.w+16,rightEnd=lever.x-16,span=rightEnd-leftEnd;
    hands=[];
    if(span>61){
      const z=.906,scale=z*unit,R=Math.min(H*.044,span*.294,34),xc=rightEnd-R-11,yc=top-R-8;
      const x=px(xc,z),v=py(yc,z),r=scale*R;
      box(x,v-r*.88,-z-.022,r*2.77,r*.63,.029,0x171a19);
      box(x,v-r*.957,-z-.016,r*2.51,r*.131,.028,0x9a9182);
      pipe(x,v,-z-.013,r*1.142,.026,0x21292a,Math.PI/2);
      bake(new THREE.TorusGeometry(r*1.043,.087*r,8,48),0xb8ac8a,x,v,-z+.0005);
      bake(new THREE.TorusGeometry(r*1.105,.026*r,6,48),0x76716b,x,v,-z+.001);
      layers(new THREE.CircleGeometry(r,48),watchMat,[x,v,-z+.0011]);
      pipe(x,v+r*1.16,-z,r*.145,r*.194,0x958465);
      for(let i=0;i<3;i++){
        const length=r*[.542,.842,.897][i],back=r*[.16,.174,.312][i];
        const shape=new THREE.PlaneGeometry(r*[.119,.076,.044][i],length+back).translate(0,(length-back)/2,0);
        hands.push(layers(shape,handMat[i],[x,v,-z+.0014+i*.00033]));
      }
      pipe(x,v,-z+.0025,.088*r,.00055,0x94774d,Math.PI/2);
      const available=span-R*2-28;
      if(available>55){
        const plaque=Math.min(H*.216,available*.81,167),xx=leftEnd+available-.5*plaque-1,yy=top-7-.14*plaque;
        box(px(xx,.932),py(yy,.932),-.936,unit*.932*(plaque+6),unit*.932*(plaque*.25+6),.011,0x142220);
        layers(new THREE.PlaneGeometry(unit*.928*plaque,unit*.928*plaque*.25),brassPlate,[px(xx,.928),py(yy,.928),-.928]);
        const gap=available-plaque-22;
        if(gap>40){
          const cx=leftEnd+gap*.5,vz=.929,vx=px(cx,vz),vy=py(top-H*.031,vz),s=unit*vz;
          box(vx,vy,-vz-.011,gap*s,H*.041*s,.02,0x646b65);
          box(vx,vy,-vz-.006,(gap-6)*s,H*.037*s,.014,0x131a1b);
          for(let j=-1;j<=1;j++)box(vx,vy+j*.0097*H*s,-vz+.001,(gap-11)*s,H*.0038*s,.004,0x49524f,.33);
          for(let j=1,n=Math.ceil(gap/50);j<n;j++)box(vx+gap*s*(j/n-.5),vy,-vz+.003,.005,.033*H*s,.004,0x6d736f);
        }
      }
    }
    const blade=bladePose(),front=1.262,bs=unit*front;
    wiper=new THREE.Group();wiper.position.set(px(blade.x,front),py(blade.y,front),-front);shell.add(wiper);
    function strut(from,to,dy,h,z,m){
      const o=new THREE.Mesh(new THREE.BoxGeometry((to-from)*blade.len*bs,h*bs,.006),m);
      o.position.set((from+to)*blade.len*.5*bs,dy*bs,z);wiper.add(o);
    }
    strut(0,.66,0,3.79,0,handMat[0]);strut(.02,.64,.86,1.04,.0036,sheen);
    strut(.27,1,-2.5,3.15,.001,handMat[0]);strut(.553,.863,-2,1.7,.001,handMat[1]);
    strut(.622,.683,-1,5.4,.004,handMat[0]);
    for(const [r,c,dz] of [[.014,0x1a2324,.008],[.008,0x797866,.011]])pipe(wiper.position.x,wiper.position.y,-front+dz,r,.005,c,Math.PI/2);
    RAIN.mount(shell,{half,roof,border,unit,px,py,blade});
    const casing=new THREE.BufferGeometry();
    for(const [k,a] of [['position',verts],['normal',ns],['color',cs]])casing.setAttribute(k,new THREE.Float32BufferAttribute(a,3));
    layers(casing,alloy);
    const scale=unit*.771;
    grip=new THREE.Group();shell.add(grip);
    const leather=new THREE.CylinderGeometry(10*scale,10.6*scale,41*scale,22,24);
    const skin=leather.attributes.position;
    for(let i=0;i<skin.count;i++){
      const y=skin.getY(i)/scale;
      const radius=1-.035*Math.cos((y-.25)*Math.PI/5.03)-.035*(1-(y/21)**2);
      skin.setXYZ(i,skin.getX(i)*radius,skin.getY(i),skin.getZ(i)*radius);
    }
    leather.computeVertexNormals();
    const bar=new THREE.Mesh(leather,gripMat);
    bar.rotation.z=Math.PI/2;grip.add(bar);
    for(const x of [-19,19]){
      const ring=new THREE.Mesh(new THREE.CylinderGeometry(10.3*scale,10.3*scale,2.3*scale,18),sheen);
      ring.position.x=x*scale;ring.rotation.z=Math.PI/2;grip.add(ring);
    }
    rod=new THREE.Mesh(new THREE.CylinderGeometry(scale*3.6,scale*3.6,1,12),sheen);
    shell.add(rod);
    grip.position.set(px(lever.x+lever.w*.32-.6,.77),0,-.77);
    eye.fov=camFov0;eye.aspect=W/H;eye.updateProjectionMatrix();eye.projectionMatrix.elements[9]=LY.port?-.19:-.347;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    lastTexture=-1e5;stamp='';leverSmooth=null;
    reflex=document.createElement('canvas');reflex.width=W;reflex.height=top;
    const r=reflex.getContext('2d'),g=r.createLinearGradient(0,0,W,top);
    [[0,'#a6dbf330'],[.16,'#78aabc08'],[.63,'#e5e8d804'],[.72,'#fffdef14'],[.83,'#ddeeea05'],[1,'#bcd2c41b']].forEach(([n,c])=>g.addColorStop(n,c));
    r.fillStyle=g;r.fillRect(0,0,W,top);
    r.globalAlpha=.059;r.translate(W*.052,top*1.65);r.scale(.9,-.65);r.drawImage(panelCanvas,0,0,W,H);
    readout=[LY.left+16,LY.right-16,top*.435];
  }
  function center(snap=false){down=null;goal=0;if(snap)y=0;}
  const maxYaw=1.53;
  function key(e){
    if(!enabled())return false;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){goal=(e.key==='ArrowLeft'?-1:1)*1.37; e.preventDefault();return true;}
    if(e.key==='Home'||e.key===' '||e.key==='Escape'){e.preventDefault();center();return true;}
    return false;
  }
  function begin(p){
    if(!enabled()||state==='stopped')return false;
    const [xl,xr,yy]=readout;
    if(Math.abs(p.y-yy)<24&&Math.min(Math.abs(p.x-xl),Math.abs(p.x-xr))<24){
      const s=p.x<W/2?-1:1;
      goal=Math.abs(y)>.18&&Math.sign(y)!==s?0:s*1.37;
      return true;
    }
    if(p.y>LY.yDash-5&&Math.abs(y)>.045){center();return true;}
    if(!goal&&Math.abs(y)<.045&&(p.y>=LY.yDash-6||p.x>LY.lever.x-14&&p.y>=LY.lever.y-20))return false;
    down={x:p.x,y:p.y,origin:y,moved:false};return true;
  }
  function move(p){
    if(!down)return;
    const dx=down.x-p.x;
    if(Math.abs(dx)>5)down.moved=true;
    if(down.moved)goal=clamp(down.origin+dx/(W*(LY.port?.40:.31)),-maxYaw,maxYaw);
  }
  function end(){if(down&&(!down.moved||Math.abs(goal)<.115))goal=0;down=null;}
  function orient(dt){
    if(!enabled()){center(true);return;}
    y+=(goal-y)*(1-Math.exp(-(down?32:10)*dt));
    if(Math.abs(y-goal)<.002)y=goal;
    eye.rotation.y=-y;camera.rotateY(-y);
  }
  // Route batches start behind us. Only submit their first range to the
  // 128-pixel mirror, leaving foreground wheels, ties and fasteners out.
  const hiddenInMirror=[clip,tiePlate,jointBolt,jointBar,contact];
  function setRearPass(on){
    for(const x of routeBatches){
      if(on){x.normalCount=x.m.count;x.m.count=x.rearCount||0;}
      else x.m.count=x.normalCount;
    }
    for(const m of hiddenInMirror){
      if(on){m.userData.preMirror=m.visible;m.visible=false;}
      else m.visible=m.userData.preMirror;
    }
  }
  function mirror(now){
    if(!enabled()||Math.abs(y)<.26)return;
    const s=Math.sign(y);leftRear.visible=s<0;rightRear.visible=s>0;
    if(now-lastMirror<(Q_LOW?196:118)&&s===side)return;
    side=s;lastMirror=now;
    P(pos,s*1.82,3.18,rear.position);rear.lookAt(P(pos-22,s*5.6,1.48));
    const previous=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate=false;
    renderer.setRenderTarget(reflected);
    renderer.setClearColor(scene.fog.color,1);renderer.clear();
    setRearPass(true);
    try{renderer.render(scene,rear);}
    finally{setRearPass(false);renderer.setRenderTarget(previous);renderer.shadowMap.autoUpdate=auto;}
    renderer.setClearColor(0,1);
  }
  const axis=new THREE.Vector3(0,1,0),shaft=new THREE.Vector3();
  let settleUntil=0,lastNotch=null;
  // Ambient exposure has separate dark and light adaptation times.
  const tunnelTint=new THREE.Color(0x8eaec9);
  let adaptation=0,lastLight=0;
  function render(now){
    if(!enabled())return;
    const first=!stamp,dim=TOD==='night'||inTunnel();
    const depth=Math.min(pos-tunnelBounds[0],tunnelBounds[1]-pos);
    const targetDark=TOD==='night'?1:smooth((depth+8)/19);
    const delta=clamp((now-lastLight)*.001,0,.1);
    adaptation=first||now-lastLight>650?targetDark:adaptation+(targetDark-adaptation)*(1-Math.exp(-delta*(targetDark>adaptation?4.4:2.25)));
    lastLight=now;
    // The dashboard is a large texture. When the train is still, invalidate
    // only on a visible change. The watch, wiper and glass animate separately.
    if(lastNotch!==notch){lastNotch=notch;settleUntil=now+340;}
    const signature=[leg,notch,doorOpen,CTRL.cruise,CTRL.mic,CTRL.high,CTRL.wiper,!!hornT,dim,
      atsTrip,SHIFT.fault,atsWarned,state,CTRL.ackT>0,doorsSecured(),bseq.clear,
      state==='boarding'&&bseq.clear&&departureClear(leg),effLim(pos),TOD,
      CTRL.items.reduce((bits,q)=>bits*2+(CTRL.press[q.k]>0),0)].join(',');
    const idle=!v&&now>=settleUntil;
    const key=idle?signature+':'+[Math.floor(serviceTime()),Math.round(adaptation*12),Math.round(y*15),Math.round(pos*100),mr.toFixed(1),bc.toFixed(1)].join(','):signature;
    if(first||Math.abs(y)<1.17&&(key!==stamp||!idle&&now-lastTexture>=(Q_LOW?65:28))){
      stamp=key;lastTexture=now;
      pen.setTransform(screen.width/W,0,0,screen.height/(H-offsetY),0,-offsetY*screen.height/(H-offsetY));
      writeDeskTexture(pen,adaptation);tex.needsUpdate=true;
    }
    const seconds=serviceTime();
    for(let i=0;i<hands.length;i++)hands[i].rotation.z=-Math.PI*2*seconds/[43200,3600,60][i];
    wiper.rotation.z=-bladeAngle();
    RAIN.refract(now);
    const ly=LY.lever;
    const target=ly.y+10+(ly.h-20)*(notch+9)/14;
    const z=.772;
    grip.position.y+=( (cy-target)*2*fovY*z/H-grip.position.y )*(first?1:.74);
    grip.rotation.x=.013*notch;
    // Anchor both ends of the shaft in perspective as the control travels.
    shaft.copy(grip.position).multiplyScalar(.854/.77-1);
    rod.position.copy(grip.position).addScaledVector(shaft,.5);
    rod.scale.y=shaft.length();rod.quaternion.setFromUnitVectors(axis,shaft.normalize());
    // Align the sweep on the cab fittings with the crossbars on the bridge.
    const truss=inSea(pos)?1-(WX==='rain'?.13:.38)*Math.pow(.5+.5*Math.cos((pos-SEA_A-1)*Math.PI/6),12):1;
    const passing=(1-.12*Math.abs(pressureWave()))*truss*(1-.22*Math.pow(Math.max(0,Math.cos((pos-13)*Math.PI/25)),18));
    mainL.intensity=(1-adaptation)*(TOD==='dusk'?.74:1.28*passing)+.31*adaptation;
    mainL.color.setHex(TOD==='dusk'?0xffbc7a:0xfff6e9).lerp(tunnelTint,adaptation);
    fill.intensity=1.11-.51*adaptation;
    const before={...renderer.info.render};renderer.clearDepth();renderer.render(interior,eye);
    if(renderer.info.autoReset)for(const k of ['calls','triangles','lines','points'])renderer.info.render[k]+=before[k];
  }
  function glass(g){
    const [xl,xr,yy]=readout;
    const side=Math.abs(y)>.05;
    g.save();g.globalAlpha=TOD==='night'?1:.72;g.drawImage(reflex,-y*26,0);g.restore();
    for(const s of [-1,1]){
      const x=s<0?xl:xr;
      disc(g,x,yy,15,'#09181da1');g.strokeStyle='#e3eee6ed';g.lineWidth=2;
      g.beginPath();g.moveTo(x-s*2,yy-5);g.lineTo(x+s*3,yy);g.lineTo(x-s*2,yy+5);g.stroke();
    }
    if(side){
      const yb=H-LY.bottom-52;
      enamel(g,W*.5-135,yb,270,42,7,'#0b191de8','#869897');
      ink(g,Math.round(v*3.6)+' km/h',W*.5-92,yb+21,15,'#97f0ca');
      ink(g,'↶  '+(typeof zh!=='undefined'&&zh?'回正':'正面'),W*.5,yb+21,16,'#ffe094');
      ink(g,Math.max(0,Math.round(L().stopS-pos))+' m',W*.5+94,yb+21,14);
    }
  }
  return {construct,patina,orient,render,mirror,glass,begin,move,end,center,key,get dragging(){return !!down;},get yaw(){return y;}};
})();
