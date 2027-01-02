"""Self-contained WebGL acceptance run with a fresh, isolated storage origin.

Use Python 3 and Playwright with Chromium or set CHROMIUM to an installed
browser executable. Combine targeted cases (e.g. --water --pilot). The
--operations option always selects all cases, including cross-deck flight, field
service, berth interlocks, power plant, damage control, jump pads, HAD-01, P-01 and the water chain from new save files. Run after npm ci in projects/astra. No project files are
written, and the browser receives no network responses except this build.
"""
from pathlib import Path
import time
import probe_build
import os
import json
import shutil
# Resolve options before loading Playwright or building the temporary scene.
if __name__ == "__main__":
    from case_selection import browser_args
    tests = browser_args()

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
VERSION = json.loads((HERE.parents[1] / "package.json").read_text(encoding="utf8"))["olympus"]["version"]
SHELL = probe_build.read()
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
 let maxWalk=0,minZ=Infinity
 for(let n=0;n<3500;n++){
  const before=q.read()
  check(before.ready&&!$('allowJump').checked,'left ship mode')
  if($('course').dataset.flag==='arrived'&&!before.active){
   check(before.visited.includes(id),'arrival missing')
   return {id,seconds:before.clock-start.clock,maxWalk,minZ}
  }
  if(id==='P3'&&$('courseNote').textContent.includes('登记巡检')){
   check(!$('permit12').hidden,'PM-01 control not in reach')
   $('permit12').click()
   check(q.stock().service.active(),'operator not registered')
  }
  if($('courseNote').textContent.startsWith('请按 E'))$('cycle').click()
  q.tick()
  const after=q.read()
  minZ=Math.min(minZ,after.xyz[2])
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
EVACUATE = r"""
id=>{
 const q=checkShip, first=q.read(),seen=new Set(),cars=new Set()
 let backup=false,maxStep=0
 for(let i=0;i<2400;i++){
  const t=q.transit(),p=q.read()
  for(const c of t.locks){
   if(c.a&&c.b)throw Error('both gates open: '+id)
   seen.add(c.mode)
   if(c.a&&(c.pressure<100.69||c.smoke>=.005||c.pressure*c.oxygen<19.5))throw Error('unsafe release')
  }
  if(t.car)cars.add(t.car)
  if(t.intake)cars.add(t.intake)
  if(t.backup)backup=true
  if(!p.active){
   if(!t.masked&&course.dataset.flag==='arrived'&&['enter','clean','exit'].every(k=>seen.has(k)))
    return {arrival:p.selected,seconds:Math.round((p.clock-first.clock)*10)/10,cars:[...cars],backup,maxStep}
   if(i>4)break
  }
  q.tick()
  const after=q.read(),d=Math.hypot(...after.xyz.map((x,j)=>x-p.xyz[j]))
  if(!after.riding&&!p.riding)maxStep=Math.max(maxStep,d)
  if(maxStep>.45001||d>4)throw Error('displacement '+id+' '+d)
 }
 throw Error(id+' '+courseNote.innerText+' '+JSON.stringify(q.transit()))
}
"""
PADS = r"""
()=>{
 const retreat=("""+WALK+r""")
 const q=checkShip,$=id=>document.getElementById(id),points=q.points()
 const ok=[],off=[]
 for(const n of points){
  if($('travel').hidden)$('travelKey').click()
  q.tick();q.tick()
  const b=document.querySelector('[data-pad="'+n.id+'"]')
  if(b.disabled){off.push(n.id);continue}
  const apron={ship0:'lower',ship1:'port',ship2:'starboard'}[n.id]
  const dest=apron?points.find(k=>k.id===apron):n.id==='P3'?points.find(k=>k.id==='engine'):['EX-01','equipment'].includes(n.id)?points.find(k=>k.id==='gangway'):n
  b.click();q.tick();q.tick()
  const p=q.transit().at
  const dz=/lift|rescue|pc-axis/.test(n.id)?Math.sign(n.z)*.91:dest.z
  const dx=n.id==='B1'?305.30:dest.x
  if(n.id==='B1'&&dest.x!==304.5)throw Error('B1 address changed')
  if(p.plane!==dest.plane||Math.hypot(p.x-dx,p.z-dz)>.001||q.read().visited.length)
   throw Error(n.id+' '+JSON.stringify(p))
  if(apron&&(p.plane!=='port-'+apron||q.stock().portOps.gate.records.length))throw Error('jump crossed berth '+n.id)
  ok.push(n.id)
  if(p.plane==='process'){
   if($('travel').hidden)$('travelKey').click()
   q.tick();q.tick()
   if(!document.querySelector('[data-pad="LC-01"]').disabled)throw Error('jump from occupied stairs '+n.id)
   $('allowJump').click()
   retreat('LC-01')
   const f=q.stock().fold
   if(f.occupied()||f.s.count.at(-1).last!=='快捷落点原路退出')throw Error('false physical inspection')
   $('allowJump').click()
  }
 }
 return {ok,off}
}
"""
JUMP = r"""
id=>{
 if(travel.hidden)travelKey.click()
 if(!allowJump.checked)allowJump.click()
 routeFind.value=id;routeFind.dispatchEvent(new Event('input'))
 const b=document.querySelector('[data-pad="'+id+'"]')
 if(b.disabled)throw Error(b.title)
 b.click();checkShip.tick(id==='HR-08'?4050:100)
}
"""

STOPS = (
    "rescueLift bridge brPhold brShold emergency brPsystems brSsystems brHolo bow ax100 zeusCore ax118 athenaCore P01 P01-out S01 S01-out R01 R01-arc".split()
    + [f"room{i}" for i in range(1, 17)] + ['mess','wash','bayB','asSupply','asRx','asBed','asSafe']
    + "g245 M01 labWater g313 HX-A had1 hadService had2 hadShift shelter hadGear HX-B M02 shopWater forgeDuty forgeMill forgeWatch O2 g387 dc2 ax350 dc1 KA1 O1 LC-01 Q01 C01 B1 cargoRail cold H01 freight window ax316".split()
    + "pc-axis service check0 check1 hall port ship1 lower safety01 ship0 starboard ship2".split()
)
for side in ("HL", "HR"):
    for i, height in enumerate(("28.5", "41.5")):
        STOPS += [f"{side}lift{i}", f"{side}{height}wait", f"{side}{height}shop"]
        STOPS += [f"{side}-0{4*i+j+1}" for j in range(4)]
STOPS += "gangway equipment EX-01 KA2 E02 R02-arc R02 depot".split()
STOPS += [f"rack{i}" for i in range(1, 9)] + ["cool", "engine", "grid", "P3", "ax100"]


def accept(page, test, timing=None):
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
        return result

    before = time.monotonic()
    page.goto("https://olympus.invalid/" + {"pads": "#stations", "intake": "#hades"}.get(test, "#aboard"))
    if timing is not None:
        timing['loadSeconds'] = round(time.monotonic() - before, 3)
    advance(4)
    places = set(page.evaluate("checkShip.targets()"))
    assert len(places) == 138 and places == set(STOPS) | {"KB1", "KB2"}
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
        assert next(f for f in q["feeds"] if f["id"] == "drive")["block"]
        advance(22)
        q = energy()
        assert q["bus"] == "双机并网" and q["level"] == 3
        assert abs(q["balanceMJ"]) < .00001
        tap("Escape")
        assert page.is_hidden("#pmDock") and read()["ready"]

    if test == "pilot":
        def sample():
            return page.evaluate("checkShip.pipe()")

        def route_to(place):
            assert read()["active"] and read()["selected"] == place, read()
            for _ in range(100):
                advance(10)
                if not read()["active"]:
                    break
            assert not read()["active"] and place in read()["visited"]
            assert not page.is_checked("#allowJump")

        def tab(key):
            click('[data-pl-tab="'+key+'"]')

        def clear():
            click("#plClear")
            assert page.is_disabled("#plResume")
            click("#plVerify", 125)
            assert sample()["ready"] and sample()["j"]["hold"]
            click("#plResume")

        walk("room1")
        walk("P01-out")
        assert read()["eva"]
        tap("t")
        walk("S01")
        assert read()["pressure"] == 101 and not read()["eva"]
        assert read()["xyz"][2] < 0
        walk("shopWater")
        tap("v")
        assert page.is_visible("#plDock") and "M02" in page.inner_text("#plStation")
        click("#plDemo")
        assert sample()["m"]["free"] == 16 and page.is_disabled("#plSend")
        click("#plProof", 123)
        assert sample()["certified"]
        click("#plSend")
        assert sample()["m"]["free"] == 12 and sample()["b"]["reserved"] == 3500
        click("#plB1")
        assert sample()["m"]["transit"] == 4 and sample()["m"]["free"] == 8
        assert page.is_disabled("#plReal")
        tap("F2", 76)
        assert page.is_hidden("#plDock")
        tap("F2", 20)
        assert sample()["j"]["t"] > 9
        tab("safe")
        click('[data-pl-fault="block"]')
        frozen=sample()
        assert frozen["j"]["hold"] == "block" and not frozen["g"]["v1"] and not frozen["g"]["v2"]
        advance(315)
        assert sample()["b"] == frozen["b"] and sample()["m"]["received"] == 4
        clear()
        tab("send")
        click("#plOther")
        route_to("B1")
        assert page.is_hidden("#plDock")
        tap("v")
        assert "LC-01" in page.inner_text("#plStation")
        tap("Escape")
        click("#exit")
        click("#pilotRun")
        click('[data-pl-view="parallel"]', 88)
        click('[data-pl-view="end"]', 36)
        tap("Escape")
        assert page.is_hidden("#plDock") and sample()["j"]["t"] > 30
        click("#plHome")
        advance(1300)
        q=sample()
        assert not q.get("j") and q["p"]["history"] == [{"first":1, "kg":4, "sample":0}]
        assert q["b"]["received"] == 3500 and q["b"]["tails"] == 500 and q["b"]["rinseReturn"] == 2000
        assert q["m"]["loads"] == [4] and q["m"]["free"] == 8
        click("#x02")
        click('[data-hx-tab="2"]')
        assert '16 / 16 kg' in page.inner_text("#hxBalance")
        click("#hxBack")
        click("#enter")
        tap("v")
        tab("book")
        assert page.inner_text("#plBalance") == "16 / 16 kg · 守恒", page.inner_text("#plBalance")
        assert "P-0001" in page.inner_text("#plReceipts")
        tab("send")
        click("#plStore", 88)
        assert sample()["b"]["stored"] == 3500
        tab("safe")
        click("#plService", 59)
        assert sample()["g"]["stroke"] > .5
        click("#plStop")
        stopped=sample()["g"]["stroke"]
        advance(60)
        assert sample()["g"]["stroke"] == stopped
        clear()
        click("#plOther")
        route_to("shopWater")
        assert sample()["p"]["checks"] == 1 and not sample()["certified"]
        tap("v")
        click("#plProof", 130)
        click("#plSample")
        click("#plSend")
        tap("Escape")
        walk("room1")
        advance(1260)
        q=sample()
        assert q["b"]["samples"]==50 and q["b"]["received"]==3450 and q["b"]["tails"]==1000
        assert q["p"]["history"][-1]["first"] == 9
        assert not page.evaluate("Object.keys(localStorage).some(k=>k.startsWith('olympus.water.'))")
        assert read()["ready"] and read()["pressure"]==101 and not page.is_checked("#allowJump")
        print("PASS P-01 · A01, P01 EVA, S01 return, M02 ↔ LC-01, dual paths, cutoff, recheck, tank swap, crew away, 2 receipts, no jumps or stock writes")
        return

    if test == "intake":
        def had():
            return page.evaluate("checkShip.hades()")

        def tab(i):
            click('[data-hx-tab="'+str(i)+'"]')

        def job():
            return had()["job"]

        def conserved():
            q = had()
            assert sum(q[k] for k in ["free", "transit", "received", "moving", "held"]) == 20, q

        click("#hxDemo")
        assert had()["demo"] and had()["received"] == 16 and had()["free"] == 4
        tab(1)
        click("#hxAccept")
        tab(0)
        assert page.is_disabled("#hxStart")
        tab(1)
        click("#hxAccept")
        click('[data-hx-case="2"]')
        assert not had()["load"]["safe"]
        tab(0)
        assert page.is_disabled("#hxStart")
        tab(1)
        click('[data-hx-case="0"]')
        tab(0)
        click('[data-hx-seat="2"]')
        click('[data-hx-lane="Q"]')
        click("#hxStart", 36)
        assert job()["id"] == 3 and job()["lane"] == "Q"
        assert page.is_disabled("#hxB1Send") and page.is_disabled("#hxReal")
        tab(1)
        click("#hxPower")
        click("#hxPower", 40)
        assert job()["hold"] == "power" and job()["t"] < 5
        frozen = job()
        click("#hxPower", 40)
        assert job() == frozen
        tab(0)
        click("#hxStart", 30)
        assert had()["received"] == 12 and had()["moving"] == 4
        conserved()
        tab(1)
        click("#hxAlarm", 20)
        assert job()["hold"] == "seal"
        tab(0)
        assert page.is_disabled("#hxStart")
        tab(1)
        click("#hxAlarm")
        tab(0)
        click("#hxStart")
        tap("F2", 60)
        tap("F2")
        assert job()["t"] > 12 and not job()["hold"]
        click("#hxB1Send")
        assert had()["trip"] and had()["seat"] == 2 and had()["transit"] == 4
        conserved()
        click("#hxWalk")
        assert read()["active"] and read()["selected"] == "had1"
        advance(950)
        q = had()
        assert read()["ready"] and not read()["active"] and "had1" in read()["visited"]
        assert not q.get("job") and not q["trip"] and q["received"] == 16 and q["held"] == 4
        assert q["line"]["had"]["seats"][-1] == {"id": 5, "seat": 2}
        assert q["store"] == [{"id": 3, "kg": 4, "lane": "Q", "index": 0}]
        conserved()
        tap("e")
        assert page.is_visible("#hxDock")
        click('[data-hx-lane="I"]')
        click('[data-hx-seat="2"]')
        click("#hxStart", 67)
        assert job()["id"] == 5 and had()["moving"] == 4
        tap("Escape")
        walk("room1")
        assert not had().get("job") and had()["held"] == 8 and had()["industrial"] == 1
        walk("had2")
        tap("e")
        tab(2)
        assert "20 / 20 kg" in page.inner_text("#hxBalance")
        assert "B1-005" in page.inner_text("#hxRows")
        assert page.evaluate("localStorage.getItem('olympus.water.v2')") is None
        conserved()
        tap("Escape")
        walk("hadService")
        tap("e")
        assert page.is_visible("#hxCheck")
        tab(0)
        click("#hxRestock")
        click("#hxRestock")
        click("#hxStart", 550)
        click("#hxB1Send", 283)
        assert had()["transit"] == 4
        tab(1)
        click("#hxCheck", 39)
        assert 0 < had()["tool"]["dy"] < .84
        click("#hxPower")
        click("#hxPower", 125)
        q = had()
        assert q["inspection"]["hold"] == "power" and q["received"] == 16 and q["transit"] == 0
        click("#hxPower", 12)
        assert had()["tool"] == q["tool"]
        click("#hxCheck", 25)
        assert had()["tool"]["dy"] == .84
        tap("Escape")
        walk("had1")
        advance(220)
        assert not had()["inspection"] and had()["checks"] == 1 and not had()["trip"]
        conserved()
        tap("e")
        click("#hxStart", 133)
        tab(1)
        click("#hxDamage")
        assert page.is_visible("#dcDock") and page.input_value("#dcZone") == "HAD"
        click("#dcStart")
        click("#dcStart", 40)
        assert job()["hold"] == "access" and had()["moving"] == 4
        conserved()
        print("PASS dry pull through B1 seal, branch hold, recovery, HAD pressure interlock")
        print("PASS HAD-01 lockout, blackout, seal, 03→Q01, new 05→I01, concurrent B1, 20 kg, off duty, V2 untouched")
        return

    if test == "x02":
        for place in "HX-A had1 hadService had2 hadShift hadGear shelter HX-B M02 room1 had1".split():
            walk(place)
        tap("o")
        page.select_option("#dcZone", "G01")
        advance()
        click("#dcStart")
        click("#dcStart", 20)
        assert page.evaluate("checkShip.damage().shelter.beacon")
        assert page.is_disabled("#dcRepair")
        click("#dcEscape")
        advance(93)
        assert read()["selected"] == "shelter" and not read()["active"], read()
        tap("o")
        assert page.evaluate("checkShip.damage().shelter.inside")
        click("#dcRepair", 223)
        assert page.is_enabled("#dcUnseal")
        click("#dcUnseal")
        click("#dcUnseal", 15)
        assert not page.evaluate("checkShip.damage().active")
        assert page.evaluate("checkShip.damage().rescued") == 1
        tap("Escape")
        walk("ax100")
        print("PASS X02 two 9 m shafts, clean stations, G01 lower refuge, recovery and walk back")
        return

    if test == "pressure":
        def fault_state():
            return page.evaluate("checkShip.damage()")

        def snapshot():
            q = fault_state()
            return next(z for z in q["zones"] if z["id"] == q["active"])

        def cycle():
            assert page.is_visible("#dcDock") and page.is_enabled("#dcRepair")
            click("#dcRepair", 45)
            assert page.is_hidden("#dcUnseal")
            advance(165)
            assert snapshot()["phase"] == "ready" and page.is_visible("#dcUnseal")
            click("#dcUnseal")
            assert snapshot()["phase"] == "ready"
            click("#dcUnseal", 11)
            q = fault_state()
            assert not q["active"] and abs(q["balanceM3"]) < 1e-5
            assert all(z["phase"] == "normal" and z["p"] == 101 for z in q["zones"])
            if q["lifts"]:
                click('[data-dc-tab="1"]')
                for k in q["lifts"]:
                    click('[data-dc-lift="'+k+'"]', 52)
                assert not fault_state()["lifts"]
            click('[data-dc-tab="2"]')
            click("#dcRefill")
            assert fault_state()["gasM3"] == 12000
            tap("Escape")
            assert page.is_hidden("#dcDock") and read()["ready"]

        zones = [
            ("HR2","HR-08"), ("HR1","HR-04"), ("HL2","HL-08"), ("HL1","HL-04"),
            ("BR","bridge"), ("P01","P01"), ("S01","S01"), ("R01","room8"),
            ("R02","rack2"), ("M01","labWater"), ("M02","O2"), ("O1","O1"),
            ("LC","B1"), ("C0","hall"), ("C1","safety01"), ("C2","ship1"),
            ("C3","ship2"), ("PM","grid"), ("HAD","had1"), ("G01","g313"), ("AX","ax350"),
        ]
        assert {z["id"] for z in fault_state()["zones"]} == {z for z, _ in zones}
        for n, (zone, start) in enumerate(zones):
            walk(start)
            if zone == "M02":
                tap("e")
                assert read()["survey"]
            tap("o")
            assert page.input_value("#dcZone") == zone and page.is_enabled("#dcStart"), zone
            fire = zone in ("M02", "HL2", "S01")
            click('[data-dc-kind="'+("fire" if fire else "leak")+'"]')
            click("#dcStart")
            assert not fault_state()["active"]
            click("#dcStart", 15)
            q = fault_state()
            assert q["active"] == zone and q["masked"]
            assert all(z["p"] == 101 for z in q["zones"] if z["id"] != zone)
            assert page.is_hidden("#dcRepair")
            if zone == "HR2":
                tap("F2", 24)
                assert page.is_hidden("#dcDock") and snapshot()["p"] < 90
                tap("F2")
                assert page.is_visible("#dcDock")
                tap("Escape")
                trip()
                tap("Escape")
                tap("o")
                assert not any(energy()["sets"])
            if zone == "M02":
                scans = read()["scans"]
                advance(380)
                assert read()["survey"] and not read()["repair"] and read()["scans"] > scans
            if fire:
                assert snapshot()["smoke"] > 0
            else:
                assert snapshot()["p"] < 100
            click("#dcEscape", 0)
            result = page.evaluate(EVACUATE, zone)
            assert result["arrival"] in ("ax100","dc1","dc2"), result
            if zone.startswith(("HL","HR")):
                assert result["cars"] == [zone[:2] + " 备用梯"], result
            if zone == "BR":
                assert result["backup"]
            if zone == "HAD":
                assert result["cars"] == ["HX-B"], result
            q = fault_state()
            assert not q["masked"] and q["rescued"] == n + 1 and q["overdue"] == 0
            assert abs(q["balanceM3"]) < 1e-5 and q["oxygenSeconds"] > 600
            if zone == "AX":
                if result["arrival"] == "dc2":
                    assert walk("dc1")["minZ"] < -18
                assert walk("dc2")["minZ"] < -18
            advance(29)
            if zone == "HR2":
                assert energy()["auxMW"] > 0
                restore()
            tap("e" if read()["selected"] in ("dc1","dc2") else "o")
            cycle()
            print("EVAC", zone, result, flush=True)
        assert read()["repair"] == 3
        # A high-speed manual exit in the opposite direction. The same outside
        # barrier must stop a sustained attempt to walk back through door A.
        walk("dc1")
        walk("ax350")
        tap("o")
        click('[data-dc-kind="leak"]')
        click("#dcStart")
        click("#dcStart", 25)
        tap("Escape")
        page.keyboard.down("Shift")
        page.keyboard.down("w")
        advance(127)
        page.keyboard.up("w")
        assert read()["xyz"][0] > 359.55 and not fault_state()["masked"], read()
        page.keyboard.down("s")
        advance(130)
        page.keyboard.up("s")
        page.keyboard.up("Shift")
        assert 359.55 <= read()["xyz"][0] <= 359.62, read()
        walk("dc2")
        tap("e")
        cycle()
        assert fault_state()["rescued"] == fault_state()["cycles"] == 22
        print("PASS 21 crew zones, two-way AX, physical alternate paths, F2, HR2 on E, smoke, manual isolation and reset")
        return

    if test == "pads":
        assert page.is_visible("#travel") and not page.is_checked("#allowJump")
        click("#allowJump")
        actual = page.evaluate(PADS)
        assert set(actual["off"]) == {"KB1", "KB2", "P01-out", "S01-out", "asBed", "zeusCore", "athenaCore", "brPhold", "brShold", "brHolo"},actual["off"]
        assert len(actual["ok"]) == 128
        for ident in "HR-08 bridge ship1 R02-arc O1 B1 freight EX-01 P01 rescueLift room8 P3 had1 shelter".split():
            page.evaluate(JUMP, ident)
            assert not read()["visited"]
            click("#allowJump")
            walk("ax100")
        # A delayed frame must still draw the destination before the next input.
        page.evaluate(JUMP, "HR-08")
        assert "HR" in page.inner_text("#readout") and "358.5" in page.inner_text("#readout")
        tap("o")
        click("#dcStart")
        click("#dcStart", 19)
        tap("Escape")
        before = read()["xyz"]
        tap("n")
        assert page.is_disabled('[data-pad="dc1"]') and "锁定" in page.inner_text("#jumpNotice")
        click('[data-pad="dc1"]')
        assert read()["xyz"] == before
        tap("Escape")
        tap("o")
        click("#dcEscape", 0)
        page.evaluate(EVACUATE, "HR2")
        page.reload()
        advance(4)
        assert not page.is_checked("#allowJump") and not page.evaluate("checkShip.damage().active")
        print("PASS 128 inspection destinations, disabled locks and EVA, 14 physical returns, no incident bypass or session carry-over")
        return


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
        click("#pmDrive > summary")
        assert page.is_visible("#ignite") and page.is_visible("#pmDrive #p3Service > summary")
        assert page.locator("#p3Service button").count() == 3
        assert not page.locator("#p3Service").evaluate("details=>details.open")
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
        # The first cross-ring order forks V4. The original V1 must remain
        # byte-identical, even after HAD-01 and P-01 transactions in V4.
        def earlier():
            return page.evaluate("localStorage.getItem('olympus.water.v1')")

        def inventory():
            page.wait_for_function("!checkShip.saving()")
            return page.evaluate("JSON.parse(localStorage.getItem('olympus.water.v4') || localStorage.getItem('olympus.water.v1'))")

        def retained():
            return earlier()==base and page.evaluate("['v2','v3','v5'].every(v=>!localStorage.getItem('olympus.water.'+v))")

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
            if station == 0:
                base=earlier()
                assert inventory()["r02"][0]["sent"] == [5, 0, 0]
        assert inventory()["schema"] == "olympus/water/4" and retained()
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
        walk("had1")
        tap("e")
        assert page.is_visible("#hxDock")
        assert inventory()==saved and retained() and not page.evaluate("checkShip.hades().demo")
        click("#hxStart")
        assert "确认实采" in page.inner_text("#hxStart")
        assert inventory()==saved and retained()
        click("#hxStart", 88)
        rail_doc = inventory()
        on_rail = rail_doc["bLine"]["had"]["job"]
        assert on_rail["kg"] == 2 and 7 <= on_rail["t"] < 10
        assert rail_doc["bLine"]["loads"] == [] and retained()
        page.reload()
        advance(35)
        recovered = inventory()["bLine"]["had"]["job"]
        assert recovered == {**on_rail, "hold": "restart"}
        walk("had2")
        tap("e")
        assert "复通" in page.inner_text("#hxStart")
        click("#hxStart")
        tap("Escape")
        walk("room1")
        final = inventory()
        posted = final["bLine"]["had"]
        assert posted == {"seats": [], "store": [{"id": 1, "kg": 2, "lane": "I", "index": 0}]}
        assert {k: v for k,v in final.items() if k not in ("bLine","schema","version")} == {
            k: v for k,v in saved.items() if k not in ("bLine","schema","version")}
        page.reload()
        advance(130)
        assert inventory() == final and retained()
        print("PASS live 2 kg B1-001 in HAD-01, V1 retained, V4 rail brake, manual restart, off duty, reload once")
        print("PASS 20 kg, transfer and B1 power holds, no receipt jump, 3 x 5 kg, W05/06, one B1 receipt during 01 return after reload")
        # A second real EX-01 sortie. No injected resources or clock jumps.
        def run():
            return page.evaluate("checkShip.pipe()")

        assert "pilot" not in inventory() and retained()
        walk("M01")
        click("#voyage")
        assert read()["duty"]
        if not read()["walking"]:
            click("#backToShip", 3)
        click("#jobSpeed")
        click("#jobSpeed")
        for _ in range(320):
            advance(25)
            if not read()["duty"]:
                break
        assert not read()["duty"] and inventory()["total"] == 40, inventory()
        walk("shopWater")
        if page.is_hidden("#orders"):
            click("#ordersKey")
        click("#supplyTab")
        change("#sinks", 2)
        change("#litres", 15)
        click("#orderNow", 5)
        click("#orderSpeed")
        click("#orderSpeed", 185)
        assert inventory()["r02"][1]["sent"] == [0,0,15], inventory()
        click("#loopTab")
        change("#loopSelect", 2)
        for _ in range(3):
            click("#loopRun", 265)
        assert inventory()["loops"] == [2,2,8], inventory()
        click("#returnTab")
        change("#returnArea", 2)
        click("#returnStart")
        click("#returnRate")
        click("#returnRate", 250)
        click("#dismiss")
        before_pump = inventory()
        assert before_pump["recovered"][4] == 8 and "pilot" not in inventory() and retained(), before_pump
        tap("v")
        assert not run()["demo"] and run()["m"]["free"] == 6
        click("#plProof", 130)
        assert inventory()["schema"] == "olympus/water/4" and inventory()["recovered"]==before_pump["recovered"] and retained()
        click("#plSend")
        assert not run().get("j") and "确认实采" in page.inner_text("#plSend")
        click("#plSend", 80)
        assert run()["j"]["first"] == 3 and run()["m"]["free"] == 2
        click("#plB1")
        click("#plB1", 345)
        assert run()["m"]["transit"] == 2 and run()["m"]["free"] == 0
        current=inventory()["pilot"]["job"]
        assert 41 < current["t"] < 45, current
        page.reload()
        advance(360)
        held=run()
        assert held["j"] == {**current,"hold":"restart"} and held["m"]["received"] == 2, held
        assert not held["g"]["pump"] and held["b"]["line"] == 1500
        walk("B1")
        tap("v")
        assert page.is_disabled("#plResume")
        click("#plVerify", 125)
        click("#plResume")
        tap("Escape")
        walk("room1")
        advance(935)
        final=inventory()
        assert final["pilot"]["history"] == [{"first":3,"kg":4,"sample":0}], final
        assert final["bLine"]["loads"] == [2] and final["bLine"]["had"]["store"] == posted["store"]
        assert "job" not in final["pilot"] and run()["b"]["received"] == 3500
        page.reload()
        advance(175)
        assert inventory() == final and retained() and inventory()["recovered"]==before_pump["recovered"]
        assert run()["m"]["free"] == 0 and not run().get("j")
        print("PASS EX-01 → W05 / M02 → W06 → 4 kg live pipe + 2 kg B1 in parallel, V1 retained, V4 mid-run and signed reloads")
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
    assert set(result["visited"]) == set(STOPS) and len(set(STOPS)) == 136
    assert result["repair"] == 3 and result["patrols"][0] == {"id": 4, "done": True}
    assert result["scans"] > 10 and result["pressure"] == 101
    assert result["locker"] == 1 and result["xyz"][1] == 0
    print(f"PASS {len(set(STOPS))} default destinations, S04, M02, EVA and return to L01")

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
        flags = probe_build.walk_flags()
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium"), headless=True,
            args=flags)
        errors, measurements = [], []
        try:
            for test in tests:
                start = time.monotonic()
                timing = dict(case=test, compositor='cpu' if '--disable-gpu-compositing' in flags else 'default')
                page = browser.new_page(viewport={"width": 1152, "height": 736})
                page.set_default_navigation_timeout(130000)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.route("**/*", lambda r: r.fulfill(body=SHELL, content_type="text/html")
                           if r.request.resource_type == "document" else r.abort())
                accept(page, test, timing)
                timing['webgl2'] = page.evaluate("""() => {
                    const gl = document.getElementById('view').getContext('webgl2')
                    return !!gl && !gl.isContextLost()
                }""")
                if not timing['webgl2']:
                    raise RuntimeError('实走结束时 WebGL 2 上下文不可用 ' + test)
                page.context.close()
                timing['wallSeconds'] = round(time.monotonic() - start, 3)
                measurements.append(timing)
            if errors:
                raise RuntimeError(errors[:3])
            if os.environ.get('OLYMPUS_SCENES'):
                with open(os.environ['OLYMPUS_SCENES'], 'x') as out:
                    json.dump(measurements, out)
        finally:
            browser.close()
