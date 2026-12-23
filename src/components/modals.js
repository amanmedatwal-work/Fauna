import gsap from 'gsap';
import { getState, setState, formatRs } from '../store.js';
import { api } from '../api.js';
import { icons } from './icons.js';
import { showToast } from './toast.js';
import { addToCart } from './product-card.js';
import { navigate } from '../router.js';
import { getPassportData, escapeHtml } from '../lib/passport.js';

function getModalRoot() {
  return document.getElementById('modal-root');
}

let lastFocusedElement = null;
let activeEscHandler = null;
let isScrollLocked = false;
let prevHtmlOverflow = '';
let prevBodyOverflow = '';
let prevBodyPaddingRight = '';

function lockModalScroll() {
  if (isScrollLocked) return;
  isScrollLocked = true;
  prevHtmlOverflow = document.documentElement.style.overflow;
  prevBodyOverflow = document.body.style.overflow;
  prevBodyPaddingRight = document.body.style.paddingRight;
  const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
  if (scrollbarW > 0) {
    document.body.style.paddingRight = `${scrollbarW}px`;
  }
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  window.__lenis?.stop();
}

function unlockModalScroll() {
  if (!isScrollLocked) return;
  isScrollLocked = false;
  document.documentElement.style.overflow = prevHtmlOverflow;
  document.body.style.overflow = prevBodyOverflow;
  document.body.style.paddingRight = prevBodyPaddingRight;
  window.__lenis?.start();
}

function restoreModalFocus() {
  if (activeEscHandler) {
    document.removeEventListener('keydown', activeEscHandler);
    activeEscHandler = null;
  }
  unlockModalScroll();
  const el = lastFocusedElement;
  lastFocusedElement = null;
  if (el && el.isConnected && typeof el.focus === 'function') {
    requestAnimationFrame(() => el.focus());
  }
}

