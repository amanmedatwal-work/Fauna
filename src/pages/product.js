import gsap from 'gsap';
import { getState, setState, formatRs } from '../store.js';
import { api } from '../api.js';
import { renderProductCard, bindProductCardEvents, addToCart, toggleWishlist } from '../components/product-card.js';
import {
  openQuickViewModal,
  openSizeGuideModal,
  openImageLightbox,
  openWriteReviewModal,
  openShareModal,
  openBackInStockModal,
} from '../components/modals.js';
import { animateHeartBounce, animateCountUp, isReducedMotion } from '../animations/gsap-core.js';
import { icons } from '../components/icons.js';

export async function render(container, ctx) {
  const product = await api.getProductBySlug(ctx.params.slug);
  if (!product) {
    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="text-align:center;padding:80px 0;">
          <h1 class="display-lg" style="margin-bottom:12px;">Piece Not Found</h1>
          <p class="muted" style="margin-bottom:24px;">This archival item may have moved.</p>
          <a href="/shop" class="btn btn-black">Return to Shop</a>
        </div>
      </div>
    `;
    return;
  }

  // Record recently viewed
  document.title = `${product.name} | FAUNA`;
  const s = getState();
  const nextRecent = [product.id, ...s.recentlyViewed.filter((id) => id !== product.id)].slice(0, 6);
  setState({ recentlyViewed: nextRecent });

  let selectedSize = product.sizes[0];
  let selectedColor = product.colors[0];
  let qty = 1;
  let activeImg = product.images[0];

  const reviews = getState().reviews.filter((r) => r.productSlug === product.slug);
  const related = getState().products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const recentProducts = getState().products.filter((p) => nextRecent.includes(p.id) && p.id !== product.id).slice(0, 4);
  const wished = getState().wishlist.includes(product.id);

  container.innerHTML = `
    <div class="page-top-pad section">
      <div class="container">
        <div style="margin-bottom:20px;font-size:12px;" class="muted">
          <a href="/">Home</a> / <a href="/category/${product.category}" style="text-transform:capitalize;">${product.category}</a> / <span>${product.name}</span>
        </div>

        <div class="pdp-grid">
          <div class="pdp-gallery">
            <div class="pdp-main-img" id="pdp-main-img">
              <img src="${activeImg}" alt="${product.name}" id="pdp-zoom-src" />
            </div>
            <div class="pdp-thumbs">
              ${product.images
                .map(
                  (img, i) => `
                <button type="button" class="pdp-thumb ${i === 0 ? 'is-active' : ''}" data-src="${img}">
                  <img src="${img}" alt="${product.name} view ${i + 1}" />
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="pdp-sticky-info">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;">
              <span class="micro-label muted">${product.brand}</span>
              <button type="button" class="btn btn-ghost btn-sm" id="pdp-share">${icons.share} Share</button>
            </div>

            <h1 class="display-md" style="margin-bottom:10px;">${product.name}</h1>

            <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;flex-wrap:wrap;">
              <div class="price-row" style="font-size:22px;">
                <span id="pdp-price-num">${formatRs(product.price)}</span>
                ${product.oldPrice ? `<span class="price-old">${formatRs(product.oldPrice)}</span>` : ''}
              </div>
              <span class="cod-micro-badge">${product.codEligible ? 'Cash on Delivery Available' : 'Prepaid Only'}</span>
              <span class="micro-label ${product.stock > 0 ? 'status-success' : 'status-error'}">
                ${product.stock > 5 ? `In Stock (${product.stock} ready)` : product.stock > 0 ? `Low Stock (${product.stock} left)` : 'Out of Stock'}
              </span>
              <span style="font-size:13px;display:inline-flex;align-items:center;gap:4px;" id="pdp-stars">
                ${Array.from({ length: 5 }, (_, i) => `<span class="js-pdp-star" style="opacity:${i < Math.round(product.rating) ? 1 : 0.25};">★</span>`).join('')}
                <span>${product.rating} (${product.reviewCount})</span>
              </span>
            </div>

            <p style="color:var(--charcoal);margin-bottom:20px;">${product.description}</p>

            <div class="field">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label>Size</label>
                <button type="button" id="pdp-size-guide" style="font-size:11px;text-decoration:underline;letter-spacing:0.1em;text-transform:uppercase;">Size Guide</button>
              </div>
              <div class="chip-group" id="pdp-sizes">
                ${product.sizes.map((sz, i) => `<button type="button" class="chip ${i === 0 ? 'is-selected' : ''}" data-size="${sz}">${sz}</button>`).join('')}
              </div>
            </div>

            <div class="field">
              <label>Color</label>
              <div class="chip-group" id="pdp-colors">
                ${product.colors.map((c, i) => `<button type="button" class="chip ${i === 0 ? 'is-selected' : ''}" data-color="${c}">${c}</button>`).join('')}
              </div>
            </div>

            <div style="display:flex;gap:12px;align-items:center;margin:20px 0;flex-wrap:wrap;">
              <div style="display:inline-flex;align-items:center;border:var(--border-light);border-radius:999px;height:46px;">
                <button type="button" id="pdp-qty-dec" style="padding:0 16px;">-</button>
                <span id="pdp-qty-val" style="min-width:24px;text-align:center;font-weight:600;">1</span>
                <button type="button" id="pdp-qty-inc" style="padding:0 16px;">+</button>
              </div>
              ${
                product.stock > 0
                  ? `<button type="button" class="btn btn-black" id="pdp-add" style="flex:1;">Add to Cart</button>
                     <button type="button" class="btn btn-outline" id="pdp-buy-now">Buy Now</button>`
                  : `<button type="button" class="btn btn-black" id="pdp-notify" style="flex:1;">Notify When Back in Stock</button>`
              }
              <button type="button" class="card-circle-btn ${wished ? 'is-active' : ''}" id="pdp-wish" aria-label="Toggle wishlist">
                ${icons.heart(wished)}
              </button>
            </div>

            <!-- Pincode & COD Checker -->
            <div class="card-box" style="background:var(--off-white);margin-bottom:24px;">
              <div class="micro-label" style="margin-bottom:8px;">Delivery & COD Availability</div>
              <form id="pdp-pin-form" style="display:flex;gap:8px;">
                <input id="pdp-pin-input" class="input" maxlength="6" value="${s.lastPincode || '400001'}" placeholder="Enter 6-digit pincode" />
                <button type="submit" class="btn btn-black btn-sm">Check</button>
              </form>
              <div id="pdp-pin-result" style="margin-top:10px;font-size:13px;"></div>
            </div>

            <!-- Accordions -->
            <div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Description <span>+</span></button>
                <div class="accordion-panel">
                  <p style="font-size:14px;line-height:1.7;">${product.description}</p>
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Details &amp; Fit <span>+</span></button>
                <div class="accordion-panel" hidden>
                  <ul style="list-style:disc;padding-left:18px;display:flex;flex-direction:column;gap:4px;margin-bottom:10px;">
                    ${product.details.map((d) => `<li>${d}</li>`).join('')}
                  </ul>
                  <p class="muted" style="font-size:13px;">Relaxed architectural cut. True to standard sizing — consult the <a href="/size-guide" style="text-decoration:underline;color:#000;">Size Guide</a> or <a href="/care-guide" style="text-decoration:underline;color:#000;">Care Guide</a>.</p>
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Shipping, Returns &amp; COD <span>+</span></button>
                <div class="accordion-panel" hidden>
                  Free express shipping above Rs 2,500. COD eligible on orders Rs 299–5,000 (Rs 49 fee waived above Rs 3,999). Pay online via UPI/Card to save Rs 40 instantly. 14-day easy returns to UPI or original source. See full <a href="/cod-policy" style="text-decoration:underline;color:#000;">COD Policy</a> &amp; <a href="/returns-policy" style="text-decoration:underline;color:#000;">Returns Policy</a>.
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Client Reviews (${reviews.length}) <span>+</span></button>
                <div class="accordion-panel" id="pdp-reviews-panel">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
                    <span class="micro-label muted">House Rating: ${product.rating} ★ (${product.reviewCount} verified)</span>
                    <button type="button" class="btn btn-outline btn-sm" id="pdp-write-review">Write a Review</button>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:12px;">
                    ${
                      reviews.length === 0
                        ? `<p class="muted">No reviews yet. Be the first patron to review this piece.</p>`
                        : reviews
                            .map(
                              (r) => `
                          <div style="border-bottom:var(--border-light);padding-bottom:10px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;">
                              <span><strong>${r.author}</strong> (${r.city}) ${r.verified ? '<span class="cod-micro-badge" style="margin-left:6px;">Verified Buyer</span>' : ''}</span>
                              <span>${'★'.repeat(r.rating)}</span>
                            </div>
                            <div style="font-weight:600;margin-top:4px;">${r.title}</div>
                            <p class="muted" style="font-size:13px;">${r.comment}</p>
                            ${r.photo ? `<img src="${r.photo}" alt="Customer review" style="width:72px;height:72px;object-fit:cover;border-radius:8px;margin-top:6px;" />` : ''}
                          </div>
                        `
                            )
                            .join('')
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${
          related.length
            ? `<div style="margin-top:88px;">
                <h2 class="display-md" style="margin-bottom:24px;">Complete the Look</h2>
                <div class="products-grid cols-4 js-rel-grid">${related.map((p) => renderProductCard(p)).join('')}</div>
               </div>`
            : ''
        }

        ${
          recentProducts.length
            ? `<div style="margin-top:64px;">
                <h2 class="display-md" style="margin-bottom:24px;">Recently Viewed</h2>
                <div class="products-grid cols-4 js-rec-grid">${recentProducts.map((p) => renderProductCard(p)).join('')}</div>
               </div>`
            : ''
        }
      </div>
    </div>
  `;

  // Bind gallery (GSAP autoAlpha crossfade + quickTo zoom on hover)
  const mainBox = container.querySelector('#pdp-main-img');
  const zoomImg = container.querySelector('#pdp-zoom-src');
  const reduced = isReducedMotion();

  mainBox?.addEventListener('click', () => openImageLightbox(activeImg, product.name));
  if (mainBox && zoomImg && !reduced && window.matchMedia('(hover: hover)').matches) {
    const qX = gsap.quickTo(zoomImg, 'xPercent', { duration: 0.35, ease: 'power3.out' });
    const qY = gsap.quickTo(zoomImg, 'yPercent', { duration: 0.35, ease: 'power3.out' });
    mainBox.addEventListener('mouseenter', () => {
      gsap.to(zoomImg, { scale: 1.38, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
    });
    mainBox.addEventListener('mousemove', (e) => {
      const r = mainBox.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width - 0.5) * -28;
      const py = ((e.clientY - r.top) / r.height - 0.5) * -28;
      qX(px);
      qY(py);
    });
    mainBox.addEventListener('mouseleave', () => {
      gsap.to(zoomImg, { scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      qX(0);
      qY(0);
    });
  }

  container.querySelectorAll('.pdp-thumb').forEach((b) =>
    b.addEventListener('click', () => {
      if (activeImg === b.dataset.src) return;
      activeImg = b.dataset.src;
      container.querySelectorAll('.pdp-thumb').forEach((x) => x.classList.toggle('is-active', x === b));
      if (reduced) {
        zoomImg.src = activeImg;
      } else {
        gsap.to(zoomImg, {
          autoAlpha: 0.25,
          duration: 0.16,
          onComplete: () => {
            zoomImg.src = activeImg;
            gsap.to(zoomImg, { autoAlpha: 1, duration: 0.28, ease: 'power2.out' });
          },
        });
      }
    })
  );

  // Variants
  container.querySelectorAll('#pdp-sizes .chip').forEach((b) =>
    b.addEventListener('click', () => {
      selectedSize = b.dataset.size;
      container.querySelectorAll('#pdp-sizes .chip').forEach((x) => x.classList.toggle('is-selected', x === b));
    })
  );
  container.querySelectorAll('#pdp-colors .chip').forEach((b) =>
    b.addEventListener('click', () => {
      selectedColor = b.dataset.color;
      container.querySelectorAll('#pdp-colors .chip').forEach((x) => x.classList.toggle('is-selected', x === b));
    })
  );

  // Qty
  container.querySelector('#pdp-qty-inc')?.addEventListener('click', () => {
    qty = Math.min(product.stock || 10, qty + 1);
    container.querySelector('#pdp-qty-val').textContent = String(qty);
  });
  container.querySelector('#pdp-qty-dec')?.addEventListener('click', () => {
    qty = Math.max(1, qty - 1);
    container.querySelector('#pdp-qty-val').textContent = String(qty);
  });

  // Actions
  container.querySelector('#pdp-add')?.addEventListener('click', () => addToCart(product, { size: selectedSize, color: selectedColor, qty }));
  container.querySelector('#pdp-buy-now')?.addEventListener('click', () => {
    addToCart(product, { size: selectedSize, color: selectedColor, qty });
    ctx.navigate('/checkout');
  });
  container.querySelector('#pdp-notify')?.addEventListener('click', () => openBackInStockModal(product.name));
  container.querySelector('#pdp-wish')?.addEventListener('click', (e) => {
    toggleWishlist(product.id);
    const nowWished = getState().wishlist.includes(product.id);
    e.currentTarget.classList.toggle('is-active', nowWished);
    e.currentTarget.innerHTML = icons.heart(nowWished);
    animateHeartBounce(e.currentTarget);
  });
  container.querySelector('#pdp-size-guide')?.addEventListener('click', () => openSizeGuideModal(product));
  container.querySelector('#pdp-share')?.addEventListener('click', () => openShareModal(product.name));

  // Pincode checker
  const checkPin = async (pin) => {
    const res = await api.checkPincode(pin);
    const el = container.querySelector('#pdp-pin-result');
    if (!res.serviceable) {
      el.innerHTML = `<span class="status-error">${res.message}</span>`;
    } else if (!product.codEligible) {
      el.innerHTML = `<span class="status-error">COD not available for this archival item (Prepaid Only). Express delivery in ${res.etaDays} days.</span>`;
    } else {
      el.innerHTML = `<span class="${res.codAvailable ? 'status-success' : 'status-error'}">${res.message}</span>`;
    }
  };
  checkPin(s.lastPincode || '400001');
  container.querySelector('#pdp-pin-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    checkPin(container.querySelector('#pdp-pin-input').value);
  });

  // Accordions
  container.querySelectorAll('.js-acc-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      panel.hidden = !panel.hidden;
    })
  );

  // Reviews
  container.querySelector('#pdp-write-review')?.addEventListener('click', () => {
    openWriteReviewModal(product.slug, () => render(container, ctx));
  });

  const gsapCtx = gsap.context(() => {
    animateCountUp(container.querySelector('#pdp-price-num'), product.price, { prefix: 'Rs ', duration: 0.65 });
    if (!reduced) {
      gsap.from(container.querySelectorAll('.js-pdp-star'), {
        scale: 0,
        autoAlpha: 0,
        stagger: 0.06,
        duration: 0.35,
        ease: 'back.out(1.7)',
      });
    }
    bindProductCardEvents(container, { onQuickView: openQuickViewModal });
  }, container);

  return () => gsapCtx.revert();
}