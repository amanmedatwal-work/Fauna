import { Chart, registerables } from 'chart.js';
import { getState, setState, formatRs, resetDemoStore } from '../store.js';
import { api } from '../api.js';
import { showToast } from '../components/toast.js';
import { openConfirmModal } from '../components/modals.js';
import {
  renderQrSvg,
  svgToImageData,
  downloadQrPngFromSvg,
  downloadSvgString,
  CENTER_MARK_RATIO,
} from '../lib/qr.js';
import { decodeQrFromImageData } from '../lib/qr-decode.js';
import {
  WASH_CARE_OPTIONS,
  getPassportData,
  generatePassportCode,
  signPassportToken,
  buildPassportPath,
  buildPassportQrUrl,
  formatPassportDate,
  formatAdminTokenPreview,
  generateNextProductId,
  openPrintLabelDialog,
  escapeHtml,
} from '../lib/passport.js';

Chart.register(...registerables);

export async function render(container, ctx) {
  const s = getState();
  const isOrderDetail = ctx.path.startsWith('/admin/order/');
  const isProductEdit = ctx.path.startsWith('/admin/product-edit/');
  let section = isOrderDetail
    ? 'order-detail'
    : isProductEdit
      ? 'product-form'
      : ctx.params.section || (s.adminAuthenticated ? 'dashboard' : 'login');

  if (!s.adminAuthenticated) {
    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:460px;">
          <div class="card-box" style="padding:36px;">
            <span class="micro-label muted">INTERNAL ACCESS</span>
            <h1 class="display-md" style="margin:8px 0 18px;">Admin Studio Sign In</h1>
            <form id="admin-login-form">
              <div class="field"><label>Admin Email</label><input class="input" value="admin@fauna.in" required /></div>
              <div class="field"><label>Passcode</label><input class="input" type="password" value="faunaadmin" required /></div>
              <button type="submit" class="btn btn-black" style="width:100%;">Enter Admin Studio</button>
            </form>
          </div>
        </div>
      </div>
    `;
    container.querySelector('#admin-login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      setState({ adminAuthenticated: true });
      showToast('Admin Studio unlocked.', 'success');
      ctx.navigate('/admin/dashboard');
    });
    return;
  }

  if (section === 'login') {
    section = 'dashboard';
  }

  const sidebarLinks = [
    { id: 'dashboard', label: 'Dashboard & Charts', href: '/admin/dashboard' },
    { id: 'products', label: `Products (${s.products.length})`, href: '/admin/products' },
    { id: 'product-form', label: '+ Add / Edit Product', href: '/admin/product-form' },
    { id: 'orders', label: `Orders & COD Queue (${s.orders.length})`, href: '/admin/orders' },
    { id: 'customers', label: 'Customers & Blocklist', href: '/admin/customers' },
    { id: 'coupons', label: 'Coupons', href: '/admin/coupons' },
    { id: 'banners', label: 'Banners', href: '/admin/banners' },
    { id: 'reviews', label: 'Reviews', href: '/admin/reviews' },
    { id: 'cod-settings', label: 'COD Settings & Rules', href: '/admin/cod-settings' },
    { id: 'reports', label: 'COD & RTO Reports', href: '/admin/reports' },
    { id: 'settings', label: 'Store Settings', href: '/admin/settings' },
  ];

  const codOrders = s.orders.filter((o) => o.paymentMethod.includes('COD'));
  const prepaidOrders = s.orders.filter((o) => !o.paymentMethod.includes('COD'));
  const totalRevenue = s.orders.reduce((sum, o) => sum + (o.status === 'Cancelled' ? 0 : o.total), 0);
  const cashPending = codOrders.filter((o) => !o.cashCollected && o.status !== 'Cancelled' && o.status !== 'RTO').reduce((a, b) => a + b.total, 0);
  const rtoCount = s.orders.filter((o) => o.status === 'RTO').length;

  let bodyHtml = '';
  let activeCharts = [];

  if (section === 'dashboard') {
    bodyHtml = `
      <div class="kpi-grid" style="margin-bottom:24px;">
        <div class="card-box"><div class="micro-label muted">Total Revenue</div><div class="display-md" style="margin-top:6px;">${formatRs(totalRevenue)}</div></div>
        <div class="card-box"><div class="micro-label muted">Total Orders</div><div class="display-md" style="margin-top:6px;">${s.orders.length}</div></div>
        <div class="card-box"><div class="micro-label muted">COD Cash Pending</div><div class="display-md" style="margin-top:6px;">${formatRs(cashPending)}</div></div>
        <div class="card-box"><div class="micro-label muted">RTO Rate</div><div class="display-md" style="margin-top:6px;">${s.orders.length ? Math.round((rtoCount / s.orders.length) * 100) : 0}%</div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;">
        <div class="card-box">
          <div class="micro-label" style="margin-bottom:12px;">Weekly Sales Trajectory (Rs)</div>
          <canvas id="adm-sales-chart" height="200"></canvas>
        </div>
        <div class="card-box">
          <div class="micro-label" style="margin-bottom:12px;">COD vs Prepaid Ratio</div>
          <canvas id="adm-cod-chart" height="200"></canvas>
        </div>
      </div>
    `;
  } else if (section === 'products') {
    bodyHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h2 class="display-md">Catalog Inventory</h2>
        <a href="/admin/product-form" class="btn btn-black btn-sm">+ Add Product</a>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>COD</th><th>Actions</th></tr></thead>
          <tbody>
            ${s.products
        .map(
          (p) => `
              <tr>
                <td><code class="adm-id-code">${escapeHtml(p.productId || '—')}</code></td>
                <td><strong>${escapeHtml(p.name)}</strong></td>
                <td style="text-transform:capitalize;">${escapeHtml(p.category)}</td>
                <td>${formatRs(p.price)}</td>
                <td>${p.stock}</td>
                <td>${p.codEligible ? 'Yes' : 'Prepaid Only'}</td>
                <td style="display:flex;gap:6px;flex-wrap:wrap;">
                  <a href="/admin/product-edit/${p.id}" class="btn btn-outline btn-sm">Edit</a>
                  <a href="/admin/product-edit/${p.id}?tab=passport" class="btn btn-outline btn-sm">Passport</a>
                  <button type="button" class="btn btn-outline btn-sm js-adm-del-prod" data-id="${p.id}">Delete</button>
                </td>
              </tr>
            `
        )
        .join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (section === 'product-form') {
    const editing = isProductEdit ? s.products.find((p) => p.id === ctx.params.id) : null;
    const activeTab = ctx.query?.tab === 'passport' ? 'passport' : 'details';
    const passport = editing
      ? getPassportData(editing)
      : {
          productId: generateNextProductId(s.products, 'tailoring'),
          passportCode: generatePassportCode(s.products),
          animalInspiration: '[VERIFY]',
          fabric: '[VERIFY with supplier]',
          fabricWeightGsm: '[VERIFY with supplier]',
          manufacturedIn: '[VERIFY with supplier]',
          washCare: [{ code: 'verify', label: '[VERIFY with supplier]' }],
          authenticityToken: '',
          verifiedAt: '',
          sizeGuide: [{ label: 'One Size', length: '[VERIFY]', width: '[VERIFY]', knot: '[VERIFY]' }],
          qrGeneratedAt: '',
          qrVersion: 1,
        };
    const washCodes = new Set((passport.washCare || []).map((w) => (typeof w === 'string' ? w : w.code)));
    const hasQrPreview = Boolean(editing && passport.passportCode && passport.authenticityToken);
    const previewQrUrl = hasQrPreview ? buildPassportQrUrl(editing) : '';
    const initialCenterMark = editing ? (editing.qrCenterMark !== false) : true;
    const initialStoredSvg =
      hasQrPreview && editing.qrSvg && editing.qrSvgVersion === passport.qrVersion && editing.qrSvgCode === passport.passportCode
        ? editing.qrSvg
        : hasQrPreview
          ? renderQrSvg(previewQrUrl, {
              ecLevel: 'H',
              quietZone: 4,
              pixelSize: 512,
              centerMark: initialCenterMark,
              alt: 'Scan to verify your FAUNA piece',
            })
          : '';
    const previewQrSvg = initialStoredSvg;
    const previewMarkLabel = initialCenterMark
      ? `FAUNA F (${Math.round(CENTER_MARK_RATIO * 100)}% fixed)`
      : 'Plain (no mark)';

    bodyHtml = `
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
          <div>
            <h2 class="display-md">${editing ? `Edit: ${escapeHtml(editing.name)}` : 'Add New Product'}</h2>
            ${editing ? `<div class="muted" style="font-size:12px;margin-top:4px;">Passport ID: <code>${escapeHtml(passport.productId)}</code> • QR v${passport.qrVersion}</div>` : ''}
          </div>
          <div class="tabs-bar" role="tablist" aria-label="Product editor tabs">
            <button type="button" role="tab" aria-selected="${activeTab === 'details'}" class="tab-pill js-adm-prod-tab ${activeTab === 'details' ? 'is-active' : ''}" data-tab="details">Details</button>
            <button type="button" role="tab" aria-selected="${activeTab === 'passport'}" class="tab-pill js-adm-prod-tab ${activeTab === 'passport' ? 'is-active' : ''}" data-tab="passport">Passport</button>
          </div>
        </div>

        <form id="adm-prod-form" data-editing-id="${editing?.id || ''}">
          <div id="adm-tab-details" ${activeTab !== 'details' ? 'hidden' : ''}>
            <div class="form-grid-2">
              <div class="field"><label>Product Name</label><input class="input" name="name" value="${escapeHtml(editing?.name || '')}" required /></div>
              <div class="field"><label>Brand</label><input class="input" name="brand" value="${escapeHtml(editing?.brand || 'FAUNA')}" required /></div>
              <div class="field"><label>Category</label>
                <select class="select" name="category">
                  ${s.categories.map((c) => `<option value="${c.slug}" ${editing?.category === c.slug ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label>Price (Rs)</label><input class="input" type="number" name="price" value="${editing?.price || 2999}" required /></div>
              <div class="field"><label>Stock</label><input class="input" type="number" name="stock" value="${editing?.stock ?? 15}" required /></div>
              <div class="field"><label>Sizes (comma-separated)</label><input class="input" name="sizes" value="${escapeHtml((editing?.sizes || ['S', 'M', 'L']).join(','))}" required /></div>
            </div>
            <div class="field"><label>Description</label><textarea class="textarea" name="description" rows="3" required>${escapeHtml(editing?.description || '')}</textarea></div>
            <label style="display:flex;gap:8px;align-items:center;margin-bottom:18px;">
              <input type="checkbox" name="codEligible" ${editing?.codEligible ?? true ? 'checked' : ''} /> Cash on Delivery Eligible
            </label>
            <button type="submit" class="btn btn-black">${editing ? 'Save Product Changes' : 'Create Product'}</button>
          </div>

          <div id="adm-tab-passport" ${activeTab !== 'passport' ? 'hidden' : ''}>
            <div id="adm-qr-updated-banner" class="adm-qr-banner" hidden role="status" aria-live="polite">
              <strong>QR updated</strong> — Passport version incremented and authenticity signature refreshed.
            </div>

            <div class="adm-passport-grid">
              <div>
                <div class="form-grid-2">
                  <div class="field">
                    <label for="adm-pp-id">Internal Product ID (Admin only)</label>
                    <input id="adm-pp-id" class="input" name="productId" value="${escapeHtml(passport.productId)}" placeholder="FNA-TIE-0001" required />
                  </div>
                  <div class="field">
                    <label for="adm-pp-code">Opaque Passport Code (Used in QR URL)</label>
                    <input id="adm-pp-code" class="input" name="passportCode" value="${escapeHtml(passport.passportCode)}" readonly />
                  </div>
                  <div class="field">
                    <label for="adm-pp-animal">Animal Inspiration (Admin note)</label>
                    <input id="adm-pp-animal" class="input" name="animalInspiration" value="${escapeHtml(passport.animalInspiration)}" placeholder="[VERIFY]" />
                  </div>
                  <div class="field">
                    <label for="adm-pp-fabric">Fabric</label>
                    <input id="adm-pp-fabric" class="input" name="fabric" value="${escapeHtml(passport.fabric)}" placeholder="100% silk, hand-finished" />
                  </div>
                  <div class="field">
                    <label for="adm-pp-gsm">Fabric Weight (GSM)</label>
                    <input id="adm-pp-gsm" class="input" name="fabricWeightGsm" value="${escapeHtml(passport.fabricWeightGsm)}" placeholder="[VERIFY with supplier]" />
                  </div>
                  <div class="field">
                    <label for="adm-pp-origin">Manufactured In</label>
                    <input id="adm-pp-origin" class="input" name="manufacturedIn" value="${escapeHtml(passport.manufacturedIn)}" placeholder="[VERIFY with supplier]" />
                  </div>
                </div>

                <div class="field">
                  <label>Wash Care (icons + text)</label>
                  <div class="adm-wash-grid">
                    ${WASH_CARE_OPTIONS.map(
                      (opt) => `
                        <label class="adm-wash-check">
                          <input type="checkbox" name="washCare" value="${opt.code}" ${washCodes.has(opt.code) ? 'checked' : ''} />
                          ${opt.svg}
                          <span>${escapeHtml(opt.label)}</span>
                        </label>
                      `
                    ).join('')}
                  </div>
                </div>

                <div class="form-grid-2">
                  <div class="field">
                    <label for="adm-pp-verified-at">Verified Date</label>
                    <input id="adm-pp-verified-at" class="input" type="date" name="verifiedAt" value="${escapeHtml((passport.verifiedAt || '').slice(0, 10))}" />
                  </div>
                  <div class="field">
                    <label>Signed Token Preview (demo HMAC-SHA256)</label>
                    <input class="input" id="adm-pp-token-preview" value="${escapeHtml(editing ? formatAdminTokenPreview(editing) : 'Generated on save')}" readonly />
                  </div>
                </div>

                <div class="field">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <label style="margin:0;">Size Guide Rows (Length / Width / Knot)</label>
                    <button type="button" class="btn btn-outline btn-sm" id="adm-add-size-row">+ Add Row</button>
                  </div>
                  <div class="table-wrap">
                    <table class="data-table" id="adm-size-guide-table">
                      <thead>
                        <tr><th>Size Label</th><th>Length</th><th>Width</th><th>Knot</th><th></th></tr>
                      </thead>
                      <tbody>
                        ${passport.sizeGuide
                          .map(
                            (row) => `
                              <tr class="adm-size-row">
                                <td><input class="input js-sg-label" value="${escapeHtml(row.label)}" placeholder="One Size" /></td>
                                <td><input class="input js-sg-length" value="${escapeHtml(row.length)}" placeholder="[VERIFY]" /></td>
                                <td><input class="input js-sg-width" value="${escapeHtml(row.width)}" placeholder="[VERIFY]" /></td>
                                <td><input class="input js-sg-knot" value="${escapeHtml(row.knot)}" placeholder="[VERIFY]" /></td>
                                <td><button type="button" class="btn btn-outline btn-sm js-sg-remove" aria-label="Remove row">×</button></td>
                              </tr>
                            `
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
                  <button type="submit" class="btn btn-black">${editing ? 'Save Passport & Update QR' : 'Create Product & Passport'}</button>
                  ${editing ? `<a href="${buildPassportPath(editing)}" class="btn btn-outline" id="adm-open-passport-link">Open Passport Page</a>` : ''}
                </div>
              </div>

              <!-- QR Preview & Print Controls -->
              <aside class="adm-qr-panel">
                <div class="micro-label" style="margin-bottom:8px;">QR Code Preview</div>
                <div class="adm-qr-preview-box" id="adm-qr-preview-box">
                  ${hasQrPreview ? previewQrSvg : `<div class="muted" style="font-size:12px;text-align:center;padding:24px;">Click "Generate QR" to create a signed QR code.</div>`}
                </div>
                <div class="adm-qr-meta" id="adm-qr-meta">
                  <div><strong>Internal ID:</strong> <code id="adm-meta-id">${escapeHtml(passport.productId)}</code></div>
                  <div><strong>Passport Code:</strong> <code id="adm-meta-code">${escapeHtml(passport.passportCode)}</code></div>
                  <div><strong>Version:</strong> <span id="adm-meta-ver">v${passport.qrVersion}</span></div>
                  <div><strong>Generated:</strong> <span id="adm-meta-gen">${passport.qrGeneratedAt ? formatPassportDate(passport.qrGeneratedAt) : 'Not generated'}</span></div>
                  <div><strong>ECC:</strong> <span id="adm-meta-ecc">Level H (~30%) · 4-mod quiet zone</span></div>
                  <div><strong>Centre mark:</strong> <span id="adm-meta-mark">${previewMarkLabel}</span></div>
                </div>
                <div class="adm-qr-actions">
                  <button type="button" class="btn btn-black btn-sm" id="adm-gen-qr-btn">Generate QR with FAUNA mark</button>
                  <button type="button" class="btn btn-outline btn-sm" id="adm-gen-plain-qr-btn">Generate plain QR</button>
                  <button type="button" class="btn btn-outline btn-sm" id="adm-scan-test-btn" ${!hasQrPreview ? 'disabled' : ''}>Scan test</button>
                  <button type="button" class="btn btn-outline btn-sm" id="adm-dl-svg-btn" ${!hasQrPreview ? 'disabled' : ''}>Download SVG (print)</button>
                  <button type="button" class="btn btn-outline btn-sm" id="adm-dl-png-btn" ${!hasQrPreview ? 'disabled' : ''}>Download PNG (1024px)</button>
                  <button type="button" class="btn btn-outline btn-sm" id="adm-print-label-btn" ${!hasQrPreview ? 'disabled' : ''}>Print tag label</button>
                  ${editing ? `<button type="button" class="btn btn-outline btn-sm" id="adm-reset-code-btn" style="color:var(--error);border-color:rgba(192,57,43,0.45);">Reset passport code</button>` : ''}
                </div>
                <div id="adm-scan-test-result" class="adm-scan-result" hidden role="status" aria-live="polite"></div>
                <p class="muted" style="font-size:11px;margin-top:10px;line-height:1.45;">
                  ECC H enforced with fixed 16% FAUNA &ldquo;F&rdquo; mark. Print back bottom-right on matte white paper at ≥ 2.5 cm × 2.5 cm (3 cm preferred, ≥ 300 dpi SVG).
                </p>
              </aside>
            </div>
          </div>
        </form>
      </div>
    `;
  } else if (section === 'orders') {
    const filter = ctx.query.filter || 'all';
    const filteredOrders = s.orders.filter((o) => {
      if (filter === 'cod') return o.paymentMethod.includes('COD');
      if (filter === 'prepaid') return !o.paymentMethod.includes('COD');
      if (filter === 'pending') return o.paymentStatus === 'Pending';
      if (filter === 'rto') return o.status === 'RTO' || o.status === 'Cancelled';
      if (filter === 'cash') return o.cashCollected;
      return true;
    });

    bodyHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
        <h2 class="display-md">Orders &amp; COD Confirmation Queue</h2>
        <div class="tabs-bar">
          ${[
        ['all', 'All'],
        ['cod', 'COD'],
        ['prepaid', 'Prepaid'],
        ['pending', 'Pending'],
        ['rto', 'Refused/RTO'],
        ['cash', 'Cash Received'],
      ]
        .map(([k, lbl]) => `<a href="/admin/orders?filter=${k}" class="tab-pill ${filter === k ? 'is-active' : ''}">${lbl}</a>`)
        .join('')}
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th>Total</th><th>Risk</th><th>Status</th><th>COD Actions</th></tr></thead>
          <tbody>
            ${filteredOrders
        .map(
          (o) => `
              <tr>
                <td><a href="/admin/order/${o.id}" style="text-decoration:underline;font-weight:700;">${o.id}</a></td>
                <td>${o.customerName}<br/><small class="muted">${o.customerPhone}</small></td>
                <td>${o.paymentMethod}<br/><small class="muted">${o.paymentStatus}</small></td>
                <td>${formatRs(o.total)}</td>
                <td><span class="cod-micro-badge">${o.riskScore || 15}/100</span></td>
                <td><strong>${o.status}</strong></td>
                <td style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-black btn-sm js-adm-confirm-cod" data-id="${o.id}">Confirm</button>
                  <button type="button" class="btn btn-outline btn-sm js-adm-ship" data-id="${o.id}">Ship</button>
                  <button type="button" class="btn btn-outline btn-sm js-adm-wa" data-id="${o.id}">WhatsApp</button>
                  <button type="button" class="btn btn-outline btn-sm js-adm-cancel" data-id="${o.id}">Cancel</button>
                </td>
              </tr>
            `
        )
        .join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (section === 'order-detail') {
    const o = s.orders.find((x) => x.id === ctx.params.id);
    bodyHtml = !o
      ? `<div class="card-box"><p>Order not found.</p></div>`
      : `
      <div class="card-box">
        <a href="/admin/orders" class="micro-label muted">← Back to Orders</a>
        <h2 class="display-md" style="margin:8px 0;">${o.id} — ${o.status}</h2>
        <p class="muted">Customer: ${o.customerName} (+91 ${o.customerPhone}) • Risk Score: <strong>${o.riskScore}/100</strong> • Delivery OTP: <strong>${o.deliveryOtp}</strong></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 0;">
          ${['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'RTO', 'Cancelled']
        .map((st) => `<button type="button" class="btn btn-outline btn-sm js-adm-set-st" data-id="${o.id}" data-st="${st}">${st}</button>`)
        .join('')}
        </div>
        <div class="card-box" style="background:var(--off-white);">
          <strong>Courier Cash Collection:</strong> ${o.cashCollected ? 'Collected' : 'Pending'} •
          <strong>Remitted to Brand:</strong> ${o.remittedToBrand ? 'Yes' : 'Pending'}
          ${!o.remittedToBrand && o.cashCollected ? `<button type="button" class="btn btn-black btn-sm" id="adm-remit-btn" data-id="${o.id}" style="margin-left:10px;">Mark Remitted</button>` : ''}
        </div>
      </div>
    `;
  } else if (section === 'customers') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Customers &amp; COD Blocklist</h2>
        <p class="muted" style="margin-bottom:12px;">Blocklisted Phones: ${s.codSettings.blocklistedPhones.join(', ') || 'None'}</p>
        <form id="adm-block-form" style="display:flex;gap:10px;max-width:420px;margin-bottom:20px;">
          <input class="input" id="adm-block-phone" maxlength="10" placeholder="10-digit phone to block" required />
          <button type="submit" class="btn btn-black btn-sm">Add to Blocklist</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Phone</th><th>Orders</th><th>Refusals</th></tr></thead>
            <tbody>${s.users.map((u) => `<tr><td>${u.name}</td><td>${u.phone}</td><td>${u.ordersCount}</td><td>${u.refusals}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  } else if (section === 'coupons') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Coupons Manager</h2>
        <form id="adm-coupon-form" class="form-grid-coupon" style="margin-bottom:20px;">
          <div class="field" style="margin:0;"><label>Code</label><input class="input" name="code" placeholder="VIP25" required /></div>
          <div class="field" style="margin:0;"><label>Percent %</label><input class="input" type="number" name="value" value="15" required /></div>
          <div class="field" style="margin:0;"><label>Min Order</label><input class="input" type="number" name="minOrder" value="2000" required /></div>
          <button type="submit" class="btn btn-black btn-sm">Add Coupon</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Code</th><th>Description</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${s.coupons.map((c) => `<tr><td><strong>${c.code}</strong></td><td>${c.description}</td><td>${c.active ? 'Active' : 'Paused'}</td><td><button type="button" class="btn btn-outline btn-sm js-tog-coupon" data-code="${c.code}">Toggle</button></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (section === 'banners') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Promotional Banners</h2>
        ${s.banners
        .map(
          (b) => `
          <div class="card-box" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
            <div><strong>${b.title}</strong><div class="muted" style="font-size:13px;">${b.subtitle}</div></div>
            <button type="button" class="btn btn-outline btn-sm js-tog-banner" data-id="${b.id}">${b.active ? 'Active' : 'Disabled'}</button>
          </div>
        `
        )
        .join('')}
      </div>
    `;
  } else if (section === 'reviews') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Patron Reviews (${s.reviews.length})</h2>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${s.reviews
        .map(
          (r) => `
            <div class="card-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div><strong>${r.title}</strong> (${r.rating}★ by ${r.author})<div class="muted" style="font-size:12px;">${r.comment}</div></div>
              <button type="button" class="btn btn-outline btn-sm js-del-rev" data-id="${r.id}">Remove</button>
            </div>
          `
        )
        .join('')}
        </div>
      </div>
    `;
  } else if (section === 'cod-settings') {
    const c = s.codSettings;
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">COD Rules &amp; Configuration</h2>
        <form id="adm-cod-form">
          <label style="display:flex;gap:8px;align-items:center;margin-bottom:14px;">
            <input type="checkbox" name="enabled" ${c.enabled ? 'checked' : ''} /> Enable Cash on Delivery Globally
          </label>
          <div class="form-grid-3">
            <div class="field"><label>Min COD Order (Rs)</label><input class="input" type="number" name="minOrder" value="${c.minOrder}" /></div>
            <div class="field"><label>Max COD Order (Rs)</label><input class="input" type="number" name="maxOrder" value="${c.maxOrder}" /></div>
            <div class="field"><label>First-Time Limit (Rs)</label><input class="input" type="number" name="firstTimeLimit" value="${c.firstTimeLimit}" /></div>
            <div class="field"><label>COD Fee Type</label><select class="select" name="feeType"><option value="flat" ${c.feeType === 'flat' ? 'selected' : ''}>Flat (Rs)</option><option value="percent" ${c.feeType === 'percent' ? 'selected' : ''}>Percent (%)</option></select></div>
            <div class="field"><label>COD Fee Value</label><input class="input" type="number" name="feeValue" value="${c.feeValue}" /></div>
            <div class="field"><label>Free COD Above (Rs)</label><input class="input" type="number" name="freeAbove" value="${c.freeAbove}" /></div>
            <div class="field"><label>Online Savings Nudge (Rs)</label><input class="input" type="number" name="onlineSavings" value="${c.onlineSavings}" /></div>
            <div class="field"><label>Max Refusals Allowed</label><input class="input" type="number" name="maxRefusalsAllowed" value="${c.maxRefusalsAllowed}" /></div>
            <div class="field"><label>Partial COD Advance (Rs)</label><input class="input" type="number" name="partialValue" value="${c.partialValue}" /></div>
          </div>
          <label style="display:flex;gap:8px;align-items:center;margin-bottom:16px;">
            <input type="checkbox" name="partialCodEnabled" ${c.partialCodEnabled ? 'checked' : ''} /> Require Partial Online Advance for COD Orders
          </label>
          <button type="submit" class="btn btn-black">Save COD Rules</button>
        </form>
      </div>
    `;
  } else if (section === 'reports') {
    const riskyPins = s.pincodes.filter((p) => p.riskLevel === 'HIGH' || !p.codAvailable);
    const pendingRemit = codOrders.filter((o) => o.cashCollected && !o.remittedToBrand);
    bodyHtml = `
      <div class="card-box" style="margin-bottom:20px;">
        <h2 class="display-md" style="margin-bottom:12px;">COD Risk, RTO &amp; Courier Reconciliation</h2>
        <div class="kpi-grid" style="margin-bottom:20px;">
          <div class="card-box"><div class="micro-label muted">COD Orders</div><div class="display-md">${codOrders.length}</div></div>
          <div class="card-box"><div class="micro-label muted">Prepaid Orders</div><div class="display-md">${prepaidOrders.length}</div></div>
          <div class="card-box"><div class="micro-label muted">Pending Cash</div><div class="display-md">${formatRs(cashPending)}</div></div>
          <div class="card-box"><div class="micro-label muted">Unremitted</div><div class="display-md">${pendingRemit.length}</div></div>
        </div>
        <div class="micro-label" style="margin-bottom:8px;">Risky / COD-Restricted Pincodes</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">
          ${riskyPins.map((p) => `<span class="cod-micro-badge">${p.pincode} (${p.city}) — ${p.riskLevel}</span>`).join('')}
        </div>
        <div class="micro-label" style="margin-bottom:8px;">Courier Remittance Ledger</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Order ID</th><th>Amount</th><th>Cash Collected</th><th>Remitted</th></tr></thead>
            <tbody>
              ${codOrders.map((o) => `<tr><td>${o.id}</td><td>${formatRs(o.total)}</td><td>${o.cashCollected ? 'Yes' : 'No'}</td><td>${o.remittedToBrand ? 'Settled' : 'Pending'}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (section === 'settings') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:14px;">Atelier Store Settings</h2>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <a href="/maintenance" class="btn btn-outline">Preview Maintenance Page</a>
          <button type="button" class="btn btn-black" id="adm-reset-demo">Reset Demo Store Data</button>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="page-top-pad section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">ATELIER OPERATIONS</span>
            <h1 class="display-lg">Admin Studio</h1>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="adm-logout">Lock Admin</button>
        </div>

        <div class="admin-layout">
          <aside class="sidebar-nav">
            ${sidebarLinks.map((l) => `<a href="${l.href}" class="${section === l.id ? 'is-active' : ''}">${l.label}</a>`).join('')}
          </aside>
          <div>${bodyHtml}</div>
        </div>
      </div>
    </div>
  `;

  // Charts on Dashboard
  if (section === 'dashboard') {
    const c1 = container.querySelector('#adm-sales-chart');
    const c2 = container.querySelector('#adm-cod-chart');
    if (c1) {
      activeCharts.push(
        new Chart(c1, {
          type: 'line',
          data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
              {
                label: 'Sales (Rs)',
                data: [4200, 7800, 6100, 9400, 12300, 15900, Math.max(8500, totalRevenue)],
                borderColor: '#000000',
                backgroundColor: 'rgba(0,0,0,0.08)',
                fill: true,
                tension: 0.35,
              },
            ],
          },
          options: { plugins: { legend: { display: false } } },
        })
      );
    }
    if (c2) {
      activeCharts.push(
        new Chart(c2, {
          type: 'doughnut',
          data: {
            labels: ['Cash on Delivery', 'Prepaid Online'],
            datasets: [
              {
                data: [Math.max(1, codOrders.length), Math.max(1, prepaidOrders.length)],
                backgroundColor: ['#000000', '#D4D4D4'],
              },
            ],
          },
        })
      );
    }
  }

  // Bind Admin Actions
  container.querySelector('#adm-logout')?.addEventListener('click', () => {
    setState({ adminAuthenticated: false });
    ctx.navigate('/admin/login');
  });

  container.querySelectorAll('.js-adm-del-prod').forEach((b) =>
    b.addEventListener('click', () => {
      setState({ products: getState().products.filter((p) => p.id !== b.dataset.id) });
      showToast('Product deleted.', 'info');
      render(container, ctx);
    })
  );

  // Product editor tab switching, size guide row editing, QR generation, PNG/SVG downloads, and print label
  container.querySelectorAll('.js-adm-prod-tab').forEach((btn) =>
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      container.querySelectorAll('.js-adm-prod-tab').forEach((b) => {
        const active = b.dataset.tab === targetTab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      const det = container.querySelector('#adm-tab-details');
      const pp = container.querySelector('#adm-tab-passport');
      if (det) det.hidden = targetTab !== 'details';
      if (pp) pp.hidden = targetTab !== 'passport';
    })
  );

  const sizeTableBody = container.querySelector('#adm-size-guide-table tbody');
  const bindRemoveSizeRow = (scope) => {
    scope.querySelectorAll('.js-sg-remove').forEach((btn) =>
      btn.addEventListener('click', () => {
        const rows = sizeTableBody?.querySelectorAll('.adm-size-row') || [];
        if (rows.length <= 1) return showToast('Keep at least one size guide row.', 'info');
        btn.closest('tr')?.remove();
      })
    );
  };
  if (sizeTableBody) bindRemoveSizeRow(sizeTableBody);

  container.querySelector('#adm-add-size-row')?.addEventListener('click', () => {
    if (!sizeTableBody) return;
    const tr = document.createElement('tr');
    tr.className = 'adm-size-row';
    tr.innerHTML = `
      <td><input class="input js-sg-label" value="" placeholder="Size label" /></td>
      <td><input class="input js-sg-length" value="[VERIFY]" placeholder="[VERIFY]" /></td>
      <td><input class="input js-sg-width" value="[VERIFY]" placeholder="[VERIFY]" /></td>
      <td><input class="input js-sg-knot" value="[VERIFY]" placeholder="[VERIFY]" /></td>
      <td><button type="button" class="btn btn-outline btn-sm js-sg-remove" aria-label="Remove row">×</button></td>
    `;
    sizeTableBody.appendChild(tr);
    bindRemoveSizeRow(tr);
  });

  const collectPassportFormValues = (form) => {
    const fd = new FormData(form);
    const productId = String(fd.get('productId') || '').trim().toUpperCase();
    const passportCode = String(fd.get('passportCode') || '').trim() || generatePassportCode(getState().products);
    const animalInspiration = String(fd.get('animalInspiration') || '[VERIFY]').trim() || '[VERIFY]';
    const fabric = String(fd.get('fabric') || '[VERIFY with supplier]').trim() || '[VERIFY with supplier]';
    const fabricWeightGsm = String(fd.get('fabricWeightGsm') || '[VERIFY with supplier]').trim() || '[VERIFY with supplier]';
    const manufacturedIn = String(fd.get('manufacturedIn') || '[VERIFY with supplier]').trim() || '[VERIFY with supplier]';
    const selectedWashCodes = fd.getAll('washCare').map((v) => String(v));
    const washCare = selectedWashCodes.length
      ? selectedWashCodes.map((code) => {
          const found = WASH_CARE_OPTIONS.find((o) => o.code === code);
          return { code, label: found?.label || code };
        })
      : [{ code: 'verify', label: '[VERIFY with supplier]' }];
    const verifiedAtRaw = String(fd.get('verifiedAt') || '').trim();
    const verifiedAt = verifiedAtRaw ? new Date(`${verifiedAtRaw}T00:00:00.000Z`).toISOString() : '';

    const sizeGuide = Array.from(form.querySelectorAll('.adm-size-row')).map((tr) => ({
      label: tr.querySelector('.js-sg-label')?.value.trim() || 'Standard',
      length: tr.querySelector('.js-sg-length')?.value.trim() || '[VERIFY]',
      width: tr.querySelector('.js-sg-width')?.value.trim() || '[VERIFY]',
      knot: tr.querySelector('.js-sg-knot')?.value.trim() || '[VERIFY]',
    }));

    return { productId, passportCode, animalInspiration, fabric, fabricWeightGsm, manufacturedIn, washCare, verifiedAt, sizeGuide };
  };

  const passportFieldsChanged = (prevProduct, nextVals) => {
    if (!prevProduct) return true;
    const prev = getPassportData(prevProduct);
    return (
      prev.productId !== nextVals.productId ||
      prev.animalInspiration !== nextVals.animalInspiration ||
      prev.fabric !== nextVals.fabric ||
      prev.fabricWeightGsm !== nextVals.fabricWeightGsm ||
      prev.manufacturedIn !== nextVals.manufacturedIn ||
      (prev.verifiedAt || '').slice(0, 10) !== (nextVals.verifiedAt || '').slice(0, 10) ||
      JSON.stringify(prev.washCare) !== JSON.stringify(nextVals.washCare) ||
      JSON.stringify(prev.sizeGuide) !== JSON.stringify(nextVals.sizeGuide)
    );
  };

  let activeEditingProduct = isProductEdit ? getState().products.find((p) => p.id === ctx.params.id) : null;
  let currentQrSvg = (() => {
    if (!activeEditingProduct || !activeEditingProduct.passportCode || !activeEditingProduct.authenticityToken) return null;
    const pp = getPassportData(activeEditingProduct);
    if (
      activeEditingProduct.qrSvg &&
      activeEditingProduct.qrSvgVersion === pp.qrVersion &&
      activeEditingProduct.qrSvgCode === pp.passportCode
    ) {
      return activeEditingProduct.qrSvg;
    }
    return renderQrSvg(buildPassportQrUrl(activeEditingProduct), {
      ecLevel: 'H',
      quietZone: 4,
      pixelSize: 512,
      centerMark: activeEditingProduct.qrCenterMark !== false,
      alt: 'Scan to verify your FAUNA piece',
    });
  })();

  const syncQrPreviewUi = (productObj, showUpdatedBanner = false, { centerMark = true, storedSvg = null } = {}) => {
    const pp = getPassportData(productObj);
    const qrUrl = buildPassportQrUrl(productObj);
    const svg =
      storedSvg ||
      renderQrSvg(qrUrl, {
        ecLevel: 'H',
        quietZone: 4,
        pixelSize: 512,
        centerMark,
        alt: 'Scan to verify your FAUNA piece',
      });
    currentQrSvg = svg;

    const box = container.querySelector('#adm-qr-preview-box');
    if (box) box.innerHTML = svg;

    const metaId = container.querySelector('#adm-meta-id');
    const metaCode = container.querySelector('#adm-meta-code');
    const metaVer = container.querySelector('#adm-meta-ver');
    const metaGen = container.querySelector('#adm-meta-gen');
    const metaMark = container.querySelector('#adm-meta-mark');
    const codeInput = container.querySelector('#adm-pp-code');
    const tokPreview = container.querySelector('#adm-pp-token-preview');
    const scanOut = container.querySelector('#adm-scan-test-result');
    if (metaId) metaId.textContent = pp.productId;
    if (metaCode) metaCode.textContent = pp.passportCode;
    if (metaMark) metaMark.textContent = centerMark ? `FAUNA F (${Math.round(CENTER_MARK_RATIO * 100)}% fixed)` : 'Plain (no mark)';
    if (codeInput) codeInput.value = pp.passportCode;
    if (tokPreview) tokPreview.value = formatAdminTokenPreview(productObj);
    if (metaVer) metaVer.textContent = `v${pp.qrVersion}`;
    if (metaGen) metaGen.textContent = pp.qrGeneratedAt ? formatPassportDate(pp.qrGeneratedAt) : 'Not generated';
    if (scanOut) scanOut.hidden = true;
    ['#adm-dl-png-btn', '#adm-dl-svg-btn', '#adm-print-label-btn', '#adm-scan-test-btn'].forEach((sel) => {
      const btn = container.querySelector(sel);
      if (btn) btn.disabled = false;
    });
    const link = container.querySelector('#adm-open-passport-link');
    if (link) link.href = buildPassportPath(productObj);
    if (showUpdatedBanner) {
      const banner = container.querySelector('#adm-qr-updated-banner');
      if (banner) banner.hidden = false;
    }
    return svg;
  };

  const generateAndPersistQr = async (useCenterMark) => {
    const form = container.querySelector('#adm-prod-form');
    if (!form) return;
    const vals = collectPassportFormValues(form);
    if (!vals.productId) {
      showToast('Enter a valid internal Product ID first.', 'error');
      return;
    }
    const changed = passportFieldsChanged(activeEditingProduct, vals);
    const prevVer = activeEditingProduct ? getPassportData(activeEditingProduct).qrVersion : 0;
    const nextVersion = activeEditingProduct ? (changed ? prevVer + 1 : prevVer) : 1;
    const nowIso = new Date().toISOString();
    // Sign opaque passportCode + version (never internal productId)
    const token = await signPassportToken(vals.passportCode, nextVersion);
    const baseObj = {
      ...(activeEditingProduct || {
        name: form.querySelector('[name="name"]')?.value.trim() || 'New FAUNA Piece',
        category: form.querySelector('[name="category"]')?.value || 'accessories',
      }),
      ...vals,
      qrVersion: nextVersion,
      authenticityToken: token,
      qrGeneratedAt: nowIso,
      verifiedAt: vals.verifiedAt || nowIso,
      qrCenterMark: useCenterMark,
    };
    const svg = renderQrSvg(buildPassportQrUrl(baseObj), {
      ecLevel: 'H',
      quietZone: 4,
      pixelSize: 512,
      centerMark: useCenterMark,
      alt: 'Scan to verify your FAUNA piece',
    });
    const withStoredSvg = {
      ...baseObj,
      qrSvg: svg,
      qrSvgVersion: nextVersion,
      qrSvgCode: vals.passportCode,
    };

    if (activeEditingProduct && activeEditingProduct.id) {
      setState({
        products: getState().products.map((p) => (p.id === withStoredSvg.id ? withStoredSvg : p)),
      });
      activeEditingProduct = withStoredSvg;
      syncQrPreviewUi(withStoredSvg, changed, { centerMark: useCenterMark, storedSvg: svg });
      showToast(changed ? 'QR updated' : (useCenterMark ? 'Branded QR generated (ECC H)' : 'Plain QR generated (ECC H)'), 'success');
    } else {
      activeEditingProduct = withStoredSvg;
      syncQrPreviewUi(withStoredSvg, false, { centerMark: useCenterMark, storedSvg: svg });
      showToast('QR generated — save product to persist.', 'success');
    }
  };

  container.querySelector('#adm-gen-qr-btn')?.addEventListener('click', () => generateAndPersistQr(true));
  container.querySelector('#adm-gen-plain-qr-btn')?.addEventListener('click', () => generateAndPersistQr(false));

  container.querySelector('#adm-scan-test-btn')?.addEventListener('click', async () => {
    const out = container.querySelector('#adm-scan-test-result');
    if (!out || !currentQrSvg || !activeEditingProduct) return;
    out.hidden = false;
    out.className = 'adm-scan-result';
    out.textContent = 'Decoding 512px QR bitmap with Reed-Solomon ECC-H check…';
    try {
      const expectedUrl = buildPassportQrUrl(activeEditingProduct);
      const imageData = await svgToImageData(currentQrSvg, 512);
      const res = decodeQrFromImageData(imageData);
      if (res.ok && res.text === expectedUrl) {
        out.className = 'adm-scan-result is-pass';
        out.innerHTML = `
          <div><strong>PASS</strong> — Decoded URL matches exactly</div>
          <div class="adm-scan-url"><code>${escapeHtml(res.text)}</code></div>
          <div class="adm-scan-meta">ECC ${res.ecLevel} • v${res.version} (${res.size}×${res.size}) • RS errors corrected: ${res.errorsCorrected} (max ${res.maxCorrectablePerBlock}/block) • Quiet zone: ${res.quietZone.join('/')}</div>
        `;
      } else {
        out.className = 'adm-scan-result is-fail';
        out.innerHTML = `<strong>FAIL</strong> — ${escapeHtml(res.ok ? `URL mismatch: got ${res.text}` : res.error || 'Could not decode QR.')}`;
      }
    } catch (err) {
      out.className = 'adm-scan-result is-fail';
      out.innerHTML = `<strong>FAIL</strong> — ${escapeHtml(err?.message || 'Unexpected decode error.')}`;
    }
  });

  container.querySelector('#adm-reset-code-btn')?.addEventListener('click', () => {
    if (!activeEditingProduct) return;
    openConfirmModal({
      title: 'Reset Passport Code',
      message:
        'WARNING: Resetting the passport code creates a new opaque URL and permanently invalidates all previously printed QR tags for this piece. Continue?',
      confirmLabel: 'Reset & Invalidate Old Tags',
      onConfirm: async () => {
        const newCode = generatePassportCode(getState().products);
        const nowIso = new Date().toISOString();
        const newVersion = 1;
        const newToken = await signPassportToken(newCode, newVersion);
        const useMark = activeEditingProduct.qrCenterMark !== false;
        const updatedBase = {
          ...activeEditingProduct,
          passportCode: newCode,
          qrVersion: newVersion,
          authenticityToken: newToken,
          qrGeneratedAt: nowIso,
          verifiedAt: nowIso,
          qrCenterMark: useMark,
        };
        const svg = renderQrSvg(buildPassportQrUrl(updatedBase), {
          ecLevel: 'H',
          quietZone: 4,
          pixelSize: 512,
          centerMark: useMark,
          alt: 'Scan to verify your FAUNA piece',
        });
        const updated = {
          ...updatedBase,
          qrSvg: svg,
          qrSvgVersion: newVersion,
          qrSvgCode: newCode,
        };
        setState({
          products: getState().products.map((p) => (p.id === updated.id ? updated : p)),
        });
        activeEditingProduct = updated;
        syncQrPreviewUi(updated, true, { centerMark: useMark, storedSvg: svg });
        showToast('Passport code reset — old QR tags will no longer work.', 'info');
      },
    });
  });

  container.querySelector('#adm-dl-png-btn')?.addEventListener('click', async () => {
    if (!activeEditingProduct || !currentQrSvg) return;
    const pp = getPassportData(activeEditingProduct);
    await downloadQrPngFromSvg(currentQrSvg, `${pp.passportCode}-tag-qr-1024px.png`, 1024);
  });

  container.querySelector('#adm-dl-svg-btn')?.addEventListener('click', () => {
    if (!activeEditingProduct || !currentQrSvg) return;
    const pp = getPassportData(activeEditingProduct);
    downloadSvgString(currentQrSvg, `${pp.passportCode}-tag-qr-print.svg`);
  });

  container.querySelector('#adm-print-label-btn')?.addEventListener('click', () => {
    if (!activeEditingProduct) return;
    openPrintLabelDialog(activeEditingProduct, {
      qrSvg: currentQrSvg,
      centerMark: activeEditingProduct.qrCenterMark !== false,
    });
  });

  container.querySelector('#adm-prod-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const editing = isProductEdit ? getState().products.find((p) => p.id === ctx.params.id) : null;
    const name = String(fd.get('name') || '').trim();
    const slug = editing?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const passportVals = collectPassportFormValues(form);
    const changed = editing ? passportFieldsChanged(editing, passportVals) : true;
    const prevVer = editing ? getPassportData(editing).qrVersion : 0;
    const nextVersion = editing ? (changed ? prevVer + 1 : prevVer) : 1;
    const nowIso = new Date().toISOString();
    const authenticityToken = await signPassportToken(passportVals.passportCode, nextVersion);
    const useMark = editing ? (editing.qrCenterMark !== false) : true;

    const itemBase = {
      id: editing?.id || `prod-${Date.now()}`,
      slug,
      name,
      brand: String(fd.get('brand') || 'FAUNA').trim(),
      category: String(fd.get('category') || 'accessories'),
      price: Number(fd.get('price')),
      oldPrice: editing?.oldPrice || null,
      rating: editing?.rating || 4.8,
      reviewCount: editing?.reviewCount || 1,
      stock: Number(fd.get('stock')),
      codEligible: fd.get('codEligible') === 'on',
      isNew: editing?.isNew ?? true,
      isBestSeller: editing?.isBestSeller || false,
      isOnSale: editing?.isOnSale || false,
      tags: editing?.tags || ['NEW'],
      sizes: String(fd.get('sizes') || 'ONE SIZE').split(',').map((x) => x.trim()).filter(Boolean),
      colors: editing?.colors || ['Obsidian Black'],
      images: editing?.images || ['/images/products/p1-1.webp', '/images/products/p1-2.webp'],
      description: String(fd.get('description') || '').trim(),
      details: editing?.details || ['FAUNA craftsmanship'],
      ...passportVals,
      verifiedAt: passportVals.verifiedAt || editing?.verifiedAt || nowIso,
      qrVersion: nextVersion,
      qrGeneratedAt: nowIso,
      authenticityToken,
      qrCenterMark: useMark,
    };
    const svg = renderQrSvg(buildPassportQrUrl(itemBase), {
      ecLevel: 'H',
      quietZone: 4,
      pixelSize: 512,
      centerMark: useMark,
      alt: 'Scan to verify your FAUNA piece',
    });
    const item = {
      ...itemBase,
      qrSvg: svg,
      qrSvgVersion: nextVersion,
      qrSvgCode: passportVals.passportCode,
    };

    const next = editing
      ? getState().products.map((p) => (p.id === editing.id ? item : p))
      : [item, ...getState().products];
    setState({ products: next });
    activeEditingProduct = item;

    if (editing && changed) {
      syncQrPreviewUi(item, true, { centerMark: useMark, storedSvg: svg });
      showToast('QR updated', 'success');
    } else {
      showToast(editing ? 'Product updated.' : 'Product created with QR Passport!', 'success');
      ctx.navigate('/admin/products');
    }
  });

  container.querySelectorAll('.js-adm-confirm-cod').forEach((b) =>
    b.addEventListener('click', () => {
      api.updateOrderStatus(b.dataset.id, 'Confirmed', { codConfirmed: true, note: `Admin confirmed COD order ${b.dataset.id}.` });
      showToast(`Confirmed ${b.dataset.id}`, 'success');
      render(container, ctx);
    })
  );
  container.querySelectorAll('.js-adm-ship').forEach((b) =>
    b.addEventListener('click', () => {
      api.updateOrderStatus(b.dataset.id, 'Shipped');
      render(container, ctx);
    })
  );
  container.querySelectorAll('.js-adm-wa').forEach((b) =>
    b.addEventListener('click', () => {
      api.pushNotification(`WhatsApp Confirm Sent — ${b.dataset.id}`, 'Simulated WhatsApp confirmation message sent to customer.', 'COD');
      showToast('Simulated WhatsApp confirmation dispatched.', 'success');
    })
  );
  container.querySelectorAll('.js-adm-cancel').forEach((b) =>
    b.addEventListener('click', () => {
      api.updateOrderStatus(b.dataset.id, 'Cancelled');
      render(container, ctx);
    })
  );
  container.querySelectorAll('.js-adm-set-st').forEach((b) =>
    b.addEventListener('click', () => {
      api.updateOrderStatus(b.dataset.id, b.dataset.st);
      render(container, ctx);
    })
  );
  container.querySelector('#adm-remit-btn')?.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    setState({ orders: getState().orders.map((o) => (o.id === id ? { ...o, remittedToBrand: true } : o)) });
    showToast('Marked remitted to FAUNA.', 'success');
    render(container, ctx);
  });

  container.querySelector('#adm-block-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = container.querySelector('#adm-block-phone').value.trim();
    const rules = getState().codSettings;
    setState({ codSettings: { ...rules, blocklistedPhones: [...new Set([phone, ...rules.blocklistedPhones])] } });
    showToast(`Phone ${phone} blocklisted for COD.`, 'info');
    render(container, ctx);
  });

  container.querySelector('#adm-coupon-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const code = fd.get('code').trim().toUpperCase();
    const val = Number(fd.get('value'));
    const min = Number(fd.get('minOrder'));
    setState({
      coupons: [{ code, type: 'percent', value: val, minOrder: min, maxDiscount: 2000, description: `${val}% off orders above ${formatRs(min)}`, active: true }, ...getState().coupons],
    });
    showToast(`Coupon ${code} created.`, 'success');
    render(container, ctx);
  });

  container.querySelectorAll('.js-tog-coupon').forEach((b) =>
    b.addEventListener('click', () => {
      setState({ coupons: getState().coupons.map((c) => (c.code === b.dataset.code ? { ...c, active: !c.active } : c)) });
      render(container, ctx);
    })
  );

  container.querySelectorAll('.js-tog-banner').forEach((b) =>
    b.addEventListener('click', () => {
      setState({ banners: getState().banners.map((x) => (x.id === b.dataset.id ? { ...x, active: !x.active } : x)) });
      render(container, ctx);
    })
  );

  container.querySelectorAll('.js-del-rev').forEach((b) =>
    b.addEventListener('click', () => {
      setState({ reviews: getState().reviews.filter((r) => r.id !== b.dataset.id) });
      render(container, ctx);
    })
  );

  container.querySelector('#adm-cod-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    setState({
      codSettings: {
        ...getState().codSettings,
        enabled: fd.get('enabled') === 'on',
        minOrder: Number(fd.get('minOrder')),
        maxOrder: Number(fd.get('maxOrder')),
        firstTimeLimit: Number(fd.get('firstTimeLimit')),
        feeType: fd.get('feeType'),
        feeValue: Number(fd.get('feeValue')),
        freeAbove: Number(fd.get('freeAbove')),
        onlineSavings: Number(fd.get('onlineSavings')),
        maxRefusalsAllowed: Number(fd.get('maxRefusalsAllowed')),
        partialValue: Number(fd.get('partialValue')),
        partialCodEnabled: fd.get('partialCodEnabled') === 'on',
      },
    });
    showToast('COD settings updated.', 'success');
  });

  container.querySelector('#adm-reset-demo')?.addEventListener('click', () => {
    resetDemoStore();
    showToast('Demo store reset to initial state.', 'info');
    render(container, ctx);
  });

  return () => {
    activeCharts.forEach((ch) => ch.destroy());
  };
}
