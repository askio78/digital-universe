"""V0.50.2 safety interlocks. Disposable origin and ship clock, no real saves."""
from walk import SHELL, WALK, sync_playwright
import shutil

def verify(p):
    ev=p.evaluate
    def tick(n=4):
        ev("n=>{while(n--)checkShip.tick()}",n)
    def click(selector):
        ev("""s=>{const b=document.querySelector(s)
          if(!b||b.disabled)throw Error(s);b.click()}""",selector)
        tick()
    def za(k):click('[data-za="'+k+'"]')
    def gg(k):click('[data-gg="'+k+'"]')
    def state():return ev('checkShip.command()')
    def home():return ev('checkShip.gaia().home')
    def wait(n):ev('n=>checkShip.medWatch(4*n)',n);tick()
    def blocked():return ev("""document.querySelector('[data-za="ctl:return"]').disabled""")
    p.goto("https://olympus.invalid/#aboard")
    tick()
    for i,station in enumerate(['zeusCore','athenaCore']):
        letter='ZA'[i]
        assert ev(WALK,station)['id']==station
        tick(33)
        p.keyboard.press('Shift+Z');tick()
        za('tab:plants')
        first,second=('12' if not i else '21')
        za('seal:'+letter+first)
        assert not state()['report']['alarm']
        za('seal:'+letter+second)
        before=state()['bays'][i]
        assert before['persons']==1 and before['incident']==1
        assert '待援' in state()['report']['alarm']
        assert '待援' in ev('checkShip.signals().all.find(r=>r.id==="DC").value')
        assert not ev('allowJump.checked')
        za('close');wait(60)
        after=state()['bays'][i]
        assert 60<=before['air']-after['air']<63
        assert after['cleared']==0 and state()['s']['check']
        if not i:wait(1741)
        assert ev('([k])=>checkShip.relief("seal",k)',[letter+second])
        assert ev('([k])=>checkShip.relief("seal",k)',[letter+first])
        tick(10)
        assert state()['bays'][i]['cleared']==0
        if not i:assert '余氧耗尽' in state()['report']['alarm']
        p.keyboard.press('Shift+Z');tick();za('tab:orders');za('ctl:take');za('ctl:inspect')
        assert blocked() and not ev('checkShip.relief("return")')
        assert state()['s']['manual']
        za('close')
        assert ev(WALK,'ax100')['id']=='ax100'
        tick(10)
        assert state()['bays'][i]['cleared']==1
        assert not ev('checkShip.relief("return")')
        p.keyboard.press('Shift+Z');tick();za('tab:orders');za('ctl:inspect')
        assert not blocked(),state()['s']['note']
        za('ctl:return')
        assert not state()['s']['manual'] and not state()['s']['check']
        assert not ev('checkShip.relief("return")')
        za('close')
        print('PASS',letter,'walk, separate closures',first+second,'off-panel drain, alarm, rescue and unique return',flush=True)
    def outage():
        click('#pmRemote');click('#pmCut-water');click('#pmClose')
    def life():p.keyboard.press('Shift+J');tick();gg('page/home')
    life();gg('trial');assert home()['trial']['pass'];gg('close')
    outage();life()
    assert home()['trial'] is None
    for _ in range(2):
        gg('trial');gg('admit')
        assert not home()['trial'] and home()['batch']==0 and '水务' in home()['reason']
    gg('close');outage();life();gg('admit')
    assert home()['batch']==0
    gg('trial');gg('admit');assert home()['batch']==1
    gg('close');outage();life();gg('trial');gg('admit')
    assert home()['batch']==1 and len(ev('checkShip.gaia().crew'))==7
    gg('close');outage();life();gg('trial');gg('admit')
    assert home()['batch']==2 and len(ev('checkShip.gaia().crew'))==12
    print('PASS both admission gates, water loss invalidates an earlier pass, fresh 5/8/13',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
        p=b.new_page(viewport={'width':1366,'height':852})
        p.set_default_timeout(150000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html') if r.request.resource_type=='document' else r.abort())
        verify(p)
        assert not errors,errors[:2]
        b.close()
