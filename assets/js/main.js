(function () {
  const c = window.MOJO_CONFIG || {};

  document.querySelectorAll('[data-social]').forEach(el => {
    const key = el.dataset.social;
    if (c.socials && c.socials[key]) el.href = c.socials[key];
  });

  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  document.querySelectorAll('[data-config-image]').forEach(el => {
    const src = c.assets && c.assets[el.dataset.configImage];
    if (src) el.src = src;
  });

  document.querySelectorAll('[data-contact-email]').forEach(el => {
    el.textContent = c.contactEmail || '';
    if (el.tagName === 'A') el.href = `mailto:${c.contactEmail}`;
  });

  document.querySelectorAll('[data-newsletter-form]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const note = form.parentElement.querySelector('[data-newsletter-note]');
      if (note) note.textContent = 'Email signup connection coming soon.';
      form.reset();
    });
  });

  setupMenu();
  setupVideoExperience();

  function setupMenu() {
    const button = document.querySelector('.menu-toggle');
    const layer = document.querySelector('#mobile-nav');

    if (!button || !layer) return;

    const close = () => {
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Open menu');
      layer.classList.remove('open');
      layer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
    };

    const open = () => {
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-label', 'Close menu');
      layer.classList.add('open');
      layer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
    };

    button.addEventListener('click', () => {
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      isOpen ? close() : open();
    });

    layer.addEventListener('click', e => {
      if (e.target === layer) close();
    });

    layer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', close);
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });
  }

  function setupVideoExperience() {
    document.querySelectorAll('[data-video-experience]').forEach(root => {
      const mode = String(c.videoMode || 'custom').toLowerCase();
      const custom = root.querySelector('[data-custom-carousel]');
      const elf = root.querySelector('[data-elfsight-container]');

      if (custom) custom.hidden = !(mode === 'custom' || mode === 'both');
      if (elf) elf.hidden = !(mode === 'elfsight' || mode === 'both');

      if ((mode === 'custom' || mode === 'both') && custom) {
        initNativeYouTubeGallery(custom);
      }

      if ((mode === 'elfsight' || mode === 'both') && elf) {
        loadElfsight(elf, custom, mode);
      }
    });
  }

  let elfsightRequested = false;

  function loadElfsight(elf, custom, mode) {
    const widgetId =
      c.elfsight && c.elfsight.widgetId
        ? c.elfsight.widgetId
        : '9f028876-76eb-43d6-8099-6cf72b3633a8';

    const slot = elf.querySelector('[data-elfsight-slot]');

    if (slot) {
      slot.className = `elfsight-app-${widgetId}`;
      slot.setAttribute('data-elfsight-app-lazy', '');
    }

    if (!elfsightRequested) {
      elfsightRequested = true;
      const script = document.createElement('script');
      script.src = 'https://elfsightcdn.com/platform.js';
      script.async = true;
      document.head.appendChild(script);
    }

    const canFallback =
      mode === 'elfsight' &&
      custom &&
      (!c.elfsight || c.elfsight.fallbackToCustom !== false);

    if (!canFallback) return;

    const delay = Number(c.elfsight && c.elfsight.fallbackDelayMs) || 4500;

    setTimeout(() => {
      const rendered =
        elf.querySelector('iframe') ||
        elf.querySelector('[class*="eapps-"]') ||
        elf.offsetHeight > 160;

      if (!rendered) {
        elf.hidden = true;
        custom.hidden = false;
        initNativeYouTubeGallery(custom);
      }
    }, delay);
  }

  async function initNativeYouTubeGallery(root) {
    if (root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';

    const avatar = root.querySelector('[data-channel-avatar]');
    const stats = root.querySelector('[data-channel-stats]');
    const tagline = root.querySelector('[data-channel-tagline]');
    const subCount = root.querySelector('[data-subscriber-count]');
    const channelLink = root.querySelector('[data-channel-link]');
    const track = root.querySelector('[data-carousel-track]');
    const pagination = root.querySelector('[data-carousel-pagination]');
    const prev = root.querySelector('[data-carousel-prev]');
    const next = root.querySelector('[data-carousel-next]');
    const status = root.querySelector('[data-carousel-status]');

    if (!track || !pagination) return;

    const dataUrl =
      c.youtube && c.youtube.dataUrl
        ? c.youtube.dataUrl
        : 'assets/data/youtube.json';

    const perPage =
      Number(c.youtube && c.youtube.videosPerPage) || 3;

    let data;
    let page = 0;

    try {
      const response = await fetch(`${dataUrl}?v=${Date.now()}`, {
        cache: 'no-store'
      });

      if (!response.ok) throw new Error(`YouTube data HTTP ${response.status}`);

      data = await response.json();

      if (!data || !data.channel || !Array.isArray(data.videos)) {
        throw new Error('YouTube data is incomplete');
      }

      renderChannel(data.channel);
      renderVideos();

      if (status) {
        status.textContent = `YouTube data updated ${formatUpdatedAt(data.updatedAt)}`;
      }
    } catch (error) {
      renderUnavailable();
    }

    function renderChannel(channel) {
      if (avatar && channel.avatar) {
        avatar.src = channel.avatar;
        avatar.alt = channel.title || 'Mojo Marz YouTube';
      }

      if (stats) {
        const pieces = [
          `${formatCompact(channel.subscribers)} Subscribers`,
          `${formatNumber(channel.videoCount)} Videos`,
          `${formatCompact(channel.views)} Views`
        ];
        stats.textContent = pieces.join(' • ');
      }

      if (tagline) {
        tagline.textContent =
          channel.descriptionShort ||
          channel.title ||
          'Mojo Marz';
      }

      if (subCount) {
        subCount.textContent = formatCompact(channel.subscribers);
      }

      if (channelLink && channel.url) {
        channelLink.href = channel.url;
      }
    }

    function renderVideos() {
      const videos = data.videos || [];
      const totalPages = Math.max(1, Math.ceil(videos.length / perPage));
      page = Math.max(0, Math.min(page, totalPages - 1));

      const start = page * perPage;
      const visible = videos.slice(start, start + perPage);

      track.innerHTML = visible.map(video => `
        <a
          class="video-tile"
          href="${escapeHtml(video.url)}"
          target="_blank"
          rel="noopener"
          aria-label="Open ${escapeHtml(video.title)} on YouTube">
          <span class="video-thumb-wrap">
            <img
              class="video-thumb"
              src="${escapeHtml(video.thumbnail)}"
              alt=""
              loading="lazy">
            <span class="video-play-badge" aria-hidden="true">▶</span>
          </span>

          <span class="video-card-meta">
            <span class="video-card-title">${escapeHtml(video.title)}</span>
            <span class="video-card-date">${formatDate(video.publishedAt)}</span>
            <span class="video-card-views">${formatCompact(video.views)} Views</span>
          </span>
        </a>
      `).join('');

      renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
      pagination.innerHTML = '';

      const maxButtons = 4;
      let start = Math.max(0, page - 1);
      let end = Math.min(totalPages, start + maxButtons);

      if (end - start < maxButtons) {
        start = Math.max(0, end - maxButtons);
      }

      for (let i = start; i < end; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `page-dot${i === page ? ' active' : ''}`;
        b.textContent = String(i + 1);
        b.setAttribute('aria-label', `Show video page ${i + 1}`);
        b.addEventListener('click', () => {
          page = i;
          renderVideos();
        });
        pagination.appendChild(b);
      }

      if (totalPages > end) {
        const dots = document.createElement('span');
        dots.className = 'pagination-ellipsis';
        dots.textContent = '…';
        pagination.appendChild(dots);
      }

      const nextButton = document.createElement('button');
      nextButton.type = 'button';
      nextButton.className = 'page-dot';
      nextButton.textContent = '›';
      nextButton.setAttribute('aria-label', 'Next video page');
      nextButton.disabled = page >= totalPages - 1;
      nextButton.addEventListener('click', () => {
        if (page < totalPages - 1) {
          page += 1;
          renderVideos();
        }
      });
      pagination.appendChild(nextButton);
    }

    function renderUnavailable() {
      if (stats) stats.textContent = 'YouTube data sync not configured yet';
      if (tagline) tagline.textContent = 'Hybrid Athlete 🌎🏋🏾‍♂️🤸🏾';
      if (subCount) subCount.textContent = '';
      pagination.innerHTML = '';

      track.innerHTML = `
        <a
          class="video-tile fallback-tile"
          href="${escapeHtml(c.socials && c.socials.youtube ? c.socials.youtube : '#')}"
          target="_blank"
          rel="noopener">
          <span class="fallback-title">Watch Mojo Marz on YouTube</span>
          <span class="fallback-arrow">→</span>
        </a>
      `;

      if (status) status.textContent = 'YouTube sync needs setup.';
    }

    if (prev) {
      prev.addEventListener('click', () => {
        if (!data || !data.videos) return;
        page = Math.max(0, page - 1);
        renderVideos();
      });
    }

    if (next) {
      next.addEventListener('click', () => {
        if (!data || !data.videos) return;
        const totalPages = Math.ceil(data.videos.length / perPage);
        page = Math.min(totalPages - 1, page + 1);
        renderVideos();
      });
    }
  }

  function formatCompact(value) {
    const n = Number(value || 0);
    if (!Number.isFinite(n)) return '0';

    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: n >= 1000000 ? 1 : 1
    }).format(n);
  }

  function formatNumber(value) {
    const n = Number(value || 0);
    if (!Number.isFinite(n)) return '0';
    return new Intl.NumberFormat('en-US').format(n);
  }

  function formatDate(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';

    return new Intl.DateTimeFormat('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric'
    }).format(d);
  }

  function formatUpdatedAt(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return 'recently';

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(d);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }
})();
