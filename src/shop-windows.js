// Above the station forecourt each bay has its own sill, reveal and glazing.
// The three sections meet at the jambs of the recessed sliding doors.
const STATION_SHOPS=(()=>{
  const {box,vertical,label,disc,stroke}=MACHI;
  const products=['朝の珈琲','おにぎり','港の駅弁','お弁当','塩ソフト','朝採れ野菜','山の幸','温泉饅頭','湖畔の銘菓','おみやげ'];
  const tiles=[0,0,1,0,0,2,2,3,3,3];
  const secondary=['挽きたて','手づくり','数量限定','できたて','白浜名物','地元産','旬の味','蒸したて','月見台名物','燈野名物'];
  // Reuse the space vacated by the old flat windows in the sign texture.
  function lettering(g,plaza){
    for(let i=0;i<10;i++){
      const [,,base,trim]=plaza[i],ink='#fff8da';
      g.save();g.translate(836+i*73,1664);
      box(g,0,0,73,265,base);box(g,0,0,73,6,trim);
      for(let j=0;j<73;j+=2)box(g,j,0,1,265,j%4?'#100f0914':'#fff8f122');
      disc(g,36.5,35,23,ink);label(g,['珈','米','魚','弁','浜','稲','山','湯','月','灯'][i],36,35,34,40,base,MINCHO);
      vertical(g,products[i],36.5,68,186,47,ink,tiles[i]===0?FONT_JP:MINCHO);
      box(g,0,269,73,115,ink);box(g,4,273,65,107,base);
      label(g,secondary[i],36,291,15,58,ink);box(g,10,304,53,1,trim);
      vertical(g,products[i],36,308,66,27,ink);g.restore();
    }
  }
  function windows(){
    const panes=[],banners=[],lamp=[],goods=[];
    function build(b,i,piece,directory,posts,accent,trim){
      const n=tiles[i],rustic=n>0,frame=rustic?0x593925:0x3c4647,brass=rustic?0xa77645:0xb7bebe;
      const paint=rustic?0x754934:0xc6cdcf,coal=0x252a2a;
      const block=(...a)=>piece(b,...a);
      // Horizontal coordinates measured on the four shop elevations.
      const frames=[.008,.194,.362,.499,.638,.805,.992];
      const at=u=>(u-.5)*8.95;
      for(const [left,right,x] of [[0,2,.018],[2,4,-.457],[4,6,.018]]){
        const u=frames[left],v=frames[right];
        panes.push([b,x,at((u+v)*.5),8.95*(v-u),u,v,n]);
      }
      for(let j=0;j<7;j++){
        const z=at(frames[j]),door=j===3;
        block(door?-.391:.077,1.422,z,.095,2.487,door?.038:.066,frame);
        block(door?-.336:.133,1.422,z,.017,2.46,.013,brass);
      }
      block(-.203,2.54,0,.716,.228,2.58,frame);
      block(-.205,2.657,0,1.028,.106,8.955,coal);
      block(.17,.181,0,1.421,.029,2.466,0x38342f);
      for(let j=-4;j<=4;j++)block(.411,.199,j*.24,.767,.008,.014,0x766f64);
      block(-.309,1.104,0,.024,.071,2.402,accent);
      for(const sd of [-1,1]){
        block(-.191,1.42,sd*1.235,.65,2.477,.106,frame);
        block(.102,.258,sd*2.852,.301,.135,3.189,brass);
        block(.071,2.523,sd*2.83,.098,.106,3.085,frame);
        block(-.298,1.143,sd*.132,.034,.386,.04,brass);
        block(.13,1.484,sd*4.335,.24,2.635,.148,frame);
        // A small painted sale card on the outer pane.
        directory.put(b,.153,1.464,sd*3.68,.36,.574,[836+i*73,1933,73,115]);
        if(rustic){
          // Splayed rafters, cedar knee wall and slatted valance.
          for(let k=0;k<12;k++)block(.182,.382,sd*(1.394+k*.256),.091,.291,.222,paint);
          block(.188,.55,sd*2.86,.15,.059,3.137,frame);
          for(let k=0;k<6;k++)block(.593,2.651,sd*(.286+k*.728),1.102,.08,.058,frame);
          for(let k=0;k<17;k++)block(.224,2.477,sd*(1.425+k*.171),.097,.211,.059,paint);
        }else{
          block(.083,.42,sd*2.853,.117,.334,3.124,accent);
          block(.152,.505,sd*2.853,.022,.035,3.124,trim);
          block(.077,1.107,sd*2.86,.042,.054,3.104,accent);
        }
        // Brackets and pendant downlights.
        block(.61,2.662,sd*3.841,1.21,.062,.093,frame);
        block(.721,2.576,sd*2.583,.261,.09,.29,frame);
        lamp.push([b,.721,2.52,sd*2.583,.187,.033,.206,0xffedcd]);
      }
      block(.719,2.746,0,1.185,.098,9.408,paint);
      block(1.273,2.667,0,.11,.211,9.417,rustic?frame:accent);
      block(1.332,2.614,0,.022,.038,9.417,trim);
      // Nobori cloth, pole and weighted base stay behind the through path.
      const sd=i%2?1:-1,z=sd*3.96;
      // A shallow display and an outdoor service counter leave both door leaves clear.
      const rack=(...args)=>piece(b,...args,goods);
      const palette=[accent,trim,0xcb9756,0x9d483d,0x54765b,0xf6e2ae];
      const side=-sd;
      for(const row of [0,1,2]){
        const y=.592+.332*row;
        rack(.28,y,side*2.93,.412,.045,1.66,frame);
        rack(.491,y,side*2.93,.018,.024,1.65,brass);
        for(let a=0;a<7;a++){
          const z=side*(2.259+a*.222),h=.113+((a+row+i)%4)*.038;
          rack(.31,y+.023+h*.5,z,.166,h,.175,palette[(a+i*2+row)%6]);
          rack(.396,y+.022+h*.54,z,.009,.059,.136,0xfff0c7);
          rack(.312,y+.029+h,z,.175,.016,.182,frame);
        }
      }
      for(const z of [2.143,3.717])rack(.347,.819,side*z,.086,1.336,.062,frame);
      rack(.872,.594,sd*2.63,.34,.847,1.64,paint);
      rack(.872,1.05,sd*2.63,.528,.065,1.74,frame);
      // Slatted front, brass edge strip and the shop's own enamel trade mark.
      for(let j=0;j<17;j++)rack(1.052,.592,sd*(1.878+j*.094),.025,.755,.072,j%3===1?frame:paint);
      for(const y of [.204,.986])rack(1.07,y,sd*2.63,.055,.069,1.651,frame);
      rack(1.138,1.053,sd*2.63,.008,.012,1.73,brass);
      directory.put(b,1.083,.627,sd*2.212,.336,.531,[836+i*73,1933,73,115]);
      rack(.922,1.111,sd*3.19,.237,.055,.27,coal);
      rack(.905,1.198,sd*3.19,.166,.146,.194,brass);
      rack(1.002,1.22,sd*3.19,.055,.086,.154,frame);
      rack(1.033,1.229,sd*3.19,.01,.047,.126,0x42867e);
      rack(.873,1.102,sd*2.457,.311,.033,.436,brass);
      rack(.843,1.159,sd*2.455,.237,.094,.252,trim);
      rack(.847,1.213,sd*2.455,.249,.016,.263,0xf9edc2);
      rack(.847,1.221,sd*2.455,.253,.01,.057,accent);
      rack(.968,1.159,sd*2.455,.012,.109,.057,accent);
      rack(.842,1.229,sd*2.455,.065,.012,.078,0xf7dd9b);
      block(.587,.261,z,.426,.188,.428,coal);
      piece(b,.587,1.327,z,.023,2.273,.023,brass,posts);
      block(.866,2.451,z,.638,.039,.042,brass);
      for(let n=0;n<4;n++)block(.627,.837+n*.498,z,.108,.075,.026,0xfff8e2);
      banners.push([b,.893,1.558,z,i]);
    }
    function finish(directory,batch){
      const tex=SURFACES.plaza;
      const mat=lam(0xffffff,{map:tex,emissive:C(0xffe5c4),emissiveIntensity:.65});
      mat.onBeforeCompile=s=>{
        s.uniforms.dayShop=WILD.sunlight;
        s.vertexShader='varying vec3 tile;varying vec3 sight;\n'+s.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec3 eye=cameraPosition-(instanceMatrix*vec4(position,1.)).xyz;
          sight=vec3(dot(eye,normalize(instanceMatrix[0].xyz)),eye.y,dot(eye,instanceMatrix[2].xyz));
          tile=instanceColor;
        `).replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz=vec3(1.);');
        s.fragmentShader='varying vec3 tile;varying vec3 sight;uniform float dayShop;\n'+s.fragmentShader.replace('#include <map_fragment>',`
          vec3 dir=normalize(sight);
          vec2 q=vUv;
          vec2 border=smoothstep(vec2(.0),vec2(.19),min(q,1.-q));
          // The slight view shift dies out at each edge of the glass.
          q-=dir.xy*vec2(.037,.024)*border;
          vec2 st=vec2(mix(tile.x,tile.y,q.x),1.-.25*(tile.z+.019+.962*(1.-q.y)));
          vec3 stock=mapTexelToLinear(texture2D(map,st)).rgb;
          float incidence=pow(1.-abs(dir.z),3.);
          diffuseColor.rgb=stock*(.52+.14*border.x)+vec3(.021,.032,.043)*dayShop*(.06+incidence);
        `).replace('#include <emissivemap_fragment>',`
          totalEmissiveRadiance*=stock*(1.43-.94*dayShop);
        `);
      };
      const im=IM(new THREE.PlaneGeometry(),mat,panes.length,false,true);
      im.userData.range=Q_LOW?157:243;
      panes.forEach(([b,x,z,w,u,v,t],i)=>{
        placeL(im,i,b.s,b.lat,0,-Math.PI/2,z,1.437,x,w,2.476,1);
        im.setColorAt(i,new THREE.Color(u,v,t));
      });
      // Hang the cloth from the crosspiece. Both faces read in Japanese.
      const material=directory;
      for(const [b,x,y,z,i] of banners){
        const rect=[836+73*i,1664,73,265];
        for(const d of [-1,1])material.put(b,x,y,z+d*.012,.484,1.731,rect,d===1?0:Math.PI);
      }
      batch(goods,new THREE.BoxGeometry(),lam(0xffffff),Q_LOW?48:89);
      batch(lamp,new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({color:0xffffff}),Q_LOW?73:112);
    }
    return {build,finish};
  }
  // Reuse two local actors at the active forecourt. They never enter the street lane.
  let pair=null;
  function update(){
    const shops=ADDRESSES.facilities;
    let shop;
    for(const b of shops)if(Math.abs(b.s+camera.position.z)<39){shop=b;break;}
    if(!shop||Q_LOW&&!phoneView.shop(shop)){
      if(pair)for(const o of pair)o.visible=false;
      return;
    }
    if(!pair){
      pair=[14,11].map(id=>{const o=PLATFORM_CAST.actor(id);scene.add(o);return o;});
    }
    const i=shops.indexOf(shop),sd=i%2?1:-1,angle=rotY(shop.s),now=performance.now()*.001;
    for(let k=0;k<2;k++){
      const o=pair[k],q=o.userData.lp;
      P(shop.s,shop.lat-(k?1.535:.439),.175,o.position);
      const z=sd*(k?2.536:2.729);
      o.position.x+=Math.sin(angle)*z;o.position.z+=Math.cos(angle)*z;
      o.rotation.y=angle+(k?1:-1)*Math.PI/2+.13*sd;
      o.visible=true;LP.fabricDetail(q,camera.position.distanceToSquared(o.position));
      q.look=.106*Math.sin(now*.88+k);LP.pose(o,'stand',0);
      const offer=smooth((Math.sin(now*1.24-k*.71)+.72)*.7);
      q.head.rotation.x+=.04+.183*offer;
      q.legs[k?2:3].g.rotation.x-=.32+.65*offer;
    }
  }
  return {lettering,windows,update};
})();
