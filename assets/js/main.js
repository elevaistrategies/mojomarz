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
    const roots = document.querySelectorAll('[data-video-experience]');
    if (!roots.length) return;

    roots.forEach(root => {
      const mode = String(c.videoMode || 'custom').toLowerCase();
      const custom = root.querySelector('[data-custom-carousel]');
      const elf = root.querySelector('[data-elfsight-container]');

      if (custom) custom.hidden = !(mode === 'custom' || mode === 'both');
      if (elf) elf.hidden = !(mode === 'elfsight' || mode === 'both');

      if ((mode === 'custom' || mode === 'both') && custom) {
        initCustomGallery(custom);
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
        initCustomGallery(custom);
      }
    }, delay);
  }

  let ytPromise;

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytPromise) return ytPromise;

    ytPromise = new Promise((resolve, reject) => {
      const oldReady = window.onYouTubeIframeAPIReady;
      let settled = false;

      window.onYouTubeIframeAPIReady = function () {
        if (typeof oldReady === 'function') oldReady();
        settled = true;
        resolve(window.YT);
      };

      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.onerror = () => {
          if (!settled) reject(new Error('YouTube API failed to load'));
        };
        document.head.appendChild(s);
      }

      const poll = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(poll);
          if (!settled) {
            settled = true;
            resolve(window.YT);
          }
        }
      }, 150);

      setTimeout(() => {
        clearInterval(poll);
        if (!settled) reject(new Error('YouTube API timeout'));
      }, 8000);
    });

    return ytPromise;
  }

  async function initCustomGallery(root) {
    if (root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';

    const track = root.querySelector('[data-carousel-track]');
    const pagination = root.querySelector('[data-carousel-pagination]');
    const prev = root.querySelector('[data-carousel-prev]');
    const next = root.querySelector('[data-carousel-next]');
    const status = root.querySelector('[data-carousel-status]');
    const playlistId = c.youtubePlaylistId;

    if (!track || !pagination || !playlistId) return;

    let videoIds = [];
    let page = 0;
    const perPage = 3;

    try {
      const YT = await loadYouTubeApi();

      const scratch = document.createElement('div');
      scratch.style.position = 'absolute';
      scratch.style.width = '1px';
      scratch.style.height = '1px';
      scratch.style.opacity = '0';
      scratch.style.pointerEvents = 'none';
      scratch.style.overflow = 'hidden';
      document.body.appendChild(scratch);

      new YT.Player(scratch, {
        width: '1',
        height: '1',
        playerVars: {
          listType: 'playlist',
          list: playlistId,
          playsinline: 1
        },
        events: {
          onReady: event => {
            videoIds = event.target.getPlaylist() || [];
            if (videoIds.length) {
              render();
              if (status) status.textContent = `${videoIds.length} videos loaded`;
            } else {
              renderFallback();
            }
          }
        }
      });
    } catch (err) {
      renderFallback();
    }

    function renderFallback() {
      track.innerHTML = `
        <a class="video-tile fallback-tile" href="${c.socials.youtube}" target="_blank" rel="noopener">
          <span class="fallback-title">Watch Mojo Marz on YouTube</span>
          <span class="fallback-arrow">→</span>
        </a>
      `;
      pagination.innerHTML = '';
      if (status) status.textContent = 'Open the Mojo Marz YouTube channel';
    }

    function render() {
      const totalPages = Math.max(1, Math.ceil(videoIds.length / perPage));
      page = Math.max(0, Math.min(page, totalPages - 1));

      const slice = videoIds.slice(page * perPage, page * perPage + perPage);

      track.innerHTML = slice.map((id, i) => {
        const absoluteIndex = page * perPage + i + 1;
        return `
          <a
            class="video-tile"
            href="https://www.youtube.com/watch?v=${id}"
            target="_blank"
            rel="noopener"
            aria-label="Open Mojo Marz video ${absoluteIndex}">
            <span class="video-thumb-wrap">
              <img
                class="video-thumb"
                src="https://i.ytimg.com/vi/${id}/hqdefault.jpg"
                alt=""
                loading="lazy">
              <span class="video-play-badge" aria-hidden="true">▶</span>
            </span>
            <span class="video-card-meta">
              <span class="video-card-title">🎥🏀 Session ${absoluteIndex}</span>
              <span class="video-card-date">Mojo Marz</span>
              <span class="video-card-views">Watch on YouTube</span>
            </span>
          </a>
        `;
      }).join('');

      renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
      pagination.innerHTML = '';

      const maxVisible = 4;
      const visiblePages = Math.min(totalPages, maxVisible);

      for (let i = 0; i < visiblePages; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `page-dot${i === page ? ' active' : ''}`;
        b.textContent = String(i + 1);
        b.setAttribute('aria-label', `Show video page ${i + 1}`);
        b.addEventListener('click', () => {
          page = i;
          render();
        });
        pagination.appendChild(b);
      }

      if (totalPages > maxVisible) {
        const dots = document.createElement('span');
        dots.className = 'pagination-ellipsis';
        dots.textContent = '…';
        pagination.appendChild(dots);
      }

      const nextPage = document.createElement('button');
      nextPage.type = 'button';
      nextPage.className = 'page-dot';
      nextPage.textContent = '›';
      nextPage.setAttribute('aria-label', 'Next video page');
      nextPage.disabled = page >= totalPages - 1;
      nextPage.addEventListener('click', () => {
        if (page < totalPages - 1) {
          page += 1;
          render();
        }
      });
      pagination.appendChild(nextPage);
    }

    if (prev) {
      prev.addEventListener('click', () => {
        if (!videoIds.length) return;
        page = Math.max(0, page - 1);
        render();
      });
    }

    if (next) {
      next.addEventListener('click', () => {
        if (!videoIds.length) return;
        const totalPages = Math.ceil(videoIds.length / perPage);
        page = Math.min(totalPages - 1, page + 1);
        render();
      });
    }
  }
})();
