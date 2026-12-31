// Проверяем результат сборки текущей темы, не меняя exampleSite.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { createServer } = require('node:http');
const { chromium } = require('playwright');

const theme = path.resolve(__dirname, '..');
const site = fs.mkdtempSync(path.join(tmpdir(), 'mishka-'));
const root = path.join(site, 'public');
const code = 'package main\n\n\t// <x> "&" `value`  \n';
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle r="5"/></svg>';
const diagrams = ['graph LR; A-->B', 'graph LR; B-->C', 'graph LR; C-->D'];
let browser, origin;

function put(file, content) {
  const dest = path.join(site, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}

function build(prefix, env, ...args) {
  execFileSync(process.env.HUGO || 'hugo', ['--source', site, '--themesDir', path.dirname(theme),
    '--theme', path.basename(theme), '--baseURL', origin + prefix, '--destination', path.join(root, prefix),
    '--panicOnWarning', '--printPathWarnings', ...args], { env: { ...process.env, ...env } });
}

const server = createServer((req, res) => {
  const url = new URL(req.url, origin);
  const file = path.join(root, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
  if (!file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

before(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  for (const file of ['content', 'data', 'static', 'hugo.yaml']) {
    fs.cpSync(path.join(theme, 'exampleSite', file), path.join(site, file), { recursive: true });
  }
  put('content/posts/probe/index.md', ['---', 'title: Probe', 'date: 2026-07-01', 'searchHidden: true', '---',
    ...['', 'inline', 'table'].map(mode => `\n\`\`\`go${mode ? ` {linenos=${mode},hl_lines=[1]}` : ''}\n${code}\`\`\``),
    '\n![first](a/i.svg) ![second](b/i.svg) ![remote](https://example.net/i.svg) ![root](/i.svg) ![part](b/i.svg?v=2#part)',
    ...diagrams.map(src => `\n\`\`\`mermaid\n${src}\n\`\`\``)].join('\n'));
  put('content/posts/hidden.md', '---\ntitle: Hidden\ndate: 2026-05-21\nsearchHidden: true\n---');
  for (const dir of ['a', 'b']) put(`content/posts/probe/${dir}/i.svg`, svg);
  for (const src of diagrams.slice(0, 2)) {
    const hash = createHash('sha256').update(src).digest('hex');
    put(`assets/mermaid/${hash}.svg`, svg);
    if (src === diagrams[1]) put(`assets/mermaid/${hash}.dark.svg`, svg);
  }
  fs.appendFileSync(path.join(site, 'content/posts/diagrams-and-math.md'), '\nЦена: $10 или $20.\n');
  fs.appendFileSync(path.join(site, 'content/posts/all-shortcodes.md'), `
{{< audio src="relative.mp3" >}}
{{< video src="https://example.net/demo.mp4" poster="//example.net/demo.jpg" >}}
{{< telegram-cta channel="/go/chat/?src=post" >}}
`);
  put('static/start.html', '<!doctype html><title>Start</title>');
  const headings = Array.from({ length: 36 }, (_, i) => `## Раздел ${i + 1}\n\nТекст.\n`).join('\n');
  put('content/posts/long.md', `---\ntitle: Long\ntocOpen: true\ncover:\n  image: /images/avatar.svg\n---\n${headings}`);
  put('content/posts/short.md', '---\ntitle: Short\ntoc: true\n---\n## Единственный заголовок\n\n```text\n' + 'x'.repeat(240) + '\n```');
  put('content/posts/off.md', `---\ntitle: Off\ndisableToc: true\ntoc: true\ndisableAnchoredHeadings: true\n---\n${headings}`);
  build('/', { HUGO_PAGINATION_PAGERSIZE: '2' });
  put('identity.yaml', fs.readFileSync(path.join(site, 'hugo.yaml'), 'utf8') + `
  label:
    icon: /images/avatar.svg
    iconDark: /images/avatar.svg
    iconWidth: 48
    iconHeight: 28
`);
  build('/blog/', { HUGO_PARAMS_MATHRENDERER: 'katex', HUGO_PARAMS_PROFILEMODE_IMAGEWIDTH: '150',
    HUGO_PARAMS_PROFILEMODE_IMAGEHEIGHT: '150' }, '--config', 'identity.yaml', '--minify');
  const jpeg = fs.readFileSync(path.join(site, 'content/posts/avif-demo/cover.jpg'));
  put('assets/covers/shared.jpg', jpeg);
  put('covers/posts/bundle/cover.jpg', jpeg);
  put('covers/posts/bundle/a-cover.jpg', jpeg); // частичное совпадение не является ресурсом обложки
  put('covers/posts/vector/cover.svg', svg);
  put('covers/posts/vector/cover.jpg', jpeg);
  for (const [slug, image, flags] of [
    ['bundle', 'cover.jpg'], ['shared', 'shared.jpg'], ['static', '/images/avatar.svg'],
    ['remote', 'https://example.net/cover.png'], ['vector', 'cover.svg'],
    ['hidden', 'shared.jpg', 'hidden: true'], ['no-list', 'shared.jpg', 'hiddenInList: true'],
    ['no-single', 'shared.jpg', 'hiddenInSingle: true']
  ]) {
    put(`covers/posts/${slug}/index.md`, `---\ntitle: ${slug}\ndate: 2026-03-05\ncover:\n  image: ${image}\n  ${flags || ''}\n---\nContent`);
  }
  build('/covers/', { HUGO_PARAMS_PROFILEMODE_LATESTPOSTSCOUNT: '10' }, '--contentDir', 'covers', '--minify');
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server.close();
  fs.rmSync(site, { recursive: true, force: true });
});

async function open(t, url, options = {}) {
  const page = await browser.newPage({ baseURL: origin, serviceWorkers: 'block', colorScheme: 'light', ...options });
  t.after(() => page.context().close());
  page.setDefaultTimeout(5000);
  // CDN заменяем локальными дистрибутивами, включая ESM-чанки Mermaid.
  await page.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.origin === origin) return route.continue();
    const match = u.pathname.match(/^\/npm\/(mermaid|katex|mathjax)@[^/]+\/(?:dist\/)?(.+)$/);
    if (!match || u.hostname !== 'cdn.jsdelivr.net') return route.abort();
    const dir = path.dirname(require.resolve(match[1]));
    return route.fulfill({ path: path.join(dir, match[2]), headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.goto(url);
  return page;
}

test('Метрика: один автопросмотр статьи, на редиректе только цель', async t => {
  put('analytics/posts/article.md', '---\ntitle: Article\n---\nText');
  put('analytics/go/example.md', `---
title: Redirect
layout: redirect
analyticsEager: true
target: ${origin}/start.html
goal: go_example
---`);
  const id = 12345678;
  put('analytics.yaml', `title: Test\ncontentDir: analytics\nparams:\n  metrics:\n    yandexMetrics: ${id}\n`);
  build('/analytics/', {}, '--config', 'analytics.yaml', '--environment', 'production', '--minify');
  build('/no-id/', { HUGO_PARAMS_ENV: 'production' }, '--contentDir', 'analytics', '--environment', 'production');
  build('/dev/', {}, '--config', 'analytics.yaml', '--environment', 'development');

  // open блокирует tag.js: проверяем команды из очереди до загрузки счётчика.
  const page = await open(t, '/start.html');
  await page.addInitScript(() => {
    window.idle = [];
    window.requestIdleCallback = fn => window.idle.push(fn);
  });
  for (const prefix of ['no-id', 'dev', 'analytics']) {
    await page.goto(`/${prefix}/posts/article/`);
    assert.equal(await page.evaluate(() => typeof window.ym), 'undefined');
    const calls = await page.evaluate(() => {
      window.idle.forEach(fn => fn());
      return window.ym?.a.map(args => [...args]) ?? [];
    });
    if (prefix !== 'analytics') {
      assert.deepEqual(calls, []);
      continue;
    }
    assert.deepEqual(calls.map(([counter, method]) => [counter, method]), [[id, 'init']]);
    assert.ok(!calls[0][2].defer);
  }

  await page.goto('/analytics/go/example/?src=post');
  const calls = await page.evaluate(() => window.ym.a.map(args => [...args].slice(0, 4)));
  assert.deepEqual(calls.map(([counter, method]) => [counter, method]), [[id, 'init'], [id, 'reachGoal']]);
  assert.equal(calls[0][2].defer, true);
  assert.deepEqual(calls[1].slice(2), ['go_example', { src: 'post' }]);
  await page.waitForURL('/start.html');
});

test('GA4: один внутренний клик из текста или похожих материалов без query и hash', async t => {
  put('clicks/posts/source.md', `---
title: Source
tags: [demo]
---
[**Target**](../target/?ref=example#part)

[External](https://example.net/posts/target/)

[Anchor](#part)`);
  put('clicks/posts/target.md', '---\ntitle: Target\ntags: [demo]\n---\nText');
  put('ga.yaml', 'services:\n  googleAnalytics:\n    id: G-TEST123456\n');
  const env = { HUGO_PARAMS_ENV: 'production' };
  build('/ga/', env, '--contentDir', 'clicks', '--config', 'hugo.yaml,ga.yaml', '--minify');
  build('/off/', env, '--contentDir', 'clicks');

  // open блокирует внешние запросы. Сохраняем очередь до ухода со страницы.
  const page = await open(t, '/start.html');
  await page.addInitScript(() => {
    window.requestIdleCallback = fn => { window.idle = fn; };
    window.addEventListener('pagehide', () => {
      const calls = (window.dataLayer || []).map(args => [...args]);
      sessionStorage.setItem('ga', JSON.stringify(calls));
    });
  });
  for (const [prefix, location, selector] of [
    ['ga', 'body', '.post__content strong'],
    ['ga', 'related', '.related__title'],
    ['off', 'body', '.post__content strong'],
    ['off', 'related', '.related__title']
  ]) {
    await page.goto(`/${prefix}/posts/source/`);
    // Для body клик опережает отложенную загрузку, для related следует за ней.
    if (prefix === 'ga' && location === 'body') {
      await page.evaluate(() => window.addEventListener('click', () => window.idle(), { once: true }));
    }
    if (prefix === 'ga' && location === 'related') {
      await page.evaluate(() => {
        window.idle();
        for (const selector of ['a[href^="https://example.net"]', 'a[href="#part"]', '.post__tags a']) {
          window.addEventListener('click', event => event.preventDefault(), { once: true });
          document.querySelector(selector).click();
        }
      });
    }
    await page.locator(selector).click();
    const path = `/${prefix}/posts/target/`;
    await page.waitForURL(origin + path + (location === 'body' ? '?ref=example#part' : ''));
    const calls = await page.evaluate(() => JSON.parse(sessionStorage.getItem('ga')));
    assert.deepEqual(calls.map(call => call[0]), prefix === 'ga' ? ['js', 'config', 'event'] : []);
    if (prefix === 'ga') {
      assert.deepEqual(calls[2], ['event', 'internal_link_click', { link_location: location, link_path: path }]);
    }
  }
});

test('MSH-19/12: минимальный сайт из инструкции по установке без меню и данных exampleSite', () => {
  const guide = fs.readFileSync(path.join(theme, 'docs', 'getting-started.md'), 'utf8');
  const config = guide.match(/```yaml\n(baseURL:[\s\S]*?)```/)[1];
  const post = guide.match(/`content\/posts\/hello\.md`:\n\n```markdown\n([\s\S]*?)```/)[1];
  put('minimal/hugo.yaml', config);
  put('minimal/content/posts/hello.md', post);
  fs.mkdirSync(path.join(site, 'minimal/themes'));
  fs.symlinkSync(theme, path.join(site, 'minimal/themes/mishka'), 'dir');
  execFileSync(process.env.HUGO || 'hugo', ['--source', path.join(site, 'minimal'), '--minify', '--panicOnWarning']);
  const read = file => fs.readFileSync(path.join(site, 'minimal/public', file), 'utf8');
  const home = read('index.html');
  assert.doesNotMatch(home, /<(?:nav|details)\b/);
  assert.match(home, /href=["']?\/blog\/posts\/hello\//);
  assert.match(read('posts/hello/index.html'), /Привет!/);
  assert.match(read('index.xml'), /<item>[\s\S]*https:\/\/example.org\/blog\/posts\/hello\//);
});

test('MSH-19: флаги страницы важнее настроек сайта и автоопределения', () => {
  put('custom/_partials/comments.html', '<section id="discussion"></section>');
  put('settings/posts/default.md', '---\ntitle: Default\n---\nText');
  for (const enabled of [true, false]) {
    put(`settings/posts/${enabled}.md`, `---\ntitle: Test\ncomments: ${enabled}\nmath: ${enabled}\nmermaid: ${enabled}\n---\n` +
      (enabled ? 'Text' : '$$x$$\n\n```mermaid\ngraph LR; A-->B\n```'));
  }
  for (const global of [true, false]) {
    put('settings.yaml', `title: Settings\nlayoutDir: custom\ncontentDir: settings\nparams:\n  mainSections: [posts]\n  ShowComments: ${global}\n  math: ${global}\n  mermaid: ${global}\n`);
    build(`/settings-${global}/`, {}, '--config', 'settings.yaml');
    for (const [slug, enabled] of [['default', global], ['true', true], ['false', false]]) {
      const html = fs.readFileSync(path.join(root, `settings-${global}/posts/${slug}/index.html`), 'utf8');
      for (const marker of ['id="discussion"', 'mathjax@', 'mermaid@', 'rel="preconnect"']) {
        assert.equal(html.includes(marker), enabled, `${global}/${slug}: ${marker}`);
      }
    }
  }
});

test('MSH-08: скрытая первая запись не ломает обычный и минифицированный JSON', () => {
  for (const dir of ['', 'blog']) {
    const posts = JSON.parse(fs.readFileSync(path.join(root, dir, 'index.json')));
    assert.ok(posts.length && !posts.some(p => ['Probe', 'Hidden'].includes(p.title)));
  }
});

test('MSH-08: пустая коллекция и все записи скрыты', () => {
  put('empty/posts/hidden.en.md', '---\ntitle: Hidden\nsearchHidden: true\n---');
  for (const mode of ['plain', 'min']) {
    build(`/${mode}/`, { HUGO_LANGUAGES_EN_LABEL: 'English' }, '--contentDir', 'empty', ...(mode === 'min' ? ['--minify'] : []));
    for (const dir of ['', 'en']) {
      assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, mode, dir, 'index.json'))), []);
    }
  }
});

test('MSH-03: точный буфер во всех режимах Chroma и отказ обоих API', async t => {
  const page = await open(t, '/blog/posts/probe/');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const buttons = page.locator('[data-copy]');
  assert.equal(await buttons.count(), 3);
  for (const button of await buttons.all()) {
    await page.evaluate(() => navigator.clipboard.writeText('reset'));
    await button.click();
    await page.waitForFunction(el => el.classList.contains('is-done'), await button.elementHandle());
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), code);
  }
  await page.reload();
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
    document.execCommand = () => false;
  });
  await buttons.first().click();
  await page.locator('[data-copy-link]').click();
  assert.equal(await page.locator('.is-done').count(), 0);
});

