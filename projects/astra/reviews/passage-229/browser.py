"""Review-only, no external downloads. python3 browser.py /path/to/index.html"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

html = Path(sys.argv[1]).resolve()
errors = []
requests = []
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),
                           args=["--disable-dev-shm-usage", "--enable-unsafe-swiftshader"])
    p = b.new_page(viewport={"width": 1390, "height": 842}, reduced_motion="reduce")
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    p.on("request", lambda r: requests.append(r.url) if r.resource_type != "document" and r.url.startswith("http") else None)
    p.set_default_timeout(90000)
    p.context.set_offline(True)
    p.route("**/*", lambda r: r.fulfill(path=html, content_type="text/html") if r.request.resource_type == "document" else r.abort())
    p.goto("https://olympus.invalid/229/")
    p.wait_for_function("!!window.review")
    assert p.locator(".pin").count() == 12
    a = p.locator("#wires path").first.get_attribute("d")
    p.mouse.move(420, 300)
    p.mouse.down()
    p.mouse.move(530, 346, steps=4)
    p.mouse.up()
    p.wait_for_function("(x)=>document.querySelector('#wires path').getAttribute('d')!==x", arg=a)
    initial = p.locator("#scale").inner_text()
    p.mouse.wheel(0, -810)
    p.wait_for_function("(s)=>document.querySelector('#scale').innerText!=s", arg=initial)
    p.locator('[data-v="fit"]').click()
    p.locator('.pin[data-go="site/04"]').click()
    p.wait_for_function("review.read().view==='site'")
    ev = p.evaluate
    ev("review.navigate('site/04/room')")
    p.locator('[data-compare="1"]').click()
    assert ev("review.read().level") == 'red'
    p.locator('[data-compare="0"]').click()
    assert '85 mm' in ev('review.read().gauge')
    ev("review.navigate('joint/1/conflict')")
    assert ev('review.read().level') == 'red'
    p.locator('[data-flight="1"]').click()
    p.locator('#undo').click()
    assert ev('review.read().level') == 'yellow'
    p.locator('#ack').click()
    assert ev('review.read().level') == 'green'
    p.locator('#play').click()
    ev("review.navigate('site/10/port')")
    for h in [18, 30, 24]:
        p.locator('[data-rise="'+str(h)+'"]').click()
        assert str(h) in ev("review.read().gauge")
    for action in ['top', 'side', 'shell', 'shell', 'shell', 'fit']:
        p.locator('[data-v="'+action+'"]').click()
    print('offline, orbit, zoom, pin, fit, views, heights, interference, interlocks OK', flush=True)
    got = ev("""()=>{
      const step=(path,f=.7)=>{
        review.navigate(path)
        review.seek(review.read().total*f)
        const r=review.read()
        if(!r.title||!r.gauge||!r.level)throw Error(path)
        return r.level
      }
      const modes=[]
      for(const n of ['04','01','02','03','09','11','12','10']){
        review.navigate('site/'+n)
        const cases=[...document.querySelectorAll('#side .options [data-go]')].map(v=>v.dataset.go)
        for(const k of cases)modes.push(step(k))
        if(document.getElementById('near'))document.getElementById('near').click()
      }
      for(let n=1;n<=17;n++){step('route/'+n);step('route/'+n+'/fault')}
      for(let n=1;n<=9;n++){
        if(step('joint/'+n)!=='green'||step('joint/'+n+'/loss')!=='red')throw Error('joint '+n)
      }
      review.navigate('plan')
      if(document.querySelectorAll('#plan section>div').length!==12)throw Error('policy')
      review.navigate('map')
      return modes.length
    }""")
    assert got == 47, got
    p.set_viewport_size({"width": 390, "height": 844})
    for k in ["map","site/04/bed","site/02","site/10","joint/1/loss","route/8/fault","plan"]:
        ev("(k)=>review.navigate(k)", k)
        assert ev("document.documentElement.scrollWidth<=390"), k
    assert not errors and not requests, (errors, requests)
    assert ev('localStorage.length') == 0
    print(json.dumps(dict(modes=got, routes=17, dispatch=9, mobile=7, errors=errors, network=requests)))
    b.close()
