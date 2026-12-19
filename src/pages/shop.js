import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import noUiSlider from 'nouislider';
import { getState, formatRs } from '../store.js';
import { api } from '../api.js';
import { renderProductCard, bindProductCardEvents } from '../components/product-card.js';
import { openQuickViewModal } from '../components/modals.js';
import { closeDrawer } from '../components/drawers.js';
import { icons } from '../components/icons.js';

export async function render(container, ctx) {
  const s = getState();
  const path = ctx.path;
  const presetTag =
    path === '/new-arrivals' ? 'new' : path === '/best-sellers' ? 'bestsellers' : path === '/sale' ? 'sale' : ctx.query.tag || '';
  const presetCategory = ctx.params.slug || ctx.query.category || 'all';

  const filterState = {
    category: presetCategory,
    brand: ctx.query.brand || 'all',
    tag: presetTag,
    size: ctx.query.size || '',
    color: ctx.query.color || '',
    minPrice: Number(ctx.query.minPrice || 500),
    maxPrice: Number(ctx.query.maxPrice || 7500),
    minRating: Number(ctx.query.minRating || 0),
    codOnly: ctx.query.codOnly === '1',
    inStockOnly: ctx.query.inStockOnly === '1',
    q: ctx.query.q || '',
    sort: ctx.query.sort || 'newest',
    cols: Number(ctx.query.cols || 3),
    limit: 9,
  };

  const pageHeading =
    path === '/new-arrivals'
      ? 'New Arrivals'
      : path === '/best-sellers'
      ? 'Best Sellers'
      : path === '/sale'
      ? 'Archive Sale'
      : path === '/search'
      ? `Search: "${filterState.q || 'All Pieces'}"`
      : path === '/brands'
      ? 'Fauna Houses & Brands'
      : presetCategory !== 'all'
      ? s.categories.find((c) => c.slug === presetCategory)?.name || 'Category'
      : 'All Pieces';

  const brands = ['all', ...new Set(s.products.map((p) => p.brand))];
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'UK 8', 'UK 9', 'ONE SIZE'];
  const colors = ['Black', 'White', 'Grey', 'Cobalt'];

  const buildFilterMarkup = (prefix) => `
    <div class="filter-group">
      <div class="micro-label" style="margin-bottom:10px;">Category</div>
      <div class="chip-group">
        <button type="button" class="chip js-f-cat ${filterState.category === 'all' ? 'is-selected' : ''}" data-val="all">All</button>
        ${s.categories
          .map(
            (c) =>
              `<button type="button" class="chip js-f-cat ${filterState.category === c.slug ? 'is-selected' : ''}" data-val="${c.slug}">${c.name}</button>`
          )
          .join('')}
      </div>
    </div>

    <div class="filter-group">
      <div class="micro-label" style="margin-bottom:12px;">Price Range</div>
      <div id="${prefix}-price-slider" style="margin:14px 6px;"></div>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px;">
        <span id="${prefix}-price-min">${formatRs(filterState.minPrice)}</span>
        <span id="${prefix}-price-max">${formatRs(filterState.maxPrice)}</span>
      </div>
    </div>

    <div class="filter-group">
      <div class="micro-label" style="margin-bottom:10px;">Brand</div>
      <select class="select js-f-brand" aria-label="Filter by brand">
        ${brands.map((b) => `<option value="${b}" ${filterState.brand === b ? 'selected' : ''}>${b === 'all' ? 'All Fauna Houses' : b}</option>`).join('')}
      </select>
    </div>

    <div class="filter-group">
      <div class="micro-label" style="margin-bottom:10px;">Size</div>
      <div class="chip-group">
        ${sizes
          .map(
            (sz) =>
              `<button type="button" class="chip js-f-size ${filterState.size === sz ? 'is-selected' : ''}" data-val="${sz}">${sz}</button>`
          )
          .join('')}
      </div>
    </div>

    <div class="filter-group">
      <div class="micro-label" style="margin-bottom:10px;">Colour</div>
      <div class="chip-group">
        ${colors
          .map(
            (c) =>
              `<button type="button" class="chip js-f-color ${filterState.color === c ? 'is-selected' : ''}" data-val="${c}">${c}</button>`
          )
          .join('')}
      </div>
    </div>

    <div class="filter-group">
      <div class="micro-label" style="margin-bottom:10px;">Minimum Rating</div>
      <div class="chip-group">
        ${[0, 4, 4.5, 4.8]
          .map(
            (r) =>
              `<button type="button" class="chip js-f-rating ${filterState.minRating === r ? 'is-selected' : ''}" data-val="${r}">${r === 0 ? 'Any' : `${r}★+`}</button>`
          )
          .join('')}
      </div>
    </div>

    <div class="filter-group" style="display:flex;flex-direction:column;gap:10px;">
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
        <input type="checkbox" class="js-f-cod" ${filterState.codOnly ? 'checked' : ''} /> Cash on Delivery Eligible
      </label>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
        <input type="checkbox" class="js-f-stock" ${filterState.inStockOnly ? 'checked' : ''} /> In Stock Only
      </label>
      <button type="button" class="btn btn-outline btn-sm js-f-reset" style="margin-top:6px;">Reset Filters</button>
    </div>
  `;

  container.innerHTML = `
    <div class="page-top-pad section">
      <div class="container">
        <div style="margin-bottom:12px;font-size:12px;" class="muted">
          <a href="/">Home</a> / <span>${pageHeading}</span>
        </div>

        <div class="section-header">
          <div>
            <span class="micro-label muted">FAUNA CATALOG</span>
            <h1 class="display-lg">${pageHeading}</h1>
          </div>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="mobile-filter-open">${icons.filter} Filters</button>
            <select id="shop-sort" class="select" style="width:auto;min-height:38px;" aria-label="Sort products">
              <option value="newest" ${filterState.sort === 'newest' ? 'selected' : ''}>Sort: Newest</option>
              <option value="price-asc" ${filterState.sort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-desc" ${filterState.sort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
              <option value="rating" ${filterState.sort === 'rating' ? 'selected' : ''}>Highest Rated</option>
            </select>
            <div class="tabs-bar" aria-label="Column layout">
              ${[2, 3, 4]
                .map(
                  (c) =>
                    `<button type="button" class="tab-pill js-col-toggle ${filterState.cols === c ? 'is-active' : ''}" data-cols="${c}">${c} Col</button>`
                )
                .join('')}
            </div>
          </div>
        </div>

        ${
          path === '/search'
            ? `<form id="inline-search-form" style="margin-bottom:28px;display:flex;gap:10px;max-width:520px;flex-wrap:wrap;">
                <input id="inline-search-input" class="input" style="flex:1 1 180px;min-width:0;" type="search" value="${filterState.q}" placeholder="Search pieces, brands, categories..." />
                <button type="submit" class="btn btn-black">Search</button>
               </form>`
            : ''
        }

        <div class="shop-layout">
          <aside class="shop-sidebar" id="desktop-filters">
            ${buildFilterMarkup('desk')}
          </aside>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <div id="shop-count" class="micro-label muted">Loading pieces...</div>
              <div id="shop-active-filters" class="chip-group"></div>
            </div>
            <div id="shop-grid" class="products-grid cols-${filterState.cols}"></div>
            <div style="text-align:center;margin-top:36px;">
              <button type="button" class="btn btn-outline" id="shop-load-more" hidden>Load More Pieces</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const syncUrl = () => {
    const params = new URLSearchParams();
    if (filterState.category !== 'all' && !ctx.params.slug) params.set('category', filterState.category);
    if (filterState.brand !== 'all') params.set('brand', filterState.brand);
    if (filterState.size) params.set('size', filterState.size);
    if (filterState.color) params.set('color', filterState.color);
    if (filterState.minPrice > 500) params.set('minPrice', String(filterState.minPrice));
    if (filterState.maxPrice < 7500) params.set('maxPrice', String(filterState.maxPrice));
    if (filterState.minRating > 0) params.set('minRating', String(filterState.minRating));
    if (filterState.codOnly) params.set('codOnly', '1');
    if (filterState.inStockOnly) params.set('inStockOnly', '1');
    if (filterState.q) params.set('q', filterState.q);
    if (filterState.sort !== 'newest') params.set('sort', filterState.sort);
    const qs = params.toString();
    history.replaceState(history.state, '', qs ? `${path}?${qs}` : path);
  };

  const gridEl = container.querySelector('#shop-grid');
  const countEl = container.querySelector('#shop-count');
  const activeFiltersEl = container.querySelector('#shop-active-filters');
  const loadMoreBtn = container.querySelector('#shop-load-more');

  const renderActiveFilters = () => {
    if (!activeFiltersEl) return;
    const active = [];
    if (filterState.category !== 'all') active.push({ k: 'category', label: `Category: ${filterState.category}` });
    if (filterState.brand !== 'all') active.push({ k: 'brand', label: `Brand: ${filterState.brand}` });
    if (filterState.size) active.push({ k: 'size', label: `Size: ${filterState.size}` });
    if (filterState.color) active.push({ k: 'color', label: `Colour: ${filterState.color}` });
    if (filterState.minPrice > 500 || filterState.maxPrice < 7500) active.push({ k: 'price', label: `${formatRs(filterState.minPrice)}–${formatRs(filterState.maxPrice)}` });
    if (filterState.minRating > 0) active.push({ k: 'rating', label: `${filterState.minRating}★+` });
    if (filterState.codOnly) active.push({ k: 'cod', label: 'COD Eligible' });
    if (filterState.inStockOnly) active.push({ k: 'stock', label: 'In Stock' });
    if (filterState.q) active.push({ k: 'q', label: `"${filterState.q}"` });

    if (!active.length) {
      activeFiltersEl.innerHTML = '';
      return;
    }
    activeFiltersEl.innerHTML =
      active
        .map((a) => `<button type="button" class="chip js-clear-one" data-k="${a.k}" style="font-size:11px;">${a.label} ×</button>`)
        .join('') + `<button type="button" class="chip js-clear-all-top" style="font-size:11px;border-color:#000;">Clear All</button>`;

    activeFiltersEl.querySelectorAll('.js-clear-one').forEach((btn) =>
      btn.addEventListener('click', () => {
        const k = btn.dataset.k;
        if (k === 'category') filterState.category = 'all';
        if (k === 'brand') filterState.brand = 'all';
        if (k === 'size') filterState.size = '';
        if (k === 'color') filterState.color = '';
        if (k === 'price') { filterState.minPrice = 500; filterState.maxPrice = 7500; }
        if (k === 'rating') filterState.minRating = 0;
        if (k === 'cod') filterState.codOnly = false;
        if (k === 'stock') filterState.inStockOnly = false;
        if (k === 'q') filterState.q = '';
        container.querySelector('#desktop-filters').innerHTML = buildFilterMarkup('desk');
        bindFilterEvents(container.querySelector('#desktop-filters'), 'desk');
        refreshProducts();
      })
    );
    activeFiltersEl.querySelector('.js-clear-all-top')?.addEventListener('click', resetAll);
  };

  const refreshProducts = async () => {
    syncUrl();
    renderActiveFilters();
    gridEl.className = `products-grid cols-${filterState.cols}`;
    const list = await api.listProducts(filterState);
    countEl.textContent = `${list.length} ${list.length === 1 ? 'Piece' : 'Pieces'} Found`;

    if (list.length === 0) {
      gridEl.innerHTML = `
        <div class="card-box" style="grid-column:1/-1;text-align:center;padding:48px 24px;">
          <h3 class="display-md" style="margin-bottom:8px;">No Matching Pieces</h3>
          <p class="muted" style="margin-bottom:16px;">Try widening your price range or clearing filters.</p>
          <button type="button" class="btn btn-black" id="empty-reset">Clear All Filters</button>
        </div>
      `;
      loadMoreBtn.hidden = true;
      gridEl.querySelector('#empty-reset')?.addEventListener('click', resetAll);
      return;
    }

    const slice = list.slice(0, filterState.limit);
    gridEl.innerHTML = slice.map((p) => renderProductCard(p)).join('');
    bindProductCardEvents(gridEl, { onQuickView: openQuickViewModal });
    loadMoreBtn.hidden = slice.length >= list.length;
  };

  function resetAll() {
    filterState.category = presetCategory;
    filterState.brand = 'all';
    filterState.size = '';
    filterState.color = '';
    filterState.minPrice = 500;
    filterState.maxPrice = 7500;
    filterState.minRating = 0;
    filterState.codOnly = false;
    filterState.inStockOnly = false;
    filterState.q = '';
    filterState.limit = 9;
    container.querySelector('#desktop-filters').innerHTML = buildFilterMarkup('desk');
    bindFilterEvents(container.querySelector('#desktop-filters'), 'desk');
    refreshProducts();
  }

  function bindFilterEvents(rootEl, prefix) {
    const sliderEl = rootEl.querySelector(`#${prefix}-price-slider`);
    if (sliderEl && !sliderEl.noUiSlider) {
      noUiSlider.create(sliderEl, {
        start: [filterState.minPrice, filterState.maxPrice],
        connect: true,
        step: 100,
        range: { min: 500, max: 7500 },
      });
      sliderEl.noUiSlider.on('update', (vals) => {
        filterState.minPrice = Math.round(Number(vals[0]));
        filterState.maxPrice = Math.round(Number(vals[1]));
        rootEl.querySelector(`#${prefix}-price-min`).textContent = formatRs(filterState.minPrice);
        rootEl.querySelector(`#${prefix}-price-max`).textContent = formatRs(filterState.maxPrice);
      });
      sliderEl.noUiSlider.on('change', refreshProducts);
    }

    rootEl.querySelectorAll('.js-f-cat').forEach((b) =>
      b.addEventListener('click', () => {
        filterState.category = b.dataset.val;
        rootEl.querySelectorAll('.js-f-cat').forEach((x) => x.classList.toggle('is-selected', x === b));
        refreshProducts();
      })
    );
    rootEl.querySelector('.js-f-brand')?.addEventListener('change', (e) => {
      filterState.brand = e.target.value;
      refreshProducts();
    });
    rootEl.querySelectorAll('.js-f-size').forEach((b) =>
      b.addEventListener('click', () => {
        filterState.size = filterState.size === b.dataset.val ? '' : b.dataset.val;
        rootEl.querySelectorAll('.js-f-size').forEach((x) => x.classList.toggle('is-selected', x.dataset.val === filterState.size));
        refreshProducts();
      })
    );
    rootEl.querySelectorAll('.js-f-color').forEach((b) =>
      b.addEventListener('click', () => {
        filterState.color = filterState.color === b.dataset.val ? '' : b.dataset.val;
        rootEl.querySelectorAll('.js-f-color').forEach((x) => x.classList.toggle('is-selected', x.dataset.val === filterState.color));
        refreshProducts();
      })
    );
    rootEl.querySelectorAll('.js-f-rating').forEach((b) =>
      b.addEventListener('click', () => {
        filterState.minRating = Number(b.dataset.val);
        rootEl.querySelectorAll('.js-f-rating').forEach((x) => x.classList.toggle('is-selected', x === b));
        refreshProducts();
      })
    );
    rootEl.querySelector('.js-f-cod')?.addEventListener('change', (e) => {
      filterState.codOnly = e.target.checked;
      refreshProducts();
    });
    rootEl.querySelector('.js-f-stock')?.addEventListener('change', (e) => {
      filterState.inStockOnly = e.target.checked;
      refreshProducts();
    });
    rootEl.querySelector('.js-f-reset')?.addEventListener('click', resetAll);
  }

  bindFilterEvents(container.querySelector('#desktop-filters'), 'desk');

  container.querySelector('#shop-sort')?.addEventListener('change', (e) => {
    filterState.sort = e.target.value;
    refreshProducts();
  });

  container.querySelectorAll('.js-col-toggle').forEach((b) =>
    b.addEventListener('click', () => {
      filterState.cols = Number(b.dataset.cols);
      container.querySelectorAll('.js-col-toggle').forEach((x) => x.classList.toggle('is-active', x === b));
      refreshProducts();
    })
  );

  loadMoreBtn?.addEventListener('click', () => {
    filterState.limit += 9;
    refreshProducts();
  });

  container.querySelector('#inline-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    filterState.q = container.querySelector('#inline-search-input').value.trim();
    refreshProducts();
  });

  // Mobile Filter Drawer (GSAP slide)
  container.querySelector('#mobile-filter-open')?.addEventListener('click', () => {
    const drawerRoot = document.getElementById('drawer-root');
    if (!drawerRoot) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    drawerRoot.innerHTML = `
      <div class="overlay-backdrop">
        <aside class="drawer-panel is-left">
          <div class="drawer-header">
            <span class="micro-label">Filter Collection</span>
            <button type="button" class="icon-btn js-close-mf" aria-label="Close filters">${icons.close}</button>
          </div>
          <div class="drawer-body" id="mobile-filter-body">${buildFilterMarkup('mob')}</div>
          <div class="drawer-footer">
            <button type="button" class="btn btn-black js-close-mf" style="width:100%;">Apply Filters</button>
          </div>
        </aside>
      </div>
    `;
    const backdrop = drawerRoot.querySelector('.overlay-backdrop');
    const panel = drawerRoot.querySelector('.drawer-panel');
    if (!reduced) {
      gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
      gsap.fromTo(panel, { x: '-100%' }, { x: '0%', duration: 0.36, ease: 'power3.out' });
    }
    bindFilterEvents(drawerRoot.querySelector('#mobile-filter-body'), 'mob');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeDrawer();
    });
    drawerRoot.querySelectorAll('.js-close-mf').forEach((b) =>
      b.addEventListener('click', closeDrawer)
    );
  });

  const gsapCtx = gsap.context(async () => {
    await refreshProducts();
  }, container);

  return () => {
    gsapCtx.revert();
    ScrollTrigger.getAll().forEach((t) => {
      if (container.contains(t.trigger)) t.kill();
    });
  };
}