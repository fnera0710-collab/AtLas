"""Run automated JS scenarios in a fresh browser context per test."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
url = (root.parent / 'public/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (390, 1280):
        for test in ('qt', 'files', 'storage', 'tools', 'interface', 'sprites', 'state', 'layout', 'projects', 'projectdb', 'previews'):
            page = browser.new_page(viewport={'width': width, 'height': 800})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url)
            with page.expect_console_message(predicate=lambda msg: msg.text.startswith(('PASS', 'FAIL'))) as event:
                page.add_script_tag(content=(root / (test + '.js')).read_text(encoding='utf8'))
            result = event.value.text
            assert not errors and result.startswith('PASS'), (test, result, errors)
            print(result)
            page.close()
    browser.close()
