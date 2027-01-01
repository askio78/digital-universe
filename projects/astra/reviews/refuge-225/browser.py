"""Offline interaction smoke test for the single-file 08 proposal."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[4]
html = Path(os.environ.get('OUT', root / 'docs/olympus/refuge-225')) / 'index.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                           args=['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'])
    p = b.new_page(viewport={'width': 1280, 'height': 760}, reduced_motion='reduce')
    p.set_default_timeout(60000)
    errors, requests = [], []
    p.on('pageerror', lambda e: errors.append(str(e)))

    def serve(r):
        if r.request.resource_type == 'document':
            r.fulfill(path=html, content_type='text/html')
        else:
            requests.append(r.request.url)
            r.abort()

    p.route('**/*', serve)
    p.goto('https://olympus.invalid/08')
    p.wait_for_selector('#loading', state='hidden')
    click = p.click
    read = p.inner_text

    def frame():
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')

    def slide(t, selector='#time'):
        p.eval_on_selector(selector, '(e,t)=>{e.value=t;e.dispatchEvent(new Event("input"))}', t)
        frame()

    def mode(k):
        click('[data-case=' + k + ']')
        frame()

    def view():
        frame()
        return p.screenshot(clip={'x': 254, 'y': 236, 'width': 430, 'height': 306})

    assert p.locator('[data-case]').count() == 5
    before = view()
    p.mouse.move(464, 360)
    p.mouse.down()
    p.mouse.move(548, 390, steps=3)
    p.mouse.up()
    rotated = view()
    assert before != rotated
    p.mouse.wheel(0, -380)
    assert view() != rotated
    click('#reset')
    for k in ('ship', 'lift', 'plan', 'seat', 'home'):
        click('[data-view=' + k + ']')
        assert p.get_attribute('[data-view=' + k + ']', 'aria-pressed') == 'true'
    for k in ('cut', 'follow', 'tag', 'route'):
        a = p.get_attribute('#' + k, 'aria-pressed')
        click('#' + k)
        assert p.get_attribute('#' + k, 'aria-pressed') != a
        click('#' + k)
    for k, length in [('normal', '41.43'), ('single', '66.67')]:
        mode(k)
        assert length in read('#distance')
        slide(200)
        assert '查箱岗接收' in read('#event')
    mode('dual')
    slide(35)
    assert '已发出' == read('#beacon') and read('#seated').startswith('4')
    assert read('#out').startswith('0')
    mode('full')
    slide(11)
    assert '第五人止' in read('#event') and read('#count').startswith('4')
    mode('rescue')
    slide(16.8)
    click('#play')
    p.wait_for_selector('#approve', state='visible')
    assert p.get_attribute('#play', 'aria-label') == '播放'
    click('#approve')
    p.wait_for_selector('#approve', state='hidden')
    slide(141)
    assert read('#count').startswith('0') and read('#out').startswith('4')
    click('[data-tab=link]')
    slide(13)
    assert '双井停用' in read('#event') and '待机' == read('#beacon')
    slide(19)
    assert '人工解锁' in read('#event')
    click('#hazards')
    assert p.locator('#widths b.bad').count() == 3
    slide(760, '#gauge')
    assert p.locator('#widths b.bad').count() == 1
    click('#standard')
    for i in range(3):
        click('[data-spot="' + str(i) + '"]')
    p.set_viewport_size({'width': 390, 'height': 844})
    click('[data-tab=cases]')
    mode('dual')
    slide(20)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not requests and not errors, (requests, errors)
    b.close()
    print('PASS offline desktop, mobile, orbit, wheel, 5 modes, rescue hold, 05, clearances')
