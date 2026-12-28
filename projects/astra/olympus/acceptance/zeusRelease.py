"""Active command chain. A disposable origin, empty mining journal, no debug access in production."""
from walk import SHELL, WALK, sync_playwright
import shutil

def verify(p):
    ev=p.evaluate
    def signal():return ev('checkShip.signals()')
    def state():return ev('checkShip.command()')
    def ctl(*args):return ev('v=>checkShip.relief(...v)',args)
    def work(k):return ev("k=>checkShip.dispatch('issue',k)",k)
    def advance(t):ev('n=>checkShip.medWatch(n)',int(4*t))
    def walk(id):return ev(WALK,id)
    p.goto('https://olympus.invalid/#aboard')
    ev('checkShip.tick()')
    advance(1)
    f=signal()
    v={r['id']:r for r in f['all']}
    assert len(v)==32 and all(r['time'] is not None for r in v.values())
    assert f==signal() and str(f['crew']) in v['GAIA']['value'] and str(f['live']['kits']) in v['MED']['value']
    assert f['live']['kg']==sum(f['b1']) and ('%.3f'%f['power']) in v['GRID']['value']
    assert f['live']['stage']==-1 and not f['live']['draw']
    print('PASS 32 feeds, read-only, original custody',flush=True)
    assert ctl('rescue') and not work('ant')
    assert state()['s']['pending'][0]['hold'] and state()['report']['unread']
    assert work('scan') and not work('scan') and not work('depart')
    assert not work('medical') and not ev('checkShip.med().q.bed')
    assert ctl('cancel',state()['s']['pending'][-1]['id'])
    assert ctl('rescue') and ctl('retry',state()['s']['pending'][0]['id'])
    assert not work('cool') and ctl('grant') and work('cool')
    assert not work('reserve')
    i=state()['s']['pending'][0]['id']
    assert not ctl('approve',i+1) and ctl('approve',i) and not ctl('approve',i)
    advance(25)
    assert state()['job']['done'] and state()['job']['id']==1
    assert any('扫描完成' in r['msg'] for r in state()['s']['log'])
    print('PASS dissent and adjudication, no surrogate signatures, two grants, original actuator receipts',flush=True)
    assert ctl('mute')
    advance(4)
    assert not work('scan') and ctl('mute')
    assert ctl('lost') and not ctl('grant') and not work('reserve') and ctl('lost')
    assert not ctl('return') and ctl('inspect') and ctl('return')
    assert ctl('cut',0)
    advance(1)
    assert '宙斯离线' in state()['report']['alarm'] and not work('scan')
    assert ctl('cut',1)
    advance(1)
    assert all(b['mode']=='停用' for b in state()['bays'])
    assert not ctl('hard')
    walk('ax118')
    assert ctl('hard')
    assert ctl('cut',0) and ctl('restart',0)
    advance(1)
    assert not work('guard') and not ctl('return')
    assert ctl('cut',1) and ctl('restart',1)
    advance(1)
    assert ctl('inspect') and ctl('return')
    assert ctl('seal','Z1')
    walk('zeusCore')
    advance(1)
    assert ctl('seal','axis')
    advance(6)
    assert state()['bays'][0]['air']<1800
    assert not work('ant') and ctl('seal','axis')
    walk('ax118')
    advance(1)
    assert ctl('seal','Z1')
    walk('athenaCore')
    walk('ax100')
    assert ctl('take') and not work('ant') and ctl('inspect') and ctl('return')
    print('PASS loss, stale, both down, local hard stop, alternate Z2, two physical returns, refuge and handback',flush=True)
    assert work('guard')
    ev("""async()=>{for(let i=0;i<140;i++){while(checkShip.saving())await new Promise(r=>setTimeout(r,1));checkShip.medWatch(1)}}""")
    assert signal()['live']['stage']==1 and not signal()['live']['draw']
    assert not work('guard')
    assert ev("checkShip.archive(false)") and ev("checkShip.archive(true)")
    assert len(state()['s']['files'])==2
    ev("localStorage.setItem('olympus.command.050.Z','bad')")
    assert ev("checkShip.archive(true)") and len(state()['s']['files'])==1
    assert signal()['live']['serial']==1 and signal()['live']['kg']==0
    print('PASS WO-047-02, no double issue, split evidence, corrupt Z does not suppress A',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        p=b.new_page(viewport={'width':1380,'height':846})
        p.set_default_navigation_timeout(150000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.route('**/*',lambda r:r.fulfill(body=SHELL,content_type='text/html') if r.request.resource_type=='document' else r.abort())
        verify(p)
        assert not errors,errors[:1]
        b.close()
