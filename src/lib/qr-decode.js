/**
 * Zero-dependency ISO/IEC 18004 QR Decoder with full GF(256) Reed-Solomon Error Correction
 * (Berlekamp-Massey + Chien search + Forney algorithm).
 *
 * Used by the Admin "Scan test" button and automated S1–S5 verification suite to decode
 * branded QR codes with the FAUNA "F" centre mark, quiet zone, and simulated damage.
 */

import { EC_SPECS, ALIGN_POS, maskBit } from './qr.js';

// GF(256) arithmetic with primitive polynomial 0x11D
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);
const gfInv = (a) => {
  if (a === 0) throw new Error('GF(256) division by zero');
  return EXP[255 - LOG[a]];
};
const gfDiv = (a, b) => (a === 0 ? 0 : EXP[LOG[a] + 255 - LOG[b]]);

function polyEval(poly, x) {
  let y = poly[0];
  for (let i = 1; i < poly.length; i++) y = gfMul(y, x) ^ poly[i];
  return y;
}

function polyScale(p, x) {
  return p.map((c) => gfMul(c, x));
}

function polyAdd(p, q) {
  const r = new Uint8Array(Math.max(p.length, q.length));
  for (let i = 0; i < p.length; i++) r[i + r.length - p.length] = p[i];
  for (let i = 0; i < q.length; i++) r[i + r.length - q.length] ^= q[i];
  return r;
}

function polyMul(p, q) {
  const r = new Uint8Array(p.length + q.length - 1);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      r[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return r;
}

/**
 * Corrects up to floor(ecLen / 2) symbol errors in a QR Reed-Solomon block.
 * Returns { data: Uint8Array, errorsCorrected: number }.
 */
function rsDecodeBlock(msgIn, ecLen) {
  const n = msgIn.length;
  const msg = new Uint8Array(msgIn);

  // 1. Syndromes S_i = msg(alpha^i) for i = 0 .. ecLen - 1
  const synd = new Uint8Array(ecLen);
  let hasError = false;
  for (let i = 0; i < ecLen; i++) {
    const val = polyEval(msg, EXP[i]);
    synd[i] = val;
    if (val !== 0) hasError = true;
  }
  if (!hasError) {
    return { data: msg.slice(0, n - ecLen), errorsCorrected: 0 };
  }

  // 2. Berlekamp-Massey to find error locator polynomial (high degree first)
  let errLoc = new Uint8Array([1]);
  let oldLoc = new Uint8Array([1]);
  for (let i = 0; i < ecLen; i++) {
    let delta = synd[i];
    for (let j = 1; j < errLoc.length; j++) {
      delta ^= gfMul(errLoc[errLoc.length - 1 - j], synd[i - j]);
    }
    // Shift oldLoc left (multiply by x)
    const shiftedOld = new Uint8Array(oldLoc.length + 1);
    shiftedOld.set(oldLoc, 0);
    oldLoc = shiftedOld;
    if (delta !== 0) {
      if (oldLoc.length > errLoc.length) {
        const newLoc = polyScale(oldLoc, delta);
        oldLoc = polyScale(errLoc, gfInv(delta));
        errLoc = newLoc;
      }
      errLoc = polyAdd(errLoc, polyScale(oldLoc, delta));
    }
  }

  // Trim leading zeros
  let lead = 0;
  while (lead < errLoc.length && errLoc[lead] === 0) lead++;
  errLoc = errLoc.slice(lead);
  const numErrors = errLoc.length - 1;
  if (numErrors * 2 > ecLen) {
    throw new Error(`Too many errors to correct (${numErrors} > ${Math.floor(ecLen / 2)})`);
  }

  // 3. Chien search for error positions (roots of errLoc at alpha^-pos)
  const errPos = [];
  for (let i = 0; i < n; i++) {
    if (polyEval(errLoc, EXP[255 - i]) === 0) {
      errPos.push(n - 1 - i);
    }
  }
  if (errPos.length !== numErrors) {
    throw new Error('Could not locate all Reed-Solomon errors');
  }

  // 4. Forney algorithm: compute error evaluator omega = (S_rev * errLoc) mod x^ecLen
  const syndRev = new Uint8Array(ecLen);
  for (let i = 0; i < ecLen; i++) syndRev[i] = synd[ecLen - 1 - i];
  let omega = polyMul(syndRev, errLoc);
  if (omega.length > ecLen) omega = omega.slice(omega.length - ecLen);

  // Formal derivative of errLoc in GF(2^m): keep only odd-power terms (shift down by 1)
  const errLocDeriv = new Uint8Array(errLoc.length);
  for (let i = 0; i < errLoc.length - 1; i++) {
    const power = errLoc.length - 1 - i;
    if (power % 2 === 1) errLocDeriv[i + 1] = errLoc[i];
  }

  for (const pos of errPos) {
    const xi = EXP[n - 1 - pos];
    const xiInv = gfInv(xi);
    const num = polyEval(omega, xiInv);
    const den = polyEval(errLocDeriv, xiInv);
    if (den === 0) throw new Error('Zero denominator in Forney algorithm');
    // For QR (fcr = 0), magnitude = xi * omega(xi^-1) / errLoc'(xi^-1)
    const mag = gfMul(xi, gfDiv(num, den));
    msg[pos] ^= mag;
  }

  // 5. Verify all syndromes are now 0
  for (let i = 0; i < ecLen; i++) {
    if (polyEval(msg, EXP[i]) !== 0) {
      throw new Error('Reed-Solomon post-correction verification failed');
    }
  }

  return { data: msg.slice(0, n - ecLen), errorsCorrected: numErrors };
}

// Precompute all 32 valid BCH(15,5) format codewords for resilient decoding
const FORMAT_MASK = 0b101010000010010;
const EC_FROM_FMT = { 0b01: 'L', 0b00: 'M', 0b11: 'Q', 0b10: 'H' };
const VALID_FORMATS = [];
for (let data = 0; data < 32; data++) {
  let d = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((d >> i) & 1) d ^= 0b10100110111 << (i - 10);
  }
  const code = ((data << 10) | d) ^ FORMAT_MASK;
  VALID_FORMATS.push({
    code,
    ecLevel: EC_FROM_FMT[(data >> 3) & 0b11],
    mask: data & 0b111,
  });
}

