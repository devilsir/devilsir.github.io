
import {h} from './dom.js';
import {icone} from './icones.js';
import {estoqueLoja,PRATELEIRAS_LOJA,POSTOS_CAIXA_LOJA,campanhaLoja} from '../sim/progressao_loja.js';
import {melhorarPrateleirasLoja,comprarPostoCaixaLoja} from '../sim/vinicola.js';

const ns='http://www.w3.org/2000/svg';
const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const dinheiro=n=>moeda.format(n);
const botao=(texto,onclick,id,disabled=false)=>h('button',{type:'button',class:'bt',onclick,disabled,'data-jogo-foco':id},texto);
const texto=t=>h('p',{class:'jogo-texto'},t);
const card=(titulo,...filhos)=>h('section',{class:'jogo-card'},h('h3',{},titulo),...filhos);
const svg=(tipo,titulo)=>{
  const raiz=document.createElementNS(ns,'svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 164 92',role:'img','aria-label':titulo}))raiz.setAttribute(k,v);
  const g=(tag,att)=>{
    const el=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(att))el.setAttribute(k,v);
    raiz.append(el);
  };
  const rect=(x,y,w,h,fill,rx=3)=>g('rect',{x,y,width:w,height:h,fill,rx});
  const path=(d,fill)=>g('path',{d,fill});
  rect(0,0,164,92,'#e8e0cc',8);
  g('circle',{cx:132,cy:23,r:29,fill:'#ddd3b9'});
  rect(16,78,137,6,'#cfc1a5',3);
  if(tipo==='rack'){
    rect(36,14,94,65,'#a77248',4);
    rect(42,19,82,55,'#5f5142',2);
    for(const y of [40,67]) {
      rect(40,y,86,5,'#dbad72');
      for(let i=0;i<5;i++){
        const x=49+i*14;
        path('M'+(x+3)+' '+(y-18)+'h4v5l3 3v10h-10v-10l3-3Z',i%2?'#547361':'#84544b');
        rect(x,y-6,10,3,'#ede0b6',0);
      }
    }
    rect(36,12,94,6,'#cca678');
  } else {
    rect(30,67,106,12,'#a87852');
    path('M41 62 55 46h51l22 16v7H41Z','#3c534d');
    rect(56,25,48,26,'#415e53',4);
    rect(61,30,38,15,'#162f2b',2);
    rect(66,34,13,3,'#9cd3b6',1);
    rect(84,34,10,3,'#9cd3b6',1);
    for(let i=0;i<7;i++)rect(61+i*6,55,4,3,'#b4bfaa',1);
    rect(110,49,13,9,'#e6dbc0',1);
  }
  return raiz;
};
function medidor(ico,rot,valor,max,descricao) {
  return h('article',{class:'jogo-stock-meter'},h('span',{class:'jogo-stat-label'},icone(ico,17),rot),
    h('strong',{},valor+' / '+max),h('progress',{max:Math.max(max,1),value:Math.min(valor,max),'aria-label':rot}),h('small',{},descricao));
}
export function painelEstruturaLoja(jogo,s) {
  const e=estoqueLoja(s), p=s.progressaoLoja??{};
  const atual=PRATELEIRAS_LOJA[p.prateleiras??0]??PRATELEIRAS_LOJA[0], prox=PRATELEIRAS_LOJA[(p.prateleiras??0)+1];
  const caixa=POSTOS_CAIXA_LOJA[(p.caixas??0)+1];
  const eCaixas=Math.max(0,e.postos);
  const ocupadas=e.emExposicao;
  return h('div',{class:'jogo-pilha'},
    card('Armazenamento e atendimento',texto('O estoque é o total guardado. A exposição é o que cabe nas prateleiras da loja. Compras e envases respeitam o espaço livre; garrafas antigas não são descartadas.'),
      h('div',{class:'jogo-stock-grid'},
        medidor('bottle','Estoque total',e.estoque,e.capacidade,e.pendentes ? e.pendentes+' garrafas a caminho, com espaço reservado' : e.sobras ? 'Estoque antigo acima do limite. Venda ou amplie para repor.' : e.livres+' espaços livres'),
        medidor('layers','Exposição',ocupadas,e.exposicao,Math.max(0,e.naLoja-ocupadas)+' na reserva da loja · '+e.naAdega+' na adega'),
        h('article',{class:'jogo-stock-meter'},h('span',{class:'jogo-stat-label'},icone('people',17),'Postos de caixa'),
          h('strong',{},String(eCaixas)+' de 3'),h('small',{},s.equipe.mercado+' atendente(s) contratados. Equipe e procura determinam o atendimento.')))),
    h('div',{class:'jogo-shop-upgrades'},
      card('Prateleiras e reserva',svg('rack','Estante com duas prateleiras de garrafas'),
        texto(atual.nome),
        e.equipamentosNoDeposito>0&&h('p',{class:'jogo-texto',role:'status'},e.equipamentosNoDeposito===1
          ? '1 móvel comprado aguarda espaço no depósito.' : e.equipamentosNoDeposito+' móveis comprados aguardam espaço no depósito.'),
        e.equipamentosNoDeposito>0&&botao('Organizar a loja',()=>jogo.abrirOrganizacao('mercado'),'estrutura-organizar'),
        prox ? texto('Próximo nível: '+prox.exposicao+' em exposição e '+prox.capacidade+' no estoque.') : texto('Nível máximo alcançado.'),
        prox && botao('Melhorar prateleiras · '+dinheiro(prox.custo),()=>jogo.acao(()=>melhorarPrateleirasLoja(s),
          'Não foi possível melhorar as prateleiras.'),'melhorar-prateleiras',s.caixa<prox.custo)),
      card('Caixas registradoras',svg('caixa','Registradora com visor e teclado'),
        texto('O caixa adicional amplia o atendimento quando há equipe. Melhorar o caixa reduz a espera.'),
        !s.equipamentos.caixa ? botao('Instalar caixa básico',()=>jogo.abrirCompras('equipamentos','mercado','equip-caixa'),'instalar-caixa-basico')
          : caixa ? botao('Comprar caixa adicional · '+dinheiro(caixa.custo),()=>jogo.acao(()=>comprarPostoCaixaLoja(s),
          'Confira o saldo e se a loja tem espaço para outro caixa.'),'comprar-caixa-adicional',s.caixa<caixa.custo)
            : texto('Todos os postos disponíveis estão instalados.'),
        s.equipamentos.caixa > 0 && botao('Ver melhorias do caixa',()=>jogo.abrirCompras('equipamentos','mercado','equip-caixa'),'ver-caixa'))),
    card('Planejar o movimento',texto(campanhaLoja(s) ? 'Campanha em curso. Confira a duração restante antes de investir novamente.' : 'A loja tem capacidade e equipe? Uma campanha ajuda a trazer mais clientes, mas não repõe estoque nem opera os caixas.'),
      h('div',{class:'jogo-acoes'},botao('Ver campanhas',()=>jogo.irTab('campanhas'),'estrutura-campanhas'),botao('Ver equipe da loja',()=>jogo.irTab('equipe','contratar-mercado'),'estrutura-equipe'))));
}

