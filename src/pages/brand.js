import { getFaunaLogoSvg, getFaunaTileSvg, FAUNA_COLORS } from '../components/fauna-logo.js';

export async function render(container) {
  const deliverables = [
    {
      key: 'primary',
      title: '01 / Primary Wordmark',
      meta: 'Min height: 24px • ViewBox 454×100 • Custom 0.20em optical tracking',
      desc: 'Used across hero overlays, primary headers, editorial spreads, and billboards. Features our signature diagonal razor cut in the "F" and dual notched "A" crossbars.',
      h: 36,
    },
    {
      key: 'monogram',
      title: '02 / Monogram / Icon',
      meta: 'Min size: 16px • ViewBox 100×100 • 1:1 square footprint',
      desc: 'Architectural solid "F" distilled for favicons, mobile app tiles, garment buttons, and social avatars with guaranteed legibility from 16px to 512px.',
      h: 48,
    },
    {
      key: 'stacked',
      title: '03 / Stacked Version',
      meta: 'ViewBox 220×144 • Icon centered over wordmark',
      desc: 'Balanced vertical lockup engineered for matte shopping bags, heavy cotton swing tags, rigid presentation boxes, and collection hero medallions.',
      h: 68,
    },
    {
      key: 'compact',
      title: '04 / Compact Lockup',
      meta: 'Min height: 24px • ViewBox 460×100 • Monogram + rule + wordmark',
      desc: 'Space-efficient horizontal pairing deployed inside the scrolled navbar bar, tax invoices, packaging seals, and client dispatch emails.',
      h: 34,
    },
  ];

  container.innerHTML = `
    <div class="page-top-pad section">
      <div class="container">
        <div class="section-header" style="align-items:flex-end;">
          <div>
            <span class="micro-label muted">BRAND IDENTITY GUIDELINES • 2026</span>
            <h1 class="display-xl" style="margin-top:8px;">FAUNA Logo System</h1>
            <p class="muted" style="max-width:600px;margin-top:12px;">
              A pure black-and-white vector identity built from custom outlined paths—expressing untamed natural precision through subtle diagonal cuts without gradients, shadows, or literal animal tropes.
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="/brand/fauna-wordmark-black.svg" download class="btn btn-black btn-sm">Download Wordmark SVG</a>
            <a href="/brand/fauna-monogram-black.svg" download class="btn btn-outline btn-sm">Download Monogram SVG</a>
          </div>
        </div>

        <!-- DELIVERABLES & 3 COLOURWAYS MATRIX -->
        <section style="margin-top:48px;">
          <div class="micro-label muted" style="margin-bottom:18px;">FOUR DELIVERABLES × THREE COLOURWAYS (#000000 / #FFFFFF / #8A8A8A)</div>
          <div style="display:grid;gap:24px;">
            ${deliverables
              .map(
                (d) => `
              <div class="card-box" style="padding:28px;">
                <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
                  <div>
                    <div class="micro-label muted">${d.meta}</div>
                    <h2 style="font-size:20px;font-weight:700;margin-top:4px;">${d.title}</h2>
                  </div>
                  <p class="muted" style="max-width:460px;font-size:13px;">${d.desc}</p>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:14px;">
                  <div style="background:#FFFFFF;border:1px solid #E5E5E5;border-radius:14px;padding:clamp(18px,4vw,34px) 16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-width:0;overflow:hidden;">
                    ${getFaunaLogoSvg({ variant: d.key, color: FAUNA_COLORS.black, height: d.h })}
                    <span class="micro-label muted" style="font-size:10px;text-align:center;">#000000 ON #FFFFFF</span>
                  </div>
                  <div style="background:#000000;border:1px solid #1C1C1C;border-radius:14px;padding:clamp(18px,4vw,34px) 16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-width:0;overflow:hidden;">
                    ${getFaunaLogoSvg({ variant: d.key, color: FAUNA_COLORS.white, height: d.h })}
                    <span class="micro-label" style="font-size:10px;color:#8A8A8A;text-align:center;">#FFFFFF ON #000000</span>
                  </div>
                  <div style="background:#F7F7F7;border:1px solid #E5E5E5;border-radius:14px;padding:clamp(18px,4vw,34px) 16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-width:0;overflow:hidden;">
                    ${getFaunaLogoSvg({ variant: d.key, color: FAUNA_COLORS.grey, height: d.h })}
                    <span class="micro-label muted" style="font-size:10px;text-align:center;">#8A8A8A WATERMARK / FOOTER</span>
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <!-- CLEAR SPACE & MINIMUM SIZE SPECIFICATION -->
        <section style="margin-top:56px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:24px;">
            <div class="card-box" style="padding:clamp(16px,4vw,28px);">
              <span class="micro-label muted">PROTECTION RULE</span>
              <h2 class="display-md" style="margin:6px 0 12px;">Clear Space = Height of "F"</h2>
              <p class="muted" style="font-size:13px;margin-bottom:22px;">
                Maintain an unobstructed margin equal to <strong>1×</strong> (the cap height of the letter "F") on all four sides.
              </p>
              <div style="background:#F7F7F7;border:1px dashed #BDBDBD;border-radius:14px;padding:clamp(14px,4vw,36px);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;">
                <div style="border:1px dashed #000;padding:24px 20px;position:relative;background:#fff;max-width:100%;">
                  <span style="position:absolute;top:6px;left:50%;transform:translateX(-50%);font-size:10px;font-weight:700;letter-spacing:0.12em;">1× (F)</span>
                  <span style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font-size:10px;font-weight:700;letter-spacing:0.12em;">1× (F)</span>
                  <span style="position:absolute;left:6px;top:50%;transform:translateY(-50%);font-size:10px;font-weight:700;">1×</span>
                  <span style="position:absolute;right:6px;top:50%;transform:translateY(-50%);font-size:10px;font-weight:700;">1×</span>
                  ${getFaunaLogoSvg({ variant: 'primary', color: FAUNA_COLORS.black, height: 28 })}
                </div>
              </div>
            </div>

            <div class="card-box" style="padding:clamp(16px,4vw,28px);">
              <span class="micro-label muted">LEGIBILITY FLOORS</span>
              <h2 class="display-md" style="margin:6px 0 12px;">Minimum Digital Sizes</h2>
              <p class="muted" style="font-size:13px;margin-bottom:22px;">
                Pure outlined SVG geometry holds crisp edges for one-colour stamping, embossing, and micro UI placements.
              </p>
              <div style="display:flex;flex-direction:column;gap:18px;">
                <div style="padding:14px;border:1px solid #E5E5E5;border-radius:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                  <div>
                    <div style="font-weight:700;font-size:13px;">Wordmark Minimum</div>
                    <div class="muted" style="font-size:12px;">24px height on screen</div>
                  </div>
                  ${getFaunaLogoSvg({ variant: 'primary', color: FAUNA_COLORS.black, height: 24 })}
                </div>
                <div style="padding:14px;border:1px solid #E5E5E5;border-radius:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                  <div>
                    <div style="font-weight:700;font-size:13px;">Compact Lockup Minimum</div>
                    <div class="muted" style="font-size:12px;">24px height on scroll &amp; invoice</div>
                  </div>
                  ${getFaunaLogoSvg({ variant: 'compact', color: FAUNA_COLORS.black, height: 24 })}
                </div>
                <div style="padding:14px;border:1px solid #E5E5E5;border-radius:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                  <div>
                    <div style="font-weight:700;font-size:13px;">Monogram Minimum</div>
                    <div class="muted" style="font-size:12px;">16px × 16px favicon clarity</div>
                  </div>
                  ${getFaunaLogoSvg({ variant: 'monogram', color: FAUNA_COLORS.black, height: 16 })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- MOCKUP 1: WORDMARK ON BLACK & WHITE -->
        <section style="margin-top:64px;">
          <span class="micro-label muted">MOCKUP 01</span>
          <h2 class="display-lg" style="margin:6px 0 22px;">Wordmark Contrast Plates</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:20px;">
            <div style="background:#000000;color:#FFFFFF;border-radius:20px;padding:clamp(32px,6vw,72px) 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;min-width:0;overflow:hidden;">
              ${getFaunaLogoSvg({ variant: 'primary', color: '#FFFFFF', height: 48 })}
              <span style="font-size:11px;letter-spacing:0.22em;color:#8A8A8A;text-align:center;">NOCTURNAL SURFACE (#000000)</span>
            </div>
            <div style="background:#FFFFFF;color:#000000;border:1px solid #E5E5E5;border-radius:20px;padding:clamp(32px,6vw,72px) 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;min-width:0;overflow:hidden;">
              ${getFaunaLogoSvg({ variant: 'primary', color: '#000000', height: 48 })}
              <span style="font-size:11px;letter-spacing:0.22em;color:#8A8A8A;text-align:center;">GALLERY SURFACE (#FFFFFF)</span>
            </div>
          </div>
        </section>

        <!-- MOCKUP 2: FAVICON & APP ICON TILES -->
        <section style="margin-top:64px;">
          <span class="micro-label muted">MOCKUP 02</span>
          <h2 class="display-lg" style="margin:6px 0 22px;">Favicon &amp; App Icon Tiles</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:20px;">
            <div class="card-box" style="padding:clamp(16px,4vw,32px);display:flex;flex-direction:column;justify-content:space-between;gap:24px;overflow:hidden;">
              <div class="micro-label muted">16PX &amp; 32PX TAB FAVICON (LETTER "F" ONLY — NO BOX / TRANSPARENT)</div>
              <div style="background:#141414;border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px;border:1px solid #2A2A2A;overflow-x:auto;">
                <div style="display:flex;gap:6px;flex-shrink:0;"><span style="width:9px;height:9px;border-radius:50%;background:#3A3A3A;"></span><span style="width:9px;height:9px;border-radius:50%;background:#3A3A3A;"></span><span style="width:9px;height:9px;border-radius:50%;background:#3A3A3A;"></span></div>
                <div style="background:#202124;color:#fff;border:1px solid rgba(255,255,255,0.12);border-radius:8px;padding:6px 14px;display:inline-flex;align-items:center;gap:8px;font-size:12px;white-space:nowrap;">
                  <img src="/favicon-16x16.png" width="16" height="16" alt="FAUNA Dark Tab Favicon" style="display:block;" />
                  <span>FAUNA — Monochrome Luxury</span>
                </div>
              </div>
              <div style="background:#EDEDED;border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px;overflow-x:auto;">
                <div style="display:flex;gap:6px;flex-shrink:0;"><span style="width:9px;height:9px;border-radius:50%;background:#CFCFCF;"></span><span style="width:9px;height:9px;border-radius:50%;background:#CFCFCF;"></span><span style="width:9px;height:9px;border-radius:50%;background:#CFCFCF;"></span></div>
                <div style="background:#fff;color:#000;border:1px solid #DCDCDC;border-radius:8px;padding:6px 14px;display:inline-flex;align-items:center;gap:8px;font-size:12px;white-space:nowrap;">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 2H14L13 4H5V7H12L11 9H5V14H3Z" fill="#000000"/></svg>
                  <span>Shop | FAUNA</span>
                </div>
              </div>
            </div>

            <div class="card-box" style="padding:32px;display:flex;align-items:center;justify-content:space-around;gap:24px;flex-wrap:wrap;background:#F7F7F7;">
              <div style="text-align:center;">
                <img src="/apple-touch-icon.png" width="112" height="112" alt="Apple Touch Icon 180px" style="border-radius:20px;" />
                <div class="micro-label muted" style="margin-top:12px;">APPLE TOUCH (180PX)</div>
              </div>
              <div style="text-align:center;">
                <img src="/icon-512.png" width="112" height="112" alt="PWA App Icon 512px" style="border-radius:20px;" />
                <div class="micro-label muted" style="margin-top:12px;">PWA ICON (192/512PX)</div>
              </div>
            </div>
          </div>
        </section>

        <!-- MOCKUP 3: NAVBAR BOTH STATES -->
        <section style="margin-top:64px;">
          <span class="micro-label muted">MOCKUP 03</span>
          <h2 class="display-lg" style="margin:6px 0 22px;">Adaptive Navbar States</h2>
          <div style="display:grid;gap:18px;">
            <div style="background:linear-gradient(120deg,#050505 0%,#181818 100%);color:#FFFFFF;border-radius:16px;padding:20px 28px;border:1px solid #262626;overflow-x:auto;">
              <div class="micro-label" style="color:#8A8A8A;margin-bottom:14px;">STATE A — TRANSPARENT OVER HERO (WHITE PRIMARY WORDMARK)</div>
              <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;padding:12px 0;border-top:1px solid rgba(255,255,255,0.12);border-bottom:1px solid rgba(255,255,255,0.12);">
                <div style="display:flex;gap:18px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;"><span>SHOP</span><span>NEW ARRIVALS</span><span>LOOKBOOK</span></div>
                ${getFaunaLogoSvg({ variant: 'primary', color: '#FFFFFF', height: 24 })}
                <div style="text-align:right;font-size:11px;letter-spacing:0.14em;opacity:0.8;">SEARCH · ACCOUNT · BAG (1)</div>
              </div>
            </div>

            <div style="background:#FFFFFF;color:#000000;border-radius:16px;padding:20px 28px;border:1px solid #E5E5E5;overflow-x:auto;">
              <div class="micro-label muted" style="margin-bottom:14px;">STATE B — SOLID ON SCROLL (BLACK COMPACT LOCKUP)</div>
              <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;padding:12px 0;border-top:1px solid #E5E5E5;border-bottom:1px solid #E5E5E5;">
                <div style="display:flex;gap:18px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;"><span>SHOP</span><span>NEW ARRIVALS</span><span>LOOKBOOK</span></div>
                ${getFaunaLogoSvg({ variant: 'compact', color: '#000000', height: 24 })}
                <div style="text-align:right;font-size:11px;letter-spacing:0.14em;">SEARCH · ACCOUNT · BAG (1)</div>
              </div>
            </div>
          </div>
        </section>

        <!-- MOCKUP 4: SHOPPING BAG, PAPER HANG-TAG, RIGID BOX & INVOICE HEADER -->
        <section style="margin-top:64px;">
          <span class="micro-label muted">MOCKUP 04</span>
          <h2 class="display-lg" style="margin:6px 0 22px;">Luxury Packaging, Hang-Tag &amp; Invoice</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:24px;">
            <!-- Matte Black Shopping Bag -->
            <div class="card-box" style="padding:clamp(16px,4vw,32px);background:#F7F7F7;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;overflow:hidden;">
              <div style="position:relative;width:min(190px,100%);margin-top:26px;">
                <div style="width:94px;height:42px;border:3px solid #1C1C1C;border-bottom:none;border-radius:50% 50% 0 0;margin:0 auto -4px;"></div>
                <div style="background:#0A0A0A;height:220px;border-radius:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;border-top:12px solid #1C1C1C;">
                  ${getFaunaLogoSvg({ variant: 'stacked', color: '#FFFFFF', height: 72 })}
                </div>
              </div>
              <div class="micro-label muted" style="margin-top:18px;text-align:center;">MATTE BLACK BOUTIQUE BAG</div>
            </div>

            <!-- Heavy Cotton Paper Hang-Tag -->
            <div class="card-box" style="padding:clamp(16px,4vw,32px);background:#0A0A0A;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;">
              <div style="width:2px;height:28px;background:#8A8A8A;"></div>
              <div style="width:min(156px,100%);height:230px;background:#FFFFFF;color:#000000;border-radius:6px;padding:22px 16px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;">
                <div style="width:12px;height:12px;border-radius:50%;border:2px solid #000000;background:#0A0A0A;"></div>
                ${getFaunaLogoSvg({ variant: 'stacked', color: '#000000', height: 68 })}
                <div style="width:100%;border-top:1px solid #E5E5E5;padding-top:10px;display:flex;justify-content:space-between;font-size:9px;letter-spacing:0.14em;color:#8A8A8A;">
                  <span>AW26 ARCHIVE</span>
                  <span>PURE SILK</span>
                </div>
              </div>
              <div class="micro-label" style="color:#8A8A8A;margin-top:18px;text-align:center;">COTTON SWING TAG (BLACK ON WHITE)</div>
            </div>

            <!-- Compact Invoice & Presentation Box -->
            <div class="card-box" style="padding:clamp(16px,4vw,28px);display:flex;flex-direction:column;justify-content:space-between;gap:18px;overflow:hidden;">
              <div>
                <div class="micro-label muted" style="margin-bottom:10px;">RIGID PRESENTATION BOX</div>
                <div style="background:#FFFFFF;border:2px solid #000000;border-radius:6px;padding:30px 18px;display:flex;align-items:center;justify-content:center;">
                  ${getFaunaLogoSvg({ variant: 'stacked', color: '#000000', height: 54 })}
                </div>
              </div>
              <div>
                <div class="micro-label muted" style="margin-bottom:10px;">DISPATCH EMAIL &amp; INVOICE HEADER</div>
                <div style="background:#FFFFFF;border:1px solid #E5E5E5;border-radius:6px;padding:16px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding-bottom:10px;border-bottom:1px solid #000;">
                    ${getFaunaLogoSvg({ variant: 'compact', color: '#000000', height: 24 })}
                    <span style="font-size:10px;letter-spacing:0.14em;color:#8A8A8A;">INVOICE #FN-8412</span>
                  </div>
                  <div style="font-size:11px;color:#8A8A8A;margin-top:10px;">Verified Doorstep Dispatch · Mumbai Flagship</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}