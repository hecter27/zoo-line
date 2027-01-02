// Close-up lenses share the service meshes, liveries and lighting. WALK
// calls these only from the title screen and owns the traffic snapshot.
const INSPECT=(()=>{
  const tabs=zh?['列車','汽車','機車','路樹','植栽','角色']:['電車','車','バイク','街路樹','植栽','動物'];
  const views=[];
  const item=(tab,id,title,stage,vehicle)=>views.push({tab,id,title,stage,vehicle});
  function rail(id,title,set,dir,head,x,eye){
    item(0,id,title,({look})=>{
      look(...eye);
      set.forEach((car,j)=>{
        const s=head+dir*(j*CAR_PITCH+CAR_L/2);
        P(s,x,Y_RT,car.position);
        car.rotation.set(0,rotY(s)+(dir<0?Math.PI:0),0);
        car.visible=true;
      });
      if(set===ownSet)EMU.slide(set,true,0);
      return ()=>{
        for(const car of set)car.visible=false;
        if(set===ownSet)EMU.slide(set,false,0);
      };
    });
  }
  rail('own',txt('1742M　玩家列車','1742M　自列車'),ownSet,-1,382,0,[390.11,-4.41,2.57,378.92,0,2.83,34]);
  rail('underframe',txt('車輪、懸吊與煞車管線','台車・空気ばねとブレーキ配管'),ownSet,-1,382,0,[381.16,-3.86,1.11,379.14,-1.16,1.211,34]);
  rail('local','1741M　各停 青嵐',SETS.local,1,413,4,[406.49,.71,2.47,417.64,4,2.81,35]);
  rail('express','1725M　特急 あまみ',SETS.exp,1,413,4,[405.65,.72,2.42,417.05,4,2.92,33]);
  rail('rapid','1738M　快速 燈野',SETS.keihin,-1,417,12.8,[423.14,7.56,3.4,413.14,12.8,2.91,35]);
  rail('bogie',txt('轉向架與懸吊','台車とサスペンション'),SETS.local,1,413,4,[416,.98,1.25,417.28,4,1.48,52]);
  rail('roof',txt('集電弓與空調','パンタグラフと空調'),SETS.local,1,413,4,[446,11.82,9.34,440.3,4,4.32,46]);
  rail('doors',txt('側窗與車門','側窓と乗降扉'),SETS.local,1,413,4,[416,-.58,2.6,421.65,4,2.8,39]);
  rail('rear',txt('車尾標誌燈','後部標識灯'),SETS.local,1,413,4,[581,8.42,2.36,570.62,4,2.33,37]);
  item(0,'signal',txt('青嵐站出發號誌','青嵐駅の出発信号機'),({look})=>{
    look(30.3,-1.76,3.84,34,-2.6,4.16,32);
  });
  item(0,'terminal',txt('燈野站到站看板','燈野駅の到着案内'),({look})=>{
    const s=-SIGNS.at(STATIONS.length-1,.297);
    look(s-4,-3.82,3.59,s,-4.12,PLAT_Y+2.45,31);
  });
  function sign(id,title,st,k,x,y,offset,w,h,angle){
    item(0,id,title,({look})=>{
      const s=-SIGNS.at(st,k);
      look(s-offset,x,PLAT_Y+y,s,w,PLAT_Y+h,angle);
    });
  }
  sign('signs',txt('汐見站・懸吊站名牌','汐見駅・吊り下げ駅名標'),1,.16,-1.69,1.82,2.37,-3.70,2.5,41);
  sign('platform',txt('湯之花站・月台方向牌','湯ノ花駅・のりば案内'),7,.58,-6.36,1.89,2.44,-3.68,2.51,38);
  sign('wayout',txt('白濱站・海岸出口','白浜駅・海岸への出口'),4,.78,-2.19,1.67,2.56,-4.48,2.5,38);
  sign('wayback',txt('白濱站・出口牌背面','白浜駅・反対側から見た出口案内'),4,.78,-1.89,1.88,-1.99,-4.48,2.48,36);
  sign('display',txt('霧港站・發車資訊','霧港駅・発車標'),2,.297,-2.05,1.92,2.8,-4.12,2.5,37);
  sign('timepiece',txt('星川站・雙面時鐘','星川駅・両面時計'),3,.633,-2.93,2.11,1.56,-3.94,2.53,39);
  item(0,'stationname',txt('稻穗站・站名與鄰站','稲穂駅・両隣の駅'),({look})=>{
    const s=STATIONS[5].s-30;
    look(s-2.14,-4.25,3.19,s,-7.72,3.53,40);
  });
  item(0,'market',txt('霧港站・港口便當店','霧港駅・港の駅弁店'),({look})=>{
    const b=ADDRESSES.facilities[2];
    look(b.s+5.27,b.lat-4.17,1.48,b.s+2.558,b.lat-.84,1.138,36);
  });
  item(0,'rainroad',txt('雨天的青嵐通','雨の青嵐通り'),({look})=>{
    look(194,-19.22,.715,200,-18.42,.39,43);
  });
  item(0,'rainbridge',txt('高架橋下的落水','高架下の雨だれ'),({look})=>{
    const s=LEGS[0].bridge;
    look(s-7.66,1.15,7.964,s-5.73,5.77,8.171,43);
  });
  item(0,'raindeck',txt('高架道路的積水','高架道路の水たまり'),({look})=>{
    const s=FLYOVERS[3];
    look(s,-12.44,11.19,s+7.8,-13.82,10.54,48);
  });
  item(0,'rainrail',txt('海上鐵橋的雨幕','海上鉄橋の雨'),({look})=>{
    const s=SEA_A+124;
    look(s,-1.77,6.059,s+8.38,-3.12,5.85,48);
  });
  item(0,'steel',txt('霧港海橋・鋼梁接頭','霧港鉄橋・鋼桁の継ぎ目'),({look})=>{
    const s=SEA_A+120;
    look(s-1.64,-1.85,2.05,s+.56,-3.05,1.407,42);
  });
  item(0,'lattice',txt('汐見川・鋼桁架','汐見川・トラス橋'),({look})=>{
    look(RIVER_S-8.02,-1.23,1.6,RIVER_S-4,-2.85,1.746,56);
  });
  item(0,'bench',txt('湯之花・老木椅','湯ノ花・木のベンチ'),({look})=>{
    const s=STATIONS[7].s+PLAT_FWD-25-24*3;
    look(s-1.49,-4.04,PLAT_Y+1.168,s-.36,-5.15,PLAT_Y+.674,41);
  });
  item(0,'tide',txt('霧港海橋・潮汐與浮標','霧港鉄橋・潮と浮標'),({look})=>{
    const s=SEA_A+462;
    look(s,-5.7,4.58,s+14,-22.5,-1.94,47);
  });
  item(0,'river',txt('汐見川・橋下水流','汐見川・鉄橋の下'),({look})=>{
    look(RIVER_S-9,-7.8,3.32,RIVER_S+8,-1.5,-1.75,53);
  });
  function street(tab,id,title,vehicle,s,eye){
    item(tab,id,title,({look})=>{
      look(...eye);
      const {lat,dir}=vehicle;
      Object.assign(vehicle,{s,cur:0,lat:24.25,dir:1});
      return ()=>Object.assign(vehicle,{lat,dir});
    },vehicle);
  }
  for(const [id,label] of [
    ['sedan',txt('四門轎車','セダン')],['cross',txt('跨界休旅車','クロスオーバー')],
    ['kei',txt('輕型車','軽自動車')],['taxi',txt('計程車','タクシー')],
    ['van',txt('廂型車','ミニバン')],['truck',txt('輕型貨車','軽トラック')]
  ])street(1,id,label,traffic.find(c=>c.jt===id),386,[391.45,20.36,1.19,386.53,24.25,.923,30]);
  street(2,'scooter',txt('復古速克達','レトロスクーター'),scooters[0],387,[389.28,21.75,1.15,386.9,24.25,.94,41]);
  street(2,'maxi',txt('運動速克達','スポーツスクーター'),scooters[1],394,[394.42,21.57,.92,394,24.25,.92,48]);
  street(2,'roadster',txt('街車','ネイキッドバイク'),scooters[2],386,[388.28,21.35,1.14,385.9,24.25,.94,40]);
  const names=zh?['櫸樹','樟樹','楓樹','銀杏','樺樹']:['ケヤキ','クスノキ','カエデ','イチョウ','シラカバ'];
  ['zelkova','camphor','maple','ginkgo','birch'].forEach((id,k)=>{
    item(3,id,names[k],({tree})=>tree(GROVE.specimen(k)));
  });
  item(4,'shrine',txt('杜坂參道','杜坂の参道'),({look})=>look(10840,21,2.6,10857,35,4.4,41));
  item(4,'azaleas',txt('杜鵑花叢','ツツジの植え込み'),({look})=>look(10843,33.31,1.25,10844.79,35.7,.711,38));
  item(4,'fern',txt('蕨類與觀賞草','シダとススキ'),({look})=>look(10844.1,34.09,.751,10845.26,35.52,.427,45));
  // The same live mesh as the opening, on an independent turntable.
  // Never reparent the acting guard or advance the departure sequence.
  let crew,rotation=0;
  const portraits=new Map();
  function portrait(id,title,height,fov,role='junior'){
    item(5,id,title,({look})=>{
      crew=portraits.get(role);
      if(!crew){
        crew=CREW.member(role);portraits.set(role,crew);
        const q=crew.userData.lp;
        CREW.timepiece(q.legs[2].g.getObjectByName('elbow'),clockTex);
        for(const i of [2,3]){
          q.legs[i].g.rotation.z=i===2?.094:-.094;
          CREW.bind(q.legs[i].g).bend(-.22);
        }
      }
      rotation=0;
      const s=-152,x=-3.15;
      P(s,x,PLAT_Y,crew.position);scene.add(crew);
      look(s+1.42,x-.58,PLAT_Y+height+.055,s,x,PLAT_Y+height,fov);
      const restore=ZOO.clearBackdrop();
      return ()=>{scene.remove(crew);restore();};
    });
  }
  portrait('senior',txt('資深柴犬車掌','ベテラン車掌'),1.169,34,'senior');
  portrait('junior',txt('新任柴犬車掌','新人車掌'),1.2,34);
  portrait('seniorcoat',txt('褪色的舊制服','着慣れた制服'),.886,38,'senior');
  portrait('stationstaff',txt('水獺站務員','カワウソの駅員'),1.18,38,'station');
  portrait('shiba',txt('柴犬車掌','柴犬の車掌'),1.13,43);
  portrait('cap',txt('制帽與耳朵','制帽と耳'),1.321,28);
  portrait('uniform',txt('環海線制服','環海線の制服'),.886,38);
  let guest=null;
  function commuter(id,title,variant,rear=false){
    item(5,id,title,({look})=>{
      const [kind,height]=COMMUTERS.looks[variant];
      guest=LP.build(kind,{variant,height});
      guest.userData.rear=rear;
      const s=-152,x=-3.15,q=guest.userData.lp;
      rotation=0;
      P(s,x,PLAT_Y,guest.position);scene.add(guest);
      const y=PLAT_Y+q.base+q.k*(rear?.982:1.056);
      look(s+1.05,x-.32,y+.067,s,x,y,rear?36:39);
      const restore=ZOO.clearBackdrop();
      return ()=>{scene.remove(guest);guest=null;restore();};
    });
  }
  commuter('canvas',txt('白兔・帆布背包','ウサギ・帆布のリュック'),1,true);
  commuter('leather',txt('棕熊・皮革背包','ヒグマ・革のリュック'),7,true);
  commuter('nylon',txt('水獺・尼龍背包','カワウソ・ナイロンのリュック'),11,true);
  commuter('satchel',txt('綿羊・皮革書包','ヒツジ・ランドセル'),19,true);
  commuter('suit',txt('灰狼・羊毛西裝','オオカミ・ウールのスーツ'),6);
  commuter('apron',txt('水豚・丹寧圍裙','カピバラ・デニムのエプロン'),14);
  commuter('knit',txt('羊駝・針織披肩','アルパカ・ニットのポンチョ'),15);
  let worker=null;
  for(const [i,c] of JK.crew.entries()){
    const labels=zh?['水獺','浣熊','熊貓','棕熊']:['カワウソ','アライグマ','パンダ','ヒグマ'];
    item(5,'track-'+c.kind,txt('保線班・','保線係・')+labels[i],({look})=>{
      worker=c;rotation=0;
      const saved=c.f.rotation.y,visible=c.f.visible,restore=ZOO.clearBackdrop();
      c.f.visible=true;
      const h=c.f.position.y+1.1*c.f.scale.y;
      look(c.s-2.02,-2.29,h+.196,c.s,-3.04,h+.028,43);
      return ()=>{c.f.visible=visible;c.f.rotation.y=saved;worker=null;restore();};
    });
  }
  function turn(delta){rotation=delta===undefined?0:rotation+delta;}
  function pose(now){
    if(guest){
      guest.rotation.y=(guest.userData.rear?-.14:Math.PI+.08)+rotation;
      LP.pose(guest,'stand',0);return;
    }
    if(worker){
      worker.f.rotation.y=rotY(worker.s)+.2+rotation;
      JK.pose(worker,now,.5+.5*Math.cos(now*.0013));return;
    }
    crew.rotation.y=Math.PI+.18+rotation;
    const q=crew.userData.lp;
    q.head.rotation.y=.06+.08*Math.sin(now*.00105);
    q.head.rotation.x=.024*Math.sin(now*.00176);
    WILD.express(q,now,false);
  }
  return {tabs,views,turn,pose};
})();
