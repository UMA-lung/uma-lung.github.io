(() => {
  const directory = document.querySelector('#directory');
  const results = document.querySelector('#results');
  const list = results.querySelector('.entries');
  const status = results.querySelector('[role=status]');
  const search = document.querySelector('[role=search]');
  const input = search.querySelector('input');
  const clear = search.querySelector('button');
  const normalize = typeof drugIndex !== 'undefined' ? drugIndex.normalize :
    value => value.normalize('NFKC').toLowerCase().replace(/[\s‐‑–−ー-]/g, '');
  // 同一ページの別名も検索対象にし、結果はリンク先ごとに一度だけ表示する。
  const pages = new Map();
  for (const link of directory.querySelectorAll('a')) {
    const section = link.closest('section').id;
    const name = link.textContent.trim();
    const type = link.hasAttribute('data-overview') ? '総覧' :
      ({trials: '試験', scraps: 'Scraps・確認前'}[section] || '解説');
    const page = pages.get(link.href) || {name, type, terms: ''};
    page.terms += ' ' + normalize(name) + ' ' + (link.dataset.key || '').split(/\s+/).map(normalize).join(' ');
    if (section === 'trials') page.type = type;
    pages.set(link.href, page);
    // 試験の独立記事がなくても、既存の解説の該当節に案内する。
    if (link.dataset.article) {
      const href = new URL(link.dataset.article, document.baseURI).href;
      pages.set(href, {name: link.dataset.title, type: '解説', terms: page.terms});
    }
  }
  const ordered = [...pages].sort(([,a], [,b]) =>
    Number(a.type.startsWith('Scraps')) - Number(b.type.startsWith('Scraps')));
  function filter() {
    const terms = typeof drugIndex !== 'undefined' && drugIndex.searchTerms
      ? drugIndex.searchTerms(input.value)
      : input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    directory.hidden = !!input.value.trim();
    results.hidden = !directory.hidden;
    clear.hidden = !input.value;
    list.replaceChildren();
    if (!terms.length) {
      status.textContent = '薬剤名や試験名などを入力してください。';
      return;
    }
    if (typeof drugIndex !== 'undefined') {
      for (const drug of drugIndex.search(input.value)) {
        const link = document.createElement('a');
        link.href = 'drug-search.html#' + drug.en;
        const label = document.createElement('small');
        label.textContent = '薬剤';
        link.append((drug.shortName || drug.name) + '（' + drug.brand + '）', label);
        list.append(link);
      }
    }
    for (const [href, page] of ordered) {
      // FLAURA、FLAURA2、LAURA は独立した試験名として照合する。
      const matches = terms.every(term => {
        if (['laura','flaura','flaura2'].includes(term)) return page.terms.split(' ').includes(term);
        if (term === 's1' || term === 'ts1') return page.terms.split(' ').includes(term);
        if (term === 'metex14') return page.terms.includes('metexon14') || page.terms.includes('metex14');
        if (term === 'pem') return page.terms.split(' ').some(word => word === 'pem' || word.includes('ペメトレキセド'));
        if (term === 'sclc') return page.terms.includes(' ' + term);
        if (term === '小細胞肺癌') return page.terms.replaceAll('非小細胞肺癌', '').includes(term);
        return page.terms.includes(term);
      });
      if (!matches) continue;
      const link = document.createElement('a');
      const label = document.createElement('small');
      label.textContent = page.type;
      if (page.type.startsWith('Scraps')) link.className = 'scrap-result';
      link.href = href;
      link.append(page.name, label);
      list.append(link);
    }
    status.textContent = list.childElementCount ? list.childElementCount + '件のページ' :
      '一致するページがありません。薬剤名の一部や試験名でお試しください。';
  }
  function reset() {
    input.value = '';
    filter();
  }
  input.addEventListener('input', filter);
  clear.addEventListener('click', () => { reset(); input.focus(); });
  input.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.isComposing) reset(); });
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (link && link.pathname === location.pathname && link.hash && !e.ctrlKey && !e.metaKey) reset();
  });
  window.addEventListener('hashchange', () => {
    if (location.hash && directory.hidden) {
      reset();
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  });
  window.addEventListener('pageshow', filter);
  search.hidden = false;
  filter();

  const nav = document.querySelector('#nav-placeholder');
  fetch(nav.dataset.nav).then(response => {
    if (!response.ok) throw new Error(response.status);
    return response.text();
  }).then(html => {
    nav.innerHTML = html;
    document.querySelector('#notice').append(nav.querySelector('.disclaimer-footer'));
    const script = document.createElement('script');
    script.src = 'mobile.js';
    document.body.append(script);
  }).catch(() => { /* 本文の目次とトップへのリンクは単独でも利用できる。 */ });
})();
