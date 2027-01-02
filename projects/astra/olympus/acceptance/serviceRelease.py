"""PM-01 and P3. Press real controls in an isolated instance with a single watch."""
from passageChecks import start, admit, btn, fit, verify
from walk import WALK, EVACUATE


def solo(b,errors):
    p=start(b,errors)
    print('PM',p.evaluate(WALK,'engine'))
    assert p.is_visible('#permit12')
    print('P3',p.evaluate(WALK,'P3'))
    assert p.evaluate("checkShip.stock().service.s.order.atEnd")
    for n in range(3):
        assert p.is_visible('#inspect')
        p.evaluate("inspect.click();checkShip.tick()")
    assert p.evaluate("checkShip.stock().service.s.order.checks")==[1,2,3]
    assert p.is_disabled('#ignite')
    print('exit',p.evaluate(WALK,'engine'))
    p.evaluate('for(let i=0;i<24;i++)checkShip.tick()')
    assert p.evaluate("checkShip.stock().service.accounted()")
    assert p.is_disabled('#ignite')
    assert p.evaluate("checkShip.stock().service.act('person')&&checkShip.stock().service.act('clear')")
    p.evaluate("checkShip.tick()")
    assert p.is_enabled('#ignite') and p.evaluate("checkShip.energy().motor")=='待机'
    print('PASS P3 · 3 checks and manual clearance')
    p.close()



def bypass(b,errors):
    p=start(b,errors)
    print('05 approach',p.evaluate(WALK,'engine'))
    result=p.evaluate("""()=>{
     const c=checkShip,d=c.stock(),m=d.service,g=d.pressure
     const test=(b,msg)=>{if(!b)throw Error(msg+' '+JSON.stringify([d.position(),m.s.issue,c.bypass(),g.s.id,g.state()?.phase]))}
     bpOn.click();bpAx.click();bpAx.click();bpDispatch.click();bpClose.click()
     test(c.bypass().length===259&&g.s.id==='AX','05 emergency route')
     test(!m.act('solo')&&!m.s.gate&&!m.active(),'no overlap')
     d.motor.toggle(false)
     test(d.motor.s.phase==='待机','05 ignition')
     for(let k=0;k<850&&c.bypass().metres<257.70;k++)c.medWatch(4)
     const before=c.bypass().metres
     c.medWatch(36)
     test(before>257&&before===c.bypass().metres&&!c.bypass().arrived&&!m.active(),'captain blocking handoff')
     return before
    }""")
    print('05 yield from',result,p.evaluate("""()=>{
     const c=checkShip,start=c.read().clock
     psOn.click();psSite.value='12';psSite.dispatchEvent(new Event('change'))
     document.querySelector('[data-pl="pmwait"]').click()
     for(let j=0;j<25;j++){
      const [x,,z]=c.read().xyz
      c.tick()
      const [a,,b]=c.read().xyz
      if(Math.hypot(a-x,b-z)>.45001)throw Error('discontinuous turnout')
      if(!c.read().active){
       if(Math.hypot(a-522.68,b-8.47)>.016)throw Error(JSON.stringify(c.read()))
       return [a,b,c.read().clock-start]
      }
     }
     throw Error('turnout')
    }"""))
    assert p.evaluate("""()=>{
     const q=checkShip,d=q.stock()
     q.medWatch(36)
     const h=q.bypass()
     if(!h.arrived||h.delivery||d.service.active()||h.team.length!==2||!h.team.every(a=>a[1]===524&&a[2]===(a[0]==='G02'?11:8)))throw Error('two destinations')
     for(let i=0;i<940&&q.bypass().phase!=='done';i++)q.medWatch(4)
     q.medWatch(96)
     if(q.bypass().phase!=='done')throw Error(JSON.stringify([q.bypass(),d.position(),d.crew.list.map(a=>d.crew.location(a)).filter(c=>c.x>518)]))
     return !d.service.active()&&!d.service.s.gate
    }""")
    print('05 clear to PM',p.evaluate(WALK,'engine'))
    result=p.evaluate("""()=>{
     const c=checkShip,d=c.stock(),m=d.service,g=d.pressure
     const test=(b,msg)=>{if(!b)throw Error(msg+' '+JSON.stringify([d.position(),m.s.issue,c.bypass(),g.s.id,g.state()?.phase]))}
     const v=c.bypass()
     test(v.phase==='done'&&v.delivery&&v.arrived&&!v.team.length&&!m.act('solo'),'distinct clearance')
     test(g.repair(d.position()),'repair AX')
     c.medWatch(350)
     test(g.unseal(d.position()),'manual reopen AX')
     c.medWatch(28)
     test(!g.s.id&&!m.active()&&!m.s.gate&&m.operator(),'cold')
     test(m.act('solo')&&!c.bypass('dispatch'),'order after release')
     test(!m.act('clear')&&m.act('withdraw'),'no early release')
     c.tick()
     test(m.act('person')&&m.act('clear')&&!m.inhibit(),'abort receipt')
     return [v.length,v.clock,v.arrived,g.s.id,m.s.records.length]
    }""")
    print('PASS 05 / 12 · AX, no implied clearance, separate order',result)
    p.close()


