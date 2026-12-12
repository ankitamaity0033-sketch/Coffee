/* ==========================================================================
   MODULE — Tasting Flight Reservations & Harvest Dispatch Forms (Chapter V & Footer)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, modules: {} });
  const { qs, qsa, showToast } = Caldera.core;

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

  Caldera.modules.initForms = initForms;
})();
