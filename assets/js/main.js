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
      if (note) note.textContent = 'Email list connection is coming soon. Follow @mojomarz for updates.';
      form.reset();
    });
  });

  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const subject = encodeURIComponent(`Website message from ${data.get('name') || 'visitor'}`);
      const body = encodeURIComponent(
        `Name: ${data.get('name') || ''}\n` +
        `Email: ${data.get('email') || ''}\n` +
        `Phone: ${data.get('phone') || ''}\n\n` +
        `${data.get('message') || ''}`
      );
      window.location.href = `mailto:${c.contactEmail}?subject=${subject}&body=${body}`;
    });
  }

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 })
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

      if (custom) custom.hidden = !(mode === 'custom' || mode === 'both');
      if (elf) elf.hidden = !(mode === 'elfsight' || mode === 'both');

      if ((mode === 'custom' || mode === 'both') && custom) {
        initCustomCarousel(custom);
      }

      if ((mode === 'elfsight' || mode === 'both') && elf) {
        loadElfsight(root, elf, custom, mode);
      }
    });
  }

  let elfsightScriptRequested = false;

  function loadElfsight(root, elf, custom, mode) {
    const widgetId = c.elfsight && c.elfsight.widgetId
      ? c.elfsight.widgetId
      : '9f028876-76eb-43d6-8099-6cf72b3633a8';

    const slot = elf.querySelector('[data-elfsight-slot]');
    if (slot) {
      slot.className = `elfsight-app-${widgetId}`;
      slot.setAttribute('data-elfsight-app-lazy', '');
    }

    if (!elfsightScriptRequested) {
      elfsightScriptRequested = true;
      const script = document.createElement('script');
      script.src = 'https://static.elfsight.com/platform/platform.js';
      script.async = true;
      document.head.appendChild(script);
    }

    const allowFallback =
      mode === 'elfsight' &&
      (!c.elfsight || c.elfsight.fallbackToCustom !== false);

    if (!allowFallback || !custom) return;

    const delay = Number(c.elfsight && c.elfsight.fallbackDelayMs) || 4500;

    setTimeout(() => {
      const rendered =
        elf.querySelector('iframe') ||
        elf.querySelector('[class*="eapps-"]') ||
        elf.offsetHeight > 120;

      if (!rendered) {
        elf.hidden = true;
        custom.hidden = false;
        initCustomCarousel(custom);
      }
    }, delay);
  }

  let youtubeApiPromise;

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (youtubeApiPromise) return youtubeApiPromise;

    youtubeApiPromise = new Promise((resolve, reject) => {
      const previousReady = window.onYouTubeIframeAPIReady;
      let settled = false;

      window.onYouTubeIframeAPIReady = function () {
        if (typeof previousReady === 'function') previousReady();
        settled = true;
        resolve(window.YT);
      };

      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');

      if (!existing) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.onerror = () => {
          if (!settled) reject(new Error('YouTube iframe API failed to load'));
        };
        document.head.appendChild(script);
      }

      setTimeout(() => {
        if (!settled && window.YT && window.YT.Player) {
          settled = true;
          resolve(window.YT);
        }
      }, 3000);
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
    const playlistId = c.youtubePlaylistId;

    if (!playerHost || !track || !playlistId) return;

    // Immediate visible fallback so the section can never appear blank.
    const fallbackFrame = document.createElement('iframe');
    fallbackFrame.src =
      `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}`;
    fallbackFrame.title = 'Mojo Marz YouTube playlist';
    fallbackFrame.allow =
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    fallbackFrame.allowFullscreen = true;
    fallbackFrame.style.width = '100%';
    fallbackFrame.style.height = '100%';
    fallbackFrame.style.border = '0';
    playerHost.appendChild(fallbackFrame);

    if (status) status.textContent = 'Loading Mojo Marz videos…';

    try {
      const YT = await loadYouTubeApi();

      playerHost.innerHTML = '';

      const player = new YT.Player(playerHost, {
        width: '100%',
        height: '100%',
        playerVars: {
          listType: 'playlist',
          list: playlistId,
          rel: 0,
          playsinline: 1
        },
        events: {
          onReady: event => {
            const ids = event.target.getPlaylist() || [];
            if (ids.length) {
              renderCards(ids, event.target);
            } else if (status) {
              status.textContent = 'Playlist ready — use the player controls to browse videos.';
            }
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
          card.setAttribute('aria-label', `Play Mojo Marz video ${index + 1}`);

          card.innerHTML = `
            <span class="video-thumb-wrap">
              <img class="video-thumb"
                   src="https://i.ytimg.com/vi/${id}/hqdefault.jpg"
                   alt=""
                   loading="lazy">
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

    } catch (err) {
      if (status) {
        status.textContent = 'Playlist loaded. Use the YouTube controls to browse videos.';
      }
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
