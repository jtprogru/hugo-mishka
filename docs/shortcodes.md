# Шорткоды

## Врезки и предупреждения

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

## Парные шорткоды с `.Inner`

```markdown
{{< refresh-banner date="2026-05-23" >}}Что обновилось.{{< /refresh-banner >}}
{{< collapse summary="Показать детали" >}}…{{< /collapse >}}
{{< thin-place author="Кто-то" >}}Эпиграф.{{< /thin-place >}}
{{< tr "Перевод цитаты" >}}«Original quote»{{< /tr >}}
```

`tr` — цитата на языке оригинала с переводом по наведению или по тапу. Перевод лежит в разметке текстом, поэтому его читают скринридеры, а в RSS, Telegram Instant View и при печати он виден в скобках сразу за оригиналом. Язык оригинала по умолчанию `en`, другой задаётся через `lang`: `{{< tr text="Перевод" lang="de" >}}«Zitat»{{< /tr >}}`.

## Одиночные шорткоды

```markdown
{{< kbd "Cmd+Shift+P" >}}
{{< telegram-cta channel="@your_channel" title="Подпишись" >}}
{{< figure src="/img/x.png" alt="…" caption="…" >}}
{{< audio src="/media/episode.mp3" caption="Эпизод 12" >}}
{{< video src="/media/demo.mp4" poster="/media/demo.jpg" >}}
```

Пути `src` в `figure`, `audio` и `video`, а также `poster` в `video` с начальным `/` считаются от `baseURL`. Например, при публикации в `/blog/` файл `static/media/demo.mp4` получит адрес `/blog/media/demo.mp4`. Относительные пути без `/` остаются относительно страницы. Файлы из примеров добавь в свой проект самостоятельно.

## Направление текста

```markdown
{{< ltr >}}https://example.com/path{{< /ltr >}}
{{< rtl lang="ar" >}}مرحبا{{< /rtl >}}
```

## HTML без обработки Markdown

```markdown
{{< rawhtml >}}
<div class="embed">…любой HTML…</div>
{{< /rawhtml >}}
```

`rawhtml` передаёт содержимое без экранирования, даже если `markup.goldmark.renderer.unsafe` выключен. Для шорткода менять настройку не нужно. Используй его только для доверенного HTML.
