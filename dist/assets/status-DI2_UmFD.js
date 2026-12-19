async function n(a,e){if(e.path==="/500")return s(a);if(e.path==="/maintenance"){a.innerHTML=`
      <div class="page-top-pad section">
        <div class="container" style="text-align:center;padding:88px 16px;">
          <span class="micro-label muted">FAUNA ARCHIVE UPDATE</span>
          <h1 class="display-xl" style="margin:12px 0;">Scheduled Maintenance</h1>
          <p class="muted" style="max-width:480px;margin:0 auto 24px;">We are refreshing our seasonal inventory. Normal service resumes shortly.</p>
          <a href="/" class="btn btn-black">Return Home</a>
        </div>
      </div>
    `;return}a.innerHTML=`
    <div class="page-top-pad section">
      <div class="container" style="text-align:center;padding:88px 16px;">
        <span class="micro-label muted">ERROR 404</span>
        <h1 class="display-xl" style="margin:12px 0;">Page Not Found</h1>
        <p class="muted" style="max-width:460px;margin:0 auto 24px;">The requested atelier route could not be located.</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
          <a href="/" class="btn btn-black">Home</a>
          <a href="/shop" class="btn btn-outline">Browse Shop</a>
        </div>
      </div>
    </div>
  `}function s(a,e){a.innerHTML=`
    <div class="page-top-pad section">
      <div class="container" style="text-align:center;padding:88px 16px;">
        <span class="micro-label muted">ERROR 500</span>
        <h1 class="display-xl" style="margin:12px 0;">Unexpected Glitch</h1>
        <p class="muted" style="max-width:480px;margin:0 auto 24px;">${(e==null?void 0:e.message)||"An unexpected rendering issue occurred."}</p>
        <a href="/" class="btn btn-black">Reload Home</a>
      </div>
    </div>
  `}export{n as render,s as render500};
