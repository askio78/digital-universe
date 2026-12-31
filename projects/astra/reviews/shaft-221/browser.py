"""Exercise the standalone document without an HTTP dependency or a real save."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[4]
html = Path(os.environ.get('OUT', root / 'docs/olympus/shaft-221')) / 'index.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                 args=['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 780}, reduced_motion='reduce')
    page.set_default_timeout(60000)
    errors = []
    requests = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.route('**/*', lambda r: r.fulfill(path=html, content_type='text/html')
               if r.request.resource_type == 'document' else r.abort())
    page.goto('https://olympus.invalid/')
    page.wait_for_selector('#loading', state='hidden')
    page.evaluate("""async()=>{
      const find=q=>document.querySelector(q), text=q=>find(q).textContent
      const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      const click=async q=>{find(q).click();await tick()}
      const seek=async t=>{const a=find('#time');a.value=t;a.dispatchEvent(new Event('input'));await tick()}
      const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+text('#phase'))}
      for (const reverse of [0,1]){
       await click('[data-rev="'+reverse+'"]')
       for (const j of [0,1,2]){
        const t=(reverse?4:10)+22*j
        await seek(t+4);check(text(reverse?'#b':'#a')==='开启','entry')
        await seek(t+9);check(text('#a')===text('#b')&&text('#a')==='闭锁','locked')
        await seek(t+15);check(text(reverse?'#a':'#b')==='开启','exit')
        await seek(t+22);check(text('#round')===(j+1)+' / 3','count')
       }
       await seek(80);check(text('#phase').includes('完成'),'complete')
       await click('[data-case=yield]');await seek(3);check(text('#occupancy').includes('清场中'),'yield')
       await seek(85);check(text('#occupancy').includes(reverse?'解除等待':'留在待位'),'handoff')
       await click('[data-case=fault]');await seek(77)
       check(!find('#recover').hidden&&text('#round')==='1 / 3','fault')
       await click('#recover');await seek(80);check(text('#round')==='3 / 3','recover')
      }
      await click('[data-case=fault]');await click('[data-case=dual]')
      check(document.querySelectorAll('#roster .line').length===6&&find('#time').disabled,'six posts')
      await click('[data-case=normal]');await click('[data-mm="60"]')
      check(find('#play').disabled&&text('#margin').includes('1.49'),'stop')
      await click('[data-mm="50"]');check(!find('#play').disabled&&text('#margin')==='+8.51','margin')
      await click('[data-mm="0"]');check(text('#margin')==='+58.51','center')
      for (const id of ['ship','span','home','track','top','gate','turn'])await click('[data-view='+id+']')
      for (const id of ['plus','minus','reset','cut','dims','help','close'])await click('#'+id)
      check(localStorage.length===0&&sessionStorage.length===0,'storage')
    }""")
    page.mouse.move(420, 345)
    page.mouse.down()
    page.mouse.move(532, 382, steps=5)
    page.mouse.up()
    page.mouse.wheel(0, -160)
    for width, height in [(390, 844), (320, 640), (1366, 768)]:
        page.set_viewport_size({'width': width, 'height': height})
        page.wait_for_timeout(250)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('#world').bounding_box()['height'] > 280
    assert not errors, errors
    assert requests == ['https://olympus.invalid/'], requests
    print('OK: 2 directions, 6 rounds, withdrawal, stop, release, dual outage, offset, 7 cameras, 3 sizes, no external request')
    browser.close()
