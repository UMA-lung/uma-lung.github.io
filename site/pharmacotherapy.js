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
  const filters = directory.querySelector('.filters');
  const trialLinks = [...directory.querySelectorAll('#trials [data-groups]')];
  const trialCount = directory.querySelector('#trials [role=status]');
  filters.addEventListener('click', event => {
    const selected = event.target.closest('button');
    if (!selected) return;
    const group = selected.dataset.filter;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const link of trialLinks) {
      link.hidden = !!group && !link.dataset.groups.split(' ').includes(group);
    }
    trialCount.textContent = trialLinks.filter(link => !link.hidden).length + '項目';
  });
  filters.hidden = false;

  // 同一ページの別名も検索対象にし、結果はリンク先ごとに一度だけ表示する。
  const pages = new Map();
  for (const link of directory.querySelectorAll('a')) {
    const section = link.closest('section').id;
    const name = link.firstChild.textContent.trim();
    const trial = section === 'trials';
    const type = link.hasAttribute('data-overview') ? '総覧' :
      (trial ? link.querySelector('small').textContent : section === 'scraps' ? 'Scraps・確認前' : '解説');
    const page = pages.get(link.href) || {name, type, terms: ''};
    page.terms += ' ' + normalize(name) + ' ' + (link.dataset.key || '').split(/\s+/).map(normalize).join(' ');
    if (trial) {
      page.type = type;
      page.name = name === 'LAURA' ? 'LAURA｜化学放射線療法後の治療' : name;
      page.terms += ' ' + normalize(name.split('（')[0]);
      for (const group of link.dataset.groups.split(' ')) {
        page.terms += ' ' + normalize(filters.querySelector('[data-filter="' + group + '"]').textContent);
      }
    }
    pages.set(link.href, page);
  }
  const exactTrials = new Set(['flaura','flaura2','laura','pacific','pacific2','pacific5',
    'mariposa','mariposa2','harmoni','harmonia','harmoni2','harmoni6']);
  const ordered = [...pages].sort(([,a], [,b]) =>
    Number(a.type.startsWith('Scraps')) - Number(b.type.startsWith('Scraps')));
  function filter() {
    const query = input.value.normalize('NFKC')
      .replace(/\b(PACIFIC|MARIPOSA|HARMONI|FLAURA)[\s‐‑–−-]+([A256])\b/gi, '$1$2');
    const terms = typeof drugIndex !== 'undefined' && drugIndex.searchTerms
      ? drugIndex.searchTerms(query)
      : query.trim().split(/\s+/).map(normalize).filter(Boolean);
    directory.hidden = !!input.value.trim();
    results.hidden = !directory.hidden;
    clear.hidden = !input.value;
    list.replaceChildren();
    if (!terms.length) {
      status.textContent = '薬剤名や試験名などを入力してください。';
      return;
    }
    if (typeof drugIndex !== 'undefined') {
      for (const drug of drugIndex.search(query)) {
        if (!terms.every(term => !exactTrials.has(term) ||
          Object.keys(drug.trials || {}).some(name => normalize(name).split('(')[0] === term))) continue;
        const link = document.createElement('a');
        link.href = 'drug-search.html#' + drug.en;
        const label = document.createElement('small');
        label.textContent = '薬剤';
        link.append((drug.shortName || drug.name) + '（' + drug.brand + '）', label);
        list.append(link);
      }
    }
    for (const [href, page] of ordered) {
      // 派生試験と元の試験は別の語として照合する。
      const matches = terms.every(term => {
        if (exactTrials.has(term)) return page.terms.split(' ').includes(term);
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
    if (link && link.pathname === location.pathname && link.hash && !e.ctrlKey && !e.metaKey) {
      const target = document.getElementById(link.hash.slice(1));
      reset();
      if (target && link.hash === location.hash) target.scrollIntoView();
    }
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
