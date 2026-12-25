"""V0.45.0. Physical route and stock generations on disposable origins."""
from pathlib import Path
import json, os, shutil, sys
from playwright.sync_api import sync_playwright
from walk import WALK, SHELL
html = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[4]/'assets/olympus/index.html'

def isolated(b,shell,route,errors,small=False):
    p=b.new_page(viewport={"width":390 if small else 1350,"height":844})
    p.set_default_timeout(130000)
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.route('**/*',lambda r:r.fulfill(body=shell,content_type='text/html') if r.request.resource_type=='document' else r.abort())
    p.goto('https://olympus.invalid/#'+route,wait_until='domcontentloaded')
    assert not errors,errors
    return p

def physical(b,errors):
    p=isolated(b,SHELL,'aboard',errors)
    def step(n=3):
        p.evaluate("n=>{while(n--)checkShip.tick()}",n)
    def key(k,n=3):
        p.keyboard.press(k);step(n)
    def click(id,n=3):
        p.eval_on_selector('#fl'+id,'b=>b.click()');step(n)
    def station():
        key('u')
        assert p.is_visible('#flDesk')
    def leave():
        click('Exit')
        assert not p.is_visible('#flDesk')
    seen=set()
    for place in 'room1 P01-out S01 labWater shopWater B1 E02 depot rack4 depot E02 labWater room1'.split():
        visit=p.evaluate(WALK,place)
        print(place,visit['seconds'],flush=True)
        assert not p.is_checked('#allowJump')
        if place in seen: continue
        seen.add(place)
        if place=='P01-out':
            assert p.evaluate('checkShip.read().eva');key('t')
        if place=='S01':
            assert p.evaluate('!checkShip.read().eva && checkShip.read().pressure===101')
        if place=='labWater':
            station();click('Demo');click('Proof',125);click('Lab',70)
            assert '定量泵送' in p.inner_text('#flStatus')
            leave()
        if place in ['shopWater','B1']:
            station();leave()
        if place=='E02':
            station();step(820);click('Vlab')
            assert '封存 0.75 kg' in p.inner_text('#flMeters')
            click('Vjoint');click('Grey',69);click('Leak')
            assert '双路关闭' in p.inner_text('#flState')
            click('Clear');click('Check',125);click('Go');leave()
        if place=='depot':
            station();step(310);click('Vjoint')
            assert '3 / 24' in p.inner_text('#flMeters')
            click('Vcargo');click('Can',51);leave()
        if place=='rack4':
            station();step(690)
            assert '已签收 1' in p.inner_text('#flMeters')
            click('Residue');leave();key('e',13)
    step(700)
    assert p.evaluate("!localStorage.getItem('olympus.water.v4')")
    p.evaluate("flowFit.click()");click('Vcargo')
    assert '已签收 2' in p.inner_text('#flMeters')
    assert p.evaluate("checkShip.read().patrols[0]?.done")
    assert not errors,errors
    print('PASS two airlocks, six stations, 750 g M01, 3 kg E02, W05 both, away and patrol')
    p.close()

def migrate(b,errors):
    p=isolated(b,SHELL,'flowLab',errors)
    v3=dict(schema='olympus/water/3',ice=12,total=60,water=0,cargo=0,grey=0,loss=0,loops=[1,8,4],
            recovered=[0,0,4,0,4,0],pilot=dict(history=[],boxed=0,proofs=0,checks=0),
            r02=[dict(id='ice-'+str(i),sector=i+2,sent=v,lane=-1,product=150)
                 for i,v in enumerate([[0,15,0],[15,0,0],[0,0,10]])])
    old=json.dumps(v3)
    p.evaluate("s=>localStorage.setItem('olympus.water.v3',s)",old)
    p.reload()
    def cmd(id,n):
        p.evaluate("([id,n])=>{document.getElementById('fl'+id).click();while(n--)checkShip.tick()}",[id,n])
        p.wait_for_function('!checkShip.saving()')
    cmd('Proof',1);cmd('Proof',130);cmd('Lab',1);cmd('Lab',162)
    store=lambda:p.evaluate("JSON.parse(localStorage.getItem('olympus.water.v4')).flow")
    assert store()['job']['t']>14
    p.reload();cmd('Go',45)
    assert '读档保位' in p.inner_text('#flStatus')
    cmd('Check',130);cmd('Go',1100)
    assert store()['lab']==[{'first':1,'kg':1}]
    assert p.evaluate("localStorage.getItem('olympus.water.v3')")==old
    assert not errors,errors
    p.close()
    print('PASS V3 preserved, V4 fork, restart hold, retest and one receipt')

def product(b,errors):
    for small in [False,True]:
        p=isolated(b,html.read_bytes(),'flowDrill',errors,small)
        assert p.evaluate("!window.checkShip && flDesk.scrollWidth<=innerWidth && !!view.getContext('webgl2')")
        assert '演练' in p.inner_text('#flSource')
        p.locator('#flGrey').click();p.locator('#flLeak').click()
        p.wait_for_function("flState.innerText.includes('双路关闭')")
        p.keyboard.press('F2');p.keyboard.press('F2')
        p.locator('#flExit').click()
        assert not p.is_visible('#flDesk') and not errors,errors
        assert not p.evaluate("localStorage.getItem('olympus.water.v4')")
        p.close()
    print('PASS production rendering, 1350/390, F2, leak and zero live writes')
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
             args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        errors=[]
        for case in [physical,migrate,product]:
            if len(sys.argv)<3 or case.__name__ in sys.argv[2:]:case(b,errors)
        b.close()
