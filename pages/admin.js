// pages/admin.js

// --- CONFIG ---
const INR_PER_USD = 90;
const COMMISSION_RATE = 0.10;
const STANDARD_LINKS = {
  'rc24': 'https://t.me/imsergiomoreio',
  'rc20': 'https://github.com/abnixsh/starkmods/releases/download/cr20v6.1/RC20.VIP.v6.2.Mod.apk',
  'wcc3': 'https://github.com/abnixsh/starkmods/releases/download/wcc3/WCC3.VIP.v3.2.3.apk',
};

const ADMIN_PLAN_DEFAULTS = {
  'P100': { days: 30, reqs: 20 },
  'P300': { days: 30, reqs: 70 },
  'P1000': { days: 60, reqs: 9999 }
};

window.ordersSummaryByUser = {};
window.adminSelectedOrderUserId = null;
window.adminSelectedOrderUserEmail = null;
window.ordersUnsub = null;
window.currentUserOrdersUnsub = null;
window.currentModalCardScreenshots = [];
window.currentGameScreenshots = [];

/* =========================================
   1. DASHBOARD
   ========================================= */

function AdminPage() {
  if (!window.isAdmin) {
    if (window.router) window.router.navigateTo('/');
    return '';
  }
  return `
    <div class="max-w-6xl mx-auto pb-12 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#3F4147] pb-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5]">Admin Control Center</h1>
          <p class="text-xs text-[#B5BAC1] mt-1">Manage orders, game &amp; app cards, screenshots, YouTube previews, payment QR codes &amp; wallets</p>
        </div>
        <button type="button" onclick="window.router.navigateTo('/')" class="stark-btn-secondary py-2 px-4 text-xs self-start sm:self-auto">
          <span class="material-icons text-[16px]">home</span>
          <span>View Site</span>
        </button>
      </div>

      <section>
        <h2 class="text-xs font-semibold mb-3 uppercase tracking-wider text-[#949BA4]">Quick Management</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button type="button" onclick="window.router.navigateTo('/admin-mods')" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-5 text-left transition-colors">
            <div class="w-10 h-10 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center text-[#9BA4F8] mb-3">
              <span class="material-icons text-[20px]">sports_esports</span>
            </div>
            <span class="font-bold text-sm block mb-1 text-[#F2F3F5]">Games &amp; Apps Cards</span>
            <span class="text-xs text-[#B5BAC1]">Add new games/apps manually with Play Store screenshots &amp; YouTube video</span>
          </button>

          <button type="button" onclick="window.router.navigateTo('/admin-payments')" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-5 text-left transition-colors">
            <div class="w-10 h-10 rounded-lg bg-[#23A55A]/15 border border-[#23A55A]/30 flex items-center justify-center text-[#5CD28A] mb-3">
              <span class="material-icons text-[20px]">qr_code_scanner</span>
            </div>
            <span class="font-bold text-sm block mb-1 text-[#F2F3F5]">Payment Methods &amp; QR Admin</span>
            <span class="text-xs text-[#B5BAC1]">Modify UPI, NayaPay, Binance, PayPal &amp; upload QR</span>
          </button>

          <button type="button" onclick="window.router.navigateTo('/admin-orders')" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-5 text-left transition-colors">
            <div class="w-10 h-10 rounded-lg bg-[#F0B232]/15 border border-[#F0B232]/30 flex items-center justify-center text-[#F6CB6C] mb-3">
              <span class="material-icons text-[20px]">shopping_bag</span>
            </div>
            <span class="font-bold text-sm block mb-1 text-[#F2F3F5]">Mod Orders &amp; Keys</span>
            <span class="text-xs text-[#B5BAC1]">Approve payments &amp; generate license keys</span>
          </button>

          <button type="button" onclick="window.router.navigateTo('/admin-sub-orders')" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-5 text-left transition-colors">
            <div class="w-10 h-10 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center text-[#9BA4F8] mb-3">
              <span class="material-icons text-[20px]">card_membership</span>
            </div>
            <span class="font-bold text-sm block mb-1 text-[#F2F3F5]">Subscription Orders</span>
            <span class="text-xs text-[#B5BAC1]">Creator Plans &amp; Auto-Activation</span>
          </button>

          <button type="button" onclick="window.router.navigateTo('/admin-elite-wallets')" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-5 text-left transition-colors">
            <div class="w-10 h-10 rounded-lg bg-[#23A55A]/15 border border-[#23A55A]/30 flex items-center justify-center text-[#5CD28A] mb-3">
              <span class="material-icons text-[20px]">account_balance_wallet</span>
            </div>
            <span class="font-bold text-sm block mb-1 text-[#F2F3F5]">Elite Wallets &amp; Payouts</span>
            <span class="text-xs text-[#B5BAC1]">Withdrawal approvals &amp; commissions</span>
          </button>

          <button type="button" onclick="window.router.navigateTo('/creator-admin')" class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-5 text-left transition-colors">
            <div class="w-10 h-10 rounded-lg bg-[#DA373C]/15 border border-[#DA373C]/30 flex items-center justify-center text-[#F2797D] mb-3">
              <span class="material-icons text-[20px]">auto_fix_high</span>
            </div>
            <span class="font-bold text-sm block mb-1 text-[#F2F3F5]">Creator Admin Studio</span>
            <span class="text-xs text-[#B5BAC1]">Manage custom player, jersey &amp; team requests</span>
          </button>
        </div>
      </section>
    </div>
  `;
}

/* =========================================
   2. ORDER LISTS
   ========================================= */

function AdminOrdersPage() {
  if (!window.isAdmin) { window.router.navigateTo('/'); return ''; }
  setTimeout(() => window.loadOrdersSummary(false), 100);
  return renderOrderListTemplate('Orders (Normal)');
}

function AdminSubOrdersPage() {
  if (!window.isAdmin) { window.router.navigateTo('/'); return ''; }
  setTimeout(() => window.loadOrdersSummary(true), 100);
  return renderOrderListTemplate('Subscription Orders');
}

function renderOrderListTemplate(title) {
  return `
    <div class="max-w-6xl mx-auto pb-12 space-y-5">
      <div class="flex items-center justify-between border-b border-[#3F4147] pb-4">
        <h1 class="text-2xl font-bold text-[#F2F3F5]">${title}</h1>
        <button type="button" onclick="window.router.navigateTo('/admin')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>
      <div class="stark-panel overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm whitespace-nowrap min-w-[640px]">
            <thead class="bg-[#1E1F22] border-b border-[#3F4147] text-[11px] uppercase tracking-wider text-[#949BA4]">
              <tr>
                <th class="p-3.5">User Email</th><th class="p-3.5">Total</th><th class="p-3.5">Approved</th>
                <th class="p-3.5">Pending</th><th class="p-3.5">Rejected</th><th class="p-3.5">Last Active</th><th class="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody id="orders-users-list" class="divide-y divide-[#3F4147]"><tr><td colspan="7" class="p-6 text-center text-[#949BA4]">Loading...</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

window.loadOrdersSummary = function (subOnly) {
  const list = document.getElementById('orders-users-list');
  if (!list || !window.db) return;
  if (window.ordersUnsub) { window.ordersUnsub(); window.ordersUnsub = null; }

  window.ordersUnsub = db.collection('orders').orderBy('timestamp', 'desc').onSnapshot(snapshot => {
    if (snapshot.empty) { list.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-[#949BA4]">No orders found.</td></tr>`; return; }

    const byUser = {};

    snapshot.forEach(doc => {
      const o = doc.data();
      const uid = o.userId || 'unknown';
      const gameId = o.item?.gameId || '';
      const isSub = gameId.startsWith('sub_');

      if (subOnly && !isSub) return;
      if (!subOnly && isSub) return;

      if (!byUser[uid]) byUser[uid] = { userId: uid, email: o.email, total: 0, approved: 0, pending: 0, rejected: 0, last: 0 };
      const u = byUser[uid];
      u.total++;

      if (o.status === 'approved') u.approved++;
      else if (o.status === 'rejected') u.rejected++;
      else u.pending++;

      const ts = o.timestamp ? o.timestamp.toDate().getTime() : 0;
      if (ts > u.last) u.last = ts;
    });

    const usersArr = Object.values(byUser).sort((a, b) => b.last - a.last);
    let html = '';

    usersArr.forEach(u => {
      html += `<tr class="hover:bg-[#383A40]/50 transition-colors">
        <td class="p-3.5 font-semibold text-[#F2F3F5]">${u.email}</td>
        <td class="p-3.5 font-mono text-[#B5BAC1]">${u.total}</td>
        <td class="p-3.5 text-[#5CD28A] font-semibold">${u.approved}</td>
        <td class="p-3.5 text-[#F6CB6C] font-semibold">${u.pending}</td>
        <td class="p-3.5 text-[#F2797D] font-semibold">${u.rejected}</td>
        <td class="p-3.5 text-xs text-[#949BA4]">${new Date(u.last).toLocaleDateString()}</td>
        <td class="p-3.5"><button type="button" onclick="window.viewUserOrders('${u.userId}')" class="stark-btn-primary py-1 px-3 text-xs">View</button></td>
      </tr>`;
    });
    list.innerHTML = html || `<tr><td colspan="7" class="p-6 text-center text-[#949BA4]">No orders matching criteria.</td></tr>`;
  });
};

