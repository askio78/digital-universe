"""Run the exact offline bundle in a browser, with no live ship connection."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
html=(Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[4]/'docs/olympus/lift-227/index.html').resolve()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1170,'height':740},reduced_motion='reduce')
 p.set_default_timeout(90000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  if r.request.resource_type=='document':r.fulfill(path=html,content_type='text/html')
  else:errors.append(r.request.url);r.abort()
 p.route('**/*',route)
 p.goto('https://olympus.invalid/06#normal/down/HR41.5shop')
 p.wait_for_selector('#loading',state='hidden')
 def test(steps):
  return p.evaluate("""steps=>{
   const $=id=>document.getElementById(id)
   const set=(id,v,t)=>{const a=$(id);a.value=v;a.dispatchEvent(new Event(t))}
   const click=x=>document.querySelector(x).click()
   for(const [op,v] of steps){
    if(op==='click')click(v)
    else if(op==='time'||op==='offset')set(op,v,'input')
    else if(op==='car'||op==='fault')set(op,v,'change')
    else if(!$(op).innerText.includes(v))throw Error(op+' '+v+' / '+$(op).innerText)
   }
   return $('phase').innerText
  }""",steps)
 assert p.locator('#start option').count()==20
 def flags():return p.locator('.flag:not([hidden])').evaluate_all('aa=>aa.map(a=>a.style.cssText)')
 before=flags()
 p.mouse.move(401,317);p.mouse.down();p.mouse.move(540,358,steps=3);p.mouse.up()
 p.wait_for_timeout(300);turned=flags();assert turned!=before
 p.mouse.wheel(0,-251);p.wait_for_timeout(400);assert flags()!=turned
 test([('id','HR'),('level','41.50'),('car',1),('click','[data-r="1"]'),('id','303.4'),('time',22),('phase','单独入厢'),('click','#fit'),('phase','无法并排'),('click','#split'),('offset',70),('phase','偏心超限'),('offset',0)])
 test([('click','[data-r="0"]'),('click','[data-m=yield]'),('time',1),('phase','清道'),('click','[data-m=dual]'),('phase','中断'),('click','#action'),('phase','改走'),('time',10),('phase','换到两侧')])
 test([('click','[data-m=power]'),('time',100),('phase','制停'),('click','#action'),('time',100),('phase','平层待确认'),('click','#action'),('time',100),('phase','交接'),('time',0),('time',100),('phase','制停')])
 test([('click','[data-m=links]')])
 for key,txt in zip(('g04','ax','ring','bed','fan','lock'),('05 正在','AX','R01','占用','专排','未闭锁')):
  test([('fault',key),('phase',txt),('click','#action'),('phase','驻车')])
 p.set_viewport_size({'width':390,'height':844})
 test([('click','[data-m=power]'),('time',100),('phase','制停')])
 p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth && document.getElementById('action').getBoundingClientRect().bottom<=innerHeight")
 assert not errors,errors
 b.close()
 print('06 browser OK · rotate, zoom, transfer, detour, hold, 2 releases, replay, 6 interlocks, 390px, no subrequests')
