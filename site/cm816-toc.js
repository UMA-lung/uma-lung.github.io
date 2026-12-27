(() => {
  const sections = Array.from(document.querySelectorAll('.sidebar .sb-sub[href^="#"]'),
    link => ({link, target: document.getElementById(link.hash.slice(1))}))
    .filter(item => item.target);
  let current;
  function update() {
    const next = sections.filter(({target}) =>
      target.getClientRects().length && target.getBoundingClientRect().top < 120).pop()?.link;
    if (next === current) return;
    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
  }
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();
