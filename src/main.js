import '@fontsource/syne/600.css';
import '@fontsource/syne/700.css';
import '@fontsource/syne/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';

import 'nouislider/dist/nouislider.css';

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Observer } from 'gsap/Observer';

import { subscribe } from './store.js';
import { api } from './api.js';
import { ROUTES, setRouterHooks, initRouterEvents, renderCurrentRoute } from './router.js';
import { renderNavbar, updateNavbarScroll } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { initCookieBanner, initChatWidget } from './components/widgets.js';
import { openQuickViewModal, openNewsletterPopupOnce } from './components/modals.js';

gsap.registerPlugin(ScrollTrigger, Observer);

const loadHome = () => import('./pages/home.js');
const loadShop = () => import('./pages/shop.js');
const loadProduct = () => import('./pages/product.js');
const loadPassport = () => import('./pages/passport.js');
const loadCart = () => import('./pages/cart.js');
const loadCheckout = () => import('./pages/checkout.js');
const loadOrder = () => import('./pages/order.js');
const loadAuth = () => import('./pages/auth.js');
const loadAccount = () => import('./pages/account.js');
const loadInfo = () => import('./pages/info.js');
const loadGallery = () => import('./pages/gallery.js');
const loadBrand = () => import('./pages/brand.js');
const loadAdmin = () => import('./pages/admin.js');
const loadStatus = () => import('./pages/status.js');

const routeDefinitions = [
  { path: ROUTES.HOME, title: 'FAUNA — Monochrome Luxury', load: loadHome },
  { path: ROUTES.SHOP, title: 'Shop', load: loadShop },
  { path: ROUTES.CATEGORY, title: 'Category', load: loadShop },
  { path: ROUTES.NEW_ARRIVALS, title: 'New Arrivals', load: loadShop },
  { path: ROUTES.BEST_SELLERS, title: 'Best Sellers', load: loadShop },
  { path: ROUTES.SALE, title: 'Archive Sale', load: loadShop },
  { path: ROUTES.BRANDS, title: 'Fauna Houses', load: loadShop },
  { path: ROUTES.SEARCH, title: 'Search', load: loadShop },
  { path: ROUTES.PRODUCT, title: 'Product Detail', load: loadProduct },
  { path: ROUTES.PASSPORT_INDEX, title: 'Product Not Found', description: 'Verify FAUNA piece authenticity, fabric, origin, care, and sizing.', load: loadPassport },
  { path: ROUTES.PASSPORT, title: 'Product Passport', description: 'Verify FAUNA piece authenticity, fabric, origin, care, and sizing.', load: loadPassport },
  { path: ROUTES.CART, title: 'Cart', load: loadCart },
  { path: ROUTES.WISHLIST, title: 'Wishlist', load: loadCart },
  { path: ROUTES.CHECKOUT, title: 'Checkout', load: loadCheckout },
  { path: ROUTES.ORDER_CONFIRMATION, title: 'Order Confirmed', load: loadOrder },
  { path: ROUTES.TRACK_ORDER, title: 'Track Order', load: loadOrder },
  { path: ROUTES.LOGIN, title: 'Sign In', load: loadAuth },
  { path: ROUTES.SIGNUP, title: 'Create Account', load: loadAuth },
  { path: ROUTES.OTP, title: 'OTP Login', load: loadAuth },
  { path: ROUTES.FORGOT_PASSWORD, title: 'Reset Password', load: loadAuth },
  { path: ROUTES.ACCOUNT, title: 'My Account', load: loadAccount },
  { path: ROUTES.ACCOUNT_ORDER, title: 'Order Details', load: loadAccount },
  { path: ROUTES.ACCOUNT_TAB, title: 'My Account', load: loadAccount },
  { path: ROUTES.COLLECTIONS, title: 'Collections', load: loadInfo },
  { path: ROUTES.LOOKBOOK, title: 'Lookbook', load: loadInfo },
  { path: ROUTES.GALLERY, title: "Founder's Atelier Gallery", load: loadGallery },
  { path: ROUTES.BLOG, title: 'Journal', load: loadInfo },
  { path: ROUTES.BLOG_POST, title: 'Journal Article', load: loadInfo },
  { path: ROUTES.ABOUT, title: 'About Us', load: loadInfo },
  { path: ROUTES.CONTACT, title: 'Contact Concierge', load: loadInfo },
  { path: ROUTES.STORES, title: 'Store Locator', load: loadInfo },
  { path: ROUTES.FAQ, title: 'FAQ', load: loadInfo },
  { path: ROUTES.HELP, title: 'Help Center', load: loadInfo },
  { path: ROUTES.SIZE_GUIDE, title: 'Size Guide', load: loadInfo },
  { path: ROUTES.SHIPPING_POLICY, title: 'Shipping Policy', load: loadInfo },
  { path: ROUTES.RETURNS_POLICY, title: 'Returns & Refunds', load: loadInfo },
  { path: ROUTES.COD_POLICY, title: 'Cash on Delivery Policy', load: loadInfo },
  { path: ROUTES.PRIVACY, title: 'Privacy Policy', load: loadInfo },
  { path: ROUTES.TERMS, title: 'Terms of Service', load: loadInfo },
  { path: ROUTES.COOKIE_POLICY, title: 'Cookie Policy', load: loadInfo },
  { path: ROUTES.CAREERS, title: 'Careers', load: loadInfo },
  { path: ROUTES.GIFT_CARDS, title: 'Gift Cards', load: loadInfo },
  { path: ROUTES.STYLE_QUIZ, title: 'Style Quiz', load: loadInfo },
  { path: ROUTES.GUIDES, title: 'Guides & Fit', load: loadInfo },
  { path: ROUTES.CARE_GUIDE, title: 'Care Guide', load: loadInfo },
  { path: ROUTES.MATERIALS, title: 'Materials & Craftsmanship', load: loadInfo },
  { path: ROUTES.SUSTAINABILITY, title: 'Sustainability', load: loadInfo },
  { path: ROUTES.BRAND_SYSTEM, title: 'Brand & Logo System', load: loadBrand },
  { path: ROUTES.ADMIN, title: 'Admin Studio', load: loadAdmin },
  { path: ROUTES.ADMIN_ORDER, title: 'Admin Order Detail', load: loadAdmin },
  { path: ROUTES.ADMIN_PRODUCT_EDIT, title: 'Admin Edit Product', load: loadAdmin },
  { path: ROUTES.ADMIN_SECTION, title: 'Admin Studio', load: loadAdmin },
  { path: ROUTES.ERROR_500, title: 'Error 500', load: loadStatus },
  { path: ROUTES.MAINTENANCE, title: 'Maintenance', load: loadStatus },
  { path: '*', title: '404 Not Found', load: loadStatus },
];

