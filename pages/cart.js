// pages/cart.js

function CartPage() {
  const cart = window.cart || [];

  const headerHtml = `
    <div class="flex items-center justify-between gap-4 mb-6">
      <h1 class="text-2xl font-bold text-[#F2F3F5]">Your Cart</h1>
      <button type="button" onclick="window.router.navigateTo('/profile')"
              class="stark-btn-secondary py-2 px-3.5 text-xs">
        <span class="material-icons text-[16px]">history</span>
        <span>Order History</span>
      </button>
    </div>
  `;

  if (cart.length === 0) {
    return `
      <div class="max-w-2xl mx-auto pb-12">
        ${headerHtml}
        <div class="stark-panel text-center py-16 px-6">
          <div class="w-14 h-14 rounded-xl bg-[#313338] border border-[#3F4147] flex items-center justify-center mx-auto mb-4 text-[#949BA4]">
            <span class="material-icons text-[28px]">shopping_bag</span>
          </div>
          <h2 class="text-lg font-bold mb-1.5 text-[#F2F3F5]">Your cart is empty</h2>
          <p class="text-sm text-[#B5BAC1] mb-6 max-w-sm mx-auto leading-relaxed">
            You haven't added any mods to your cart yet. Browse our verified mods to upgrade your game today.
          </p>
          <button type="button" onclick="window.router.navigateTo('/')"
                  class="stark-btn-primary px-6 py-2.5 text-sm">
            <span class="material-icons text-[18px]">explore</span>
            <span>Browse All Mods</span>
          </button>
        </div>
      </div>`;
  }

  const item = cart[0];

  return `
    <div class="max-w-2xl mx-auto pb-12">
      ${headerHtml}

      <div class="stark-card p-5 mb-5">
        <div class="flex flex-col sm:flex-row items-center gap-4">
          <img src="${item.image}"
               alt="${item.gameName}"
               class="w-16 h-16 rounded-lg object-cover border border-[#3F4147] flex-shrink-0"
               onerror="this.src='/assets/icons/stark-32.png'">

          <div class="flex-1 min-w-0 text-center sm:text-left">
            <h3 class="text-base font-bold text-[#F2F3F5] truncate">${item.gameName}</h3>
            <div class="flex items-center justify-center sm:justify-start gap-2 mt-1">
              <span class="text-xs text-[#B5BAC1]">${item.planName} License</span>
              <span class="w-1 h-1 bg-[#949BA4] rounded-full"></span>
              <span class="text-xs font-semibold text-[#5CD28A]">Instant Access</span>
            </div>
            <button type="button" onclick="window.cart = []; updateCartBadge(); window.router.renderPage('CartPage');"
                    class="mt-2.5 text-[#F2797D] hover:underline text-xs font-semibold inline-flex items-center gap-1">
              <span class="material-icons text-[15px]">delete_outline</span>
              <span>Remove</span>
            </button>
          </div>

          <div class="text-center sm:text-right pt-3 sm:pt-0 border-t sm:border-t-0 border-[#3F4147] w-full sm:w-auto">
            <div class="text-2xl font-extrabold text-[#F2F3F5]">₹${item.price}</div>
            <div class="text-[10px] text-[#949BA4] font-semibold uppercase tracking-wider mt-0.5">Inclusive of GST</div>
          </div>
        </div>
      </div>

      <div class="stark-panel p-5 sm:p-6">
        <div class="space-y-3 mb-5">
          <div class="flex justify-between text-sm text-[#B5BAC1]">
            <span>Subtotal</span>
            <span class="font-semibold text-[#F2F3F5]">₹${item.price}</span>
          </div>
          <div class="flex justify-between text-sm text-[#B5BAC1]">
            <span>Platform Fee</span>
            <span class="text-[#5CD28A] font-semibold">FREE</span>
          </div>
          <div class="h-px bg-[#3F4147] my-2"></div>
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div class="text-xs font-semibold text-[#949BA4] uppercase tracking-wider">Total</div>
              <div class="text-2xl font-extrabold text-[#F2F3F5]">₹${item.price}</div>
            </div>

            <button type="button" onclick="window.router.navigateTo('/checkout')"
                    class="stark-btn-primary px-6 py-2.5 text-sm w-full sm:w-auto">
              <span>Proceed to Checkout</span>
              <span class="material-icons text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>

        <div class="flex flex-wrap justify-center gap-6 pt-4 border-t border-[#3F4147] text-[#B5BAC1]">
          <div class="flex items-center gap-1.5">
            <span class="material-icons text-[16px] text-[#5865F2]">verified_user</span>
            <span class="text-xs">100% Secure Payment</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="material-icons text-[16px] text-[#F6CB6C]">bolt</span>
            <span class="text-xs">Instant Key Delivery</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.CartPage = CartPage;
