/**
 * FAUNA — Custom Geometric Outlined SVG Logo System
 * Strict B&W palette (#000000, #FFFFFF, #8A8A8A). Pure <path> geometry (zero live fonts).
 * Signature detail: subtle diagonal razor cut (-7, +12 slope) on the 'F' arm tips
 * matched by an asymmetric diagonal stripe notch on both 'A' crossbars.
 */

export const FAUNA_COLORS = {
  black: '#000000',
  white: '#FFFFFF',
  grey: '#8A8A8A',
};

// Pure path data in a 100-unit cap-height coordinate system
export const FAUNA_PATHS = {
  // Centered architectural F (raw 64x100 shifted +18 inside 100x100 square)
  monogramInSquare:
    'M18 0H82L75 12H30V44H68L61 56H30V100H18Z',
  // Flush architectural F (0..64 x 0..100) for compact lockup
  monogramFlush:
    'M0 0H64L57 12H12V44H50L43 56H12V100H0Z',
  // Full "FAUNA" uppercase optical-kerned wordmark (viewBox 0 0 454 100)
  wordmark: [
    // F (0..64)
    'M0 0H64L57 12H12V44H50L43 56H12V100H0Z',
    // A1 chevron + diagonal stripe crossbar notch (78..162)
    'M113 0H127L162 100H149L120 16L91 100H78Z',
    'M113 62H136L140 73H106Z',
    // U (182..254)
    'M182 0H194V64C194 81 205 89 218 89C231 89 242 81 242 64V0H254V64C254 88 239 100 218 100C197 100 182 88 182 64Z',
    // N (278..352)
    'M278 0H291L340 78V0H352V100H339L290 22V100H278Z',
    // A2 chevron + matching diagonal stripe crossbar notch (370..454)
    'M405 0H419L454 100H441L412 16L383 100H370Z',
    'M405 62H428L432 73H398Z',
  ],
};

function pathsMarkup(paths, fill = 'currentColor') {
  return paths.map((d) => `<path d="${d}" fill="${fill}"/>`).join('');
}

/**
 * Generates an inline scalable <svg> for any of the 4 FAUNA logo variants.
 * @param {object} opts
 * @param {'primary'|'monogram'|'stacked'|'compact'} [opts.variant='primary']
 * @param {string} [opts.color='currentColor'] '#000000' | '#FFFFFF' | '#8A8A8A' | 'currentColor'
 * @param {number|string} [opts.height=28] Minimum 24px for wordmark, 16px for monogram
 * @param {string} [opts.className='']
 * @param {string} [opts.label='FAUNA']
 */
export function getFaunaLogoSvg({
  variant = 'primary',
  color = 'currentColor',
  height = 28,
  className = '',
  label = 'FAUNA',
} = {}) {
  const cls = className ? ` class="${className}"` : '';
  const hAttr = height != null ? ` height="${height}"` : '';

  if (variant === 'monogram') {
    return `<svg${cls} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${hAttr} role="img" aria-label="${label} Monogram"><path d="${FAUNA_PATHS.monogramInSquare}" fill="${color}"/></svg>`;
  }

  if (variant === 'stacked') {
    return `<svg${cls} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 144"${hAttr} role="img" aria-label="${label} Stacked Logo">
      <g transform="translate(91 0) scale(0.58)">${pathsMarkup([FAUNA_PATHS.monogramFlush], color)}</g>
      <g transform="translate(0 94) scale(0.4845)">${pathsMarkup(FAUNA_PATHS.wordmark, color)}</g>
    </svg>`;
  }

  if (variant === 'compact') {
    return `<svg${cls} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 100"${hAttr} role="img" aria-label="${label} Compact Logo">
      <path d="${FAUNA_PATHS.monogramFlush}" fill="${color}"/>
      <rect x="84" y="14" width="3" height="72" fill="${color}" fill-opacity="0.35"/>
      <g transform="translate(108 12) scale(0.775)">${pathsMarkup(FAUNA_PATHS.wordmark, color)}</g>
    </svg>`;
  }

  // Default: 'primary' horizontal wordmark
  return `<svg${cls} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 454 100"${hAttr} role="img" aria-label="${label}">
    ${pathsMarkup(FAUNA_PATHS.wordmark, color)}
  </svg>`;
}

/**
 * Generates an app-icon / favicon tile SVG (Black tile w/ white outline or White tile w/ black outline).
 */
export function getFaunaTileSvg({ theme = 'black', size = 64, className = '' } = {}) {
  const bg = theme === 'black' ? '#000000' : '#FFFFFF';
  const fg = theme === 'black' ? '#FFFFFF' : '#000000';
  const cls = className ? ` class="${className}"` : '';
  return `<svg${cls} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="FAUNA App Icon (${theme})">
    <rect x="2" y="2" width="96" height="96" rx="18" fill="${bg}" stroke="${fg}" stroke-width="2.5" stroke-opacity="0.85"/>
    <g transform="translate(31 20) scale(0.60)">
      <path d="${FAUNA_PATHS.monogramFlush}" fill="${fg}"/>
    </g>
  </svg>`;
}

/**
 * Animatable stroke-draw -> solid fill Monogram "F" for page transitions & loaders.
 */
export function getFaunaLoaderSvg({ size = 44, className = 'fauna-loader-mark' } = {}) {
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="${size}" height="${size}" aria-hidden="true">
    <path class="fauna-draw-path" d="${FAUNA_PATHS.monogramInSquare}" fill="transparent" stroke="#FFFFFF" stroke-width="3.2" stroke-linejoin="miter"/>
  </svg>`;
}
