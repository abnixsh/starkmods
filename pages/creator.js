// pages/creator.js

/* =========================================
   1. CONFIGURATION & DATA
   ========================================= */

const ADMIN_CONTACT_LINK = "https://t.me/abnix5";

const CREATOR_PLANS = {
  P100: { code: 'P100', name: 'Starter', priceINR: 100, maxRequests: 20, periodDays: 30 },
  P300: { code: 'P300', name: 'Pro', priceINR: 300, maxRequests: 70, periodDays: 30 },
  P1000: { code: 'P1000', name: 'Elite', priceINR: 1000, maxRequests: null, periodDays: 60 }
};

const BOWLING_ACTIONS = {
  fast: ['Shaheen Afridi', 'Adam Milne', 'Mark Wood', 'Pat Cummins', 'Haris Rauf', 'Mitchell Starc', 'Jasprit Bumrah', 'Jofra Archer', 'Kagiso Rabada', 'Lasith Malinga'],
  medium: ['Arshdeep Singh', 'Hardik Pandya', 'Paul Collingwood', 'Bhuvneshwar Kumar', 'Shane Watson'],
  spin: ['Glenn Maxwell', 'Ravindra Jadeja', 'Axar Patel', 'Keshav Maharaj', 'Maheesh Theekshana', 'Shadab Khan', 'Kuldeep Yadav', 'Ish Sodhi', 'Yuzvendra Chahal', 'Wanindu Hasaranga', 'Shane Warne', 'Adam Zampa']
};

const TEAMS_DATA = {
  International: ["India", "Australia", "England", "West Indies", "Pakistan", "New Zealand", "Sri Lanka", "South Africa", "Bangladesh", "Afghanistan"],
  Leagues: {
    IPL: ["CSK", "Mumbai Indians", "RCB", "KKR", "SRH", "Rajasthan Royals", "Delhi Capitals", "Punjab Kings", "LSG", "Gujarat Titans"],
    PSL: ["Islamabad United", "Karachi Kings", "Lahore Qalandars", "Multan Sultans", "Peshawar Zalmi", "Quetta Gladiators"]
  },
  Masters: ["India Legends", "World Giants", "Asia Lions"]
};

// --- GLOBAL STATE ---
window.creatorSub = null;
window.currentPlayerGame = 'RC25';
window.currentJerseyGame = 'RC25';
window.teamBuilder = { mode: 'new', teamName: '', players: [] };
window.tempCustomFaceBase64 = null;

function ensureTeamBuilder() {
  if (!window.teamBuilder || !Array.isArray(window.teamBuilder.players)) {
    window.teamBuilder = { mode: 'new', teamName: '', players: [] };
  }
}

// --- FILE READER ---
window.readFileAsBase64 = function (file) {
  return new Promise((resolve, reject) => {
    if (!file) { reject(new Error("No file selected")); return; }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error("File read error"));
    reader.readAsDataURL(file);
  });
};

/* =========================================
   2. TEXT GENERATOR
   ========================================= */

function generateBotStatsText(p, index = null) {
  const prefix = index ? `${index}) ` : '';

  let txt = `${prefix}${p.name} (${p.role})\n` +
    `   Jersey No- ${p.jersey}\n` +
    `   Batting hand - ${p.batHand}\n` +
    `   Bowling hand - ${p.bowlHand}\n` +
    `   face - ${p.face}\n` +
    `   Type - ${p.batStyle}\n` +
    `   Timing - ${p.batTiming}\n` +
    `   Technique - ${p.batTechnique}\n` +
    `   Aggression - ${p.batAggression}`;

  if (['Bowler', 'All-Rounder', 'bowler', 'all-rounder'].includes(p.role)) {
    txt += `\n   Action - ${p.bowlAction}\n` +
      `   Skill - ${p.bowlSkill}\n` +
      `   Movement - ${p.bowlMovement}\n` +
      `   Bowl Type - ${p.bowlStyle}`;
  }
  return txt;
}

/* =========================================
   3. ROUTER & MENU
   ========================================= */

function CreatorPage() {
  const path = window.location.pathname;
  if (path === '/creator-player') return CreatorPlayerPage();
  if (path === '/creator-jersey') return CreatorJerseyPage();
  if (path === '/creator-team') return CreatorTeamPage();
  if (path === '/creator-history') return CreatorHistoryPage();
  if (path === '/creator-plans') return CreatorPlansPage();
  return CreatorMenuUI();
}

