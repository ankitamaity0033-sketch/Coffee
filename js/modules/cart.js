/* ==========================================================================
   MODULE — Reserve Bag State, Persistence & Drawer Renderer
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, data: {}, modules: {} });
  const {
    qs,
    qsa,
    formatCurrency,
    calcLotPrice,
    showToast,
    FREE_SHIPPING_THRESHOLD,
    BAG_STORAGE_KEY
  } = Caldera.core;

  let bagItems = loadBag();

  function loadBag() {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch (_) {
      // Safe fallback when storage is unavailable
    }
  }

  function addToBag(lotId, size, grind) {
    const lot = Caldera.data.microLots.find((item) => item.id === lotId);
    if (!lot) return;

    const unitPrice = calcLotPrice(lot.basePrice, size);
    const key = `${lotId}__${size}__${grind}`;
    const existing = bagItems.find((item) => item.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      bagItems.push({
        key,
        lotId,
        name: lot.name,
        image: lot.image,
        size,
        grind,
        unitPrice,
        qty: 1
      });
    }

    saveBag();
    renderBag();
    showToast(`${lot.name} (${size}) added to your Reserve Bag.`);
  }

  function updateBagQty(key, delta) {
    const item = bagItems.find((entry) => entry.key === key);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      bagItems = bagItems.filter((entry) => entry.key !== key);
    }

    saveBag();
    renderBag();
  }

  function removeBagItem(key) {
    bagItems = bagItems.filter((entry) => entry.key !== key);
    saveBag();
    renderBag();
  }

  function clearBag() {
    bagItems = [];
    saveBag();
    renderBag();
  }

  function renderBag() {
    const countEl = qs('#cart-count');
    const container = qs('#cart-items-container');
    const footer = qs('#cart-footer');
    const subtotalEl = qs('#cart-subtotal');
    const meterText = qs('#shipping-meter-text');
    const meterFill = qs('#shipping-meter-fill');

    const totalUnits = bagItems.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = bagItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

    if (countEl) {
      countEl.textContent = String(totalUnits);
    }

    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
    if (meterFill) meterFill.style.width = `${pct}%`;
    if (meterText) {
      meterText.textContent =
        remaining === 0 && subtotal > 0
          ? 'Complimentary Priority Air Dispatch unlocked.'
          : `Add ${formatCurrency(remaining)} more for complimentary Priority Air Dispatch.`;
    }

    if (!container) return;

    if (bagItems.length === 0) {
      if (footer) footer.hidden = true;
      container.innerHTML = `
        <div class="cart-empty">
          <p>Your Reserve Bag is currently empty.</p>
          <a href="#origins" class="btn btn--outline btn--sm" id="cart-browse-link">Explore Micro-Lots</a>
        </div>
      `;
      const browseLink = qs('#cart-browse-link', container);
      if (browseLink) {
        browseLink.addEventListener('click', () => Caldera.modules.dialogs.closeActiveDialog());
      }
      return;
    }

    if (footer) footer.hidden = false;
    if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);

    container.innerHTML = bagItems
      .map(
        (item) => `
        <article class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item__img" />
          <div class="cart-item__info">
            <h3 class="cart-item__title">${item.name}</h3>
            <p class="cart-item__meta">${item.size} · ${item.grind}</p>
            <div class="cart-item__controls">
              <div class="qty-stepper">
                <button type="button" data-bag-dec="${item.key}" aria-label="Decrease quantity of ${item.name}">−</button>
                <span>${item.qty}</span>
                <button type="button" data-bag-inc="${item.key}" aria-label="Increase quantity of ${item.name}">+</button>
              </div>
              <strong class="cart-item__price">${formatCurrency(item.unitPrice * item.qty)}</strong>
            </div>
            <button type="button" class="cart-item__remove" data-bag-rem="${item.key}">Remove</button>
          </div>
        </article>
      `
      )
      .join('');

    qsa('[data-bag-dec]', container).forEach((btn) =>
      btn.addEventListener('click', () => updateBagQty(btn.dataset.bagDec, -1))
    );
    qsa('[data-bag-inc]', container).forEach((btn) =>
      btn.addEventListener('click', () => updateBagQty(btn.dataset.bagInc, 1))
    );
    qsa('[data-bag-rem]', container).forEach((btn) =>
      btn.addEventListener('click', () => removeBagItem(btn.dataset.bagRem))
    );
  }

  Caldera.modules.cart = {
    addToBag,
    updateBagQty,
    removeBagItem,
    clearBag,
    renderBag
  };
})();
