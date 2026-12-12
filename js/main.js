/* ==========================================================================
   CALDERA ROASTERS — Application Bootstrapper
   Loads HTML partials, boots Motion library, initializes interactive modules,
   and wires scroll/viewport choreography in a single deterministic pass.
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const Caldera = window.Caldera;
    if (!Caldera || !Caldera.core) return;

    const partialsLoaded = await Caldera.core.loadAllPartials();
    if (!partialsLoaded) return;

    const { motion, modules } = Caldera;

    await motion.loadMotionLibrary();
    motion.prepareSplitText();
    motion.prepareHoverTextRoll();
    motion.prepareHoverCharWave();
    motion.runHeroSequence();
    motion.initHeroSteam();

    modules.initRoastTelemetry();
    modules.cart.renderBag();
    modules.dialogs.initDialogs();
    modules.initCatalog();
    modules.initBrewLab();
    modules.initMenuTabs();
    modules.initForms();
    modules.initScrollAndHeader();

    motion.initSectionReveals();
    motion.initScrollChoreography();
    motion.initLayoutGroups();
    motion.initPointerPhysics();
  });
})();
