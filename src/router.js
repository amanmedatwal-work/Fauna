import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  CATEGORY: '/category/:slug',
  PRODUCT: '/product/:slug',
  PASSPORT_INDEX: '/p',
  PASSPORT: '/p/:passportCode',
  SEARCH: '/search',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_CONFIRMATION: '/order-confirmation/:id',
  TRACK_ORDER: '/track-order',
  LOGIN: '/login',
  SIGNUP: '/signup',
  OTP: '/otp',
  FORGOT_PASSWORD: '/forgot-password',
  ACCOUNT: '/account',
  ACCOUNT_TAB: '/account/:tab',
  ACCOUNT_ORDER: '/account/order/:id',
  WISHLIST: '/wishlist',
  COLLECTIONS: '/collections',
  LOOKBOOK: '/lookbook',
  GALLERY: '/gallery',
  NEW_ARRIVALS: '/new-arrivals',
  BEST_SELLERS: '/best-sellers',
  SALE: '/sale',
  BRANDS: '/brands',
  BLOG: '/blog',
  BLOG_POST: '/blog/:slug',
  ABOUT: '/about',
  CONTACT: '/contact',
  STORES: '/stores',
  FAQ: '/faq',
  HELP: '/help',
  SIZE_GUIDE: '/size-guide',
  SHIPPING_POLICY: '/shipping-policy',
  RETURNS_POLICY: '/returns-policy',
  COD_POLICY: '/cod-policy',
  PRIVACY: '/privacy',
  TERMS: '/terms',
  COOKIE_POLICY: '/cookie-policy',
  CAREERS: '/careers',
  GIFT_CARDS: '/gift-cards',
  STYLE_QUIZ: '/style-quiz',
  GUIDES: '/guides',
  CARE_GUIDE: '/care-guide',
  MATERIALS: '/materials',
  SUSTAINABILITY: '/sustainability',
  BRAND_SYSTEM: '/brand',
  ERROR_500: '/500',
  MAINTENANCE: '/maintenance',
  ADMIN: '/admin',
  ADMIN_SECTION: '/admin/:section',
  ADMIN_ORDER: '/admin/order/:id',
  ADMIN_PRODUCT_EDIT: '/admin/product-edit/:id',
};

let routeTable = [];
let onRouteRendered = null;
let lenisRef = null;
let isTransitioning = false;
const scrollPositions = new Map();

export function setRouterHooks({ routes, afterRender, lenis }) {
  routeTable = routes;
  onRouteRendered = afterRender;
  lenisRef = lenis;
}

function matchPath(pattern, pathname) {
  const cleanPattern = pattern === '/' ? '/' : pattern.replace(/\/+$/, '');
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const pParts = cleanPattern.split('/').filter(Boolean);
  const uParts = cleanPath.split('/').filter(Boolean);
  if (pParts.length !== uParts.length) return null;

  const params = {};
  for (let i = 0; i < pParts.length; i++) {
    if (pParts[i].startsWith(':')) {
      params[pParts[i].slice(1)] = decodeURIComponent(uParts[i]);
    } else if (pParts[i] !== uParts[i]) {
      return null;
    }
  }
  return params;
}

export function resolveRoute(pathname) {
  for (const r of routeTable) {
    if (r.path === '*') continue;
    const params = matchPath(r.path, pathname);
    if (params !== null) return { route: r, params };
  }
  const notFound = routeTable.find((r) => r.path === '*');
  return { route: notFound, params: {} };
}

export function getQueryParams() {
  return Object.fromEntries(new URLSearchParams(window.location.search).entries());
}