test('MSH-10: точные пути в bundle, внешние и абсолютные URL', async t => {
  const page = await open(t, '/posts/probe/');
  assert.deepEqual(await page.locator('.post-figure img').evaluateAll(imgs => imgs.map(i => i.getAttribute('src'))),
    ['/posts/probe/a/i.svg', '/posts/probe/b/i.svg', 'https://example.net/i.svg', '/i.svg', '/posts/probe/b/i.svg?v=2#part']);
  await page.goto('/posts/avif-demo/');
  await page.locator('.post-figure picture source[type="image/webp"] + img[width][height]').waitFor({ state: 'attached' });
});

test('Версии скриптов и стилей с CDN совпадают с локальными пакетами тестов', () => {
  const versions = require('./package.json').devDependencies;
  for (const [prefix, renderer] of [['/', 'mathjax'], ['/blog/', 'katex']]) {
    const html = fs.readFileSync(path.join(root, prefix, 'posts/diagrams-and-math/index.html'), 'utf8');
    const urls = [...html.matchAll(/cdn\.jsdelivr\.net\/npm\/(mermaid|katex|mathjax)@([^/]+)\//g)];
    assert.deepEqual(urls.map(m => m[1]).sort(), renderer === 'katex'
      ? ['katex', 'katex', 'katex', 'mermaid'] : ['mathjax', 'mermaid']);
    for (const [, name, version] of urls) assert.equal(version, versions[name], name);
  }
});

for (const [prefix, math] of [['/', 'mjx-container'], ['/blog/', '.katex']]) {
  test(`MSH-11: матрица, inline и цены (${math})`, async t => {
    const page = await open(t, prefix + 'posts/diagrams-and-math/');
    const html = fs.readFileSync(path.join(root, prefix, 'posts/diagrams-and-math/index.html'), 'utf8');
    const tex = html.replaceAll('&amp;', '&');
    assert.ok(tex.includes('a & b \\\\') && tex.includes('d & -b \\\\'));
    assert.equal(await page.locator('h1').count(), 1);
    await page.locator('.math-inline ' + math).waitFor();
    await page.locator('.math-block ' + math).nth(1).waitFor();
    assert.equal(await page.locator('.katex-error, mjx-merror').count(), 0);
    assert.match(await page.locator('.post__content').textContent(), /Цена: \$10 или \$20/);
    await page.setViewportSize({ width: 320, height: 640 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  });
}

test('MSH-04: две динамические схемы, затем смешанные SVG и Mermaid', async t => {
  const page = await open(t, '/blog/posts/diagrams-and-math/');
  for (const [url, count] of [['diagrams-and-math', 2], ['probe', 1]]) {
    if (url === 'probe') await page.goto('/blog/posts/probe/');
    const blocks = page.locator('pre.mermaid');
    await blocks.locator('svg').nth(count - 1).waitFor();
    const sources = await blocks.evaluateAll(nodes => nodes.map(n => n.dataset.src));
    assert.ok(sources.every(Boolean));
    for (let i = 0; i < 6; i++) {
      await page.locator('[data-theme-toggle]').click();
      await blocks.locator('svg').nth(count - 1).waitFor();
      assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.dataset.src)), sources);
      assert.equal(await page.locator('.mermaid .error-icon, .mermaid .error-text').count(), 0);
      if (url === 'probe') assert.equal(await page.locator('figure.mermaid svg:visible').count(), 2);
    }
  }
});

test('MSH-08: один запрос, очистка во время загрузки, повторный поиск', async t => {
  const page = await open(t, '/start.html');
  let requests = 0, release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/index.json', async route => { requests++; await pending; await route.continue(); });
  await page.goto('/blog/search/?q=Mishka');
  const input = page.locator('#search-input');
  await input.fill('Hugo');
  await page.waitForTimeout(160); // debounce 120 мс
  await input.clear();
  await page.waitForTimeout(160);
  const loaded = page.waitForResponse('**/index.json');
  release();
  assert.equal((await loaded).url(), origin + '/blog/index.json');
  await page.waitForLoadState('networkidle');
  assert.equal(requests, 1);
  assert.equal(await page.locator('.search-result').count(), 0);
  await input.fill('Mishka');
  await page.locator('.search-result').first().waitFor();
  assert.equal(requests, 1);
});

test('MSH-18: только списки с пагинацией создают вторую страницу', async t => {
  for (const dir of ['', 'tags', 'categories']) assert.ok(!fs.existsSync(path.join(root, dir, 'page/2/index.html')), dir);
  const page = await open(t, '/posts/');
  for (const url of ['/posts/', '/tags/demo/']) {
    await page.goto(url);
    const cards = page.locator('.post-card__title');
    const first = await cards.allTextContents();
    await page.locator('.pagination__next').click();
    assert.notDeepEqual(await cards.allTextContents(), first);
    const next = origin + url + 'page/2/';
    assert.equal(page.url(), next);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex, follow');
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), next);
    assert.equal(await page.locator('[property="og:url"]').getAttribute('content'), next);
    assert.equal(await page.locator('.pagination__prev').getAttribute('href'), url);
  }
});

