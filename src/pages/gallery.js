import gsap from 'gsap';
import { openImageLightbox } from '../components/modals.js';
import { navigate } from '../router.js';

const ALL_IMAGE_FILES = [
  'WhatsApp Image 2026-12-17 at 3.43.17 PM.jpeg',
  'WhatsApp Image 2026-12-17 at 3.43.18 PM.jpeg',
  'WhatsApp Image 2026-12-17 at 3.43.31 PM.jpeg',
  'WhatsApp Image 2026-12-17 at 3.43.32 PM (1).jpeg',
  'WhatsApp Image 2026-12-17 at 3.43.32 PM (2).jpeg',
  'WhatsApp Image 2026-12-17 at 3.43.32 PM.jpeg',
  'WhatsApp Video 2026-12-17 at 12.47.54 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.03 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.09 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.12 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.13 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.22 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.26 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.31 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.33 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.39 PM.mp4',
  'WhatsApp Video 2026-12-17 at 12.48.42 PM.mp4',
];

const ALL_IMAGE_ITEMS = ALL_IMAGE_FILES.map((filename, index) => {
  const isVideo = /\.(mp4|webm|mov)$/i.test(filename);
  const num = String(index + 1).padStart(2, '0');
  return {
    src: encodeURI(`/images/all image/${filename}`),
    alt: `FAUNA Atelier ${isVideo ? 'Film' : 'Frame'} ${num}`,
    caption: `Atelier ${isVideo ? 'Reel' : 'Frame'} ${num}`,
    category: 'all-image',
    type: isVideo ? 'video' : 'image',
    priority: true,
  };
});

export const FOUNDER_GALLERY_ITEMS = [
  ...ALL_IMAGE_ITEMS,
  {
    src: '/images/editorial/brand-story-craft.jpg',
    alt: 'Founder hand-pinning woven FAUNA label onto silk garment pouch',
    caption: 'Atelier Desk 01 — Founder Hand-Pinning Woven FAUNA Label',
    category: 'craft',
    type: 'image',
  },
  {
    src: '/images/editorial/brand-story.webp',
    alt: 'Architectural tailoring proportion and silhouette trial',
    caption: 'Studio Trial 02 — Shoulder Proportion & Drape Check',
    category: 'fittings',
    type: 'image',
  },
  {
    src: '/images/editorial/lookbook-1.webp',
    alt: 'Monochrome wool suiting work-in-progress fitting',
    caption: 'Fitting Room 03 — Wool Gabardine Silhouette Study',
    category: 'fittings',
    type: 'image',
  },
  {
    src: '/images/editorial/lookbook-2.webp',
    alt: 'Evening tailoring hem inspection inside FAUNA atelier',
    caption: 'Worktable 04 — Evening Dress Construction & Seam Balance',
    category: 'craft',
    type: 'image',
  },
  {
    src: '/images/editorial/blog-1.webp',
    alt: 'Monochrome fabric swatch and loom grain inspection',
    caption: 'Textile Archive 05 — Raw Cloth Weight & Weave Testing',
    category: 'craft',
    type: 'image',
  },
  {
    src: '/images/editorial/lookbook-3.webp',
    alt: 'Outerwear lapel press and pattern chalk alignment',
    caption: 'Cutting Table 06 — Outerwear Lapel Geometry Trial',
    category: 'fittings',
    type: 'image',
  },
  {
    src: '/images/editorial/blog-2.webp',
    alt: 'Studio contact print from founder seasonal direction',
    caption: 'Direction Note 07 — Contrast & Shadow Lighting Test',
    category: 'studies',
    type: 'image',
  },
  {
    src: '/images/editorial/lookbook-4.webp',
    alt: 'Minimalist monochrome dress draping session',
    caption: 'Mannequin Form 08 — Sculpted Pleat & Bias Cut Working',
    category: 'fittings',
    type: 'image',
  },
  {
    src: '/images/editorial/blog-3.webp',
    alt: 'Founder hardware and horn button selection board',
    caption: 'Trimming Tray 09 — Horn Button & Hardware Calibration',
    category: 'craft',
    type: 'image',
  },
  {
    src: '/images/editorial/lookbook-5.webp',
    alt: 'Tailored monochrome look final pre-shoot check',
    caption: 'Pre-Shoot Review 10 — Final Garment Press & Finish',
    category: 'studies',
    type: 'image',
  },
  {
    src: '/images/editorial/blog-4.webp',
    alt: 'Editorial framing test in black and white studio',
    caption: 'Studio Frame 11 — Monochrome Editorial Blocking',
    category: 'studies',
    type: 'image',
  },
  {
    src: '/images/editorial/lookbook-6.webp',
    alt: 'Runway archive silhouette and monochrome coat check',
    caption: 'Archive Rack 12 — Capsule Coat Lineup Inspection',
    category: 'fittings',
    type: 'image',
  },
  {
    src: '/images/editorial/full-banner.webp',
    alt: 'Full length architectural wool study in atelier light',
    caption: 'Studio Floor 13 — Full-Length Motion & Fall Study',
    category: 'studies',
    type: 'image',
  },
  {
    src: '/images/editorial/full-banner-wide.jpg',
    alt: 'Wide studio view of FAUNA monochrome garment preparation',
    caption: 'Atelier Panorama 14 — Collection Lineup Preparation',
    category: 'studies',
    type: 'image',
  },
];

