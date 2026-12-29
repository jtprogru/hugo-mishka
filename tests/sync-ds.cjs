const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');

// Собираем фикстуру пакета из вендорной копии. Соседний клон DS не нужен.
test('MSH-16: проверка комплекта, откат при замене и повторная синхронизация', t => {
  const tmp = fs.mkdtempSync(path.join(tmpdir(), 'sync-ds-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const theme = path.join(tmp, 'theme');
  const ds = path.join(tmp, "source's build");
  const vendor = 'assets/css/vendor/mishka-ds';
  for (const dir of ['scripts', vendor, 'static/fonts', 'assets/mermaid']) {
    fs.cpSync(path.resolve(__dirname, '..', dir), path.join(theme, dir), { recursive: true });
  }
  for (const [from, to] of [[vendor, 'dist/styles'], ['static/fonts', 'fonts'], ['assets/mermaid', 'dist/mermaid']]) {
    fs.cpSync(path.join(theme, from), path.join(ds, to), { recursive: true });
  }
  fs.renameSync(`${ds}/dist/styles/fonts.css`, `${ds}/dist/styles/fonts-hugo.css`);
  fs.mkdirSync(`${ds}/dist/chroma`);
  fs.renameSync(`${ds}/dist/styles/chroma.css`, `${ds}/dist/chroma/chroma.css`);
  fs.writeFileSync(`${ds}/package.json`, '{"version":"1.0.0"}');
  fs.appendFileSync(`${ds}/dist/styles/base.css`, '\n/* updated */\n');
  fs.writeFileSync(`${theme}/assets/mermaid/custom.svg`, 'keep');
  fs.writeFileSync(`${theme}/static/fonts/custom.woff2`, 'keep');
  const snapshot = () => fs.readdirSync(theme, { recursive: true }).sort()
    .filter(f => fs.statSync(path.join(theme, f)).isFile())
    .map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(theme, f))).digest('hex')]);
  const sync = (env = process.env) => spawnSync(`${theme}/scripts/sync-ds.sh`, [ds], { env, encoding: 'utf8' });
  const before = snapshot();
  for (const file of ['dist/styles/base.css', 'dist/chroma/chroma.css', 'fonts/LICENSE-iosevka.txt',
    'fonts/iosevka/iosevka-400n-latin.woff2', 'dist/mermaid/mermaid-config.dark.json']) {
    fs.renameSync(path.join(ds, file), `${tmp}/missing`);
    assert.notEqual(sync().status, 0, file);
    assert.deepEqual(snapshot(), before, file);
    fs.renameSync(`${tmp}/missing`, path.join(ds, file));
  }

  const palette = `${ds}/dist/mermaid/mermaid-config.json`;
  const original = fs.readFileSync(palette);
  fs.writeFileSync(palette, '{');
  assert.notEqual(sync().status, 0);
  assert.deepEqual(snapshot(), before);
  fs.writeFileSync(palette, original);

  // Имитируем отказ mv после замены CSS, но до установки шрифтов.
  fs.writeFileSync(`${tmp}/mv`, `#!/bin/sh
case "$1" in */new/static/fonts/iosevka) exit 1 ;; esac
exec /bin/mv "$@"
`, { mode: 0o755 });
  assert.notEqual(sync({ ...process.env, PATH: `${tmp}:${process.env.PATH}` }).status, 0);
  assert.deepEqual(snapshot(), before);
  const result = sync();
  assert.equal(result.status, 0, result.stderr);
  assert.match(fs.readFileSync(`${theme}/${vendor}/base.css`, 'utf8'), /updated/);
  assert.match(fs.readFileSync(`${theme}/${vendor}/VERSION`, 'utf8'), /1\.0\.0/);
  for (const file of ['assets/mermaid/custom.svg', 'static/fonts/custom.woff2']) {
    assert.equal(fs.readFileSync(path.join(theme, file), 'utf8'), 'keep');
  }
  const updated = snapshot();
  assert.equal(sync().status, 0);
  assert.deepEqual(snapshot(), updated);
});
