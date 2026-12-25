(() => {
  'use strict';
  if (window.top !== window || !document.currentScript) return;

  const home = new URL('./', document.currentScript.src);
  const homeIndex = new URL('index.html', home).pathname;
  const isHome = location.pathname === home.pathname || location.pathname === homeIndex;
  const sessionKey = 'devilsir.central.launch.v1';
  const positionKey = 'devilsir.central.widget.position.v1';
  const installed = () => navigator.standalone === true ||
    ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some((mode) =>
      matchMedia('(display-mode: ' + mode + ')').matches);
  const read = (key) => { try { return sessionStorage.getItem(key); } catch (_) { return null; } };
  const write = (key, value) => { try { sessionStorage.setItem(key, value); return true; } catch (_) { return false; } };

  const withinCentral = (url) => url.origin === home.origin && url.pathname.startsWith(home.pathname);
  if (isHome) {
    if (installed()) {
      for (const link of document.querySelectorAll('a.project-link[href]')) {
        if (!withinCentral(new URL(link.href, home))) continue;
        link.target = '_self';
        const ids = (link.getAttribute('aria-describedby') || '').split(/\s+/)
          .filter((id) => id && id !== 'abrir-em-nova-aba');
        if (ids.length) link.setAttribute('aria-describedby', ids.join(' '));
      }
    }
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || !installed() || event.button !== 0 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link = event.target.closest?.('a.project-link[href]');
      if (!link || link.hasAttribute('download')) return;
      const project = new URL(link.href, home);
      if (!withinCentral(project)) return;
      event.preventDefault();
      write(sessionKey, '1');
      location.assign(project.href);
    });
    return;
  }

  const launchedInPwa = installed() && read(sessionKey) === '1';

  const host = document.createElement('div');
  host.id = 'central-pwa-nav';
  const root = host.attachShadow({mode: 'open'});
  root.innerHTML = '<style>' +
    ':host{all:initial;position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));display:block;z-index:2147483647;color-scheme:dark;font-family:system-ui,sans-serif}' +
    'button{font:inherit;cursor:pointer}button:focus-visible{outline:3px solid #fff4cc;outline-offset:3px}' +
    '.widget{display:grid;place-items:center;width:52px;height:52px;padding:0;border-radius:50%;border:2px solid #f4cb76;background:#211a14;color:#ffe0a1;box-shadow:0 3px 16px #0009;touch-action:none;user-select:none;cursor:grab}' +
    '.widget.drag{cursor:grabbing}.widget svg{pointer-events:none}' +
    'dialog{box-sizing:border-box;width:min(340px,calc(100vw - 32px));margin:auto;padding:22px;color:#fff3db;background:#211a14;border:1px solid #af8d50;border-radius:16px;text-align:center;box-shadow:0 15px 70px #0009}' +
    'dialog::backdrop{background:#0009}p{font-size:17px;margin:0 0 20px}.actions{display:flex;justify-content:center;gap:12px}' +
    '.actions button{min-width:80px;min-height:44px;padding:8px;border:1px solid #ad925b;border-radius:10px;background:#30271e;color:#fff3db}.actions .yes{background:#f0cb7f;color:#211a14;font-weight:700}' +
    '</style><button class="widget" type="button" aria-label="Voltar para a Central" title="Voltar para a Central">' +
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 19l-7-7 7-7M3 12h18"/></svg></button>' +
    '<dialog aria-labelledby="central-nav-question"><p id="central-nav-question">Deseja voltar pra central?</p><div class="actions"><button class="yes" type="button">Sim</button><button class="no" type="button" autofocus>Não</button></div></dialog>';
  document.documentElement.appendChild(host);

  const widget = root.querySelector('.widget');
  const dialog = root.querySelector('dialog');
  let position = null, drag = null, suppressClick = false, goingToCentral = false, armed = false, internalNavigation = false, internalTimer = null;
  try {
    const previous = JSON.parse(read(positionKey));
    if (Array.isArray(previous) && previous.length === 2 && previous.every(Number.isFinite)) position = previous;
  } catch (_) {}
  const place = (x, y) => {
    const rect = widget.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    position = [Math.max(8, Math.min(x, vw - rect.width - 8)), Math.max(8, Math.min(y, vh - rect.height - 8))];
    host.style.left = position[0] + 'px';
    host.style.top = position[1] + 'px';
    host.style.right = 'auto';
    host.style.bottom = 'auto';
  };
  if (position) place(...position);
  addEventListener('resize', () => { if (position) place(...position); });
  widget.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.stopPropagation();
    const rect = widget.getBoundingClientRect();
    suppressClick = false;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, moved: false};
    widget.setPointerCapture(event.pointerId);
  });
  widget.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    event.stopPropagation();
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 7) return;
    drag.moved = true;
    widget.classList.add('drag');
    place(drag.left + dx, drag.top + dy);
  });
  const endDrag = (event) => {
    if (drag?.id !== event.pointerId) return;
    event.stopPropagation();
    suppressClick = drag.moved;
    if (drag.moved) write(positionKey, JSON.stringify(position));
    drag = null;
    widget.classList.remove('drag');
  };
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) widget.addEventListener(type, endDrag);

  const leave = () => {
    goingToCentral = true;
    location.replace(home.href);
  };
  widget.addEventListener('click', (event) => {
    event.stopPropagation();
    if (suppressClick && event.detail > 0) { suppressClick = false; return; }
    if (dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else if (window.confirm('Deseja voltar pra central?')) leave();
  });
  dialog.querySelector('.yes').addEventListener('click', leave);
  dialog.querySelector('.no').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => widget.focus({preventScroll: true}));
  for (const type of ['keydown', 'keyup', 'click', 'pointerdown', 'pointerup']) {
    root.addEventListener(type, (event) => event.stopPropagation());
  }

  const allowInternalNavigation = (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download')) return;
    const target = (link.getAttribute('target') || document.querySelector('base[target]')?.target || '_self').toLowerCase();
    if (!['_self', '_top', '_parent'].includes(target)) return;
    permitInternalNavigation(new URL(link.href, location.href));
  };
  const permitInternalNavigation = (next) => {
    if (!withinCentral(next) || (next.pathname === location.pathname && next.search === location.search)) return;
    internalNavigation = true;
    clearTimeout(internalTimer);
    internalTimer = setTimeout(() => { internalNavigation = false; }, 1000);
  };
  window.CentralPwaNav = Object.freeze({
    navigate(href) {
      const next = new URL(href, location.href);
      if (launchedInPwa) permitInternalNavigation(next);
      location.assign(next.href);
    }
  });
  const warnBeforeLeave = (event) => {
    if (goingToCentral || internalNavigation) return;
    event.preventDefault();
    event.returnValue = '';
  };
  const arm = (event) => {
    if (!event.isTrusted || armed) return;
    armed = true;
    addEventListener('beforeunload', warnBeforeLeave);
    removeEventListener('pointerdown', arm, true);
    removeEventListener('keydown', arm, true);
  };
  if (launchedInPwa) {
    addEventListener('click', allowInternalNavigation);
    addEventListener('pointerdown', arm, true);
    addEventListener('keydown', arm, true);
  }
  addEventListener('pageshow', () => {
    goingToCentral = false;
    internalNavigation = false;
    clearTimeout(internalTimer);
  });
})();
