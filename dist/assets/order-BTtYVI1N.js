import{g}from"./gsap-Cv7Rbbxj.js";import{g as p,f as m,y as D,z as P,u as h,e as y,A}from"./index-0qsuGgK5.js";function q(e){const u=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${e.id}</title>
  <style>body{font-family:Inter,Arial,sans-serif;padding:40px;color:#000;}h1{letter-spacing:0.15em;}table{width:100%;border-collapse:collapse;margin-top:20px;}th,td{border-bottom:1px solid #ddd;padding:10px;text-align:left;}</style></head>
  <body><div style="margin-bottom:12px;">${P({variant:"compact",color:"#000000",height:28})}</div><p>Tax Invoice • Order ${e.id} • Date: ${e.createdAt.slice(0,10)}</p>
  <p><strong>Customer:</strong> ${e.customerName} (+91 ${e.customerPhone})<br/>
  <strong>Ship To:</strong> ${e.address.line1}, ${e.address.city}, ${e.address.state} - ${e.address.pincode}</p>
  <p><strong>Payment Mode:</strong> ${e.paymentMethod} (${e.paymentStatus})</p>
  <table><thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead><tbody>
  ${e.items.map(d=>`<tr><td>${d.name}</td><td>${d.size}</td><td>${d.qty}</td><td>${m(d.price*d.qty)}</td></tr>`).join("")}
  </tbody></table>
  <h3>Total: ${m(e.total)}</h3></body></html>`,b=new Blob([u],{type:"text/html"}),i=URL.createObjectURL(b),n=document.createElement("a");n.href=i,n.download=`FAUNA-Invoice-${e.id}.html`,n.click(),URL.revokeObjectURL(i),h("Invoice downloaded.","success")}async function L(e,u){var d,S,w,C;if(u.path.startsWith("/order-confirmation/")){const o=p().orders.find(r=>r.id===u.params.id);if(!o){e.innerHTML='<div class="page-top-pad section"><div class="container"><h1>Order not found</h1><a href="/shop" class="btn btn-black">Back to Shop</a></div></div>';return}const t=o.paymentMethod==="COD"&&o.paymentStatus!=="Paid";e.innerHTML=`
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
            <h1 class="display-lg" style="margin-bottom:8px;">Thank You, ${o.customerName}</h1>
            <p class="muted" style="margin-bottom:24px;">Order ID: <strong>${o.id}</strong> • Estimated Delivery: <strong>${o.etaDate}</strong></p>

            ${t?`<div class="card-box" style="background:var(--black);color:var(--white);margin-bottom:24px;">
                    <div class="micro-label" style="color:var(--mid-grey);">Payment Mode: Cash on Delivery</div>
                    <h2 class="display-md" style="margin:6px 0;">Keep ${m(o.codRemaining)} Ready on Delivery</h2>
                    <p style="font-size:13px;color:rgba(255,255,255,0.78);margin-bottom:14px;">
                      Delivery OTP: <strong>${o.deliveryOtp}</strong> • Simulated SMS/WhatsApp confirmation sent to your in-site inbox.
                    </p>
                    <button type="button" class="btn btn-white btn-sm" id="conf-pay-now-btn">Pay Online Now &amp; Save ${m(p().codSettings.onlineSavings+o.codFee)}</button>
                   </div>`:`<div class="card-box" style="background:var(--off-white);margin-bottom:24px;">
                    <strong>Payment Settled:</strong> ${o.paymentMethod} (${m(o.total)}) • Delivery OTP: <strong>${o.deliveryOtp}</strong>
                   </div>`}

            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:28px;">
              <a href="/track-order?id=${o.id}&phone=${o.customerPhone}" class="btn btn-black">Track Order</a>
              <button type="button" class="btn btn-outline" id="conf-dl-invoice">Download Invoice</button>
              <a href="/account/orders" class="btn btn-outline">My Orders</a>
              <a href="/shop" class="btn btn-ghost">Continue Shopping →</a>
            </div>

            <div style="border-top:var(--border-light);padding-top:18px;">
              <div class="micro-label" style="margin-bottom:12px;">Items Ordered</div>
              ${o.items.map(r=>`
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:var(--border-light);">
                  <span>${r.name} (${r.size}) × ${r.qty}</span>
                  <strong>${m(r.price*r.qty)}</strong>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;const O=g.context(()=>{const r=window.matchMedia("(prefers-reduced-motion: reduce)").matches,v=e.querySelector("#conf-check-path"),f=e.querySelector("#order-conf-card");if(v&&!r){const x=v.getTotalLength();g.set(v,{strokeDasharray:x,strokeDashoffset:x});const $=g.timeline();$.to(v,{strokeDashoffset:0,duration:.55,ease:"power2.out"}),f&&$.call(()=>{const k=["#000000","#1C1C1C","#8A8A8A","#E5E5E5"];for(let a=0;a<36;a++){const s=document.createElement("span");s.style.cssText=`position:absolute;left:42px;top:42px;width:6px;height:6px;border-radius:1px;background:${k[a%k.length]};pointer-events:none;z-index:5;`,f.appendChild(s);const l=Math.random()*Math.PI*1.4-.3,c=60+Math.random()*180;g.to(s,{x:Math.cos(l)*c,y:Math.sin(l)*c+40,rotation:Math.random()*360,autoAlpha:0,duration:.8+Math.random()*.45,ease:"power2.out",onComplete:()=>s.remove()})}})}},e);return(d=e.querySelector("#conf-dl-invoice"))==null||d.addEventListener("click",()=>q(o)),(S=e.querySelector("#conf-pay-now-btn"))==null||S.addEventListener("click",()=>{const r=Math.max(0,o.total-o.codFee-p().codSettings.onlineSavings);D({method:"UPI",amount:r,onSuccess:()=>{y.convertCodOrderToPrepaid(o.id),h("Switched to Prepaid UPI! COD fee & Rs 40 saved.","success"),L(e,u)}})}),()=>O.revert()}let b=u.query.id||((w=p().orders[0])==null?void 0:w.id)||"",i=u.query.phone||((C=p().orders[0])==null?void 0:C.customerPhone)||"";const n=()=>{var O,r,v,f,x,$,k;const o=p(),t=o.orders.find(a=>a.id.toLowerCase()===b.trim().toLowerCase()&&(!i||a.customerPhone.includes(i.trim())));if(e.innerHTML=`
      <div class="page-top-pad section">
        <div class="container" style="max-width:920px;">
          <span class="micro-label muted">Live Courier &amp; COD Telemetry</span>
          <h1 class="display-lg" style="margin-bottom:20px;">Track Your Order</h1>

          <form id="track-form" class="card-box form-grid-track" style="margin-bottom:14px;">
            <div class="field" style="margin:0;"><label>Order ID</label><input class="input" id="tr-id" value="${b}" placeholder="NA-2026-8412" required /></div>
            <div class="field" style="margin:0;"><label>Phone Number</label><input class="input" id="tr-phone" value="${i}" placeholder="9876543210" /></div>
            <button type="submit" class="btn btn-black">Track</button>
          </form>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:28px;">
            <span class="micro-label muted" style="align-self:center;">Quick Select:</span>
            ${o.orders.slice(0,4).map(a=>`<button type="button" class="chip js-pick-track" data-id="${a.id}" data-phone="${a.customerPhone}">${a.id} (${a.status})</button>`).join("")}
          </div>

          ${t?`<div class="card-box">
                  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:24px;">
                    <div>
                      <div class="micro-label muted">${t.paymentMethod} • ${t.paymentStatus}</div>
                      <h2 class="display-md">${t.id} — ${t.status}</h2>
                      <div class="muted" style="font-size:13px;">ETA: ${t.etaDate} • Delivery OTP: <strong>${t.deliveryOtp}</strong></div>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                      ${t.paymentMethod==="COD"&&t.paymentStatus!=="Paid"&&t.status!=="Cancelled"?'<button type="button" class="btn btn-black btn-sm" id="tr-pay-online">Pay Online &amp; Save</button>':""}
                      ${["Shipped","Out for Delivery","Delivered","Cancelled","RTO"].includes(t.status)?"":'<button type="button" class="btn btn-outline btn-sm" id="tr-cancel">Cancel Order</button>'}
                    </div>
                  </div>

                  <div class="timeline" id="track-timeline" style="margin-bottom:28px;position:relative;border-left:none;">
                    <div id="track-connector" style="position:absolute;left:0;top:4px;bottom:4px;width:2px;background:var(--black);transform-origin:top center;"></div>
                    ${t.timeline.map(a=>`
                      <div class="timeline-step ${a.done?"is-done":""}">
                        <div style="font-weight:700;">${a.step}</div>
                        <div class="muted" style="font-size:12px;">${a.time}</div>
                      </div>
                    `).join("")}
                  </div>

                  <!-- Simulated Courier Delivery Agent Panel -->
                  <div class="card-box" style="background:var(--off-white);">
                    <div class="micro-label" style="margin-bottom:8px;">Simulated Courier Agent Panel (Demo Delivery Flow)</div>
                    <p class="muted" style="font-size:12px;margin-bottom:12px;">
                      Simulate doorstep delivery collection for <strong>${t.id}</strong> (Attempts: ${t.attempts}/${o.codSettings.maxDeliveryAttempts}).
                      ${t.paymentMethod==="COD"?`Cash to collect: <strong>${m(t.codRemaining)}</strong>.`:""}
                    </p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                      <input id="agent-otp-in" class="input" style="max-width:160px;" placeholder="OTP (${t.deliveryOtp})" />
                      <button type="button" class="btn btn-black btn-sm" id="agent-deliver">Mark Delivered</button>
                      <button type="button" class="btn btn-outline btn-sm" id="agent-na">Not Available</button>
                      <button type="button" class="btn btn-outline btn-sm" id="agent-refuse">Customer Refused</button>
                      <button type="button" class="btn btn-outline btn-sm" id="agent-resched">Reschedule</button>
                    </div>
                  </div>
                 </div>`:'<div class="card-box"><p class="muted">No matching order found. Try one of the quick-select orders above.</p></div>'}
        </div>
      </div>
    `,(O=e.querySelector("#track-form"))==null||O.addEventListener("submit",a=>{a.preventDefault(),b=e.querySelector("#tr-id").value,i=e.querySelector("#tr-phone").value,n()}),e.querySelectorAll(".js-pick-track").forEach(a=>a.addEventListener("click",()=>{b=a.dataset.id,i=a.dataset.phone,n()})),t){if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){e.querySelector("#track-timeline");const s=e.querySelector("#track-connector"),l=e.querySelectorAll("#track-timeline .timeline-step"),c=t.timeline.filter(M=>M.done).length,T=Math.max(.1,c/Math.max(1,t.timeline.length));s&&g.fromTo(s,{scaleY:0},{scaleY:T,duration:.7,ease:"power3.out"}),l.length&&g.from(l,{autoAlpha:0,x:-12,stagger:.09,duration:.4,ease:"power2.out"})}(r=e.querySelector("#tr-pay-online"))==null||r.addEventListener("click",()=>{const s=Math.max(0,t.total-t.codFee-p().codSettings.onlineSavings);D({method:"UPI",amount:s,onSuccess:()=>{y.convertCodOrderToPrepaid(t.id),n()}})}),(v=e.querySelector("#tr-cancel"))==null||v.addEventListener("click",()=>A({title:"Cancel Order",message:`Are you sure you want to cancel order ${t.id}?`,confirmLabel:"Yes, Cancel",onConfirm:()=>{y.updateOrderStatus(t.id,"Cancelled",{note:`Order ${t.id} cancelled before dispatch.`}),n()}})),(f=e.querySelector("#agent-deliver"))==null||f.addEventListener("click",()=>{if(e.querySelector("#agent-otp-in").value.trim()!==t.deliveryOtp)return h(`Enter Delivery OTP: ${t.deliveryOtp}`,"error");y.updateOrderStatus(t.id,"Delivered",{cashCollected:!0,note:`Order ${t.id} delivered! Amount ${m(t.total)} collected.`}),h("Marked Delivered!","success"),n()}),(x=e.querySelector("#agent-na"))==null||x.addEventListener("click",()=>{const s=t.attempts+1,l=p().codSettings.maxDeliveryAttempts,c=s>=l?"RTO":"Out for Delivery";y.updateOrderStatus(t.id,c,{attempts:s,note:c==="RTO"?`Max attempts (${l}) reached. Returning to Origin (RTO).`:`Attempt ${s}: Customer not available.`}),h(c==="RTO"?"Triggered RTO after max attempts.":`Attempt ${s} logged.`,"info"),n()}),($=e.querySelector("#agent-refuse"))==null||$.addEventListener("click",()=>{const s=t.attempts+1;y.updateOrderStatus(t.id,"RTO",{attempts:s,note:"Customer refused COD delivery. Marked RTO."}),h("Order refused & marked RTO.","error"),n()}),(k=e.querySelector("#agent-resched"))==null||k.addEventListener("click",()=>{y.pushNotification(`Rescheduled — ${t.id}`,"Customer requested delivery reschedule for tomorrow.","COD"),h("Delivery rescheduled for tomorrow.","info")})}};n()}export{L as render};