test('MSH-18: границы title и headline для кириллицы и латиницы', async t => {
  const suffix = ' — Demo';
  const posts = [];
  for (const [lang, letter] of [['ru', 'Я'], ['en', 'X']]) {
    for (const n of [64, 65, 66, 109, 110, 111]) {
      const slug = `${lang}-${n}`;
      const length = n <= 66 ? n - suffix.length : n;
      const title = letter.repeat(length - 1) + '!';
      put(`titles/posts/${slug}.md`, `---\ntitle: '${title}'\n---\nText`);
      posts.push({ slug, title, n });
    }
  }
  build('/titles/', { HUGO_TITLE: 'Demo' }, '--contentDir', 'titles', '--minify');
  const page = await open(t, '/start.html');
  for (const { slug, title, n } of posts) {
    await page.goto(`/titles/posts/${slug}/`);
    assert.equal(await page.title(), n <= 65 ? title + suffix : title, slug);
    const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
    assert.equal(ld.headline, title.slice(0, 110), slug);
  }
});

test('MSH-18: метаданные тегов и категорий в HTML, Open Graph и Twitter', async t => {
  for (const lang of ['ru', 'en']) {
    for (const [i, title] of ['One & "Two"', 'Next', 'Third', 'Last'].entries()) {
      put(`terms/posts/post-${i}.${lang}.md`, `---\ntitle: '${title}'\nweight: ${i + 1}\ntags: [SRE, Extra]\ncategories: [SRE, More]\n---`);
    }
    put(`terms/tags/extra/_index.${lang}.md`, `---\ntitle: 'R&D "Ops"'\ndescription: 'A & "B"'\n---\nIgnored`);
    put(`terms/categories/more/_index.${lang}.md`, '---\ntitle: More\n---\nA **short** summary');
  }
  build('/terms/', { HUGO_LANGUAGES_EN_LABEL: 'English', HUGO_PAGINATION_PAGERSIZE: '2', HUGO_TITLE: 'Test' }, '--contentDir', 'terms', '--minify');
  const page = await open(t, '/start.html');
  async function check(url, title, desc) {
    await page.goto(`/terms/${url}`);
    assert.equal(await page.title(), `${title} — Test`, url);
    const content = selector => page.locator(selector).getAttribute('content');
    assert.equal(await content('[name="description"]'), desc, url);
    assert.equal(await content('[property="og:title"]'), title, url);
    assert.equal(await content('[property="og:description"]'), desc, url);
    assert.equal(await content('[name="twitter:title"]'), title, url);
    assert.equal(await content('[name="twitter:description"]'), desc, url);
  }
  for (const [prefix, tag, category, second] of [['', 'Тег', 'Категория', 'Страница 2'], ['en/', 'Tag', 'Category', 'Page 2']]) {
    await check(`${prefix}tags/`, prefix ? 'Tags' : 'Теги', prefix ? '2 tags' : '2 тега');
    await check(`${prefix}categories/`, prefix ? 'Categories' : 'Категории', prefix ? '2 categories' : '2 категории');
    await check(`${prefix}tags/extra/`, `${tag}: R&D "Ops"`, 'A & "B"');
    await check(`${prefix}categories/more/`, `${category}: More`, 'A short summary');
    for (const [dir, type] of [['tags', tag], ['categories', category]]) {
      const title = `${type}: SRE`;
      await check(`${prefix}${dir}/sre/`, title, `${title} — One & "Two"; Next`);
      await check(`${prefix}${dir}/sre/page/2/`, `${title} — ${second}`, `${title} — Third; Last`);
    }
  }
});