export function closeModal() {
  const root = getModalRoot();
  if (!root || !root.firstElementChild) {
    restoreModalFocus();
    return;
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = root.querySelector('.modal-backdrop, .search-overlay');
  const dialog = root.querySelector('.modal-dialog');
  if (reduced || !overlay) {
    root.innerHTML = '';
    restoreModalFocus();
    return;
  }
  const tl = gsap.timeline({
    onComplete: () => {
      root.innerHTML = '';
      restoreModalFocus();
    },
  });
  if (dialog) tl.to(dialog, { autoAlpha: 0, y: 12, scale: 0.97, duration: 0.2, ease: 'power2.in' });
  tl.to(overlay, { autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, dialog ? '-=0.12' : 0);
}

function mountModal(html, { wide = false, dark = false, onMount } = {}) {
  const root = getModalRoot();
  if (!root) return;
  if (activeEscHandler) {
    document.removeEventListener('keydown', activeEscHandler);
    activeEscHandler = null;
  }
  if (!lastFocusedElement && document.activeElement instanceof HTMLElement) {
    lastFocusedElement = document.activeElement;
  }
  lockModalScroll();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" data-lenis-prevent>
      <div class="modal-dialog ${wide ? 'is-wide' : ''} ${dark ? 'is-dark' : ''}" data-lenis-prevent>
        ${html}
      </div>
    </div>
  `;
  const backdrop = root.querySelector('.modal-backdrop');
  const dialog = root.querySelector('.modal-dialog');
  if (!reduced) {
    gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' });
    gsap.fromTo(dialog, { autoAlpha: 0, y: 18, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.34, ease: 'power3.out' });
  }
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  backdrop.addEventListener('wheel', (e) => {
    const scrollable = e.target.closest('.modal-body');
    if (!scrollable) {
      e.preventDefault();
      return;
    }
    e.stopPropagation();
    const atTop = scrollable.scrollTop <= 0 && e.deltaY < 0;
    const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1 && e.deltaY > 0;
    if (atTop || atBottom) {
      e.preventDefault();
    }
  }, { passive: false });
  backdrop.addEventListener('touchmove', (e) => {
    if (!e.target.closest('.modal-body')) {
      e.preventDefault();
    }
  }, { passive: false });
  root.querySelectorAll('.js-close-modal').forEach((btn) => btn.addEventListener('click', closeModal));
  activeEscHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  };
  document.addEventListener('keydown', activeEscHandler);
  if (typeof onMount === 'function') onMount(root);
  const firstClose = root.querySelector('.js-close-modal');
  if (firstClose && typeof firstClose.focus === 'function') {
    requestAnimationFrame(() => firstClose.focus());
  }
}

export function openQuickViewModal(slug) {
  const prod = getState().products.find((p) => p.slug === slug);
  if (!prod) return;
  let selectedSize = prod.sizes[0];
  let selectedColor = prod.colors[0];

  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">${prod.brand} — Quick View</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close modal">${icons.close}</button>
    </div>
    <div class="modal-body">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px;align-items:start;">
        <div style="border-radius:16px;overflow:hidden;border:var(--border-light);aspect-ratio:3/4;background:var(--off-white);">
          <img src="${prod.images[0]}" alt="${prod.name}" style="width:100%;height:100%;object-fit:cover;" />
        </div>
        <div>
          <span class="cod-micro-badge" style="margin-bottom:10px;">${prod.codEligible ? 'Cash on Delivery Available' : 'Prepaid Only'}</span>
          <h2 class="display-md" style="margin-bottom:8px;">${prod.name}</h2>
          <div class="price-row" style="font-size:18px;margin-bottom:14px;">
            <span>${formatRs(prod.price)}</span>
            ${prod.oldPrice ? `<span class="price-old">${formatRs(prod.oldPrice)}</span>` : ''}
          </div>
          <p class="muted" style="font-size:14px;margin-bottom:16px;">${prod.description}</p>
          <div class="field">
            <label>Size</label>
            <div class="chip-group" id="qv-sizes">
              ${prod.sizes.map((s, i) => `<button type="button" class="chip ${i === 0 ? 'is-selected' : ''}" data-size="${s}">${s}</button>`).join('')}
            </div>
          </div>
          <div class="field">
            <label>Color</label>
            <div class="chip-group" id="qv-colors">
              ${prod.colors.map((c, i) => `<button type="button" class="chip ${i === 0 ? 'is-selected' : ''}" data-color="${c}">${c}</button>`).join('')}
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;">
            <button type="button" class="btn btn-black" id="qv-add" ${prod.stock <= 0 ? 'disabled' : ''}>${prod.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}</button>
            <a href="/product/${prod.slug}" class="btn btn-outline js-close-modal">Full Details</a>
          </div>
        </div>
      </div>
    </div>
  `,
    {
      wide: true,
      onMount: (root) => {
        root.querySelectorAll('#qv-sizes .chip').forEach((b) =>
          b.addEventListener('click', () => {
            selectedSize = b.dataset.size;
            root.querySelectorAll('#qv-sizes .chip').forEach((x) => x.classList.remove('is-selected'));
            b.classList.add('is-selected');
          })
        );
        root.querySelectorAll('#qv-colors .chip').forEach((b) =>
          b.addEventListener('click', () => {
            selectedColor = b.dataset.color;
            root.querySelectorAll('#qv-colors .chip').forEach((x) => x.classList.remove('is-selected'));
            b.classList.add('is-selected');
          })
        );
        root.querySelector('#qv-add')?.addEventListener('click', () => {
          addToCart(prod, { size: selectedSize, color: selectedColor });
          closeModal();
        });
      },
    }
  );
}

export function openSearchOverlay() {
  const root = getModalRoot();
  if (!root) return;
  const recent = JSON.parse(localStorage.getItem('fauna_recent_searches') || '["Sequin Tie","Wool Blazer","Evening Dress"]');
  const trending = ['Tailoring', 'Cashmere', 'Trench', 'Derby', 'Box Tote', 'Nocturne'];

  if (activeEscHandler) {
    document.removeEventListener('keydown', activeEscHandler);
    activeEscHandler = null;
  }
  if (!lastFocusedElement && document.activeElement instanceof HTMLElement) {
    lastFocusedElement = document.activeElement;
  }
  lockModalScroll();
  root.innerHTML = `
    <div class="search-overlay" role="dialog" aria-modal="true" aria-label="Search store" data-lenis-prevent>
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
          <span class="micro-label" style="color:var(--mid-grey);">Search FAUNA</span>
          <button type="button" class="icon-btn js-close-search" style="color:var(--black);border:1px solid var(--light-grey);" aria-label="Close search">${icons.close}</button>
        </div>
        <form id="overlay-search-form">
          <input id="overlay-search-input" class="search-overlay-input" type="search" placeholder="Type product, fabric, or category..." autocomplete="off" />
        </form>
        <div style="display:flex;flex-wrap:wrap;gap:24px;margin-top:24px;">
          <div>
            <p class="micro-label muted" style="margin-bottom:10px;">Recent Searches</p>
            <div class="chip-group">
              ${recent.map((t) => `<button type="button" class="chip js-search-term">${t}</button>`).join('')}
            </div>
          </div>
          <div>
            <p class="micro-label muted" style="margin-bottom:10px;">Trending</p>
            <div class="chip-group">
              ${trending.map((t) => `<button type="button" class="chip js-search-term">${t}</button>`).join('')}
            </div>
          </div>
        </div>
        <div id="overlay-search-results" style="margin-top:32px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px;"></div>
      </div>
    </div>
  `;

  const overlayEl = root.querySelector('.search-overlay');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && overlayEl) {
    gsap.fromTo(overlayEl, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power3.out' });
  }
  activeEscHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  };
  document.addEventListener('keydown', activeEscHandler);

  const input = root.querySelector('#overlay-search-input');
  const resultsEl = root.querySelector('#overlay-search-results');
  input.focus();

  const renderHits = (term) => {
    const q = term.trim().toLowerCase();
    const hits = q
      ? getState().products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
      )
      : getState().products.slice(0, 4);
    resultsEl.innerHTML = hits
      .slice(0, 8)
      .map(
        (p) => `
      <a href="/product/${p.slug}" class="js-close-search" style="display:block;border:var(--border-light);border-radius:14px;overflow:hidden;background:var(--white);color:var(--black);">
        <img src="${p.images[0]}" alt="${p.name}" style="width:100%;aspect-ratio:3/4;object-fit:cover;" />
        <div style="padding:12px;">
          <div style="font-size:13px;font-weight:600;color:var(--black);">${p.name}</div>
          <div class="muted" style="font-size:12px;margin-top:4px;">${formatRs(p.price)}</div>
        </div>
      </a>`
      )
      .join('') || `<p class="muted">No pieces matched "${term}".</p>`;
  };

  renderHits('');
  input.addEventListener('input', () => renderHits(input.value));
  root.querySelector('#overlay-search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const term = input.value.trim();
    if (term) {
      const nextRecent = [term, ...recent.filter((x) => x !== term)].slice(0, 5);
      localStorage.setItem('fauna_recent_searches', JSON.stringify(nextRecent));
    }
    closeModal();
    navigate(`/search?q=${encodeURIComponent(term)}`);
  });
  root.querySelectorAll('.js-search-term').forEach((b) =>
    b.addEventListener('click', () => {
      input.value = b.textContent;
      renderHits(b.textContent);
    })
  );
  root.querySelectorAll('.js-close-search').forEach((b) => b.addEventListener('click', closeModal));
}

