/* DS project info automatic modal v2 | open once per document load. */
(function () {
  'use strict';
  function init() {
    var dialog = document.getElementById('ds-project-info-modal');
    var close = document.getElementById('ds-project-info-close');
    // Remove any legacy trigger if an old cached HTML page is still in use.
    var legacyTrigger = document.getElementById('ds-project-info-trigger');
    if (legacyTrigger) legacyTrigger.remove();
    if (!dialog || !close || dialog.dataset.dsModalReady) return;
    if (typeof dialog.showModal !== 'function') return;
    dialog.dataset.dsModalReady = '1';
    var startedOutside = false;
    var dismissed = false;
    var previousFocus = document.activeElement;
    function closeDialog() {
      if (dismissed) return;
      dismissed = true;
      if (dialog.open) dialog.close();
    }
    function outside(event) {
      var r = dialog.getBoundingClientRect();
      return event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom);
    }
    close.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeDialog();
    });
    dialog.addEventListener('pointerdown', function (event) {
      startedOutside = outside(event);
      event.stopPropagation();
    });
    dialog.addEventListener('click', function (event) {
      event.stopPropagation();
      if (startedOutside && outside(event)) closeDialog();
      startedOutside = false;
    });
    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeDialog();
    });
    dialog.addEventListener('close', function () {
      dismissed = true;
      startedOutside = false;
      // The dialog remains in the HTML for its editorial text and SEO, but is invisible.
      if (previousFocus && previousFocus.isConnected && previousFocus !== document.body && !dialog.contains(previousFocus)) {
        try { previousFocus.focus({preventScroll: true}); } catch (_) { previousFocus.focus(); }
      }
    });
    dialog.addEventListener('keydown', function (event) {
      event.stopPropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
      }
    });
    dialog.addEventListener('keyup', function (event) { event.stopPropagation(); });
    ['pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'wheel', 'dblclick', 'contextmenu'].forEach(function (type) {
      dialog.addEventListener(type, function (event) { event.stopPropagation(); });
    });
    // No persistent storage: the introduction appears on each full page load.
    if (document.pointerLockElement && typeof document.exitPointerLock === 'function') {
      document.exitPointerLock();
    }
    if (!dismissed && !dialog.open) {
      dialog.showModal();
      try { close.focus({preventScroll: true}); } catch (_) { close.focus(); }
    }
  }
  if (document.getElementById('ds-project-info-modal')) { init(); }
  else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, {once: true});
  } else { init(); }
}());
