"""Production and instrumented acceptance share the same native workspace."""
from pathlib import Path
import os, shutil, sys
from walk import SHELL, sync_playwright


def start(browser, errors, site=None, width=1360):
    page = browser.new_page(viewport=dict(width=width, height=846), offline=True)
    page.on('pageerror',lambda e: errors.append(e.stack))
    src = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[4]/'assets/olympus/index.html'
    data = src.read_bytes() if site else SHELL
    page.route('**/*',lambda r: r.fulfill(body=data,content_type='text/html') if r.request.resource_type=='document' else r.abort())
    page.set_default_timeout(90000)
    page.goto('https://olympus.invalid/#'+('passage'+site if site else 'aboard'))
    if site:
        page.wait_for_selector('#psDesk',state='visible')
        assert page.evaluate('typeof checkShip')=='undefined'
    else:
        page.evaluate('checkShip.tick()')
    return page


def admit(page):
    page.evaluate('document.getElementById("medOn").click()')
    for _ in range(2):
        page.evaluate('document.querySelector(\'[data-md="admit"]\').click()')
    page.evaluate('document.querySelector(\'[data-md="close"]\').click()')
    assert page.evaluate('checkShip.gaia().crew.length')==12


def btn(p, key, action='pm'):
    p.locator('[data-'+action+'="'+key+'"]').click()


def fit(p):
    assert p.evaluate("""()=>['psPanel','psHead','psBar','psDesk'].every(id=>{
     const e=document.getElementById(id),r=e.getBoundingClientRect()
     return r.x>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+2&&r.bottom<=innerHeight+1
    })""")
    assert not p.is_checked('#allowJump')


def verify(*checks):
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        errors=[]
        for fn in checks:
            if len(sys.argv)<3 or fn.__name__ in sys.argv[2:]:
                fn(b,errors)
                assert not errors,errors[:3]
        b.close()
