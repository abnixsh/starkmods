// pages/profile.js

const MIN_WITHDRAW_USD = 5;
const SUPPORT_TELEGRAM_URL = 'https://t.me/imsergiomoreio';

function ProfilePage() {
  if (!window.authReady && !window.currentUser) {
    return `
      <div class="max-w-md mx-auto py-20 text-center">
        <div class="stark-panel p-10">
          <div class="stark-spinner mx-auto mb-3"></div>
          <p class="text-sm text-[#B5BAC1]">Verifying your session...</p>
        </div>
      </div>`;
  }

  if (!window.currentUser) {
    return `
      <div class="max-w-md mx-auto py-14 text-center">
        <div class="stark-panel p-8">
          <div class="w-14 h-14 mx-auto rounded-xl bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center mb-5 text-[#9BA4F8]">
            <span class="material-icons text-[28px]">person</span>
          </div>
          <h2 class="text-xl font-bold text-[#F2F3F5] mb-2">Sign in to Stark Mods</h2>
          <p class="text-sm text-[#B5BAC1] mb-7 leading-relaxed">
            Access your purchased mod keys, lifetime licenses, downloads, and custom orders in one place.
          </p>
          <button type="button" onclick="window.googleLogin()"
                  class="stark-btn-primary w-full py-3 text-sm">
            <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>
      </div>
    `;
  }

  setTimeout(() => {
    window.loadUserOrders();
    if (window.isElite) {
      window.loadWalletInfo();
      window.loadWithdrawHistory();
    }
    if (window.loadCreatorSubForProfile) window.loadCreatorSubForProfile();
  }, 100);

  const isAdmin = !!window.isAdmin;
  const isElite = !!window.isElite;

  return `
    <div class="max-w-4xl mx-auto pb-12 space-y-6">
      <!-- HEADER -->
      <div class="stark-panel p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-4 min-w-0">
          <div class="relative flex-shrink-0">
            <img src="${window.currentUser.photoURL || '/assets/icons/stark-32.png'}"
                 class="w-16 h-16 rounded-full border-2 border-[#3F4147] object-cover"
                 onerror="this.src='/assets/icons/stark-32.png'">
            ${isElite ? '<div class="absolute -bottom-0.5 -right-0.5 bg-[#5865F2] text-white rounded-full p-0.5 border-2 border-[#2B2D31]"><span class="material-icons text-[11px] block">verified</span></div>' : ''}
          </div>
          <div class="text-center sm:text-left min-w-0">
            <h1 class="text-xl font-bold text-[#F2F3F5] flex items-center gap-1.5 justify-center sm:justify-start truncate" id="profile-name-line">
              ${window.currentUser.displayName || 'Stark Member'}
            </h1>
            <p class="text-[#B5BAC1] text-xs sm:text-sm truncate">${window.currentUser.email}</p>
          </div>
        </div>

        <div class="flex flex-wrap justify-center sm:justify-end gap-2 w-full sm:w-auto">
          ${isAdmin ? `
            <button type="button" onclick="window.router.navigateTo('/admin')" class="stark-btn-secondary py-2 px-3.5 text-xs text-amber-400">
              Orders Admin
            </button>
            <button type="button" onclick="window.router.navigateTo('/creator-admin')" class="stark-btn-secondary py-2 px-3.5 text-xs text-[#9BA4F8]">
              Creator Admin
            </button>
          ` : ''}
          <button type="button" onclick="window.logout()" class="text-[#F2797D] text-xs font-semibold hover:bg-[#DA373C]/15 px-3.5 py-2 rounded-lg transition-colors border border-[#DA373C]/30">
            Logout
          </button>
        </div>
      </div>

      ${isElite ? renderEliteWalletHTML() : ''}

      <!-- ORDERS SECTION -->
      <section>
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-lg font-bold text-[#F2F3F5]">Order History</h2>
          <span class="text-[11px] text-[#949BA4]">Tap an order to view details</span>
        </div>

        <div id="order-list" class="space-y-3 min-h-[140px]">
          <div class="stark-panel py-10 text-center">
            <div class="stark-spinner mx-auto mb-2"></div>
            <p class="text-xs text-[#B5BAC1]">Loading orders...</p>
          </div>
        </div>
      </section>
    </div>`;
}

