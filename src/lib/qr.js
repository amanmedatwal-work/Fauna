/**
 * Zero-dependency ISO/IEC 18004 QR Code Generator (Byte mode, Versions 1–12, ECC M/H).
 * Supports a pure vector FAUNA "F" monogram centre mark with mandatory Error Correction Level H.
 * Runs entirely in the browser with no external service or CDN dependency.
 */

import { FAUNA_PATHS } from '../components/fauna-logo.js';

// Fixed centre-mark ratio (16% of QR body width — never editable in UI, strictly <= 20%)
export const CENTER_MARK_RATIO = 0.16;
export const CENTER_MARK_FALLBACK_RATIO = 0.14;
export const BRAND_EC_LEVEL = 'H';
export const DEFAULT_QUIET_ZONE = 4;

// GF(256) arithmetic with primitive polynomial 0x11D (285)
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
  for (let i = 255; i < 512; i++) {
    EXP[i] = EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function polyMul(p, q) {
  const res = new Uint8Array(p.length + q.length - 1);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      res[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return res;
}

function rsGenerator(degree) {
  let gen = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    gen = polyMul(gen, new Uint8Array([1, EXP[i]]));
  }
  return gen;
}

function rsEncode(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const buf = new Uint8Array(data.length + ecLen);
  buf.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = buf[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        buf[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return buf.slice(data.length);
}

// ISO/IEC 18004 RS block specs for ECC M and H
// Format: [ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
export const EC_SPECS = {
  1: { M: [10, 1, 16, 0, 0], H: [17, 1, 9, 0, 0] },
  2: { M: [16, 1, 28, 0, 0], H: [28, 1, 16, 0, 0] },
  3: { M: [26, 1, 44, 0, 0], H: [22, 2, 13, 0, 0] },
  4: { M: [18, 2, 32, 0, 0], H: [16, 4, 9, 0, 0] },
  5: { M: [24, 2, 43, 0, 0], H: [22, 2, 11, 2, 12] },
  6: { M: [16, 4, 27, 0, 0], H: [28, 4, 15, 0, 0] },
  7: { M: [18, 4, 31, 0, 0], H: [26, 4, 13, 1, 14] },
  8: { M: [22, 2, 38, 2, 39], H: [26, 4, 14, 2, 15] },
  9: { M: [22, 3, 36, 2, 37], H: [24, 4, 12, 4, 13] },
  10: { M: [26, 4, 43, 1, 44], H: [28, 6, 15, 2, 16] },
  11: { M: [30, 1, 50, 4, 51], H: [24, 3, 12, 8, 13] },
  12: { M: [22, 6, 36, 2, 37], H: [28, 7, 14, 4, 15] },
};

// Alignment pattern center coordinates per version (ISO/IEC 18004 Table E.1)
export const ALIGN_POS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
};

// BCH(15,5) format bits for M (00) and H (10) with mask 0..7
const ECC_FORMAT_ID = { M: 0b00, H: 0b10 };

function getFormatBits(ecLevel, mask) {
  const data = (ECC_FORMAT_ID[ecLevel] << 3) | mask;
  let d = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((d >> i) & 1) d ^= poly << (i - 10);
  }
  return ((data << 10) | d) ^ 0b101010000010010;
}

function getVersionBits(version) {
  let d = version << 12;
  const poly = 0b1111100100101;
  for (let i = 17; i >= 12; i--) {
    if ((d >> i) & 1) d ^= poly << (i - 12);
  }
  return (version << 12) | d;
}

function totalDataBytes(spec) {
  return spec[1] * spec[2] + spec[3] * spec[4];
}

function pickVersion(byteLen, ecLevel) {
  for (let v = 1; v <= 12; v++) {
    const cap = totalDataBytes(EC_SPECS[v][ecLevel]);
    const lenBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + lenBits + byteLen * 8;
    if (neededBits <= cap * 8) return v;
  }
  throw new Error('QR payload exceeds supported version 12 capacity.');
}

function encodeCodewords(bytes, version, ecLevel) {
  const spec = EC_SPECS[version][ecLevel];
  const dataCap = totalDataBytes(spec);
  const bits = [];

  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Byte mode indicator (0100)
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  // Terminator (up to 4 zeros)
  const capBits = dataCap * 8;
  for (let i = 0; i < 4 && bits.length < capBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(dataCap);
  let idx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    data[idx++] = v;
  }
  const padBytes = [0xec, 0x11];
  let p = 0;
  while (idx < dataCap) {
    data[idx++] = padBytes[p++ & 1];
  }

  // Split into RS blocks
  const [ecPerBlock, g1Count, g1Len, g2Count, g2Len] = spec;
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < g1Count; i++) {
    const blk = data.slice(offset, offset + g1Len);
    offset += g1Len;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
  }
  for (let i = 0; i < g2Count; i++) {
    const blk = data.slice(offset, offset + g2Len);
    offset += g2Len;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
  }

  // Interleave data codewords, then EC codewords
  const out = [];
  const maxDataLen = Math.max(g1Len, g2Len);
  for (let col = 0; col < maxDataLen; col++) {
    for (const blk of dataBlocks) {
      if (col < blk.length) out.push(blk[col]);
    }
  }
  for (let col = 0; col < ecPerBlock; col++) {
    for (const blk of ecBlocks) {
      out.push(blk[col]);
    }
  }
  return out;
}

