"""Measure the actual installed plates, on the same ship entered on foot."""
from walk import VERSION, WALK, SHELL, sync_playwright
from shutil import which
import os, json, sys

CHECK = r"""()=>{
 const q=checkShip,{plates:s,point,center,refit,repair,grid,ship,projector,projection}=q.armour()
 const check=(ok,why)=>{if(!ok)throw Error(why+' '+JSON.stringify([aBoard.textContent,aMessage.textContent,q.read().xyz]))}
 const step=(n=2)=>{while(n-->0)q.tick()}
 const key=code=>{window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));step()}
 const hit=k=>{document.querySelector('#ams [data-a="'+k+'"]').click();step()}
 const change=(el,value)=>{el.value=value;el.dispatchEvent(new Event('change'));step()}
 const xy=q.read().xyz.join(),clock=q.holo().time,ids=[...s.live.keys()]
 check(!s.log.length&&!s.active().length&&q.holo().visible,'blank live record')
 const catalog={}
 for(const p of s.live.values()){
  check(p.w>0&&p.h>0&&p.area>0&&p.area<=p.w*p.h+.001&&point(p,...center(p)),p.id)
  catalog[p.code]=(catalog[p.code]||0)+1
 }
 const count={C:160,HL:128,HR:128,F:56,PM:54,RA:48,RB:48,O1:24,BR:18,HX:9,O2:3}
 check(s.live.size===676&&Object.entries(count).every(([key,n])=>catalog[key]===n),'as built plate count')
 check(!point(s.live.get('F07-P'),5,12.5)&&!point(s.live.get('F07-S'),5,12.5),'through tunnel')
 check(!point(s.live.get('F04-T'),21,22.1)&&point(s.live.get('F04-T'),19,17.6),'L01 aperture')
 const records={}
 for(const rise of [18,30,24]){
  check(refit(rise),'unoccupied refit '+rise);step()
  for(const a of s.live.values()){
   const digits=n=>Number(n.toFixed(6))
   records[a.id]={id:a.id,group:a.code,title:a.title,rise:a.code==='C'?rise:null,width:digits(a.w),height:digits(a.h),area:digits(a.area),
    triangles:a.faces.map(t=>t.uv.map(uv=>uv.map(digits)))}
  }
  check(s.live.size===676&&[...s.live.values()].filter(p=>p.code==='C'&&p.id.startsWith('C'+rise+'-')).length===160,'installed arc variant')
 }
 check(ids.every(id=>s.live.has(id)),'ID continuity')
 key('KeyE');aLaunch.click();step()
 check(!ams.hidden&&aMode.textContent==='本航次'&&aTotal.textContent==='676'&&aFlag.textContent==='未测','open from brHolo')
 hit('mode');hit('example')
 check(aHurt.textContent==='2'&&aHole.textContent==='2'&&!s.log.length&&!q.holo().alerts.length,'exercise separation')
 const seam=aBreach.textContent
 hit('focus');hit('detail');key('KeyX')
 check(document.querySelector('[data-a=xray]').dataset.on==='1','xray')
 hit('retest');check(aHurt.textContent==='2','two steps')
 hit('retest');check(aHurt.textContent==='1','independent adjacent board')
 hit('history');aRecords.querySelectorAll('button')[1].click();step()
 check(aBreach.textContent===seam&&aMode.textContent.includes('回看')&&document.querySelector('[data-a=impact]').disabled,'historical shape')
 hit('history');hit('mode');check(!s.active().length&&aHurt.textContent==='0','flight again')
 change(aZone,'O2');change(aId,'O2-02')
 const report={schema:'Olympus.surface/1',mode:'flight',scans:[{plate:'O2-02',key:'local-02',kind:4,loss:100,uv:[[.2,.4],[1.2,.4],[1.2,.9],[.2,.9]]}]}
 s.ingest(report);step()
 check(Math.abs(s.read('O2-02').area-.5)<.005&&aFlag.textContent==='贯穿'&&aHurt.textContent==='1','metric sensor polygon')
 check(q.holo().active.id==='plate-O2-02'&&!q.holo().active.at,'no area reticle')
 const skin=projector.hull.getObjectByName('整板告警'),board=skin?.children[0]
 check(skin?.children.length===1&&board?.name==='O2-02'&&!ship.getObjectById(skin.id),'one live plate, no export geometry')
 check(board.geometry.attributes.position.count===s.live.get('O2-02').faces.length*3&&!board.material.map&&board.children.length===1&&board.children[0].isLineSegments,'whole module, no damage mask')
 check(projector.mount.parent.getObjectByName('装甲实测表面')?.children[0]?.material.map?.isDataTexture,'preserve exterior mask')
 check(repair.start(),'O2 arm')
 step(75)
 check(repair.pose.count===1&&s.active().length===1,'scan not interpreted as a repair')
 const entered=aBreach.textContent
 key('KeyH');check(ams.hidden&&q.holo().watts===4&&q.holo().folded&&s.active().length===1,'fold and retain')
 key('KeyH');aLaunch.click();step();check(aBreach.textContent===entered,'unfold')
 hit('retest');hit('retest')
 check(!s.active().length&&!q.holo().alerts.length&&s.snapshot('O2-02',1).area>.49,'retest and recovery')
 key('Escape');key('Escape')
 check(flagUI.hidden&&ams.hidden&&q.isolate('HL2'),'hangar fire')
 step();key('KeyE');aLaunch.click();step()
 check(q.holo().alerts.some(a=>a.id==='HL2')&&!s.active().length&&aHurt.textContent==='0','zone alarm never fabricates plate damage')
 key('Escape');key('Escape')
 check(xy===q.read().xyz.join()&&q.holo().time>clock&&!allowJump.checked,'same position and clock')
 check(Object.keys(records).length===996,'516 common + 480 interchangeable')
 return {records,catalog,ids:ids.length,seam,entered,xy,liveHistory:s.log.length,clock:q.holo().time}
}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or which('chromium'),headless=True,
                            args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        p=b.new_page(viewport={'width':1280,'height':800})
        p.set_default_timeout(180000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html') if r.request.resource_type=='document' else r.abort())
        p.goto('https://olympus.invalid/#aboard')
        print('PASS brHolo',p.evaluate(WALK,'brHolo'),flush=True)
        result=p.evaluate(CHECK)
        records=result.pop('records')
        print('PASS fitted surface survey',result,flush=True)
        if len(sys.argv)==3 and sys.argv[1]=='--catalog':
            data=dict(version=VERSION,units='m',areas='m²',active=result['ids'],distribution=result['catalog'],
                      common=516,rises=[18,24,30],panels=[records[key] for key in sorted(records)])
            with open(sys.argv[2],'w',encoding='utf-8') as out:
                json.dump(data,out,ensure_ascii=False,separators=(',',':'))
                out.write('\n')
        assert not errors,errors
        b.close()
