/* Bahía 79 · Recepción sin internet (11-dic): guarda la página en el equipo para que abra aunque se vaya la luz o el internet.
   Con internet SIEMPRE trae la versión nueva; la copia guardada solo se usa cuando no hay red. */
const C = 'b79recep-v1', BASE = new URL(self.registration.scope).pathname;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'icono-64.png', 'icono-180.png', 'icono-512.png', 'config.json']).catch(() => {}))) });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) {                       // letras (Google Fonts): se guardan la primera vez
    if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(C).then(c => c.match(r).then(m => m || fetch(r).then(x => { c.put(r, x.clone()); return x }))));
    return;
  }
  if (!u.pathname.startsWith(BASE)) return;                 // lo de otros sistemas (la Rutina) no se toca
  const rel = u.pathname.slice(BASE.length);
  if (rel === '' || rel === 'index.html') {                 // la página: primero internet, si no hay, la copia
    e.respondWith(fetch(r).then(x => { if (x.ok) { const k = x.clone(); caches.open(C).then(c => c.put('./', k)) } return x }).catch(() => caches.open(C).then(c => c.match('./'))));
    return;
  }
  e.respondWith(caches.open(C).then(c => c.match(u.pathname).then(m => {
    const red = () => fetch(r).then(x => { if (x.ok) c.put(u.pathname, x.clone()); return x });
    return /^(vendor\/|icono-)/.test(rel) ? (m || red()) : red().catch(() => m || Response.error());   // lector e íconos: copia primero; lo demás: internet primero
  })));
});
