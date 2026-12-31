// Keeps a copy of every page here on the device, so that they open with no internet. With the internet,
// the latest is used and the copy is brought up to date. It holds no settings or saved data.
const CACHE = 'muz-simple-apps';
const FILES = [
  './', 'btc-board.html', 'bass-trainer.html', 'holdem-trainer.html', 'muz-4x4.html',
  'terms.js', 'help.js', '/muz-apps/terms.html', 'holdem-trainer.js',
  'vendor/react/react.js', 'vendor/react/LICENSE', 'vendor/three/three.module.min.js', 'vendor/three/LICENSE',
  ...['menu', 'btc-board', 'bass-trainer', 'holdem-trainer', 'muz-4x4'].map(name => `icons/${name}.png`),
  ...['bass-trainer', 'bass-neck', 'bass-buttons', 'btc-board', 'btc-price', 'holdem-trainer', 'holdem-players', 'holdem-coach'].map(name => `help/${name}.jpg`),
  ...['clay', 'grass', 'litter', 'mud', 'pebbles', 'rock', 'sand', 'stony']
    .flatMap(name => [`textures/muz-4x4/${name}.jpg`, `textures/muz-4x4/${name}-n.jpg`]),
];
const PATIENCE_MS = 4000; // on a weak signal, open the copy after this long

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(file => new Request(file, { cache: 'no-cache' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const { request } = event, { origin, pathname } = new URL(request.url);
  // 'reload' is the 4x4 game asking which version is published, so a copy must not answer.
  if (request.method === 'GET' && origin === location.origin && request.cache !== 'reload') event.respondWith(latestOrCopy(event, pathname));
});

async function latestOrCopy(event, pathname) {
  const cache = await caches.open(CACHE), copy = await cache.match(pathname);
  if (!copy) return fetch(event.request);
  const latest = fetch(event.request).then(async response => {
    if (!response.ok) return copy; // the site is in trouble, and the copy still works
    await cache.put(pathname, response.clone()).catch(() => {}); // no room to keep it, but it can still be shown
    return response;
  }).catch(() => copy);
  event.waitUntil(latest);
  return Promise.race([latest, new Promise(done => setTimeout(done, PATIENCE_MS, copy))]);
}
