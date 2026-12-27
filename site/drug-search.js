(() => {
  const get = selector => document.querySelector(selector);
  const input = get('main input');
  const clear = get('[role=search] button');
  const choices = get('#choices');
  const toggle = get('#toggle');
  function expand(open) {
    choices.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '一覧を閉じる' : '一覧を開く';
    if (open) choices.scrollTop = 0;
  }
  toggle.addEventListener('click', () => expand(!choices.classList.contains('open')));
  const make = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  let category = '';
  for (const value of ['', ...drugIndex.categories]) {
    const button = make('button', value || 'すべて');
    button.type = 'button';
    button.value = value;
    button.addEventListener('click', () => {
      category = value;
      filter();
    });
    get('#categories').append(button);
  }
  function render(selected) {
    for (const button of get('#categories').children) {
      button.setAttribute('aria-pressed', String(button.value === category));
    }
    const hits = drugIndex.search(input.value, category);
    const index = hits.findIndex(d => drugIndex.forms(d).some(f => f.en === selected));
    if (index >= 0) hits[index] = drugIndex.forms(hits[index]).find(f => f.en === selected);
    const drug = hits.find(d => d.en === selected) || hits[0];
    clear.hidden = !input.value;
    get('#matches').hidden = !drug;
    get('#empty').hidden = !!drug;
    toggle.hidden = hits.length < 2;
    expand(!selected && !!(input.value.trim() || category) && hits.length > 1);
    get('[role=status]').textContent = (input.value.trim() || category ? hits.length + '件 ／ ' : '') +
      '収載 ' + drugIndex.drugs.length + '剤';
    choices.replaceChildren();
    if (!drug) return;
    for (const d of hits) {
      const a = make('a', d.shortName || d.name);
      a.href = '#' + d.en;
      a.append(make('small', d.brand));
      if (d === drug) a.setAttribute('aria-current','true');
      a.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        history.replaceState(null, '', a.hash);
        render(d.en);
        get('#name').focus();
      });
      choices.append(a);
    }
    const forms = drugIndex.forms(drug);
    get('#forms').hidden = forms.length === 1;
    get('#forms').replaceChildren(...forms.map(f => {
      const link = make('a', f.brand + f.form);
      link.href = '#' + f.en;
      if (f === drug) link.setAttribute('aria-current','true');
      link.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        input.value = '';
        history.replaceState(null, '', link.hash);
        render(f.en);
        get('#name').focus();
      });
      return link;
    }));
    get('#name').textContent = drug.shortName || drug.name;
    const english = drug.english || drug.en.replace('Amivantamab-SC','Amivantamab SC').replace('Trastuzumab-deruxtecan','Trastuzumab deruxtecan');
    const names = get('#names');
    names.replaceChildren();
    if (drug.shortName) names.append(drug.name, document.createElement('br'));
    names.append(drug.brand + (drug.form || '') + '　／　' + english);
    get('#target').textContent = drug.target;
    get('#mechanism').textContent = drug.mechanism;
    get('article dl').replaceChildren(...drug.regimens.flatMap(([who,...options]) => [
      make('dt',who), ...options.map(text => make('dd',text))
    ]));
    get('#related').hidden = !Object.keys(drug.trials).length;
    get('#trials').replaceChildren(...Object.entries(drug.trials).map(([name,url]) => {
      const link = make('a', name);
      link.href = url;
      return link;
    }));
    const source = get('#source a');
    source.textContent = 'PMDA 電子添文　' + drug.brand + (drug.form || '') + '（' + drug.version + '）↗';
    source.href = 'https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/' + drug.label;
  }
  function filter() {
    render();
    const current = choices.querySelector('[aria-current]');
    history.replaceState(null, '', (input.value.trim() || category) && current ? current.hash : location.pathname + location.search);
  }
  function reset() {
    input.value = '';
    filter();
    input.focus();
  }
  input.addEventListener('input', filter);
  clear.addEventListener('click', reset);
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') reset();
    if (e.key === 'Enter' && choices.childElementCount) {
      expand(false);
      get('#name').focus();
    }
  });
  function fromUrl() {
    category = '';
    input.value = '';
    render(location.hash.slice(1));
  }
  window.addEventListener('hashchange', fromUrl);
  fromUrl();
  const nav = get('#nav-placeholder');
  fetch(nav.dataset.nav).then(r => {
    if (!r.ok) throw new Error(r.status);
    return r.text();
  }).then(html => {
    nav.innerHTML = html;
    const notice = nav.querySelector('.disclaimer-footer');
    if (notice) get('#notice').append(notice);
    const script = document.createElement('script');
    script.src = 'mobile.js';
    document.body.append(script);
  }).catch(() => { /* 薬剤検索は単独でも利用できる。 */ });
})();
