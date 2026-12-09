/* ============================================================
   December 2026 tyre specials promo — sidebar injector
   Loaded via <script src="js/promo-bn.js" defer> on main root
   pages together with css/promo-bn.css. Assumes root-page depth
   (same-folder paths), like every page it is tagged on.

   Behaviour:
   - Pop-up disabled and removed at request — the sidebar is
     the only campaign surface.
   - Sidebar tab on the right edge, hover/tap expands the card;
     ✕ hides it for 7 days (localStorage tgw_bn_sidebar_until).
     Hidden below 1100 px by the stylesheet.
   - CTA clicks fire a GA event when gtag is present.
   - Auto-retires after 31 Dec 2026 23:59 SAST — the script
     exits and injects nothing. Removing the two tags per page
     is only final cleanup.
   ============================================================ */
(function () {
  'use strict';

  /* ---- kill switch: 1 Jan 2027 00:00 SAST ---- */
  if (Date.now() > Date.parse('2026-12-31T22:00:00Z')) return;
  if (document.getElementById('bnSide')) return; /* idempotent */

  var SIDE_KEY = 'tgw_bn_sidebar_until';

  /* ---- fonts: some tagged pages (products, LSW) load no Google Fonts ---- */
  if (!document.querySelector('link[href*="fonts.googleapis"]')) {
    var fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,700;0,800;0,900;1,900&family=Inter:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(fonts);
  }

  /* ---- storage helpers (private-mode safe) ---- */
  function lget(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  /* ---- GA: one event per specials-CTA click, when gtag exists ---- */
  function track(placement) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'bn_specials_click', { placement: placement });
    }
  }

  /* ============================ MARKUP ============================ */
  var SIDE_HTML = [
    '<div class="bn-side" id="bnSide" role="complementary" aria-label="December specials promotion">',
    '  <aside class="bn-side__card">',
    '    <button class="bn-side__close" data-sideclose aria-label="Hide December specials sidebar">\u2715</button>',
    '    <h3>DECEMBER <em>SPECIALS</em></h3>',
    '    <span class="bn-side__pill">TYRE SPECIALS ON NOW</span>',
    '    <ul class="bn-side__list">',
    '      <li><b>SUPREME TFC</b><small>(GOODYEAR)</small><p>12.4-24 \u2192 20.8-38</p></li>',
    '      <li><b>OPTITRAC</b><small>(GOODYEAR)</small><p>280/70R18 \u2192 480/80R46</p></li>',
    '    </ul>',
    '    <a class="bn-side__cta" href="specials.html" data-bntrack="sidebar">ENQUIRE&nbsp;TODAY</a>',
    '    <p class="bn-side__fine">40+ models on special</p>',
    '  </aside>',
    '  <button class="bn-side__tab" id="bnSideTab" aria-expanded="false">DECEMBER&nbsp;SPECIALS</button>',
    '</div>'
  ].join('\n');

  /* ============================ INIT ============================ */
  /* GA wiring */
  document.body.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-bntrack]') : null;
    if (a) track(a.getAttribute('data-bntrack'));
  });

  /* sidebar (unless dismissed for 7 days) */
  var until = parseInt(lget(SIDE_KEY) || '0', 10);
  if (!(until > Date.now())) {
    document.body.insertAdjacentHTML('beforeend', SIDE_HTML);
    var side = document.getElementById('bnSide');
    var tab = document.getElementById('bnSideTab');
    tab.addEventListener('click', function () {
      var on = side.classList.toggle('bn-force');
      tab.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    side.querySelector('[data-sideclose]').addEventListener('click', function (e) {
      e.stopPropagation();
      lset(SIDE_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
      side.classList.remove('bn-force');
      side.hidden = true;
    });
  }
})();
