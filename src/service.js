// Settings and station snapshots stay on the device. Only an explicit score
// registration on the public site submits the original leaderboard fields.
// Reuse the locale selected by the loading screen, including direct links.
const zh=document.documentElement.lang==='zh-Hant';
const txt=(cn,jp)=>zh?cn:jp;
const captions={
  '運転開始':'開始駕駛','運転士 乗務':'駕駛員到班','乗務員室へ':'進入駕駛艙','停止位置':'停車位置','タップで結果へ':'輕觸查看結果','検':'驗','停止目標':'停車目標',' 点':' 分','閉塞  注意':'黃燈　慢行','閉塞  停止信号':'紅燈　停車','停止信号 遵守':'遵守紅燈','踏切支障 停止':'平交道安全停車','警笛 合図':'鳴笛示警','持ち時間切れ':'時間已用完','停止':'停車','緊急停止':'緊急停車','登録できませんでした':'無法登錄','全線':'全線','遊び方':'操作說明','運転準備':'出發準備','時間帯':'時段','昼':'白天','夕方':'黃昏','夜':'夜晚','天候':'天氣','晴れ':'晴朗','振動':'震動','オン':'開','オフ':'關','混雑':'載客量','通常':'一般','通勤ラッシュ':'通勤尖峰','音量':'音量','切':'關','小':'低','標準':'標準','乗務室':'乘務室・練習','どうぶつ電車':'動物列車','途中':'途中','発車準備':'發車準備','出発準備':'出發準備','指差喚呼':'指差確認','全線運転完了':'全線駕駛完成','運転終了':'駕駛結束','乗車':'上車','ドアが閉まります':'車門即將關閉','ドア開 · 乗降中':'車門開啟 · 旅客上下車','次は':'下一站','まもなく':'即將抵達','タップでスキップ':'輕觸略過','タップで運転台へ':'輕觸返回駕駛台','ドア':'車門','放送':'廣播','前照灯':'頭燈','ワイパ':'雨刷','入':'開','ATS確認':'ATS 確認','警笛':'鳴笛','笛':'鳴','閉':'關','到着予定':'預計抵達','次駅':'下站','残り距離':'剩餘距離','持ち時間':'剩餘時間','得点':'得分','制限 km/h':'限速 km/h','運転記録':'駕駛紀錄','速度超過　減速してください':'已超速　請減速','速度制限予告':'限速預告','制限速度':'速限','閉塞 注意':'黃燈　慢行','閉塞 停止':'紅燈　停車','踏切支障':'平交道障礙','徐行予告':'慢行預告','徐行':'慢行','安全運転':'安全駕駛','停車衝動':'停車頓挫','衝動':'頓挫','入線  リプレイ':'進站回放','非常ブレーキ':'緊急煞車','停止誤差':'停車誤差','定時誤差':'時間誤差','速度超過':'超速','オーバーラン':'越過停車點','タップで発車':'輕觸前往下一站','タップで結果':'輕觸查看結果','持ち時間切れ · タップ':'時間已用完 · 輕觸查看成績','各駅得点':'各站得分','到着':'抵達','乗降中':'上下車中','遅延':'誤點','早着':'提早','踏切 衝突':'平交道碰撞','障害物 除去  進行':'障礙排除　可以前進','停止信号':'紅燈','信号冒進':'闖紅燈','特殊信号':'緊急號誌','踏切障害':'平交道障礙','強風規制':'強風限速','マイクが使えません':'無法使用麥克風','ランキング登録':'登錄成績','世界ランキング':'全球排行榜','ランキング · この端末':'本機排行榜','まだ記録がありません':'尚無紀錄','もう一度':'再開一局','見習い':'見習駕駛','ベテラン':'資深駕駛','一人前':'合格駕駛','登録中…':'登錄中…','開発モードのため登録されません':'開發模式不登錄成績','まで':'為止','ラッシュ':'尖峰','各駅停車':'各站停車','駅':'站','点':'分'
};
const keys3=Object.keys(captions).filter(k=>k.length>1||k==='駅').sort((a,b)=>b.length-a.length);
const words3=new RegExp(keys3.join('|'),'g');
function tr(t){
  if(!zh||typeof t!=='string'||!/[ぁ-ヿ\u3400-\u9fff]/.test(t))return t;
  return captions[t.trim()]||t.replace(words3,m=>captions[m]);
}
const SHIFT=(()=>{
  const id=k=>document.getElementById(k), studio=id('service3'), pauseBox=id('break3'),retry=id('replay3'),hamburger=id('home3');
  const S={exercise:'',practice:false,resuming:false,paused:false,fault:false};
  let snapshot=lsGet('zl_save3',null),profile=lsGet('zl_card3',{best:[],safe:[],records:[],lines:0,rain:false,horns:0,rescue:0});
  if(!snapshot||!Number.isInteger(snapshot.leg)||snapshot.leg<0||snapshot.leg>=LEGS.length||snapshot.version!==3)snapshot=null;
  let hint=lsGet('zl_coach',true),origin=null,wait=0,tripped=false,cleared=false,pausedAt=0;
  let lastMode='',recent=[],eventID=0;
  const stationOptions=()=>LEGS.map((l,i)=>'<option value="'+i+'">'+l.from.name+' → '+l.to.name+'</option>').join('');
  const titles=()=>[txt('見習駕駛','見習い'),txt('區間駕駛','区間運転士'),txt('全線駕駛','全線運転士'),txt('首席駕駛','指導運転士')];
  const rank=()=>profile.lines&&profile.safe.length===9?3:profile.lines?2:profile.safe.length>=3?1:0;
  function translateDOM(el){
    if(!zh)return;
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let q;
    while(q=walker.nextNode()){
      if(q.parentElement.closest('style,script,svg,.nm,.l1,#locale'))continue;
      const t=tr(q.nodeValue);if(t!==q.nodeValue)q.nodeValue=t;
    }
  }
  function guide(){
    const guideBox=id('how');
    if(zh){
      const copy=[
        ['駕駛與視角','操作單柄控制器','控制桿','向下拉至 P1 至 P5 加速，回到 N 惰行。向上推至 B1 至 B8 煞車，最上方 EB 為緊急煞車。電腦可用 ↑ ↓ 與 H 鳴笛。','左右查看','拖曳前窗或點兩側箭頭。側看時輕點車窗或下方回正鍵。鍵盤可用 ← → 轉頭、空白鍵回正。','沿線停靠','青嵐至燈野共 10 站、16.4 公里。車門關閉後才可發車。進站剩 70 公尺時會顯示停車尺，8 公尺內切換為公分。實心三角形是車頭，空心菱形是維持目前煞車段位的預估停車點。箭頭表示預估會停在刻度外。前後 1.5 公尺內才可開門。停太早用 P1 緩行，越站請停妥後按「重試進站」。'],
        ['乘務與評分','用準確停車和安全駕駛爭取時間','停車準度','誤差在 10 公分內加 5 秒，50 公分內加 3 秒，1.5 公尺內加 1 秒。停車前放鬆煞車可降低頓挫。','到站時間','誤差在 1 秒內加 2 秒，3 秒內加 1 秒。超速、跳檔、闖紅燈及碰撞會扣分。剩餘時間歸零即結束。','練習與續駛','乘務室可選區間練習或看駕照。正式運轉每次到下一站發車前會存檔。按 ☰ 可暫停及調整音量。'],
        ['異常狀況','遇到危險先確認速度和距離','號誌','黃燈限速 55 km/h。紅燈前 220 公尺內停妥並等候 7 秒。施工區限速 45 km/h，進入前鳴笛可加分。','平交道障礙','看見緊急號誌後，在障礙前停車，待障礙解除再發車。碰撞會強制緊急煞車至停妥，扣 400 分及 20 秒，取消本區間安全加分。','故障演練','牽引故障時先停妥列車，推至 B4 或更強煞車，按下 ATS 確認。故障解除後再發車。']
      ];
      guideBox.querySelectorAll('.pg').forEach((p,k)=>{
        const c=copy[k];p.querySelector('.t b').textContent=c[0];p.querySelector('.t small').textContent=c[1];
        p.querySelectorAll('.sec').forEach(q=>q.remove());
        p.querySelector('.foot').insertAdjacentHTML('beforebegin',[2,4,6].map(j=>'<div class="sec"><h3>'+c[j]+'</h3><p>'+c[j+1]+'</p></div>').join(''));
        p.querySelector('.fp').textContent=k?'上一頁':'返回';p.querySelector('.fn').textContent=k===2?'關閉':'下一頁';
      });
    }else{
      guideBox.querySelector('.pg .foot').insertAdjacentHTML('beforebegin','<div class="sec"><h3>左右確認</h3><p>窓をドラッグ、または左右の矢印で視点移動。タップで正面へ。乗務室では区間練習と音量の調整ができます。</p></div>');
    }
    const pts=txt('每一段看最低值。80 以上加 150 分和 2 秒，50 至 79 不加減，低於 50 扣 150 分和 3 秒。尖峰改為加扣 250 分。危險時請優先緊急煞車。','区間最低値が80以上で150点と2秒を加算、50未満で150点と3秒を減算。ラッシュ時は250点。危険時は安全を最優先。');
    guideBox.querySelectorAll('.pg')[1].querySelector('.foot').insertAdjacentHTML('beforebegin','<div class="sec"><h3>乗り心地</h3><p>'+pts+'</p></div>');
  }
  const mixer=()=>['voice','train','ambient'].map((key,i)=>'<label class="mix3"><span>'+[txt('人聲與廣播','台詞・放送'),txt('列車機械','車両'),txt('環境音','環境音')][i]+'</span><input aria-label="'+key+'" type="range" min="0" max="1.25" step=".05" data-mix="'+key+'" value="'+levels[key]+'"><output>'+Math.round(levels[key]*100)+'%</output></label>').join('')+
    '<label class="synth52"><input type="checkbox" '+(VOICES.enabled?'checked':'')+'>'+txt('使用內建日語合成音（口令與廣播）','内蔵の合成音声を使う（指差喚呼・放送）')+'</label>';
  function connectMixer(el){
    el.querySelector('.synth52 input').onchange=()=>STORY.switchVoice();
    el.querySelectorAll('input[data-mix]').forEach(input=>{
      input.oninput=()=>{levels[input.dataset.mix]=Number(input.value);if(!levels.voice)VOICES.stop();input.nextElementSibling.textContent=Math.round(input.value*100)+'%';lsSet('zl_levels',levels);};
    });
  }
  const shut=()=>{studio.hidden=true;};
  function openStudio(){
    const best=profile.best.map((d,i)=>d==null?'':STATIONS[i+1].name+' '+d+' cm').filter(Boolean).join('　');
    const missions=[
      [txt('平穩停車','精密停車'),profile.safe.length,9],
      [txt('施工前鳴笛','作業区間の警笛'),profile.horns,1],
      [txt('平交道救援','踏切の安全確保'),profile.rescue,1],
      [txt('完成全線','全線完走'),profile.lines,1],
      [txt('雨中完駛','雨の完走'),+profile.rain,1]
    ];
    const history=profile.records.slice(-9);
    const bars=history.map(h=>'<div class="col3"><strong>'+h.err+'</strong><div><i style="height:'+Math.min(44,Math.max(1,Math.abs(h.err)*.56))+'px;'+(h.err>0?'bottom:50%':'top:50%')+';background:'+(Math.abs(h.err)<=10?'#83e7be':'#f7bc77')+'"></i></div>'+STATIONS[h.i+1].name+'</div>').join('');
    studio.innerHTML='<div class="sheet3"><header><h2>'+txt('乘務室','乗務室')+'</h2><button id="close3">×</button></header>'+
      '<div class="license3"><small>HH　／　KANKAI LINE　　 V5.7</small><h2>'+titles()[rank()]+'</h2><b id="driver3"></b>　'+txt('全線完駛','全線完走')+' × '+profile.lines+'</div>'+
      '<h3>'+txt('區間練習','区間練習')+'</h3><select id="leg3">'+stationOptions()+'</select>'+
      '<select id="exercise3"><option value="stop">'+txt('精準停車','定位置停止')+'</option><option value="red">'+txt('紅燈停車','停止信号')+'</option><option value="crossing">'+txt('平交道障礙','踏切支障')+'</option><option value="fault">'+txt('牽引故障','主回路故障')+'</option></select>'+
      '<button class="green3" id="launch3">'+txt('開始練習','練習開始')+'</button><p>'+txt('練習可重試，不寫入榜單或覆蓋正式存檔。平交道與紅燈演練會選用設有相應設備的區間。','練習は再挑戦できます。記録や中断データに影響しません。')+'</p>'+
      '<label class="coach3"><input type="checkbox" id="coach3" '+(hint?'checked':'')+'> '+txt('進站時顯示煞車建議','停車ガイドを表示')+'</label>'+
      '<h3>'+txt('分軌音量','音量調整')+'</h3>'+mixer()+
      '<h3>'+txt('駕照任務','乗務課題')+'</h3>'+missions.map(([label,m,n])=>'<div class="task3"><span>'+label+'</span><b>'+(m>=n?'✓':m+' / '+n)+'</b></div>').join('')+
      '<p>'+txt('安全駕駛且停車誤差不超過 50 公分即通過該站。通過 3 站升為區間駕駛，完成全線取得全線資格，兩者全滿取得首席資格。','安全運転かつ誤差50cm以内で合格。3駅で区間運転士、完走で全線運転士、全駅合格と完走で指導運転士。')+'</p>'+
      '<h3>'+txt('最近停車誤差（公分）','停止誤差（cm）')+'</h3>'+(history.length?'<div class="graph3">'+bars+'</div><p>'+txt('正值超過停車點，負值表示提前停車。','正は行き過ぎ、負は手前です。')+'</p>':'<p>'+txt('完成第一段行程後顯示','最初の到着後に表示')+'</p>')+
      (best?'<p>'+txt('各站最佳','各駅の最良記録')+'　'+best+'</p>':'')+'<button id="return3">'+txt('返回','戻る')+'</button></div>';
    id('driver3').textContent=myName;id('return3').onclick=id('close3').onclick=shut;
    id('coach3').onchange=e=>{hint=e.target.checked;lsSet('zl_coach',hint);};
    function allowed(){
      const mode=id('exercise3').value,select=id('leg3');
      [...select.options].forEach((o,i)=>{o.disabled=mode==='crossing'&&!LEGS[i].xings.length||mode==='red'&&!BLK.some(b=>b.s>LEGS[i].startS+LEGS[i].dist*.3&&b.s<LEGS[i].stopS-450);});
      if(select.selectedOptions[0]?.disabled)select.value=[...select.options].find(o=>!o.disabled).value;
    }
    id('exercise3').onchange=allowed;
    id('launch3').onclick=()=>{
      S.practice=true;S.exercise=id('exercise3').value;leg=Number(id('leg3').value);pos=STATIONS[leg].s;
      shut();document.querySelector('.go').click();
    };
    connectMixer(studio);studio.hidden=false;studio.scrollTop=0;
  }
  function setup(){
    document.documentElement.lang=zh?'zh-Hant':'ja';
    if(zh)document.title='ZOO LINE V5.7 ｜ 環海線動物列車';
    hamburger.setAttribute('aria-label',txt('暫停和設定','一時停止・設定'));
    id('locale').setAttribute('aria-label',txt('介面與字幕語言','表示・字幕言語'));
    for(const button of id('locale').children){
      const chinese=button.dataset.lang==='zh-Hant';
      button.setAttribute('aria-pressed',String(zh===chinese));
      button.onclick=()=>{
        lsSet('zl_language',chinese);
        if(chinese===zh)return;
        const next=new URL(location.href);
        next.searchParams.set('lang',button.dataset.lang);
        location.replace(next.href);
      };
    }
    id('studio').onclick=openStudio;
    if(zh){
      translateDOM(id('intro'));translateDOM(id('lb'));
      document.querySelector('.go').setAttribute('aria-label','開始駕駛');
      const observer=new MutationObserver(records=>{
        for(const r of records)for(const n of r.addedNodes){
          if(n.nodeType===1)translateDOM(n);
          else if(n.nodeType===3&&!n.parentElement?.closest('.l1')){const s=tr(n.data);if(n.data!==s)n.data=s;}
        }
      });observer.observe(id('lb'),{childList:true,subtree:true});
      const plain=hx.fillText.bind(hx),outline=hx.strokeText.bind(hx);
      hx.fillText=(s,...args)=>plain(tr(s),...args);hx.strokeText=(s,...args)=>outline(tr(s),...args);
    }
    guide();
    if(snapshot&&!DEV.on){
      id('resume3').hidden=false;
      id('resume3').textContent=txt('續駛 ','続き ')+STATIONS[snapshot.leg].name;
      id('resume3').onclick=()=>{S.resuming=true;document.querySelector('.go').click();};
    }
    retry.textContent=txt('重試本站','再挑戦');
    retry.onclick=restart;
    hamburger.onclick=toggle;
    id('lbAgain').insertAdjacentHTML('afterend','<button id="lobby3" class="alt">'+txt('回主選單','メニューへ')+'</button>');
    id('lobby3').onclick=()=>location.reload();
    document.addEventListener('keydown',e=>{
      if(!e.repeat&&e.code==='KeyP'&&(state==='run'||state==='boarding')&&!CINEMA.blocking())toggle();
    });
  }
  function depart(){
    STORY.choose(snapshot);
    departureDelay=S.resuming&&Number.isFinite(snapshot?.delay)?Math.max(0,snapshot.delay):0;
    runT0=performance.now();
    if(S.resuming&&snapshot){
      leg=snapshot.leg;pos=STATIONS[leg].s;bank=snapshot.bank;total=snapshot.score;perfN=snapshot.perfect;
      setRush(snapshot.rush);WX=snapshot.weather;setTOD(snapshot.tod);
      runT0-=snapshot.seconds*1000;
    }
  }
  function save(next){
    if(S.practice||DEV.on||next>=LEGS.length||bank<=0)return;
    snapshot={version:3,...STORY.summary,leg:next,delay:next===leg?departureDelay:nextDelay(),score:total,bank,perfect:perfN,rush:RUSH,weather:WX,tod:TOD,seconds:Math.floor((performance.now()-runT0)/1000)};
    lsSet('zl_save3',snapshot);
  }
  function checkpoint(){
    S.fault=false;wait=0;tripped=false;cleared=false;recent=[];eventID++;
    origin={leg,total,bank,perfN};
    if(leg>0)save(leg);
    else if(!S.practice&&!DEV.on)lsSet('zl_save3',null);
  }
  function record(){
    if(!result||DEV.on||S.practice||recent.length)return;
    const err=Math.round(result.err);recent.push(err);
    profile.records.push({i:leg,err});profile.records=profile.records.slice(-9);
    if(!result.over){
      profile.best[leg]=Math.min(profile.best[leg]??1e8,Math.abs(err));
      if(Math.abs(err)<=50&&result.bonus.some(q=>q[0]==='安全運転')&&!profile.safe.includes(leg))profile.safe.push(leg);
      if(result.bonus.some(q=>q[0]==='警笛 合図'))profile.horns++;
      if(result.bonus.some(q=>q[0]==='踏切支障 停止'))profile.rescue++;
    }
    lsSet('zl_card3',profile);
    save(leg+1);
  }
  function finish(clear){
    if(!S.practice&&!DEV.on){
      if(clear){profile.lines++;profile.rain||=WX==='rain';lsSet('zl_card3',profile);}
      lsSet('zl_save3',null);
    }
    hamburger.hidden=retry.hidden=true;
  }
  function incident(dt){
    if(S.exercise!=='fault'||cleared)return;
    if(!tripped&&pos>L().startS+L().dist*.27){
      tripped=true;S.fault=true;CTRL.cruise=false;
      playClip('al_atsp',.55);notch=0;
    }
    if(S.fault)wait=v<.06&&notch<=-4?wait+dt:0;
  }
  function isolate(){
    if(!S.fault)return false;
    if(wait<.4){pop(txt('停車後保持 B4 以上','停止後 B4 以上'),'#ffbe69');return true;}
    S.fault=false;cleared=true;pop(txt('牽引恢復　可發車','復旧　発車可'),'#84e3b6');thunk(.09);return true;
  }
  const approach=id('berthRetry');
  approach.addEventListener('click',repeatApproach);
  function guidance(g){
    if(state!=='run'||Math.abs(CAB.yaw)>.12)return;
    let remain=L().stopS-pos,label='',late=false;
    if(EV.collisionBrake)label=txt('平交道碰撞　緊急煞車鎖定','踏切衝突　非常制動中');
    else if(remain < -BERTH_TOLERANCE&&!EV.missedStop)label=txt('超過停車點　請煞停','停止位置超過　停車せよ');
    else if(remain>BERTH_TOLERANCE&&remain<=150&&v===0&&!S.fault)label=txt('未到停車點　用 P1 緩行','停止位置手前　P1 で前進');
    else if(S.fault)label=v>.05?txt('牽引故障　請煞車停妥','主回路故障　停車せよ'):txt('保持 B4，按 ATS 確認','B4 以上で ATS 確認');
    else if(EV.sig?.aspect==='R'&&EV.wait>0)label=txt('紅燈停妥　請等候 ','停止信号　あと ')+Math.ceil(7-EV.wait)+' 秒';
    else if(hint||S.practice){
      const b=EV.sig;
      if(b&&b.aspect==='R'&&b.s>pos)remain=Math.min(remain,b.s-13-pos);
      if(EV.kind==='OBST'&&OB.car.visible&&EV.st!=='clear'&&pos<OB.x)remain=Math.min(remain,OB.x-18-pos);
      if(remain>1&&remain<490&&v>.55){
        let k=1;
        while(k<8&&stoppingDistance(k)>remain)k++;
        late=k===8&&stoppingDistance(8)>remain;
        if(late)label=txt('B8 煞車距離不足','B8 では停止困難');
        else if(k>1){
          const safety=remain<L().stopS-pos;
          label=txt('建議煞車 ','ブレーキ目安 ')+'B'+k;
          if(L().stopS-pos>70)label+='　'+(safety?txt('距目標 ','目標まで '):'')+Math.round(remain)+' m';
        }
      }
    }
    if(!label)return;
    // Keep coaching in the ruler's heading, clear of the distance ticks.
    const r=L().stopS-pos;
    if(r<=70&&r>=-6){
      const centre=(W*(LY.port?.085:.07)+LY.lever.x-10)/2;
      const wide=Math.min(LY.lever.x-26-W*(LY.port?.085:.07),440);
      g.save();ink(g,label,centre,LY.yDash-80,12,late?'#ff9879':'#ffe2a1','center',700,wide-142);g.restore();return;
    }
    g.save();const at=LY.yDash-27;
    enamel(g,W*.5-108,at,216,23,5,(late||S.fault||EV.collisionBrake||remain < -BERTH_TOLERANCE)?'#962a1e':'#0b272aef','#86b4ac');ink(g,label,W/2,at+12,12,'#f9f2d2');g.restore();
  }
  function controls(){
    const showRetry=state==='run'&&EV.missedStop&&!ebCine&&!S.paused;
    if(showRetry&&approach.hidden)approach.textContent=txt('超過停車點 ','停止位置超過 ')+(pos-L().stopS).toFixed(2)+' m\n'+txt('重試進站　從停車點前 100 m 起步','入線やり直し　100 m 手前から');
    approach.hidden=!showRetry;
    const mode=state+camMode+(!!OPEN.on+!!ebCine*2+!!S.paused*4+(resultT>2.6)*8);
    if(mode===lastMode)return;lastMode=mode;
    hamburger.hidden=!(camMode==='cab'&&!OPEN.on&&!ebCine&&!S.paused&&(state==='run'||state==='boarding'));
    retry.hidden=!(state==='stopped'&&camMode==='cab'&&resultT>2.6&&!S.paused&&S.practice);
  }
  function restart(){
    if(brakeLocked()&&v>0)return;
    up();CAB.center(true);resetPause();
    document.getElementById('lb').style.display='none';leg=origin.leg;pos=STATIONS[leg].s;
    total=origin.total;bank=origin.bank;perfN=origin.perfN;
    v=0;notch=0;bc=0;resultT=0;cineT=0;last=0;acc=0;pops=[];lifeTime=1;
    people.forEach(p=>{if(p.st===leg||p.st===leg+1){p.mode=p.role==='alight'?'hidden':'idle';p.x=p.x0;p.z=p.z0;p.face=p.face0;p.drawn=false;}});
    EXCHANGE.reset();startLeg();retry.hidden=true;
  }
  function resetPause(){S.paused=false;pauseBox.hidden=true;last=0;acc=0;if(ac&&volume)ac.resume().catch(()=>{});}
  function toggle(){
    if(S.paused){runT0+=performance.now()-pausedAt;resetPause();return;}
    up();pausedAt=performance.now();S.paused=true;
    if(ac)ac.suspend().catch(()=>{});
    pauseBox.innerHTML='<div class="sheet3"><header><h2>'+L().from.name+' → '+L().to.name+'</h2><small>V5.7</small></header><button class="green3" id="back3">'+txt('繼續駕駛','運転に戻る')+'</button>'+
      '<p>'+txt('在前窗左右拖曳，點一下回正。','窓をスワイプ。タップで正面に戻ります。')+'</p>'+mixer()+
      '<button id="again3">'+txt('重試此區間','区間をやり直す')+'</button> <button id="quit3">'+txt('返回主選單','メニューへ')+'</button><p>'+
      (S.practice||DEV.on?txt('本次為練習，不會覆蓋進度。','練習は記録されません。'):txt('正式行程從目前區間的出發站續駛。','この区間の出発駅から再開します。'))+'</p></div>';
    pauseBox.hidden=false;connectMixer(pauseBox);id('back3').onclick=toggle;id('again3').onclick=restart;id('again3').disabled=brakeLocked()&&v>0;
    id('quit3').onclick=()=>{save(leg);location.reload();};
  }
  function practiceEnd(){
    S.paused=true;retry.hidden=true;if(ac)ac.suspend().catch(()=>{});
    pauseBox.hidden=false;pauseBox.innerHTML='<div class="sheet3"><small>TRAINING　／　V5.7</small><h2>'+L().to.name+'　'+txt('練習結束','練習完了')+'</h2><p>'+txt('停車誤差 ','停止誤差 ')+Math.round(result.err)+' cm　'+txt('時間誤差 ','時刻誤差 ')+result.late.toFixed(1)+' s</p><button class="green3" id="redo3">'+txt('重新挑戰','再挑戦')+'</button> <button id="exit3">'+txt('回主選單','メニューへ')+'</button></div>';
    id('redo3').onclick=restart;id('exit3').onclick=()=>location.reload();
  }
  function reset(){S.practice=false;S.resuming=false;S.exercise='';runT0=performance.now();lastMode='';}
  return Object.assign(S,{showPrediction:()=>hint||S.practice,setup,depart,checkpoint,controls,arrived:record,finish,guidance,incident,isolate,reset,practiceEnd,getEventID:()=>eventID});
})();
