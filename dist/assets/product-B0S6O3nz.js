import{g as l}from"./gsap-Cv7Rbbxj.js";import{e as M,s as V,g as c,i as h,f as T,r as D,j as W,k as N,c as H,l as F,t as G,a as U,m as Q,n as X,p as Y,q as _,h as J,b as K}from"./index-0qsuGgK5.js";async function Z(s,u){var k,q,E,L,z,C,j,P,A,R;const t=await M.getProductBySlug(u.params.slug);if(!t){s.innerHTML=`
      <div class="page-top-pad section">
        <div class="container" style="text-align:center;padding:80px 0;">
          <h1 class="display-lg" style="margin-bottom:12px;">Piece Not Found</h1>
          <p class="muted" style="margin-bottom:24px;">This archival item may have moved.</p>
          <a href="/shop" class="btn btn-black">Return to Shop</a>
        </div>
      </div>
    `;return}document.title=`${t.name} | FAUNA`;const v=c(),f=[t.id,...v.recentlyViewed.filter(e=>e!==t.id)].slice(0,6);V({recentlyViewed:f});let y=t.sizes[0],m=t.colors[0],o=1,d=t.images[0];const g=c().reviews.filter(e=>e.productSlug===t.slug),x=c().products.filter(e=>e.category===t.category&&e.id!==t.id).slice(0,4),$=c().products.filter(e=>f.includes(e.id)&&e.id!==t.id).slice(0,4),w=c().wishlist.includes(t.id);s.innerHTML=`
    <div class="page-top-pad section">
      <div class="container">
        <div style="margin-bottom:20px;font-size:12px;" class="muted">
          <a href="/">Home</a> / <a href="/category/${t.category}" style="text-transform:capitalize;">${t.category}</a> / <span>${t.name}</span>
        </div>

        <div class="pdp-grid">
          <div class="pdp-gallery">
            <div class="pdp-main-img" id="pdp-main-img">
              <img src="${d}" alt="${t.name}" id="pdp-zoom-src" />
            </div>
            <div class="pdp-thumbs">
              ${t.images.map((e,i)=>`
                <button type="button" class="pdp-thumb ${i===0?"is-active":""}" data-src="${e}">
                  <img src="${e}" alt="${t.name} view ${i+1}" />
                </button>
              `).join("")}
            </div>
          </div>

          <div class="pdp-sticky-info">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;">
              <span class="micro-label muted">${t.brand}</span>
              <button type="button" class="btn btn-ghost btn-sm" id="pdp-share">${h.share} Share</button>
            </div>

            <h1 class="display-md" style="margin-bottom:10px;">${t.name}</h1>

            <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;flex-wrap:wrap;">
              <div class="price-row" style="font-size:22px;">
                <span id="pdp-price-num">${T(t.price)}</span>
                ${t.oldPrice?`<span class="price-old">${T(t.oldPrice)}</span>`:""}
              </div>
              <span class="cod-micro-badge">${t.codEligible?"Cash on Delivery Available":"Prepaid Only"}</span>
              <span class="micro-label ${t.stock>0?"status-success":"status-error"}">
                ${t.stock>5?`In Stock (${t.stock} ready)`:t.stock>0?`Low Stock (${t.stock} left)`:"Out of Stock"}
              </span>
              <span style="font-size:13px;display:inline-flex;align-items:center;gap:4px;" id="pdp-stars">
                ${Array.from({length:5},(e,i)=>`<span class="js-pdp-star" style="opacity:${i<Math.round(t.rating)?1:.25};">★</span>`).join("")}
                <span>${t.rating} (${t.reviewCount})</span>
              </span>
            </div>

            <p style="color:var(--charcoal);margin-bottom:22px;">${t.description}</p>

            <div class="field">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label>Size</label>
                <button type="button" id="pdp-size-guide" style="font-size:11px;text-decoration:underline;letter-spacing:0.1em;text-transform:uppercase;">Size Guide</button>
              </div>
              <div class="chip-group" id="pdp-sizes">
                ${t.sizes.map((e,i)=>`<button type="button" class="chip ${i===0?"is-selected":""}" data-size="${e}">${e}</button>`).join("")}
              </div>
            </div>

            <div class="field">
              <label>Color</label>
              <div class="chip-group" id="pdp-colors">
                ${t.colors.map((e,i)=>`<button type="button" class="chip ${i===0?"is-selected":""}" data-color="${e}">${e}</button>`).join("")}
              </div>
            </div>

            <div style="display:flex;gap:12px;align-items:center;margin:20px 0;flex-wrap:wrap;">
              <div style="display:inline-flex;align-items:center;border:var(--border-light);border-radius:999px;height:46px;">
                <button type="button" id="pdp-qty-dec" style="padding:0 16px;">-</button>
                <span id="pdp-qty-val" style="min-width:24px;text-align:center;font-weight:600;">1</span>
                <button type="button" id="pdp-qty-inc" style="padding:0 16px;">+</button>
              </div>
              ${t.stock>0?`<button type="button" class="btn btn-black" id="pdp-add" style="flex:1;">Add to Cart</button>
                     <button type="button" class="btn btn-outline" id="pdp-buy-now">Buy Now</button>`:'<button type="button" class="btn btn-black" id="pdp-notify" style="flex:1;">Notify When Back in Stock</button>'}
              <button type="button" class="card-circle-btn ${w?"is-active":""}" id="pdp-wish" aria-label="Toggle wishlist">
                ${h.heart(w)}
              </button>
            </div>

            <!-- Pincode & COD Checker -->
            <div class="card-box" style="background:var(--off-white);margin-bottom:24px;">
              <div class="micro-label" style="margin-bottom:8px;">Delivery & COD Availability</div>
              <form id="pdp-pin-form" style="display:flex;gap:8px;">
                <input id="pdp-pin-input" class="input" maxlength="6" value="${v.lastPincode||"400001"}" placeholder="Enter 6-digit pincode" />
                <button type="submit" class="btn btn-black btn-sm">Check</button>
              </form>
              <div id="pdp-pin-result" style="margin-top:10px;font-size:13px;"></div>
            </div>

            <!-- Accordions -->
            <div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Description <span>+</span></button>
                <div class="accordion-panel">
                  <p style="font-size:14px;line-height:1.7;">${t.description}</p>
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Details &amp; Fit <span>+</span></button>
                <div class="accordion-panel" hidden>
                  <ul style="list-style:disc;padding-left:18px;display:flex;flex-direction:column;gap:4px;margin-bottom:10px;">
                    ${t.details.map(e=>`<li>${e}</li>`).join("")}
                  </ul>
                  <p class="muted" style="font-size:13px;">Relaxed architectural cut. True to standard sizing — consult the <a href="/size-guide" style="text-decoration:underline;color:#000;">Size Guide</a> or <a href="/care-guide" style="text-decoration:underline;color:#000;">Care Guide</a>.</p>
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Shipping, Returns &amp; COD <span>+</span></button>
                <div class="accordion-panel" hidden>
                  Free express shipping above Rs 2,500. COD eligible on orders Rs 299–5,000 (Rs 49 fee waived above Rs 3,999). Pay online via UPI/Card to save Rs 40 instantly. 14-day easy returns to UPI or original source. See full <a href="/cod-policy" style="text-decoration:underline;color:#000;">COD Policy</a> &amp; <a href="/returns-policy" style="text-decoration:underline;color:#000;">Returns Policy</a>.
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-btn js-acc-btn">Client Reviews (${g.length}) <span>+</span></button>
                <div class="accordion-panel" id="pdp-reviews-panel">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
                    <span class="micro-label muted">House Rating: ${t.rating} ★ (${t.reviewCount} verified)</span>
                    <button type="button" class="btn btn-outline btn-sm" id="pdp-write-review">Write a Review</button>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:12px;">
                    ${g.length===0?'<p class="muted">No reviews yet. Be the first patron to review this piece.</p>':g.map(e=>`
                          <div style="border-bottom:var(--border-light);padding-bottom:10px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;">
                              <span><strong>${e.author}</strong> (${e.city}) ${e.verified?'<span class="cod-micro-badge" style="margin-left:6px;">Verified Buyer</span>':""}</span>
                              <span>${"★".repeat(e.rating)}</span>
                            </div>
                            <div style="font-weight:600;margin-top:4px;">${e.title}</div>
                            <p class="muted" style="font-size:13px;">${e.comment}</p>
                            ${e.photo?`<img src="${e.photo}" alt="Customer review" style="width:72px;height:72px;object-fit:cover;border-radius:8px;margin-top:6px;" />`:""}
                          </div>
                        `).join("")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${x.length?`<div style="margin-top:88px;">
                <h2 class="display-md" style="margin-bottom:24px;">Complete the Look</h2>
                <div class="products-grid cols-4 js-rel-grid">${x.map(e=>D(e)).join("")}</div>
               </div>`:""}

        ${$.length?`<div style="margin-top:64px;">
                <h2 class="display-md" style="margin-bottom:24px;">Recently Viewed</h2>
                <div class="products-grid cols-4 js-rec-grid">${$.map(e=>D(e)).join("")}</div>
               </div>`:""}
      </div>
    </div>
  `;const n=s.querySelector("#pdp-main-img"),a=s.querySelector("#pdp-zoom-src"),b=W();if(n==null||n.addEventListener("click",()=>N(d,t.name)),n&&a&&!b&&window.matchMedia("(hover: hover)").matches){const e=l.quickTo(a,"xPercent",{duration:.35,ease:"power3.out"}),i=l.quickTo(a,"yPercent",{duration:.35,ease:"power3.out"});n.addEventListener("mouseenter",()=>{l.to(a,{scale:1.38,duration:.4,ease:"power2.out",overwrite:"auto"})}),n.addEventListener("mousemove",r=>{const p=n.getBoundingClientRect(),B=((r.clientX-p.left)/p.width-.5)*-28,I=((r.clientY-p.top)/p.height-.5)*-28;e(B),i(I)}),n.addEventListener("mouseleave",()=>{l.to(a,{scale:1,duration:.35,ease:"power2.out",overwrite:"auto"}),e(0),i(0)})}s.querySelectorAll(".pdp-thumb").forEach(e=>e.addEventListener("click",()=>{d!==e.dataset.src&&(d=e.dataset.src,s.querySelectorAll(".pdp-thumb").forEach(i=>i.classList.toggle("is-active",i===e)),b?a.src=d:l.to(a,{autoAlpha:.25,duration:.16,onComplete:()=>{a.src=d,l.to(a,{autoAlpha:1,duration:.28,ease:"power2.out"})}}))})),s.querySelectorAll("#pdp-sizes .chip").forEach(e=>e.addEventListener("click",()=>{y=e.dataset.size,s.querySelectorAll("#pdp-sizes .chip").forEach(i=>i.classList.toggle("is-selected",i===e))})),s.querySelectorAll("#pdp-colors .chip").forEach(e=>e.addEventListener("click",()=>{m=e.dataset.color,s.querySelectorAll("#pdp-colors .chip").forEach(i=>i.classList.toggle("is-selected",i===e))})),(k=s.querySelector("#pdp-qty-inc"))==null||k.addEventListener("click",()=>{o=Math.min(t.stock||10,o+1),s.querySelector("#pdp-qty-val").textContent=String(o)}),(q=s.querySelector("#pdp-qty-dec"))==null||q.addEventListener("click",()=>{o=Math.max(1,o-1),s.querySelector("#pdp-qty-val").textContent=String(o)}),(E=s.querySelector("#pdp-add"))==null||E.addEventListener("click",()=>H(t,{size:y,color:m,qty:o})),(L=s.querySelector("#pdp-buy-now"))==null||L.addEventListener("click",()=>{H(t,{size:y,color:m,qty:o}),u.navigate("/checkout")}),(z=s.querySelector("#pdp-notify"))==null||z.addEventListener("click",()=>F(t.name)),(C=s.querySelector("#pdp-wish"))==null||C.addEventListener("click",e=>{G(t.id);const i=c().wishlist.includes(t.id);e.currentTarget.classList.toggle("is-active",i),e.currentTarget.innerHTML=h.heart(i),U(e.currentTarget)}),(j=s.querySelector("#pdp-size-guide"))==null||j.addEventListener("click",Q),(P=s.querySelector("#pdp-share"))==null||P.addEventListener("click",()=>X(t.name));const S=async e=>{const i=await M.checkPincode(e),r=s.querySelector("#pdp-pin-result");i.serviceable?t.codEligible?r.innerHTML=`<span class="${i.codAvailable?"status-success":"status-error"}">${i.message}</span>`:r.innerHTML=`<span class="status-error">COD not available for this archival item (Prepaid Only). Express delivery in ${i.etaDays} days.</span>`:r.innerHTML=`<span class="status-error">${i.message}</span>`};S(v.lastPincode||"400001"),(A=s.querySelector("#pdp-pin-form"))==null||A.addEventListener("submit",e=>{e.preventDefault(),S(s.querySelector("#pdp-pin-input").value)}),s.querySelectorAll(".js-acc-btn").forEach(e=>e.addEventListener("click",()=>{const i=e.nextElementSibling;i.hidden=!i.hidden})),(R=s.querySelector("#pdp-write-review"))==null||R.addEventListener("click",()=>{Y(t.slug,()=>Z(s,u))});const O=l.context(()=>{_(s.querySelector("#pdp-price-num"),t.price,{prefix:"Rs ",duration:.65}),b||l.from(s.querySelectorAll(".js-pdp-star"),{scale:0,autoAlpha:0,stagger:.06,duration:.35,ease:"back.out(1.7)"}),J(s,{onQuickView:K})},s);return()=>O.revert()}export{Z as render};
