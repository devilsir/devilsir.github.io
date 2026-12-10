import {h,toast} from './dom.js';
import {icone} from './icones.js';
import {SETORES_VERBA,definirVerbaSetor,estadoVerbaSetor} from '../sim/verba_setores.js';

const dinheiro=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const reais=n=>dinheiro.format(Number(n)||0);
const pct=n=>Math.round((Number(n)||0)*100)+'%';
const btn=(texto,onclick,attrs={})=>h('button',{class:'bt',type:'button',onclick,...attrs},texto);

export function painelVerbas(jogo,s) {
  const setores=Object.entries(SETORES_VERBA);
  const estado=setores.map(([id,info])=>({id,info,...estadoVerbaSetor(s,id)}));
  const custo=estado.reduce((n,e)=>n+(Number(e.custo)||0),0);
  return h('div',{class:'jogo-pilha jogo-higiene'},
    h('section',{class:'jogo-card'},h('h3',{},h('span',{class:'menu-card-titulo'},icone('chart',22),'Verba dos setores')),
      h('p',{class:'jogo-texto'},'Escolha de 0% a 200% para cada setor. 100% mantém o ritmo normal. Com 0%, o setor ainda opera em ritmo reduzido. Reforços ampliam a capacidade quando houver equipe e insumos.'),
      h('p',{class:'jogo-texto'},'As mudanças entram na próxima abertura. Acima de 100% há custo extra no caixa; abaixo de 100% a economia vem dos custos variáveis do setor. Sem saldo, o reforço não entra em vigor.'),
      h('p',{class:'jogo-texto'},'Na limpeza automática, 0% desativa o setor; abaixo de 100% limita o gasto dele, e acima de 100% dá prioridade sem aumentar o teto geral.'),
      h('div',{class:'jogo-acoes'},btn('Voltar ao jogo',()=>jogo.ui.fecharModal(),{class:'bt jogo-principal'}),btn('Ver limpeza',()=>jogo.irTab('higiene')),btn('Ver relatórios',()=>jogo.irTab('relatorios')))),
    h('section',{class:'jogo-card'},h('h3',{},'Ajustes por setor'),
      h('p',{class:'jogo-texto'},'Adicional estimado para o próximo expediente: '+reais(custo)+'. Biblioteca não entra no orçamento operacional.'),
      h('div',{class:'jogo-higiene-setores'},...estado.map(e=>cartao(jogo,s,e)))));
}

function cartao(jogo,s,e){
  const {id,info}=e,key='verba-'+id;
  const label=info.nome;
  const faixa=h('input',{type:'range',id:key,name:key,min:0,max:200,step:1,value:e.percentual,'aria-label':'Verba de '+label});
  const valor=h('output',{for:key},e.percentual+'%');
  const ler=()=>Number(faixa.value);
  const atualizar=n=>{faixa.value=n;valor.textContent=ler()+'%';};
  faixa.addEventListener('input',()=>atualizar(ler()));
  const ritmo=Number.isFinite(e.fator)?' · ritmo '+pct(e.fator):'';
  const efetivo=(Number.isFinite(e.efetivo)&&e.efetivo!==e.percentual)?' · em vigor: '+e.efetivo+'%':'';
  return h('article',{class:'jogo-card jogo-verba-setor','data-verba-setor':id},
    h('h4',{},label),h('p',{class:'jogo-texto'},e.descricao||info.efeito||'Capacidade operacional do setor.'),
    h('p',{class:'jogo-texto'},`Alocação: ${e.percentual}%${efetivo}${ritmo} · adicional: ${reais(e.custo)}`),
    e.semSaldo?h('small',{},'Sem saldo para o reforço na abertura.'):e.pendente&&h('small',{},'Entra em vigor na próxima abertura.'),
    e.gastoHoje>0&&h('small',{},'Reforço pago hoje: '+reais(e.gastoHoje)),
    h('form',{onsubmit:ev=>{
      ev.preventDefault();
      if(jogo.acao(()=>definirVerbaSetor(s,id,ler()),'Não foi possível definir esta verba.'))toast('Verba de '+label+' salva.');
    }},h('label',{for:key},'Ajustar percentual ',valor),faixa,
      h('div',{class:'jogo-acoes'},
        ...[0,100,200].map(n=>btn(n+'%',()=>atualizar(n),{'aria-label':`Preencher ${n}% em ${label}`})),
        h('button',{class:'bt jogo-principal',type:'submit','data-jogo-foco':key+'-salvar','aria-label':'Salvar verba de '+label},'Salvar'))));
}
