# Установка Mishka

## Требования

- Hugo **0.170.0 или новее**. Достаточно стандартной сборки. Версию можно проверить командой `hugo version`.
- Git для подключения темы. Для сборки сайта не нужны Go и Node.js.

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

Дальше можно [настроить главную](./configuration.md), [добавить обложку](./posts.md#обложки) или [подключить поиск](./integrations.md#поиск).

## Особенности

- Mobile-first вёрстка, отзывчивая от 320px до широких десктопов.
- Светлая / тёмная тема: авто по `prefers-color-scheme` + ручной 3-state-тогглер (`auto / light / dark`), сохраняется в `localStorage`, без FOUC.
- Палитра Catppuccin (Latte и Macchiato) с акцентом Sapphire. О характере блога и иллюстрациях — в [BRANDING.md](../BRANDING.md).
- Типографика из дизайн-системы, ширина текста статьи до 720 px.
- Главная: profile-hero + сетка проектов из `data/projects.yaml` + сетка свежих постов с превью.
- Блоки кода с языком и кнопкой копирования. Для JPEG, PNG и WebP из ресурсов статьи — `<picture>` с WebP и опциональным AVIF.
- Закреплённое оглавление с подсветкой текущего раздела при прокрутке.
- [Шорткоды](./shortcodes.md): `callout` (note/tip/important/warn/danger), `refresh-banner`, `telegram-cta`, `thin-place`, `tr`, `kbd`, `figure`, `audio`, `video`, `collapse`.
- Подсветка кода Chroma: одна таблица стилей для обеих тем.
- Поиск через Fuse.js (опционально).
- Автоматическое подключение Mermaid и MathJax/KaTeX по содержимому страницы или явной настройке.
- Цвета категорий из `data/category_colors.yaml`.
- Self-hosted шрифты из дизайн-системы (IBM Plex Sans + Iosevka), unicode-range сабсеты, `font-display: swap`, без Google Fonts.
- Навигация с клавиатуры, видимый фокус, ARIA-разметка и `prefers-reduced-motion`.
- Основные стили подключаются до первой отрисовки, в том числе без JavaScript.
- Сборка стилей и скриптов через Hugo Pipes.
