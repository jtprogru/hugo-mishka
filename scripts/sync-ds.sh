#!/usr/bin/env bash
# Публикуем готовые артефакты mishka-ds. Сборке самого сайта Node.js не нужен.
set -euo pipefail

THEME=$(cd "$(dirname "$0")/.." && pwd)
DS=${1:-"$THEME/../mishka-ds"}
if [[ ! -d "$DS/dist/styles" ]]; then
  echo "Нет собранной дизайн-системы: $DS/dist/styles. Сначала выполни make build в mishka-ds." >&2
  exit 1
fi

vendor=assets/css/vendor/mishka-ds
configs=(assets/mermaid/mermaid-config{,.dark}.json)
items=("$vendor" static/fonts/{ibm-plex-sans,iosevka} static/fonts/LICENSE-{ibm-plex-sans,iosevka}.txt "${configs[@]}")
# Один писатель, временные файлы и резервная копия на том же диске.
work="$THEME/.sync-ds"
new="$work/new"
old="$work/old"
mkdir "$work" || { echo "Проверь незавершённую синхронизацию: $work" >&2; exit 1; }
installing=false
cleanup() {
  trap '' HUP INT TERM
  if $installing; then
    echo "Сбой замены, восстанавливаю файлы из $old" >&2
    for item in "${items[@]}"; do
      # Перемещённый из new файл уже опубликован, даже если раньше его не было.
      if [[ ! -e "$new/$item" ]]; then mv "$THEME/$item" "$new/$item" || exit 1; fi
      if [[ -e "$old/$item" ]]; then mv "$old/$item" "$THEME/$item" || exit 1; fi
    done
  fi
  rm -rf "$work"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

mkdir -p "$new/$vendor" "$new/static/fonts" "$new/assets/mermaid"
cp "$DS"/dist/styles/{tokens,base,components-shell,components,print-web}.css "$new/$vendor/"
cp "$DS/dist/styles/fonts-hugo.css" "$new/$vendor/fonts.css"
cp "$DS/dist/chroma/chroma.css" "$new/$vendor/"
cp -R "$DS"/fonts/{ibm-plex-sans,iosevka} "$new/static/fonts/"
cp "$DS"/fonts/LICENSE-{ibm-plex-sans,iosevka}.txt "$new/static/fonts/"
cp "$DS"/dist/mermaid/mermaid-config{,.dark}.json "$new/assets/mermaid/"

# Проверяем именно копию, включая каждый WOFF2, на который ссылается CSS.
version=$(node - "$DS" "$new" "$vendor" <<'NODE'
const fs = require('node:fs');
const [source, stage, vendor] = process.argv.slice(2);
function check(file) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || !stat.size) throw new Error(`Нет данных: ${file}`);
}
for (const name of fs.readdirSync(`${stage}/${vendor}`)) check(`${stage}/${vendor}/${name}`);
const css = fs.readFileSync(`${stage}/${vendor}/fonts.css`, 'utf8');
for (const family of ['ibm-plex-sans', 'iosevka']) {
  check(`${stage}/static/fonts/LICENSE-${family}.txt`);
  const files = css.match(new RegExp(`/fonts/${family}/[\\w.-]+\\.woff2`, 'g'));
  if (!files) throw new Error(`В fonts.css нет шрифтов ${family}`);
  for (const file of files) check(`${stage}/static${file}`);
}
for (const name of ['mermaid-config.json', 'mermaid-config.dark.json']) {
  const file = `${stage}/assets/mermaid/${name}`;
  check(file);
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!config?.themeVariables) throw new Error(`Нет палитры: ${file}`);
}
const { version } = JSON.parse(fs.readFileSync(`${source}/package.json`, 'utf8'));
if (!version) throw new Error('В package.json нет версии');
console.log(version);
NODE
)
head=$(git -C "$DS" rev-parse --short HEAD 2>/dev/null || echo '?')
cat > "$new/$vendor/VERSION" <<EOF
@jtprogru/mishka-ds $version (HEAD источника при копировании: $head)

Версия сборки dist/ не подтверждена. Вендорные файлы в теме не правятся.
Обновить: ./scripts/sync-ds.sh
EOF

for dir in assets/css/vendor static/fonts assets/mermaid; do
  mkdir -p "$THEME/$dir" "$old/$dir"
done
installing=true
for item in "${items[@]}"; do
  if [[ -e "$THEME/$item" ]]; then mv "$THEME/$item" "$old/$item"; fi
  mv "$new/$item" "$THEME/$item"
done
installing=false
echo "Скопированы стили, шрифты и палитры Mermaid из $DS (package.json: $version; ревизия dist/ не проверена)"
