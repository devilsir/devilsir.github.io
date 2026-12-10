import {h,toast} from './dom.js';
import {icone} from './icones.js';
import {SETORES_RESIDUOS,TIPOS_LIXEIRA,INSUMOS_LIMPEZA,MAX_LIXEIRAS_SETOR,MAX_INSUMOS_LIMPEZA,estadoResiduosSetor,estoqueInsumosLimpeza,
  comprarLixeira,esvaziarLixeira,comprarInsumoLimpeza,recolherResiduoChao} from '../sim/residuos_setores.js';

const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const reais=n=>brl.format(n);
const txt=t=>h('p',{class:'jogo-texto'},t);
const bt=(t,onclick,attrs={})=>h('button',{type:'button',class:'bt mini',onclick,...attrs},t);
const titulo=(nome,id)=>h('h3',{},h('span',{class:'menu-card-titulo'},icone(id,19),nome));

export function painelResiduos(jogo,s){
  const estoque=estoqueInsumosLimpeza(s);
  const acao=(ev,fn,ok,falha)=>{if(jogo.acao(fn,falha,ev.currentTarget))toast(ok);};
  const itens=Object.entries(SETORES_RESIDUOS).map(([id,d])=>{
    const e=estadoResiduosSetor(s,id);
    const tipo=h('select',{id:'lixeira-tipo-'+id,name:'lixeira-tipo-'+id,
      'aria-label':'Modelo de lixeira em '+d.nome},
      ...Object.entries(TIPOS_LIXEIRA).map(([tipo,info])=>h('option',{value:tipo},`${info.nome} · ${info.capacidade} un. · ${reais(info.custo)}`)));
    return h('article',{class:'jogo-card jogo-residuo-setor','data-residuo-setor':id},
      h('h4',{},d.nome),
      txt(`${e.totalChao} no chão`+(e.capacidade?` · ${e.totalVolume}/${e.capacidade} nas lixeiras`:'')),
      e.lixeiras.length ? h('ul',{class:'jogo-residuo-lista'},...e.lixeiras.map(l=>{
        const nome=TIPOS_LIXEIRA[l.tipo]?.nome??'Lixeira';
        return h('li',{},h('strong',{},nome),h('span',{},`${l.volume}/${l.capacidade}${l.volume>=l.capacidade?' · cheia':''}`),
          bt('Esvaziar',ev=>acao(ev,()=>esvaziarLixeira(s,id,l.id),'Lixeira esvaziada.','A lixeira já está vazia.'),
            {disabled:l.volume===0,'aria-label':`Esvaziar ${nome} em ${d.nome}`,'data-jogo-foco':`esvaziar-${id}-${l.id}`}));
      })) : txt('Ainda sem lixeira.'),
      h('div',{class:'jogo-acoes'},bt('Recolher do chão',ev=>acao(ev,()=>{
        let mudou=false;
        for(const item of e.chao) if(recolherResiduoChao(s,id,item.id)!==false)mudou=true;
        return mudou;
      },'Resíduos recolhidos.','Não há lixo solto neste setor.'),{disabled:e.totalChao===0,'data-jogo-foco':'recolher-'+id})),
      e.lixeiras.length<MAX_LIXEIRAS_SETOR ? h('div',{class:'jogo-residuo-compra'},h('label',{for:tipo.id},'Modelo de lixeira'),tipo,
        bt('Comprar e instalar',ev=>acao(ev,()=>comprarLixeira(s,id,tipo.value),'Lixeira instalada em '+d.nome+'.','Confira o saldo e o limite de lixeiras.'),{'data-jogo-foco':'comprar-lixeira-'+id}))
       : txt(`Limite de ${MAX_LIXEIRAS_SETOR} lixeiras instaladas.`));
  });
  return [
    h('section',{class:'jogo-card','data-secao-residuos':'lixeiras','data-jogo-foco':'higiene-residuos',tabindex:-1},
      titulo('Lixeiras e resíduos','cube'),
      txt('Visitantes procuram uma lixeira livre. Quando não encontram, podem deixar o lixo no chão. Alguns fazem isso mesmo com lixeira por perto. A limpeza do setor também recolhe lixo e esvazia as lixeiras.'),
      h('div',{class:'jogo-higiene-setores'},...itens)),
    h('section',{class:'jogo-card','data-jogo-foco':'higiene-consumiveis',tabindex:-1},titulo('Materiais consumíveis','cube'),
      txt('A limpeza usa os materiais em estoque. Os produtos têm efeitos apenas na simulação; não há misturas nem receitas.'),
      h('div',{class:'jogo-higiene-setores'},...Object.entries(INSUMOS_LIMPEZA).map(([id,d])=>h('article',{class:'jogo-card'},
        h('h4',{},d.nome),txt(d.descricao),txt(`${estoque[id]??0} un. em estoque`),
        bt(`Comprar 1 · ${reais(d.custo)}`,ev=>acao(ev,()=>comprarInsumoLimpeza(s,id,1),'Material reposto.','Saldo insuficiente ou estoque cheio.'),
          {disabled:s.caixa<d.custo||estoque[id]>=MAX_INSUMOS_LIMPEZA,'aria-label':'Comprar '+d.nome,'data-jogo-foco':'comprar-material-limpeza-'+id}))))),
  ];
}
