// pages/plans.js

window.PlansPage = function () {
  if (!window.cart || window.cart.length === 0) {
    return `
      <div class="max-w-md mx-auto text-center py-16">
        <div class="stark-panel p-8">
          <span class="material-icons text-4xl text-[#949BA4] mb-3">shopping_cart_checkout</span>
          <h2 class="text-xl font-bold mb-2 text-[#F2F3F5]">Your Cart is Empty</h2>
          <p class="text-sm text-[#B5BAC1] mb-6">Go back and select a game plan first.</p>
          <button type="button" onclick="window.router.navigateTo('/')" class="stark-btn-primary px-6 py-2.5 text-sm">Browse Mods</button>
        </div>
      </div>`;
  }

  const item = window.cart[0];
  setTimeout(() => window.updateCheckoutPayment('upi'), 100);

  return `
    <div class="max-w-4xl mx-auto pb-12">
      <h1 class="text-2xl font-bold mb-6 text-center text-[#F2F3F5]">Checkout</h1>

      <div class="grid md:grid-cols-2 gap-6">
        <div class="stark-panel p-6 h-fit">
          <h3 class="font-bold text-base mb-4 border-b border-[#3F4147] pb-2 text-[#F2F3F5]">Order Summary</h3>

          <div class="flex items-center gap-4 mb-4">
            <img src="${item.image}" class="w-14 h-14 rounded-lg object-cover border border-[#3F4147]">
            <div>
              <div class="font-bold text-base text-[#F2F3F5]">${item.gameName}</div>
              <div class="text-[#B5BAC1] text-xs">${item.planName}</div>
            </div>
          </div>

          <div class="flex justify-between items-center text-lg font-bold mt-5 pt-4 border-t border-[#3F4147]">
            <span class="text-[#F2F3F5]">Total</span>
            <span class="text-[#9BA4F8]">₹${item.price}</span>
          </div>
        </div>

        <div class="stark-panel p-6">
          <h3 class="font-bold text-base mb-4 text-[#F2F3F5]">Select Payment Method</h3>

          <div class="grid grid-cols-2 gap-2.5 mb-5">
            <button type="button" id="chk-upi" onclick="window.updateCheckoutPayment('upi')" class="pay-option border border-[#3F4147] bg-[#313338] rounded-lg p-3 flex flex-col items-center gap-1.5 hover:border-[#5865F2] transition-colors">
              <span class="material-icons text-[#5CD28A] text-2xl">qr_code_scanner</span>
              <span class="text-xs font-semibold text-[#F2F3F5]">UPI / QR</span>
            </button>

            <button type="button" id="chk-ep" onclick="window.updateCheckoutPayment('ep')" class="pay-option border border-[#3F4147] bg-[#313338] rounded-lg p-3 flex flex-col items-center gap-1.5 hover:border-[#5865F2] transition-colors">
              <span class="material-icons text-[#5CD28A] text-2xl">account_balance_wallet</span>
              <span class="text-xs font-semibold text-[#F2F3F5]">EasyPaisa</span>
            </button>

            <button type="button" id="chk-paypal" onclick="window.updateCheckoutPayment('paypal')" class="pay-option border border-[#3F4147] bg-[#313338] rounded-lg p-3 flex flex-col items-center gap-1.5 hover:border-[#5865F2] transition-colors">
              <span class="material-icons text-[#9BA4F8] text-2xl">public</span>
              <span class="text-xs font-semibold text-[#F2F3F5]">PayPal</span>
            </button>

            <button type="button" id="chk-bkash" onclick="window.updateCheckoutPayment('bkash')" class="pay-option border border-[#3F4147] bg-[#313338] rounded-lg p-3 flex flex-col items-center gap-1.5 hover:border-[#5865F2] transition-colors">
              <span class="material-icons text-[#F2797D] text-2xl">payments</span>
              <span class="text-xs font-semibold text-[#F2F3F5]">bKash</span>
            </button>
          </div>

          <div id="checkout-details" class="bg-[#1E1F22] rounded-lg p-4 mb-5 border border-[#3F4147] text-center"></div>

          <button type="button" onclick="window.confirmOrder()" class="w-full py-3 bg-[#23A55A] hover:bg-[#1E8E4D] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2">
            <span class="material-icons text-[18px]">send</span>
            <span>Confirm &amp; Send Proof</span>
          </button>
          <p class="text-center text-xs text-[#949BA4] mt-3">You will be redirected to Telegram to verify payment.</p>
        </div>
      </div>
    </div>
  `;
};