function hammingDist(a, b) {
  let v = a ^ b;
  let c = 0;
  while (v) {
    c += v & 1;
    v >>= 1;
  }
  return c;
}

function decodeFormatInfo(fmt1, fmt2) {
  let best = null;
  let bestDist = 99;
  for (const cand of VALID_FORMATS) {
    const d1 = hammingDist(fmt1, cand.code);
    const d2 = hammingDist(fmt2, cand.code);
    const d = Math.min(d1, d2);
    if (d < bestDist) {
      bestDist = d;
      best = cand;
    }
  }
  if (!best || bestDist > 3) {
    throw new Error('Format information unreadable');
  }
  return best;
}

/**
 * Decodes a binary QR module matrix (excluding quiet zone) with full RS error correction.
 */
export function decodeQrMatrix(mat, quietZone = [4, 4, 4, 4]) {
  const size = mat.length;
  const version = (size - 17) / 4;
  if (!Number.isInteger(version) || version < 1 || version > 12) {
    throw new Error(`Unsupported QR matrix size: ${size}x${size}`);
  }

  // Read both BCH(15,5) format copies
  let fmt1 = 0;
  for (let i = 0; i <= 5; i++) fmt1 = (fmt1 << 1) | mat[8][i];
  fmt1 = (fmt1 << 1) | mat[8][7];
  fmt1 = (fmt1 << 1) | mat[8][8];
  fmt1 = (fmt1 << 1) | mat[7][8];
  for (let i = 5; i >= 0; i--) fmt1 = (fmt1 << 1) | mat[i][8];

  let fmt2 = 0;
  for (let i = 0; i <= 6; i++) fmt2 = (fmt2 << 1) | mat[size - 1 - i][8];
  for (let i = 0; i <= 7; i++) fmt2 = (fmt2 << 1) | mat[8][size - 8 + i];

  const { ecLevel, mask } = decodeFormatInfo(fmt1, fmt2);
  const spec = EC_SPECS[version]?.[ecLevel];
  if (!spec) throw new Error(`Unsupported EC level "${ecLevel}" for version ${version}`);

  // Reserved function pattern mask
  const res = Array.from({ length: size }, () => new Uint8Array(size));
  const markFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const rr = r0 + dr;
        const cc = c0 + dc;
        if (rr >= 0 && cc >= 0 && rr < size && cc < size) res[rr][cc] = 1;
      }
    }
  };
  markFinder(0, 0);
  markFinder(0, size - 7);
  markFinder(size - 7, 0);

  for (const r of ALIGN_POS[version]) {
    for (const c of ALIGN_POS[version]) {
      if (res[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) res[r + dr][c + dc] = 1;
      }
    }
  }
  for (let i = 8; i < size - 8; i++) {
    res[6][i] = 1;
    res[i][6] = 1;
  }
  res[4 * version + 9][8] = 1;
  for (let i = 0; i <= 8; i++) {
    res[8][i] = 1;
    res[i][8] = 1;
  }
  for (let i = size - 8; i < size; i++) {
    res[8][i] = 1;
    res[i][8] = 1;
  }
  if (version >= 7) {
    for (let i = 0; i < 18; i++) {
      const r = Math.floor(i / 3);
      const c = (i % 3) + size - 11;
      res[r][c] = 1;
      res[c][r] = 1;
    }
  }

  // Read interleaved codewords in standard zigzag order
  const bits = [];
  let up = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let step = 0; step < size; step++) {
      const r = up ? size - 1 - step : step;
      for (const dc of [0, 1]) {
        const c = right - dc;
        if (res[r][c]) continue;
        bits.push(mat[r][c] ^ (maskBit(mask, r, c) ? 1 : 0));
      }
    }
    up = !up;
  }

  const cw = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    cw.push(v);
  }

  // De-interleave into RS blocks
  const [ecLen, g1, g1L, g2, g2L] = spec;
  const nBlocks = g1 + g2;
  const blocks = Array.from({ length: nBlocks }, () => []);
  let idx = 0;
  for (let col = 0; col < Math.max(g1L, g2L); col++) {
    for (let b = 0; b < nBlocks; b++) {
      if (col < (b < g1 ? g1L : g2L)) blocks[b].push(cw[idx++]);
    }
  }
  for (let col = 0; col < ecLen; col++) {
    for (let b = 0; b < nBlocks; b++) blocks[b].push(cw[idx++]);
  }

  // Run real Reed-Solomon error correction on every block!
  let totalErrorsCorrected = 0;
  let maxErrorsInAnyBlock = 0;
  const dataBytes = [];
  for (let b = 0; b < nBlocks; b++) {
    const corrected = rsDecodeBlock(blocks[b], ecLen);
    totalErrorsCorrected += corrected.errorsCorrected;
    if (corrected.errorsCorrected > maxErrorsInAnyBlock) {
      maxErrorsInAnyBlock = corrected.errorsCorrected;
    }
    dataBytes.push(...corrected.data);
  }

  // Parse Byte mode bitstream
  const dBits = dataBytes.flatMap((byte) =>
    Array.from({ length: 8 }, (_, i) => (byte >> (7 - i)) & 1)
  );
  const mode = parseInt(dBits.slice(0, 4).join(''), 2);
  if (mode !== 0b0100) {
    throw new Error(`Unsupported QR data mode: ${mode}`);
  }
  const lenBits = version <= 9 ? 8 : 16;
  const byteLen = parseInt(dBits.slice(4, 4 + lenBits).join(''), 2);
  const out = new Uint8Array(byteLen);
  for (let i = 0; i < byteLen; i++) {
    const start = 4 + lenBits + i * 8;
    out[i] = parseInt(dBits.slice(start, start + 8).join(''), 2);
  }

  return {
    ok: true,
    text: new TextDecoder().decode(out),
    version,
    size,
    ecLevel,
    mask,
    quietZone,
    blocks: nBlocks,
    errorsCorrected: totalErrorsCorrected,
    maxErrorsInAnyBlock,
    maxCorrectablePerBlock: Math.floor(ecLen / 2),
  };
}

