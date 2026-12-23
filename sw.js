// Service worker: Bikin CV tetap jalan tanpa internet.
const VERSI = '08f223a72d';
const INTI = 'cv-inti-' + VERSI;
const FILE = [
  './', 'index.html', 'css/app.css', 'manifest.webmanifest', 'font/jakarta-latin.woff2', 'font/jakarta-latin-ext.woff2',
  'ikon/ikon.svg', 'ikon/ikon-192.png',
  'js/tema.js', 'js/app.js', 'js/util.js', 'js/data.js', 'js/teks.js', 'js/font.js', 'js/tata.js', 'js/svg.js', 'js/pdf.js', 'js/periksa.js', 'js/tips.js',
  'font/lato-r.ttf', 'font/lato-b.ttf', 'font/lato-i.ttf',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(INTI).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cv-inti-') && k !== INTI).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Cache dulu (cepat & offline), perbarui di belakang layar. Font lain ikut tersimpan saat pertama dipakai.
  e.respondWith(caches.open(INTI).then(async (c) => {
    const ada = await c.match(e.request, { ignoreSearch: true });
    const baru = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => ada);
    return ada || baru;
  }));
});
