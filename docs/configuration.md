# Конфигурация

Добавь нужные параметры в существующий блок `params` в `hugo.yaml`. Все они необязательны. Положи логотип, аватар и иконки в `static/` своего сайта или удали соответствующие настройки.

Рабочий пример — [exampleSite/hugo.yaml](../exampleSite/hugo.yaml). Его `themesDir` рассчитан на разработку в этом репозитории. Для комментариев, поиска и PWA нужны [дополнительные шаги](./integrations.md).

```yaml
params:
  author: "Your Name"
  mainSections: [posts]      # типы материалов для главной, архива, поиска и RSS
  defaultTheme: auto         # auto | light | dark — стартовое значение тогглера
  ShowReadingTime: true
  ShowArchiveYearCount: false # число статей под годом в архиве
  ShowCodeCopyButtons: true
  ShowPostNavLinks: true
  ShowFooterNav: true        # средняя колонка футера с меню (menus.footer, иначе menus.main)
  ShowComments: false        # для комментариев нужен свой partial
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

Чтобы под каждым годом в архиве (`layout: archives`) появилось число статей, например «27 статей», включи `params.ShowArchiveYearCount: true`. По умолчанию счётчики выключены. Общий итог в шапке архива виден всегда.

## Логотип и favicon по темам

Без `label.icon` и `label.iconDark` в шапке остаётся текстовая ссылка на главную. Если есть знак, на узком экране виден только он. `iconWidth` и `iconHeight` задают размер области в пикселях, знак сохраняет пропорции. Для аватара профиля используй `imageWidth` и `imageHeight` (по умолчанию 160 × 160). `profileMode.buttons` выводятся как обычные ссылки.

Для внутренних пунктов `menus.main` используй `pageRef`, например `pageRef: /posts`. Так Hugo распознаёт текущую страницу. Без пунктов меню тема не выводит пустую навигацию.

Знак самой темы одноцветный и одинаково работает на светлом и на тёмном фоне, но свой логотип таким бывает не всегда: цветной знак на тёмном фоне тонет. Поэтому у логотипа и у favicon'ов есть парные варианты.

Логотип переключает CSS. Задай `params.label.iconDark` — в разметку пойдут обе картинки, а лишнюю спрячет правило по `data-theme`. Это сознательно не JS: шапка рисуется до того, как скрипты отработают, и подмена `src` по событию давала бы моргание не тем логотипом на каждой загрузке. Цена — оба файла грузятся. Для логотипа в пару килобайт это дешевле, чем `<picture>`; если файл заметно больше, это уже не логотип.

Favicon разводит `media="(prefers-color-scheme: …)"` прямо в `<head>` — чистый HTML, работает без скриптов. У него одно ограничение, зато существенное: media знает про системную схему, а не про переключатель в шапке. Поэтому когда читатель выбрал тему руками, ссылки переписывает `theme-toggle.js`, а в режиме `auto` возвращает управление media-запросу. Без JS иконка следует за системой — это разумный дефолт, а не поломка.

Пары независимы: можно задать `favicon_dark`, не задавая `favicon32x32_dark`. Иконка без пары выводится как раньше, без `media`. `apple-touch-icon` и `mask-icon` пар не имеют намеренно — iOS рисует иконку на своей плашке и media у неё не читает, а `mask-icon` одноцветный по устройству, цвет задаётся параметром `safari_pinned_tab_color`.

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
