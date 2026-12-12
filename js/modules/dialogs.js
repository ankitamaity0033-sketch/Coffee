/* ==========================================================================
   MODULE — Accessible Modal & Drawer Focus Trap Manager
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, modules: {} });
  const { qs, qsa, showToast } = Caldera.core;

  let lastFocusedEl = null;
  let activeDialog = null;

  function getFocusable(container) {
    return qsa(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter((el) => el.offsetParent !== null);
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
        Caldera.modules.cart.clearBag();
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

  Caldera.modules.dialogs = {
    openDialog,
    closeActiveDialog,
    initDialogs
  };
})();
