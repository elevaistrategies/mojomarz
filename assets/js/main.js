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

    let menuHistoryActive = false;
    let closingFromPopstate = false;

    const closeVisual = () => {
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Open menu');
      layer.classList.remove('open');
      layer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
    };

    const close = ({ fromHistory = false } = {}) => {
      closeVisual();

      if (fromHistory) {
        menuHistoryActive = false;
        return;
      }

      if (menuHistoryActive) {
        menuHistoryActive = false;
        closingFromPopstate = true;
        history.back();
      }
    };

    const open = () => {
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-label', 'Close menu');
      layer.classList.add('open');
      layer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');

      if (!menuHistoryActive) {
        history.pushState({ mojoMobileMenu: true }, '', location.href);
        menuHistoryActive = true;
      }
    };

    button.addEventListener('click', () => {
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      isOpen ? close() : open();
    });

    layer.addEventListener('click', e => {
      if (e.target === layer) close();
    });

    layer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        // Navigation is about to happen anyway, so just close visually.
        menuHistoryActive = false;
        closeVisual();
      });
    });

    window.addEventListener('popstate', () => {
      if (closingFromPopstate) {
        closingFromPopstate = false;
        return;
      }

      if (button.getAttribute('aria-expanded') === 'true') {
        close({ fromHistory: true });
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        close();
      }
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
    const tabs = Array.from(root.querySelectorAll('[data-video-type]'));

    const dunkGallery = root.querySelector('[data-dunk-gallery]');
    const dunkTrack = root.querySelector('[data-dunk-track]');
    const dunkPrev = root.querySelector('[data-dunk-prev]');
    const dunkNext = root.querySelector('[data-dunk-next]');
    const dunkPagination = root.querySelector('[data-dunk-pagination]');

    const trainingGallery = root.querySelector('[data-training-gallery]');
    const trainingTrack = root.querySelector('[data-training-track]');
    const trainingCounter = root.querySelector('[data-training-counter]');
    const trainingPreviews = root.querySelector('[data-training-previews]');
    const trainingPrev = root.querySelector('[data-training-prev]');
    const trainingNext = root.querySelector('[data-training-next]');

    const status = root.querySelector('[data-carousel-status]');

    if (!dunkTrack || !trainingTrack) return;

    const dataUrl =
      c.youtube && c.youtube.dataUrl
        ? c.youtube.dataUrl
        : 'assets/data/youtube.json';

    let dunkVideos = [];
    let trainingVideos = [];
    let trainingIndex = 0;

    try {
      const response = await fetch(`${dataUrl}?v=${Date.now()}`, {
        cache: 'no-store'
      });

      if (!response.ok) throw new Error(`YouTube data HTTP ${response.status}`);

      const data = await response.json();

      if (!data || !data.channel) {
        throw new Error('YouTube data is incomplete');
      }

      renderChannel(data.channel);

      // New schema: YouTube Videos tab + Shorts tab.
      // Backward compatibility: if GitHub Pages deploys before the refreshed
      // youtube.json commit lands, keep the legacy videos visible as Dunk Videos
      // rather than rendering an empty widget.
      if (Array.isArray(data.dunkVideos) || Array.isArray(data.trainingVideos)) {
        dunkVideos = Array.isArray(data.dunkVideos) ? data.dunkVideos : [];
        trainingVideos = Array.isArray(data.trainingVideos) ? data.trainingVideos : [];
      } else if (Array.isArray(data.videos)) {
        dunkVideos = data.videos;
        trainingVideos = [];

        if (status) {
          status.textContent =
            'Using legacy YouTube data until the next sync finishes.';
        }
      } else {
        dunkVideos = [];
        trainingVideos = [];
      }

      renderDunkVideos();
      renderTrainingVideo();

      const requestedType =
        location.hash.toLowerCase() === '#training'
          ? 'training'
          : 'dunk';

      setActiveType(requestedType);

      if (status) {
        status.textContent = `YouTube data updated ${formatUpdatedAt(data.updatedAt)}`;
      }
    } catch (error) {
      renderUnavailable();
    }

    tabs.forEach(tab => {
      const type = tab.dataset.videoType;

      if (type === 'dunk' && c.youtube && c.youtube.dunkLabel) {
        tab.textContent = c.youtube.dunkLabel;
      }

      if (type === 'training' && c.youtube && c.youtube.trainingLabel) {
        tab.textContent = c.youtube.trainingLabel;
      }

      tab.addEventListener('click', () => {
        setActiveType(type);
        const nextHash = type === 'training' ? '#training' : '#dunk';
        if (location.hash !== nextHash) {
          history.replaceState(history.state, '', nextHash);
        }
      });
    });

    function setActiveType(type) {
      const activeType = type === 'training' ? 'training' : 'dunk';

      stopEmbeddedPlayers();

      tabs.forEach(tab => {
        const active = tab.dataset.videoType === activeType;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (dunkGallery) dunkGallery.hidden = activeType !== 'dunk';
      if (dunkPagination) dunkPagination.hidden = activeType !== 'dunk';
      if (trainingGallery) trainingGallery.hidden = activeType !== 'training';

      requestAnimationFrame(() => {
        updateDunkArrowVisibility();
        if (activeType === 'dunk') updateDunkPagination();
      });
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

      if (subCount) subCount.textContent = formatCompact(channel.subscribers);
      if (channelLink && channel.url) channelLink.href = channel.url;
    }

    function renderDunkVideos() {
      if (!dunkVideos.length) {
        dunkTrack.innerHTML = `
          <div class="empty-video-state">
            No videos found on the YouTube Videos tab.
          </div>
        `;
        updateDunkArrowVisibility();
        return;
      }

      dunkTrack.innerHTML = dunkVideos.map(video => `
        <article class="video-tile">
          ${videoMediaMarkup(video, false)}

          <span class="video-card-meta">
            <a
              class="video-card-title video-title-link"
              href="${escapeHtml(video.url)}"
              target="_blank"
              rel="noopener">
              ${escapeHtml(video.title)}
            </a>
            <span class="video-card-date">${formatDate(video.publishedAt)}</span>
            <span class="video-card-views">${formatCompact(video.views)} Views</span>
          </span>
        </article>
      `).join('');

      wireInlinePlayers(dunkTrack);
      requestAnimationFrame(() => {
        updateDunkArrowVisibility();
        updateDunkPagination();
      });
    }

    function renderTrainingVideo() {
      if (!trainingVideos.length) {
        trainingTrack.innerHTML = `
          <div class="empty-video-state portrait-empty">
            No videos found on the YouTube Shorts tab.
          </div>
        `;

        if (trainingCounter) trainingCounter.textContent = '';
        if (trainingPreviews) trainingPreviews.innerHTML = '';
        if (trainingPrev) trainingPrev.hidden = true;
        if (trainingNext) trainingNext.hidden = true;
        return;
      }

      trainingIndex = Math.max(0, Math.min(trainingIndex, trainingVideos.length - 1));
      const video = trainingVideos[trainingIndex];

      trainingTrack.innerHTML = `
        <article class="training-reel-card">
          ${videoMediaMarkup(video, true)}

          <span class="training-reel-meta">
            <a
              class="training-reel-title video-title-link"
              href="${escapeHtml(video.url)}"
              target="_blank"
              rel="noopener">
              ${escapeHtml(video.title)}
            </a>

            <span class="training-reel-submeta">
              ${formatDate(video.publishedAt)} · ${formatCompact(video.views)} Views
            </span>
          </span>
        </article>
      `;

      wireInlinePlayers(trainingTrack);

      if (trainingCounter) {
        trainingCounter.textContent = `${trainingIndex + 1} / ${trainingVideos.length}`;
      }

      renderTrainingPreviews();

      if (trainingPrev) trainingPrev.hidden = trainingIndex === 0;
      if (trainingNext) trainingNext.hidden = trainingIndex === trainingVideos.length - 1;
    }

    function renderTrainingPreviews() {
      if (!trainingPreviews) return;

      if (!trainingVideos.length) {
        trainingPreviews.innerHTML = '';
        return;
      }

      trainingPreviews.innerHTML = trainingVideos.map((video, index) => `
        <button
          class="training-preview${index === trainingIndex ? ' active' : ''}"
          type="button"
          data-training-preview-index="${index}"
          aria-label="Preview ${escapeHtml(video.title)}">
          <img
            src="${escapeHtml(video.thumbnail)}"
            alt=""
            loading="lazy">
        </button>
      `).join('');

      trainingPreviews.querySelectorAll('[data-training-preview-index]').forEach(button => {
        button.addEventListener('click', () => {
          const nextIndex = Number(button.dataset.trainingPreviewIndex);
          if (!Number.isInteger(nextIndex) || nextIndex === trainingIndex) return;

          stopEmbeddedPlayers();
          trainingIndex = nextIndex;
          renderTrainingVideo();
        });
      });

      const active = trainingPreviews.querySelector('.training-preview.active');
      if (active) {
        active.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    }

    function videoMediaMarkup(video, portrait) {
      const mediaClass = portrait ? 'training-reel-media' : 'video-thumb-wrap';
      const playClass = portrait ? 'training-reel-play' : 'video-play-badge';

      return `
        <button
          class="${mediaClass} js-video-media"
          type="button"
          data-video-id="${escapeHtml(video.id)}"
          data-video-title="${escapeHtml(video.title)}"
          data-video-thumbnail="${escapeHtml(video.thumbnail)}"
          data-portrait="${portrait ? 'true' : 'false'}"
          aria-label="Play ${escapeHtml(video.title)} on this page">
          <img
            src="${escapeHtml(video.thumbnail)}"
            alt=""
            loading="lazy">
          <span class="${playClass}" aria-hidden="true">▶</span>
        </button>
      `;
    }

    function wireInlinePlayers(scope) {
      scope.querySelectorAll('.js-video-media').forEach(button => {
        button.addEventListener('click', () => {
          const id = button.dataset.videoId;
          const title = button.dataset.videoTitle || 'YouTube video';
          const portrait = button.dataset.portrait === 'true';

          if (portrait) {
            stopEmbeddedPlayers(button);
            button.classList.add('is-playing');
            button.innerHTML = `
              <iframe
                src="https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1"
                title="${escapeHtml(title)}"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen>
              </iframe>
            `;
            return;
          }

          const index = dunkVideos.findIndex(video => video.id === id);
          openDunkVideoModal(index >= 0 ? index : 0);
        });
      });
    }

    function openDunkVideoModal(startIndex) {
      closeDunkVideoModal();

      let modalIndex = Math.max(0, Math.min(startIndex, dunkVideos.length - 1));

      const modal = document.createElement('div');
      modal.className = 'dunk-video-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `
        <div class="dunk-video-modal-backdrop" data-dunk-modal-close></div>
        <section class="dunk-video-modal-card">
          <button class="dunk-video-modal-close" type="button" data-dunk-modal-close aria-label="Close video">×</button>
          <div class="dunk-video-modal-player" data-dunk-modal-player></div>
          <div class="dunk-video-modal-info">
            <h2 data-dunk-modal-title></h2>
            <div class="dunk-video-modal-meta">
              <span data-dunk-modal-views></span>
              <span data-dunk-modal-date></span>
            </div>

            <div class="dunk-modal-slideshow-wrap">
              <button class="dunk-modal-slide-nav dunk-modal-slide-prev" type="button" data-dunk-modal-prev aria-label="Previous video">‹</button>
              <div class="dunk-modal-slideshow" data-dunk-modal-slideshow></div>
              <button class="dunk-modal-slide-nav dunk-modal-slide-next" type="button" data-dunk-modal-next aria-label="Next video">›</button>
            </div>

            <a class="dunk-video-youtube-link" data-dunk-modal-youtube target="_blank" rel="noopener">
              <span aria-hidden="true">▶</span>
              Open in YouTube
            </a>
          </div>
        </section>
      `;

      document.body.appendChild(modal);
      document.body.classList.add('video-modal-open');

      const player = modal.querySelector('[data-dunk-modal-player]');
      const title = modal.querySelector('[data-dunk-modal-title]');
      const views = modal.querySelector('[data-dunk-modal-views]');
      const date = modal.querySelector('[data-dunk-modal-date]');
      const youtube = modal.querySelector('[data-dunk-modal-youtube]');
      const rail = modal.querySelector('[data-dunk-modal-slideshow]');
      const prev = modal.querySelector('[data-dunk-modal-prev]');
      const next = modal.querySelector('[data-dunk-modal-next]');

      const renderModalVideo = (index) => {
        modalIndex = Math.max(0, Math.min(index, dunkVideos.length - 1));
        const video = dunkVideos[modalIndex];
        if (!video) return;

        player.innerHTML = `
          <iframe
            src="https://www.youtube.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0&playsinline=1"
            title="${escapeHtml(video.title || 'YouTube video')}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen>
          </iframe>
        `;

        title.textContent = video.title || 'Mojo Marz';
        views.textContent = `${formatCompact(video.views)} Views`;
        date.textContent = formatDate(video.publishedAt);
        youtube.href = video.url || `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`;

        rail.innerHTML = dunkVideos.map((item, i) => `
          <button
            class="dunk-modal-thumb${i === modalIndex ? ' active' : ''}"
            type="button"
            data-dunk-modal-index="${i}"
            aria-label="Play ${escapeHtml(item.title)}">
            <img src="${escapeHtml(item.thumbnail)}" alt="" loading="lazy">
          </button>
        `).join('');

        rail.querySelectorAll('[data-dunk-modal-index]').forEach(button => {
          button.addEventListener('click', () => {
            renderModalVideo(Number(button.dataset.dunkModalIndex));
          });
        });

        const activeThumb = rail.querySelector('.dunk-modal-thumb.active');
        if (activeThumb) {
          activeThumb.scrollIntoView({ behavior:'smooth', block:'nearest', inline:'center' });
        }

        prev.hidden = modalIndex === 0;
        next.hidden = modalIndex === dunkVideos.length - 1;
      };

      prev.addEventListener('click', () => renderModalVideo(modalIndex - 1));
      next.addEventListener('click', () => renderModalVideo(modalIndex + 1));

      modal.querySelectorAll('[data-dunk-modal-close]').forEach(el => {
        el.addEventListener('click', closeDunkVideoModal);
      });

      document.addEventListener('keydown', handleDunkModalKeydown);
      renderModalVideo(modalIndex);
    }

    function handleDunkModalKeydown(event) {
      if (event.key === 'Escape') closeDunkVideoModal();
    }

    function closeDunkVideoModal() {
      const existing = document.querySelector('.dunk-video-modal');
      if (existing) existing.remove();
      document.body.classList.remove('video-modal-open');
      document.removeEventListener('keydown', handleDunkModalKeydown);
    }

    function stopEmbeddedPlayers(except) {
      root.querySelectorAll('.js-video-media.is-playing').forEach(media => {
        if (except && media === except) return;

        const thumb = media.dataset.videoThumbnail || '';
        const portrait = media.dataset.portrait === 'true';
        const playClass = portrait ? 'training-reel-play' : 'video-play-badge';

        media.classList.remove('is-playing');
        media.innerHTML = `
          <img src="${escapeHtml(thumb)}" alt="" loading="lazy">
          <span class="${playClass}" aria-hidden="true">▶</span>
        `;
      });
    }

    function updateDunkArrowVisibility() {
      if (!dunkTrack || !dunkPrev || !dunkNext) return;

      const maxScroll = Math.max(0, dunkTrack.scrollWidth - dunkTrack.clientWidth);
      const x = dunkTrack.scrollLeft;
      const epsilon = 4;

      dunkPrev.hidden = x <= epsilon;
      dunkNext.hidden = maxScroll <= epsilon || x >= maxScroll - epsilon;
    }

    let dunkProgrammaticPage = null;
    let dunkScrollSettleTimer = null;

    function getDunkPageState() {
      const cards = Array.from(dunkTrack.querySelectorAll('.video-tile'));
      const perPage = 3;
      const totalPages = Math.max(1, Math.ceil(cards.length / perPage));
      const maxScroll = Math.max(0, dunkTrack.scrollWidth - dunkTrack.clientWidth);

      const firstOffset = cards.length ? cards[0].offsetLeft : 0;
      const pageStarts = [];

      for (let page = 0; page < totalPages; page++) {
        const cardIndex = Math.min(cards.length - 1, page * perPage);
        const card = cards[cardIndex];
        const raw = card ? Math.max(0, card.offsetLeft - firstOffset) : 0;
        pageStarts.push(Math.min(maxScroll, raw));
      }

      let currentPage = 0;

      if (dunkProgrammaticPage !== null) {
        currentPage = Math.min(
          totalPages - 1,
          Math.max(0, dunkProgrammaticPage)
        );
      } else if (pageStarts.length) {
        const x = dunkTrack.scrollLeft;
        let bestDistance = Infinity;

        pageStarts.forEach((position, index) => {
          const distance = Math.abs(position - x);
          if (distance < bestDistance) {
            bestDistance = distance;
            currentPage = index;
          }
        });
      }

      return {
        cards,
        perPage,
        totalPages,
        currentPage,
        pageStarts
      };
    }

    function scrollToDunkPage(pageIndex) {
      const { cards, totalPages, pageStarts } = getDunkPageState();
      if (!cards.length) return;

      const safePage = Math.min(
        totalPages - 1,
        Math.max(0, Number(pageIndex) || 0)
      );

      stopEmbeddedPlayers();

      // Lock the active page while smooth scrolling so intermediate scroll
      // positions do not make the pagination race through other page numbers.
      dunkProgrammaticPage = safePage;
      updateDunkPagination();

      dunkTrack.scrollTo({
        left: pageStarts[safePage] || 0,
        behavior: 'smooth'
      });

      clearTimeout(dunkScrollSettleTimer);
      dunkScrollSettleTimer = setTimeout(() => {
        dunkProgrammaticPage = null;
        updateDunkArrowVisibility();
        updateDunkPagination();
      }, 520);
    }

    function updateDunkPagination() {
      if (!dunkPagination || dunkPagination.hidden) return;

      const { totalPages, currentPage } = getDunkPageState();

      if (totalPages <= 1) {
        dunkPagination.innerHTML = '';
        return;
      }

      dunkPagination.innerHTML = '';

      // Original-style compact pagination:
      // 1 ... current-1 current current+1 ... last >
      const wanted = new Set([
        0,
        totalPages - 1,
        currentPage - 1,
        currentPage,
        currentPage + 1
      ]);

      const pages = [...wanted]
        .filter(i => i >= 0 && i < totalPages)
        .sort((a, b) => a - b);

      let previous = -2;

      pages.forEach(i => {
        if (previous >= 0 && i - previous > 1) {
          const ellipsis = document.createElement('span');
          ellipsis.className = 'dunk-pagination-ellipsis';
          ellipsis.textContent = '…';
          ellipsis.setAttribute('aria-hidden', 'true');
          dunkPagination.appendChild(ellipsis);
        }

        const button = document.createElement('button');
        button.type = 'button';
        button.className =
          `dunk-page-button${i === currentPage ? ' active' : ''}`;
        button.textContent = String(i + 1);
        button.setAttribute('aria-label', `Show dunk video page ${i + 1}`);

        if (i === currentPage) {
          button.setAttribute('aria-current', 'page');
          button.disabled = true;
        }

        button.addEventListener('click', () => {
          scrollToDunkPage(i);
        });

        dunkPagination.appendChild(button);
        previous = i;
      });

      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'dunk-page-button dunk-page-next';
      next.textContent = '›';
      next.disabled = currentPage >= totalPages - 1;
      next.setAttribute('aria-label', 'Next dunk video page');
      next.addEventListener('click', () => {
        scrollToDunkPage(currentPage + 1);
      });
      dunkPagination.appendChild(next);
    }

    function scrollDunk(direction) {
      const firstCard = dunkTrack.querySelector('.video-tile');
      if (!firstCard) return;

      stopEmbeddedPlayers();

      const styles = getComputedStyle(dunkTrack);
      const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
      const amount = firstCard.getBoundingClientRect().width + gap;

      dunkTrack.scrollBy({
        left: direction * amount,
        behavior: 'smooth'
      });
    }

    function renderUnavailable() {
      if (stats) stats.textContent = 'YouTube data unavailable';
      if (tagline) tagline.textContent = 'Hybrid Athlete 🌎🏋🏾‍♂️🤸🏾';
      if (subCount) subCount.textContent = '';

      dunkTrack.innerHTML = `
        <a
          class="video-tile fallback-tile"
          href="${escapeHtml(c.socials && c.socials.youtube ? c.socials.youtube : '#')}"
          target="_blank"
          rel="noopener">
          <span class="fallback-title">Watch Mojo Marz on YouTube</span>
          <span class="fallback-arrow">→</span>
        </a>
      `;

      trainingTrack.innerHTML = '';
      if (trainingPreviews) trainingPreviews.innerHTML = '';

      if (dunkPrev) dunkPrev.hidden = true;
      if (dunkNext) dunkNext.hidden = true;
      if (trainingPrev) trainingPrev.hidden = true;
      if (trainingNext) trainingNext.hidden = true;

      if (status) status.textContent = 'YouTube sync unavailable.';
    }

    let dunkRaf = null;
    let dunkManualScrollTimer = null;

    dunkTrack.addEventListener('scroll', () => {
      if (dunkRaf) cancelAnimationFrame(dunkRaf);

      dunkRaf = requestAnimationFrame(() => {
        updateDunkArrowVisibility();
      });

      // During a numbered-page smooth scroll, keep the clicked page locked.
      if (dunkProgrammaticPage !== null) return;

      clearTimeout(dunkManualScrollTimer);
      dunkManualScrollTimer = setTimeout(() => {
        updateDunkPagination();
      }, 110);
    }, { passive: true });

    if ('onscrollend' in dunkTrack) {
      dunkTrack.addEventListener('scrollend', () => {
        if (dunkProgrammaticPage !== null) {
          dunkProgrammaticPage = null;
        }
        updateDunkArrowVisibility();
        updateDunkPagination();
      }, { passive: true });
    }

    if (dunkPrev) dunkPrev.addEventListener('click', () => scrollDunk(-1));
    if (dunkNext) dunkNext.addEventListener('click', () => scrollDunk(1));

    if (trainingPrev) {
      trainingPrev.addEventListener('click', () => {
        if (trainingIndex <= 0) return;
        stopEmbeddedPlayers();
        trainingIndex -= 1;
        renderTrainingVideo();
      });
    }

    if (trainingNext) {
      trainingNext.addEventListener('click', () => {
        if (trainingIndex >= trainingVideos.length - 1) return;
        stopEmbeddedPlayers();
        trainingIndex += 1;
        renderTrainingVideo();
      });
    }

    let touchStartX = null;

    trainingTrack.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    trainingTrack.addEventListener('touchend', e => {
      if (touchStartX == null || !trainingVideos.length) return;

      const delta = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;

      if (Math.abs(delta) < 40) return;

      if (delta < 0 && trainingIndex < trainingVideos.length - 1) {
        stopEmbeddedPlayers();
        trainingIndex += 1;
        renderTrainingVideo();
      } else if (delta > 0 && trainingIndex > 0) {
        stopEmbeddedPlayers();
        trainingIndex -= 1;
        renderTrainingVideo();
      }
    }, { passive: true });

    // Desktop mouse/pen drag support.
    let pointerStartX = null;
    let pointerId = null;

    trainingTrack.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      if (e.target.closest('.js-video-media, .video-title-link, iframe, .training-preview')) return;
      pointerStartX = e.clientX;
      pointerId = e.pointerId;
      trainingTrack.classList.add('is-dragging');
    });

    trainingTrack.addEventListener('pointerup', e => {
      if (pointerStartX == null || e.pointerId !== pointerId) return;

      const delta = e.clientX - pointerStartX;
      pointerStartX = null;
      pointerId = null;
      trainingTrack.classList.remove('is-dragging');

      if (Math.abs(delta) < 45) return;

      if (delta < 0 && trainingIndex < trainingVideos.length - 1) {
        stopEmbeddedPlayers();
        trainingIndex += 1;
        renderTrainingVideo();
      } else if (delta > 0 && trainingIndex > 0) {
        stopEmbeddedPlayers();
        trainingIndex -= 1;
        renderTrainingVideo();
      }
    });

    trainingTrack.addEventListener('pointercancel', () => {
      pointerStartX = null;
      pointerId = null;
      trainingTrack.classList.remove('is-dragging');
    });

    // Trackpad horizontal swipe support.
    let lastWheelNavigation = 0;

    trainingTrack.addEventListener('wheel', e => {
      if (!trainingVideos.length) return;

      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : (e.shiftKey ? e.deltaY : 0);

      if (Math.abs(horizontal) < 12) return;

      const now = Date.now();
      if (now - lastWheelNavigation < 350) {
        e.preventDefault();
        return;
      }

      if (horizontal > 0 && trainingIndex < trainingVideos.length - 1) {
        lastWheelNavigation = now;
        e.preventDefault();
        stopEmbeddedPlayers();
        trainingIndex += 1;
        renderTrainingVideo();
      } else if (horizontal < 0 && trainingIndex > 0) {
        lastWheelNavigation = now;
        e.preventDefault();
        stopEmbeddedPlayers();
        trainingIndex -= 1;
        renderTrainingVideo();
      }
    }, { passive: false });

  }

  function formatCompact(value) {
    const n = Number(value || 0);
    if (!Number.isFinite(n)) return '0';

    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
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
