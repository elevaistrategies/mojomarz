(function () {
  const c = window.MOJO_CONFIG;

  document.querySelectorAll('[data-social]').forEach(el => {
    const key = el.dataset.social;
    if (c.socials[key]) el.href = c.socials[key];
  });
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  document.querySelectorAll('[data-contact-email]').forEach(el => {
    el.textContent = c.contactEmail;
    if (el.tagName === 'A') el.href = `mailto:${c.contactEmail}`;
  });
  document.querySelectorAll('[data-shop-link]').forEach(el => {
    el.href = c.shopOpen ? c.shopUrl : 'shop.html';
  });
  document.querySelectorAll('[data-config-image]').forEach(el => {
    const src = c.assets[el.dataset.configImage];
    if (src) el.src = src;
  });

  const playlist = document.querySelector('[data-youtube-playlist]');
  if (playlist) playlist.src = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(c.youtubePlaylistId)}&rel=0`;

  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      mobileNav.hidden = open;
      document.body.classList.toggle('menu-open', !open);
    });
  }

  document.querySelectorAll('[data-newsletter-form]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const note = form.parentElement.querySelector('[data-newsletter-note]');
    if (note) note.textContent = 'Email list connection is coming soon. Follow @mojomarz for updates.';
    form.reset();
  }));

  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent(`Website message from ${data.get('name') || 'visitor'}`);
    const body = encodeURIComponent(`Name: ${data.get('name') || ''}\nEmail: ${data.get('email') || ''}\nPhone: ${data.get('phone') || ''}\n\n${data.get('message') || ''}`);
    window.location.href = `mailto:${c.contactEmail}?subject=${subject}&body=${body}`;
  });

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('.reveal').forEach(el => observer ? observer.observe(el) : el.classList.add('revealed'));
})();