function CreatorMenuUI() {
  if (!window.currentUser) {
    return `
      <div class="max-w-md mx-auto py-14 text-center">
        <div class="stark-panel p-8">
          <div class="w-12 h-12 rounded-xl bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center mx-auto mb-4 text-[#9BA4F8]">
            <span class="material-icons text-[26px]">build</span>
          </div>
          <h1 class="text-xl font-bold text-[#F2F3F5] mb-2">Login Required</h1>
          <p class="text-sm text-[#B5BAC1] mb-6">Sign in with Google to access the Mod Creator studio.</p>
          <button type="button" onclick="window.googleLogin()" class="stark-btn-primary w-full py-2.5 text-sm">Login with Google</button>
        </div>
      </div>`;
  }

  setTimeout(() => { if (window.loadCreatorSubscription) window.loadCreatorSubscription(); }, 200);

  return `
    <div class="max-w-5xl mx-auto pb-12">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#3F4147]">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">Mod Creator</h1>
          <p class="text-xs sm:text-sm text-[#B5BAC1] mt-0.5">Submit custom players, squads, and jersey textures</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="window.router.navigateTo('/creator-plans')" class="stark-btn-secondary py-2 px-3.5 text-xs">
            Plans
          </button>
          <button type="button" onclick="window.router.navigateTo('/creator-history')" class="stark-btn-secondary py-2 px-3.5 text-xs">
            <span class="material-icons text-[16px]">history</span>
            <span>Request History</span>
          </button>
        </div>
      </div>

      <div id="creator-sub-status" class="mb-6"></div>

      <div class="grid sm:grid-cols-3 gap-5">
        <button type="button" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-6 text-left transition-colors" onclick="window.router.navigateTo('/creator-player')">
          <div class="w-11 h-11 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center text-[#9BA4F8] mb-4">
            <span class="material-icons text-[22px]">person_add</span>
          </div>
          <div class="font-bold text-base text-[#F2F3F5] mb-1">Custom Player</div>
          <div class="text-xs text-[#B5BAC1]">Create a single player with stats &amp; face</div>
        </button>

        <button type="button" id="btn-feature-team" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-6 text-left transition-colors relative" onclick="window.goToCreatorTeam()">
          <div class="w-11 h-11 rounded-lg bg-[#23A55A]/15 border border-[#23A55A]/30 flex items-center justify-center text-[#5CD28A] mb-4">
            <span class="material-icons text-[22px]">groups</span>
          </div>
          <div class="font-bold text-base text-[#F2F3F5] mb-1">Custom Team</div>
          <div class="text-xs text-[#B5BAC1]">Build full squads up to 15 players</div>
        </button>

        <button type="button" id="btn-feature-jersey" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-6 text-left transition-colors relative" onclick="window.goToCreatorJersey()">
          <div class="w-11 h-11 rounded-lg bg-[#F0B232]/15 border border-[#F0B232]/30 flex items-center justify-center text-[#F6CB6C] mb-4">
            <span class="material-icons text-[22px]">checkroom</span>
          </div>
          <div class="font-bold text-base text-[#F2F3F5] mb-1">Custom Jersey</div>
          <div class="text-xs text-[#B5BAC1]">Upload custom team jersey textures</div>
        </button>
      </div>
    </div>`;
}

/* =========================================
   4. UI COMPONENTS
   ========================================= */

function renderTeamSelectorHTML(idPrefix) {
  const categories = Object.keys(TEAMS_DATA);
  const content = categories.map(cat => {
    if (Array.isArray(TEAMS_DATA[cat])) {
      return `
        <div class="border-b border-[#3F4147] last:border-0">
          <div class="px-3 py-1.5 bg-[#1E1F22] text-[10px] font-semibold uppercase tracking-wider text-[#949BA4] sticky top-0">${cat}</div>
          ${TEAMS_DATA[cat].map(t => `<div onclick="window.selectTeam('${idPrefix}', '${t}')" class="px-3 py-2 text-xs text-[#F2F3F5] cursor-pointer hover:bg-[#383A40] transition-colors">${t}</div>`).join('')}
        </div>`;
    } else {
      return Object.keys(TEAMS_DATA[cat]).map(sub => `
        <div class="border-b border-[#3F4147] last:border-0">
          <div class="px-3 py-1.5 bg-[#1E1F22] text-[10px] font-semibold uppercase tracking-wider text-[#949BA4] sticky top-0">${sub}</div>
          ${TEAMS_DATA[cat][sub].map(t => `<div onclick="window.selectTeam('${idPrefix}', '${t}')" class="px-3 py-2 text-xs text-[#F2F3F5] cursor-pointer hover:bg-[#383A40] transition-colors">${t}</div>`).join('')}
        </div>`).join('');
    }
  }).join('');

  return `
    <div class="relative">
      <input id="${idPrefix}-team" type="text" readonly placeholder="Select Team" class="form-input w-full h-11 cursor-pointer"
             onclick="document.getElementById('${idPrefix}-team-dropdown').classList.toggle('hidden')">
      <div id="${idPrefix}-team-dropdown" class="hidden absolute top-full left-0 w-full bg-[#2B2D31] border border-[#3F4147] rounded-lg shadow-2xl z-50 mt-1 max-h-60 overflow-y-auto custom-scrollbar">
        ${content}
      </div>
    </div>`;
}
window.selectTeam = function (p, t) {
  document.getElementById(`${p}-team`).value = t;
  document.getElementById(`${p}-team-dropdown`).classList.add('hidden');
};

