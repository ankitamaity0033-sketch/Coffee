/* ==========================================================================
   CALDERA ROASTERS — Declarative HTML Partial Loader
   Loads modular component & section HTML fragments into [data-include] slots.
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {} });

  function renderLocalServerNotice(mainEl) {
    if (!mainEl) return;
    mainEl.innerHTML = `
      <div class="container">
        <div class="glass-panel partials-notice" role="alert">
          <p class="eyebrow">LOCAL SERVER REQUIRED FOR MODULAR HTML PARTIALS</p>
          <h1 class="section-title" style="font-size: 2rem;">Open via Local Server or Live Server</h1>
          <p class="section-lead">
            Modern browsers block <code>fetch()</code> requests across <code>file://</code> URLs for separated HTML partials (<code>components/*.html</code> &amp; <code>sections/*.html</code>). Start a local static server from the project root and open <code>http://localhost:8000</code>:
          </p>
          <code class="partials-notice__code">python -m http.server 8000</code>
        </div>
      </div>
    `;
  }

  async function loadAllPartials() {
    const slots = Caldera.core.qsa('[data-include]');
    if (!slots.length) return true;

    try {
      const payloads = await Promise.all(
        slots.map(async (slot) => {
          const url = slot.getAttribute('data-include');
          const res = await fetch(url);
          if (!res.ok) {
            throw new Error(`Failed to load partial "${url}" (${res.status})`);
          }
          return { slot, html: await res.text() };
        })
      );

      payloads.forEach(({ slot, html }) => {
        const tpl = document.createElement('template');
        tpl.innerHTML = html;
        slot.replaceWith(tpl.content);
      });

      return true;
    } catch (err) {
      console.error('[Caldera Partials]', err);
      renderLocalServerNotice(Caldera.core.qs('#main-content'));
      return false;
    }
  }

  Caldera.core.loadAllPartials = loadAllPartials;
})();
