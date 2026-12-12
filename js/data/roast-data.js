/* ==========================================================================
   DATA — Roasting Curve Telemetry Stages (Chapter I)
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { data: {} });
  Caldera.data = Caldera.data || {};

  Caldera.data.roastStages = [
    {
      id: 0,
      fraction: 0.24,
      temp: '118°C',
      elapsed: '02:15',
      ror: '+14.2°/m',
      focus: 'Moisture Evaporation',
      notes:
        'Dense high-altitude cherries hit 198°C cast iron. Gentle airflow clears residual moisture evenly from core to surface without scorching delicate floral lipids.'
    },
    {
      id: 1,
      fraction: 0.64,
      temp: '172°C',
      elapsed: '06:40',
      ror: '+9.4°/m',
      focus: 'Maillard Browning',
      notes:
        'Amino acids and natural sugars weave hundreds of aromatic compounds—turning raw herbaceous greens toward toasted almond, browned butter, and warm stone fruit.'
    },
    {
      id: 2,
      fraction: 0.94,
      temp: '204.6°C',
      elapsed: '10:42',
      ror: '+3.8°/m',
      focus: '16.4% Development & Drop',
      notes:
        'Following a crisp first crack at 09:18, heat is tapered by hand so volatile jasmine and cacao notes lock cleanly before the beans cascade onto cool copper.'
    }
  ];
})();
