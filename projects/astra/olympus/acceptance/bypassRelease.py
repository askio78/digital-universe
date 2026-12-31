"""05. Run real orders at original posts with the desk closed. Check the shipped HTML separately."""
from pathlib import Path
import os
import shutil
import sys

from walk import SHELL, VERSION, sync_playwright

page_file = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[4] / 'assets/olympus/index.html'


def deck(browser, errors, product=False):
    page = browser.new_page(viewport={'width': 1392, 'height': 866})
    page.set_default_timeout(210000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    body = page_file.read_bytes() if product else SHELL
    page.route('**/*', lambda r: r.fulfill(body=body, content_type='text/html')
               if r.request.resource_type == 'document' else r.abort())
    page.goto('https://olympus.invalid/#' + ('bypass05fault' if product else 'aboard'))
    return page


def voyage(browser, errors, mode):
    p = deck(browser, errors)
    ev = p.evaluate
    ev('checkShip.tick();document.querySelector("#bpOn").click()')
    assert p.is_visible('#bpDesk')
    if mode != 'normal':
        ev('document.querySelector("#bpAx").click()')
        assert '再按' in p.inner_text('#bpMsg')
        ev('document.querySelector("#bpAx").click()')
    if mode == 'dual':
        ev('document.querySelector("#bpG").click()')
    if mode == 'front':
        ev('document.querySelector("#bpFront").click()')
    ev('document.querySelector("#bpDispatch").click();document.querySelector("#bpClose").click()')
    assert p.is_hidden('#bpDesk') and not p.is_checked('#allowJump')
    q = ev('checkShip.bypass()')
    assert q['length'] == {'normal': 216, 'fault': 259, 'front': 395, 'dual': 18.53}[mode], q
    start = ev('checkShip.read().xyz')
    assert not ev('checkShip.bypass("dispatch")')
    if mode == 'dual':
        assert q['locked'] and len(q['team']) == 1 and q['team'][0][0] == 'G04'
        ev('checkShip.medWatch(600)')
        state = ev('checkShip.bypass()')
        assert state['phase'] == 'hold' and not state['arrived'] and state['load'] == 12
        assert not ev('checkShip.bypass("receive")')
        assert ev('checkShip.bypass("lock",false)')
        ev('checkShip.medWatch(20)')
        assert ev('checkShip.bypass().phase') == 'hold'
        assert ev('checkShip.bypass("receive")')
        assert ev('checkShip.bypass().phase') == 'idle' and not ev('checkShip.bypass().arrived')
    else:
        assert sorted(a[3] for a in q['team']) == ['dc1', 'forgeDuty']
        result = ev("""()=>{
          const c=checkShip,log=[],gates=new Set(),jobs=new Set()
          let paused=false,prev=c.bypass(),hatch=false
          const snapshot=s=>JSON.stringify([s.cart,s.door,s.hatch,s.metres,s.team.map(t=>t.slice(0,4))])
          for(let i=0;i<3900;i++){
           c.medWatch(1)
           const s=c.bypass()
           if(s.stop)throw Error(s.stop)
           s.door.forEach((v,k)=>{
            if(v&&s.door[k^1])throw Error("two doors")
            if(v===1)gates.add(k)
           })
           if(s.hatch[0]===1)hatch=true
           if(Math.hypot(s.cart.x-prev.cart.x,s.cart.z-prev.cart.z)>.113)throw Error("cart jump")
           for(const t of s.team){
            const u=prev.team.find(v=>v[0]===t[0])
            if(!u||Math.hypot(t[1]-u[1],t[2]-u[2])>.331)throw Error("crew jump")
            if(s.length>216&&t[1]>341&&t[1]<359&&t[2]>-16)throw Error("AX")
           }
           jobs.add(s.phase)
           if(prev.phase!==s.phase)log.push([s.phase,s.clock.toFixed(2)])
           if(s.phase==='pass'&&!paused&&s.cart.z< -4&&s.cart.v>.4&&s.door.some(v=>v===1)){
            if(c.bypass("lock",true))throw Error("sealed occupied bay")
            c.bypass("signal",false)
            const a=c.bypass()
            if(!a.stop||a.cart.v!==0||c.bypass("resume"))throw Error("failed hold")
            c.medWatch(24)
            c.bypass("signal",true)
            c.medWatch(12)
            if(snapshot(a)!==snapshot(c.bypass()))throw Error("drift")
            if(!c.bypass("resume"))throw Error("restart")
            c.medWatch(1)
            if(c.bypass().cart.v>.276)throw Error("stale speed")
            paused=true
           }
           prev=c.bypass()
           if(s.phase==='done')return [log,s,paused,[...gates].sort(),hatch,[...jobs]]
          }
          throw Error(JSON.stringify(c.bypass()))
        }""")
        log, state, paused, gates, hatch, jobs = result
        assert hatch and state['arrived'] and not state['team'] and not state['load']
        assert state['delivery'] == paused == (mode != 'normal')
        assert state['cart']['x'] == 391.8 and state['cart']['v'] == 0
        assert 'out' in jobs and ('return' in jobs) == paused
        if paused:
            assert set(gates) == (set(range(6)) if mode == 'front' else {0, 1, 4, 5})
        print('timeline', mode, log, gates, flush=True)
    assert ev('checkShip.read().xyz') == start and not errors, errors
    print('PASS actual watch', mode, state['phase'], state['clock'], flush=True)
    p.close()


def product(browser, errors):
    p = deck(browser, errors, True)
    assert VERSION in p.title() and not p.evaluate('!!window.checkShip')
    ev = p.evaluate
    for key, length in [('normal', '216 m'), ('front', '395 m'), ('dual', '待援'), ('fault', '259 m')]:
        p.locator('#bpModes [data-mode="' + key + '"]').click()
        assert p.inner_text('#bpMetric') == length
        if key == 'dual':
            p.locator('#bpNext').click()
            assert '未抵达' in p.inner_text('#bpPhase')
    p.locator('#bpNext').click()
    assert '反向放车' in p.inner_text('#bpPhase')
    p.locator('#bpStop').click()
    assert '人工停车' in p.inner_text('#bpPhase')
    p.locator('#bpResume').click()
    assert '反向放车' in p.inner_text('#bpPhase')
    p.locator('#bpModes [data-mode="live"]').click()
    assert '待命' in p.inner_text('#bpPhase') and 'AX 可用' in p.inner_text('#bpLock')
    assert '216 m' == p.inner_text('#bpMetric')
    for width, height in [(1392, 866), (390, 844)]:
        p.set_viewport_size({'width': width, 'height': height})
        p.locator('[data-cam="gate"]').click()
        assert ev('document.documentElement.scrollWidth<=innerWidth')
        p.keyboard.press('F2')
        assert p.is_visible('#bpShow')
        p.keyboard.press('F2')
        assert p.is_visible('#bpPanel')
        print('PASS product', width, height, flush=True)
    p.keyboard.press('Escape')
    assert p.is_hidden('#bpDesk') and not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
                               args=['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
        failures = []
        try:
            for mode in ['fault', 'normal', 'dual', 'front']:
                voyage(b, failures, mode)
            product(b, failures)
        finally:
            b.close()
        assert not failures, failures
