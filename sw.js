// Daten, Bilder und Schrift kommen aus dem Speicher, der Programmcode zuerst aus dem Netz. Ohne Netz läuft alles aus dem Speicher.
const V = 'historicle-ad00292c', FILES = ["./", "style.css", "spiral.js", "line.js", "fx.js", "app.js", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "lib/nunito-latin.woff2", "lib/nunito-latin-ext.woff2", "img/atlas.webp?v=b117fc52", "img/e0.webp?v=b117fc52", "img/e1.webp?v=b117fc52", "img/e2.webp?v=b117fc52", "img/e3.webp?v=b117fc52", "img/e4.webp?v=b117fc52", "img/e5.webp?v=b117fc52", "img/e6.webp?v=b117fc52", "img/e7.webp?v=b117fc52", "img/p0.webp?v=b117fc52", "img/p1.webp?v=b117fc52", "img/p10.webp?v=b117fc52", "img/p11.webp?v=b117fc52", "img/p2.webp?v=b117fc52", "img/p3.webp?v=b117fc52", "img/p4.webp?v=b117fc52", "img/p5.webp?v=b117fc52", "img/p6.webp?v=b117fc52", "img/p7.webp?v=b117fc52", "img/p8.webp?v=b117fc52", "img/p9.webp?v=b117fc52", "data.json?v=b117fc52", "cred.json?v=b117fc52"];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('historicle-') && n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fixed = /\.(json|webp|woff2|png)$/.test(new URL(e.request.url).pathname);
  const net = () => fetch(e.request.url, { cache: fixed ? 'default' : 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; });
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: !fixed })).then(hit => fixed && hit ? hit : net().catch(() => hit || Response.error())));
});