export function openSizeGuideModal(product = null) {
  const passport = product ? getPassportData(product) : null;
  // Never expose internal productId or passport code in customer-facing size guide
  const passportSizeSection = passport
    ? `
      <div style="margin-bottom:22px;">
        <div class="micro-label" style="margin-bottom:8px;">${escapeHtml(product.name)} — Dimensions</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th scope="col">Size</th><th scope="col">Length</th><th scope="col">Width</th><th scope="col">Knot</th></tr></thead>
            <tbody>
              ${passport.sizeGuide
                .map(
                  (row) => `<tr><td>${escapeHtml(row.label)}</td><td>${escapeHtml(row.length)}</td><td>${escapeHtml(row.width)}</td><td>${escapeHtml(row.knot)}</td></tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `
    : '';

  mountModal(`
    <div class="modal-header">
      <span class="micro-label">FAUNA Size Guide (CM / IN)</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      ${passportSizeSection}
      <p class="muted" style="margin-bottom:16px;font-size:13px;">FAUNA garments follow an architectural tailored block. Between sizes? Size down for a closer fit.</p>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th scope="col">Size</th><th scope="col">Chest (cm)</th><th scope="col">Waist (cm)</th><th scope="col">Shoulder (cm)</th><th scope="col">UK Shoe</th></tr></thead>
          <tbody>
            <tr><td>XS / 28</td><td>88–92</td><td>72–76</td><td>43</td><td>UK 6</td></tr>
            <tr><td>S / 30</td><td>93–97</td><td>77–81</td><td>45</td><td>UK 7</td></tr>
            <tr><td>M / 32</td><td>98–103</td><td>82–86</td><td>47</td><td>UK 8–9</td></tr>
            <tr><td>L / 34</td><td>104–109</td><td>87–92</td><td>49</td><td>UK 10</td></tr>
            <tr><td>XL / 36</td><td>110–116</td><td>93–98</td><td>51</td><td>UK 11</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `);
}

export function openPincodeModal(onResult) {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Pincode & COD Serviceability Check</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <form id="pincode-modal-form">
        <div class="field">
          <label for="pin-input">6-Digit Delivery Pincode</label>
          <div style="display:flex;gap:10px;">
            <input id="pin-input" class="input" type="text" maxlength="6" value="${getState().lastPincode || '400001'}" placeholder="e.g. 400001" required />
            <button type="submit" class="btn btn-black">Check</button>
          </div>
        </div>
      </form>
      <div id="pin-result" style="margin-top:12px;font-size:14px;"></div>
      <div style="margin-top:16px;font-size:12px;" class="muted">Try: <code>400001</code> (Mumbai COD), <code>110001</code> (Delhi COD), <code>226001</code> (Prepaid only), <code>799001</code> (Unserviceable)</div>
    </div>
  `,
    {
      onMount: (root) => {
        root.querySelector('#pincode-modal-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const val = root.querySelector('#pin-input').value;
          const res = await api.checkPincode(val);
          const out = root.querySelector('#pin-result');
          out.innerHTML = `<p class="${res.serviceable && res.codAvailable ? 'status-success' : 'status-error'}" style="font-weight:600;">${res.message}</p>`;
          if (typeof onResult === 'function') onResult(res);
        });
      },
    }
  );
}

