"""04 · native joint chain, outside the clinical panel, and stock page controls."""
from passageChecks import admit, start, fit, verify, btn, fold

def physical(b,errors):
    p=start(b,errors)
    admit(p)
    ev=p.evaluate
    ev('checkShip.medWatch(6200)')
    assert ev('checkShip.medStep("reserve",true)')
    ev('document.getElementById("psOn").click()')
    assert p.is_visible('#psDesk')
    def until(test,n=5000):
        assert ev("""n=>{const a=checkShip,{m}=a.medLift()
        for(let j=0;j<n;j++){
          const r=m.run,e=r?.step(),q=r?.pose()
          if("""+test+""")return true
          a.medWatch(1)
        }
        return false}""",n),ev('checkShip.med()')
    until('e?.kind==="ride"&&e.index===3&&q.z>32')
    assert ev('checkShip.medLift().m.front04.cabin.s.leaf===0')
    ev('document.getElementById("spin").click();checkShip.medWatch(2)')
    x=ev('checkShip.medLift().m.run.pose().z')
    assert ev('checkShip.med().run.stopped&&!checkShip.medStep("resume")')
    ev('document.getElementById("spin").click();checkShip.medWatch(8)')
    assert ev('checkShip.medLift().m.run.pose().z')==x and ev('checkShip.medStep("resume")')
    until('e?.door==="B"&&Math.abs(q.s04-52.4)<.11')
    ev('checkShip.medLift().m.w.proof=false;checkShip.medWatch(8)')
    w=ev('checkShip.med().w')
    assert w['B']==1 and not w['A'] and w['occupied04']=='B'
    assert not ev('checkShip.medStep("rescue")||checkShip.medStep("resume")')
    ev('checkShip.medLift().m.w.proof=true;checkShip.medWatch(8)')
    assert ev('checkShip.medStep("ack") && checkShip.med().run.stopped && checkShip.medStep("resume")')
    ev('document.getElementById("psClose").click()')
    until('m.q.phase==="bed"')
    assert not ev('checkShip.medStep("match","G06")')
    ev('checkShip.medWatch(20)')
    receipt=ev('checkShip.medLift().m.front04.s.last')
    assert receipt['proof'] and receipt['doors']=='AB' and abs(receipt['z']-95.64)<1e-6, receipt
    assert ev('checkShip.medStep("match","G06")&&checkShip.medStep("send")&&checkShip.medStep("accept")&&!checkShip.medStep("accept")')
    ev('checkShip.medWatch(350)')
    assert ev('checkShip.med().q.used===1 && checkShip.med().q.kits===3 && !checkShip.med().run')
    assert not p.is_checked('#allowJump')
    print('PASS 06 → R01 → AS-R → AS-I, same car, drive stop, B threshold, original lock, single acceptance',flush=True)
    p.close()

def product(b,errors):
    p=start(b,errors,'04pin')
    fold(p)
    assert p.inner_text('#psBadge').startswith('独立')
    assert '保护' in p.inner_text('#psPhase')
    btn(p,'resume','pa')
    assert '保护' in p.inner_text('#psPhase')
    btn(p,'restore','pa')
    btn(p,'ack','pa')
    assert '保护' in p.inner_text('#psPhase')
    btn(p,'resume','pa')
    assert '保护' not in p.inner_text('#psPhase')
    fit(p)
    for k in ['sync','yield','gate','air','loss','back','room','bed']:
        btn(p,k)
        assert p.locator('[data-pm="'+k+'"]').get_attribute('aria-pressed')=='true'
        if k=='room':
            assert '85 mm' in p.inner_text('#psMetric')
            p.set_viewport_size(dict(width=390,height=844))
            fit(p)
        if k=='bed':
            assert '240 mm' in p.inner_text('#psMetric')
            btn(p,'top','pv')
    fold(p)
    p.keyboard.press('F2')
    assert p.is_hidden('#psPanel')
    p.keyboard.press('Escape')
    assert p.is_visible('#psPanel')
    btn(p,'live')
    assert '待命' in p.inner_text('#psPhase')
    fit(p)
    p.keyboard.press('Escape')
    assert p.is_hidden('#psDesk')
    p.keyboard.press('Shift+Y')
    assert p.is_visible('#psDesk')
    assert not p.evaluate('Object.keys(localStorage).some(k=>k.includes("gaia"))')
    print('PASS stock 04 nine scenarios, pause and manual restart, desktop, mobile, F2/Escape, isolated from live',flush=True)
    p.close()

if __name__=='__main__':
    verify(physical,product)
