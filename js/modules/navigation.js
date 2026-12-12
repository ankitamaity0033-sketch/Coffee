/* ==========================================================================
   MODULE — Sticky Header Glass Transition & Active Nav Scroll-Spy
   ========================================================================== */

(function () {
  'use strict';

  const Caldera = (window.Caldera = window.Caldera || { core: {}, motion: {}, modules: {} });
  const { qs, qsa } = Caldera.core;

  function initScrollAndHeader() {
    const header = qs('#site-header');
    const primaryNavGroup = qs('[data-layout-group="primary-nav"]');
    let ticking = false;

    function updateHeader() {
      const scrollY = window.scrollY || window.pageYOffset;
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 36);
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

    const sections = ['craft', 'origins', 'brew-lab', 'menu', 'tasting-room']
      .map((id) => qs(`#${id}`))
      .filter(Boolean);
    const navLinks = qsa('.primary-nav .nav-link');

    if ('IntersectionObserver' in window && sections.length) {
      const navObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const targetHref = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === targetHref);
              });
              Caldera.motion.syncLayoutGroup(primaryNavGroup);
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
