/**
 * FAUNA Product QR Passport — Opaque Code, HMAC Signing, Verification, Wash Care & Physical Tag Label.
 *
 * PRIVACY & SECURITY DESIGN:
 * - Internal product IDs (e.g. FNA-TIE-0001) stay strictly in the database and Admin panel.
 * - QR codes encode ONLY an opaque random passportCode: /p/[passportCode]?t=[token]&v=[version].
 * - Physical tags NEVER print the product ID or passportCode — only the QR and
 *   "Scan to verify your FAUNA piece".
 *
 * DEMO BUILD NOTE:
 * In production, HMAC-SHA256 signing MUST happen on a secure server using an environment
 * secret so clients can never forge authenticity tokens. This static demo build keeps a
 * placeholder demo secret strictly in code and NEVER exposes it in the UI, URLs, or logs.
 */

import { renderQrSvg } from './qr.js';

// DEMO-ONLY placeholder secret — replace with server-side HMAC signing in production.
const DEMO_HMAC_SECRET = 'FAUNA_DEMO_SECRET_REPLACE_ON_SERVER_V1';

const TOKEN_HEX_LENGTH = 32; // 128-bit truncated HMAC-SHA256 hex digest
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

export const CATEGORY_ID_CODES = {
  tailoring: 'TLR',
  outerwear: 'OTR',
  knitwear: 'DRS',
  footwear: 'FTW',
  bags: 'BAG',
  accessories: 'ACC',
};

export const WASH_CARE_OPTIONS = [
  {
    code: 'verify',
    label: '[VERIFY with supplier]',
    svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 4M12 17h.01"/></svg>`,
  },
  {
    code: 'dry-clean',
    label: 'Dry clean only',
    svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><text x="12" y="15.5" text-anchor="middle" font-size="9" font-family="Inter,sans-serif" font-weight="700" fill="currentColor" stroke="none">P</text></svg>`,
  },
  {
    code: 'cold-wash',
    label: 'Cold gentle wash (30°C)',
    svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7l2 12h14l2-12"/><path d="M4.5 11c1.8 1.4 3.5 1.4 5 0s3.2-1.4 5 0 3.2 1.4 5 0"/><circle cx="12" cy="15.5" r="0.8" fill="currentColor"/></svg>`,
  },
  {
    code: 'no-bleach',
    label: 'Do not bleach',
    svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4L21 20H3L12 4z"/><path d="M5 6l14 14M19 6L5 20"/></svg>`,
  },
  {
    code: 'no-tumble-dry',
    label: 'Do not tumble dry',
    svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><circle cx="12" cy="12" r="5.5"/><path d="M4 4l16 16M20 4L4 20"/></svg>`,
  },
  {
    code: 'iron-low',
    label: 'Iron on low heat',
    svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 10h9.5l3 7H4.5c.4-3.8 1.5-5.5 3.5-5.5H16"/><path d="M8 10V8a2 2 0 0 1 2-2h4"/><circle cx="11.5" cy="14" r="0.9" fill="currentColor"/></svg>`,
  },
  {
    code: 'do-not-iron',
    label: 'Do not iron',
    svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 10h9.5l3 7H4.5c.4-3.8 1.5-5.5 3.5-5.5H16"/><path d="M5 5l14 14M19 5L5 19"/></svg>`,
  },
];

const WASH_CARE_MAP = new Map(WASH_CARE_OPTIONS.map((o) => [o.code, o]));

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getWashCareMeta(entry) {
  if (!entry) return WASH_CARE_MAP.get('verify');
  if (typeof entry === 'string') {
    const byCode = WASH_CARE_MAP.get(entry);
    if (byCode) return byCode;
    return { code: 'custom', label: entry, svg: WASH_CARE_MAP.get('verify').svg };
  }
  const byCode = WASH_CARE_MAP.get(entry.code);
  return {
    code: entry.code || 'verify',
    label: entry.label || byCode?.label || '[VERIFY with supplier]',
    svg: byCode?.svg || WASH_CARE_MAP.get('verify').svg,
  };
}

