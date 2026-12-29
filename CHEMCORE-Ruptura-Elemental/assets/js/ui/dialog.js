// Janelas: uma por vez na frente, Esc fecha a de cima, foco volta para onde estava.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils;
  C.sheet = ({title, full = false, cls = '', onClose, close = 'Fechar'}) => {
    const before = document.activeElement, id = U.id('s');
    const el = U.el(`<div class="sheet ${full ? 'full' : ''} ${cls}"><section role="dialog" aria-modal="true" aria-labelledby="${id}" tabindex="-1"><header><h2 id="${id}">${U.escape(title)}</h2><button type="button" class="round" data-x aria-label="${close}" title="${close}">×</button></header><div class="s-body"></div></section></div>`);
    const box = el.firstElementChild, api = {el, body:el.querySelector('.s-body'), closed:false};
    const top = () => { const all = document.querySelectorAll('.sheet'); return all[all.length - 1] === el; };
    const keys = e => {
      if (!top()) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); api.close(); }
      else if (e.key === 'Tab') { const f = [...box.querySelectorAll('button,input,select,summary,a[href],[tabindex="0"]')].filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === box)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    api.close = silent => { if (api.closed) return; api.closed = true; window.removeEventListener('keydown', keys, true); el.remove(); if (!document.querySelector('.sheet,.terminal')) document.body.classList.remove('locked'); if (before?.isConnected) before.focus({preventScroll:true}); if (silent !== true) onClose?.(); };
    window.addEventListener('keydown', keys, true); el.querySelector('[data-x]').onclick = () => api.close();
    if (!full) el.addEventListener('pointerdown', e => { if (e.target === el) api.close(); });
    document.body.appendChild(el); document.body.classList.add('locked'); box.focus({preventScroll:true});
    return api;
  };
  // Confirmação no estilo do jogo, no lugar do confirm() do navegador.
  C.confirm = ({title, text, yes, danger}) => new Promise(done => {
    const s = C.sheet({title, cls:'small', onClose:() => done(false)});
    s.body.innerHTML = `<p>${U.escape(text)}</p><div class="actions"><button type="button" class="main ${danger ? 'danger' : ''}" data-yes>${U.escape(yes)}</button><button type="button" class="quiet" data-no>Cancelar</button></div>`;
    s.body.querySelector('[data-yes]').onclick = () => { s.close(true); done(true); }; s.body.querySelector('[data-no]').onclick = () => s.close();
  });
  let host; C.toast = text => { if (!host) { host = U.el('<div class="toasts" role="status"></div>'); document.body.appendChild(host); } host.innerHTML = ''; const e = U.el(`<p>${U.escape(text)}</p>`); host.appendChild(e); setTimeout(() => e.remove(), 4200); };
})();