function renderFaceSelectorHTML(idPrefix) {
  return `
    <div class="bg-[#1E1F22] rounded-lg p-3 border border-[#3F4147]">
      <div class="flex gap-1.5 mb-3">
        <button type="button" onclick="window.switchFaceTab('${idPrefix}', 'preset')" id="${idPrefix}-btn-preset"
                class="flex-1 py-1.5 text-xs font-semibold rounded-md bg-[#5865F2] text-white transition-colors">Preset</button>
        <button type="button" onclick="window.switchFaceTab('${idPrefix}', 'custom')" id="${idPrefix}-btn-custom"
                class="flex-1 py-1.5 text-xs font-semibold rounded-md bg-[#2B2D31] text-[#B5BAC1] hover:text-[#F2F3F5] transition-colors">Custom</button>
      </div>
      <div id="${idPrefix}-view-preset">
        <input id="${idPrefix}-face-display" type="text" readonly placeholder="Select Face" class="form-input w-full text-xs mb-2">
        <div class="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto custom-scrollbar pr-1">
          ${Array.from({ length: 80 }, (_, i) => i + 1).map(i => `
            <div onclick="window.selectFace('${idPrefix}', ${i})"
                 class="cursor-pointer aspect-square border border-[#3F4147] hover:border-[#5865F2] rounded-md overflow-hidden bg-[#2B2D31] transition-colors">
              <img src="assets/faces/face_${i}.png" class="w-full h-full object-cover" loading="lazy"
                   onerror="this.src='https://placehold.co/60x60/2B2D31/B5BAC1?text=${i}'">
            </div>`).join('')}
        </div>
      </div>
      <div id="${idPrefix}-view-custom" class="hidden text-center py-5">
        <label class="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BA4F8] hover:text-[#F2F3F5] bg-[#2B2D31] border border-[#3F4147] px-3.5 py-2 rounded-lg transition-colors">
          <span class="material-icons text-[16px]">upload</span>
          <span>Upload Photo</span>
          <input id="${idPrefix}-face-file" type="file" accept="image/*" class="hidden" onchange="window.handleCustomFaceUpload('${idPrefix}', this)">
        </label>
        <div id="${idPrefix}-custom-preview" class="text-xs text-[#949BA4] mt-2 truncate">No file selected</div>
      </div>
    </div>`;
}

window.switchFaceTab = function (p, t) {
  const pre = document.getElementById(`${p}-view-preset`);
  const cus = document.getElementById(`${p}-view-custom`);
  const btnP = document.getElementById(`${p}-btn-preset`);
  const btnC = document.getElementById(`${p}-btn-custom`);
  const disp = document.getElementById(`${p}-face-display`);

  if (t === 'preset') {
    pre.classList.remove('hidden');
    cus.classList.add('hidden');
    btnP.className = 'flex-1 py-1.5 text-xs font-semibold rounded-md bg-[#5865F2] text-white transition-colors';
    btnC.className = 'flex-1 py-1.5 text-xs font-semibold rounded-md bg-[#2B2D31] text-[#B5BAC1] hover:text-[#F2F3F5] transition-colors';
    if (disp) disp.dataset.isCustom = 'false';
  } else {
    cus.classList.remove('hidden');
    pre.classList.add('hidden');
    btnC.className = 'flex-1 py-1.5 text-xs font-semibold rounded-md bg-[#5865F2] text-white transition-colors';
    btnP.className = 'flex-1 py-1.5 text-xs font-semibold rounded-md bg-[#2B2D31] text-[#B5BAC1] hover:text-[#F2F3F5] transition-colors';
    if (disp) disp.dataset.isCustom = 'true';
  }
};

window.selectFace = function (p, id) {
  const d = document.getElementById(`${p}-face-display`);
  if (d) {
    d.value = `Face ${id}`;
    d.dataset.faceId = id;
    d.dataset.isCustom = 'false';
  }
};

window.handleCustomFaceUpload = async function (p, inp) {
  if (inp.files[0]) {
    try {
      const b64 = await window.readFileAsBase64(inp.files[0]);
      document.getElementById(`${p}-custom-preview`).innerText = inp.files[0].name;
      document.getElementById(`${p}-face-display`).value = 'Custom Upload';
      if (p === 'cp') window.tempCustomFaceBase64 = b64;
      else inp.dataset.tempB64 = b64;
    } catch (e) {
      alert(e.message);
    }
  }
};

window.updateBowlingOptions = function (p) {
  const r = document.getElementById(`${p}-type`).value;
  const s = document.getElementById(`${p}-bowling-section`);
  if (['Bowler', 'All-Rounder'].includes(r)) {
    s.classList.remove('hidden');
    window.updateBowlingActions(p);
  } else {
    s.classList.add('hidden');
  }
};

window.updateBowlingActions = function (p) {
  const s = document.getElementById(`${p}-bowl-type`).value;
  const sel = document.getElementById(`${p}-bowl-action`);
  const k = s === 'Fast' ? 'fast' : (s === 'Spin' ? 'spin' : 'medium');
  sel.innerHTML = (BOWLING_ACTIONS[k] || []).map(a => `<option value="${a}">${a}</option>`).join('');
};

const numInput = (id, label) => `
  <div>
    <label class="block text-[10px] font-semibold mb-1 text-[#B5BAC1] uppercase tracking-wider">${label} (0-99)</label>
    <input id="${id}" type="number" min="0" max="99" class="form-input w-full h-10 text-xs font-semibold" placeholder="99">
  </div>`;

/* =========================================
   5. CUSTOM PLAYER PAGE
   ========================================= */

