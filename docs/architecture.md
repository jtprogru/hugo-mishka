# Архитектура

- `layouts/baseof.html` — каркас (doctype, head, body, header/main/footer).
- `layouts/{home,list,single,404,search,taxonomy,term}.html` — страницы.
- `layouts/_partials/` — header, footer, profile, projects, latest_posts, post_card, toc, breadcrumbs, ...
- `layouts/_shortcodes/` — все шорткоды темы.
- `layouts/_default/_markup/` — render-hooks для codeblock, image, link, mermaid.
- `assets/css/vendor/mishka-ds/` — цвет, типографика, каркас, компоненты и обвязка сайта из дизайн-системы (см. ниже). В теме не правится.
- [`layouts/_partials/head.html`](../layouts/_partials/head.html) собирает CSS через Hugo Pipes. Токены, шрифты, базовые стили, каркас и `assets/css/header.css` встраиваются в HTML. Компоненты, Chroma, печать и `assets/css/modules/*.css` попадают во внешний файл `mishka.css` с отпечатком в production.
- `assets/css/rss-inline.css` и `layouts/redirect.html` используют автономные стили: у RSS-ридера и страницы перенаправления нет основного CSS сайта. При смене палитры проверь их отдельно.
- Сетка статьи и оформление оглавления приходят из `assets/css/vendor/mishka-ds/components.css`, подсветка кода для обеих тем — из `assets/css/vendor/mishka-ds/chroma.css`.
- `assets/js/` — `theme-toggle.js`, `code-copy.js`, `toc-active.js`, `search.js` + `vendor/fuse.basic.min.js`.
- SVG-иконки встроены в `layouts/_partials/svg.html` (карта по именам).
- `static/fonts/{ibm-plex-sans,iosevka}/` — self-hosted шрифты системы, unicode-range сабсеты (latin, latin-ext, cyrillic, cyrillic-ext; у моноширинного latin-ext нет).
- `i18n/{ru,en}.yaml` — строки интерфейса.

## Поиск

Fuse.js 7.5.0 поставляется как модуль. Чтобы сохранить `window.Fuse` и сборку сайта без npm, браузерный файл готовим один раз при обновлении библиотеки. Из корня темы:

```bash
(
  set -e
  work=$(mktemp -d)
  trap 'rm -rf "$work"' EXIT
  npm install --prefix "$work" --ignore-scripts fuse.js@7.5.0 esbuild@0.28.2
  src="$work/node_modules/fuse.js/dist/fuse.basic.min.cjs"
  "$work/node_modules/.bin/esbuild" "$src" --bundle --minify --global-name=Fuse \
    --banner:js="$(head -n 8 "$src")" --outfile=assets/js/vendor/fuse.basic.min.js
  cp "$work/node_modules/fuse.js/LICENSE" LICENSES/Apache-2.0.txt
)
```

Первые восемь строк исходника — заголовок с версией и лицензией. При обновлении проверь, что он сохранился целиком, и запусти `make test`.

## Дизайн-система

Цвет, шрифты, ритм и компоненты приезжают из [`@jtprogru/mishka-ds`](https://github.com/jtprogru/mishka-ds) — одного источника для блога, резюме, презентаций и схем. Раньше всё это жило в теме копией, и копии расходились.

Чтобы собирать блог без npm и вложенного подмодуля DS, тема хранит готовые стили в `assets/css/vendor/mishka-ds/`. Обновление из корня темы:

```bash
make sync-ds                       # по умолчанию ../mishka-ds
make sync-ds DS=/путь/к/mishka-ds  # если пакет лежит в другом каталоге
```

Перед синхронизацией выполни `make build` в каталоге DS. `dist/` не хранится в Git. Скрипту нужны Bash и Node.js для проверки файлов, а для обычной сборки сайта достаточно Hugo. `assets/css/vendor/mishka-ds/VERSION` фиксирует версию пакета и HEAD источника на момент копирования, но не подтверждает, из какой ревизии собран `dist/`.

Скрипт проверяет временную копию стилей, шрифтов, лицензий и обеих палитр Mermaid до замены. При ошибке замены восстанавливает прежние файлы. Готовые SVG и PNG в `assets/mermaid/` не затрагиваются. Если процесс принудительно остановлен и остался каталог `.sync-ds/`, проверь резервные копии в `.sync-ds/old/` перед повторным запуском.

Вендорные файлы в теме не правятся никогда. Нашлась проблема в стилях — правится `src/styles/*` в пакете и делается пересинхронизация, иначе копия снова разойдётся.

Из пакета берутся `tokens.css`, `fonts.css`, `base.css`, `components-shell.css`, `components.css`, `chroma.css`, `print-web.css` и конфиги Mermaid. Не берутся `themes-scoped.css` (тема переключается только через `data-theme` на `<html>`), `compat.css` (локальные модули переведены на канонические имена токенов), `print-sheet.css` (лист A4 и визитка), `code.css` (у нас Chroma, не highlight.js) и `brand/*`.