// Lenis Smooth Scroll (respects prefers-reduced-motion)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;
if (!reducedMotion) {
  lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}
window.__lenis = lenis;

// Back to Top + Scroll listeners
function initScrollUI() {
  const btt = document.getElementById('back-to-top');
  const onScroll = () => {
    updateNavbarScroll();
    if (btt) btt.hidden = window.scrollY < 450;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  btt?.addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Global Boot
async function boot() {
  initCookieBanner();
  initChatWidget();
  initScrollUI();

  window.addEventListener('open-quick-view', (e) => {
    if (e.detail?.slug) openQuickViewModal(e.detail.slug);
  });

  const syncGalleryChrome = (pathname) => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const isGallery = cleanPath === ROUTES.GALLERY;
    document.body.classList.toggle('is-gallery-fullscreen', isGallery);
    const footerRoot = document.getElementById('footer-root');
    if (footerRoot) {
      footerRoot.hidden = isGallery;
    }
  };

  subscribe(() => {
    renderNavbar(window.location.pathname);
  });

  setRouterHooks({
    routes: routeDefinitions,
    lenis,
    afterRender: (pathname) => {
      syncGalleryChrome(pathname);
      renderNavbar(pathname);
    },
  });

  initRouterEvents();
  syncGalleryChrome(window.location.pathname);
  await Promise.race([api.syncCatalogFromFreeApi().catch(() => { }), new Promise((r) => setTimeout(r, 700))]);
  await renderCurrentRoute({ skipCurtain: true });
  renderFooter();
  syncGalleryChrome(window.location.pathname);

  document.fonts?.ready?.then(() => ScrollTrigger.refresh());
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 180);
  });

  const splash = document.getElementById('boot-splash');
  if (splash) {
    requestAnimationFrame(() => {
      splash.classList.add('is-done');
      setTimeout(() => splash.remove(), 500);
    });
  }

  // Non-intrusive newsletter popup once after 20s or genuine exit intent (never before hero is seen)
  setTimeout(openNewsletterPopupOnce, 20000);
  let hasInteractedInside = false;
  window.addEventListener('pointermove', () => { hasInteractedInside = true; }, { once: true, passive: true });
  document.documentElement.addEventListener(
    'mouseleave',
    (e) => {
      if (hasInteractedInside && performance.now() > 5000 && e.clientY <= 0) {
        openNewsletterPopupOnce();
      }
    },
    { passive: true }
  );
}

boot().catch((err) => {
  console.error('Boot error:', err);
  document.getElementById('boot-splash')?.classList.add('is-done');
});