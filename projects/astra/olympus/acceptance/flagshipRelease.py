"""D++ live controls, no shortcut, no position setters and no second simulation."""
from walk import WALK, SHELL, sync_playwright
from shutil import which

def verify(browser,side):
    p=browser.new_page(viewport={"width":1250,"height":788})
    errors=[]
    p.set_default_timeout(130000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html') if r.request.resource_type=='document' else r.abort())
    p.goto('https://olympus.invalid/#aboard')
    print('PASS continuous',p.evaluate(WALK,'bridge'),flush=True)
    run=r"""side=>{
      const q=checkShip, left=side===1,slot=left?0:1
      const ck=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify([q.read().xyz,courseNote.textContent,q.damage().flagship.map(l=>[l.owner,l.want,l.mode,l.entry,l.exit,l.side,l.ticket])]))}
      const hit=k=>document.querySelector('[data-f="'+k+'"]').click()
      const ticks=n=>{for(let i=0;i<n;i++)q.tick()}
      const lane=()=>q.damage().flagship[slot]
      const show=()=>{flagOn.click();ticks(1);ck(!flagUI.hidden,'safety panel')}
      const old=q.read().xyz.join()
      show()
      hit('panel');hit('hall');hit('gate');hit('capt');ticks(5)
      ck(q.read().xyz.join()===old,'observer moved the captain')
      hit(left?'left':'right');hit('cut');hit('cut');hit('block');hit('block')
      if(!left)hit('manual')
      ticks(2)
      ck(lane().cut,'independent bus')
      const f=q.medLift().m.dc.flag,live=()=>f.by(side)
      const wait=(ok,why,max=4500)=>{for(let i=0;i<max&&!ok();i++)q.tick();ck(ok(),why)}
      const before=Number(left)
      if(left){
        // G01 at the bridge has already joined the port FIFO. Dispatch
        // that real person, with the captain waiting outside the lock.
        hit('call')
        wait(()=>!live().owner&&!live().side&&f.occupants(side)[0]==='G01','first passenger')
        hit('walk');ticks(40)
        ck(q.read().xyz[0]<94.30&&f.occupants(side).length===1,'single slot')
        show()
        wait(()=>f.custody.ready(live()),'first receiver')
        hit('permit');hit('send')
        ck(live().ticket?.id==='G01','assigned seat')
        hit('count');ck(!live().receipts.length,'early count')
        wait(()=>live().ticket?.state==='arrived','first arrival')
        hit('ack');hit('count')
        ck(lane().receipts.length===1&&lane().receipts[0].id==='G01','crew receipt')
        wait(()=>!live().ticket,'empty return')
      }
      hit('walk')
      for(let i=0;i<1400&&q.read().active;i++)q.tick()
      for(let i=0;i<90&&(lane().owner||lane().side);i++)q.tick()
      ck(!lane().side&&!lane().entry&&!lane().exit,"waiting door did not seal")
      const key=left?'brPhold':'brShold'
      ck(!allowJump.checked&&q.read().visited.includes(key),'physical hold')
      show();hit('send');ticks(3)
      ck(!lane().ticket,'launch without receiving officer')
      hit('call')
      ck(lane().post,'no receiving officer')
      for(let n=0;n<4500&&!lane().ready;n++)q.tick()
      ck(lane().ready,'receiver walk '+lane().post)
      hit('permit')
      ck(lane().permit==='舰长','missing authorization')
      hit('send');ticks(3)
      ck(lane().ticket?.state==='out','carrier launch')
      hit('ack');ck(lane().receipts.length===before,'early acknowledgment')
      hit('return')
      let span=0
      for(let i=0;i<1200;i++){
        const from=q.read().xyz;q.tick()
        const to=q.read().xyz
        span=Math.max(span,Math.hypot(...to.map((v,k)=>v-from[k])))
        if(to[0]===lane().stop&&to[1]===0&&to[2]===0)break
      }
      ck(lane().stop===(left?154:158)&&span<.181&&lane().ticket.state==='arrived'&&lane().receipts.length===before,'discontinuous transfer')
      show();hit('ack');hit('ack');ticks(2)
      ck(lane().receipts.length===before&&lane().ticket.state==='received','early count')
      hit('count');hit('count');ticks(2)
      ck(lane().receipts.length===before+1&&lane().receipts[before].id==='舰长','single captain receipt')
      return {max:span,stop:lane().stop,spent:lane().spent,receipt:lane().receipts}
    }"""
    print('PASS X100 isolated',p.evaluate(run,side),flush=True)
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'),headless=True,args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        for side in [1,-1]:verify(b,side)
        b.close()
