import {custoOperacionalSetor} from '../sim/verba_setores.js';
import { h } from './dom.js';
import { comprarExpansaoPlantacao, EXPANSOES_PLANTACAO, nivelExpansaoPlantacao } from '../sim/expansao_plantacao.js';
import { talhoesCampoAtivos, OPCOES_TALHAO_CAMPO, plantarTalhaoCampo, colherTalhaoCampo, rendimentoTalhao } from '../sim/talhoes_plantacao.js';
import { UVAS } from '../sim/receitas_jogo.js';
import { escalaJornada } from '../sim/tempo_vinicola.js';

const dinheiro = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const prazo = seg => {
  const n=Math.max(0,Math.ceil(seg));
  return n<60 ? n+' s' : Math.floor(n/60)+' min '+n%60+' s';
};
function painelTalhoes(jogo,s) {
  const escolhas = jogo.escolhasTalhoesCampo ??= {};
  const escolhasUva = jogo.escolhasUvasTalhoes ??= {};
  const duracaoReal=valor=>prazo(valor*escalaJornada(s));
  return h('section',{class:'jogo-card'},h('h3',{},'Talhões adicionais'),
    h('p',{class:'jogo-texto'},'Os talhões que você comprou podem produzir culturas diferentes, em paralelo. O plantio automático da fazenda continua separado.'),
    h('div',{class:'jogo-setores'},...talhoesCampoAtivos(s).map(({id,numero})=>{
      const ativo=s.fermentados?.talhoes?.[id], pronto=!!ativo&&ativo.prontoEm<=s.tempo;
      const escolhido=Object.hasOwn(OPCOES_TALHAO_CAMPO,escolhas[id]) ? escolhas[id] : 'vinho';
      const cultivo=OPCOES_TALHAO_CAMPO[ativo?.cultura ?? escolhido];
      const n=rendimentoTalhao(s,id,ativo?.cultura ?? escolhido);
      const uva = escolhasUva[id]??s.receitas?.vinho?.uva??'padrao';
      const exigeKit=!s.equipamentos.cultivo;
      const acao = h('button',{type:'button',class:'bt mini',disabled:ativo?!pronto:exigeKit||s.caixa<custoOperacionalSetor(s,'campo',cultivo.custo),
        'data-jogo-foco':'acao-'+id,onclick:()=>jogo.acao(()=>ativo?colherTalhaoCampo(s,id):plantarTalhaoCampo(s,id,escolhido,{uva}),
          'Confira o kit de plantio, espaço no estoque, saldo e tempo de cultivo.')},ativo?'Colher '+cultivo.insumo:'Plantar · '+dinheiro.format(custoOperacionalSetor(s,'campo',cultivo.custo)));
      return h('article',{tabindex:'-1','data-jogo-foco':'talhao-'+id},h('strong',{},'Talhão adicional '+numero),
        ativo ? h('small',{},[cultivo.nome,ativo.uva&&UVAS[ativo.uva],pronto?'pronto para colher':'colheita em cerca de '+duracaoReal(ativo.prontoEm-s.tempo)].filter(Boolean).join(' · ')) :
          h('label',{for:'escolher-'+id},'Escolha a cultura',h('select',{id:'escolher-'+id,name:'escolher-'+id,autocomplete:'off',
            'data-jogo-foco':'escolher-'+id,onchange:e=>{escolhas[id]=e.target.value;jogo.render();jogo.focar('escolher-'+id);}},
            ...Object.entries(OPCOES_TALHAO_CAMPO).map(([c,d])=>h('option',{value:c,selected:c===escolhido},d.nome)))),
        !ativo&&escolhido==='vinho'&&h('label',{for:'uva-'+id},'Variedade de uva',h('select',{id:'uva-'+id,name:'uva-'+id,
          'data-jogo-foco':'uva-'+id,onchange:e=>{escolhasUva[id]=e.target.value;jogo.render();jogo.focar('uva-'+id);}},
          ...Object.entries(UVAS).map(([id,nome])=>h('option',{value:id,selected:id===uva},nome)))),
        h('small',{},n+' un. previstas para a cantina'+(ativo?'':' · cerca de '+duracaoReal(cultivo.duracao)+' de cultivo')),
        !ativo&&exigeKit&&h('small',{},'Compre o kit de plantio na seção Compras.'),
        h('div',{class:'jogo-acoes'},acao));
    })));
}

export function painelExpansaoPlantacao(jogo,s,id='campo') {
  const niveis = EXPANSOES_PLANTACAO[id];
  const nivel = nivelExpansaoPlantacao(s,id);
  const atual = niveis[nivel], seguinte = niveis[nivel+1];
  const info = d => {
    const n = d.parcelasExtras, aumento = Math.round((d.rendimento-1)*100);
    const terras = id === 'horta' ? `${7+n} canteiros` : n ? `${n} ${n === 1 ? 'talhão adicional' : 'talhões adicionais'}` : 'Talhões iniciais';
    return `${terras} · ${aumento ? `até ${aumento}% a mais por colheita` : 'rendimento inicial'}`;
  };
  const cartao = h('section',{class:'jogo-card'},
    h('h3',{},id === 'horta' ? 'Ampliar horta e pomar' : 'Ampliar plantação'),
    h('p',{class:'jogo-texto'},`${atual.nome} · ${info(atual)}.`),
    seguinte ? h('div',{class:'jogo-setores'},h('article',{},h('strong',{},seguinte.nome),h('small',{},info(seguinte)),
      h('div',{class:'jogo-acoes'},h('button',{type:'button',class:'bt mini',disabled:s.caixa<seguinte.custo,'data-jogo-foco':`ampliar-plantacao-${id}`,
        onclick:()=>jogo.acao(()=>comprarExpansaoPlantacao(s,id),'Saldo insuficiente ou expansão já concluída.')},`Ampliar · ${dinheiro.format(seguinte.custo)}`)))) :
      h('p',{class:'jogo-texto'},'A área já está no tamanho máximo.'));
  return id==='campo'&&nivel ? h('div',{class:'jogo-pilha'},cartao,painelTalhoes(jogo,s)) : cartao;
}
