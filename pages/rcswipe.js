// pages/rcswipe.js

function RcSWIPEPage() {
  const ui = window.StarkComponents;
  const screenshots = [
    'assets/img/img_rcswipe_1.jpg',
    'assets/img/img_rcswipe_2.jpg',
    'assets/img/img_rcswipe_3.jpg',
    'assets/img/img_rcswipe_4.jpg'
  ];

  const cached = (window.gameMediaCache && window.gameMediaCache.rcswipe) || {};
  const initShots = (Array.isArray(cached.screenshots) && cached.screenshots.length) ? cached.screenshots : screenshots;
  const breadcrumb = ui ? ui.renderBreadcrumb('RC SWIPE V1') : '';
  const galleryHtml = ui ? ui.renderScreenshotGallery(initShots, 'RC SWIPE Realistic V1', 'rcswipe-gallery', { videoUrl: cached.videoUrl || 'https://youtu.be/--gF9XH7EnE' }) : '';
  const feat = ui ? ui.createFeatureItem : (t) => `<li>${t}</li>`;

  if (ui && ui.hydrateGameMedia) {
    setTimeout(() => ui.hydrateGameMedia('rcswipe', 'rcswipe-gallery-wrap', 'RC SWIPE Realistic V1', screenshots, 'https://youtu.be/--gF9XH7EnE'), 50);
  }

  return `
  <div class="max-w-4xl mx-auto pb-8">
    ${breadcrumb}

    <!-- PRODUCT HEADER -->
    <section class="stark-panel p-6 sm:p-8 mb-8">
      <div class="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
        <img src="assets/icons/icon_rcswipe.png"
             alt="RC SWIPE Realistic V1"
             class="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-[#3F4147] object-cover flex-shrink-0"
             onerror="this.src='https://placehold.co/96/1E1F22/B5BAC1?text=RCSWIPE'">

        <div class="flex-1 min-w-0">
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">
            RC SWIPE Realistic V1
          </h1>
          <div class="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
            <span class="stark-badge stark-badge-accent">v1.9</span>
            <span class="stark-badge stark-badge-success">Free</span>
            <span class="stark-badge">Anti-ban</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREENSHOT GALLERY -->
    <section class="mb-8">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-bold text-[#F2F3F5]">Gameplay Screenshots</h2>
        <span class="text-xs text-[#949BA4]">Click any image to enlarge</span>
      </div>
      <div id="rcswipe-gallery-wrap">${galleryHtml}</div>
    </section>

    <!-- FEATURES & DOWNLOAD -->
    <div class="grid md:grid-cols-2 gap-5">
      <div class="stark-card p-6">
        <h3 class="text-base font-bold mb-4 text-[#F2F3F5]">Mod Features</h3>
        <ul class="space-y-3">
          ${feat('Realistic ODI Jerseys')}
          ${feat('Realistic IPL Jerseys')}
          ${feat('Realistic TEST Jerseys')}
          ${feat('Realistic T20 Jerseys')}
          ${feat('Realistic PSL Jerseys')}
        </ul>
      </div>

      <div class="stark-card p-6 flex flex-col justify-between gap-6">
        <div>
          <h3 class="text-base font-bold mb-2 text-[#F2F3F5]">Free Download</h3>
          <p class="text-sm text-[#B5BAC1] leading-relaxed">
            This mod is completely free. Click below to download directly or watch the applying guide.
          </p>
        </div>

        <div class="space-y-2.5">
          <a href="https://dupload.net/yrragjqs2mkp" target="_blank" rel="noopener noreferrer"
             class="stark-btn-primary w-full py-3 text-sm">
            <span class="material-icons text-[18px]">download</span>
            <span>Download Patch</span>
          </a>

          <a href="https://youtu.be/--gF9XH7EnE" target="_blank" rel="noopener noreferrer"
             class="w-full py-3 bg-[#DA373C] hover:bg-[#C12D32] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2">
            <span class="material-icons text-[18px]">ondemand_video</span>
            <span>Applying Process</span>
          </a>
        </div>
      </div>
    </div>
  </div>
  `;
}

window.RcSWIPEPage = RcSWIPEPage;
