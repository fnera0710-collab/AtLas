"""Run with Python 3, playwright, and playwright install chromium."""
import json
from pathlib import Path
import os
from deployment import target
from playwright.sync_api import sync_playwright

URL = target() if 'RENDER_URL' in os.environ else (Path(__file__).resolve().parents[1] / "public/index.html").as_uri()


def export(page):
    with page.expect_download() as result:
        page.click("#download")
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
    page.get_by_text("Сундук", exact=True).first.click()
    page.click("#rotate")
    page.click("#create")
    page.fill('[name="name"]', "Карта теста")
    page.click("#form .primary")
    page.click("#fill")
    board.click()
    filled = export(page)
    assert len(filled["cells"]) == 600
    page.click("#undo")
    assert not export(page).get("cells")
    page.click("#redo")
    assert export(page) == filled
    page.click("#brush")
    page.locator(".dot").nth(2).click()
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
    page.reload()
    assert export(page) == painted
    assert not errors, errors
    page.close()
    print(f"OK {width}x{height}")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for viewport in ((1366, 768), (390, 844)):
            run(browser, *viewport)
        browser.close()
