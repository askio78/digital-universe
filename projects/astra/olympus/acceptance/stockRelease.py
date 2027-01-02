"""Shared supply corridor, real roster, native controls, isolated storage."""
from passageChecks import start, admit, btn, fit, verify
from walk import WALK, EVACUATE


def inspection(b,errors):
    p=start(b,errors)
    p.evaluate("""()=>{
     const f={schema:'olympus/water/1',total:60,ice:12,water:0,loss:0,cargo:0,grey:0,r02:[2,5,7].map(sector=>({sector,id:"Q"+sector,lane:-1,product:150,sent:[0,0,15]})),loops:[0,0,16],recovered:[0,0,0,0,16,0]}
     localStorage.setItem('olympus.water.v1',JSON.stringify(f))
    }""")
    p.reload()
    p.evaluate('checkShip.tick()')
    for k in ('LC-01','B1'):
        print(p.evaluate(WALK,k))
    proof=p.evaluate("""async()=>{
     const q=checkShip,d=q.stock(),w=d.waterRoute,c=d.pipe
     const test=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([psFeedback.textContent,c.snapshot().cause,c.snapshot().m]))}
     const tick=n=>{for(let i=0;i<n;i++)q.tick()}
     const push=k=>document.querySelector('[data-pa="'+k+'"]').click()
     test(c.start('proof'),'proof');tick(124)
     test(c.start('send'),'send');w.sendCross()
     tick(148)
     psOn.click();psSite.value='09';psSite.dispatchEvent(new Event('change'))
     push('hold')
     const held=c.snapshot(),t=held.m.trip.t
     test(held.j.hold&&held.m.trip.inspection,'paired hold')
     await navigator.locks.request('olympus.water.v1',()=>{})
     test(JSON.parse(localStorage.getItem('olympus.water.v3')).bLine.trip.inspection,'held journal')
     tick(165)
     test(c.snapshot().m.trip.t===t&&c.job().t===held.j.t,'no coasting')
     crossStart.click()
     test(c.snapshot().m.trip.paused,'legacy override')
     push('proof');tick(123)
     test(c.snapshot().ready&&c.snapshot().m.trip.inspection,'test still locked')
     psSite.dispatchEvent(new Event('change'));push('start')
     test(!c.job().hold&&c.snapshot().m.trip.paused,'separate acknowledgements')
     push('box');test(!c.snapshot().m.trip.paused,'box release')
     psClose.click();tick(1280)
     await navigator.locks.request('olympus.water.v1',()=>{})
     const {m,b}=c.snapshot()
     test(!c.job()&&!m.trip&&m.loads.length===1&&m.free===8&&m.accepted===4&&m.piped===4&&b.received===3500,'signed')
     return [t,m.accepted,m.piped,b.tails,m.free]
    }""")
    print('PASS original seal and pilot recheck',proof)
    for k in ('C01','Q01','LC-01'):
        print(p.evaluate(WALK,k))
    data=p.evaluate('checkShip.stock().fold.s')
    assert data['count'][0]['visited']==['Q01','B1','C01'],data
    assert not data['who']
    admit(p)
    seen=p.evaluate("""()=>{
     const q=checkShip,d=q.stock(),a=d.crew.list[6]
     const log=()=>[a.id,a.wait,a.job,a.status,a.order09,d.crew.onPost(6),d.position()]
     const l=[log()]
     for(let n=0;n<2040&&!d.crew.onPost(6);n++)q.tick()
     d.boat.walk(0,-1.30,true);l.push(log())
     psOn.click()
     psSite.value='09';psSite.dispatchEvent(new Event('change'))
     document.querySelector('[data-pa="walk"]').click()
     l.push(psFeedback.textContent,log())
     for(let n=0;n<1050&&a.order09;n++)q.tick()
     l.push(log(),d.fold.s.count,d.fold.occupied())
     return l
    }""")
    print(seen)
    assert len(seen[-2])==2 and seen[-2][1]['who']=='G07' and not seen[-1],seen
    p.close()