function CreatorPlayerPage() {
  if (!window.currentUser) { setTimeout(() => window.router.navigateTo('/creator'), 50); return ''; }
  const g = window.currentPlayerGame || 'RC25';
  setTimeout(() => { if (window.loadCreatorSubscription) window.loadCreatorSubscription(); }, 200);

  const gameBtn = (id, label) => `
    <button type="button" onclick="window.setPlayerGame('${id}')"
            class="px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${g === id ? 'bg-[#5865F2] text-white' : 'bg-[#2B2D31] border border-[#3F4147] text-[#B5BAC1] hover:text-[#F2F3F5] hover:bg-[#383A40]'}">
      ${label}
    </button>`;

  return `
    <div class="max-w-3xl mx-auto pb-12">
      <div class="flex justify-between items-center mb-5">
        <h1 class="text-2xl font-bold text-[#F2F3F5]">Custom Player</h1>
        <button type="button" onclick="window.router.navigateTo('/creator')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>
      <div class="flex gap-2 mb-5 overflow-x-auto pb-1">${gameBtn('RC25', 'RC25')}${gameBtn('RC24', 'RC24')}${gameBtn('RCSwipe', 'RC Swipe')}</div>

      <div class="stark-panel p-5 sm:p-7">
        <form onsubmit="window.submitCustomPlayer(event)" class="space-y-5">
          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-[11px] font-semibold mb-1.5 text-[#B5BAC1] uppercase tracking-wider">Team</label>
              ${renderTeamSelectorHTML('cp')}
            </div>
            <div>
              <label class="block text-[11px] font-semibold mb-1.5 text-[#B5BAC1] uppercase tracking-wider">Name</label>
              <input id="cp-name" type="text" class="form-input w-full h-11" placeholder="Enter Name">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div class="space-y-4">
              <div>
                <label class="block text-[11px] font-semibold mb-1.5 text-[#B5BAC1] uppercase tracking-wider">Role</label>
                <select id="cp-type" class="form-input w-full h-11 font-semibold" onchange="window.updateBowlingOptions('cp')">
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="All-Rounder">All-Rounder</option>
                  <option value="Keeper">Wicket Keeper</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-semibold mb-1.5 text-[#B5BAC1] uppercase tracking-wider">Hands</label>
                <div class="grid grid-cols-2 gap-2.5">
                  <select id="cp-bat-hand" class="form-input w-full text-xs h-10">
                    <option value="Right">Right Bat</option>
                    <option value="Left">Left Bat</option>
                  </select>
                  <select id="cp-bowl-hand" class="form-input w-full text-xs h-10">
                    <option value="Right">Right Bowl</option>
                    <option value="Left">Left Bowl</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-semibold mb-1.5 text-[#B5BAC1] uppercase tracking-wider">Jersey Number</label>
                <input id="cp-jersey" type="number" class="form-input w-full text-xs h-10" placeholder="18">
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-semibold mb-1.5 text-[#B5BAC1] uppercase tracking-wider">Face</label>
              ${renderFaceSelectorHTML('cp')}
            </div>
          </div>

          <div class="bg-[#313338] p-4 rounded-lg border border-[#3F4147]">
            <h3 class="text-xs font-bold uppercase tracking-wider text-[#9BA4F8] mb-3">Batting Skill</h3>
            <div class="mb-3">
              <label class="block text-[10px] font-semibold mb-1 text-[#B5BAC1] uppercase">Style</label>
              <select id="cp-bat-type" class="form-input w-full text-xs font-semibold h-10">
                <option value="Balanced">Balanced</option>
                <option value="Radical">Radical</option>
                <option value="Brute">Brute</option>
                <option value="Defensive">Defensive</option>
              </select>
            </div>
            <div class="grid grid-cols-3 gap-2.5">
              ${numInput('cp-timing', 'Timing')}
              ${numInput('cp-aggression', 'Aggression')}
              ${numInput('cp-technique', 'Technique')}
            </div>
          </div>

          <div id="cp-bowling-section" class="hidden bg-[#313338] p-4 rounded-lg border border-[#3F4147]">
            <h3 class="text-xs font-bold uppercase tracking-wider text-[#5CD28A] mb-3">Bowling Skill</h3>
            <div class="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label class="block text-[10px] font-semibold mb-1 text-[#B5BAC1] uppercase">Style</label>
                <select id="cp-bowl-type" class="form-input w-full text-xs h-10" onchange="window.updateBowlingActions('cp')">
                  <option value="Fast">Fast</option>
                  <option value="Medium">Medium</option>
                  <option value="Spin">Spin</option>
                </select>
              </div>
              <div>
                <label class="block text-[10px] font-semibold mb-1 text-[#B5BAC1] uppercase">Action</label>
                <select id="cp-bowl-action" class="form-input w-full text-xs font-semibold h-10"></select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              ${numInput('cp-bowl-move', 'Movement')}
              ${numInput('cp-bowl-skill', 'Accuracy')}
            </div>
          </div>

          <button type="submit" class="stark-btn-primary w-full py-3 text-sm">Submit Request</button>
        </form>
      </div>
    </div>`;
}

/* =========================================
   6. CUSTOM TEAM PAGE
   ========================================= */

