"""L03 on the installed 24 m arch. The existing berth trial also refits both other heights."""
from passageChecks import start, btn, fit, verify, fold
from walk import WALK


def ship(b, errors):
    p=start(b,errors)
    print(p.evaluate(WALK,'pc-axis'))
    result=p.evaluate("""()=>{
     const q=checkShip,d=q.stock(),m=d.portOps,{gate,s}=m,g=d.grid
     const tick=n=>{for(let k=0;k<n;k++)q.tick()}
     const test=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([s.stop,s.trip?.alarm,s.trip?.distance,psFeedback.textContent,q.read().xyz,courseNote.textContent]))}
     const wait=(done,msg)=>{for(let k=0;k<960;k++){q.tick();if(done())return}test(false,msg)}
     const button=(k,n)=>document.querySelector('[data-'+k+'="'+n+'"]').click()
     const open=()=>{
      psOn.click();psSite.value='10';psSite.dispatchEvent(new Event('change'));tick(2)
      test(!psDesk.hidden&&psBadge.textContent.includes('现役'),'ship')
     }
     const go=i=>{open();button('pl','ship'+i);test(psDesk.hidden,'return')}
     const pos=()=>q.read().xyz.join('/')
     test(m.inside()&&!allowJump.checked,'physical access')
     go(0)
     wait(()=>s.trip?.start==='hall'&&s.trip.distance>22,'arc')
     const a=s.trip
     test(!m.dispatch([0])&&a.alarm&&!m.sim.queue.length,'prevent departure')
     wait(()=>!a.brake,'brake')
     const hold=pos(),now=q.read().clock
     open();button('pm','port');tick(240)
     test(hold===pos()&&!q.read().active&&q.read().clock-now>23,'held off-watch')
     test(!m.dispatch([1])&&!m.refit(18),'no parallel launch')
     button('pm','live');button('pa','rescue')
     test(a.retreat&&!m.dispatch([2]),'signed recovery')
     psClose.click();wait(()=>!s.trip,'arc home');tick(5)
     test(m.aboard()==='hall'&&!q.read().visited.includes('ship0'),'no arrival credit')
     go(1)
     wait(()=>s.trip?.end==='ship1'&&s.trip.distance>6.6,'board')
     const t=s.trip
     test(t.car===1&&g.isolate('port'),'isolate port')
     wait(()=>t.alarm&&!t.brake,'stop')
     const at=pos()
     test(g.isolate('port')&&g.powered('crew'),'restore')
     tick(98)
     test(s.trip===t&&t.alarm&&pos()===at&&m.carAt(1).open===0&&!q.read().active,'no restart')
     const r=Array.from(pcTravel.children).find(k=>!k.hidden&&k.textContent.includes('复核接回'))
     test(r&&!r.disabled&&!pcTravel.hidden,'local rescue')
     r.click();wait(()=>!s.trip,'dock home')
     test(m.aboard()==='dock1'&&s.stop==='port'&&!q.read().visited.includes('ship1'),'same lift')
     return {axis:hold,side:at,records:gate.records.map(q=>q.event)}
    }""")
    print('PASS actual reservation, cut-out, off-watch, power and original vehicles',result)
    for n in ('ship1','ship0','ship2'):
        print(p.evaluate(WALK,n))
        assert p.evaluate("""id=>{
         const q=checkShip,m=q.stock().portOps
         return m.s.stop===id&&!m.dispatch([+id.at(-1)])&&!m.dispatch([0,1,2])&&
                m.gate.records[0].event==='接收舱交人'&&m.gate.records[0].i===+id.at(-1)
        }""",n)
    for n in ('check0','check1'):
        print(p.evaluate(WALK,n))
        assert p.evaluate('checkShip.stock().portOps.inspect()')
    assert p.evaluate('checkShip.stock().portOps.s.checks.every(Boolean)')
    print(p.evaluate(WALK,'ax100'))
    assert p.evaluate("""()=>{
     const m=checkShip.stock().portOps
     return m.available()&&m.gate.records.filter(q=>q.event==='接收舱交人').length===3
    }""")
    print('PASS three installed receivers, both supports and return to L01')
    p.close()