window.updateCheckoutPayment = function (method) {
  window.selectedMethod = method;
  const item = window.cart[0];
  const detailsBox = document.getElementById('checkout-details');
  if (!detailsBox) return;

  document.querySelectorAll('.pay-option').forEach(btn => {
    btn.classList.remove('border-[#5865F2]', 'bg-[#5865F2]/15');
    btn.classList.add('border-[#3F4147]', 'bg-[#313338]');
  });

  const activeBtn = document.getElementById(`chk-${method}`);
  if (activeBtn) {
    activeBtn.classList.remove('border-[#3F4147]', 'bg-[#313338]');
    activeBtn.classList.add('border-[#5865F2]', 'bg-[#5865F2]/15');
  }

  if (method === 'upi') {
    detailsBox.innerHTML = `
      <div class="mb-3"><div class="qr-frame"><img src="assets/icons/qrcode.jpg" class="w-32 h-32 object-contain" alt="UPI QR"></div></div>
      <div class="font-mono text-sm font-semibold bg-[#313338] text-[#F2F3F5] border border-[#3F4147] p-2 rounded-lg select-all">starkmods@upi</div>
      <p class="text-xs text-[#B5BAC1] mt-2">Pay ₹${item.price} via Paytm/PhonePe</p>
    `;
  } else if (method === 'ep') {
    const pkrPrice = Math.floor(item.price * 3.3);
    detailsBox.innerHTML = `
      <div class="text-[#5CD28A] font-semibold mb-2 text-sm">EasyPaisa / JazzCash</div>
      <div class="font-mono text-lg font-bold bg-[#313338] text-[#F2F3F5] border border-[#3F4147] p-2 rounded-lg select-all">0300-1234567</div>
      <p class="text-xs text-[#B5BAC1] mt-2">Name: Stark Admin</p>
      <p class="text-xs text-[#F2F3F5] mt-1 font-semibold">Amount: PKR ${pkrPrice}</p>
    `;
  } else if (method === 'paypal') {
    const usdPrice = (item.price / 85).toFixed(2);
    detailsBox.innerHTML = `
      <div class="text-[#9BA4F8] font-semibold mb-2 text-sm">PayPal International</div>
      <div class="font-mono text-sm font-semibold bg-[#313338] text-[#F2F3F5] border border-[#3F4147] p-2 rounded-lg select-all">pay@starkmods.store</div>
      <p class="text-xs text-[#F2F3F5] mt-2 font-semibold">Amount: $${usdPrice}</p>
    `;
  } else {
    const takaPrice = Math.floor(item.price * 1.4);
    detailsBox.innerHTML = `
      <div class="text-[#F2797D] font-semibold mb-2 text-sm">bKash Personal</div>
      <div class="font-mono text-lg font-bold bg-[#313338] text-[#F2F3F5] border border-[#3F4147] p-2 rounded-lg select-all">017-12345678</div>
      <p class="text-xs text-[#F2F3F5] mt-2 font-semibold">Amount: ৳${takaPrice}</p>
    `;
  }
};

window.confirmOrder = function () {
  const item = window.cart[0];
  const method = window.selectedMethod.toUpperCase();
  const telegramUser = 'AbnixSH';
  const message = `ORDER REQUEST:\nGame: ${item.gameName}\nPlan: ${item.planName}\nPrice: ${item.price}\nMethod: ${method}\n\nI have made the payment. Here is the proof:`;
  window.open(`https://t.me/${telegramUser}?text=${encodeURIComponent(message)}`, '_blank');
};
