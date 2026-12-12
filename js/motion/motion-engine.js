/* ==========================================================================
   MOTION — Vanilla JavaScript Motion Engine (motion.dev + WAAPI Fallback)
   Handles hero reveal sequence, section inView choreography, clip-path image
   reveals, desktop-only scroll parallax, shared tab pills, and pointer physics.
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, motion: {} });
  const { qs, qsa, REDUCED_MOTION } = Caldera.core;

  let M = null;
  const cleanups = [];

  function registerCleanup(fn) {
    if (typeof fn === 'function') cleanups.push(fn);
  }

  function destroyMotion() {
    while (cleanups.length) {
      const fn = cleanups.pop();
      try {
        fn();
      } catch (_) {
        // Ignore teardown errors during page unload
      }
    }
  }

  window.addEventListener('pagehide', destroyMotion);

  async function loadMotionLibrary() {
    if (M || REDUCED_MOTION) return M;
    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/motion@12/+esm');
      if (mod && typeof mod.animate === 'function') {
        M = mod;
      }
    } catch (_) {
      // Fallback gracefully to native IntersectionObserver & WAAPI when offline
      M = null;
    }
    return M;
  }

  function clearInlineTransformOnFinish(el, controls) {
    const finalize = () => {
      el.classList.add('is-visible');
      el.style.transform = '';
      el.style.opacity = '';
      el.style.clipPath = '';
    };

    if (controls && controls.finished && typeof controls.finished.then === 'function') {
      controls.finished.then(finalize).catch(finalize);
    } else if (controls && typeof controls.then === 'function') {
      controls.then(finalize).catch(finalize);
    }
  }

  function runAnimate(targets, keyframes, options = {}, clearOnFinish = false) {
    const list = typeof targets === 'string' ? qsa(targets) : Array.isArray(targets) ? targets : targets ? [targets] : [];
    const valid = list.filter(Boolean);
    if (!valid.length) return;

    if (REDUCED_MOTION) {
      valid.forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
        el.style.clipPath = '';
        el.classList.add('is-visible');
      });
      return;
    }

    if (M && typeof M.animate === 'function') {
      const ctrl = M.animate(valid, keyframes, options);
      if (clearOnFinish) {
        valid.forEach((el) => clearInlineTransformOnFinish(el, ctrl));
      }
      return ctrl;
    }

    // Native Web Animations API fallback
    const duration = Math.round((options.duration || 0.65) * 1000);
    const baseDelay = Math.round((typeof options.delay === 'number' ? options.delay : 0) * 1000);
    const easing = 'cubic-bezier(0.16, 1, 0.3, 1)';

    valid.forEach((el, idx) => {
      const stepDelay = typeof options.delay === 'function' ? Math.round(options.delay(idx, valid.length) * 1000) : baseDelay;
      const fromProps = {};
      const toProps = {};

      if (keyframes.opacity) {
        fromProps.opacity = Array.isArray(keyframes.opacity) ? keyframes.opacity[0] : 0;
        toProps.opacity = Array.isArray(keyframes.opacity) ? keyframes.opacity[1] : keyframes.opacity;
      }
      if (keyframes.y) {
        const y0 = Array.isArray(keyframes.y) ? keyframes.y[0] : keyframes.y;
        const y1 = Array.isArray(keyframes.y) ? keyframes.y[1] : 0;
        fromProps.transform = `translate3d(0, ${typeof y0 === 'number' ? y0 + 'px' : y0}, 0)`;
        toProps.transform = `translate3d(0, ${typeof y1 === 'number' ? y1 + 'px' : y1}, 0)`;
      }
      if (keyframes.scale) {
        const s0 = Array.isArray(keyframes.scale) ? keyframes.scale[0] : keyframes.scale;
        const s1 = Array.isArray(keyframes.scale) ? keyframes.scale[1] : 1;
        fromProps.transform = `${fromProps.transform || ''} scale(${s0})`.trim();
        toProps.transform = `${toProps.transform || ''} scale(${s1})`.trim();
      }
      if (keyframes.clipPath) {
        fromProps.clipPath = Array.isArray(keyframes.clipPath) ? keyframes.clipPath[0] : keyframes.clipPath;
        toProps.clipPath = Array.isArray(keyframes.clipPath) ? keyframes.clipPath[1] : keyframes.clipPath;
      }

      const anim = el.animate([fromProps, toProps], {
        duration,
        delay: stepDelay,
        easing,
        fill: 'both'
      });

      const done = () => {
        el.classList.add('is-visible');
        if (clearOnFinish) {
          el.style.transform = '';
          el.style.opacity = '';
          el.style.clipPath = '';
        }
      };
      anim.finished.then(done).catch(done);
    });
  }

  function observeInView(target, callback, amount = 0.14) {
    if (!target) return;
    if (REDUCED_MOTION) {
      callback(target);
      return;
    }

    if (M && typeof M.inView === 'function') {
      let triggered = false;
      let stop = null;
      stop = M.inView(
        target,
        (info) => {
          if (triggered) return;
          triggered = true;
          callback(info.target || target);
          if (typeof stop === 'function') stop();
        },
        { amount }
      );
      registerCleanup(() => {
        if (typeof stop === 'function') stop();
      });
      return;
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              callback(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: amount }
      );
      obs.observe(target);
      registerCleanup(() => obs.disconnect());
    } else {
      callback(target);
    }
  }

  /* ------------------------------------------------------------------------
     Masked Word Splitting for Editorial Headlines
     ------------------------------------------------------------------------ */
  function prepareSplitText() {
    qsa('[data-motion-split]').forEach((heading) => {
      if (heading.dataset.splitReady) return;
      heading.dataset.splitReady = 'true';

      function wrapTextNodes(node) {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const parts = child.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(part));
              } else {
                const mask = document.createElement('span');
                mask.className = 'motion-word-mask';
                const inner = document.createElement('span');
                inner.className = 'motion-word';
                inner.textContent = part;
                mask.appendChild(inner);
                frag.appendChild(mask);
              }
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            wrapTextNodes(child);
          }
        });
      }

      wrapTextNodes(heading);
    });
  }

  /* ------------------------------------------------------------------------
     Hero Cinematic Entrance Sequence
     ------------------------------------------------------------------------ */
  function runHeroSequence() {
    const heroImg = qs('.hero__img');
    const scrim = qs('[data-hero-scrim]');
    const eyebrow = qs('[data-hero-eyebrow]');
    const heroTitle = qs('#hero-title');
    const titleWords = qsa('#hero-title .motion-word');
    const subtitle = qs('[data-hero-subtitle]');
    const ctas = qsa('[data-hero-ctas] > *');
    const telemetry = qs('[data-hero-telemetry]');
    const scrollCue = qs('[data-hero-scrollcue]');

    if (REDUCED_MOTION) {
      [heroImg, scrim, eyebrow, heroTitle, subtitle, telemetry, scrollCue, ...ctas, ...titleWords]
        .filter(Boolean)
        .forEach((el) => {
          el.classList.add('is-visible');
        });
      return;
    }

    const staggerFn = M && M.stagger ? M.stagger : (step, opts = {}) => (i) => (opts.startDelay || 0) + i * step;

    if (heroImg) {
      runAnimate(heroImg, { opacity: [0.55, 1], scale: [1.12, 1.04] }, { duration: 1.35, ease: [0.16, 1, 0.3, 1] }, true);
    }
    if (scrim) {
      runAnimate(scrim, { opacity: [0.35, 1] }, { duration: 0.9, ease: [0.16, 1, 0.3, 1] }, true);
    }
    if (eyebrow) {
      runAnimate(eyebrow, { opacity: [0, 1], y: [18, 0] }, { duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }, true);
    }
    if (heroTitle && titleWords.length) {
      heroTitle.classList.add('is-visible');
      runAnimate(titleWords, { opacity: [0, 1], y: ['110%', '0%'] }, { duration: 0.78, delay: staggerFn(0.065, { startDelay: 0.22 }), ease: [0.16, 1, 0.3, 1] }, true);
    }
    if (subtitle) {
      runAnimate(subtitle, { opacity: [0, 1], y: [20, 0] }, { duration: 0.72, delay: 0.42, ease: [0.16, 1, 0.3, 1] }, true);
    }
    if (ctas.length) {
      runAnimate(ctas, { opacity: [0, 1], y: [18, 0] }, { duration: 0.65, delay: staggerFn(0.09, { startDelay: 0.52 }), ease: [0.16, 1, 0.3, 1] }, true);
    }
    if (telemetry) {
      Array.from(telemetry.children).forEach((c) => c.classList.add('is-visible'));
      runAnimate(telemetry, { opacity: [0, 1], y: [20, 0] }, { duration: 0.75, delay: 0.62, ease: [0.16, 1, 0.3, 1] }, true);
    }
    if (scrollCue) {
      runAnimate(scrollCue, { opacity: [0, 1], y: [14, 0] }, { duration: 0.7, delay: 0.78, ease: [0.16, 1, 0.3, 1] }, true);
    }
  }

  /* ------------------------------------------------------------------------
     Section In-View Reveals, Clip-Path Images & Staggered Grids
     ------------------------------------------------------------------------ */
  function staggerChildren(container, immediate = false) {
    if (!container) return;
    const items = Array.from(container.children).filter((el) => !el.classList.contains('motion-pill'));
    if (!items.length) return;

    items.forEach((item) => {
      item.classList.add('motion-stagger-item');
      if (REDUCED_MOTION) item.classList.add('is-visible');
    });

    if (REDUCED_MOTION) return;

    const trigger = () => {
      const staggerFn = M && M.stagger ? M.stagger : (step) => (i) => i * step;
      items.forEach((item) => item.classList.add('is-visible'));
      runAnimate(
        items,
        { opacity: [0, 1], y: [24, 0], scale: [0.97, 1] },
        { duration: 0.68, delay: staggerFn(0.075), ease: [0.16, 1, 0.3, 1] },
        true
      );
    };

    if (immediate) {
      requestAnimationFrame(trigger);
    } else {
      observeInView(container, trigger, 0.12);
    }
  }

  function initSectionReveals() {
    qsa('.reveal-up').forEach((el) => {
      observeInView(el, (target) => {
        target.classList.add('is-visible');
        runAnimate(target, { opacity: [0, 1], y: [26, 0] }, { duration: 0.72, ease: [0.16, 1, 0.3, 1] }, true);
      }, 0.12);
    });

    qsa('[data-motion-clip]').forEach((clipEl) => {
      observeInView(clipEl, (target) => {
        target.classList.add('is-visible');
        runAnimate(
          target,
          { clipPath: ['inset(8% 0% 8% 0% round 12px)', 'inset(0% 0% 0% 0% round 12px)'] },
          { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
          true
        );
      }, 0.14);
    });

    qsa('[data-motion-split]').forEach((heading) => {
      if (heading.id === 'hero-title') return;
      observeInView(heading, (target) => {
        target.classList.add('is-visible');
        const words = qsa('.motion-word', target);
        const staggerFn = M && M.stagger ? M.stagger : (step) => (i) => i * step;
        if (words.length) {
          runAnimate(words, { opacity: [0, 1], y: ['110%', '0%'] }, { duration: 0.74, delay: staggerFn(0.055), ease: [0.16, 1, 0.3, 1] }, true);
        }
      }, 0.22);
    });

    qsa('[data-motion-stagger]').forEach((container) => {
      if (container.hasAttribute('data-hero-telemetry')) return;
      staggerChildren(container, false);
    });
  }

  /* ------------------------------------------------------------------------
     Scroll-Linked Progress Bar & Desktop-Only Parallax
     ------------------------------------------------------------------------ */
  function initScrollChoreography() {
    const progressBar = qs('#scroll-progress-bar');
    const heroParallax = qs('#hero-parallax');
    const heroSection = qs('#hero');
    const craftSection = qs('#craft');
    const craftBadge = qs('#craft-floating-badge');
    const tastingSection = qs('#tasting-room');
    const tastingImg = qs('#tasting-parallax-img');

    if (REDUCED_MOTION) return;

    if (M && typeof M.scroll === 'function' && progressBar) {
      const stopProgress = M.scroll(M.animate(progressBar, { scaleX: [0, 1] }));
      registerCleanup(stopProgress);
    }

    const isDesktop = window.matchMedia('(min-width: 1024px)');
    let ticking = false;

    function updateParallaxAndFallbackProgress() {
      const scrollY = window.scrollY || window.pageYOffset;

      if ((!M || typeof M.scroll !== 'function') && progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
        progressBar.style.transform = `scaleX(${progress})`;
      }

      if (isDesktop.matches) {
        if (heroParallax && heroSection && scrollY < heroSection.offsetHeight) {
          heroParallax.style.transform = `translate3d(0, ${Math.round(scrollY * 0.14)}px, 0)`;
        }
        if (craftBadge && craftSection) {
          const rect = craftSection.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            const ratio = (rect.top - window.innerHeight * 0.5) / window.innerHeight;
            craftBadge.style.transform = `translate3d(0, ${Math.max(-16, Math.min(16, ratio * -22)).toFixed(1)}px, 0)`;
          }
        }
        if (tastingImg && tastingSection) {
          const rect = tastingSection.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            const ratio = rect.top / window.innerHeight;
            tastingImg.style.transform = `scale(1.06) translate3d(0, ${(ratio * -24).toFixed(1)}px, 0)`;
          }
        }
      } else if (heroParallax) {
        heroParallax.style.transform = '';
      }

      ticking = false;
    }

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateParallaxAndFallbackProgress);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    registerCleanup(() => window.removeEventListener('scroll', onScroll));
    updateParallaxAndFallbackProgress();
  }

  /* ------------------------------------------------------------------------
     Shared LayoutId-Style Sliding Indicator Pill
     ------------------------------------------------------------------------ */
  function syncLayoutGroup(groupEl) {
    if (!groupEl) return;
    let pill = qs(':scope > .motion-pill', groupEl);
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'motion-pill';
      pill.setAttribute('aria-hidden', 'true');
      groupEl.prepend(pill);
      groupEl.dataset.layoutReady = 'true';
    }

    const activeItem = qs('.is-active', groupEl);
    if (!activeItem) {
      pill.style.opacity = '0';
      return;
    }

    pill.style.opacity = '1';
    pill.style.width = `${activeItem.offsetWidth}px`;
    pill.style.height = `${activeItem.offsetHeight}px`;
    pill.style.transform = `translate3d(${activeItem.offsetLeft}px, ${activeItem.offsetTop}px, 0)`;
  }

  function initLayoutGroups() {
    const groups = qsa('[data-layout-group]');
    const syncAll = () => groups.forEach((g) => syncLayoutGroup(g));
    syncAll();
    window.addEventListener('resize', syncAll, { passive: true });
    registerCleanup(() => window.removeEventListener('resize', syncAll));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncAll);
    }
  }

  /* ------------------------------------------------------------------------
     Pointer Glass Spotlight, Micro-3D Tilt & Magnetic Buttons (Fine Pointers Only)
     ------------------------------------------------------------------------ */
  function bindSpotlightAndTilt(el) {
    if (!el || el.dataset.pointerBound || REDUCED_MOTION) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    el.dataset.pointerBound = 'true';

    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      el.style.setProperty('--mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--my', `${y.toFixed(1)}px`);
      el.style.setProperty('--spotlight-opacity', '1');

      if (el.classList.contains('lot-card')) {
        const nx = (x / rect.width - 0.5) * 2;
        const ny = (y / rect.height - 0.5) * 2;
        el.style.setProperty('--tilt-y', `${(nx * 2).toFixed(2)}deg`);
        el.style.setProperty('--tilt-x', `${(-ny * 2).toFixed(2)}deg`);
      }
    });

    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--spotlight-opacity', '0');
      if (el.classList.contains('lot-card')) {
        el.style.setProperty('--tilt-x', '0deg');
        el.style.setProperty('--tilt-y', '0deg');
      }
    });
  }

  function initPointerPhysics() {
    if (REDUCED_MOTION || !window.matchMedia('(pointer: fine)').matches) return;

    qsa('.glass-spotlight').forEach(bindSpotlightAndTilt);

    qsa('.btn--magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
        btn.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--mag-x', '0px');
        btn.style.setProperty('--mag-y', '0px');
      });
    });
  }

  Caldera.motion = Object.assign(Caldera.motion, {
    loadMotionLibrary,
    prepareSplitText,
    runHeroSequence,
    initSectionReveals,
    initScrollChoreography,
    initLayoutGroups,
    initPointerPhysics,
    syncLayoutGroup,
    staggerChildren,
    bindSpotlightAndTilt,
    observeInView,
    runAnimate
  });
})();
