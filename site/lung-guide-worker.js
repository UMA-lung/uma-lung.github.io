// Keep the original article URL and its fragment. Never store error pages.
const root = new URL(self.registration.scope);
const guide = new URL('lung-guide.html', root);
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (!url.href.startsWith(root.href) || url.pathname === guide.pathname) return;
  if (!/\.html?$/i.test(url.pathname) && url.pathname.split('/').pop().includes('.')) return;
  event.respondWith((async () => {
    const response = await fetch(request, {cache: 'no-cache'});
    if (response.status !== 404) return response;
    try {
      const page = await fetch(guide, {cache: 'no-store', mode: 'same-origin'});
      if (!page.ok || !page.headers.get('content-type')?.includes('text/html')) return response;
      return new Response(page.body, {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex'
        }
      });
    } catch {
      return response;
    }
  })());
});
