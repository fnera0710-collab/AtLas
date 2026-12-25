"""Run automated JS scenarios in a fresh browser context per test."""
from pathlib import Path
import os
from deployment import target
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
url = target() if 'RENDER_URL' in os.environ else (root.parent/'public/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (390, 1280):
        for test in ('hotkeys', 'triggers', 'trap-cycle', 'encounters', 'encounter-files', 'books', 'books-recovery', 'tokens', 'qt', 'files', 'storage', 'tools', 'interface', 'sprites', 'state', 'layout', 'projects', 'projectdb', 'previews', 'encounter-reload', 'reload', 'projectreload'):
            page = browser.new_page(viewport={'width': width, 'height': 800})
            print(f'Running {test} at {width}px', flush=True)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            reload_test = test in ('encounter-reload','reload','projectreload')
            with page.expect_console_message(timeout=120000, predicate=lambda msg: msg.text.startswith(('PASS', 'FAIL'))) as event:
                script=(root / (test + '.js')).read_text(encoding='utf8')
                if reload_test:
                    page.add_init_script("window.addEventListener('load',()=>{\n"+script+"\n},{once:true})")
                    page.goto(url,timeout=90000,wait_until='commit')
                else:
                    page.goto(url,timeout=90000)
                    assert page.evaluate("window.atlasReady === true"), (test, url)
                    # Execute in the main world without adding a script DOM node.
                    page.evaluate("() => {\n" + script + "\n}")
            result = event.value.text
            assert not errors and result.startswith('PASS'), (test, result, errors)
            print(result)
            page.close()
    browser.close()