window.viewUserOrders = function (userId) {
  window.adminSelectedOrderUserId = userId;
  if (window.router) window.router.navigateTo('/admin-user-orders');
};

/* =========================================
   3. ORDER DETAILS & ACTIONS
   ========================================= */

function AdminUserOrdersPage() {
  if (!window.isAdmin) { window.router.navigateTo('/'); return ''; }
  if (!window.adminSelectedOrderUserId) { window.router.navigateTo('/admin-orders'); return ''; }
  setTimeout(window.loadAdminUserOrders, 100);
  return `
    <div class="max-w-6xl mx-auto pb-12 space-y-5">
      <div class="flex items-center justify-between border-b border-[#3F4147] pb-4">
        <h1 class="text-2xl font-bold text-[#F2F3F5]">User Orders</h1>
        <button type="button" onclick="window.history.back()" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>
      <div class="stark-panel overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm whitespace-nowrap min-w-[640px]">
            <thead class="bg-[#1E1F22] border-b border-[#3F4147] text-[11px] uppercase tracking-wider text-[#949BA4]">
              <tr><th class="p-3.5">Item</th><th class="p-3.5">UTR / Trans ID</th><th class="p-3.5">Amount</th><th class="p-3.5">Status</th><th class="p-3.5">Key</th><th class="p-3.5">Actions</th></tr>
            </thead>
            <tbody id="admin-user-orders-list" class="divide-y divide-[#3F4147]"><tr><td colspan="6" class="p-6 text-center text-[#949BA4]">Loading...</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

window.loadAdminUserOrders = function () {
  const list = document.getElementById('admin-user-orders-list');
  const userId = window.adminSelectedOrderUserId;
  if (!list || !window.db || !userId) return;
  if (window.currentUserOrdersUnsub) { window.currentUserOrdersUnsub(); window.currentUserOrdersUnsub = null; }

  window.currentUserOrdersUnsub = db.collection('orders').where('userId', '==', userId).orderBy('timestamp', 'desc').onSnapshot(snapshot => {
    let html = '';
    snapshot.forEach(doc => {
      const o = doc.data();
      const id = doc.id;
      const gameId = o.item?.gameId || '';
      const isSub = gameId.startsWith('sub_');

      let statusBadge = `<span class="stark-badge">${o.status}</span>`;
      if (o.status === 'approved') statusBadge = '<span class="stark-badge stark-badge-success uppercase">Approved</span>';
      if (o.status === 'rejected') statusBadge = '<span class="stark-badge stark-badge-danger uppercase">Rejected</span>';
      if (o.status === 'pending') statusBadge = '<span class="stark-badge stark-badge-warning uppercase">Pending</span>';

      let actions = '';
      if (o.status === 'pending') {
        actions = `
          <button type="button" onclick="window.updateStatus('${id}', 'approved')" class="bg-[#23A55A] hover:bg-[#1E8E4D] text-white p-1.5 rounded-md mr-1 transition-colors" title="Approve"><span class="material-icons text-[16px] block">check</span></button>
          <button type="button" onclick="window.updateStatus('${id}', 'rejected')" class="bg-[#DA373C] hover:bg-[#C12D32] text-white p-1.5 rounded-md transition-colors" title="Reject"><span class="material-icons text-[16px] block">close</span></button>
        `;
      } else {
        if (!isSub && o.status === 'approved') {
          actions = `<button type="button" onclick="window.setKey('${id}')" class="stark-btn-secondary text-xs py-1 px-2.5 mr-1">Edit Key</button>`;
        }
        if (o.status === 'rejected') {
          actions += `<button type="button" onclick="window.deleteOrder('${id}')" class="bg-[#DA373C]/15 hover:bg-[#DA373C]/25 text-[#F2797D] text-xs px-2.5 py-1 rounded-md border border-[#DA373C]/30 font-semibold transition-colors">Delete</button>`;
        }
      }

      const currSym = o.paidCurrency === 'PKR' ? 'Rs ' : (o.paidCurrency === 'USD' || o.paidCurrency === 'USDT' ? '$' : '₹');
      html += `<tr class="hover:bg-[#383A40]/50 transition-colors">
        <td class="p-3.5 font-semibold text-[#F2F3F5]">
          ${o.item?.gameName}
          ${isSub ? '<div class="text-[10px] text-[#9BA4F8] font-semibold uppercase mt-0.5">Creator Plan</div>' : ''}
        </td>
        <td class="p-3.5 font-mono text-xs text-[#B5BAC1] select-all">${o.transId}</td>
        <td class="p-3.5 font-semibold text-[#9BA4F8]">${currSym}${o.amount ?? o.paidAmount ?? o.basePriceINR ?? o.item?.price ?? '0'}</td>
        <td class="p-3.5">${statusBadge}</td>
        <td class="p-3.5 text-xs text-[#B5BAC1]">${isSub ? 'Auto-Active' : (o.key ? '<span class="bg-[#1E1F22] border border-[#3F4147] px-2 py-0.5 rounded select-all text-[#F6CB6C] font-mono">' + o.key + '</span>' : 'No Key')}</td>
        <td class="p-3.5">${actions}</td>
      </tr>`;
    });
    list.innerHTML = html || `<tr><td colspan="6" class="p-6 text-center text-[#949BA4]">No orders found.</td></tr>`;
  });
};

window.updateStatus = async function (docId, status) {
  if (!confirm(`Mark order as ${status}?`)) return;
  try {
    const orderRef = db.collection('orders').doc(docId);
    const updateData = { status };

    const snap = await orderRef.get();
    const order = snap.data();
    const gameId = order.item?.gameId || '';
    const isSub = gameId.startsWith('sub_');

    if (status === 'approved') {
      if (isSub) {
        const planCode = order.item?.subPlanCode || gameId.replace('sub_', '') || 'P100';
        const defaultCfg = ADMIN_PLAN_DEFAULTS[planCode] || ADMIN_PLAN_DEFAULTS.P100;
        const days = order.item?.subPeriodDays || defaultCfg.days;
        const maxReq = order.item?.subMaxRequests || defaultCfg.reqs;

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + parseInt(days));

        await db.collection('creatorSubs').doc(order.userId).set({
          userId: order.userId,
          email: order.email,
          status: 'active',
          planCode: planCode,
          planName: order.item?.planName || 'Plan',
          maxRequests: maxReq,
          usedRequests: 0,
          expiresAt: expiresAt,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        alert(`Subscription Activated for ${days} days!`);
      } else {
        const suggested = STANDARD_LINKS[gameId] || '';
        const link = prompt('Enter Download Link (optional):', suggested);
        if (link) updateData.downloadUrl = link;

        if (window.isElite && window.currentUser) {
          await window.creditEliteWallet(window.currentUser, order, docId);
        }
      }
    }

    await orderRef.update(updateData);
    if (!isSub || status !== 'approved') alert('Updated.');
  } catch (e) { alert(e.message); }
};

window.deleteOrder = function (docId) {
  if (!confirm('Permanently delete this rejected order?')) return;
  db.collection('orders').doc(docId).delete().then(() => alert('Deleted.')).catch(e => alert(e.message));
};

window.setKey = function (docId) {
  const key = prompt('Enter/Update Key:');
  if (key) db.collection('orders').doc(docId).update({ key });
};

/* =========================================
   4. ELITE WALLETS
   ========================================= */

function AdminEliteWalletsPage() {
  if (!window.isAdmin) { window.router.navigateTo('/'); return ''; }
  setTimeout(() => { window.loadEliteWallets(); window.loadWithdrawRequests(); }, 100);

  return `
    <div class="max-w-6xl mx-auto pb-12 space-y-6">
      <div class="flex items-center justify-between border-b border-[#3F4147] pb-4">
        <h1 class="text-2xl font-bold text-[#F2F3F5]">Elite Wallets</h1>
        <button type="button" onclick="window.router.navigateTo('/admin')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>

      <section class="stark-panel overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm whitespace-nowrap">
            <thead class="bg-[#1E1F22] border-b border-[#3F4147] text-[11px] uppercase tracking-wider text-[#949BA4]">
              <tr><th class="p-3.5">User</th><th class="p-3.5">Balance</th><th class="p-3.5">Earned</th><th class="p-3.5">Action</th></tr>
            </thead>
            <tbody id="elite-list" class="divide-y divide-[#3F4147]"><tr><td colspan="4" class="p-8 text-center text-[#949BA4]">Loading...</td></tr></tbody>
          </table>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-base font-bold text-[#F2F3F5]">Withdrawal Requests</h2>
        <div class="stark-panel overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm whitespace-nowrap">
              <thead class="bg-[#1E1F22] border-b border-[#3F4147] text-[11px] uppercase tracking-wider text-[#949BA4]">
                <tr><th class="p-3.5">User</th><th class="p-3.5">Amount</th><th class="p-3.5">Method</th><th class="p-3.5">Status</th><th class="p-3.5">Action</th></tr>
              </thead>
              <tbody id="withdraw-list" class="divide-y divide-[#3F4147]"><tr><td colspan="5" class="p-8 text-center text-[#949BA4]">Loading...</td></tr></tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  `;
}

window.loadEliteWallets = function () {
  const list = document.getElementById('elite-list');
  if (!list || !window.db) return;
  db.collection('wallets').orderBy('email').onSnapshot(snapshot => {
    let html = '';
    snapshot.forEach(doc => {
      const w = doc.data();
      html += `<tr class="hover:bg-[#383A40]/50">
        <td class="p-3.5 font-semibold text-[#F2F3F5]">${w.email}</td>
        <td class="p-3.5 text-[#9BA4F8] font-semibold font-mono">$${(w.balanceUSD || 0).toFixed(2)}</td>
        <td class="p-3.5 text-[#B5BAC1] font-mono">$${(w.totalEarnedUSD || 0).toFixed(2)}</td>
        <td class="p-3.5"><button type="button" onclick="window.manualCredit('${w.userId}','${w.email}')" class="bg-[#23A55A] hover:bg-[#1E8E4D] text-white px-3 py-1 rounded-md text-xs font-semibold transition-colors">Credit</button></td>
      </tr>`;
    });
    list.innerHTML = html || `<tr><td colspan="4" class="p-8 text-center text-[#949BA4]">No wallets found.</td></tr>`;
  });
};

window.manualCredit = function (userId, email) {
  const amount = parseFloat(prompt(`Enter USD to credit to ${email}:`));
  if (!amount) return;
  const walletRef = db.collection('wallets').doc(userId);
  db.runTransaction(async (tx) => {
    const snap = await tx.get(walletRef);
    const data = snap.exists ? snap.data() : {};
    tx.set(walletRef, {
      userId, email,
      balanceUSD: (data.balanceUSD || 0) + amount,
      totalEarnedUSD: (data.totalEarnedUSD || 0) + amount,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  }).then(() => alert('Credited.')).catch(e => alert(e.message));
};

window.loadWithdrawRequests = function () {
  const list = document.getElementById('withdraw-list');
  if (!list) return;
  db.collection('withdrawRequests').orderBy('createdAt', 'desc').onSnapshot(snapshot => {
    let html = '';
    snapshot.forEach(doc => {
      const w = doc.data();
      const id = doc.id;
      html += `<tr class="hover:bg-[#383A40]/50">
        <td class="p-3.5 font-semibold text-[#F2F3F5]">${w.email}</td>
        <td class="p-3.5 font-semibold text-[#9BA4F8] font-mono">$${w.amountUSD}</td>
        <td class="p-3.5 text-xs text-[#B5BAC1]">${w.paymentMethod}</td>
        <td class="p-3.5"><span class="stark-badge uppercase">${w.status}</span></td>
        <td class="p-3.5">${w.status === 'pending' ? `<button type="button" onclick="window.handleWithdrawStatus('${id}','paid')" class="bg-[#23A55A] hover:bg-[#1E8E4D] text-white p-1.5 rounded-md transition-colors" title="Mark Paid"><span class="material-icons text-[16px] block">check</span></button>` : ''}</td>
      </tr>`;
    });
    list.innerHTML = html || `<tr><td colspan="5" class="p-8 text-center text-[#949BA4]">No pending requests.</td></tr>`;
  });
};

window.handleWithdrawStatus = async function (id, status) {
  if (!confirm(`Mark as ${status}?`)) return;
  await db.collection('withdrawRequests').doc(id).update({ status });
  alert('Updated.');
};

window.creditEliteWallet = async function (adminUser, order) {
  const usd = (order.amount / INR_PER_USD) * COMMISSION_RATE;
  const commissionUSD = Math.round(usd * 100) / 100;
  const walletRef = db.collection('wallets').doc(adminUser.uid);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(walletRef);
    const data = snap.exists ? snap.data() : {};
    tx.set(walletRef, {
      userId: adminUser.uid, email: adminUser.email,
      balanceUSD: (data.balanceUSD || 0) + commissionUSD,
      totalEarnedUSD: (data.totalEarnedUSD || 0) + commissionUSD,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  });
};

/* =========================================
   5. PAYMENT ADMIN PANEL
   ========================================= */

function AdminPaymentsPage() {
  if (!window.isAdmin) { window.router.navigateTo('/'); return ''; }
  setTimeout(() => window.loadAdminPaymentDetails(), 100);

  return `
    <div class="max-w-4xl mx-auto pb-12 space-y-6">
      <div class="flex items-center justify-between border-b border-[#3F4147] pb-4">
        <div>
          <h1 class="text-2xl font-bold text-[#F2F3F5]">Payment Methods &amp; QR Admin</h1>
          <p class="text-xs text-[#B5BAC1] mt-0.5">Configure UPI, NayaPay/EasyPaisa, Binance, and PayPal details &amp; custom QR codes</p>
        </div>
        <button type="button" onclick="window.router.navigateTo('/admin')" class="stark-btn-secondary py-1.5 px-3 text-xs">Back</button>
      </div>

      <div id="payment-admin-loading" class="stark-panel text-center py-12">
        <div class="stark-spinner mx-auto mb-2"></div>
        <p class="text-xs text-[#B5BAC1]">Loading current payment configuration...</p>
      </div>

      <div id="payment-admin-form" class="hidden space-y-5">

        <div class="stark-card p-5 space-y-4">
          <div class="flex items-center gap-3">
            <img src="assets/icons/pay_upi.png" class="h-6 object-contain">
            <h3 class="font-bold text-sm text-[#F2F3F5]">1. UPI (India)</h3>
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">UPI ID (VPA)</label>
              <input type="text" id="pay-upi-id" class="w-full form-input font-mono" placeholder="username@upi">
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Account Holder / Store Name</label>
              <input type="text" id="pay-upi-name" class="w-full form-input" placeholder="StarkStore">
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Custom UPI QR Code Image</label>
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input type="file" id="pay-upi-file" accept="image/*" onchange="window.previewQRUpload(this, 'pay-upi-preview', 'pay-upi-qrurl')" class="text-xs">
              <input type="text" id="pay-upi-qrurl" class="flex-1 form-input text-xs font-mono" placeholder="Or enter direct image URL...">
              <div id="pay-upi-preview" class="w-12 h-12 rounded-lg bg-[#1E1F22] border border-[#3F4147] flex items-center justify-center overflow-hidden flex-shrink-0">
                <span class="material-icons text-[#949BA4] text-[18px]">qr_code</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stark-card p-5 space-y-4">
          <div class="flex items-center gap-3">
            <img src="assets/icons/pay_nayapay.png" class="h-6 object-contain">
            <h3 class="font-bold text-sm text-[#F2F3F5]">2. NayaPay / EasyPaisa (Pakistan)</h3>
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Mobile / Account Number</label>
              <input type="text" id="pay-ep-number" class="w-full form-input font-mono" placeholder="03041234567">
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Account Holder Name</label>
              <input type="text" id="pay-ep-name" class="w-full form-input" placeholder="Muzammil Hasnain">
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Custom QR Code Image (Optional)</label>
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input type="file" id="pay-ep-file" accept="image/*" onchange="window.previewQRUpload(this, 'pay-ep-preview', 'pay-ep-qrurl')" class="text-xs">
              <input type="text" id="pay-ep-qrurl" class="flex-1 form-input text-xs font-mono" placeholder="Or paste image URL...">
              <div id="pay-ep-preview" class="w-12 h-12 rounded-lg bg-[#1E1F22] border border-[#3F4147] flex items-center justify-center overflow-hidden flex-shrink-0">
                <span class="material-icons text-[#949BA4] text-[18px]">qr_code</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stark-card p-5 space-y-4">
          <div class="flex items-center gap-3">
            <img src="assets/icons/pay_binance.png" class="h-6 object-contain">
            <h3 class="font-bold text-sm text-[#F2F3F5]">3. Binance Pay (USDT)</h3>
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Binance Pay ID</label>
            <input type="text" id="pay-binance-id" class="w-full form-input font-mono" placeholder="998477777">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Binance Pay QR Code Image</label>
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input type="file" id="pay-binance-file" accept="image/*" onchange="window.previewQRUpload(this, 'pay-binance-preview', 'pay-binance-qrurl')" class="text-xs">
              <input type="text" id="pay-binance-qrurl" class="flex-1 form-input text-xs font-mono" placeholder="Or paste direct image URL...">
              <div id="pay-binance-preview" class="w-12 h-12 rounded-lg bg-[#1E1F22] border border-[#3F4147] flex items-center justify-center overflow-hidden flex-shrink-0">
                <span class="material-icons text-[#949BA4] text-[18px]">qr_code</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stark-card p-5 space-y-4">
          <div class="flex items-center gap-3">
            <img src="assets/icons/pay_paypal.png" class="h-6 object-contain">
            <h3 class="font-bold text-sm text-[#F2F3F5]">4. PayPal (USD)</h3>
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">PayPal Email or me-link</label>
            <input type="text" id="pay-paypal-email" class="w-full form-input" placeholder="yourname@gmail.com or paypal.me/link">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">PayPal QR Image (Optional)</label>
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input type="file" id="pay-paypal-file" accept="image/*" onchange="window.previewQRUpload(this, 'pay-paypal-preview', 'pay-paypal-qrurl')" class="text-xs">
              <input type="text" id="pay-paypal-qrurl" class="flex-1 form-input text-xs font-mono" placeholder="Or paste direct image URL...">
              <div id="pay-paypal-preview" class="w-12 h-12 rounded-lg bg-[#1E1F22] border border-[#3F4147] flex items-center justify-center overflow-hidden flex-shrink-0">
                <span class="material-icons text-[#949BA4] text-[18px]">qr_code</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stark-card p-5 space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-[#29B6F6]/15 border border-[#29B6F6]/30 text-[#29B6F6] flex items-center justify-center flex-shrink-0">
              <span class="material-icons text-[18px]">send</span>
            </div>
            <div>
              <h3 class="font-bold text-sm text-[#F2F3F5]">5. Telegram Bot Order Alerts</h3>
              <p class="text-xs text-[#B5BAC1]">Receive instant order notifications with UTR &amp; customer details in Telegram</p>
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Telegram Bot Token</label>
              <input type="text" id="pay-tg-token" class="w-full form-input text-xs font-mono" placeholder="8491648554:AAHwIlmoD6jrIZlhMdSd0Pd8mNYJebkrWxE">
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Telegram Chat ID (Admin or Group)</label>
              <input type="text" id="pay-tg-chatid" class="w-full form-input text-xs font-mono" placeholder="6879169726">
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" onclick="window.testTelegramBotNotification()" class="stark-btn-secondary py-2 px-3.5 text-xs">
              <span class="material-icons text-[16px] text-[#9BA4F8]">notifications_active</span>
              <span>Send Test Telegram Alert</span>
            </button>
            <span id="tg-test-status" class="text-xs text-[#B5BAC1]"></span>
          </div>
        </div>

        <div class="pt-2 flex justify-end">
          <button type="button" onclick="window.saveAdminPaymentDetails()" class="stark-btn-primary px-6 py-3 text-sm">
            <span class="material-icons text-[18px]">save</span>
            <span>Save All Payment Methods &amp; Bot Config</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

window.loadAdminPaymentDetails = async function () {
  const loading = document.getElementById('payment-admin-loading');
  const form = document.getElementById('payment-admin-form');
  if (!loading || !form || !window.db) return;

  try {
    const doc = await db.collection('siteConfig').doc('paymentDetails').get();
    const data = doc.exists ? (doc.data() || {}) : {};

    const upi = data.upi || {};
    document.getElementById('pay-upi-id').value = upi.id || 'fucckkoffabhishekhop@fam';
    document.getElementById('pay-upi-name').value = upi.name || 'StarkStore';
    document.getElementById('pay-upi-qrurl').value = upi.qrUrl || '';
    if (upi.qrUrl) document.getElementById('pay-upi-preview').innerHTML = `<img src="${upi.qrUrl}" class="w-full h-full object-cover">`;

    const ep = data.ep || {};
    document.getElementById('pay-ep-number').value = ep.number || '03045381058';
    document.getElementById('pay-ep-name').value = ep.name || 'Muzammil Hasnain';
    document.getElementById('pay-ep-qrurl').value = ep.qrUrl || '';
    if (ep.qrUrl) document.getElementById('pay-ep-preview').innerHTML = `<img src="${ep.qrUrl}" class="w-full h-full object-cover">`;

    const binance = data.binance || {};
    document.getElementById('pay-binance-id').value = binance.payId || '998477777';
    document.getElementById('pay-binance-qrurl').value = binance.qrUrl || '';
    if (binance.qrUrl) document.getElementById('pay-binance-preview').innerHTML = `<img src="${binance.qrUrl}" class="w-full h-full object-cover">`;

    const paypal = data.paypal || {};
    document.getElementById('pay-paypal-email').value = paypal.email || 'starkmods@paypal.me';
    document.getElementById('pay-paypal-qrurl').value = paypal.qrUrl || '';
    if (paypal.qrUrl) document.getElementById('pay-paypal-preview').innerHTML = `<img src="${paypal.qrUrl}" class="w-full h-full object-cover">`;

    document.getElementById('pay-tg-token').value = data.tgBotToken || '8491648554:AAHwIlmoD6jrIZlhMdSd0Pd8mNYJebkrWxE';
    document.getElementById('pay-tg-chatid').value = data.tgChatId || '6879169726';

    loading.classList.add('hidden');
    form.classList.remove('hidden');
  } catch (e) {
    loading.innerHTML = `<div class="text-[#F2797D] font-semibold text-sm">Error loading payment data: ${e.message}</div>`;
  }
};

window.testTelegramBotNotification = async function () {
  const token = document.getElementById('pay-tg-token').value.trim() || '8491648554:AAHwIlmoD6jrIZlhMdSd0Pd8mNYJebkrWxE';
  const chatId = document.getElementById('pay-tg-chatid').value.trim() || '6879169726';
  const statusEl = document.getElementById('tg-test-status');

  if (statusEl) statusEl.innerText = 'Sending test message...';

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: '<b>Test Notification from Stark Mods Admin</b>\nTelegram Bot is successfully connected! Order alerts are active.',
        parse_mode: 'HTML'
      })
    });
    const data = await res.json();
    if (data.ok) {
      if (statusEl) statusEl.innerHTML = `<span class="text-[#5CD28A] font-semibold">Sent successfully! Check your Telegram.</span>`;
    } else {
      if (statusEl) statusEl.innerHTML = `<span class="text-[#F2797D] font-semibold">Error: ${data.description}</span>`;
    }
  } catch (e) {
    if (statusEl) statusEl.innerHTML = `<span class="text-[#F2797D] font-semibold">Failed: ${e.message}</span>`;
  }
};

