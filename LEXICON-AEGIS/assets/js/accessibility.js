(function () {
  'use strict';
  function apply(settings) {
    const root = document.documentElement;
    root.classList.toggle('high-contrast', !!settings.highContrast);
    root.classList.toggle('reduced-motion', !!settings.reducedMotion);
    root.classList.toggle('large-text', !!settings.largeText);
    root.classList.toggle('dyslexia-friendly', !!settings.dyslexia);
    root.classList.toggle('projector-mode', !!window.LexiconStorage.state.teacher.projector);
    root.classList.toggle('left-handed', !!settings.leftHanded);
    root.classList.toggle('touch-controls-hidden', settings.touchControls === false);
    root.style.setProperty('--touch-opacity', String(settings.controlOpacity ?? .78));
  }
  function coarsePointer() { return matchMedia('(pointer: coarse)').matches; }
  function calm() { return !!window.LexiconStorage.state.settings.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches; }
  window.LexiconAccessibility = { apply, coarsePointer, calm };
})();
