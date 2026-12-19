import { getState, setState } from '../store.js';
import { icons } from './icons.js';
import { showToast } from './toast.js';

export function initCookieBanner() {
  const root = document.getElementById('cookie-root');
  if (!root) return;
  if (getState().cookiePreferences) {
    root.innerHTML = '';
    return;
  }

  root.innerHTML = `
    <div class="cookie-banner" role="dialog" aria-label="Cookie preferences">
      <div class="micro-label" style="margin-bottom:6px;">FAUNA Cookie Preferences</div>
      <p class="muted" style="font-size:12px;margin-bottom:14px;">
        We use local storage for cart persistence, wishlist sync, and personalized COD availability checks.
      </p>
      <div id="cookie-prefs-detail" hidden style="margin-bottom:12px;font-size:12px;display:flex;flex-direction:column;gap:6px;">
        <label><input type="checkbox" checked disabled /> Essential Cart & Auth Storage</label>
        <label><input type="checkbox" id="ck-analytics" checked /> Atelier Analytics</label>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-black btn-sm" id="ck-accept">Accept All</button>
        <button type="button" class="btn btn-outline btn-sm" id="ck-manage">Preferences</button>
        <a href="/cookie-policy" class="btn btn-ghost btn-sm" style="color:var(--black);">Policy</a>
      </div>
    </div>
  `;

  root.querySelector('#ck-manage')?.addEventListener('click', () => {
    const d = root.querySelector('#cookie-prefs-detail');
    d.hidden = !d.hidden;
  });

  root.querySelector('#ck-accept')?.addEventListener('click', () => {
    const analytics = root.querySelector('#ck-analytics')?.checked ?? true;
    setState({ cookiePreferences: { essential: true, analytics } });
    root.innerHTML = '';
    showToast('Cookie preferences saved.', 'info');
  });
}

export function initChatWidget() {
  const root = document.getElementById('chat-widget-root');
  if (!root) return;

  const messages = [
    { from: 'bot', text: 'Welcome to FAUNA Concierge. Ask about sizing, Cash on Delivery, shipping, or returns.' },
  ];

  let open = false;

  const replyFor = (q) => {
    const t = q.toLowerCase();
    if (t.includes('cod') || t.includes('cash')) {
      return 'Cash on Delivery is available on orders Rs 299–5,000 across serviceable pincodes. Paying online via UPI/Card waives the COD fee and saves Rs 40!';
    }
    if (t.includes('ship') || t.includes('deliver')) {
      return 'Express delivery takes 2–3 days in metros and 3–5 days elsewhere. Free shipping above Rs 2,500.';
    }
    if (t.includes('return') || t.includes('refund')) {
      return 'We offer 14-day easy returns. COD refunds are remitted directly to your UPI ID or bank within 48 hours.';
    }
    if (t.includes('size') || t.includes('fit')) {
      return 'Our tailoring has an architectural boxy cut. Visit /size-guide or choose your standard size.';
    }
    if (t.includes('tie') || t.includes('hero')) {
      return 'The Nocturne Cobalt & Sequin Tie is in stock under Accessories (/product/nocturne-sequin-tie).';
    }
    return 'Thank you for your note. You can track orders at /track-order, check pincodes on any product page, or visit /help.';
  };

  const render = () => {
    root.innerHTML = `
      ${open
        ? `<div class="chat-panel" role="dialog" aria-label="Atelier Support Chat">
              <div style="background:var(--white);color:var(--black);border-bottom:var(--border-light);padding:14px 16px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div class="micro-label">FAUNA Concierge</div>
                  <div class="muted" style="font-size:11px;">Simulated Instant FAQ Bot</div>
                </div>
                <button type="button" id="chat-close" style="color:var(--black);" aria-label="Close chat">${icons.close}</button>
              </div>
              <div id="chat-scroll" style="flex:1;padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;background:var(--off-white);">
                ${messages
          .map(
            (m) => `
                  <div style="align-self:${m.from === 'user' ? 'flex-end' : 'flex-start'};max-width:82%;padding:10px 12px;border-radius:12px;font-size:13px;background:${m.from === 'user' ? 'var(--black)' : 'var(--white)'};color:${m.from === 'user' ? 'var(--white)' : 'var(--black)'};border:var(--border-light);">
                    ${m.text}
                  </div>
                `
          )
          .join('')}
              </div>
              <div style="padding:8px 12px;border-top:var(--border-light);display:flex;gap:6px;flex-wrap:wrap;background:#fff;">
                <button type="button" class="chip js-quick-q">COD rules?</button>
                <button type="button" class="chip js-quick-q">Shipping ETA?</button>
                <button type="button" class="chip js-quick-q">Size guide?</button>
              </div>
              <form id="chat-form" style="display:flex;gap:8px;padding:10px;border-top:var(--border-light);background:#fff;">
                <input id="chat-input" class="input" placeholder="Ask a question..." style="min-height:38px;" required />
                <button type="submit" class="btn btn-black btn-sm">Send</button>
              </form>
            </div>`
        : ''
      }
      <button type="button" class="chat-fab" id="chat-fab" aria-label="Open Atelier Support Chat">
        ${open ? icons.close : icons.chat}
      </button>
    `;

    root.querySelector('#chat-fab').addEventListener('click', () => {
      open = !open;
      render();
    });
    root.querySelector('#chat-close')?.addEventListener('click', () => {
      open = false;
      render();
    });
    root.querySelectorAll('.js-quick-q').forEach((b) =>
      b.addEventListener('click', () => {
        const q = b.textContent;
        messages.push({ from: 'user', text: q }, { from: 'bot', text: replyFor(q) });
        render();
      })
    );
    root.querySelector('#chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = root.querySelector('#chat-input');
      const q = input.value.trim();
      if (!q) return;
      messages.push({ from: 'user', text: q }, { from: 'bot', text: replyFor(q) });
      render();
    });
    const sc = root.querySelector('#chat-scroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
  };

  render();
}