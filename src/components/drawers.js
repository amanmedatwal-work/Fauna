import gsap from 'gsap';
import { getState, setState, formatRs } from '../store.js';
import { api } from '../api.js';
import { icons } from './icons.js';
import { showToast } from './toast.js';
import { addToCart } from './product-card.js';
import { navigate } from '../router.js';

function getDrawerRoot() {
  return document.getElementById('drawer-root');
}

export function closeDrawer() {
  const root = getDrawerRoot();
  if (!root || !root.firstElementChild) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const backdrop = root.querySelector('.overlay-backdrop');
  const panel = root.querySelector('.drawer-panel');
  if (reduced || !backdrop || !panel) {
    root.innerHTML = '';
    return;
  }
  const isLeft = panel.classList.contains('is-left');
  const tl = gsap.timeline({ onComplete: () => { root.innerHTML = ''; } });
  tl.to(panel, { x: isLeft ? '-100%' : '100%', duration: 0.28, ease: 'power3.in' });
  tl.to(backdrop, { autoAlpha: 0, duration: 0.22 }, '-=0.18');
}

function animateDrawerOpen(root, skipOpenAnim) {
  if (skipOpenAnim) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const backdrop = root.querySelector('.overlay-backdrop');
  const panel = root.querySelector('.drawer-panel');
  if (reduced || !backdrop || !panel) return;
  const isLeft = panel.classList.contains('is-left');
  gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' });
  gsap.fromTo(panel, { x: isLeft ? '-100%' : '100%' }, { x: '0%', duration: 0.36, ease: 'power3.out' });
}

export function openCartDrawer() {
  const root = getDrawerRoot();
  if (!root) return;

  let firstOpen = true;
  const render = () => {
    const s = getState();
    const subtotal = s.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const freeGoal = 2500;
    const pct = Math.min(100, Math.round((subtotal / freeGoal) * 100));
    const remaining = Math.max(0, freeGoal - subtotal);

    root.innerHTML = `
      <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Shopping Bag">
        <aside class="drawer-panel">
          <div class="drawer-header">
            <div>
              <span class="micro-label">Shopping Bag (${s.cart.reduce((a, b) => a + b.qty, 0)})</span>
            </div>
            <button type="button" class="icon-btn js-close-drawer" aria-label="Close bag">${icons.close}</button>
          </div>
          <div style="padding:14px 24px;border-bottom:var(--border-light);background:var(--off-white);">
            <div style="font-size:12px;margin-bottom:6px;">
              ${remaining > 0 ? `Add <strong>${formatRs(remaining)}</strong> more for <strong>Free Express Shipping</strong>` : '<strong>Unlocked: Free Express Shipping</strong>'}
            </div>
            <div style="height:4px;background:var(--light-grey);border-radius:99px;overflow:hidden;">
              <div style="height:100%;width:${pct}%;background:var(--black);transition:width 0.3s ease;"></div>
            </div>
          </div>
          <div class="drawer-body">
            ${s.cart.length === 0
        ? `<div style="text-align:center;padding:48px 16px;">
                     <p class="muted" style="margin-bottom:16px;">Your shopping bag is currently empty.</p>
                     <a href="/shop" class="btn btn-black js-close-drawer">Explore Collection</a>
                   </div>`
        : `<div style="display:flex;flex-direction:column;gap:16px;">
                    ${s.cart
          .map(
            (item, idx) => `
                      <div style="display:flex;gap:12px;padding-bottom:14px;border-bottom:var(--border-light);">
                        <img src="${item.image}" alt="${item.name}" style="width:74px;height:96px;object-fit:cover;border-radius:10px;border:var(--border-light);" />
                        <div style="flex:1;min-width:0;">
                          <a href="/product/${item.slug}" class="js-close-drawer" style="font-weight:600;font-size:14px;display:block;">${item.name}</a>
                          <div class="muted" style="font-size:12px;margin:3px 0;">${item.size} / ${item.color}</div>
                          <div style="font-weight:600;font-size:13px;">${formatRs(item.price * item.qty)}</div>
                          <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
                            <div style="display:inline-flex;align-items:center;border:var(--border-light);border-radius:999px;">
                              <button type="button" class="js-qty-dec" data-idx="${idx}" style="padding:2px 10px;">-</button>
                              <span style="font-size:12px;min-width:18px;text-align:center;">${item.qty}</span>
                              <button type="button" class="js-qty-inc" data-idx="${idx}" style="padding:2px 10px;">+</button>
                            </div>
                            <button type="button" class="js-remove-item muted" data-idx="${idx}" style="font-size:11px;text-decoration:underline;">Remove</button>
                          </div>
                        </div>
                      </div>
                    `
          )
          .join('')}
                  </div>`
      }
          </div>
          ${s.cart.length > 0
        ? `<div class="drawer-footer">
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:14px;">
                    <span>Subtotal</span>
                    <strong>${formatRs(subtotal)}</strong>
                  </div>
                  <p class="muted" style="font-size:12px;margin-bottom:14px;">COD & Online savings calculated at checkout.</p>
                  <div class="form-grid-2">
                    <a href="/cart" class="btn btn-outline js-close-drawer">View Bag</a>
                    <button type="button" class="btn btn-black" id="drawer-checkout-btn">Checkout</button>
                  </div>
                </div>`
        : ''
      }
        </aside>
      </div>
    `;

    animateDrawerOpen(root, !firstOpen);
    firstOpen = false;
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
    const backdrop = root.querySelector('.overlay-backdrop');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeDrawer();
    });
    root.querySelectorAll('.js-close-drawer').forEach((b) => b.addEventListener('click', closeDrawer));
    root.querySelectorAll('.js-qty-inc').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        const next = getState().cart.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x));
        setState({ cart: next });
        render();
      })
    );
    root.querySelectorAll('.js-qty-dec').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        const cur = getState().cart[idx];
        const next =
          cur.qty > 1
            ? getState().cart.map((x, i) => (i === idx ? { ...x, qty: x.qty - 1 } : x))
            : getState().cart.filter((_, i) => i !== idx);
        setState({ cart: next });
        render();
      })
    );
    root.querySelectorAll('.js-remove-item').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        setState({ cart: getState().cart.filter((_, i) => i !== idx) });
        render();
      })
    );
    root.querySelector('#drawer-checkout-btn')?.addEventListener('click', () => {
      closeDrawer();
      navigate('/checkout');
    });
  };

  render();
}