function CreatorTeamPage() {
  if (!window.currentUser) { setTimeout(() => window.router.navigateTo('/creator'), 50); return ''; }
  ensureTeamBuilder();

  const numInputCompact = (id, label) => `
    <div>
      <label class="text-[10px] font-semibold text-[#B5BAC1] uppercase mb-1 block">${label}</label>
      <input id="${id}" type="number" min="0" max="99" class="form-input w-full h-10 text-xs font-semibold" placeholder="80">
    </div>`;

  return `
    <div class="max-w-4xl mx-auto pb-12 space-y-5">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-[#F2F3F5]">Team Builder</h1>
        <button type="button" onclick="window.router.navigateTo('/creator')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>

      <div class="stark-panel p-5 sm:p-6">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-[#949BA4] mb-4">Step 1: Details</h2>
        <div class="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1.5">Team Name</label>
            <input id="ct-team-name" type="text" class="form-input w-full h-11" placeholder="e.g. Stark XI">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1.5">Short Name</label>
            <input id="ct-team-short" type="text" maxlength="3" class="form-input w-full h-11 uppercase" placeholder="STK">
          </div>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1.5">Jersey</label>
            <input id="ct-jersey-file" type="file" accept="image/*" class="text-xs w-full">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1.5">Logo</label>
            <input id="ct-logo-file" type="file" accept="image/*" class="text-xs w-full">
          </div>
        </div>
      </div>

      <div class="stark-panel p-5 sm:p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-[#949BA4]">Step 2: Squad</h2>
          <span class="stark-badge stark-badge-accent" id="squad-count">0/15</span>
        </div>
        <button type="button" onclick="window.openPlayerModal()" class="stark-btn-primary w-full py-3 mb-4 text-sm">
          <span class="material-icons text-[18px]">person_add</span>
          <span>Add Player</span>
        </button>
        <div id="ct-players-list" class="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
          <div class="text-center text-[#949BA4] text-xs py-4">Squad is empty.</div>
        </div>
      </div>

      <button type="button" onclick="window.submitCustomTeam()" class="stark-btn-primary w-full py-3.5 text-sm">
        Submit Team Request
      </button>
    </div>

    <div id="player-modal" class="fixed inset-0 z-[999] hidden flex items-center justify-center p-0 sm:p-4">
      <div class="absolute inset-0 bg-black/80" onclick="window.closePlayerModal()"></div>
      <div class="relative bg-[#2B2D31] border border-[#3F4147] w-full sm:max-w-lg h-full sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <div class="p-4 border-b border-[#3F4147] flex justify-between items-center">
          <h3 class="font-bold text-base text-[#F2F3F5]">Add Player</h3>
          <button type="button" onclick="window.closePlayerModal()" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] text-[#B5BAC1] flex items-center justify-center">
            <span class="material-icons text-[18px]">close</span>
          </button>
        </div>
        <div class="p-4 overflow-y-auto custom-scrollbar space-y-4 flex-1">
          <div class="grid grid-cols-2 gap-3">
            <input id="tp-name" class="form-input w-full font-semibold h-11" placeholder="Player Name">
            <input id="tp-jersey" type="number" class="form-input w-full h-11" placeholder="Jersey No.">
          </div>
          <select id="tp-type" class="form-input w-full font-semibold h-11" onchange="window.updateBowlingOptions('tp')">
            <option value="Batsman">Batsman</option>
            <option value="Bowler">Bowler</option>
            <option value="All-Rounder">All-Rounder</option>
            <option value="Keeper">Wicket Keeper</option>
          </select>
          <div class="grid grid-cols-2 gap-3">
            <select id="tp-bat-hand" class="form-input h-10 text-xs">
              <option value="Right">Right Bat</option>
              <option value="Left">Left Bat</option>
            </select>
            <select id="tp-bowl-hand" class="form-input h-10 text-xs">
              <option value="Right">Right Bowl</option>
              <option value="Left">Left Bowl</option>
            </select>
          </div>
          <div>
            <label class="text-[11px] font-semibold uppercase tracking-wider text-[#B5BAC1] mb-1.5 block">Face</label>
            ${renderFaceSelectorHTML('tp')}
          </div>
          <div class="bg-[#313338] border border-[#3F4147] p-4 rounded-lg">
            <div class="flex justify-between items-center mb-3">
              <span class="font-bold text-xs text-[#9BA4F8] uppercase">Batting</span>
              <select id="tp-bat-type" class="form-input text-xs py-1 px-2">
                <option value="Balanced">Balanced</option>
                <option value="Radical">Radical</option>
                <option value="Brute">Brute</option>
                <option value="Defensive">Defensive</option>
              </select>
            </div>
            <div class="grid grid-cols-3 gap-2">
              ${numInputCompact('tp-timing', 'Timing')}
              ${numInputCompact('tp-aggression', 'Aggr')}
              ${numInputCompact('tp-technique', 'Technique')}
            </div>
          </div>
          <div id="tp-bowling-section" class="hidden bg-[#313338] border border-[#3F4147] p-4 rounded-lg">
            <div class="flex justify-between items-center gap-2 mb-3">
              <span class="font-bold text-xs text-[#5CD28A] uppercase">Bowling</span>
              <div class="flex gap-1.5">
                <select id="tp-bowl-type" class="form-input text-xs py-1 px-2" onchange="window.updateBowlingActions('tp')">
                  <option value="Fast">Fast</option>
                  <option value="Medium">Medium</option>
                  <option value="Spin">Spin</option>
                </select>
                <select id="tp-bowl-action" class="form-input text-xs py-1 px-2 max-w-[130px]"></select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              ${numInputCompact('tp-bowl-move', 'Movement')}
              ${numInputCompact('tp-bowl-skill', 'Skill')}
            </div>
          </div>
        </div>
        <div class="p-4 border-t border-[#3F4147] bg-[#2B2D31]">
          <button type="button" onclick="window.addTeamPlayer()" class="stark-btn-primary w-full py-3 text-sm">Confirm &amp; Add</button>
        </div>
      </div>
    </div>`;
}

window.openPlayerModal = function () { document.getElementById('player-modal').classList.remove('hidden'); };
window.closePlayerModal = function () { document.getElementById('player-modal').classList.add('hidden'); };

