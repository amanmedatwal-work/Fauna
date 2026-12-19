import gsap from 'gsap';
import { getState, setState, formatRs } from '../store.js';
import { api } from '../api.js';
import { openCouponsModal } from '../components/modals.js';
import { renderProductCard, bindProductCardEvents, addToCart } from '../components/product-card.js';
import { openQuickViewModal } from '../components/modals.js';
import { showToast } from '../components/toast.js';

export async function render(container, ctx) {
  if (ctx.path === '/wishlist') {
    const renderWish = () => {
      const s = getState();
      const items = s.products.filter((p) => s.wishlist.includes(p.id));
      container.innerHTML = `
        <div class="page-top-pad section">
          <div class="container">
            <div class="section-header">
              <div>
                <span class="micro-label muted">Saved Pieces</span>
                <h1 class="display-lg">Wishlist (${items.length})</h1>
              </div>
              <a href="/shop" class="btn btn-outline">Continue Shopping</a>
            </div>
            ${items.length === 0
          ? `<div class="card-box" style="text-align:center;padding:64px 24px;">
                    <p class="muted" style="margin-bottom:16px;">Your wishlist is empty.</p>
                    <a href="/shop" class="btn btn-black">Explore Pieces</a>
                   </div>`
          : `<div class="products-grid cols-4" id="wish-grid">${items.map((p) => renderProductCard(p)).join('')}</div>`
        }
          </div>
        </div>
      `;
      bindProductCardEvents(container, { onQuickView: openQuickViewModal });
    };
    renderWish();
    return;
  }

  // CART PAGE
  const renderCart = () => {
    const s = getState();
    const totals = api.calculateTotals({
      cart: s.cart,
      coupon: s.activeCoupon,
      paymentMethod: 'COD',
    });
    const freeGoal = 2500;
    const pct = Math.min(100, Math.round((totals.subtotal / freeGoal) * 100));
    const rem = Math.max(0, freeGoal - totals.subtotal);

    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="micro-label muted">Shopping Bag</span>
              <h1 class="display-lg">Your Bag (${s.cart.reduce((a, b) => a + b.qty, 0)})</h1>
            </div>
            <a href="/shop" class="btn btn-outline">Continue Shopping</a>
          </div>

          <a href="/cod-policy" class="card-box" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;padding:12px 18px;background:var(--off-white);font-size:12px;">
            <span><strong>Free Shipping above Rs 999</strong> • 7-Day Easy Returns • OTP-Verified Cash on Delivery • 24/7 Support</span>
            <span class="micro-label">COD Policy →</span>
          </a>

          ${s.cart.length === 0
        ? `<div class="card-box" style="text-align:center;padding:64px 24px;">
                  <h2 class="display-md" style="margin-bottom:10px;">Your Bag is Empty</h2>
                  <p class="muted" style="margin-bottom:20px;">Add monochrome tailoring or accessories to proceed to checkout.</p>
                  <a href="/shop" class="btn btn-black">Browse Catalog</a>
                 </div>`
        : `<div class="checkout-grid">
                  <div>
                    <div class="card-box" style="margin-bottom:16px;background:var(--off-white);">
                      <div style="font-size:13px;margin-bottom:8px;">
                        ${rem > 0 ? `Add <strong>${formatRs(rem)}</strong> more for <strong>Free Express Shipping</strong>` : '<strong>Free Express Shipping Unlocked!</strong>'}
                      </div>
                      <div style="height:5px;background:var(--light-grey);border-radius:99px;overflow:hidden;">
                        <div style="height:100%;width:${pct}%;background:var(--black);"></div>
                      </div>
                    </div>

                    <div style="display:flex;flex-direction:column;gap:14px;">
                      ${s.cart
          .map(
            (item, idx) => `
                        <div class="card-box js-cart-row" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;overflow:hidden;">
                          <img src="${item.image}" alt="${item.name}" style="width:96px;height:124px;object-fit:cover;border-radius:12px;" />
                          <div style="flex:1;min-width:min(180px, 100%);">
                            <a href="/product/${item.slug}" style="font-weight:700;font-size:16px;">${item.name}</a>
                            <div class="muted" style="font-size:13px;margin:4px 0;">Size: ${item.size} • Color: ${item.color}</div>
                            <span class="cod-micro-badge">COD Available</span>
                            <div style="display:flex;gap:12px;margin-top:12px;align-items:center;flex-wrap:wrap;">
                              <div style="display:inline-flex;align-items:center;border:var(--border-light);border-radius:999px;">
                                <button type="button" class="js-c-dec" data-idx="${idx}" style="padding:4px 12px;">-</button>
                                <span style="min-width:20px;text-align:center;font-size:13px;">${item.qty}</span>
                                <button type="button" class="js-c-inc" data-idx="${idx}" style="padding:4px 12px;">+</button>
                              </div>
                              <button type="button" class="js-c-save muted" data-idx="${idx}" style="font-size:12px;text-decoration:underline;">Save for later</button>
                              <button type="button" class="js-c-rem status-error" data-idx="${idx}" style="font-size:12px;text-decoration:underline;">Remove</button>
                            </div>
                          </div>
                          <div style="font-weight:700;font-size:16px;">${formatRs(item.price * item.qty)}</div>
                        </div>
                      `
          )
          .join('')}
                    </div>
                  </div>

                  <div class="card-box" style="position:sticky;top:96px;">
                    <div class="micro-label" style="margin-bottom:14px;">Order Summary</div>
                    <form id="cart-coupon-form" style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
                      <input id="cart-coupon-input" class="input" style="flex:1 1 120px;min-width:0;" placeholder="Coupon (e.g. FAUNA10)" value="${s.activeCoupon?.code || ''}" />
                      <button type="submit" class="btn btn-black btn-sm">Apply</button>
                    </form>
                    <button type="button" id="cart-browse-coupons" style="font-size:12px;text-decoration:underline;margin-bottom:16px;">View available offers</button>

                    <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;border-top:var(--border-light);padding-top:14px;">
                      <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${formatRs(totals.subtotal)}</span></div>
                      ${totals.discount > 0 ? `<div style="display:flex;justify-content:space-between;" class="status-success"><span>Coupon (${s.activeCoupon.code})</span><span>-${formatRs(totals.discount)}</span></div>` : ''}
                      <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${totals.shipping === 0 ? 'Free' : formatRs(totals.shipping)}</span></div>
                      <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;border-top:var(--border-light);padding-top:10px;">
                        <span>Estimated Total</span>
                        <span>${formatRs(totals.subtotal - totals.discount + totals.shipping)}</span>
                      </div>
                    </div>

                    <div class="card-box" style="background:var(--off-white);margin:14px 0;padding:12px;font-size:12px;">
                      <strong>Cash on Delivery Available</strong> — Verify pincode & save Rs 40 with online payment at checkout.
                    </div>

                    <a href="/checkout" class="btn btn-black" style="width:100%;">Proceed to Checkout →</a>
                  </div>
                </div>`
      }

          ${s.savedForLater.length > 0
        ? `<div style="margin-top:64px;">
                  <h2 class="display-md" style="margin-bottom:18px;">Saved for Later (${s.savedForLater.length})</h2>
                  <div class="products-grid cols-4">
                    ${s.savedForLater
          .map(
            (item, idx) => `
                      <div class="card-box">
                        <img src="${item.image}" alt="${item.name}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;margin-bottom:10px;" />
                        <div style="font-weight:600;">${item.name}</div>
                        <div class="muted" style="font-size:13px;margin:4px 0;">${formatRs(item.price)}</div>
                        <button type="button" class="btn btn-black btn-sm js-move-to-bag" data-idx="${idx}" style="margin-top:8px;">Move to Bag</button>
                      </div>
                    `
          )
          .join('')}
                  </div>
                 </div>`
        : ''
      }
        </div>
      </div>
    `;

    container.querySelectorAll('.js-c-inc').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        setState({ cart: getState().cart.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x)) });
        renderCart();
      })
    );
    container.querySelectorAll('.js-c-dec').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        const cur = getState().cart[idx];
        const next = cur.qty > 1 ? getState().cart.map((x, i) => (i === idx ? { ...x, qty: x.qty - 1 } : x)) : getState().cart.filter((_, i) => i !== idx);
        setState({ cart: next });
        renderCart();
      })
    );
    container.querySelectorAll('.js-c-rem').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        const row = b.closest('.js-cart-row');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (row && !reduced) {
          gsap.to(row, {
            height: 0,
            opacity: 0,
            paddingTop: 0,
            paddingBottom: 0,
            marginBottom: 0,
            borderWidth: 0,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => {
              setState({ cart: getState().cart.filter((_, i) => i !== idx) });
              renderCart();
            },
          });
        } else {
          setState({ cart: getState().cart.filter((_, i) => i !== idx) });
          renderCart();
        }
      })
    );
    container.querySelectorAll('.js-c-save').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        const item = getState().cart[idx];
        setState({
          cart: getState().cart.filter((_, i) => i !== idx),
          savedForLater: [item, ...getState().savedForLater],
        });
        showToast('Moved to Saved for Later.', 'info');
        renderCart();
      })
    );
    container.querySelectorAll('.js-move-to-bag').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        const item = getState().savedForLater[idx];
        const prod = getState().products.find((p) => p.id === item.productId);
        if (prod) addToCart(prod, { size: item.size, color: item.color, qty: item.qty });
        setState({ savedForLater: getState().savedForLater.filter((_, i) => i !== idx) });
        renderCart();
      })
    );
    container.querySelector('#cart-coupon-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = container.querySelector('#cart-coupon-input').value;
      const res = await api.validateCoupon(code, totals.subtotal);
      if (!res.ok) return showToast(res.message, 'error');
      setState({ activeCoupon: res.coupon });
      showToast(res.message, 'success');
      renderCart();
    });
    container.querySelector('#cart-browse-coupons')?.addEventListener('click', () =>
      openCouponsModal(async (code) => {
        const res = await api.validateCoupon(code, totals.subtotal);
        if (!res.ok) return showToast(res.message, 'error');
        setState({ activeCoupon: res.coupon });
        showToast(res.message, 'success');
        renderCart();
      })
    );
  };

  renderCart();
}