test('MSH-18: запрет индексации 404, offline и страниц с robotsNoIndex', async t => {
  put('robots/posts/article.md', '---\ntitle: Article\n---\nText');
  put('robots/posts/hidden.md', '---\ntitle: Hidden\nrobotsNoIndex: true\n---\nText');
  put('robots/offline.md', '---\ntitle: Offline\nlayout: offline\n---');
  build('/robots/', {}, '--contentDir', 'robots', '--minify');
  const page = await open(t, '/start.html');
  for (const url of ['404.html', 'offline/', 'posts/hidden/', 'posts/article/']) {
    assert.equal((await page.goto(`/robots/${url}`)).status(), 200, url);
    const robots = await page.locator('meta[name=robots]').evaluateAll(tags => tags.map(tag => tag.content));
    if (url === 'posts/article/') assert.doesNotMatch(robots.join(','), /noindex/);
    else assert.deepEqual(robots, ['noindex, nofollow'], url);
  }
});

test('MSH-18: sitemap оставляет только индексируемые страницы с собственным canonical', async t => {
  const base = `${origin}/map/`;
  const posts = [
    ['plain', '', true],
    ['self', `${base}posts/self/`, true],
    ['relative', './', true],
    ['rooted', '/map/posts/rooted/', true],
    ['copy', `${base}posts/plain/`, false],
    ['sibling', '../plain/', false],
    ['outside', '/posts/outside/', false],
    ['external', 'https://example.net/original/', false],
    ['hidden', '', false]
  ];
  for (const [slug, canonical] of posts) {
    const params = canonical ? `canonicalURL: '${canonical}'` : '';
    const flags = slug === 'hidden' ? 'robotsNoIndex: true' : '';
    const tags = slug === 'plain' ? '[shared, single]' : '[shared]';
    put(`map/posts/${slug}.md`, `---\ntitle: ${slug}\ntags: ${tags}\n${params}\n${flags}\n---\nText`);
  }
  build('/map/', {}, '--contentDir', 'map', '--minify');
  const page = await open(t, '/start.html');
  const locs = await page.evaluate(async () => {
    const xml = await (await fetch('/map/sitemap.xml')).text();
    return [...new DOMParser().parseFromString(xml, 'text/xml').querySelectorAll('loc')].map(el => el.textContent);
  });
  assert.ok(locs.includes(`${base}tags/shared/`));
  assert.ok(!locs.includes(`${base}tags/single/`));
  for (const [slug, canonical, included] of posts) {
    const url = `${base}posts/${slug}/`;
    assert.equal((await page.goto(url)).status(), 200, slug);
    assert.equal(await page.locator('link[rel=canonical]').evaluate(el => el.href), new URL(canonical, url).href, slug);
    assert.equal(locs.includes(url), included, slug);
  }
});

