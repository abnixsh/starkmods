// pages/checkout.js

function CheckoutPage() {
  if (window.fetchPaymentConfigOnce) window.fetchPaymentConfigOnce();

  const CURRENCY_RATES = {
    PKR: 3.0,
    USD: 0.012
  };

  if (!window.cart || window.cart.length === 0) {
    window.router.navigateTo('/cart');
    return '';
  }

  if (!window.currentUser) {
    return `
      <div class="max-w-md mx-auto py-14 text-center">
        <div class="stark-panel p-8">
          <div class="w-14 h-14 bg-[#5865F2]/15 border border-[#5865F2]/30 rounded-xl flex items-center justify-center mx-auto mb-5">
            <span class="material-icons text-3xl text-[#9BA4F8]">lock</span>
          </div>
          <h2 class="text-xl font-bold mb-2 text-[#F2F3F5]">Login Required</h2>
          <p class="text-sm text-[#B5BAC1] mb-6">Please login with Google to secure your order.</p>
          <button type="button" onclick="window.googleLogin()" class="stark-btn-primary w-full py-2.5 text-sm">
            <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            <span>Login with Google</span>
          </button>
        </div>
      </div>`;
  }

  const item = window.cart[0];
  const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  window.currentOrderId = orderId;
  window.currentRates = CURRENCY_RATES;

  return `
    <div class="max-w-2xl mx-auto pb-12" id="checkout-container">

      <!-- PROGRESS STEPS -->
      <div class="flex justify-between items-center mb-8 relative px-4">
        <div class="absolute top-1/2 left-4 right-4 h-0.5 bg-[#3F4147] -translate-y-1/2 z-0"></div>
        <div class="step-dot active" id="dot-1"><span class="material-icons text-[18px]">person</span></div>
        <div class="step-dot" id="dot-2"><span class="material-icons text-[18px]">payments</span></div>
        <div class="step-dot" id="dot-3"><span class="material-icons text-[18px]">qr_code_scanner</span></div>
      </div>

      <!-- STEP 1: CONTACT DETAILS -->
      <div id="step-1" class="step-content">
        <div class="stark-panel p-6 sm:p-8">
          <h2 class="text-xl font-bold mb-1 text-[#F2F3F5]">1. Confirm Details</h2>
          <p class="text-xs text-[#B5BAC1] mb-6">Enter your name and contact handle for key delivery.</p>

          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-[#B5BAC1] mb-1.5">Name</label>
              <input type="text" id="user-name"
                     value="${window.currentUser.displayName || ''}"
                     class="w-full form-input font-medium">
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-[#B5BAC1] mb-1.5">Telegram Username / WhatsApp</label>
              <input type="text" id="user-contact" placeholder="@username or Phone Number"
                     class="w-full form-input">
              <p class="text-xs text-[#949BA4] mt-1.5">We will send your key here.</p>
            </div>
          </div>

          <button type="button" onclick="window.goToStep2()" class="stark-btn-primary w-full mt-7 py-3 text-sm">
            <span>Next Step</span>
            <span class="material-icons text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>

      <!-- STEP 2: SELECT METHOD -->
      <div id="step-2" class="step-content hidden">
        <div class="stark-panel p-6 sm:p-8">
          <h2 class="text-xl font-bold mb-1 text-[#F2F3F5]">2. Select Method</h2>
          <p class="text-xs text-[#B5BAC1] mb-6">Choose your preferred payment channel.</p>

          <div class="grid grid-cols-2 gap-3 mb-7">
            <button type="button" onclick="window.selectMethod('upi', event)" class="pay-card border border-[#3F4147] rounded-lg p-4 hover:border-[#5865F2] transition-colors flex flex-col items-center gap-2.5 bg-[#313338]">
              <img src="assets/icons/pay_upi.png" alt="UPI" class="h-8 object-contain" onerror="this.style.display='none'">
              <span class="font-semibold text-xs text-[#F2F3F5]">UPI / QR (India)</span>
            </button>
            <button type="button" onclick="window.selectMethod('ep', event)" class="pay-card border border-[#3F4147] rounded-lg p-4 hover:border-[#5865F2] transition-colors flex flex-col items-center gap-2.5 bg-[#313338]">
              <img src="assets/icons/pay_nayapay.png" alt="NayaPay" class="h-8 object-contain" onerror="this.style.display='none'">
              <span class="font-semibold text-xs text-[#F2F3F5]">NayaPay (PK)</span>
            </button>
            <button type="button" onclick="window.selectMethod('binance', event)" class="pay-card border border-[#3F4147] rounded-lg p-4 hover:border-[#5865F2] transition-colors flex flex-col items-center gap-2.5 bg-[#313338]">
              <img src="assets/icons/pay_binance.png" alt="Binance Pay" class="h-8 object-contain" onerror="this.style.display='none'">
              <span class="font-semibold text-xs text-[#F2F3F5]">Binance Pay</span>
            </button>
            <button type="button" onclick="window.selectMethod('paypal', event)" class="pay-card border border-[#3F4147] rounded-lg p-4 hover:border-[#5865F2] transition-colors flex flex-col items-center gap-2.5 bg-[#313338]">
              <img src="assets/icons/pay_paypal.png" alt="PayPal" class="h-8 object-contain" onerror="this.style.display='none'">
              <span class="font-semibold text-xs text-[#F2F3F5]">PayPal</span>
            </button>
          </div>

          <div class="flex gap-3">
            <button type="button" onclick="window.goBackToStep1()" class="stark-btn-secondary flex-1 py-3 text-sm">
              Back
            </button>
            <button type="button" onclick="window.goToStep3()" id="step2-next" disabled
                    class="flex-1 py-3 bg-[#383A40] text-[#949BA4] rounded-lg font-semibold text-sm transition-colors cursor-not-allowed">
              Proceed
            </button>
          </div>
        </div>
      </div>

      <!-- STEP 3: PAYMENT SCREEN -->
      <div id="step-3" class="step-content hidden">
        <div class="stark-panel border-[#5865F2]/60 p-6 sm:p-8 text-center">

          <div class="mb-6 border-b border-[#3F4147] pb-4">
            <p class="text-[11px] text-[#949BA4] font-semibold uppercase tracking-wider">Original Price</p>
            <h1 class="text-xl font-bold text-[#F2F3F5] mt-0.5">₹${item.price} <span class="text-xs text-[#B5BAC1] font-medium">INR</span></h1>
            <span class="inline-block mt-2 text-xs bg-[#1E1F22] border border-[#3F4147] px-2.5 py-0.5 rounded text-[#B5BAC1] font-mono">
              Order #${orderId}
            </span>
          </div>

          <!-- DYNAMIC CONTENT AREA -->
          <div id="final-payment-display" class="mb-6"></div>

          <!-- Timer -->
          <div class="flex justify-center mb-6">
            <div class="bg-[#DA373C]/15 border border-[#DA373C]/30 text-[#F2797D] px-3.5 py-1.5 rounded-lg font-mono text-sm font-semibold flex items-center gap-2">
              <span class="material-icons text-[16px]">timer</span>
              <span id="countdown-timer">05:00</span>
            </div>
          </div>

          <!-- Transaction ID Input -->
          <div class="text-left bg-[#1E1F22] p-4 rounded-lg border border-[#3F4147]">
            <label class="block text-[11px] font-semibold text-[#B5BAC1] mb-2 uppercase tracking-wider">Paste Transaction ID / UTR</label>
            <div class="flex flex-col sm:flex-row gap-2">
              <input type="text" id="final-trans-id" placeholder="e.g. 123456789012"
                     class="flex-1 form-input font-mono text-sm">
              <button type="button" onclick="window.submitOrder()" id="btn-final-submit"
                      class="bg-[#23A55A] hover:bg-[#1E8E4D] text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap">
                Verify
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>
  `;
}

