"""Check a touch session with deterministic render steps and real Web Audio decoding."""
import shutil
from playwright.sync_api import sync_playwright
import sys,os,time
name='wk' if len(sys.argv)<2 or sys.argv[1]=='wk' else 'chrome'
wk=name=='wk'
url=sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:7326/?stats=1'
with sync_playwright() as p:
 b=p.webkit.launch(env=dict(os.environ)) if wk else p.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True)
 errs=[]
 pg.on('pageerror',lambda e:(print('error',str(e),str(e.stack)[:230],flush=True),errs.append(str(e))))
 pg.on('console',lambda m:print(m.type,m.text[:170],flush=True) if m.type=='error' else None)
 pg.on('response',lambda r:print('response',r.status,r.url) if r.status>=400 else None)
 pg.add_init_script("window.requestAnimationFrame=()=>{}")
 pg.goto(url,timeout=110000)
 ev=pg.evaluate
 print('loaded',ev('[W,H,state,glc.width,resolution,document.querySelector("#intro").className,typeof FIN]'),flush=True)
 def tap(sel):
    pt=ev("""sel=>{const el=document.querySelector(sel);el.scrollIntoView({block:'nearest'});const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];}""",sel)
    pg.touchscreen.tap(*pt)
    pg.wait_for_timeout(140)
 tap('#howBtn')
 assert ev("document.querySelector('#how').style.display")== 'block'
 tap('#how [data-go="close"]')
 for k,v in [('wx','rain'),('tod','night'),('rush','on'),('vib','off')]:tap('[data-k="'+k+'"] [data-v="'+v+'"]')
 assert ev("TOD==='night'&&WX==='rain'&&!HAPTIC.on&&RUSH")
 tap('.go')
 print('start',ev("[state,OPEN.on,ac.state,doorOpen]"),flush=True)
 pg.wait_for_timeout(700)
 pg.touchscreen.tap(130,188)
 print('skip',ev("[state,OPEN.on,ac.state,doorOpen]"),flush=True)
 ev('()=>{for(let i=0; i<1200&&state==="boarding";i++)boarding(1/60);frame(3000)}')
 pg.wait_for_timeout(1600)
 print('audio',ev('[ac.state,Object.keys(CLIPBUF).length,Object.keys(beds),!!CLIPBUF.doors,!!CLIPBUF.dep0,!!A.car]'),flush=True)
 pg.screenshot(path=name+'-portrait.png',scale='css',timeout=90000)
 pg.set_viewport_size({'width':844,'height':390})
 pg.wait_for_timeout(650)
 print('resize',ev('[W,H,LY.port,state,notch]'),flush=True)
 pg.touchscreen.tap(*ev('[LY.lever.x+25,LY.lever.y+LY.lever.h-10]'))
 pg.touchscreen.tap(*ev('[LY.horn.x,LY.horn.y]'))
 print('controls',ev('[notch,hornT,CTRL.high,CTRL.wiper]'),flush=True)
 assert ev("notch===5&&hornT>0&&state==='run'&&W===844")
 ev('()=>{for(let i=0;i<100;i++)step(1/60);frame(3040)}')
 pg.screenshot(path=name+'-land.png',scale='css',timeout=90000)
 print('decoded',ev('[ac.state,Object.keys(CLIPBUF).length,Object.keys(beds),!!CLIPBUF.doors,!!CLIPBUF.dep0,!!A.car]'),flush=True)
 assert ev("Object.keys(beds).length===4&&!!CLIPBUF.doors&&!!CLIPBUF.dep0&&ac.state==='running'")
 assert not errs,errs
 b.close()
