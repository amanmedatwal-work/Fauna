import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { openFollowUsModal, openPincodeModal } from './modals.js';
import { getFaunaLogoSvg, FAUNA_COLORS } from './fauna-logo.js';
import { setState } from '../store.js';
import { showToast } from './toast.js';

export function renderFooter() {
  const footerRoot = document.getElementById('footer-root');
  if (!footerRoot) return;

  footerRoot.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-col">
            <div class="footer-col-title">${getFaunaLogoSvg({ variant: 'compact', color: FAUNA_COLORS.white, height: 24 })}</div>
            <p style="font-size:14px;color:rgba(255,255,255,0.72);max-width:300px;margin-bottom:20px;">
              Strict black-and-white luxury fashion, sculptural dresses, and architectural silhouettes crafted for 2026.
            </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline-white btn-sm" id="footer-follow-btn">Follow Fauna</button>
              <button type="button" class="btn btn-outline-white btn-sm" id="footer-pincode-btn">Check COD Pincode</button>
            </div>
          </div>

          <div class="footer-col">
            <div class="footer-col-title">Shop</div>
            <div class="footer-links">
              <a href="/shop">All Pieces</a>
              <a href="/new-arrivals">New Arrivals</a>
              <a href="/best-sellers">Best Sellers</a>
              <a href="/sale">Archive Sale</a>
              <a href="/collections">Collections</a>
              <a href="/gift-cards">Gift Cards</a>
            </div>
          </div>

          <div class="footer-col">
            <div class="footer-col-title">Client Care</div>
            <div class="footer-links">
              <a href="/guides">Guides &amp; Fit</a>
              <a href="/size-guide">Size Guide</a>
              <a href="/care-guide">Care Guide</a>
              <a href="/faq">FAQ</a>
              <a href="/help">Help Center</a>
              <a href="/contact">Contact Us</a>
            </div>
          </div>

          <div class="footer-col">
            <div class="footer-col-title">Policies</div>
            <div class="footer-links">
              <a href="/cod-policy">Cash on Delivery Policy</a>
              <a href="/shipping-policy">Shipping Policy</a>
              <a href="/returns-policy">Returns & Refunds</a>
              <a href="/privacy">Privacy Policy</a>
              <a href="/terms">Terms of Service</a>
              <a href="/cookie-policy">Cookie Policy</a>
            </div>
          </div>

          <div class="footer-col">
            <div class="footer-col-title">House of Fauna</div>
            <div class="footer-links">
              <a href="/about">About Us</a>
              <a href="/materials">Materials &amp; Craft</a>
              <a href="/sustainability">Sustainability</a>
              <a href="/lookbook">Lookbook</a>
              <a href="/gallery">Atelier Gallery</a>
              <a href="/blog">Editorial Journal</a>
              <a href="/stores">Store Locator</a>
              <a href="/brand">Brand &amp; Logo System</a>
              <a href="/admin">Admin Dashboard</a>
            </div>
          </div>
        </div>

        <div class="footer-newsletter" style="padding:28px 0;border-bottom:var(--border-dark);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;">
          <div>
            <span class="micro-label" style="color:var(--mid-grey);">PRIVATE DISPATCH</span>
            <div style="font-size:16px;font-weight:600;margin-top:4px;">Get 10% Off Your First Order — Code <strong>FAUNA10</strong></div>
          </div>
          <form id="footer-newsletter-form" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
            <input type="email" id="footer-nl-email" class="input-underline" style="min-width:230px;color:var(--white);border-bottom-color:rgba(255,255,255,0.35);" placeholder="YOUR EMAIL ADDRESS" required />
            <button type="submit" class="btn btn-white btn-sm">Subscribe</button>
          </form>
        </div>

        <div class="footer-bottom">
          <div>© 2026 FAUNA. All rights reserved.</div>
          <div class="footer-socials">
            <button type="button" class="payment-pill js-follow-social">Instagram</button>
            <button type="button" class="payment-pill js-follow-social">Editorial X</button>
            <button type="button" class="payment-pill js-follow-social">YouTube Film</button>
          </div>
          <div class="footer-payments">
            <a href="/cod-policy" class="payment-pill">COD Verified</a>
            <a href="/checkout" class="payment-pill">UPI</a>
            <a href="/checkout" class="payment-pill">Cards</a>
            <a href="/checkout" class="payment-pill">Net Banking</a>
            <a href="/checkout" class="payment-pill">Wallets</a>
          </div>
        </div>

        <div class="footer-giant-brand">
          ${getFaunaLogoSvg({ variant: 'primary', color: FAUNA_COLORS.grey, height: null, className: 'footer-giant-svg' })}
        </div>
      </div>
    </footer>
  `;

  footerRoot.querySelector('#footer-follow-btn')?.addEventListener('click', openFollowUsModal);
  footerRoot.querySelectorAll('.js-follow-social').forEach((b) => b.addEventListener('click', openFollowUsModal));
  footerRoot.querySelector('#footer-pincode-btn')?.addEventListener('click', () => openPincodeModal());
  footerRoot.querySelector('#footer-newsletter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    setState({ newsletterSubscribed: true });
    showToast('Welcome to FAUNA Archive. Use code FAUNA10 at checkout.', 'success');
    e.target.reset();
  });

  // GSAP Footer column stagger & giant brand scrub
  const mm = gsap.matchMedia();
  mm.add(
    {
      normal: '(prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { reduced } = context.conditions;
      const cols = footerRoot.querySelectorAll('.footer-col');
      const giant = footerRoot.querySelector('.footer-giant-brand');

      gsap.from(cols, {
        autoAlpha: 0,
        y: reduced ? 0 : 28,
        stagger: 0.08,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footerRoot,
          start: 'top 88%',
          once: true,
        },
      });

      if (!reduced && giant) {
        gsap.fromTo(
          giant,
          { yPercent: 20, scale: 0.96, opacity: 0.55 },
          {
            yPercent: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: giant,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      }
    }
  );
}