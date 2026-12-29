// pages/wcc3.js

function Wcc3Page() {
  const ui = window.StarkComponents;
  const screenshots = [
    'assets/img/img_wcc3_1.jpg',
    'assets/img/img_wcc3_2.jpg',
    'assets/img/img_wcc3_3.jpg',
    'assets/img/img_wcc3_4.jpg',
    'assets/img/img_wcc3_5.jpg'
  ];

  const cached = (window.gameMediaCache && window.gameMediaCache.wcc3) || {};
  const initShots = (Array.isArray(cached.screenshots) && cached.screenshots.length) ? cached.screenshots : screenshots;
  const breadcrumb = ui ? ui.renderBreadcrumb('WCC3 VIP') : '';
  const galleryHtml = ui ? ui.renderScreenshotGallery(initShots, 'WCC3 VIP Mod Menu', 'wcc3-gallery', { videoUrl: cached.videoUrl || '' }) : '';
  const feat = ui ? ui.createFeatureItem : (t) => `<li>${t}</li>`;

  if (ui && ui.hydrateGameMedia) {
    setTimeout(() => ui.hydrateGameMedia('wcc3', 'wcc3-gallery-wrap', 'WCC3 VIP Mod Menu', screenshots, ''), 50);
  }

  return `
  <div class="max-w-4xl mx-auto pb-8">
    ${breadcrumb}

    <!-- PRODUCT HEADER -->
    <section class="stark-panel p-6 sm:p-8 mb-8">
      <div class="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
        <img src="assets/icons/icon_wcc3.png"
             alt="WCC3 VIP Mod Menu"
             class="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-[#3F4147] object-cover flex-shrink-0"
             onerror="this.src='https://placehold.co/96/1E1F22/B5BAC1?text=WCC3'">

        <div class="flex-1 min-w-0">
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">
            WCC3 VIP Mod Menu
          </h1>
          <div class="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
            <span class="stark-badge stark-badge-danger">v3.2.3</span>
            <span class="stark-badge stark-badge-accent">Non Root</span>
            <span class="stark-badge">Anti-ban</span>
            <span class="stark-badge stark-badge-warning">VIP</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREENSHOT GALLERY -->
    <section class="mb-8">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-bold text-[#F2F3F5]">Gameplay Preview</h2>
        <span class="text-xs text-[#949BA4]">Click any image to enlarge</span>
      </div>
      <div id="wcc3-gallery-wrap">${galleryHtml}</div>
    </section>

    <!-- FEATURES & PLANS -->
    <div class="grid md:grid-cols-2 gap-5">
      <div class="stark-card p-6">
        <h3 class="text-base font-bold mb-4 text-[#F2F3F5] flex items-center gap-2">
          <span class="material-icons text-[#F6CB6C] text-[20px]">verified</span>
          <span>VIP Features</span>
        </h3>
        <ul class="space-y-2.5">
          ${feat('Unlock Everything &amp; No Ads')}
          ${feat('All Jerseys &amp; Tournaments')}
          ${feat('All Commentary Packs')}
          ${feat('Free Access to Paid Matches')}
          ${feat('All Stadiums Unlocked')}
          ${feat('Unlimited Career Energy')}
          ${feat('Career Mode Fully Unlocked')}
        </ul>
      </div>

      <div class="stark-card p-6 flex flex-col justify-between gap-6">
        <div>
          <h3 class="text-base font-bold mb-2 text-[#F2F3F5]">Premium Plans</h3>
          <p class="text-sm text-[#B5BAC1] leading-relaxed">
            Get instant access to WCC3 Career Mode and VIP features. No root required.
          </p>
        </div>

        <div class="space-y-3">
          <button type="button" onclick="window.addToCart('wcc3', '1month')"
                  class="w-full bg-[#2B2D31] hover:bg-[#383A40] border border-[#3F4147] hover:border-[#5865F2] p-4 rounded-lg transition-colors flex items-center justify-between text-left">
            <div>
              <span class="font-semibold text-[#F2F3F5] text-sm block">Monthly VIP</span>
              <span class="text-xs text-[#B5BAC1]">Full Access</span>
            </div>
            <span class="text-lg font-bold text-[#F2F3F5]">₹250</span>
          </button>

          <button type="button" onclick="window.addToCart('wcc3', 'lifetime')"
                  class="w-full bg-[#5865F2] hover:bg-[#4752C4] p-4 rounded-lg transition-colors flex items-center justify-between text-left text-white">
            <div>
              <span class="font-semibold text-sm flex items-center gap-1.5">
                <span class="material-icons text-[16px] text-[#F6CB6C]">workspace_premium</span>
                <span>Lifetime VIP</span>
              </span>
              <span class="text-xs text-white/80">Best Value &middot; Forever</span>
            </div>
            <span class="text-lg font-bold">₹800</span>
          </button>
        </div>
      </div>
    </div>
  </div>
  `;
}

window.Wcc3Page = Wcc3Page;