// --- ORDER LOGIC ---
window.loadUserOrders = function () {
  const list = document.getElementById('order-list');
  if (!window.db || !list) return;

  window.db.collection('orders')
    .where('userId', '==', window.currentUser.uid)
    .orderBy('timestamp', 'desc')
    .onSnapshot(snapshot => {
      if (snapshot.empty) {
        list.innerHTML = `
          <div class="stark-panel text-center py-12 border-dashed">
            <span class="material-icons text-3xl text-[#949BA4] mb-2">shopping_bag</span>
            <p class="text-[#B5BAC1] text-sm">No orders found.</p>
          </div>`;
        return;
      }

      let html = '';
      snapshot.forEach(doc => {
        const o = doc.data();
        const docId = doc.id;
        const isSub = o.gameId && String(o.gameId).startsWith('sub_');

        const title = isSub ? (o.item?.gameName || 'Subscription') : (o.item?.gameName || 'Unknown Item');
        const image = o.item?.image || 'assets/icons/icon_wcc3.png';

        const priceVal = o.amount !== undefined ? o.amount : (o.paidAmount !== undefined ? o.paidAmount : (o.basePriceINR !== undefined ? o.basePriceINR : (o.item?.price !== undefined ? o.item.price : 0)));
        const currSymbol = o.paidCurrency === 'PKR' ? 'Rs ' : (o.paidCurrency === 'USD' || o.paidCurrency === 'USDT' ? '$' : '₹');

        let statusBadge = '';
        if (o.status === 'approved') {
          statusBadge = `<span class="stark-badge stark-badge-success"><span class="material-icons text-[11px]">check_circle</span> Active</span>`;
        } else if (o.status === 'rejected') {
          statusBadge = `<span class="stark-badge stark-badge-danger"><span class="material-icons text-[11px]">cancel</span> Rejected</span>`;
        } else {
          statusBadge = `<span class="stark-badge stark-badge-warning"><span class="material-icons text-[11px]">hourglass_empty</span> Processing</span>`;
        }

        html += `
          <div onclick="window.openOrderDetails('${docId}')"
               class="stark-card hover:bg-[#383A40] hover:border-[#5865F2] p-4 flex justify-between items-center gap-4 cursor-pointer transition-colors">
            <div class="flex items-center gap-3.5 min-w-0">
              <img src="${image}" class="w-12 h-12 rounded-lg object-cover border border-[#3F4147] flex-shrink-0" onerror="this.src='/assets/icons/stark-32.png'">
              <div class="min-w-0">
                <div class="font-semibold text-[#F2F3F5] text-sm truncate">${title}</div>
                <div class="text-xs text-[#B5BAC1] mb-1.5">
                  ${o.item?.planName || 'Standard'} &middot; ${currSymbol}${priceVal}
                </div>
                ${statusBadge}
              </div>
            </div>
            <span class="w-8 h-8 rounded-lg bg-[#2B2D31] border border-[#3F4147] flex items-center justify-center text-[#B5BAC1] flex-shrink-0">
              <span class="material-icons text-[18px]">chevron_right</span>
            </span>
          </div>`;
      });

      list.innerHTML = html;
    }, error => {
      console.error('DB Error:', error);
      list.innerHTML = `<div class="stark-panel p-6 text-center text-[#F2797D] text-sm">Error loading orders.</div>`;
    });
};

window.openOrderDetails = function (orderId) {
  window.currentViewingOrderId = orderId;
  window.router.navigateTo('/order-details');
};

// --- ELITE WALLET ---
function renderEliteWalletHTML() {
  return `
    <div class="stark-panel p-5 sm:p-6" id="wallet-card">
      <h2 class="text-base font-bold mb-1 text-[#F2F3F5]">Team Wallet</h2>
      <p class="text-xs text-[#B5BAC1] mb-4">
        You earn 10% of each approved order. Min withdraw $${MIN_WITHDRAW_USD}.
      </p>

      <div class="flex flex-wrap gap-6 mb-5">
        <div class="bg-[#1E1F22] border border-[#3F4147] rounded-lg px-4 py-3 min-w-[130px]">
          <div class="text-[10px] text-[#949BA4] uppercase font-semibold tracking-wider">Available</div>
          <div class="text-2xl font-bold text-[#9BA4F8] mt-0.5" id="wallet-balance">$0.00</div>
        </div>
        <div class="bg-[#1E1F22] border border-[#3F4147] rounded-lg px-4 py-3 min-w-[130px]">
          <div class="text-[10px] text-[#949BA4] uppercase font-semibold tracking-wider">Total Earned</div>
          <div class="text-xl font-bold text-[#F2F3F5] mt-1" id="wallet-earned">$0.00</div>
        </div>
      </div>

      <div class="mb-4">
        <label class="block text-[11px] font-semibold text-[#B5BAC1] mb-1.5 uppercase tracking-wider">Withdrawal Method</label>
        <textarea id="wallet-method-input" rows="2"
                  class="w-full form-input"
                  placeholder="e.g. EasyPaisa 030..., Binance ID..."></textarea>
      </div>

      <div class="flex flex-wrap gap-2.5 items-center mb-5">
        <button type="button" onclick="window.savePaymentMethod()" class="stark-btn-secondary py-2 px-4 text-xs">
          Save Method
        </button>
        <button type="button" onclick="window.requestWithdrawal()" class="bg-[#23A55A] hover:bg-[#1E8E4D] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors">
          Request Withdraw
        </button>
        <span id="wallet-status-msg" class="text-xs text-[#B5BAC1]"></span>
      </div>

      <div class="border-t border-[#3F4147] pt-4">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[#949BA4] mb-2">Withdrawal History</h3>
        <div id="withdraw-history" class="space-y-1.5 text-xs text-[#B5BAC1]">
          <div>Loading...</div>
        </div>
      </div>
    </div>
  `;
}

