"""06 · existing ship car, transfer blackout, two acknowledgments, shipping UI."""
from pathlib import Path
import os,shutil,sys
from walk import VERSION,SHELL,sync_playwright
file=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[4]/'assets/olympus/index.html'

def start(b,errors,width,live):
    p=b.new_page(viewport={'width':width,'height':854})
    p.on('pageerror',lambda e:errors.append(e.stack))
    data=SHELL if live else file.read_bytes()
    p.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.resource_type=='document' else r.abort())
    p.set_default_timeout(120000)
    p.goto('https://olympus.invalid/#'+('aboard' if live else 'lift06power'))
    return p

def physical(b,errors):
    p=start(b,errors,1360,True)
    ev=p.evaluate
    ev('checkShip.tick()')
    p.keyboard.press('o');ev('checkShip.tick()')
    ev("""document.querySelector('[data-dc-tab="1"]').click();checkShip.tick()""")
    assert p.is_visible('#dcCars')
    for side in ['HL','HR']:
        for key in [side+'B',side]:
            ev("""k=>{const b=document.querySelector('[data-dc-lift="'+k+'"]');b.click();b.click();checkShip.tick()}""",key)
        assert sorted(ev('checkShip.damage().lifts'))==[side,side+'B']
        assert '停运' in p.inner_text('#dcCars')
        for key in [side,side+'B']:
            ev("""k=>document.querySelector('[data-dc-lift="'+k+'"]').click()""",key)
        ev('checkShip.medWatch(24);checkShip.tick()')
        assert not ev('checkShip.damage().lifts')
    p.keyboard.press('Escape');ev('checkShip.tick()')
    print('PASS port and starboard, individual car identifiers, dual interruption, panel and interlock reset',flush=True)
    ev('document.getElementById("medOn").click()')
    for _ in range(2):
        ev('document.querySelector(\'[data-md="admit"]\').click()')
    ev('checkShip.medWatch(6200)')
    assert ev("""checkShip.medStep('dispatch06',{site:'HL28.5shop',shaft:'main',reverse:false})"""),ev("checkShip.med().s")
    ev("""document.querySelector('[data-md="close"]').click()""")
    result=ev("""()=>{
      const c=checkShip,{m,cars}=c.medLift(),l=m.lift06
      const wait=fn=>{for(let j=0;j<4600;j++){if(fn())return true;c.medWatch(1)}return false}
      const demand=(yes,key)=>{if(!yes)throw Error(JSON.stringify({key,state:m.s,pose:m.run?.s,l:l.s}))}
      demand(wait(()=>m.run?.step().action==='drive'&&m.run.s.t>7),'drive')
      const car=l.car,who=[3,5,6].map(i=>m.crew.list[i]),at=car.y
      demand(cars.includes(car)&&car.medical06&&!car.gate&&who.every(k=>k.transport),'same car')
      l.s.blackout=true;c.medWatch(9)
      const stop=car.y
      demand(l.s.phase==='stopped'&&stop<at&&at-stop<=1.241&&stop>0,'brake')
      l.s.blackout=false;c.medWatch(16)
      demand(car.y===stop&&car.gate===0&&m.run.s.stopped&&!m.command('level06'),'no auto')
      demand(m.command('rescue06')&&!m.command('rescue06'),'manual one')
      demand(wait(()=>l.s.phase==='level')&&car.y===0&&!car.gate&&car===l.car,'level')
      demand(m.command('level06')&&!m.command('level06'),'manual two')
      demand(wait(()=>!!m.s.last06)&&m.s.last06.manual===2&&m.s.last06.rescueWh>0&&
       who.every(k=>k.id==='ax316'&&!k.transport)&&!car.medical06&&!m.q.bed&&!m.s.order06,'receipt')
      return {at,stop,wh:m.s.last06.rescueWh,people:m.s.last06.people,site:m.s.last06.at}
    }""")
    assert not p.is_checked('#allowJump')
    print('PASS 06 real ship, off desk, same car, brake, two manual gates, three delivered without taking a bed',result,flush=True)
    p.close()

def product(b,errors):
    for width in [1440,390]:
        p=start(b,errors,width,False)
        ev=p.evaluate
        assert 'V'+VERSION in p.title() and ev('!window.checkShip')
        def tap(code):ev("""k=>document.querySelector('[data-md="'+k+'"]').click()""",code)
        def fit():return ev('mdPanel.scrollWidth<=mdPanel.clientWidth+1 && mdNav.scrollWidth<=mdNav.clientWidth+1')
        assert '制停' in p.inner_text('#mdState') and fit()
        tap('rescue06')
        assert '低速' in p.inner_text('#mdPanel')
        tap('demo06/dual')
        assert '中断' in p.inner_text('#mdState')
        tap('fix06')
        assert '中断' not in p.inner_text('#mdState')
        tap('demo06/link')
        assert '05 号在途' in p.inner_text('#mdState')
        tap('demo06/fit')
        assert '禁止过门' in p.inner_text('#mdState') and fit()
        p.keyboard.press('F2');assert p.is_hidden('#mdPanel')
        p.keyboard.press('Escape');assert p.is_visible('#mdPanel')
        tap('live')
        assert '5 人' in p.inner_text('#mdCode') and fit()
        assert not ev('Object.keys(localStorage).some(k=>k.includes("gaia"))')
        print('PASS 06 product',width,'isolated brake, bypass, dual loss, red limit, F2, Escape, restore live',flush=True)
        p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        errors=[]
        for fn in [physical,product]:
            if len(sys.argv)<3 or fn.__name__ in sys.argv[2:]:fn(b,errors)
            assert not errors,errors[:2]
        b.close()