test('MSH-18: адреса RSS, sitemap и структурированные данные', async t => {
  const page = await open(t, '/start.html');
  const feed = await page.evaluate(async () => {
    const parse = async url => new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/xml');
    const rss = await parse('/blog/index.xml');
    const map = await parse('/blog/sitemap.xml');
    return [rss.querySelector('channel > link:not([rel])')?.textContent,
      rss.querySelector('[rel=self]')?.getAttribute('href'), map.querySelector('loc')?.textContent,
      !!map.querySelector('parsererror'), [...rss.querySelectorAll('pubDate,lastBuildDate')].some(d => d.textContent.includes(' 0001 '))];
  });
  assert.deepEqual(feed.slice(0, 2), [origin + '/blog/', origin + '/blog/index.xml']);
  assert.ok(feed[2].startsWith(origin + '/blog/') && !feed[3] && !feed[4]);
  for (const [url, type] of [['', 'WebSite'], ['search/', 'WebPage'], ['posts/hello-world/', 'BlogPosting'], ['posts/short/', 'BlogPosting']]) {
    await page.goto('/blog/' + url);
    const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
    assert.equal(ld['@type'], type);
    assert.equal(ld.author?.url, undefined);
    assert.ok(!JSON.stringify(ld).includes('0001-01-01'));
    if (url === 'search/') assert.equal(await page.locator('[property="og:type"]').getAttribute('content'), 'website');
  }
});

test('MSH-07: стабильность разметки при задержке CSS и без JavaScript', async t => {
  const viewport = { width: 1440, height: 850 };
  const shifts = [];
  for (const delay of [0, 700]) {
    for (const url of ['/', '/posts/typography/', '/covers/posts/bundle/']) {
      const page = await open(t, '/start.html', { viewport });
      await page.addInitScript(() => {
        window.metrics = { cls: 0 };
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'layout-shift' && !entry.hadRecentInput) window.metrics.cls += entry.value;
            if (entry.entryType === 'largest-contentful-paint') window.metrics.lcp = Math.round(entry.startTime);
            if (entry.name === 'first-contentful-paint') window.metrics.fcp = Math.round(entry.startTime);
          }
        }).observe({ entryTypes: ['layout-shift', 'largest-contentful-paint', 'paint'] });
      });
      if (delay) await page.route('**/css/*.css', async route => {
        await new Promise(resolve => setTimeout(resolve, delay));
        await route.continue();
      });
      await page.goto(url);
      await page.waitForFunction(() => document.querySelector('link[rel=stylesheet]')?.sheet && window.metrics.lcp);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250); // дождаться доставки последних записей PerformanceObserver
      const metrics = await page.evaluate(() => window.metrics);
      t.diagnostic(`${url} CSS +${delay} ms: ${JSON.stringify(metrics)}`);
      shifts.push(metrics.cls);
    }
  }
  assert.ok(Math.max(...shifts) <= 0.1);
  const page = await open(t, '/posts/typography/', { viewport, javaScriptEnabled: false });
  assert.equal((await page.locator('.post__content').boundingBox()).width, 720);
});

test('MSH-17: видимость и источники обложек на главной, в списке и статье', async t => {
  const page = await open(t, '/covers/');
  for (const [url, type] of [['/covers/', 'lp-card'], ['/covers/posts/', 'post-card']]) {
    await page.goto(url);
    const cards = page.locator(`.${type}`);
    assert.equal(await cards.count(), 8);
    for (const card of await cards.all()) {
      const slug = (await card.locator(`.${type}__title`).textContent()).trim();
      const img = card.locator('img');
      if (['hidden', 'no-list'].includes(slug)) { assert.equal(await img.count(), 0, slug); continue; }
      const src = await img.getAttribute('src');
      if (slug === 'remote') assert.equal(src, 'https://example.net/cover.png');
      else assert.ok(src.startsWith('/covers/') && (await page.request.get(src)).ok(), src);
    }
  }
  for (const slug of ['hidden', 'no-single', 'no-list', 'remote', 'static', 'vector', 'shared']) {
    await page.goto(`/covers/posts/${slug}/`);
    const shown = !['hidden', 'no-single'].includes(slug);
    assert.equal(await page.locator('.post-cover img').count(), Number(shown), slug);
    assert.equal(await page.locator('link[as=image]').count(), Number(['no-list', 'shared'].includes(slug)), slug);
  }
});

test('MSH-17: preload и picture запрашивают один вариант обложки', async t => {
  const page = await open(t, '/start.html');
  const images = [];
  page.on('request', req => { if (req.resourceType() === 'image' && req.url().includes('/bundle/')) images.push(req.url()); });
  await page.goto('/covers/posts/bundle/');
  const preload = page.locator('link[as=image]');
  const source = page.locator('.post-cover source[type="image/webp"]');
  assert.equal(await preload.getAttribute('imagesrcset'), await source.getAttribute('srcset'));
  assert.equal(await preload.getAttribute('imagesizes'), await source.getAttribute('sizes'));
  const img = page.locator('.post-cover img');
  assert.deepEqual(images, [await img.evaluate(el => el.currentSrc)]);
  assert.ok(!images[0].includes('a-cover'));
  assert.equal(await img.getAttribute('width'), '1600');
  assert.equal(await page.locator('[property="og:image:width"]').getAttribute('content'), '1200');
});