export function renderWashCareItems(washCare = []) {
  const list = Array.isArray(washCare) && washCare.length > 0
    ? washCare
    : [{ code: 'verify', label: '[VERIFY with supplier]' }];
  return list
    .map((item) => {
      const meta = getWashCareMeta(item);
      return `<span class="passport-wash-item">${meta.svg}<span>${escapeHtml(meta.label)}</span></span>`;
    })
    .join('');
}

export function formatPassportDate(iso) {
  if (!iso) return 'Not yet recorded';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return escapeHtml(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Generates an opaque, random, URL-safe passportCode (14 chars, never derived from productId).
 */
export function generatePassportCode(existingProducts = [], length = 14) {
  const used = new Set((existingProducts || []).map((p) => p?.passportCode).filter(Boolean));
  const buf = new Uint8Array(length);
  for (let attempt = 0; attempt < 16; attempt++) {
    if (globalThis.crypto?.getRandomValues) {
      globalThis.crypto.getRandomValues(buf);
    } else {
      for (let i = 0; i < length; i++) buf[i] = Math.floor(Math.random() * 256);
    }
    let code = '';
    for (let i = 0; i < length; i++) code += CODE_ALPHABET[buf[i] % CODE_ALPHABET.length];
    if (!used.has(code) && !code.includes('FNA')) return code;
  }
  throw new Error('Could not generate unique passport code.');
}

/**
 * Normalizes a product's passport object without inventing missing supplier specs.
 */
export function getPassportData(product) {
  const pid = product?.productId || '';
  const passportCode = product?.passportCode || '';
  const fabric = product?.fabric || product?.details?.[0] || '[VERIFY with supplier]';
  const fabricWeightGsm = product?.fabricWeightGsm || '[VERIFY with supplier]';
  const manufacturedIn = product?.manufacturedIn || '[VERIFY with supplier]';
  const washCare =
    Array.isArray(product?.washCare) && product.washCare.length > 0
      ? product.washCare
      : [{ code: 'verify', label: '[VERIFY with supplier]' }];
  const sizeGuide =
    Array.isArray(product?.sizeGuide) && product.sizeGuide.length > 0
      ? product.sizeGuide
      : [{ label: 'Standard', length: '[VERIFY]', width: '[VERIFY]', knot: '[VERIFY]' }];
  const qrVersion = Number(product?.qrVersion) >= 1 ? Number(product.qrVersion) : 1;
  return {
    productId: pid,
    passportCode,
    animalInspiration: product?.animalInspiration || '[VERIFY]',
    fabric,
    fabricWeightGsm,
    manufacturedIn,
    washCare,
    authenticityToken: product?.authenticityToken || '',
    verifiedAt: product?.verifiedAt || '',
    sizeGuide,
    qrGeneratedAt: product?.qrGeneratedAt || '',
    qrVersion,
  };
}

// Pure-JS SHA-256 + HMAC-SHA256 fallback for plain HTTP LAN previews where crypto.subtle is unavailable
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Bytes(msgBytes) {
  const len = msgBytes.length;
  const bitLen = len * 8;
  const paddedLen = Math.ceil((len + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(msgBytes, 0);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  dv.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (v, n) => (v >>> n) | (v << (32 - n));

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => odv.setUint32(idx * 4, val, false));
  return out;
}

function hmacSha256HexFallback(keyBytes, msgBytes) {
  const k = keyBytes.length > 64 ? sha256Bytes(keyBytes) : keyBytes;
  const block = new Uint8Array(64);
  block.set(k, 0);
  const ipad = new Uint8Array(64 + msgBytes.length);
  const opad = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i++) {
    ipad[i] = block[i] ^ 0x36;
    opad[i] = block[i] ^ 0x5c;
  }
  ipad.set(msgBytes, 64);
  const inner = sha256Bytes(ipad);
  opad.set(inner, 64);
  return Array.from(sha256Bytes(opad))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Computes HMAC-SHA256(passportCode + ":" + qrVersion).
 * Uses Web Crypto API when available, with a pure-JS RFC 2104 fallback for HTTP LAN previews.
 */
export async function signPassportToken(passportCode, qrVersion) {
  const payload = `${String(passportCode).trim()}:${Number(qrVersion) || 1}`;
  const enc = new TextEncoder();
  const keyBytes = enc.encode(DEMO_HMAC_SECRET);
  const msgBytes = enc.encode(payload);

  if (globalThis.crypto?.subtle) {
    const key = await globalThis.crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await globalThis.crypto.subtle.sign('HMAC', key, msgBytes);
    const hex = Array.from(new Uint8Array(sig))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hex.slice(0, TOKEN_HEX_LENGTH);
  }
  return hmacSha256HexFallback(keyBytes, msgBytes).slice(0, TOKEN_HEX_LENGTH);
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verifies a passport URL token & version against the product's opaque passportCode.
 * Never returns internal productId or passportCode in user-facing output.
 */
export async function verifyPassportToken(product, queryVersion, queryToken) {
  if (!product) return { verified: false, outdated: false, reason: 'Invalid verification link.' };
  const passport = getPassportData(product);
  if (!passport.passportCode) {
    return { verified: false, outdated: false, reason: 'Missing verification code.' };
  }
  const token = String(queryToken || '').trim().toLowerCase();
  const versionParam = queryVersion != null && queryVersion !== '' ? Number(queryVersion) : null;

  if (!token) {
    return {
      verified: false,
      outdated: false,
      reason: 'Missing authenticity token in link.',
    };
  }
  if (versionParam === null || Number.isNaN(versionParam)) {
    return {
      verified: false,
      outdated: false,
      reason: 'Missing or invalid authenticity version.',
    };
  }

  const expectedForQuery = await signPassportToken(passport.passportCode, versionParam);
  const expectedForCurrent = await signPassportToken(passport.passportCode, passport.qrVersion);

  if (
    versionParam === passport.qrVersion &&
    safeEqual(token, expectedForQuery) &&
    safeEqual(token, expectedForCurrent)
  ) {
    return {
      verified: true,
      outdated: false,
      verifiedAt: passport.verifiedAt || passport.qrGeneratedAt || '',
      version: passport.qrVersion,
    };
  }

  if (versionParam < passport.qrVersion && safeEqual(token, expectedForQuery)) {
    return {
      verified: false,
      outdated: true,
      oldVersion: versionParam,
      currentVersion: passport.qrVersion,
      reason: 'This tag uses an older authenticity version.',
    };
  }

  return {
    verified: false,
    outdated: false,
    reason: 'Authenticity signature mismatch.',
  };
}

/**
 * Builds the unlisted internal path: /p/[passportCode]?t=[token]&v=[version]
 * Never includes internal productId.
 */
export function buildPassportPath(product) {
  const p = getPassportData(product);
  if (!p.passportCode) return '/p';
  const qs = new URLSearchParams({
    t: p.authenticityToken,
    v: String(p.qrVersion),
  });
  return `/p/${encodeURIComponent(p.passportCode)}?${qs.toString()}`;
}

function isLocalOrPrivateHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  if (!h || h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]' || h.endsWith('.local')) {
    return true;
  }
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  return false;
}

/**
 * Builds the full QR URL string: https://[site-domain]/p/[passportCode]?t=[token]&v=[version]
 * Preserves http:// for private/LAN hosts (e.g. 10.x.x.x, 192.168.x.x, localhost) during testing.
 */
export function buildPassportQrUrl(product) {
  const path = buildPassportPath(product);
  const { protocol, host, hostname } = window.location;
  const origin = isLocalOrPrivateHost(hostname) ? `${protocol}//${host}` : `https://${host}`;
  return `${origin}${path}`;
}

/**
 * Admin-only helper to generate the next internal productId in FNA-[CATEGORY]-[NNNN] format.
 */
export function generateNextProductId(products, categorySlug, isTie = false) {
  const code = isTie ? 'TIE' : (CATEGORY_ID_CODES[categorySlug] || 'ACC');
  const prefix = `FNA-${code}-`;
  let maxNum = 0;
  for (const p of products || []) {
    if (typeof p.productId === 'string' && p.productId.startsWith(prefix)) {
      const num = parseInt(p.productId.slice(prefix.length), 10);
      if (!Number.isNaN(num) && num > maxNum) maxNum = num;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

/**
 * Admin-only printable physical tie tag overlay:
 * - Placement: Back side of hang tag, bottom-right corner
 * - Minimum QR size: 2.5 cm × 2.5 cm (3.0 cm × 3.0 cm preferred)
 * - 4-module pure white quiet zone
 * - Pure black (#000000) ink on matte white (#FFFFFF) paper only
 * - Error correction: H (~30% recovery) with FAUNA "F" monogram centre mark (fixed 16%)
 * - Prints ONLY "Scan to verify your FAUNA piece" below the QR, outside the quiet zone
 */
export function openPrintLabelDialog(product, { qrSvg: providedSvg = null, centerMark = true } = {}) {
  const passport = getPassportData(product);
  const qrUrl = buildPassportQrUrl(product);
  const qrSvg =
    providedSvg ||
    renderQrSvg(qrUrl, {
      ecLevel: 'H',
      quietZone: 4,
      pixelSize: 512,
      centerMark,
      alt: 'Scan to verify your FAUNA piece',
    });
  const ecAttr = qrSvg.match(/data-ec-level="([LMQH])"/)?.[1] || 'H';
  const markAttr = qrSvg.match(/data-center-mark="([^"]+)"/)?.[1] || (centerMark ? 'fauna-f' : 'none');

  document.getElementById('fauna-print-label-overlay')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'fauna-print-label-overlay';
  overlay.className = 'print-label-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Physical hang tag QR label preview');

  overlay.innerHTML = `
    <div class="print-label-panel">
      <div class="print-label-toolbar no-print">
        <div>
          <div class="micro-label muted">Physical Tag Back-Side Spec (Admin Only)</div>
          <h2 class="display-md" style="font-size:1.3rem;margin-top:2px;">Tag Label Preview</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="pl-close-btn">Close</button>
      </div>

      <div class="print-label-stage">
        <div class="print-tag-card" id="fauna-printable-tag">
          <div class="print-tag-back-zone">
            <div class="print-tag-qr-wrap">
              ${qrSvg}
            </div>
            <div class="print-tag-verify-line">Scan to verify your FAUNA piece</div>
          </div>
        </div>
      </div>

      <div class="print-label-specs no-print">
        <ul>
          <li><strong>Placement:</strong> Back side of tag, bottom-right corner</li>
          <li><strong>QR print size:</strong> 3.0 cm × 3.0 cm (min 2.5 cm × 2.5 cm)</li>
          <li><strong>Paper &amp; resolution:</strong> Matte white paper, ≥ 300 dpi vector SVG (avoid glare)</li>
          <li><strong>Quiet zone:</strong> 4-module pure white border</li>
          <li><strong>Colors:</strong> Pure black (#000000) on pure white (#FFFFFF) only</li>
          <li><strong>Error correction:</strong> Level ${ecAttr} (~30% recovery) • Mark: ${markAttr === 'fauna-f' ? 'FAUNA F (16%)' : 'Plain'}</li>
          <li><strong>Printed text:</strong> &ldquo;Scan to verify your FAUNA piece&rdquo; (outside quiet zone, no ID)</li>
        </ul>
      </div>

      <div class="print-label-actions no-print">
        <button type="button" class="btn btn-black" id="pl-print-now">Print tag label</button>
        <button type="button" class="btn btn-outline" id="pl-done-btn">Done</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  overlay.querySelector('#pl-close-btn')?.addEventListener('click', close);
  overlay.querySelector('#pl-done-btn')?.addEventListener('click', close);
  overlay.querySelector('#pl-print-now')?.addEventListener('click', () => {
    window.print();
  });
}

/**
 * Admin-only token preview (never rendered on storefront or passport page).
 */
export function formatAdminTokenPreview(product) {
  const p = getPassportData(product);
  if (!p.authenticityToken) return 'Not generated';
  return `v${p.qrVersion} · ${p.authenticityToken.slice(0, 10).toUpperCase()}…`;
}
