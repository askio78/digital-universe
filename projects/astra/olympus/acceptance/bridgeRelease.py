"""Bridge dual airlocks and split rail custody on the shipping page."""
from passageChecks import start, fit, verify, btn

def controls(b,errors):
    p=start(b,errors,'01fit')
    assert '380 mm' in p.inner_text('#psMetric')
    fit(p)
    for k in ('gate','top','shaft'):
        btn(p,k,'pv')
    btn(p,'pin')
    for _ in range(19):p.evaluate('psNext.click()')
    assert '门槛占用' in p.inner_text('#psPhase')
    btn(p,'release','pa')
    p.locator('#psSite').select_option('02')
    assert '现役' in p.inner_text('#psBadge')
    btn(p,'clear')
    assert '失证' in p.inner_text('#psPhase')
    assert '1' in p.inner_text('#psRows')
    btn(p,'retry','pa')
    assert '失证' not in p.inner_text('#psPhase')
    for k in ('all','follow','end'):
        btn(p,k,'pv')
    btn(p,'dual')
    for _ in range(6):p.evaluate('psNext.click()')
    btn(p,'retry','pa')
    assert '保持' in p.inner_text('#psFeedback')
    btn(p,'restore','pa')
    assert '失证' in p.inner_text('#psPhase')
    btn(p,'retry','pa')
    assert '失证' not in p.inner_text('#psPhase')
    p.set_viewport_size({'width':390,'height':844})
    for k in ('loss','load','in','live'):
        btn(p,k)
        fit(p)
    p.keyboard.press('Shift+B')
    assert p.is_visible('#psDesk') and p.is_hidden('#flagUI')
    btn(p,'flag','pl')
    assert p.is_hidden('#psDesk') and p.is_visible('#flagUI')
    p.close()
    print('PASS 01/02 installed modes, fault hold, recheck and handover')

def onboard(b,errors):
    p=start(b,errors)
    log=p.evaluate("""()=>{
     const q=checkShip,dc=q.medLift().m.dc,f=dc.flag
     const press=(a,k)=>document.querySelector('[data-'+a+'="'+k+'"]').click()
     const test=(ok,msg)=>{if(!ok)throw Error(msg)}
     psOn.click()
     psSite.value='02';psSite.dispatchEvent(new Event('change'))
     press('pa','call')
     const officer=q.gaia().crew.find(a=>a.order02)
     test(officer&&!officer.order08&&!officer.order05,'real officer')
     press('pa','permit');press('pa','send')
     test(!f.by(1).ticket&&!f.by(1).permit,'remote dispatch')
     press('pa','dismiss');test(!officer.order02,'release')
     test(dc.fail('L01B')&&!f.isolated(),'single failure')
     test(dc.fail('L01')&&f.isolated(),'dual failure')
     test(dc.fixLift('L01B'),'start safety test')
     for(let n=0;n<49;n++)q.tick()
     test(f.isolated(),'early unlock')
     q.tick();q.tick()
     test(!f.isolated()&&dc.failed('L01')&&!dc.failed('L01B'),'independence')
     return [officer.r.id,dc.failed('L01'),dc.failed('L01B')]
    }""")
    assert log[1:]==[True,False]
    print('PASS L01-B, roster and authentic controls', log)
    p.close()

if __name__=='__main__':verify(onboard,controls)
