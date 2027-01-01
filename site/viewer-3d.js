// 3D教材の上部目次。通信できない場合も胸腔内解剖へのリンクを残す。
(async () => {
  const host = document.getElementById('nav-placeholder');
  if (host?.dataset.source !== 'nav.html' || location.protocol === 'file:') return;
  try {
    const response = await fetch(host.dataset.source, {mode: 'same-origin', cache: 'no-cache'});
    if (!response.ok) throw new Error();
    const template = document.createElement('template');
    template.innerHTML = await response.text();
    const content = template.content;
    const nav = content.querySelector('#lungatlas-nav');
    const button = nav?.querySelector('#nav-hamburger');
    if (!button || !nav.querySelector('#nav-anatomy')) throw new Error();
    for (const a of nav.querySelectorAll('a[href^="/lungatlas/"]')) {
      a.href = new URL(a.getAttribute('href').slice('/lungatlas/'.length), location.href);
    }
    if (location.pathname.endsWith('/lung-ct.html')) {
      nav.querySelector('#nav-anatomy').classList.add('active');
      nav.querySelector('#nav-lung-ct')?.classList.add('active');
    }
    const note = content.querySelector('.disclaimer-footer');
    if (note) {
      const previous = document.querySelector('.disclaimer-footer');
      if (previous) previous.replaceWith(note);
      else document.body.append(note);
    }
    const style = content.querySelector('style');
    if (style) document.head.prepend(style);
    host.replaceWith(nav);
    const links = nav.querySelector('.nav-links');
    links.id = 'viewer-menu';
    button.setAttribute('aria-controls', links.id);
    new MutationObserver(() => {
      button.setAttribute('aria-label', button.getAttribute('aria-expanded') === 'true'
        ? 'メニューを閉じる' : 'メニューを開く');
    }).observe(button, {attributes: true, attributeFilter: ['aria-expanded']});
    nav.addEventListener('keydown', e => {
      if (e.key === 'Escape' && links.classList.contains('is-open')) {
        button.click();
        button.focus();
      }
    });
    const mobile = document.createElement('script');
    mobile.src = 'mobile.js';
    document.body.append(mobile);
  } catch {
    console.warn('共通の目次を読み込めませんでした。');
  }
})();
