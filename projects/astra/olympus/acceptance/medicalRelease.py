"""AS: use the ship controls, then exercise the uninstrumented product."""
from pathlib import Path
from walk import VERSION, SHELL,WALK,sync_playwright
import os,shutil,sys
page=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[4]/'assets/olympus/index.html'
def start(browser,errors,prod=False,width=1380):
    p=browser.new_page(viewport={'width':width,'height':846})
    p.on('pageerror',lambda e:errors.append(e.stack))
    data=page.read_bytes() if prod else SHELL
    p.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.resource_type=='document' else r.abort())
    p.set_default_timeout(120000)
    p.goto('https://olympus.invalid/#'+('medical' if prod else 'aboard'))
    return p
def physical(b,errors):
    p=start(b,errors)
    ev=p.evaluate
    ev('checkShip.tick()')
    for k in ['asSupply','asRx','asBed','asSafe','ax100']:
        assert ev(WALK,k)['id']==k
    assert not p.is_checked('#allowJump')
    print('PASS R01 reach all four stations and back, no jumps')
    ev('document.getElementById("medOn").click()')
    assert not ev('checkShip.medStep("reserve",true)')
    assert ev('checkShip.medStep("cancelWait")')
    for _ in range(2):
        ev('document.querySelector(\'[data-md="admit"]\').click()')
    assert len(ev('checkShip.gaia().crew'))==12
    ev('checkShip.medWatch(6200)')
    assert ev('checkShip.medStep("reserve",true)')
    ev('document.querySelector(\'[data-md="close"]\').click()')
    ev('checkShip.medWatch(4600)')
    q=ev('checkShip.med()')
    assert q['q']['phase']=='bed' and q['w']['monitor']>0,q
    assert not ev('checkShip.medStep("match","G05")')
    assert ev('checkShip.medStep("match","G06") && checkShip.medStep("send") && checkShip.medStep("accept") && !checkShip.medStep("accept")')
    ev('checkShip.medWatch(280)')
    q=ev('checkShip.med()')
    assert q['q']['owner']=='G08' and q['q']['kits']==3 and q['q']['sealed']==1 and q['w']['monitor']>70
    assert not p.is_checked('#allowJump')
    print('PASS 5→8→13 actual onboard transfer, away, wrong identity, single debit, continuous monitoring')
    p.close()
def product(b,errors):
    for width in [1440,390]:
        p=start(b,errors,True,width)
        assert 'V'+VERSION in p.title() and p.evaluate('!window.checkShip')
        def tap(code):p.locator('[data-md="'+code+'"]').click()
        tap('page/ward');tap('source/3');tap('reserve')
        assert p.evaluate('mdPanel.scrollWidth<=mdPanel.clientWidth+1')
        p.keyboard.press('F2');assert p.is_hidden('#mdPanel')
        p.keyboard.press('Escape');assert p.is_visible('#mdPanel')
        tap('page/iso');tap('live')
        assert '5 人' in p.inner_text('#mdCode')
        p.keyboard.press('Escape')
        assert p.is_hidden('#medicalDesk')
        assert not p.evaluate('Object.keys(localStorage).some(k=>k.includes("gaia"))')
        print('PASS AS standalone',width,'F2 Escape and separate clocks')
        p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
    errors=[]
    for x in [physical,product]:
        if len(sys.argv)<3 or x.__name__ in sys.argv[2:]:x(b,errors)
        assert not errors,errors[:2]
    b.close()
