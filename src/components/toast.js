import gsap from 'gsap';
import { icons } from './icons.js';

export function showToast(message, type = 'info', duration = 3000) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = `toast ${type === 'error' ? 'is-error' : type === 'success' ? 'is-success' : ''}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <span>${message}</span>
    <button type="button" aria-label="Dismiss notification" style="opacity:0.75">${icons.close}</button>
  `;

  root.appendChild(el);

  let removed = false;
  const dismiss = () => {
    if (removed) return;
    removed = true;
    if (reduced) {
      el.remove();
      return;
    }
    gsap.to(el, {
      x: 40,
      autoAlpha: 0,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => el.remove(),
    });
  };

  if (reduced) {
    gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
    if (duration > 0) setTimeout(dismiss, duration);
  } else {
    const tl = gsap.timeline();
    tl.fromTo(el, { x: 48, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, ease: 'power3.out' });
    if (duration > 0) {
      tl.to(el, {
        x: 48,
        autoAlpha: 0,
        duration: 0.28,
        ease: 'power2.in',
        delay: duration / 1000,
        onComplete: () => {
          if (!removed) {
            removed = true;
            el.remove();
          }
        },
      });
    }
  }

  el.querySelector('button').addEventListener('click', dismiss);
}
