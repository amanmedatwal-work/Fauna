import blogPosts from '../data/blog.json';
import faqs from '../data/faq.json';
import { getState, setState, formatRs } from '../store.js';
import { openImageLightbox, openQuickViewModal } from '../components/modals.js';
import { renderProductCard, bindProductCardEvents, addToCart } from '../components/product-card.js';
import { showToast } from '../components/toast.js';
import { icons } from '../components/icons.js';

function renderHowItWorksHtml() {
  return `
    <section style="margin-top:48px;">
      <div class="section-header">
        <div>
          <span class="micro-label muted">Effortless Acquisition</span>
          <h2 class="display-md">How It Works</h2>
        </div>
        <a href="/track-order" class="btn btn-outline btn-sm">Track an Order →</a>
      </div>
      <div class="how-steps-grid">
        <a href="/shop" class="card-box">
          <span class="micro-label muted">STEP 01</span>
          <h3 style="font-size:18px;font-weight:700;margin:10px 0 8px;">Choose Your Piece</h3>
          <p class="muted" style="font-size:14px;">Pick a category, verify your size with our guide, and check COD pincode availability in one click.</p>
        </a>
        <a href="/cod-policy" class="card-box">
          <span class="micro-label muted">STEP 02</span>
          <h3 style="font-size:18px;font-weight:700;margin:10px 0 8px;">Pay Your Way</h3>
          <p class="muted" style="font-size:14px;">Save Rs 40 instantly with UPI/Card/Net Banking, or confirm OTP-verified Cash on Delivery.</p>
        </a>
        <a href="/shipping-policy" class="card-box">
          <span class="micro-label muted">STEP 03</span>
          <h3 style="font-size:18px;font-weight:700;margin:10px 0 8px;">Get It Delivered</h3>
          <p class="muted" style="font-size:14px;">Express dispatch in 24h, live timeline tracking, and 7-day easy doorstep returns.</p>
        </a>
      </div>
    </section>
  `;
}

function renderShopThisEditHtml(s, category = null, heading = 'Shop This Edit') {
  const pool = category ? s.products.filter((p) => p.category === category) : s.products.filter((p) => p.isBestSeller);
  const picks = (pool.length >= 4 ? pool : s.products).slice(0, 4);
  return `
    <section style="margin-top:64px;padding-top:48px;border-top:var(--border-light);">
      <div class="section-header">
        <div>
          <span class="micro-label muted">CURATED SELECTION</span>
          <h2 class="display-md">${heading}</h2>
        </div>
        <a href="${category ? `/category/${category}` : '/shop'}" class="btn btn-black">Browse Collection →</a>
      </div>
      <div class="products-grid cols-4 js-info-edit-grid">
        ${picks.map((p) => renderProductCard(p)).join('')}
      </div>
    </section>
  `;
}

