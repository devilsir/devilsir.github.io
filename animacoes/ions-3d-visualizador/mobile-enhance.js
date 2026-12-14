'use strict';
(function () {
  function initMobileDrawer() {
    if (document.querySelector('.ions-mobile-toggle')) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'ions-mobile-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ions-mobile-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir controles');
    toggle.textContent = '☰ Controles';

    function setOpen(open) {
      document.body.classList.toggle('mobile-panel-open', !!open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fechar controles' : 'Abrir controles');
      toggle.textContent = open ? '✕ Fechar' : '☰ Controles';
    }

    toggle.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('mobile-panel-open'));
    });

    backdrop.addEventListener('click', function () {
      setOpen(false);
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('mobile-panel-open')) {
        setOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && window.innerHeight > 540 && document.body.classList.contains('mobile-panel-open')) {
        setOpen(false);
      }
    });

    document.body.appendChild(backdrop);
    document.body.appendChild(toggle);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileDrawer, { once: true });
  } else {
    initMobileDrawer();
  }
})();