export function openCouponsModal(onApply) {
  const coupons = getState().coupons.filter((c) => c.active);
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Atelier Offers & Coupons</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body" style="display:flex;flex-direction:column;gap:12px;">
      ${coupons
      .map(
        (c) => `
        <div class="card-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <div style="font-weight:700;letter-spacing:0.12em;">${c.code}</div>
            <div class="muted" style="font-size:13px;">${c.description}</div>
          </div>
          <button type="button" class="btn btn-black btn-sm js-apply-coupon" data-code="${c.code}">Apply</button>
        </div>
      `
      )
      .join('')}
    </div>
  `,
    {
      onMount: (root) => {
        root.querySelectorAll('.js-apply-coupon').forEach((btn) =>
          btn.addEventListener('click', () => {
            if (typeof onApply === 'function') onApply(btn.dataset.code);
            else {
              const c = getState().coupons.find((x) => x.code === btn.dataset.code);
              setState({ activeCoupon: c || null });
              showToast(`Coupon ${btn.dataset.code} applied.`, 'success');
            }
            closeModal();
          })
        );
      },
    }
  );
}

export function openImageLightbox(src, title = 'Atelier Detail', type = 'image') {
  const isVideo = type === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(src);
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">${title}</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close" style="color:#fff;">${icons.close}</button>
    </div>
    <div class="modal-body" style="display:flex;justify-content:center;background:#000;">
      ${
        isVideo
          ? `<video src="${src}" controls autoplay loop playsinline style="max-height:74vh;max-width:100%;width:auto;border-radius:12px;"></video>`
          : `<img src="${src}" alt="${title}" style="max-height:74vh;width:auto;border-radius:12px;" />`
      }
    </div>
  `,
    { wide: true, dark: true }
  );
}