def windows(b,errors):
    p=start(b,errors,'09loss')
    p.evaluate('for(let n=0;n<8;n++)psNext.click()')
    assert '联检暂停' in p.inner_text('#psPhase')
    btn(p,'proof','pa')
    p.evaluate('for(let n=0;n<14;n++)psNext.click()')
    assert '试压通过' in p.inner_text('#psPhase')
    btn(p,'start','pa')
    assert '待独立复核' in p.inner_text('#psPhase')
    btn(p,'box','pa')
    p.evaluate('for(let n=0;n<140;n++)psNext.click()')
    assert '结清' in p.inner_text('#psPhase')
    assert '4.0 / 3.50 / 0.50' in p.inner_text('#psRows')
    for k in ('gate','steps','all','pipe','top'):
        btn(p,k,'pv')
    p.set_viewport_size({'width':390,'height':844})
    for k in ('live','in','back','box','clear','single'):
        btn(p,k)
        fit(p)
    assert p.evaluate('localStorage.length')==0
    p.close()
    print('PASS native 09, isolated pump / hold / dual release, no writes')
    p=start(b,errors,'11loss')
    assert '原位锁车' in p.inner_text('#psPhase')
    btn(p,'power','pa')
    p.evaluate('for(let n=0;n<22;n++)psNext.click()')
    assert '待原批复点' in p.inner_text('#psPhase')
    btn(p,'check','pa')
    p.evaluate('for(let n=0;n<120;n++)psNext.click()')
    assert '待验封' in p.inner_text('#psPhase')
    btn(p,'sign','pa')
    p.evaluate('for(let n=0;n<64;n++)psNext.click()')
    assert '不写航次' in p.inner_text('#psBadge')
    assert '1 次交接' in p.inner_text('#psPct')
    assert '原罐回座' in p.inner_text('#psPhase')
    assert '15 kg' in p.inner_text('#psRows')
    for k in ('gate','rack','hall','top','all','follow'):
        btn(p,k,'pv')
    p.set_viewport_size({'width':390,'height':844})
    for k in ('live','in','back','clear','full'):
        btn(p,k)
        fit(p)
    assert '满仓拒收' in p.inner_text('#psPhase')
    assert p.evaluate('localStorage.length')==0
    p.close()
    print('PASS native 11, lock, restart, same load, full and mobile, no writes')


