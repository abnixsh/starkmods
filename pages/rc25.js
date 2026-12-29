// pages/rc25.js

// Global config state (Defaults set immediately to prevent loading stuck)
window.rc25Config = window.rc25Config || {
  enabled: true,
  link: 'https://dupload.net/j85r0m1it6j3'
};
window._rc25Unsub = window._rc25Unsub || null;

window.fetchRc25ConfigBackground = function () {
  if (!window.db) {
    setTimeout(window.fetchRc25ConfigBackground, 300);
    return;
  }

  // Always keep a live listener so non-admin users immediately receive updated download link & video
  if (window._rc25Unsub) {
    try { window._rc25Unsub(); } catch (e) {}
    window._rc25Unsub = null;
  }

  window._rc25Unsub = window.db.collection('gameConfig').doc('rc25').onSnapshot(
    (doc) => {
      if (!doc.exists) return;
      const d = doc.data() || {};
      window.rc25Config = { ...window.rc25Config, ...d };
      window.gameMediaCache = window.gameMediaCache || {};
      window.gameMediaCache.rc25 = d;

      const btn = document.getElementById('main-download-btn');
      if (btn && d.enabled === false) {
        btn.href = 'javascript:void(0)';
        btn.innerHTML = `<span class="material-icons text-[18px]">lock</span><span>Temporarily Disabled</span>`;
        btn.classList.add('opacity-60', 'cursor-not-allowed');
      } else if (btn && d.link) {
        btn.href = d.link;
        btn.classList.remove('opacity-60', 'cursor-not-allowed');
      }

      const customShots = (Array.isArray(d.screenshots) && d.screenshots.length)
        ? d.screenshots
        : [1, 2, 3, 4].map(i => `assets/img/img_rc25_V8_${i}.jpg`);
      const customVideo = (d.videoUrl && String(d.videoUrl).trim()) || '';
      const wrap = document.getElementById('rc25-gallery-wrap');
      if (wrap && window.StarkComponents) {
        wrap.innerHTML = window.StarkComponents.renderScreenshotGallery(
          customShots,
          'RC25 Patch',
          'rc25-gallery',
          { videoUrl: customVideo }
        );
        window.StarkComponents.initGalleries();
      }
    },
    (err) => {
      console.error(
        `[StarkMods] Failed to load gameConfig/rc25 (${err.code || 'error'}): ${err.message}. ` +
        `Check Firestore Rules to ensure public read is allowed on "gameConfig".`
      );
    }
  );
};