export function openVideoLookbookModal() {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">FW26 Atelier Campaign Reel</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close" style="color:#fff;">${icons.close}</button>
    </div>
    <div class="modal-body" style="text-align:center;">
      <div style="position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:#0a0a0a;display:flex;align-items:center;justify-content:center;">
        <img id="reel-frame" src="/images/editorial/lookbook-1.webp" alt="Campaign reel frame" style="width:100%;height:100%;object-fit:cover;opacity:0.78;transition:opacity 0.5s ease;" />
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,0.35);">
          <span class="micro-label" style="margin-bottom:8px;">NOW PLAYING — MONOCHROME STUDY 01</span>
          <h3 class="display-md">Nothing Is Set In <span class="editorial-italic">Style</span></h3>
        </div>
      </div>
      <div style="margin-top:16px;display:flex;justify-content:center;gap:12px;">
        <a href="/lookbook" class="btn btn-white js-close-modal">Explore Full Lookbook</a>
      </div>
    </div>
  `,
    {
      wide: true,
      dark: true,
      onMount: (root) => {
        let idx = 1;
        const img = root.querySelector('#reel-frame');
        const timer = setInterval(() => {
          if (!document.body.contains(img)) return clearInterval(timer);
          idx = (idx % 6) + 1;
          img.src = `/images/editorial/lookbook-${idx}.webp`;
        }, 1800);
      },
    }
  );
}

export function openShareModal(title = 'FAUNA Piece') {
  const url = window.location.href;
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Share Piece</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <p style="margin-bottom:12px;font-size:14px;">Copy the direct link to <strong>${title}</strong>:</p>
      <div style="display:flex;gap:10px;">
        <input class="input" id="share-url-input" value="${url}" readonly />
        <button type="button" class="btn btn-black" id="copy-share-btn">Copy Link</button>
      </div>
    </div>
  `,
    {
      onMount: (root) => {
        root.querySelector('#copy-share-btn').addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(url);
          } catch {
            root.querySelector('#share-url-input').select();
          }
          showToast('Link copied to clipboard.', 'success');
          closeModal();
        });
      },
    }
  );
}

