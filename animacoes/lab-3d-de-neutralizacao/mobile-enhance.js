'use strict';
(function () {
  function initLabMobileUI() {
    if (document.querySelector('.lab-mobile-topbar')) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'lab-mobile-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    var topbar = document.createElement('div');
    topbar.className = 'lab-mobile-topbar';

    var btnControls = document.createElement('button');
    btnControls.type = 'button';
    btnControls.className = 'lab-mobile-pill';
    btnControls.setAttribute('aria-expanded', 'false');
    btnControls.textContent = '⚙ Controles';

    var btnPh = document.createElement('button');
    btnPh.type = 'button';
    btnPh.className = 'lab-mobile-pill lab-mobile-pill-ph';
    btnPh.setAttribute('aria-expanded', 'false');
    btnPh.innerHTML = '<span class="lab-ph-dot"></span><span class="lab-ph-label">pH — · Curva</span>';

    topbar.appendChild(btnControls);
    topbar.appendChild(btnPh);

    var quickbar = document.createElement('div');
    quickbar.className = 'lab-mobile-quickbar';

    var btnDrip = document.createElement('button');
    btnDrip.type = 'button';
    btnDrip.className = 'lab-quick-drip';
    btnDrip.setAttribute('aria-label', 'Segure para Gotejar');
    btnDrip.innerHTML = '<span class="lab-drip-text">💧 Segure para Gotejar</span><span class="lab-drip-vol">0.0 mL</span>';

    var btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'lab-quick-reset';
    btnReset.setAttribute('aria-label', 'Reiniciar Experimento');
    btnReset.title = 'Reiniciar Experimento';
    btnReset.textContent = '↺';

    quickbar.appendChild(btnDrip);
    quickbar.appendChild(btnReset);

    function setPanel(panel) {
      var showControls = panel === 'controls';
      var showPh = panel === 'ph';
      document.body.classList.toggle('lab-panel-controls', showControls);
      document.body.classList.toggle('lab-panel-ph', showPh);
      btnControls.classList.toggle('is-active', showControls);
      btnPh.classList.toggle('is-active', showPh);
      btnControls.setAttribute('aria-expanded', showControls ? 'true' : 'false');
      btnPh.setAttribute('aria-expanded', showPh ? 'true' : 'false');
      btnControls.textContent = showControls ? '✕ Controles' : '⚙ Controles';
    }

    btnControls.addEventListener('click', function () {
      setPanel(document.body.classList.contains('lab-panel-controls') ? null : 'controls');
    });

    btnPh.addEventListener('click', function () {
      setPanel(document.body.classList.contains('lab-panel-ph') ? null : 'ph');
    });

    backdrop.addEventListener('click', function () {
      setPanel(null);
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setPanel(null);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && window.innerHeight > 540) {
        setPanel(null);
      }
    });

    function startDrip(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { btnDrip.setPointerCapture(e.pointerId); } catch (_) {}
      btnDrip.classList.add('is-dripping');
      if (window.__labControls && typeof window.__labControls.startDrip === 'function') {
        window.__labControls.startDrip();
      }
    }

    function stopDrip(e) {
      btnDrip.classList.remove('is-dripping');
      if (e && e.pointerId !== undefined) {
        try {
          if (btnDrip.hasPointerCapture && btnDrip.hasPointerCapture(e.pointerId)) {
            btnDrip.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}
      }
      if (window.__labControls && typeof window.__labControls.stopDrip === 'function') {
        window.__labControls.stopDrip();
      }
    }

    btnDrip.addEventListener('pointerdown', startDrip);
    btnDrip.addEventListener('pointerup', stopDrip);
    btnDrip.addEventListener('pointercancel', stopDrip);
    btnDrip.addEventListener('lostpointercapture', stopDrip);
    btnDrip.addEventListener('pointerleave', stopDrip);
    btnDrip.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    btnReset.addEventListener('click', function () {
      if (window.__labControls && typeof window.__labControls.reset === 'function') {
        window.__labControls.reset();
      }
    });

    var phLabelEl = btnPh.querySelector('.lab-ph-label');
    var phDotEl = btnPh.querySelector('.lab-ph-dot');
    var volEl = btnDrip.querySelector('.lab-drip-vol');

    function updateStatus(detail) {
      if (!detail) return;
      if (typeof detail.pH === 'number' && phLabelEl) {
        phLabelEl.textContent = 'pH ' + detail.pH.toFixed(2) + ' · Curva';
      }
      if (detail.color && phDotEl) {
        phDotEl.style.backgroundColor = detail.color;
      }
      if (typeof detail.vol === 'number' && volEl) {
        volEl.textContent = detail.vol.toFixed(1) + ' mL';
      }
      btnDrip.classList.toggle('is-dripping', !!detail.dripping);
    }

    window.addEventListener('lab:status', function (e) {
      updateStatus(e.detail);
    });
    if (window.__labStatus) {
      updateStatus(window.__labStatus);
    }

    document.body.appendChild(backdrop);
    document.body.appendChild(topbar);
    document.body.appendChild(quickbar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLabMobileUI, { once: true });
  } else {
    initLabMobileUI();
  }
})();
