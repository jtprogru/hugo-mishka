/* Cache Storage общий для всего origin. Кеш mishka-v1 без scope нельзя
   однозначно отнести к этой установке, поэтому его не трогаем. */
const SCOPE = self.registration.scope;
const PREFIX = `mishka:${new URL(SCOPE).pathname}:v`;
const CACHE = PREFIX + '2';
const OFFLINE_URL = new URL('offline/', SCOPE).href;
const MAX_ENTRIES = 100;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(OFFLINE_URL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key !== CACHE && key.startsWith(PREFIX) && /^\d+$/.test(key.slice(PREFIX.length)))
    .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

async function store(req, res) {
  if (res.status !== 200 || res.redirected || res.type !== 'basic') return;
  if (/\b(no-store|private)\b/i.test(res.headers.get('Cache-Control'))) return;
  const copy = res.clone();
  const cache = await caches.open(CACHE);
  await cache.put(req, copy);
  const entries = (await cache.keys()).filter(key => key.url !== OFFLINE_URL);
  if (entries.length > MAX_ENTRIES) {
    await Promise.all(entries.slice(0, -MAX_ENTRIES).map(key => cache.delete(key)));
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE) || req.cache === 'no-store' ||
      req.headers.has('Authorization') || req.headers.has('Range')) return;
  const navigation = req.mode === 'navigate';
  if (!navigation && !['style', 'script', 'font', 'image'].includes(req.destination)) return;

  const network = fetch(req);
  // Клонируем ответ до передачи браузеру. Ошибка записи не ломает сетевой ответ.
  event.waitUntil(network.then(res => store(req, res)).catch(() => {}));
  const match = url => caches.match(url, { cacheName: CACHE });
  if (navigation) {
    event.respondWith(network.catch(async () => await match(req) || match(OFFLINE_URL)));
  } else {
    // Статика: отдаём кеш сразу, обновляем в фоне.
    event.respondWith(match(req).then(hit => hit || network, () => network));
  }
});
