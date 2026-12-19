import{f as p,r as O,s as m,u as v,g as r,w as D,y as R,A as q,e as f,h as j,b as U}from"./index-0qsuGgK5.js";import"./gsap-Cv7Rbbxj.js";async function u(s,i){var b,y,g,h,$,x,w,S,P;const a=r();if(!a.user){i.navigate("/login");return}const n=i.path.startsWith("/account/order/")?"order-detail":i.params.tab||"profile",C=[{id:"profile",label:"Profile",href:"/account/profile"},{id:"orders",label:`Orders (${a.orders.length})`,href:"/account/orders"},{id:"addresses",label:"Saved Addresses",href:"/account/addresses"},{id:"wishlist",label:`Wishlist (${a.wishlist.length})`,href:"/account/wishlist"},{id:"returns",label:"Returns & COD Refunds",href:"/account/returns"},{id:"notifications",label:`Inbox (${a.notifications.filter(e=>!e.read).length})`,href:"/account/notifications"},{id:"payments",label:"Payment Methods",href:"/account/payments"},{id:"password",label:"Change Password",href:"/account/password"}];let d="";if(n==="profile")d=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Client Profile</h2>
        <form id="acc-profile-form">
          <div class="form-grid-2">
            <div class="field"><label>Name</label><input class="input" name="name" value="${a.user.name}" required /></div>
            <div class="field"><label>Email</label><input class="input" name="email" type="email" value="${a.user.email}" required /></div>
            <div class="field"><label>Mobile</label><input class="input" name="phone" maxlength="10" value="${a.user.phone}" required /></div>
            <div class="field"><label>Refund UPI ID</label><input class="input" name="savedUpi" value="${a.user.savedUpi||""}" placeholder="name@upi" /></div>
          </div>
          <button type="submit" class="btn btn-black">Save Changes</button>
        </form>
      </div>
    `;else if(n==="orders")d=`
      <div style="display:flex;flex-direction:column;gap:14px;">
        <h2 class="display-md">Order History</h2>
        ${a.orders.map(e=>`
          <div class="card-box" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:14px;align-items:center;">
            <div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                <strong>${e.id}</strong>
                <span class="cod-micro-badge">${e.paymentMethod}</span>
                <span class="tag-badge ${e.paymentStatus==="Paid"?"":"is-outline"}">${e.paymentStatus}</span>
              </div>
              <div class="muted" style="font-size:13px;">Status: <strong>${e.status}</strong> • ${e.items.length} piece(s) • Total ${p(e.total)}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="/account/order/${e.id}" class="btn btn-black btn-sm">View Details</a>
              <a href="/track-order?id=${e.id}&phone=${e.customerPhone}" class="btn btn-outline btn-sm">Track</a>
            </div>
          </div>
        `).join("")}
      </div>
    `;else if(n==="order-detail"){const e=a.orders.find(t=>t.id===i.params.id);e?d=`
        <div class="card-box">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
            <div>
              <div class="micro-label muted">${e.paymentMethod} • ${e.paymentStatus}</div>
              <h2 class="display-md">${e.id}</h2>
              <div class="muted" style="font-size:13px;">Status: ${e.status} • Delivery OTP: <strong>${e.deliveryOtp}</strong></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              ${e.paymentMethod==="COD"&&e.paymentStatus!=="Paid"&&e.status!=="Cancelled"?`<button type="button" class="btn btn-black btn-sm" id="acc-pay-online" data-id="${e.id}">Pay Online &amp; Save</button>`:""}
              ${["Shipped","Out for Delivery","Delivered","Cancelled","RTO"].includes(e.status)?"":`<button type="button" class="btn btn-outline btn-sm" id="acc-cancel-order" data-id="${e.id}">Cancel Order</button>`}
              ${e.status==="Delivered"&&!e.refund?`<button type="button" class="btn btn-outline btn-sm" id="acc-return-order" data-id="${e.id}">Request Return / COD Refund</button>`:""}
            </div>
          </div>

          <div class="timeline" style="margin-bottom:22px;">
            ${e.timeline.map(t=>`<div class="timeline-step ${t.done?"is-done":""}"><strong>${t.step}</strong> <span class="muted" style="font-size:12px;">(${t.time})</span></div>`).join("")}
          </div>

          ${e.refund?`<div class="card-box" style="background:var(--off-white);margin-bottom:18px;">
                  <div class="micro-label">Refund Status (${e.refund.mode})</div>
                  <div style="font-weight:700;margin:4px 0;">${p(e.refund.amount)} — ${e.refund.status}</div>
                  <div style="font-size:12px;" class="muted">${e.refund.steps.join(" → ")}</div>
                 </div>`:""}

          <div>
            ${e.items.map(t=>`
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:var(--border-light);">
                <span>${t.name} (${t.size}) × ${t.qty}</span>
                <strong>${p(t.price*t.qty)}</strong>
              </div>
            `).join("")}
            <div style="display:flex;justify-content:space-between;padding-top:12px;font-weight:700;">
              <span>Total</span><span>${p(e.total)}</span>
            </div>
          </div>
        </div>
      `:d='<div class="card-box"><p>Order not found.</p><a href="/account/orders" class="btn btn-black btn-sm">Back to Orders</a></div>'}else if(n==="addresses")d=`
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 class="display-md">Saved Addresses</h2>
          <button type="button" class="btn btn-black btn-sm" id="acc-add-addr">+ Add Address</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
          ${(a.user.addresses||[]).map(e=>`
            <div class="card-box" style="background:var(--off-white);">
              <div class="micro-label">${e.label}</div>
              <div style="font-weight:700;margin-top:4px;">${e.fullName}</div>
              <div class="muted" style="font-size:13px;">${e.line1}, ${e.city}, ${e.state} - ${e.pincode}</div>
              <div style="font-size:12px;margin:6px 0;">+91 ${e.phone}</div>
              <button type="button" class="btn btn-outline btn-sm js-del-addr" data-id="${e.id}">Delete</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;else if(n==="wishlist")d=`<h2 class="display-md" style="margin-bottom:16px;">Saved Wishlist</h2><div class="products-grid cols-3">${a.products.filter(t=>a.wishlist.includes(t.id)).map(t=>O(t)).join("")||'<p class="muted">No items saved.</p>'}</div>`;else if(n==="returns"){const e=a.orders.filter(t=>t.refund||t.status==="Returned"||t.status==="Return Requested");d=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:12px;">Returns &amp; COD Refunds</h2>
        <p class="muted" style="margin-bottom:18px;">COD order refunds are remitted to your UPI ID (${a.user.savedUpi||"not set"}) within 48 hours of pickup QC.</p>
        ${e.length===0?'<p class="muted">No active return or refund requests. Open any Delivered order under <a href="/account/orders" style="text-decoration:underline;">Orders</a> to initiate a return.</p>':e.map(t=>{var l,o,c;return`
              <div class="card-box" style="background:var(--off-white);margin-bottom:10px;">
                <strong>${t.id}</strong> — ${((l=t.refund)==null?void 0:l.status)||t.status} (${p(t.total)})
                <div class="muted" style="font-size:12px;margin-top:4px;">Timeline: ${((c=(o=t.refund)==null?void 0:o.steps)==null?void 0:c.join(" → "))||"Requested → QC → Remitted"}</div>
              </div>
            `}).join("")}
      </div>
    `}else n==="notifications"?d=`
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 class="display-md">Atelier Notifications Inbox</h2>
          <button type="button" class="btn btn-outline btn-sm" id="acc-read-all">Mark All Read</button>
        </div>
        <p class="muted" style="font-size:12px;margin-bottom:14px;">All SMS, WhatsApp, COD OTP, and refund updates appear here inside the site.</p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${a.notifications.map(e=>`
            <div class="card-box" style="background:${e.read?"var(--white)":"var(--off-white)"};border-left:${e.read?"1px solid var(--light-grey)":"3px solid var(--black)"};">
              <div style="display:flex;justify-content:space-between;font-size:12px;">
                <span class="micro-label">${e.type}</span>
                <span class="muted">${e.time}</span>
              </div>
              <div style="font-weight:700;margin:4px 0;">${e.title}</div>
              <p class="muted" style="font-size:13px;">${e.body}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `:n==="payments"?d=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:12px;">Payment &amp; Refund Preferences</h2>
        <form id="acc-upi-form">
          <div class="field"><label>Primary UPI ID (for instant checkout &amp; COD refunds)</label><input class="input" id="acc-upi-val" value="${a.user.savedUpi||""}" placeholder="username@upi" required /></div>
          <button type="submit" class="btn btn-black">Save UPI Method</button>
        </form>
      </div>
    `:n==="password"&&(d=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:12px;">Change Password</h2>
        <form id="acc-pass-form">
          <div class="field"><label>Current Password</label><input class="input" type="password" required /></div>
          <div class="field"><label>New Password</label><input class="input" type="password" minlength="6" required /></div>
          <button type="submit" class="btn btn-black">Update Password</button>
        </form>
      </div>
    `);s.innerHTML=`
    <div class="page-top-pad section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">My Account</span>
            <h1 class="display-lg">${a.user.name}</h1>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="acc-logout">Sign Out</button>
        </div>

        <div class="account-layout">
          <aside class="sidebar-nav">
            ${C.map(e=>`<a href="${e.href}" class="${n===e.id?"is-active":""}">${e.label}</a>`).join("")}
          </aside>
          <div>${d}</div>
        </div>
      </div>
    </div>
  `,(b=s.querySelector("#acc-logout"))==null||b.addEventListener("click",()=>{m({user:null}),v("Signed out.","info"),i.navigate("/login")}),(y=s.querySelector("#acc-profile-form"))==null||y.addEventListener("submit",e=>{e.preventDefault();const t=new FormData(e.target);m({user:{...r().user,name:t.get("name").trim(),email:t.get("email").trim(),phone:t.get("phone").trim(),savedUpi:t.get("savedUpi").trim()}}),v("Profile updated.","success"),u(s,i)}),(g=s.querySelector("#acc-add-addr"))==null||g.addEventListener("click",()=>D(null,e=>{const t=r().user;m({user:{...t,addresses:[e,...t.addresses||[]]}}),v("Address added.","success"),u(s,i)})),s.querySelectorAll(".js-del-addr").forEach(e=>e.addEventListener("click",()=>{const t=r().user;m({user:{...t,addresses:t.addresses.filter(l=>l.id!==e.dataset.id)}}),u(s,i)})),(h=s.querySelector("#acc-read-all"))==null||h.addEventListener("click",()=>{m({notifications:r().notifications.map(e=>({...e,read:!0}))}),u(s,i)}),($=s.querySelector("#acc-upi-form"))==null||$.addEventListener("submit",e=>{e.preventDefault(),m({user:{...r().user,savedUpi:s.querySelector("#acc-upi-val").value.trim()}}),v("Saved UPI ID updated.","success")}),(x=s.querySelector("#acc-pass-form"))==null||x.addEventListener("submit",e=>{e.preventDefault(),v("Password updated.","success"),e.target.reset()}),(w=s.querySelector("#acc-pay-online"))==null||w.addEventListener("click",e=>{const t=e.target.dataset.id,l=r().orders.find(c=>c.id===t);if(!l)return;const o=Math.max(0,l.total-l.codFee-r().codSettings.onlineSavings);R({method:"UPI",amount:o,onSuccess:()=>{f.convertCodOrderToPrepaid(t),u(s,i)}})}),(S=s.querySelector("#acc-cancel-order"))==null||S.addEventListener("click",e=>{const t=e.target.dataset.id;q({title:"Cancel Order",message:`Cancel ${t} before dispatch?`,onConfirm:()=>{f.updateOrderStatus(t,"Cancelled"),u(s,i)}})}),(P=s.querySelector("#acc-return-order"))==null||P.addEventListener("click",e=>{var c;const t=e.target.dataset.id,l=r().orders.find(k=>k.id===t),o=((c=r().user)==null?void 0:c.savedUpi)||"client@upi";f.updateOrderStatus(t,"Return Requested",{refund:{mode:`COD Refund to UPI (${o})`,amount:l.total,status:"Pickup Scheduled → QC Pending → UPI Remittance",steps:["Return Requested","Courier Pickup","QC Verified",`Refunded to ${o}`]},note:`Return & COD refund (${p(l.total)}) initiated to ${o}.`}),v("Return & refund timeline created.","success"),u(s,i)}),j(s,{onQuickView:U})}export{u as render};
