import { h } from './dom.js';

const dinheiro=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2});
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

export function graficoGestao(s) {
  const dias=diasFinanceiros(s), escala=Math.max(1,...dias.flatMap(p=>[p.ganho,p.gasto]));
  const totais=dias.reduce((r,p)=>({ganho:r.ganho+p.ganho,gasto:r.gasto+p.gasto}),{ganho:0,gasto:0});
  const zerado=totais.ganho===0&&totais.gasto===0;
  const bar=(p,tipo)=>h('span',{class:'gestao-barra '+tipo,style:{'--altura':Math.min(100,100*p[tipo]/escala)+'%'}});
  return h('section',{class:'jogo-card gestao-financeiro'},
    h('div',{class:'gestao-card-topo'},h('div',{},h('h3',{},'Movimento do caixa'),h('p',{},dias.length>1?'Últimos '+dias.length+' dias, incluindo hoje':'Dia atual'))),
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
