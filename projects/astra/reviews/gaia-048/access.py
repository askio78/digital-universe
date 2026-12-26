"""Only the selected V0.47.0 access route. The review has no live controller."""
from pathlib import Path
import ast, os, shutil, subprocess
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[2] / "olympus/acceptance"
# Read the production walk assertion without starting the full harness.
tree = ast.parse((base/"walk.py").read_text())
walk = next(ast.literal_eval(n.value) for n in tree.body if isinstance(n, ast.Assign)
            and n.targets[0].id == "WALK")
probe = (base/"probe.mjs").read_text()
assert probe.count("clock:watch.seconds,") == 1
probe = probe.replace("clock:watch.seconds,", "clock:watch.seconds,theta:rings[1].rotation.x,")
shell = subprocess.check_output(["node","--input-type=module","-e",probe],cwd=base)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),
                                args=["--enable-unsafe-swiftshader","--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width":1280,"height":800})
    page.set_default_timeout(120000)
    errors = []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",lambda r:r.fulfill(body=shell,content_type="text/html")
               if r.request.resource_type=="document" else r.abort())
    page.goto("https://olympus.invalid/#aboard")

    def read():
        return page.evaluate("checkShip.read()")

    def key(k,n=2):
        page.keyboard.press(k)
        page.evaluate("n=>{while(n--)checkShip.tick()}",n)

    points = 'room1 P01-out S01 g313 M02 shopWater O2 forgeWatch forgeMill forgeDuty g387 dc2 LC-01 B1 E02 R02 E02 g245 dc1 room8'.split()
    trips=[]
    for idx,place in enumerate(points):
        before=read()
        info=page.evaluate(walk,place)
        after=read()
        assert not page.is_checked('#allowJump') and after['clock']>before['clock']
        assert after['theta']<before['theta']
        trips.append([place,round(info['seconds'],1),after['repair']])
        print(*trips[-1],flush=True)
        if place=='P01-out':
            assert after['eva']
            key('t')
        if place=='S01':
            assert not after['eva'] and after['pressure']==101
        if idx==6:
            key('e',3)
            assert read()['survey']
        if idx==11:
            assert not read()['survey'] and read()['repair']==3
    assert not errors,errors
    print('PASS V0.47.0 · 20 stops · real passages, EVA, M02, O2, B1 and three scans after leaving')
    browser.close()