/* ---------------- NAVIGATION LOGIC ---------------- */
window.goToStep2 = function () {
  const name = document.getElementById('user-name').value.trim();
  const contact = document.getElementById('user-contact').value.trim();
  if (!name || !contact) { alert('Please enter name and contact info'); return; }
  window.userDetails = { name, contact };
  document.getElementById('step-1').classList.add('hidden');
  document.getElementById('step-2').classList.remove('hidden');
  document.getElementById('dot-2').classList.add('active');
};

window.goBackToStep1 = function () {
  document.getElementById('step-2').classList.add('hidden');
  document.getElementById('step-1').classList.remove('hidden');
  document.getElementById('dot-2').classList.remove('active');
};

window.selectMethod = function (method, evt) {
  window.selectedMethod = method;
  document.querySelectorAll('.pay-card').forEach(el => el.classList.remove('selected'));
  const targetBtn = (evt && evt.currentTarget) || (window.event && window.event.currentTarget);
  if (targetBtn) targetBtn.classList.add('selected');
  const btn = document.getElementById('step2-next');
  if (btn) {
    btn.disabled = false;
    btn.classList.remove('bg-[#383A40]', 'text-[#949BA4]', 'cursor-not-allowed');
    btn.classList.add('bg-[#5865F2]', 'hover:bg-[#4752C4]', 'text-white');
  }
};