export async function render(container, ctx) {
  const path = ctx.path;
  const s = getState();

  // STYLE QUIZ
  if (path === '/style-quiz') {
    const answers = { occasion: 'tailoring', silhouette: 'structured', accent: 'monochrome', delivery: 'cod' };
    const renderQuiz = (submitted = false) => {
      const recCats = new Set([answers.occasion]);
      if (answers.silhouette === 'layered') recCats.add('knitwear');
      if (answers.silhouette === 'structured') recCats.add('outerwear');
      if (answers.accent === 'statement') recCats.add('accessories');
      const recs = s.categories.filter((c) => recCats.has(c.slug));

      container.innerHTML = `
        <div class="page-top-pad section">
          <div class="container" style="max-width:780px;">
            <span class="micro-label muted">ATELIER DISCOVERY</span>
            <h1 class="display-lg" style="margin:8px 0 16px;">Monochrome Style Quiz</h1>
            <p class="muted" style="margin-bottom:28px;">Answer 3 quick prompts to reveal the categories crafted for your wardrobe.</p>
            <form id="style-quiz-form" class="card-box">
              <div class="field">
                <label>1. Primary Occasion</label>
                <div class="chip-group">
                  ${[
          ['tailoring', 'Gallery & Evening Tailoring'],
          ['outerwear', 'Travel & Architecture'],
          ['footwear', 'Daily Footwear Focus'],
          ['bags', 'Work & Carry Essentials'],
        ]
          .map(([v, lbl]) => `<button type="button" class="chip js-sq-opt ${answers.occasion === v ? 'is-selected' : ''}" data-k="occasion" data-v="${v}">${lbl}</button>`)
          .join('')}
                </div>
              </div>
              <div class="field">
                <label>2. Preferred Silhouette</label>
                <div class="chip-group">
                  ${[
          ['structured', 'Sharp Shoulders & Overcoats'],
          ['layered', 'Soft Merino & Knit Layering'],
        ]
          .map(([v, lbl]) => `<button type="button" class="chip js-sq-opt ${answers.silhouette === v ? 'is-selected' : ''}" data-k="silhouette" data-v="${v}">${lbl}</button>`)
          .join('')}
                </div>
              </div>
              <div class="field">
                <label>3. Accent Discipline</label>
                <div class="chip-group">
                  ${[
          ['monochrome', 'Strict Black & White'],
          ['statement', 'Cobalt Satin & Sequin Accent'],
        ]
          .map(([v, lbl]) => `<button type="button" class="chip js-sq-opt ${answers.accent === v ? 'is-selected' : ''}" data-k="accent" data-v="${v}">${lbl}</button>`)
          .join('')}
                </div>
              </div>
              <button type="submit" class="btn btn-black">Reveal Recommended Categories →</button>
            </form>

            ${submitted
          ? `<div style="margin-top:28px;">
                    <h2 class="display-md" style="margin-bottom:16px;">Recommended For You</h2>
                    <div class="products-grid cols-3">
                      ${recs
            .map(
              (c) => `
                        <a href="/category/${c.slug}" class="card-box" style="display:block;">
                          <img src="${c.image}" alt="${c.name}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;margin-bottom:12px;" />
                          <div class="micro-label muted">${c.count} Pieces</div>
                          <div style="font-weight:700;font-size:18px;margin:4px 0;">${c.name}</div>
                          <div class="muted" style="font-size:13px;">${c.tagline}</div>
                        </a>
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

      container.querySelectorAll('.js-sq-opt').forEach((b) =>
        b.addEventListener('click', () => {
          answers[b.dataset.k] = b.dataset.v;
          renderQuiz(submitted);
        })
      );
      container.querySelector('#style-quiz-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        renderQuiz(true);
      });
    };
    renderQuiz(false);
    return;
  }

  // COLLECTIONS & LOOKBOOK
  if (path === '/collections' || path === '/lookbook') {
    const looks = [0, 1, 2, 5, 9, 17].map((pIdx, i) => {
      const prod = s.products[pIdx] || s.products[0];
      return {
        num: `0${i + 1}`,
        img: prod.images?.[0] || `/images/editorial/lookbook-${i + 1}.webp`,
        product: prod,
      };
    });

    container.innerHTML = `
      <section class="editorial-parallax-banner" aria-label="Define Your Style">
        <div class="editorial-parallax-bg" style="background-image:url('/images/editorial/full-banner-wide.jpg');"></div>
        <div class="editorial-parallax-overlay"></div>
        <div class="container editorial-parallax-inner">
          <h2 class="editorial-huge-headline">DEFINE YOUR STYLE</h2>
          <p style="max-width:520px;margin:0 auto 24px;color:rgba(255,255,255,0.82);">
            Sculpted wool coats, full-grain calfskin, and strict monochrome silhouettes engineered without excess.
          </p>
          <a href="/shop" class="btn btn-white">Browse All Pieces</a>
        </div>
      </section>
      <div class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="micro-label muted">FW26 MONOCHROME ARCHIVE</span>
              <h1 class="display-lg">${path === '/lookbook' ? 'Atelier Lookbook' : 'Seasonal Collections'}</h1>
            </div>
            <a href="/shop" class="btn btn-black">Shop All Pieces →</a>
          </div>
          <div class="lookbook-grid">
            ${looks
        .map(
          (l) => `
              <div class="card-box" style="padding:14px;">
                <div class="lookbook-item" style="margin-bottom:12px;">
                  <img src="${l.img}" alt="Look ${l.num}" />
                  <div class="lookbook-item-overlay">
                    <span class="micro-label">LOOK ${l.num}</span>
                    <button type="button" class="btn btn-white btn-sm js-lb-zoom" data-src="${l.img}" data-title="Look ${l.num}">Inspect Look</button>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div>
                    <div class="micro-label muted">LOOK ${l.num}</div>
                    <a href="/product/${l.product.slug}" style="font-weight:600;font-size:14px;">${l.product.name}</a>
                  </div>
                  <button type="button" class="btn btn-black btn-sm js-lb-add" data-id="${l.product.id}">+ Bag</button>
                </div>
              </div>
            `
        )
        .join('')}
          </div>
        </div>
      </div>
    `;
    container.querySelectorAll('.js-lb-zoom').forEach((b) =>
      b.addEventListener('click', () => openImageLightbox(b.dataset.src, b.dataset.title))
    );
    container.querySelectorAll('.js-lb-add').forEach((b) =>
      b.addEventListener('click', () => {
        const p = getState().products.find((x) => x.id === b.dataset.id);
        if (p) addToCart(p);
      })
    );
    return;
  }

  // BLOG LIST & BLOG POST (with category filter + reading time + related products)
  if (path === '/blog') {
    let activeCat = 'All';
    const categories = ['All', ...new Set(blogPosts.map((p) => p.category))];
    const renderBlogList = () => {
      const filtered = activeCat === 'All' ? blogPosts : blogPosts.filter((p) => p.category === activeCat);
      container.innerHTML = `
        <div class="page-top-pad section">
          <div class="container">
            <div class="section-header">
              <div>
                <span class="micro-label muted">EDITORIAL JOURNAL</span>
                <h1 class="display-lg">FAUNA Essays</h1>
              </div>
              <div class="chip-group">
                ${categories
          .map(
            (cat) =>
              `<button type="button" class="chip js-blog-cat ${activeCat === cat ? 'is-selected' : ''}" data-cat="${cat}">${cat}</button>`
          )
          .join('')}
              </div>
            </div>
            <div class="products-grid cols-2">
              ${filtered
          .map(
            (post) => `
                <a href="/blog/${post.slug}" class="card-box" style="padding:0;overflow:hidden;display:block;">
                  <img src="${post.image}" alt="${post.title}" style="width:100%;aspect-ratio:16/10;object-fit:cover;filter:grayscale(100%);" />
                  <div style="padding:24px;">
                    <div class="micro-label muted">${post.category} • ${post.date} • ${post.readTime}</div>
                    <h2 class="display-md" style="margin:8px 0;">${post.title}</h2>
                    <p class="muted" style="font-size:14px;">${post.excerpt}</p>
                  </div>
                </a>
              `
          )
          .join('')}
            </div>
            ${renderShopThisEditHtml(s, null, 'Shop the Journal')}
          </div>
        </div>
      `;
      container.querySelectorAll('.js-blog-cat').forEach((b) =>
        b.addEventListener('click', () => {
          activeCat = b.dataset.cat;
          renderBlogList();
        })
      );
      bindProductCardEvents(container, { onQuickView: openQuickViewModal });
    };
    renderBlogList();
    return;
  }

  if (path.startsWith('/blog/')) {
    const post = blogPosts.find((p) => p.slug === ctx.params.slug);
    if (!post) {
      container.innerHTML = `<div class="page-top-pad section"><div class="container"><h1>Article not found</h1><a href="/blog" class="btn btn-black">Back to Journal</a></div></div>`;
      return;
    }
    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:960px;">
          <div style="max-width:740px;">
            <a href="/blog" class="micro-label muted" style="display:inline-block;margin-bottom:14px;">← Back to Journal</a>
            <div class="micro-label muted">${post.category} • ${post.date} • ${post.readTime}</div>
            <h1 class="display-lg" style="margin:10px 0 24px;">${post.title}</h1>
            <img src="${post.image}" alt="${post.title}" style="width:100%;max-height:480px;object-fit:cover;border-radius:18px;margin-bottom:28px;filter:grayscale(100%);" />
            <div style="display:flex;flex-direction:column;gap:18px;font-size:16px;line-height:1.85;color:var(--charcoal);">
              ${post.content.map((p) => `<p>${p}</p>`).join('')}
            </div>
          </div>
          ${renderShopThisEditHtml(s, null, 'Related Pieces Featured')}
        </div>
      </div>
    `;
    bindProductCardEvents(container, { onQuickView: openQuickViewModal });
    return;
  }

  // STORE LOCATOR (Internal Illustrated Map)
  if (path === '/stores') {
    const stores = [
      { id: 'bom', city: 'Mumbai Flagship', addr: 'Kala Ghoda, Fort, Mumbai 400001', hours: '11 AM – 9 PM', x: 140, y: 210 },
      { id: 'del', city: 'New Delhi Gallery', addr: 'Khan Market, New Delhi 110001', hours: '11 AM – 8:30 PM', x: 220, y: 90 },
      { id: 'blr', city: 'Bengaluru Studio', addr: 'Lavelle Road, Bengaluru 560001', hours: '11 AM – 9 PM', x: 205, y: 290 },
    ];
    let activeId = 'bom';
    const renderStores = () => {
      const active = stores.find((st) => st.id === activeId);
      container.innerHTML = `
        <div class="page-top-pad section">
          <div class="container">
            <span class="micro-label muted">ATELIER SPACES</span>
            <h1 class="display-lg" style="margin-bottom:28px;">Store Locator</h1>
            <div class="checkout-grid">
              <div style="display:flex;flex-direction:column;gap:12px;">
                ${stores
          .map(
            (st) => `
                  <button type="button" class="payment-option-card js-pick-store ${st.id === activeId ? 'is-selected' : ''}" data-id="${st.id}" style="text-align:left;display:block;">
                    <div class="micro-label">${st.city}</div>
                    <div style="font-weight:600;margin:4px 0;">${st.addr}</div>
                    <div class="muted" style="font-size:12px;">Open Daily: ${st.hours}</div>
                  </button>
                `
          )
          .join('')}
              </div>
              <div class="card-box" style="background:var(--white);color:var(--black);padding:28px;">
                <div class="micro-label muted" style="margin-bottom:10px;">Internal Illustrated Atelier Map</div>
                <svg viewBox="0 0 420 360" style="width:100%;height:auto;border:var(--border-light);border-radius:14px;background:var(--off-white);">
                  <path d="M180 30 L260 65 L290 140 L255 240 L205 330 L150 260 L110 170 L145 85 Z" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="1.5"/>
                  ${stores
          .map(
            (st) => `
                    <g class="js-map-pin" data-id="${st.id}" style="cursor:pointer;">
                      <circle cx="${st.x}" cy="${st.y}" r="${st.id === activeId ? 14 : 8}" fill="${st.id === activeId ? '#000000' : '#8A8A8A'}" />
                      <text x="${st.x + 16}" y="${st.y + 4}" fill="#000000" font-size="11" font-family="Inter,sans-serif">${st.city}</text>
                    </g>
                  `
          )
          .join('')}
                </svg>
                <div style="margin-top:16px;">
                  <strong>${active.city}</strong> — ${active.addr} (${active.hours})
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      container.querySelectorAll('.js-pick-store, .js-map-pin').forEach((el) =>
        el.addEventListener('click', () => {
          activeId = el.dataset.id;
          renderStores();
        })
      );
    };
    renderStores();
    return;
  }

  // CONTACT
  if (path === '/contact') {
    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:720px;">
          <span class="micro-label muted">CONCIERGE</span>
          <h1 class="display-lg" style="margin-bottom:20px;">Contact FAUNA</h1>
          <form id="contact-form" class="card-box">
            <div class="field"><label>Name</label><input class="input" required /></div>
            <div class="field"><label>Email</label><input class="input" type="email" required /></div>
            <div class="field"><label>Topic</label><select class="select"><option>Order &amp; COD Support</option><option>Bespoke Tailoring</option><option>Press &amp; Archive</option></select></div>
            <div class="field"><label>Message</label><textarea class="textarea" rows="4" required></textarea></div>
            <button type="submit" class="btn btn-black">Send Inquiry</button>
          </form>
        </div>
      </div>
    `;
    container.querySelector('#contact-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Inquiry received! Concierge response logged in your Inbox.', 'success');
      e.target.reset();
    });
    return;
  }

  // GIFT CARDS
  if (path === '/gift-cards') {
    let amt = 2500;
    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:720px;">
          <span class="micro-label muted">DIGITAL ATELIER CREDITS</span>
          <h1 class="display-lg" style="margin-bottom:20px;">Monochrome Gift Cards</h1>
          <div class="card-box">
            <div class="field">
              <label>Select Denomination</label>
              <div class="chip-group" id="gc-amounts">
                ${[1500, 2500, 5000, 10000].map((v, i) => `<button type="button" class="chip ${i === 1 ? 'is-selected' : ''}" data-amt="${v}">${formatRs(v)}</button>`).join('')}
              </div>
            </div>
            <form id="gc-form">
              <div class="field"><label>Recipient Name</label><input class="input" required /></div>
              <div class="field"><label>Recipient Email</label><input class="input" type="email" required /></div>
              <button type="submit" class="btn btn-black">Issue Gift Card Code</button>
            </form>
          </div>
        </div>
      </div>
    `;
    container.querySelectorAll('#gc-amounts .chip').forEach((b) =>
      b.addEventListener('click', () => {
        amt = Number(b.dataset.amt);
        container.querySelectorAll('#gc-amounts .chip').forEach((x) => x.classList.toggle('is-selected', x === b));
      })
    );
    container.querySelector('#gc-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = `GIFT-${Math.floor(1000 + Math.random() * 9000)}`;
      setState({
        coupons: [...getState().coupons, { code, type: 'flat', value: amt, minOrder: amt, maxDiscount: amt, description: `Gift Card ${formatRs(amt)}`, active: true }],
      });
      showToast(`Issued Gift Card ${code} (${formatRs(amt)}) — redeemable at checkout!`, 'success', 6000);
      e.target.reset();
    });
    return;
  }

  // GUIDES HUB (/guides)
  if (path === '/guides') {
    const guideLinks = [
      { href: '/size-guide', kicker: 'FIT & MEASUREMENTS', title: 'Size Guide & Fit Chart', desc: 'Complete CM/IN body measurements, UK footwear scale, and how to measure yourself at home.' },
      { href: '/care-guide', kicker: 'GARMENT LONGEVITY', title: 'Garment & Leather Care', desc: 'Protocols for Japanese virgin wool, brushed cashmere, box calfskin, and silk satin ties.' },
      { href: '/materials', kicker: 'TEXTILE PROVENANCE', title: 'Materials & Craftsmanship', desc: 'Inside our small-batch Mumbai & Delhi pattern rooms and natural-fibre mills.' },
      { href: '/sustainability', kicker: 'CONSCIOUS LUXURY', title: 'Small-Batch Sustainability', desc: 'Numbered production runs, plastic-free matte paper packaging, and repair concierge.' },
      { href: '/cod-policy', kicker: 'VERIFIED DELIVERY', title: 'Cash on Delivery Guide', desc: 'Pincode checks, 4-digit phone OTP verification, and 48-hour UPI return settlements.' },
      { href: '/shipping-policy', kicker: 'LOGISTICS', title: 'Shipping & 14-Day Returns', desc: '24-hour hub dispatch, complimentary shipping above Rs 2,500, and doorstep pickup.' },
    ];
    container.innerHTML = `
      <section class="editorial-parallax-banner" aria-label="Define Your Style">
        <div class="editorial-parallax-bg" style="background-image:url('/images/editorial/full-banner-wide.jpg');"></div>
        <div class="editorial-parallax-overlay"></div>
        <div class="container editorial-parallax-inner">
          <h2 class="editorial-huge-headline">DEFINE YOUR STYLE</h2>
          <p style="max-width:520px;margin:0 auto 24px;color:rgba(255,255,255,0.82);">
            Sculpted wool coats, full-grain calfskin, and strict monochrome silhouettes engineered without excess.
          </p>
          <a href="/shop" class="btn btn-white">Browse All Pieces</a>
        </div>
      </section>
      <div class="section">
        <div class="container">
          <span class="micro-label muted">CLIENT HANDBOOK</span>
          <h1 class="display-lg" style="margin:8px 0 12px;">FAUNA Guides</h1>
          <p class="muted" style="max-width:560px;margin-bottom:32px;">Practical sizing, fabric care, material provenance, and delivery answers to help you select every piece with confidence.</p>
          <div class="products-grid cols-3">
            ${guideLinks
        .map(
          (g) => `
              <a href="${g.href}" class="card-box" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                <div>
                  <span class="micro-label muted">${g.kicker}</span>
                  <h2 style="font-size:20px;font-weight:700;margin:8px 0;">${g.title}</h2>
                  <p class="muted" style="font-size:13px;line-height:1.6;">${g.desc}</p>
                </div>
                <span class="micro-label">Read Guide →</span>
              </a>`
        )
        .join('')}
          </div>
          ${renderShopThisEditHtml(s, null, 'Shop This Edit')}
        </div>
      </div>
    `;
    bindProductCardEvents(container, { onQuickView: openQuickViewModal });
    return;
  }

  // DEDICATED SIZE GUIDE (/size-guide)
  if (path === '/size-guide') {
    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:960px;">
          <span class="micro-label muted">FIT & MEASUREMENTS</span>
          <h1 class="display-lg" style="margin:8px 0 12px;">FAUNA Size Guide</h1>
          <p class="muted" style="max-width:600px;margin-bottom:28px;">FAUNA garments follow an architectural tailored block. Between sizes? Take your usual size for a clean drape or size down for a closer shoulder line.</p>

          <div class="card-box" style="margin-bottom:28px;">
            <h2 class="display-md" style="margin-bottom:16px;">Apparel &amp; Dress Measurements</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Size</th><th>Chest (cm / in)</th><th>Waist (cm / in)</th><th>Shoulder (cm)</th><th>Hip (cm)</th><th>UK Footwear</th></tr></thead>
                <tbody>
                  <tr><td><strong>XS / 28</strong></td><td>84–88 cm (33–34.5")</td><td>68–72 cm (27–28.5")</td><td>42 cm</td><td>90–94 cm</td><td>UK 6</td></tr>
                  <tr><td><strong>S / 30</strong></td><td>89–94 cm (35–37")</td><td>73–78 cm (29–30.5")</td><td>44 cm</td><td>95–99 cm</td><td>UK 7</td></tr>
                  <tr><td><strong>M / 32</strong></td><td>95–100 cm (37.5–39.5")</td><td>79–84 cm (31–33")</td><td>46 cm</td><td>100–105 cm</td><td>UK 8–9</td></tr>
                  <tr><td><strong>L / 34</strong></td><td>101–107 cm (40–42")</td><td>85–91 cm (33.5–35.5")</td><td>48 cm</td><td>106–111 cm</td><td>UK 10</td></tr>
                  <tr><td><strong>XL / 36</strong></td><td>108–114 cm (42.5–45")</td><td>92–98 cm (36–38.5")</td><td>50 cm</td><td>112–118 cm</td><td>UK 11</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="products-grid cols-3" style="margin-bottom:24px;">
            <div class="card-box">
              <span class="micro-label muted">STEP 01 • CHEST</span>
              <h3 style="font-size:16px;font-weight:700;margin:8px 0;">Fullest Point</h3>
              <p class="muted" style="font-size:13px;line-height:1.6;">Measure horizontally across the fullest part of your chest with arms relaxed at your sides, keeping the tape parallel to the floor.</p>
            </div>
            <div class="card-box">
              <span class="micro-label muted">STEP 02 • WAIST</span>
              <h3 style="font-size:16px;font-weight:700;margin:8px 0;">Natural Narrow</h3>
              <p class="muted" style="font-size:13px;line-height:1.6;">Wrap the tape comfortably around your natural waistline above the navel without pulling tight—leave one finger of ease.</p>
            </div>
            <div class="card-box">
              <span class="micro-label muted">STEP 03 • SHOULDER</span>
              <h3 style="font-size:16px;font-weight:700;margin:8px 0;">Bone to Bone</h3>
              <p class="muted" style="font-size:13px;line-height:1.6;">Measure across the upper back from one outer shoulder bone joint to the other to confirm suit jacket and dress seam alignment.</p>
            </div>
          </div>

          <div style="display:flex;gap:12px;flex-wrap:wrap;">
            <a href="/returns-policy" class="btn btn-outline btn-sm">14-Day Free Size Exchange →</a>
            <a href="/care-guide" class="btn btn-outline btn-sm">Garment Care Guide →</a>
          </div>
          ${renderShopThisEditHtml(s, 'tailoring', 'Shop This Edit — Tailoring & Dresses')}
        </div>
      </div>
    `;
    bindProductCardEvents(container, { onQuickView: openQuickViewModal });
    return;
  }

  // DEDICATED CARE GUIDE, MATERIALS, SUSTAINABILITY
  if (path === '/care-guide' || path === '/materials' || path === '/sustainability') {
    const contentMap = {
      '/care-guide': {
        kicker: 'GARMENT LONGEVITY',
        title: 'Garment & Leather Care Guide',
        intro: 'Proper stewardship extends the architectural crispness and surface depth of monochrome natural fibres for decades.',
        cards: [
          { title: 'Japanese Virgin Wool & Blazers', body: 'Rest coats on wide contoured cedar hangers for 24 hours between wears. Spot brush vertically with a soft garment brush and dry clean strictly once per season.' },
          { title: 'Mulberry Silk & Sequin Knit', body: 'Never wring or steam metallic sequin trim directly. Air flat over a clean white cotton towel away from direct sunlight; press reverse side on cool silk setting.' },
          { title: 'French Box Calfskin & Shoes', body: 'Keep shoes on unvarnished cedar shoe trees and stuff structured leather handbags with acid-free tissue. Condition quarterly with neutral beeswax polish.' },
          { title: '120s Cotton Poplin & Merino', body: 'Hand wash knitwear cold inside-out with pH-neutral wool wash. Dry flat to preserve shoulder geometry and button tension.' },
        ],
      },
      '/materials': {
        kicker: 'TEXTILE PROVENANCE',
        title: 'Materials & Craftsmanship',
        intro: 'When colour is stripped away, only cloth drape, weave density, and internal hand-stitching remain.',
        cards: [
          { title: 'Double-Faced Wool Gabardine', body: 'Woven on archival shuttle looms in Ichinomiya, Japan with high-twist yarns that resist creasing through transit and hold razor-sharp lapels.' },
          { title: 'Full-Grain Drum-Dyed Calfskin', body: 'Vegetable-tanned hides finished with matte natural aniline waxes so scratches blend back into deep obsidian patina over years of wear.' },
          { title: 'Floating Horsehair Canvas', body: 'Instead of stiff glued fusing, tailored jackets use basted horsehair chest pieces that mold naturally to your posture.' },
          { title: 'Mumbai & New Delhi Ateliers', body: 'Every pattern is graded, cut, and bar-tacked in small numbered batches before triple-point quality inspection prior to dispatch.' },
        ],
      },
      '/sustainability': {
        kicker: 'CONSCIOUS MONOCHROME',
        title: 'Small-Batch Sustainability',
        intro: 'Rejecting fast seasonal markdown cycles lets FAUNA produce fewer, heavier, repairable garments.',
        cards: [
          { title: 'Zero Deadstock Overproduction', body: 'Each style drops in capped numbered runs based on actual atelier demand, avoiding landfill liquidation.' },
          { title: 'Mono-Material Fibres', body: 'Prioritizing unblended 100% virgin wool, organic poplin cotton, and grade-A merino makes end-of-life textile recycling straightforward.' },
          { title: 'Plastic-Free Packaging', body: 'Orders arrive in FSC-certified obsidian matte board boxes, unbleached cotton dust bags, and soy-ink tissue wraps.' },
          { title: 'Lifetime Button & Seam Repair', body: 'Complimentary horn button replacement, hem adjustments, and sequin re-anchoring at our Mumbai, Delhi, and Bengaluru spaces.' },
        ],
      },
    }[path];

    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:960px;">
          <span class="micro-label muted">${contentMap.kicker}</span>
          <h1 class="display-lg" style="margin:8px 0 12px;">${contentMap.title}</h1>
          <p class="muted" style="max-width:600px;margin-bottom:32px;font-size:15px;">${contentMap.intro}</p>
          <div class="products-grid cols-2">
            ${contentMap.cards
        .map(
          (c) => `
              <div class="card-box">
                <h2 style="font-size:18px;font-weight:700;margin-bottom:10px;">${c.title}</h2>
                <p class="muted" style="font-size:14px;line-height:1.75;">${c.body}</p>
              </div>`
        )
        .join('')}
          </div>
          ${renderShopThisEditHtml(s, null, 'Shop This Edit')}
        </div>
      </div>
    `;
    bindProductCardEvents(container, { onQuickView: openQuickViewModal });
    return;
  }

  // FAQ & HELP CENTER (grouped by topic + live search, zero distracting motion)
  if (path === '/faq' || path === '/help') {
    let q = '';
    const renderFaqPage = () => {
      const term = q.trim().toLowerCase();
      const filtered = term
        ? faqs.filter((f) => f.q.toLowerCase().includes(term) || f.a.toLowerCase().includes(term) || f.category.toLowerCase().includes(term))
        : faqs;
      const groups = [...new Set(filtered.map((f) => f.category))];

      container.innerHTML = `
        <div class="page-top-pad section">
          <div class="container" style="max-width:940px;">
            <span class="micro-label muted">CLIENT CARE</span>
            <h1 class="display-lg" style="margin:8px 0 12px;">${path === '/help' ? 'FAUNA Help Center' : 'Frequently Asked Questions'}</h1>
            <p class="muted" style="max-width:560px;margin-bottom:24px;">Clear policies on delivery timelines, Cash on Delivery verification, UPI refunds, and tailoring fit.</p>

            <div style="margin-bottom:28px;max-width:460px;">
              <input id="faq-search" class="input" type="search" value="${q.replace(/"/g, '&quot;')}" placeholder="Search answers (e.g. COD, OTP, refund, sizing)..." />
            </div>

            ${path === '/help'
          ? `<div class="products-grid cols-3" style="margin-bottom:32px;">
                    <a href="/track-order" class="card-box"><strong>Track Order →</strong><p class="muted" style="font-size:13px;margin-top:4px;">Live courier milestone timeline &amp; OTP details.</p></a>
                    <a href="/cod-policy" class="card-box"><strong>COD &amp; UPI Rules →</strong><p class="muted" style="font-size:13px;margin-top:4px;">Pincode eligibility, fees, and 48h refunds.</p></a>
                    <a href="/guides" class="card-box"><strong>Size &amp; Care Guides →</strong><p class="muted" style="font-size:13px;margin-top:4px;">Fit tables, fabric care, and material specs.</p></a>
                  </div>`
          : ''
        }

            ${groups.length === 0
          ? `<div class="card-box"><p class="muted">No FAQ entries matched "${q}".</p></div>`
          : groups
            .map(
              (grp) => `
                  <div style="margin-bottom:28px;">
                    <div class="micro-label muted" style="margin-bottom:10px;">${grp}</div>
                    <div class="card-box" style="padding:6px 24px;">
                      ${filtered
                  .filter((f) => f.category === grp)
                  .map(
                    (f) => `
                        <div class="accordion-item">
                          <button type="button" class="accordion-btn js-faq-btn"><span>${f.q}</span><span>+</span></button>
                          <div class="accordion-panel">${f.a}</div>
                        </div>`
                  )
                  .join('')}
                    </div>
                  </div>`
            )
            .join('')
        }

            <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
              <a href="/track-order" class="btn btn-black">Track Order</a>
              <a href="/cod-policy" class="btn btn-outline">COD Policy</a>
              <a href="/contact" class="btn btn-outline">Contact Support</a>
            </div>
            ${path === '/help' ? renderHowItWorksHtml() : ''}
            ${renderShopThisEditHtml(s, null, 'Shop This Edit')}
          </div>
        </div>
      `;

      const inp = container.querySelector('#faq-search');
      inp?.addEventListener('input', (e) => {
        q = e.target.value;
        const pos = inp.selectionStart;
        renderFaqPage();
        const nextInp = container.querySelector('#faq-search');
        nextInp?.focus();
        nextInp?.setSelectionRange(pos, pos);
      });
      container.querySelectorAll('.js-faq-btn').forEach((b) =>
        b.addEventListener('click', () => {
          const p = b.nextElementSibling;
          p.hidden = !p.hidden;
        })
      );
      bindProductCardEvents(container, { onQuickView: openQuickViewModal });
    };
    renderFaqPage();
    return;
  }

  // POLICIES, ABOUT, CAREERS
  const docs = {
    '/about': {
      kicker: 'THE HOUSE',
      title: 'About FAUNA',
      blocks: [
        'FAUNA is a contemporary luxury fashion house devoted to strict black-and-white proportion, architectural tailoring, and tactile leather craft.',
        'Every garment is produced in small numbered runs using Japanese wool gabardine, Italian merino, and box calfskin—delivering timeless monochrome clarity without seasonal noise.',
      ],
    },
    '/cod-policy': {
      kicker: 'VERIFIED DOORSTEP SETTLEMENT',
      title: 'Cash on Delivery (COD) Policy',
      blocks: [
        `COD Eligibility: Available across serviceable pincodes for orders between ${formatRs(s.codSettings.minOrder)} and ${formatRs(s.codSettings.maxOrder)} (First-time patron limit: ${formatRs(s.codSettings.firstTimeLimit)}).`,
        `Handling Fee & Savings: COD carries a ${s.codSettings.feeType === 'flat' ? formatRs(s.codSettings.feeValue) : s.codSettings.feeValue + '%'} fee (waived above ${formatRs(s.codSettings.freeAbove)}). Choosing UPI, Card, or Net Banking waives the fee and saves ${formatRs(s.codSettings.onlineSavings)} instantly.`,
        'OTP & Delivery Attempts: All COD orders require 4-digit phone OTP verification at checkout and a Delivery OTP at your doorstep. Up to 3 delivery attempts are made before Return-to-Origin (RTO).',
        'COD Refunds: Approved returns on COD orders are refunded directly to your verified UPI ID or bank account within 48 hours of QC inspection.',
      ],
    },
    '/shipping-policy': {
      kicker: 'LOGISTICS',
      title: 'Shipping Policy',
      blocks: [
        'Orders ship within 24 hours from Mumbai and New Delhi vaults. Express shipping is complimentary on orders above Rs 2,500.',
        'Metro deliveries arrive in 2–3 days; pan-India express takes 3–5 business days with real-time milestone tracking at /track-order.',
      ],
    },
    '/returns-policy': {
      kicker: 'CLIENT ASSURANCE',
      title: 'Returns & Refund Policy',
      blocks: [
        'Return or exchange unworn pieces with original FAUNA tags within 14 days of delivery.',
        'Prepaid orders refund to original source; COD orders remit to your saved UPI ID or bank account within 48 hours of pickup inspection.',
      ],
    },
    '/privacy': {
      kicker: 'DATA GOVERNANCE',
      title: 'Privacy Policy',
      blocks: [
        'FAUNA stores your bag, wishlist, addresses, and order history locally in your browser. Zero third-party ad trackers or external beacons are loaded.',
      ],
    },
    '/terms': {
      kicker: 'LEGAL',
      title: 'Terms of Service',
      blocks: [
        'All prices are listed in Indian Rupees (Rs) inclusive of applicable taxes. COD availability is subject to pincode risk scoring and order limits.',
      ],
    },
    '/cookie-policy': {
      kicker: 'STORAGE',
      title: 'Cookie & Local Storage Policy',
      blocks: [
        'Essential browser storage preserves your cart, wishlist, recently viewed archive, and COD verification session.',
      ],
    },
    '/careers': {
      kicker: 'JOIN THE HOUSE',
      title: 'Careers at FAUNA',
      blocks: [
        'Open Roles (Mumbai & Remote): Senior Pattern Cutter, Editorial WebGL Engineer, Luxury Client Concierge Lead.',
        'Submit your portfolio via our Contact Concierge page.',
      ],
    },
  };

  const doc = docs[path] || docs['/about'];
  const isAbout = path === '/about' || !docs[path];
  const isDeliveryInfo = path === '/cod-policy' || path === '/shipping-policy' || path === '/returns-policy';

  container.innerHTML = `
    <div class="page-top-pad section">
      <div class="container" style="max-width:${isAbout ? '1160px' : '960px'};">
        <div style="max-width:740px;">
          <span class="micro-label muted">${doc.kicker}</span>
          <h1 class="display-lg" style="margin:8px 0 24px;">${doc.title}</h1>
          <div class="card-box" style="display:flex;flex-direction:column;gap:16px;font-size:15px;line-height:1.8;">
            ${doc.blocks.map((b) => `<p>${b}</p>`).join('')}
          </div>
        </div>

        ${isAbout
      ? `<section class="split-story" style="margin-top:48px;border-radius:var(--radius-lg);overflow:hidden;">
              <div class="split-story-media">
                <img src="/images/editorial/brand-story-craft.jpg" alt="FAUNA Handcrafted Label" loading="lazy" />
              </div>
              <div class="split-story-panel">
                <span class="micro-label" style="color:var(--mid-grey);">FOUNDER &amp; HOUSE STORY</span>
                <h2 class="display-lg">Precision Without <span class="editorial-italic">Noise</span></h2>
                <p style="color:rgba(255,255,255,0.78);max-width:480px;">
                  Founded in 2026 as a strict black-and-white tailoring house, FAUNA removes fleeting color trends to focus purely on cloth weight, structural shoulder geometry, and enduring leather patina.
                </p>
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                  <a href="/gallery" class="btn btn-white">Atelier Gallery →</a>
                  <a href="/stores" class="btn btn-outline-white">Visit Flagships</a>
                </div>
              </div>
            </section>

            <section style="margin-top:56px;">
              <div class="section-header">
                <div>
                  <span class="micro-label muted">The Fauna Standard</span>
                  <h2 class="display-md">Why Choose FAUNA</h2>
                </div>
                <a href="/materials" class="btn btn-outline btn-sm">Textile Provenance →</a>
              </div>
              <div class="features-strip">
                <a href="/materials" class="feature-tile">
                  ${icons.shield}
                  <strong>Quality Materials</strong>
                  <span class="muted" style="font-size:13px;">Japanese double-faced wool, Italian merino, and full-grain French box calfskin.</span>
                </a>
                <a href="/gallery" class="feature-tile">
                  ${icons.truck}
                  <strong>Handmade Finish</strong>
                  <span class="muted" style="font-size:13px;">Numbered small-batch tailoring finished by hand in our Mumbai &amp; Delhi ateliers.</span>
                </a>
                <a href="/returns-policy" class="feature-tile">
                  ${icons.refresh}
                  <strong>Easy Returns in 7 Days</strong>
                  <span class="muted" style="font-size:13px;">Hassle-free doorstep pickup and instant UPI/bank refunds for COD &amp; prepaid orders.</span>
                </a>
                <a href="/cod-policy" class="feature-tile">
                  ${icons.cash}
                  <strong>OTP-Verified Cash on Delivery</strong>
                  <span class="muted" style="font-size:13px;">Check pincode availability upfront, confirm via OTP, and pay securely at your door.</span>
                </a>
              </div>
              <div class="press-strip" aria-label="Press Mentions" style="margin-top:36px;">
                <span class="micro-label muted">AS FEATURED IN</span>
                <span class="press-wordmark">VOGUE ARCHIVE</span>
                <span class="press-wordmark">GQ MONOLITH</span>
                <span class="press-wordmark">ELLE FAUNA</span>
                <span class="press-wordmark">DESIGN MILK</span>
                <span class="press-wordmark">WALLPAPER*</span>
              </div>
            </section>`
      : ''
    }

        ${isDeliveryInfo ? renderHowItWorksHtml() : ''}
        ${renderShopThisEditHtml(s, null, 'Shop This Edit')}
      </div>
    </div>
  `;
  bindProductCardEvents(container, { onQuickView: openQuickViewModal });
}