import gsap from 'gsap';
import { getState, setState, formatRs } from '../store.js';
import { api } from '../api.js';
import { openAddressModal, openCodOtpModal, openDemoPaymentModal, openCouponsModal } from '../components/modals.js';
import { showToast } from '../components/toast.js';

export async function render(container, ctx) {
  const s = getState();
  if (s.cart.length === 0) {
    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container" style="text-align:center;padding:72px 24px;">
          <h1 class="display-lg" style="margin-bottom:12px;">Your Bag is Empty</h1>
          <p class="muted" style="margin-bottom:24px;">Add pieces to your bag before proceeding to checkout.</p>
          <a href="/shop" class="btn btn-black">Explore Collection</a>
        </div>
      </div>
    `;
    return;
  }

  let step = 1; // 1: Address & Shipping, 2: Payment & Place Order
  let selectedAddress = s.user?.addresses?.[0] || {
    fullName: s.user?.name || '',
    phone: s.user?.phone || '',
    line1: '',
    city: '',
    state: '',
    pincode: s.lastPincode || '400001',
  };
  let paymentMethod = s.selectedPaymentMethod || 'COD';
  let pincodeInfo = await api.checkPincode(selectedAddress.pincode || '400001');

  const renderView = async () => {
    const state = getState();
    const codRules = state.codSettings;
    const codEval = api.evaluateCodEligibility({
      cart: state.cart,
      pincodeInfo,
      user: state.user,
      address: selectedAddress,
    });
    if (!codEval.eligible && paymentMethod === 'COD') {
      paymentMethod = 'UPI';
    }
    const totals = api.calculateTotals({
      cart: state.cart,
      coupon: state.activeCoupon,
      paymentMethod,
      pincodeInfo,
    });

    const isCod = paymentMethod === 'COD';
    const ctaText = isCod
      ? totals.partialAdvance > 0
        ? `Pay ${formatRs(totals.partialAdvance)} Advance & Place COD (${formatRs(totals.codPayableOnDelivery)} on Delivery)`
        : `Place Order (Pay ${formatRs(totals.codPayableOnDelivery)} on Delivery)`
      : `Pay ${formatRs(totals.total)} Online`;

    container.innerHTML = `
      <div class="page-top-pad section">
        <div class="container">
          <div style="margin-bottom:14px;font-size:12px;" class="muted">
            <a href="/cart">Bag</a> / <span>Checkout</span>
          </div>
          <h1 class="display-lg" style="margin-bottom:20px;">Atelier Checkout</h1>

          <div class="stepper">
            <button type="button" class="step-pill ${step === 1 ? 'is-active' : ''}" id="step-btn-1">1. Address &amp; Delivery</button>
            <button type="button" class="step-pill ${step === 2 ? 'is-active' : ''}" id="step-btn-2">2. Payment &amp; Verification</button>
          </div>
          <div style="height:3px;background:var(--light-grey);border-radius:99px;overflow:hidden;margin-bottom:24px;">
            <div id="checkout-progress-bar" style="height:100%;background:var(--black);transform-origin:left center;transform:scaleX(${step === 1 ? 0.5 : 1});"></div>
          </div>

          <div class="checkout-grid">
            <div>
              ${step === 1
        ? `<div class="card-box">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
                        <div>
                          <div class="micro-label">${state.user ? `Signed in: ${state.user.name}` : 'Guest Checkout'}</div>
                          <h2 class="display-md">Delivery Address</h2>
                        </div>
                        <button type="button" class="btn btn-outline btn-sm" id="chk-new-addr">+ Add Address</button>
                      </div>

                      ${state.user?.addresses?.length
          ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px;margin-bottom:20px;">
                              ${state.user.addresses
            .map(
              (a) => `
                                <button type="button" class="payment-option-card js-pick-addr ${selectedAddress.id === a.id ? 'is-selected' : ''}" data-id="${a.id}" style="text-align:left;display:block;">
                                  <div class="micro-label">${a.label}</div>
                                  <div style="font-weight:600;margin-top:4px;">${a.fullName}</div>
                                  <div class="muted" style="font-size:12px;">${a.line1}, ${a.city} - ${a.pincode}</div>
                                  <div style="font-size:12px;margin-top:4px;">+91 ${a.phone}</div>
                                </button>
                              `
            )
            .join('')}
                             </div>`
          : ''
        }

                      <form id="chk-addr-form">
                        <div class="form-grid-2">
                          <div class="field"><label>Full Name</label><input class="input" name="fullName" value="${selectedAddress.fullName || ''}" required /></div>
                          <div class="field"><label>10-Digit Mobile (for OTP)</label><input class="input" name="phone" maxlength="10" pattern="\\d{10}" value="${selectedAddress.phone || ''}" required /></div>
                        </div>
                        <div class="field"><label>Street / Building / Apartment</label><input class="input" name="line1" value="${selectedAddress.line1 || ''}" required /></div>
                        <div class="form-grid-3">
                          <div class="field"><label>City</label><input class="input" name="city" value="${selectedAddress.city || ''}" required /></div>
                          <div class="field"><label>State</label><input class="input" name="state" value="${selectedAddress.state || ''}" required /></div>
                          <div class="field"><label>Pincode</label><input class="input" name="pincode" id="chk-pincode" maxlength="6" pattern="\\d{6}" value="${selectedAddress.pincode || ''}" required /></div>
                        </div>

                        <div class="card-box" style="background:var(--off-white);margin-bottom:18px;font-size:13px;">
                          <div><strong>Serviceability:</strong> <span class="${pincodeInfo?.serviceable ? 'status-success' : 'status-error'}">${pincodeInfo?.message || ''}</span></div>
                        </div>

                        <button type="submit" class="btn btn-black">Continue to Payment →</button>
                      </form>
                    </div>`
        : `<div class="card-box">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                        <div>
                          <div class="micro-label">Select Settlement Method</div>
                          <h2 class="display-md">Payment Options</h2>
                        </div>
                        <button type="button" class="btn btn-outline btn-sm" id="chk-back-addr">Edit Address</button>
                      </div>

                      <div style="padding:12px 16px;border:1px solid var(--black);border-radius:12px;background:var(--off-white);margin-bottom:18px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                        <span><strong>Atelier Tip:</strong> Pay online via UPI, Card, or Net Banking and save <strong>${formatRs(codRules.onlineSavings)}</strong> + waive COD fee.</span>
                        ${isCod ? `<button type="button" class="btn btn-black btn-sm" id="switch-to-upi-btn">Switch to UPI &amp; Save</button>` : ''}
                      </div>

                      <div style="display:flex;flex-direction:column;gap:12px;" id="payment-methods-list">
                        ${['UPI', 'Card', 'Net Banking', 'Wallets']
          .map(
            (m) => `
                          <label class="payment-option-card ${paymentMethod === m ? 'is-selected' : ''}">
                            <div style="display:flex;gap:12px;align-items:center;">
                              <input type="radio" name="payMethod" value="${m}" ${paymentMethod === m ? 'checked' : ''} />
                              <div>
                                <div style="font-weight:700;">${m}</div>
                                <div class="muted" style="font-size:12px;">Instant settlement • Save ${formatRs(codRules.onlineSavings)} + Zero COD fee</div>
                              </div>
                            </div>
                            <span class="tag-badge">Save ${formatRs(codRules.onlineSavings)}</span>
                          </label>
                        `
          )
          .join('')}

                        <label class="payment-option-card ${paymentMethod === 'COD' ? 'is-selected' : ''}" style="${!codEval.eligible ? 'opacity:0.55;cursor:not-allowed;' : ''}">
                          <div style="display:flex;gap:12px;align-items:flex-start;">
                            <input type="radio" name="payMethod" value="COD" ${paymentMethod === 'COD' ? 'checked' : ''} ${!codEval.eligible ? 'disabled' : ''} />
                            <div>
                              <div style="font-weight:700;">Cash on Delivery (COD)</div>
                              <div class="muted" style="font-size:12px;">
                                Order limit: ${formatRs(codRules.minOrder)}–${formatRs(codRules.maxOrder)} •
                                Fee: ${totals.codFee === 0 ? 'Free (above ' + formatRs(codRules.freeAbove) + ')' : formatRs(codRules.codFee)}
                                ${codRules.partialCodEnabled ? ` • Partial advance required: ${formatRs(totals.partialAdvance)}` : ''}
                              </div>
                              ${!codEval.eligible
          ? `<div class="status-error" style="font-size:12px;margin-top:4px;font-weight:600;">Unavailable: ${codEval.reason}</div>`
          : `<div class="status-success" style="font-size:12px;margin-top:4px;">Verified COD available at ${selectedAddress.pincode} (Phone OTP required)</div>`
        }
                            </div>
                          </div>
                          <span class="cod-micro-badge">${codEval.eligible ? 'Eligible' : 'Restricted'}</span>
                        </label>
                      </div>

                      <div style="margin-top:24px;">
                        <button type="button" class="btn btn-black" id="place-order-btn" style="width:100%;" ${!pincodeInfo?.serviceable ? 'disabled' : ''}>
                          ${ctaText}
                        </button>
                      </div>
                    </div>`
      }
            </div>

            <!-- Live Order Summary Sidebar -->
            <aside class="card-box" style="position:sticky;top:96px;">
              <div class="micro-label" style="margin-bottom:14px;">Order Summary (${state.cart.reduce((a, b) => a + b.qty, 0)} Items)</div>
              <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;max-height:240px;overflow-y:auto;">
                ${state.cart
        .map(
          (i) => `
                  <div style="display:flex;gap:10px;align-items:center;font-size:13px;">
                    <img src="${i.image}" alt="${i.name}" style="width:48px;height:62px;object-fit:cover;border-radius:8px;" />
                    <div style="flex:1;">
                      <div style="font-weight:600;">${i.name}</div>
                      <div class="muted" style="font-size:11px;">${i.size} × ${i.qty}</div>
                    </div>
                    <div style="font-weight:600;">${formatRs(i.price * i.qty)}</div>
                  </div>
                `
        )
        .join('')}
              </div>

              <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
                <input id="chk-coupon-code" class="input" style="flex:1 1 120px;min-width:0;" placeholder="Coupon code" value="${state.activeCoupon?.code || ''}" />
                <button type="button" class="btn btn-outline btn-sm" id="chk-apply-coupon">Apply</button>
              </div>
              <button type="button" id="chk-view-coupons" style="font-size:12px;text-decoration:underline;margin-bottom:14px;">Browse Coupons</button>

              <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;border-top:var(--border-light);padding-top:12px;">
                <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${formatRs(totals.subtotal)}</span></div>
                ${totals.discount > 0 ? `<div style="display:flex;justify-content:space-between;" class="status-success"><span>Coupon Discount</span><span>-${formatRs(totals.discount)}</span></div>` : ''}
                ${totals.onlineSavings > 0 ? `<div style="display:flex;justify-content:space-between;" class="status-success"><span>Online Payment Savings</span><span>-${formatRs(totals.onlineSavings)}</span></div>` : ''}
                <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${totals.shipping === 0 ? 'Free' : formatRs(totals.shipping)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span>COD Fee</span><span>${totals.codFee === 0 ? 'Rs 0' : formatRs(totals.codFee)}</span></div>
                <div style="display:flex;justify-content:space-between;" class="muted"><span>Included Tax (GST 5%)</span><span>${formatRs(totals.tax)}</span></div>
                <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;border-top:var(--border-light);padding-top:10px;margin-top:4px;">
                  <span>${isCod ? 'Total Payable on Delivery' : 'Total Payable Now'}</span>
                  <span>${formatRs(isCod ? totals.codPayableOnDelivery : totals.total)}</span>
                </div>
                ${isCod && totals.partialAdvance > 0
        ? `<div style="display:flex;justify-content:space-between;font-size:12px;" class="muted"><span>Online Advance Now</span><span>${formatRs(totals.partialAdvance)}</span></div>`
        : ''
      }
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;

    const bar = container.querySelector('#checkout-progress-bar');
    if (bar && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        bar,
        { scaleX: step === 1 ? 0.15 : 0.5 },
        { scaleX: step === 1 ? 0.5 : 1, transformOrigin: 'left center', duration: 0.45, ease: 'power3.out' }
      );
    }

    // Bind Step 1 / Step 2
    container.querySelector('#step-btn-1')?.addEventListener('click', () => {
      step = 1;
      renderView();
    });
    container.querySelector('#step-btn-2')?.addEventListener('click', () => {
      if (!selectedAddress.line1 || !selectedAddress.phone) {
        return showToast('Complete delivery address first.', 'error');
      }
      step = 2;
      renderView();
    });

    container.querySelectorAll('.js-pick-addr').forEach((btn) =>
      btn.addEventListener('click', async () => {
        const found = getState().user?.addresses?.find((a) => a.id === btn.dataset.id);
        if (found) {
          selectedAddress = { ...found };
          pincodeInfo = await api.checkPincode(selectedAddress.pincode);
          renderView();
        }
      })
    );

    container.querySelector('#chk-new-addr')?.addEventListener('click', () =>
      openAddressModal(null, async (addr) => {
        const u = getState().user;
        if (u) {
          const updatedUser = { ...u, addresses: [addr, ...(u.addresses || [])] };
          setState({ user: updatedUser });
        }
        selectedAddress = addr;
        pincodeInfo = await api.checkPincode(addr.pincode);
        renderView();
      })
    );

    container.querySelector('#chk-pincode')?.addEventListener('change', async (e) => {
      pincodeInfo = await api.checkPincode(e.target.value);
      selectedAddress.pincode = e.target.value;
      renderView();
    });

    container.querySelector('#chk-addr-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      selectedAddress = {
        ...selectedAddress,
        fullName: fd.get('fullName').trim(),
        phone: fd.get('phone').trim(),
        line1: fd.get('line1').trim(),
        city: fd.get('city').trim(),
        state: fd.get('state').trim(),
        pincode: fd.get('pincode').trim(),
      };
      pincodeInfo = await api.checkPincode(selectedAddress.pincode);
      if (!pincodeInfo.serviceable) {
        showToast(pincodeInfo.message, 'error');
        return renderView();
      }
      step = 2;
      renderView();
    });

    container.querySelector('#chk-back-addr')?.addEventListener('click', () => {
      step = 1;
      renderView();
    });

    container.querySelector('#switch-to-upi-btn')?.addEventListener('click', () => {
      paymentMethod = 'UPI';
      setState({ selectedPaymentMethod: 'UPI' });
      renderView();
    });

    container.querySelectorAll('input[name="payMethod"]').forEach((r) =>
      r.addEventListener('change', () => {
        paymentMethod = r.value;
        setState({ selectedPaymentMethod: paymentMethod });
        renderView();
      })
    );

    container.querySelector('#chk-apply-coupon')?.addEventListener('click', async () => {
      const code = container.querySelector('#chk-coupon-code').value;
      const res = await api.validateCoupon(code, totals.subtotal);
      if (!res.ok) return showToast(res.message, 'error');
      setState({ activeCoupon: res.coupon });
      showToast(res.message, 'success');
      renderView();
    });

    container.querySelector('#chk-view-coupons')?.addEventListener('click', () =>
      openCouponsModal(async (code) => {
        const res = await api.validateCoupon(code, totals.subtotal);
        if (!res.ok) return showToast(res.message, 'error');
        setState({ activeCoupon: res.coupon });
        showToast(res.message, 'success');
        renderView();
      })
    );

    container.querySelector('#place-order-btn')?.addEventListener('click', () => {
      const finalizeOrder = async () => {
        const res = await api.placeOrder({
          address: selectedAddress,
          paymentMethod,
          coupon: getState().activeCoupon,
          pincodeInfo,
        });
        if (!res.ok) return showToast(res.message, 'error');
        showToast(`Order ${res.order.id} placed successfully!`, 'success');
        ctx.navigate(`/order-confirmation/${res.order.id}`);
      };

      if (paymentMethod === 'COD') {
        openCodOtpModal({
          phone: selectedAddress.phone,
          amountDue: totals.codPayableOnDelivery,
          partialAdvance: totals.partialAdvance,
          onVerified: finalizeOrder,
        });
      } else {
        openDemoPaymentModal({
          method: paymentMethod,
          amount: totals.total,
          onSuccess: finalizeOrder,
          onFailure: () => showToast('Payment declined. Retry or switch to Cash on Delivery.', 'error'),
        });
      }
    });
  };

  await renderView();
}