def handover(b,errors):
    p=start(b,errors)
    one=p.evaluate("""()=>{
     const old=JSON.stringify({cargo:0,ice:4,water:0,grey:0,loss:0,total:20,
      r02:[{id:'TEST-S04',lane:-1,product:150,sector:4}],schema:'olympus/water/1'})
     localStorage.setItem('olympus.water.v1',old)
     return old
    }""")
    p.reload()
    p.evaluate('checkShip.tick()')
    admit(p)
    print('R02',p.evaluate(WALK,'R02'))
    result=p.evaluate("""async()=>{
     const q=checkShip,d=q.stock(),s=d.stock,r=d.rail
     const btn=k=>{const el=document.querySelector('[data-pa="'+k+'"]');test(el,'missing '+k+' '+psTitle.textContent+' '+psFeedback.textContent);el.click()}
     const test=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([s.s.issue,d.position(),s.free(),s.job(),s.permit(),s.s.staged,s.ready(),r.gate]))}
     const sync=async()=>{q.tick();await navigator.locks.request('olympus.water.v1',()=>{})}
     psOn.click();psSite.value='11';psSite.dispatchEvent(new Event('change'))
     btn('arm');test(!s.booked(),'threshold vs signed work position')
     psClose.click()
     for(let n=0;n<5;n++)d.tram.step(0,0,-.10)
     for(let n=0;n<27;n++)d.tram.step(0,-.10,0)
     for(let n=0;n<10;n++)d.tram.step(0,0,-.10)
     for(let n=0;n<12;n++)q.tick()
     test(s.operator(),'operator')
     psOn.click();btn('arm');test(s.booked(),'arm')
     btn('go');test(!s.active(),'early')
     for(let n=0;n<180&&!s.clear();n++)q.tick()
     test(s.clear(),'people')
     btn('go');test(s.active(),'reserve')
     test(s.unit().job===-11&&!s.unit().charge,'MYR-13 lock')
     test(!d.waterRoute.use(true),'demo collision')
     const inv=d.mission.live.state
     test(!d.pipe.start('proof')&&!inv.pilot,'P-01 conflict')
     const seen=[]
     for(let n=0;n<530&&s.s.frame.z>103.02;n++){
      await sync()
      if(s.s.frame.loaded&&r.gate===1)seen.push(s.job().t)
     }
     test(seen.length&&s.s.frame.loaded&&r.gate===1,'crossing')
     const t=s.job().t,pos=s.s.frame.tank
     d.grid.trip();await sync()
     test(s.job().hold&&s.job().t===t&&r.gate===1,'blackout')
     for(let n=0;n<10;n++)q.tick()
     test(!s.act('sign')&&!s.act('check')&&s.job().t===t,'early release')
     return {id:s.job().id,t,pos,held:s.job().hold,wh:s.unit().wh}
    }""")
    print('11 held',result)
    assert p.evaluate("localStorage.getItem('olympus.water.v1')")==one
    assert p.evaluate("JSON.parse(localStorage.getItem('olympus.water.v7')).stock11.trip.t")==result['t']
    p.reload()
    p.evaluate('checkShip.tick()')
    assert p.evaluate("checkShip.stock().stock.s.frame.tank")==result['pos']
    admit(p)
    reach="""()=>{
     const q=checkShip
     psOn.click()
     psSite.value='11';psSite.dispatchEvent(new Event('change'))
     const b=document.querySelector('[data-pl="r02post"]')
     b.click()
     for(let n=0;n<2100;n++){
      const before=q.read()
      if(!before.active&&q.stock().stock.operator())return q.stock().position()
      if(allowJump.checked||!before.ready)throw Error('boarding or fast travel')
      q.tick()
      const after=q.read(),distance=Math.hypot(...after.xyz.map((x,i)=>x-before.xyz[i]))
      if(distance>(after.riding||before.riding?5.401:.45001))throw Error('discontinuity '+distance)
     }
     throw Error('did not reach 11 checkpoint '+JSON.stringify(q.read()))
    }"""
    print('R02 physical checkpoint',p.evaluate(reach))
    assert p.evaluate("checkShip.isolate('R02')")
    assert p.evaluate("""()=>{
     const q=checkShip
     let a=1,b=1
     for(let n=0;n<15;n++){
      q.tick()
      const leaf=q.transit().locks[0]
      if(leaf.a>a||leaf.b>b)return false
      a=leaf.a;b=leaf.b
      if(!a&&!b)return true
     }
     return false
    }""")
    assert not p.evaluate('checkShip.evac()')
    rescue=p.evaluate(EVACUATE,'R02')
    assert rescue['arrival']=='dc2',rescue
    assert p.evaluate("checkShip.stock().stock.s.frame.tank")==result['pos']
    assert p.evaluate("checkShip.stock().stock.job().t")==result['t']
    print('PASS 11 lock clearance and emergency evacuation',rescue)
    p.reload()
    p.evaluate('checkShip.tick()')
    admit(p)
    print('R02 rejoin',p.evaluate(reach))
    final=p.evaluate("""async prev=>{
     const q=checkShip,d=q.stock(),s=d.stock,r=d.rail
     const test=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([s.s.issue,d.position(),s.free(),s.job(),s.ready(),r.gate]))}
     const sync=async()=>{q.tick();await navigator.locks.request('olympus.water.v1',()=>{})}
     test(s.operator()&&s.unit().wh<=prev.wh+.00001,'restore power')
     test(s.job().t===prev.t&&s.stop()&&r.gate===1,'hold preserved')
     d.tram.step(0,0,.99);d.tram.step(0,2.68,0);d.tram.step(0,0,5)
     test(d.position().z<=99.514&&Math.abs(d.position().x-431)<.01,'clean boundary')
     d.tram.step(0,-2.68,0);d.tram.step(0,0,98.5-d.position().z)
     test(!s.act('sign')&&s.act('check'),'resume original')
     test(!s.act('check'),'duplicate reset')
     for(let n=0;n<850&&s.job().t<s.s.frame.end;n++)await sync()
     test(r.gate===0&&s.job().t===s.s.frame.end,'tail, gate')
     test(s.act('sign')&&!s.act('sign'),'exactly one signature')
     await sync();await sync()
     for(let n=0;n<200;n++)q.tick()
     await sync()
     test(!s.booked()&&!s.unit().job,'release')
     const record=JSON.parse(localStorage.getItem('olympus.water.v7'))
     test(record.r02.length===1&&record.r02[0].product===150&&record.total===20,'accounting')
     return record.stock11
    }""",result)
    assert final==dict(signed=['TEST-S04']),final
    assert p.evaluate("localStorage.getItem('olympus.water.v1')")==one
    p.close()
    print('PASS 11 physical entry, restore, battery and stock',final)
if __name__=='__main__':verify(handover,inspection,windows)
