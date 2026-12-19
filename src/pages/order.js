import gsap from 'gsap';
import { getState, formatRs } from '../store.js';
import { api } from '../api.js';
import { getFaunaLogoSvg } from '../components/fauna-logo.js';
import { openDemoPaymentModal, openConfirmModal } from '../components/modals.js';
import { showToast } from '../components/toast.js';

function downloadInvoiceFile(order) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${order.id}</title>
  <style>body{font-family:Inter,Arial,sans-serif;padding:40px;color:#000;}h1{letter-spacing:0.15em;}table{width:100%;border-collapse:collapse;margin-top:20px;}th,td{border-bottom:1px solid #ddd;padding:10px;text-align:left;}</style></head>
  <body><div style="margin-bottom:12px;">${getFaunaLogoSvg({ variant: 'compact', color: '#000000', height: 28 })}</div><p>Tax Invoice • Order ${order.id} • Date: ${order.createdAt.slice(0, 10)}</p>
  <p><strong>Customer:</strong> ${order.customerName} (+91 ${order.customerPhone})<br/>
  <strong>Ship To:</strong> ${order.address.line1}, ${order.address.city}, ${order.address.state} - ${order.address.pincode}</p>
  <p><strong>Payment Mode:</strong> ${order.paymentMethod} (${order.paymentStatus})</p>
  <table><thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead><tbody>
  ${order.items.map((i) => `<tr><td>${i.name}</td><td>${i.size}</td><td>${i.qty}</td><td>${formatRs(i.price * i.qty)}</td></tr>`).join('')}
  </tbody></table>
  <h3>Total: ${formatRs(order.total)}</h3></body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `FAUNA-Invoice-${order.id}.html`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Invoice downloaded.', 'success');
}

