// pages/contact.js

function ContactPage() {
  const svgs = (window.StarkComponents && window.StarkComponents.SOCIAL_SVGS) || {};

  return `
    <div class="max-w-4xl mx-auto pb-12">
      <div class="mb-8">
        <h1 class="text-2xl sm:text-3xl font-extrabold text-[#F2F3F5] mb-2">Contact Us</h1>
        <p class="text-sm text-[#B5BAC1]">
          Get in touch for support, subscriptions, or any questions about our tools.
        </p>
      </div>

      <div class="grid md:grid-cols-2 gap-6">

        <!-- MESSAGE FORM -->
        <div class="stark-panel p-6">
          <h2 class="text-base font-bold text-[#F2F3F5] mb-5">Send us a Message</h2>
          <form id="contact-form" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-[#B5BAC1] mb-1.5">Name *</label>
              <input type="text" name="name" required class="w-full form-input" placeholder="Your name">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-[#B5BAC1] mb-1.5">Subject *</label>
              <select name="subject" class="w-full form-input">
                <option>General Inquiry</option>
                <option>Support</option>
                <option>Business</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-[#B5BAC1] mb-1.5">Message *</label>
              <textarea name="message" rows="4" required class="w-full form-input" placeholder="Please provide details..."></textarea>
            </div>
            <button type="submit" class="stark-btn-primary w-full py-2.5 text-sm">
              <span class="material-icons text-[16px]">send</span>
              <span>Send Message</span>
            </button>
          </form>
        </div>

        <!-- DIRECT & SOCIAL CHANNELS -->
        <div class="stark-panel p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 class="text-base font-bold text-[#F2F3F5] mb-5">Get in Touch</h2>

            <div class="space-y-3">
              <a href="mailto:abnixsh@gmail.com"
                 class="flex items-center gap-3.5 p-3 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] transition-colors">
                <div class="w-10 h-10 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 text-[#9BA4F8] flex items-center justify-center flex-shrink-0">
                  <span class="material-icons text-[20px]">email</span>
                </div>
                <div class="min-w-0">
                  <div class="font-semibold text-sm text-[#F2F3F5]">Email</div>
                  <div class="text-xs text-[#B5BAC1] truncate">abnixsh@gmail.com</div>
                </div>
              </a>

              <a href="https://t.me/imsergiomoreio" target="_blank" rel="noopener noreferrer"
                 class="flex items-center gap-3.5 p-3 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] transition-colors">
                <div class="w-10 h-10 rounded-lg bg-[#29B6F6]/15 border border-[#29B6F6]/30 text-[#29B6F6] flex items-center justify-center flex-shrink-0">
                  ${svgs.telegram || '<span class="material-icons text-[20px]">send</span>'}
                </div>
                <div class="min-w-0">
                  <div class="font-semibold text-sm text-[#F2F3F5]">Telegram Support</div>
                  <div class="text-xs text-[#B5BAC1] truncate">@ImSergioMoreio &middot; Fast response</div>
                </div>
              </a>

              <a href="https://t.me/starkrc20" target="_blank" rel="noopener noreferrer"
                 class="flex items-center gap-3.5 p-3 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] transition-colors">
                <div class="w-10 h-10 rounded-lg bg-[#29B6F6]/15 border border-[#29B6F6]/30 text-[#29B6F6] flex items-center justify-center flex-shrink-0">
                  ${svgs.telegram || '<span class="material-icons text-[20px]">campaign</span>'}
                </div>
                <div class="min-w-0">
                  <div class="font-semibold text-sm text-[#F2F3F5]">Telegram Channel</div>
                  <div class="text-xs text-[#B5BAC1] truncate">@starkrc20</div>
                </div>
              </a>

              <a href="https://discord.gg/KaeHESH9n" target="_blank" rel="noopener noreferrer"
                 class="flex items-center gap-3.5 p-3 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] transition-colors">
                <div class="w-10 h-10 rounded-lg bg-[#5865F2]/15 border border-[#5865F2]/30 text-[#5865F2] flex items-center justify-center flex-shrink-0">
                  ${svgs.discord || '<span class="material-icons text-[20px]">forum</span>'}
                </div>
                <div class="min-w-0">
                  <div class="font-semibold text-sm text-[#F2F3F5]">Discord Community</div>
                  <div class="text-xs text-[#B5BAC1] truncate">Join our Discord server</div>
                </div>
              </a>

              <a href="https://youtube.com/@starkofficial17" target="_blank" rel="noopener noreferrer"
                 class="flex items-center gap-3.5 p-3 rounded-lg bg-[#313338] hover:bg-[#383A40] border border-[#3F4147] transition-colors">
                <div class="w-10 h-10 rounded-lg bg-[#DA373C]/15 border border-[#DA373C]/30 text-[#F2797D] flex items-center justify-center flex-shrink-0">
                  ${svgs.youtube || '<span class="material-icons text-[20px]">play_arrow</span>'}
                </div>
                <div class="min-w-0">
                  <div class="font-semibold text-sm text-[#F2F3F5]">YouTube</div>
                  <div class="text-xs text-[#B5BAC1] truncate">@starkofficial17 &middot; Tutorials &amp; updates</div>
                </div>
              </a>
            </div>
          </div>

          <div class="p-3.5 bg-[#23A55A]/10 border border-[#23A55A]/30 rounded-lg flex gap-3">
            <span class="material-icons text-[#5CD28A] text-[20px] flex-shrink-0">schedule</span>
            <div>
              <div class="font-semibold text-xs text-[#5CD28A]">Response Time</div>
              <p class="text-xs text-[#B5BAC1] mt-0.5 leading-relaxed">
                We typically respond within 24 hours. For urgent subscription issues, use Telegram.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

window.ContactPage = ContactPage;