export async function navigate(to, { replace = false, skipCurtain = false } = {}) {
  if (!to || to === '#') return;
  const targetUrl = new URL(to, window.location.origin);
  if (targetUrl.origin !== window.location.origin) return; // strictly internal

  const currentFull = window.location.pathname + window.location.search;
  const nextFull = targetUrl.pathname + targetUrl.search;

  scrollPositions.set(currentFull, window.scrollY);

  if (currentFull !== nextFull) {
    if (replace) history.replaceState({ path: nextFull }, '', nextFull);
    else history.pushState({ path: nextFull }, '', nextFull);
  }

  await renderCurrentRoute({ skipCurtain, restoreScroll: false });
}

export async function renderCurrentRoute({ skipCurtain = false, restoreScroll = false } = {}) {
  const main = document.getElementById('main-content');
  const curtain = document.getElementById('page-curtain');
  if (!main) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pathname = window.location.pathname;
  const { route, params } = resolveRoute(pathname);

  if (!skipCurtain && !reducedMotion && curtain && !isTransitioning) {
    isTransitioning = true;
    const loaderWrap = document.getElementById('curtain-loader');
    const loaderPath = document.getElementById('curtain-f-path');
    if (loaderPath) {
      gsap.set(loaderPath, { strokeDasharray: 420, strokeDashoffset: 420, fill: 'transparent' });
    }
    const inTl = gsap.timeline();
    inTl.to(curtain, {
      scaleY: 1,
      transformOrigin: 'bottom',
      duration: 0.48,
      ease: 'power3.inOut',
    });
    if (loaderWrap && loaderPath) {
      inTl
        .to(loaderWrap, { opacity: 1, duration: 0.14 }, '-=0.18')
        .to(loaderPath, { strokeDashoffset: 0, duration: 0.34, ease: 'power2.out' }, '-=0.1')
        .to(loaderPath, { fill: '#FFFFFF', duration: 0.16 }, '-=0.05');
    }
    await inTl;
  }

  // Cleanup previous page effects (Three.js hero, Rotunda carousel, Chart.js, etc.)
  if (typeof window.__pageCleanup === 'function') {
    try {
      window.__pageCleanup();
    } catch {
      // ignore cleanup errors
    }
    window.__pageCleanup = null;
  }

  try {
    const mod = await route.load();
    const query = getQueryParams();
    const ctx = {
      params,
      query,
      path: pathname,
      navigate,
      route,
    };

    if (route.title) {
      document.title = pathname === '/' ? 'FAUNA — Monochrome Luxury' : `${route.title} | FAUNA`;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && route.description) {
      metaDesc.setAttribute('content', route.description);
    }

    main.innerHTML = '';
    const cleanup = await mod.render(main, ctx);
    if (typeof cleanup === 'function') {
      window.__pageCleanup = cleanup;
    }
  } catch (err) {
    console.error('Route render error:', err);
    const errMod = await import('./pages/status.js');
    main.innerHTML = '';
    errMod.render500(main, err);
  }

  if (restoreScroll) {
    const savedY = scrollPositions.get(window.location.pathname + window.location.search) || 0;
    window.scrollTo(0, savedY);
  } else {
    if (lenisRef) lenisRef.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }

  if (typeof onRouteRendered === 'function') {
    onRouteRendered(pathname);
  }

  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });

  if (!skipCurtain && !reducedMotion && curtain) {
    const loaderWrap = document.getElementById('curtain-loader');
    const outTl = gsap.timeline();
    if (loaderWrap) outTl.to(loaderWrap, { opacity: 0, duration: 0.16 });
    outTl.to(curtain, {
      scaleY: 0,
      transformOrigin: 'top',
      duration: 0.52,
      ease: 'power3.inOut',
    }, '-=0.05');
    await outTl;
    isTransitioning = false;
  }
}

export function initRouterEvents() {
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) return;
    if (anchor.hasAttribute('download')) return;

    const url = new URL(href, window.location.origin);
    if (url.origin === window.location.origin) {
      e.preventDefault();
      navigate(url.pathname + url.search);
    }
  });

  window.addEventListener('popstate', () => {
    renderCurrentRoute({ skipCurtain: true, restoreScroll: true });
  });
}