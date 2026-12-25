"""Only the selected V0.45.0 access route. The review has no live controller."""
from pathlib import Path
import ast, os, shutil, subprocess
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[2] / "olympus/acceptance"
# Read the production walk assertion without starting the full harness.
tree = ast.parse((base/"walk.py").read_text())
walk = next(ast.literal_eval(n.value) for n in tree.body if isinstance(n, ast.Assign)
            and n.targets[0].id == "WALK")
# The aisle elbow is a waypoint, not a destination. Walk through it to the
# staffed workshop beyond and record the closest actual crew step.
assert walk.count("minZ=Infinity") == 1
walk = walk.replace("minZ=Infinity", "minZ=Infinity,exitGap=Infinity").replace(
    "minZ=Math.min", "exitGap=Math.min(exitGap,dist(after.xyz,[303.4,28.5,43.5]));minZ=Math.min").replace(
    "maxWalk,minZ}", "maxWalk,minZ,exitGap}")
probe = (base/"probe.mjs").read_text()
assert probe.count("clock:watch.seconds,") == 1
probe = probe.replace("clock:watch.seconds,", "clock:watch.seconds,theta:rings[1].rotation.x,")
shell = subprocess.check_output(["node","--input-type=module","-e",probe],cwd=base)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),
                                args=["--enable-unsafe-swiftshader","--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width":1280,"height":800})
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

    points = "room1 P01-out S01 window freight Q01 B1 HL28.5shop shopWater E02 depot rack4 depot E02 LC-01 room1".split()
    for place in points:
        before = read()
        info = page.evaluate(walk,place)
        after = read()
        assert not page.is_checked("#allowJump") and after["clock"] > before["clock"]
        assert after["theta"] < before["theta"], place
        print(place,round(info["seconds"],1),round(after["theta"],3),flush=True)
        if place=="HL28.5shop":
            print("HL28.5exit step gap",info["exitGap"],flush=True)
            assert info["exitGap"] < .46,info
        if place=="P01-out":
            assert after["eva"]
            key("t")
        if place=="S01":
            assert not after["eva"] and after["pressure"]==101
        if place=="rack4":
            key("e",13)
    assert read()["patrols"][0] == {"id":4,"done":True} and not errors,errors
    print("PASS V0.45.0 · A01, EVA, window, freight, Q01, B1, HL28.5exit, M02, LC-01, E02, S04, return, rotary motion and off-station inspection")
    browser.close()
