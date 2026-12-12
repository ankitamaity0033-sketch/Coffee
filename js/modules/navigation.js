/* ==========================================================================
   MODULE — Sticky Header Glass Transition, Click Sync & Active Nav Scroll-Spy
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, motion: {}, modules: {} });
  const { qs, qsa } = Caldera.core;

  function initScrollAndHeader() {
    const header = qs('#site-header');
    const primaryNavGroup = qs('[data-layout-group="primary-nav"]');
    const navLinks = qsa('.primary-nav .nav-link');
    let ticking = false;
    let manualNavTarget = null;
    let manualLockTimer = null;

    function setActiveNavHref(href) {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', Boolean(href) && link.getAttribute('href') === href);
      });
      Caldera.motion.syncLayoutGroup(primaryNavGroup);
    }

    function updateHeader() {
      const scrollY = window.scrollY || window.pageYOffset;
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 36);
      }
      if (scrollY < 160 && !manualNavTarget) {
        setActiveNavHref(null);
      }
      ticking = false;
    }

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateHeader();

    // Instant pill transition on navbar link click
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const href = link.getAttribute('href');
        manualNavTarget = href;
        setActiveNavHref(href);
        if (manualLockTimer) clearTimeout(manualLockTimer);
        manualLockTimer = setTimeout(() => {
          manualNavTarget = null;
        }, 900);
      });
    });

    const sections = ['hero', 'craft', 'origins', 'brew-lab', 'menu', 'tasting-room']
      .map((id) => qs(`#${id}`))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const navObs = new IntersectionObserver(
        (entries) => {
          if (manualNavTarget) return;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (entry.target.id === 'hero') {
                setActiveNavHref(null);
              } else {
                setActiveNavHref(`#${entry.target.id}`);
              }
            }
          });
        },
        { rootMargin: '-38% 0px -48% 0px' }
      );
      sections.forEach((sec) => navObs.observe(sec));
    }
  }

  Caldera.modules.initScrollAndHeader = initScrollAndHeader;
})();
