import {h} from './dom.js';
import {INFRAESTRUTURA,comprarInfraestrutura} from '../sim/infraestrutura.js';
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
function icone(id) {
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('aria-hidden','true');
  const traz={fan:'M5 9h30v22H5Zm15 18a8 8 0 1 1 .01 0ZM19 19c-8-5-6 5 0 2m2-1c7 4 7-5 1-3m-2-3c2-6-6-5-2 1M10 33h20',filter:'M9 4h22v32H9Zm5 6h12m-12 4h12m-12 4h12m-12 4h12m-12 4h12m-6 5h.1',power:'M4 9h32v23H4Zm4 23v4m24-4v4m-13-23-6 9h7l-3 7 9-12h-8l1-4m8 12h4'};
  const p=document.createElementNS(ns,'path');p.setAttribute('d',traz[id]);p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.7');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.setAttribute('fill','none');svg.append(p);return svg;
}
export function painelInfraestrutura(jogo,s) {
 return h('section',{class:'jogo-card'},h('h3',{},'Infraestrutura do campus'),
  h('p',{class:'jogo-texto'},'Melhore o conforto e a operação das construções. A automação e o estoque continuam funcionando quando você estiver em outro setor.'),
  h('div',{class:'agro-lista'},...Object.entries(INFRAESTRUTURA).map(([id,d])=>{
    const ativo=!!s.infraestrutura?.[id];
    return h('article',{class:'agro-ficha obra-ficha'},h('span',{class:'obra-ficha-icone'},icone(d.icone)),
      h('div',{},h('small',{},d.local),h('strong',{},d.nome),h('small',{},d.descricao)),
      ativo?h('span',{class:'agro-instalado'},'Instalado'):h('button',{type:'button',class:'bt mini',disabled:s.caixa<d.custo,'data-jogo-foco':'instalar-'+id,onclick:()=>jogo.acao(()=>comprarInfraestrutura(s,id),'Saldo insuficiente ou equipamento já instalado.')},'Instalar · '+brl.format(d.custo)));
  })));
}
