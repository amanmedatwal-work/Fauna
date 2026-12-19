import{g as I}from"./gsap-Cv7Rbbxj.js";import{e as p,g,f as i,u,w as V,s as f,v as X,x as G,y as H}from"./index-0qsuGgK5.js";async function Z(d,U){var h,$,w,k;const y=g();if(y.cart.length===0){d.innerHTML=`
      <div class="page-top-pad section">
        <div class="container" style="text-align:center;padding:72px 24px;">
          <h1 class="display-lg" style="margin-bottom:12px;">Your Bag is Empty</h1>
          <p class="muted" style="margin-bottom:24px;">Add pieces to your bag before proceeding to checkout.</p>
          <a href="/shop" class="btn btn-black">Explore Collection</a>
        </div>
      </div>
    `;return}let c=1,s=(($=(h=y.user)==null?void 0:h.addresses)==null?void 0:$[0])||{fullName:((w=y.user)==null?void 0:w.name)||"",phone:((k=y.user)==null?void 0:k.phone)||"",line1:"",city:"",state:"",pincode:y.lastPincode||"400001"},l=y.selectedPaymentMethod||"COD",n=await p.checkPincode(s.pincode||"400001");const o=async()=>{var C,P,O,D,q,A,E,j,z,M,L,T,F;const r=g(),v=r.codSettings,b=p.evaluateCodEligibility({cart:r.cart,pincodeInfo:n,user:r.user,address:s});!b.eligible&&l==="COD"&&(l="UPI");const a=p.calculateTotals({cart:r.cart,coupon:r.activeCoupon,paymentMethod:l,pincodeInfo:n}),m=l==="COD",B=m?a.partialAdvance>0?`Pay ${i(a.partialAdvance)} Advance & Place COD (${i(a.codPayableOnDelivery)} on Delivery)`:`Place Order (Pay ${i(a.codPayableOnDelivery)} on Delivery)`:`Pay ${i(a.total)} Online`;d.innerHTML=`
      <div class="page-top-pad section">
        <div class="container">
          <div style="margin-bottom:14px;font-size:12px;" class="muted">
            <a href="/cart">Bag</a> / <span>Checkout</span>
          </div>
          <h1 class="display-lg" style="margin-bottom:20px;">Atelier Checkout</h1>

          <div class="stepper">
            <button type="button" class="step-pill ${c===1?"is-active":""}" id="step-btn-1">1. Address &amp; Delivery</button>
            <button type="button" class="step-pill ${c===2?"is-active":""}" id="step-btn-2">2. Payment &amp; Verification</button>
          </div>
          <div style="height:3px;background:var(--light-grey);border-radius:99px;overflow:hidden;margin-bottom:24px;">
            <div id="checkout-progress-bar" style="height:100%;background:var(--black);transform-origin:left center;transform:scaleX(${c===1?.5:1});"></div>
          </div>

          <div class="checkout-grid">
            <div>
              ${c===1?`<div class="card-box">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
                        <div>
                          <div class="micro-label">${r.user?`Signed in: ${r.user.name}`:"Guest Checkout"}</div>
                          <h2 class="display-md">Delivery Address</h2>
                        </div>
                        <button type="button" class="btn btn-outline btn-sm" id="chk-new-addr">+ Add Address</button>
                      </div>

                      ${(P=(C=r.user)==null?void 0:C.addresses)!=null&&P.length?`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px;margin-bottom:20px;">
                              ${r.user.addresses.map(e=>`
                                <button type="button" class="payment-option-card js-pick-addr ${s.id===e.id?"is-selected":""}" data-id="${e.id}" style="text-align:left;display:block;">
                                  <div class="micro-label">${e.label}</div>
                                  <div style="font-weight:600;margin-top:4px;">${e.fullName}</div>
                                  <div class="muted" style="font-size:12px;">${e.line1}, ${e.city} - ${e.pincode}</div>
                                  <div style="font-size:12px;margin-top:4px;">+91 ${e.phone}</div>
                                </button>
                              `).join("")}
                             </div>`:""}

                      <form id="chk-addr-form">
                        <div class="form-grid-2">
                          <div class="field"><label>Full Name</label><input class="input" name="fullName" value="${s.fullName||""}" required /></div>
                          <div class="field"><label>10-Digit Mobile (for OTP)</label><input class="input" name="phone" maxlength="10" pattern="\\d{10}" value="${s.phone||""}" required /></div>
                        </div>
                        <div class="field"><label>Street / Building / Apartment</label><input class="input" name="line1" value="${s.line1||""}" required /></div>
                        <div class="form-grid-3">
                          <div class="field"><label>City</label><input class="input" name="city" value="${s.city||""}" required /></div>
                          <div class="field"><label>State</label><input class="input" name="state" value="${s.state||""}" required /></div>
                          <div class="field"><label>Pincode</label><input class="input" name="pincode" id="chk-pincode" maxlength="6" pattern="\\d{6}" value="${s.pincode||""}" required /></div>
                        </div>

                        <div class="card-box" style="background:var(--off-white);margin-bottom:18px;font-size:13px;">
                          <div><strong>Serviceability:</strong> <span class="${n!=null&&n.serviceable?"status-success":"status-error"}">${(n==null?void 0:n.message)||""}</span></div>
                        </div>

                        <button type="submit" class="btn btn-black">Continue to Payment →</button>
                      </form>
                    </div>`:`<div class="card-box">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                        <div>
                          <div class="micro-label">Select Settlement Method</div>
                          <h2 class="display-md">Payment Options</h2>
                        </div>
                        <button type="button" class="btn btn-outline btn-sm" id="chk-back-addr">Edit Address</button>
                      </div>

                      <div style="padding:12px 16px;border:1px solid var(--black);border-radius:12px;background:var(--off-white);margin-bottom:18px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                        <span><strong>Atelier Tip:</strong> Pay online via UPI, Card, or Net Banking and save <strong>${i(v.onlineSavings)}</strong> + waive COD fee.</span>
                        ${m?'<button type="button" class="btn btn-black btn-sm" id="switch-to-upi-btn">Switch to UPI &amp; Save</button>':""}
                      </div>

                      <div style="display:flex;flex-direction:column;gap:12px;" id="payment-methods-list">
                        ${["UPI","Card","Net Banking","Wallets"].map(e=>`
                          <label class="payment-option-card ${l===e?"is-selected":""}">
                            <div style="display:flex;gap:12px;align-items:center;">
                              <input type="radio" name="payMethod" value="${e}" ${l===e?"checked":""} />
                              <div>
                                <div style="font-weight:700;">${e}</div>
                                <div class="muted" style="font-size:12px;">Instant settlement • Save ${i(v.onlineSavings)} + Zero COD fee</div>
                              </div>
                            </div>
                            <span class="tag-badge">Save ${i(v.onlineSavings)}</span>
                          </label>
                        `).join("")}

                        <label class="payment-option-card ${l==="COD"?"is-selected":""}" style="${b.eligible?"":"opacity:0.55;cursor:not-allowed;"}">
                          <div style="display:flex;gap:12px;align-items:flex-start;">
                            <input type="radio" name="payMethod" value="COD" ${l==="COD"?"checked":""} ${b.eligible?"":"disabled"} />
                            <div>
                              <div style="font-weight:700;">Cash on Delivery (COD)</div>
                              <div class="muted" style="font-size:12px;">
                                Order limit: ${i(v.minOrder)}–${i(v.maxOrder)} •
                                Fee: ${a.codFee===0?"Free (above "+i(v.freeAbove)+")":i(v.codFee)}
                                ${v.partialCodEnabled?` • Partial advance required: ${i(a.partialAdvance)}`:""}
                              </div>
                              ${b.eligible?`<div class="status-success" style="font-size:12px;margin-top:4px;">Verified COD available at ${s.pincode} (Phone OTP required)</div>`:`<div class="status-error" style="font-size:12px;margin-top:4px;font-weight:600;">Unavailable: ${b.reason}</div>`}
                            </div>
                          </div>
                          <span class="cod-micro-badge">${b.eligible?"Eligible":"Restricted"}</span>
                        </label>
                      </div>

                      <div style="margin-top:24px;">
                        <button type="button" class="btn btn-black" id="place-order-btn" style="width:100%;" ${n!=null&&n.serviceable?"":"disabled"}>
                          ${B}
                        </button>
                      </div>
                    </div>`}
            </div>

            <!-- Live Order Summary Sidebar -->
            <aside class="card-box" style="position:sticky;top:96px;">
              <div class="micro-label" style="margin-bottom:14px;">Order Summary (${r.cart.reduce((e,t)=>e+t.qty,0)} Items)</div>
              <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;max-height:240px;overflow-y:auto;">
                ${r.cart.map(e=>`
                  <div style="display:flex;gap:10px;align-items:center;font-size:13px;">
                    <img src="${e.image}" alt="${e.name}" style="width:48px;height:62px;object-fit:cover;border-radius:8px;" />
                    <div style="flex:1;">
                      <div style="font-weight:600;">${e.name}</div>
                      <div class="muted" style="font-size:11px;">${e.size} × ${e.qty}</div>
                    </div>
                    <div style="font-weight:600;">${i(e.price*e.qty)}</div>
                  </div>
                `).join("")}
              </div>

              <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
                <input id="chk-coupon-code" class="input" style="flex:1 1 120px;min-width:0;" placeholder="Coupon code" value="${((O=r.activeCoupon)==null?void 0:O.code)||""}" />
                <button type="button" class="btn btn-outline btn-sm" id="chk-apply-coupon">Apply</button>
              </div>
              <button type="button" id="chk-view-coupons" style="font-size:12px;text-decoration:underline;margin-bottom:14px;">Browse Coupons</button>

              <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;border-top:var(--border-light);padding-top:12px;">
                <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${i(a.subtotal)}</span></div>
                ${a.discount>0?`<div style="display:flex;justify-content:space-between;" class="status-success"><span>Coupon Discount</span><span>-${i(a.discount)}</span></div>`:""}
                ${a.onlineSavings>0?`<div style="display:flex;justify-content:space-between;" class="status-success"><span>Online Payment Savings</span><span>-${i(a.onlineSavings)}</span></div>`:""}
                <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${a.shipping===0?"Free":i(a.shipping)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span>COD Fee</span><span>${a.codFee===0?"Rs 0":i(a.codFee)}</span></div>
                <div style="display:flex;justify-content:space-between;" class="muted"><span>Included Tax (GST 5%)</span><span>${i(a.tax)}</span></div>
                <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;border-top:var(--border-light);padding-top:10px;margin-top:4px;">
                  <span>${m?"Total Payable on Delivery":"Total Payable Now"}</span>
                  <span>${i(m?a.codPayableOnDelivery:a.total)}</span>
                </div>
                ${m&&a.partialAdvance>0?`<div style="display:flex;justify-content:space-between;font-size:12px;" class="muted"><span>Online Advance Now</span><span>${i(a.partialAdvance)}</span></div>`:""}
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;const S=d.querySelector("#checkout-progress-bar");S&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&I.fromTo(S,{scaleX:c===1?.15:.5},{scaleX:c===1?.5:1,transformOrigin:"left center",duration:.45,ease:"power3.out"}),(D=d.querySelector("#step-btn-1"))==null||D.addEventListener("click",()=>{c=1,o()}),(q=d.querySelector("#step-btn-2"))==null||q.addEventListener("click",()=>{if(!s.line1||!s.phone)return u("Complete delivery address first.","error");c=2,o()}),d.querySelectorAll(".js-pick-addr").forEach(e=>e.addEventListener("click",async()=>{var x,N;const t=(N=(x=g().user)==null?void 0:x.addresses)==null?void 0:N.find(R=>R.id===e.dataset.id);t&&(s={...t},n=await p.checkPincode(s.pincode),o())})),(A=d.querySelector("#chk-new-addr"))==null||A.addEventListener("click",()=>V(null,async e=>{const t=g().user;if(t){const x={...t,addresses:[e,...t.addresses||[]]};f({user:x})}s=e,n=await p.checkPincode(e.pincode),o()})),(E=d.querySelector("#chk-pincode"))==null||E.addEventListener("change",async e=>{n=await p.checkPincode(e.target.value),s.pincode=e.target.value,o()}),(j=d.querySelector("#chk-addr-form"))==null||j.addEventListener("submit",async e=>{e.preventDefault();const t=new FormData(e.target);if(s={...s,fullName:t.get("fullName").trim(),phone:t.get("phone").trim(),line1:t.get("line1").trim(),city:t.get("city").trim(),state:t.get("state").trim(),pincode:t.get("pincode").trim()},n=await p.checkPincode(s.pincode),!n.serviceable)return u(n.message,"error"),o();c=2,o()}),(z=d.querySelector("#chk-back-addr"))==null||z.addEventListener("click",()=>{c=1,o()}),(M=d.querySelector("#switch-to-upi-btn"))==null||M.addEventListener("click",()=>{l="UPI",f({selectedPaymentMethod:"UPI"}),o()}),d.querySelectorAll('input[name="payMethod"]').forEach(e=>e.addEventListener("change",()=>{l=e.value,f({selectedPaymentMethod:l}),o()})),(L=d.querySelector("#chk-apply-coupon"))==null||L.addEventListener("click",async()=>{const e=d.querySelector("#chk-coupon-code").value,t=await p.validateCoupon(e,a.subtotal);if(!t.ok)return u(t.message,"error");f({activeCoupon:t.coupon}),u(t.message,"success"),o()}),(T=d.querySelector("#chk-view-coupons"))==null||T.addEventListener("click",()=>X(async e=>{const t=await p.validateCoupon(e,a.subtotal);if(!t.ok)return u(t.message,"error");f({activeCoupon:t.coupon}),u(t.message,"success"),o()})),(F=d.querySelector("#place-order-btn"))==null||F.addEventListener("click",()=>{const e=async()=>{const t=await p.placeOrder({address:s,paymentMethod:l,coupon:g().activeCoupon,pincodeInfo:n});if(!t.ok)return u(t.message,"error");u(`Order ${t.order.id} placed successfully!`,"success"),U.navigate(`/order-confirmation/${t.order.id}`)};l==="COD"?G({phone:s.phone,amountDue:a.codPayableOnDelivery,partialAdvance:a.partialAdvance,onVerified:e}):H({method:l,amount:a.total,onSuccess:e,onFailure:()=>u("Payment declined. Retry or switch to Cash on Delivery.","error")})})};await o()}export{Z as render};