window.previewQRUpload = function (inputEl, previewId, urlInputId) {
  if (inputEl.files && inputEl.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const dataUri = e.target.result;
      const preview = document.getElementById(previewId);
      const urlInput = document.getElementById(urlInputId);
      if (preview) preview.innerHTML = `<img src="${dataUri}" class="w-full h-full object-cover">`;
      if (urlInput) urlInput.value = dataUri;
    };
    reader.readAsDataURL(inputEl.files[0]);
  }
};

window.saveAdminPaymentDetails = async function () {
  if (!confirm('Save these payment details & QR codes? They will immediately apply to checkout.')) return;

  const paymentData = {
    upi: {
      id: document.getElementById('pay-upi-id').value.trim() || 'fucckkoffabhishekhop@fam',
      name: document.getElementById('pay-upi-name').value.trim() || 'StarkStore',
      qrUrl: document.getElementById('pay-upi-qrurl').value.trim()
    },
    ep: {
      number: document.getElementById('pay-ep-number').value.trim(),
      name: document.getElementById('pay-ep-name').value.trim(),
      qrUrl: document.getElementById('pay-ep-qrurl').value.trim()
    },
    binance: {
      payId: document.getElementById('pay-binance-id').value.trim(),
      qrUrl: document.getElementById('pay-binance-qrurl').value.trim()
    },
    paypal: {
      email: document.getElementById('pay-paypal-email').value.trim(),
      qrUrl: document.getElementById('pay-paypal-qrurl').value.trim()
    },
    tgBotToken: document.getElementById('pay-tg-token').value.trim() || '8491648554:AAHwIlmoD6jrIZlhMdSd0Pd8mNYJebkrWxE',
    tgChatId: document.getElementById('pay-tg-chatid').value.trim() || '6879169726',
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  try {
    await db.collection('siteConfig').doc('paymentDetails').set(paymentData, { merge: true });
    window.paymentConfig = paymentData;
    alert('Payment methods, FamPay details and Telegram Bot config successfully updated!');
  } catch (e) {
    alert('Failed to save: ' + e.message);
  }
};

/* =========================================
   6. GAMES & APPS CARDS ADMIN PANEL (Play Store Screenshots + YouTube Video)
   ========================================= */

function AdminModsPage() {
  if (!window.isAdmin) { window.router.navigateTo('/'); return ''; }
  setTimeout(() => window.loadAdminModsList(), 100);

  const coreCard = (id, title, badgeText, badgeCls, icon, label) => `
    <div class="stark-card p-5 space-y-3">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${icon}" class="w-11 h-11 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'">
          <div class="min-w-0">
            <h4 class="font-semibold text-sm text-[#F2F3F5] truncate">${title}</h4>
            <span class="stark-badge ${badgeCls} mt-0.5">${badgeText}</span>
          </div>
        </div>
        <button type="button" onclick="window.openGameScreenshotsModal('${id}', '${title}')" class="stark-btn-secondary py-1.5 px-2.5 text-[11px] whitespace-nowrap">
          <span class="material-icons text-[14px]">perm_media</span>
          <span>Media</span>
        </button>
      </div>
      <div>
        <label class="block text-[11px] font-semibold text-[#B5BAC1] mb-1">${label}</label>
        <div class="flex gap-2">
          <input type="text" id="admin-${id}-link" class="flex-1 form-input text-xs font-mono" placeholder="Download URL">
          <button type="button" onclick="window.saveGameModConfig('${id}', 'admin-${id}-link')" class="stark-btn-primary px-3 py-1.5 text-xs">Save</button>
        </div>
      </div>
    </div>`;

  return `
    <div class="max-w-5xl mx-auto pb-12 space-y-7">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#3F4147] pb-4">
        <div>
          <h1 class="text-2xl font-bold text-[#F2F3F5]">Games &amp; Apps Cards Admin</h1>
          <p class="text-xs text-[#B5BAC1] mt-0.5">Manually add new game or app cards with Play Store-style screenshots &amp; YouTube video</p>
        </div>
        <div class="flex gap-2">
          <button type="button" onclick="window.openAddModModal()" class="stark-btn-primary py-2 px-4 text-xs">
            <span class="material-icons text-[16px]">add</span>
            <span>Add Game / App</span>
          </button>
          <button type="button" onclick="window.router.navigateTo('/admin')" class="stark-btn-secondary py-2 px-3.5 text-xs">Back</button>
        </div>
      </div>

      <section class="space-y-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-[#949BA4]">Core Games (Links, Screenshots &amp; YouTube Video)</h2>
        <div class="grid md:grid-cols-2 gap-4">
          ${coreCard('rc25', 'Real Cricket 25 Patch', 'Free Patch', 'stark-badge-success', 'assets/icons/logo_rc25_v8_beta.png', 'Download Link')}
          ${coreCard('rc24', 'Real Cricket 24 Realistic V3', 'Free Patch', 'stark-badge-success', 'assets/icons/icon_rc24.png', 'Download Link')}
          ${coreCard('rc20', 'Real Cricket 20 VIP Mod Menu', 'Premium Mod', 'stark-badge-warning', 'assets/icons/icon_rc20.jpg', 'Direct APK Link')}
          ${coreCard('wcc3', 'WCC3 VIP Menu', 'Premium Mod', 'stark-badge-warning', 'assets/icons/icon_wcc3.png', 'Direct APK Link')}
          ${coreCard('rcswipe', 'RC SWIPE Realistic V1', 'Free Patch', 'stark-badge-success', 'assets/icons/icon_rcswipe.png', 'Download Link')}
        </div>
      </section>

      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-[#949BA4]">Custom Game &amp; App Cards</h2>
          <span class="text-xs text-[#B5BAC1]" id="custom-mods-count">Loading...</span>
        </div>
        <div id="custom-mods-list" class="space-y-3">
          <div class="stark-panel text-center py-8"><div class="stark-spinner mx-auto"></div></div>
        </div>
      </section>

      <!-- MODAL: ADD / EDIT CUSTOM GAME OR APP CARD -->
      <div id="mod-modal" class="hidden fixed inset-0 z-[999] bg-black/80 flex items-end sm:items-center justify-center p-2 sm:p-4">
        <div class="w-full max-w-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto rounded-xl border border-[#3F4147] bg-[#2B2D31] shadow-2xl custom-scrollbar">
          <div class="flex items-center justify-between border-b border-[#3F4147] pb-3">
            <div>
              <h3 class="font-bold text-base text-[#F2F3F5]" id="modal-mod-title">Add Game / App Card</h3>
              <p class="text-xs text-[#B5BAC1]">Add details, YouTube video trailer, and Play Store-style screenshots</p>
            </div>
            <button type="button" onclick="window.closeModModal()" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] flex items-center justify-center text-[#B5BAC1] hover:text-[#F2F3F5]">
              <span class="material-icons text-[18px]">close</span>
            </button>
          </div>

          <input type="hidden" id="modal-mod-id">

          <!-- 1. Kind & Name -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Card Type *</label>
              <select id="modal-mod-kind" class="w-full form-input text-xs font-semibold">
                <option value="game">Game</option>
                <option value="app">App</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Game / App Name *</label>
              <input type="text" id="modal-mod-name" class="w-full form-input text-xs" placeholder="e.g. RC 20 VIP Mod Menu">
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Subtitle / Tag</label>
            <input type="text" id="modal-mod-tag" class="w-full form-input text-xs" placeholder="e.g. Android App &middot; v2.1 or Cricket Mod">
          </div>

          <!-- 2. Badges -->
          <div class="p-3.5 rounded-lg bg-[#313338] border border-[#3F4147] space-y-2.5">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#949BA4] block">Badges (Optional)</span>
            <div class="grid grid-cols-2 gap-2">
              <input type="text" id="modal-mod-pill1-text" class="w-full form-input text-xs py-1.5" placeholder="Badge 1 (e.g. v2.0)">
              <select id="modal-mod-pill1-color" class="w-full form-input text-xs py-1.5">
                <option value="blue">Blue</option>
                <option value="emerald">Green</option>
                <option value="amber">Amber</option>
                <option value="purple">Purple</option>
                <option value="rose">Red</option>
                <option value="slate">Neutral</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input type="text" id="modal-mod-pill2-text" class="w-full form-input text-xs py-1.5" placeholder="Badge 2 (e.g. Anti-Ban)">
              <select id="modal-mod-pill2-color" class="w-full form-input text-xs py-1.5">
                <option value="amber">Amber</option>
                <option value="emerald">Green</option>
                <option value="blue">Blue</option>
                <option value="purple">Purple</option>
                <option value="rose">Red</option>
                <option value="slate">Neutral</option>
              </select>
            </div>
          </div>

          <!-- 3. Pricing -->
          <div class="p-3.5 rounded-lg bg-[#313338] border border-[#3F4147] space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[#949BA4]">Pricing &amp; License</span>
              <select id="modal-mod-type" class="form-input text-xs py-1 px-2 font-semibold" onchange="window.togglePriceField(this.value)">
                <option value="free">Free Download</option>
                <option value="paid">Paid VIP (Multi-Plan)</option>
              </select>
            </div>
            <div id="modal-price-box" class="hidden pt-2 border-t border-[#3F4147]">
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block text-[10px] font-semibold text-[#B5BAC1] mb-0.5">1 Month (₹)</label>
                  <input type="number" id="modal-mod-price-month" class="w-full form-input text-xs py-1.5 font-semibold" placeholder="250">
                </div>
                <div>
                  <label class="block text-[10px] font-semibold text-[#B5BAC1] mb-0.5">1 Year (₹)</label>
                  <input type="number" id="modal-mod-price-year" class="w-full form-input text-xs py-1.5 font-semibold" placeholder="600">
                </div>
                <div>
                  <label class="block text-[10px] font-semibold text-[#B5BAC1] mb-0.5">Lifetime (₹)</label>
                  <input type="number" id="modal-mod-price-lifetime" class="w-full form-input text-xs py-1.5 font-semibold" placeholder="1000">
                </div>
              </div>
            </div>
          </div>

          <!-- 4. YouTube Video (Plays in Play Store Gallery) -->
          <div class="p-3.5 rounded-lg bg-[#313338] border border-[#3F4147] space-y-2">
            <label class="flex items-center gap-2 text-xs font-semibold text-[#F2F3F5] cursor-pointer">
              <input type="checkbox" id="modal-mod-video-enable" class="w-4 h-4 accent-[#5865F2]" checked>
              <span>Show YouTube Video inside the Screenshots Gallery</span>
            </label>
            <input type="text" id="modal-mod-video-url" class="w-full form-input text-xs font-mono" placeholder="https://youtube.com/watch?v=... or https://youtu.be/...">
            <p class="text-[11px] text-[#949BA4]">Paste your YouTube URL or Video ID. It appears first in the Play Store-style gallery with screenshots right beside it.</p>
          </div>

          <!-- 5. Icon & Cover Banner -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Icon URL</label>
              <input type="text" id="modal-mod-icon" class="w-full form-input text-xs" placeholder="https://... or assets/icons/...">
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Cover Banner URL</label>
              <input type="text" id="modal-mod-banner" class="w-full form-input text-xs" placeholder="https://... or assets/img/...">
            </div>
          </div>

          <!-- 6. Play Store-style Multiple Screenshots -->
          <div class="p-3.5 rounded-lg bg-[#313338] border border-[#3F4147] space-y-2.5">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#949BA4] block">Screenshots Gallery (Multiple)</span>
            <div id="modal-card-screenshots-list" class="grid grid-cols-3 gap-2 min-h-[60px] p-2 bg-[#1E1F22] rounded-lg border border-[#3F4147]">
              <div class="text-[11px] text-[#949BA4] col-span-full text-center py-3">No screenshots added yet.</div>
            </div>
            <div class="flex gap-2">
              <input type="text" id="modal-card-new-shot" class="flex-1 form-input text-xs font-mono" placeholder="Paste screenshot URL...">
              <button type="button" onclick="window.addModalCardScreenshot()" class="stark-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap">Add</button>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] text-[#949BA4]">Or upload:</span>
              <input type="file" accept="image/*" multiple class="text-xs" onchange="window.uploadModalCardScreenshots(this)">
            </div>
          </div>

          <!-- 7. Link & Description -->
          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Download Link (for Free cards)</label>
            <input type="text" id="modal-mod-link" class="w-full form-input text-xs font-mono" placeholder="https://mediafire.com/... or https://dupload.net/...">
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">Description *</label>
            <textarea id="modal-mod-desc" rows="3" class="w-full form-input text-xs" placeholder="Describe features, compatibility, and instructions..."></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-[#3F4147]">
            <button type="button" onclick="window.closeModModal()" class="stark-btn-secondary py-2 px-4 text-xs">Cancel</button>
            <button type="button" onclick="window.saveCustomModCard()" class="stark-btn-primary px-5 py-2 text-xs">Save Card</button>
          </div>
        </div>
      </div>

      <!-- MODAL: CORE GAME MEDIA (Screenshots + YouTube Video) -->
      <div id="screenshots-modal" class="hidden fixed inset-0 z-[999] bg-black/80 flex items-center justify-center p-4">
        <div class="w-full max-w-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto rounded-xl border border-[#3F4147] bg-[#2B2D31] shadow-2xl custom-scrollbar">
          <div class="flex items-center justify-between border-b border-[#3F4147] pb-3">
            <div>
              <h3 class="font-bold text-base text-[#F2F3F5]" id="modal-screenshots-title">Game Media</h3>
              <p class="text-xs text-[#B5BAC1]" id="modal-screenshots-game">Manage YouTube preview video &amp; Play Store screenshots</p>
            </div>
            <button type="button" onclick="window.closeScreenshotsModal()" class="w-8 h-8 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] text-[#B5BAC1] flex items-center justify-center">
              <span class="material-icons text-[18px]">close</span>
            </button>
          </div>

          <input type="hidden" id="modal-screenshots-gameid">

          <div>
            <label class="block text-xs font-semibold text-[#B5BAC1] mb-1">YouTube Video URL (Optional — plays first in gallery)</label>
            <input type="text" id="modal-core-video-url" class="w-full form-input text-xs font-mono" placeholder="https://youtube.com/watch?v=... or https://youtu.be/...">
          </div>

          <div>
            <div class="text-xs font-semibold text-[#B5BAC1] mb-2">Current Gallery Screenshots:</div>
            <div id="modal-screenshots-list" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 min-h-[80px] p-2.5 bg-[#1E1F22] rounded-lg border border-[#3F4147]">
              <div class="text-xs text-[#949BA4] col-span-full text-center py-4">No screenshots added yet.</div>
            </div>
          </div>

          <div class="space-y-2.5 pt-3 border-t border-[#3F4147]">
            <div class="text-xs font-semibold text-[#B5BAC1]">Add New Screenshot Image:</div>
            <div class="flex gap-2">
              <input type="text" id="new-screenshot-url" class="flex-1 form-input text-xs font-mono" placeholder="https://... or assets/img/...">
              <button type="button" onclick="window.addScreenshotFromUrl()" class="stark-btn-primary px-4 py-2 text-xs whitespace-nowrap">Add URL</button>
            </div>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <span class="text-xs text-[#949BA4]">Or upload:</span>
              <input type="file" id="screenshot-file-input" accept="image/*" multiple class="text-xs" onchange="window.uploadScreenshotFile(this)">
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-[#3F4147]">
            <button type="button" onclick="window.closeScreenshotsModal()" class="stark-btn-secondary py-2 px-4 text-xs">Cancel</button>
            <button type="button" onclick="window.saveGameScreenshots()" class="stark-btn-primary px-5 py-2 text-xs">Save Media</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.loadAdminModsList = async function () {
  if (!window.db) return;

  ['rc25', 'rc24', 'rc20', 'wcc3', 'rcswipe'].forEach(async (id) => {
    try {
      const doc = await db.collection('gameConfig').doc(id).get();
      if (doc.exists) {
        const d = doc.data();
        const input = document.getElementById(`admin-${id}-link`);
        if (input && d.link) input.value = d.link;
      }
    } catch (e) {}
  });

  const list = document.getElementById('custom-mods-list');
  const countEl = document.getElementById('custom-mods-count');
  if (!list) return;

  db.collection('customCards').orderBy('createdAt', 'desc').onSnapshot(snap => {
    if (snap.empty) {
      list.innerHTML = `<div class="p-8 text-center text-[#949BA4] stark-panel text-xs">No custom game or app cards added yet. Click "Add Game / App" above to create one.</div>`;
      if (countEl) countEl.innerText = '0 Cards';
      return;
    }

    if (countEl) countEl.innerText = `${snap.size} Cards`;

    let html = '';
    snap.forEach(doc => {
      const c = doc.data();
      const id = doc.id;
      const isFree = c.type === 'free' || Number(c.price) === 0;
      const hasVideo = !!(c.enablePreview !== false && c.videoUrl);
      const shotCount = Array.isArray(c.screenshots) ? c.screenshots.length : (c.banner ? 1 : 0);
      const kind = c.kind === 'app' ? 'App' : 'Game';

      html += `
        <div class="stark-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-3 w-full sm:w-auto min-w-0">
            <img src="${c.icon || 'assets/icons/stark-32.png'}" class="w-12 h-12 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'">
            <div class="min-w-0 flex-1">
              <div class="font-semibold text-sm text-[#F2F3F5] flex flex-wrap items-center gap-1.5">
                <span>${c.name}</span>
                <span class="stark-badge stark-badge-accent">${kind}</span>
                <span class="stark-badge ${isFree ? 'stark-badge-success' : 'stark-badge-warning'}">${isFree ? 'Free' : `₹${c.price1Month || c.price || 250}`}</span>
                ${hasVideo ? `<span class="stark-badge stark-badge-danger"><span class="material-icons text-[11px]">smart_display</span> Video</span>` : ''}
                <span class="stark-badge">${shotCount} Shot${shotCount === 1 ? '' : 's'}</span>
              </div>
              <p class="text-xs text-[#B5BAC1] truncate max-w-md mt-1">${c.desc || '-'}</p>
            </div>
          </div>

          <div class="flex items-center gap-1.5 w-full sm:w-auto justify-end border-t sm:border-t-0 border-[#3F4147] pt-2.5 sm:pt-0">
            <button type="button" onclick="window.router.navigateTo('/mod?id=${encodeURIComponent(id)}')" class="w-8 h-8 rounded-lg bg-[#2B2D31] border border-[#3F4147] text-[#B5BAC1] hover:text-[#F2F3F5] hover:bg-[#383A40] flex items-center justify-center" title="Open Details Page">
              <span class="material-icons text-[16px]">open_in_new</span>
            </button>
            <button type="button" onclick="window.editCustomMod('${id}')" class="w-8 h-8 rounded-lg bg-[#2B2D31] border border-[#3F4147] text-[#9BA4F8] hover:bg-[#383A40] flex items-center justify-center" title="Edit">
              <span class="material-icons text-[16px]">edit</span>
            </button>
            <button type="button" onclick="window.deleteCustomMod('${id}')" class="w-8 h-8 rounded-lg bg-[#2B2D31] border border-[#3F4147] text-[#F2797D] hover:bg-[#383A40] flex items-center justify-center" title="Delete">
              <span class="material-icons text-[16px]">delete</span>
            </button>
          </div>
        </div>`;
    });
    list.innerHTML = html;
  });
};

window.saveGameModConfig = async function (gameId, inputId) {
  const link = document.getElementById(inputId).value.trim();
  if (!link) { alert('Please enter a valid link'); return; }
  try {
    await db.collection('gameConfig').doc(gameId).set({ link, enabled: true, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
    alert('Link saved for ' + gameId.toUpperCase());
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

/* --- CUSTOM CARD SCREENSHOTS HELPERS --- */
window.renderModalCardScreenshots = function () {
  const box = document.getElementById('modal-card-screenshots-list');
  if (!box) return;
  const arr = window.currentModalCardScreenshots || [];
  if (!arr.length) {
    box.innerHTML = `<div class="text-[11px] text-[#949BA4] col-span-full text-center py-3">No screenshots added yet.</div>`;
    return;
  }
  box.innerHTML = arr.map((url, idx) => `
    <div class="relative rounded-md overflow-hidden border border-[#3F4147] aspect-video bg-black">
      <img src="${url}" class="w-full h-full object-cover" onerror="this.src='https://placehold.co/320x180/000000/B5BAC1?text=Invalid'">
      <button type="button" onclick="window.removeModalCardScreenshot(${idx})"
              class="absolute top-1 right-1 w-5 h-5 rounded bg-[#DA373C] text-white flex items-center justify-center" title="Remove">
        <span class="material-icons text-[12px]">close</span>
      </button>
      <span class="absolute bottom-0.5 left-1 bg-black/80 text-white text-[9px] font-mono px-1 rounded">#${idx + 1}</span>
    </div>`).join('');
};

window.addModalCardScreenshot = function () {
  const inp = document.getElementById('modal-card-new-shot');
  const url = inp ? inp.value.trim() : '';
  if (!url) return;
  window.currentModalCardScreenshots.push(url);
  inp.value = '';
  window.renderModalCardScreenshots();
};

window.uploadModalCardScreenshots = function (inputEl) {
  if (!inputEl.files || !inputEl.files.length) return;
  Array.from(inputEl.files).forEach(file => {
    const reader = new FileReader();
    reader.onload = function (e) {
      window.currentModalCardScreenshots.push(e.target.result);
      window.renderModalCardScreenshots();
    };
    reader.readAsDataURL(file);
  });
  inputEl.value = '';
};

window.removeModalCardScreenshot = function (idx) {
  window.currentModalCardScreenshots.splice(idx, 1);
  window.renderModalCardScreenshots();
};

window.openAddModModal = function () {
  document.getElementById('modal-mod-id').value = '';
  document.getElementById('modal-mod-title').innerText = 'Add Game / App Card';
  document.getElementById('modal-mod-kind').value = 'game';
  document.getElementById('modal-mod-name').value = '';
  document.getElementById('modal-mod-tag').value = '';
  document.getElementById('modal-mod-pill1-text').value = '';
  document.getElementById('modal-mod-pill1-color').value = 'blue';
  document.getElementById('modal-mod-pill2-text').value = '';
  document.getElementById('modal-mod-pill2-color').value = 'amber';
  document.getElementById('modal-mod-type').value = 'free';
  document.getElementById('modal-mod-price-month').value = '250';
  document.getElementById('modal-mod-price-year').value = '600';
  document.getElementById('modal-mod-price-lifetime').value = '1000';
  document.getElementById('modal-mod-video-enable').checked = true;
  document.getElementById('modal-mod-video-url').value = '';
  document.getElementById('modal-mod-desc').value = '';
  document.getElementById('modal-mod-icon').value = '';
  document.getElementById('modal-mod-banner').value = '';
  document.getElementById('modal-mod-link').value = '';
  document.getElementById('modal-card-new-shot').value = '';
  window.currentModalCardScreenshots = [];
  window.renderModalCardScreenshots();
  window.togglePriceField('free');
  document.getElementById('mod-modal').classList.remove('hidden');
};

window.closeModModal = function () {
  document.getElementById('mod-modal').classList.add('hidden');
};

window.togglePriceField = function (val) {
  const box = document.getElementById('modal-price-box');
  if (box) box.classList.toggle('hidden', val !== 'paid');
};

window.saveCustomModCard = async function () {
  const id = document.getElementById('modal-mod-id').value.trim();
  const kind = document.getElementById('modal-mod-kind').value;
  const name = document.getElementById('modal-mod-name').value.trim();
  const tag = document.getElementById('modal-mod-tag').value.trim();
  const pill1Text = document.getElementById('modal-mod-pill1-text').value.trim();
  const pill1Color = document.getElementById('modal-mod-pill1-color').value;
  const pill2Text = document.getElementById('modal-mod-pill2-text').value.trim();
  const pill2Color = document.getElementById('modal-mod-pill2-color').value;
  const type = document.getElementById('modal-mod-type').value;
  const price1Month = type === 'paid' ? parseInt(document.getElementById('modal-mod-price-month').value || 250) : 0;
  const price1Year = type === 'paid' ? parseInt(document.getElementById('modal-mod-price-year').value || 600) : 0;
  const priceLifetime = type === 'paid' ? parseInt(document.getElementById('modal-mod-price-lifetime').value || 1000) : 0;
  const enablePreview = document.getElementById('modal-mod-video-enable').checked;
  const videoUrl = document.getElementById('modal-mod-video-url').value.trim();
  const desc = document.getElementById('modal-mod-desc').value.trim();
  const icon = document.getElementById('modal-mod-icon').value.trim();
  const screenshots = (window.currentModalCardScreenshots || []).filter(Boolean);
  const banner = document.getElementById('modal-mod-banner').value.trim() || screenshots[0] || '';
  const link = document.getElementById('modal-mod-link').value.trim();

  if (!name || !desc) {
    alert('Please fill in Name and Description.');
    return;
  }

  const payload = {
    kind,
    name, tag, pill1Text, pill1Color, pill2Text, pill2Color,
    type,
    price: price1Month,
    price1Month,
    price1Year,
    priceLifetime,
    enablePreview: !!videoUrl && enablePreview,
    videoUrl,
    desc, icon, banner, screenshots, link,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  try {
    if (id) {
      await db.collection('customCards').doc(id).set(payload, { merge: true });
    } else {
      payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await db.collection('customCards').add(payload);
    }
    window.closeModModal();
    alert('Game / App Card Saved!');
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

window.editCustomMod = async function (id) {
  const doc = await db.collection('customCards').doc(id).get();
  if (!doc.exists) return;
  const d = doc.data();

  document.getElementById('modal-mod-id').value = id;
  document.getElementById('modal-mod-title').innerText = 'Edit Game / App Card';
  document.getElementById('modal-mod-kind').value = d.kind === 'app' ? 'app' : 'game';
  document.getElementById('modal-mod-name').value = d.name || '';
  document.getElementById('modal-mod-tag').value = d.tag || '';
  document.getElementById('modal-mod-pill1-text').value = d.pill1Text || '';
  document.getElementById('modal-mod-pill1-color').value = d.pill1Color || 'blue';
  document.getElementById('modal-mod-pill2-text').value = d.pill2Text || '';
  document.getElementById('modal-mod-pill2-color').value = d.pill2Color || 'amber';
  document.getElementById('modal-mod-type').value = d.type || 'free';
  document.getElementById('modal-mod-price-month').value = d.price1Month || d.price || '250';
  document.getElementById('modal-mod-price-year').value = d.price1Year || '600';
  document.getElementById('modal-mod-price-lifetime').value = d.priceLifetime || '1000';
  document.getElementById('modal-mod-video-enable').checked = d.enablePreview !== false;
  document.getElementById('modal-mod-video-url').value = d.videoUrl || '';
  document.getElementById('modal-mod-desc').value = d.desc || '';
  document.getElementById('modal-mod-icon').value = d.icon || '';
  document.getElementById('modal-mod-banner').value = d.banner || '';
  document.getElementById('modal-mod-link').value = d.link || '';
  document.getElementById('modal-card-new-shot').value = '';
  window.currentModalCardScreenshots = Array.isArray(d.screenshots) ? [...d.screenshots] : (d.banner ? [d.banner] : []);
  window.renderModalCardScreenshots();
  window.togglePriceField(d.type || 'free');
  document.getElementById('mod-modal').classList.remove('hidden');
};

window.deleteCustomMod = async function (id) {
  if (!confirm('Are you sure you want to delete this card?')) return;
  try {
    await db.collection('customCards').doc(id).delete();
  } catch (e) {
    alert('Error: ' + e.message);
  }
};

/* --- CORE GAME MEDIA (Screenshots + YouTube Video) --- */
window.openGameScreenshotsModal = async function (gameId, gameTitle) {
  const modal = document.getElementById('screenshots-modal');
  const titleEl = document.getElementById('modal-screenshots-title');
  const gameSub = document.getElementById('modal-screenshots-game');
  const idInput = document.getElementById('modal-screenshots-gameid');
  const videoInput = document.getElementById('modal-core-video-url');
  const newUrlInput = document.getElementById('new-screenshot-url');
  const fileInput = document.getElementById('screenshot-file-input');

  if (!modal || !window.db) return;

  if (titleEl) titleEl.innerText = `${gameTitle} Media`;
  if (gameSub) gameSub.innerText = `Manage YouTube video & screenshots for ${gameId.toUpperCase()}`;
  if (idInput) idInput.value = gameId;
  if (videoInput) videoInput.value = '';
  if (newUrlInput) newUrlInput.value = '';
  if (fileInput) fileInput.value = '';

  window.currentGameScreenshots = [];

  try {
    const doc = await db.collection('gameConfig').doc(gameId).get();
    const d = doc.exists ? (doc.data() || {}) : {};
    if (videoInput) videoInput.value = d.videoUrl || '';

    if (Array.isArray(d.screenshots) && d.screenshots.length) {
      window.currentGameScreenshots = [...d.screenshots];
    } else {
      if (gameId === 'rc25') window.currentGameScreenshots = [1, 2, 3, 4].map(i => `assets/img/img_rc25_V8_${i}.jpg`);
      else if (gameId === 'rc24') window.currentGameScreenshots = [1, 2, 3, 4, 5].map(i => `assets/img/img_rc24_${i}.jpg`);
      else if (gameId === 'rc20') window.currentGameScreenshots = [1, 2, 3, 4].map(i => `assets/img/img_rc20_${i}.jpg`);
      else if (gameId === 'wcc3') window.currentGameScreenshots = [1, 2, 3, 4, 5].map(i => `assets/img/img_wcc3_${i}.jpg`);
      else if (gameId === 'rcswipe') window.currentGameScreenshots = [1, 2, 3, 4].map(i => `assets/img/img_rcswipe_${i}.jpg`);
    }
  } catch (e) {
    console.warn('Could not load game media:', e);
  }

  window.renderModalScreenshots();
  modal.classList.remove('hidden');
};

window.closeScreenshotsModal = function () {
  const modal = document.getElementById('screenshots-modal');
  if (modal) modal.classList.add('hidden');
  window.currentGameScreenshots = [];
};

window.renderModalScreenshots = function () {
  const list = document.getElementById('modal-screenshots-list');
  if (!list) return;

  if (!window.currentGameScreenshots.length) {
    list.innerHTML = `<div class="text-xs text-[#949BA4] col-span-full text-center py-4">No screenshots added yet.</div>`;
    return;
  }

  list.innerHTML = window.currentGameScreenshots.map((url, idx) => `
    <div class="relative rounded-lg overflow-hidden border border-[#3F4147] aspect-video bg-black">
      <img src="${url}" class="w-full h-full object-cover" onerror="this.src='https://placehold.co/320x180/000000/B5BAC1?text=Invalid'">
      <button type="button" onclick="window.removeModalScreenshot(${idx})"
              class="absolute top-1 right-1 w-6 h-6 rounded bg-[#DA373C] text-white hover:bg-[#C12D32] flex items-center justify-center transition-colors" title="Delete">
        <span class="material-icons text-[14px]">delete</span>
      </button>
      <div class="absolute bottom-1 left-1 bg-black/80 text-white text-[10px] font-mono px-1.5 rounded">#${idx + 1}</div>
    </div>
  `).join('');
};

window.addScreenshotFromUrl = function () {
  const input = document.getElementById('new-screenshot-url');
  const url = input ? input.value.trim() : '';
  if (!url) return;
  window.currentGameScreenshots.push(url);
  input.value = '';
  window.renderModalScreenshots();
};

window.uploadScreenshotFile = function (inputEl) {
  if (!inputEl.files || !inputEl.files.length) return;
  Array.from(inputEl.files).forEach(file => {
    const reader = new FileReader();
    reader.onload = function (e) {
      window.currentGameScreenshots.push(e.target.result);
      window.renderModalScreenshots();
    };
    reader.readAsDataURL(file);
  });
  inputEl.value = '';
};

window.removeModalScreenshot = function (idx) {
  window.currentGameScreenshots.splice(idx, 1);
  window.renderModalScreenshots();
};

window.saveGameScreenshots = async function () {
  const gameId = document.getElementById('modal-screenshots-gameid').value;
  const videoUrl = (document.getElementById('modal-core-video-url')?.value || '').trim();
  if (!gameId || !window.db) return;

  try {
    await db.collection('gameConfig').doc(gameId).set({
      screenshots: window.currentGameScreenshots,
      videoUrl: videoUrl,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    alert(`Media updated for ${gameId.toUpperCase()}!`);
    window.closeScreenshotsModal();
  } catch (e) {
    alert('Error saving: ' + e.message);
  }
};

/* =========================================
   7. EXPORTS
   ========================================= */
window.AdminPage = AdminPage;
window.AdminOrdersPage = AdminOrdersPage;
window.AdminSubOrdersPage = AdminSubOrdersPage;
window.AdminUserOrdersPage = AdminUserOrdersPage;
window.AdminEliteWalletsPage = AdminEliteWalletsPage;
window.AdminPaymentsPage = AdminPaymentsPage;
window.AdminModsPage = AdminModsPage;
