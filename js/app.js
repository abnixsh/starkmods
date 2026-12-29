// js/app.js
(function () {
  'use strict';

  // --- 0. PAGE LOADING PROGRESS BAR CONTROLLER ---
  window.startPageLoad = function () {
    const bar = document.getElementById('stark-progress-bar');
    const fill = document.getElementById('stark-progress-bar-fill');
    if (!bar || !fill) return;

    fill.style.transition = 'width 0.2s ease-out';
    bar.style.opacity = '1';
    fill.style.width = '40%';

    setTimeout(() => {
      if (fill && fill.style.width === '40%') {
        fill.style.width = '78%';
      }
    }, 100);
  };

  window.finishPageLoad = function () {
    const bar = document.getElementById('stark-progress-bar');
    const fill = document.getElementById('stark-progress-bar-fill');
    if (!bar || !fill) return;

    fill.style.width = '100%';
    setTimeout(() => {
      if (bar) bar.style.opacity = '0';
      setTimeout(() => {
        if (fill) {
          fill.style.transition = 'none';
          fill.style.width = '0%';
        }
      }, 200);
    }, 150);
  };

  // --- 1. CART SYSTEM ---
  window.cart = [];
  window.products = {
    rc20: {
      name: 'RC20 Mod',
      icon: 'assets/icons/icon_rc20.jpg',
      plans: {
        '1month': { name: '1 Month', price: 250 },
        'lifetime': { name: 'Lifetime', price: 1000 }
      }
    },
    wcc3: {
      name: 'WCC3 Mod',
      icon: 'assets/icons/icon_wcc3.png',
      plans: {
        '1month': { name: '1 Month', price: 250 },
        'lifetime': { name: 'Lifetime', price: 800 }
      }
    },
    rc25: {
      name: 'RC25 Mod',
      icon: 'assets/icons/icon_rc25.jpg',
      plans: {
        free: { name: 'Free Version', price: 0 }
      }
    }
  };

  window.addToCart = function (gameId, planType) {
    const product = window.products[gameId];
    if (!product) return;

    const plan = product.plans[planType];
    if (!plan) return;

    if (plan.price === 0) {
      window.open('https://www.mediafire.com/', '_blank');
      return;
    }

    window.cart = [{
      gameId,
      gameName: product.name,
      planName: plan.name,
      price: plan.price,
      image: product.icon
    }];

    updateCartBadge();

    if (window.router) window.router.navigateTo('/cart');
  };

  function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
      badge.innerText = window.cart.length;
      badge.classList.toggle('hidden', window.cart.length === 0);
    }
  }
  window.updateCartBadge = updateCartBadge;

  // --- 1b. ADMIN ICON TOGGLE ---
  window.updateAdminIcon = function () {
    const btn = document.getElementById('admin-panel-btn');
    const mobileLink = document.getElementById('mobile-admin-link');
    const isAdmin = !!(window.currentUser && window.isAdmin);

    if (btn) {
      btn.classList.toggle('hidden', !isAdmin);
    }
    if (mobileLink) {
      mobileLink.style.display = isAdmin ? 'flex' : 'none';
    }
  };

  // --- 1c. THEME SWITCHER (Pure-Black AMOLED Dark <-> Crisp Light) ---
  const THEME_KEY = 'stark_theme';

  function applyTheme(theme) {
    const mode = theme === 'light' ? 'light' : 'dark';
    const html = document.documentElement;
    html.setAttribute('data-theme', mode);
    html.classList.toggle('dark', mode === 'dark');

    const meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', mode === 'light' ? '#FFFFFF' : '#000000');

    const iconDesktop = document.getElementById('theme-icon');
    const iconMobile = document.getElementById('theme-icon-mobile');
    const labelMobile = document.getElementById('theme-label-mobile');
    const btnDesktop = document.getElementById('theme-toggle');

    // Icon shows the target mode user can switch to
    if (iconDesktop) iconDesktop.textContent = mode === 'dark' ? 'light_mode' : 'dark_mode';
    if (iconMobile) iconMobile.textContent = mode === 'dark' ? 'light_mode' : 'dark_mode';
    if (labelMobile) labelMobile.textContent = mode === 'dark' ? 'Light Mode' : 'Dark Mode';
    if (btnDesktop) btnDesktop.title = mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  }

  function initializeTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch (e) {}
    applyTheme(saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  }

  window.applyTheme = applyTheme;
  window.toggleTheme = toggleTheme;

  // --- 2. NAVIGATION DROPDOWN MENU ---
  function setMobileMenuOpen(open) {
    const menu = document.getElementById('mobile-menu');
    const btn = document.getElementById('mobile-menu-button');
    const icon = document.getElementById('mobile-menu-icon');
    if (!menu) return;

    menu.classList.toggle('hidden', !open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (icon) icon.textContent = open ? 'close' : 'menu';
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }
  window.closeMobileMenu = closeMobileMenu;

  function updateNavActive() {
    const path = location.pathname.replace(/\/$/, '') || '/';
    document.querySelectorAll('.nav-dropdown-link[data-nav-path]').forEach((link) => {
      const linkPath = link.getAttribute('data-nav-path');
      link.classList.toggle('active', linkPath === path);
    });
  }
  window.updateNavActive = updateNavActive;

  // --- 3. LEGACY CAROUSEL LOGIC ---
  function initializeCarousels() {
    document.querySelectorAll('.screenshot-carousel').forEach((carousel) => {
      if (carousel.dataset.carouselManaged === '1' || carousel.dataset.carouselInit === '1') return;
      carousel.dataset.carouselInit = '1';

      const track = carousel.querySelector('.screenshot-carousel-track');
      const slides = carousel.querySelectorAll('.screenshot-carousel-slide');
      if (!track || slides.length <= 1) return;

      let index = 0;
      const total = slides.length;
      const prevBtn = carousel.querySelector('.screenshot-carousel-nav.prev');
      const nextBtn = carousel.querySelector('.screenshot-carousel-nav.next');
      const indicatorsContainer = carousel.querySelector('.screenshot-carousel-indicators');
      const indicators = [];

      if (indicatorsContainer) {
        indicatorsContainer.innerHTML = '';
        slides.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'screenshot-carousel-indicator' + (i === 0 ? ' active' : '');
          dot.addEventListener('click', () => {
            index = i;
            update();
          });
          indicatorsContainer.appendChild(dot);
          indicators.push(dot);
        });
      }

      function update() {
        track.style.transform = `translateX(-${index * 100}%)`;
        indicators.forEach((dot, i) => dot.classList.toggle('active', i === index));
      }

      prevBtn?.addEventListener('click', () => {
        index = (index - 1 + total) % total;
        update();
      });

      nextBtn?.addEventListener('click', () => {
        index = (index + 1) % total;
        update();
      });

      update();
    });
  }

  // --- 4. INIT ON DOM LOAD ---
  document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    updateCartBadge();
    updateNavActive();
    if (window.updateAdminIcon) window.updateAdminIcon();

    document.querySelectorAll('#theme-toggle, #theme-toggle-mobile').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTheme();
      });
    });

    // Prevent right-click / drag on images
    document.addEventListener('contextmenu', (e) => {
      if (e.target.tagName === 'IMG' || e.target.closest('img')) {
        e.preventDefault();
        return false;
      }
    }, { capture: true });

    document.addEventListener('dragstart', (e) => {
      if (e.target.tagName === 'IMG' || e.target.closest('img')) {
        e.preventDefault();
        return false;
      }
    }, { capture: true });

    // Dropdown menu button + desktop hover bridge
    const wrapper = document.getElementById('nav-menu-wrapper');
    const menuBtn = document.getElementById('mobile-menu-button');
    const menu = document.getElementById('mobile-menu');
    let hoverCloseTimer = null;

    if (menuBtn && menu) {
      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setMobileMenuOpen(menu.classList.contains('hidden'));
      });

      if (wrapper && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        wrapper.addEventListener('mouseenter', () => {
          if (hoverCloseTimer) {
            clearTimeout(hoverCloseTimer);
            hoverCloseTimer = null;
          }
          setMobileMenuOpen(true);
        });
        wrapper.addEventListener('mouseleave', () => {
          hoverCloseTimer = setTimeout(() => setMobileMenuOpen(false), 180);
        });
      }

      document.addEventListener('click', (e) => {
        if (!menu.classList.contains('hidden') && wrapper && !wrapper.contains(e.target)) {
          setMobileMenuOpen(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.classList.contains('hidden')) {
          setMobileMenuOpen(false);
          menuBtn.focus();
        }
      });

      menu.querySelectorAll('a[data-link]').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
      });
    }
  });

  // --- 5. YOUTUBE HELPERS & VIDEO PREVIEW MODAL ---
  window.getYoutubeVideoId = function (url) {
    if (!url) return '';
    url = String(url).trim();
    const embed = url.match(/youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{6,15})/);
    if (embed) return embed[1];
    const short = url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,15})/);
    if (short) return short[1];
    const watch = url.match(/[?&]v=([a-zA-Z0-9_-]{6,15})/);
    if (watch) return watch[1];
    const shorts = url.match(/shorts\/([a-zA-Z0-9_-]{6,15})/);
    if (shorts) return shorts[1];
    const live = url.match(/live\/([a-zA-Z0-9_-]{6,15})/);
    if (live) return live[1];
    if (/^[a-zA-Z0-9_-]{10,12}$/.test(url)) return url;
    return '';
  };

  window.getYoutubeEmbedUrl = function (url, autoplay) {
    const id = window.getYoutubeVideoId(url);
    if (!id) return url ? String(url).trim() : '';
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1${autoplay === false ? '' : '&autoplay=1'}`;
  };

  window.openVideoPreview = function (videoUrl, title) {
    const embedUrl = window.getYoutubeEmbedUrl(videoUrl, true);
    if (!embedUrl) {
      alert('No video preview available.');
      return;
    }

    let modal = document.getElementById('global-video-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'global-video-modal';
      modal.className = 'fixed inset-0 z-[99999] bg-black/85 flex items-center justify-center p-3 sm:p-6';
      modal.addEventListener('click', (e) => {
        if (e.target === modal) window.closeVideoPreview();
      });
      document.body.appendChild(modal);
    }

    const safeTitle = String(title || 'Mod Video Preview').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    modal.innerHTML = `
      <div class="w-full max-w-3xl overflow-hidden rounded-xl border border-[#3F4147] bg-[#2B2D31] shadow-2xl">
        <div class="flex items-center justify-between px-4 py-3 border-b border-[#3F4147]">
          <div class="flex items-center gap-2 min-w-0">
            <span class="material-icons text-[#DA373C] text-[18px]">smart_display</span>
            <span class="font-semibold text-sm text-[#F2F3F5] truncate">${safeTitle}</span>
          </div>
          <button type="button" onclick="window.closeVideoPreview()" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] flex items-center justify-center text-[#B5BAC1] hover:text-[#F2F3F5] transition-colors">
            <span class="material-icons text-[18px]">close</span>
          </button>
        </div>
        <div class="relative w-full aspect-video bg-black">
          <iframe src="${embedUrl}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
  };

  window.closeVideoPreview = function () {
    const modal = document.getElementById('global-video-modal');
    if (modal) {
      modal.innerHTML = '';
      modal.classList.add('hidden');
    }
  };

  // --- 6. ADD CUSTOM CARD TO CART ---
  window.addCustomToCart = function (cardId, planName, price, name, icon) {
    const cost = Number(price) || 0;
    if (cost === 0) {
      alert('This mod is free to download!');
      return;
    }
    window.cart = [{
      gameId: cardId,
      gameName: name || 'Custom Mod',
      planName: planName || 'VIP Access',
      price: cost,
      image: icon || 'assets/icons/stark-32.png'
    }];
    updateCartBadge();
    if (window.router) window.router.navigateTo('/cart');
  };

  // --- 7. CALLED BY ROUTER AFTER EACH PAGE RENDER ---
  window.initializeComponents = function () {
    if (window.StarkComponents && typeof window.StarkComponents.initGalleries === 'function') {
      window.StarkComponents.initGalleries();
    }
    initializeCarousels();
    updateCartBadge();
    updateNavActive();
    if (window.updateAdminIcon) window.updateAdminIcon();

    if (document.getElementById('mods-grid') && typeof window.renderAllHomeCards === 'function') {
      window.renderAllHomeCards();
    }
  };
})();