test('MSH-17: RSS публикует реальные адреса, размеры и типы', async t => {
  const page = await open(t, '/start.html');
  const items = await page.evaluate(async () => {
    const xml = new DOMParser().parseFromString(await (await fetch('/covers/index.xml')).text(), 'text/xml');
    return Object.fromEntries([...xml.querySelectorAll('item')].map(item => {
      const enclosure = item.querySelector('enclosure');
      return [item.querySelector('title').textContent, {
        thumbnail: item.getElementsByTagNameNS('*', 'thumbnail')[0]?.getAttribute('url'),
        url: enclosure?.getAttribute('url'), type: enclosure?.getAttribute('type'), length: enclosure?.getAttribute('length')
      }];
    }));
  });
  assert.equal(items.hidden.thumbnail, undefined);
  assert.equal(items.remote.thumbnail, 'https://example.net/cover.png');
  assert.equal(items.remote.url, undefined);
  assert.ok(items.static.thumbnail.startsWith(origin + '/covers/images/avatar.svg'));
  for (const key of ['bundle', 'vector', 'shared']) {
    const item = items[key];
    assert.equal(item.url, item.thumbnail);
    assert.ok(item.url.startsWith(origin + '/covers/'));
    const response = await page.request.get(item.url);
    assert.ok(response.ok());
    assert.equal(Number(item.length), (await response.body()).length);
    assert.equal(item.type, key === 'vector' ? 'image/svg+xml' : 'image/jpeg');
  }
});

test('MSH-06: шрифты и ресурсы сайта не выходят за пределы baseURL', async t => {
  const page = await open(t, '/start.html');
  const fonts = new Set();
  page.on('response', r => {
    if (r.url().endsWith('.woff2') && r.ok()) fonts.add(new URL(r.url()).pathname);
  });
  for (const prefix of ['/', '/blog/']) {
    fonts.clear();
    await page.goto(prefix + 'posts/all-shortcodes/');
    await page.evaluate(() => document.fonts.ready);
    const preload = await page.locator('link[as=font]').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
    assert.equal(preload.length, 4);
    assert.ok(preload.every(url => fonts.has(url)));
    assert.ok([...fonts].every(url => url.startsWith(prefix + 'fonts/')));
    assert.equal(await page.locator('link[rel=manifest]').getAttribute('href'), prefix + 'manifest.json');
    assert.equal(await page.locator('audio audio, video video').count(), 0);
    const sources = await page.locator('.media source').evaluateAll(nodes => nodes.map(n => n.getAttribute('src')));
    assert.deepEqual(sources, [prefix + 'media/sample.mp3', prefix + 'media/sample.mp3', prefix + 'media/sample.ogg',
      prefix + 'media/sample.mp4', 'relative.mp3', 'https://example.net/demo.mp4']);
    assert.equal(await page.locator('video').first().getAttribute('poster'), prefix + 'media/sample.jpg');
    assert.equal(await page.locator('video').last().getAttribute('poster'), '//example.net/demo.jpg');
    assert.equal(await page.locator('.telegram-cta__link').last().getAttribute('href'), prefix + 'go/chat/?src=post');
    await page.goto(prefix);
    for (const img of await page.locator('.profile__avatar, .header__logo-icon:visible').all()) {
      assert.equal(await img.getAttribute('src'), prefix + 'images/avatar.svg');
    }
    assert.equal(await page.locator('.projects__more-link').getAttribute('href'), prefix + 'projects/');
    assert.equal(await page.locator('.social-icons a[aria-label=rss]').first().getAttribute('href'), prefix + 'index.xml');
  }
});

test('MSH-05: изоляция кешей и навигация без сети', async t => {
  const page = await browser.newPage({ baseURL: origin });
  t.after(() => page.context().close());
  page.setDefaultTimeout(5000);
  await page.goto('/blog/start.html');
  await page.evaluate(async () => {
    await caches.open('mishka-v1');
    await caches.open('mishka:/blog/:v0');
    await caches.open('mishka:/:v2');
    const other = await caches.open('another-app');
    await other.put('/blog/never/', new Response('foreign'));
  });
  await page.goto('/blog/');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.deepEqual(await page.evaluate(async () => (await caches.keys()).sort()),
    ['another-app', 'mishka-v1', 'mishka:/:v2', 'mishka:/blog/:v2']);
  assert.equal(await page.locator('link[rel=manifest]').getAttribute('href'), '/blog/manifest.json');
  await page.goto('/blog/posts/hello-world/');
  await page.waitForFunction(async () => !!await (await caches.open('mishka:/blog/:v2')).match(location.href));
  await page.context().setOffline(true);
  await page.reload();
  await page.locator('article.post').waitFor();
  await page.goto('/blog/never/');
  await page.locator('.not-found__title').waitFor();
});

test('MSH-02/13: колонка, обложка, длинное оглавление, режим чтения и печать', async t => {
  const page = await open(t, '/posts/long/', { viewport: { width: 1440, height: 800 }, reducedMotion: 'reduce' });
  const content = page.locator('.post__content');
  const toc = page.locator('.toc');
  const column = await content.boundingBox();
  assert.equal(column.width, 720);
  assert.ok((await page.locator('.post-cover').boundingBox()).width > column.width);
  assert.ok((await toc.boundingBox()).x > column.x + column.width);
  assert.equal(await toc.evaluate(el => getComputedStyle(el).position), 'sticky');
  const link = toc.getByRole('link', { name: 'Раздел 26', exact: true });
  await page.evaluate(() => document.getElementById('раздел-26').scrollIntoView());
  await page.locator('.toc a.is-active[aria-current="location"]').filter({ hasText: 'Раздел 26' }).waitFor();
  assert.ok(await page.locator('.toc__nav').evaluate(el => el.scrollTop > 0));
  const top = await page.locator('#раздел-26').boundingBox();
  assert.ok(top.y >= 0 && top.y < 150);
  await link.click();
  assert.equal(decodeURIComponent(new URL(page.url()).hash), '#раздел-26');
  assert.match(await page.locator('#раздел-26 a').getAttribute('aria-label'), /Раздел 26/);
  await toc.getByRole('link', { name: 'Раздел 36', exact: true }).click();
  await toc.locator('a[aria-current="location"]').filter({ hasText: 'Раздел 36' }).waitFor();
  assert.equal(await toc.locator('a[aria-current]').count(), 1);
  await page.evaluate(() => document.documentElement.style.setProperty('--content-width', '640px'));
  await page.keyboard.press('f');
  assert.equal(await toc.isVisible(), false);
  assert.equal((await content.boundingBox()).width, 640);
  await page.keyboard.press('Escape');
  await page.emulateMedia({ media: 'print' });
  assert.equal(await toc.isVisible(), false);
  assert.equal(await page.locator('.post-layout').evaluate(el => getComputedStyle(el).display), 'block');
});

