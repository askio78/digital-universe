"""Exercise the one live ship via its bridge, in an isolated test browser."""
from walk import WALK, SHELL, sync_playwright
from shutil import which

CHECK = r"""()=>{
 const q=checkShip, read=q.holo, xy=q.read().xyz.join(),hit=k=>document.querySelector('#flagUI [data-f="'+k+'"]').click()
 const step=(n=2)=>{while(n-->0)q.tick()}
 const ck=(v,m)=>{if(!v)throw Error(m+' '+JSON.stringify([q.read().xyz,read(),flagUI.innerText]))}
 const key=code=>{window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));step()}
 const initial=read()
 ck(initial.visible&&!initial.inShip&&initial.monitored===21&&!initial.alerts.length,'normal walking view')
 ck(initial.groups.filter(([k])=>k==='ring').length===2,'two rings')
 ck(['truss','bay','port','drive','inside','skin'].every(k=>initial.groups.some(([g])=>g===k)),'commissioned hull')
 ck(Math.abs(initial.position[1]+.30-28.906)<1e-7&&initial.yaw===Math.PI/2,'height and transverse display')
 key('KeyH');ck(!read().visible&&read().watts===4,'fold in physical room')
 key('KeyH');ck(read().visible&&read().watts===120,'restore in physical room')
 key('KeyE');ck(!flagUI.hidden&&flagUI.innerText.includes('监测正常'),'local interaction')
 hit('spin');step(10);ck(read().yaw!==initial.yaw&&read().spinning,'rotate')
 key('KeyX');ck(read().xray,'X ray');key('KeyR')
 ck(read().yaw===initial.yaw&&!read().spinning,'home')
 hit('capt');step();hit('holo');step()
 const a=read()
 for(const [,i,,angle] of a.groups)if(i>=0)ck(angle===a.rings[i].angle,'ring phase')
 hit('panel');hit('outer');step();ck(!read().alerts.length,'two-step interlock')
 hit('outer');step();const first=read()
 ck(first.active.title.includes('外片失效')&&first.active.level==='warning','outer pane')
 key('KeyH');ck(read().folded,'immediate H');step(145)
 const folded=read()
 ck(!folded.visible&&folded.watts===4&&folded.time>first.time&&folded.shutters[1]===1,'fold does not pause')
 hit('service');step()
 ck(read().active.title.includes('封堵检漏'),'service')
 key('KeyH');step(255)
 ck(read().visible&&read().watts===120&&!read().alerts.length,'clear on confirmed recovery')
 hit('panel');hit('return');step()
 ck(q.isolate('HL2'),'ship fire')
 step();key('KeyE');const incident=read()
 ck(incident.active.id==='HL2'&&incident.active.level==='critical'&&incident.alerts.some(a=>a.id==='lift-HL'),'hangar and lift')
 hit('next');step();ck(read().active.id!==incident.active.id,'cycle independent sources')
 key('Escape')
 ck(q.read().xyz.join()===xy&&!allowJump.checked&&flagUI.hidden,'no relocation')
 return {xy,groups:a.groups,alerts:incident.alerts,repair:true,clock:read().time}
}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'),headless=True,args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        p=b.new_page(viewport={"width":1250,"height":788})
        p.set_default_timeout(180000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html') if r.request.resource_type=='document' else r.abort())
        p.goto('https://olympus.invalid/#aboard')
        print('PASS physical walk',p.evaluate(WALK,'brHolo'),flush=True)
        print('PASS live console',p.evaluate(CHECK),flush=True)
        assert not errors,errors
        b.close()
