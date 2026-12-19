import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getState } from '../store.js';
import { addToCart, toggleWishlist } from '../components/product-card.js';
import { openQuickViewModal, openPincodeModal } from '../components/modals.js';
import { icons } from '../components/icons.js';
import { mountRotundaCarousel } from '../effects/rotunda-carousel.js';
import { animateHeartBounce } from '../animations/gsap-core.js';

function renderEditorialFeatured(list) {
  if (!list.length) return '';
  const state = getState();
  const isWished = (id) => state.wishlist.includes(id);

  const imgFallback = (p, idx) =>
    `this.onerror=null;this.src='/images/products/p${p.id.replace('prod-', '')}-${idx}.webp';`;

  const sizeButtonsHtml = (p) =>
    p.stock <= 0
      ? `<span class="feat-out-label">Out of Stock</span>`
      : (p.sizes || ['ONE SIZE'])
        .slice(0, 5)
        .map(
          (sz) =>
            `<button type="button" class="feat-size-btn js-feat-size-add" data-id="${p.id}" data-size="${sz}" aria-label="Add ${p.name} size ${sz} to cart">${sz}</button>`
        )
        .join('');

  const actionsHtml = (p) => {
    const wished = isWished(p.id);
    return `
      <div class="feat-actions">
        <button type="button" class="card-circle-btn js-wishlist-toggle ${wished ? 'is-active' : ''}" data-id="${p.id}" aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}">
          ${icons.heart(wished)}
        </button>
        <button type="button" class="card-circle-btn js-quick-view" data-slug="${p.slug}" aria-label="Quick view ${p.name}">
          ${icons.eye}
        </button>
      </div>`;
  };

  const renderGalleryCard = (p, num, isSpotlight = false) => `
    <article class="${isSpotlight ? 'feat-spotlight-card' : 'feat-gallery-card'} js-feat-card" data-product-id="${p.id}">
      <div class="feat-media">
        <a href="/product/${p.slug}" class="feat-media-link" aria-label="${p.name}">
          <img class="feat-img-primary" src="${p.images[0]}" alt="${p.name}" loading="lazy" onerror="${imgFallback(p, 1)}" />
          <img class="feat-img-secondary" src="${p.images[1] || p.images[0]}" alt="${p.name} alternate view" loading="lazy" onerror="${imgFallback(p, 2)}" />
        </a>
        <span class="feat-index-tag">${num}${isSpotlight ? ' / SPOTLIGHT' : ''}</span>
        ${actionsHtml(p)}
        <div class="feat-size-bar">
          <span class="feat-size-bar-lbl">Quick Add</span>
          <div class="feat-size-list">${sizeButtonsHtml(p)}</div>
        </div>
      </div>
      <div class="feat-meta">
        ${isSpotlight
      ? `<div class="feat-meta-top">
                <span class="micro-label muted">${p.brand}</span>
                <span class="micro-label muted">${p.tags?.[0] || 'ARCHIVE'}</span>
              </div>
              <div class="feat-meta-row">
                <a href="/product/${p.slug}" class="feat-title-lg">${p.name}</a>
              </div>
              <p class="feat-desc muted">${p.description || ''}</p>
              <a href="/product/${p.slug}" class="feat-explore-link">Discover Piece →</a>`
      : `<div class="feat-meta-row">
                <a href="/product/${p.slug}" class="feat-title">${p.name}</a>
              </div>`
    }
      </div>
    </article>`;

  const renderWideCard = (p, num) => `
    <article class="feat-wide-card js-feat-card" data-product-id="${p.id}">
      <div class="feat-media feat-wide-media">
        <a href="/product/${p.slug}" class="feat-media-link" aria-label="${p.name}">
          <img class="feat-img-primary" src="${p.images[0]}" alt="${p.name}" loading="lazy" onerror="${imgFallback(p, 1)}" />
          <img class="feat-img-secondary" src="${p.images[1] || p.images[0]}" alt="${p.name} alternate view" loading="lazy" onerror="${imgFallback(p, 2)}" />
        </a>
        <span class="feat-index-tag">${num}</span>
      </div>
      <div class="feat-wide-body">
        <div>
          <div class="feat-meta-top">
            <span class="micro-label muted">${num} · ${p.brand}</span>
            ${actionsHtml(p)}
          </div>
          <a href="/product/${p.slug}" class="feat-title-md">${p.name}</a>
          <p class="feat-desc muted">${p.description || ''}</p>
        </div>
        <div class="feat-wide-footer">
          <div class="feat-size-list is-inline">${sizeButtonsHtml(p)}</div>
          <a href="/product/${p.slug}" class="feat-explore-link">View Piece →</a>
        </div>
      </div>
    </article>`;

  const [first, second, third, fourth] = list;
  return `
    ${first ? renderGalleryCard(first, '01', true) : ''}
    <div class="feat-side-col">
      ${second ? renderGalleryCard(second, '02', false) : ''}
      ${third ? renderGalleryCard(third, '03', false) : ''}
      ${fourth ? renderWideCard(fourth, '04') : ''}
    </div>
  `;
}

