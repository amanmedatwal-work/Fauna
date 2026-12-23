import { api } from '../api.js';
import { openSizeGuideModal } from '../components/modals.js';
import {
  getPassportData,
  verifyPassportToken,
  formatPassportDate,
  renderWashCareItems,
  escapeHtml,
} from '../lib/passport.js';
import { icons } from '../components/icons.js';

function setNoIndexMeta() {
  let meta = document.querySelector('meta[name="robots"]');
  const created = !meta;
  const previousContent = meta ? meta.getAttribute('content') : null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'robots');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', 'noindex, nofollow');

  return () => {
    if (created) {
      meta.remove();
    } else if (previousContent != null) {
      meta.setAttribute('content', previousContent);
    } else {
      meta.removeAttribute('content');
    }
  };
}

export async function render(container, ctx) {
  const restoreRobots = setNoIndexMeta();
  const code = String(ctx.params.passportCode || '').trim();
  const product = code ? api.getProductByPassportCode(code) : null;

  if (!product) {
    document.title = 'Passport Not Found | FAUNA';
    container.innerHTML = `
      <div class="passport-page-shell">
        <div class="passport-container">
          <div class="passport-card passport-not-found">
            <div class="passport-kicker">FAUNA Authenticity</div>
            <h1 class="display-md" style="margin:10px 0 12px;color:#FFFFFF;">This passport could not be found</h1>
            <p class="passport-muted" style="max-width:440px;margin:0 auto 24px;">
              This verification link may be invalid, mistyped, or replaced by a newer tag.
              Please browse our current collection or reach out to concierge support.
            </p>
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
              <a href="/shop" class="btn btn-white">Browse collection</a>
              <a href="/contact" class="btn btn-outline-white">Contact support</a>
            </div>
          </div>
        </div>
      </div>
    `;
    return restoreRobots;
  }

  const passport = getPassportData(product);
  const verification = await verifyPassportToken(product, ctx.query?.v, ctx.query?.t);
  const isVerified = verification.verified === true;
  const isOutdated = verification.outdated === true;
  const heroImg = product.images?.[0] || '/images/products/p22-1.webp';

  document.title = `${product.name} | FAUNA`;

  const sizeRowsHtml = passport.sizeGuide
    .map(
      (row) => `
      <tr>
        <td>${escapeHtml(row.label)}</td>
        <td>${escapeHtml(row.length)}</td>
        <td>${escapeHtml(row.width)}</td>
        <td>${escapeHtml(row.knot)}</td>
      </tr>`
    )
    .join('');

  container.innerHTML = `
    <div class="passport-page-shell">
      <div class="passport-container">
        <div class="passport-top-bar">
          <span class="passport-brand-mark">${icons.shield}<span>FAUNA Piece Verification</span></span>
        </div>

        <article class="passport-card" aria-labelledby="passport-product-title">
          <div class="passport-photo-wrap">
            <img src="${escapeHtml(heroImg)}" alt="${escapeHtml(product.name)}" loading="eager" />
            <div class="passport-photo-badge ${isVerified ? 'is-verified' : isOutdated ? 'is-outdated' : 'is-unverified'}">
              ${isVerified ? 'Verified FAUNA piece' : isOutdated ? 'Older tag version' : 'Not verified'}
            </div>
          </div>

          <div class="passport-body">
            ${
              isOutdated
                ? `<div class="passport-outdated-banner" role="status">
                     <div>
                       <strong>Older authenticity tag</strong> — This piece has updated specification records. Contact support if you need confirmation.
                     </div>
                     <a href="/contact" class="passport-inline-link">Contact support →</a>
                   </div>`
                : ''
            }

            <header class="passport-header passport-header-clean">
              <div>
                <div class="passport-kicker">${escapeHtml(product.brand)} • ${escapeHtml(product.category)}</div>
                <h1 class="display-md passport-title" id="passport-product-title">${escapeHtml(product.name)}</h1>
                ${product.description ? `<p class="passport-desc">${escapeHtml(product.description)}</p>` : ''}
              </div>
            </header>

            <!-- 6 Required Fields ONLY (strictly NO product ID, NO QR, NO admin links) -->
            <div class="passport-table-wrap">
              <table class="passport-fields-table" aria-label="Piece specifications and authenticity">
                <tbody>
                  <tr>
                    <th scope="row">Fabric</th>
                    <td>${escapeHtml(passport.fabric)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Fabric weight</th>
                    <td>${escapeHtml(passport.fabricWeightGsm)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Manufactured in</th>
                    <td>${escapeHtml(passport.manufacturedIn)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Wash care</th>
                    <td>
                      <div class="passport-wash-list">
                        ${renderWashCareItems(passport.washCare)}
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Authenticity</th>
                    <td>
                      ${
                        isVerified
                          ? `<div class="passport-auth-block">
                               <span class="passport-status-badge is-verified">✓ Verified FAUNA piece</span>
                               <div class="passport-auth-meta">Verified on ${formatPassportDate(verification.verifiedAt)}</div>
                             </div>`
                          : isOutdated
                            ? `<div class="passport-auth-block">
                                 <span class="passport-status-badge is-outdated">! Not verified — Older tag version</span>
                                 <div class="passport-auth-meta">${escapeHtml(verification.reason)}</div>
                                 <a href="/contact" class="passport-inline-link">Contact support →</a>
                               </div>`
                            : `<div class="passport-auth-block">
                                 <span class="passport-status-badge is-unverified">! Not verified. Contact support</span>
                                 <div class="passport-auth-meta">${escapeHtml(verification.reason || 'Signature check could not confirm this link.')}</div>
                                 <a href="/contact" class="passport-inline-link">Contact FAUNA support →</a>
                               </div>`
                      }
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Size guide</th>
                    <td>
                      <div class="passport-size-table-wrap">
                        <table class="passport-size-table">
                          <thead>
                            <tr>
                              <th scope="col">Size</th>
                              <th scope="col">Length</th>
                              <th scope="col">Width</th>
                              <th scope="col">Knot</th>
                            </tr>
                          </thead>
                          <tbody>${sizeRowsHtml}</tbody>
                        </table>
                      </div>
                      <button type="button" class="passport-inline-link js-open-size-guide" style="margin-top:8px;">
                        Open Size Guide →
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="passport-actions">
              <a href="/product/${encodeURIComponent(product.slug)}" class="btn btn-white">
                Shop this piece
              </a>
              <a href="/shop" class="btn btn-outline-white">
                Browse collection
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  `;

  container.querySelectorAll('.js-open-size-guide').forEach((btn) =>
    btn.addEventListener('click', () => openSizeGuideModal(product))
  );

  return restoreRobots;
}
