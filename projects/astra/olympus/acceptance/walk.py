"""Self-contained WebGL acceptance run with a fresh, isolated storage origin.

Use Python 3 and Playwright with Chromium or set CHROMIUM to an installed
browser executable. Add --operations to repeat the cross-deck flight, field
service and water chain from new save files. Run after npm ci in projects/astra. No project files are
written, and the browser receives no network responses except this build.
"""
from pathlib import Path
from subprocess import check_output
import os
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SHELL = check_output(["node", "probe.mjs"], cwd=HERE)
WALK = r"""
id => {
 const q=window.checkShip, $=n=>document.getElementById(n)
 function check(ok,why){if(!ok)throw Error(id+' '+why+' '+JSON.stringify(q.read()))}
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
 const start=q.read()
 if($('travel').hidden)$('travelKey').click()
 $('routeFind').value=id
 $('routeFind').dispatchEvent(new Event('input'))
 const b=document.querySelector('[data-destination="'+id+'"]')
 check(b&&!b.disabled&&b.getClientRects().length,'missing destination')
 b.click()
 check(dist(start.xyz,q.read().xyz)<1e-6&&q.read().selected===id,'selection moved the crew')
 q.tick()
 if($('course').dataset.flag!=='arrived')$('routeGo').click()
 let maxWalk=0
 for(let n=0;n<3500;n++){
  const before=q.read()
  check(before.ready&&!$('allowJump').checked,'left ship mode')
  if($('course').dataset.flag==='arrived'&&!before.active){
   check(before.visited.includes(id),'arrival missing')
   return {id,seconds:before.clock-start.clock,maxWalk}
  }
  if($('courseNote').textContent.startsWith('请按 E'))$('cycle').click()
  q.tick()
  const after=q.read()
  const d=dist(before.xyz,after.xyz)
  if(!before.riding&&!after.riding&&!before.eva&&!after.eva){
   maxWalk=Math.max(d,maxWalk)
   check(d<=.45001,'exceeded walking speed')
  }
  check(d<=5.401,'discontinuous transit')
 }
 check(false,'no arrival: '+$('courseNote').textContent)
}
"""
STOPS = (
    "bridge bow ax100 P01 P01-out S01 S01-out R01 R01-arc".split()
    + [f"room{i}" for i in range(1, 9)]
    + "g245 M01 labWater g313 M02 shopWater O2 g387 KA1 O1 LC-01 Q01 C01 B1 cargoRail cold H01 freight window ax316".split()
    + "pc-axis service check0 check1 hall port ship1 lower safety01 ship0 starboard ship2".split()
)
for side in ("HL", "HR"):
    for i, height in enumerate(("28.5", "41.5")):
        STOPS += [f"{side}lift{i}", f"{side}{height}wait", f"{side}{height}shop"]
        STOPS += [f"{side}-0{4*i+j+1}" for j in range(4)]
STOPS += "gangway equipment EX-01 KA2 E02 R02-arc R02 depot".split()
STOPS += [f"rack{i}" for i in range(1, 9)] + ["cool", "engine", "P3", "ax100"]


