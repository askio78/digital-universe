"""Self-contained WebGL acceptance run with a fresh, isolated storage origin.

Use Python 3 and Playwright with Chromium or set CHROMIUM to an installed
browser executable. Add --operations to repeat the cross-deck flight, field
service, berth interlocks, power plant and water chain from new save files. Run after npm ci in projects/astra. No project files are
written, and the browser receives no network responses except this build.
"""
from pathlib import Path
from subprocess import check_output
import os
import shutil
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
    "rescueLift bridge emergency bow ax100 P01 P01-out S01 S01-out R01 R01-arc".split()
    + [f"room{i}" for i in range(1, 9)]
    + "g245 M01 labWater g313 M02 shopWater O2 g387 dc2 ax350 dc1 KA1 O1 LC-01 Q01 C01 B1 cargoRail cold H01 freight window ax316".split()
    + "pc-axis service check0 check1 hall port ship1 lower safety01 ship0 starboard ship2".split()
)
for side in ("HL", "HR"):
    for i, height in enumerate(("28.5", "41.5")):
        STOPS += [f"{side}lift{i}", f"{side}{height}wait", f"{side}{height}shop"]
        STOPS += [f"{side}-0{4*i+j+1}" for j in range(4)]
STOPS += "gangway equipment EX-01 KA2 E02 R02-arc R02 depot".split()
STOPS += [f"rack{i}" for i in range(1, 9)] + ["cool", "engine", "grid", "P3", "ax100"]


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
    assert len(places) == 104 and places == set(STOPS) | {"KB1", "KB2"}
    def berth():
        return page.evaluate("checkShip.berth()")

    def fault(value):
        page.select_option("#btFault", value)
        advance()

    def energy():
        return page.evaluate("checkShip.energy()")

    def panel():
        if page.is_hidden("#pmDock"):
            click("#telemetry", 0)
            click("#pmRemote")
        assert page.is_visible("#pmDock")

    def trip():
        panel()
        click('[data-pm-tab="0"]')
        click("#pmTrip")
        assert energy()["sets"].count(True) >= 1
        click("#pmTrip")
        q = energy()
        assert not any(q["sets"]) and q["upsMJ"] < 48 and q["auxMW"] == 0
        assert all(f["actual"] > 0 for f in q["feeds"][:3])
        assert all(f["actual"] == 0 for f in q["feeds"][3:])

    def restore():
        panel()
        click("#pmBlack", 48)
        assert energy()["bus"] == "黑启动" and page.is_disabled("#pmBlack")
        advance(4)
        q = energy()
        assert q["sets"] == [True, False] and q["level"] == 1
        assert q["feeds"][4]["actual"] and not q["feeds"][7]["actual"]
        advance(20)
        q = energy()
        assert all(q["sets"]) and q["level"] == 2 and q["feeds"][7]["actual"]
        assert q["feeds"][9]["block"]
        advance(22)
        q = energy()
        assert q["bus"] == "双机并网" and q["level"] == 3
        assert abs(q["balanceMJ"]) < .00001
        tap("Escape")
        assert page.is_hidden("#pmDock") and read()["ready"]

    if test == "energy":
        walk("emergency")
        tap("e")
        assert "PM-E" in page.inner_text("#pmWhere")
        click('[data-pm-tab="2"]')
        click("#pmLead1")
        assert energy()["lead"] == "B"
        click('[data-pm-tab="1"]')
        click("#pmCut-bench")
        click("#pmCut-spare")
        start = energy()
        assert start["deliveredMW"] > 11
        tap("F2", 25)
        assert page.is_hidden("#pmDock")
        tap("F2")
        assert page.is_visible("#pmDock")
        tap("Escape")
        walk("grid")
        load = energy()
        assert load["temperatureK"] > start["temperatureK"] and load["fuelMJ"] < start["fuelMJ"]
        assert load["feeds"][-1]["actual"] == 3 and load["feeds"][-2]["actual"] == 6
        tap("e")
        assert "PM-01" in page.inner_text("#pmWhere")
        click('[data-pm-tab="2"]')
        click("#pmFault1")
        assert energy()["lead"] == "A" and energy()["rejectionMW"][0] > 0
        click("#pmFault0")
        assert all(energy()["sets"])
        click("#pmFault0")
        assert not any(energy()["sets"]) and page.is_disabled("#pmBlack")
        tap("Escape", 33)
        assert energy()["auxMW"] > 0 and energy()["rejectionMW"][2] > 0
        tap("n")
        assert page.is_disabled('[data-destination="P01-out"]')
        click("#dismiss")
        walk("emergency")
        assert not any(energy()["sets"]) and energy()["auxMW"] > 0
        tap("e")
        click("#pmFix")
        click("#pmFault0")
        click("#pmFault1")
        restore()
        for gate in ("P01-out", "S01-out"):
            walk(gate)
            assert read()["eva"]
            trip()
            tap("Escape", 30)
            walk("ax100")
            assert not read()["eva"] and read()["pressure"] == 101
            restore()
        q = energy()
        assert q["starts"] == 3 and q["trips"] == 3 and q["deliveredMW"] < 6
        print("PASS PM-E → PM-01 → PM-E, dual pump trip, protected L01, both EVA returns and 3 black starts")

        click("#exit")
        click("#prometheus")
        click('[data-pm-tab="2"]')
        click("#pmDrive summary")
        page.locator("#throttle").press("End")
        click("#ignite", 150)
        assert energy()["motor"] == "运行"
        click('[data-pm-tab="1"]')
        click("#pmCut-bench")
        click("#pmCut-spare")
        assert energy()["deliveredMW"] > 22 and min(energy()["rejectionMW"][:2]) > 0
        tap("F2")
        for _ in range(100):
            advance(10)
            if energy()["bus"] == "热保护":
                break
        assert energy()["bus"] == "热保护"
        tap("F2")
        advance(550)
        q = energy()
        assert q["motor"] == "待机" and q["bus"] == "双机并网"
        assert q["temperatureK"] < 443 and abs(q["balanceMJ"]) < .00001
        tap("Escape")
        assert page.is_visible("#pmStudy") and page.is_hidden("#pmDock")
        tap("Escape")
        assert page.is_hidden("#pmStudy")
        print("PASS P3 at 100%, 6+3 MW load, both loops, thermal trip, passive cooldown and no auto ignition")
        return


    if test == "berth":
        walk("ship0")
        crew = read()["xyz"]
        click("#exit")
        click("#portC")
        assert page.is_disabled("#pcSingle") and page.is_disabled("#pcAll")
        click("#pcSafety")
        assert page.is_disabled("#btStart") and "有人" in page.inner_text("#btMessage")
        click("#btWalk")
        assert read()["ready"] and read()["xyz"] == crew and read()["selected"] == "safety01"
        walk("safety01")
        crew = read()["xyz"]
        assert page.is_visible("#pcTravel") and page.is_hidden("#pmLocal")
        tap("e")
        assert page.is_visible("#berthPanel")
        click("#btConfig summary")
        page.locator("#btForce").evaluate("e=>{e.value=2200;e.dispatchEvent(new Event('input'))}")
        advance()
        assert page.is_disabled("#btStart") and "超载" in page.inner_text("#btMessage")
        click("#btReset")
        for f in ("path", "jet"):
            fault(f)
            assert page.is_disabled("#btStart")
        fault("aft")
        click("#btStart", 124)
        stopped = berth()
        assert stopped["held"] and stopped["aft"] == .32 and stopped["fore"] == 0
        assert not stopped["boarding"] and stopped["dropM"] == 0 and stopped["pressureKPa"] == 0
        tap("F2", 35)
        tap("F2")
        assert berth() == stopped
        click("#btClear")
        assert berth()["held"] and berth()["aft"] == .32
        click("#btAbort", 160)
        assert berth()["boarding"] and read()["xyz"] == crew
        click("#btStart", 125)
        assert 0 < berth()["dropM"] < 46
        tap("Escape")
        trip()
        position = berth()["dropM"]
        assert berth()["held"] and not berth()["boarding"]
        advance(35)
        assert position == berth()["dropM"]
        restore()
        assert berth()["held"] and position == berth()["dropM"]
        tap("e")
        assert "断电" in page.inner_text("#btMessage")
        click("#btClear")
        assert berth()["held"]
        click("#btPause")
        assert not berth()["held"] and berth()["dropM"] > position
        tap("Escape")
        assert read()["ready"] and page.is_hidden("#berthPanel")
        tap("n")
        assert page.is_disabled('[data-destination="ship0"]')
        assert page.is_disabled('[data-destination="P01-out"]')
        click("#dismiss")
        walk("hall")
        advance(60)
        assert berth()["phase"] == "away" and berth()["plumeClearAtEnd"]
        walk("safety01")
        tap("e")
        fault("offset")
        click("#btStart", 125)
        assert berth()["held"] and berth()["dropM"] > 2 and not berth()["boarding"]
        click("#btClear")
        click("#btPause", 52)
        assert not berth()["boarding"] and berth()["dropM"] == 0
        click("#btClose")
        walk("lower")
        advance(180)
        assert berth()["boarding"] and berth()["pressureKPa"] == 101
        walk("ship0")
        walk("safety01")
        tap("e")
        fault("leak")
        click("#btStart", 61)
        assert berth()["held"] and berth()["phase"] == "low"
        assert berth()["sleeve"] == 1 and berth()["fore"] == berth()["aft"] == 1
        click("#btClear")
        click("#btPause", 222)
        assert berth()["phase"] == "away"
        fault("leak")
        click("#btStart", 257)
        assert berth()["held"] and berth()["phase"] == "high" and not berth()["hatches"]
        click("#btClear")
        click("#btPause", 50)
        assert berth()["boarding"]
        click("#btClose")
        walk("ship0")
        walk("ax100")
        print("PASS 01 power loss, manual reset, interlocks, occupancy, clearance, leaks, offset, jam, abort, unattended return, crew back at L01")
        return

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
        click("#dismiss")
        trip()
        stopped = shop(1)["progress"]
        advance(30)
        assert 0 < stopped < 1 and stopped == shop(1)["progress"]
        restore()
        assert stopped < shop(1)["progress"] < 1
        click("#shopControls")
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
        interrupted = False
        for _ in range(240):
            advance(17)
            if not interrupted and energy()["load"] > 0:
                panel()
                click('[data-pm-tab="1"]')
                click("#pmCut-cargo")
                hold = energy()["cargo"]
                advance(28)
                assert hold == energy()["cargo"]
                assert energy()["feeds"][5]["actual"] == 0
                click("#pmCut-cargo")
                tap("Escape")
                assert energy()["cargo"] > hold
                interrupted = True
            if not read()["duty"]:
                break
        assert interrupted and not read()["duty"] and before == read()["xyz"]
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
        click("#crossStart", 75)
        click("#dismiss", 0)
        panel()
        click('[data-pm-tab="1"]')
        click("#pmCut-line")
        held = inventory()["bLine"]
        assert energy()["feeds"][4]["block"] and not energy()["feeds"][3]["block"]
        advance(30)
        assert inventory()["bLine"] == held and held["trip"]["t"] > 0
        click("#pmCut-line", 5)
        tap("Escape")
        assert inventory()["bLine"]["trip"]["t"] > held["trip"]["t"]
        click("#ordersKey")
        click("#crossTab")
        click("#crossStart", 35)
        paused = inventory()
        assert paused["bLine"]["trip"]["paused"]
        page.reload()
        advance(20)
        assert inventory() == paused
        click("#ordersKey")
        click("#crossTab")
        click("#crossStart")
        click("#dismiss")
        crew = read()["xyz"]
        click("#exit")
        click("#portC")
        click("#pcSafety")
        assert "实采" in page.inner_text("#btLine")
        click("#btStart", 136)
        assert 0 < berth()["dropM"] < 46
        click("#btPause")
        position, before = berth(), inventory()["bLine"]["trip"]["t"]
        tap("F2", 12)
        tap("F2")
        assert berth() == position and inventory()["bLine"]["trip"]["t"] > before
        click("#btPause", 115)
        assert berth()["phase"] == "away" and inventory()["bLine"]["loads"] == []
        click("#btStart", 68)
        assert inventory()["bLine"]["loads"] == [2] and berth()["phase"] == "back"
        assert "1/4" in page.inner_text("#btLine")
        click("#pcExit")
        click("#enter")
        assert read()["xyz"] == crew
        advance(290)
        assert berth()["boarding"]

        saved = inventory()
        assert saved["bLine"] == {"loads": [2]} and saved["total"] == 20 and saved["ice"] == 4
        page.reload()
        advance(20)
        assert inventory() == saved
        print("PASS 20 kg, transfer and B1 power holds, no receipt jump, 3 x 5 kg, W05/06, one B1 receipt during 01 return after reload")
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
    print("PASS 102 default destinations, S04, M02, EVA and return to L01")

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
        walk("ship1")
        walk("safety01")
        tap("e")
        click("#btStart", 265)
        assert berth()["plumeClearAtEnd"] and berth()["dropM"] == 46
        assert abs(berth()["endGapM"] - (42.01755 - rise)) < .001
        click("#btStart", 261)
        assert berth()["boarding"]
        click("#btClose")
        for stop in ("ship0", "ship2", "ax316"):
            walk(stop)
    print("PASS three arch heights with boarding and return")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium"), headless=True,
            args=["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
        errors = []
        try:
            tests = ["energy", "berth", "water", "walk", "flight"] if "--operations" in sys.argv else ["walk"]
            if "--energy" in sys.argv:
                tests = ["energy"]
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
