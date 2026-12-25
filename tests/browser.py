"""Run with Python 3, playwright, and playwright install chromium."""
import json
from pathlib import Path
import os
from deployment import target
from playwright.sync_api import sync_playwright

URL = target() if 'RENDER_URL' in os.environ else (Path(__file__).resolve().parents[1] / "public/index.html").as_uri()


def export(page, selector="#download"):
    with page.expect_download() as result:
        page.locator(selector).click()
    download = result.value
    assert download.suggested_filename.endswith(".json")
    raw = download.path().read_bytes()
    assert len(raw) <= 2_000_000
    return json.loads(raw.decode("utf-8"))


def editor_page(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=width < 700)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(15000)
    page.goto(URL, timeout=90000)
    page.wait_for_function("window.atlasReady === true")
    page.locator("#board").wait_for()
    return page, errors


def run(browser, width, height):
    page, errors = editor_page(browser, width, height)
    board = page.locator("#board")
    assert page.locator("#items button").count() == 281
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.locator("#stage").bounding_box()["height"] > height / 2
    page.click("#object")
    page.fill("#search", "сундук")
    assert page.input_value("#search") == "сундук"
    chest = page.locator('#items button[data-kind="chest"]')
    assert chest.locator("span").text_content() == "Сундук"
    chest.click()
    page.locator("#options #rotate").click()
    assert "90°" in page.locator("#options #rotate").text_content()
    page.click("#create")
    page.fill('#modal[open] #fields input[name="name"]', "Карта теста")
    page.click("#form .primary")
    page.click("#fill")
    board.click()
    filled = export(page)
    assert (filled["name"], filled["width"], filled["height"]) == ("Карта теста", 30, 20)
    assert len(filled["cells"]) == 600
    page.click("#undo")
    assert not export(page).get("cells")
    page.click("#redo")
    assert export(page) == filled
    page.click("#brush")
    page.locator('#options button.dot[title="#ceaa72"]').click()
    board.click()
    painted = export(page)
    assert len(set(painted["cells"].values())) == 2
    page.click("#eraser")
    board.click()
    assert len(export(page)["cells"]) == 599
    page.set_input_files("#file", dict(name="test.json", mimeType="application/json",
                                     buffer=json.dumps(painted).encode()))
    page.get_by_text("Карта открыта", exact=True).wait_for()
    assert export(page) == painted
    page.set_input_files("#file", dict(name="bad.json", mimeType="application/json", buffer=b"{"))
    page.get_by_text("Неверный формат JSON", exact=True).wait_for()
    assert export(page) == painted
    page.reload(timeout=90000)
    assert export(page) == painted
    assert not errors, errors
    page.close()

    # Chromium can drop the 11th rapid download in a tab, even across reloads.
    # Keep all eight base exports and all three extended exports in separate
    # contexts. The last reload stays in the same context as its import.
    page, errors = editor_page(browser, width, height)
    trap = dict(x=0, y=0, kind="snare", description="Петля", triggered=False,
                triggers=[dict(event="manual", condition="Открыли дверь")])
    custom = dict(x=1, y=0, kind="custom", name="Лёд", description="Скользко",
                  triggers=[dict(event="enter")])
    extended = dict(painted, hazards=[trap, custom],
                    mobs=[dict(x=0, y=0, name="Тень", hp=0, ac=12, book="Лес")])
    page.set_input_files("#file", dict(name="encounters.json", mimeType="application/json",
                                      buffer=json.dumps(extended, ensure_ascii=False).encode()))
    page.locator("#game").wait_for()
    assert export(page) == extended
    assert export(page, "#game") == dict(painted, hazards=[dict(x=0, y=0, kind="snare", triggered=False)])
    page.reload(timeout=90000)
    page.locator("#game").wait_for()
    assert export(page) == extended
    assert not errors, errors
    page.close()
    print(f"OK {width}x{height}")