const MONOCHROME_SHADES = ['#F5F5F5', '#ECECEC', '#E4E4E4', '#EFEFEF'];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// Deterministic PRNG (mulberry32) so tile order remains stable across renders.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleList(list, rand) {
  const pool = list.slice();
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

// Place priority folder media upfront so all new images/videos are immediately visible, then fill the full board without adjacent repeats.
function fillAndShuffle(items, targetCount, seed = 0xc0ffee) {
  if (!items.length) return [];
  const rand = mulberry32(seed);
  const priorityItems = items.filter((item) => item.priority);
  const out = [];

  if (priorityItems.length) {
    const firstPass = shuffleList(priorityItems, rand);
    for (const item of firstPass) {
      if (out.length < targetCount) out.push(item);
    }
  }

  let pool = shuffleList(items, rand);
  while (out.length < targetCount) {
    if (!pool.length) pool = shuffleList(items, rand);
    const next = pool.pop();
    if (out.length > 0 && next === out[out.length - 1] && pool.length > 0) {
      const swap = pool.pop();
      out.push(swap);
      pool.push(next);
    } else {
      out.push(next);
    }
  }
  return out;
}

function getResponsiveGridMetrics(containerWidth) {
  if (containerWidth < 340) {
    return { columns: 10, tileWidth: 112, tileHeight: 112, gapPx: 10, rounded: 3 };
  }
  if (containerWidth < 600) {
    return { columns: 12, tileWidth: 144, tileHeight: 144, gapPx: 14, rounded: 3 };
  }
  return { columns: 15, tileWidth: 200, tileHeight: 200, gapPx: 20, rounded: 3 };
}

