import { h } from './dom.js';

export function marcarPasso(alvo, ativo = true) {
  alvo?.classList.toggle('guia-alvo', ativo);
}

export function painelProximoPasso() {
  const texto = h('span', { role: 'status' });
  let alvo;
  const localizar = h('button', { type: 'button', class: 'bt mini', onclick: () => {
    if (!alvo?.isConnected) return;
    alvo.scrollIntoView({ block: 'nearest' });
    const foco = alvo.matches('button, select, input, summary') ? alvo : alvo.querySelector('button:not(:disabled), select:not(:disabled), input:not(:disabled), summary');
    foco?.focus({ preventScroll: true });
  } }, 'Localizar');
  const el = h('div', { class: 'guia-proximo', hidden: true }, h('strong', {}, 'Agora'), texto, localizar);
  return {
    el,
    atualizar(mensagem, novoAlvo) {
      el.hidden = !mensagem;
      if (texto.textContent !== mensagem) texto.textContent = mensagem;
      localizar.hidden = !novoAlvo;
      if (alvo === novoAlvo) return;
      marcarPasso(alvo, false);
      alvo = novoAlvo;
      marcarPasso(alvo);
    },
  };
}