export function openFollowUsModal() {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Follow FAUNA</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <p class="muted" style="margin-bottom:18px;">Explore our monochrome editorial feeds, runway archives, and private trunk show dispatches — all curated directly inside the atelier.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;">
        <a href="/lookbook" class="card-box js-close-modal" style="background:var(--off-white);color:var(--black);border:var(--border-light);">
          <div class="micro-label muted">Instagram Archive</div>
          <div style="margin-top:6px;font-weight:600;">FW26 Lookbook →</div>
        </a>
        <a href="/blog" class="card-box js-close-modal" style="background:var(--off-white);color:var(--black);border:var(--border-light);">
          <div class="micro-label muted">Editorial Journal</div>
          <div style="margin-top:6px;font-weight:600;">Atelier Notes →</div>
        </a>
        <a href="/collections" class="card-box js-close-modal" style="background:var(--off-white);color:var(--black);border:var(--border-light);">
          <div class="micro-label muted">Runway Cinema</div>
          <div style="margin-top:6px;font-weight:600;">Collections →</div>
        </a>
      </div>
    </div>
  `
  );
}

export function openAuthModal() {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Atelier Client Access</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <form id="modal-login-form">
        <div class="field">
          <label for="m-phone">Mobile Number (10-digit for OTP)</label>
          <input id="m-phone" class="input" type="tel" maxlength="10" value="9876543210" required />
        </div>
        <div class="field" id="m-otp-wrap" hidden>
          <label for="m-otp">Enter 4-Digit OTP</label>
          <input id="m-otp" class="input" type="text" maxlength="4" placeholder="1234" />
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-black" id="m-auth-submit">Send OTP</button>
          <a href="/signup" class="btn btn-outline js-close-modal">Create Account</a>
        </div>
      </form>
    </div>
  `,
    {
      onMount: (root) => {
        let generatedOtp = null;
        root.querySelector('#modal-login-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const phone = root.querySelector('#m-phone').value.trim();
          if (!generatedOtp) {
            const res = await api.sendOtp(phone);
            if (!res.ok) return showToast(res.message, 'error');
            generatedOtp = res.otp;
            showToast(res.message, 'success', 6000);
            root.querySelector('#m-otp-wrap').hidden = false;
            root.querySelector('#m-auth-submit').textContent = 'Verify & Sign In';
          } else {
            const entered = root.querySelector('#m-otp').value.trim();
            if (entered !== generatedOtp) return showToast('Incorrect OTP. Check the toast above.', 'error');
            const existing = getState().users.find((u) => u.phone === phone) || getState().users[0];
            setState({ user: { ...existing, phone } });
            showToast(`Signed in as ${existing.name}`, 'success');
            closeModal();
          }
        });
      },
    }
  );
}

export function openWriteReviewModal(productSlug, onSaved) {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Write a Verified Review</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <form id="write-review-form">
        <div class="field">
          <label for="rev-author">Your Name</label>
          <input id="rev-author" class="input" required value="${getState().user?.name || ''}" />
        </div>
        <div class="field">
          <label for="rev-rating">Rating</label>
          <select id="rev-rating" class="select">
            <option value="5">5 — Exceptional</option>
            <option value="4">4 — Refined</option>
            <option value="3">3 — Satisfactory</option>
            <option value="2">2 — Below Standard</option>
            <option value="1">1 — Poor</option>
          </select>
        </div>
        <div class="field">
          <label for="rev-title">Headline</label>
          <input id="rev-title" class="input" required placeholder="Summary of fit & craftsmanship" />
        </div>
        <div class="field">
          <label for="rev-comment">Review</label>
          <textarea id="rev-comment" class="textarea" rows="3" required placeholder="Share fabric, sizing, and delivery experience"></textarea>
        </div>
        <div class="field">
          <label for="rev-photo">Upload Photo (Optional)</label>
          <input id="rev-photo" type="file" accept="image/*" />
        </div>
        <button type="submit" class="btn btn-black">Publish Review</button>
      </form>
    </div>
  `,
    {
      onMount: (root) => {
        let photoData = null;
        root.querySelector('#rev-photo').addEventListener('change', (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            photoData = reader.result;
          };
          reader.readAsDataURL(file);
        });
        root.querySelector('#write-review-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          await api.addReview({
            productSlug,
            author: root.querySelector('#rev-author').value.trim(),
            city: getState().user?.addresses?.[0]?.city || 'India',
            rating: Number(root.querySelector('#rev-rating').value),
            title: root.querySelector('#rev-title').value.trim(),
            comment: root.querySelector('#rev-comment').value.trim(),
            photo: photoData || undefined,
          });
          showToast('Thank you. Your review has been published.', 'success');
          closeModal();
          if (typeof onSaved === 'function') onSaved();
        });
      },
    }
  );
}

export function openAddressModal(existingAddress, onSave) {
  const a = existingAddress || {};
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">${a.id ? 'Edit Address' : 'Add Delivery Address'}</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <form id="address-modal-form">
        <div class="field"><label>Label</label><input class="input" name="label" value="${a.label || 'Home'}" required /></div>
        <div class="field"><label>Full Name</label><input class="input" name="fullName" value="${a.fullName || ''}" required /></div>
        <div class="field"><label>10-Digit Phone</label><input class="input" name="phone" maxlength="10" value="${a.phone || ''}" required /></div>
        <div class="field"><label>Address Line</label><input class="input" name="line1" value="${a.line1 || ''}" required /></div>
        <div class="form-grid-3">
          <div class="field"><label>City</label><input class="input" name="city" value="${a.city || ''}" required /></div>
          <div class="field"><label>State</label><input class="input" name="state" value="${a.state || ''}" required /></div>
          <div class="field"><label>Pincode</label><input class="input" name="pincode" maxlength="6" value="${a.pincode || ''}" required /></div>
        </div>
        <button type="submit" class="btn btn-black">Save Address</button>
      </form>
    </div>
  `,
    {
      onMount: (root) => {
        root.querySelector('#address-modal-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const addr = {
            id: a.id || `addr-${Date.now()}`,
            label: fd.get('label'),
            fullName: fd.get('fullName'),
            phone: fd.get('phone'),
            line1: fd.get('line1'),
            city: fd.get('city'),
            state: fd.get('state'),
            pincode: fd.get('pincode'),
            isDefault: a.isDefault || false,
          };
          if (typeof onSave === 'function') onSave(addr);
          closeModal();
        });
      },
    }
  );
}

