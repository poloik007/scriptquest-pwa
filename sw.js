// Gerado por tools/build-pwa.cjs — não editar à mão.
const VERSION = '1c6724ad84';
const CACHE = 'sq-' + VERSION;
const SHELL = ["./","2649099.json","__game-scripts.js","__loading__.js","__modules__.js","__settings__.js","__start__.js","config.json","manifest.webmanifest","playcanvas-stable.min.js","pwa/apple-touch-icon.png","pwa/icon-192.png","pwa/icon-512.png","pwa/maskable-192.png","pwa/maskable-512.png","styles.css"];
self.addEventListener('install', (e) => {
    // cache: 'reload' — não deixa o cache HTTP do navegador pôr arquivo do build anterior no cache novo
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
        .then(() => self.skipWaiting()));
});
// O portão do index.html pergunta a versão antes de carregar o jogo.
self.addEventListener('message', (e) => {
    if (e.data === 'sq-version' && e.ports[0]) e.ports[0].postMessage(VERSION);
});
self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
        .then((ks) => Promise.all(ks.filter((k) => k.startsWith('sq-') && k !== CACHE).map((k) => caches.delete(k))))
        .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    // A página em si: rede primeiro, para pegar um build novo assim que ele sair.
    if (req.mode === 'navigate') {
        // no-cache: revalida com o servidor (o Pages manda max-age=600), senão o index.html velho viria do cache HTTP
        e.respondWith(fetch(req.url, { cache: 'no-cache' }).catch(() => caches.match('./')));
        return;
    }
    // O resto: cache primeiro (cada build tem um cache só seu); rede para encher o cache.
    e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }).then((hit) => hit ||
        fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }))));
});