window.goToStep3 = function () {
  document.getElementById('step-2').classList.add('hidden');
  document.getElementById('step-3').classList.remove('hidden');
  document.getElementById('dot-3').classList.add('active');
  renderSmartPaymentDetails();
  startTimer();
};

/* ---------------- SMART PAYMENT LOGIC ---------------- */
window.paymentConfig = window.paymentConfig || null;

window.fetchPaymentConfigOnce = function () {
  if (window.paymentConfig || !window.db) return;
  db.collection('siteConfig').doc('paymentDetails').get().then(doc => {
    if (doc.exists) {
      window.paymentConfig = doc.data();
    }
  }).catch(() => {});
};

function renderSmartPaymentDetails() {
  const box = document.getElementById('final-payment-display');
  const method = window.selectedMethod;
  const item = window.cart[0];
  const rates = window.currentRates;

  const cfg = window.paymentConfig || {};
  const upiCfg = cfg.upi || { id: 'fucckkoffabhishekhop@fam', name: 'StarkStore', qrUrl: '' };
  const epCfg = cfg.ep || { number: '03045381058', name: 'Muzammil Hasnain', qrUrl: '' };
  const binanceCfg = cfg.binance || { payId: '998477777', qrUrl: '' };
  const paypalCfg = cfg.paypal || { email: 'starkmods@paypal.me', qrUrl: '' };

  if (method === 'upi') {
    const upiID = upiCfg.id || 'fucckkoffabhishekhop@fam';
    const name = upiCfg.name || 'StarkStore';
    const link = `upi://pay?pa=${encodeURIComponent(upiID)}&pn=${encodeURIComponent(name)}&am=${item.price}&cu=INR`;
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(link)}`;

    box.innerHTML = `
      <div class="bg-[#5865F2]/10 border border-[#5865F2]/30 p-4 rounded-lg mb-4">
        <div class="text-3xl font-extrabold text-[#F2F3F5]">₹${item.price}</div>
        <div class="text-xs font-semibold text-[#9BA4F8] uppercase tracking-wider mt-0.5">Total Amount (FamPay / UPI INR)</div>
      </div>

      <a href="${link}" class="stark-btn-primary w-full py-2.5 px-4 text-sm mb-4">
        <span class="material-icons text-[18px]">phone_android</span>
        <span>Open FamPay / GPay / PhonePe (₹${item.price})</span>
      </a>

      <div class="mb-3">
        <div class="qr-frame">
          <img src="${qr}" class="w-44 h-44 object-contain mx-auto" alt="FamPay Dynamic UPI QR">
        </div>
        <span class="text-xs text-[#949BA4] block mt-2">Scan with any UPI app &middot; Amount pre-filled</span>
      </div>

      <div class="mt-3">
        <div class="text-[11px] font-semibold text-[#949BA4] uppercase tracking-wider mb-1.5">FamPay UPI ID</div>
        <button type="button" id="upi-copy-box"
                class="bg-[#313338] hover:bg-[#383A40] px-4 py-2 rounded-lg inline-flex items-center gap-2 border border-[#3F4147] transition-colors"
                onclick="navigator.clipboard.writeText('${upiID}'); const label=document.getElementById('upi-copy-label'); label.innerText='Copied!'; setTimeout(()=>label.innerText='${upiID}', 2000);">
          <span class="material-icons text-[16px] text-[#9BA4F8]">account_balance_wallet</span>
          <span id="upi-copy-label" class="font-mono font-semibold text-[#F2F3F5] text-xs sm:text-sm">${upiID}</span>
          <span class="material-icons text-[14px] text-[#949BA4]">content_copy</span>
        </button>
      </div>
    `;
  } else if (method === 'ep') {
    const epNumber = epCfg.number || '03045381058';
    const epName = epCfg.name || 'Muzammil Hasnain';
    const pkrAmount = Math.ceil(item.price * rates.PKR);
    const qrHtml = epCfg.qrUrl ? `<div class="mb-4"><div class="qr-frame"><img src="${epCfg.qrUrl}" class="w-40 h-40 object-contain" alt="QR"></div></div>` : '';

    box.innerHTML = `
      <div class="bg-[#23A55A]/15 border border-[#23A55A]/30 p-4 rounded-lg mb-4">
        <div class="text-3xl font-extrabold text-[#F2F3F5]">Rs ${pkrAmount}</div>
        <div class="text-xs font-semibold text-[#5CD28A] uppercase tracking-wider mt-0.5">Total Amount (PKR)</div>
      </div>

      ${qrHtml}
      <img src="assets/icons/pay_nayapay.png" alt="NayaPay" class="h-9 mx-auto mb-4 object-contain" onerror="this.style.display='none'">

      <div class="text-left bg-[#1E1F22] border border-[#3F4147] p-4 rounded-lg space-y-3">
        <div>
          <div class="text-[10px] text-[#949BA4] uppercase font-semibold tracking-wider">Account Name</div>
          <div class="font-semibold text-[#F2F3F5] text-sm mt-0.5">${epName}</div>
        </div>
        <div>
          <div class="text-[10px] text-[#949BA4] uppercase font-semibold tracking-wider">NayaPay / EasyPaisa Number</div>
          <div class="flex justify-between items-center bg-[#313338] p-2.5 rounded-lg mt-1 border border-[#3F4147]">
            <span class="font-mono text-base font-bold text-[#F2F3F5]">${epNumber}</span>
            <button type="button" class="text-[#5CD28A] hover:text-white p-1 transition-colors" onclick="navigator.clipboard.writeText('${epNumber}')">
              <span class="material-icons text-[18px]">content_copy</span>
            </button>
          </div>
        </div>
      </div>
    `;
  } else if (method === 'binance') {
    const usdtAmount = (item.price * rates.USD).toFixed(2);
    const binanceId = binanceCfg.payId || '998477777';
    const qrHtml = binanceCfg.qrUrl ? `<div class="mb-4"><div class="qr-frame"><img src="${binanceCfg.qrUrl}" class="w-40 h-40 object-contain" alt="Binance QR"></div></div>` : '';

    box.innerHTML = `
      <div class="bg-[#F0B232]/15 border border-[#F0B232]/30 p-4 rounded-lg mb-4">
        <div class="text-3xl font-extrabold text-[#F2F3F5]">${usdtAmount} <span class="text-sm text-[#B5BAC1]">USDT</span></div>
        <div class="text-xs font-semibold text-[#F6CB6C] uppercase tracking-wider mt-0.5">Total Amount</div>
      </div>

      ${qrHtml}
      <img src="assets/icons/pay_binance.png" alt="Binance" class="h-9 mx-auto mb-4 object-contain">

      <div class="text-left bg-[#1E1F22] border border-[#3F4147] p-4 rounded-lg">
        <p class="text-[10px] text-[#949BA4] uppercase font-semibold tracking-wider mb-1.5">Binance Pay ID</p>
        <div class="flex justify-between items-center bg-[#313338] p-2.5 rounded-lg border border-[#3F4147]">
          <span class="font-mono text-lg font-bold text-[#F2F3F5]">${binanceId}</span>
          <button type="button" class="text-[#F6CB6C] hover:text-white p-1 transition-colors" onclick="navigator.clipboard.writeText('${binanceId}')">
            <span class="material-icons text-[18px]">content_copy</span>
          </button>
        </div>
      </div>
    `;
  } else if (method === 'paypal') {
    const usdAmount = (item.price * rates.USD).toFixed(2);
    const paypalEmail = paypalCfg.email || 'starkmods@paypal.me';
    const qrHtml = paypalCfg.qrUrl ? `<div class="mb-4"><div class="qr-frame"><img src="${paypalCfg.qrUrl}" class="w-40 h-40 object-contain" alt="PayPal QR"></div></div>` : '';

    box.innerHTML = `
      <div class="bg-[#5865F2]/15 border border-[#5865F2]/30 p-4 rounded-lg mb-4">
        <div class="text-3xl font-extrabold text-[#F2F3F5]">$${usdAmount} <span class="text-sm text-[#B5BAC1]">USD</span></div>
        <div class="text-xs font-semibold text-[#9BA4F8] uppercase tracking-wider mt-0.5">Total Amount</div>
      </div>

      ${qrHtml}
      <img src="assets/icons/pay_paypal.png" alt="PayPal" class="h-8 mx-auto mb-4 object-contain">

      <div class="text-left bg-[#1E1F22] border border-[#3F4147] p-4 rounded-lg">
        <p class="text-[10px] text-[#949BA4] uppercase font-semibold tracking-wider mb-1.5">PayPal Email / Link</p>
        <div class="flex justify-between items-center bg-[#313338] p-2.5 rounded-lg border border-[#3F4147] gap-2">
          <span class="font-mono text-sm font-semibold text-[#F2F3F5] break-all">${paypalEmail}</span>
          <button type="button" class="text-[#9BA4F8] hover:text-white p-1 transition-colors flex-shrink-0" onclick="navigator.clipboard.writeText('${paypalEmail}')">
            <span class="material-icons text-[18px]">content_copy</span>
          </button>
        </div>
      </div>
    `;
  }
}

function startTimer() {
  let time = 300;
  const display = document.getElementById('countdown-timer');
  const interval = setInterval(() => {
    const m = Math.floor(time / 60);
    const s = time % 60;
    if (display) display.innerText = `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
    if (time-- <= 0) {
      clearInterval(interval);
      if (display) display.innerText = 'Expired';
    }
  }, 1000);
}

