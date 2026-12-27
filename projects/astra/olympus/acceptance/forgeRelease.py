"""WO-047-02. Test-only clock and disposable origins. No production save writes."""
from flowRelease import isolated, SHELL, WALK, html
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, shutil, subprocess, sys

def drive(p, button='', steps=3):
    p.evaluate("""async ([id,n])=>{
      if(id)document.getElementById('hf'+id).click()
      while(n-->0){
        checkShip.tick()
        // Production holds the cutter while the journal is in flight.
        // Never count a busy event-loop turn as a machining step.
        const deadline=performance.now()+15000
        while(checkShip.saving()){
          if(performance.now()>deadline)throw Error('forge save timeout')
          await new Promise(r=>setTimeout(r,0))
        }
      }
    }""",[button,steps])
    p.wait_for_function('!checkShip.saving()')
    return p.evaluate('checkShip.forge()')

def physical(b,errors):
    # V5 source receipt built through the same capture/assay/issue as oreRelease.
    origin=subprocess.check_output(['node','--input-type=module','-e',"""
      import {sample,capture,assay,insert,issue} from './oreLedger.js'
      import {encode,initial} from './water.js'
      const s=initial(),b=sample('ORE-QA-047','HR-01')
      capture(s,b);insert(s,assay(b));issue(s,'metal');process.stdout.write(encode(s))
    """],cwd=Path(__file__).resolve().parents[1],text=True)
    p=isolated(b,SHELL,'aboard',errors)
    p.evaluate("s=>localStorage.setItem('olympus.water.v5',s)",origin)
    p.reload()
    def walk(place):
        if p.is_visible('#hfDesk'):drive(p,'Exit')
        visit=p.evaluate(WALK,place)
        assert not p.is_checked('#allowJump')
        print(place,round(visit['seconds'],2),flush=True)
        if place=='P01-out':
            assert p.evaluate('checkShip.read().eva')
            p.keyboard.press('t')
            drive(p)
        if place=='S01':assert p.evaluate('!checkShip.read().eva')
        if place not in ('forgeDuty','forgeWatch','forgeMill','LC-01'):return
        p.keyboard.press('Shift+g')
        q=drive(p)
        assert p.is_visible('#hfDesk') and q['here']==place,(place,q['here'],errors)
    def sign(stage,n=3):
        q=drive(p)
        print('sign',q['k'],q['t'],q['here'],q['notice'],q['j'] and q['j']['hold'],flush=True)
        assert q['k']==stage and not q['demo'] and not p.is_disabled('#hfRun'),(q['block'],q['notice'],q['stock'])
        assert drive(p,'Run')['k']==stage
        q=drive(p,'Run',n)
        for _ in range(12):
            if n<100 or not q['run'] or q['j']['hold']:break
            q=drive(p,steps=55)
        return q
    for place in 'room1 P01-out S01 forgeDuty'.split():walk(place)
    assert sign('alert',325)['advice']=='隔离后复核'
    assert sign('zero')['k']=='issue'
    walk('LC-01')
    assert sign('issue')['walked']
    walk('forgeMill')
    assert sign('deliver',8)['run']
    walk('forgeDuty')
    drive(p,steps=250)
    assert p.is_disabled('#hfRun')
    walk('forgeMill')
    assert sign('release',245)['k']=='watch'
    walk('forgeWatch')
    assert sign('watch',324)['k']=='torque'
    assert sign('torque',245)['k']=='reset'
    assert sign('reset',325)['k']=='receipt'
    walk('forgeMill')
    q=sign('receipt')
    assert q['k']=='done' and q['stock']==dict(source=122,left=106,draw=16,blank=0,raw=0,slag=1,chips=3,cover=12,old=12,balance=0)
    walk('room1')
    p.reload()
    assert drive(p)['k']=='done'
    assert p.evaluate("localStorage.getItem('olympus.water.v5')")==origin
    v6=json.loads(p.evaluate("localStorage.getItem('olympus.water.v6')"))
    assert v6['ore']==json.loads(origin)['ore'] and v6['forge']['step']==15 and not errors,errors
    print('PASS EVA · V5 → V6 · walk · away · old part · reload',q['evidence'],q['stock'])
    p.close()

def drill(b,errors):
    p=isolated(b,SHELL,'forgeDrill',errors)
    q=drive(p,'Run',1840)
    assert q['k']=='done' and q['demo'] and q['stock']['balance']==0,(q['k'],q['notice'])
    drive(p,'Reset')
    drive(p,'Fault1')
    q=drive(p,'Run',360)
    assert q['advice']=='先查上游' and not q['auto'] and q['stock']['draw']==0
    drive(p,'Reset')
    drive(p,'Run',75)
    q=drive(p,'Fault3',75)
    assert q['j']['hold']=='power'
    drive(p,'Fault8')
    assert not drive(p,'Check',65)['ready']
    assert drive(p,steps=23)['ready']
    assert drive(p,'Go',15)['t']>q['t']
    assert not p.evaluate("localStorage.getItem('olympus.water.v6')") and not errors,errors
    print('PASS drill · upstream veto · power · timed check · no writes')
    p.close()

def product(b,errors):
    for small in [False, True]:
        p=isolated(b,html.read_bytes(),'forgeDrill',errors,small)
        assert p.evaluate("!window.checkShip && hfDesk.scrollWidth<=innerWidth && !!view.getContext('webgl2')")
        p.locator('#hfRun').click()
        p.locator('#hfTrainer summary').click()
        p.locator('#hfFault3').click()
        p.wait_for_function("hfState.innerText.includes('失电')")
        p.locator('#hfFault8').click()
        assert p.locator('#hfGo').is_disabled()
        p.keyboard.press('F2');p.keyboard.press('F2')
        p.locator('#hfExit').click()
        assert not p.is_visible('#hfDesk') and not errors,errors
        assert not p.evaluate("localStorage.getItem('olympus.water.v6')")
        p.close()
    print('PASS product WebGL2 · 1350/390 · stop · F2 · no V6 writes')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
          args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        for case in [physical,drill,product]:
            if len(sys.argv)<3 or case.__name__ in sys.argv[2:]:case(b,[])
        b.close()
