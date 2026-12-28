(() => {
  const links = [...document.querySelectorAll('.sidebar a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const toc = document.querySelector('.main .toc');
  toc.addEventListener('click', event => {
    if (event.target.closest('a')) toc.open = false;
  });
  function mark() {
    let current = 0;
    sections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top < 140) current = index;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = links.length - 1;
    links.forEach((link, index) => {
      link.classList.toggle('active', index === current);
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', mark, {passive:true});
  addEventListener('resize', mark);
  mark();
})();
