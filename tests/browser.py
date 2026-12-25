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


def run(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=width < 700)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(15000)
    page.goto(URL, timeout=90000)
    board = page.locator("#board")
    board.wait_for()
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
    # Check real downloads and file input, including the game-compatible projection.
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
    assert export(page) == extended
    assert not errors, errors
    page.close()
    print(f"OK {width}x{height}")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for viewport in ((1366, 768), (390, 844)):
            run(browser, *viewport)
        browser.close()
