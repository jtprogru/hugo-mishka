# Mishka

Самостоятельная Hugo-тема для [jtprog.ru](https://jtprog.ru) — без зависимостей от других тем, с акцентом на читаемость длинных технических постов, mobile-first вёрстку и оригинальный дизайн.

> Тема развивается в `main` без отдельных релизов. Блог подключает её через Git-подмодуль и фиксирует проверенный коммит. Изменения и инструкции по обновлению — в [CHANGELOG.md](./CHANGELOG.md).

## Особенности

- Mobile-first вёрстка, отзывчивая от 320px до широких десктопов.
- Светлая / тёмная тема: авто по `prefers-color-scheme` + ручной 3-state-тогглер (`auto / light / dark`), сохраняется в `localStorage`, без FOUC.
- Палитра Catppuccin (Latte и Macchiato) с акцентом Sapphire. О характере блога и иллюстрациях — в [BRANDING.md](./BRANDING.md).
- Типографика из дизайн-системы, ширина текста статьи до 720 px.
- Главная: profile-hero + сетка проектов из `data/projects.yaml` + сетка свежих постов с превью.
- Блоки кода с языком и кнопкой копирования. Для JPEG, PNG и WebP из ресурсов статьи — `<picture>` с WebP и опциональным AVIF.
- Закреплённое оглавление с подсветкой текущего раздела при прокрутке.
- Шорткоды: `callout` (note/tip/important/warn/danger), `refresh-banner`, `telegram-cta`, `thin-place`, `tr`, `kbd`, `figure`, `audio`, `video`, `collapse`.
- Подсветка кода Chroma: одна таблица стилей для обеих тем.
- Поиск через Fuse.js (опционально).
- Автоматическое подключение Mermaid и MathJax/KaTeX по содержимому страницы или явной настройке.
- Цвета категорий из `data/category_colors.yaml`.
- Self-hosted шрифты из дизайн-системы (IBM Plex Sans + Iosevka), unicode-range сабсеты, `font-display: swap`, без Google Fonts.
- Навигация с клавиатуры, видимый фокус, ARIA-разметка и `prefers-reduced-motion`.
- Основные стили подключаются до первой отрисовки, в том числе без JavaScript.
- Сборка стилей и скриптов через Hugo Pipes.

## Требования

- Hugo **0.170.0 или новее**. Достаточно стандартной сборки. Версию можно проверить командой `hugo version`.
- Git для подключения темы. Для сборки сайта не нужны Go и Node.js.

## Локальная разработка темы

Версия Hugo для разработки зафиксирована в `mise.toml`. Если используете [mise](https://mise.jdx.dev/), выполните из корня репозитория:

```bash
make install  # установить зафиксированную версию Hugo
make version  # проверить активную версию
make dev      # запустить демосайт
```

Если Hugo уже доступен в `PATH`, можно сразу выполнить `make dev` без mise.
Откройте <http://localhost:1313/>. Hugo покажет `exampleSite` с черновиками и обновит страницу при изменении темы.

Чтобы установить последнюю стабильную версию Hugo и записать её точный номер в `mise.toml`, выполните `make update-hugo` (или `make update`). Обнови версию разработки также в [матрице CI](./.github/workflows/check.yml) и выполни `make check build test`.

- `make check` — проверить сборку в памяти. Предупреждения Hugo считаются ошибками.
- `make build` — собрать минифицированный сайт в `exampleSite/public/`.
- `make clean` — удалить `exampleSite/public/` и `exampleSite/resources/_gen/`.
- `make` — показать все команды.

### Регрессионные проверки темы

[GitHub Actions](./.github/workflows/check.yml) при push в `main` и в pull request к `main` проверяет минимальную и рабочую версии Hugo. CI только собирает демосайт и запускает тесты. Он не публикует модуль, не создаёт теги, не обновляет подмодуль блога и не запускает деплой.

`make test` собирает временные сайты из текущей темы, проверяет их в Chromium и тестирует синхронизацию DS в одноразовой копии. В CI используется Node.js 24. Соседние клоны блога и DS не требуются. Для локального прогона из корня темы:

```bash
npm ci --prefix tests --ignore-scripts
./tests/node_modules/.bin/playwright install chromium --only-shell
make check build test
```

Mermaid, MathJax и KaTeX в тестах загружаются из локальных пакетов. Для проверки другой версии Hugo укажи `make test HUGO=/путь/к/hugo`.

Тест `MSH-07` открывает главную, статью и статью с обложкой в новых контекстах Chromium (1440 × 850) с локального сервера. Для каждой страницы он измеряет FCP и LCP в мс и суммирует сдвиги без недавнего ввода при обычной загрузке и задержке CSS на 700 мс. Порог суммы сдвигов — 0,1. Это проверка стабильности разметки, а не полевые Core Web Vitals: при медленной загрузке таблицы стилей браузер дольше ждёт первой отрисовки.

## Подключение в jtprog.ru

В рабочем каталоге блога `make serve` использует `themes/mishka-dev` — симлинк на локальный клон темы. `make build-prod` и сборка сайта в GitHub Actions используют `themes/mishka` — Git-подмодуль. `branch = main` в `.gitmodules` задаёт ветку для обновления. Обычная сборка берёт SHA, записанный в репозитории блога, а не последний коммит на момент сборки.

После проверки изменений в `main` темы обнови подмодуль **из корня блога**:

```bash
make update-theme
git diff --submodule=log -- themes/mishka
make mermaid-check math-check build-prod
git add themes/mishka
git diff --cached --submodule=log -- themes/mishka
```

Зафиксируй обновление отдельным коммитом в блоге. Чтобы воспроизвести уже записанную ревизию после клонирования, используй `git submodule update --init themes/mishka` без `--remote`.

## Минимальный сайт для проверки

Для нового сайта выполни:

```bash
hugo new site blog --format yaml
cd blog
git init
git submodule add -b main https://github.com/jtprogru/hugo-mishka.git themes/mishka
```

Замени содержимое `hugo.yaml` на минимальную конфигурацию:

```yaml
baseURL: https://example.org/blog/
theme: mishka
title: Мой блог
defaultContentLanguage: ru
params:
  mainSections: [posts]
```

Укажи свой `baseURL` с завершающим `/`. Сохрани в Git `.gitmodules` и ссылку на ревизию `themes/mishka`.

### Первая запись

Создай `content/posts/hello.md`:

```markdown
---
title: Первая запись
date: 2026-01-01
---

Привет!
```

Выполни `hugo --minify --panicOnWarning`. Проверь `public/index.html`, `public/posts/hello/index.html` и `public/index.xml`. Для просмотра запусти `hugo server` и открой адрес, который он напечатает.

## Конфигурация

Все настройки ниже необязательны. Добавляй их в существующий блок `params` в `hugo.yaml`. Файлы логотипа, аватара и иконок в примере нужно положить в `static/` своего сайта или удалить соответствующие настройки. Рабочий пример — [exampleSite/hugo.yaml](./exampleSite/hugo.yaml); его `themesDir` рассчитан на разработку в этом репозитории.

```yaml
params:
  author: "Your Name"
  mainSections: [posts]      # типы материалов для главной, поиска и RSS
  defaultTheme: auto         # auto | light | dark — стартовое значение тогглера
  ShowReadingTime: true
  ShowCodeCopyButtons: true
  ShowPostNavLinks: true
  ShowFooterNav: true        # средняя колонка футера с меню (menus.footer, иначе menus.main)
  ShowComments: false        # для комментариев нужен свой partial, см. ниже
  math: false                # false — автоопределение, true — подключать на всех страницах с базовым шаблоном
  mermaid: false             # как и math, можно переопределить для страницы

  profileMode:
    enabled: true
    title: "Заголовок"
    subtitle: "Подзаголовок (markdown)"
    imageUrl: "/avatar.jpg"
    imageHeight: 150
    imageWidth: 150
    latestPostsCount: 6      # сколько свежих постов показывать в сетке

  cover:
    hidden: false
    hiddenInList: false
    hiddenInSingle: false

  socialIcons:
    - name: github
      url: "https://github.com/<you>"
    - name: telegram
      url: "https://t.me/<you>"

  # Логотип в шапке. `iconDark` опционален: если задан, в разметку идут обе
  # картинки, а лишнюю прячет CSS по теме. Если нет — картинка одна на обе темы.
  label:
    text: "Название"        # по умолчанию site.Title
    icon: "/logo.svg"
    iconDark: "/logo-dark.svg"
    iconWidth: 25
    iconHeight: 32

  # Favicon'ы. К любой из трёх иконок можно добавить парную с суффиксом
  # `_dark` — тогда они разводятся по prefers-color-scheme.
  assets:
    favicon: "/favicon.svg"
    favicon_dark: "/favicon-dark.svg"
    favicon16x16: "/favicon-16.png"
    favicon16x16_dark: "/favicon-16-dark.png"
    favicon32x32: "/favicon-32.png"
    favicon32x32_dark: "/favicon-32-dark.png"
    apple_touch_icon: "/apple-touch-icon.png"
    safari_pinned_tab: "/mask-icon.svg"
    safari_pinned_tab_color: "#0b7285"

  # Related posts под статьёй (использует встроенный Hugo-механизм site.RegularPages.Related).
  # Конфигурация ранжирования — в верхнем `related:` блоке hugo.yaml.
  ShowRelatedPosts: true
  relatedMax: 4

  # Кнопки «Поделиться» под статьёй: Telegram, X (Twitter), LinkedIn, Email, copy-link.
  ShowShareButtons: false
  ShareButtons: [telegram, twitter, linkedin, email, copy]

  # Авторская приписка под текстом поста (подписка, закрытый проект, курс…).
  # Рендерится только на постах, per-page выкл — фронтматтер `endnote: false`.
  # postEndnote:
  #   enabled: true
  #   icon: "lock"                 # имя иконки из _partials/svg.html, опционально
  #   title: "Заголовок"           # опционально
  #   text: "Текст с **markdown**" # опционально
  #   url: "https://example.com/"  # обязателен, без него блок не рендерится
  #   linkText: "Что там"
  #   nofollow: true               # по умолчанию true для внешних ссылок
  #   note: "Ещё [ссылки](…)"      # вторая строка под чертой, тише основной

  # Ссылка «Редактировать пост» под статьёй (PaperMod-совместимая семантика).
  editPost:
    URL: "https://github.com/<you>/<your-site>/edit/main/content"
    Text: "Suggest changes"
    appendFilePath: true

  # Telegram-канал — выводится как <meta property="te:channel">.
  # Используется Telegram Instant View и при превью ссылок в Telegram.
  telegramChannel: "@your_channel"

  # Рендерер математики: "mathjax" (по умолчанию) или "katex".
  # mathRenderer: "katex"

  # Короткий SHA коммита для футера (опционально). Можно подставлять
  # вручную или через ENV HUGO_COMMIT=$(git rev-parse --short HEAD) hugo.
  # commit: "abc1234"
  # commitURL: "https://github.com/<you>/<repo>/commit/%s"

  # AVIF в render-image (опт-ин). По умолчанию выключен, так как не все
  # сборки Hugo корректно его кодируют. Включи и проверь, что
  # `.avif` файлы в public/ не пустые.
  # renderImageAvif: true
  # renderImageAvifQ: 60      # качество AVIF (1–100), 60 норм
  # renderImageWebpQ: 85      # качество WebP, 85 норм
  # renderImageMaxW:  1200    # max ширина после resize, px

  # PWA: manifest + service worker + offline-страница.
  # PWA:
  #   enabled: true
  #   manifestPath: "/manifest.json"
  #   themeColor: "#24273a"

  # RSS главной: полный текст постов и стили в content:encoded.
  # rssFullContent: true
  # rssLimit: 20
```

## Логотип и favicon по темам

Без `label.icon` и `label.iconDark` в шапке остаётся текстовая ссылка на главную. Если есть знак, на узком экране виден только он. `iconWidth` и `iconHeight` задают размер области в пикселях, знак сохраняет пропорции. Для аватара профиля используй `imageWidth` и `imageHeight` (по умолчанию 160 × 160). `profileMode.buttons` выводятся как обычные ссылки.

Для внутренних пунктов `menus.main` используй `pageRef`, например `pageRef: /posts`. Так Hugo распознаёт текущую страницу. Без пунктов меню тема не выводит пустую навигацию.

Знак самой темы одноцветный и одинаково работает на светлом и на тёмном фоне, но свой логотип таким бывает не всегда: цветной знак на тёмном фоне тонет. Поэтому у логотипа и у favicon'ов есть парные варианты.

Логотип переключает CSS. Задай `params.label.iconDark` — в разметку пойдут обе картинки, а лишнюю спрячет правило по `data-theme`. Это сознательно не JS: шапка рисуется до того, как скрипты отработают, и подмена `src` по событию давала бы моргание не тем логотипом на каждой загрузке. Цена — оба файла грузятся. Для логотипа в пару килобайт это дешевле, чем `<picture>`; если файл заметно больше, это уже не логотип.

Favicon разводит `media="(prefers-color-scheme: …)"` прямо в `<head>` — чистый HTML, работает без скриптов. У него одно ограничение, зато существенное: media знает про системную схему, а не про переключатель в шапке. Поэтому когда читатель выбрал тему руками, ссылки переписывает `theme-toggle.js`, а в режиме `auto` возвращает управление media-запросу. Без JS иконка следует за системой — это разумный дефолт, а не поломка.

Пары независимы: можно задать `favicon_dark`, не задавая `favicon32x32_dark`. Иконка без пары выводится как раньше, без `media`. `apple-touch-icon` и `mask-icon` пар не имеют намеренно — iOS рисует иконку на своей плашке и media у неё не читает, а `mask-icon` одноцветный по устройству, цвет задаётся параметром `safari_pinned_tab_color`.

## Где показывать запись

Главная, поисковый индекс и RSS главной выбирают страницы по `type` из `params.mainSections`. По умолчанию Hugo берёт тип из имени раздела. Флаги во фронтматтере действуют независимо:

| Параметр | Действие |
|---|---|
| `pinned: true` | Показывает запись со звездой первой на главной и в начале своей страницы `/posts/`. Не переносит её между страницами пагинации. |
| `hiddenInHomeList: true` | Исключает из блока свежих постов. |
| `searchHidden: true` | Исключает из поискового индекса. |
| `private: true` | Исключает из RSS главной. Не защищает саму страницу и не исключает её из поиска. |

Эти флаги не ограничивают доступ к содержимому. Не публикуй конфиденциальные данные в статическом сайте.

## Обложки

Если начал с примера «Первая запись», перенеси `content/posts/hello.md` в `content/posts/hello/index.md`. Положи рядом `cover.jpg` и добавь во фронтматтер:

```yaml
cover:
  image: cover.jpg
  alt: "Стойки в серверной"
  caption: "Первый машинный зал"
  linkFullImages: true
```

Для `image: cover.jpg` тема ищет файл по точному пути: сначала среди ресурсов страницы, затем в `assets/covers/` и `assets/`. Если ресурса нет, адрес считается от корня сайта, а при `relative: true` — от URL статьи. Путь `/images/cover.jpg` сразу указывает на `static/images/cover.jpg` с учётом `baseURL`. Внешние URL передаются без обработки.

Для локальных ресурсов JPEG, PNG и WebP Hugo создаёт миниатюры и адаптивные варианты. В статье предзагрузка и `<picture>` используют один набор размеров. Для SVG положи рядом одноимённый `.png`, `.jpg` или `.webp`, чтобы соцсети получили растровое превью. Для статической или внешней картинки размеры в Open Graph можно задать через `cover.width` и `cover.height`.

Флаги работают в `params.cover` сайта и `cover` страницы. Значение `true` на любом уровне скрывает обложку:

- `hiddenInList` — на главной и в списках;
- `hiddenInSingle` — в статье и её предзагрузке;
- `hidden` — везде, включая RSS и метаданные записи.

Первые два флага не отключают RSS и превью для соцсетей. В RSS для ресурса Hugo доступны `enclosure` и `media:thumbnail`, для остальных адресов — только `media:thumbnail`. Если у записи нет подходящего превью, `params.cover.defaultImage: fallback.jpg` задаёт запасное изображение из `assets/covers/` для соцсетей, но не для статьи или RSS.

## Оглавление и режим чтения

Ширина текста ограничена `--content-width` (720 px), обложка остаётся широкой. Тема показывает оглавление, если Hugo включил в него хотя бы два заголовка. При ширине контейнера от `64rem` список закреплён справа, на узких экранах он находится над статьёй. Раскрытый список на телефоне прокручивается вместе со страницей.

Для постов оглавление включено по умолчанию. В `params` можно задать `ShowToc: false` или `tocOpen: true`. Во фронтматтере страницы `toc: true` или `ShowToc: true` включают оглавление, `disableToc: true`, `toc: false` или `ShowToc: false` отключают его. `tocOpen` задаёт начальное состояние, а `disableAnchoredHeadings: true` убирает ссылки `#` у заголовков независимо от оглавления.

Нажми `f` на странице любого поста — включится фокус-режим: скроет шапку, футер, share, related, toc, post-nav и cover, оставит только заголовок, мета и текст. Esc или повторное `f` — выйти. Переключение работает без сторонних библиотек.

## Код, формулы и схемы

Кнопка копирует исходник блока без нумерации Chroma. Hugo убирает все конечные переводы строк из `.Inner`, поэтому тема возвращает один перевод строки для непустого блока. Пустые строки внутри блока и табуляция сохраняются.

По умолчанию тема ищет в исходнике разделители формул (`$$`, `\[`, `\(`) и подключает Mermaid для блоков `mermaid` без готового SVG. Настройки `params.math` и `params.mermaid` со значением `true` принудительно подключают библиотеки. Значение `false` в конфиге сайта сохраняет автоопределение.

Во фронтматтере `math` и `mermaid` имеют приоритет: `true` подключает соответствующую библиотеку, `false` отключает даже при наличии кода или формул. Это удобно для статей о синтаксисе. Готовые SVG остаются на странице. По умолчанию библиотеки загружаются с jsDelivr.

Для MathJax и KaTeX включи в `hugo.yaml` защиту формул от разбора Markdown:

```yaml
markup:
  goldmark:
    extensions:
      passthrough:
        enable: true
        delimiters:
          block: [['$$', '$$'], ['\[', '\]']]
          inline: [['\(', '\)']]
```

Для строчных формул используй `\(x + y\)`, для отдельных блоков — `$$…$$` или `\[…\]`. Не оставляй `=` на отдельной строке: Goldmark может принять её за подчёркивание заголовка даже с `passthrough`.

**При обновлении:** замени старые MathJax-формулы `$…$` на `\(…\)`. Одиночные доллары теперь остаются в тексте в обоих рендерерах, чтобы цены вроде `$10` и `$20` не превращались в формулу.

### Готовые схемы и формулы

Тема умеет использовать готовые файлы сайта. Она не включает генератор схем или формул. Для работы в браузере эти файлы не обязательны.

- Mermaid: в `assets/mermaid/` положи `<hash>.svg` и при необходимости `<hash>.dark.svg`. `hash` — SHA-256 от содержимого блока после `strings.TrimSpace`. Нужен как минимум светлый SVG. Он вставляется прямо в HTML, поэтому используй только доверенные файлы. При смене палитры перегенерируй их в проекте сайта.
- Для внешних обработчиков без JavaScript можно добавить `assets/mermaid/<hash>.png` к готовой схеме и `assets/math/<hash>.png` для формул. Для формулы хеш считается от `block|<tex>` или `inline|<tex>`, где `<tex>` — точное значение `.Inner` из хука Goldmark. Для строчной формулы подготовь PNG с двукратным разрешением.

Если PNG найден, хук указывает его URL в `data-png`. Чтобы использовать этот атрибут в Telegram Instant View, допиши соответствующее правило в шаблоне своего сайта.

## PWA

Включи `params.PWA.enabled: true`, добавь `static/manifest.json` и `content/offline.md` по образцу `exampleSite`. Область действия Service Worker совпадает с каталогом `sw.js`. Для публикации в подкаталоге используй в манифесте пути относительно самого файла.

Для страниц воркер сначала обращается к сети, для статики сначала проверяет кеш и обновляет его в фоне. В кеше до 100 записей плюс `/offline/`. Имена кешей включают путь сайта и версию `CACHE` из `assets/js/sw.js`. Старый общий кеш `mishka-v1` воркер не читает и не удаляет: неизвестно, какой установке он принадлежит.

## Данные проекта

- `data/projects.yaml` — проекты для главной при `params.profileMode.enabled: true`. Блок настраивается через `params.homeSections.projects`: `enabled` (по умолчанию `true`), `featuredOnly` (`false`), `limit` (`6`) и `moreLink`. Для отдельной страницы создай `content/projects.md` с `layout: projects`.

  ```yaml
  - name: my-tool
    url: https://github.com/user/my-tool
    desc: "Описание одной строкой."
    lang: Go
  ```

- `data/category_colors.yaml` (опционально) — цвета категорий. Ключ должен совпадать с отображаемым названием категории (`.LinkTitle`), включая регистр:

  ```yaml
  OS:      "#0ea5e9"
  Tools:   "#22c55e"
  SRE:     "#ef4444"
  DevOps:  "#a855f7"
  ```

## Поиск

1. Добавь `JSON` в `outputs.home` в `hugo.yaml`:

   ```yaml
   outputs:
     home: [HTML, RSS, JSON]
   ```

2. Создай `content/search.md`:

   ```markdown
   ---
   title: "Поиск"
   layout: "search"
   url: "/search/"
   ---
   ```

3. При необходимости создай `data/fuse.yaml` по [примеру демосайта](./exampleSite/data/fuse.yaml):

   ```yaml
   threshold: 0.35
   includeMatches: false
   ```

   Hugo сохраняет регистр ключей в `data/`. Устаревший вариант `params.fuseOpts` используется только при отсутствии настроек в `data/fuse.yaml`: Hugo приводит его ключи к нижнему регистру, поэтому параметры вроде `includeMatches` не распознаются.

Fuse.js (v7, basic) подключается только на странице `/search/`. Индекс берётся для текущего языка. `searchHidden: true` во фронтматтере исключает запись из индекса, но не закрывает доступ к статье. В выдаче отображаются первые 100 совпадений.

## Telegram Instant View

Тема предоставляет разметку и метаданные, которые может использовать шаблон Telegram:

- семантический `<article>` с `<h1 class="post__title">` и `<div class="post__content">`;
- `og:title`, `og:description` и при наличии превью `og:image` с доступными размерами и подписью;
- `article:published_time`, `article:modified_time`, `article:author`, `article:tag`, `article:section`;
- `te:channel` (если задан `params.telegramChannel`).

Чтобы IV-кнопка появилась под ссылками, нужен **Instant View Template** на стороне Telegram. Готовый стартовый template для этой темы лежит в [`docs/telegram-instant-view.iv`](./docs/telegram-instant-view.iv).

Процесс:

1. Открой [Instant View Editor](https://instantview.telegram.org/my).
2. Вставь URL любого своего поста.
3. В колонку «Template» скопируй содержимое `docs/telegram-instant-view.iv`.
4. Поправь `?path` с учётом префикса сайта и языка. Проверь автора, обложку, код, схемы и формулы на реальных статьях.
5. Отправь шаблон на рассмотрение в Telegram. Публикация сайта сама по себе не включает Instant View. Правила и доступность функции определяет [Telegram](https://instantview.telegram.org/docs).

## Шорткоды

```markdown
{{< callout type="note" title="Заголовок (опц.)" >}}
Текст с **markdown**.
{{< /callout >}}
```

Доступные `type`: `note`, `tip`, `important`, `warn`, `danger`.

Альтернатива — обычный markdown в GitHub-стиле (рендерит тот же `.callout` через `render-blockquote.html`):

```markdown
> [!NOTE]
> Содержимое заметки.

> [!TIP] Кастомный заголовок
> Если хочется свой заголовок, припишите его после типа.
```

Поддерживаемые типы alerts: `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`. Дефолтные заголовки берутся из i18n-строк `alert_note`, `alert_tip`, `alert_important`, `alert_warning`, `alert_danger`.

Парные (с `.Inner`):

```markdown
{{< refresh-banner date="2026-05-23" >}}Что обновилось.{{< /refresh-banner >}}
{{< collapse summary="Показать детали" >}}…{{< /collapse >}}
{{< thin-place author="Кто-то" >}}Эпиграф.{{< /thin-place >}}
{{< tr "Перевод цитаты" >}}«Original quote»{{< /tr >}}
```

`tr` — цитата на языке оригинала с переводом по наведению или по тапу. Перевод лежит в разметке текстом, поэтому его читают скринридеры, а в RSS, Telegram Instant View и при печати он виден в скобках сразу за оригиналом. Язык оригинала по умолчанию `en`, другой задаётся через `lang`: `{{< tr text="Перевод" lang="de" >}}«Zitat»{{< /tr >}}`.

Одиночные:

```markdown
{{< kbd "Cmd+Shift+P" >}}
{{< telegram-cta channel="@your_channel" title="Подпишись" >}}
{{< figure src="/img/x.png" alt="…" caption="…" >}}
{{< audio src="/media/episode.mp3" caption="Эпизод 12" >}}
{{< video src="/media/demo.mp4" poster="/media/demo.jpg" >}}
```

Пути `src` в `figure`, `audio` и `video`, а также `poster` в `video` с начальным `/` считаются от `baseURL`. Например, при публикации в `/blog/` файл `static/media/demo.mp4` получит адрес `/blog/media/demo.mp4`. Относительные пути без `/` остаются относительно страницы. Файлы из примеров добавь в свой проект самостоятельно.

Bidi-обёртки (для смешанных направлений в одном посте):

```markdown
{{< ltr >}}https://example.com/path{{< /ltr >}}
{{< rtl lang="ar" >}}مرحبا{{< /rtl >}}
```

Raw HTML — когда нужно вставить произвольный фрагмент без markdown-обработки:

```markdown
{{< rawhtml >}}
<div class="embed">…любой HTML…</div>
{{< /rawhtml >}}
```

`rawhtml` передаёт содержимое без экранирования, даже если `markup.goldmark.renderer.unsafe` выключен. Для шорткода менять настройку не нужно. Используй его только для доверенного HTML.

## Хуки для расширения

В проекте, использующем тему, эти partial-хуки подхватываются без оверрайда всего шаблона:

- `layouts/_partials/extend_head.html` — добавить своё в конец `<head>`.
- `layouts/_partials/extend_footer.html` — добавить своё перед `</body>` (после всех скриптов темы).
- `layouts/_partials/extend_post_content.html` — вставить блок после статьи, похожих материалов и комментариев, внутри контейнера single-страницы.
- `layouts/_partials/comments.html` — подключить свою систему комментариев. По умолчанию файл пуст. Шаблон `single.html` вызывает его при `params.ShowComments: true`. Во фронтматтере `comments: true` или `comments: false` переопределяет настройку сайта.

**При обновлении:** если раньше твой `comments.html` выводился без настройки, добавь `ShowComments: true` в `params`. Без этого вызов теперь пропускается.

Например, для Giscus сгенерируй код подключения для своего репозитория и категории обсуждений на [giscus.app](https://giscus.app/). Вставь полученный `<script>` в `layouts/_partials/comments.html` своего сайта.

## Архитектура

- `layouts/baseof.html` — каркас (doctype, head, body, header/main/footer).
- `layouts/{home,list,single,404,search,taxonomy,term}.html` — страницы.
- `layouts/_partials/` — header, footer, profile, projects, latest_posts, post_card, toc, breadcrumbs, ...
- `layouts/_shortcodes/` — все шорткоды темы.
- `layouts/_default/_markup/` — render-hooks для codeblock, image, link, mermaid.
- `assets/css/vendor/mishka-ds/` — цвет, типографика, каркас, компоненты и обвязка сайта из дизайн-системы (см. ниже). В теме не правится.
- [`layouts/_partials/head.html`](./layouts/_partials/head.html) собирает CSS через Hugo Pipes. Токены, шрифты, базовые стили, каркас и `assets/css/header.css` встраиваются в HTML. Компоненты, Chroma, печать и `assets/css/modules/*.css` попадают во внешний файл `mishka.css` с отпечатком в production.
- `assets/css/rss-inline.css` и `layouts/redirect.html` используют автономные стили: у RSS-ридера и страницы перенаправления нет основного CSS сайта. При смене палитры проверь их отдельно.
- Сетка статьи и оформление оглавления приходят из `assets/css/vendor/mishka-ds/components.css`, подсветка кода для обеих тем — из `assets/css/vendor/mishka-ds/chroma.css`.
- `assets/js/` — `theme-toggle.js`, `code-copy.js`, `toc-active.js`, `search.js` + `vendor/fuse.basic.min.js`.
- SVG-иконки встроены в `layouts/_partials/svg.html` (карта по именам).
- `static/fonts/{ibm-plex-sans,iosevka}/` — self-hosted шрифты системы, unicode-range сабсеты (latin, latin-ext, cyrillic, cyrillic-ext; у моноширинного latin-ext нет).
- `i18n/{ru,en}.yaml` — строки интерфейса.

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

## Лицензия

PolyForm Noncommercial 1.0.0 — см. [LICENSE](./LICENSE). Копии темы, полученные под MIT до перехода на дизайн-систему, сохраняют эту лицензию. Шрифты в `static/fonts/` — чужие, SIL OFL 1.1, тексты лицензий лежат рядом с ними.