function Rc25Page() {
  // Run after DOM injection so #rc25-gallery-wrap and #main-download-btn exist
  setTimeout(() => window.fetchRc25ConfigBackground(), 40);

  const isAdmin = !!window.isAdmin;
  const installationVideoId = 'AyCpwTJWVKc';
  const channelLink = 'https://youtube.com/@starkofficial17';

  // Fixed: only assets/img/img_rc25_V8_1..4.jpg exist in the repo
  const defaultScreenshots = [1, 2, 3, 4].map(i => `assets/img/img_rc25_V8_${i}.jpg`);
  const cached = (window.gameMediaCache && window.gameMediaCache.rc25) || window.rc25Config || {};
  const screenshots = (Array.isArray(cached.screenshots) && cached.screenshots.length)
    ? cached.screenshots
    : defaultScreenshots;

  const ui = window.StarkComponents;
  const breadcrumb = ui ? ui.renderBreadcrumb('RC25 Patch') : '';
  const galleryHtml = ui ? ui.renderScreenshotGallery(screenshots, 'RC25 Patch', 'rc25-gallery', { videoUrl: cached.videoUrl || '' }) : '';

  const adminControls = isAdmin ? `
    <div class="stark-card p-5">
      <span class="text-[11px] font-semibold uppercase tracking-wider text-[#949BA4] block mb-3">Admin Controls</span>
      <div class="grid grid-cols-2 gap-2.5">
        <button type="button" onclick="window.toggleRc25Download()" class="stark-btn-secondary text-xs py-2">
          Toggle Status
        </button>
        <button type="button" onclick="window.editRc25DownloadLink()" class="stark-btn-primary text-xs py-2">
          Update Link
        </button>
      </div>
    </div>` : '';

  return `
  <div class="max-w-5xl mx-auto pb-8">
    ${breadcrumb}

    <!-- PRODUCT HEADER -->
    <section class="stark-panel p-6 sm:p-8 mb-8">
      <div class="flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left">
        <img src="assets/icons/logo_rc25_v8_beta.png"
             alt="Real Cricket 25 Patch"
             class="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border border-[#3F4147] object-cover flex-shrink-0"
             onerror="this.src='https://placehold.co/128/1E1F22/B5BAC1?text=RC25'">

        <div class="flex-1 min-w-0">
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5] leading-tight">
            Real Cricket 25 Patch
          </h1>
          <p class="text-sm text-[#B5BAC1] mt-1 mb-3">
            Project Reborn v8 Beta &middot; Revolutionary Update
          </p>

          <div class="flex flex-wrap justify-center sm:justify-start gap-2 mb-5">
            <span class="stark-badge stark-badge-accent">#1 Sports Mod</span>
            <span class="stark-badge stark-badge-warning">v8 Beta Live</span>
            <span class="stark-badge stark-badge-success">Free Download</span>
            <span class="stark-badge stark-badge-danger">Bugs Fixed</span>
          </div>

          <a id="main-download-btn" href="${window.rc25Config.link}" target="_blank" rel="noopener noreferrer"
             class="stark-btn-primary px-6 py-2.5 text-sm">
            <span class="material-icons text-[18px]">download</span>
            <span>Download Bugs Fixed</span>
          </a>
        </div>
      </div>
    </section>

    <!-- SCREENSHOT GALLERY -->
    <section class="mb-8">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-bold text-[#F2F3F5]">Gameplay Preview</h2>
        <span class="text-xs text-[#949BA4]">Click any image to enlarge</span>
      </div>
      <div id="rc25-gallery-wrap">
        ${galleryHtml}
      </div>
    </section>

    <!-- CONTENT GRID -->
    <div class="grid lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">

        <!-- ABOUT -->
        <div class="stark-card p-6">
          <h3 class="text-base font-bold text-[#F2F3F5] mb-2">About This Update</h3>
          <p class="text-sm text-[#B5BAC1] leading-relaxed">
            Version 8 Beta is our most ambitious release yet, bringing revolutionary changes to mobile cricket gaming. Experience next-level realism with advanced graphics, mechanics, and entirely new assets.
          </p>

          <div class="mt-4 bg-[#F0B232]/10 border border-[#F0B232]/30 rounded-lg p-3.5 flex gap-3">
            <span class="material-icons text-[#F6CB6C] text-[20px] flex-shrink-0">warning</span>
            <p class="text-xs text-[#F2F3F5] leading-relaxed">
              <strong>Beta Testing Version:</strong> Please note that this is a beta testing version and it may contain bugs. Enjoy this until the mega update releases this month, featuring a major update of cutscenes and an upcoming mod creator!
            </p>
          </div>
        </div>

        <!-- APPLYING PROCESS VIDEO -->
        <div class="stark-card overflow-hidden">
          <div class="relative w-full aspect-video bg-[#1E1F22]">
            <iframe class="absolute inset-0 w-full h-full border-0"
                    src="https://www.youtube.com/embed/${installationVideoId}?rel=0&modestbranding=1"
                    title="RC25 Installation"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen>
            </iframe>
          </div>
          <div class="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-t border-[#3F4147]">
            <div>
              <h3 class="font-semibold text-[#F2F3F5] text-sm">Applying Process</h3>
              <p class="text-xs text-[#B5BAC1]">Watch for smooth installation &amp; avoid errors</p>
            </div>
            <a href="${channelLink}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#DA373C] hover:bg-[#C12D32] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap">
              <span class="material-icons text-[16px]">subscriptions</span>
              <span>Subscribe</span>
            </a>
          </div>
        </div>

        <!-- CHANGELOG -->
        <div class="stark-card p-6">
          <h3 class="text-base font-bold mb-5 text-[#F2F3F5]">What's New</h3>
          <div class="relative border-l-2 border-[#3F4147] ml-2 space-y-6">
            <div class="relative pl-6">
              <div class="absolute -left-[6px] top-1 w-2.5 h-2.5 rounded-full bg-[#5865F2]"></div>
              <h4 class="font-semibold text-[#9BA4F8] text-sm">v8 Beta (Current)</h4>
              <ul class="mt-2.5 space-y-1.5 text-xs text-[#B5BAC1] leading-relaxed">
                <li>&bull; <strong class="text-[#F2F3F5]">2 New Scorebars</strong> for enhanced broadcast realism</li>
                <li>&bull; <strong class="text-[#F2F3F5]">35+ New Shots &amp; Bowling Actions</strong> added</li>
                <li>&bull; <strong class="text-[#F2F3F5]">Updated Squads</strong> for all international and domestic teams</li>
                <li>&bull; <strong class="text-[#F2F3F5]">New Teams Added</strong> in PSL, CPL, and BPL tournaments</li>
                <li>&bull; <strong class="text-[#F2F3F5]">Current Team Jerseys</strong> fully updated across the board</li>
                <li>&bull; <strong class="text-[#F2F3F5]">Major Graphics Improvement</strong> covering stadiums and lighting</li>
                <li>&bull; <strong class="text-[#F2F3F5]">New Commentary</strong> featuring Irfan Pathan</li>
                <li>&bull; <strong class="text-[#F2F3F5]">Enhanced Audio:</strong> All game sounds improved and fixed</li>
                <li>&bull; <strong class="text-[#F2F3F5]">New Camera Angles &amp; Improved AI</strong> for challenging gameplay</li>
                <li>&bull; And many more tweaks and additions!</li>
              </ul>
            </div>
            <div class="relative pl-6">
              <div class="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-[#949BA4]"></div>
              <h4 class="font-semibold text-[#F2F3F5] text-sm">Version 7+ (Previous)</h4>
              <p class="text-xs text-[#B5BAC1] mt-1 leading-relaxed">Added The Hundred, realistic lighting, and fixed texture bugs.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- SIDEBAR -->
      <div class="space-y-5">
        <div class="stark-card p-6 text-center">
          <div class="w-11 h-11 bg-[#5865F2]/15 border border-[#5865F2]/30 rounded-lg flex items-center justify-center mx-auto mb-3.5 text-[#9BA4F8]">
            <span class="material-icons text-[22px]">diamond</span>
          </div>
          <h3 class="text-base font-bold text-[#F2F3F5] mb-1.5">Go Premium</h3>
          <p class="text-xs text-[#B5BAC1] mb-5 leading-relaxed">
            Unlock Unlimited Coins, Tickets &amp; All Tournaments in our <strong class="text-[#F2F3F5]">RC20 VIP Menu</strong>.
          </p>
          <button type="button" onclick="window.router.navigateTo('/rc20')" class="stark-btn-primary w-full py-2.5 text-xs">
            View RC20 Mod
          </button>
        </div>

        ${adminControls}
      </div>
    </div>
  </div>`;
}

// Admin Helpers
window.toggleRc25Download = function () {
  const db = window.db;
  const cfg = window.rc25Config || {};
  db.collection('gameConfig').doc('rc25').set({ enabled: !cfg.enabled, link: cfg.link }, { merge: true })
    .then(() => {
      window.rc25Config.enabled = !cfg.enabled;
      if (window.router) window.router.renderPage('Rc25Page');
    });
};

window.editRc25DownloadLink = function () {
  const link = prompt('New Download Link:', window.rc25Config?.link || '');
  if (link) {
    window.db.collection('gameConfig').doc('rc25').set({ link }, { merge: true })
      .then(() => {
        window.rc25Config.link = link;
        if (window.router) window.router.renderPage('Rc25Page');
      });
  }
};

window.Rc25Page = Rc25Page;
