# Локальная разработка темы

Версия Hugo для разработки зафиксирована в [mise.toml](../mise.toml). Если используешь [mise](https://mise.jdx.dev/), выполни из корня репозитория:

```bash
make install  # установить зафиксированную версию Hugo
make version  # проверить активную версию
make dev      # запустить демосайт
```

Если Hugo уже доступен в `PATH`, можно сразу выполнить `make dev` без mise.
Откройте <http://localhost:1313/>. Hugo покажет `exampleSite` с черновиками и обновит страницу при изменении темы.

Чтобы установить последнюю стабильную версию Hugo и записать её точный номер в `mise.toml`, выполни `make update-hugo` (или `make update`). Обнови версию разработки также в [матрице CI](../.github/workflows/check.yml) и выполни `make check build test`.

- `make check` — проверить сборку в памяти. Предупреждения Hugo считаются ошибками.
- `make build` — собрать минифицированный сайт в `exampleSite/public/`.
- `make clean` — удалить `exampleSite/public/` и `exampleSite/resources/_gen/`.
- `make` — показать все команды.

## Регрессионные проверки темы

[GitHub Actions](../.github/workflows/check.yml) при push в `main` и в pull request к `main` проверяет минимальную и рабочую версии Hugo. CI только собирает демосайт и запускает тесты. Он не публикует модуль, не создаёт теги, не обновляет подмодуль блога и не запускает деплой.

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