export function openDemoPaymentModal({ method, amount, onSuccess, onFailure }) {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">FAUNA PAY — Demo ${method} Gateway</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close" style="color:#fff;">${icons.close}</button>
    </div>
    <div class="modal-body">
      <p class="muted" style="margin-bottom:12px;">Built-in secure demo payment simulator (zero external redirect).</p>
      <div style="padding:18px;border:1px solid rgba(255,255,255,0.2);border-radius:14px;margin-bottom:18px;">
        <div class="micro-label muted">Payable Amount</div>
        <div class="display-md" style="margin-top:4px;">${formatRs(amount)}</div>
        <div style="font-size:12px;color:#aaa;margin-top:6px;">Channel: ${method}</div>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button type="button" class="btn btn-white" id="demo-pay-ok">Authorize & Succeed</button>
        <button type="button" class="btn btn-outline-white" id="demo-pay-fail">Simulate Decline</button>
      </div>
      <div id="demo-pay-error" style="margin-top:14px;color:#ff8a80;font-size:13px;" hidden></div>
    </div>
  `,
    {
      dark: true,
      onMount: (root) => {
        root.querySelector('#demo-pay-ok').addEventListener('click', () => {
          closeModal();
          onSuccess?.();
        });
        root.querySelector('#demo-pay-fail').addEventListener('click', () => {
          const err = root.querySelector('#demo-pay-error');
          err.hidden = false;
          err.textContent = 'Transaction declined by demo bank server. Click "Authorize & Succeed" to retry or close to switch to COD.';
          onFailure?.();
        });
      },
    }
  );
}

export function openCodOtpModal({ phone, amountDue, partialAdvance, onVerified }) {
  let demoOtp = null;
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">COD Phone OTP Verification</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <p style="margin-bottom:12px;font-size:14px;">To prevent fake orders, verify <strong>+91 ${phone}</strong> before confirming your Cash on Delivery order.</p>
      <div class="card-box" style="background:var(--off-white);margin-bottom:16px;font-size:13px;">
        ${partialAdvance > 0 ? `<div>Partial Advance Now: <strong>${formatRs(partialAdvance)}</strong></div>` : ''}
        <div>Payable on Delivery: <strong>${formatRs(amountDue)}</strong></div>
        <div class="muted" style="margin-top:4px;">Simulated SMS/WhatsApp dispatch confirms immediately.</div>
      </div>
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;">
        <button type="button" class="btn btn-outline btn-sm" id="cod-send-otp-btn">Send Demo OTP</button>
        <span id="cod-otp-hint" class="micro-label status-success"></span>
      </div>
      <form id="cod-otp-verify-form">
        <div class="field">
          <label for="cod-otp-field">4-Digit Verification Code</label>
          <input id="cod-otp-field" class="input" maxlength="4" placeholder="Enter 4-digit OTP" required />
        </div>
        <button type="submit" class="btn btn-black">Confirm COD Order</button>
      </form>
    </div>
  `,
    {
      onMount: (root) => {
        const triggerOtp = async () => {
          const res = await api.sendOtp(phone);
          if (!res.ok) return showToast(res.message, 'error');
          demoOtp = res.otp;
          root.querySelector('#cod-otp-hint').textContent = `Demo OTP: ${demoOtp}`;
          showToast(res.message, 'success', 6500);
        };
        triggerOtp();
        root.querySelector('#cod-send-otp-btn').addEventListener('click', triggerOtp);
        root.querySelector('#cod-otp-verify-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const val = root.querySelector('#cod-otp-field').value.trim();
          if (val !== demoOtp) {
            return showToast('Invalid OTP. Please enter the 4-digit code shown.', 'error');
          }
          closeModal();
          onVerified?.();
        });
      },
    }
  );
}