def accept(page, test):
    def read():
        return page.evaluate("checkShip.read()")

    def advance(n=1):
        page.evaluate("n=>{while(n--)checkShip.tick()}", n)

    def tap(key, n=2):
        page.keyboard.press(key)
        advance(n)

    def click(selector, n=2):
        page.locator(selector).evaluate("b=>b.click()")
        advance(n)

    def walk(place):
        result = page.evaluate(WALK, place)
        print(place, round(result["seconds"], 1), "s", flush=True)

    page.goto("https://olympus.invalid/#aboard")
    advance(4)
    places = set(page.evaluate("checkShip.targets()"))
    assert len(places) == 98 and places == set(STOPS) | {"KB1", "KB2"}
    if test == "flight":
        walk("room1")
        tap("e", 14)
        walk("bridge")
        tap("f")
        assert "离席" in page.inner_text("#seat")
        tap("f")
        walk("HR-01")
        click("#landingSlot")
        click('#hReturnGrid [data-cell="HL-08"]')
        assert read()["returnTo"] == "HL-08"
        walk("EX-01")
        tap("e")
        tap("p", 20)
        tap("i", 60)
        assert read()["power"] == "就绪"
        tap("e", 125)
        assert read()["flying"]
        tap("r", 342)
        pilot = read()
        assert pilot["pilot"] == "就座" and pilot["parked"] == "HL-08"
        assert pilot["xyz"][1] == 41.5
        tap("i", 21)
        tap("p")
        tap("f")
        for place in ("HL-08", "EX-01", "ship2", "room1"):
            walk(place)
        assert read()["locker"] == 1
        print("PASS EX-01 moved HR-01 to HL-08, crew returned to original locker")

        def shop(side):
            return next(w for w in read()["shop"] if w["d"] == side)

        walk("HL28.5shop")
        advance(10)
        click("#shopControls")
        click('[data-service="1"]', 22)
        click("#localPower")
        held = shop(1)["progress"]
        advance(40)
        assert 0 < held < 1 and held == shop(1)["progress"]
        click("#localPower")
        click("#dismiss")
        walk("HR41.5shop")
        assert shop(1)["cycles"] == 1 and shop(1)["dirty"]
        click("#shopControls")
        click('[data-service="3"]', 20)
        click("#dismiss")
        walk("HL41.5shop")
        assert shop(-1)["cycles"] == 1
        click("#shopControls")
        assert page.is_disabled('[data-service="1"]')
        click('[data-service="2"]', 5)
        click("#dismiss")
        walk("M02")
        assert shop(1)["cycles"] == 2 and not shop(1)["dirty"]
        click("#localLine")
        assert page.is_visible("#crossControls")
        print("PASS H03 power, rescue, cleaning interlock and duty after departure")
        return

    if test == "water":
        def inventory():
            page.wait_for_function("!checkShip.saving()")
            return page.evaluate("JSON.parse(localStorage.getItem('olympus.water.v1'))")

        def change(selector, value):
            page.locator(selector).evaluate("""(e,v)=>{
             e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}))
            }""", value)

        walk("M02")
        tap("e", 3)
        assert read()["survey"]
        walk("M01")
        click("#voyage")
        assert read()["duty"]
        click("#followJob", 15)
        tap("Escape", 5)
        if not read()["walking"]:
            click("#backToShip", 3)
        walk("O2")
        before = read()
        assert before["duty"]
        click("#toWing")
        assert before["xyz"] == read()["xyz"] and read()["selected"] == "Q01"
        walk("Q01")
        assert read()["repair"] == 3
        walk("M02")
        if read()["duty"]:
            click("#jobSpeed")
            click("#jobSpeed")
        tap("F2", 14)
        tap("F2")
        before = read()["xyz"]
        for _ in range(240):
            advance(17)
            if not read()["duty"]:
                break
        assert not read()["duty"] and before == read()["xyz"]
        saved = inventory()
        assert saved["ice"] == 4 and saved["total"] == 20 and saved["cargo"] == 0
        assert len(saved["r02"]) == 1 and saved["r02"][0]["product"] == 150
        walk("E02")
        if page.is_hidden("#orders"):
            click("#ordersKey")
        click("#supplyTab")
        for station in range(3):
            change("#sinks", station)
            change("#litres", 5)
            advance(2)
            click("#orderNow", 4)
            click("#orderSpeed")
            click("#orderSpeed")
            if not station:
                click("#dismiss")
                walk("O1")
                click("#ordersKey")
            advance(180)
        assert inventory()["r02"][0]["sent"] == [5, 5, 5]
        click("#loopTab")
        for station in range(3):
            change("#loopSelect", station)
            click("#loopRun")
        click("#dismiss")
        walk("ship0")
        click("#ordersKey")
        advance(235)
        assert inventory()["loops"] == [2, 2, 2]
        click("#returnTab")
        change("#returnArea", -1)
        click("#returnStart")
        click("#returnRate")
        click("#returnRate")
        click("#dismiss")
        walk("B1")
        click("#localLine")
        advance(365)
        saved = inventory()
        assert saved["recovered"] == [1, 1, 1, 1, 2, 1]
        assert saved["r02"][0]["retired"] == 1
        click("#crossStart", 90)
        click("#crossStart", 35)
        paused = inventory()
        assert paused["bLine"]["trip"]["paused"]
        page.reload()
        advance(20)
        assert inventory() == paused
        click("#ordersKey")
        click("#crossTab")
        click("#crossStart", 355)
        assert inventory()["bLine"]["loads"] == [2]
        advance(277)
        saved = inventory()
        assert saved["bLine"] == {"loads": [2]} and saved["total"] == 20 and saved["ice"] == 4
        print("PASS 20 kg, no receipt jump, 3 x 5 kg, W05/06, one B1 receipt after reload")
        return

    for place in STOPS:
        walk(place)
        if place.endswith("-out"):
            assert read()["eva"]
            tap("t")
        if place == "room1":
            tap("e", 13)
            assert read()["locker"] == 1
        if place == "M02":
            tap("e")
        if place == "rack4":
            tap("e")
    result = read()
    assert set(result["visited"]) == set(STOPS)
    assert result["repair"] == 3 and result["patrols"][0] == {"id": 4, "done": True}
    assert result["scans"] > 10 and result["pressure"] == 101
    assert result["locker"] == 1 and result["xyz"][1] == 0
    print("PASS 96 default destinations, S04, M02, EVA and return to L01")

    click("#exit")
    click("#outfit")
    for i, code in [(2, "TK-01"), (3, "FR-02")]:
        page.locator("#slots select").nth(i).select_option(code)
    click("#applyFit")
    click("#enter")
    for name in ("KB1", "KB2"):
        walk(name)
        tap("e")
    assert read()["slots"][2:] == [True, True]
    walk("ax100")
    print("PASS two optional K1 service interfaces")

    for option, rise in [(1, 18), (3, 30), (2, 24)]:
        click("#exit")
        click("#portC")
        click(f"#pcKits button:nth-child({option})")
        click("#pcApply")
        assert read()["rise"] == rise
        click("#pcExit")
        click("#enter")
        for stop in ("ship1", "safety01", "ship0", "ship2", "ax316"):
            walk(stop)
    print("PASS three arch heights with boarding and return")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), headless=True,
            args=["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
        errors = []
        try:
            tests = ["walk", "flight", "water"] if "--operations" in sys.argv else ["walk"]
            for test in tests:
                page = browser.new_page(viewport={"width": 1152, "height": 736})
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.route("**/*", lambda r: r.fulfill(body=SHELL, content_type="text/html")
                           if r.request.resource_type == "document" else r.abort())
                accept(page, test)
                page.context.close()
            if errors:
                raise RuntimeError(errors[:3])
        finally:
            browser.close()
