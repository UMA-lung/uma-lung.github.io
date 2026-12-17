const aboutNav = document.getElementById('nav-placeholder');

fetch('/lungatlas/nav.html')
  .then(response => response.text())
  .then(markup => {
    aboutNav.innerHTML = markup;

    const current = aboutNav.querySelector('#nav-about');
    current.classList.add('active');
    current.setAttribute('aria-current', 'page');
    if (document.documentElement.lang === 'en') current.href = 'about-en.html';

    const notice = aboutNav.querySelector('.disclaimer-footer');
    if (notice) {
      const policy = document.createElement('details');
      const label = document.createElement('summary');
      policy.className = 'about-policy';
      label.textContent = aboutNav.dataset.policyLabel;
      notice.lang = 'ja';
      notice.before(policy);
      policy.append(label, notice);
    }

    const mobileNav = document.createElement('script');
    mobileNav.src = '/lungatlas/mobile.js';
    document.body.append(mobileNav);
  });
