/* ==========================================================================
   MODULE — Interactive Roast Telemetry Curve (Chapter I)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, data: {}, motion: {}, modules: {} });
  const { qs, qsa, tweenNumberText } = Caldera.core;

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
    const stages = Caldera.data.roastStages || [];

    if (!path || !tabs.length || !stages.length) return;

    const totalLength = path.getTotalLength();
    path.style.strokeDasharray = `${totalLength}`;

    function setStage(stageIndex) {
      const stage = stages[stageIndex] || stages[0];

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

      const tempVal = parseFloat(stage.temp);
      const tempDecimals = stage.temp.includes('.') ? 1 : 0;
      const rorVal = parseFloat(stage.ror);

      tweenNumberText(tempEl, tempVal, { decimals: tempDecimals, suffix: '°C' });
      if (timeEl) timeEl.textContent = stage.elapsed;
      tweenNumberText(rorEl, rorVal, { decimals: 1, prefix: '+', suffix: '°/m' });
      if (focusEl) focusEl.textContent = stage.focus;
      if (notesEl) notesEl.textContent = stage.notes;

      Caldera.motion.syncLayoutGroup(qs('[data-layout-group="roast-tabs"]'));
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.dataset.roastStage || 0);
        setStage(idx);
      });
    });

    setStage(0);
  }

  Caldera.modules.initRoastTelemetry = initRoastTelemetry;
})();
