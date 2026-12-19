import { getState, setState, formatRs } from '../store.js';
import { api } from '../api.js';
import { openAddressModal, openDemoPaymentModal, openConfirmModal } from '../components/modals.js';
import { renderProductCard, bindProductCardEvents } from '../components/product-card.js';
import { openQuickViewModal } from '../components/modals.js';
import { showToast } from '../components/toast.js';

export async function render(container, ctx) {
  const s = getState();
  if (!s.user) {
    ctx.navigate('/login');
    return;
  }

  const isOrderDetail = ctx.path.startsWith('/account/order/');
  const tab = isOrderDetail ? 'order-detail' : ctx.params.tab || 'profile';

  const navTabs = [
    { id: 'profile', label: 'Profile', href: '/account/profile' },
    { id: 'orders', label: `Orders (${s.orders.length})`, href: '/account/orders' },
    { id: 'addresses', label: 'Saved Addresses', href: '/account/addresses' },
    { id: 'wishlist', label: `Wishlist (${s.wishlist.length})`, href: '/account/wishlist' },
    { id: 'returns', label: 'Returns & COD Refunds', href: '/account/returns' },
    { id: 'notifications', label: `Inbox (${s.notifications.filter((n) => !n.read).length})`, href: '/account/notifications' },
    { id: 'payments', label: 'Payment Methods', href: '/account/payments' },
    { id: 'password', label: 'Change Password', href: '/account/password' },
  ];

  let bodyHtml = '';

  if (tab === 'profile') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Client Profile</h2>
        <form id="acc-profile-form">
          <div class="form-grid-2">
            <div class="field"><label>Name</label><input class="input" name="name" value="${s.user.name}" required /></div>
            <div class="field"><label>Email</label><input class="input" name="email" type="email" value="${s.user.email}" required /></div>
            <div class="field"><label>Mobile</label><input class="input" name="phone" maxlength="10" value="${s.user.phone}" required /></div>
            <div class="field"><label>Refund UPI ID</label><input class="input" name="savedUpi" value="${s.user.savedUpi || ''}" placeholder="name@upi" /></div>
          </div>
          <button type="submit" class="btn btn-black">Save Changes</button>
        </form>
      </div>
    `;
  } else if (tab === 'orders') {
    bodyHtml = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <h2 class="display-md">Order History</h2>
        ${s.orders
        .map(
          (o) => `
          <div class="card-box" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:14px;align-items:center;">
            <div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                <strong>${o.id}</strong>
                <span class="cod-micro-badge">${o.paymentMethod}</span>
                <span class="tag-badge ${o.paymentStatus === 'Paid' ? '' : 'is-outline'}">${o.paymentStatus}</span>
              </div>
              <div class="muted" style="font-size:13px;">Status: <strong>${o.status}</strong> • ${o.items.length} piece(s) • Total ${formatRs(o.total)}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="/account/order/${o.id}" class="btn btn-black btn-sm">View Details</a>
              <a href="/track-order?id=${o.id}&phone=${o.customerPhone}" class="btn btn-outline btn-sm">Track</a>
            </div>
          </div>
        `
        )
        .join('')}
      </div>
    `;
  } else if (tab === 'order-detail') {
    const order = s.orders.find((o) => o.id === ctx.params.id);
    if (!order) {
      bodyHtml = `<div class="card-box"><p>Order not found.</p><a href="/account/orders" class="btn btn-black btn-sm">Back to Orders</a></div>`;
    } else {
      bodyHtml = `
        <div class="card-box">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
            <div>
              <div class="micro-label muted">${order.paymentMethod} • ${order.paymentStatus}</div>
              <h2 class="display-md">${order.id}</h2>
              <div class="muted" style="font-size:13px;">Status: ${order.status} • Delivery OTP: <strong>${order.deliveryOtp}</strong></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              ${order.paymentMethod === 'COD' && order.paymentStatus !== 'Paid' && order.status !== 'Cancelled'
          ? `<button type="button" class="btn btn-black btn-sm" id="acc-pay-online" data-id="${order.id}">Pay Online &amp; Save</button>`
          : ''
        }
              ${!['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'RTO'].includes(order.status)
          ? `<button type="button" class="btn btn-outline btn-sm" id="acc-cancel-order" data-id="${order.id}">Cancel Order</button>`
          : ''
        }
              ${order.status === 'Delivered' && !order.refund
          ? `<button type="button" class="btn btn-outline btn-sm" id="acc-return-order" data-id="${order.id}">Request Return / COD Refund</button>`
          : ''
        }
            </div>
          </div>

          <div class="timeline" style="margin-bottom:22px;">
            ${order.timeline.map((t) => `<div class="timeline-step ${t.done ? 'is-done' : ''}"><strong>${t.step}</strong> <span class="muted" style="font-size:12px;">(${t.time})</span></div>`).join('')}
          </div>

          ${order.refund
          ? `<div class="card-box" style="background:var(--off-white);margin-bottom:18px;">
                  <div class="micro-label">Refund Status (${order.refund.mode})</div>
                  <div style="font-weight:700;margin:4px 0;">${formatRs(order.refund.amount)} — ${order.refund.status}</div>
                  <div style="font-size:12px;" class="muted">${order.refund.steps.join(' → ')}</div>
                 </div>`
          : ''
        }

          <div>
            ${order.items
          .map(
            (i) => `
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:var(--border-light);">
                <span>${i.name} (${i.size}) × ${i.qty}</span>
                <strong>${formatRs(i.price * i.qty)}</strong>
              </div>
            `
          )
          .join('')}
            <div style="display:flex;justify-content:space-between;padding-top:12px;font-weight:700;">
              <span>Total</span><span>${formatRs(order.total)}</span>
            </div>
          </div>
        </div>
      `;
    }
  } else if (tab === 'addresses') {
    bodyHtml = `
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 class="display-md">Saved Addresses</h2>
          <button type="button" class="btn btn-black btn-sm" id="acc-add-addr">+ Add Address</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
          ${(s.user.addresses || [])
        .map(
          (a) => `
            <div class="card-box" style="background:var(--off-white);">
              <div class="micro-label">${a.label}</div>
              <div style="font-weight:700;margin-top:4px;">${a.fullName}</div>
              <div class="muted" style="font-size:13px;">${a.line1}, ${a.city}, ${a.state} - ${a.pincode}</div>
              <div style="font-size:12px;margin:6px 0;">+91 ${a.phone}</div>
              <button type="button" class="btn btn-outline btn-sm js-del-addr" data-id="${a.id}">Delete</button>
            </div>
          `
        )
        .join('')}
        </div>
      </div>
    `;
  } else if (tab === 'wishlist') {
    const items = s.products.filter((p) => s.wishlist.includes(p.id));
    bodyHtml = `<h2 class="display-md" style="margin-bottom:16px;">Saved Wishlist</h2><div class="products-grid cols-3">${items.map((p) => renderProductCard(p)).join('') || '<p class="muted">No items saved.</p>'}</div>`;
  } else if (tab === 'returns') {
    const refunds = s.orders.filter((o) => o.refund || o.status === 'Returned' || o.status === 'Return Requested');
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:12px;">Returns &amp; COD Refunds</h2>
        <p class="muted" style="margin-bottom:18px;">COD order refunds are remitted to your UPI ID (${s.user.savedUpi || 'not set'}) within 48 hours of pickup QC.</p>
        ${refunds.length === 0
        ? `<p class="muted">No active return or refund requests. Open any Delivered order under <a href="/account/orders" style="text-decoration:underline;">Orders</a> to initiate a return.</p>`
        : refunds
          .map(
            (o) => `
              <div class="card-box" style="background:var(--off-white);margin-bottom:10px;">
                <strong>${o.id}</strong> — ${o.refund?.status || o.status} (${formatRs(o.total)})
                <div class="muted" style="font-size:12px;margin-top:4px;">Timeline: ${o.refund?.steps?.join(' → ') || 'Requested → QC → Remitted'}</div>
              </div>
            `
          )
          .join('')
      }
      </div>
    `;
  } else if (tab === 'notifications') {
    bodyHtml = `
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 class="display-md">Atelier Notifications Inbox</h2>
          <button type="button" class="btn btn-outline btn-sm" id="acc-read-all">Mark All Read</button>
        </div>
        <p class="muted" style="font-size:12px;margin-bottom:14px;">All SMS, WhatsApp, COD OTP, and refund updates appear here inside the site.</p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${s.notifications
        .map(
          (n) => `
            <div class="card-box" style="background:${n.read ? 'var(--white)' : 'var(--off-white)'};border-left:${n.read ? '1px solid var(--light-grey)' : '3px solid var(--black)'};">
              <div style="display:flex;justify-content:space-between;font-size:12px;">
                <span class="micro-label">${n.type}</span>
                <span class="muted">${n.time}</span>
              </div>
              <div style="font-weight:700;margin:4px 0;">${n.title}</div>
              <p class="muted" style="font-size:13px;">${n.body}</p>
            </div>
          `
        )
        .join('')}
        </div>
      </div>
    `;
  } else if (tab === 'payments') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:12px;">Payment &amp; Refund Preferences</h2>
        <form id="acc-upi-form">
          <div class="field"><label>Primary UPI ID (for instant checkout &amp; COD refunds)</label><input class="input" id="acc-upi-val" value="${s.user.savedUpi || ''}" placeholder="username@upi" required /></div>
          <button type="submit" class="btn btn-black">Save UPI Method</button>
        </form>
      </div>
    `;
  } else if (tab === 'password') {
    bodyHtml = `
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:12px;">Change Password</h2>
        <form id="acc-pass-form">
          <div class="field"><label>Current Password</label><input class="input" type="password" required /></div>
          <div class="field"><label>New Password</label><input class="input" type="password" minlength="6" required /></div>
          <button type="submit" class="btn btn-black">Update Password</button>
        </form>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="page-top-pad section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">My Account</span>
            <h1 class="display-lg">${s.user.name}</h1>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="acc-logout">Sign Out</button>
        </div>

        <div class="account-layout">
          <aside class="sidebar-nav">
            ${navTabs.map((t) => `<a href="${t.href}" class="${tab === t.id ? 'is-active' : ''}">${t.label}</a>`).join('')}
          </aside>
          <div>${bodyHtml}</div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#acc-logout')?.addEventListener('click', () => {
    setState({ user: null });
    showToast('Signed out.', 'info');
    ctx.navigate('/login');
  });

  container.querySelector('#acc-profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    setState({
      user: {
        ...getState().user,
        name: fd.get('name').trim(),
        email: fd.get('email').trim(),
        phone: fd.get('phone').trim(),
        savedUpi: fd.get('savedUpi').trim(),
      },
    });
    showToast('Profile updated.', 'success');
    render(container, ctx);
  });

  container.querySelector('#acc-add-addr')?.addEventListener('click', () =>
    openAddressModal(null, (addr) => {
      const u = getState().user;
      setState({ user: { ...u, addresses: [addr, ...(u.addresses || [])] } });
      showToast('Address added.', 'success');
      render(container, ctx);
    })
  );

  container.querySelectorAll('.js-del-addr').forEach((b) =>
    b.addEventListener('click', () => {
      const u = getState().user;
      setState({ user: { ...u, addresses: u.addresses.filter((a) => a.id !== b.dataset.id) } });
      render(container, ctx);
    })
  );

  container.querySelector('#acc-read-all')?.addEventListener('click', () => {
    setState({ notifications: getState().notifications.map((n) => ({ ...n, read: true })) });
    render(container, ctx);
  });

  container.querySelector('#acc-upi-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    setState({ user: { ...getState().user, savedUpi: container.querySelector('#acc-upi-val').value.trim() } });
    showToast('Saved UPI ID updated.', 'success');
  });

  container.querySelector('#acc-pass-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Password updated.', 'success');
    e.target.reset();
  });

  container.querySelector('#acc-pay-online')?.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    const o = getState().orders.find((x) => x.id === id);
    if (!o) return;
    const amt = Math.max(0, o.total - o.codFee - getState().codSettings.onlineSavings);
    openDemoPaymentModal({
      method: 'UPI',
      amount: amt,
      onSuccess: () => {
        api.convertCodOrderToPrepaid(id);
        render(container, ctx);
      },
    });
  });

  container.querySelector('#acc-cancel-order')?.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    openConfirmModal({
      title: 'Cancel Order',
      message: `Cancel ${id} before dispatch?`,
      onConfirm: () => {
        api.updateOrderStatus(id, 'Cancelled');
        render(container, ctx);
      },
    });
  });

  container.querySelector('#acc-return-order')?.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    const o = getState().orders.find((x) => x.id === id);
    const upi = getState().user?.savedUpi || 'client@upi';
    api.updateOrderStatus(id, 'Return Requested', {
      refund: {
        mode: `COD Refund to UPI (${upi})`,
        amount: o.total,
        status: 'Pickup Scheduled → QC Pending → UPI Remittance',
        steps: ['Return Requested', 'Courier Pickup', 'QC Verified', `Refunded to ${upi}`],
      },
      note: `Return & COD refund (${formatRs(o.total)}) initiated to ${upi}.`,
    });
    showToast('Return & refund timeline created.', 'success');
    render(container, ctx);
  });

  bindProductCardEvents(container, { onQuickView: openQuickViewModal });
}
