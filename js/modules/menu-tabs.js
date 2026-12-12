/* ==========================================================================
   MODULE — Reserve Bar Menu Tabs (Chapter IV)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, data: {}, motion: {}, modules: {} });
  const { qs, qsa } = Caldera.core;

  function initMenuTabs() {
    const tabs = qsa('[data-menu-category]');
    const panel = qs('#menu-panel');
    const barMenu = Caldera.data.barMenu || {};

    if (!tabs.length || !panel) return;
    let hasRenderedMenu = false;

    function renderCategory(categoryKey) {
      const items = barMenu[categoryKey] || [];
      panel.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-7" data-motion-stagger>
          ${items
            .map(
              (item) => `
            <article class="menu-item bg-[#1C1713] border border-white/10 rounded-xl p-6 transition-colors hover:border-[#C58A4A]/40">
              <div class="flex items-baseline justify-between gap-3">
                <h3 class="font-display text-2xl font-medium text-[#F5F0E8] hover-editorial-title">${item.title}</h3>
                <span class="font-mono text-sm text-[#E6B77A] whitespace-nowrap">${item.price}</span>
              </div>
              <p class="mt-1 font-mono text-[0.68rem] tracking-[0.14em] uppercase text-[#A69A8B]">${item.meta}</p>
              <p class="mt-2.5 text-sm text-[#A69A8B] leading-relaxed">${item.desc}</p>
            </article>
          `
            )
            .join('')}
        </div>
      `;

      const menuGrid = qs('[data-motion-stagger]', panel);
      if (hasRenderedMenu || panel.classList.contains('is-visible')) {
        Caldera.motion.staggerChildren(menuGrid, true);
      }
      hasRenderedMenu = true;
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.menuCategory;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        Caldera.motion.syncLayoutGroup(qs('[data-layout-group="menu-tabs"]'));
        renderCategory(key);
      });
    });

    renderCategory('espresso');
  }

  Caldera.modules.initMenuTabs = initMenuTabs;
})();