function buildEmptyMatrix(size) {
  const mat = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));
  return { mat, reserved };
}

function placeFinder(mat, reserved, r, c) {
  const size = mat.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const rr = r + dr;
      const cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const dark =
        inOuter &&
        (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      mat[rr][cc] = dark ? 1 : 0;
      reserved[rr][cc] = 1;
    }
  }
}

function placeAlignment(mat, reserved, cr, cc) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      mat[cr + dr][cc + dc] = dark ? 1 : 0;
      reserved[cr + dr][cc + dc] = 1;
    }
  }
}

function placeFormatBits(mat, formatBits) {
  const size = mat.length;
  const bit = (i) => (formatBits >> i) & 1;

  // Around top-left finder
  for (let i = 0; i <= 5; i++) mat[8][i] = bit(14 - i);
  mat[8][7] = bit(8);
  mat[8][8] = bit(7);
  mat[7][8] = bit(6);
  for (let i = 0; i <= 5; i++) mat[i][8] = bit(i);

  // Bottom-left and top-right
  for (let i = 0; i <= 6; i++) mat[size - 1 - i][8] = bit(14 - i);
  for (let i = 0; i <= 7; i++) mat[8][size - 8 + i] = bit(7 - i);
}

function placeVersionBits(mat, reserved, version) {
  if (version < 7) return;
  const size = mat.length;
  const bits = getVersionBits(version);
  for (let i = 0; i < 18; i++) {
    const b = (bits >> i) & 1;
    const r = Math.floor(i / 3);
    const c = (i % 3) + size - 11;
    mat[r][c] = b;
    reserved[r][c] = 1;
    mat[c][r] = b;
    reserved[c][r] = 1;
  }
}