export function openConfirmModal({ title, message, confirmLabel = 'Confirm', onConfirm }) {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">${title}</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <p style="margin-bottom:20px;">${message}</p>
      <div style="display:flex;gap:10px;justify-content:flex-end;">
        <button type="button" class="btn btn-outline js-close-modal">Cancel</button>
        <button type="button" class="btn btn-black" id="confirm-ok-btn">${confirmLabel}</button>
      </div>
    </div>
  `,
    {
      onMount: (root) => {
        root.querySelector('#confirm-ok-btn').addEventListener('click', () => {
          closeModal();
          onConfirm?.();
        });
      },
    }
  );
}

export function openBackInStockModal(productName) {
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Back in Stock Notification</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <form id="bis-form">
        <p style="margin-bottom:14px;font-size:14px;">Receive an in-site atelier alert when <strong>${productName}</strong> restocks.</p>
        <div class="field"><label>Email or Phone</label><input class="input" required placeholder="you@domain.com" /></div>
        <button type="submit" class="btn btn-black">Notify Me</button>
      </form>
    </div>
  `,
    {
      onMount: (root) => {
        root.querySelector('#bis-form').addEventListener('submit', (e) => {
          e.preventDefault();
          api.pushNotification('Restock Alert Saved', `You will be notified when ${productName} returns.`, 'INFO');
          showToast('Restock alert saved!', 'success');
          closeModal();
        });
      },
    }
  );
}

export function openNewsletterPopupOnce() {
  if (getState().promoPopupShown) return;
  setState({ promoPopupShown: true });
  mountModal(
    `
    <div class="modal-header">
      <span class="micro-label">Private FAUNA Dispatch</span>
      <button type="button" class="icon-btn js-close-modal" aria-label="Close">${icons.close}</button>
    </div>
    <div class="modal-body">
      <h2 class="display-md" style="margin-bottom:10px;">Receive 10% Off Your First Order</h2>
      <p class="muted" style="margin-bottom:18px;">Use code <strong>FAUNA10</strong> or join our archive list for early access to monochrome drops.</p>
      <form id="nl-popup-form">
        <div class="field">
          <input class="input-underline" style="border-bottom-color:rgba(0,0,0,0.3);color:var(--black);" type="email" required placeholder="Enter your email address" />
        </div>
        <button type="submit" class="btn btn-black">Join Archive</button>
      </form>
    </div>
  `,
    {
      onMount: (root) => {
        root.querySelector('#nl-popup-form').addEventListener('submit', (e) => {
          e.preventDefault();
          setState({ newsletterSubscribed: true });
          showToast('Subscribed! Code FAUNA10 unlocked.', 'success');
          closeModal();
        });
      },
    }
  );
}
