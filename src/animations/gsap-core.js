import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function isReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Wraps each word of an element in an overflow-hidden mask span for line-by-line GSAP reveal.
 */
export function splitWordsForMask(el) {
  if (!el || el.dataset.splitDone) return el?.querySelectorAll('.gsap-word-inner') || [];
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const outer = document.createElement('span');
          outer.style.display = 'inline-block';
          outer.style.overflow = 'hidden';
          outer.style.verticalAlign = 'bottom';
          const inner = document.createElement('span');
          inner.className = 'gsap-word-inner';
          inner.style.display = 'inline-block';
          inner.textContent = part;
          outer.appendChild(inner);
          frag.appendChild(outer);
        }
      });
      node.replaceWith(frag);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      Array.from(node.childNodes).forEach(walk);
    }
  };
  walk(el);
  el.dataset.splitDone = '1';
  return el.querySelectorAll('.gsap-word-inner');
}

export function animateHeartBounce(btn) {
  if (!btn || isReducedMotion()) return;
  gsap.killTweensOf(btn);
  gsap.fromTo(
    btn,
    { scale: 1 },
    {
      keyframes: [
        { scale: 1.32, duration: 0.14, ease: 'power2.out' },
        { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.4)' },
      ],
    }
  );
}

export function bindProductCardGSAP(rootEl) {
  if (!rootEl) return;
  const reduced = isReducedMotion();
  const cards = Array.from(rootEl.querySelectorAll('.product-card'));
  if (!cards.length) return;

  // Initial state for Add to Cart bar + hover tween
  cards.forEach((card) => {
    const bar = card.querySelector('.product-card-quick-add');
    const img1 = card.querySelector('.img-primary');
    const img2 = card.querySelector('.img-secondary');
    if (bar && window.matchMedia('(hover: hover)').matches) {
      gsap.set(bar, { yPercent: 115, autoAlpha: 0 });
      card.addEventListener('mouseenter', () => {
        if (reduced) gsap.set(bar, { yPercent: 0, autoAlpha: 1 });
        else gsap.to(bar, { yPercent: 0, autoAlpha: 1, duration: 0.32, ease: 'power3.out', overwrite: 'auto' });
        if (img2 && !reduced) gsap.to(img2, { autoAlpha: 1, scale: 1.04, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
        if (img1 && !reduced) gsap.to(img1, { scale: 1.04, duration: 0.55, ease: 'power2.out', overwrite: 'auto' });
      });
      card.addEventListener('mouseleave', () => {
        if (reduced) gsap.set(bar, { yPercent: 115, autoAlpha: 0 });
        else gsap.to(bar, { yPercent: 115, autoAlpha: 0, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
        if (img2 && !reduced) gsap.to(img2, { autoAlpha: 0, scale: 1, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
        if (img1 && !reduced) gsap.to(img1, { scale: 1, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
      });
    }
  });

  // Batch reveal on scroll
  gsap.set(cards, { opacity: 0, y: reduced ? 0 : 40, scale: reduced ? 1 : 0.98 });
  ScrollTrigger.batch(cards, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        scale: 1,
        stagger: 0.08,
        duration: reduced ? 0.25 : 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
  });
}

export function animateCountUp(el, targetVal, { prefix = '', suffix = '', decimals = 0, duration = 0.7 } = {}) {
  if (!el) return;
  if (isReducedMotion()) {
    el.textContent = `${prefix}${decimals ? Number(targetVal).toFixed(decimals) : Math.round(targetVal).toLocaleString('en-IN')}${suffix}`;
    return;
  }
  const obj = { val: 0 };
  gsap.to(obj, {
    val: Number(targetVal) || 0,
    duration,
    ease: 'power2.out',
    onUpdate: () => {
      const formatted = decimals
        ? obj.val.toFixed(decimals)
        : Math.round(obj.val).toLocaleString('en-IN');
      el.textContent = `${prefix}${formatted}${suffix}`;
    },
  });
}