export function maskBit(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function scorePenalty(mat) {
  const n = mat.length;
  let score = 0;

  for (let r = 0; r < n; r++) {
    let runLen = 1;
    for (let c = 1; c < n; c++) {
      if (mat[r][c] === mat[r][c - 1]) runLen++;
      else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }
  for (let c = 0; c < n; c++) {
    let runLen = 1;
    for (let r = 1; r < n; r++) {
      if (mat[r][c] === mat[r - 1][c]) runLen++;
      else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
    }
  }
  const matchP = (arr, i) =>
    (arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 && arr[i + 4] === 1 &&
      arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 0 && arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0) ||
    (arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 && arr[i + 4] === 1 &&
      arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 1 && arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1);

  const colBuf = new Uint8Array(n);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c <= n - 11; c++) if (matchP(mat[r], c)) score += 40;
  }
  for (let c = 0; c < n; c++) {
    for (let r = 0; r < n; r++) colBuf[r] = mat[r][c];
    for (let r = 0; r <= n - 11; r++) if (matchP(colBuf, r)) score += 40;
  }
  let darkCount = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) darkCount += mat[r][c];
  const pct = (darkCount * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

/**
 * Encodes text as a QR matrix.
 * @param {string} text
 * @param {{ ecLevel?: 'M'|'H' }} options
 */
export function encodeQrMatrix(text, { ecLevel = BRAND_EC_LEVEL } = {}) {
  const safeEc = ecLevel === 'M' ? 'M' : 'H';
  const bytes = new TextEncoder().encode(String(text || ''));
  const version = pickVersion(bytes.length, safeEc);
  const size = 17 + version * 4;
  const codewords = encodeCodewords(bytes, version, safeEc);

  const { mat: baseMat, reserved } = buildEmptyMatrix(size);

  placeFinder(baseMat, reserved, 0, 0);
  placeFinder(baseMat, reserved, 0, size - 7);
  placeFinder(baseMat, reserved, size - 7, 0);

  const positions = ALIGN_POS[version];
  for (const r of positions) {
    for (const c of positions) {
      if (reserved[r][c]) continue;
      placeAlignment(baseMat, reserved, r, c);
    }
  }

  for (let i = 8; i < size - 8; i++) {
    baseMat[6][i] = i % 2 === 0 ? 1 : 0;
    reserved[6][i] = 1;
    baseMat[i][6] = i % 2 === 0 ? 1 : 0;
    reserved[i][6] = 1;
  }

  baseMat[4 * version + 9][8] = 1;
  reserved[4 * version + 9][8] = 1;

  for (let i = 0; i <= 8; i++) {
    reserved[8][i] = 1;
    reserved[i][8] = 1;
  }
  for (let i = size - 8; i < size; i++) {
    reserved[8][i] = 1;
    reserved[i][8] = 1;
  }

  placeVersionBits(baseMat, reserved, version);

  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (const dc of [0, 1]) {
        const c = right - dc;
        if (reserved[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        baseMat[r][c] = bit;
      }
    }
    upward = !upward;
  }

  let bestMask = 0;
  let bestScore = Infinity;
  let bestMat = null;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseMat.map((row) => new Uint8Array(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!reserved[r][c] && maskBit(mask, r, c)) candidate[r][c] ^= 1;
      }
    }
    placeFormatBits(candidate, getFormatBits(safeEc, mask));
    const s = scorePenalty(candidate);
    if (s < bestScore) {
      bestScore = s;
      bestMask = mask;
      bestMat = candidate;
    }
  }

  return { matrix: bestMat, size, version, ecLevel: safeEc, mask: bestMask };
}

/**
 * Computes exact module-aligned geometry for the cleared centre patch and FAUNA "F" monogram.
 * The clear patch NEVER exceeds 20% of the QR body width (fixed at 16% by default).
 */
export function getCenterMarkGeometry(size, zone, ratio = CENTER_MARK_RATIO) {
  const clamped = Math.min(0.18, Math.max(0.12, Number(ratio) || CENTER_MARK_RATIO));
  const rawPatch = Math.floor(size * clamped);
  // Keep parity with QR size so the patch is strictly centered on whole module boundaries
  let patchModules = rawPatch;
  if (patchModules % 2 !== size % 2) patchModules -= 1;
  patchModules = Math.max(size % 2 === 0 ? 6 : 5, patchModules);

  // Guard: strictly never above 18% (and well below 20%)
  while (patchModules / size > 0.18 && patchModules > 5) {
    patchModules -= 2;
  }

  const startMod = (size - patchModules) / 2;
  const endMod = startMod + patchModules;
  const padMod = Math.max(1, patchModules * 0.16);
  const markSize = patchModules - padMod * 2;

  return {
    patchModules,
    ratio: patchModules / size,
    startMod,
    endMod,
    patchX: startMod + zone,
    patchY: startMod + zone,
    patchRx: Math.max(0.8, patchModules * 0.16),
    padMod,
    markSize,
    markX: startMod + zone + padMod,
    markY: startMod + zone + padMod,
  };
}

/**
 * Generates a pure-black-on-pure-white vector SVG QR code.
 * When `centerMark` is true (default), ECC is ALWAYS forced to 'H' (never L/M/Q),
 * modules underneath the clear patch are omitted cleanly, and the solid black
 * FAUNA "F" monogram sits centered with 1–2 module white padding.
 */
