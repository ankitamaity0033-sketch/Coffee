/* ==========================================================================
   CALDERA ROASTERS — Core Namespace, Constants & DOM Utilities
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || {
    core: {},
    data: {},
    motion: {},
    modules: {}
  });

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FREE_SHIPPING_THRESHOLD = 65;
  const BAG_STORAGE_KEY = 'caldera_bag_v1';
  const SIZE_MULTIPLIERS = { '250g': 1, '500g': 1.85, '1kg': 3.4 };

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

    requestAnimationFrame(() => toast.classList.add('is-visible'));

    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 350);
    }, 3000);
  }

  function tweenNumberText(el, targetVal, { decimals = 0, prefix = '', suffix = '' } = {}) {
    if (!el) return;
    if (el._tweenRaf) cancelAnimationFrame(el._tweenRaf);

    const parsedFrom = parseFloat(String(el.textContent).replace(/[^0-9.-]/g, ''));
    const startVal = Number.isFinite(parsedFrom) ? parsedFrom : targetVal;

    if (REDUCED_MOTION || Math.abs(targetVal - startVal) < 0.01) {
      el.textContent = `${prefix}${targetVal.toFixed(decimals)}${suffix}`;
      return;
    }

    const duration = 420;
    const startTime = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (targetVal - startVal) * eased;
      el.textContent = `${prefix}${current.toFixed(decimals)}${suffix}`;
      if (t < 1) {
        el._tweenRaf = requestAnimationFrame(frame);
      } else {
        el._tweenRaf = null;
      }
    }

    el._tweenRaf = requestAnimationFrame(frame);
  }

  Caldera.core = Object.assign(Caldera.core, {
    REDUCED_MOTION,
    FREE_SHIPPING_THRESHOLD,
    BAG_STORAGE_KEY,
    SIZE_MULTIPLIERS,
    qs,
    qsa,
    formatCurrency,
    formatDuration,
    calcLotPrice,
    showToast,
    tweenNumberText
  });
})();
