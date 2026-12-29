# Mishka

Самостоятельная Hugo-тема для [jtprog.ru](https://jtprog.ru) — без зависимостей от других тем, с акцентом на читаемость длинных технических постов, mobile-first вёрстку и оригинальный дизайн.

> README описывает ветку `main`. Изменения после последнего тега — в [CHANGELOG.md](./CHANGELOG.md). До версии 1.0 параметры темы и шорткоды могут меняться.

## Особенности

- Mobile-first вёрстка, отзывчивая от 320px до широких десктопов.
- Светлая / тёмная тема: авто по `prefers-color-scheme` + ручной 3-state-тогглер (`auto / light / dark`), сохраняется в `localStorage`, без FOUC.
- Палитра Catppuccin (Latte и Macchiato) с акцентом Sapphire. О характере блога и иллюстрациях — в [BRANDING.md](./BRANDING.md).
- Типографика из дизайн-системы, ширина текста статьи до 720 px.
- Главная: profile-hero + сетка проектов из `data/projects.yaml` + сетка свежих постов с превью.
- Render-hooks для codeblock (язык в углу + copy-кнопка) и изображений (`<picture>` с AVIF/WebP).
- Sticky-TOC с активной секцией по scroll.
- Шорткоды: `callout` (note/tip/important/warn/danger), `refresh-banner`, `telegram-cta`, `thin-place`, `tr`, `kbd`, `figure`, `audio`, `video`, `collapse`.
- Подсветка кода Chroma: одна таблица стилей для обеих тем.
- Поиск через Fuse.js (опционально).
- Автоматическое подключение Mermaid и MathJax/KaTeX по содержимому страницы или явной настройке.
- Цвета категорий из `data/category_colors.yaml`.
- Self-hosted шрифты из дизайн-системы (IBM Plex Sans + Iosevka), unicode-range сабсеты, `font-display: swap`, без Google Fonts.
- Навигация с клавиатуры, видимый фокус, ARIA-разметка и `prefers-reduced-motion`.
- Основные стили подключаются до первой отрисовки, в том числе без JavaScript.
- Только Hugo Pipes, никаких сборщиков и `node_modules`.

## Требования

- Hugo **0.170.0 или новее**. Достаточно стандартной сборки. Версию можно проверить командой `hugo version`.
- Для Hugo Modules дополнительно нужны Git и Go (в [go.mod](./go.mod) указана версия 1.26.3). Для установки через Git-подмодуль Go не нужен. Сборка сайта не требует Node.js.

## Локальная разработка темы

Версия Hugo для разработки зафиксирована в `mise.toml`. Если используете [mise](https://mise.jdx.dev/), выполните из корня репозитория:

```bash
make install  # установить зафиксированную версию Hugo
make version  # проверить активную версию
make dev      # запустить демосайт
```

Если Hugo уже доступен в `PATH`, можно сразу выполнить `make dev` без mise.
Откройте <http://localhost:1313/>. Hugo покажет `exampleSite` с черновиками и обновит страницу при изменении темы.

Чтобы установить последнюю стабильную версию Hugo и записать её точный номер в `mise.toml`, выполните `make update-hugo` (или `make update`). Затем запустите `make check` и добавьте обновлённый `mise.toml` в коммит.

- `make check` — проверить сборку в памяти. Предупреждения Hugo считаются ошибками.
- `make build` — собрать минифицированный сайт в `exampleSite/public/`.
- `make clean` — удалить `exampleSite/public/` и `exampleSite/resources/_gen/`.
- `make` — показать все команды.

### Регрессионные проверки темы

`make test` собирает временные сайты из текущей темы, проверяет их в Chromium и тестирует синхронизацию DS в одноразовой копии. Для тестов нужны Node.js 22+ и тестовые зависимости. Соседний клон DS не требуется. Установка из корня темы:

```bash
npm install --prefix tests --no-package-lock
./tests/node_modules/.bin/playwright install chromium
make test
```

Mermaid, MathJax и KaTeX в тестах загружаются из локальных пакетов. Для проверки другой версии Hugo укажи `make test HUGO=/путь/к/hugo`.

Тест `MSH-07` открывает главную, статью и статью с обложкой в новых контекстах Chromium (1440 × 850) с локального сервера. Для каждой страницы он измеряет FCP и LCP в мс и суммирует сдвиги без недавнего ввода при обычной загрузке и задержке CSS на 700 мс. Порог суммы сдвигов — 0,1. Это проверка стабильности разметки, а не полевые Core Web Vitals: при медленной загрузке таблицы стилей браузер дольше ждёт первой отрисовки.

## Установка

Для нового сайта выполни:

```bash
hugo new site blog --format yaml
cd blog
git init
```

Замени содержимое `hugo.yaml` на минимальную конфигурацию. Если сайт уже есть, перейди в его корень и проверь эти параметры, не заменяя свой конфиг:

```yaml
baseURL: https://example.org/blog/
title: Мой блог
defaultContentLanguage: ru
params:
  mainSections: [posts]
```

Укажи свой `baseURL` с завершающим `/`. Выбери **один** способ подключения ниже. Ключи `module` и `theme` указываются на верхнем уровне `hugo.yaml`, не внутри `params`.

### Hugo Modules

Если у сайта ещё нет `go.mod`, выполни `hugo mod init example.org/blog`, подставив путь своего модуля. Затем установи тему:

```bash
hugo mod get github.com/jtprogru/hugo-mishka@main
```

`@main` берёт текущую ветку, а `@latest` может вернуть более старый релиз. Для воспроизводимой сборки сохрани `go.mod` и `go.sum` в Git. Чтобы обновить тему, повтори `hugo mod get` и выполни `hugo mod tidy`.

Добавь в `hugo.yaml`:

```yaml
module:
  imports:
    - path: github.com/jtprogru/hugo-mishka
```

### Git-подмодуль

```bash
git submodule add https://github.com/jtprogru/hugo-mishka themes/mishka
```

В `hugo.yaml`:

```yaml
theme: mishka
```

После клонирования сайта выполни `git submodule update --init themes/mishka`. Для перехода на новую ревизию — `git submodule update --remote themes/mishka`. Сохрани в Git `.gitmodules` и ссылку на ревизию подмодуля.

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

  # RSS: полный текст постов + inline-CSS. По умолчанию on.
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

## Pinned posts

Поставь `pinned: true` во фронтматтере поста — он поднимется в начало `latest_posts` на главной и в `/posts/` (на текущей странице пагинации). В карточке появится `★`-badge и тонкая accent-полоска слева.

## Оглавление и режим чтения

Ширина текста ограничена `--content-width` (720 px), обложка остаётся широкой. Тема показывает оглавление, если Hugo включил в него хотя бы два заголовка. При ширине контейнера от `64rem` список закреплён справа, на узких экранах он находится над статьёй. Раскрытый список на телефоне прокручивается вместе со страницей.

Для постов оглавление включено по умолчанию. В `params` можно задать `ShowToc: false` или `tocOpen: true`. Во фронтматтере страницы `toc: true` или `ShowToc: true` включают оглавление, `disableToc: true`, `toc: false` или `ShowToc: false` отключают его. `tocOpen` задаёт начальное состояние, а `disableAnchoredHeadings: true` убирает ссылки `#` у заголовков независимо от оглавления.

Нажми `f` на странице любого поста — включится фокус-режим: скроет шапку, футер, share, related, toc, post-nav и cover, оставит только заголовок, мета и текст. Esc или повторное `f` — выйти. JS — ~30 строк, без зависимостей.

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

## PWA

Включи `params.PWA.enabled: true`, добавь `static/manifest.json` и `content/offline.md` по образцу `exampleSite`. Область действия Service Worker совпадает с каталогом `sw.js`. Для публикации в подкаталоге используй в манифесте пути относительно самого файла.

Для страниц воркер сначала обращается к сети, для статики сначала проверяет кеш и обновляет его в фоне. В кеше до 100 записей плюс `/offline/`. Имена кешей включают путь сайта и версию `CACHE` из `assets/js/sw.js`. Старый общий кеш `mishka-v1` воркер не читает и не удаляет: неизвестно, какой установке он принадлежит.

### Данные проекта

- `data/projects.yaml` — список проектов для сетки на главной:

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

3. По желанию — переопредели Fuse-настройки через `params.fuseOpts`:

   ```yaml
   params:
     fuseOpts:
       threshold: 0.35
       includeMatches: false
   ```

Fuse.js (v7, basic) подключается только на странице `/search/`. Индекс берётся для текущего языка. `searchHidden: true` во фронтматтере исключает запись из индекса, но не закрывает доступ к статье. В выдаче отображаются первые 100 совпадений.

## Telegram Instant View

Тема выставляет всё необходимое для Telegram, чтобы ссылки на твои посты получали кнопку «Просмотр» (Instant View) и красивое превью внутри Telegram:

- семантический `<article>` с `<h1 class="post__title">` и `<div class="post__content">`;
- `og:title` / `og:description` / `og:image` (+ `og:image:alt` / `width` / `height`, если заданы в `cover`);
- `article:published_time`, `article:modified_time`, `article:author`, `article:tag`, `article:section`;
- `te:channel` (если задан `params.telegramChannel`).

Чтобы IV-кнопка появилась под ссылками, нужен **Instant View Template** на стороне Telegram. Готовый стартовый template для этой темы лежит в [`docs/telegram-instant-view.iv`](./docs/telegram-instant-view.iv).

Процесс:

1. Открой [Instant View Editor](https://instantview.telegram.org/my).
2. Вставь URL любого своего поста.
3. В колонку «Template» скопируй содержимое `docs/telegram-instant-view.iv`.
4. Поправь правило `?path` под структуру своего сайта (если посты лежат не в `/posts/`).
5. Жми **Track Changes** → **Submit Template** — Telegram-команда ревьюит шаблоны, через несколько дней он начнёт работать для всех ссылок твоего домена.

Пока шаблон не одобрен, IV работает только в самом редакторе и в группах/каналах, где ты вручную включил его через `?` после ссылки.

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

Требует `markup.goldmark.renderer.unsafe: true` в `hugo.yaml`.

## Хуки для расширения

В проекте, использующем тему, эти partial-хуки подхватываются без оверрайда всего шаблона:

- `layouts/_partials/extend_head.html` — добавить своё в `<head>` (последним перед `</head>`).
- `layouts/_partials/extend_footer.html` — добавить своё перед `</body>` (после всех скриптов темы).
- `layouts/_partials/extend_post_content.html` — вставить блок сразу после статьи (и related-posts), внутри контейнера single-страницы.
- `layouts/_partials/comments.html` — подключить свою систему комментариев. По умолчанию файл пуст. Шаблон `single.html` вызывает его при `params.ShowComments: true`. Во фронтматтере `comments: true` или `comments: false` переопределяет настройку сайта.

**При обновлении:** если раньше твой `comments.html` выводился без настройки, добавь `ShowComments: true` в `params`. Без этого вызов теперь пропускается.

Пример переопределения в проекте:

```html
{{- /* layouts/_partials/comments.html — пример Giscus */ -}}
{{- if .IsPage -}}
<section class="comments" aria-label="{{ i18n "comments_label" }}">
  <script src="https://giscus.app/client.js"
          data-repo="user/repo"
          data-mapping="pathname"
          data-theme="preferred_color_scheme"
          crossorigin="anonymous" async></script>
</section>
{{- end -}}
```

## Архитектура

- `layouts/baseof.html` — каркас (doctype, head, body, header/main/footer).
- `layouts/{home,list,single,404,search,taxonomy,term}.html` — страницы.
- `layouts/_partials/` — header, footer, profile, projects, latest_posts, post_card, toc, breadcrumbs, ...
- `layouts/_shortcodes/` — все шорткоды темы.
- `layouts/_default/_markup/` — render-hooks для codeblock, image, link, mermaid.
- `assets/css/vendor/mishka-ds/` — цвет, типографика, каркас, компоненты и обвязка сайта из дизайн-системы (см. ниже). В теме не правится.
- [`layouts/_partials/head.html`](./layouts/_partials/head.html) собирает CSS через Hugo Pipes. Токены, шрифты, базовые стили, каркас и `assets/css/header.css` встраиваются в HTML. Компоненты, Chroma, печать и `assets/css/modules/*.css` попадают во внешний файл `mishka.css` с отпечатком в production.
- `assets/css/rss-inline.css` и `layouts/redirect.html` используют автономные стили: у RSS-ридера и страницы перенаправления нет основного CSS сайта. При смене палитры проверь их отдельно.
- Сетка статьи и оформление оглавления приходят из `vendor/mishka-ds/components.css`, подсветка кода для обеих тем — из `vendor/mishka-ds/chroma.css`.
- `assets/js/` — `theme-toggle.js`, `code-copy.js`, `toc-active.js`, `search.js` + `vendor/fuse.basic.min.js`.
- SVG-иконки — встроены в `_partials/svg.html` (path-карта по именам).
- `static/fonts/{ibm-plex-sans,iosevka}/` — self-hosted шрифты системы, unicode-range сабсеты (latin, latin-ext, cyrillic, cyrillic-ext; у моноширинного latin-ext нет).
- `i18n/{ru,en}.yaml` — строки интерфейса.

## Дизайн-система

Цвет, шрифты, ритм и компоненты приезжают из [`@jtprogru/mishka-ds`](https://github.com/jtprogru/mishka-ds) — одного источника для блога, резюме, презентаций и схем. Раньше всё это жило в теме копией, и копии расходились.

Тема не собирается npm'ом: hugo-модуль должен ставиться одной строкой, без `node_modules` и submodule'ов. Поэтому собранные слои системы лежат в репозитории вендорной копией в `assets/css/vendor/mishka-ds/`, а обновляет её скрипт:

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
