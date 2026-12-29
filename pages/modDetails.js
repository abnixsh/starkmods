// pages/modDetails.js
// Play Store-style Details Page for Custom Apps & Games added in Admin

(function () {
  'use strict';

  function getModIdFromUrl() {
    if (window.currentViewingModId) return window.currentViewingModId;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('id') || '';
    } catch (e) {
      return '';
    }
  }

  function ModDetailsPage() {
    const modId = getModIdFromUrl();
    if (!modId) {
      return `
        <div class="max-w-md mx-auto py-16 text-center">
          <div class="stark-panel p-8">
            <span class="material-icons text-4xl text-[#949BA4] mb-3">search_off</span>
            <h2 class="text-xl font-bold text-[#F2F3F5] mb-2">Item Not Found</h2>
            <p class="text-sm text-[#B5BAC1] mb-6">No app or game ID was specified.</p>
            <button type="button" onclick="window.router.navigateTo('/')" class="stark-btn-primary px-6 py-2.5 text-sm">Back to Home</button>
          </div>
        </div>`;
    }

    const cached = (window.customHomeCards || []).find(x => x.id === modId);
    if (cached) {
      setTimeout(() => renderModDetails(cached), 0);
    } else {
      setTimeout(() => fetchAndRenderMod(modId), 0);
    }

    return `
      <div class="max-w-4xl mx-auto pb-12" id="mod-details-root">
        <div class="stark-panel py-16 text-center">
          <div class="stark-spinner mx-auto mb-3"></div>
          <p class="text-xs text-[#B5BAC1]">Loading details...</p>
        </div>
      </div>`;
  }

  function fetchAndRenderMod(modId) {
    const root = document.getElementById('mod-details-root');
    if (!root) return;
    if (!window.db) {
      setTimeout(() => fetchAndRenderMod(modId), 250);
      return;
    }

    db.collection('customCards').doc(modId).onSnapshot(
      (doc) => {
        if (!doc.exists) {
          root.innerHTML = `
            <div class="stark-panel p-8 text-center">
              <span class="material-icons text-4xl text-[#949BA4] mb-3">search_off</span>
              <h2 class="text-xl font-bold text-[#F2F3F5] mb-2">Item Not Found</h2>
              <p class="text-sm text-[#B5BAC1] mb-6">This app or game may have been removed.</p>
              <button type="button" onclick="window.router.navigateTo('/')" class="stark-btn-primary px-6 py-2.5 text-sm">Back to Home</button>
            </div>`;
          return;
        }
        renderModDetails({ id: doc.id, ...doc.data() });
      },
      (err) => {
        console.error('[StarkMods] Failed to load customCards/' + modId, err);
        root.innerHTML = `
          <div class="stark-panel p-8 text-center text-[#F2797D] text-sm">
            Failed to load item (${err.code || 'error'}): ${err.message}
          </div>`;
      }
    );
  }

  function renderModDetails(c) {
    const root = document.getElementById('mod-details-root');
    if (!root) return;

    const ui = window.StarkComponents;
    const isFree = c.type === 'free' || Number(c.price) === 0;
    const kindLabel = c.kind === 'app' ? 'App' : 'Game';
    const nameSafe = (c.name || 'Mod').replace(/'/g, "\\'");
    const iconSafe = (c.icon || 'assets/icons/stark-32.png').replace(/'/g, "\\'");

    // Build Play Store-style screenshots list (prefer screenshots[] array, fallback to banner)
    const screenshots = Array.isArray(c.screenshots) && c.screenshots.length
      ? c.screenshots.filter(Boolean)
      : (c.banner ? [c.banner] : []);

    const videoUrl = (c.videoUrl && (c.enablePreview !== false)) ? c.videoUrl : '';

    const breadcrumb = ui ? ui.renderBreadcrumb(c.name || kindLabel) : '';
    const galleryHtml = ui
      ? ui.renderScreenshotGallery(screenshots, c.name || kindLabel, `mod-gallery-${c.id}`, { videoUrl })
      : '';

    const pillColors = {
      blue: 'stark-badge stark-badge-accent',
      emerald: 'stark-badge stark-badge-success',
      amber: 'stark-badge stark-badge-warning',
      purple: 'stark-badge stark-badge-accent',
      rose: 'stark-badge stark-badge-danger',
      slate: 'stark-badge'
    };

    const badges = [];
    badges.push(`<span class="stark-badge stark-badge-accent">${kindLabel}</span>`);
    if (c.pill1Text) badges.push(`<span class="${pillColors[c.pill1Color || 'blue'] || 'stark-badge'}">${c.pill1Text}</span>`);
    if (c.pill2Text) badges.push(`<span class="${pillColors[c.pill2Color || (isFree ? 'emerald' : 'amber')] || 'stark-badge'}">${c.pill2Text}</span>`);
    badges.push(isFree
      ? `<span class="stark-badge stark-badge-success">Free</span>`
      : `<span class="stark-badge stark-badge-warning">Premium VIP</span>`);

    const mPrice = Number(c.price1Month || c.price || 250);
    const yPrice = Number(c.price1Year || 600);
    const lPrice = Number(c.priceLifetime || 1000);

    const actionCard = isFree ? `
      <div class="stark-card p-6 flex flex-col justify-between gap-5">
        <div>
          <h3 class="text-base font-bold text-[#F2F3F5] mb-2">Free Download</h3>
          <p class="text-sm text-[#B5BAC1] leading-relaxed">
            This ${kindLabel.toLowerCase()} is free to download. Use the button below to get the latest release directly.
          </p>
        </div>
        <a href="${c.link || '#'}" target="_blank" rel="noopener noreferrer" class="stark-btn-primary w-full py-3 text-sm">
          <span class="material-icons text-[18px]">download</span>
          <span>Download Now</span>
        </a>
      </div>` : `
      <div class="stark-card p-6 space-y-3">
        <div>
          <h3 class="text-base font-bold text-[#F2F3F5] mb-1">Select VIP Plan</h3>
          <p class="text-xs text-[#B5BAC1]">Choose your license duration for instant access.</p>
        </div>
        <button type="button" onclick="window.addCustomToCart('${c.id}', '1 Month Access', ${mPrice}, '${nameSafe}', '${iconSafe}')"
                class="w-full bg-[#2B2D31] hover:bg-[#383A40] border border-[#3F4147] hover:border-[#5865F2] p-3.5 rounded-lg transition-colors flex items-center justify-between text-left">
          <div>
            <span class="font-semibold text-[#F2F3F5] text-sm block">1 Month Access</span>
            <span class="text-xs text-[#B5BAC1]">Standard VIP License</span>
          </div>
          <span class="text-base font-bold text-[#F2F3F5]">₹${mPrice}</span>
        </button>
        <button type="button" onclick="window.addCustomToCart('${c.id}', '1 Year Access', ${yPrice}, '${nameSafe}', '${iconSafe}')"
                class="w-full bg-[#2B2D31] hover:bg-[#383A40] border border-[#3F4147] hover:border-[#5865F2] p-3.5 rounded-lg transition-colors flex items-center justify-between text-left">
          <div>
            <span class="font-semibold text-[#F2F3F5] text-sm block">1 Year Access</span>
            <span class="text-xs text-[#B5BAC1]">365 Days &middot; All Updates</span>
          </div>
          <span class="text-base font-bold text-[#F2F3F5]">₹${yPrice}</span>
        </button>
        <button type="button" onclick="window.addCustomToCart('${c.id}', 'Lifetime Access', ${lPrice}, '${nameSafe}', '${iconSafe}')"
                class="w-full bg-[#5865F2] hover:bg-[#4752C4] p-3.5 rounded-lg transition-colors flex items-center justify-between text-left text-white">
          <div>
            <span class="font-semibold text-sm flex items-center gap-1.5">
              <span class="material-icons text-[16px] text-[#F6CB6C]">diamond</span>
              <span>Lifetime Access</span>
            </span>
            <span class="text-xs text-white/80">Best Value &middot; Permanent</span>
          </div>
          <span class="text-base font-bold">₹${lPrice}</span>
        </button>
      </div>`;

    root.innerHTML = `
      ${breadcrumb}

      <!-- PLAY STORE-STYLE HEADER -->
      <section class="stark-panel p-6 sm:p-8 mb-8">
        <div class="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
          <img src="${c.icon || 'assets/icons/stark-32.png'}"
               alt="${c.name || 'Mod'}"
               class="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-[#3F4147] object-cover flex-shrink-0"
               onerror="this.src='/assets/icons/stark-32.png'">
          <div class="flex-1 min-w-0">
            <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">${c.name || 'Untitled'}</h1>
            <p class="text-xs sm:text-sm text-[#B5BAC1] mt-1">${c.tag || kindLabel}</p>
            <div class="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
              ${badges.join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- PLAY STORE-STYLE VIDEO + SCREENSHOTS GALLERY -->
      <section class="mb-8">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-lg font-bold text-[#F2F3F5]">${videoUrl ? 'Preview Video &amp; Screenshots' : 'Screenshots'}</h2>
          <span class="text-xs text-[#949BA4]">Swipe or select a thumbnail</span>
        </div>
        ${galleryHtml}
      </section>

      <!-- ABOUT + DOWNLOAD/PLANS -->
      <div class="grid md:grid-cols-2 gap-5">
        <div class="stark-card p-6">
          <h3 class="text-base font-bold mb-3 text-[#F2F3F5]">About this ${kindLabel.toLowerCase()}</h3>
          <p class="text-sm text-[#B5BAC1] leading-relaxed whitespace-pre-line">${c.desc || 'No description provided.'}</p>
        </div>
        ${actionCard}
      </div>
    `;

    if (ui && ui.initGalleries) ui.initGalleries();
  }

  window.ModDetailsPage = ModDetailsPage;
})();
