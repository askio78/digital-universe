"""Real short-lock routes, including X161 which is not a teleport destination."""
from walk import SHELL, WALK, sync_playwright
import shutil

TRANSIT = r"""
([i,stop])=>{
 const q=window.checkShip, seen=new Set()
 let max=0
 for(let n=0;n<900;n++){
  const begin=q.read()
  if(allowJump.checked||!begin.ready)throw Error('lost physical walk')
  q.tick()
  const b=q.command().bays[i],l=b.short,p=q.transit().at
  if(l.inner&&l.outer)throw Error('doors cross-open')
  if(l.inner)seen.add('inner')
  if(l.outer)seen.add('outer')
  if(p.plane!=='axis'||(p.x>=112&&p.x<=152&&Math.abs(p.z)<=1.25))throw Error('inside breach')
  const end=q.read()
  max=Math.max(max,Math.hypot(...end.xyz.map((v,k)=>v-begin.xyz[k])))
  if(max>.45001)throw Error('discontinuity')
  if(!end.active&&Math.hypot(p.x-stop,p.z)<.82)return {max,doors:seen.size,arrived:l.arrived,cycles:l.cycles}
 }
 throw Error('unreached '+JSON.stringify([q.read(),q.transit().at,q.command().bays[i].short,courseNote.innerText]))
}
"""

def verify(p):
    ev=p.evaluate
    def tick(n=4):
        ev("n=>{while(n--)checkShip.tick()}",n)
    def za(k):
        ev("""s=>{const b=document.querySelector('[data-za="'+s+'"]')
           if(!b||b.disabled)throw Error(s);b.click()}""",k)
        tick()
    def c(k,side,key):
        return ev('args=>checkShip.relief(args[0],args.slice(1))',[k,side,key])
    def desk(i):
        p.keyboard.press('Shift+Z')
        tick()
        za('tab:rescue')
        za('scene:'+str(i))
    for i,station in enumerate(['zeusCore','athenaCore']):
        p.goto("https://olympus.invalid/#aboard")
        tick()
        stop=[100,161][i]
        assert ev(WALK,station)['id']==station
        tick(33)
        desk(i)
        za('fault:jam')
        za('fault:leak')
        assert ev('i=>checkShip.command().bays[i].incident',i)==1
        assert not c('assist',i,'arm')
        for k in ('oxygen','receiver','arm'):
            za('assist:'+k)
        assert not c('assist',i,'receipt')
        za('route:ax'+str(stop))
        r=ev(TRANSIT,[i,stop])
        assert r['arrived']==['舰长'] and r['doors']==2,r
        desk(i)
        za('assist:receipt')
        assert not c('assist',i,'receipt')
        assert ev('i=>checkShip.command().bays[i].cleared',i)==1
        za('assist:arm')
        za('assist:receiver')
        za('fault:repair')
        za('close')
        ev('checkShip.medWatch(220)')
        tick()
        assert not c('fault',i,'release')
        assert c('fault',i,'check') and c('fault',i,'release') and c('fault',i,'jam')
        assert ev(WALK,station)['id']==station
        assert ev(WALK,'ax100')['id']=='ax100'
        assert not ev('allowJump.checked')
        print('PASS',station,'X132 stuck open, both sections lost → X',stop,r,'signed, restored, round trip',flush=True)
    assert c('branch',0,'fire') and c('branch',1,'fire')
    tick()
    assert not c('branch',1,'test')
    assert ev('checkShip.relief("hard")')
    for i in range(2):
        assert c('branch',i,'fight')
    ev('checkShip.medWatch(78)')
    for i in range(2):
        for k in ('test','optic','fuse'):
            assert c('branch',i,k)
    assert not ev('checkShip.relief("return")')
    print('PASS dual fire, local hard stop, insulation and individual reconnect, no automatic grant')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
        p=b.new_page(viewport={'width':1366,'height':852})
        p.set_default_timeout(150000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html') if r.request.resource_type=='document' else r.abort())
        verify(p)
        assert not errors,errors[:2]
        b.close()
