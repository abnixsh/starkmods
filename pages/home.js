// pages/home.js

window.homeHiddenCards = window.homeHiddenCards || [];
window.customHomeCards = window.customHomeCards || [];
window.homeConfigLoaded = window.homeConfigLoaded || false;
window._homeCardsUnsub = window._homeCardsUnsub || null;
window._homeHiddenUnsub = window._homeHiddenUnsub || null;
window._homeGameMediaUnsub = window._homeGameMediaUnsub || null;
window.gameMediaCache = window.gameMediaCache || {};

window.loadHomeHiddenCardsOnce = function () {
  if (!window.db) {
    setTimeout(window.loadHomeHiddenCardsOnce, 300);
    return;
  }

  // 1. Live hidden card ids
  if (!window._homeHiddenUnsub) {
    window._homeHiddenUnsub = db.collection('siteConfig').doc('homeCards').onSnapshot(
      (doc) => {
        const data = doc.exists ? (doc.data() || {}) : {};
        window.homeHiddenCards = Array.isArray(data.hidden) ? data.hidden : [];
        window.homeConfigLoaded = true;
        if (document.getElementById('mods-grid')) {
          window.renderAllHomeCards();
        }
      },
      (err) => {
        console.warn('[StarkMods] siteConfig/homeCards read failed:', err.code, err.message);
        window.homeHiddenCards = [];
        window.homeConfigLoaded = true;
      }
    );
  }

  // 2. Live dynamic custom apps & games (no orderBy filter so docs without createdAt still appear)
  if (!window._homeCardsUnsub) {
    window._homeCardsUnsub = db.collection('customCards').onSnapshot(
      (snap) => {
        const list = [];
        snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
        list.sort((a, b) => {
          const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
          const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
          return tb - ta;
        });
        window.customHomeCards = list;
        if (document.getElementById('mods-grid') && location.pathname.replace(/\/$/, '') === '') {
          window.renderAllHomeCards();
        }
      },
      (err) => {
        console.error(
          `[StarkMods] customCards read failed (${err.code || 'error'}): ${err.message}. ` +
          `Make sure Firestore Rules allow public read on "customCards" and "gameConfig".`
        );
      }
    );
  }

  // 3. Preload core game media configs (so video badges & previews appear instantly for ALL users)
  if (!window._homeGameMediaUnsub) {
    window._homeGameMediaUnsub = db.collection('gameConfig').onSnapshot(
      (snap) => {
        snap.forEach(doc => {
          window.gameMediaCache[doc.id] = doc.data() || {};
        });
        if (document.getElementById('mods-grid') && location.pathname.replace(/\/$/, '') === '') {
          window.renderAllHomeCards();
        }
      },
      (err) => {
        console.error(
          `[StarkMods] gameConfig read failed (${err.code || 'error'}): ${err.message}. ` +
          `Make sure Firestore Rules allow public read on "gameConfig".`
        );
      }
    );
  }
};