test('MSH-02: короткие статьи и флаги отключения', async t => {
  const page = await open(t, '/posts/hello-world/');
  assert.equal(await page.locator('.toc__details').evaluate(el => el.open), false);
  for (const slug of ['short', 'off', 'avif-demo']) {
    await page.goto(`/posts/${slug}/`);
    assert.equal(await page.locator('.toc').count(), 0);
    assert.equal((await page.locator('.post__content').boundingBox()).width, 720);
    if (slug === 'off') assert.equal(await page.locator('.heading-anchor').count(), 0);
  }
});

test('MSH-02/12/13/14: мобильная шапка, открытое оглавление и кнопки', async t => {
  const page = await open(t, '/posts/all-shortcodes/', { hasTouch: true });
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 720 });
    await page.locator('.header__logo-text').evaluate(el => { el.textContent = 'Длинное название '.repeat(8); });
    assert.ok(await page.locator('.header__logo-text').isVisible());
    const actions = await page.locator('.header__actions').boundingBox();
    assert.ok(actions.x + actions.width <= width);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    const button = await page.locator('[data-copy-link]').boundingBox();
    assert.ok(button.width >= 44 && button.height >= 44);
    await page.locator('.toc__details').evaluate(el => { el.open = true; });
    assert.equal(await page.locator('.toc').evaluate(el => getComputedStyle(el).position), 'static');
  }
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/blog/');
  for (const [selector, w, h] of [['.header__logo-icon:visible', 48, 28], ['.profile__avatar', 150, 150]]) {
    const box = await page.locator(selector).boundingBox();
    assert.deepEqual([box.width, box.height], [w, h]);
  }
  assert.equal(await page.locator('.header__logo-text').isVisible(), false);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.locator('.header__logo-icon--dark').waitFor();
});

test('MSH-02/12: длинная строка прокручивается внутри блока кода', async t => {
  const page = await open(t, '/posts/short/');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.ok(await page.locator('.codeblock pre').evaluate(pre => {
      pre.scrollLeft = 100;
      return pre.scrollLeft > 0 && getComputedStyle(pre).overflowX === 'auto';
    }));
  }
});

test('MSH-12: фокус меню, переключателя темы и фильтров в обеих темах', async t => {
  const page = await open(t, '/projects/');
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    for (const [from, to] of [
      [page.locator('.header__nav a').last(), page.locator('[data-theme-toggle]')],
      [page.locator('.projects-filter').first(), page.locator('.projects-filter').nth(1)]
    ]) {
      await from.focus();
      for (const [key, target] of [['Tab', to], ['Shift+Tab', from]]) {
        await page.keyboard.press(key);
        assert.ok(await target.evaluate(el => {
          const style = getComputedStyle(el);
          return el.matches(':focus-visible') && parseFloat(style.outlineWidth) >= 2 && style.outlineStyle !== 'none';
        }), `${colorScheme}: ${key} → ${target}`);
      }
    }
  }
});

test('MSH-09: видимый фокус поиска по Tab и Shift+Tab в обеих темах', async t => {
  const page = await open(t, '/search/?q=demo');
  const results = page.locator('.search-result__link');
  await results.nth(1).waitFor();
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    await page.locator('#search-input').focus();
    for (const key of ['Tab', 'Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      assert.ok(await page.locator('.search-result__link:focus-visible').evaluate(el => {
        const style = getComputedStyle(el);
        return parseFloat(style.outlineWidth) >= 2 && parseFloat(style.outlineOffset) <= -2;
      }));
    }
  }
});

test('MSH-12: текущее меню, пагинация и фильтр проектов', async t => {
  const page = await open(t, '/posts/');
  assert.equal(await page.locator('.header__nav .is-active[aria-current="page"]').count(), 1);
  assert.equal(await page.locator('.pagination__pos[aria-current="page"]').count(), 1);
  await page.goto('/projects/');
  const pressed = page.locator('.projects-filter.is-active[aria-pressed="true"]');
  assert.equal(await pressed.getAttribute('data-filter'), 'all');
  await page.locator('.projects-filter').nth(1).press('Enter');
  assert.notEqual(await pressed.getAttribute('data-filter'), 'all');
  assert.equal(await page.locator('.projects-filter[aria-pressed="true"]').count(), 1);
});

test('Архив: счётчики по годам, состав списков и доступные заголовки', async t => {
  put('archive/archives.md', '---\ntitle: Archive\nlayout: archives\n---');
  for (const [slug, date] of [['first', '2024-03-15'], ['second', '2024-12-10'], ['older', '2023-08-20']]) {
    put(`archive/notes/${slug}.md`, `---\ntitle: ${slug}\ndate: ${date}\n---`);
  }
  put('archive/notes/draft.md', '---\ntitle: Draft\ndate: 2024-01-01\ndraft: true\n---');
  put('archive/posts/other.md', '---\ntitle: Other\ndate: 2022-01-01\n---');

  const page = await open(t, '/start.html');
  for (const [mode, enabled, lang = 'ru'] of [
    ['default'], ['off', false], ['empty', true], ['en', true, 'en'], ['ru', true]
  ]) {
    const prefix = `/archive-${mode}/`;
    put('archive.yaml', `title: Archive
contentDir: archive
defaultContentLanguage: ${lang}
params:
  mainSections: [${mode === 'empty' ? 'missing' : 'notes'}]
  archivesDateFormat: '2006-01-02'
  ${enabled === undefined ? '' : `ShowArchiveYearCount: ${enabled}`}
`);
    build(prefix, {}, '--config', 'archive.yaml', ...(enabled ? ['--minify'] : []));
    await page.goto(prefix + 'archives/');
    const sections = page.locator('.archives__year');
    const total = await page.locator('.archives .page-header__meta').textContent();
    if (mode === 'empty') {
      assert.equal(total, '0 публикаций');
      assert.equal(await page.locator('.archives__year, .archives__year-count').count(), 0);
      continue;
    }
    assert.equal(total, lang === 'ru' ? '3 публикации' : '3 posts');
    assert.deepEqual(await sections.evaluateAll(years => years.map(year =>
      [...year.querySelectorAll('.archives__item')].map(item => [
        item.querySelector('time').textContent, item.querySelector('a').getAttribute('href')
      ]))), [
      [['2024-12-10', prefix + 'notes/second/'], ['2024-03-15', prefix + 'notes/first/']],
      [['2023-08-20', prefix + 'notes/older/']]
    ], mode);
    const labels = lang === 'ru' ? ['2 статьи', '1 статья'] : ['2 articles', '1 article'];
    for (const [i, year] of ['2024', '2023'].entries()) {
      const section = sections.nth(i);
      assert.deepEqual(await section.locator('.archives__year-count').allTextContents(), enabled ? [labels[i]] : []);
      const name = enabled ? `${year}: ${labels[i]}` : year;
      const heading = section.getByRole('heading', { level: 2, name, exact: true });
      assert.equal(await heading.innerText(), enabled ? `${year}\n${labels[i]}` : year);
    }
  }
});

