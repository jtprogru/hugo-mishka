# Дополнительные возможности и интеграции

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

3. При необходимости создай `data/fuse.yaml` по [примеру демосайта](../exampleSite/data/fuse.yaml):

   ```yaml
   threshold: 0.35
   includeMatches: false
   ```

   Hugo сохраняет регистр ключей в `data/`. Устаревший вариант `params.fuseOpts` используется только при отсутствии настроек в `data/fuse.yaml`: Hugo приводит его ключи к нижнему регистру, поэтому параметры вроде `includeMatches` не распознаются.

Fuse.js (v7, basic) подключается только на странице `/search/`. Индекс берётся для текущего языка. `searchHidden: true` во фронтматтере исключает запись из индекса, но не закрывает доступ к статье. В выдаче отображаются первые 100 совпадений.

## Внутренние переходы в GA4

Если в production-сборке задан `services.googleAnalytics.id`, тема ставит в очередь GA4 событие `internal_link_click` при клике по внутренней ссылке. У события два пользовательских параметра:

- `link_location`: `body` для ссылки в тексте или `related` для ссылки в блоке «Похожие»;
- `link_path`: путь назначения без строки запроса и фрагмента. Для `/post/?ref=example#part` это `/post/`.

Ссылки на другие сайты и переходы по якорям текущей страницы не учитываются. Переход не ждёт ответа GA4, поэтому событие отражает клик, а не подтверждённое открытие страницы.

Для проверки открой в DebugView одно и то же событие после кликов из обоих мест. Чтобы сравнить их в отчётах, зарегистрируй `link_location` и `link_path` как [специальные параметры уровня события](https://support.google.com/analytics/answer/14239696?hl=ru), если они ещё не настроены.

## PWA

Включи `params.PWA.enabled: true`, добавь [static/manifest.json](../exampleSite/static/manifest.json) и [content/offline.md](../exampleSite/content/offline.md) по образцу `exampleSite`. Область действия Service Worker совпадает с каталогом `sw.js`. Для публикации в подкаталоге используй в манифесте пути относительно самого файла.

Для страниц воркер сначала обращается к сети, для статики сначала проверяет кеш и обновляет его в фоне. В кеше до 100 записей плюс `/offline/`. Имена кешей включают путь сайта и версию `CACHE` из `assets/js/sw.js`. Старый общий кеш `mishka-v1` воркер не читает и не удаляет: неизвестно, какой установке он принадлежит.

## Telegram Instant View

Тема предоставляет разметку и метаданные, которые может использовать шаблон Telegram:

- семантический `<article>` с `<h1 class="post__title">` и `<div class="post__content">`;
- `og:title`, `og:description` и при наличии превью `og:image` с доступными размерами и подписью;
- `article:published_time`, `article:modified_time`, `article:author`, `article:tag`, `article:section`;
- `te:channel` (если задан `params.telegramChannel`).

Чтобы IV-кнопка появилась под ссылками, нужен **Instant View Template** на стороне Telegram. Готовый стартовый template для этой темы лежит в [`docs/telegram-instant-view.iv`](./telegram-instant-view.iv).

Процесс:

1. Открой [Instant View Editor](https://instantview.telegram.org/my).
2. Вставь URL любого своего поста.
3. В колонку «Template» скопируй содержимое `docs/telegram-instant-view.iv`.
4. Поправь `?path` с учётом префикса сайта и языка. Проверь автора, обложку, код, схемы и формулы на реальных статьях.
5. Отправь шаблон на рассмотрение в Telegram. Публикация сайта сама по себе не включает Instant View. Правила и доступность функции определяет [Telegram](https://instantview.telegram.org/docs).

## Хуки для расширения

В проекте, использующем тему, эти partial-хуки подхватываются без оверрайда всего шаблона:

- `layouts/_partials/extend_head.html` — добавить своё в конец `<head>`.
- `layouts/_partials/extend_footer.html` — добавить своё перед `</body>` (после всех скриптов темы).
- `layouts/_partials/extend_post_content.html` — вставить блок после статьи, похожих материалов и комментариев, внутри контейнера single-страницы.
- `layouts/_partials/comments.html` — подключить свою систему комментариев. По умолчанию файл пуст. Шаблон `single.html` вызывает его при `params.ShowComments: true`. Во фронтматтере `comments: true` или `comments: false` переопределяет настройку сайта.

**При обновлении:** если раньше твой `comments.html` выводился без настройки, добавь `ShowComments: true` в `params`. Без этого вызов теперь пропускается.

Например, для Giscus сгенерируй код подключения для своего репозитория и категории обсуждений на [giscus.app](https://giscus.app/). Вставь полученный `<script>` в `layouts/_partials/comments.html` своего сайта.
