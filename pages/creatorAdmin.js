// pages/creatorAdmin.js
// Stark Mods - Mod Creator Admin Studio (Discord Dark)

const CREATOR_PLANS_ADMIN = {
  P100: { name: 'Starter', maxRequests: 20, periodDays: 30 },
  P300: { name: 'Pro', maxRequests: 70, periodDays: 30 },
  P1000: { name: 'Elite', maxRequests: null, periodDays: 60 }
};

window.selectedHistoryIds = new Set();
window.currentVisibleIds = [];
window.creatorSubsUnsub = null;
window.modRequestsUnsub = null;
window.adminUserRequestsUnsub = null;
window.currentSubFilter = 'pending';
window.currentManagingUid = null;
window.currentEditingReqId = null;

function CreatorAdminPage() {
  if (!window.isAdmin) {
    if (window.router) window.router.navigateTo('/');
    return '';
  }

  if (window.creatorSubsUnsub) { window.creatorSubsUnsub(); window.creatorSubsUnsub = null; }
  if (window.modRequestsUnsub) { window.modRequestsUnsub(); window.modRequestsUnsub = null; }

  setTimeout(() => {
    window.switchSubTab(window.currentSubFilter || 'pending');
    window.loadModRequests();
    window.loadCreatorStats();
  }, 60);

  return `
    <div class="max-w-6xl mx-auto pb-12 space-y-6">

      <!-- HEADER -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#3F4147] pb-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">Creator Admin Studio</h1>
          <p class="text-xs text-[#B5BAC1] mt-0.5">Manage creator subscription plans, activations, and custom mod requests</p>
        </div>
        <button type="button" onclick="window.router.navigateTo('/admin')" class="stark-btn-secondary py-2 px-3.5 text-xs self-start sm:self-auto">
          <span class="material-icons text-[16px]">arrow_back</span>
          <span>Dashboard</span>
        </button>
      </div>

      <!-- STATS -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="stark-card p-4 flex items-center justify-between">
          <div>
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#949BA4]">Pending Subs</span>
            <div class="text-2xl font-extrabold text-[#F6CB6C] mt-0.5" id="stat-pending-subs">-</div>
          </div>
          <div class="w-10 h-10 rounded-lg bg-[#F0B232]/15 border border-[#F0B232]/30 flex items-center justify-center text-[#F6CB6C]">
            <span class="material-icons text-[20px]">notifications_active</span>
          </div>
        </div>

        <div class="stark-card p-4 flex items-center justify-between">
          <div>
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#949BA4]">Active Creators</span>
            <div class="text-2xl font-extrabold text-[#5CD28A] mt-0.5" id="stat-active-subs">-</div>
          </div>
          <div class="w-10 h-10 rounded-lg bg-[#23A55A]/15 border border-[#23A55A]/30 flex items-center justify-center text-[#5CD28A]">
            <span class="material-icons text-[20px]">verified</span>
          </div>
        </div>

        <div class="stark-card p-4 flex items-center justify-between">
          <div>
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#949BA4]">Mod Requests</span>
            <div class="text-2xl font-extrabold text-[#9BA4F8] mt-0.5" id="stat-total-requests">-</div>
          </div>
          <div class="w-10 h-10 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center text-[#9BA4F8]">
            <span class="material-icons text-[20px]">view_in_ar</span>
          </div>
        </div>
      </div>

      <!-- SUBSCRIPTIONS SECTION -->
      <section class="stark-panel overflow-hidden">

        <!-- TABS -->
        <div class="p-3 sm:p-4 border-b border-[#3F4147] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="inline-flex p-1 rounded-lg bg-[#1E1F22] border border-[#3F4147] w-full sm:w-auto">
            <button type="button" onclick="window.switchSubTab('pending')" id="tab-pending" class="flex-1 sm:flex-none px-4 py-1.5 rounded-md text-xs font-semibold transition-colors">
              Pending
            </button>
            <button type="button" onclick="window.switchSubTab('active')" id="tab-active" class="flex-1 sm:flex-none px-4 py-1.5 rounded-md text-xs font-semibold transition-colors">
              Active
            </button>
            <button type="button" onclick="window.switchSubTab('history')" id="tab-history" class="flex-1 sm:flex-none px-4 py-1.5 rounded-md text-xs font-semibold transition-colors">
              History
            </button>
          </div>
          <div class="text-xs text-[#949BA4]" id="subs-table-count">Loading...</div>
        </div>

        <!-- INLINE BULK ACTION BAR (No floating bar!) -->
        <div id="bulk-action-bar" class="hidden px-4 py-2.5 bg-[#DA373C]/10 border-b border-[#DA373C]/30 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-xs text-[#F2F3F5]">
            <span class="bg-[#DA373C] text-white font-bold px-2 py-0.5 rounded" id="selected-count">0</span>
            <span class="font-semibold">Selected</span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="window.deleteSelectedHistory()" class="bg-[#DA373C] hover:bg-[#C12D32] text-white px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors">
              <span class="material-icons text-[14px]">delete_forever</span>
              <span>Delete Selected</span>
            </button>
            <button type="button" onclick="window.clearSelection()" class="stark-btn-secondary py-1.5 px-3 text-xs">
              Clear
            </button>
          </div>
        </div>

        <!-- TABLE -->
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs whitespace-nowrap min-w-[600px]">
            <thead class="bg-[#1E1F22] border-b border-[#3F4147] text-[10px] uppercase tracking-wider text-[#949BA4]">
              <tr>
                <th class="p-3.5 w-10 text-center">
                  <input type="checkbox" id="select-all-checkbox" onclick="window.toggleSelectAll(this)" class="w-4 h-4 cursor-pointer hidden accent-[#5865F2]">
                </th>
                <th class="p-3.5">User</th>
                <th class="p-3.5">Plan</th>
                <th class="p-3.5 min-w-[140px]">Usage</th>
                <th class="p-3.5">Status</th>
                <th class="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="creator-subs-list" class="divide-y divide-[#3F4147]">
              <tr><td colspan="6" class="p-8 text-center text-[#949BA4]">Loading data...</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- MOD REQUESTS SECTION -->
      <section class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-base font-bold text-[#F2F3F5]">Custom Mod Requests</h2>
          <span class="stark-badge stark-badge-accent">Grouped By Creator</span>
        </div>

        <div class="stark-panel overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs whitespace-nowrap min-w-[580px]">
              <thead class="bg-[#1E1F22] border-b border-[#3F4147] text-[10px] uppercase tracking-wider text-[#949BA4]">
                <tr>
                  <th class="p-3.5">Creator Email</th>
                  <th class="p-3.5 text-center">Total Requests</th>
                  <th class="p-3.5">Status Summary</th>
                  <th class="p-3.5">Last Activity</th>
                  <th class="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="modreq-users-list" class="divide-y divide-[#3F4147]">
                <tr><td colspan="5" class="p-8 text-center text-[#949BA4]">Loading mod requests...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- MODAL: MANAGE SUBSCRIPTION -->
      <div id="manage-sub-modal" class="hidden fixed inset-0 z-[999] bg-black/75 flex items-center justify-center p-4">
        <div class="w-full max-w-md p-5 space-y-4 rounded-xl bg-[#2B2D31] border border-[#3F4147] shadow-2xl">
          <div class="flex items-center justify-between border-b border-[#3F4147] pb-3">
            <div class="min-w-0">
              <h3 class="font-bold text-base text-[#F2F3F5]">Manage Subscription</h3>
              <p class="text-xs text-[#B5BAC1] truncate" id="modal-sub-email">user@email.com</p>
            </div>
            <button type="button" onclick="window.closeManageSubModal()" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] text-[#B5BAC1] flex items-center justify-center flex-shrink-0">
              <span class="material-icons text-[18px]">close</span>
            </button>
          </div>

          <div class="bg-[#1E1F22] border border-[#3F4147] p-3.5 rounded-lg space-y-2 text-xs">
            <div class="flex justify-between text-[#B5BAC1]">
              <span>Plan:</span>
              <span class="font-semibold text-[#F2F3F5]" id="modal-sub-plan">-</span>
            </div>
            <div class="flex justify-between text-[#B5BAC1]">
              <span>Used / Limit:</span>
              <span class="font-semibold text-[#F2F3F5]" id="modal-sub-usage">-</span>
            </div>
            <div class="flex justify-between text-[#B5BAC1]">
              <span>Expires:</span>
              <span class="font-semibold text-[#F2F3F5]" id="modal-sub-expires">-</span>
            </div>
          </div>

          <div class="space-y-2.5">
            <div class="text-[11px] font-semibold text-[#949BA4] uppercase tracking-wider">Quick Actions</div>

            <button type="button" onclick="window.subModalResetUsage()" class="w-full flex items-center justify-between p-3 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 text-[#9BA4F8] hover:bg-[#5865F2]/25 font-semibold text-xs transition-colors">
              <span class="flex items-center gap-2"><span class="material-icons text-[16px]">restart_alt</span> Reset Usage to 0 (Renewal)</span>
              <span class="material-icons text-[16px]">chevron_right</span>
            </button>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button type="button" onclick="window.subModalAddRequests(10)" class="stark-btn-secondary py-2 px-2 text-xs">+10 Req</button>
              <button type="button" onclick="window.subModalAddRequests(25)" class="stark-btn-secondary py-2 px-2 text-xs">+25 Req</button>
              <button type="button" onclick="window.subModalAddDays(7)" class="stark-btn-secondary py-2 px-2 text-xs">+7 Days</button>
              <button type="button" onclick="window.subModalAddDays(30)" class="stark-btn-secondary py-2 px-2 text-xs">+30 Days</button>
            </div>

            <div class="pt-3 border-t border-[#3F4147] flex items-center justify-between gap-2">
              <button type="button" onclick="window.subModalToggleStatus()" id="modal-sub-toggle-btn" class="stark-btn-secondary text-xs py-2 px-3.5">
                Cancel Plan
              </button>
              <button type="button" onclick="window.subModalDelete()" class="text-[#F2797D] hover:bg-[#DA373C]/15 text-xs font-semibold py-2 px-3 rounded-lg flex items-center gap-1 transition-colors">
                <span class="material-icons text-[14px]">delete</span>
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL: SET DOWNLOAD LINK -->
      <div id="mod-link-modal" class="hidden fixed inset-0 z-[999] bg-black/75 flex items-center justify-center p-4">
        <div class="w-full max-w-md p-5 space-y-4 rounded-xl bg-[#2B2D31] border border-[#3F4147] shadow-2xl">
          <div class="flex items-center justify-between border-b border-[#3F4147] pb-3">
            <div>
              <h3 class="font-bold text-base text-[#F2F3F5]">Provide Mod Download Link</h3>
              <p class="text-xs text-[#B5BAC1]" id="link-modal-subtitle">Attach the finished mod file for this user</p>
            </div>
            <button type="button" onclick="window.closeModLinkModal()" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] text-[#B5BAC1] flex items-center justify-center">
              <span class="material-icons text-[18px]">close</span>
            </button>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1.5">Download Link (MediaFire, Google Drive, Mega) *</label>
            <input type="text" id="link-modal-input" class="w-full form-input text-xs font-mono" placeholder="https://mediafire.com/file/...">
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-[#3F4147]">
            <button type="button" onclick="window.closeModLinkModal()" class="stark-btn-secondary py-2 px-4 text-xs">Cancel</button>
            <button type="button" onclick="window.saveModDownloadLink()" class="stark-btn-primary px-4 py-2 text-xs">
              <span class="material-icons text-[15px]">cloud_done</span>
              <span>Save &amp; Approve</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  `;
}

