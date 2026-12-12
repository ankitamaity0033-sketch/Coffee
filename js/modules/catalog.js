/* ==========================================================================
   MODULE — Micro-Lots Storefront, Filtering, Sorting & Dossier Modal (Chapter II)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, data: {}, motion: {}, modules: {} });
  const { qs, qsa, formatCurrency, calcLotPrice } = Caldera.core;

  function initCatalog() {
    const grid = qs('#lots-grid');
    const filterBtns = qsa('[data-roast-filter]');
    const sortSelect = qs('#lot-sort');
    const modal = qs('#dossier-modal');
    const modalContent = qs('#dossier-content');
    const lots = Caldera.data.microLots || [];

    if (!grid || !lots.length) return;

    let currentFilter = 'all';
    let currentSort = 'featured';
    let hasInitialRendered = false;
    const cardSelections = {};

    lots.forEach((lot) => {
      cardSelections[lot.id] = { size: '250g', grind: 'Whole Bean' };
    });

    function syncCardSelection(lotId) {
      const lot = lots.find((item) => item.id === lotId);
      const card = qs(`.lot-card[data-lot-id="${lotId}"]`, grid);
      if (!lot || !card) return;
      const sel = cardSelections[lotId];

      qsa('[data-lot-size]', card).forEach((pill) => {
        const [, size] = pill.dataset.lotSize.split(':');
        const active = size === sel.size;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-pressed', String(active));
      });

      const grindEl = qs(`[data-lot-grind="${lotId}"]`, card);
      if (grindEl) grindEl.value = sel.grind;

      const priceEl = qs('.lot-card__price', card);
      if (priceEl) priceEl.textContent = formatCurrency(calcLotPrice(lot.basePrice, sel.size));
    }

    function openDossier(lotId, opener) {
      const lot = lots.find((item) => item.id === lotId);
      if (!lot || !modal || !modalContent) return;

      const sel = cardSelections[lot.id];
      const price = calcLotPrice(lot.basePrice, sel.size);

      modalContent.innerHTML = `
        <div class="dossier-media">
          <img src="${lot.image}" alt="${lot.alt}" width="900" height="1200" />
        </div>
        <div class="dossier-body">
          <div>
            <p class="eyebrow">${lot.origin} · ${lot.elevation}M</p>
            <h2 class="section-title dossier-title" id="dossier-title">${lot.name}</h2>
            <p class="mt-1 text-sm font-medium text-[#C58A4A]">${lot.notes}</p>
          </div>

          <div class="dossier-specs">
            <div class="dossier-spec"><span>PROCESS</span><strong>${lot.process}</strong></div>
            <div class="dossier-spec"><span>ROAST PROFILE</span><strong>${lot.roastLabel}</strong></div>
            <div class="dossier-spec"><span>PRODUCER</span><strong>${lot.producer}</strong></div>
            <div class="dossier-spec"><span>HARVEST LOT</span><strong>${lot.harvest}</strong></div>
          </div>

          <p class="dossier-story">${lot.story}</p>

          <div class="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
            <div class="flex gap-1.5" role="group" aria-label="Bag size">
              ${['250g', '500g', '1kg']
                .map(
                  (sz) =>
                    `<button type="button" class="option-pill ${sel.size === sz ? 'is-active' : ''}" aria-pressed="${sel.size === sz}" data-modal-size="${sz}">${sz}</button>`
                )
                .join('')}
            </div>
            <select class="grind-select min-h-[34px] px-2 text-xs" id="modal-grind-select" aria-label="Select grind">
              ${['Whole Bean', 'Pour-Over', 'Espresso', 'AeroPress']
                .map((g) => `<option value="${g}" ${sel.grind === g ? 'selected' : ''}>${g}</option>`)
                .join('')}
            </select>
          </div>

          <div class="mt-auto pt-4 flex items-center justify-between gap-3">
            <strong class="font-display text-2xl font-semibold text-[#F5F0E8]" id="modal-lot-price">${formatCurrency(price)}</strong>
            <button type="button" class="btn btn--primary" id="modal-add-btn">Add to Reserve Bag</button>
          </div>
        </div>
      `;

      qsa('[data-modal-size]', modalContent).forEach((btn) => {
        btn.addEventListener('click', () => {
          sel.size = btn.dataset.modalSize;
          qsa('[data-modal-size]', modalContent).forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          const priceNode = qs('#modal-lot-price', modalContent);
          if (priceNode) priceNode.textContent = formatCurrency(calcLotPrice(lot.basePrice, sel.size));
          syncCardSelection(lot.id);
        });
      });

      const modalGrind = qs('#modal-grind-select', modalContent);
      if (modalGrind) {
        modalGrind.addEventListener('change', () => {
          sel.grind = modalGrind.value;
          syncCardSelection(lot.id);
        });
      }

      const modalAdd = qs('#modal-add-btn', modalContent);
      if (modalAdd) {
        modalAdd.addEventListener('click', () => {
          Caldera.modules.cart.addToBag(lot.id, sel.size, sel.grind);
          Caldera.modules.dialogs.closeActiveDialog();
        });
      }

      Caldera.modules.dialogs.openDialog(modal, opener);
    }

    function renderLots() {
      let list = lots.filter((lot) => currentFilter === 'all' || lot.roast === currentFilter);

      if (currentSort === 'elevation') {
        list = [...list].sort((a, b) => b.elevation - a.elevation);
      } else if (currentSort === 'price-asc') {
        list = [...list].sort((a, b) => a.basePrice - b.basePrice);
      } else if (currentSort === 'price-desc') {
        list = [...list].sort((a, b) => b.basePrice - a.basePrice);
      }

      grid.innerHTML = list
        .map((lot) => {
          const sel = cardSelections[lot.id];
          const price = calcLotPrice(lot.basePrice, sel.size);

          return `
            <article class="lot-card bg-[#1C1713] border border-white/10 rounded-xl overflow-hidden flex flex-col glass-spotlight" data-lot-id="${lot.id}">
              <div class="relative aspect-[3/4] overflow-hidden bg-[#15110E] motion-clip" data-motion-clip>
                <img src="${lot.image}" alt="${lot.alt}" width="900" height="1200" loading="lazy" class="lot-card__img w-full h-full object-cover" />
                <div class="lot-card__scrim absolute inset-0 pointer-events-none" aria-hidden="true"></div>
                <span class="absolute top-3 left-3 px-2.5 py-1 bg-[#0B0908]/85 backdrop-blur-md border border-[#C58A4A]/40 rounded font-mono text-[0.68rem] tracking-[0.14em] uppercase text-[#E6B77A]">${lot.roastLabel}</span>
                <button type="button" class="absolute right-3 bottom-3 min-h-[40px] px-3.5 py-1.5 bg-[#0B0908]/88 backdrop-blur-md border border-white/15 rounded font-mono text-[0.68rem] tracking-[0.12em] uppercase text-[#F5F0E8] hover:border-[#C58A4A] hover:text-[#E6B77A] transition-colors" data-dossier-lot="${lot.id}">
                  Tasting Dossier
                </button>
              </div>

              <div class="flex flex-col flex-1 p-5 sm:p-6">
                <p class="font-mono text-[0.68rem] tracking-[0.14em] uppercase text-[#A69A8B]">${lot.origin} · ${lot.elevation}M · ${lot.process}</p>
                <h3 class="mt-2 font-display text-[1.65rem] font-medium leading-tight text-[#F5F0E8] hover-editorial-title">${lot.name}</h3>
                <p class="mt-1.5 text-sm font-medium text-[#C58A4A]">${lot.notes}</p>

                <div class="mt-4 grid grid-cols-3 gap-3" aria-label="Flavor balance metrics">
                  <div class="flex flex-col gap-1">
                    <span class="font-mono text-[0.62rem] tracking-[0.1em] uppercase text-[#A69A8B]">Acidity</span>
                    <div class="h-[3px] rounded bg-white/10 overflow-hidden"><div class="h-full bg-[#C58A4A]" style="width:${lot.acidity}%"></div></div>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="font-mono text-[0.62rem] tracking-[0.1em] uppercase text-[#A69A8B]">Body</span>
                    <div class="h-[3px] rounded bg-white/10 overflow-hidden"><div class="h-full bg-[#C58A4A]" style="width:${lot.body}%"></div></div>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="font-mono text-[0.62rem] tracking-[0.1em] uppercase text-[#A69A8B]">Sweet</span>
                    <div class="h-[3px] rounded bg-white/10 overflow-hidden"><div class="h-full bg-[#C58A4A]" style="width:${lot.sweetness}%"></div></div>
                  </div>
                </div>

                <div class="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                  <div class="flex gap-1.5" role="group" aria-label="Select bag weight for ${lot.name}">
                    ${['250g', '500g', '1kg']
                      .map(
                        (sz) =>
                          `<button type="button" class="option-pill ${sel.size === sz ? 'is-active' : ''}" aria-pressed="${sel.size === sz}" data-lot-size="${lot.id}:${sz}">${sz}</button>`
                      )
                      .join('')}
                  </div>
                  <select class="grind-select min-h-[34px] px-2 text-xs" aria-label="Grind setting for ${lot.name}" data-lot-grind="${lot.id}">
                    ${['Whole Bean', 'Pour-Over', 'Espresso', 'AeroPress']
                      .map((g) => `<option value="${g}" ${sel.grind === g ? 'selected' : ''}>${g}</option>`)
                      .join('')}
                  </select>
                </div>

                <div class="mt-auto pt-4 flex items-center justify-between gap-3">
                  <strong class="lot-card__price font-display text-2xl font-semibold text-[#F5F0E8]">${formatCurrency(price)}</strong>
                  <button type="button" class="btn btn--primary btn--sm" data-add-lot="${lot.id}">
                    Add to Bag
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      qsa('[data-lot-size]', grid).forEach((btn) => {
        btn.addEventListener('click', () => {
          const [id, size] = btn.dataset.lotSize.split(':');
          cardSelections[id].size = size;
          syncCardSelection(id);
        });
      });

      qsa('[data-lot-grind]', grid).forEach((selEl) => {
        selEl.addEventListener('change', () => {
          cardSelections[selEl.dataset.lotGrind].grind = selEl.value;
        });
      });

      qsa('[data-add-lot]', grid).forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.addLot;
          const sel = cardSelections[id];
          Caldera.modules.cart.addToBag(id, sel.size, sel.grind);
        });
      });

      qsa('[data-dossier-lot]', grid).forEach((btn) => {
        btn.addEventListener('click', () => {
          openDossier(btn.dataset.dossierLot, btn);
        });
      });

      qsa('.lot-card', grid).forEach(Caldera.motion.bindSpotlightAndTilt);
      if (hasInitialRendered) {
        qsa('[data-motion-clip]', grid).forEach((clipEl) => clipEl.classList.add('is-visible'));
        Caldera.motion.staggerChildren(grid, true);
      }
      hasInitialRendered = true;
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.roastFilter || 'all';
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        Caldera.motion.syncLayoutGroup(qs('[data-layout-group="filter-group"]'));
        renderLots();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        currentSort = sortSelect.value;
        renderLots();
      });
    }

    renderLots();
  }

  Caldera.modules.initCatalog = initCatalog;
})();
