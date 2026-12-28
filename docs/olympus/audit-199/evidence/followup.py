"""Read-only V0.50.0 audit. Isolated existing probe, no GPU draws or external requests.
Run from repo root. Results describe this version, not the desired repair behaviour."""
import sys,json,shutil
from pathlib import Path
sys.path.insert(0,str(Path('projects/astra/olympus/acceptance').resolve()))
from walk import SHELL,WALK,sync_playwright
errors=[]
results={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--disable-dev-shm-usage","--enable-unsafe-swiftshader"])
 p=b.new_page(viewport={"width":1440,"height":895})
 p.set_default_timeout(150000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route("**/*",lambda r:r.fulfill(body=SHELL,content_type="text/html") if r.request.resource_type=="document" else r.abort())
 p.goto("https://olympus.invalid/#aboard")
 ev=p.evaluate
 def step(n=3):ev("n=>{while(n--)checkShip.tick()}",n)
 def click(css,n=3):
  ev("css=>{const b=document.querySelector(css); if(!b||b.disabled)throw Error(css);b.click()}",css)
  step(n)
 def z(code):click('[data-za="'+code+'"]')
 def g(code):click('[data-gg="'+code+'"]')
 def sample():
  return ev("""()=>{const q=checkShip, a=q.command(),b=a.bays[0];return {at:q.read().xyz,clock:q.read().clock,
    crew:b.persons,air:b.air,both:b.locks.map(l=>[l.p,l.failed]),alarm:a.report.alarm,jump:allowJump.checked,dc:q.signals().all.find(v=>v.id==='DC').value,
    lock:document.querySelector('#allowJump').disabled, panel:document.querySelector('#zaData').innerText.includes('1800 秒')}}""")
 step()
 results['draw']=ev('checkShip.energy().deliveredMW')
 results['byFoot']=ev(WALK,'zeusCore')
 step(35)
 print('ARRIVED',sample(),flush=True)
 p.keyboard.press('Shift+Z');step()
 z('tab:plants')
 z('seal:Z1');z('seal:Z2')
 results['both']=sample()
 ev("checkShip.medWatch(240)");step()
 results['after60']=sample()
 print('TWO',results['after60'],flush=True)
 z('seal:Z1');z('seal:Z2')
 z('seal:axis')
 ev("checkShip.medWatch(240)");step()
 results['axis']=sample()
 print('AXIS',results['axis'],flush=True)
 if '--rescue' in sys.argv:
  ev('checkShip.medWatch(6964)');step()
  results['depleted']=sample()
  print('EMPTY',results['depleted'],flush=True)
  z('seal:axis')
  ev('checkShip.medWatch(120)');step()
  z('tab:orders');z('ctl:take');z('ctl:inspect');z('ctl:return')
  results['return']=sample()|ev('()=>{const q=checkShip.command().s;return {manual:q.manual,check:q.check,note:q.note}}')
  print('HANDBACK',results['return'],flush=True)
  z('close')
 else:
  z('seal:axis');z('close')
 results['returned']=ev(WALK,'ax100')
 step(25)
 if '--rescue' in sys.argv:
  results['evaLeg']=ev(WALK,'P01-out')
  results['eva']=ev('()=>({outside:checkShip.read().eva,signal:checkShip.signals().all.find(q=>q.id==="EVA").value,link:checkShip.command().s.link})')
  assert not errors,errors
  print(json.dumps(results,ensure_ascii=False))
  b.close()
  sys.exit(0)
 click('#pmRemote');click('#pmCut-water');click('#pmClose')
 p.keyboard.press('Shift+J');step()
 g('page/home');g('trial')
 def home():
  return ev("""()=>{const a=checkShip.gaia(),e=checkShip.energy();return {clock:checkShip.read().clock,feed:e.feeds.find(f=>f.id==='water').block,
    air:a.home.stores.air,n:a.crew.length+1,trial:a.home.trial?.pass,reason:a.home.reason,batch:a.home.batch}}""")
 results['trial']=home()
 g('admit');results['admission']=home()
 print('WATER',results['trial'],results['admission'],flush=True)
 g('trial');g('admit')
 results['full']=home()
 print('FINAL',results['full'],flush=True)
 assert not errors,errors
 b.close()
print(json.dumps(results,ensure_ascii=False))