function mountDraggableGrid(viewportEl, items, { getWheelEnabled, onItemClick }) {
  const surfaceEl = viewportEl.querySelector('.dg-surface');
  if (!surfaceEl) return { resetView: () => {}, destroy: () => {} };

  const ac = new AbortController();
  const { signal } = ac;

  const pos = { x: 0, y: 0 };
  const setX = gsap.quickSetter(surfaceEl, 'x', 'px');
  const setY = gsap.quickSetter(surfaceEl, 'y', 'px');

  let metrics = getResponsiveGridMetrics(viewportEl.clientWidth || window.innerWidth);
  let bounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  let initialized = false;
  let momentumTween = null;
  let wheelTween = null;
  let dragSession = null;
  let videoObserver = null;

  const applyPos = (nx, ny) => {
    pos.x = clamp(nx, bounds.minX, bounds.maxX);
    pos.y = clamp(ny, bounds.minY, bounds.maxY);
    setX(pos.x);
    setY(pos.y);
  };

  const renderCells = () => {
    videoObserver?.disconnect();
    videoObserver = null;

    const { columns, tileWidth, tileHeight, gapPx, rounded } = metrics;
    const rows = columns;
    const gridW = columns * tileWidth + (columns - 1) * gapPx;
    const gridH = rows * tileHeight + (rows - 1) * gapPx;
    const radius = (clamp(rounded, 0, 20) / 20) * (Math.min(tileWidth, tileHeight) / 2);
    const displayItems = fillAndShuffle(items, columns * rows, 0xc0ffee);

    surfaceEl.style.width = `${gridW}px`;
    surfaceEl.style.height = `${gridH}px`;
    surfaceEl.style.gridTemplateColumns = `repeat(${columns}, ${tileWidth}px)`;
    surfaceEl.style.gridAutoRows = `${tileHeight}px`;
    surfaceEl.style.gap = `${gapPx}px`;

    const indexFont = Math.max(13, Math.round(Math.min(tileWidth, tileHeight) * 0.14));
    surfaceEl.innerHTML = displayItems
      .map((item, idx) => {
        const isVideo = item.type === 'video';
        const mediaMarkup = isVideo
          ? `<video src="${item.src}" muted loop playsinline autoplay preload="metadata" disablepictureinpicture aria-label="${item.alt}"></video>
             <span class="dg-tile-badge" aria-hidden="true">VIDEO</span>`
          : `<img src="${item.src}" alt="${item.alt}" loading="lazy" decoding="async" draggable="false" />`;

        return `
          <div
            class="dg-tile ${isVideo ? 'is-video' : ''}"
            data-index="${idx}"
            role="button"
            tabindex="0"
            aria-label="${item.caption}"
            style="width:${tileWidth}px;height:${tileHeight}px;border-radius:${radius}px;background-color:${MONOCHROME_SHADES[idx % MONOCHROME_SHADES.length]};font-size:${indexFont}px;"
          >
            <span class="dg-tile-num">${String(idx + 1).padStart(2, '0')}</span>
            ${mediaMarkup}
            <span class="dg-tile-caption">${item.caption}</span>
          </div>
        `;
      })
      .join('');

    surfaceEl.querySelectorAll('.dg-tile img').forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          img.style.display = 'none';
        },
        { once: true, signal }
      );
    });

    const videos = surfaceEl.querySelectorAll('.dg-tile video');
    if (videos.length && 'IntersectionObserver' in window) {
      videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (entry.isIntersecting) {
              vid.play().catch(() => {});
            } else {
              vid.pause();
            }
          });
        },
        { root: viewportEl, rootMargin: '250px' }
      );
      videos.forEach((vid) => videoObserver.observe(vid));
    }

    surfaceEl.querySelectorAll('.dg-tile').forEach((tile) => {
      tile.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const item = displayItems[Number(tile.dataset.index)];
            if (item) onItemClick(item);
          }
        },
        { signal }
      );
    });

    surfaceEl._displayItems = displayItems;
  };

  const updateBounds = () => {
    const rect = viewportEl.getBoundingClientRect();
    const w = rect.width || viewportEl.clientWidth || 320;
    const h = rect.height || viewportEl.clientHeight || 480;
    const nextMetrics = getResponsiveGridMetrics(w);

    if (
      nextMetrics.columns !== metrics.columns ||
      nextMetrics.tileWidth !== metrics.tileWidth ||
      !surfaceEl.childElementCount
    ) {
      metrics = nextMetrics;
      renderCells();
    }

    const { columns, tileWidth, tileHeight, gapPx } = metrics;
    const gridW = columns * tileWidth + (columns - 1) * gapPx;
    const gridH = columns * tileHeight + (columns - 1) * gapPx;

    bounds = {
      maxX: gapPx,
      minX: Math.min(gapPx, w - gridW - gapPx),
      maxY: gapPx,
      minY: Math.min(gapPx, h - gridH - gapPx),
    };

    if (!initialized) {
      initialized = true;
      applyPos(bounds.maxX, bounds.maxY);
    } else {
      applyPos(pos.x, pos.y);
    }
  };

  updateBounds();
  const ro = new ResizeObserver(updateBounds);
  ro.observe(viewportEl);

  viewportEl.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      momentumTween?.kill();
      wheelTween?.kill();
      viewportEl.setPointerCapture?.(e.pointerId);
      viewportEl.classList.add('is-dragging');
      dragSession = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: pos.x,
        originY: pos.y,
        lastClientX: e.clientX,
        lastClientY: e.clientY,
        lastTime: performance.now(),
        vx: 0,
        vy: 0,
        moved: false,
        tileEl: e.target.closest('.dg-tile'),
      };
    },
    { signal }
  );

  viewportEl.addEventListener(
    'pointermove',
    (e) => {
      if (!dragSession || dragSession.pointerId !== e.pointerId) return;
      const dx = e.clientX - dragSession.startClientX;
      const dy = e.clientY - dragSession.startClientY;
      if (!dragSession.moved && Math.hypot(dx, dy) >= 5) {
        dragSession.moved = true;
      }

      const now = performance.now();
      const dt = Math.max(8, now - dragSession.lastTime);
      dragSession.vx = (e.clientX - dragSession.lastClientX) / dt;
      dragSession.vy = (e.clientY - dragSession.lastClientY) / dt;
      dragSession.lastClientX = e.clientX;
      dragSession.lastClientY = e.clientY;
      dragSession.lastTime = now;

      applyPos(dragSession.originX + dx, dragSession.originY + dy);
    },
    { signal }
  );

  const finishDrag = (e) => {
    if (!dragSession || dragSession.pointerId !== e.pointerId) return;
    const session = dragSession;
    dragSession = null;
    viewportEl.classList.remove('is-dragging');
    try {
      viewportEl.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer capture was already released.
    }

    if (!session.moved && session.tileEl) {
      const idx = Number(session.tileEl.dataset.index);
      const item = surfaceEl._displayItems?.[idx];
      if (item) onItemClick(item);
      return;
    }

    const speed = Math.hypot(session.vx, session.vy);
    if (speed > 0.05) {
      const targetX = clamp(pos.x + session.vx * 200, bounds.minX, bounds.maxX);
      const targetY = clamp(pos.y + session.vy * 200, bounds.minY, bounds.maxY);
      momentumTween = gsap.to(pos, {
        x: targetX,
        y: targetY,
        duration: 0.65,
        ease: 'power3.out',
        onUpdate: () => {
          setX(pos.x);
          setY(pos.y);
        },
      });
    }
  };

  viewportEl.addEventListener('pointerup', finishDrag, { signal });
  viewportEl.addEventListener('pointercancel', finishDrag, { signal });

  viewportEl.addEventListener(
    'wheel',
    (e) => {
      if (!getWheelEnabled()) return;
      e.preventDefault();
      momentumTween?.kill();
      wheelTween?.kill();
      const targetX = clamp(pos.x - e.deltaX, bounds.minX, bounds.maxX);
      const targetY = clamp(pos.y - e.deltaY, bounds.minY, bounds.maxY);
      wheelTween = gsap.to(pos, {
        x: targetX,
        y: targetY,
        duration: 0.3,
        ease: 'power3.out',
        onUpdate: () => {
          setX(pos.x);
          setY(pos.y);
        },
      });
    },
    { passive: false, signal }
  );

  return {
    resetView: () => {
      momentumTween?.kill();
      wheelTween?.kill();
      gsap.to(pos, {
        x: bounds.maxX,
        y: bounds.maxY,
        duration: 0.5,
        ease: 'power3.out',
        onUpdate: () => {
          setX(pos.x);
          setY(pos.y);
        },
      });
    },
    destroy: () => {
      momentumTween?.kill();
      wheelTween?.kill();
      videoObserver?.disconnect();
      ro.disconnect();
      ac.abort();
    },
  };
}