window.addTeamPlayer = function () {
  ensureTeamBuilder();
  if (window.teamBuilder.players.length >= 15) { alert('Squad full.'); return; }

  const name = document.getElementById('tp-name').value.trim();
  if (!name) { alert('Enter Name'); return; }

  const role = document.getElementById('tp-type').value;
  const isBowler = ['Bowler', 'All-Rounder'].includes(role);
  const faceDisplay = document.getElementById('tp-face-display');
  const customFaceB64 = document.getElementById('tp-face-file').dataset.tempB64 || null;

  if (!faceDisplay.value && !customFaceB64) { alert('Select Face'); return; }

  const p = {
    name, role,
    jersey: document.getElementById('tp-jersey').value || '0',
    face: faceDisplay.dataset.isCustom === 'true' ? 'Custom Upload' : `Face ${faceDisplay.dataset.faceId || 'Random'}`,
    batHand: document.getElementById('tp-bat-hand').value,
    bowlHand: document.getElementById('tp-bowl-hand').value,
    batStyle: document.getElementById('tp-bat-type').value,
    batTiming: document.getElementById('tp-timing').value || '80',
    batAggression: document.getElementById('tp-aggression').value || '80',
    batTechnique: document.getElementById('tp-technique').value || '80',
    bowlStyle: isBowler ? document.getElementById('tp-bowl-type').value : 'N/A',
    bowlAction: isBowler ? document.getElementById('tp-bowl-action').value : 'N/A',
    bowlMovement: isBowler ? document.getElementById('tp-bowl-move').value || '0' : '0',
    bowlSkill: isBowler ? document.getElementById('tp-bowl-skill').value || '0' : '0'
  };

  if (customFaceB64) p.customFaceBase64 = customFaceB64;
  window.teamBuilder.players.push(p);

  document.getElementById('tp-name').value = '';
  document.getElementById('tp-face-display').value = '';
  delete document.getElementById('tp-face-file').dataset.tempB64;
  window.closePlayerModal();
  window.renderTeamPlayersList();
};

window.renderTeamPlayersList = function () {
  const list = document.getElementById('ct-players-list');
  document.getElementById('squad-count').innerText = `${window.teamBuilder.players.length}/15`;
  if (!window.teamBuilder.players.length) {
    list.innerHTML = `<div class="text-center text-[#949BA4] text-xs py-4">Squad is empty.</div>`;
    return;
  }
  list.innerHTML = window.teamBuilder.players.map((p, i) => `
    <div class="flex justify-between items-center bg-[#313338] px-3.5 py-2.5 rounded-lg border border-[#3F4147]">
      <span class="font-semibold text-xs text-[#F2F3F5]">${i + 1}. ${p.name} <span class="text-[#B5BAC1] font-normal">(${p.role})</span></span>
      <button type="button" onclick="window.removeTeamPlayer(${i})" class="text-[#F2797D] hover:text-white text-xs font-bold px-2 py-0.5 rounded hover:bg-[#DA373C]/20">Remove</button>
    </div>`).join('');
};
window.removeTeamPlayer = function (i) { window.teamBuilder.players.splice(i, 1); window.renderTeamPlayersList(); };

window.submitCustomTeam = async function () {
  if (!window.checkCreatorSubForTeam()) return;
  const tName = document.getElementById('ct-team-name').value.trim();
  if (!tName || !window.teamBuilder.players.length) { alert('Missing Details'); return; }

  try {
    const j = document.getElementById('ct-jersey-file').files[0];
    const l = document.getElementById('ct-logo-file').files[0];
    const btn = document.querySelector('button[onclick="window.submitCustomTeam()"]');
    if (btn) btn.disabled = true;
    let jB = null, lB = null;
    if (j) jB = await window.readFileAsBase64(j);
    if (l) lB = await window.readFileAsBase64(l);

    const summary = window.teamBuilder.players.map((p, i) => generateBotStatsText(p, i + 1)).join('\n\n----------------\n\n');

    const data = {
      type: 'team', userId: window.currentUser.uid, email: window.currentUser.email, userName: window.currentUser.displayName,
      teamName: tName, teamShortName: document.getElementById('ct-team-short').value,
      mode: 'new', players: window.teamBuilder.players,
      squadSummary: summary,
      createdAt: new Date().toISOString()
    };

    await db.collection('modRequests').add({ ...data, status: 'pending', timestamp: firebase.firestore.FieldValue.serverTimestamp() });
    await window.incrementCreatorUsage();
    try { await fetch('/api/custom-team', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, jerseyBase64: jB, logoBase64: lB }) }); } catch (err) {}
    alert('Request Sent!');
    window.router.navigateTo('/creator-history');
  } catch (e) {
    alert(e.message);
    const btn = document.querySelector('button[onclick="window.submitCustomTeam()"]');
    if (btn) btn.disabled = false;
  }
};