/* ---------------- SUBMIT ORDER ---------------- */
window.submitOrder = async function () {
  const transId = document.getElementById('final-trans-id').value.trim();
  const btn = document.getElementById('btn-final-submit');

  if (transId.length < 4) { alert('Please enter valid Transaction ID'); return; }

  btn.disabled = true;
  btn.innerHTML = 'Verifying...';

  const item = window.cart[0];
  const rates = window.currentRates;
  let finalCurrency = 'INR';
  let finalAmount = item.price;

  if (window.selectedMethod === 'ep') { finalCurrency = 'PKR'; finalAmount = Math.ceil(item.price * rates.PKR); }
  if (window.selectedMethod === 'binance') { finalCurrency = 'USDT'; finalAmount = (item.price * rates.USD).toFixed(2); }
  if (window.selectedMethod === 'paypal') { finalCurrency = 'USD'; finalAmount = (item.price * rates.USD).toFixed(2); }

  const orderData = {
    orderId: window.currentOrderId,
    userId: window.currentUser.uid,
    userName: window.userDetails.name,
    contact: window.userDetails.contact,
    email: window.currentUser.email,
    item: item,
    amount: finalAmount,
    basePriceINR: item.price,
    paidAmount: finalAmount,
    paidCurrency: finalCurrency,
    method: window.selectedMethod.toUpperCase(),
    transId: transId,
    status: 'pending',
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  };

  try {
    await db.collection('orders').add(orderData);

    let tgSent = false;
    try {
      const apiRes = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (apiRes.ok) tgSent = true;
    } catch (apiErr) {
      console.warn('Backend /api/order error, attempting direct Telegram API send...', apiErr);
    }

    if (!tgSent) {
      try {
        const botToken = (window.paymentConfig && window.paymentConfig.tgBotToken) || '8491648554:AAHwIlmoD6jrIZlhMdSd0Pd8mNYJebkrWxE';
        const chatId = (window.paymentConfig && window.paymentConfig.tgChatId) || '6879169726';
        const tgMsg = `NEW ORDER #${orderData.orderId}\n` +
          `-----------------------------\n` +
          `User: ${orderData.userName || '-'}\n` +
          `Email: ${orderData.email}\n` +
          `Contact: ${orderData.contact || '-'}\n` +
          `-----------------------------\n` +
          `Game: ${orderData.item.gameName}\n` +
          `Plan: ${orderData.item.planName}\n` +
          `Amount: ₹${orderData.basePriceINR} (${orderData.paidAmount} ${orderData.paidCurrency})\n` +
          `Method: ${orderData.method}\n` +
          `-----------------------------\n` +
          `UTR / Trans ID: <code>${orderData.transId}</code>\n` +
          `-----------------------------\n` +
          `<i>FamPay / Bank payment submitted. Verify and approve in Admin.</i>`;

        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: tgMsg,
            parse_mode: 'HTML'
          })
        });
      } catch (directErr) {
        console.warn('Direct Telegram API notification error:', directErr);
      }
    }

    alert('Order Submitted! Please wait for admin approval.');
    window.cart = [];
    updateCartBadge();
    window.router.navigateTo('/profile');

  } catch (e) {
    console.error(e);
    alert('Error: ' + e.message);
    btn.disabled = false;
    btn.innerHTML = 'Retry';
  }
};

window.CheckoutPage = CheckoutPage;