def central(b, errors):
    p=start(b,errors)
    print(p.evaluate(WALK,'ship0'))
    # C1 isolates the lounge outside the still sealed through-car.
    assert p.evaluate("""()=>{
     const q=checkShip
     if(!q.isolate('C1'))return false
     for(let i=0;i<48;i++)q.tick()
     return !q.read().active&&!q.stock().portOps.gate.leave(0)
    }""")
    print('C1 isolated outside',p.evaluate(WALK,'dc1'))
    assert not p.evaluate('checkShip.stock().portOps.inside()')
    p.close()


def native(b,errors):
    p=start(b,errors,'10loss')
    fit(p)
    fold(p)
    press=lambda k:btn(p,k,'pa')
    def step(n):
        p.evaluate("n=>{for(let k=0;k<n;k++)psNext.click()}",n)
    def home():
        step(44)
        assert '返回主轴' in p.inner_text('#psPhase')
    assert '离泊申请' in p.inner_text('#psFeedback')
    assert p.locator('#psSite option').count()==12
    press('rescue');home()
    for k,title in [('in','探索'),('port','登陆'),('star','资源')]:
        btn(p,k);step(43)
        assert title in p.inner_text('#psMetric') and '已到接收舱' in p.inner_text('#psPhase')
        btn(p,'room','pv');press('back');home()
    btn(p,'neck');step(38)
    assert '2 / 2' in p.inner_text('#psMetric')
    btn(p,'power');press('rescue')
    assert '失效' in p.inner_text('#psPhase')
    press('power');step(1)
    assert '等待接应' in p.inner_text('#psPhase')
    press('rescue');home()
    btn(p,'clear');home()
    for rise in (18,30,24):
        press('rise'+str(rise));home()
        assert str(rise)+' m' in p.inner_text('#psPct')
    p.set_viewport_size({'width':390,'height':844})
    btn(p,'live');fit(p)
    for k,target in [('05','bpDesk'),('06','medicalDesk'),('07','medicalDesk'),('08','rfDesk')]:
        p.locator('#psSite').select_option(k)
        p.wait_for_selector('#'+target,state='visible')
        assert p.is_hidden('#psDesk')
        if k in ('05','08'):
            fold(p,target[:2])
        p.keyboard.press('Escape')
        p.wait_for_selector('#'+target,state='hidden')
        p.keyboard.press('Shift+y');p.wait_for_selector('#psDesk',state='visible')
        assert p.input_value('#psSite')=='10'
    btn(p,'power');fit(p)
    p.keyboard.press('F2');assert p.is_visible('#psShow')
    p.keyboard.press('Escape');fit(p)
    p.keyboard.press('Escape');assert p.is_hidden('#psDesk')
    assert p.evaluate('localStorage.length===0')
    p.close()
    print('PASS installed 10 native, desktop, 390 px, 05–08 desk links, separate exercise and no writes')


def touchscreen(b,errors):
    p=start(b,errors,'04live',390,touch=True)
    assert p.evaluate('navigator.maxTouchPoints>0')
    for key,prefix in [('04','ps'),('05','bp'),('08','rf')]:
        if prefix!='ps':
            p.locator('#psSite').select_option(key)
            p.wait_for_selector('#'+prefix+'Desk',state='visible')
        fold(p,prefix,touch=True)
        p.locator('#'+prefix+'Close').tap()
        assert p.is_hidden('#'+prefix+'Desk')
        p.keyboard.press('Shift+y')
        p.wait_for_selector('#psDesk',state='visible')
    assert p.evaluate('localStorage.length===0')
    p.close()
    print('PASS 390 px touch, real fold, show and exit on common 04, 05 and 08 consoles')


if __name__=='__main__':
    verify(ship,central,native,touchscreen)
