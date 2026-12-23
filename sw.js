/* Service worker: entrega videos do Drive ao <video> com cabecalho Authorization (o token vem na URL, so desta origem). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const m = u.pathname.match(/\/_drive\/([A-Za-z0-9_-]+)$/);
  if (!m || u.origin !== self.location.origin) return;
  const tok = u.searchParams.get('t');
  e.respondWith((async () => {
    const h = new Headers({ Authorization: 'Bearer ' + tok });
    const r = e.request.headers.get('range'); if (r) h.set('Range', r);
    try {
      return await fetch(`https://www.googleapis.com/drive/v3/files/${m[1]}?alt=media`, { headers: h });
    } catch (err) { return new Response('erro de rede: ' + err.message, { status: 502 }); }
  })());
});
