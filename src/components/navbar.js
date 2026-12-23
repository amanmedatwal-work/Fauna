import gsap from 'gsap';
import { getState, formatRs } from '../store.js';
import { icons } from './icons.js';
import { getFaunaLogoSvg } from './fauna-logo.js';
import { openSearchOverlay, openAuthModal } from './modals.js';
import { openCartDrawer, openWishlistDrawer } from './drawers.js';
import { navigate } from '../router.js';

let lastScrolledState = null;
let cleanupNavbarListeners = null;

export function renderNavbar(currentPath = '/') {
  cleanupNavbarListeners?.();
  cleanupNavbarListeners = null;
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';
  window.__lenis?.start();

  const s = getState();
  const cartCount = s.cart.reduce((sum, i) => sum + i.qty, 0);
  const wishCount = s.wishlist.length;
  const unreadNotifs = s.notifications.filter((n) => !n.read).length;
  const isHero = currentPath === '/' || currentPath.startsWith('/p/');
  lastScrolledState = null;

  const announcementRoot = document.getElementById('announcement-root');
  if (announcementRoot) {
    announcementRoot.innerHTML = '';
  }

  const navRoot = document.getElementById('navbar-root');
  if (!navRoot) return;

  const cleanPath = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');
  if (cleanPath === '/gallery') {
    navRoot.innerHTML = '';
    navRoot.hidden = true;
    return;
  }
  navRoot.hidden = false;

  const isActive = (prefix) => (currentPath === prefix || (prefix !== '/' && currentPath.startsWith(prefix)) ? 'is-active' : '');

  navRoot.innerHTML = `
    <nav class="site-header at-top ${isHero ? 'on-hero' : ''}" id="site-header" aria-label="Main navigation">
      <div class="container nav-inner">
        <div class="nav-left">
          <button type="button" class="icon-btn nav-menu-toggle" id="open-nav-sidebar" aria-label="Open menu" aria-expanded="false" aria-controls="nav-sidebar">
            ${icons.menu}
          </button>
        </div>

        <a href="/" class="nav-brand" aria-label="FAUNA Home">
          ${getFaunaLogoSvg({ variant: 'primary', color: 'currentColor', height: 24, className: 'nav-logo-mark' })}
        </a>

        <div class="nav-actions">
          <form class="nav-search-form" id="nav-inline-search-form" role="search">
            <input type="search" id="nav-inline-search-input" class="nav-search-input" placeholder="Search pieces..." autocomplete="off" aria-label="Search products" />
            <div class="nav-search-dropdown" id="nav-search-dropdown" hidden></div>
          </form>
          <button type="button" class="icon-btn" id="nav-search-btn" aria-label="Search">${icons.search}</button>
          <button type="button" class="icon-btn" id="nav-wish-btn" aria-label="Wishlist">
            ${icons.heart(false)}
            ${wishCount > 0 ? `<span class="badge-count">${wishCount}</span>` : ''}
          </button>
          <a href="${s.user ? '/account' : '/login'}" class="icon-btn" id="nav-account-btn" aria-label="Account">
            ${icons.user}
            ${unreadNotifs > 0 ? `<span class="badge-count">${unreadNotifs}</span>` : ''}
          </a>
          <button type="button" class="icon-btn" id="nav-cart-btn" aria-label="Shopping Bag">
            ${icons.bag}
            ${cartCount > 0 ? `<span class="badge-count">${cartCount}</span>` : ''}
          </button>
        </div>
      </div>
    </nav>

    <div class="nav-sidebar-backdrop" id="nav-sidebar-backdrop" data-lenis-prevent aria-hidden="true"></div>
    <aside class="nav-sidebar" id="nav-sidebar" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Navigation menu" aria-hidden="true">
      <div class="nav-sidebar-header">
        <a href="/" class="nav-sidebar-brand" aria-label="FAUNA Home">
          ${getFaunaLogoSvg({ variant: 'primary', color: '#000000', height: 22 })}
        </a>
        <button type="button" class="icon-btn nav-sidebar-close" id="close-nav-sidebar" aria-label="Close menu">${icons.close}</button>
      </div>

      <div class="nav-sidebar-body" data-lenis-prevent>
        <nav class="nav-sidebar-links" aria-label="Primary navigation">
          <a href="/shop" class="${isActive('/shop')}"><span>Shop</span><span aria-hidden="true">→</span></a>
          <a href="/new-arrivals" class="${isActive('/new-arrivals')}"><span>New Arrivals</span><span aria-hidden="true">→</span></a>
          <a href="/collections" class="${isActive('/collections')}"><span>Collections</span><span aria-hidden="true">→</span></a>
          <a href="/lookbook" class="${isActive('/lookbook')}"><span>Lookbook</span><span aria-hidden="true">→</span></a>
          <a href="/gallery" class="${isActive('/gallery')}"><span>Atelier Gallery</span><span aria-hidden="true">→</span></a>
          <a href="/blog" class="${isActive('/blog')}"><span>Journal</span><span aria-hidden="true">→</span></a>
          <a href="/guides" class="${isActive('/guides')}"><span>Guides</span><span aria-hidden="true">→</span></a>
          <a href="/help" class="${isActive('/help')}"><span>Help</span><span aria-hidden="true">→</span></a>
        </nav>

        <div class="nav-sidebar-section">
          <div class="nav-sidebar-label">Categories</div>
          <div class="nav-sidebar-cats">
            <a href="/category/tailoring">Tailoring</a>
            <a href="/category/outerwear">Outerwear</a>
            <a href="/category/knitwear">Knitwear</a>
            <a href="/category/footwear">Footwear</a>
            <a href="/category/bags">Bags &amp; Leather</a>
            <a href="/category/accessories">Accessories</a>
          </div>
        </div>

        <div class="nav-sidebar-section">
          <div class="nav-sidebar-label">Curated &amp; Account</div>
          <div class="nav-sidebar-cats">
            <a href="/best-sellers">Best Sellers</a>
            <a href="/sale">Archive Sale</a>
            <a href="/track-order">Track Order</a>
            <a href="/account">My Account</a>
          </div>
        </div>
      </div>

      <div class="nav-sidebar-footer">
        <a href="/cod-policy">COD Policy</a>
        <a href="/stores">Store Locator</a>
        <button type="button" id="sidebar-login-trigger">${s.user ? s.user.name : 'Sign In'}</button>
      </div>
    </aside>
  `;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('nav-search-btn')?.addEventListener('click', openSearchOverlay);
  document.getElementById('nav-cart-btn')?.addEventListener('click', openCartDrawer);
  document.getElementById('nav-wish-btn')?.addEventListener('click', openWishlistDrawer);

  // Navbar inline search autocomplete
  const inlineForm = document.getElementById('nav-inline-search-form');
  const inlineInput = document.getElementById('nav-inline-search-input');
  const inlineDrop = document.getElementById('nav-search-dropdown');
  if (inlineForm && inlineInput && inlineDrop) {
    const showHits = (val) => {
      const q = val.trim().toLowerCase();
      if (!q) {
        inlineDrop.hidden = true;
        return;
      }
      const hits = getState().products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
      ).slice(0, 5);
      inlineDrop.hidden = false;
      inlineDrop.innerHTML = hits.length
        ? hits
          .map(
            (p) => `<a href="/product/${p.slug}" class="nav-ac-item"><img src="${p.images[0]}" alt="${p.name}" /><div><div style="font-weight:600;">${p.name}</div><div class="muted" style="font-size:11px;">${formatRs(p.price)}</div></div></a>`
          )
          .join('') + `<a href="/search?q=${encodeURIComponent(val.trim())}" class="nav-ac-all">See all results for "${val.trim()}" →</a>`
        : `<div style="padding:12px;font-size:12px;" class="muted">No matching pieces.</div>`;
    };
    inlineInput.addEventListener('input', () => showHits(inlineInput.value));
    inlineInput.addEventListener('focus', () => {
      if (inlineInput.value.trim()) showHits(inlineInput.value);
    });
    document.addEventListener('click', (e) => {
      if (!inlineForm.contains(e.target)) inlineDrop.hidden = true;
    });
    inlineForm.addEventListener('submit', (e) => {
      e.preventDefault();
      inlineDrop.hidden = true;
      navigate(`/search?q=${encodeURIComponent(inlineInput.value.trim())}`);
    });
  }

  // Reversible Left Navigation Sidebar GSAP Timeline
  const sidebar = document.getElementById('nav-sidebar');
  const sidebarBackdrop = document.getElementById('nav-sidebar-backdrop');
  const sidebarBody = sidebar?.querySelector('.nav-sidebar-body');
  const openSidebarBtn = document.getElementById('open-nav-sidebar');
  const sidebarLinks = sidebar?.querySelectorAll('.nav-sidebar-links a') || [];

  const lockPageScroll = () => {
    window.__lenis?.stop();
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarW > 0) {
      document.body.style.paddingRight = `${scrollbarW}px`;
    }
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  };

  const unlockPageScroll = () => {
    if (document.getElementById('modal-root')?.firstElementChild) return;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    window.__lenis?.start();
  };

  const onSidebarEsc = (e) => {
    if (e.key === 'Escape') closeSidebar();
  };

  const onSidebarWheel = (e) => {
    if (!sidebar?.classList.contains('is-open')) return;
    if (!sidebarBody || !sidebarBody.contains(e.target)) {
      e.preventDefault();
      return;
    }
    e.stopPropagation();
    const atTop = sidebarBody.scrollTop <= 0 && e.deltaY < 0;
    const atBottom = sidebarBody.scrollTop + sidebarBody.clientHeight >= sidebarBody.scrollHeight - 1 && e.deltaY > 0;
    if (atTop || atBottom) {
      e.preventDefault();
    }
  };

  const onSidebarTouchMove = (e) => {
    if (!sidebar?.classList.contains('is-open')) return;
    if (!sidebarBody || !sidebarBody.contains(e.target)) {
      e.preventDefault();
    }
  };

  const removeActiveSidebarListeners = () => {
    document.removeEventListener('keydown', onSidebarEsc);
    document.removeEventListener('wheel', onSidebarWheel);
    document.removeEventListener('touchmove', onSidebarTouchMove);
  };

  const sidebarTl = gsap.timeline({
    paused: true,
    onStart: () => {
      lockPageScroll();
      sidebarBackdrop?.classList.add('is-open');
      sidebarBackdrop?.setAttribute('aria-hidden', 'false');
      sidebar?.classList.add('is-open');
      sidebar?.setAttribute('aria-hidden', 'false');
      openSidebarBtn?.setAttribute('aria-expanded', 'true');
      document.addEventListener('keydown', onSidebarEsc);
      document.addEventListener('wheel', onSidebarWheel, { passive: false });
      document.addEventListener('touchmove', onSidebarTouchMove, { passive: false });
    },
    onReverseComplete: () => {
      sidebarBackdrop?.classList.remove('is-open');
      sidebarBackdrop?.setAttribute('aria-hidden', 'true');
      sidebar?.classList.remove('is-open');
      sidebar?.setAttribute('aria-hidden', 'true');
      openSidebarBtn?.setAttribute('aria-expanded', 'false');
      removeActiveSidebarListeners();
      unlockPageScroll();
    },
  });

  cleanupNavbarListeners = () => {
    sidebarTl.kill();
    removeActiveSidebarListeners();
    unlockPageScroll();
  };

  if (sidebar && sidebarBackdrop) {
    gsap.set(sidebarBackdrop, { autoAlpha: 0 });
    gsap.set(sidebar, { x: '-100%' });
    sidebarTl
      .to(sidebarBackdrop, { autoAlpha: 1, duration: reduced ? 0.12 : 0.24, ease: 'power2.out' }, 0)
      .to(sidebar, { x: '0%', duration: reduced ? 0.15 : 0.36, ease: 'power3.out' }, 0);
    if (!reduced && sidebarLinks.length) {
      sidebarTl.fromTo(
        sidebarLinks,
        { autoAlpha: 0, x: -14 },
        { autoAlpha: 1, x: 0, stagger: 0.04, duration: 0.28, ease: 'power2.out' },
        '-=0.2'
      );
    }
  }

  const openSidebar = () => sidebarTl.play();
  const closeSidebar = () => sidebarTl.reverse();

  openSidebarBtn?.addEventListener('click', openSidebar);
  document.getElementById('close-nav-sidebar')?.addEventListener('click', closeSidebar);
  sidebarBackdrop?.addEventListener('click', closeSidebar);
  sidebar?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeSidebar));
  document.getElementById('sidebar-login-trigger')?.addEventListener('click', () => {
    closeSidebar();
    openAuthModal();
  });

  updateNavbarScroll(true);
}

export function updateNavbarScroll(immediate = false) {
  const header = document.getElementById('site-header');
  if (!header) return;
  const scrolled = window.scrollY > 80;
  if (!immediate && scrolled === lastScrolledState) return;
  lastScrolledState = scrolled;

  header.classList.toggle('scrolled', scrolled);
  header.classList.toggle('at-top', !scrolled);

  const isHero = header.classList.contains('on-hero');
  const annHeight = getComputedStyle(document.documentElement).getPropertyValue('--announcement-height') || '36px';
  const dur = immediate ? 0 : 0.32;

  if (scrolled) {
    gsap.to(header, {
      top: 0,
      backgroundColor: '#FFFFFF',
      color: '#000000',
      borderBottomColor: '#E5E5E5',
      duration: dur,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  } else {
    gsap.to(header, {
      top: 0,
      backgroundColor: isHero ? 'rgba(0, 0, 0, 0)' : '#FFFFFF',
      color: isHero ? '#FFFFFF' : '#000000',
      borderBottomColor: isHero ? 'rgba(0, 0, 0, 0)' : '#E5E5E5',
      duration: dur,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }
}