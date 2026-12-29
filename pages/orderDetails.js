// pages/orderDetails.js

(function () {
  'use strict';

  const COMMON_VIDEO_ID = 'fgJeFQKsZCs';
  const VPHONE_LINK = 'https://play.google.com/store/apps/details?id=com.yoyo.snake.rush';

  const GAME_CONFIG = {
    rc20: {
      videoId: COMMON_VIDEO_ID,
      isShort: true,
      vPhoneLink: VPHONE_LINK,
      modLink: 'https://github.com/abnixsh/starkmods/releases/download/cr20v6.1/RC20.VIP.v6.1.Mod.apk',
      steps: [
        '<b>Step 1:</b> Download <b>VPhoneGaGa</b> from the Play Store button below.',
        '<b>Step 2:</b> Download the <b>RC20 Mod Injector</b> from the blue button.',
        '<b>Step 3:</b> Open VPhoneGaGa. Create an <b>Android 7 (64-bit)</b> ROM.',
        '<b>Step 4:</b> Inside VPhone, import the Injector via "File Transfer".',
        '<b>Step 5:</b> Open Injector, Paste Key, and Start Game.'
      ]
    },
    wcc3: {
      videoId: COMMON_VIDEO_ID,
      isShort: true,
      vPhoneLink: VPHONE_LINK,
      modLink: 'https://github.com/abnixsh/starkmods/releases/download/wcc3/WCC3.VIP.v3.2.3.apk',
      steps: [
        '<b>Step 1:</b> Download <b>VPhoneGaGa</b> from the Play Store button below.',
        '<b>Step 2:</b> Download the <b>WCC3 Mod</b> from the blue button.',
        '<b>Step 3:</b> Open VPhoneGaGa. Create an <b>Android 7</b> ROM.',
        '<b>Step 4:</b> Import the WCC3 Mod into VPhoneGaGa.',
        '<b>Step 5:</b> Open Mod, Paste Key, and Login.'
      ]
    },
    default: {
      videoId: '',
      steps: ['Download APK.', 'Install.', 'Enter Key.']
    }
  };

  function OrderDetailsPage() {
    const orderId = window.currentViewingOrderId;

    if (!window.currentUser) {
      setTimeout(() => window.router.navigateTo('/'), 100);
      return '';
    }

    if (!orderId) {
      return `
        <div class="max-w-md mx-auto py-16 text-center">
          <div class="stark-panel p-8">
            <div class="w-12 h-12 bg-[#313338] border border-[#3F4147] rounded-xl flex items-center justify-center mx-auto mb-4">
              <span class="material-icons text-[#949BA4]">search_off</span>
            </div>
            <p class="text-[#B5BAC1] text-sm mb-5">No order selected.</p>
            <button type="button" onclick="window.router.navigateTo('/profile')" class="stark-btn-primary px-6 py-2.5 text-sm">
              Go Back
            </button>
          </div>
        </div>`;
    }

    setTimeout(() => loadOrderDetails(orderId), 50);

    return `
      <div class="max-w-3xl mx-auto pb-12">
        <div class="flex items-center gap-3 pb-4 mb-6 border-b border-[#3F4147]">
          <button type="button" onclick="window.router.navigateTo('/profile')"
                  class="w-9 h-9 flex items-center justify-center rounded-lg bg-[#2B2D31] hover:bg-[#383A40] border border-[#3F4147] text-[#F2F3F5] transition-colors">
            <span class="material-icons text-[18px]">arrow_back</span>
          </button>
          <h1 class="text-xl font-bold text-[#F2F3F5]">Order Details</h1>
        </div>

        <div id="order-detail-container">
          <div class="stark-panel py-16 text-center">
            <div class="stark-spinner mx-auto mb-3"></div>
            <p class="text-[#B5BAC1] text-xs">Retrieving order data...</p>
          </div>
        </div>
      </div>
    `;
  }

  function loadOrderDetails(orderId) {
    const container = document.getElementById('order-detail-container');
    if (!container || !window.db) return;

    window.db.collection('orders').doc(orderId).onSnapshot(doc => {
      if (!doc.exists) {
        container.innerHTML = `<div class="stark-panel p-8 text-center text-[#F2797D] font-semibold">Order not found in database.</div>`;
        return;
      }
      renderOrderContent(container, doc.data(), doc.id);
    });
  }

  function renderOrderContent(container, order, docId) {
    const gameId = order.item?.gameId || 'default';
    const config = GAME_CONFIG[gameId] || GAME_CONFIG.default;
    const isSub = String(gameId).startsWith('sub_');

    let statusUI = '';

    if (order.status === 'pending') {
      statusUI = `
        <div class="stark-panel border-[#F0B232]/40 p-8 text-center mb-6">
          <div class="w-14 h-14 bg-[#F0B232]/15 border border-[#F0B232]/30 rounded-xl flex items-center justify-center mx-auto mb-4 text-[#F6CB6C]">
            <span class="material-icons text-[28px]">hourglass_top</span>
          </div>
          <h2 class="text-xl font-bold text-[#F2F3F5] mb-1.5">Verifying Payment</h2>
          <p class="text-[#B5BAC1] text-sm mb-4 font-mono">Transaction ID: ${order.transId}</p>
          <span class="stark-badge stark-badge-warning">Est. time: 10–30 Mins</span>
        </div>`;
    } else if (order.status === 'rejected') {
      statusUI = `
        <div class="stark-panel border-[#DA373C]/40 p-8 text-center mb-6">
          <span class="material-icons text-4xl text-[#F2797D] mb-2">cancel</span>
          <h2 class="text-xl font-bold text-[#F2F3F5] mb-1.5">Order Rejected</h2>
          <p class="text-[#B5BAC1] text-sm mb-5">We couldn't verify your payment details.</p>
          <button type="button" onclick="window.contactSupportWithId('${docId}')"
                  class="bg-[#DA373C] hover:bg-[#C12D32] text-white px-6 py-2.5 rounded-lg font-semibold text-sm transition-colors">
            Contact Support
          </button>
        </div>`;
    } else if (order.status === 'approved') {
      let finalModLink = order.downloadUrl || config.modLink;
      if (!finalModLink || finalModLink === '#') finalModLink = '#';
      else if (!finalModLink.startsWith('http')) finalModLink = 'https://' + finalModLink;

      if (!isSub) {
        const downloadsHTML = `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <a href="${config.vPhoneLink}" target="_blank" rel="noopener noreferrer"
               class="stark-card hover:bg-[#383A40] hover:border-[#23A55A] p-4 flex items-center gap-3.5 transition-colors">
              <div class="w-12 h-12 rounded-lg overflow-hidden border border-[#3F4147] flex-shrink-0 bg-[#1E1F22]">
                <img src="assets/icons/vphoneos.jpg" class="w-full h-full object-cover" onerror="this.src='https://placehold.co/48/1E1F22/B5BAC1?text=VP'">
              </div>
              <div class="min-w-0">
                <div class="text-[10px] font-semibold text-[#5CD28A] uppercase tracking-wider">Required App</div>
                <div class="text-base font-bold text-[#F2F3F5]">VPhoneGaGa</div>
                <div class="text-xs text-[#B5BAC1]">Get from Play Store</div>
              </div>
            </a>

            <a href="${finalModLink}" target="_blank" rel="noopener noreferrer"
               class="bg-[#5865F2] hover:bg-[#4752C4] rounded-xl p-4 flex items-center gap-3.5 transition-colors text-white">
              <div class="w-12 h-12 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                <span class="material-icons text-2xl">download</span>
              </div>
              <div class="min-w-0">
                <div class="text-[10px] font-semibold text-white/80 uppercase tracking-wider">Step 2</div>
                <div class="text-base font-bold">Download Mod</div>
                <div class="text-xs text-white/80">Direct Link</div>
              </div>
            </a>
          </div>`;

        statusUI = `
          <div class="flex items-center gap-2 mb-4">
            <span class="w-2 h-2 rounded-full bg-[#23A55A]"></span>
            <span class="text-xs font-semibold text-[#5CD28A] uppercase tracking-wider">Order Active</span>
          </div>

          <div class="stark-panel p-5 sm:p-6 mb-8">
            <div class="flex justify-between items-start mb-4">
              <div>
                <p class="text-[11px] font-semibold text-[#949BA4] uppercase tracking-wider">License Key</p>
                <p class="text-xs text-[#B5BAC1] mt-0.5">Single Device Access</p>
              </div>
              <span class="material-icons text-[#949BA4]">vpn_key</span>
            </div>

            <div class="bg-[#1E1F22] border border-[#3F4147] rounded-lg p-3.5 flex items-center gap-3">
              <code class="font-mono text-base sm:text-lg text-[#F6CB6C] tracking-wide flex-1 break-all select-all">
                ${order.key || 'Generating...'}
              </code>
              <button type="button" onclick="window.copyKey('${order.key}')"
                      class="w-9 h-9 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] text-[#F2F3F5] flex items-center justify-center transition-colors flex-shrink-0"
                      title="Copy Key">
                <span class="material-icons text-[16px]">content_copy</span>
              </button>
            </div>
          </div>

          <h3 class="text-base font-bold text-[#F2F3F5] mb-3">Installation Files</h3>
          ${downloadsHTML}

          <div class="stark-panel p-5 sm:p-6 space-y-6">
            ${config.videoId ? `
            <div class="bg-[#1E1F22] rounded-xl overflow-hidden border border-[#3F4147] relative aspect-[9/16] max-w-[260px] mx-auto">
              <iframe class="w-full h-full absolute inset-0 border-0"
                      src="https://www.youtube.com/embed/${config.videoId}?rel=0&modestbranding=1"
                      title="Tutorial"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen></iframe>
            </div>` : ''}

            <div>
              <h3 class="font-bold text-[#F2F3F5] mb-4 flex items-center gap-2 text-sm">
                <span class="material-icons text-[#9BA4F8] text-[18px]">format_list_numbered</span>
                <span>Setup Instructions</span>
              </h3>
              <div class="space-y-4">
                ${config.steps.map((step, i) => `
                  <div class="flex gap-3">
                    <div class="flex-shrink-0 w-7 h-7 rounded-md bg-[#5865F2] text-white flex items-center justify-center text-xs font-bold">
                      ${i + 1}
                    </div>
                    <p class="text-sm text-[#B5BAC1] leading-relaxed pt-0.5">${step}</p>
                  </div>`).join('')}
              </div>
            </div>
          </div>`;
      } else {
        statusUI = `
          <div class="stark-panel border-[#5865F2]/40 p-8 text-center mb-6">
            <div class="w-14 h-14 bg-[#5865F2]/15 border border-[#5865F2]/30 rounded-xl flex items-center justify-center mx-auto mb-4 text-[#9BA4F8]">
              <span class="material-icons text-3xl">verified</span>
            </div>
            <h2 class="text-2xl font-bold text-[#F2F3F5] mb-2">Creator Plan Active</h2>
            <p class="text-[#B5BAC1] text-sm mb-6">You now have unlimited access to all premium modding tools.</p>
            <button type="button" onclick="window.router.navigateTo('/creator')" class="stark-btn-primary px-6 py-2.5 text-sm">
              Launch Creator Studio
            </button>
          </div>`;
      }
    }

    const priceVal = order.amount ?? order.paidAmount ?? order.basePriceINR ?? order.item?.price ?? '0';
    const currSym = order.paidCurrency === 'PKR' ? 'Rs ' : (order.paidCurrency === 'USD' || order.paidCurrency === 'USDT' ? '$' : '₹');

    container.innerHTML = `
      <div class="stark-card flex items-center gap-4 p-4 mb-6">
        <img src="${order.item?.image || 'assets/icons/icon_wcc3.png'}" class="w-14 h-14 object-cover rounded-lg border border-[#3F4147] flex-shrink-0">
        <div class="min-w-0">
          <div class="text-[10px] font-semibold text-[#949BA4] uppercase tracking-wider">Purchased Item</div>
          <h2 class="text-lg font-bold text-[#F2F3F5] truncate">${order.item?.gameName}</h2>
          <p class="text-xs text-[#B5BAC1] mt-0.5">${currSym}${priceVal} &middot; <span class="uppercase">${order.item?.planName || 'Plan'}</span></p>
        </div>
      </div>

      ${statusUI}

      <div class="text-center mt-8">
        <button type="button" onclick="window.contactSupportWithId('${docId}')" class="stark-btn-secondary px-5 py-2.5 text-xs">
          <span>Need Help?</span>
          <span class="text-[#9BA4F8]">Contact Support</span>
        </button>
      </div>
    `;
  }

  window.copyKey = function (key) {
    if (!key || key === 'Generating...') return;
    navigator.clipboard.writeText(key).then(() => {
      const btn = document.activeElement;
      if (btn) {
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<span class="material-icons text-[#5CD28A] text-[16px]">check</span>';
        setTimeout(() => btn.innerHTML = originalHTML, 2000);
      }
    }).catch(() => {
      prompt('Copy your key:', key);
    });
  };

  window.contactSupportWithId = function () {
    window.open('https://t.me/imsergiomoreio', '_blank');
  };

  window.OrderDetailsPage = OrderDetailsPage;
})();