/* =========================================
   2. SUBSCRIPTION LOGIC
   ========================================= */

window.loadCreatorStats = async function () {
  if (!window.db) return;
  try {
    const subsSnap = await db.collection('creatorSubs').get();
    let pending = 0;
    let active = 0;
    const now = Date.now();

    subsSnap.forEach(d => {
      const s = d.data();
      const exp = s.expiresAt?.toDate ? s.expiresAt.toDate().getTime() : (s.expiresAt ? new Date(s.expiresAt).getTime() : 0);
      if (s.status === 'pending') pending++;
      else if (s.status === 'active' && exp > now) active++;
    });

    const pendingEl = document.getElementById('stat-pending-subs');
    const activeEl = document.getElementById('stat-active-subs');
    if (pendingEl) pendingEl.innerText = pending;
    if (activeEl) activeEl.innerText = active;

    const reqSnap = await db.collection('modRequests').get();
    const reqEl = document.getElementById('stat-total-requests');
    if (reqEl) reqEl.innerText = reqSnap.size;
  } catch (e) {
    console.warn('Stats load error:', e);
  }
};

window.switchSubTab = function (tab) {
  window.currentSubFilter = tab;
  window.selectedHistoryIds.clear();
  window.updateBulkActionBar();

  const headerCheck = document.getElementById('select-all-checkbox');
  if (headerCheck) {
    headerCheck.checked = false;
    headerCheck.classList.toggle('hidden', tab !== 'history' && tab !== 'active');
  }

  ['pending', 'active', 'history'].forEach(t => {
    const el = document.getElementById('tab-' + t);
    if (!el) return;
    if (t === tab) {
      el.className = 'flex-1 sm:flex-none px-4 py-1.5 rounded-md text-xs font-semibold bg-[#5865F2] text-white transition-colors';
    } else {
      el.className = 'flex-1 sm:flex-none px-4 py-1.5 rounded-md text-xs font-semibold text-[#B5BAC1] hover:text-[#F2F3F5] hover:bg-[#383A40] transition-colors';
    }
  });

  window.loadCreatorSubs(tab);
};

