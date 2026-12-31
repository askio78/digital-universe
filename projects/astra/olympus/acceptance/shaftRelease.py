"""07. Fresh watches, no teleports, both directions and product controls."""
from pathlib import Path
import os
import shutil
import sys

from walk import SHELL, VERSION, WALK, sync_playwright

html = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[4] / 'assets/olympus/index.html'


def page(browser, errors, route='aboard', width=1250):
    p = browser.new_page(viewport={'width': width, 'height': 850})
    p.on('pageerror', lambda e: errors.append(e.stack))
    p.set_default_timeout(180000)
    data = SHELL if route == 'aboard' else html.read_bytes()
    p.route('**/*', lambda r: r.fulfill(body=data, content_type='text/html')
            if r.request.resource_type == 'document' else r.abort())
    p.goto('https://olympus.invalid/#' + route)
    return p


def transfer(browser, errors, reverse):
    p = page(browser, errors)
    ev = p.evaluate
    ev('checkShip.tick();document.getElementById("medOn").click()')
    assert not ev('rev=>checkShip.medStep("dispatch07",rev)', reverse)
    for _ in range(2):
        ev("""document.querySelector('[data-md="admit"]').click()""")
    ev('checkShip.medWatch(6200)')
    assert len(ev('checkShip.gaia().crew')) == 12
    before = ev('checkShip.med().q')
    assert ev('rev=>checkShip.medStep("dispatch07",rev)', reverse), ev('checkShip.med().s.note')
    assert ev('checkShip.med().s.order07.phase') == 'muster'
    ev("""document.querySelector('[data-md="close"]').click()""")
    result = ev("""()=>{
      const q=checkShip, start=q.read().xyz, events=[]
      for(let i=0;i<3600;i++){
        q.medWatch(1)
        const {s,run}=q.med(), gate=q.escape()
        if(gate.doors.every(Boolean)||run?.stopped)throw Error(JSON.stringify(run))
        if(run&&events.at(-1)!==run.cycles)events.push(run.cycles)
        if(s.last07)return [s.last07,events,start,q.read().xyz,gate.doors]
      }
      throw Error(JSON.stringify(q.med().s.order07))
    }""")
    last, events, start, end, doors = result
    assert last['at'] == ('cDown' if reverse else 'ax316')
    assert last['reverse'] == reverse and last['people'] == ['G04', 'G06', 'G07']
    assert last['cycles'] == 3 and events == [0, 1, 2, 3] and doors == [0, 0]
    assert abs(last['metres'] - 28.6) < .001 and start == end
    assert before == ev('checkShip.med().q') and not p.is_checked('#allowJump')
    ev('checkShip.medWatch(20)')
    assert ev('checkShip.med().d.debt.some(t=>t>0)')
    assert not ev('rev=>checkShip.medStep("dispatch07",!rev)', reverse)
    print('PASS off-camera, actual muster, ledger, overtime lock', last, flush=True)
    p.close()


def walk_07(browser, errors):
    p = page(browser, errors)
    ev = p.evaluate
    ev('checkShip.tick()')
    ev(WALK, 'ax316')
    assert ev('checkShip.escape(true,true)')
    for target in ('O2', 'ax316'):
        count = ev('checkShip.escape().passed')
        result = ev(WALK, target)
        assert ev('checkShip.escape().passed') == count + 2
        assert result['maxWalk'] <= .45001 and not p.is_checked('#allowJump')
        print('PASS both shafts, continuous walking', result, flush=True)
    assert ev('checkShip.escape(false)')
    p.close()


def real(browser, errors, width):
    p = page(browser, errors, 'medical07fault', width)
    assert 'V' + VERSION in p.title() and p.evaluate('!window.checkShip')
    def button(key):
        return p.locator('[data-md="' + key + '"]').first
    def tap(key):
        button(key).click()
    def state(key):
        p.wait_for_function('key=>mdState.textContent.includes(key)', arg=key)
        assert p.evaluate('mdPanel.scrollWidth<=mdPanel.clientWidth+1')
    state('制动')
    tap('resume')
    state('制动')
    tap('switch/signal')
    state('制动')
    tap('resume')
    p.wait_for_function('!mdState.textContent.includes("制动")')
    tap('mm07/60')
    state('禁止放行')
    assert '-1.49 mm' in p.inner_text('#mdData')
    tap('mm07/50')
    tap('seek07/turn')
    state('定位回转')
    assert '8.51 mm' in p.inner_text('#mdData')
    tap('run07/back')
    tap('seek07/1')
    assert '主轴 → 短井' in p.inner_text('#mdData') and '1 / 3' in p.inner_text('#mdData')
    tap('run07/dual')
    state('六岗待援')
    tap('live')
    assert '5 人' in p.inner_text('#mdCode')
    assert not p.evaluate('Object.keys(localStorage).some(k=>k.includes("gaia"))')
    print('PASS product', width, 'fault, explicit reset, offset, reverse, call and isolation', flush=True)
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
                                     args=['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'])
        errors = []
        try:
            for reverse in (True, False):
                transfer(browser, errors, reverse)
            walk_07(browser, errors)
            for width in (1440, 390):
                real(browser, errors, width)
            assert not errors, errors
        finally:
            browser.close()
