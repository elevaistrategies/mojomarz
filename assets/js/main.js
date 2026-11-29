(function () {
  const c = window.MOJO_CONFIG || {};

  document.querySelectorAll('[data-social]').forEach(el => {
    const key = el.dataset.social;
    if (c.socials && c.socials[key]) el.href = c.socials[key];
  });

  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  document.querySelectorAll('[data-contact-email]').forEach(el => {
    el.textContent = c.contactEmail;
    if (el.tagName === 'A') el.href = `mailto:${c.contactEmail}`;
  });

  document.querySelectorAll('[data-shop-link]').forEach(el => {
    el.href = c.shopOpen ? c.shopUrl : 'shop.html';
  });

  document.querySelectorAll('[data-config-image]').forEach(el => {
    const src = c.assets && c.assets[el.dataset.configImage];
    if (src) el.src = src;
  });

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

  document.querySelectorAll('[data-newsletter-form]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const note = form.parentElement.querySelector('[data-newsletter-note]');
      if (note) {
        note.textContent =
          'Email list connection is coming soon. Follow @mojomarz for updates.';
      }
      form.reset();
    });
  });

  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      const data = new FormData(contactForm);
      const subject = encodeURIComponent(
        `Website message from ${data.get('name') || 'visitor'}`
      );
      const body = encodeURIComponent(
        `Name: ${data.get('name') || ''}\n` +
        `Email: ${data.get('email') || ''}\n` +
        `Phone: ${data.get('phone') || ''}\n\n` +
        `${data.get('message') || ''}`
      );

      window.location.href =
        `mailto:${c.contactEmail}?subject=${subject}&body=${body}`;
    });
  }

  const observer =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12 }
        )
      : null;

  document.querySelectorAll('.reveal').forEach(el => {
    if (observer) observer.observe(el);
    else el.classList.add('revealed');
  });

  setupVideoExperience();

  function setupVideoExperience() {
    const roots = document.querySelectorAll('[data-video-experience]');
    if (!roots.length) return;

    roots.forEach(root => {
      const mode = String(c.videoMode || 'custom').toLowerCase();
      const custom = root.querySelector('[data-custom-carousel]');
      const elf = root.querySelector('[data-elfsight-container]');

      if (custom) {
        custom.hidden = !(mode === 'custom' || mode === 'both');
      }

      if (elf) {
        elf.hidden = !(mode === 'elfsight' || mode === 'both');
      }

      if ((mode === 'elfsight' || mode === 'both') && elf) {
        loadElfsight();
      }

      if ((mode === 'custom' || mode === 'both') && custom) {
        initCustomCarousel(custom);
      }
    });
  }

  let elfsightLoaded = false;

  function loadElfsight() {
    if (elfsightLoaded) return;
    elfsightLoaded = true;

    const widgetId =
      c.elfsight && c.elfsight.widgetId
        ? c.elfsight.widgetId
        : '9f028876-76eb-43d6-8099-6cf72b3633a8';

    document.querySelectorAll('[data-elfsight-slot]').forEach(slot => {
      slot.className = `elfsight-app-${widgetId}`;
      slot.setAttribute('data-elfsight-app-lazy', '');
    });

    const script = document.createElement('script');
    script.src = 'https://static.elfsight.com/platform/platform.js';
    script.async = true;
    document.head.appendChild(script);
  }

  let youtubeApiPromise;

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
      return Promise.resolve(window.YT);
    }

    if (youtubeApiPromise) return youtubeApiPromise;

    youtubeApiPromise = new Promise(resolve => {
      const previousReady = window.onYouTubeIframeAPIReady;

      window.onYouTubeIframeAPIReady = function () {
        if (typeof previousReady === 'function') previousReady();
        resolve(window.YT);
      };

      const existing = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );

      if (!existing) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(script);
      }
    });

    return youtubeApiPromise;
  }

  async function initCustomCarousel(root) {
    if (root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';

    const playerHost = root.querySelector('[data-custom-player]');
    const track = root.querySelector('[data-carousel-track]');
    const prev = root.querySelector('[data-carousel-prev]');
    const next = root.querySelector('[data-carousel-next]');
    const status = root.querySelector('[data-carousel-status]');

    if (!playerHost || !track) return;

    const playlistId = c.youtubePlaylistId;

    if (!playlistId) {
      if (status) status.textContent = 'No YouTube playlist configured.';
      return;
    }

    const YT = await loadYouTubeApi();

    const player = new YT.Player(playerHost, {
      width: '100%',
      height: '100%',
      host: 'https://www.youtube-nocookie.com',
      playerVars: {
        listType: 'playlist',
        list: playlistId,
        rel: 0,
        modestbranding: 1,
        playsinline: 1
      },
      events: {
        onReady: event => {
          const ids = event.target.getPlaylist() || [];

          if (!ids.length) {
            if (status) {
              status.textContent =
                'Playlist loaded, but YouTube did not return video IDs yet.';
            }

            setTimeout(() => {
              const retryIds = event.target.getPlaylist() || [];
              if (retryIds.length) renderCards(retryIds, event.target);
            }, 1200);

            return;
          }

          renderCards(ids, event.target);
        },
        onStateChange: event => {
          if (
            event.data === YT.PlayerState.PLAYING ||
            event.data === YT.PlayerState.CUED
          ) {
            syncActiveCard(event.target.getPlaylistIndex());
          }
        }
      }
    });

    function renderCards(ids, playerInstance) {
      track.innerHTML = '';

      ids.forEach((id, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'video-card';
        card.dataset.index = String(index);
        card.setAttribute(
          'aria-label',
          `Play Mojo Marz video ${index + 1}`
        );

        card.innerHTML = `
          <span class="video-thumb-wrap">
            <img
              class="video-thumb"
              src="https://i.ytimg.com/vi/${id}/hqdefault.jpg"
              alt=""
              loading="lazy"
            >
            <span class="video-play-badge" aria-hidden="true">▶</span>
          </span>
          <span class="video-card-meta">
            <span class="video-card-kicker">Mojo Marz</span>
            <span class="video-card-title">Dunk Video ${index + 1}</span>
          </span>
        `;

        card.addEventListener('click', () => {
          playerInstance.playVideoAt(index);
          syncActiveCard(index);
          root.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        track.appendChild(card);
      });

      if (status) {
        status.textContent =
          `${ids.length} video${ids.length === 1 ? '' : 's'} loaded from YouTube.`;
      }

      syncActiveCard(playerInstance.getPlaylistIndex() || 0);
    }

    function syncActiveCard(activeIndex) {
      track.querySelectorAll('.video-card').forEach(card => {
        const active = Number(card.dataset.index) === Number(activeIndex);
        card.classList.toggle('active', active);
        card.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }

    if (prev) {
      prev.addEventListener('click', () => {
        track.scrollBy({
          left: -(Math.min(track.clientWidth * 0.85, 900)),
          behavior: 'smooth'
        });
      });
    }

    if (next) {
      next.addEventListener('click', () => {
        track.scrollBy({
          left: Math.min(track.clientWidth * 0.85, 900),
          behavior: 'smooth'
        });
      });
    }
  }
})();