/**
 * Decodes a QR code directly from RGBA pixel ImageData (e.g. from rasterized PNG/SVG canvas).
 */
export function decodeQrFromImageData(imageData) {
  try {
    const { data, width, height } = imageData;
    const isDark = (x, y) => {
      const i = (y * width + x) * 4;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      return lum < 128;
    };

    // Detect QR outer bounding box inside white quiet zone
    let minX = width, maxX = -1, minY = height, maxY = -1;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (isDark(x, y)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) {
      return { ok: false, error: 'Image is blank — no QR modules found.' };
    }

    // Measure top-left finder pattern width (7 modules) from top row minY + small offset
    let runEnd = minX;
    while (runEnd <= maxX && isDark(runEnd, minY + 1)) runEnd++;
    const finderPx = runEnd - minX;
    // Also check horizontal finder run at bottom of finder pattern for stability
    const bodyPx = maxX - minX + 1;
    const approxMod = finderPx / 7;
    const rawSize = Math.round(bodyPx / approxMod);
    // Snap to nearest valid QR module dimension 17 + 4*v
    const version = Math.max(1, Math.min(12, Math.round((rawSize - 17) / 4)));
    const size = 17 + version * 4;
    const modPx = bodyPx / size;
    const bodyH = maxY - minY + 1;
    const modPy = bodyH / size;

    const quietLeft = Math.round(minX / modPx);
    const quietTop = Math.round(minY / modPy);
    const quietRight = Math.round((width - 1 - maxX) / modPx);
    const quietBottom = Math.round((height - 1 - maxY) / modPy);

    // Sample pixel luminance at center of each module cell
    const mat = Array.from({ length: size }, (_, r) => {
      const row = new Uint8Array(size);
      const sy = Math.min(height - 1, Math.floor(minY + (r + 0.5) * modPy));
      for (let c = 0; c < size; c++) {
        const sx = Math.min(width - 1, Math.floor(minX + (c + 0.5) * modPx));
        row[c] = isDark(sx, sy) ? 1 : 0;
      }
      return row;
    });

    return decodeQrMatrix(mat, [quietTop, quietRight, quietBottom, quietLeft]);
  } catch (err) {
    return { ok: false, error: err?.message || 'QR decode failed.' };
  }
}

