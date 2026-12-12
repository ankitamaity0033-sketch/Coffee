/* ==========================================================================
   MOTION — Hero Rising Espresso Steam Canvas
   Device-aware density (fewer particles on mobile, capped DPR), auto-pauses
   when hero leaves viewport, tab hides, or reduced-motion is enabled.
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

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 10 : 20;

    const particles = Array.from({ length: count }, (_, i) => ({
      xOffset: (Math.random() - 0.5) * 90,
      y: Math.random() * 180,
      radius: 14 + Math.random() * 26,
      speedY: 0.24 + Math.random() * 0.40,
      driftPhase: i * 0.8,
      alpha: 0.04 + Math.random() * 0.08
    }));

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
        grad.addColorStop(0, `rgba(245, 240, 232, ${fade.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(245, 240, 232, 0)');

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
    window.addEventListener('resize', resize, { passive: true });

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
