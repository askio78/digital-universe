"""Exercise the standalone page offline with real input and software WebGL."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parents[4]
html = Path(os.environ.get('OUT', root / 'docs/olympus/bypass-223')) / 'index.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                args=['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 780}, reduced_motion='reduce')
    page.set_default_timeout(60000)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.route('**/*', lambda r: r.fulfill(path=html, content_type='text/html')
               if r.request.resource_type == 'document' else r.abort())
    page.goto('https://olympus.invalid/05')
    page.wait_for_selector('#loading', state='hidden')
    def draw():
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    def set_value(name, n):
        page.eval_on_selector('#'+name, "(a,n)=>{a.value=n;a.dispatchEvent(new Event('input'))}", n)
        draw()
    def text(name):
        return page.inner_text('#'+name)
    def select(key):
        page.click(key)
        draw()
    def jump(hashid):
        page.evaluate("h=>location.hash=h",hashid)
        page.wait_for_function("h=>location.hash==='#'+h",arg=hashid)
        draw()
    draw()
    assert text('meters') == '259 m' and '310 mm' in text('need')
    assert page.locator('#world').evaluate("e=>!!e.getContext('webgl2')")
    for n, gap in [(80,'余 130'),(93,'余 0'),(94,'差 10'),(160,'差 670'),(124,'差 310')]:
        set_value('width', n)
        assert gap in text('need')
        assert page.is_hidden('#redKey') == (n<=93)
    for key in ['gate','top','ship','route','follow','home']:
        select('[data-view="'+key+'"]')
        assert page.get_attribute('[data-view="'+key+'"]','aria-pressed')=='true'
    old = page.locator('#pins').inner_html()
    page.mouse.move(470,423)
    page.mouse.down()
    page.mouse.move(557,381,steps=5)
    page.mouse.up()
    draw()
    assert old!=page.locator('#pins').inner_html()
    old = page.locator('#ruler').get_attribute('style')
    page.mouse.wheel(0,-350)
    draw()
    assert old!=page.locator('#ruler').get_attribute('style')
    select('#reset')
    select('#branch')
    set_value('time',6.24)
    assert text('meters')=='395 m' and 'X245' in text('action')
    select('#branch')
    for t, expected in [(3.1,'X313 · A'),(5.7,'X313 · B'),(14.2,'X387 · B'),(16.9,'X387 · A'),(20.8,'X387 · A'),(22.4,'X387 · B'),(30,'抵达')]:
        set_value('time',t)
        assert expected in text('traffic'), (t,text('traffic'))
    select('[data-mode="primary"]')
    set_value('time',15)
    assert text('meters')=='216 m' and '抵达' in text('traffic')
    select('[data-mode="refuge"]')
    set_value('time',13)
    assert text('meters')=='待援' and 'DC-01' in text('traffic') and '接应' in text('traffic')
    select('#restart')
    page.wait_for_function("parseFloat(document.querySelector('#time').value)>0")
    select('#play')
    select('#speed')
    assert text('speed')=='2×'
    select('#info')
    assert page.is_visible('#notes')
    select('#close')
    for key in ['ship','normal','fault','gate','cart','front','full','dual','wait','follow','top']:
        jump(key)
    for w,h in [(1024,768),(390,844),(320,640),(768,1000)]:
        page.set_viewport_size({'width':w,'height':h})
        draw()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),w
        assert page.locator('#touch').bounding_box()['height']>240
    select('[data-mode="refuge"]')
    set_value('time',10)
    assert '待援' in text('action') or '接应' in text('action')
    assert not errors, errors
    assert len(requests)==1,requests
    assert page.evaluate("localStorage.length+sessionStorage.length")==0
    browser.close()
print('OK: 05 routes, gates, hold, 6 cameras, 11 anchors, drag/zoom, 5 widths, offline and storage checks.')
