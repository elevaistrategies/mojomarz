(function () {
  const c = window.MOJO_CONFIG || {};
  const page = document.body.dataset.page || '';
  const active = name => page === name ? ' active' : '';

  const socialIcon = (name) => {
    const icons = {
      facebook: 'https://cdn.simpleicons.org/facebook/ffffff',
      instagram: 'https://cdn.simpleicons.org/instagram/ffffff',
      youtube: 'https://cdn.simpleicons.org/youtube/ffffff',
      tiktok: 'https://cdn.simpleicons.org/tiktok/ffffff'
    };
    return `<img src="${icons[name]}" alt="" aria-hidden="true">`;
  };

  const searchSvg = `
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>`;
  const userSvg = `
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4.5 21a7.5 7.5 0 0 1 15 0"></path></svg>`;
  const bagSvg = `
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"></path><path d="M9 9V6a3 3 0 0 1 6 0v3"></path></svg>`;

  const header = `
    <a class="skip-link" href="#main">Skip to content</a>

    <header class="site-header">
      <div class="desktop-header-shell">
        <div class="desktop-top-row">
          <span class="desktop-search" aria-hidden="true">${searchSvg}</span>

          <a class="brand desktop-brand" href="index.html" aria-label="Mojo Marz home">
            <img src="assets/images/logo.png" alt="Mojo Marz">
          </a>

          <div class="desktop-utility" aria-label="Site utilities">
            <span class="region-label">United States | USD $</span>
            <span class="utility-icon" aria-hidden="true">${userSvg}</span>
            <a class="utility-icon" href="shop.html" aria-label="Store">${bagSvg}</a>
          </div>
        </div>

        <nav class="desktop-nav" aria-label="Primary navigation">
          <a class="${active('home')}" href="index.html">🏡 Home</a>

          <div class="desktop-nav-group">
            <button type="button" class="desktop-nav-trigger">🎬 Videos <span class="nav-chevron">⌄</span></button>
            <div class="desktop-dropdown video-dropdown">
              <a href="videos.html#dunk">🏀 Dunk Videos</a>
              <a href="videos.html#training">💪 Training Reels</a>
            </div>
          </div>

          <div class="desktop-nav-group">
            <button type="button" class="desktop-nav-trigger">🛍️ Store <span class="nav-chevron">⌄</span></button>
            <div class="desktop-dropdown store-dropdown">
              <a href="shop.html">🏪 Full Store</a>
              <a href="shop.html#headwear">🧢 Headwear</a>
              <a href="shop.html#tops">👕 Tops</a>
              <a href="shop.html#bottoms">👖 Bottoms</a>
              <a href="shop.html#footwear">👟 Footwear</a>
              <a href="shop.html#sports-equipment">🏀 Sports Equipment</a>
              <a href="shop.html#bags">🎒 Bags</a>
              <a href="shop.html#accessories">🧤 Accessories</a>
            </div>
          </div>

          <a class="${active('contact')}" href="contact.html">☎️ Contact</a>
        </nav>
      </div>

      <div class="desktop-social-strip">
        <div class="desktop-social-links" aria-label="Social media">
          <a data-social="facebook" href="#" target="_blank" rel="noopener" aria-label="Facebook">${socialIcon('facebook')}</a>
          <a data-social="instagram" href="#" target="_blank" rel="noopener" aria-label="Instagram">${socialIcon('instagram')}</a>
          <a data-social="youtube" href="#" target="_blank" rel="noopener" aria-label="YouTube">${socialIcon('youtube')}</a>
          <a data-social="tiktok" href="#" target="_blank" rel="noopener" aria-label="TikTok">${socialIcon('tiktok')}</a>
        </div>
        <span class="desktop-strip-region">United States | USD $⌄</span>
      </div>

      <div class="mobile-header-row">
        <button
          class="menu-toggle"
          type="button"
          aria-expanded="false"
          aria-controls="mobile-nav"
          aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>

        <a class="brand mobile-brand" href="index.html" aria-label="Mojo Marz home">
          <img src="assets/images/logo.png" alt="Mojo Marz">
        </a>

        <div class="header-actions">
          <span class="header-icon" aria-hidden="true">${searchSvg}</span>
          <a class="header-icon" href="shop.html" aria-label="Store">${bagSvg}</a>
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
        <div class="footer-newsletter-copy">
          <h2>📨 Join the email list for updates.</h2>

          <form class="newsletter-form" data-newsletter-form>
            <label class="sr-only" for="newsletter-email">Email</label>
            <input id="newsletter-email" type="email" placeholder="Email" autocomplete="email" required>
            <button type="submit" aria-label="Join email list">→</button>
          </form>

          <p class="form-note" data-newsletter-note></p>
        </div>

        <div class="social-links" aria-label="Social media">
          <a data-social="facebook" href="#" target="_blank" rel="noopener" aria-label="Facebook">${socialIcon('facebook')}</a>
          <a data-social="instagram" href="#" target="_blank" rel="noopener" aria-label="Instagram">${socialIcon('instagram')}</a>
          <a data-social="youtube" href="#" target="_blank" rel="noopener" aria-label="YouTube">${socialIcon('youtube')}</a>
          <a data-social="tiktok" href="#" target="_blank" rel="noopener" aria-label="TikTok">${socialIcon('tiktok')}</a>
        </div>

        <p class="footer-copy">© <span data-year></span> Mojo Marz</p>
      </section>
    </footer>`;

  const h = document.querySelector('[data-site-header]');
  const f = document.querySelector('[data-site-footer]');

  if (h) h.innerHTML = header;
  if (f) f.innerHTML = footer;
})();
