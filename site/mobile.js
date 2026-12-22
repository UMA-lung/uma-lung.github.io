(function () {
  // ハンバーガー開閉
  var btn   = document.getElementById('nav-hamburger');
  var links = document.querySelector('#lungatlas-nav .nav-links');
  // nav.html は innerHTML で読み込むため、挿入後に現在の章を判定する。
  if (btn && links && !btn.dataset.navReady) {
    btn.dataset.navReady = 'true';
    var path = location.pathname;
    var file = path.split('/').pop();
    var chapter = null;
    var current = Array.from(links.querySelectorAll('a[href]')).find(function (link) {
      return !link.hash && link.pathname === path;
    });
    if (path.includes('/scraps/')) {
      chapter = document.getElementById('nav-scraps');
    } else if (current) {
      var group = current.closest('.nav-dropdown');
      chapter = group && group.querySelector('a');
    } else if (/^(astra-|lung-rul)/.test(file)) {
      chapter = document.getElementById('nav-anatomy');
    } else if (file === 'ppo-calculator.html') {
      chapter = document.getElementById('nav-surgery');
    } else if (/^(?:adc|her2|dll3|harmoni|egfr-resistance)(?:-[a-z0-9-]+)?\.html$/.test(file) ||
               /^(perioperative|adjuvant|adaura|adaura-trial|cm816|kn671|adaura-trial|flaura|mariposa|chemoradiation|driver-positive-en)\.html$/.test(file)) {
      chapter = document.getElementById('nav-chemo');
    }
    if (current) {
      current.classList.add('active');
      current.setAttribute('aria-current', 'page');
    }
    if (chapter) chapter.classList.add('active');
    btn.addEventListener('click', function () {
      var isOpen = links.classList.toggle('is-open');
      btn.classList.toggle('is-open', isOpen);
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#lungatlas-nav') || e.target.closest('#lungatlas-nav a[href]')) {
        links.classList.remove('is-open');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // テーブル横スクロールラップ
  document.querySelectorAll('table').forEach(function (tbl) {
    if (tbl.closest('.table-scroll')) return;
    var w = document.createElement('div');
    w.className = 'table-scroll';
    tbl.parentNode.insertBefore(w, tbl);
    w.appendChild(tbl);
  });
})();

// Scope the guide to published LungAtlas pages, including subdirectories.
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  const root = new URL('/lungatlas/', location.origin + '/');
  if (!location.href.startsWith(root.href)) return;
  const guide = new URL('lung-guide.html', root);
  const worker = navigator.serviceWorker;
  if (worker && window.isSecureContext) {
    worker.register(new URL('lung-guide-worker.js', root), {
      scope: root.pathname, updateViaCache: 'none'
    }).catch(() => { /* Ordinary links still have the click fallback below. */ });
  }

  // A guide URL remains usable while the linked article is unpublished.
  const pending = new Map();
  for (const link of document.querySelectorAll('a[href*="lung-guide.html#"]')) {
    const page = new URL(link.href);
    if (page.origin !== root.origin || page.pathname !== guide.pathname) continue;
    const path = page.hash.slice(1).replace('%23', '#');
    if (!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.html(?:#[a-zA-Z0-9_-]+)?$/.test(path)) continue;
    const target = new URL(path, root);
    if (target.pathname === guide.pathname) continue;
    if (!pending.has(target.pathname)) pending.set(target.pathname, []);
    pending.get(target.pathname).push({link, target, original: link.href});
  }
  const busy = new Set();
  function refreshLinks() {
    pending.forEach(async (entries, path) => {
      if (busy.has(path)) return;
      busy.add(path);
      try {
        const res = await fetch(path, {method: 'HEAD', mode: 'same-origin', cache: 'no-store'});
        if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) return;
        for (const {link, target, original} of entries) {
          if (link.href === original) link.href = target.href;
        }
        pending.delete(path);
      } catch { /* Keep the guide link for a later check. */ }
      finally { busy.delete(path); }
    });
  }
  if (pending.size) {
    refreshLinks();
    window.addEventListener('online', refreshLinks);
    window.addEventListener('pageshow', e => { if (e.persisted) refreshLinks(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshLinks(); });
  }

  // Cover the first visit before activation and browsers without a worker.
  let sequence = 0;
  window.addEventListener('pagehide', () => { sequence++; });
  window.addEventListener('click', async event => {
    if (worker?.controller || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const dest = new URL(link.href, location.href);
    if (!dest.href.startsWith(root.href) || dest.search || dest.pathname === guide.pathname ||
        dest.pathname === location.pathname) return;
    const path = dest.pathname.slice(root.pathname.length);
    if (!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.html$/.test(path) ||
        !/^(?:#[a-zA-Z0-9_-]+)?$/.test(dest.hash)) return;
    event.preventDefault();
    const id = ++sequence;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 3000);
    let next = dest.href;
    try {
      const result = await fetch(dest, {method:'HEAD', mode:'same-origin', cache:'no-store', signal:abort.signal});
      if (result.status === 404) next = guide.href + '#' + path + dest.hash;
    } catch { /* Let the browser handle connectivity failures. */ }
    finally { clearTimeout(timer); }
    if (sequence === id) location.assign(next);
  });
})();