window.submitCustomPlayer = async function (evt) {
  evt.preventDefault();
  if (!window.checkCreatorSubBeforeRequest()) return;
  try {
    const isBowler = ['Bowler', 'All-Rounder'].includes(document.getElementById('cp-type').value);
    const faceDisplay = document.getElementById('cp-face-display');
    const teamInput = document.getElementById('cp-team').value;

    if (!teamInput) { alert('Select a Team'); return; }

    const p = {
      name: document.getElementById('cp-name').value,
      role: document.getElementById('cp-type').value,
      face: faceDisplay.dataset.isCustom === 'true' ? 'Custom' : `Face ${faceDisplay.dataset.faceId || 'Random'}`,
      jersey: document.getElementById('cp-jersey').value || '0',
      batHand: document.getElementById('cp-bat-hand').value,
      bowlHand: document.getElementById('cp-bowl-hand').value,
      batStyle: document.getElementById('cp-bat-type').value,
      batTiming: document.getElementById('cp-timing').value || '80',
      batAggression: document.getElementById('cp-aggression').value || '80',
      batTechnique: document.getElementById('cp-technique').value || '80',
      bowlStyle: isBowler ? document.getElementById('cp-bowl-type').value : 'N/A',
      bowlAction: isBowler ? document.getElementById('cp-bowl-action').value : 'N/A',
      bowlMovement: isBowler ? document.getElementById('cp-bowl-move').value || '0' : '0',
      bowlSkill: isBowler ? document.getElementById('cp-bowl-skill').value || '0' : '0'
    };

    const summary = `Game: ${window.currentPlayerGame}\nTeam: ${teamInput}\n\n` + generateBotStatsText(p);

    const data = {
      type: 'player', gameId: window.currentPlayerGame, userId: window.currentUser.uid, email: window.currentUser.email,
      userName: window.currentUser.displayName, createdAt: new Date().toISOString(),
      teamName: teamInput, playerName: p.name,
      playerDetails: p, playerSummary: summary,
      customFaceBase64: faceDisplay.dataset.isCustom === 'true' ? window.tempCustomFaceBase64 : null
    };

    await db.collection('modRequests').add({ ...data, status: 'pending', timestamp: firebase.firestore.FieldValue.serverTimestamp() });
    await window.incrementCreatorUsage();
    try { await fetch('/api/custom-player', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); } catch (err) {}
    alert('Request Sent!');
    window.router.navigateTo('/creator-history');
  } catch (e) {
    alert(e.message);
  }
};

window.submitCustomJersey = async function (e) {
  e.preventDefault();
  try {
    const f = document.getElementById('cj-file').files[0];
    if (!f) throw new Error('File?');
    const b64 = await window.readFileAsBase64(f);
    const d = { type: 'jersey', userId: window.currentUser.uid, teamName: document.getElementById('cj-team').value, createdAt: new Date().toISOString() };
    await db.collection('modRequests').add({ ...d, status: 'pending' });
    await fetch('/api/custom-jersey', { method: 'POST', body: JSON.stringify({ ...d, jerseyBase64: b64 }) });
    alert('Sent!');
    window.router.navigateTo('/creator-history');
  } catch (x) {
    alert(x.message);
  }
};

/* =========================================
   7. JERSEY, HISTORY & PLANS
   ========================================= */

function CreatorJerseyPage() {
  if (!window.currentUser) { setTimeout(() => window.router.navigateTo('/creator'), 50); return ''; }
  return `
    <div class="max-w-3xl mx-auto pb-12">
      <div class="flex justify-between items-center mb-5">
        <h1 class="text-2xl font-bold text-[#F2F3F5]">Custom Jersey</h1>
        <button type="button" onclick="window.router.navigateTo('/creator')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>
      <div class="stark-panel p-5 sm:p-7">
        <form onsubmit="window.submitCustomJersey(event)" class="space-y-5">
          <div>
            <label class="block text-[11px] font-semibold mb-1.5 uppercase tracking-wider text-[#B5BAC1]">Team Name</label>
            ${renderTeamSelectorHTML('cj')}
          </div>
          <div>
            <label class="block text-[11px] font-semibold mb-1.5 uppercase tracking-wider text-[#B5BAC1]">Jersey Texture (PNG)</label>
            <input id="cj-file" type="file" accept="image/*" class="text-xs w-full">
          </div>
          <button type="submit" class="bg-[#23A55A] hover:bg-[#1E8E4D] text-white w-full py-3 rounded-lg font-semibold text-sm transition-colors">
            Submit Jersey
          </button>
        </form>
      </div>
    </div>`;
}

function CreatorHistoryPage() {
  if (!window.currentUser) { setTimeout(() => window.router.navigateTo('/'), 50); return ''; }
  if (window.historyUnsubscribe) window.historyUnsubscribe();

  setTimeout(() => {
    const container = document.getElementById('creator-history');
    if (!container) return;
    window.historyUnsubscribe = db.collection('modRequests').where('userId', '==', window.currentUser.uid).onSnapshot(snap => {
      if (snap.empty) {
        container.innerHTML = `<div class="stark-panel text-center py-10 text-[#949BA4] text-sm">No requests yet.</div>`;
        return;
      }
      const docs = [];
      snap.forEach(d => docs.push(d.data()));
      docs.sort((a, b) => (b.timestamp?.toMillis?.() || 0) - (a.timestamp?.toMillis?.() || 0));
      container.innerHTML = docs.map(r => {
        const status = r.status || 'pending';
        const statusLabel = status === 'pending' ? 'Pending (< 24h)' : status;
        const badgeCls = status === 'approved' ? 'stark-badge-success' : (status === 'rejected' ? 'stark-badge-danger' : 'stark-badge-warning');
        const downloadBtn = (status === 'approved' && r.downloadUrl)
          ? `<a href="${r.downloadUrl}" target="_blank" rel="noopener noreferrer" class="stark-btn-primary w-full py-2 text-xs mt-3">Download Mod</a>`
          : '';
        const helpBtn = (status === 'pending')
          ? `<a href="${ADMIN_CONTACT_LINK}" target="_blank" rel="noopener noreferrer" class="stark-btn-secondary w-full py-2 text-xs mt-3">Help / Contact Admin</a>`
          : '';

        return `
          <div class="stark-card p-4">
            <div class="flex justify-between items-start gap-3">
              <div class="min-w-0">
                <div class="font-semibold text-sm text-[#F2F3F5] truncate">${r.type === 'team' ? r.teamName : (r.playerName || r.teamName)}</div>
                <div class="text-xs text-[#B5BAC1] mt-0.5">${new Date(r.createdAt).toLocaleDateString()} &middot; ${r.gameId || 'RC25'}</div>
              </div>
              <span class="stark-badge ${badgeCls} uppercase">${statusLabel}</span>
            </div>
            ${downloadBtn}
            ${helpBtn}
          </div>`;
      }).join('');
    });
  }, 100);

  return `
    <div class="max-w-3xl mx-auto pb-12">
      <div class="flex items-center justify-between mb-5">
        <h1 class="text-2xl font-bold text-[#F2F3F5]">Request History</h1>
        <button type="button" onclick="window.router.navigateTo('/creator')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>
      <div id="creator-history" class="space-y-3"></div>
    </div>`;
}