export async function render(container, ctx) {
  if (ctx.path.startsWith('/order-confirmation/')) {
    const order = getState().orders.find((o) => o.id === ctx.params.id);
    if (!order) {
      container.innerHTML = `<div class="page-top-pad section"><div class="container"><h1>Order not found</h1><a href="/shop" class="btn btn-black">Back to Shop</a></div></div>`;
      return;
    }

    const isCod = order.paymentMethod === 'COD' && order.paymentStatus !== 'Paid';

    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:860px;">
          <div class="card-box" id="order-conf-card" style="padding:clamp(24px,4vw,48px);position:relative;overflow:hidden;">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                <circle cx="18" cy="18" r="16" stroke="#2E7D32" stroke-width="2" />
                <path id="conf-check-path" d="M10.5 18.5L15.5 23.5L26 13" stroke="#2E7D32" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span class="tag-badge" style="background:var(--success);">ORDER CONFIRMED</span>
            </div>
            <h1 class="display-lg" style="margin-bottom:8px;">Thank You, ${order.customerName}</h1>
            <p class="muted" style="margin-bottom:24px;">Order ID: <strong>${order.id}</strong> • Estimated Delivery: <strong>${order.etaDate}</strong></p>

            ${isCod
        ? `<div class="card-box" style="background:var(--black);color:var(--white);margin-bottom:24px;">
                    <div class="micro-label" style="color:var(--mid-grey);">Payment Mode: Cash on Delivery</div>
                    <h2 class="display-md" style="margin:6px 0;">Keep ${formatRs(order.codRemaining)} Ready on Delivery</h2>
                    <p style="font-size:13px;color:rgba(255,255,255,0.78);margin-bottom:14px;">
                      Delivery OTP: <strong>${order.deliveryOtp}</strong> • Simulated SMS/WhatsApp confirmation sent to your in-site inbox.
                    </p>
                    <button type="button" class="btn btn-white btn-sm" id="conf-pay-now-btn">Pay Online Now &amp; Save ${formatRs(getState().codSettings.onlineSavings + order.codFee)}</button>
                   </div>`
        : `<div class="card-box" style="background:var(--off-white);margin-bottom:24px;">
                    <strong>Payment Settled:</strong> ${order.paymentMethod} (${formatRs(order.total)}) • Delivery OTP: <strong>${order.deliveryOtp}</strong>
                   </div>`
      }

            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:28px;">
              <a href="/track-order?id=${order.id}&phone=${order.customerPhone}" class="btn btn-black">Track Order</a>
              <button type="button" class="btn btn-outline" id="conf-dl-invoice">Download Invoice</button>
              <a href="/account/orders" class="btn btn-outline">My Orders</a>
              <a href="/shop" class="btn btn-ghost">Continue Shopping →</a>
            </div>

            <div style="border-top:var(--border-light);padding-top:18px;">
              <div class="micro-label" style="margin-bottom:12px;">Items Ordered</div>
              ${order.items
        .map(
          (i) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:var(--border-light);">
                  <span>${i.name} (${i.size}) × ${i.qty}</span>
                  <strong>${formatRs(i.price * i.qty)}</strong>
                </div>
              `
        )
        .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const gsapCtx = gsap.context(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const checkPath = container.querySelector('#conf-check-path');
      const card = container.querySelector('#order-conf-card');
      if (checkPath && !reduced) {
        const len = checkPath.getTotalLength();
        gsap.set(checkPath, { strokeDasharray: len, strokeDashoffset: len });
        const tl = gsap.timeline();
        tl.to(checkPath, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' });
        if (card) {
          tl.call(() => {
            const colors = ['#000000', '#1C1C1C', '#8A8A8A', '#E5E5E5'];
            for (let i = 0; i < 36; i++) {
              const dot = document.createElement('span');
              dot.style.cssText = `position:absolute;left:42px;top:42px;width:6px;height:6px;border-radius:1px;background:${colors[i % colors.length]};pointer-events:none;z-index:5;`;
              card.appendChild(dot);
              const ang = Math.random() * Math.PI * 1.4 - 0.3;
              const dist = 60 + Math.random() * 180;
              gsap.to(dot, {
                x: Math.cos(ang) * dist,
                y: Math.sin(ang) * dist + 40,
                rotation: Math.random() * 360,
                autoAlpha: 0,
                duration: 0.8 + Math.random() * 0.45,
                ease: 'power2.out',
                onComplete: () => dot.remove(),
              });
            }
          });
        }
      }
    }, container);

    container.querySelector('#conf-dl-invoice')?.addEventListener('click', () => downloadInvoiceFile(order));
    container.querySelector('#conf-pay-now-btn')?.addEventListener('click', () => {
      const saveAmt = Math.max(0, order.total - order.codFee - getState().codSettings.onlineSavings);
      openDemoPaymentModal({
        method: 'UPI',
        amount: saveAmt,
        onSuccess: () => {
          api.convertCodOrderToPrepaid(order.id);
          showToast('Switched to Prepaid UPI! COD fee & Rs 40 saved.', 'success');
          render(container, ctx);
        },
      });
    });
    return () => gsapCtx.revert();
  }

  // TRACK ORDER PAGE (/track-order)
  let lookupId = ctx.query.id || getState().orders[0]?.id || '';
  let lookupPhone = ctx.query.phone || getState().orders[0]?.customerPhone || '';

  const renderTrack = () => {
    const s = getState();
    const order = s.orders.find(
      (o) => o.id.toLowerCase() === lookupId.trim().toLowerCase() && (!lookupPhone || o.customerPhone.includes(lookupPhone.trim()))
    );

    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="max-width:920px;">
          <span class="micro-label muted">Live Courier &amp; COD Telemetry</span>
          <h1 class="display-lg" style="margin-bottom:20px;">Track Your Order</h1>

          <form id="track-form" class="card-box form-grid-track" style="margin-bottom:14px;">
            <div class="field" style="margin:0;"><label>Order ID</label><input class="input" id="tr-id" value="${lookupId}" placeholder="NA-2026-8412" required /></div>
            <div class="field" style="margin:0;"><label>Phone Number</label><input class="input" id="tr-phone" value="${lookupPhone}" placeholder="9876543210" /></div>
            <button type="submit" class="btn btn-black">Track</button>
          </form>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:28px;">
            <span class="micro-label muted" style="align-self:center;">Quick Select:</span>
            ${s.orders.slice(0, 4).map((o) => `<button type="button" class="chip js-pick-track" data-id="${o.id}" data-phone="${o.customerPhone}">${o.id} (${o.status})</button>`).join('')}
          </div>

          ${!order
        ? `<div class="card-box"><p class="muted">No matching order found. Try one of the quick-select orders above.</p></div>`
        : `<div class="card-box">
                  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:24px;">
                    <div>
                      <div class="micro-label muted">${order.paymentMethod} • ${order.paymentStatus}</div>
                      <h2 class="display-md">${order.id} — ${order.status}</h2>
                      <div class="muted" style="font-size:13px;">ETA: ${order.etaDate} • Delivery OTP: <strong>${order.deliveryOtp}</strong></div>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                      ${order.paymentMethod === 'COD' && order.paymentStatus !== 'Paid' && order.status !== 'Cancelled'
          ? `<button type="button" class="btn btn-black btn-sm" id="tr-pay-online">Pay Online &amp; Save</button>`
          : ''
        }
                      ${!['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'RTO'].includes(order.status)
          ? `<button type="button" class="btn btn-outline btn-sm" id="tr-cancel">Cancel Order</button>`
          : ''
        }
                    </div>
                  </div>

                  <div class="timeline" id="track-timeline" style="margin-bottom:28px;position:relative;border-left:none;">
                    <div id="track-connector" style="position:absolute;left:0;top:4px;bottom:4px;width:2px;background:var(--black);transform-origin:top center;"></div>
                    ${order.timeline
          .map(
            (t) => `
                      <div class="timeline-step ${t.done ? 'is-done' : ''}">
                        <div style="font-weight:700;">${t.step}</div>
                        <div class="muted" style="font-size:12px;">${t.time}</div>
                      </div>
                    `
          )
          .join('')}
                  </div>

                  <!-- Simulated Courier Delivery Agent Panel -->
                  <div class="card-box" style="background:var(--off-white);">
                    <div class="micro-label" style="margin-bottom:8px;">Simulated Courier Agent Panel (Demo Delivery Flow)</div>
                    <p class="muted" style="font-size:12px;margin-bottom:12px;">
                      Simulate doorstep delivery collection for <strong>${order.id}</strong> (Attempts: ${order.attempts}/${s.codSettings.maxDeliveryAttempts}).
                      ${order.paymentMethod === 'COD' ? `Cash to collect: <strong>${formatRs(order.codRemaining)}</strong>.` : ''}
                    </p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                      <input id="agent-otp-in" class="input" style="max-width:160px;" placeholder="OTP (${order.deliveryOtp})" />
                      <button type="button" class="btn btn-black btn-sm" id="agent-deliver">Mark Delivered</button>
                      <button type="button" class="btn btn-outline btn-sm" id="agent-na">Not Available</button>
                      <button type="button" class="btn btn-outline btn-sm" id="agent-refuse">Customer Refused</button>
                      <button type="button" class="btn btn-outline btn-sm" id="agent-resched">Reschedule</button>
                    </div>
                  </div>
                 </div>`
      }
        </div>
      </div>
    `;

    container.querySelector('#track-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      lookupId = container.querySelector('#tr-id').value;
      lookupPhone = container.querySelector('#tr-phone').value;
      renderTrack();
    });

    container.querySelectorAll('.js-pick-track').forEach((b) =>
      b.addEventListener('click', () => {
        lookupId = b.dataset.id;
        lookupPhone = b.dataset.phone;
        renderTrack();
      })
    );

    if (order) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        const tlEl = container.querySelector('#track-timeline');
        const conn = container.querySelector('#track-connector');
        const steps = container.querySelectorAll('#track-timeline .timeline-step');
        const doneCount = order.timeline.filter((x) => x.done).length;
        const ratio = Math.max(0.1, doneCount / Math.max(1, order.timeline.length));
        if (conn) gsap.fromTo(conn, { scaleY: 0 }, { scaleY: ratio, duration: 0.7, ease: 'power3.out' });
        if (steps.length) gsap.from(steps, { autoAlpha: 0, x: -12, stagger: 0.09, duration: 0.4, ease: 'power2.out' });
      }
      container.querySelector('#tr-pay-online')?.addEventListener('click', () => {
        const amt = Math.max(0, order.total - order.codFee - getState().codSettings.onlineSavings);
        openDemoPaymentModal({
          method: 'UPI',
          amount: amt,
          onSuccess: () => {
            api.convertCodOrderToPrepaid(order.id);
            renderTrack();
          },
        });
      });

      container.querySelector('#tr-cancel')?.addEventListener('click', () =>
        openConfirmModal({
          title: 'Cancel Order',
          message: `Are you sure you want to cancel order ${order.id}?`,
          confirmLabel: 'Yes, Cancel',
          onConfirm: () => {
            api.updateOrderStatus(order.id, 'Cancelled', { note: `Order ${order.id} cancelled before dispatch.` });
            renderTrack();
          },
        })
      );

      container.querySelector('#agent-deliver')?.addEventListener('click', () => {
        const entered = container.querySelector('#agent-otp-in').value.trim();
        if (entered !== order.deliveryOtp) return showToast(`Enter Delivery OTP: ${order.deliveryOtp}`, 'error');
        api.updateOrderStatus(order.id, 'Delivered', {
          cashCollected: true,
          note: `Order ${order.id} delivered! Amount ${formatRs(order.total)} collected.`,
        });
        showToast('Marked Delivered!', 'success');
        renderTrack();
      });

      container.querySelector('#agent-na')?.addEventListener('click', () => {
        const nextAtt = order.attempts + 1;
        const maxAtt = getState().codSettings.maxDeliveryAttempts;
        const status = nextAtt >= maxAtt ? 'RTO' : 'Out for Delivery';
        api.updateOrderStatus(order.id, status, {
          attempts: nextAtt,
          note: status === 'RTO' ? `Max attempts (${maxAtt}) reached. Returning to Origin (RTO).` : `Attempt ${nextAtt}: Customer not available.`,
        });
        showToast(status === 'RTO' ? 'Triggered RTO after max attempts.' : `Attempt ${nextAtt} logged.`, 'info');
        renderTrack();
      });

      container.querySelector('#agent-refuse')?.addEventListener('click', () => {
        const nextAtt = order.attempts + 1;
        api.updateOrderStatus(order.id, 'RTO', {
          attempts: nextAtt,
          note: `Customer refused COD delivery. Marked RTO.`,
        });
        showToast('Order refused & marked RTO.', 'error');
        renderTrack();
      });

      container.querySelector('#agent-resched')?.addEventListener('click', () => {
        api.pushNotification(`Rescheduled — ${order.id}`, 'Customer requested delivery reschedule for tomorrow.', 'COD');
        showToast('Delivery rescheduled for tomorrow.', 'info');
      });
    }
  };

  renderTrack();
}
