# Проверка Atlas CI · 25 декабря 2026

Проверены команды из workflow в чистом локальном Git-клоне на Debian 13, Node 24, Python 3.12, Playwright 1.55.0. Установка Chromium Headless Shell 140.0.7339.16 (1187) и FFmpeg (1011) завершилась через официальное зеркало после HTTP 403 от первого узла. Системные библиотеки уже были доступны. Установка apt-пакетов на ubuntu-24.04, действия GitHub и реальный Render требуют удалённого прогона.

Изолированная настройка Fontconfig восстановила кириллицу и работу ввода. Проверены 2 сценария со скачиванием JSON и 21 сценарий на каждой из двух ширин. Код завершения 0. Отдельно проверен переход со старой версии на новую при перезапуске локального Node. До перезапуска проверка отклоняла старый HTML.

## Вывод локального прогона

```text
Version 1.55.0
Install and verify Node service
npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

added 1 package in 312ms
npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> atlas-dnd@1.3.1 test
> npm run build && node tests/model.cjs && node tests/format.cjs && node tests/inventory.cjs && node tests/demo.cjs && node tests/encounter-model.cjs

npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> atlas-dnd@1.3.1 build
> node --check server.js && node tests/server.cjs

OK: Node HTTP, gzip, cache, health, static files
OK • example, 281 kinds × 4 rotations, constraints and JSON round trips
OK exact reference, escaping, round trips
OK implicit ID conflicts, negative zero and exact byte limit
OK inventory and UTF-8 size
OK 10,000 inventory records and multiline text
OK demo, water placement, full reference catalog
OK encounters: custom and standard hazards, mobs, catalog, invalid values, 10,000 cells, exact 2 MB
OK hazard triggers, validation, editor and game exports
Configure fonts for Russian text
Verify Chromium launch, canvas and Russian input
Chromium 140.0.7339.16
Check deployment, downloads and regression scenarios
Waiting for deployment: <urlopen error [Errno 111] Connection refused>
Atlas listening on port 10000
PASS deployment http://127.0.0.1:10000
OK 1366x768
OK 390x844
Running triggers at 390px
PASS triggers 390
Running trap-cycle at 390px
PASS trap-cycle 390
Running encounters at 390px
PASS encounters
Running encounter-files at 390px
PASS encounter-files 390
Running books at 390px
PASS books 390
Running books-recovery at 390px
PASS recovery
Running tokens at 390px
PASS tokens
Running qt at 390px
PASS qt 390
Running files at 390px
PASS files 390
Running storage at 390px
PASS storage 390
Running tools at 390px
PASS tools 390
Running interface at 390px
PASS interface 390
Running sprites at 390px
PASS sprites 390 menu 843 map 843 rotations 3372
Running state at 390px
PASS state 390
Running layout at 390px
PASS layout 390×800
Running projects at 390px
PASS projects 390
Running projectdb at 390px
PASS projectdb 390
Running previews at 390px
PASS previews
Running encounter-reload at 390px
PASS encounter-reload 390
Running reload at 390px
PASS reload 390
Running projectreload at 390px
PASS project reload 390
Running triggers at 1280px
PASS triggers 1280
Running trap-cycle at 1280px
PASS trap-cycle 1280
Running encounters at 1280px
PASS encounters
Running encounter-files at 1280px
PASS encounter-files 1280
Running books at 1280px
PASS books 1280
Running books-recovery at 1280px
PASS recovery
Running tokens at 1280px
PASS tokens
Running qt at 1280px
PASS qt 1280
Running files at 1280px
PASS files 1280
Running storage at 1280px
PASS storage 1280
Running tools at 1280px
PASS tools 1280
Running interface at 1280px
PASS interface 1280
Running sprites at 1280px
PASS sprites 1280 menu 843 map 843 rotations 3372
Running state at 1280px
PASS state 1280
Running layout at 1280px
PASS layout 1280×800
Running projects at 1280px
PASS projects 1280
Running projectdb at 1280px
PASS projectdb 1280
Running previews at 1280px
PASS previews
Running encounter-reload at 1280px
PASS encounter-reload 1280
Running reload at 1280px
PASS reload 1280
Running projectreload at 1280px
PASS project reload 1280

```