window.exploreCatalog = function (filterMode) {
  const target = document.getElementById('mods-catalog');
  if (filterMode) {
    const pill = document.querySelector(`.mod-filter-pill[data-filter="${filterMode}"]`);
    window.setFilter(filterMode, pill);
  }
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

window.openCustomModDetails = function (cardId) {
  window.currentViewingModId = cardId;
  if (window.router) {
    window.router.navigateTo(`/mod?id=${encodeURIComponent(cardId)}`);
  }
};

// Reusable SVG flower head helper (6 soft layered petals + glowing stamen center)
function svgFlowerHead(cx, cy, r, c1, c2, headClass, centerClass) {
  const petals = [0, 60, 120, 180, 240, 300].map(angle =>
    `<ellipse cx="0" cy="${-(r * 0.56).toFixed(1)}" rx="${(r * 0.34).toFixed(1)}" ry="${(r * 0.54).toFixed(1)}" transform="rotate(${angle})" fill="${c1}" fill-opacity="0.92"/>`
  ).join('');
  const inner = [30, 90, 150, 210, 270, 330].map(angle =>
    `<ellipse cx="0" cy="${-(r * 0.36).toFixed(1)}" rx="${(r * 0.22).toFixed(1)}" ry="${(r * 0.34).toFixed(1)}" transform="rotate(${angle})" fill="${c2}" fill-opacity="0.88"/>`
  ).join('');

  return `
    <g transform="translate(${cx}, ${cy})">
      <g class="bloom-head ${headClass}">
        ${petals}
        ${inner}
      </g>
      <g class="bloom-center ${centerClass}">
        <circle r="${(r * 0.24).toFixed(1)}" fill="var(--flower-center-ring)"/>
        <circle r="${(r * 0.16).toFixed(1)}" fill="var(--flower-center)"/>
      </g>
    </g>
  `;
}

function buildBloomingHeroSVG() {
  const leftCluster = `
    <svg class="bloom-cluster bloom-cluster-left bloom-sway-left" viewBox="0 0 280 280" fill="none" aria-hidden="true">
      <!-- Stems -->
      <path class="bloom-stem bloom-stem-d1" d="M 38 282 Q 48 190 96 112" stroke="var(--flower-stem)" stroke-width="3.2" stroke-linecap="round"/>
      <path class="bloom-stem bloom-stem-d2" d="M 18 282 Q 16 210 42 150" stroke="var(--flower-stem)" stroke-width="2.6" stroke-linecap="round"/>
      <path class="bloom-stem bloom-stem-d3" d="M 76 282 Q 96 225 148 184" stroke="var(--flower-stem)" stroke-width="2.4" stroke-linecap="round"/>

      <!-- Leaves -->
      <path class="bloom-leaf bloom-leaf-d1" d="M 55 215 Q 92 204 102 182 Q 70 184 55 215 Z" fill="var(--flower-leaf-1)"/>
      <path class="bloom-leaf bloom-leaf-d2" d="M 48 195 Q 16 178 14 152 Q 42 162 48 195 Z" fill="var(--flower-leaf-2)" fill-opacity="0.72"/>
      <path class="bloom-leaf bloom-leaf-d2" d="M 96 238 Q 134 236 150 218 Q 118 214 96 238 Z" fill="var(--flower-leaf-1)" fill-opacity="0.85"/>
      <path class="bloom-leaf bloom-leaf-d3" d="M 74 160 Q 108 156 122 138 Q 92 136 74 160 Z" fill="var(--flower-leaf-2)" fill-opacity="0.65"/>

      <!-- Blooming Flowers -->
      ${svgFlowerHead(96, 108, 42, 'var(--flower-rose-1)', 'var(--flower-rose-2)', 'bloom-head-1', 'bloom-center-1')}
      ${svgFlowerHead(42, 146, 28, 'var(--flower-violet-1)', 'var(--flower-violet-2)', 'bloom-head-2', 'bloom-center-2')}
      ${svgFlowerHead(148, 180, 26, 'var(--flower-indigo-1)', 'var(--flower-indigo-2)', 'bloom-head-3', 'bloom-center-3')}
      ${svgFlowerHead(112, 232, 17, 'var(--flower-rose-1)', 'var(--flower-rose-2)', 'bloom-head-4', 'bloom-center-3')}
    </svg>
  `;

  const rightCluster = `
    <svg class="bloom-cluster bloom-cluster-right bloom-sway-right" viewBox="0 0 280 280" fill="none" aria-hidden="true">
      <g transform="translate(280, 0) scale(-1, 1)">
        <!-- Stems -->
        <path class="bloom-stem bloom-stem-d1" d="M 38 282 Q 52 192 100 116" stroke="var(--flower-stem)" stroke-width="3.2" stroke-linecap="round"/>
        <path class="bloom-stem bloom-stem-d2" d="M 18 282 Q 18 210 46 146" stroke="var(--flower-stem)" stroke-width="2.6" stroke-linecap="round"/>
        <path class="bloom-stem bloom-stem-d3" d="M 80 282 Q 100 228 152 186" stroke="var(--flower-stem)" stroke-width="2.4" stroke-linecap="round"/>

        <!-- Leaves -->
        <path class="bloom-leaf bloom-leaf-d1" d="M 56 218 Q 92 204 104 184 Q 70 186 56 218 Z" fill="var(--flower-leaf-1)"/>
        <path class="bloom-leaf bloom-leaf-d2" d="M 48 194 Q 18 176 16 150 Q 44 162 48 194 Z" fill="var(--flower-leaf-2)" fill-opacity="0.72"/>
        <path class="bloom-leaf bloom-leaf-d2" d="M 100 238 Q 138 236 152 218 Q 120 214 100 238 Z" fill="var(--flower-leaf-1)" fill-opacity="0.85"/>
        <path class="bloom-leaf bloom-leaf-d3" d="M 78 162 Q 112 158 126 140 Q 94 138 78 162 Z" fill="var(--flower-leaf-2)" fill-opacity="0.65"/>

        <!-- Blooming Flowers -->
        ${svgFlowerHead(100, 112, 42, 'var(--flower-violet-1)', 'var(--flower-violet-2)', 'bloom-head-1', 'bloom-center-1')}
        ${svgFlowerHead(46, 142, 29, 'var(--flower-rose-1)', 'var(--flower-rose-2)', 'bloom-head-2', 'bloom-center-2')}
        ${svgFlowerHead(152, 182, 26, 'var(--flower-indigo-1)', 'var(--flower-indigo-2)', 'bloom-head-3', 'bloom-center-3')}
        ${svgFlowerHead(116, 234, 17, 'var(--flower-violet-1)', 'var(--flower-violet-2)', 'bloom-head-4', 'bloom-center-3')}
      </g>
    </svg>
  `;

  const centerCluster = `
    <svg class="bloom-cluster bloom-cluster-center" viewBox="0 0 360 120" fill="none" aria-hidden="true">
      <path class="bloom-stem bloom-stem-d2" d="M 120 124 Q 126 90 112 66" stroke="var(--flower-stem)" stroke-width="2" stroke-linecap="round"/>
      <path class="bloom-stem bloom-stem-d3" d="M 180 124 Q 182 88 180 56" stroke="var(--flower-stem)" stroke-width="2.2" stroke-linecap="round"/>
      <path class="bloom-stem bloom-stem-d2" d="M 240 124 Q 236 90 248 68" stroke="var(--flower-stem)" stroke-width="2" stroke-linecap="round"/>
      ${svgFlowerHead(112, 64, 18, 'var(--flower-rose-1)', 'var(--flower-rose-2)', 'bloom-head-3', 'bloom-center-2')}
      ${svgFlowerHead(180, 54, 22, 'var(--flower-indigo-1)', 'var(--flower-indigo-2)', 'bloom-head-2', 'bloom-center-1')}
      ${svgFlowerHead(248, 66, 18, 'var(--flower-violet-1)', 'var(--flower-violet-2)', 'bloom-head-4', 'bloom-center-3')}
    </svg>
  `;

  const motes = [
    { left: '12%', size: 4, dur: '9s', delay: '0s', cls: '' },
    { left: '22%', size: 3, dur: '11s', delay: '1.6s', cls: 'pink' },
    { left: '34%', size: 3.5, dur: '10s', delay: '3.2s', cls: '' },
    { left: '48%', size: 4, dur: '12s', delay: '0.8s', cls: 'pink' },
    { left: '62%', size: 3, dur: '9.5s', delay: '2.4s', cls: '' },
    { left: '74%', size: 4.5, dur: '11.5s', delay: '1.1s', cls: 'pink' },
    { left: '84%', size: 3, dur: '10.2s', delay: '3.8s', cls: '' },
    { left: '91%', size: 3.5, dur: '12.5s', delay: '2.1s', cls: 'pink' }
  ].map(m =>
    `<span class="bloom-mote ${m.cls}" style="left:${m.left};width:${m.size}px;height:${m.size}px;animation-duration:${m.dur};animation-delay:${m.delay};"></span>`
  ).join('');

  return `${leftCluster}${rightCluster}${centerCluster}<div class="bloom-pollen" aria-hidden="true">${motes}</div>`;
}

function HomePage() {
  window.loadHomeHiddenCardsOnce();

  setTimeout(() => {
    if (typeof window.renderAllHomeCards === 'function') {
      window.renderAllHomeCards();
    }
  }, 0);

  const svgs = (window.StarkComponents && window.StarkComponents.SOCIAL_SVGS) || {};

  return `
  <div class="pb-8 space-y-10">

    <!-- ===== 1. BLOOMING FLOWERS HERO SECTION ===== -->
    <section class="bloom-hero">
      <div class="bloom-hero-glow" aria-hidden="true"></div>
      ${buildBloomingHeroSVG()}

      <div class="bloom-hero-content">
        <div class="bloom-eyebrow">
          <span class="w-2 h-2 rounded-full bg-[#23A55A]"></span>
          <span>RC25 v8.2 Beta Live &middot; Verified Releases</span>
        </div>

        <h1 class="bloom-title">
          STARK <span class="bloom-title-accent">MODS</span>
        </h1>

        <p class="bloom-tagline">
          Handcrafted Android mods, realistic patches &amp; creator tools — blossoming with clean design and smooth performance.
        </p>

        <div class="bloom-actions">
          <button type="button" onclick="window.exploreCatalog('app')" class="stark-btn-primary px-6 py-2.5 text-sm">
            <span class="material-icons text-[18px]">apps</span>
            <span>Explore Apps</span>
          </button>
          <button type="button" onclick="window.exploreCatalog('game')" class="stark-btn-secondary px-6 py-2.5 text-sm">
            <span class="material-icons text-[18px]">sports_esports</span>
            <span>Explore Games</span>
          </button>
        </div>

        <div class="bloom-socials">
          <a href="https://t.me/starkrc20" target="_blank" rel="noopener noreferrer" class="social-pill-btn">
            <span class="text-[#29B6F6]">${svgs.telegram || ''}</span>
            <span>Telegram</span>
            <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#1E1F22] text-[#B5BAC1] border border-[#3F4147]">25k+</span>
          </a>
          <a href="https://discord.gg/KaeHESH9n" target="_blank" rel="noopener noreferrer" class="social-pill-btn">
            <span class="text-[#5865F2]">${svgs.discord || ''}</span>
            <span>Discord</span>
          </a>
          <a href="https://youtube.com/@starkofficial17" target="_blank" rel="noopener noreferrer" class="social-pill-btn">
            <span class="text-[#DA373C]">${svgs.youtube || ''}</span>
            <span>YouTube</span>
          </a>
        </div>
      </div>
    </section>

    <!-- ===== 2. CATALOG HEADER, SEARCH & FILTER ===== -->
    <section id="mods-catalog" class="scroll-mt-20 space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl font-bold text-[#F2F3F5]">Apps &amp; Game Mods</h2>
          <p class="text-xs text-[#B5BAC1] mt-0.5">Browse free patches, Android apps, and premium VIP mod menus</p>
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div class="relative flex items-center bg-[#313338] border border-[#3F4147] focus-within:border-[#5865F2] rounded-lg px-3 transition-colors sm:w-60">
            <span class="material-icons text-[#949BA4] text-[18px] pointer-events-none">search</span>
            <input type="search" id="search-mods" oninput="window.filterMods()"
                   placeholder="Search mods, apps..."
                   class="w-full pl-2 pr-1 py-2 bg-transparent border-0 text-sm text-[#F2F3F5] placeholder-[#949BA4] focus:outline-none">
          </div>

          <div class="inline-flex items-center bg-[#313338] border border-[#3F4147] p-1 rounded-lg overflow-x-auto no-scrollbar self-start sm:self-auto" role="tablist" aria-label="Filter catalog">
            <button type="button" data-filter="all" onclick="window.setFilter('all', this)" class="mod-filter-pill active">All</button>
            <button type="button" data-filter="game" onclick="window.setFilter('game', this)" class="mod-filter-pill">Games</button>
            <button type="button" data-filter="app" onclick="window.setFilter('app', this)" class="mod-filter-pill">Apps</button>
            <button type="button" data-filter="free" onclick="window.setFilter('free', this)" class="mod-filter-pill">Free</button>
            <button type="button" data-filter="premium" onclick="window.setFilter('premium', this)" class="mod-filter-pill">VIP</button>
          </div>
        </div>
      </div>

      <input type="hidden" id="filter-category" value="all">

      <!-- ===== 3. UNIFIED MODS GRID ===== -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" id="mods-grid"></div>
    </section>

    <!-- ===== 4. CREATOR STUDIO CALLOUT ===== -->
    <section class="stark-panel p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div class="flex items-start gap-3.5">
        <div class="w-10 h-10 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center text-[#9BA4F8] flex-shrink-0">
          <span class="material-icons text-[20px]">build</span>
        </div>
        <div>
          <h3 class="text-base font-bold text-[#F2F3F5]">Need Custom Players, Teams or Jerseys?</h3>
          <p class="text-xs sm:text-sm text-[#B5BAC1] mt-0.5">Use the Stark Mod Creator to submit custom squads and textures directly.</p>
        </div>
      </div>
      <a href="/creator" data-link class="stark-btn-secondary px-4 py-2 text-xs whitespace-nowrap w-full sm:w-auto">
        <span>Open Mod Creator</span>
        <span class="material-icons text-[16px]">arrow_forward</span>
      </a>
    </section>

  </div>
  `;
}

window.renderAllHomeCards = function () {
  const grid = document.getElementById('mods-grid');
  if (!grid) return;

  const isAdmin = !!window.isAdmin;
  const hiddenCards = Array.isArray(window.homeHiddenCards) ? window.homeHiddenCards : [];
  const isHidden = (id) => hiddenCards.includes(id);

  const adminBar = (id) => {
    if (!isAdmin) return '';
    const hidden = isHidden(id);
    return `
      <div class="flex items-center justify-between px-3 py-2 bg-[#1E1F22] border-b border-[#3F4147]">
        <span class="text-[10px] font-semibold uppercase tracking-wide ${hidden ? 'text-[#F2797D]' : 'text-[#949BA4]'}">
          ${hidden ? 'Hidden from users' : 'Visible'}
        </span>
        <button type="button" onclick="window.toggleHomeCard('${id}')"
                class="text-[11px] font-semibold text-[#B5BAC1] hover:text-[#F2F3F5] inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#313338] border border-[#3F4147] transition-colors">
          <span class="material-icons text-[13px]">${hidden ? 'visibility' : 'visibility_off'}</span>
          <span>${hidden ? 'Show' : 'Hide'}</span>
        </button>
      </div>
    `;
  };

  const renderCard = (id, category, kind, thumbHtml, bodyHtml) => {
    if (!isAdmin && isHidden(id)) return '';
    const extraClasses = isHidden(id) ? 'opacity-50' : '';
    return `
      <article class="mod-card ${extraClasses}" data-card-id="${id}" data-category="${category}" data-kind="${kind}">
        ${adminBar(id)}
        ${thumbHtml}
        <div class="mod-card-body">
          ${bodyHtml}
        </div>
      </article>
    `;
  };

  const hasCoreVideo = (id) => {
    const cfg = (window.gameMediaCache && window.gameMediaCache[id]) || null;
    return !!(cfg && cfg.videoUrl && String(cfg.videoUrl).trim());
  };

  const staticThumb = (id, src, alt, route) => `
    <div class="mod-card-thumb cursor-pointer" onclick="window.router.navigateTo('${route}')">
      <img src="${src}" alt="${alt}" loading="lazy" decoding="async"
           onerror="this.src='https://placehold.co/640x360/000000/B5BAC1?text=${encodeURIComponent(alt)}'">
      ${hasCoreVideo(id) ? `
        <span class="absolute top-2.5 right-2.5 stark-badge bg-black/80 border-neutral-700 text-white">
          <span class="material-icons text-[13px] text-[#DA373C]">play_circle</span>
          <span>Video</span>
        </span>
      ` : ''}
    </div>
  `;

  let cardsHtml = '';

  // 1. RC25
  cardsHtml += renderCard('rc25', 'free', 'game',
    staticThumb('rc25', 'assets/img/img_rc25_V8_1.jpg', 'RC25 Fan-Made', '/rc25'),
    `
      <div class="flex items-center gap-3 mb-3 cursor-pointer" onclick="window.router.navigateTo('/rc25')">
        <img src="assets/icons/logo_rc25_v8_beta.png" alt="RC25" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'" loading="lazy">
        <div class="min-w-0">
          <h3 class="text-sm font-bold text-[#F2F3F5] truncate">RC25 Fan-Made</h3>
          <p class="text-xs text-[#B5BAC1] truncate">Patch Update &middot; Project Reborn</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
        <span class="stark-badge stark-badge-accent">v8.2 Beta</span>
        <span class="stark-badge stark-badge-success">Free</span>
      </div>
      <p class="text-xs text-[#B5BAC1] leading-relaxed mb-4 line-clamp-3 flex-1">
        Revolutionary graphics update, 35+ realistic signature shots, updated 2026 squads, and dynamic broadcast scorebars.
      </p>
      <div class="mt-auto">
        <button type="button" onclick="window.router.navigateTo('/rc25')" class="stark-btn-primary w-full py-2 text-xs">
          <span class="material-icons text-[16px]">download</span>
          <span>Get v8.2 Beta</span>
        </button>
      </div>
    `
  );

  // 2. RC24
  cardsHtml += renderCard('rc24', 'free', 'game',
    staticThumb('rc24', 'assets/img/img_rc24_1.jpg', 'RC Realistic V3', '/rc24'),
    `
      <div class="flex items-center gap-3 mb-3 cursor-pointer" onclick="window.router.navigateTo('/rc24')">
        <img src="assets/icons/icon_rc24.png" alt="RC24" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'" loading="lazy">
        <div class="min-w-0">
          <h3 class="text-sm font-bold text-[#F2F3F5] truncate">RC Realistic V3</h3>
          <p class="text-xs text-[#B5BAC1] truncate">Texture &amp; Stadium Patch</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
        <span class="stark-badge stark-badge-accent">v4.6 Patch</span>
        <span class="stark-badge stark-badge-success">Free</span>
      </div>
      <p class="text-xs text-[#B5BAC1] leading-relaxed mb-4 line-clamp-3 flex-1">
        Complete realistic HD textures, custom official kits, authentic player faces, and tournament overlays.
      </p>
      <div class="mt-auto">
        <button type="button" onclick="window.router.navigateTo('/rc24')" class="stark-btn-primary w-full py-2 text-xs">
          <span class="material-icons text-[16px]">download</span>
          <span>Download Patch</span>
        </button>
      </div>
    `
  );

  // 3. RC20
  cardsHtml += renderCard('rc20', 'premium', 'game',
    staticThumb('rc20', 'assets/img/img_rc20_1.jpg', 'RC20 Mod Menu', '/rc20'),
    `
      <div class="flex items-center gap-3 mb-3 cursor-pointer" onclick="window.router.navigateTo('/rc20')">
        <img src="assets/icons/icon_rc20.jpg" alt="RC20" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'" loading="lazy">
        <div class="min-w-0">
          <h3 class="text-sm font-bold text-[#F2F3F5] truncate">RC20 Mod Menu</h3>
          <p class="text-xs text-[#B5BAC1] truncate">VIP Injector &middot; v6.2</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
        <span class="stark-badge stark-badge-warning">Premium VIP</span>
        <span class="stark-badge">Anti-Ban</span>
      </div>
      <p class="text-xs text-[#B5BAC1] leading-relaxed mb-4 line-clamp-3 flex-1">
        Full VIP Mod Menu: perfect timing assist, unlimited coins &amp; tickets, unlocked player slots and tournament passes.
      </p>
      <div class="mt-auto">
        <button type="button" onclick="window.router.navigateTo('/rc20')" class="stark-btn-secondary w-full py-2 text-xs">
          <span>View Plans &amp; Access</span>
          <span class="material-icons text-[15px]">arrow_forward</span>
        </button>
      </div>
    `
  );

  // 4. WCC3
  cardsHtml += renderCard('wcc3', 'premium', 'game',
    staticThumb('wcc3', 'assets/img/img_wcc3_1.jpg', 'WCC3 VIP Menu', '/wcc3'),
    `
      <div class="flex items-center gap-3 mb-3 cursor-pointer" onclick="window.router.navigateTo('/wcc3')">
        <img src="assets/icons/icon_wcc3.png" alt="WCC3" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'" loading="lazy">
        <div class="min-w-0">
          <h3 class="text-sm font-bold text-[#F2F3F5] truncate">WCC3 VIP Menu</h3>
          <p class="text-xs text-[#B5BAC1] truncate">Career Unlock &amp; Platinum</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
        <span class="stark-badge stark-badge-warning">Premium VIP</span>
        <span class="stark-badge">Anti-Ban</span>
      </div>
      <p class="text-xs text-[#B5BAC1] leading-relaxed mb-4 line-clamp-3 flex-1">
        VIP career mode unlocked, unlimited platinum &amp; coins, NPL auction pack unlocked, and permanent anti-ban injector.
      </p>
      <div class="mt-auto">
        <button type="button" onclick="window.router.navigateTo('/wcc3')" class="stark-btn-secondary w-full py-2 text-xs">
          <span>View Plans &amp; Access</span>
          <span class="material-icons text-[15px]">arrow_forward</span>
        </button>
      </div>
    `
  );

  // 5. RC SWIPE
  cardsHtml += renderCard('rcswipe', 'free', 'game',
    staticThumb('rcswipe', 'assets/img/img_rcswipe_1.jpg', 'RC SWIPE Realistic V1', '/rcswipe'),
    `
      <div class="flex items-center gap-3 mb-3 cursor-pointer" onclick="window.router.navigateTo('/rcswipe')">
        <img src="assets/icons/icon_rcswipe.png" alt="RC Swipe" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'" loading="lazy">
        <div class="min-w-0">
          <h3 class="text-sm font-bold text-[#F2F3F5] truncate">RC SWIPE Realistic V1</h3>
          <p class="text-xs text-[#B5BAC1] truncate">Jersey &amp; Texture Patch</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
        <span class="stark-badge stark-badge-accent">v1.9</span>
        <span class="stark-badge stark-badge-success">Free</span>
      </div>
      <p class="text-xs text-[#B5BAC1] leading-relaxed mb-4 line-clamp-3 flex-1">
        Realistic ODI, IPL, TEST, T20, and PSL jerseys with anti-ban support and applying video guide.
      </p>
      <div class="mt-auto">
        <button type="button" onclick="window.router.navigateTo('/rcswipe')" class="stark-btn-primary w-full py-2 text-xs">
          <span class="material-icons text-[16px]">download</span>
          <span>Download Patch</span>
        </button>
      </div>
    `
  );

  const pillColorClasses = {
    blue: 'stark-badge stark-badge-accent',
    emerald: 'stark-badge stark-badge-success',
    amber: 'stark-badge stark-badge-warning',
    purple: 'stark-badge stark-badge-accent',
    rose: 'stark-badge stark-badge-danger',
    slate: 'stark-badge'
  };

  // 6. Dynamic Custom Apps & Games Added from Admin
  (window.customHomeCards || []).forEach(c => {
    const isFree = c.type === 'free' || Number(c.price) === 0;
    const category = isFree ? 'free' : 'premium';
    const kind = c.kind === 'app' ? 'app' : 'game';

    let pillsHtml = `<span class="stark-badge">${kind === 'app' ? 'App' : 'Game'}</span>`;
    if (c.pill1Text) {
      pillsHtml += `<span class="${pillColorClasses[c.pill1Color || 'blue'] || 'stark-badge'}">${c.pill1Text}</span>`;
    }
    if (c.pill2Text) {
      pillsHtml += `<span class="${pillColorClasses[c.pill2Color || (isFree ? 'emerald' : 'amber')] || 'stark-badge'}">${c.pill2Text}</span>`;
    } else if (!c.pill1Text) {
      pillsHtml += `<span class="${isFree ? 'stark-badge stark-badge-success' : 'stark-badge stark-badge-warning'}">${isFree ? 'Free' : `From ₹${c.price || c.price1Month || 250}`}</span>`;
    }

    const firstShot = (Array.isArray(c.screenshots) && c.screenshots[0]) || c.banner || '';
    const hasVideo = !!(c.videoUrl && c.enablePreview !== false);
    const ytId = hasVideo && window.getYoutubeVideoId ? window.getYoutubeVideoId(c.videoUrl) : '';
    const thumbSrc = firstShot || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '');

    const thumbHtml = thumbSrc ? `
      <div class="mod-card-thumb cursor-pointer" onclick="window.openCustomModDetails('${c.id}')">
        <img src="${thumbSrc}" alt="${c.name || 'Mod'}" loading="lazy" decoding="async"
             onerror="this.src='https://placehold.co/640x360/000000/B5BAC1?text=MOD'">
        ${hasVideo ? `
          <span class="absolute top-2.5 right-2.5 stark-badge bg-black/80 border-neutral-700 text-white">
            <span class="material-icons text-[13px] text-[#DA373C]">play_circle</span>
            <span>Video</span>
          </span>
        ` : ''}
      </div>
    ` : `
      <div class="mod-card-thumb flex items-center justify-center cursor-pointer" onclick="window.openCustomModDetails('${c.id}')">
        <img src="${c.icon || 'assets/icons/stark-32.png'}" alt="${c.name || 'Mod'}" class="!w-16 !h-16 rounded-xl !object-cover border border-[#3F4147]" onerror="this.src='/assets/icons/stark-32.png'">
      </div>
    `;

    const actionBtn = isFree ? `
      <div class="flex gap-2">
        <button type="button" onclick="window.openCustomModDetails('${c.id}')" class="stark-btn-secondary py-2 px-3 text-xs">
          Details
        </button>
        <a href="${c.link || '#'}" target="_blank" rel="noopener noreferrer" class="stark-btn-primary flex-1 py-2 text-xs">
          <span class="material-icons text-[16px]">download</span>
          <span>Download</span>
        </a>
      </div>
    ` : `
      <div class="flex gap-2">
        <button type="button" onclick="window.openCustomModDetails('${c.id}')" class="stark-btn-secondary py-2 px-3 text-xs">
          Details
        </button>
        <button type="button" onclick="window.openCustomModPlanModal('${c.id}')" class="stark-btn-primary flex-1 py-2 text-xs">
          <span>From ₹${c.price1Month || c.price || 250}</span>
        </button>
      </div>
    `;

    cardsHtml += renderCard(c.id, category, kind, thumbHtml, `
      <div class="flex items-center gap-3 mb-3 cursor-pointer" onclick="window.openCustomModDetails('${c.id}')">
        <img src="${c.icon || 'assets/icons/stark-32.png'}" alt="${c.name || 'Mod'}" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'">
        <div class="min-w-0">
          <h3 class="text-sm font-bold text-[#F2F3F5] truncate">${c.name || 'Untitled'}</h3>
          <p class="text-xs text-[#B5BAC1] truncate">${c.tag || (kind === 'app' ? 'Android App' : 'Game Mod')}</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
        ${pillsHtml}
      </div>
      <p class="text-xs text-[#B5BAC1] leading-relaxed mb-4 line-clamp-3 flex-1">
        ${c.desc || ''}
      </p>
      <div class="mt-auto">${actionBtn}</div>
    `);
  });

  grid.innerHTML = cardsHtml;
  window.filterMods();
};

