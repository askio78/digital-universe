"""V0.46.0 end-to-end acceptance on disposable origins only."""
from flowRelease import isolated, SHELL, WALK, html
from playwright.sync_api import sync_playwright
import json, os, shutil, sys

def drive(p, button='', steps=3):
    # Let the real Web Locks transaction settle. Do not edit time or any stock entries.
    p.evaluate("""async ([id,n])=>{
      if(id)document.getElementById('dm'+id).click()
      while(n-->0){
        checkShip.tick()
        // A delayed Web Locks transaction can span several event-loop turns.
        // Complete it before issuing the next 100 ms ship tick.
        const deadline=performance.now()+15000
        while(checkShip.saving()){
          if(performance.now()>deadline)throw Error('ore save timeout')
          await new Promise(r=>setTimeout(r,0))
        }
      }
    }""",[button,steps])
    p.wait_for_function('!checkShip.saving()')
    return p.evaluate('checkShip.ore()')

def physical(b,errors):
    p=isolated(b,SHELL,'aboard',errors)
    route='room1 P01-out S01 EX-01 window freight C01 Q01 B1 LC-01 E02 depot rack4 depot E02 LC-01 Q01 room1'
    stations=set()
    for place in route.split():
        visit=p.evaluate(WALK,place)
        print(place,round(visit['seconds'],2),flush=True)
        assert not p.is_checked('#allowJump')
        if place=='P01-out':
            assert p.evaluate('checkShip.read().eva')
            p.keyboard.press('t')
            drive(p)
        if place=='S01':assert p.evaluate('!checkShip.read().eva')
        if place in ('room1','P01-out','S01'):continue
        p.keyboard.press('Shift+u')
        drive(p)
        assert p.is_visible('#dmDesk'),place
        if place=='window':
            drive(p,'Demo')
            assert drive(p,'Run',24)['k']=='accept'
        if place=='freight':
            q=drive(p)
            assert q['t']>2.4
        if place=='rack4':
            q=drive(p,steps=3850)
            assert q['o'].get('metal',{}).get('mass')==122 and q['o'].get('tail',{}).get('mass')==38,(q.get('j'),q['notes'])
            drive(p,'Filter',730)
            assert drive(p)['o']['filter']['core']==1
        stations.add(place)
        drive(p,'Exit')
    assert len(stations)==10 and not errors,errors
    assert not p.evaluate("localStorage.getItem('olympus.water.v5')")
    print('PASS 10 stations, room, EVA, reentry, unattended run, separate drill, E02 insert')
    p.close()

def live(b,errors):
    p=isolated(b,SHELL,'oreFit',errors)
    v4=dict(schema='olympus/water/4',ice=4,total=20,water=0,cargo=0,grey=0,loss=0,loops=[2,0,0],
        recovered=[0,1,0,0,0,0],r02=[dict(id='ice-prev',lane=-1,sector=2,product=150,sent=[5,0,0])],
        flow=dict(since=1,proofs=0,services=0,refill=0,lab=[],grey=[],moves=[],gate=''))
    old=json.dumps(v4)
    p.evaluate("s=>localStorage.setItem('olympus.water.v4',s)",old)
    p.reload()
    assert drive(p)['filters']==1
    assert not drive(p,'Run')['flight']
    assert drive(p,'Run',12)['flight']
    for _ in range(12):
        q=drive(p,steps=240)
        if q.get('k')=='accept':break
    assert q.get('k')=='accept',q['notes']
    ticket=q['box']['id']
    p.reload()
    q=drive(p)
    assert q['j']['hold']=='restart' and q['box']['id']==ticket
    assert drive(p,'Go',10)['j']['hold']=='restart'
    assert drive(p,'Check',85)['ready']
    q=drive(p,'Go',2470)
    assert q['o']['stock']==ticket+'-MR' and q['weight']['product']==122
    drive(p,'Run')
    q=drive(p,'Run',1700)
    assert q['o'].get('metal',{}).get('mass')==122 and q['o'].get('tail',{}).get('mass')==38,(q.get('j'),q['notes'])
    drive(p,'Filter')
    q=drive(p,'Filter',750)
    assert q['o']['filter']['id']=='W06-E02-1'
    p.reload()
    q=drive(p)
    assert not q['next'] and len(q['rows'])==2 and q['filters']==0
    assert p.evaluate("localStorage.getItem('olympus.water.v4')")==old
    doc=p.evaluate("JSON.parse(localStorage.getItem('olympus.water.v5'))")
    for key in ['total','ice','loops','flow','recovered']:assert v4[key]==doc[key],key
    assert doc['r02'][0]==v4['r02'][0] and not errors,errors
    print('PASS V4 intact, EX-01, V5 restart, 8 s retest, M + R, separate W06, unique receipts')
    p.close()

def product(b,errors):
    for small in (False,True):
        p=isolated(b,html.read_bytes(),'oreDrill',errors,small)
        assert p.evaluate("!window.checkShip && dmDesk.scrollWidth<=innerWidth && !!view.getContext('webgl2')")
        for key in ['Seed','Run']:
            p.locator('#dm'+key).click()
        p.locator('#dmTrainer summary').click()
        p.locator('#dmFault1').click()
        p.wait_for_function("dmState.innerText.includes('称量不符')")
        p.locator('#dmFault5').click()
        assert p.locator('#dmGo').is_disabled()
        p.keyboard.press('F2');p.keyboard.press('F2')
        p.locator('#dmExit').click()
        assert not p.is_visible('#dmDesk') and not errors,errors
        assert not p.evaluate("localStorage.getItem('olympus.water.v5')")
        p.close()
    print('PASS WebGL2 · 1350/390 · freeze · F2 · zero real writes')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
          args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        for case in [live,physical,product]:
            if len(sys.argv)<3 or case.__name__ in sys.argv[2:]:case(b,[])
        b.close()
