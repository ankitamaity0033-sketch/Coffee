/* ==========================================================================
   MOTION — Hero Rising Espresso Steam Canvas
   Auto-pauses when hero leaves viewport, tab hides, or reduced-motion is on.
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, motion: {} });
  const { qs, REDUCED_MOTION } = Caldera.core;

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

  Caldera.motion.initHeroSteam = initHeroSteam;
})();
