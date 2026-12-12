/* ==========================================================================
   MODULE — Interactive Extraction Calculator & Guided Brew Timer (Chapter III)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, data: {}, motion: {}, modules: {} });
  const { qs, qsa, formatDuration, showToast, tweenNumberText } = Caldera.core;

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
    const brewMethods = Caldera.data.brewMethods || {};

    if (!doseSlider || !stepsList || !brewMethods.v60) return;

    const RING_CIRCUMFERENCE = 2 * Math.PI * 88;
    let currentMethodKey = 'v60';
    let currentStrength = 'balanced';
    let currentDose = brewMethods.v60.defaultDose;

    let timerRunning = false;
    let elapsedSec = 0;
    let timerInterval = null;
    let lastTickTs = 0;

    function getRecipe() {
      const m = brewMethods[currentMethodKey];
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
      tweenNumberText(specYield, totalYield, { decimals: 0, suffix: ` ${unitLabel}` });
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
        const m = brewMethods[currentMethodKey];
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

        Caldera.motion.syncLayoutGroup(qs('[data-layout-group="brew-methods"]'));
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

  Caldera.modules.initBrewLab = initBrewLab;
})();
