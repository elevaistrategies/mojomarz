(function () {
  const c = window.MOJO_CONFIG;
  const page = document.body.dataset.page || '';
  const isActive = (name) => page === name ? ' aria-current="page" class="active"' : '';

  const header = `
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="announcement">${c.announcement}</div>
    <header class="site-header">
      <div class="header-inner">
        <button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu"><span></span><span></span><span></span></button>
        <a class="brand" href="index.html" aria-label="Mojo Marz home"><img src="assets/images/logo.png" alt="Mojo Marz"></a>
        <nav class="desktop-nav" aria-label="Primary navigation">
          <a href="index.html"${isActive('home')}>🏡 Home</a>
          <div class="nav-group"><button type="button">🎬 Videos <span>⌄</span></button><div class="dropdown">
            <a href="videos.html">🏀 Dunk Videos</a>
            <a href="training.html">💪 Training Videos</a>
          </div></div>
          <div class="nav-group"><button type="button">🛍️ Store <span>⌄</span></button><div class="dropdown">
            <a href="shop.html">🏪 Full Store</a>
            <a href="shop.html#headwear">🧢 Headwear</a>
            <a href="shop.html#tops">👕 Tops</a>
            <a href="shop.html#bottoms">👖 Bottoms</a>
            <a href="shop.html#footwear">🧦 Footwear</a>
            <a href="shop.html#sports-equipment">🏀 Sports Equipment</a>
            <a href="shop.html#bags">🎒 Bags</a>
            <a href="shop.html#accessories">🧤 Accessories</a>
          </div></div>
          <a href="contact.html"${isActive('contact')}>☎️ Contact</a>
        </nav>
        <a class="social-shortcut" data-social="youtube" href="#" target="_blank" rel="noopener" aria-label="YouTube">▶</a>
      </div>
      <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation" hidden>
        <a href="index.html">🏡 Home</a>
        <a href="videos.html">🏀 Dunk Videos</a>
        <a href="training.html">💪 Training Videos</a>
        <a href="shop.html">🛍️ Store</a>
        <a href="contact.html">☎️ Contact</a>
      </nav>
    </header>`;

  const footer = `
    <footer class="site-footer">
      <section class="newsletter section-narrow">
        <h2>📨 Join the email list for updates.</h2>
        <form class="newsletter-form" data-newsletter-form>
          <label class="sr-only" for="newsletter-email">Email</label>
          <input id="newsletter-email" type="email" placeholder="Email" autocomplete="email" required>
          <button type="submit" aria-label="Join email list">→</button>
        </form>
        <p class="form-note" data-newsletter-note>Email signup connection coming soon.</p>
      </section>
      <div class="footer-lower">
        <div class="social-links">
          <a data-social="instagram" href="#" target="_blank" rel="noopener">Instagram</a>
          <a data-social="tiktok" href="#" target="_blank" rel="noopener">TikTok</a>
          <a data-social="youtube" href="#" target="_blank" rel="noopener">YouTube</a>
          <a data-social="facebook" href="#" target="_blank" rel="noopener">Facebook</a>
        </div>
        <p>© <span data-year></span>, Mojo Marz</p>
        <div class="policy-links"><a href="privacy.html">Privacy policy</a><a href="terms.html">Terms of service</a><a href="refund.html">Refund policy</a></div>
      </div>
    </footer>`;

  const h = document.querySelector('[data-site-header]');
  const f = document.querySelector('[data-site-footer]');
  if (h) h.innerHTML = header;
  if (f) f.innerHTML = footer;
})();
