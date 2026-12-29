// Peças de interface usadas pelo jogo e pela biblioteca de perguntas.
export const $ = (sel, from = document) => from.querySelector(sel);
export const $$ = (sel, from = document) => [...from.querySelectorAll(sel)];
export const esc = (value) => String(value ?? '').replace(/[&<>'"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
export const num = (value) => Number(value || 0).toLocaleString('pt-BR');
export const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
export const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;

let toastTimer = 0;
export function toast(message, ms = 3200) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.toggle('is-on', Boolean(message));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('is-on'), ms);
}

export function wireDialog(dialog) {
  dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('[data-close]')) dialog.close(); });
  return dialog;
}

// Pergunta curta no lugar de confirm()/prompt(). Devolve o valor do botão, ou '' se a pessoa desistir.
export function ask({ title, text = '', actions }) {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.className = 'sheet ask';
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = `<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}<div class="ask-actions">${actions.map((a) => `<button type="button" class="button ${a.danger ? 'button-danger' : a.main ? 'button-gold' : 'button-glass'}" value="${esc(a.value)}">${esc(a.label)}</button>`).join('')}</div>`;
    let answer = '';
    dialog.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) answer = b.value; if (b || e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { dialog.remove(); resolve(answer === 'cancel' ? '' : answer); });
    document.body.append(dialog);
    dialog.showModal();
    dialog.querySelector('button:last-of-type')?.focus();
  });
}
export const confirmAsk = async (title, text, label, danger = true) => (await ask({ title, text, actions: [{ label: 'Cancelar', value: 'cancel' }, { label, value: 'ok', danger, main: !danger }] })) === 'ok';
