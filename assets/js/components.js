(function () {
  const c = window.MOJO_CONFIG || {};
  const page = document.body.dataset.page || '';
  const active = name => page === name ? ' active' : '';

  const header = `
    <a class="skip-link" href="#main">Skip to content</a>

    <header class="site-header">
      <div class="header-inner">
        <button
          class="menu-toggle"
          type="button"
          aria-expanded="false"
          aria-controls="mobile-nav"
          aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>

        <nav class="desktop-nav" aria-label="Primary navigation">
          <a class="${active('home')}" href="index.html">Home</a>
          <a class="${active('videos')}" href="videos.html">Videos</a>
          <a class="${active('shop')}" href="shop.html">Store</a>
          <a class="${active('contact')}" href="contact.html">Contact</a>
        </nav>

        <a class="brand" href="index.html" aria-label="Mojo Marz home">
          <img src="assets/images/logo.png" alt="Mojo Marz">
        </a>

        <div class="header-actions">
          <a class="header-icon" data-social="youtube" href="#" target="_blank" rel="noopener" aria-label="YouTube">⌕</a>
          <a class="header-icon" href="shop.html" aria-label="Store">♡</a>
        </div>
      </div>

      <div class="header-accent"></div>

      <div id="mobile-nav" class="mobile-menu-layer" aria-hidden="true">
        <div class="mobile-menu-panel">
          <nav class="mobile-nav" aria-label="Mobile navigation">
            <a href="index.html"><span>🏡</span><span>Home</span></a>
            <a href="videos.html"><span>🎬</span><span>Videos</span><span class="menu-arrow">→</span></a>
            <a href="shop.html"><span>🛍️</span><span>Store</span><span class="menu-arrow">→</span></a>
            <a href="contact.html"><span>☎️</span><span>Contact</span></a>
          </nav>
        </div>
      </div>
    </header>`;

  const footer = `
    <footer class="site-footer">
      <section class="newsletter">
        <h2>📨 Join the email list for<br>updates.</h2>

        <form class="newsletter-form" data-newsletter-form>
          <label class="sr-only" for="newsletter-email">Email</label>
          <input id="newsletter-email" type="email" placeholder="Email" autocomplete="email" required>
          <button type="submit" aria-label="Join email list">→</button>
        </form>

        <p class="form-note" data-newsletter-note></p>

        <div class="social-links">
          <a data-social="facebook" href="#" target="_blank" rel="noopener" aria-label="Facebook">●</a>
          <a data-social="instagram" href="#" target="_blank" rel="noopener" aria-label="Instagram">◎</a>
          <a data-social="youtube" href="#" target="_blank" rel="noopener" aria-label="YouTube">▶</a>
          <a data-social="tiktok" href="#" target="_blank" rel="noopener" aria-label="TikTok">♪</a>
        </div>

        <p class="footer-copy">© <span data-year></span> Mojo Marz</p>
      </section>
    </footer>`;

  const h = document.querySelector('[data-site-header]');
  const f = document.querySelector('[data-site-footer]');

  if (h) h.innerHTML = header;
  if (f) f.innerHTML = footer;
})();
