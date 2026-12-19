import{g as $}from"./gsap-Cv7Rbbxj.js";import{r as k,h as S,b as C,e as x,f as u,s as l,g as o,u as b,c as j,v as E}from"./index-0qsuGgK5.js";async function z(i,w){if(w.path==="/wishlist"){(()=>{const a=o(),v=a.products.filter(g=>a.wishlist.includes(g.id));i.innerHTML=`
        <div class="page-top-pad section">
          <div class="container">
            <div class="section-header">
              <div>
                <span class="micro-label muted">Saved Pieces</span>
                <h1 class="display-lg">Wishlist (${v.length})</h1>
              </div>
              <a href="/shop" class="btn btn-outline">Continue Shopping</a>
            </div>
            ${v.length===0?`<div class="card-box" style="text-align:center;padding:64px 24px;">
                    <p class="muted" style="margin-bottom:16px;">Your wishlist is empty.</p>
                    <a href="/shop" class="btn btn-black">Explore Pieces</a>
                   </div>`:`<div class="products-grid cols-4" id="wish-grid">${v.map(g=>k(g)).join("")}</div>`}
          </div>
        </div>
      `,S(i,{onQuickView:C})})();return}const d=()=>{var m,h,f;const r=o(),a=x.calculateTotals({cart:r.cart,coupon:r.activeCoupon,paymentMethod:"COD"}),v=2500,g=Math.min(100,Math.round(a.subtotal/v*100)),y=Math.max(0,v-a.subtotal);i.innerHTML=`
      <div class="page-top-pad section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="micro-label muted">Shopping Bag</span>
              <h1 class="display-lg">Your Bag (${r.cart.reduce((t,e)=>t+e.qty,0)})</h1>
            </div>
            <a href="/shop" class="btn btn-outline">Continue Shopping</a>
          </div>

          <a href="/cod-policy" class="card-box" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;padding:12px 18px;background:var(--off-white);font-size:12px;">
            <span><strong>Free Shipping above Rs 999</strong> • 7-Day Easy Returns • OTP-Verified Cash on Delivery • 24/7 Support</span>
            <span class="micro-label">COD Policy →</span>
          </a>

          ${r.cart.length===0?`<div class="card-box" style="text-align:center;padding:64px 24px;">
                  <h2 class="display-md" style="margin-bottom:10px;">Your Bag is Empty</h2>
                  <p class="muted" style="margin-bottom:20px;">Add monochrome tailoring or accessories to proceed to checkout.</p>
                  <a href="/shop" class="btn btn-black">Browse Catalog</a>
                 </div>`:`<div class="checkout-grid">
                  <div>
                    <div class="card-box" style="margin-bottom:16px;background:var(--off-white);">
                      <div style="font-size:13px;margin-bottom:8px;">
                        ${y>0?`Add <strong>${u(y)}</strong> more for <strong>Free Express Shipping</strong>`:"<strong>Free Express Shipping Unlocked!</strong>"}
                      </div>
                      <div style="height:5px;background:var(--light-grey);border-radius:99px;overflow:hidden;">
                        <div style="height:100%;width:${g}%;background:var(--black);"></div>
                      </div>
                    </div>

                    <div style="display:flex;flex-direction:column;gap:14px;">
                      ${r.cart.map((t,e)=>`
                        <div class="card-box js-cart-row" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;overflow:hidden;">
                          <img src="${t.image}" alt="${t.name}" style="width:96px;height:124px;object-fit:cover;border-radius:12px;" />
                          <div style="flex:1;min-width:min(180px, 100%);">
                            <a href="/product/${t.slug}" style="font-weight:700;font-size:16px;">${t.name}</a>
                            <div class="muted" style="font-size:13px;margin:4px 0;">Size: ${t.size} • Color: ${t.color}</div>
                            <span class="cod-micro-badge">COD Available</span>
                            <div style="display:flex;gap:12px;margin-top:12px;align-items:center;flex-wrap:wrap;">
                              <div style="display:inline-flex;align-items:center;border:var(--border-light);border-radius:999px;">
                                <button type="button" class="js-c-dec" data-idx="${e}" style="padding:4px 12px;">-</button>
                                <span style="min-width:20px;text-align:center;font-size:13px;">${t.qty}</span>
                                <button type="button" class="js-c-inc" data-idx="${e}" style="padding:4px 12px;">+</button>
                              </div>
                              <button type="button" class="js-c-save muted" data-idx="${e}" style="font-size:12px;text-decoration:underline;">Save for later</button>
                              <button type="button" class="js-c-rem status-error" data-idx="${e}" style="font-size:12px;text-decoration:underline;">Remove</button>
                            </div>
                          </div>
                          <div style="font-weight:700;font-size:16px;">${u(t.price*t.qty)}</div>
                        </div>
                      `).join("")}
                    </div>
                  </div>

                  <div class="card-box" style="position:sticky;top:96px;">
                    <div class="micro-label" style="margin-bottom:14px;">Order Summary</div>
                    <form id="cart-coupon-form" style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
                      <input id="cart-coupon-input" class="input" style="flex:1 1 120px;min-width:0;" placeholder="Coupon (e.g. FAUNA10)" value="${((m=r.activeCoupon)==null?void 0:m.code)||""}" />
                      <button type="submit" class="btn btn-black btn-sm">Apply</button>
                    </form>
                    <button type="button" id="cart-browse-coupons" style="font-size:12px;text-decoration:underline;margin-bottom:16px;">View available offers</button>

                    <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;border-top:var(--border-light);padding-top:14px;">
                      <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${u(a.subtotal)}</span></div>
                      ${a.discount>0?`<div style="display:flex;justify-content:space-between;" class="status-success"><span>Coupon (${r.activeCoupon.code})</span><span>-${u(a.discount)}</span></div>`:""}
                      <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${a.shipping===0?"Free":u(a.shipping)}</span></div>
                      <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;border-top:var(--border-light);padding-top:10px;">
                        <span>Estimated Total</span>
                        <span>${u(a.subtotal-a.discount+a.shipping)}</span>
                      </div>
                    </div>

                    <div class="card-box" style="background:var(--off-white);margin:14px 0;padding:12px;font-size:12px;">
                      <strong>Cash on Delivery Available</strong> — Verify pincode & save Rs 40 with online payment at checkout.
                    </div>

                    <a href="/checkout" class="btn btn-black" style="width:100%;">Proceed to Checkout →</a>
                  </div>
                </div>`}

          ${r.savedForLater.length>0?`<div style="margin-top:64px;">
                  <h2 class="display-md" style="margin-bottom:18px;">Saved for Later (${r.savedForLater.length})</h2>
                  <div class="products-grid cols-4">
                    ${r.savedForLater.map((t,e)=>`
                      <div class="card-box">
                        <img src="${t.image}" alt="${t.name}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;margin-bottom:10px;" />
                        <div style="font-weight:600;">${t.name}</div>
                        <div class="muted" style="font-size:13px;margin:4px 0;">${u(t.price)}</div>
                        <button type="button" class="btn btn-black btn-sm js-move-to-bag" data-idx="${e}" style="margin-top:8px;">Move to Bag</button>
                      </div>
                    `).join("")}
                  </div>
                 </div>`:""}
        </div>
      </div>
    `,i.querySelectorAll(".js-c-inc").forEach(t=>t.addEventListener("click",()=>{const e=Number(t.dataset.idx);l({cart:o().cart.map((s,c)=>c===e?{...s,qty:s.qty+1}:s)}),d()})),i.querySelectorAll(".js-c-dec").forEach(t=>t.addEventListener("click",()=>{const e=Number(t.dataset.idx),c=o().cart[e].qty>1?o().cart.map((n,p)=>p===e?{...n,qty:n.qty-1}:n):o().cart.filter((n,p)=>p!==e);l({cart:c}),d()})),i.querySelectorAll(".js-c-rem").forEach(t=>t.addEventListener("click",()=>{const e=Number(t.dataset.idx),s=t.closest(".js-cart-row"),c=window.matchMedia("(prefers-reduced-motion: reduce)").matches;s&&!c?$.to(s,{height:0,opacity:0,paddingTop:0,paddingBottom:0,marginBottom:0,borderWidth:0,duration:.3,ease:"power2.in",onComplete:()=>{l({cart:o().cart.filter((n,p)=>p!==e)}),d()}}):(l({cart:o().cart.filter((n,p)=>p!==e)}),d())})),i.querySelectorAll(".js-c-save").forEach(t=>t.addEventListener("click",()=>{const e=Number(t.dataset.idx),s=o().cart[e];l({cart:o().cart.filter((c,n)=>n!==e),savedForLater:[s,...o().savedForLater]}),b("Moved to Saved for Later.","info"),d()})),i.querySelectorAll(".js-move-to-bag").forEach(t=>t.addEventListener("click",()=>{const e=Number(t.dataset.idx),s=o().savedForLater[e],c=o().products.find(n=>n.id===s.productId);c&&j(c,{size:s.size,color:s.color,qty:s.qty}),l({savedForLater:o().savedForLater.filter((n,p)=>p!==e)}),d()})),(h=i.querySelector("#cart-coupon-form"))==null||h.addEventListener("submit",async t=>{t.preventDefault();const e=i.querySelector("#cart-coupon-input").value,s=await x.validateCoupon(e,a.subtotal);if(!s.ok)return b(s.message,"error");l({activeCoupon:s.coupon}),b(s.message,"success"),d()}),(f=i.querySelector("#cart-browse-coupons"))==null||f.addEventListener("click",()=>E(async t=>{const e=await x.validateCoupon(t,a.subtotal);if(!e.ok)return b(e.message,"error");l({activeCoupon:e.coupon}),b(e.message,"success"),d()}))};d()}export{z as render};
