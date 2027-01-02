"""Both EVA crossings on board, local authorization and fail closed at X161."""
from passageChecks import start, fit, verify, btn
from walk import WALK
def onboard(b,errors):
    p=start(b,errors)
    p.set_default_timeout(145000)
    ev=p.evaluate
    for side in ('P','S'):
        other='S' if side=='P' else 'P'
        print('PASS outward',ev(WALK,side+'01-out'),flush=True)
        assert ev('checkShip.read().eva')
        snap=ev("""()=>{
         const q=checkShip,{lock:l,pressure:d}=q.eva03()
         const t=l.s.ticket
         if(!t||!t.out||l.action()||!l.exposed()||d.refill())throw Error('missing EVA interlock')
         return [l.bank.report(),d.balance(),l.s.receipts.length]
        }""")
        assert abs(snap[1])<1e-6 and snap[0]['reserve']>0
        print('PASS inward',ev(WALK,other+'01'),flush=True)
        trace=ev("""()=>{
         const q=checkShip,{lock:l,pressure:d}=q.eva03()
         for(let i=0;i<60&&l.busy();i++)q.tick()
         if(l.busy()||l.s.flight||l.s.armed||l.exposed()||l.s.pressure!==101)throw Error(JSON.stringify(l.status()))
         return [l.s.receipts,d.balance(),l.bank.report()]
        }""")
        assert abs(trace[1])<1e-6 and trace[2]['reserve']<1e-6
        assert len(trace[0])==snap[2]+1
        receipt=trace[0][-1]
        assert receipt['from']==(1 if side=='P' else -1) and receipt['to']==-receipt['from']
        assert receipt['time']>receipt['approved']>receipt['in']>receipt['out']
        print('PASS receipt',receipt,flush=True)
    print('PASS fault sortie',ev(WALK,'P01-out'),flush=True)
    trace=ev("""()=>{
     const q=checkShip,{lock:l,pressure:d,grid}=q.eva03(),c=l.chambers[-1]
     const ok=(v,m)=>{if(!v)throw Error(m+' '+JSON.stringify(l.status()))}
     grid.trip()
     destination.click()
     home.click()
     for(let i=0;i<600&&l.outside();i++)q.tick()
     ok(!grid.main()&&l.s.side===-1&&!l.outside()&&c.outer===1,'emergency ingress')
     cycle.click()
     c.pump=false
     for(let j=0;j<60;j++)q.tick()
     const initial=l.bank.report().suit
     ok(c.mode==='hold'&&!c.inner&&!c.outer&&c.pressure===0,'held')
     c.pump=true
     for(let j=0;j<100;j++)q.tick()
     ok(c.mode==='hold'&&initial-l.bank.report().suit>9.9,'unconfirmed recovery')
     cycle.click()
     for(let j=0;j<60;j++)q.tick()
     ok(c.mode==='verify'&&!c.inner&&!c.outer&&c.pressure===101,'pressure confirmation')
     c.proof=false
     cycle.click();q.tick()
     ok(!c.inner&&!c.outer&&c.mode==='hold','proof before door')
     c.proof=true
     cycle.click()
     for(let j=0;j<25;j++)q.tick()
     cycle.click()
     for(let j=0;j<20;j++)q.tick()
     ok(c.inner===1&&!c.outer,'manual recheck')
     return {air:d.balance(),grid:grid.balance(),current:l.bank.report()}
    }""")
    assert abs(trace['air'])<1e-6 and not trace['current']['main'] and trace['current']['online']
    print('PASS UPS, pump, oxygen, sensor and human safety',trace,flush=True)
    print('PASS back to axes',ev(WALK,'ax100'),flush=True)
    assert ev('checkShip.eva03().lock.s.receipts.length===3&&!allowJump.checked')
    p.close()

def product(b,errors):
    p=start(b,errors,'03loss')
    def step(t):
        p.evaluate('n=>{for(let i=0;i<n;i++)psNext.click()}',t)
    step(14)
    fit(p)
    assert '闸内保护' in p.inner_text('#psPhase')
    btn(p,'check','pa')
    assert '阻止' in p.inner_text('#psFeedback')
    btn(p,'repair','pa')
    step(8)
    assert '闸内保护' in p.inner_text('#psPhase')
    btn(p,'check','pa')
    step(7)
    assert '验压待确认' in p.inner_text('#psPhase')
    assert '0% / 0%' in p.inner_text('#psRows')
    btn(p,'check','pa')
    step(9)
    assert '回舰 1 人' in p.inner_text('#psPhase')
    for k in ('port','starboard','top','suit','all','follow'):
        btn(p,k,'pv')
    btn(p,'turn')
    assert '39.00 m' in p.inner_text('#psMetric')
    r=p.locator('#psStage').bounding_box()
    x,y=r['x']+r['width']/2,r['y']+r['height']/2
    p.mouse.move(x,y)
    p.mouse.down()
    p.mouse.move(x+60,y+20,steps=3)
    p.mouse.up()
    p.mouse.wheel(0,-150)
    p.set_viewport_size(dict(width=390,height=844))
    for k in ('in','back','clear','sensor','live'):
        btn(p,k)
        fit(p)
    assert '现役' in p.inner_text('#psBadge')
    assert '900 s' in p.inner_text('#psRows') and '0 回舰' in p.inner_text('#psPct')
    btn(p,'P01','pl')
    assert p.is_hidden('#psDesk') and not p.is_checked('#allowJump')
    print('PASS both modes, real-page recovery, unpaid practice and walk link',flush=True)
    p.close()

if __name__=='__main__':verify(onboard,product)
