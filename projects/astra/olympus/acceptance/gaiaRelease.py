"""Isolated continuous watch, real controls and six non-jump egress routes."""
from pathlib import Path
from walk import VERSION, SHELL, WALK, EVACUATE, sync_playwright
import os, shutil, sys
html = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[4]/'assets/olympus/index.html'

def page(browser,errors,prod=False,w=1200):
    p=browser.new_page(viewport={'width':w,'height':820})
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.set_default_timeout(120000)
    data=html.read_bytes() if prod else SHELL
    p.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.resource_type=='document' else r.abort())
    p.goto('https://olympus.invalid/#'+('gaia' if prod else 'aboard'))
    return p

def physical(browser,errors):
    p=page(browser,errors)
    ev=p.evaluate
    def click(code,n=3):
        ev("""([code,n])=>{if(code)document.querySelector('[data-gg="'+code+'"]').click();while(n--)checkShip.tick()}""",[code,n])
    def watch():
        return ev('checkShip.gaia()')
    click('')
    for i,start in enumerate(['M02','shopWater','forgeDuty','forgeMill','forgeWatch','O2']):
        ev(WALK,start)
        assert ev('checkShip.escape(true,false)')
        click('',11)
        assert ev('checkShip.escape().air')<1800
        assert ev('checkShip.escape(true,true,'+('true' if i==4 else 'false')+')')
        crossings=ev('checkShip.escape().passed')
        result=ev(WALK,'dc1')
        assert ev('checkShip.escape().passed')==crossings+2
        assert ev('checkShip.escape(false)')
        print('PASS',start,result)
    ev(WALK,'O2')
    assert ev('checkShip.isolate("M02")')
    click('',50);ev('checkShip.evac()')
    assert ev(EVACUATE,'M02')['arrival']=='dc1'
    print('PASS O2 smoke purge, dual lock, protected short lifts')
    p.close()

def shifts(browser,errors):
    p=page(browser,errors)
    def click(code,n=3):
        p.evaluate("""([code,n])=>{if(code)document.querySelector('[data-gg="'+code+'"]').click();while(n--)checkShip.tick()}""",[code,n])
    def watch():
        return p.evaluate('checkShip.gaia()')
    def menu():
        p.keyboard.press('Shift+J')
        click('')
        assert p.is_visible('#gaiaDesk')
    menu()
    click('page/home');click('admit');assert len(watch()['crew'])==4
    click('trial');assert watch()['home']['trial']['pass']
    click('admit');click('close',2250)
    assert len(watch()['crew'])==7
    assert watch()['crew'][6]['id']=='LC-01'
    menu();click('page/work');click('assign',90)
    assert watch()['units']['job']['t']==8
    click('sign');click('close',104)
    a=watch()['units']
    assert a['job']['done'] and not a['job']['drill'] and len(a['records'])==1
    menu();click('page/home');click('rate');click('trial');click('admit')
    assert len(watch()['crew'])==7
    click('rate');click('trial');click('admit')
    assert len(watch()['crew'])==12
    click('trial');trial=watch()['home']['trial']
    assert trial['pass'] and trial['relays']==35
    click('close',5400)
    assert all(not a.get('leg') for a in watch()['crew'])
    menu();click('page/home');click('save')
    assert '已保存' in p.inner_text('#ggMsg')
    p.reload();menu();click('page/home');click('load')
    assert len(watch()['crew'])==12
    for i in (1,2,0):
        click('page/alert');click('mode/'+str(i));click('drill',151)
        job=watch()['units']['job']
        if i:
            assert not job['done'] and job['t']==5.3
            click('confirm',154)
        assert watch()['units']['job']['done']
    click('page/work');click('mode/2');click('drill',91);click('sign')
    assert watch()['units']['job']['held']
    click('confirm');click('sign',99)
    assert watch()['units']['job']['done']
    click('page/life');click('drill',42);click('yield',80);click('fire',10)
    assert watch()['units']['job']['stop'] and not watch()['units']['charging']
    click('fire');click('confirm',146)
    assert watch()['units']['job']['done']
    assert not p.is_checked('#allowJump')
    print('PASS 5/8/13, 35 qualified weekly actions, 12 people, W01 on-shift, away, save/reload, lock faults, emergency priority, fire, no jumps')
    p.close()

def product(browser,errors):
    for w in [1440,390]:
        p=page(browser,errors,True,w)
        assert 'V'+VERSION in p.title()
        assert p.evaluate('!window.checkShip')
        for code in ['page/work','page/home','trial','admit','page/joint','page/crew']:
            p.locator(('#ggNav ' if code.startswith('page/') else '')+'[data-gg="'+code+'"]').click()
        assert '8 人' in p.inner_text('#ggCode')
        assert p.evaluate('document.getElementById("ggPanel").scrollWidth<=document.getElementById("ggPanel").clientWidth')
        p.keyboard.press('F2');assert p.is_hidden('#ggPanel')
        p.keyboard.press('F2');p.keyboard.press('Escape')
        assert p.is_hidden('#gaiaDesk')
        assert not p.evaluate("Object.keys(localStorage).some(k=>k.includes('gaia'))")
        print('PASS final standalone GAIA · F2 · Escape · no implicit save',w)
        p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
            args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        for test in [shifts,physical,product]:
            if len(sys.argv)>2 and test.__name__ not in sys.argv[2:]:continue
            errors=[]
            test(b,errors)
            assert not errors,errors[:3]
        b.close()
