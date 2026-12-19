import { Chart, registerables } from 'chart.js';
import { getState, setState, formatRs, resetDemoStore } from '../store.js';
import { api } from '../api.js';
import { showToast } from '../components/toast.js';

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
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>COD</th><th>Actions</th></tr></thead>
          <tbody>
            ${s.products
        .map(
          (p) => `
              <tr>
                <td><strong>${p.name}</strong></td>
                <td style="text-transform:capitalize;">${p.category}</td>
                <td>${formatRs(p.price)}</td>
                <td>${p.stock}</td>
                <td>${p.codEligible ? 'Yes' : 'Prepaid Only'}</td>
                <td style="display:flex;gap:8px;">
                  <a href="/admin/product-edit/${p.id}" class="btn btn-outline btn-sm">Edit</a>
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
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">${editing ? `Edit: ${editing.name}` : 'Add New Product'}</h2>
        <form id="adm-prod-form">
          <div class="form-grid-2">
            <div class="field"><label>Product Name</label><input class="input" name="name" value="${editing?.name || ''}" required /></div>
            <div class="field"><label>Brand</label><input class="input" name="brand" value="${editing?.brand || 'FAUNA'}" required /></div>
            <div class="field"><label>Category</label>
              <select class="select" name="category">
                ${s.categories.map((c) => `<option value="${c.slug}" ${editing?.category === c.slug ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label>Price (Rs)</label><input class="input" type="number" name="price" value="${editing?.price || 2999}" required /></div>
            <div class="field"><label>Stock</label><input class="input" type="number" name="stock" value="${editing?.stock ?? 15}" required /></div>
            <div class="field"><label>Sizes (comma-separated)</label><input class="input" name="sizes" value="${(editing?.sizes || ['S', 'M', 'L']).join(',')}" required /></div>
          </div>
          <div class="field"><label>Description</label><textarea class="textarea" name="description" rows="3" required>${editing?.description || ''}</textarea></div>
          <label style="display:flex;gap:8px;align-items:center;margin-bottom:18px;">
            <input type="checkbox" name="codEligible" ${editing?.codEligible ?? true ? 'checked' : ''} /> Cash on Delivery Eligible
          </label>
          <button type="submit" class="btn btn-black">${editing ? 'Save Product Changes' : 'Create Product'}</button>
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

  container.querySelector('#adm-prod-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const editing = isProductEdit ? getState().products.find((p) => p.id === ctx.params.id) : null;
    const name = fd.get('name').trim();
    const slug = editing?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const item = {
      id: editing?.id || `prod-${Date.now()}`,
      slug,
      name,
      brand: fd.get('brand').trim(),
      category: fd.get('category'),
      price: Number(fd.get('price')),
      oldPrice: editing?.oldPrice || null,
      rating: editing?.rating || 4.8,
      reviewCount: editing?.reviewCount || 1,
      stock: Number(fd.get('stock')),
      codEligible: fd.get('codEligible') === 'on',
      isNew: true,
      isBestSeller: editing?.isBestSeller || false,
      isOnSale: editing?.isOnSale || false,
      tags: ['NEW'],
      sizes: fd.get('sizes').split(',').map((x) => x.trim()).filter(Boolean),
      colors: editing?.colors || ['Obsidian Black'],
      images: editing?.images || ['/images/products/p1-1.webp', '/images/products/p1-2.webp'],
      description: fd.get('description').trim(),
      details: editing?.details || ['FAUNA craftsmanship'],
    };
    const next = editing
      ? getState().products.map((p) => (p.id === editing.id ? item : p))
      : [item, ...getState().products];
    setState({ products: next });
    showToast(editing ? 'Product updated.' : 'Product created!', 'success');
    ctx.navigate('/admin/products');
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
