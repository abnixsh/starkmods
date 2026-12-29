// js/router.js

class Router {
  constructor() {
    this.routes = {};
    this.init();
  }

  init() {
    this.addRoute('/', 'home');
    this.addRoute('/cart', 'cart');
    this.addRoute('/checkout', 'checkout');
    this.addRoute('/order-details', 'orderDetails');
    this.addRoute('/mod', 'modDetails');
    this.addRoute('/rc20', 'rc20');
    this.addRoute('/rc24', 'rc24');
    this.addRoute('/rcswipe', 'rcswipe');
    this.addRoute('/wcc3', 'wcc3');
    this.addRoute('/wcc2', 'wcc2');
    this.addRoute('/rc25', 'rc25');

    this.addRoute('/contact', 'contact');
    this.addRoute('/profile', 'profile');

    // Admin routes
    this.addRoute('/admin', 'admin');
    this.addRoute('/admin-orders', 'admin');
    this.addRoute('/admin-sub-orders', 'admin');
    this.addRoute('/admin-user-orders', 'admin');
    this.addRoute('/admin-elite-wallets', 'admin');
    this.addRoute('/admin-mods', 'admin');
    this.addRoute('/admin-payments', 'admin');

    // Creator routes
    this.addRoute('/creator', 'creator');
    this.addRoute('/creator-player', 'creator');
    this.addRoute('/creator-jersey', 'creator');
    this.addRoute('/creator-team', 'creator');
    this.addRoute('/creator-history', 'creator');
    this.addRoute('/creator-plans', 'creator');

    // Creator admin routes
    this.addRoute('/creator-admin', 'creatorAdmin');
    this.addRoute('/creator-admin-user', 'creatorAdmin');

    this.addRoute('/privacy', 'privacy');
    this.addRoute('/terms', 'terms');

    // Redirects
    this.addRoute('/plans', 'cart');

    window.addEventListener('popstate', () => this.handleRoute(location.pathname + location.search));

    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-link]');
      if (link) {
        e.preventDefault();
        const href = link.getAttribute('href');
        this.navigateTo(href);

        if (window.closeMobileMenu) window.closeMobileMenu();
      }
    });

    this.handleRoute(location.pathname + location.search);
  }

  addRoute(path, pageName) {
    this.routes[path] = pageName;
  }

  navigateTo(path) {
    const current = location.pathname + location.search;
    if (current === path) return;
    history.pushState(null, null, path);
    this.handleRoute(path);
  }

  handleRoute(rawPath) {
    const pathOnly = String(rawPath || location.pathname).split('?')[0];
    const cleanPath = pathOnly === '/' ? '/' : pathOnly.replace(/\/$/, '');
    const pageName = this.routes[cleanPath] || '404';
    this.loadPage(pageName);
  }

  loadPage(pageName) {
    const content = document.getElementById('app-content');

    if (pageName === '404') {
      this.renderPage('404');
      return;
    }

    const funcName = this.getFunctionName(pageName);

    if (typeof window[funcName] === 'function') {
      if (window.startPageLoad) window.startPageLoad();
      this.renderPage(funcName);
      return;
    }

    if (window.startPageLoad) window.startPageLoad();
    if (content) {
      content.innerHTML = this.getSkeletonHtml(pageName);
    }

    const scriptId = `script-page-${pageName}`;
    const existing = document.getElementById(scriptId);
    if (existing) {
      existing.addEventListener('load', () => this.renderPage(funcName), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `pages/${pageName}.js`;

    script.onload = () => {
      this.renderPage(funcName);
    };

    script.onerror = () => {
      this.renderPage('404');
    };

    document.head.appendChild(script);
  }

  // ---------- SKELETONS ----------
  getSkeletonHtml(pageName) {
    if (pageName === 'home') {
      return `
        <div class="animate-pulse space-y-8">
          <div class="stark-panel p-6 sm:p-10">
            <div class="h-5 w-32 bg-[#383A40] rounded mb-4"></div>
            <div class="h-9 w-72 sm:w-96 bg-[#383A40] rounded-lg mb-3"></div>
            <div class="h-4 w-64 sm:w-80 bg-[#383A40] rounded"></div>
          </div>
          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${[1, 2, 3].map(() => `
              <div class="stark-card overflow-hidden">
                <div class="aspect-video w-full bg-[#2B2D31]"></div>
                <div class="p-4 space-y-3">
                  <div class="flex items-center gap-3">
                    <div class="w-11 h-11 bg-[#383A40] rounded-lg"></div>
                    <div class="space-y-2 flex-1">
                      <div class="h-4 w-28 bg-[#383A40] rounded"></div>
                      <div class="h-3 w-36 bg-[#383A40] rounded"></div>
                    </div>
                  </div>
                  <div class="h-3 w-full bg-[#383A40] rounded"></div>
                  <div class="h-9 w-full bg-[#383A40] rounded-lg"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="max-w-4xl mx-auto animate-pulse">
        <div class="stark-card p-6 sm:p-8 space-y-5">
          <div class="h-7 w-48 bg-[#383A40] rounded-lg"></div>
          <div class="h-4 w-72 bg-[#383A40] rounded"></div>
          <div class="space-y-3 pt-2">
            <div class="h-12 w-full bg-[#383A40] rounded-lg"></div>
            <div class="h-12 w-full bg-[#383A40] rounded-lg"></div>
          </div>
        </div>
      </div>
    `;
  }

  // ---------- FUNCTION NAME RESOLUTION ----------
  getFunctionName(pageName) {
    if (pageName === 'creator') {
      const path = location.pathname.replace(/\/$/, '');
      if (path === '/creator-player')  return 'CreatorPlayerPage';
      if (path === '/creator-jersey')  return 'CreatorJerseyPage';
      if (path === '/creator-team')    return 'CreatorTeamPage';
      if (path === '/creator-history') return 'CreatorHistoryPage';
      if (path === '/creator-plans')   return 'CreatorPlansPage';
      return 'CreatorPage';
    }

    if (pageName === 'creatorAdmin') {
      const path = location.pathname.replace(/\/$/, '');
      if (path === '/creator-admin-user') return 'CreatorAdminUserRequestsPage';
      return 'CreatorAdminPage';
    }

    if (pageName === 'admin') {
      const path = location.pathname.replace(/\/$/, '');
      if (path === '/admin-orders')        return 'AdminOrdersPage';
      if (path === '/admin-sub-orders')    return 'AdminSubOrdersPage';
      if (path === '/admin-user-orders')   return 'AdminUserOrdersPage';
      if (path === '/admin-elite-wallets') return 'AdminEliteWalletsPage';
      if (path === '/admin-mods')          return 'AdminModsPage';
      if (path === '/admin-payments')      return 'AdminPaymentsPage';
      return 'AdminPage';
    }

    const map = {
      'home': 'HomePage',
      'rc20': 'Rc20Page',
      'rc24': 'Rc24Page',
      'rcswipe': 'RcSWIPEPage',
      'wcc3': 'Wcc3Page',
      'wcc2': 'Wcc2Page',
      'rc25': 'Rc25Page',
      'modDetails': 'ModDetailsPage',
      'cart': 'CartPage',
      'checkout': 'CheckoutPage',
      'profile': 'ProfilePage',
      'orderDetails': 'OrderDetailsPage',
      'admin': 'AdminPage',
      'contact': 'ContactPage',
      'terms': 'TermsPage',
      'privacy': 'PrivacyPage',
      'creatorAdmin': 'CreatorAdminPage',
      '404': 'NotFoundPage'
    };
    return map[pageName];
  }

  renderPage(funcName) {
    const content = document.getElementById('app-content');
    if (!content) return;

    if (funcName === '404' || funcName === 'NotFoundPage') {
      content.innerHTML = `
        <div class="page-enter max-w-md mx-auto text-center py-20">
          <div class="stark-panel p-8">
            <div class="w-12 h-12 rounded-xl bg-[#313338] border border-[#3F4147] flex items-center justify-center mx-auto mb-4 text-[#B5BAC1]">
              <span class="material-icons text-[26px]">search_off</span>
            </div>
            <h2 class="text-xl font-bold text-[#F2F3F5] mb-2">Page Not Found</h2>
            <p class="text-sm text-[#B5BAC1] mb-6">The requested page does not exist or may have moved.</p>
            <a href="/" class="stark-btn-primary px-6 py-2.5" data-link>Back to Home</a>
          </div>
        </div>`;
      if (window.updateNavActive) window.updateNavActive();
      if (window.finishPageLoad) window.finishPageLoad();
      return;
    }

    if (typeof funcName === 'string' && typeof window[funcName] === 'function') {
      try {
        const pageHtml = window[funcName]();
        content.innerHTML = `<div class="page-enter">${pageHtml}</div>`;
        window.scrollTo({ top: 0, behavior: 'instant' });

        if (window.initializeComponents) {
          window.initializeComponents();
        }
      } catch (e) {
        console.error("Page render error:", e);
        content.innerHTML = `<div class="stark-panel p-6 text-center text-[#F2797D] font-semibold">Render error: ${e.message}</div>`;
      }
    } else {
      content.innerHTML = `<div class="stark-panel p-6 text-center text-[#F2797D] font-semibold">Error: Page handler <b>${funcName}</b> not found.</div>`;
    }

    if (window.finishPageLoad) {
      window.finishPageLoad();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.router = new Router();
});