def equipped(b,errors):
    p=start(b,errors)
    admit(p)
    print('crew PM',p.evaluate(WALK,'engine'))
    first=p.evaluate("""()=>{
     const c=checkShip,d=c.stock(),m=d.service
     psOn.click();psSite.value='12';psSite.dispatchEvent(new Event('change'))
     document.querySelector('[data-pa="join"]').click()
     if(m.s.order?.core!=='MYR-13')throw Error(m.s.issue)
     if(m.unit().job!==-12||m.unit().charge||!d.stock.free()||d.stock.unit()!==m.unit()||
      c.medStep('dispatch06')||c.medStep('dispatch07')||c.bypass('dispatch'))throw Error('unit authority')
     const v=m.unit().wh
     c.tick();psClose.click()
     return v
    }""")
    print('crew P3',p.evaluate(WALK,'P3'))
    drop=p.evaluate("""()=>{
     const c=checkShip,d=c.stock(),m=d.service,r=m.s.order
     const test=(b,k)=>{if(!b)throw Error(k+' '+JSON.stringify([r,d.position(),m.s.issue]))}
     for(let k=0;k<3;k++){inspect.click();c.tick()}
     test(r.atEnd&&r.checks.length===3&&r.car<608,'wait for cart')
     permit12.click()
     for(let k=0;k<560&&r.car<608.80;k++)c.tick()
     test(r.car===608.80&&r.speed===0&&psSite.value==='12','onsite')
     for(let k=0;k<3;k++)c.tick()
     document.querySelector('[data-pa="out"]').click()
     test(m.watts()===75,'clamp motor')
     for(let k=0;k<25;k++)c.tick()
     test(r.dropped&&m.toolX(r)===609.68&&!m.watts(),'tool retained')
     document.querySelector('[data-pa="withdraw"]').click();psClose.click()
     test(r.withdraw&&r.dropped,'empty return')
     return [r.car,m.toolX(r),m.unit().wh]
    }""")
    assert first>drop[2]
    print('crew exit',p.evaluate(WALK,'engine'))
    proof=p.evaluate("""()=>{
     const c=checkShip,d=c.stock(),m=d.service,r=m.s.order,unit=m.unit()
     const test=(b,k)=>{if(!b)throw Error(k+' '+JSON.stringify([r,d.position(),m.s.issue,m.s.alarm,psPhase.textContent]))}
     const btn=k=>{const e=document.querySelector('[data-pa="'+k+'"]');test(e,'missing '+k);e.click()}
     test(r.withdraw&&!m.accounted()&&ignite.disabled&&!m.act('robot'),'in transit')
     c.medWatch(216);c.tick()
     test(m.accounted()&&r.dropped&&!m.act('clear'),'gate closed but missing')
     permit12.click();btn('person');btn('robot');btn('tool');btn('clear')
     d.motor.toggle(false)
     test(r.count.person&&r.count.robot&&!r.count.tool&&m.active()&&d.motor.s.phase==='待机','receipt guard')
     btn('recover')
     test(!r.count.robot&&r.recover,'new trip')
     c.medWatch(50);d.grid.trip();c.tick()
     const stop=r.car
     test(!r.speed&&stop>526&&m.s.alarm&&!m.act('check')&&ignite.disabled,'no drift')
     test(d.grid.start(),'black start')
     c.medWatch(80);c.tick();c.tick()
     test(r.car===stop&&r.recover&&r.dropped&&!m.problem()&&m.s.alarm,'manual only')
     btn('check');c.medWatch(600);c.tick();c.tick()
     test(!r.recover&&!r.dropped&&r.trips===1&&m.accounted()&&m.toolX(r)===525.56,'return original vehicle')
     btn('tool');btn('clear');test(m.active(),'unsigned carrier')
     btn('robot');btn('clear');psClose.click();c.tick()
     test(!m.inhibit()&&unit.job===0&&m.s.records.length===1&&!ignite.disabled&&d.motor.s.phase==='待机','standby')
     return [m.s.records[0],stop,unit.wh]
    }""")
    assert proof[0]['consumedWh']>3.9
    assert not p.is_checked('#allowJump')
    print('PASS MYR-13 shared, real clamp, lost tool + black start',first,drop,proof)
    p.close()


