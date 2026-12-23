import { getState, setState, formatRs, hydrateProductPassport } from '../store.js';
import { icons } from './icons.js';
import { showToast } from './toast.js';
import { animateHeartBounce, bindProductCardGSAP } from '../animations/gsap-core.js';
import { renderQrSvg } from '../lib/qr.js';
import { buildPassportQrUrl } from '../lib/passport.js';

export function addToCart(product, { size, color, qty = 1 } = {}) {
  const s = getState();
  const chosenSize = size || product.sizes[0] || 'ONE SIZE';
  const chosenColor = color || product.colors[0] || 'Obsidian Black';
  const existing = s.cart.find(
    (item) => item.productId === product.id && item.size === chosenSize && item.color === chosenColor
  );
  let nextCart;
  if (existing) {
    nextCart = s.cart.map((item) =>
      item === existing ? { ...item, qty: item.qty + qty } : item
    );
  } else {
    nextCart = [
      ...s.cart,
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        qty,
        size: chosenSize,
        color: chosenColor,
        image: product.images[0],
      },
    ];
  }
  setState({ cart: nextCart });
  showToast(`Added "${product.name}" (${chosenSize}) to bag.`, 'success');
}

export function toggleWishlist(productId) {
  const s = getState();
  const exists = s.wishlist.includes(productId);
  const next = exists ? s.wishlist.filter((id) => id !== productId) : [productId, ...s.wishlist];
  setState({ wishlist: next });
  showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
}

export function renderProductCard(product) {
  const s = getState();
  const wished = s.wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;

  return `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-card-media">
        <a href="/product/${product.slug}" aria-label="${product.name}">
          <img class="img-primary" src="${product.images[0]}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;this.src='/images/products/p${product.id.replace('prod-', '')}-1.webp';" />
          <img class="img-secondary" src="${product.images[1] || product.images[0]}" alt="${product.name} alternate view" loading="lazy" onerror="this.onerror=null;this.src='/images/products/p${product.id.replace('prod-', '')}-2.webp';" />
        </a>
        <div class="product-card-tags">
          ${product.tags
      .slice(0, 2)
      .map((t) => `<span class="tag-badge ${t === 'SALE' ? 'is-outline' : ''}">${t}</span>`)
      .join('')}
        </div>
        <div class="product-card-actions-top">
          <button type="button" class="card-circle-btn js-wishlist-toggle ${wished ? 'is-active' : ''}" data-id="${product.id}" aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}">
            ${icons.heart(wished)}
          </button>
          <button type="button" class="card-circle-btn js-quick-view" data-slug="${product.slug}" aria-label="Quick view ${product.name}">
            ${icons.eye}
          </button>
          <button type="button" class="card-circle-btn js-card-qr" data-id="${product.id}" aria-label="Show QR code for ${product.name}" aria-expanded="false" title="Show QR code">
            ${icons.qr}
          </button>
        </div>
        <div class="product-card-qr-overlay" role="dialog" aria-label="QR verification code for ${product.name}" hidden>
          <button type="button" class="card-circle-btn product-card-qr-close js-card-qr-close" aria-label="Close QR code">
            ${icons.close}
          </button>
          <div class="product-card-qr-svg js-card-qr-slot"></div>
          <p class="product-card-qr-caption">Scan to verify your FAUNA piece</p>
        </div>
        <button type="button" class="product-card-quick-add js-quick-add" data-id="${product.id}" ${outOfStock ? 'disabled' : ''}>
          ${outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
      <div class="product-card-body">
        <div class="product-card-meta-row">
          <span class="micro-label muted">${product.brand}</span>
          <span style="font-size:12px;">★ ${product.rating} (${product.reviewCount})</span>
        </div>
        <a href="/product/${product.slug}" class="product-card-title">${product.name}</a>
        <div class="price-row">
          <span>${formatRs(product.price)}</span>
          ${product.oldPrice ? `<span class="price-old">${formatRs(product.oldPrice)}</span>` : ''}
        </div>
        <span class="cod-micro-badge">${product.codEligible ? 'COD Available' : 'Prepaid Only'}</span>
      </div>
    </article>
  `;
}

export function bindProductCardEvents(container, { onQuickView } = {}) {
  bindProductCardGSAP(container);

  container.querySelectorAll('.js-wishlist-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(btn.dataset.id);
      const wished = getState().wishlist.includes(btn.dataset.id);
      btn.classList.toggle('is-active', wished);
      btn.innerHTML = icons.heart(wished);
      animateHeartBounce(btn);
    });
  });

  container.querySelectorAll('.js-quick-add').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const prod = getState().products.find((p) => p.id === btn.dataset.id);
      if (prod && prod.stock > 0) addToCart(prod);
    });
  });

  container.querySelectorAll('.js-quick-view').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof onQuickView === 'function') {
        onQuickView(btn.dataset.slug);
      } else {
        window.dispatchEvent(new CustomEvent('open-quick-view', { detail: { slug: btn.dataset.slug } }));
      }
    });
  });

  const closeCardQr = (card, restoreFocus = false) => {
    const overlay = card?.querySelector('.product-card-qr-overlay');
    const toggleBtn = card?.querySelector('.js-card-qr');
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    card.classList.remove('is-qr-open');
    toggleBtn?.setAttribute('aria-expanded', 'false');
    toggleBtn?.classList.remove('is-active');
    if (restoreFocus) toggleBtn?.focus();
  };

  container.querySelectorAll('.js-card-qr').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest('.product-card');
      const overlay = card?.querySelector('.product-card-qr-overlay');
      const slot = card?.querySelector('.js-card-qr-slot');
      if (!card || !overlay || !slot) return;

      if (!overlay.hidden) {
        closeCardQr(card, false);
        return;
      }

      // Close any other open card QR overlays inside the same grid
      container.querySelectorAll('.product-card.is-qr-open').forEach((other) => {
        if (other !== card) closeCardQr(other, false);
      });

      const rawProd = getState().products.find((p) => p.id === btn.dataset.id);
      const prod = rawProd ? hydrateProductPassport(rawProd) : null;
      if (!prod || !prod.passportCode || !prod.authenticityToken) {
        showToast('QR code is not ready for this piece.', 'error');
        return;
      }

      // Lazy-render pure black-on-white ECC-H QR with FAUNA F centre mark
      if (!slot.firstElementChild) {
        const qrUrl = buildPassportQrUrl(prod);
        slot.innerHTML = renderQrSvg(qrUrl, {
          ecLevel: 'H',
          quietZone: 4,
          pixelSize: 240,
          centerMark: true,
          alt: 'Scan to verify your FAUNA piece',
        });
      }

      overlay.hidden = false;
      card.classList.add('is-qr-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.add('is-active');
      overlay.querySelector('.js-card-qr-close')?.focus();
    });
  });

  container.querySelectorAll('.js-card-qr-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeCardQr(btn.closest('.product-card'), true);
    });
  });

  container.querySelectorAll('.product-card-qr-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      e.stopPropagation();
    });
    overlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCardQr(overlay.closest('.product-card'), true);
      }
    });
  });
}
