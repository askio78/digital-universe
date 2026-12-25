"""Exercise an actual single-file build using isolated origins and no test hooks.

Run from the repo or an unpacked Olympus archive after build-olympus.mjs.
An optional first argument selects another HTML file (e.g. downloaded Pages).
"""
from pathlib import Path
import os
import json
import shutil
import sys
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parents[4] / "assets" / "olympus"
HTML = Path(sys.argv[1]) if len(sys.argv) > 1 else BASE / "index.html"
shell = HTML.read_bytes()


def check(p, condition):
    p.wait_for_function(condition, timeout=180000)
    assert not errors, errors


def load(browser, ref, w, h):
    p = browser.new_page(viewport={"width": w, "height": h}, accept_downloads=True)
    p.set_default_timeout(180000)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("**/*", lambda r: r.fulfill(body=shell, content_type="text/html")
            if r.request.resource_type == "document" else r.abort())
    p.goto("https://olympus.invalid/#" + ref)
    assert "奥林匹斯号" in p.title()
    assert p.evaluate("!window.checkShip && !window.gridData && !!document.querySelector('#view').getContext('webgl2')")
    return p


def close(p, name):
    assert not p.evaluate("Object.keys(localStorage).some(k=>k.startsWith('olympus.water.'))")
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors, errors
    print("PASS", name, p.title(), flush=True)
    p.close()


if __name__ == "__main__":
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium"),
                                     args=["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
        page = load(browser, "poseidonDrill", 1040, 720)
        check(page, "!plDock.hidden && plFree.innerText==='16 kg' && plSend.disabled")
        page.locator("#plProof").click()
        check(page, "plTag.innerText.includes('试压')")
        page.locator('[data-pl-tab="safe"]').click()
        page.locator('[data-pl-fault="leak"]').click()
        check(page, "!plRecover.hidden && plV1.innerText==='V1 闭' && plV2.innerText==='V2 闭'")
        assert page.is_disabled("#plResume") and page.is_disabled("#plVerify")
        page.locator('[data-pl-tab="book"]').click()
        with page.expect_download() as item:
            page.locator("#plReport").click()
        audit = json.loads(item.value.path().read_text())
        assert audit["mode"] == "training" and audit["lengthM"] == 67.19
        assert audit["receipts"]["job"]["hold"] == "leak" and audit["b1"]["free"] == 16
        assert audit["grams"]["issued"] == 0 and audit["readings"]["feed"] == 0
        close(page, "trial, valve cutoff, signed-free JSON")
        page = load(browser, "poseidonFit", 390, 760)
        check(page, "plTag.innerText.includes('实采') && plDock.hidden && plTitle.innerText.includes('全舰')")
        page.locator("#plToggle").click()
        check(page, "!plDock.hidden && plSend.disabled && plFree.innerText==='0 kg'")
        close(page, "narrow viewport, empty live inventory")
        for target, label in [("shopWater", "工具水站"), ("B1", "密封接收窗")]:
            page = load(browser, "walk/" + target, 862, 620)
            check(page, "!allowJump.checked && !course.hidden")
            assert label in page.inner_text("#courseGoal"), page.inner_text("#courseGoal")
            page.keyboard.press("k")
            close(page, "walk to " + target)
        browser.close()
