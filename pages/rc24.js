// pages/rc24.js

function Rc24Page() {
  const ui = window.StarkComponents;
  const screenshots = [
    'assets/img/img_rc24_1.jpg',
    'assets/img/img_rc24_2.jpg',
    'assets/img/img_rc24_3.jpg',
    'assets/img/img_rc24_4.jpg',
    'assets/img/img_rc24_5.jpg'
  ];

  const cached = (window.gameMediaCache && window.gameMediaCache.rc24) || {};
  const initShots = (Array.isArray(cached.screenshots) && cached.screenshots.length) ? cached.screenshots : screenshots;
  const breadcrumb = ui ? ui.renderBreadcrumb('RC Patch') : '';
  const galleryHtml = ui ? ui.renderScreenshotGallery(initShots, 'RC Realistic V3', 'rc24-gallery', { videoUrl: cached.videoUrl || '' }) : '';
  const feat = ui ? ui.createFeatureItem : (t) => `<li>${t}</li>`;

  if (ui && ui.hydrateGameMedia) {
    setTimeout(() => ui.hydrateGameMedia('rc24', 'rc24-gallery-wrap', 'RC Realistic V3', screenshots, ''), 50);
  }

  return `
  <div class="max-w-4xl mx-auto pb-8">
    ${breadcrumb}

    <!-- PRODUCT HEADER -->
    <section class="stark-panel p-6 sm:p-8 mb-8">
      <div class="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
        <img src="assets/icons/icon_rc24.png"
             alt="RC Realistic V3"
             class="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-[#3F4147] object-cover flex-shrink-0"
             onerror="this.src='https://placehold.co/96/1E1F22/B5BAC1?text=RC24'">

        <div class="flex-1 min-w-0">
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">
            RC Realistic V3
          </h1>
          <div class="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
            <span class="stark-badge stark-badge-accent">T20 WC 2026</span>
            <span class="stark-badge">v4.6</span>
            <span class="stark-badge stark-badge-danger">Anti-ban</span>
            <span class="stark-badge stark-badge-success">FREE</span>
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
      <div id="rc24-gallery-wrap">${galleryHtml}</div>
    </section>

    <!-- FEATURES & DOWNLOAD -->
    <div class="grid md:grid-cols-2 gap-5">
      <div class="stark-card p-6">
        <h3 class="text-base font-bold mb-4 text-[#F2F3F5] flex items-center gap-2">
          <span class="material-icons text-[#F6CB6C] text-[20px]">verified</span>
          <span>VIP Features</span>
        </h3>
        <ul class="space-y-3">
          ${feat('T20 WORLD CUP 2026 Jerseys')}
          ${feat('Latest Test Jerseys')}
          ${feat('Latest T20 Jerseys')}
          ${feat('Latest ODI Jerseys')}
          ${feat('Latest BBL Jerseys')}
        </ul>
      </div>

      <div class="stark-card p-6 flex flex-col justify-between gap-6">
        <div>
          <h3 class="text-base font-bold mb-2 text-[#F2F3F5]">Download Real Cricket New Patch</h3>
          <p class="text-sm text-[#B5BAC1] leading-relaxed">
            Get the latest version with updated T20WC jerseys, sponsors, and enhanced graphics directly to your device.
          </p>
        </div>

        <a href="https://dupload.net/4578qs5o0vlg" target="_blank" rel="noopener noreferrer"
           class="stark-btn-primary w-full py-3 text-sm">
          <span class="material-icons text-[20px]">download</span>
          <span>Download Now</span>
        </a>
      </div>
    </div>
  </div>
  `;
}

window.Rc24Page = Rc24Page;
