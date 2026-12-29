/* Search.js — Fuse.js обёртка для страницы /search/.
   Грузит /index.json, инициализирует Fuse, рендерит результаты.
   Зависит от vendor/fuse.basic.min.js (определяет window.Fuse). */
(function () {
  var configEl = document.getElementById('search-config');
  if (!configEl) return; // не страница поиска
  var input = document.getElementById('search-input');
  var resultsEl = document.getElementById('search-results');
  var metaEl = document.getElementById('search-meta');
  if (!input || !resultsEl) return;

  var cfg;
  try { cfg = JSON.parse(configEl.textContent || '{}'); } catch (e) { cfg = {}; }

  var fuseDefaults = {
    isCaseSensitive: false,
    shouldSort: true,
    threshold: 0.35,
    minMatchCharLength: 2,
    ignoreLocation: true,
    includeMatches: false,
    includeScore: false,
    keys: [
      { name: 'title', weight: 0.6 },
      { name: 'summary', weight: 0.2 },
      { name: 'tags', weight: 0.15 },
      { name: 'content', weight: 0.05 }
    ]
  };
  var fuseOpts = Object.assign({}, fuseDefaults, cfg.fuse || {});
  var labels = cfg.labels || {};

  function setMeta(text) { metaEl && (metaEl.textContent = text || ''); }

  function escape(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function render(items, query) {
    if (!items.length) {
      resultsEl.innerHTML = '';
      setMeta(query ? labels.empty + ' ' + query : '');
      return;
    }
    var visible = items.slice(0, 100);
    var count = labels.found + ' ' + items.length;
    if (visible.length < items.length) count += ', ' + labels.shown + ' ' + visible.length;
    setMeta(count);
    var html = visible.map(function (it) {
      var p = it.item || it; // Fuse 7 c/без includeScore возвращает разную форму
      var tags = (p.tags || []).slice(0, 3).map(function (t) {
        return '<span class="search-result__tag">#' + escape(t) + '</span>';
      }).join('');
      return [
        '<li class="search-result">',
        '  <a class="search-result__link" href="' + escape(p.url) + '">',
        '    <h3 class="search-result__title">' + escape(p.title) + '</h3>',
        (p.summary ? '    <p class="search-result__summary">' + escape(p.summary) + '</p>' : ''),
        (tags ? '    <div class="search-result__tags">' + tags + '</div>' : ''),
        '  </a>',
        '</li>'
      ].filter(Boolean).join('\n');
    }).join('');
    resultsEl.innerHTML = html;
  }

  var fuse, loading;

  async function runSearch() {
    if (loading) return;
    if (!fuse) {
      loading = true;
      setMeta(labels.loading);
      try {
        var response = await fetch(cfg.indexUrl || '/index.json', { credentials: 'same-origin' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        if (typeof window.Fuse !== 'function') return setMeta(labels.unavailable);
        fuse = new window.Fuse(await response.json(), fuseOpts);
      } catch (err) {
        console.error(err);
        setMeta(labels.error);
        return;
      } finally {
        loading = false;
      }
    }
    // Пока загружался индекс, запрос мог измениться или исчезнуть.
    var query = input.value.trim();
    render(query ? fuse.search(query) : [], query);
  }

  var t;
  input.addEventListener('input', function () {
    clearTimeout(t);
    if (!input.value.trim()) return render([], '');
    t = setTimeout(runSearch, 120);
  });

  input.value = new URLSearchParams(window.location.search).get('q') || '';
  runSearch();
})();