// ----------------------
// SEARCH & FILTER LOGIC
// ----------------------
window.setFilter = function (category, buttonEl) {
  const hiddenInput = document.getElementById('filter-category');
  if (hiddenInput) hiddenInput.value = category;

  document.querySelectorAll('.mod-filter-pill').forEach(pill => pill.classList.remove('active'));
  if (buttonEl) buttonEl.classList.add('active');

  window.filterMods();
};

window.filterMods = function () {
  const queryEl = document.getElementById('search-mods');
  const query = queryEl ? queryEl.value.toLowerCase().trim() : '';
  const filterEl = document.getElementById('filter-category');
  const filter = filterEl ? filterEl.value : 'all';

  const cards = document.querySelectorAll('#mods-grid .mod-card');
  let foundCount = 0;

  cards.forEach(card => {
    const text = card.innerText.toLowerCase();
    const cat = card.dataset.category || 'free';
    const kind = card.dataset.kind || 'game';

    const matchesSearch = !query || text.includes(query);
    let matchesFilter = true;
    if (filter === 'free' && cat !== 'free') matchesFilter = false;
    else if (filter === 'premium' && cat !== 'premium') matchesFilter = false;
    else if (filter === 'app' && kind !== 'app') matchesFilter = false;
    else if (filter === 'game' && kind !== 'game') matchesFilter = false;

    if (matchesSearch && matchesFilter) {
      card.style.display = 'flex';
      foundCount++;
    } else {
      card.style.display = 'none';
    }
  });

  const grid = document.getElementById('mods-grid');
  const noResultId = 'no-results-msg';
  let noResultEl = document.getElementById(noResultId);

  if (foundCount === 0 && grid) {
    if (!noResultEl) {
      noResultEl = document.createElement('div');
      noResultEl.id = noResultId;
      noResultEl.className = 'col-span-full stark-panel text-center py-14 px-4';
      const emptyMsg = filter === 'app'
        ? 'No apps have been added yet. Admins can add apps from Admin Panel -> Games & Apps Cards.'
        : 'Try searching for "RC25", "RC24", "RC20", or reset the filter.';
      noResultEl.innerHTML = `
        <div class="flex flex-col items-center max-w-sm mx-auto">
          <span class="material-icons text-3xl mb-2.5 text-[#949BA4]">search_off</span>
          <p class="font-semibold text-sm text-[#F2F3F5] mb-1">No items match this view</p>
          <p class="text-xs text-[#B5BAC1]">${emptyMsg}</p>
        </div>`;
      grid.appendChild(noResultEl);
    }
  } else if (noResultEl) {
    noResultEl.remove();
  }
};