export function openWishlistDrawer() {
  const root = getDrawerRoot();
  if (!root) return;

  let firstOpen = true;
  const render = () => {
    const s = getState();
    const items = s.products.filter((p) => s.wishlist.includes(p.id));
    root.innerHTML = `
      <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Wishlist">
        <aside class="drawer-panel">
          <div class="drawer-header">
            <span class="micro-label">Saved Wishlist (${items.length})</span>
            <button type="button" class="icon-btn js-close-drawer" aria-label="Close wishlist">${icons.close}</button>
          </div>
          <div class="drawer-body">
            ${items.length === 0
        ? `<div style="text-align:center;padding:48px 16px;">
                    <p class="muted" style="margin-bottom:16px;">No pieces saved yet.</p>
                    <a href="/shop" class="btn btn-black js-close-drawer">Browse Pieces</a>
                   </div>`
        : `<div style="display:flex;flex-direction:column;gap:14px;">
                    ${items
          .map(
            (p) => `
                      <div style="display:flex;gap:12px;padding-bottom:12px;border-bottom:var(--border-light);">
                        <img src="${p.images[0]}" alt="${p.name}" style="width:68px;height:88px;object-fit:cover;border-radius:10px;" />
                        <div style="flex:1;">
                          <a href="/product/${p.slug}" class="js-close-drawer" style="font-weight:600;font-size:14px;">${p.name}</a>
                          <div style="font-size:13px;margin:4px 0;">${formatRs(p.price)}</div>
                          <div style="display:flex;gap:8px;margin-top:6px;">
                            <button type="button" class="btn btn-black btn-sm js-wish-move" data-id="${p.id}">Add to Bag</button>
                            <button type="button" class="btn btn-outline btn-sm js-wish-rem" data-id="${p.id}">Remove</button>
                          </div>
                        </div>
                      </div>
                    `
          )
          .join('')}
                   </div>`
      }
          </div>
          <div class="drawer-footer">
            <a href="/wishlist" class="btn btn-black js-close-drawer" style="width:100%;">Open Full Wishlist Page</a>
          </div>
        </aside>
      </div>
    `;
    animateDrawerOpen(root, !firstOpen);
    firstOpen = false;
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
    root.querySelector('.overlay-backdrop').addEventListener('click', (e) => {
      if (e.target.classList.contains('overlay-backdrop')) closeDrawer();
    });
    root.querySelectorAll('.js-close-drawer').forEach((b) => b.addEventListener('click', closeDrawer));
    root.querySelectorAll('.js-wish-move').forEach((b) =>
      b.addEventListener('click', () => {
        const prod = getState().products.find((p) => p.id === b.dataset.id);
        if (prod) addToCart(prod);
      })
    );
    root.querySelectorAll('.js-wish-rem').forEach((b) =>
      b.addEventListener('click', () => {
        setState({ wishlist: getState().wishlist.filter((id) => id !== b.dataset.id) });
        render();
      })
    );
  };
  render();
}
