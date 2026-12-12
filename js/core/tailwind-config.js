/* ==========================================================================
   CALDERA ROASTERS — Tailwind Play CDN Config & Progressive Motion Gate
   ========================================================================== */

(function () {
  'use strict';

  /* Mark JS availability synchronously so reveal animations never hide content when JS fails */
  document.documentElement.classList.add('js-motion');

  if (window.tailwind) {
    window.tailwind.config = {
      corePlugins: { preflight: false },
      theme: {
        extend: {
          colors: {
            obsidian: '#0B0908',
            espresso: '#15110E',
            card: '#1C1713',
            crema: '#C58A4A',
            gold: '#E6B77A',
            parchment: '#F5F0E8',
            taupe: '#A69A8B',
            muted: '#71675D'
          },
          fontFamily: {
            display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
            sans: ['Montserrat', 'system-ui', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace']
          }
        }
      }
    };
  }
})();
