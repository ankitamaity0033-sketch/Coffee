/* ==========================================================================
   CALDERA ROASTERS — Application Logic (Pure Vanilla ES6+)
   Works seamlessly over both file:// and HTTP servers.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.CALDERA_DATA;
  if (!DATA) return;

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FREE_SHIPPING_THRESHOLD = 65;
  const BAG_STORAGE_KEY = 'caldera_bag_v1';

  const SIZE_MULTIPLIERS = {
    '250g': 1,
    '500g': 1.85,
    '1kg': 3.4
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function qs(selector, scope = document) {
    return scope.querySelector(selector);
  }

  function qsa(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  }

  function formatCurrency(amount) {
    return `$${Number(amount).toFixed(2)}`;
  }

  function formatDuration(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function calcLotPrice(basePrice, size) {
    const mult = SIZE_MULTIPLIERS[size] || 1;
    return Math.round(basePrice * mult);
  }

  function showToast(message) {
    const region = qs('#toast-region');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    region.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 350);
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     1. Scroll Progress, Sticky Header, Active Section & Parallax
     ------------------------------------------------------------------------ */
  function initScrollAndHeader() {
    const header = qs('#site-header');
    const progressBar = qs('#scroll-progress-bar');
    const heroParallax = qs('#hero-parallax');
    const heroSection = qs('#hero');
    let ticking = false;

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress})`;
      }

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 36);
      }

      if (heroParallax && heroSection && !REDUCED_MOTION) {
        const heroHeight = heroSection.offsetHeight;
        if (scrollY < heroHeight) {
          const offset = Math.round(scrollY * 0.14);
          heroParallax.style.transform = `translate3d(0, ${offset}px, 0)`;
        }
      }

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateOnScroll();

    // Reveal-up IntersectionObserver
    const revealEls = qsa('.reveal-up');
    if ('IntersectionObserver' in window && !REDUCED_MOTION) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => revealObs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // Active Navigation Highlight
    const sections = ['craft', 'origins', 'brew-lab', 'menu', 'tasting-room']
      .map((id) => qs(`#${id}`))
      .filter(Boolean);
    const navLinks = qsa('.primary-nav .nav-link');

    if ('IntersectionObserver' in window && sections.length) {
      const navObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const targetHref = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === targetHref);
              });
            }
          });
        },
        { rootMargin: '-38% 0px -48% 0px' }
      );
      sections.forEach((sec) => navObs.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     2. Hero Rising Steam Canvas (Pauses Offscreen or Under Reduced Motion)
     ------------------------------------------------------------------------ */
  function initHeroSteam() {
    const canvas = qs('#steam-canvas');
    const hero = qs('#hero');
    if (!canvas || !hero || REDUCED_MOTION) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = null;
    let isHeroVisible = true;

    const particles = Array.from({ length: 22 }, (_, i) => ({
      xOffset: (Math.random() - 0.5) * 90,
      y: Math.random() * 180,
      radius: 14 + Math.random() * 28,
      speedY: 0.25 + Math.random() * 0.42,
      driftPhase: i * 0.8,
      alpha: 0.04 + Math.random() * 0.08
    }));

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
    }

    function drawFrame(time) {
      if (!isHeroVisible || document.hidden) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const originX = width * 0.5;
      const originY = height * 0.44;

      particles.forEach((p) => {
        p.y += p.speedY;
        if (p.y > 230) {
          p.y = 0;
          p.xOffset = (Math.random() - 0.5) * 85;
        }

        const life = p.y / 230;
        const fade = Math.sin(life * Math.PI) * p.alpha;
        const x = originX + p.xOffset + Math.sin(time * 0.0007 + p.driftPhase) * (12 + life * 22);
        const y = originY - p.y;
        const radius = p.radius * (0.7 + life * 0.9);

        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, `rgba(245, 239, 230, ${fade.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(245, 239, 230, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId = requestAnimationFrame(drawFrame);
    }

    function start() {
      if (!rafId && isHeroVisible && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    resize();
    window.addEventListener('resize', resize);

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) start();
        },
        { threshold: 0.05 }
      );
      obs.observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) start();
    });

    start();
  }

  /* ------------------------------------------------------------------------
     3. Interactive Roast Curve Telemetry
     ------------------------------------------------------------------------ */
  function initRoastTelemetry() {
    const tabs = qsa('.roast-tab');
    const path = qs('#roast-active-path');
    const markerDot = qs('#roast-marker-dot');
    const markerHalo = qs('#roast-marker-halo');
    const tempEl = qs('#roast-temp');
    const timeEl = qs('#roast-time');
    const rorEl = qs('#roast-ror');
    const focusEl = qs('#roast-focus');
    const notesEl = qs('#roast-notes');

    if (!path || !tabs.length) return;

    const totalLength = path.getTotalLength();
    path.style.strokeDasharray = `${totalLength}`;

    function setStage(stageIndex) {
      const stage = DATA.roastStages[stageIndex] || DATA.roastStages[0];

      tabs.forEach((tab, idx) => {
        const active = idx === stage.id;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      const drawLen = totalLength * stage.fraction;
      path.style.strokeDashoffset = `${totalLength - drawLen}`;

      const pt = path.getPointAtLength(drawLen);
      if (markerDot && markerHalo) {
        markerDot.setAttribute('cx', pt.x.toFixed(1));
        markerDot.setAttribute('cy', pt.y.toFixed(1));
        markerHalo.setAttribute('cx', pt.x.toFixed(1));
        markerHalo.setAttribute('cy', pt.y.toFixed(1));
      }

      if (tempEl) tempEl.textContent = stage.temp;
      if (timeEl) timeEl.textContent = stage.elapsed;
      if (rorEl) rorEl.textContent = stage.ror;
      if (focusEl) focusEl.textContent = stage.focus;
      if (notesEl) notesEl.textContent = stage.notes;
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.dataset.roastStage || 0);
        setStage(idx);
      });
    });

    setStage(0);
  }

  /* ------------------------------------------------------------------------
     4. Cart / Reserve Bag State & Drawer Management
     ------------------------------------------------------------------------ */
  let bagItems = loadBag();
  let lastFocusedEl = null;
  let activeDialog = null;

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
    const lot = DATA.microLots.find((item) => item.id === lotId);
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
        browseLink.addEventListener('click', () => closeActiveDialog());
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

  /* ------------------------------------------------------------------------
     Accessible Dialog / Drawer Focus Trap
     ------------------------------------------------------------------------ */
  function getFocusable(container) {
    return qsa(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter((el) => el.offsetParent !== null);
  }

  function openDialog(dialogEl, triggerBtn) {
    if (!dialogEl) return;
    if (activeDialog && activeDialog !== dialogEl) {
      closeActiveDialog(true);
    }

    lastFocusedEl = triggerBtn || document.activeElement;
    activeDialog = dialogEl;

    const backdrop = qs('#backdrop');
    if (backdrop) {
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add('is-open'));
    }

    dialogEl.hidden = false;
    requestAnimationFrame(() => dialogEl.classList.add('is-open'));
    document.body.style.overflow = 'hidden';

    if (triggerBtn && triggerBtn.hasAttribute('aria-expanded')) {
      triggerBtn.setAttribute('aria-expanded', 'true');
    }

    const focusables = getFocusable(dialogEl);
    if (focusables.length) {
      focusables[0].focus();
    }
  }

  function closeActiveDialog(skipRestore = false) {
    if (!activeDialog) return;
    const dialogEl = activeDialog;
    activeDialog = null;

    const backdrop = qs('#backdrop');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      setTimeout(() => {
        if (!activeDialog) backdrop.hidden = true;
      }, 300);
    }

    dialogEl.classList.remove('is-open');
    document.body.style.overflow = '';

    setTimeout(() => {
      dialogEl.hidden = true;
    }, 300);

    qsa('[aria-expanded="true"]').forEach((btn) => btn.setAttribute('aria-expanded', 'false'));

    if (!skipRestore && lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  function initDialogs() {
    const backdrop = qs('#backdrop');
    const openCartBtn = qs('#open-cart-btn');
    const closeCartBtn = qs('#close-cart-btn');
    const cartDrawer = qs('#cart-drawer');
    const checkoutBtn = qs('#checkout-btn');

    const mobileToggleBtn = qs('#mobile-nav-toggle');
    const closeMobileBtn = qs('#close-mobile-drawer');
    const mobileDrawer = qs('#mobile-drawer');

    const closeDossierBtn = qs('#close-dossier-btn');

    if (openCartBtn) {
      openCartBtn.addEventListener('click', () => openDialog(cartDrawer, openCartBtn));
    }
    if (closeCartBtn) {
      closeCartBtn.addEventListener('click', () => closeActiveDialog());
    }
    if (mobileToggleBtn) {
      mobileToggleBtn.addEventListener('click', () => openDialog(mobileDrawer, mobileToggleBtn));
    }
    if (closeMobileBtn) {
      closeMobileBtn.addEventListener('click', () => closeActiveDialog());
    }
    if (closeDossierBtn) {
      closeDossierBtn.addEventListener('click', () => closeActiveDialog());
    }
    if (backdrop) {
      backdrop.addEventListener('click', () => closeActiveDialog());
    }

    qsa('.mobile-nav__link, .mobile-nav__cta').forEach((link) => {
      link.addEventListener('click', () => closeActiveDialog(true));
    });

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        const orderCode = `CLD-${Math.floor(1000 + Math.random() * 9000)}`;
        bagItems = [];
        saveBag();
        renderBag();
        closeActiveDialog();
        showToast(`Reserve order ${orderCode} confirmed — roasting Tuesday.`);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!activeDialog) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeActiveDialog();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusable(activeDialog);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Micro-Lots Catalog, Filtering, Sorting & Tasting Dossier Modal
     ------------------------------------------------------------------------ */
  function initCatalog() {
    const grid = qs('#lots-grid');
    const filterBtns = qsa('[data-roast-filter]');
    const sortSelect = qs('#lot-sort');
    const modal = qs('#dossier-modal');
    const modalContent = qs('#dossier-content');

    if (!grid) return;

    let currentFilter = 'all';
    let currentSort = 'featured';
    const cardSelections = {};

    DATA.microLots.forEach((lot) => {
      cardSelections[lot.id] = { size: '250g', grind: 'Whole Bean' };
    });

    function syncCardSelection(lotId) {
      const lot = DATA.microLots.find((item) => item.id === lotId);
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
      const lot = DATA.microLots.find((item) => item.id === lotId);
      if (!lot || !modal || !modalContent) return;

      const sel = cardSelections[lot.id];
      const price = calcLotPrice(lot.basePrice, sel.size);

      modalContent.innerHTML = `
        <div class="dossier-media">
          <img src="${lot.image}" alt="${lot.alt}" />
        </div>
        <div class="dossier-body">
          <div>
            <p class="eyebrow">${lot.origin} · ${lot.elevation}M</p>
            <h2 class="section-title" id="dossier-title" style="font-size: 2.15rem;">${lot.name}</h2>
            <p class="lot-card__notes">${lot.notes}</p>
          </div>

          <div class="dossier-specs">
            <div class="dossier-spec"><span>PROCESS</span><strong>${lot.process}</strong></div>
            <div class="dossier-spec"><span>ROAST PROFILE</span><strong>${lot.roastLabel}</strong></div>
            <div class="dossier-spec"><span>PRODUCER</span><strong>${lot.producer}</strong></div>
            <div class="dossier-spec"><span>HARVEST LOT</span><strong>${lot.harvest}</strong></div>
          </div>

          <p class="dossier-story">${lot.story}</p>

          <div class="lot-card__options">
            <div class="option-pills" role="group" aria-label="Bag size">
              ${['250g', '500g', '1kg']
                .map(
                  (sz) =>
                    `<button type="button" class="option-pill ${sel.size === sz ? 'is-active' : ''}" aria-pressed="${sel.size === sz}" data-modal-size="${sz}">${sz}</button>`
                )
                .join('')}
            </div>
            <select class="grind-select" id="modal-grind-select" aria-label="Select grind">
              ${['Whole Bean', 'Pour-Over', 'Espresso', 'AeroPress']
                .map((g) => `<option value="${g}" ${sel.grind === g ? 'selected' : ''}>${g}</option>`)
                .join('')}
            </select>
          </div>

          <div class="lot-card__footer">
            <strong class="lot-card__price" id="modal-lot-price">${formatCurrency(price)}</strong>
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
          addToBag(lot.id, sel.size, sel.grind);
          closeActiveDialog();
        });
      }

      openDialog(modal, opener);
    }

    function renderLots() {
      let list = DATA.microLots.filter((lot) => currentFilter === 'all' || lot.roast === currentFilter);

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
            <article class="lot-card" data-lot-id="${lot.id}">
              <div class="lot-card__media">
                <img src="${lot.image}" alt="${lot.alt}" class="lot-card__img" loading="lazy" />
                <div class="lot-card__scrim" aria-hidden="true"></div>
                <span class="lot-card__badge">${lot.roastLabel}</span>
                <button type="button" class="lot-card__quick" data-dossier-lot="${lot.id}">
                  Tasting Dossier
                </button>
              </div>

              <div class="lot-card__body">
                <p class="lot-card__meta">${lot.origin} · ${lot.elevation}M · ${lot.process}</p>
                <h3 class="lot-card__title">${lot.name}</h3>
                <p class="lot-card__notes">${lot.notes}</p>

                <div class="lot-card__bars" aria-label="Flavor balance metrics">
                  <div class="lot-bar">
                    <span class="lot-bar__label">Acidity</span>
                    <div class="lot-bar__track"><div class="lot-bar__fill" style="width:${lot.acidity}%"></div></div>
                  </div>
                  <div class="lot-bar">
                    <span class="lot-bar__label">Body</span>
                    <div class="lot-bar__track"><div class="lot-bar__fill" style="width:${lot.body}%"></div></div>
                  </div>
                  <div class="lot-bar">
                    <span class="lot-bar__label">Sweet</span>
                    <div class="lot-bar__track"><div class="lot-bar__fill" style="width:${lot.sweetness}%"></div></div>
                  </div>
                </div>

                <div class="lot-card__options">
                  <div class="option-pills" role="group" aria-label="Select bag weight for ${lot.name}">
                    ${['250g', '500g', '1kg']
                      .map(
                        (sz) =>
                          `<button type="button" class="option-pill ${sel.size === sz ? 'is-active' : ''}" aria-pressed="${sel.size === sz}" data-lot-size="${lot.id}:${sz}">${sz}</button>`
                      )
                      .join('')}
                  </div>
                  <select class="grind-select" aria-label="Grind setting for ${lot.name}" data-lot-grind="${lot.id}">
                    ${['Whole Bean', 'Pour-Over', 'Espresso', 'AeroPress']
                      .map((g) => `<option value="${g}" ${sel.grind === g ? 'selected' : ''}>${g}</option>`)
                      .join('')}
                  </select>
                </div>

                <div class="lot-card__footer">
                  <strong class="lot-card__price">${formatCurrency(price)}</strong>
                  <button type="button" class="btn btn--primary btn--sm lot-card__add" data-add-lot="${lot.id}">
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
          addToBag(id, sel.size, sel.grind);
        });
      });

      qsa('[data-dossier-lot]', grid).forEach((btn) => {
        btn.addEventListener('click', () => {
          openDossier(btn.dataset.dossierLot, btn);
        });
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.roastFilter || 'all';
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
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

  /* ------------------------------------------------------------------------
     6. Interactive Extraction & Brew Lab
     ------------------------------------------------------------------------ */
  function initBrewLab() {
    const methodTabs = qsa('[data-method]');
    const doseSlider = qs('#dose-slider');
    const doseReadout = qs('#dose-readout');
    const doseMinLabel = qs('#dose-min-label');
    const doseMaxLabel = qs('#dose-max-label');
    const strengthBtns = qsa('[data-strength]');

    const specYield = qs('#spec-yield');
    const specRatio = qs('#spec-ratio');
    const specTemp = qs('#spec-temp');
    const specGrind = qs('#spec-grind');

    const timerClock = qs('#timer-clock');
    const timerTarget = qs('#timer-target');
    const timerStageLabel = qs('#timer-stage-label');
    const timerRing = qs('#timer-ring-progress');
    const toggleBtn = qs('#timer-toggle-btn');
    const toggleText = qs('#timer-toggle-text');
    const playIcon = qs('#timer-play-icon');
    const resetBtn = qs('#timer-reset-btn');
    const stepsList = qs('#brew-steps');

    if (!doseSlider || !stepsList) return;

    const RING_CIRCUMFERENCE = 2 * Math.PI * 88; // r = 88 => 552.92
    let currentMethodKey = 'v60';
    let currentStrength = 'balanced';
    let currentDose = DATA.brewMethods.v60.defaultDose;

    let timerRunning = false;
    let elapsedSec = 0;
    let timerInterval = null;
    let lastTickTs = 0;

    function getRecipe() {
      const m = DATA.brewMethods[currentMethodKey];
      const ratio = m.ratios[currentStrength];
      const totalYield = Math.round(currentDose * ratio);
      return { method: m, ratio, totalYield };
    }

    function updateStepsHighlight() {
      const { method } = getRecipe();
      const stepItems = qsa('.brew-step', stepsList);
      let activeIndex = -1;

      method.steps.forEach((step, idx) => {
        if (elapsedSec >= step.at) {
          activeIndex = idx;
        }
      });

      stepItems.forEach((el, idx) => {
        el.classList.toggle('is-active', timerRunning && idx === activeIndex);
        el.classList.toggle('is-done', elapsedSec > 0 && idx < activeIndex);
      });

      if (timerStageLabel) {
        if (elapsedSec === 0 && !timerRunning) {
          timerStageLabel.textContent = 'READY TO BREW';
        } else if (elapsedSec >= method.durationSec) {
          timerStageLabel.textContent = 'EXTRACTION COMPLETE';
        } else if (activeIndex >= 0) {
          timerStageLabel.textContent = `STAGE 0${activeIndex + 1}`;
        }
      }
    }

    function updateTimerUI() {
      const { method } = getRecipe();
      const clamped = Math.min(elapsedSec, method.durationSec);
      const progress = method.durationSec > 0 ? clamped / method.durationSec : 0;

      if (timerClock) timerClock.textContent = formatDuration(clamped);
      if (timerTarget) timerTarget.textContent = `Target ${formatDuration(method.durationSec)}`;
      if (timerRing) {
        timerRing.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - progress)}`;
      }
      updateStepsHighlight();
    }

    function stopTimer() {
      timerRunning = false;
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      if (toggleText) toggleText.textContent = elapsedSec > 0 ? 'Resume Extraction' : 'Start Extraction';
      if (playIcon) playIcon.innerHTML = '<path d="M8 5.5v13l11-6.5-11-6.5Z" />';
      updateStepsHighlight();
    }

    function resetTimer() {
      stopTimer();
      elapsedSec = 0;
      if (toggleText) toggleText.textContent = 'Start Extraction';
      updateTimerUI();
    }

    function startTimer() {
      const { method } = getRecipe();
      if (elapsedSec >= method.durationSec) {
        elapsedSec = 0;
      }
      timerRunning = true;
      lastTickTs = performance.now();
      if (toggleText) toggleText.textContent = 'Pause Extraction';
      if (playIcon) playIcon.innerHTML = '<path d="M7 5h3.5v14H7V5Zm6.5 0H17v14h-3.5V5Z" />';

      timerInterval = setInterval(() => {
        const now = performance.now();
        const dt = (now - lastTickTs) / 1000;
        lastTickTs = now;
        elapsedSec += dt;

        if (elapsedSec >= method.durationSec) {
          elapsedSec = method.durationSec;
          updateTimerUI();
          stopTimer();
          if (toggleText) toggleText.textContent = 'Brew Again';
          showToast(`${method.name} extraction complete. Enjoy the cup.`);
          return;
        }
        updateTimerUI();
      }, 200);
    }

    function renderRecipe() {
      const { method, ratio, totalYield } = getRecipe();
      const unitLabel = currentMethodKey === 'espresso' ? 'g yield' : 'ml';

      if (doseReadout) doseReadout.textContent = `${currentDose}g`;
      if (specYield) specYield.textContent = `${totalYield} ${unitLabel}`;
      if (specRatio) specRatio.textContent = `1 : ${ratio.toFixed(1)}`;
      if (specTemp) specTemp.textContent = method.temp;
      if (specGrind) specGrind.textContent = method.grind;

      stepsList.innerHTML = method.steps
        .map((step) => {
          const targetWater = Math.round(totalYield * step.pct);
          const waterNote = currentMethodKey === 'espresso' ? `${targetWater}g` : `${targetWater}ml`;
          return `
            <li class="brew-step">
              <span class="brew-step__time">${formatDuration(step.at)}</span>
              <span class="brew-step__text">${step.label} <strong>(${waterNote})</strong></span>
            </li>
          `;
        })
        .join('');

      updateTimerUI();
    }

    methodTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        currentMethodKey = tab.dataset.method;
        const m = DATA.brewMethods[currentMethodKey];
        currentDose = m.defaultDose;

        doseSlider.min = m.minDose;
        doseSlider.max = m.maxDose;
        doseSlider.value = m.defaultDose;
        if (doseMinLabel) doseMinLabel.textContent = `${m.minDose}g`;
        if (doseMaxLabel) doseMaxLabel.textContent = `${m.maxDose}g`;

        methodTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });

        resetTimer();
        renderRecipe();
      });
    });

    doseSlider.addEventListener('input', () => {
      currentDose = Number(doseSlider.value);
      renderRecipe();
    });

    strengthBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentStrength = btn.dataset.strength;
        strengthBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        renderRecipe();
      });
    });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (timerRunning) stopTimer();
        else startTimer();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetTimer);
    }

    renderRecipe();
  }

  /* ------------------------------------------------------------------------
     7. Reserve Bar Menu Tabs
     ------------------------------------------------------------------------ */
  function initMenuTabs() {
    const tabs = qsa('[data-menu-category]');
    const panel = qs('#menu-panel');
    if (!tabs.length || !panel) return;

    function renderCategory(categoryKey) {
      const items = DATA.barMenu[categoryKey] || [];
      panel.innerHTML = `
        <div class="menu-grid">
          ${items
            .map(
              (item) => `
            <article class="menu-item">
              <div class="menu-item__top">
                <h3 class="menu-item__title">${item.title}</h3>
                <span class="menu-item__price">${item.price}</span>
              </div>
              <p class="menu-item__meta">${item.meta}</p>
              <p class="menu-item__desc">${item.desc}</p>
            </article>
          `
            )
            .join('')}
        </div>
      `;
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.menuCategory;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderCategory(key);
      });
    });

    renderCategory('espresso');
  }

  /* ------------------------------------------------------------------------
     8. Tasting Room Reservation Form & Newsletter Dispatch
     ------------------------------------------------------------------------ */
  function initForms() {
    const resForm = qs('#reservation-form');
    const resFormWrap = qs('#reservation-form-wrap');
    const resConfirmed = qs('#reservation-confirmed');
    const resSummaryText = qs('#res-summary-text');
    const resRefCode = qs('#res-ref-code');
    const resNewBtn = qs('#res-new-btn');
    const resErrorSummary = qs('#res-error-summary');
    const dateInput = qs('#res-date');
    const guestsDec = qs('#guests-dec');
    const guestsInc = qs('#guests-inc');
    const guestsVal = qs('#res-guests-val');
    const timeSlots = qsa('.time-slot');

    let guestCount = 2;
    let selectedTime = '10:30';

    if (dateInput) {
      const today = new Date();
      const tomorrow = new Date(today.getTime() + 86400000);
      const formatYMD = (d) => d.toISOString().split('T')[0];
      dateInput.min = formatYMD(today);
      dateInput.value = formatYMD(tomorrow);
    }

    if (guestsDec && guestsInc && guestsVal) {
      guestsDec.addEventListener('click', () => {
        guestCount = Math.max(1, guestCount - 1);
        guestsVal.textContent = String(guestCount);
      });
      guestsInc.addEventListener('click', () => {
        guestCount = Math.min(6, guestCount + 1);
        guestsVal.textContent = String(guestCount);
      });
    }

    timeSlots.forEach((slot) => {
      slot.addEventListener('click', () => {
        selectedTime = slot.dataset.time;
        timeSlots.forEach((s) => {
          const active = s === slot;
          s.classList.toggle('is-selected', active);
          s.setAttribute('aria-checked', String(active));
        });
      });
    });

    if (resForm) {
      resForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameEl = qs('#res-name');
        const emailEl = qs('#res-email');
        const sanctuaryEl = qs('#res-sanctuary');
        const flightEl = qs('#res-flight');
        const errName = qs('#err-res-name');
        const errEmail = qs('#err-res-email');
        const errDate = qs('#err-res-date');

        const errors = [];

        const nameVal = (nameEl?.value || '').trim();
        const emailVal = (emailEl?.value || '').trim();
        const dateVal = dateInput?.value || '';
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

        if (errName) errName.textContent = '';
        if (errEmail) errEmail.textContent = '';
        if (errDate) errDate.textContent = '';
        [nameEl, emailEl, dateInput].forEach((el) => el?.classList.remove('is-invalid'));

        if (!nameVal) {
          errors.push('Please enter a guest name.');
          if (errName) errName.textContent = 'Guest name is required.';
          nameEl?.classList.add('is-invalid');
        }
        if (!emailValid) {
          errors.push('Please enter a valid email address.');
          if (errEmail) errEmail.textContent = 'Enter a valid email address.';
          emailEl?.classList.add('is-invalid');
        }
        if (!dateVal) {
          errors.push('Please select a preferred date.');
          if (errDate) errDate.textContent = 'Select a preferred date.';
          dateInput?.classList.add('is-invalid');
        }

        if (errors.length) {
          if (resErrorSummary) {
            resErrorSummary.hidden = false;
            resErrorSummary.textContent = errors.join(' ');
            resErrorSummary.focus();
          }
          return;
        }

        if (resErrorSummary) resErrorSummary.hidden = true;

        const ref = `CLD-${Math.floor(1000 + Math.random() * 9000)}`;
        if (resRefCode) resRefCode.textContent = ref;
        if (resSummaryText) {
          resSummaryText.textContent = `${nameVal} · Table for ${guestCount} at ${sanctuaryEl.value} on ${dateVal} at ${selectedTime} — ${flightEl.value}.`;
        }

        if (resFormWrap) resFormWrap.hidden = true;
        if (resConfirmed) resConfirmed.hidden = false;
        showToast(`Reservation ${ref} confirmed for ${dateVal} at ${selectedTime}.`);
      });
    }

    if (resNewBtn) {
      resNewBtn.addEventListener('click', () => {
        if (resConfirmed) resConfirmed.hidden = true;
        if (resFormWrap) resFormWrap.hidden = false;
      });
    }

    // Newsletter Form
    const newsForm = qs('#newsletter-form');
    const newsInput = qs('#newsletter-email');
    const newsFeedback = qs('#newsletter-feedback');

    if (newsForm && newsInput && newsFeedback) {
      newsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = newsInput.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          newsFeedback.style.color = 'var(--color-error)';
          newsFeedback.textContent = 'Please enter a valid email address.';
          newsInput.focus();
          return;
        }
        newsFeedback.style.color = 'var(--color-accent)';
        newsFeedback.textContent = 'Welcome to the Harvest Dispatch. Watch your inbox on Tuesdays.';
        newsInput.value = '';
        showToast('Subscribed to The Harvest Dispatch.');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap All Modules
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollAndHeader();
    initHeroSteam();
    initRoastTelemetry();
    renderBag();
    initDialogs();
    initCatalog();
    initBrewLab();
    initMenuTabs();
    initForms();
  });
})();