test('Архив: счётчик под годом над списком или в закреплённой колонке', async t => {
  const page = await open(t, '/blog/archives/');
  const title = page.locator('.archives__year-title').first();
  const count = title.locator('.archives__year-count');
  await page.evaluate(() => document.fonts.ready);
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    await page.waitForSelector(`html[data-theme="${colorScheme}"]`);
    for (const width of [375, 1023, 1024, 1440]) {
      await page.setViewportSize({ width, height: 720 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.match(await title.innerText(), /^\d{4}\n\d+ стат(?:ья|ьи|ей)$/);
      const box = await count.boundingBox();
      const list = await page.locator('.archives__list').first().boundingBox();
      assert.ok(width < 1024 ? box.y + box.height <= list.y : box.x + box.width <= list.x);
      assert.equal(await title.evaluate(el => getComputedStyle(el).position), width < 1024 ? 'static' : 'sticky');
    }
  }
});

test('MSH-15: русские формы счётчиков и локализованные даты', async t => {
  const counts = [1, 2, 5, 11, 21];
  put('local/archives.md', '---\ntitle: Архив\nlayout: archives\n---');
  for (let i = 1; i <= 27; i++) {
    const tags = counts.filter(n => n >= i).map(n => `n-${n}`);
    put(`local/posts/post-${i}.md`, `---\ntitle: Пост ${i}\ndate: 2026-05-23\ntags: [${tags}]\n---\nПример`);
  }
  build('/local/', {}, '--contentDir', 'local');
  const page = await open(t, '/local/archives/');
  assert.equal(await page.locator('.archives__year-count').textContent(), '27 статей');
  await page.goto('/local/posts/');
  assert.match(await page.locator('.post-card time').first().textContent(), /23 мая 2026/);
  for (const [i, label] of ['1 пост', '2 поста', '5 постов', '11 постов', '21 пост'].entries()) {
    await page.goto(`/local/tags/n-${counts[i]}/`);
    assert.equal(await page.locator('.page-header__meta').textContent(), label);
  }
});

test('MSH-15: язык и подпись перевода цитаты при фокусе и касании', async t => {
  put('quotes/posts/quote.en.md', '---\ntitle: Quote\n---\n{{< tr text="Good day" lang="de" >}}Guten Tag{{< /tr >}}');
  build('/quotes/', { HUGO_LANGUAGES_EN_LABEL: 'English' }, '--contentDir', 'quotes');
  const page = await open(t, '/quotes/en/posts/quote/', { hasTouch: true });
  const quote = page.locator('.tr');
  const translation = quote.locator('.tr__ru');
  assert.equal(await quote.locator('.tr__orig').getAttribute('lang'), 'de');
  assert.equal(await translation.getAttribute('lang'), 'en');
  await quote.focus();
  assert.match(await translation.evaluate(el => getComputedStyle(el, '::before').content), /Translation/);
  await quote.blur();
  await quote.tap();
  assert.ok((await translation.boundingBox()).width > 1);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await translation.innerText(), ' (Translation: Good day)');
});

test('MSH-01: RU и EN с обратными ссылками на перевод', async t => {
  put('content/posts/hello-world.en.md', '---\ntitle: Hello\ndate: 2026-05-23\nlastmod: 2026-05-24\n---\nHello');
  put('content/search.en.md', '---\ntitle: Search\nlayout: search\n---');
  build('/multi/', { HUGO_LANGUAGES_EN_LABEL: 'English' }, '--minify');
  const page = await open(t, '/multi/posts/hello-world/');
  for (const [lang, label] of [['en', 'English'], ['ru', 'Русский']]) {
    const link = page.locator(`.translation-list a[lang="${lang}"][hreflang="${lang}"]`);
    assert.equal(await link.textContent(), label);
    await link.click();
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
  }
  await page.goto('/multi/en/');
  assert.equal(await page.locator('.latest-posts h2').textContent(), 'Latest posts');
  assert.match(await page.locator('.lp-card__date').textContent(), /23 May 2026 · 1 min/);
  await page.goto('/multi/en/posts/hello-world/');
  assert.equal(await page.locator('.skip-link').textContent(), 'Skip to content');
  assert.equal(await page.locator('.breadcrumbs').getAttribute('aria-label'), 'Breadcrumbs');
  assert.match(await page.locator('.post__updated').textContent(), /Updated 24 May 2026/);
  assert.match(await page.locator('.post__reading-time').textContent(), /1 min read/);
  await page.goto('/multi/en/search/?q=Hello');
  assert.equal(await page.locator('.search-result__link').getAttribute('href'), '/multi/en/posts/hello-world/');
  assert.equal(await page.locator('#search-meta').textContent(), 'Found: 1');
  await page.locator('#search-input').fill('zzzzzzzzzzzzzz');
  await page.getByText('No results for:', { exact: false }).waitFor();
  const toggle = page.locator('[data-theme-toggle]');
  for (const name of ['automatic', 'light', 'dark']) {
    assert.equal(await toggle.getAttribute('aria-label'), `Theme: ${name}. Toggle theme`);
    await toggle.click();
  }
  await page.route('**/index.json', route => route.fulfill({ status: 503 }));
  await page.reload();
  await page.getByText('Could not load the search index. Try again.').waitFor();
});
