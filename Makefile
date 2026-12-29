HUGO ?= hugo
SITE_FLAGS = --source exampleSite --theme "$(notdir $(CURDIR))"

.PHONY: help install update update-hugo version dev check test build clean sync-ds

help:
	@echo 'make install      Установить Hugo из mise.toml'
	@echo 'make update-hugo  Обновить и зафиксировать версию Hugo (также make update)'
	@echo 'make version      Показать версию Hugo'
	@echo 'make dev          Запустить демосайт с черновиками и автообновлением'
	@echo 'make check        Проверить сборку в памяти и найти конфликты путей'
	@echo 'make test         Проверить сборки и поведение в Chromium (см. docs/development.md)'
	@echo 'make build        Собрать демосайт в exampleSite/public/'
	@echo 'make clean        Удалить сборку и кеш ресурсов демосайта'
	@echo 'make sync-ds      Обновить файлы из собранной mishka-ds (DS=/путь/к/mishka-ds)'

install:
	mise install hugo

update: update-hugo

update-hugo:
	mise use --path mise.toml --pin hugo@latest

version:
	$(HUGO) version

dev:
	$(HUGO) server $(SITE_FLAGS) --buildDrafts --disableFastRender

check:
	$(HUGO) $(SITE_FLAGS) --renderToMemory --printPathWarnings --panicOnWarning

test:
	HUGO="$(HUGO)" node --test tests/regression.cjs tests/sync-ds.cjs

build:
	$(HUGO) $(SITE_FLAGS) --minify

clean:
	rm -rf exampleSite/public exampleSite/resources/_gen

sync-ds:
	./scripts/sync-ds.sh "$(DS)"
