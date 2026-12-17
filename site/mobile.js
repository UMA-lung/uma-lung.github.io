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
    } else if (/^(cm816|kn671|adaura-trial|flaura|mariposa|chemoradiation|driver-positive-en)\.html$/.test(file)) {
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
      if (!e.target.closest('#lungatlas-nav')) {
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