window.loadCreatorSubs = function (filter) {
  const list = document.getElementById('creator-subs-list');
  const countEl = document.getElementById('subs-table-count');
  if (!list || !window.db) return;

  if (window.creatorSubsUnsub) {
    window.creatorSubsUnsub();
    window.creatorSubsUnsub = null;
  }

  window.creatorSubsUnsub = db.collection('creatorSubs').orderBy('requestedAt', 'desc').onSnapshot(snapshot => {
    if (snapshot.empty) {
      list.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-[#949BA4]">No subscriptions found.</td></tr>`;
      if (countEl) countEl.innerText = '0 records';
      return;
    }

    let html = '';
    let count = 0;
    const now = Date.now();
    window.currentVisibleIds = [];

    snapshot.forEach(doc => {
      const s = doc.data();
      const uid = s.userId || doc.id;
      const planCfg = CREATOR_PLANS_ADMIN[s.planCode] || null;
      const planName = planCfg ? planCfg.name : (s.planName || s.planCode || 'Custom');

      let expiresAt = null;
      if (s.expiresAt && typeof s.expiresAt.toDate === 'function') expiresAt = s.expiresAt.toDate();
      else if (s.expiresAt) expiresAt = new Date(s.expiresAt);

      const isExpired = expiresAt ? expiresAt.getTime() < now : false;

      let category = 'history';
      if (s.status === 'pending') category = 'pending';
      else if (s.status === 'active' && !isExpired) category = 'active';

      if (filter !== category) return;
      count++;

      const used = s.usedRequests || 0;
      const max = s.maxRequests;
      const usagePercent = max ? Math.min(100, Math.round((used / max) * 100)) : 0;
      const usageColor = usagePercent > 80 ? 'bg-[#DA373C]' : (usagePercent > 50 ? 'bg-[#F0B232]' : 'bg-[#5865F2]');

      let statusHtml = '';
      let actionsHtml = '';
      let checkboxHtml = '';

      if (category === 'history' || category === 'active') {
        window.currentVisibleIds.push(uid);
        const isChecked = window.selectedHistoryIds.has(uid) ? 'checked' : '';
        checkboxHtml = `<input type="checkbox" class="w-4 h-4 cursor-pointer history-checkbox accent-[#5865F2]" onclick="window.toggleSelection('${uid}')" ${isChecked}>`;
      }

      if (category === 'history') {
        const displayStatus = s.status === 'active' ? 'Expired' : (s.status || 'Past');
        statusHtml = `<span class="stark-badge uppercase">${displayStatus}</span>`;
        actionsHtml = `
          <button type="button" onclick="window.deleteCreatorSub('${uid}')" class="p-1.5 rounded-md text-[#949BA4] hover:text-[#F2797D] hover:bg-[#DA373C]/15 transition-colors" title="Delete Record">
            <span class="material-icons text-[16px]">delete</span>
          </button>`;
      } else if (category === 'pending') {
        statusHtml = `<span class="stark-badge stark-badge-warning uppercase">Pending</span>`;
        actionsHtml = `
          <div class="flex items-center justify-end gap-1.5">
            <button type="button" onclick="window.approveCreatorSub('${uid}', '${s.planCode}')" class="px-2.5 py-1 rounded-md bg-[#23A55A]/15 hover:bg-[#23A55A]/25 text-[#5CD28A] text-xs font-semibold transition-colors">Approve</button>
            <button type="button" onclick="window.rejectCreatorSub('${uid}')" class="px-2.5 py-1 rounded-md bg-[#DA373C]/15 hover:bg-[#DA373C]/25 text-[#F2797D] text-xs font-semibold transition-colors">Reject</button>
          </div>`;
      } else {
        const daysLeft = expiresAt ? Math.max(0, Math.ceil((expiresAt.getTime() - now) / 86400000)) : 0;
        statusHtml = `<span class="stark-badge stark-badge-success uppercase">${daysLeft}d left</span>`;
        actionsHtml = `
          <button type="button" onclick="window.openManageSubModal('${uid}')" class="stark-btn-secondary px-2.5 py-1 text-xs ml-auto">
            <span class="material-icons text-[14px]">tune</span>
            <span>Manage</span>
          </button>`;
      }

      html += `
        <tr class="hover:bg-[#383A40]/50 transition-colors">
          <td class="p-3.5 text-center">${checkboxHtml}</td>
          <td class="p-3.5 font-semibold text-[#F2F3F5]">
            ${s.email || 'No Email'}
            <div class="text-[10px] text-[#949BA4] font-mono font-normal mt-0.5">${uid}</div>
          </td>
          <td class="p-3.5"><span class="stark-badge stark-badge-accent">${planName}</span></td>
          <td class="p-3.5">
            <div class="w-28 h-1.5 bg-[#1E1F22] rounded-full overflow-hidden mb-1">
              <div class="h-full ${usageColor}" style="width: ${usagePercent}%"></div>
            </div>
            <div class="text-[10px] text-[#B5BAC1] font-mono">${used} / ${max ?? '∞'} (${usagePercent}%)</div>
          </td>
          <td class="p-3.5">${statusHtml}</td>
          <td class="p-3.5 text-right">${actionsHtml}</td>
        </tr>`;
    });

    if (countEl) countEl.innerText = `${count} ${filter} records`;
    list.innerHTML = count === 0 ? `<tr><td colspan="6" class="p-8 text-center text-[#949BA4]">No records found under ${filter}.</td></tr>` : html;
  });
};

/* --- BULK SELECT & DELETE --- */
window.toggleSelection = function (uid) {
  if (window.selectedHistoryIds.has(uid)) window.selectedHistoryIds.delete(uid);
  else window.selectedHistoryIds.add(uid);

  const header = document.getElementById('select-all-checkbox');
  if (header && !window.selectedHistoryIds.has(uid)) header.checked = false;
  window.updateBulkActionBar();
};

window.toggleSelectAll = function (source) {
  document.querySelectorAll('.history-checkbox').forEach(cb => { cb.checked = source.checked; });
  if (source.checked) window.currentVisibleIds.forEach(id => window.selectedHistoryIds.add(id));
  else window.selectedHistoryIds.clear();
  window.updateBulkActionBar();
};

window.clearSelection = function () {
  window.selectedHistoryIds.clear();
  document.querySelectorAll('.history-checkbox').forEach(cb => { cb.checked = false; });
  const header = document.getElementById('select-all-checkbox');
  if (header) header.checked = false;
  window.updateBulkActionBar();
};

window.updateBulkActionBar = function () {
  const bar = document.getElementById('bulk-action-bar');
  const countEl = document.getElementById('selected-count');
  if (!bar) return;
  const count = window.selectedHistoryIds.size;
  if (count > 0) {
    bar.classList.remove('hidden');
    if (countEl) countEl.textContent = count;
  } else {
    bar.classList.add('hidden');
  }
};

window.deleteSelectedHistory = async function () {
  const ids = Array.from(window.selectedHistoryIds);
  if (!ids.length) return;
  if (!confirm(`Permanently delete ${ids.length} selected record(s)? This cannot be undone.`)) return;

  try {
    await Promise.all(ids.map(id => db.collection('creatorSubs').doc(id).delete()));
    window.clearSelection();
    alert('Selected records deleted.');
    window.loadCreatorStats();
  } catch (e) {
    alert('Error deleting: ' + e.message);
  }
};

/* --- SINGLE SUB ACTIONS --- */
window.approveCreatorSub = async function (uid, code) {
  const plan = CREATOR_PLANS_ADMIN[code] || { name: 'Starter', maxRequests: 20, periodDays: 30 };
  if (!confirm(`Approve ${plan.name} Plan for this user?`)) return;

  const expiresAt = new Date(Date.now() + plan.periodDays * 86400000);

  try {
    await db.collection('creatorSubs').doc(uid).set({
      status: 'active',
      maxRequests: plan.maxRequests,
      usedRequests: 0,
      expiresAt,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    await window.markLatestSubOrderApproved(uid);
    alert('Creator Plan Activated!');
    window.loadCreatorStats();
  } catch (e) {
    alert('Approval error: ' + e.message);
  }
};

window.rejectCreatorSub = async function (uid) {
  if (!confirm('Reject this subscription request?')) return;
  try {
    await db.collection('creatorSubs').doc(uid).set({
      status: 'rejected',
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    window.loadCreatorStats();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.deleteCreatorSub = async function (uid) {
  if (!confirm('Delete this subscription record permanently?')) return;
  try {
    await db.collection('creatorSubs').doc(uid).delete();
    window.loadCreatorStats();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

/* --- MANAGE SUB MODAL --- */
window.openManageSubModal = async function (uid) {
  window.currentManagingUid = uid;
  const modal = document.getElementById('manage-sub-modal');
  if (!modal || !window.db) return;

  try {
    const doc = await db.collection('creatorSubs').doc(uid).get();
    if (!doc.exists) return;
    const s = doc.data();

    document.getElementById('modal-sub-email').innerText = s.email || uid;
    document.getElementById('modal-sub-plan').innerText = s.planName || s.planCode || 'Custom';
    document.getElementById('modal-sub-usage').innerText = `${s.usedRequests || 0} / ${s.maxRequests ?? '∞'}`;

    let expStr = 'No Expiry';
    if (s.expiresAt?.toDate) expStr = s.expiresAt.toDate().toLocaleDateString();
    else if (s.expiresAt) expStr = new Date(s.expiresAt).toLocaleDateString();
    document.getElementById('modal-sub-expires').innerText = expStr;

    const toggleBtn = document.getElementById('modal-sub-toggle-btn');
    if (toggleBtn) toggleBtn.innerText = s.status === 'active' ? 'Cancel Plan' : 'Reactivate Plan';

    modal.classList.remove('hidden');
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.closeManageSubModal = function () {
  const modal = document.getElementById('manage-sub-modal');
  if (modal) modal.classList.add('hidden');
  window.currentManagingUid = null;
};

window.subModalResetUsage = async function () {
  const uid = window.currentManagingUid;
  if (!uid) return;
  if (!confirm('Reset used requests count to 0?')) return;
  try {
    await db.collection('creatorSubs').doc(uid).update({ usedRequests: 0 });
    alert('Usage reset to 0.');
    window.closeManageSubModal();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.subModalAddRequests = async function (amount) {
  const uid = window.currentManagingUid;
  if (!uid) return;
  try {
    await db.collection('creatorSubs').doc(uid).update({
      maxRequests: firebase.firestore.FieldValue.increment(amount)
    });
    alert(`Added ${amount} bonus requests!`);
    window.closeManageSubModal();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.subModalAddDays = async function (days) {
  const uid = window.currentManagingUid;
  if (!uid) return;
  try {
    const doc = await db.collection('creatorSubs').doc(uid).get();
    const data = doc.data() || {};
    const currentExp = data.expiresAt?.toDate ? data.expiresAt.toDate().getTime() : Date.now();
    const newDate = new Date(Math.max(Date.now(), currentExp) + (days * 86400000));
    await db.collection('creatorSubs').doc(uid).update({ expiresAt: newDate });
    alert(`Extended plan by ${days} days!`);
    window.closeManageSubModal();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.subModalToggleStatus = async function () {
  const uid = window.currentManagingUid;
  if (!uid) return;
  try {
    const doc = await db.collection('creatorSubs').doc(uid).get();
    const cur = doc.data()?.status || 'active';
    const nextStatus = cur === 'active' ? 'cancelled' : 'active';
    if (!confirm(`Change plan status to ${nextStatus.toUpperCase()}?`)) return;
    await db.collection('creatorSubs').doc(uid).update({
      status: nextStatus,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    window.closeManageSubModal();
    window.loadCreatorStats();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.subModalDelete = async function () {
  const uid = window.currentManagingUid;
  if (!uid) return;
  if (!confirm('Delete this record permanently?')) return;
  try {
    await db.collection('creatorSubs').doc(uid).delete();
    window.closeManageSubModal();
    window.loadCreatorStats();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.markLatestSubOrderApproved = async function (uid) {
  try {
    const snap = await db.collection('orders')
      .where('userId', '==', uid)
      .orderBy('timestamp', 'desc')
      .limit(5)
      .get();

    let done = false;
    snap.forEach(doc => {
      if (done) return;
      const d = doc.data();
      if ((d.gameId?.startsWith('sub_') || d.item?.gameId?.startsWith('sub_')) && d.status === 'pending') {
        doc.ref.update({ status: 'approved' });
        done = true;
      }
    });
  } catch (e) {
    console.warn('Could not auto-update order status:', e);
  }
};

/* =========================================
   3. MOD REQUESTS
   ========================================= */

window.loadModRequests = function () {
  const list = document.getElementById('modreq-users-list');
  if (!list || !window.db) return;

  if (window.modRequestsUnsub) {
    window.modRequestsUnsub();
    window.modRequestsUnsub = null;
  }

  window.modRequestsUnsub = db.collection('modRequests').orderBy('timestamp', 'desc').onSnapshot(snap => {
    if (snap.empty) {
      list.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-[#949BA4]">No mod requests submitted yet.</td></tr>`;
      return;
    }

    const byUser = {};
    snap.forEach(doc => {
      const r = doc.data();
      const uid = r.userId || 'unknown';
      if (!byUser[uid]) byUser[uid] = { email: r.email || 'Anonymous', total: 0, approved: 0, pending: 0, last: 0 };
      byUser[uid].total++;
      if (r.status === 'approved') byUser[uid].approved++;
      else if (r.status === 'pending' || !r.status) byUser[uid].pending++;
      let t = 0;
      if (r.timestamp?.toDate) t = r.timestamp.toDate().getTime();
      else if (r.timestamp) t = new Date(r.timestamp).getTime();
      if (t > byUser[uid].last) byUser[uid].last = t;
    });

    let html = '';
    Object.entries(byUser).forEach(([uid, u]) => {
      const dateStr = u.last ? new Date(u.last).toLocaleDateString() : '-';
      html += `
        <tr class="hover:bg-[#383A40]/50 transition-colors">
          <td class="p-3.5 font-semibold text-[#F2F3F5]">
            ${u.email}
            <div class="text-[10px] text-[#949BA4] font-mono font-normal mt-0.5">${uid}</div>
          </td>
          <td class="p-3.5 text-center font-semibold text-[#F2F3F5]">${u.total}</td>
          <td class="p-3.5">
            <span class="text-[#5CD28A] font-semibold">${u.approved} Done</span>
            <span class="text-[#949BA4] mx-1">&middot;</span>
            <span class="text-[#F6CB6C] font-semibold">${u.pending} Pending</span>
          </td>
          <td class="p-3.5 text-[#B5BAC1] font-mono">${dateStr}</td>
          <td class="p-3.5 text-right">
            <button type="button" onclick="window.viewUserModRequests('${uid}')" class="stark-btn-primary px-3 py-1.5 text-xs ml-auto">
              <span>Inspect</span>
              <span class="material-icons text-[14px]">arrow_forward</span>
            </button>
          </td>
        </tr>`;
    });

    list.innerHTML = html;
  });
};

window.viewUserModRequests = function (userId) {
  window.adminSelectedUserId = userId;
  if (window.router) window.router.navigateTo('/creator-admin-user');
};

/* =========================================
   4. USER REQUESTS DETAILS PAGE
   ========================================= */

function CreatorAdminUserRequestsPage() {
  if (!window.isAdmin) {
    if (window.router) window.router.navigateTo('/');
    return '';
  }
  if (!window.adminSelectedUserId) {
    if (window.router) window.router.navigateTo('/creator-admin');
    return '';
  }

  setTimeout(() => window.loadAdminUserRequests(), 60);

  return `
    <div class="max-w-6xl mx-auto pb-12 space-y-5">
      <div class="flex items-center justify-between border-b border-[#3F4147] pb-4 gap-3">
        <div class="min-w-0">
          <h1 class="text-2xl font-bold text-[#F2F3F5]">User Mod Requests</h1>
          <p class="text-xs text-[#949BA4] font-mono truncate" id="user-requests-subtitle">${window.adminSelectedUserId}</p>
        </div>
        <button type="button" onclick="window.router.navigateTo('/creator-admin')" class="stark-btn-secondary py-1.5 px-3 text-xs flex-shrink-0">
          <span class="material-icons text-[16px]">arrow_back</span>
          <span>Back</span>
        </button>
      </div>

      <div class="stark-panel overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs min-w-[580px]">
            <thead class="bg-[#1E1F22] border-b border-[#3F4147] text-[10px] uppercase tracking-wider text-[#949BA4]">
              <tr>
                <th class="p-3.5">Request Item</th>
                <th class="p-3.5">Game</th>
                <th class="p-3.5">Status</th>
                <th class="p-3.5">Download Link</th>
                <th class="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="admin-user-requests-list" class="divide-y divide-[#3F4147]">
              <tr><td colspan="5" class="p-8 text-center text-[#949BA4]">Loading requests...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- MODAL: SET DOWNLOAD LINK (available on user requests page too!) -->
      <div id="mod-link-modal" class="hidden fixed inset-0 z-[999] bg-black/75 flex items-center justify-center p-4">
        <div class="w-full max-w-md p-5 space-y-4 rounded-xl bg-[#2B2D31] border border-[#3F4147] shadow-2xl">
          <div class="flex items-center justify-between border-b border-[#3F4147] pb-3">
            <div>
              <h3 class="font-bold text-base text-[#F2F3F5]">Provide Mod Download Link</h3>
              <p class="text-xs text-[#B5BAC1]" id="link-modal-subtitle">Attach the finished mod file for this user</p>
            </div>
            <button type="button" onclick="window.closeModLinkModal()" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] text-[#B5BAC1] flex items-center justify-center">
              <span class="material-icons text-[18px]">close</span>
            </button>
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1.5">Download Link *</label>
            <input type="text" id="link-modal-input" class="w-full form-input text-xs font-mono" placeholder="https://mediafire.com/file/...">
          </div>
          <div class="flex items-center justify-end gap-2 pt-3 border-t border-[#3F4147]">
            <button type="button" onclick="window.closeModLinkModal()" class="stark-btn-secondary py-2 px-4 text-xs">Cancel</button>
            <button type="button" onclick="window.saveModDownloadLink()" class="stark-btn-primary px-4 py-2 text-xs">Save &amp; Approve</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.loadAdminUserRequests = function () {
  const list = document.getElementById('admin-user-requests-list');
  const uid = window.adminSelectedUserId;
  if (!list || !uid || !window.db) return;

  if (window.adminUserRequestsUnsub) {
    window.adminUserRequestsUnsub();
    window.adminUserRequestsUnsub = null;
  }

  window.adminUserRequestsUnsub = db.collection('modRequests')
    .where('userId', '==', uid)
    .orderBy('timestamp', 'desc')
    .onSnapshot(snap => {
      if (snap.empty) {
        list.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-[#949BA4]">No requests found for this user.</td></tr>`;
        return;
      }

      let html = '';
      snap.forEach(doc => {
        const r = doc.data();
        const id = doc.id;
        const mainLabel = r.playerName || r.teamName || r.jerseyName || 'Custom Request';
        const safeLabel = String(mainLabel).replace(/'/g, "\\'");

        let statusBadge = `<span class="stark-badge stark-badge-warning uppercase">Pending</span>`;
        if (r.status === 'approved') statusBadge = `<span class="stark-badge stark-badge-success uppercase">Approved</span>`;
        else if (r.status === 'rejected') statusBadge = `<span class="stark-badge stark-badge-danger uppercase">Rejected</span>`;

        const linkHtml = r.downloadUrl
          ? `<a href="${r.downloadUrl}" target="_blank" rel="noopener noreferrer" class="text-[#9BA4F8] hover:underline inline-flex items-center gap-1 font-semibold">
               <span class="material-icons text-[14px]">open_in_new</span> Download Link
             </a>`
          : `<span class="text-[#949BA4]">No Link Set</span>`;

        html += `
          <tr class="hover:bg-[#383A40]/50 transition-colors">
            <td class="p-3.5">
              <div class="font-semibold text-[#F2F3F5]">${mainLabel}</div>
              <div class="text-[10px] text-[#949BA4] uppercase">${r.type || 'Custom'}</div>
              ${r.notes ? `<div class="text-[10px] text-[#B5BAC1] mt-1 italic">Note: ${r.notes}</div>` : ''}
            </td>
            <td class="p-3.5 uppercase font-semibold text-[#B5BAC1]">${r.gameId || 'RC25'}</td>
            <td class="p-3.5">${statusBadge}</td>
            <td class="p-3.5">${linkHtml}</td>
            <td class="p-3.5 text-right">
              <div class="flex items-center justify-end gap-1">
                <button type="button" onclick="window.openModLinkModal('${id}', '${safeLabel}')" class="p-1.5 rounded-md text-[#9BA4F8] hover:bg-[#5865F2]/15 transition-colors" title="Attach Download Link">
                  <span class="material-icons text-[16px]">link</span>
                </button>
                <button type="button" onclick="window.updateModStatus('${id}', 'rejected')" class="p-1.5 rounded-md text-[#F6CB6C] hover:bg-[#F0B232]/15 transition-colors" title="Reject Request">
                  <span class="material-icons text-[16px]">block</span>
                </button>
                <button type="button" onclick="window.deleteModRequest('${id}')" class="p-1.5 rounded-md text-[#F2797D] hover:bg-[#DA373C]/15 transition-colors" title="Delete Request">
                  <span class="material-icons text-[16px]">delete</span>
                </button>
              </div>
            </td>
          </tr>`;
      });

      list.innerHTML = html;
    });
};

window.openModLinkModal = function (id, label) {
  window.currentEditingReqId = id;
  const modal = document.getElementById('mod-link-modal');
  const subtitle = document.getElementById('link-modal-subtitle');
  const input = document.getElementById('link-modal-input');
  if (subtitle) subtitle.innerText = `Attach finished mod file for: ${label || 'Request'}`;
  if (input) input.value = '';
  if (modal) modal.classList.remove('hidden');
};

window.closeModLinkModal = function () {
  const modal = document.getElementById('mod-link-modal');
  if (modal) modal.classList.add('hidden');
  window.currentEditingReqId = null;
};

window.saveModDownloadLink = async function () {
  const id = window.currentEditingReqId;
  const linkInput = document.getElementById('link-modal-input');
  const link = linkInput ? linkInput.value.trim() : '';

  if (!id) return;
  if (!link) { alert('Please enter a download link.'); return; }

  try {
    await db.collection('modRequests').doc(id).update({
      downloadUrl: link,
      status: 'approved',
      hasDownload: true,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    window.closeModLinkModal();
    alert('Mod download link saved and request approved!');
  } catch (e) {
    alert('Error saving: ' + e.message);
  }
};

window.updateModStatus = async function (id, status) {
  if (!confirm(`Mark request as ${status.toUpperCase()}?`)) return;
  try {
    await db.collection('modRequests').doc(id).update({
      status,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.deleteModRequest = async function (id) {
  if (!confirm('Permanently delete this request?')) return;
  try {
    await db.collection('modRequests').doc(id).delete();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.CreatorAdminPage = CreatorAdminPage;
window.CreatorAdminUserRequestsPage = CreatorAdminUserRequestsPage;
