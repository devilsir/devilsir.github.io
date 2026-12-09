import { h } from './dom.js';
import { icone } from './icones.js';
import { estoqueLoja } from '../sim/progressao_loja.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';

const dinheiro=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2});
const inteiro=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
const liquido=(lista=[])=>lista.reduce((n,l)=>n+(Number(l.litros)||0),0);
const totalSaidas=(r)=>r?.saidas?.reduce((n,l)=>n+(Number(l.qtd)||0),0)??0;
const numero=v=>Number.isFinite(v)?Math.max(0,v):0;
const moeda=v=>dinheiro.format(v);

export function diasFinanceiros(s) {
  const ultimos=new Map();
  for(const r of s.relatorios??[])if(Number.isInteger(r.dia)&&r.dia<s.dia&&!ultimos.has(r.dia))
    ultimos.set(r.dia,{dia:r.dia,ganho:numero(r.entradas),gasto:numero(totalSaidas(r)),hoje:false});
  const atual={dia:s.dia,ganho:numero(s.movimentoDia?.entradas),gasto:numero(totalSaidas(s.movimentoDia)),hoje:true};
  return [...[...ultimos.values()].sort((a,b)=>a.dia-b.dia).slice(-6),atual];
}

const ARTE={
  garrafas:'<path d="M4 35h65m-65 3h65M9 39v6m56-6v6" fill="none" stroke="#9b684c" stroke-width="3"/><path fill="#6d9e82" d="M17 8h5v11l4 4v12H13V23l4-4zm18-5h6v12l5 4v16H30V19l5-4zm18 10h5v10l4 3v9H49v-9l4-3z"/><path fill="#d6bd86" d="M13 26h13v6H13zm17-4h16v9H30zm19 7h13v4H49z"/>',
  safras:'<path d="M8 35h61M16 14h24m-12 0v20m29-24v25m-12-20h24" stroke="#b39570" stroke-width="3" fill="none"/><path d="M13 16c6-10 13-9 17 0-6 3-12 3-17 0zm20 2c5-10 10-9 14-1-4 4-9 4-14 1zm17-3c5-7 10-8 18-1-5 4-11 5-18 1z" fill="#78a67b"/><g fill="#a76e8e"><circle cx="22" cy="24" r="5"/><circle cx="31" cy="25" r="5"/><circle cx="26" cy="32" r="5"/><circle cx="56" cy="23" r="5"/><circle cx="63" cy="24" r="5"/><circle cx="59" cy="31" r="5"/></g>',
  equipe:'<path d="M7 38v-6c0-6 5-10 10-10s10 4 10 10v6zm24 0v-9c0-7 6-11 12-11s12 4 12 11v9zm27 0v-5c0-5 4-9 9-9l6 5v9z" fill="#7a99b6"/><g fill="#dbba95"><circle cx="17" cy="15" r="6"/><circle cx="43" cy="10" r="7"/><circle cx="65" cy="17" r="5"/></g>',
  receita:'<path fill="#8e7553" d="M22 5h31v37H22z"/><path fill="#e9d4a4" d="M25 8h25v30H25z"/><path fill="#a18c69" d="M30 4h15v7H30zm0 15h15v2H30zm0 5h15v2H30zm0 5h11v2H30z"/>',
};
const arte=(id)=>h('span',{class:'gestao-miniatura','aria-hidden':'true',
  html:'<svg viewBox="0 0 76 46" focusable="false">'+ARTE[id]+'</svg>'});