window.toggleHomeCard = function (id) {
  if (!window.isAdmin) { alert('Only admin can hide/show cards.'); return; }
  if (!window.db) { alert('Database not ready.'); return; }

  const arr = Array.isArray(window.homeHiddenCards) ? window.homeHiddenCards.slice() : [];
  const idx = arr.indexOf(id);
  if (idx === -1) arr.push(id);
  else arr.splice(idx, 1);

  db.collection('siteConfig').doc('homeCards')
    .set({ hidden: arr }, { merge: true })
    .then(() => {
      window.homeHiddenCards = arr;
      window.renderAllHomeCards();
    })
    .catch(err => {
      console.error('toggleHomeCard error:', err);
      alert('Failed to update visibility: ' + err.message);
    });
};

window.openCustomModPlanModal = function (cardId) {
  const card = (window.customHomeCards || []).find(x => x.id === cardId);
  if (!card) return;

  const mPrice = Number(card.price1Month || card.price || 250);
  const yPrice = Number(card.price1Year || 600);
  const lPrice = Number(card.priceLifetime || 1000);
  const nameSafe = (card.name || '').replace(/'/g, "\\'");
  const iconSafe = (card.icon || 'assets/icons/stark-32.png').replace(/'/g, "\\'");

  let modal = document.getElementById('custom-mod-plan-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'custom-mod-plan-modal';
    modal.className = 'fixed inset-0 z-[9999] bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
    document.body.appendChild(modal);
  }

  const videoSection = (card.enablePreview !== false && card.videoUrl) ? `
    <div class="mb-4 rounded-lg overflow-hidden aspect-video bg-black border border-[#3F4147]">
      <iframe src="${window.getYoutubeEmbedUrl ? window.getYoutubeEmbedUrl(card.videoUrl, false) : card.videoUrl}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    </div>
  ` : '';

  modal.innerHTML = `
    <div class="w-full max-w-lg rounded-t-xl sm:rounded-xl p-5 bg-[#2B2D31] border border-[#3F4147] max-h-[90vh] overflow-y-auto shadow-2xl">
      <div class="flex items-center justify-between pb-4 border-b border-[#3F4147] mb-4">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${card.icon || 'assets/icons/stark-32.png'}" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147]" onerror="this.src='/assets/icons/stark-32.png'">
          <div class="min-w-0">
            <h3 class="text-base font-bold text-[#F2F3F5] truncate">${card.name}</h3>
            <p class="text-xs text-[#B5BAC1] truncate">${card.tag || 'VIP Mod Menu'}</p>
          </div>
        </div>
        <button type="button" onclick="document.getElementById('custom-mod-plan-modal').classList.add('hidden')" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] flex items-center justify-center text-[#B5BAC1] hover:text-[#F2F3F5] transition-colors">
          <span class="material-icons text-[18px]">close</span>
        </button>
      </div>

      ${videoSection}

      <div class="mb-4">
        <h4 class="text-xs font-semibold uppercase tracking-wider text-[#949BA4] mb-2.5">Select VIP Access Plan</h4>
        <div class="space-y-2.5">
          <button type="button" onclick="window.addCustomToCart('${card.id}', '1 Month Access', ${mPrice}, '${nameSafe}', '${iconSafe}'); document.getElementById('custom-mod-plan-modal').classList.add('hidden');"
               class="w-full text-left p-3.5 rounded-lg border border-[#3F4147] hover:border-[#5865F2] bg-[#313338] hover:bg-[#383A40] flex items-center justify-between transition-colors">
            <div>
              <div class="text-sm font-semibold text-[#F2F3F5]">1 Month Access</div>
              <div class="text-xs text-[#B5BAC1]">Standard VIP license &middot; Instant Delivery</div>
            </div>
            <div class="text-right">
              <span class="text-base font-bold text-[#F2F3F5]">₹${mPrice}</span>
              <span class="block text-[11px] text-[#9BA4F8] font-medium">Select &rarr;</span>
            </div>
          </button>

          <button type="button" onclick="window.addCustomToCart('${card.id}', '1 Year Access', ${yPrice}, '${nameSafe}', '${iconSafe}'); document.getElementById('custom-mod-plan-modal').classList.add('hidden');"
               class="w-full text-left p-3.5 rounded-lg border border-[#3F4147] hover:border-[#5865F2] bg-[#313338] hover:bg-[#383A40] flex items-center justify-between transition-colors">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-[#F2F3F5]">1 Year Access</span>
                <span class="stark-badge stark-badge-accent">Popular</span>
              </div>
              <div class="text-xs text-[#B5BAC1]">365 Days Access &middot; All Updates Included</div>
            </div>
            <div class="text-right">
              <span class="text-base font-bold text-[#F2F3F5]">₹${yPrice}</span>
              <span class="block text-[11px] text-[#9BA4F8] font-medium">Select &rarr;</span>
            </div>
          </button>

          <button type="button" onclick="window.addCustomToCart('${card.id}', 'Lifetime Access', ${lPrice}, '${nameSafe}', '${iconSafe}'); document.getElementById('custom-mod-plan-modal').classList.add('hidden');"
               class="w-full text-left p-3.5 rounded-lg border border-[#5865F2] bg-[#5865F2]/15 hover:bg-[#5865F2]/25 flex items-center justify-between transition-colors">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-[#F2F3F5]">Lifetime Access</span>
                <span class="stark-badge stark-badge-warning">Best Value</span>
              </div>
              <div class="text-xs text-[#B5BAC1]">Permanent Access &middot; Anti-ban &amp; 24/7 VIP Support</div>
            </div>
            <div class="text-right">
              <span class="text-base font-bold text-[#F2F3F5]">₹${lPrice}</span>
              <span class="block text-[11px] text-[#F6CB6C] font-medium">Select &rarr;</span>
            </div>
          </button>
        </div>
      </div>

      <div class="text-xs text-[#B5BAC1] bg-[#1E1F22] border border-[#3F4147] p-3 rounded-lg flex items-center gap-2">
        <span class="material-icons text-[#5865F2] text-[16px]">verified_user</span>
        <span>Secure UPI payment (FamPay/GPay/PhonePe) &amp; instant key delivery.</span>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
};

setTimeout(() => {
  if (document.getElementById('mods-grid')) {
    window.renderAllHomeCards();
  }
}, 50);

window.HomePage = HomePage;
