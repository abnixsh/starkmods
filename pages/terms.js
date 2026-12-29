// pages/terms.js

function TermsPage() {
  return `
    <div class="max-w-3xl mx-auto pb-12">
      <div class="stark-panel p-6 sm:p-8">
        <h1 class="text-2xl sm:text-3xl font-extrabold mb-2 text-[#F2F3F5]">Terms &amp; Conditions</h1>
        <p class="text-sm text-[#B5BAC1] mb-6 pb-4 border-b border-[#3F4147]">
          By using Stark Mods, you agree to the following terms. Please read them carefully.
        </p>

        <div class="space-y-5 text-sm text-[#B5BAC1] leading-relaxed">
          <section>
            <h2 class="font-semibold text-[#F2F3F5] mb-1">1. Digital Products</h2>
            <p>
              All mods, patches, and tools sold on Stark Mods are digital products. Once an order is approved,
              access is delivered digitally. Because of the nature of digital items, all sales are final and
              <span class="font-semibold text-[#F2F3F5]">non-refundable</span>, except where required by law.
            </p>
          </section>

          <section>
            <h2 class="font-semibold text-[#F2F3F5] mb-1">2. Personal Use Only</h2>
            <p>
              Purchased mods and patches are for your personal use only. You may not resell, redistribute,
              or share files, keys, or accounts with others.
            </p>
          </section>

          <section>
            <h2 class="font-semibold text-[#F2F3F5] mb-1">3. Account Responsibility</h2>
            <p>
              You are responsible for keeping your Google / Telegram accounts secure. We are not responsible
              for any loss caused by unauthorized access to your accounts or devices.
            </p>
          </section>

          <section>
            <h2 class="font-semibold text-[#F2F3F5] mb-1">4. Game &amp; Service Risk</h2>
            <p>
              All mods are provided for testing and educational purposes. Using mods in online games can be
              against the game&apos;s terms of service. You are fully responsible for any risks to your
              accounts, devices, or data.
            </p>
          </section>

          <section>
            <h2 class="font-semibold text-[#F2F3F5] mb-1">5. Orders &amp; Verification</h2>
            <p>
              After you submit an order, it may take some time for manual verification. We reserve the right
              to approve or reject any order if we detect fraud, incorrect payment details, or abuse.
            </p>
          </section>

          <section>
            <h2 class="font-semibold text-[#F2F3F5] mb-1">6. Changes to Service</h2>
            <p>
              Features, prices, and availability of mods may change at any time without prior notice. Access
              may be temporarily unavailable during maintenance or updates.
            </p>
          </section>

          <section>
            <h2 class="font-semibold text-[#F2F3F5] mb-1">7. Contact &amp; Support</h2>
            <p>
              For any questions about your order or these terms, please use the
              <a href="/contact" data-link class="text-[#9BA4F8] hover:underline">Contact page</a> or the support
              options provided on your Profile page.
            </p>
          </section>
        </div>
      </div>
    </div>
  `;
}

window.TermsPage = TermsPage;
