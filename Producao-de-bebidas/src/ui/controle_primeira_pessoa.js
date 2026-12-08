import { h } from './dom.js';

export function controlesPrimeiraPessoa(explorador, usar = () => explorador()?.usar()) {
  function direcao(tecla, simbolo, nome) {
    const soltar = () => explorador()?.moverToque(tecla,false);
    return h('button',{ class:'bt mini',type:'button','aria-label':nome,
      onpointerdown:e => { e.currentTarget.setPointerCapture?.(e.pointerId); explorador()?.moverToque(tecla,true); },
      onpointerup:soltar,onpointercancel:soltar,onlostpointercapture:soltar },simbolo);
  }
  function botao(nome, acao) { return h('button',{ class:'bt mini',type:'button',onclick:acao },nome); }
  return h('div',{ class:'walk-pad', role:'group','aria-label':'Movimentação por toque' },
    direcao('w','↑','Andar para frente'),direcao('a','←','Andar para a esquerda'),direcao('s','↓','Andar para trás'),direcao('d','→','Andar para a direita'),
    direcao('c','Agachar','Segure para agachar'),botao('Pular',() => explorador()?.pular()),botao('Zoom',() => explorador()?.alternarZoom()),botao('Usar',usar));
}
