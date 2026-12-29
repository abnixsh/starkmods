// js/components.js
// Shared UI helpers: Screenshot Gallery, Lightbox Preview, Social Icons & Badges
(function () {
  'use strict';

  const SOCIAL_LINKS = {
    telegram: 'https://t.me/starkrc20',
    discord: 'https://discord.gg/KaeHESH9n',
    youtube: 'https://youtube.com/@starkofficial17',
    supportTelegram: 'https://t.me/imsergiomoreio',
    email: 'mailto:abnixsh@gmail.com'
  };

  const SOCIAL_SVGS = {
    telegram: `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>`,
    discord: `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>`,
    youtube: `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`
  };

  function escapeAttr(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Reusable feature list item
  function createFeatureItem(text) {
    return `
      <li class="flex items-start gap-2.5">
        <span class="mt-0.5 w-5 h-5 rounded-md bg-[#23A55A]/15 border border-[#23A55A]/30 flex items-center justify-center flex-shrink-0">
          <span class="material-icons text-[#5CD28A] text-[13px]">check</span>
        </span>
        <span class="text-[#B5BAC1] text-sm leading-snug">${text}</span>
      </li>
    `;
  }

  // Reusable breadcrumb bar
  function renderBreadcrumb(currentLabel) {
    return `
      <nav class="flex items-center gap-1.5 text-xs font-medium text-[#B5BAC1] mb-6" aria-label="Breadcrumb">
        <a href="/" data-link class="inline-flex items-center gap-1 hover:text-[#F2F3F5] transition-colors">
          <span class="material-icons text-[15px]">home</span>
          <span>Home</span>
        </a>
        <span class="material-icons text-[14px] text-[#949BA4]">chevron_right</span>
        <span class="text-[#F2F3F5]">${escapeAttr(currentLabel)}</span>
      </nav>
    `;
  }

  // Reusable Screenshot Gallery (16:9 stage + thumbnails + lightbox preview)
  function renderScreenshotGallery(images, altPrefix, galleryId) {
    const list = (Array.isArray(images) ? images : []).filter(Boolean);
    const id = galleryId || ('gallery-' + Math.random().toString(36).slice(2, 8));
    if (!list.length) {
      return `<div class="stark-gallery p-8 text-center text-sm text-[#949BA4]">No screenshots available.</div>`;
    }

    const slidesHtml = list.map((src, i) => `
      <div class="screenshot-carousel-slide" data-slide-index="${i}">
        <img src="${escapeAttr(src)}" alt="${escapeAttr(altPrefix)} Screenshot ${i + 1}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async"
             onerror="this.src='https://placehold.co/1280x720/1E1F22/B5BAC1?text=Screenshot+${i + 1}'" />
      </div>
    `).join('');

    const thumbsHtml = list.length > 1 ? `
      <div class="gallery-thumbs">
        ${list.map((src, i) => `
          <button type="button" class="gallery-thumb ${i === 0 ? 'active' : ''}" data-thumb-index="${i}" aria-label="View screenshot ${i + 1}">
            <img src="${escapeAttr(src)}" alt="Thumbnail ${i + 1}" loading="lazy"
                 onerror="this.src='https://placehold.co/320x180/1E1F22/B5BAC1?text=${i + 1}'" />
          </button>
        `).join('')}
      </div>
    ` : '';

    return `
      <div class="stark-gallery" data-stark-gallery id="${id}" data-title="${escapeAttr(altPrefix)}">
        <div class="screenshot-carousel" data-carousel-managed="1">
          <div class="screenshot-carousel-track">
            ${slidesHtml}
          </div>
          ${list.length > 1 ? `
            <button type="button" class="screenshot-carousel-nav prev" aria-label="Previous screenshot">
              <span class="material-icons text-[20px]">chevron_left</span>
            </button>
            <button type="button" class="screenshot-carousel-nav next" aria-label="Next screenshot">
              <span class="material-icons text-[20px]">chevron_right</span>
            </button>
            <div class="screenshot-carousel-indicators"></div>
          ` : ''}
          <button type="button" class="screenshot-carousel-zoom" aria-label="Open fullscreen preview" title="Fullscreen">
            <span class="material-icons text-[16px]">open_in_full</span>
          </button>
          <span class="screenshot-carousel-counter">1 / ${list.length}</span>
        </div>
        ${thumbsHtml}
      </div>
    `;
  }

  // Lightbox state
  const lightboxState = { images: [], index: 0, title: '' };

  function ensureLightboxEl() {
    let el = document.getElementById('stark-lightbox');
    if (el) return el;

    el = document.createElement('div');
    el.id = 'stark-lightbox';
    el.className = 'stark-lightbox hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `
      <div class="w-full max-w-6xl flex items-center justify-between gap-4 mb-3">
        <div class="text-sm font-semibold text-[#F2F3F5] truncate" id="stark-lightbox-title">Preview</div>
        <div class="flex items-center gap-3">
          <span class="text-xs font-medium text-[#B5BAC1]" id="stark-lightbox-counter">1 / 1</span>
          <button type="button" id="stark-lightbox-close" class="w-9 h-9 rounded-lg bg-[#2B2D31] border border-[#3F4147] text-[#F2F3F5] hover:bg-[#383A40] flex items-center justify-center transition-colors" aria-label="Close preview">
            <span class="material-icons text-[20px]">close</span>
          </button>
        </div>
      </div>
      <div class="relative w-full max-w-6xl flex-1 flex items-center justify-center min-h-0">
        <button type="button" id="stark-lightbox-prev" class="screenshot-carousel-nav prev" aria-label="Previous image">
          <span class="material-icons text-[22px]">chevron_left</span>
        </button>
        <img id="stark-lightbox-img" class="stark-lightbox-img" src="" alt="Preview" />
        <button type="button" id="stark-lightbox-next" class="screenshot-carousel-nav next" aria-label="Next image">
          <span class="material-icons text-[22px]">chevron_right</span>
        </button>
      </div>
    `;
    document.body.appendChild(el);

    el.addEventListener('click', (e) => {
      if (e.target === el) closeLightbox();
    });
    el.querySelector('#stark-lightbox-close').addEventListener('click', closeLightbox);
    el.querySelector('#stark-lightbox-prev').addEventListener('click', (e) => {
      e.stopPropagation();
      stepLightbox(-1);
    });
    el.querySelector('#stark-lightbox-next').addEventListener('click', (e) => {
      e.stopPropagation();
      stepLightbox(1);
    });

    // Touch swipe inside lightbox
    let startX = 0;
    el.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const dx = startX - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 50) stepLightbox(dx > 0 ? 1 : -1);
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (el.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
    });

    return el;
  }

  function updateLightboxView() {
    const el = ensureLightboxEl();
    const img = el.querySelector('#stark-lightbox-img');
    const counter = el.querySelector('#stark-lightbox-counter');
    const title = el.querySelector('#stark-lightbox-title');
    const prev = el.querySelector('#stark-lightbox-prev');
    const next = el.querySelector('#stark-lightbox-next');

    const total = lightboxState.images.length;
    if (!total) return;

    img.src = lightboxState.images[lightboxState.index];
    img.alt = `${lightboxState.title || 'Screenshot'} ${lightboxState.index + 1}`;
    counter.textContent = `${lightboxState.index + 1} / ${total}`;
    title.textContent = lightboxState.title || 'Screenshot Preview';

    const showNav = total > 1;
    prev.style.display = showNav ? 'flex' : 'none';
    next.style.display = showNav ? 'flex' : 'none';
  }

  function stepLightbox(delta) {
    const total = lightboxState.images.length;
    if (total <= 1) return;
    lightboxState.index = (lightboxState.index + delta + total) % total;
    updateLightboxView();
  }

  function openLightbox(images, startIndex, title) {
    const list = (Array.isArray(images) ? images : []).filter(Boolean);
    if (!list.length) return;
    lightboxState.images = list;
    lightboxState.index = Math.max(0, Math.min(startIndex || 0, list.length - 1));
    lightboxState.title = title || 'Screenshot Preview';
    updateLightboxView();
    const el = ensureLightboxEl();
    el.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    const el = document.getElementById('stark-lightbox');
    if (el) el.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Initialize every [data-stark-gallery] container on the page
  function initGalleries() {
    document.querySelectorAll('[data-stark-gallery]').forEach((gallery) => {
      if (gallery.dataset.galleryInit === '1') return;
      gallery.dataset.galleryInit = '1';

      const track = gallery.querySelector('.screenshot-carousel-track');
      const slides = Array.from(gallery.querySelectorAll('.screenshot-carousel-slide'));
      const thumbs = Array.from(gallery.querySelectorAll('.gallery-thumb'));
      const prevBtn = gallery.querySelector('.screenshot-carousel-nav.prev');
      const nextBtn = gallery.querySelector('.screenshot-carousel-nav.next');
      const zoomBtn = gallery.querySelector('.screenshot-carousel-zoom');
      const counter = gallery.querySelector('.screenshot-carousel-counter');
      const indicatorsContainer = gallery.querySelector('.screenshot-carousel-indicators');

      if (!track || !slides.length) return;

      const total = slides.length;
      const images = slides.map(s => s.querySelector('img')?.getAttribute('src') || '');
      const title = gallery.dataset.title || 'Screenshot Preview';
      let index = 0;

      const indicators = [];
      if (indicatorsContainer && total > 1) {
        indicatorsContainer.innerHTML = '';
        slides.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'screenshot-carousel-indicator' + (i === 0 ? ' active' : '');
          dot.setAttribute('aria-label', `Go to screenshot ${i + 1}`);
          dot.addEventListener('click', (e) => {
            e.stopPropagation();
            index = i;
            update();
          });
          indicatorsContainer.appendChild(dot);
          indicators.push(dot);
        });
      }

      function update() {
        track.style.transform = `translateX(-${index * 100}%)`;
        if (counter) counter.textContent = `${index + 1} / ${total}`;
        indicators.forEach((dot, i) => dot.classList.toggle('active', i === index));
        thumbs.forEach((t, i) => t.classList.toggle('active', i === index));
      }

      prevBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        index = (index - 1 + total) % total;
        update();
      });

      nextBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        index = (index + 1) % total;
        update();
      });

      thumbs.forEach((thumb, i) => {
        thumb.addEventListener('click', () => {
          index = i;
          update();
        });
      });

      slides.forEach((slide, i) => {
        slide.addEventListener('click', () => {
          openLightbox(images, i, title);
        });
      });

      zoomBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox(images, index, title);
      });

      // Touch swipe support
      let startX = 0;
      let startY = 0;
      track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });
      track.addEventListener('touchend', (e) => {
        const dx = startX - e.changedTouches[0].clientX;
        const dy = startY - e.changedTouches[0].clientY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          if (dx > 0) index = (index + 1) % total;
          else index = (index - 1 + total) % total;
          update();
        }
      }, { passive: true });

      update();
    });
  }

  window.StarkComponents = {
    SOCIAL_LINKS,
    SOCIAL_SVGS,
    escapeAttr,
    createFeatureItem,
    renderBreadcrumb,
    renderScreenshotGallery,
    initGalleries,
    openLightbox,
    closeLightbox
  };

  window.openImageLightbox = openLightbox;
  window.closeImageLightbox = closeLightbox;
})();