export async function render(container, ctx) {
  const s = getState();
  const bestSellers4 = s.products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals4 = s.products.filter((p) => p.isNew).slice(0, 4);
  const rotundaIds = ['prod-1', 'prod-2', 'prod-3', 'prod-5', 'prod-6', 'prod-10', 'prod-7', 'prod-4'];
  const rotundaProducts = rotundaIds
    .map((id, i) => {
      const p = s.products.find((x) => x.id === id) || s.products[i];
      return p ? { ...p, rotundaImg: `/images/rotunda/r${i + 1}.webp` } : null;
    })
    .filter(Boolean);

  container.innerHTML = `
    <!-- 1. HERO (FULL-WIDTH VIDEO) -->
    <section class="hero-section" aria-label="FAUNA Hero">
      <div class="hero-video-wrap" id="hero-video-wrap">
        <video
          id="hero-bg-video"
          class="hero-bg-video js-hero-video"
          src="/video/hero-main.mp4"
          autoplay
          loop
          muted
          playsinline
          preload="auto"
          aria-hidden="true"
        ></video>
      </div>

      <div class="hero-loader" id="hero-loader">
        <span class="micro-label">LOADING FAUNA FILM</span>
        <div class="hero-loader-bar"><span></span></div>
      </div>

      <div class="hero-mobile-watermark" aria-hidden="true">FAUNA</div>
      <div class="hero-scroll-indicator" aria-hidden="true">
        <span>SCROLL</span>
        <div class="hero-scroll-line"></div>
      </div>
    </section>

    <!-- 2. SHOP BY CATEGORY (MAIN DISCOVERY BLOCK) -->
    <section class="section" id="shop-by-category">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">Shop By Category</span>
            <h2 class="display-lg">Architectural Wardrobes</h2>
          </div>
          <a href="/shop" class="btn btn-outline">Browse All 26 Pieces →</a>
        </div>

        <div class="bento-grid">
          ${s.categories
      .map(
        (cat, i) => `
            <a href="/category/${cat.slug}" class="bento-card ${i === 0 ? 'is-tall' : i === 4 ? 'is-wide' : ''}">
              <img src="${cat.image}" alt="${cat.name}" loading="lazy" />
              <div class="bento-card-content">
                <div>
                  <span class="micro-label" style="color:rgba(255,255,255,0.75);">${cat.count} Pieces</span>
                  <div class="bento-title-wrap">
                    <h3 class="bento-title-outline">${cat.name}</h3>
                    <span class="bento-title-fill" aria-hidden="true">${cat.name}</span>
                  </div>
                  <p style="font-size:12px;color:rgba(255,255,255,0.78);margin-top:4px;">${cat.tagline}</p>
                </div>
                <span class="bento-arrow" aria-hidden="true">→</span>
              </div>
            </a>
          `
      )
      .join('')}
        </div>
      </div>
    </section>

    <!-- 3. FEATURED PRODUCTS (LIMITED — 4 CARDS ONLY) -->
    <section class="section section-offwhite">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">Curated Highlights</span>
            <h2 class="display-lg">Featured Pieces</h2>
          </div>
          <div class="tabs-bar" id="featured-tabs">
            <button type="button" class="tab-pill is-active" data-tab="bestsellers">Best Sellers</button>
            <button type="button" class="tab-pill" data-tab="new">New Arrivals</button>
          </div>
        </div>

        <div class="featured-editorial-grid" id="featured-grid">
          ${renderEditorialFeatured(bestSellers4)}
        </div>

        <div style="margin-top:32px;text-align:center;">
          <a href="/best-sellers" id="featured-view-all" class="btn btn-black">View All Best Sellers →</a>
        </div>
      </div>
    </section>

    <!-- 4. ROTUNDA PRODUCT CAROUSEL (WEBGL 1 CURVED RING) -->
    <section class="rotunda-section" aria-label="Editor's Picks Rotunda">
      <div class="container">
        <div class="rotunda-header">
          <div>
            <span class="micro-label" style="color:var(--mid-grey);display:block;margin-bottom:6px;">EDITOR'S PICKS</span>
            <h2 class="display-xl" style="color:var(--black);">THE EDIT</h2>
            <p class="rotunda-drag-hint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <path d="M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10V6a2 2 0 0 0-4 0v9l-1.5-1.5a2 2 0 0 0-2.8 2.8l4.7 4.7A4 4 0 0 0 9.2 22H16a5 5 0 0 0 5-5v-4a2 2 0 0 0-3-1.7z"/>
              </svg>
              <span>Drag to explore</span>
            </p>
          </div>
          <a href="/shop" class="btn btn-outline">Explore All Pieces →</a>
        </div>
      </div>
      <div class="rotunda-mount" id="rotunda-mount"></div>
    </section>

    <!-- 5. STACKED EDITORIAL DECK (SOLID OPAQUE 4-CARD STACK) -->
    <section class="section fauna-deck-section" id="fauna-deck-section" aria-label="The FAUNA House System">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">The House System</span>
            <h2 class="display-lg">Built for Every <span class="editorial-italic">Wardrobe</span></h2>
          </div>
          <a href="/about" class="btn btn-outline">Explore House Story →</a>
        </div>

        <div class="fauna-deck" id="fauna-deck">
          <!-- CARD 1/4 -->
          <article class="fauna-deck-card is-card-1" data-stack-index="0" style="--stack-i:0;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="0" aria-label="Jump to card 1 of 4: Architectural tailoring">
              <span class="deck-counter-pill">1/4</span>
              <span class="deck-tab-title">Architectural tailoring &amp; monochrome silhouettes</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${icons.faunaMark}</span>
                <h3 class="deck-title">Architectural tailoring &amp; silhouettes</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/lookbook-1.webp" alt="FAUNA structured wool tailoring" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">FW26 Drop</span>
                    <a href="/category/tailoring" class="deck-link-row">
                      <span>Shop Tailoring</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">PATTERN ARCHITECTURE</div>
                  <h4 class="deck-info-title">Precision-Cut Monochrome Blocks</h4>
                  <p class="deck-info-copy">Sharp shoulder lines, structured double-faced wool, and effortless drape engineered for repeat wear across seasons.</p>
                  <div class="deck-link-stack">
                    <a href="/category/outerwear" class="deck-link-row">
                      <span>Structured Outerwear</span>
                      ${icons.arrowRight}
                    </a>
                    <a href="/size-guide" class="deck-link-row">
                      <span>View Fit &amp; Size Guide</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/lookbook-6.webp" alt="FAUNA monochrome capsule coat" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Capsule</span>
                    <a href="/collections" class="deck-link-row">
                      <span>Explore Collections</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <!-- CARD 2/4 -->
          <article class="fauna-deck-card is-card-2" data-stack-index="1" style="--stack-i:1;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="1" aria-label="Jump to card 2 of 4: Unified domestic shipping and COD">
              <span class="deck-counter-pill">2/4</span>
              <span class="deck-tab-title">Unified domestic shipping &amp; OTP-verified COD</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${icons.truck}</span>
                <h3 class="deck-title">Unified shipping &amp; verified COD</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">CASH ON DELIVERY</div>
                  <h4 class="deck-info-title">OTP-Verified Doorstep Pay</h4>
                  <p class="deck-info-copy">Verify serviceability upfront and place secure Cash on Delivery orders between ₹299 and ₹5,000 across India.</p>
                  <div class="deck-flow-steps" aria-label="Order steps">
                    <span class="deck-step-pill">Check Pincode</span>
                    <span class="deck-step-pill">OTP Confirm</span>
                    <span class="deck-step-pill is-solid">Fast Dispatch</span>
                  </div>
                  <div class="deck-link-stack">
                    <button type="button" class="deck-link-row js-deck-pincode">
                      <span>Check Your COD Pincode</span>
                      ${icons.arrowRight}
                    </button>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">DISPATCH TIMELINE</div>
                  <h4 class="deck-info-title">Tracked Pan-India Express</h4>
                  <div class="deck-stat-list">
                    <div class="deck-stat-row">
                      <span>Metro Cities</span>
                      <strong>2–3 Days</strong>
                    </div>
                    <div class="deck-stat-row">
                      <span>Pan-India Standard</span>
                      <strong>3–5 Days</strong>
                    </div>
                    <div class="deck-stat-row">
                      <span>Free Shipping</span>
                      <strong>Above ₹2,500</strong>
                    </div>
                  </div>
                  <div class="deck-link-stack">
                    <a href="/track-order" class="deck-link-row">
                      <span>Track Your Order</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/lookbook-2.webp" alt="FAUNA express garment preparation" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Save ₹40 Prepaid</span>
                    <a href="/cod-policy" class="deck-link-row">
                      <span>Read COD Policy</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <!-- CARD 3/4 -->
          <article class="fauna-deck-card is-card-3 is-dark" data-stack-index="2" style="--stack-i:2;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="2" aria-label="Jump to card 3 of 4: Atelier craft and materials">
              <span class="deck-counter-pill">3/4</span>
              <span class="deck-tab-title">Atelier craft, textiles &amp; archive gallery</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${icons.shield}</span>
                <h3 class="deck-title">Atelier craft &amp; provenance</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/brand-story-craft.jpg" alt="Founder hand-pinning FAUNA label" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Hand-Finished</span>
                    <a href="/gallery" class="deck-link-row">
                      <span>Open Atelier Gallery</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">TEXTILE PROVENANCE</div>
                  <h4 class="deck-info-title">Built From Enduring Mills</h4>
                  <p class="deck-info-copy">Small-batch production using double-faced wool, fine Italian merino, and full-grain box calfskin finished in-house.</p>
                  <div class="deck-link-stack">
                    <a href="/materials" class="deck-link-row">
                      <span>Materials &amp; Craftsmanship</span>
                      ${icons.arrowRight}
                    </a>
                    <a href="/sustainability" class="deck-link-row">
                      <span>Sustainability Pledge</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/brand-story.webp" alt="FAUNA atelier silhouette trial" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Studio Trials</span>
                    <a href="/lookbook" class="deck-link-row">
                      <span>View FW26 Lookbook</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <!-- CARD 4/4 -->
          <article class="fauna-deck-card is-card-4 is-dark" data-stack-index="3" style="--stack-i:3;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="3" aria-label="Jump to card 4 of 4: Private client care and benefits">
              <span class="deck-counter-pill">4/4</span>
              <span class="deck-tab-title">Client care, returns &amp; private access</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${icons.cash}</span>
                <h3 class="deck-title">Client care &amp; private access</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">SEAMLESS EXCHANGES</div>
                  <h4 class="deck-info-title">Hassle-Free 7-Day Returns</h4>
                  <div class="deck-stat-list">
                    <div class="deck-stat-row">
                      <span>Doorstep Pickup</span>
                      <strong>Included</strong>
                    </div>
                    <div class="deck-stat-row">
                      <span>COD / UPI Refund</span>
                      <strong>48 Hours</strong>
                    </div>
                  </div>
                  <div class="deck-flow-steps">
                    <span class="deck-step-pill is-solid">Code: FAUNA10</span>
                    <span class="deck-step-pill">10% Off First</span>
                  </div>
                  <div class="deck-link-stack">
                    <a href="/returns-policy" class="deck-link-row">
                      <span>Returns &amp; Refunds Policy</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info deck-subcard-gauge">
                  <div class="deck-info-eyebrow">CLIENT PRIVILEGE SCORE</div>
                  <div class="deck-gauge-wrap" aria-hidden="true">
                    <svg class="deck-gauge-svg" viewBox="0 0 220 120" fill="none">
                      <path d="M24 106 A86 86 0 0 1 196 106" stroke="#E5E5E5" stroke-width="18" stroke-linecap="butt" />
                      <path d="M24 106 A86 86 0 0 1 164 38" stroke="#1C1C1C" stroke-width="18" stroke-linecap="butt" />
                      <line x1="110" y1="106" x2="156" y2="52" stroke="#000000" stroke-width="4" stroke-linecap="round" />
                      <circle cx="110" cy="106" r="14" fill="#000000" />
                      <text x="110" y="109" text-anchor="middle" fill="#FFFFFF" font-size="7" font-weight="700" letter-spacing="0.08em">VIP</text>
                    </svg>
                  </div>
                  <div class="deck-link-stack">
                    <a href="/account" class="deck-link-row">
                      <span>View Your Account &amp; Orders</span>
                      ${icons.arrowRight}
                    </a>
                    <a href="/sale" class="deck-link-row">
                      <span>Browse Archive Sale</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">ATELIER CONCIERGE</div>
                  <h4 class="deck-info-title">Mumbai &amp; Delhi Flagships</h4>
                  <p class="deck-info-copy">Book a private styling appointment, confirm garment measurements, or speak directly with our client care desk.</p>
                  <div class="deck-link-stack">
                    <a href="/stores" class="deck-link-row">
                      <span>Store Locator</span>
                      ${icons.arrowRight}
                    </a>
                    <a href="/contact" class="deck-link-row">
                      <span>Contact Concierge</span>
                      ${icons.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;

  // Featured Pieces (Editorial Asymmetric Spotlight, tabs: Best Sellers / New Arrivals)
  const featGrid = container.querySelector('#featured-grid');
  const featViewAll = container.querySelector('#featured-view-all');
  const bindFeat = () => {
    if (!featGrid) return;
    featGrid.querySelectorAll('.js-wishlist-toggle').forEach((btn) => {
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
    featGrid.querySelectorAll('.js-quick-view').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openQuickViewModal(btn.dataset.slug);
      });
    });
    featGrid.querySelectorAll('.js-feat-size-add').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const prod = getState().products.find((p) => p.id === btn.dataset.id);
        if (prod && prod.stock > 0) addToCart(prod, { size: btn.dataset.size });
      });
    });

    const cards = Array.from(featGrid.querySelectorAll('.js-feat-card'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (cards.length) {
      gsap.set(cards, { opacity: 0, y: reduced ? 0 : 28 });
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: reduced ? 0.25 : 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }
  };
  bindFeat();

  container.querySelectorAll('#featured-tabs .tab-pill').forEach((tab) => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('#featured-tabs .tab-pill').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const isNew = tab.dataset.tab === 'new';
      const list = isNew ? newArrivals4 : bestSellers4;
      featGrid.innerHTML = renderEditorialFeatured(list);
      if (featViewAll) {
        featViewAll.href = isNew ? '/new-arrivals' : '/best-sellers';
        featViewAll.textContent = isNew ? 'View All New Arrivals →' : 'View All Best Sellers →';
      }
      bindFeat();
      ScrollTrigger.refresh();
    });
  });

  // GSAP Context + MatchMedia
  const mm = gsap.matchMedia();
  const gsapCtx = gsap.context(() => {
    mm.add(
      {
        desktop: '(min-width: 901px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 900px) and (prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      (mctx) => {
        const { reduced } = mctx.conditions;

        // 1. Hero Scroll Indicator
        if (!reduced) {
          gsap.fromTo(
            '.hero-scroll-line',
            { scaleY: 0.45, autoAlpha: 0.4 },
            { scaleY: 1, autoAlpha: 1, duration: 0.95, repeat: -1, yoyo: true, ease: 'sine.inOut' }
          );
        }

        // 2. Bento Category Cards + Hover Timelines
        const bentoCards = container.querySelectorAll('.bento-card');
        if (bentoCards.length) {
          gsap.from(bentoCards, {
            opacity: 0,
            y: reduced ? 0 : 70,
            stagger: 0.12,
            duration: reduced ? 0.3 : 0.85,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.bento-grid', start: 'top 85%', once: true },
          });
          if (!reduced && window.matchMedia('(hover: hover)').matches) {
            bentoCards.forEach((card) => {
              const img = card.querySelector('img');
              const content = card.querySelector('.bento-card-content');
              const fill = card.querySelector('.bento-title-fill');
              const arrow = card.querySelector('.bento-arrow');
              gsap.set(content, { y: 6 });
              const tl = gsap.timeline({ paused: true });
              tl.to(img, { filter: 'grayscale(0%) contrast(1.1)', scale: 1.06, duration: 0.6, ease: 'power2.out' }, 0)
                .to(content, { y: 0, duration: 0.4, ease: 'power3.out' }, 0)
                .to(fill, { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'power2.out' }, 0)
                .to(arrow, { backgroundColor: '#FFFFFF', color: '#000000', rotation: -35, duration: 0.3, ease: 'power2.out' }, 0);
              card.addEventListener('mouseenter', () => tl.play());
              card.addEventListener('mouseleave', () => tl.reverse());
            });
          }
        }
      }
    );
  }, container);

  // Hero Video: continuous loop autoplay
  const heroVideos = Array.from(container.querySelectorAll('.js-hero-video'));
  const heroLoader = container.querySelector('#hero-loader');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hideHeroLoader = () => heroLoader?.classList.add('is-hidden');
  let onVisChange = null;

  if (heroVideos.length) {
    if (reducedMotion) {
      heroVideos.forEach((v) => v.pause());
      hideHeroLoader();
    } else {
      const waitVideo = (v) =>
        v.readyState >= 2
          ? Promise.resolve()
          : new Promise((resolve) => {
            v.addEventListener('canplay', resolve, { once: true });
            v.addEventListener('loadeddata', resolve, { once: true });
            v.addEventListener('error', resolve, { once: true });
          });
      Promise.race([
        Promise.all(heroVideos.map(waitVideo)),
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]).then(hideHeroLoader);

      heroVideos.forEach((v) => {
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
        v.play().catch(() => { });
      });

      onVisChange = () => {
        heroVideos.forEach((v) => {
          if (document.hidden) {
            v.pause();
          } else {
            v.play().catch(() => { });
          }
        });
      };
      document.addEventListener('visibilitychange', onVisChange);
    }
  } else {
    hideHeroLoader();
  }

  // Stacked Deck interactions (Pincode modal + clickable tab jump)
  container.querySelectorAll('.js-deck-pincode').forEach((btn) => {
    btn.addEventListener('click', () => openPincodeModal());
  });

  const deckEl = container.querySelector('#fauna-deck');
  const deckCards = deckEl ? Array.from(deckEl.querySelectorAll('.fauna-deck-card')) : [];
  deckCards.forEach((card, idx) => {
    const tabBtn = card.querySelector('.js-deck-tab');
    tabBtn?.addEventListener('click', () => {
      const targetOffset = deckEl.getBoundingClientRect().top + window.scrollY;
      const styles = getComputedStyle(deckEl);
      const tabH = parseFloat(styles.getPropertyValue('--deck-tab-h')) || 46;
      const gap = parseFloat(styles.getPropertyValue('--deck-gap')) || 28;
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 76;
      const prevHeight = deckCards
        .slice(0, idx)
        .reduce((sum, prev) => sum + prev.offsetHeight + gap, 0);
      const stickyTop = navH + 18 + idx * tabH;
      const y = Math.max(0, targetOffset + prevHeight - stickyTop);
      if (window.__lenis) {
        window.__lenis.scrollTo(y, { duration: 0.75 });
      } else {
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  // Mount Rotunda Carousel
  const cleanupRotunda = mountRotundaCarousel({
    container: container.querySelector('#rotunda-mount'),
    products: rotundaProducts,
    gap: 0.02,
    rounded: 3,
    distance: 85,
    tilt: -0.02,
    speed: 50,
    cursor: { damping: 3.4, hover: 0.25 },
    onNavigate: (url) => ctx.navigate(url),
  });

  return () => {
    gsapCtx.revert();
    mm.revert();
    if (onVisChange) document.removeEventListener('visibilitychange', onVisChange);
    heroVideos.forEach((v) => v.pause());
    cleanupRotunda?.();
  };
}