def pressure(b,errors):
    p=start(b,errors)
    print('alarm',p.evaluate(WALK,'P3'))
    assert p.evaluate("checkShip.isolate('PM')")
    assert p.evaluate("""()=>{
     const q=checkShip
     for(let j=0;j<15;j++){
      q.tick()
      const {a,b}=q.transit().locks[0]
      if(!a&&!b)return true
     }
     return false
    }""")
    assert not p.evaluate('checkShip.evac()')
    rescue=p.evaluate(EVACUATE,'PM')
    assert rescue['arrival']=='dc2',rescue
    assert p.evaluate("""()=>{
     const d=checkShip.stock(),m=d.service
     d.motor.toggle(false)
     return !!m.s.alarm&&m.s.order.back&&m.inhibit()&&!m.act('clear')&&d.motor.s.phase==='待机'
    }""")
    print('PASS P3 fire / walk out under interlock',rescue)
    p.close()


def windows(b,errors):
    p=start(b,errors,'12loss')
    assert '作业停止' in p.inner_text('#psPhase')
    def run(n):
        p.evaluate('n=>{for(let j=0;j<n;j++)psNext.click()}',n)
    def press(k):
        btn(p,k,'pa')
    def sealed():
        assert '逐项清点' in p.inner_text('#psPhase')
        press('person');press('tool');press('clear')
        assert '2 / 3' in p.inner_text('#psPct')
        press('robot');press('clear')
        assert '清场记录已签' in p.inner_text('#psPhase')
        assert '待机' in p.inner_text('#psMetric')
    press('power');run(14)
    assert '待原位复核' in p.inner_text('#psPhase')
    press('check');run(58);sealed()
    btn(p,'hot')
    assert '禁入' in p.inner_text('#psPhase')
    press('cool');run(60)
    assert '等待入口登记' in p.inner_text('#psPhase')
    press('join');run(90);sealed()
    btn(p,'tool')
    assert '工具未回' in p.inner_text('#psPhase')
    press('clear')
    assert '闭锁' in p.inner_text('#psMetric')
    press('recover');run(90)
    assert '1 / 3' in p.inner_text('#psPct')
    press('robot');press('tool');press('clear')
    assert '清场记录已签' in p.inner_text('#psPhase')
    for k in ('gate','tool','P3','all','top','follow'):
        btn(p,k,'pv')
    p.set_viewport_size(dict(width=390,height=844))
    for k in ['live','in','loss','back','tool','hot','clear']:
        btn(p,k)
        fit(p)
        assert p.inner_text('#psTitle').startswith('12')
    assert '不写航次' in p.inner_text('#psBadge') and p.evaluate('localStorage.length')==0
    p.close()
    print('PASS 12 stock · 7 modes, 6 views, cold authorization, manual recovery, separate receipts, mobile')


if __name__=='__main__':verify(solo,bypass,equipped,pressure,windows)
