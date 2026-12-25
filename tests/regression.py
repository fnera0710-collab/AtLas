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
        for test in ('triggers', 'trap-cycle', 'encounters', 'encounter-files', 'books', 'books-recovery', 'tokens', 'qt', 'files', 'storage', 'tools', 'interface', 'sprites', 'state', 'layout', 'projects', 'projectdb', 'previews', 'encounter-reload', 'reload', 'projectreload'):
            page = browser.new_page(viewport={'width': width, 'height': 800})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            reload_test = test in ('encounter-reload','reload','projectreload')
            if not reload_test:
                page.goto(url,timeout=90000)
            with page.expect_console_message(predicate=lambda msg: msg.text.startswith(('PASS', 'FAIL'))) as event:
                script=(root / (test + '.js')).read_text(encoding='utf8')
                if reload_test:
                    page.add_init_script("window.addEventListener('load',()=>{\n"+script+"\n},{once:true})")
                    page.goto(url,timeout=90000,wait_until='commit')
                else:
                    page.add_script_tag(content=script)
            result = event.value.text
            assert not errors and result.startswith('PASS'), (test, result, errors)
            print(result)
            page.close()
    browser.close()
