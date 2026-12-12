/* ==========================================================================
   DATA — Precision Brew Lab Recipes (Chapter III)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { data: {} });
  Caldera.data = Caldera.data || {};

  Caldera.data.brewMethods = {
    v60: {
      name: 'V60 Pour-Over',
      defaultDose: 18,
      minDose: 12,
      maxDose: 34,
      temp: '93°C',
      grind: '620 μm · Medium-Fine',
      durationSec: 175,
      ratios: { delicate: 17.0, balanced: 16.0, intense: 14.5 },
      steps: [
        { at: 0, label: 'Bloom & gentle swirl', pct: 0.17 },
        { at: 40, label: 'Center spiral first pour', pct: 0.60 },
        { at: 75, label: 'Perimeter pulse pour', pct: 1.00 },
        { at: 120, label: 'Gentle swirl & clean drawdown', pct: 1.00 }
      ]
    },
    espresso: {
      name: 'Espresso Pull',
      defaultDose: 19,
      minDose: 15,
      maxDose: 24,
      temp: '93.5°C',
      grind: '240 μm · Fine Espresso',
      durationSec: 30,
      ratios: { delicate: 2.5, balanced: 2.1, intense: 1.7 },
      steps: [
        { at: 0, label: '6-bar gentle pre-infusion', pct: 0.12 },
        { at: 7, label: 'Ramp to 9-bar extraction', pct: 0.55 },
        { at: 19, label: 'Declining pressure tail (7 bar)', pct: 1.00 },
        { at: 26, label: 'Tiger-stripe honey finish', pct: 1.00 }
      ]
    },
    aeropress: {
      name: 'AeroPress',
      defaultDose: 16,
      minDose: 12,
      maxDose: 24,
      temp: '91°C',
      grind: '540 μm · Fine-Medium',
      durationSec: 130,
      ratios: { delicate: 16.0, balanced: 14.5, intense: 12.5 },
      steps: [
        { at: 0, label: 'Pour full water & stir 4×', pct: 1.00 },
        { at: 35, label: 'Seal plunger & steep undisturbed', pct: 1.00 },
        { at: 95, label: 'Slow 35-second controlled press', pct: 1.00 },
        { at: 122, label: 'Stop before hiss for clean cup', pct: 1.00 }
      ]
    },
    chemex: {
      name: 'Chemex Carafe',
      defaultDose: 30,
      minDose: 22,
      maxDose: 48,
      temp: '94°C',
      grind: '780 μm · Medium-Coarse',
      durationSec: 255,
      ratios: { delicate: 17.0, balanced: 16.0, intense: 15.0 },
      steps: [
        { at: 0, label: 'Saturate bed evenly for bloom', pct: 0.16 },
        { at: 45, label: 'Steady concentric main pour', pct: 0.58 },
        { at: 115, label: 'Final lift pour to target weight', pct: 1.00 },
        { at: 185, label: 'Steady bonded-paper drawdown', pct: 1.00 }
      ]
    }
  };
})();