export function renderQrSvg(
  text,
  {
    ecLevel = BRAND_EC_LEVEL,
    quietZone = DEFAULT_QUIET_ZONE,
    pixelSize = 512,
    centerMark = true,
    markRatio = CENTER_MARK_RATIO,
    alt = 'Scan to verify your FAUNA piece',
  } = {}
) {
  // Mandatory rule: centre mark ALWAYS uses Error Correction Level H
  const effectiveEc = centerMark ? BRAND_EC_LEVEL : (ecLevel === 'M' ? 'M' : BRAND_EC_LEVEL);
  const { matrix, size, version } = encodeQrMatrix(text, { ecLevel: effectiveEc });
  const zone = Math.max(DEFAULT_QUIET_ZONE, Math.floor(quietZone));
  const total = size + zone * 2;

  const geom = centerMark ? getCenterMarkGeometry(size, zone, markRatio) : null;

  const rects = [];
  for (let r = 0; r < size; r++) {
    let runStart = -1;
    for (let c = 0; c <= size; c++) {
      const inClearedPatch =
        geom !== null &&
        r >= geom.startMod &&
        r < geom.endMod &&
        c >= geom.startMod &&
        c < geom.endMod;
      const dark = c < size && !inClearedPatch && matrix[r][c] === 1;
      if (dark && runStart === -1) {
        runStart = c;
      } else if (!dark && runStart !== -1) {
        rects.push(`<rect x="${runStart + zone}" y="${r + zone}" width="${c - runStart}" height="1"/>`);
        runStart = -1;
      }
    }
  }

  let markMarkup = '';
  if (geom) {
    // Pure solid white rounded square patch + pure solid black vector FAUNA "F" monogram
    // No gradients, no shadows, no outlines, no color, no image raster
    const scale = geom.markSize / 100;
    const f = (n) => Number(n.toFixed(4));
    markMarkup = [
      `<rect x="${f(geom.patchX)}" y="${f(geom.patchY)}" width="${f(geom.patchModules)}" height="${f(geom.patchModules)}" rx="${f(geom.patchRx)}" ry="${f(geom.patchRx)}" fill="#FFFFFF"/>`,
      `<g transform="translate(${f(geom.markX)} ${f(geom.markY)}) scale(${f(scale)})">`,
      `<path d="${FAUNA_PATHS.monogramInSquare}" fill="#000000"/>`,
      `</g>`,
    ].join('');
  }

  const safeAlt = String(alt).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const markMeta = geom
    ? ` data-center-mark="fauna-f" data-mark-ratio="${geom.ratio.toFixed(4)}"`
    : ` data-center-mark="none" data-mark-ratio="0"`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pixelSize}" height="${pixelSize}" shape-rendering="crispEdges" role="img" aria-label="${safeAlt}" data-ec-level="${effectiveEc}" data-qr-version="${version}"${markMeta}>`,
    `<title>${safeAlt}</title>`,
    `<rect width="${total}" height="${total}" fill="#FFFFFF"/>`,
    `<g fill="#000000">${rects.join('')}</g>`,
    markMarkup,
    `</svg>`,
  ].join('');
}

/**
 * Exports a PNG Data URL directly by rasterizing the generated vector SVG onto a canvas.
 * Ensures PNG and SVG are pixel-for-pixel identical (including centre mark and quiet zone).
 */
export function svgToPngDataUrl(svgString, size = 1024) {
  return new Promise((resolve, reject) => {
    const dim = Math.max(128, Math.round(size));
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = dim;
        canvas.height = dim;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, dim, dim);
        ctx.drawImage(img, 0, 0, dim, dim);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * Rasterizes an SVG QR string to raw RGBA ImageData at the specified pixel size.
 */
export function svgToImageData(svgString, size = 512) {
  return new Promise((resolve, reject) => {
    const dim = Math.max(128, Math.round(size));
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = dim;
        canvas.height = dim;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, dim, dim);
        ctx.drawImage(img, 0, 0, dim, dim);
        const imageData = ctx.getImageData(0, 0, dim, dim);
        URL.revokeObjectURL(url);
        resolve(imageData);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function downloadQrPngFromSvg(svgString, filename, size = 1024) {
  const dataUrl = await svgToPngDataUrl(svgString, size);
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadSvgString(svgString, filename) {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Convenience helpers (always SVG-first, ECC-H + centre mark by default).
 */
export async function downloadQrPng(text, filename, opts = {}) {
  const size = opts.size || 1024;
  const svg = renderQrSvg(text, { pixelSize: size, ...opts });
  return downloadQrPngFromSvg(svg, filename, size);
}

export function downloadQrSvg(text, filename, opts = {}) {
  const svg = renderQrSvg(text, { pixelSize: opts.pixelSize || 512, ...opts });
  downloadSvgString(svg, filename);
  return svg;
}