def wall_roundtrip(page, data):
    blank = dict(name="Пустая", width=2, height=2)
    for payload in (blank, data):
        page.set_input_files("#file", dict(name="walls.json", mimeType="application/json",
                            buffer=json.dumps(payload, ensure_ascii=False).encode()))
        page.wait_for_function("name => map.name === name", arg=payload["name"])
    assert export(page) == data
    page.reload(timeout=90000)
    assert export(page) == data
    page.click("#storeMap")
    page.wait_for_function("!!JSON.parse(localStorage.atlasDraft)._atlas?.id && !$('storeMap').disabled")
    page.click("#projects")
    page.locator('[data-action="open"]').first.click()
    page.wait_for_function("!$('library').open")
    assert export(page) == data


def touch_walls(browser):
    page = browser.new_page(viewport={"width":390,"height":780}, has_touch=True, is_mobile=True)
    page.goto(URL, timeout=90000)
    ev = page.evaluate
    ev("()=>{map=validate({width:12,height:10});past=[];future=[];fit()}")
    cdp = page.context.new_cdp_session(page)
    page.tap('#wall')
    page.tap('#wallBox')
    rect = page.locator('#board').bounding_box()
    u = ev('unit')
    def touch(event, *positions):
        pts = [dict(x=rect['x']+x*u,y=rect['y']+y*u,id=i) for i,(x,y) in enumerate(positions)]
        cdp.send("Input.dispatchTouchEvent",dict(type=event,touchPoints=pts))
    touch('touchStart',(1.5,2.5))
    touch('touchMove',(7.5,8.5))
    touch('touchCancel')
    assert ev("!map.walls.length&&!past.length&&!drag")
    touch('touchStart',(1.5,2.5))
    touch('touchMove',(7.5,8.5))
    touch('touchEnd')
    assert ev("map.walls.length===4&&past.length===1")
    page.tap('#wallFree')
    assert ev("$('wallFree').classList.contains('active')")
    touch('touchStart',(1.1,5.03))
    touch('touchMove',(8.9,5.03))
    touch('touchEnd')
    assert ev("map.walls.some(w=>w.x1===1&&w.y1===5&&w.x2===9&&w.y2===5)")
    page.tap('#undo')
    page.wait_for_function('map.walls.length===4',timeout=3000)
    print("PASS touch, cancel and undo")
    page.close()


def wall_gestures(browser):
    for width in (320, 390, 1280):
        page = browser.new_page(viewport={"width": width, "height": 780})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(URL, timeout=90000)
        ev, key = page.evaluate, page.keyboard.press
        ev("()=>{map=validate({width:12,height:10});past=[];future=[];fit()}")
        def point(x, y):
            rect = page.locator("#board").bounding_box()
            unit = ev("unit")
            return rect["x"] + unit*x, rect["y"] + unit*y
        def stroke(x, y, x2, y2, cancel=False):
            page.mouse.move(*point(x,y))
            page.mouse.down()
            page.mouse.move(*point(x2,y2), steps=8)
            if cancel:
                key("Escape")
            page.mouse.up()
        key("w")
        stroke(1.1,2.02,8.9,2.01)
        assert ev("map.walls.length===1 && past.length===1")
        key("Control+z")
        assert ev("!map.walls.length")
        key("u")
        stroke(8.5,7.5,2.5,1.5)
        assert ev("map.walls.length===4 && past.length===1")
        key("x")
        stroke(2.5,1.5,8.5,7.5)
        assert ev("map.walls.length===0")
        key("Control+z")
        key("w")
        stroke(1,1,1,8,True)
        page.wait_for_function('map.walls.length===4',timeout=3000)
        key("F1")
        assert ev("$('shortcuts').open")
        key("Escape")
        key("b")
        key("]")
        assert ev("radius===2")
        key("w")
        page.keyboard.down("Shift")
        stroke(.5,.5,11.5,9.5)
        page.keyboard.up("Shift")
        assert ev("map.walls.length===8")
        page.select_option("#mode","thickWalls")
        key("u")
        stroke(.5,.5,3.5,3.5)
        assert ev("map.thickWalls.length===12")
        page.select_option("#mode","difficultTerrain")
        stroke(.5,.5,3.5,3.5)
        assert ev("map.difficultTerrain.length===16")
        wall_roundtrip(page, export(page))
        assert not errors, errors
        print("PASS wall gestures and keys", width)
        page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for viewport in ((1366, 768), (390, 844)):
            run(browser, *viewport)
        touch_walls(browser)
        wall_gestures(browser)
        browser.close()