export async function render(container) {
  document.body.classList.add('is-gallery-fullscreen');
  window.__lenis?.stop();

  container.innerHTML = `
    <section class="gallery-fullscreen" aria-label="FAUNA Atelier Gallery">
      <button type="button" class="gallery-back-btn" id="gallery-back-btn" aria-label="Go back">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span>Back</span>
      </button>
      <div class="dg-viewport dg-viewport-fullscreen" id="dg-viewport" aria-label="Draggable studio archive grid">
        <div class="dg-surface"></div>
      </div>
    </section>
  `;

  const backBtn = container.querySelector('#gallery-back-btn');
  backBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
  });
  backBtn?.addEventListener('click', () => {
    const hasSameOriginReferrer =
      typeof document.referrer === 'string' && document.referrer.startsWith(window.location.origin);
    if ((window.history.state?.path || hasSameOriginReferrer) && window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/');
    }
  });

  const viewportEl = container.querySelector('#dg-viewport');
  const gridControl = mountDraggableGrid(viewportEl, FOUNDER_GALLERY_ITEMS, {
    getWheelEnabled: () => true,
    onItemClick: (item) => openImageLightbox(item.src, item.caption, item.type),
  });

  return () => {
    gridControl?.destroy();
    document.body.classList.remove('is-gallery-fullscreen');
    window.__lenis?.start();
  };
}
