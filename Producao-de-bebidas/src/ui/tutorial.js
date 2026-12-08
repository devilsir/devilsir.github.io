import { h } from './dom.js';

export function marcarPasso(alvo, ativo = true) {
  alvo?.classList.toggle('guia-alvo', ativo);
}

export function painelProximoPasso() {
  const texto = h('span', { role: 'status' });
  let alvo;
  let destacar;
  const localizar = h('button', { type: 'button', class: 'bt mini', onclick: () => {
    if (!alvo?.isConnected) return;
    alvo.scrollIntoView({ block: 'nearest' });
    const foco = alvo.matches('button, select, input, summary') ? alvo : alvo.querySelector('button:not(:disabled), select:not(:disabled), input:not(:disabled), summary');
    foco?.focus({ preventScroll: true });
  } }, 'Localizar');
  const ver3d = h('button',{type:'button',class:'bt mini',onclick:() => destacar?.()},'Ver no 3D');
  const el = h('div', { class: 'guia-proximo', hidden: true }, h('strong', {}, 'Agora'), texto, localizar, ver3d);
  return {
    el,
    atualizar(mensagem, novoAlvo, novoDestaque) {
      el.hidden = !mensagem;
      if (texto.textContent !== mensagem) texto.textContent = mensagem;
      localizar.hidden = !novoAlvo;
      destacar = novoDestaque;
      ver3d.hidden = !destacar;
      if (alvo === novoAlvo) return;
      marcarPasso(alvo, false);
      alvo = novoAlvo;
      marcarPasso(alvo);
    },
  };
}