window.loadWalletInfo = function () {
  const uid = window.currentUser.uid;
  if (!window.db) return;
  db.collection('wallets').doc(uid).onSnapshot(snap => {
    const data = snap.exists ? snap.data() : {};
    const balEl = document.getElementById('wallet-balance');
    const earnEl = document.getElementById('wallet-earned');
    const methodEl = document.getElementById('wallet-method-input');
    if (balEl) balEl.textContent = `$${(data.balanceUSD || 0).toFixed(2)}`;
    if (earnEl) earnEl.textContent = `$${(data.totalEarnedUSD || 0).toFixed(2)}`;
    if (methodEl && !methodEl.dataset.loaded) {
      methodEl.value = data.paymentMethod || '';
      methodEl.dataset.loaded = '1';
    }
  });
};

window.savePaymentMethod = async function () {
  const uid = window.currentUser.uid;
  const method = document.getElementById('wallet-method-input').value.trim();
  const msgEl = document.getElementById('wallet-status-msg');
  if (!method) { alert('Enter payment method.'); return; }
  try {
    await db.collection('wallets').doc(uid).set({
      userId: uid, email: window.currentUser.email, paymentMethod: method, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    if (msgEl) { msgEl.textContent = 'Saved.'; setTimeout(() => (msgEl.textContent = ''), 2000); }
  } catch (e) { alert(e.message); }
};

window.requestWithdrawal = async function () {
  const uid = window.currentUser.uid;
  const walletRef = db.collection('wallets').doc(uid);
  const msgEl = document.getElementById('wallet-status-msg');
  let amountUSD = 0, method = '';
  try {
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(walletRef);
      if (!snap.exists) throw new Error('No wallet.');
      const data = snap.data();
      const balance = data.balanceUSD || 0;
      method = data.paymentMethod || '';
      if (balance < MIN_WITHDRAW_USD) throw new Error(`Min withdraw $${MIN_WITHDRAW_USD}.`);
      if (!method) throw new Error('Set payment method.');
      amountUSD = Math.floor(balance * 100) / 100;
      const reqRef = db.collection('withdrawRequests').doc();
      tx.set(reqRef, {
        userId: uid, email: window.currentUser.email, amountUSD, paymentMethod: method, status: 'pending', createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      tx.update(walletRef, { balanceUSD: balance - amountUSD, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
    });
    if (msgEl) { msgEl.textContent = 'Requested.'; setTimeout(() => (msgEl.textContent = ''), 2000); }
  } catch (e) { alert(e.message); }
};

window.loadWithdrawHistory = function () {
  const uid = window.currentUser.uid;
  const container = document.getElementById('withdraw-history');
  if (!container || !window.db) return;
  db.collection('withdrawRequests').where('userId', '==', uid).orderBy('createdAt', 'desc').onSnapshot(snap => {
    if (snap.empty) { container.innerHTML = 'No withdrawals.'; return; }
    let html = '';
    snap.forEach(doc => {
      const w = doc.data();
      const color = w.status === 'paid' ? 'text-[#5CD28A]' : (w.status === 'rejected' ? 'text-[#F2797D]' : 'text-[#F6CB6C]');
      html += `<div class="flex justify-between border-b border-[#3F4147] py-1.5"><span class="text-[#F2F3F5] font-mono">$${w.amountUSD.toFixed(2)}</span><span class="${color} font-semibold uppercase">${w.status}</span></div>`;
    });
    container.innerHTML = html;
  });
};

window.loadCreatorSubForProfile = function () {
  if (!window.currentUser || !window.db) return;
  const uid = window.currentUser.uid;
  const nameEl = document.getElementById('profile-name-line');
  if (!nameEl) return;
  db.collection('creatorSubs').doc(uid).onSnapshot(snap => {
    const data = snap.exists ? snap.data() : null;
    let hasActive = false;
    if (data && data.status === 'active' && data.expiresAt && data.expiresAt.toDate) {
      hasActive = data.expiresAt.toDate().getTime() > Date.now();
    }
    if (hasActive && !nameEl.innerHTML.includes('workspace_premium')) {
      nameEl.innerHTML += ` <span class="material-icons text-[#9BA4F8] text-[18px]">workspace_premium</span>`;
    }
  });
};

window.ProfilePage = ProfilePage;
