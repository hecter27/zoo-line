"""Validate the nine intervals and end-to-end transitions without rendering every frame."""
import os
import shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which("chromium"),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>{}')
    pg.goto(os.getenv('ZOO_URL','http://127.0.0.1:7326/?q=low'),timeout=90000)
    r=pg.evaluate("""()=>{ document.getElementById('intro').style.display='none'; startLeg(); const out=[];
      for(let lg=0; lg<LEGS.length; lg++){ let bt=0; while(state==='boarding'&&bt<60*20){ boarding(1/60); airModel(1/60); bt++; }
        const kind=EV.kind;
        for(let i=0;i<60*600 && state==='run';i++){ const l=L(); let tgt=l.stopS;
          if(EV.sig&&EV.sig.aspect==='R'&&pos<EV.sig.s) tgt=Math.min(tgt,EV.sig.s-15);
          if(EV.kind==='OBST'&&OB.car.visible&&EV.st!=='clear'&&pos<OB.x) tgt=Math.min(tgt,OB.x-25);
          const rem=tgt-pos; let sd=0, vv=v; while(vv>0){ vv=Math.max(0,vv-(0.76+0.012+vv*vv*0.00018)/60); sd+=vv/60; }
          let cap=Math.min(effLim(pos),effLim(pos+60))-3; if(EV.sig&&EV.sig.aspect!=='G'&&pos>EV.sig.s-520&&pos<EV.sig.s) cap=Math.min(cap,52); if(EV.kind==='JOKO'&&pos>JK.a-420&&pos<JK.a) cap=Math.min(cap,42);
          if(EV.kind==='JOKO'&&pos>JK.a-400&&pos<JK.a-380) hornT=0.5;
          if(rem<=sd+0.4) notch=-6; else if(rem<3&&v<0.3) notch=-2; else notch=v*3.6<cap?5:(v*3.6>cap+1?-4:0);
          step(1/60); airModel(1/60); if(hornT>0) hornT-=1/60; }
        if(state!=='stopped'||!result)throw Error('Did not stop at '+lg); out.push({to:L().to.name, kind, err:result.err.toFixed(1), late:result.late.toFixed(1), dBank:result.dBank, bank, items:result.bonus.concat(result.pen).map(q=>q[0]).join(' / ')});
        camMode='cab'; openDoors(); resultT=3; nextLeg(); }
      if(!FIN.on)throw Error("no ceremony");FIN.update(1.1);FIN.update(3);FIN.skip();
      const end={out,state,finalScore};
      if(document.querySelector('#cert').style.display!=='flex')throw Error('no certificate');
      document.querySelector('#cert .btn').click();
      if(document.getElementById('lb').style.display!=='flex')throw Error('no results');
      document.getElementById('lbGo').click();
      if(!document.querySelector('#lbList li.me'))throw Error('local leaderboard');
      document.getElementById('lbAgain').click();
      if(state!=='boarding'||pos||leg||total||perfN||bank!==20)throw Error('failed restart');
      state='run';pos=L().stopS+65;v=24;step(1/60);
      if(!result.over||pos!==L().stopS||v!==0)throw Error('failed overrun handling');
      nextLeg();if(leg!==1||state!=='boarding'||pos!==STATIONS[1].s)throw Error('failed next leg');
      return end; }""")
    for x in r['out']: print(x)
    print({k:r[k] for k in ['state','finalScore']}); print('errors:',errs); assert not errs and r['state']=='done' and len(r['out'])==9; b.close()
