import{C as $,r as M}from"./chart-bt1crygO.js";import{s as c,u as m,f as p,g as o,e as h,C as B}from"./index-0qsuGgK5.js";import"./gsap-Cv7Rbbxj.js";$.register(...M);async function n(s,l){var S,k,A,D,w,R,P,E;const d=o(),j=l.path.startsWith("/admin/order/"),y=l.path.startsWith("/admin/product-edit/");let i=j?"order-detail":y?"product-form":l.params.section||(d.adminAuthenticated?"dashboard":"login");if(!d.adminAuthenticated){s.innerHTML=`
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
    `,(S=s.querySelector("#admin-login-form"))==null||S.addEventListener("submit",e=>{e.preventDefault(),c({adminAuthenticated:!0}),m("Admin Studio unlocked.","success"),l.navigate("/admin/dashboard")});return}i==="login"&&(i="dashboard");const q=[{id:"dashboard",label:"Dashboard & Charts",href:"/admin/dashboard"},{id:"products",label:`Products (${d.products.length})`,href:"/admin/products"},{id:"product-form",label:"+ Add / Edit Product",href:"/admin/product-form"},{id:"orders",label:`Orders & COD Queue (${d.orders.length})`,href:"/admin/orders"},{id:"customers",label:"Customers & Blocklist",href:"/admin/customers"},{id:"coupons",label:"Coupons",href:"/admin/coupons"},{id:"banners",label:"Banners",href:"/admin/banners"},{id:"reviews",label:"Reviews",href:"/admin/reviews"},{id:"cod-settings",label:"COD Settings & Rules",href:"/admin/cod-settings"},{id:"reports",label:"COD & RTO Reports",href:"/admin/reports"},{id:"settings",label:"Store Settings",href:"/admin/settings"}],v=d.orders.filter(e=>e.paymentMethod.includes("COD")),x=d.orders.filter(e=>!e.paymentMethod.includes("COD")),C=d.orders.reduce((e,a)=>e+(a.status==="Cancelled"?0:a.total),0),O=v.filter(e=>!e.cashCollected&&e.status!=="Cancelled"&&e.status!=="RTO").reduce((e,a)=>e+a.total,0),L=d.orders.filter(e=>e.status==="RTO").length;let r="",g=[];if(i==="dashboard")r=`
      <div class="kpi-grid" style="margin-bottom:24px;">
        <div class="card-box"><div class="micro-label muted">Total Revenue</div><div class="display-md" style="margin-top:6px;">${p(C)}</div></div>
        <div class="card-box"><div class="micro-label muted">Total Orders</div><div class="display-md" style="margin-top:6px;">${d.orders.length}</div></div>
        <div class="card-box"><div class="micro-label muted">COD Cash Pending</div><div class="display-md" style="margin-top:6px;">${p(O)}</div></div>
        <div class="card-box"><div class="micro-label muted">RTO Rate</div><div class="display-md" style="margin-top:6px;">${d.orders.length?Math.round(L/d.orders.length*100):0}%</div></div>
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
    `;else if(i==="products")r=`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h2 class="display-md">Catalog Inventory</h2>
        <a href="/admin/product-form" class="btn btn-black btn-sm">+ Add Product</a>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>COD</th><th>Actions</th></tr></thead>
          <tbody>
            ${d.products.map(e=>`
              <tr>
                <td><strong>${e.name}</strong></td>
                <td style="text-transform:capitalize;">${e.category}</td>
                <td>${p(e.price)}</td>
                <td>${e.stock}</td>
                <td>${e.codEligible?"Yes":"Prepaid Only"}</td>
                <td style="display:flex;gap:8px;">
                  <a href="/admin/product-edit/${e.id}" class="btn btn-outline btn-sm">Edit</a>
                  <button type="button" class="btn btn-outline btn-sm js-adm-del-prod" data-id="${e.id}">Delete</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;else if(i==="product-form"){const e=y?d.products.find(a=>a.id===l.params.id):null;r=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">${e?`Edit: ${e.name}`:"Add New Product"}</h2>
        <form id="adm-prod-form">
          <div class="form-grid-2">
            <div class="field"><label>Product Name</label><input class="input" name="name" value="${(e==null?void 0:e.name)||""}" required /></div>
            <div class="field"><label>Brand</label><input class="input" name="brand" value="${(e==null?void 0:e.brand)||"FAUNA"}" required /></div>
            <div class="field"><label>Category</label>
              <select class="select" name="category">
                ${d.categories.map(a=>`<option value="${a.slug}" ${(e==null?void 0:e.category)===a.slug?"selected":""}>${a.name}</option>`).join("")}
              </select>
            </div>
            <div class="field"><label>Price (Rs)</label><input class="input" type="number" name="price" value="${(e==null?void 0:e.price)||2999}" required /></div>
            <div class="field"><label>Stock</label><input class="input" type="number" name="stock" value="${(e==null?void 0:e.stock)??15}" required /></div>
            <div class="field"><label>Sizes (comma-separated)</label><input class="input" name="sizes" value="${((e==null?void 0:e.sizes)||["S","M","L"]).join(",")}" required /></div>
          </div>
          <div class="field"><label>Description</label><textarea class="textarea" name="description" rows="3" required>${(e==null?void 0:e.description)||""}</textarea></div>
          <label style="display:flex;gap:8px;align-items:center;margin-bottom:18px;">
            <input type="checkbox" name="codEligible" ${(e==null?void 0:e.codEligible)??!0?"checked":""} /> Cash on Delivery Eligible
          </label>
          <button type="submit" class="btn btn-black">${e?"Save Product Changes":"Create Product"}</button>
        </form>
      </div>
    `}else if(i==="orders"){const e=l.query.filter||"all",a=d.orders.filter(t=>e==="cod"?t.paymentMethod.includes("COD"):e==="prepaid"?!t.paymentMethod.includes("COD"):e==="pending"?t.paymentStatus==="Pending":e==="rto"?t.status==="RTO"||t.status==="Cancelled":e==="cash"?t.cashCollected:!0);r=`
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
        <h2 class="display-md">Orders &amp; COD Confirmation Queue</h2>
        <div class="tabs-bar">
          ${[["all","All"],["cod","COD"],["prepaid","Prepaid"],["pending","Pending"],["rto","Refused/RTO"],["cash","Cash Received"]].map(([t,u])=>`<a href="/admin/orders?filter=${t}" class="tab-pill ${e===t?"is-active":""}">${u}</a>`).join("")}
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th>Total</th><th>Risk</th><th>Status</th><th>COD Actions</th></tr></thead>
          <tbody>
            ${a.map(t=>`
              <tr>
                <td><a href="/admin/order/${t.id}" style="text-decoration:underline;font-weight:700;">${t.id}</a></td>
                <td>${t.customerName}<br/><small class="muted">${t.customerPhone}</small></td>
                <td>${t.paymentMethod}<br/><small class="muted">${t.paymentStatus}</small></td>
                <td>${p(t.total)}</td>
                <td><span class="cod-micro-badge">${t.riskScore||15}/100</span></td>
                <td><strong>${t.status}</strong></td>
                <td style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-black btn-sm js-adm-confirm-cod" data-id="${t.id}">Confirm</button>
                  <button type="button" class="btn btn-outline btn-sm js-adm-ship" data-id="${t.id}">Ship</button>
                  <button type="button" class="btn btn-outline btn-sm js-adm-wa" data-id="${t.id}">WhatsApp</button>
                  <button type="button" class="btn btn-outline btn-sm js-adm-cancel" data-id="${t.id}">Cancel</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `}else if(i==="order-detail"){const e=d.orders.find(a=>a.id===l.params.id);r=e?`
      <div class="card-box">
        <a href="/admin/orders" class="micro-label muted">← Back to Orders</a>
        <h2 class="display-md" style="margin:8px 0;">${e.id} — ${e.status}</h2>
        <p class="muted">Customer: ${e.customerName} (+91 ${e.customerPhone}) • Risk Score: <strong>${e.riskScore}/100</strong> • Delivery OTP: <strong>${e.deliveryOtp}</strong></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 0;">
          ${["Confirmed","Packed","Shipped","Out for Delivery","Delivered","RTO","Cancelled"].map(a=>`<button type="button" class="btn btn-outline btn-sm js-adm-set-st" data-id="${e.id}" data-st="${a}">${a}</button>`).join("")}
        </div>
        <div class="card-box" style="background:var(--off-white);">
          <strong>Courier Cash Collection:</strong> ${e.cashCollected?"Collected":"Pending"} •
          <strong>Remitted to Brand:</strong> ${e.remittedToBrand?"Yes":"Pending"}
          ${!e.remittedToBrand&&e.cashCollected?`<button type="button" class="btn btn-black btn-sm" id="adm-remit-btn" data-id="${e.id}" style="margin-left:10px;">Mark Remitted</button>`:""}
        </div>
      </div>
    `:'<div class="card-box"><p>Order not found.</p></div>'}else if(i==="customers")r=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Customers &amp; COD Blocklist</h2>
        <p class="muted" style="margin-bottom:12px;">Blocklisted Phones: ${d.codSettings.blocklistedPhones.join(", ")||"None"}</p>
        <form id="adm-block-form" style="display:flex;gap:10px;max-width:420px;margin-bottom:20px;">
          <input class="input" id="adm-block-phone" maxlength="10" placeholder="10-digit phone to block" required />
          <button type="submit" class="btn btn-black btn-sm">Add to Blocklist</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Phone</th><th>Orders</th><th>Refusals</th></tr></thead>
            <tbody>${d.users.map(e=>`<tr><td>${e.name}</td><td>${e.phone}</td><td>${e.ordersCount}</td><td>${e.refusals}</td></tr>`).join("")}</tbody>
          </table>
        </div>
      </div>
    `;else if(i==="coupons")r=`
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
              ${d.coupons.map(e=>`<tr><td><strong>${e.code}</strong></td><td>${e.description}</td><td>${e.active?"Active":"Paused"}</td><td><button type="button" class="btn btn-outline btn-sm js-tog-coupon" data-code="${e.code}">Toggle</button></td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;else if(i==="banners")r=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Promotional Banners</h2>
        ${d.banners.map(e=>`
          <div class="card-box" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
            <div><strong>${e.title}</strong><div class="muted" style="font-size:13px;">${e.subtitle}</div></div>
            <button type="button" class="btn btn-outline btn-sm js-tog-banner" data-id="${e.id}">${e.active?"Active":"Disabled"}</button>
          </div>
        `).join("")}
      </div>
    `;else if(i==="reviews")r=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">Patron Reviews (${d.reviews.length})</h2>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${d.reviews.map(e=>`
            <div class="card-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div><strong>${e.title}</strong> (${e.rating}★ by ${e.author})<div class="muted" style="font-size:12px;">${e.comment}</div></div>
              <button type="button" class="btn btn-outline btn-sm js-del-rev" data-id="${e.id}">Remove</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;else if(i==="cod-settings"){const e=d.codSettings;r=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:16px;">COD Rules &amp; Configuration</h2>
        <form id="adm-cod-form">
          <label style="display:flex;gap:8px;align-items:center;margin-bottom:14px;">
            <input type="checkbox" name="enabled" ${e.enabled?"checked":""} /> Enable Cash on Delivery Globally
          </label>
          <div class="form-grid-3">
            <div class="field"><label>Min COD Order (Rs)</label><input class="input" type="number" name="minOrder" value="${e.minOrder}" /></div>
            <div class="field"><label>Max COD Order (Rs)</label><input class="input" type="number" name="maxOrder" value="${e.maxOrder}" /></div>
            <div class="field"><label>First-Time Limit (Rs)</label><input class="input" type="number" name="firstTimeLimit" value="${e.firstTimeLimit}" /></div>
            <div class="field"><label>COD Fee Type</label><select class="select" name="feeType"><option value="flat" ${e.feeType==="flat"?"selected":""}>Flat (Rs)</option><option value="percent" ${e.feeType==="percent"?"selected":""}>Percent (%)</option></select></div>
            <div class="field"><label>COD Fee Value</label><input class="input" type="number" name="feeValue" value="${e.feeValue}" /></div>
            <div class="field"><label>Free COD Above (Rs)</label><input class="input" type="number" name="freeAbove" value="${e.freeAbove}" /></div>
            <div class="field"><label>Online Savings Nudge (Rs)</label><input class="input" type="number" name="onlineSavings" value="${e.onlineSavings}" /></div>
            <div class="field"><label>Max Refusals Allowed</label><input class="input" type="number" name="maxRefusalsAllowed" value="${e.maxRefusalsAllowed}" /></div>
            <div class="field"><label>Partial COD Advance (Rs)</label><input class="input" type="number" name="partialValue" value="${e.partialValue}" /></div>
          </div>
          <label style="display:flex;gap:8px;align-items:center;margin-bottom:16px;">
            <input type="checkbox" name="partialCodEnabled" ${e.partialCodEnabled?"checked":""} /> Require Partial Online Advance for COD Orders
          </label>
          <button type="submit" class="btn btn-black">Save COD Rules</button>
        </form>
      </div>
    `}else if(i==="reports"){const e=d.pincodes.filter(t=>t.riskLevel==="HIGH"||!t.codAvailable),a=v.filter(t=>t.cashCollected&&!t.remittedToBrand);r=`
      <div class="card-box" style="margin-bottom:20px;">
        <h2 class="display-md" style="margin-bottom:12px;">COD Risk, RTO &amp; Courier Reconciliation</h2>
        <div class="kpi-grid" style="margin-bottom:20px;">
          <div class="card-box"><div class="micro-label muted">COD Orders</div><div class="display-md">${v.length}</div></div>
          <div class="card-box"><div class="micro-label muted">Prepaid Orders</div><div class="display-md">${x.length}</div></div>
          <div class="card-box"><div class="micro-label muted">Pending Cash</div><div class="display-md">${p(O)}</div></div>
          <div class="card-box"><div class="micro-label muted">Unremitted</div><div class="display-md">${a.length}</div></div>
        </div>
        <div class="micro-label" style="margin-bottom:8px;">Risky / COD-Restricted Pincodes</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">
          ${e.map(t=>`<span class="cod-micro-badge">${t.pincode} (${t.city}) — ${t.riskLevel}</span>`).join("")}
        </div>
        <div class="micro-label" style="margin-bottom:8px;">Courier Remittance Ledger</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Order ID</th><th>Amount</th><th>Cash Collected</th><th>Remitted</th></tr></thead>
            <tbody>
              ${v.map(t=>`<tr><td>${t.id}</td><td>${p(t.total)}</td><td>${t.cashCollected?"Yes":"No"}</td><td>${t.remittedToBrand?"Settled":"Pending"}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `}else i==="settings"&&(r=`
      <div class="card-box">
        <h2 class="display-md" style="margin-bottom:14px;">Atelier Store Settings</h2>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <a href="/maintenance" class="btn btn-outline">Preview Maintenance Page</a>
          <button type="button" class="btn btn-black" id="adm-reset-demo">Reset Demo Store Data</button>
        </div>
      </div>
    `);if(s.innerHTML=`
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
            ${q.map(e=>`<a href="${e.href}" class="${i===e.id?"is-active":""}">${e.label}</a>`).join("")}
          </aside>
          <div>${r}</div>
        </div>
      </div>
    </div>
  `,i==="dashboard"){const e=s.querySelector("#adm-sales-chart"),a=s.querySelector("#adm-cod-chart");e&&g.push(new $(e,{type:"line",data:{labels:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],datasets:[{label:"Sales (Rs)",data:[4200,7800,6100,9400,12300,15900,Math.max(8500,C)],borderColor:"#000000",backgroundColor:"rgba(0,0,0,0.08)",fill:!0,tension:.35}]},options:{plugins:{legend:{display:!1}}}})),a&&g.push(new $(a,{type:"doughnut",data:{labels:["Cash on Delivery","Prepaid Online"],datasets:[{data:[Math.max(1,v.length),Math.max(1,x.length)],backgroundColor:["#000000","#D4D4D4"]}]}}))}return(k=s.querySelector("#adm-logout"))==null||k.addEventListener("click",()=>{c({adminAuthenticated:!1}),l.navigate("/admin/login")}),s.querySelectorAll(".js-adm-del-prod").forEach(e=>e.addEventListener("click",()=>{c({products:o().products.filter(a=>a.id!==e.dataset.id)}),m("Product deleted.","info"),n(s,l)})),(A=s.querySelector("#adm-prod-form"))==null||A.addEventListener("submit",e=>{e.preventDefault();const a=new FormData(e.target),t=y?o().products.find(b=>b.id===l.params.id):null,u=a.get("name").trim(),f=(t==null?void 0:t.slug)||u.toLowerCase().replace(/[^a-z0-9]+/g,"-"),T={id:(t==null?void 0:t.id)||`prod-${Date.now()}`,slug:f,name:u,brand:a.get("brand").trim(),category:a.get("category"),price:Number(a.get("price")),oldPrice:(t==null?void 0:t.oldPrice)||null,rating:(t==null?void 0:t.rating)||4.8,reviewCount:(t==null?void 0:t.reviewCount)||1,stock:Number(a.get("stock")),codEligible:a.get("codEligible")==="on",isNew:!0,isBestSeller:(t==null?void 0:t.isBestSeller)||!1,isOnSale:(t==null?void 0:t.isOnSale)||!1,tags:["NEW"],sizes:a.get("sizes").split(",").map(b=>b.trim()).filter(Boolean),colors:(t==null?void 0:t.colors)||["Obsidian Black"],images:(t==null?void 0:t.images)||["/images/products/p1-1.webp","/images/products/p1-2.webp"],description:a.get("description").trim(),details:(t==null?void 0:t.details)||["FAUNA craftsmanship"]},N=t?o().products.map(b=>b.id===t.id?T:b):[T,...o().products];c({products:N}),m(t?"Product updated.":"Product created!","success"),l.navigate("/admin/products")}),s.querySelectorAll(".js-adm-confirm-cod").forEach(e=>e.addEventListener("click",()=>{h.updateOrderStatus(e.dataset.id,"Confirmed",{codConfirmed:!0,note:`Admin confirmed COD order ${e.dataset.id}.`}),m(`Confirmed ${e.dataset.id}`,"success"),n(s,l)})),s.querySelectorAll(".js-adm-ship").forEach(e=>e.addEventListener("click",()=>{h.updateOrderStatus(e.dataset.id,"Shipped"),n(s,l)})),s.querySelectorAll(".js-adm-wa").forEach(e=>e.addEventListener("click",()=>{h.pushNotification(`WhatsApp Confirm Sent — ${e.dataset.id}`,"Simulated WhatsApp confirmation message sent to customer.","COD"),m("Simulated WhatsApp confirmation dispatched.","success")})),s.querySelectorAll(".js-adm-cancel").forEach(e=>e.addEventListener("click",()=>{h.updateOrderStatus(e.dataset.id,"Cancelled"),n(s,l)})),s.querySelectorAll(".js-adm-set-st").forEach(e=>e.addEventListener("click",()=>{h.updateOrderStatus(e.dataset.id,e.dataset.st),n(s,l)})),(D=s.querySelector("#adm-remit-btn"))==null||D.addEventListener("click",e=>{const a=e.target.dataset.id;c({orders:o().orders.map(t=>t.id===a?{...t,remittedToBrand:!0}:t)}),m("Marked remitted to FAUNA.","success"),n(s,l)}),(w=s.querySelector("#adm-block-form"))==null||w.addEventListener("submit",e=>{e.preventDefault();const a=s.querySelector("#adm-block-phone").value.trim(),t=o().codSettings;c({codSettings:{...t,blocklistedPhones:[...new Set([a,...t.blocklistedPhones])]}}),m(`Phone ${a} blocklisted for COD.`,"info"),n(s,l)}),(R=s.querySelector("#adm-coupon-form"))==null||R.addEventListener("submit",e=>{e.preventDefault();const a=new FormData(e.target),t=a.get("code").trim().toUpperCase(),u=Number(a.get("value")),f=Number(a.get("minOrder"));c({coupons:[{code:t,type:"percent",value:u,minOrder:f,maxDiscount:2e3,description:`${u}% off orders above ${p(f)}`,active:!0},...o().coupons]}),m(`Coupon ${t} created.`,"success"),n(s,l)}),s.querySelectorAll(".js-tog-coupon").forEach(e=>e.addEventListener("click",()=>{c({coupons:o().coupons.map(a=>a.code===e.dataset.code?{...a,active:!a.active}:a)}),n(s,l)})),s.querySelectorAll(".js-tog-banner").forEach(e=>e.addEventListener("click",()=>{c({banners:o().banners.map(a=>a.id===e.dataset.id?{...a,active:!a.active}:a)}),n(s,l)})),s.querySelectorAll(".js-del-rev").forEach(e=>e.addEventListener("click",()=>{c({reviews:o().reviews.filter(a=>a.id!==e.dataset.id)}),n(s,l)})),(P=s.querySelector("#adm-cod-form"))==null||P.addEventListener("submit",e=>{e.preventDefault();const a=new FormData(e.target);c({codSettings:{...o().codSettings,enabled:a.get("enabled")==="on",minOrder:Number(a.get("minOrder")),maxOrder:Number(a.get("maxOrder")),firstTimeLimit:Number(a.get("firstTimeLimit")),feeType:a.get("feeType"),feeValue:Number(a.get("feeValue")),freeAbove:Number(a.get("freeAbove")),onlineSavings:Number(a.get("onlineSavings")),maxRefusalsAllowed:Number(a.get("maxRefusalsAllowed")),partialValue:Number(a.get("partialValue")),partialCodEnabled:a.get("partialCodEnabled")==="on"}}),m("COD settings updated.","success")}),(E=s.querySelector("#adm-reset-demo"))==null||E.addEventListener("click",()=>{B(),m("Demo store reset to initial state.","info"),n(s,l)}),()=>{g.forEach(e=>e.destroy())}}export{n as render};
