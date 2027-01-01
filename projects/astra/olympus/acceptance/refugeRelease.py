"""08 real ship watch, same four crew and same cars. Separately exercise shipped controls."""
from pathlib import Path
import os
import shutil
import sys
from walk import SHELL, sync_playwright

html = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[4]/'assets/olympus/index.html'


def page(b, errors, product=False):
    p = b.new_page(viewport={'width': 1360, 'height': 824})
    p.set_default_timeout(240000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    body = html.read_bytes() if product else SHELL
    p.route('**/*', lambda r: r.fulfill(body=body, content_type='text/html')
            if r.request.resource_type == 'document' else r.abort())
    p.goto('https://olympus.invalid/#' + ('refuge08dual' if product else 'aboard'))
    return p


def watch(b, errors):
    p = page(b, errors)
    report = p.evaluate("""()=>{
     const c=checkShip,r=c.refuge(),dc=r.dc,x=r.xport,$=k=>document.getElementById('rf'+k)
     const check=(x,t)=>{if(!x)throw Error(t+' '+JSON.stringify([r.s,r.actors().map(a=>[a.actor.r.id,a.actor.id,a.state,a.wait])]))}
     const start=JSON.stringify(c.read().xyz),roster=r.crew.list.slice()
     const run=(f,limit=4300)=>{
      for(let i=0;i<limit&&!f();i++){
       c.medWatch(1)
       check(r.count()<=4&&!r.bypass.way.open.some((v,i)=>v&&r.bypass.way.open[i^1]),'capacity / doors')
       for(const u of x.cars)if(u.y<0&&u.y> -9)check(!u.gate,'mid shaft')
      }
      check(f(),'timeout')
     }
     $('On').click();$('Dispatch').click();$('Close').click()
     check(r.count()===4&&r.active()&&!r.dispatch(1)&&!c.bypass('dispatch'),'crew collision')
     run(()=>x.cars.some(a=>a.trip&&a.y< -2&&a.y> -7))
     check(!c.bypass('lock',true)&&!dc.isolate('G01','leak',c.transit().at),'occupied')
     x.isolate(true);c.medWatch(24)
     const held=x.jam(),y=held.y
     x.isolate(false);c.medWatch(20)
     check(held.y===y&&x.recover(true),'brake')
     run(()=>r.s.phase==='watch')
     const arrival=r.s.clock
     check(r.actors().every(a=>roster.includes(a.actor)&&r.place(a).plane==='hades'),'identity')
     check(c.bypass('lock',true)&&!dc.s.shelter.beacon&&!r.recall(),'05 occupied')
     check(c.bypass('lock',false),'05 clear')
     $('On').click();$('Seal').click()
     check(!dc.s.id,'confirm')
     $('Seal').click();$('Close').click()
     check(dc.s.id==='G01'&&dc.s.shelter.beacon&&!dc.repair(c.transit().at),'alarm')
     run(()=>r.seats()===4,160)
     const seat=r.s.clock
     check(dc.s.rescued===0&&r.s.returned===0,'early credit')
     c.medWatch(200)
     const a=dc.s.shelter
     check(a.inside&&Math.abs(a.personSeconds-4*(r.s.clock-arrival))<1e-5&&Math.abs(a.usedMJ-(r.s.clock-arrival)*.002)<1e-6,'reserve')
     check(dc.repair(c.transit().at)&&!dc.unseal(c.transit().at),'repair')
     run(()=>dc.state().phase==='ready',150)
     c.medWatch(23);check(dc.state().phase==='ready'&&!r.recall(),'manual hold')
     check(dc.unseal(c.transit().at),'confirm')
     run(()=>!dc.s.id,12)
     check(dc.s.rescued===0&&r.recall(),'receive')
     run(()=>r.s.phase==='done',760)
     check(!r.count()&&r.s.returned===4&&dc.s.rescued===4&&r.s.events.slice(1).every((v,i)=>v-r.s.events[i]>19.9999),'ack')
     check(!r.crew.list.some(a=>a.order08||a.route08||a.transport),'release')
     check(JSON.stringify(c.read().xyz)===start&&!document.getElementById('allowJump').checked,'captain moved')
     return {arrival,seat,hand:y,end:r.s.clock,received:r.s.returned,departures:r.s.events,air:a.personSeconds,mj:a.usedMJ}
    }""")
    print('PASS watch', report, flush=True)
    p.close()


def product(b, errors):
    p = page(b, errors, True)
    p.wait_for_selector('#rfDesk')
    assert not p.evaluate('!!window.checkShip')
    assert '4 / 4' in p.inner_text('#rfMetric')
    p.click('[data-rfmode=full]')
    assert '第五人' in p.inner_text('#rfMsg')
    p.click('[data-rfmode=blackout]')
    p.click('#rfRate')
    p.wait_for_selector('#rfHand')
    assert p.is_disabled('#rfResume')
    p.click('#rfHand')
    p.wait_for_selector('#rfHand', state='hidden')
    p.click('[data-rfmode=rescue]')
    p.wait_for_function("document.querySelector('#rfService').textContent==='确认开闸'")
    p.click('#rfService')
    p.wait_for_selector('#rfRecall')
    p.click('#rfRecall')
    p.click('[data-rfmode=link]')
    assert p.is_disabled('#rfRecall')
    p.click('#rfRestore')
    assert not p.is_disabled('#rfRecall')
    for width, height in [(1360, 824), (390, 844)]:
        p.set_viewport_size({'width': width, 'height': height})
        p.click('[data-rfmode=single]')
        assert 'HX-A 停用' in p.inner_text('#rfFlow')
        p.click('[data-rfview=seat]')
        p.click('#rfCut')
        p.keyboard.press('F2')
        assert p.is_hidden('#rfPanel')
        p.keyboard.press('Escape')
        assert p.is_visible('#rfPanel') and p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print('PASS product', width, height, flush=True)
    p.click('[data-rfmode=live]')
    assert '0 / 4' in p.inner_text('#rfMetric')
    p.keyboard.press('Escape')
    assert p.is_hidden('#rfDesk')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
                               args=['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
        failures = []
        try:
            watch(b, failures)
            product(b, failures)
        finally:
            b.close()
        assert not failures, failures