export function graficoGestao(s,verRelatorios) {
  const dias=diasFinanceiros(s), escala=Math.max(1,...dias.flatMap(p=>[p.ganho,p.gasto]));
  const totais=dias.reduce((r,p)=>({ganho:r.ganho+p.ganho,gasto:r.gasto+p.gasto}),{ganho:0,gasto:0});
  const zerado=totais.ganho===0&&totais.gasto===0;
  const bar=(p,tipo)=>h('span',{class:'gestao-barra '+tipo,style:{'--altura':Math.min(100,100*p[tipo]/escala)+'%'}});
  return h('section',{class:'jogo-card gestao-financeiro'},
    h('div',{class:'gestao-card-topo'},h('div',{},h('h3',{},'Movimento do caixa'),h('p',{},dias.length>1?'Últimos '+dias.length+' dias, incluindo hoje':'Dia atual')),
      h('button',{type:'button',class:'bt mini',onclick:verRelatorios},'Relatórios',icone('arrowRight',14))),
    zerado
      ? h('p',{class:'gestao-vazio'},'As barras aparecem aqui depois da primeira receita ou despesa.')
      : h('div',{class:'gestao-barras-visao'},
        h('ul',{class:'gestao-grafico','aria-label':'Entradas e saídas por dia'},
          ...dias.map(p=>{
            const dica=(p.hoje?'Hoje':'Dia '+p.dia)+': entradas '+moeda(p.ganho)+', saídas '+moeda(p.gasto);
            return h('li',{tabindex:'0','aria-label':dica,title:dica,'data-hoje':String(p.hoje)},
              h('div',{class:'gestao-par-barras','aria-hidden':'true'},bar(p,'ganho'),bar(p,'gasto')),
              h('small',{'aria-hidden':'true'},p.hoje?'Hoje':'D'+p.dia));
          })),
        h('p',{class:'gestao-legenda'},h('span',{},h('i',{class:'ganho'}),'Entradas'),h('span',{},h('i',{class:'gasto'}),'Saídas'))),
    h('div',{class:'gestao-resultado','data-negativo':String(totais.ganho<totais.gasto)},
      h('span',{},dias.length>1?'Saldo no período':'Resultado de hoje'),h('strong',{},moeda(totais.ganho-totais.gasto))));
}

export function painelGestaoRapida(jogo,s) {
  const estoque=estoqueLoja(s), litros=liquido(s.pronto), ativos=(s.fermentando?.length??0)+Object.keys(s.fermentados?.lotes??{}).length;
  const equipe=Object.values(s.equipe??{}).reduce((n,v)=>n+numero(v),0);
  const ultimas=s.eventos?.find(e=>e.titulo?.startsWith('Loja · ')||e.titulo?.startsWith('Praça · '));
  const cards=[
    ['garrafas','Estoque da loja',inteiro.format(estoque.estoque)+' garrafas',inteiro.format(estoque.livres)+' vagas no estoque','Repor bebidas',()=>jogo.abrirCompras('atacado'),estoque.estoque/Math.max(1,estoque.capacidade)],
    ['safras','Produção',inteiro.format(ativos)+(ativos===1?' lote ativo':' lotes ativos'),inteiro.format(litros)+' L prontos para envase','Acompanhar safras',()=>jogo.irTab('safras')],
    ['equipe','Equipe',inteiro.format(equipe)+(equipe===1?' funcionário':' funcionários'),'Contratação e treinamento','Gerir equipe',()=>jogo.irTab('equipe')],
    ['receita','Receita em uso',BEBIDAS[s.produto]?.nome??'Bebida da casa','Ajuste o próximo lote','Editar receita',()=>jogo.irTab('receitas')],
  ];
  return h('div',{class:'gestao-painel'},
    h('section',{class:'jogo-card gestao-rapida'},h('h3',{},'Atalhos de operação'),
      h('div',{class:'gestao-kpis'},...cards.map(([id,titulo,valor,desc,acao,fn,ocupacao])=>
        h('button',{type:'button',class:'gestao-kpi','data-card':id,onclick:fn,'aria-label':acao+': '+valor},
          arte(id),h('span',{class:'gestao-kpi-rotulo'},titulo),h('strong',{},valor),h('small',{},desc),
          Number.isFinite(ocupacao)&&h('span',{class:'gestao-estoque-barra',role:'img','aria-label':Math.min(100,Math.round(ocupacao*100))+'% da capacidade ocupada',
            style:{'--ocupado':Math.min(100,ocupacao*100)+'%'}}),
          h('span',{class:'gestao-kpi-acao'},acao,icone('arrowRight',15)))))),
    graficoGestao(s,()=>jogo.irTab('relatorios')),
    ultimas&&h('button',{type:'button',class:'gestao-ultima',onclick:()=>jogo.irTab('eventos')},icone(ultimas.variacao<0?'alert':'flag',18),
      h('span',{},h('strong',{},'Avaliação mais recente'),h('small',{},ultimas.titulo+' · '+ultimas.nota)),icone('arrowRight',17)));
}