function CreatorPlansPage() {
  if (!window.currentUser) return '';
  return `
    <div class="max-w-4xl mx-auto pb-12">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">Choose Plan</h1>
        <button type="button" onclick="window.router.navigateTo('/creator')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>
      <div class="grid md:grid-cols-3 gap-5">
        ${['P100', 'P300', 'P1000'].map(c => {
          const p = CREATOR_PLANS[c];
          const isPro = c === 'P300';
          return `
            <div class="stark-card ${isPro ? 'border-[#5865F2]' : ''} p-6 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <h3 class="text-lg font-bold text-[#F2F3F5]">${p.name}</h3>
                  ${isPro ? '<span class="stark-badge stark-badge-accent">Popular</span>' : ''}
                </div>
                <div class="text-3xl font-extrabold text-[#F2F3F5] mb-3">₹${p.priceINR}</div>
                <ul class="text-xs text-[#B5BAC1] space-y-1.5 mb-6">
                  <li>&bull; ${p.maxRequests ? `${p.maxRequests} Requests` : 'Unlimited Requests'}</li>
                  <li>&bull; Valid for ${p.periodDays} Days</li>
                </ul>
              </div>
              <button type="button" onclick="window.buyCreatorPlan('${c}')" class="${isPro ? 'stark-btn-primary' : 'stark-btn-secondary'} w-full py-2.5 text-sm">
                Select ${p.name}
              </button>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

window.buyCreatorPlan = function (code) {
  const p = CREATOR_PLANS[code];
  window.cart = [{ gameId: `sub_${code}`, gameName: 'Creator Sub', planName: p.name, price: p.priceINR, image: 'assets/icons/icon_site.jpg', subPlanCode: code }];
  if (window.updateCartBadge) window.updateCartBadge();
  window.router.navigateTo('/checkout');
};

window.checkCreatorSubBeforeRequest = function () {
  if (!window.creatorSub || window.creatorSub.status !== 'active') {
    if (confirm('Plan Required.')) window.router.navigateTo('/creator-plans');
    return false;
  }
  if (window.creatorSub.maxRequests && window.creatorSub.usedRequests >= window.creatorSub.maxRequests) {
    alert('Limit reached.');
    return false;
  }
  return true;
};

window.checkCreatorSubForTeam = function () {
  if (!window.checkCreatorSubBeforeRequest()) return false;
  if (window.creatorSub.planCode === 'P100') {
    if (confirm('Upgrade to Pro?')) window.buyCreatorPlan('P300');
    return false;
  }
  return true;
};

window.loadCreatorSubscription = function () {
  if (!window.currentUser) return;
  db.collection('creatorSubs').doc(window.currentUser.uid).onSnapshot(snap => {
    window.creatorSub = snap.data();
    const el = document.getElementById('creator-sub-status');
    if (el && window.creatorSub) {
      el.innerHTML = `
        <div class="stark-card px-4 py-3 flex items-center gap-2.5 text-sm">
          <span class="material-icons text-[#5CD28A] text-[18px]">verified</span>
          <span class="font-semibold text-[#F2F3F5]">${window.creatorSub.planCode} Plan</span>
          <span class="text-[#949BA4]">&middot;</span>
          <span class="text-[#B5BAC1]">${window.creatorSub.usedRequests}/${window.creatorSub.maxRequests || '∞'} Requests</span>
        </div>`;
    }
  });
};

window.incrementCreatorUsage = async function () {
  if (!window.currentUser) return;
  db.collection('creatorSubs').doc(window.currentUser.uid).update({ usedRequests: firebase.firestore.FieldValue.increment(1) });
};

window.goToCreatorJersey = function () { if (window.checkCreatorSubBeforeRequest()) window.router.navigateTo('/creator-jersey'); };
window.goToCreatorTeam = function () { if (window.checkCreatorSubForTeam()) window.router.navigateTo('/creator-team'); };
window.setPlayerGame = function (id) { window.currentPlayerGame = id; window.router.handleRoute('/creator-player'); };

window.CreatorPage = CreatorPage;
window.CreatorMenuUI = CreatorMenuUI;
window.CreatorPlayerPage = CreatorPlayerPage;
window.CreatorJerseyPage = CreatorJerseyPage;
window.CreatorTeamPage = CreatorTeamPage;
window.CreatorHistoryPage = CreatorHistoryPage;
window.CreatorPlansPage = CreatorPlansPage;