/**
 * Decodes a QR code directly from a vector SVG string generated by `renderQrSvg()`.
 * Parses all `<rect>` modules AND applies the centre mark patch mask exactly as rendered!
 */
export function decodeQrFromSvg(svgString) {
  try {
    const vbMatch = svgString.match(/viewBox="0 0 (\d+) (\d+)"/);
    if (!vbMatch) return { ok: false, error: 'Missing SVG viewBox.' };
    const totalW = Number(vbMatch[1]);
    const totalH = Number(vbMatch[2]);
    if (totalW !== totalH) return { ok: false, error: 'QR SVG must be square.' };

    const grid = Array.from({ length: totalH }, () => new Uint8Array(totalW));
    const gMatch = svgString.match(/<g fill="#000000">([\s\S]*?)<\/g>/);
    if (!gMatch) return { ok: false, error: 'Missing #000000 module group.' };

    for (const m of gMatch[1].matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"\/>/g)) {
      const rx = Number(m[1]), ry = Number(m[2]), rw = Number(m[3]), rh = Number(m[4]);
      for (let y = ry; y < ry + rh; y++) {
        for (let x = rx; x < rx + rw; x++) {
          if (grid[y] && x < totalW) grid[y][x] = 1;
        }
      }
    }

    // Apply centre white patch if present (so the cleared patch is truly white/erased)
    const patchMatch = svgString.match(
      /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="[\d.]+" ry="[\d.]+" fill="#FFFFFF"\/>/
    );
    if (patchMatch) {
      const px = Number(patchMatch[1]), py = Number(patchMatch[2]);
      const pw = Number(patchMatch[3]), ph = Number(patchMatch[4]);
      for (let y = Math.floor(py); y < Math.ceil(py + ph); y++) {
        for (let x = Math.floor(px); x < Math.ceil(px + pw); x++) {
          if (grid[y] && x >= 0 && x < totalW) grid[y][x] = 0;
        }
      }
    }

    // Detect quiet zone automatically
    let minR = totalH, maxR = -1, minC = totalW, maxC = -1;
    for (let r = 0; r < totalH; r++) {
      for (let c = 0; c < totalW; c++) {
        if (grid[r][c]) {
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }
    const size = maxC - minC + 1;
    const mat = Array.from({ length: size }, (_, r) => grid[minR + r].slice(minC, maxC + 1));
    const quietZone = [minR, totalW - 1 - maxC, totalH - 1 - maxR, minC];

    return decodeQrMatrix(mat, quietZone);
  } catch (err) {
    return { ok: false, error: err?.message || 'SVG QR decode failed.' };
  }
}
