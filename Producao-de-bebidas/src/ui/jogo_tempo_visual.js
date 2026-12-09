import {h} from './dom.js';

const ns='http://www.w3.org/2000/svg';
const rotulos={aberto:'Tempo aberto',calor:'Calor',estiagem:'Estiagem',chuva:'Chuva',temporal:'Temporal'};
const estacoes={verao:'Verão',outono:'Outono',inverno:'Inverno',primavera:'Primavera'};
const slug=v=>(typeof v==='string'?v:'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const climaValido=c=>!!c&&Object.hasOwn(rotulos,c.condicao);

export const chaveIconeTempo=c=>climaValido(c)?
  [c.dia,c.condicao,c.estacao,c.rotulo,c.minima,c.maxima,c.intensidade].join('|'):'';

function svgNo(tag,attrs={},...filhos) {
  const no=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))no.setAttribute(k,v);
  no.append(...filhos);
  return no;
}
const caminho=(d,tom='')=>svgNo('path',{d,class:tom});
const grupo=(nome,...filhos)=>svgNo('g',{class:nome},...filhos);
const sol=()=>grupo('tempo-sol',svgNo('circle',{cx:16,cy:14,r:5.35,class:'tempo-sol-miolo'}),
  caminho('M16 3.9v2.3m0 15.6v2.3M5.7 14h2.5m15.6 0h2.5M8.7 6.7l1.7 1.7m11.2 11.2 1.7 1.7M8.7 21.3l1.7-1.7M21.6 8.4l1.7-1.7','tempo-raios'));
const nuvem=()=>caminho('M8.1 20.6a4.25 4.25 0 0 1-.35-8.48A6.15 6.15 0 0 1 19.6 10a5.82 5.82 0 0 1 7.45 5.24 2.78 2.78 0 0 1-1.25 5.36Z','tempo-nuvem');
const onda=()=>grupo('tempo-ondas',caminho('M7.1 25.4c1.45-.85 2.8-1.07 4.28.02 1.5 1.12 3.13.83 4.63-.02 1.45-.85 2.86-.91 4.32.02 1.49 1 3 .92 4.57-.06','tempo-quente'),
  caminho('M8.8 28.3c1.15-.55 2.2-.55 3.54.2 1.4.79 2.86.67 4.31-.16 1.35-.78 2.43-.78 3.88.09','tempo-quente'));
const piso=()=>grupo('tempo-piso',caminho('M5 25.1 10.1 23l4.2 1.7 4.4-1.1 3.25 1.3 4.7-1.55M12.8 24.2l1.1 2.2-3.3 2.5m6.95-4.94 1.6 2.18 3.8 2','tempo-terra'));
const chuva=(forte=false)=>grupo('tempo-gotas',caminho(forte?'M8.8 23.35l-2.15 4.7m15.8-4.7-1.93 4.4':'M9.5 23.6l-1.75 4.3m7.53-4.3-1.75 4.3m7.55-4.3-1.75 4.3','tempo-agua'));
const simbolos={
  aberto:()=>[sol(),caminho('M7.4 27c3.1-.55 5.2-.47 8.1.22 2.1.48 4.27.53 6.45-.15','tempo-brisa')],
  calor:()=>[sol(),onda()],
  estiagem:()=>[svgNo('g',{transform:'translate(2.5 -3) scale(.83)'},sol()),piso()],
  chuva:()=>[nuvem(),chuva()],
  temporal:()=>[nuvem(),chuva(true),caminho('m17.7 18.6-4.35 6.1h3.4l-1.1 4.6 5.1-6.4h-3.6z','tempo-raio')],
};
const sinaisEstacao={
  verao:'M29 23.9v1m0 5.4v1M25.3 27.6h1m5.4 0h1m-5.2 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  outono:'M26.2 29.8c.2-3.4 3.6-5.1 6.2-5.2-.4 2.5-2.2 5.4-5.5 5.6m-.8.8 4-3.7',
  inverno:'M29.0 24.5v6.2m-2.75-4.67 5.5 3.16m-5.5 0 5.5-3.16',
  primavera:'M29 28.4v2.8m-.04-2.8c-3.68-.23-4-3.14-2.46-2.76-.02-1.56 1.8-1.72 2.47-.17 1.23-1.51 2.7-1.29 2.4.12 1.55-.31 1.64 2.46-2.41 2.81Z',
};

export function iconeTempo(clima,{compacto=false,animar=true,decorativo=false}={}) {
  if(!climaValido(clima))return null;
  const estacao=slug(clima.estacao), condicao=clima.condicao;
  const temperatura=Number.isFinite(clima.minima)&&Number.isFinite(clima.maxima)?
    'mínima '+clima.minima+' °C, máxima '+clima.maxima+' °C':null;
  const rotulo=[Number.isFinite(clima.dia)?'Dia '+clima.dia:null,estacoes[estacao],
    clima.rotulo||rotulos[condicao],temperatura].filter(Boolean).join(', ');
  const base=svgNo('svg',{viewBox:'0 0 36 36',width:'36',height:'36','aria-hidden':'true',focusable:'false',
    fill:'none','stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round'},...simbolos[condicao]());
  if(sinaisEstacao[estacao])base.append(grupo('tempo-estacao',
    svgNo('circle',{cx:29,cy:27.65,r:5.45,class:'tempo-estacao-fundo'}),
    caminho(sinaisEstacao[estacao],'tempo-estacao-sinal')));
  return h('span',{class:'tempo-icone','data-tempo':condicao,'data-estacao':estacao,'data-compacto':compacto,
    'data-animado':animar,'aria-hidden':decorativo?'true':null,role:decorativo?null:'img',
    'aria-label':decorativo?null:rotulo,title:decorativo?null:rotulo},base);
}
