// All lettering is live Japanese type. The blade, street board and fascia
// of a business use one entry, including the reverse face of its blade.
const MACHI=(()=>{
  const entries=[],town=s=>{
    let n=0;
    while(n+1<STATIONS.length&&2*s>STATIONS[n].s+STATIONS[n+1].s)n++;
    return n;
  };
  const roads=[
    ['青嵐中央通り','Seiran Chuo-dori'],['潮風通り','Shiokaze-dori'],
    ['霧港市場通り','Kiriminato Ichiba-dori'],['星川橋通り','Hoshikawabashi-dori'],
    ['白浜海岸通り','Shirahama Kaigan-dori'],['稲穂本町通り','Inaho Honcho-dori'],
    ['杜坂参道','Morizaka Sando'],['湯けむり通り','Yukemuri-dori'],
    ['月見台湖畔通り','Tsukimidai Kohan-dori'],['燈台通り','Todai-dori']
  ];
  function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function disc(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
  function label(g,t,x,y,size,width,c,f=FONT_JP,weight=700){
    g.fillStyle=c;g.font=weight+' '+size+'px '+f;g.textAlign='center';g.textBaseline='middle';
    g.fillText(t,x,y,width);
  }
  function stroke(g,col,w,...points){
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.stroke();
  }
  function vertical(g,str,x,y,length,w,c,f=MINCHO){
    const chars=Array.from(str),step=Math.min(w*1.08,length/chars.length);
    chars.forEach((ch,j)=>{
      g.save();g.translate(x,y+length*.5+(j+.5-chars.length*.5)*step);
      if('ー〜'.includes(ch))g.rotate(Math.PI/2);
      if('ャュョッァィゥェォ'.includes(ch))g.translate(step*.085,-step*.081);
      label(g,ch,0,0,step*.957,w,c,f);g.restore();
    });
  }
  // Fixed-point rectangle in the existing instance tint buffer. World
  // streaming moves this with each transform and needs no extra buffers.
  function sheet(w,h,draw,glow=.42,scale=1){
    const tex=ctex(w*scale,h*scale,g=>{g.scale(scale,scale);draw(g);});
    const planes=[];
    const mat=lam(0xffffff,{map:tex,emissiveMap:tex,emissive:C(0xfff5e9),emissiveIntensity:glow});
    mat.customProgramCacheKey=()=>'districtAtlas'+w+'x'+h;
    mat.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        float encoded=floor(instanceColor.b+.5);
        vec2 size=vec2(floor(encoded/4096.),mod(encoded,4096.));
        vec2 st=instanceColor.rg+vec2(uv.x,1.-uv.y)*(size-3.)+1.5;
        vUv=vec2(st.x/${w}.,1.-st.y/${h}.);
      `).replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
    };
    function put(b,x,y,z,width,height,rect,angle=-b.side*Math.PI/2,roll=0,tilt=0){
      const a=rotY(b.s)+b.rot,c=Math.cos(a),s=Math.sin(a),r=-b.side*(b.hw+x);
      P(b.s,b.lat,y,dummy.position);
      dummy.position.x+=c*r+s*z;dummy.position.z+=c*z-s*r;
      dummy.rotation.set(tilt,a+angle,roll,'YXZ');dummy.scale.set(width,height,1);
      dummy.updateMatrix();planes.push([dummy.matrix.clone(),rect]);
    }
    function flush(range){
      if(!planes.length)return;
      const mesh=IM(new THREE.PlaneGeometry(),mat,planes.length,false,true);
      mesh.userData.range=range;
      planes.forEach(([m,[x,y,w,h]],i)=>{
        mesh.setMatrixAt(i,m);mesh.setColorAt(i,new THREE.Color(x,y,w*4096+h));
      });
      planes.length=0;
    }
    return {put,flush};
  }
  // Eight trades. Separate trade label and shop name, as on a Japanese
  // fascia. A nearby branch never borrows another shop's hanging sign.
  const shops=[
    ['焼きたてパン',['こむぎ堂','麦の穂','パン工房そら','あさひ製パン'],['塩パン','あんぱん','角食パン'],'麦'],
    ['手打ちそば',['松の家','石臼庵','そば処さかえ','竹乃家'],['もりそば','鴨せいろ','天ざる'],'そ'],
    ['書籍・雑誌',['文彩堂','みなと書房','山田書店','青葉堂書店'],['話題の新刊','文庫・新書','お取り寄せ'],'本'],
    ['自家焙煎',['喫茶こもれび','珈琲館なぎ','喫茶あかね','珈琲屋ひより'],['ブレンド','カフェオレ','モーニング'],'珈'],
    ['鮮魚・お刺身',['魚よし','魚辰','丸福水産','魚のまるいち'],['朝どれ鮮魚','刺身盛合せ','本日の特売'],'魚'],
    ['生花・鉢物',['花のすずき','花屋みどり','はな小町','花工房つばき'],['季節の花','花束・鉢物','配達承ります'],'花'],
    ['中華そば',['一番軒','麺処はる','らーめん大和','来々軒'],['醤油らーめん','味噌らーめん','焼き餃子'],'麺'],
    ['野菜・くだもの',['八百源','丸三青果','やおまつ','八百福'],['地元の野菜','旬の果物','本日のお買得'],'青']
  ];
  const dyes=[
    ['#973f27','#fff4d8','#d1a053'],['#1a2e47','#fbf4df','#a32524'],
    ['#1b524e','#fffbea','#cc8f3d'],['#4c2c22','#ffe2aa','#8f3b32'],
    ['#183e63','#fbf7e9','#c32c27'],['#346048','#f2e9d6','#a6444b'],
    ['#a82319','#fff4de','#2a2324'],['#326136','#fff4d1','#d04a23']
  ];
  function fascia(g,k,n){
    const [trade,names,menu,mark]=shops[k],name=names[n];
    const [color,paper,accent]=dyes[k];
    const wood=(k===1||k===3||k===6)&&n%2===0;
    const light=(k+n)%3!==1,base=wood?'#be8750':light?paper:color;
    const ink=wood?'#24180e':light?color:paper,font=wood||k===3||k===1||k===5?MINCHO:FONT_JP;
    box(g,0,0,512,256,base);
    if(wood){
      for(let i=0;i<100;i++){
        const y=i*19%106;
        g.strokeStyle=i%2?'#6d381928':'#fff3da2e';g.lineWidth=i%3+.3;
        g.beginPath();g.moveTo(0,y);g.bezierCurveTo(146,y+8,i*7,y-7,512,y+1);g.stroke();
      }
    }else if(k===4||k===7){
      for(let x=0;x<520;x+=26)for(let y=0;y<108;y+=26){
        box(g,x,y,1,26,'#1a242422');box(g,x,y,26,1,'#1a242422');
      }
    }
    if(k===1||k===4){
      for(let y=10;y<132;y+=21)for(let x=0;x<530;x+=42){
        for(let r=6;r<=20;r+=6){
          g.beginPath();g.arc(x+(y%2?21:0),y,r,Math.PI,Math.PI*2);
          g.lineWidth=1.6;g.strokeStyle=ink+'26';g.stroke();
        }
      }
    }
    const wash=g.createLinearGradient(0,0,0,105);
    for(const [p,c] of [[0,'#28170780'],[.13,'#fef7de1e'],[.47,'#fff8e300'],[1,'#2d160a4d']])wash.addColorStop(p,c);
    box(g,0,0,512,105,wash);
    if(n%2){
      for(const y of [6,95])box(g,0,y,512,4,ink);
      if(k===6)for(const x of [7,453])for(let i=0;i<2;i++){
        const u=x+i*24;stroke(g,ink,3,u,20,u+20,20,u+20,36,u+8,36,u+8,28,u+14,28);
      }
    }
    const center=n===3?444:65;
    if(k===5){
      for(let j=0;j<6;j++)disc(g,center+16*Math.sin(j*1.047),47+16*Math.cos(j*1.047),12,accent);
      disc(g,center,47,7,paper);
    }else{
      disc(g,center,48,32,ink);disc(g,center,48,28,base);disc(g,center,48,24,ink);
      label(g,mark,center,48,36,43,base,MINCHO);
    }
    const at=n===3?210:298;
    label(g,trade,at,22,18,204,ink,FONT_JP,600);
    label(g,name.length<=3?[...name].join(' '):name,at,65,62,347,ink,font);
    const seal=n===3?23:476;
    box(g,seal-12,49,24,36,accent);vertical(g,'本舗',seal,51,32,19,'#fff4d7');
    for(const x of [7,505])for(const y of [7,97])disc(g,x,y,2,'#5c564d');
    // The blade is rotated into its long slot, not mirrored on the back.
    g.save();g.translate(0,252);g.rotate(-Math.PI/2);
    box(g,0,0,92,302,paper);box(g,4,5,84,292,color);
    box(g,7,8,78,286,light?color:paper);
    vertical(g,name,46,14,226,61,light?paper:color,font);
    box(g,8,246,76,45,accent);label(g,mark,46,268,33,68,'#fff9e7',MINCHO);
    g.restore();
    // Small enamel plate on the valance and hand-lettered chalkboard.
    box(g,306,110,82,140,color);vertical(g,mark,347,121,118,60,paper);
    box(g,392,109,120,146,'#87563b');box(g,398,115,108,134,'#25332e');
    label(g,k===2?'お知らせ':k===5?'本日の花':'おすすめ',452,136,18,93,'#f6ce84',MINCHO);
    for(const y of [150,219])box(g,405,y,94,1,'#dab67b');
    menu.forEach((t,i)=>label(g,t,452,164+21*i,14,95,'#fffbdf'));
    label(g,'営業中',452,234,15,87,'#e3c086');
  }
  function shopRows(groups,part){
    const paints=sheet(2048,2048,g=>{
      for(let k=0;k<8;k++)for(let n=0;n<4;n++){
        g.save();g.translate(n*512,k*256);fascia(g,k,n);g.restore();
      }
    },.41,Q_LOW?.75:1);
    for(const [k,rows] of groups.entries()){
      // Walk each side in route order to separate identical shop names.
      const previous=[0,0];
      rows.sort((a,b)=>a.b.s-b.b.s);
      for(const {b,z,d} of rows){
        const lane=+(b.side>0),n=(previous[lane]++ + k+2*lane)%4;
        const x=512*n,y=256*k,wood=(k===1||k===3||k===6)&&n%2===0;
        const metal=wood?0x442817:[0x34454a,0x604837,0x454033,0x2c3939][n];
        const width=d-.045;
        entries.push({s:b.s,lat:b.lat,side:b.side,k,z,d,hw:b.hw,name:shops[k][1][n]});
        part(b,.911,3.066,z,.199,.887,width,metal);
        paints.put(b,1.016,3.066,z,width-.071,.813,[x,y,512,105]);
        // Stainless retaining clips and the pair of lamps over the eaves.
        for(const sd of [-1,1]){
          if(k===1||k===3||k===6){
            part(b,1.233,3.604,z+sd*d*.275,.59,.036,.049,metal);
            part(b,1.483,3.521,z+sd*d*.275,.182,.128,.206,metal,-.51);
            part(b,1.481,3.469,z+sd*d*.275,.148,.041,.179,0xffedbf,-.51);
          }
        }
        if(z<-.5*d||b.dd<d*1.1){
          const edge=z-d*.417;
          for(const h of [3.44,4.969])part(b,1.12,h,edge,2.24,.051,.083,metal);
          part(b,1.887,4.207,edge,.819,2.286,.142,metal);
          for(const sd of [-1,1]){
            paints.put(b,1.887,4.207,edge+sd*.075,2.218,.769,[x,y+160,302,92],sd===1?0:Math.PI,-Math.PI/2);
          }
        }
        if(z<=0&&z>-.64*d&&k<4){
          const at=z+d*.327;
          for(const side of [-1,1])part(b,1.56+side*.249,.554,at,.046,1.06,.072,metal);
          part(b,1.56,.691,at,.568,.781,.078,metal);
          part(b,1.56,.163,at,.598,.066,.438,metal);
          for(const sd of [-1,1])paints.put(b,1.56,.691,at+.043*sd,.554,.755,[x+392,y+109,120,146],sd>0?0:Math.PI);
        }
      }
    }
    paints.flush(Q_LOW?167:259);
  }
  return {entries,town,roads,box,label,disc,stroke,vertical,sheet,shopRows};
})();
