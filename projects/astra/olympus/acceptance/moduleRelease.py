"""Exercise P3 interlocks and the complete module highlights in a disposable ship."""
import os
from shutil import which
from walk import SHELL, sync_playwright

CHECK=r"""()=>{
 const q=checkShip,{projector,projection,plates,grid,ship}=q.armour()
 const step=(n=2)=>{while(n-->0)q.tick()}
 const key=code=>{window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));step()}
 const hit=k=>{document.querySelector('#flagUI [data-f="'+k+'"]').click();step()}
 const machine=i=>{p3Service.querySelectorAll('button')[i-1].click();step()}
 const ck=(ok,why)=>{if(!ok)throw Error(why+' '+JSON.stringify([p3Service.innerText,q.holo(),flagUI.innerText]))}
 const panel=projector.hull.getObjectByName('整板告警')
 const parts=()=>projector.entries.filter(e=>e.p3)
 const fault=()=>parts().filter(e=>e.uni.warning.value>=0).map(e=>e.p3).sort().join()
 const tag=i=>'P3 / 0'+i
 const boards=()=>panel.children.map(o=>o.name).sort().join()
 const pos=q.read().xyz.join()
 step();p3Service.open=true
 ck(!document.getElementById('propulsion').hidden&&!ignite.disabled&&!q.holo().active,'bench')
 ignite.click();step(42)
 ck(phase.textContent==='运行','running')
 machine(1);ck(!q.holo().active,'two-step latch')
 machine(1);ck(phase.textContent==='冷却'&&q.holo().active.engine===tag(1),'cooling')
 machine(3);machine(3);step(62)
 ck(ignite.disabled&&phase.textContent==='待机','no auto-restart')
 const open=()=>{flagEntry.click();step();hit('holo');hit('stern')}
 open()
 const counts=parts().map(e=>e.geometry.attributes.position.count/3)
 ck(parts().length===3&&new Set(counts).size===1&&counts[0]>0,'3 distinct units')
 ck(!ship.getObjectById(projector.mount.id)&&fault()===[tag(1),tag(3)].join()&&!boards(),'one assembly per alarm')
 hit('exercise');ck(!q.holo().drill&&!panel.children.length,'live priority')
 hit('capt');ck(fault()===[tag(1),tag(3)].join()&&flagUI.innerText.includes(tag(1)),'captain')
 hit('holo');key('KeyX');ck(q.holo().xray&&fault()===[tag(1),tag(3)].join(),'X-ray')
 key('KeyH');ck(q.holo().watts===4&&q.holo().alerts.length===2,'fold')
 key('KeyH');key('Escape');machine(1);machine(1);open()
 ck(fault()===tag(3)&&ignite.disabled,'per unit reset')
 key('Escape');machine(3);machine(3);step();ck(!ignite.disabled&&phase.textContent==='待机','standby')
 open();ck(!q.holo().active&&!fault(),'no residual red')
 for(const [key,i] of [['exercise',1],['p3-02',2],['p3-03',3]]){
  hit(key);ck(fault()===tag(i)&&!q.holo().alerts.length&&!plates.log.length,'display only '+i)
 }
 const u=parts().find(e=>e.p3===tag(3)),lo=u.uni.warning.value
 step(3);const hi=u.uni.warning.value
 ck(lo!==hi&&Math.min(lo,hi)>=0,'pulse')
 hit('plate');ck(!fault()&&boards()==='F04-P'&&!plates.log.length,'isolated board')
 hit('exercise');ck(!boards()&&!q.holo().active,'end exercise')
 hit('exercise')
 const scan=(plate,k,n)=>plates.ingest({schema:'Olympus.surface/1',mode:'flight',
  scans:[{plate,key:n,kind:k,loss:k===4?100:15,uv:plate==='F04-P'?[[47,6],[48,6],[48,7],[47,7]]:[[0,6],[1,6],[1,7],[0,7]]}]})
 scan('F04-P',1,'impact1');step()
 ck(!projection.s.drill&&!fault()&&boards()==='F04-P','live suppresses exercise')
 const whole=panel.children[0]
 scan('F04-P',4,'impact2');step()
 ck(panel.children[0]===whole&&!whole.material.map&&!flagUI.innerText.includes('m²'),'intensity does not trace a hole')
 scan('F05-P',4,'impact3');step()
 ck(boards()==='F04-P,F05-P'&&whole.material===panel.children[1].material,'two whole boards')
 plates.retest('F04-P',2);step();ck(boards()==='F05-P','independent board reset')
 plates.retest('F05-P',3);step();ck(!boards()&&plates.snapshot('F04-P',2).breach>0,'clear and retain survey')
 hit('exercise');aLaunch.click();step();ck(!projection.s.drill&&!fault()&&!ams.hidden,'inspector stops exercise')
 key('Escape');hit('exercise');key('KeyH');ck(!projection.s.drill&&q.holo().folded,'H stops exercise')
 key('KeyH');hit('exercise');key('Escape');ck(!projection.s.drill&&flagUI.hidden,'Esc')
 open();hit('exercise');grid.trip();step();ck(!projection.s.drill&&!q.holo().visible&&!q.holo().watts,'blackout')
 ck(q.read().xyz.join()===pos&&!allowJump.checked&&!plates.active().length,'no relocation or writes')
 return {counts,lo,hi,events:plates.log.length,position:pos,time:q.holo().time}
}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or which('chromium'),headless=True,
                             args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='no-preference')
        p.set_default_timeout(180000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html') if r.request.resource_type=='document' else r.abort())
        p.goto('https://olympus.invalid/#aft')
        result=p.evaluate(CHECK)
        assert not errors, errors
        print('PASS module alarms',result)
        b.close()
