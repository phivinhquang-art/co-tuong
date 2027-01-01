// Thêm hai header mà GitHub Pages không gửi được. Thiếu chúng thì trình duyệt không cho engine chạy nhiều luồng.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (new URL(q.url).origin !== location.origin || (q.cache === 'only-if-cached' && q.mode !== 'same-origin')) return;
  e.respondWith((async () => {
    const r = await fetch(q);
    if (!r.status || r.type === 'opaqueredirect') return r;
    const h = new Headers(r.headers);
    h.set('Cross-Origin-Opener-Policy', 'same-origin');
    h.set('Cross-Origin-Embedder-Policy', 'require-corp');
    h.set('Cross-Origin-Resource-Policy', 'same-origin');
    return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
  })());
});
