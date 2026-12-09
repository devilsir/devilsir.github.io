import { h } from './dom.js';
import { EMBALAGENS_LOJA,embalagemLojaAtual,escolherEmbalagemLoja,perfilSilhuetaEmbalagem } from '../sim/embalagens_loja.js';

const locais={
  mercado:{nome:'Loja da adega',nota:'Sacolas e estojos para garrafas vendidas no caixa.'},
  praca:{nome:'Praça de alimentação',nota:'Embalagens para os pedidos levados do balcão.'}
};
const estilo=`
.jogo-embalagens{display:grid;gap:clamp(12px,2vw,20px);min-width:0}
.jogo-embalagens h3,.jogo-embalagens h4,.jogo-embalagens p{margin:0}
.jogo-embalagens .emb-apoio{font-size:.83rem;color:var(--jogo-aux);line-height:1.45}
.jogo-embalagens .emb-setor{display:grid;gap:10px;min-width:0}
.jogo-embalagens .emb-titulo{display:flex;align-items:start;justify-content:space-between;flex-wrap:wrap;gap:8px}
.jogo-embalagens .emb-titulo h4{font-size:1.1rem;margin-bottom:3px}
.jogo-embalagens .emb-grade{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.jogo-embalagens .emb-modelo{display:flex;flex-direction:column;align-items:start;gap:5px;min-width:0;text-align:left;color:var(--jogo-texto);font:inherit;cursor:pointer}
.jogo-embalagens .emb-modelo strong{line-height:1.17;font-size:.93rem}
.jogo-embalagens .emb-modelo small{line-height:1.21;color:var(--jogo-aux);font-size:.72rem}
.jogo-embalagens .emb-modelo[aria-pressed=true],.jogo-embalagens .emb-variar[aria-pressed=true]{border-color:var(--jogo-acento);box-shadow:inset 0 0 0 1px var(--jogo-acento)}
.jogo-embalagens .emb-modelo:focus-visible,.jogo-embalagens .emb-variar:focus-visible{outline:2px solid var(--jogo-acento);outline-offset:2px}
.jogo-embalagens .emb-figura,.jogo-embalagens .emb-figura svg{display:block;width:100%}
.jogo-embalagens .emb-figura{border-radius:7px;overflow:hidden;background:var(--jogo-linha)}
.jogo-embalagens .emb-variar{min-height:36px}
.jogo-embalagens .emb-atual{font-size:.79rem;color:var(--jogo-acento);line-height:1.25;margin:0}
@media(max-width:660px){.jogo-embalagens .emb-grade{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
const hex=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
const shade=(c,f)=>hex([16,8,0].reduce((a,i)=>a+(Math.round(((c>>i)&255)*f)<<i),0));
function ilustrar(m){
  const w=m.w*190,alt=m.h*166,prof=m.d*68;
  const fundo=87, topo=fundo-alt, x=89;
  const forma=perfilSilhuetaEmbalagem(m.forma);
  const d=forma.map(([u,v],i)=>(i?'L':'M')+(x+u*w).toFixed(1)+' '+(topo+v*alt).toFixed(1)).join(' ')+'Z';
  const corpo=hex(m.cor[0]),marca=hex(m.marca),alca=hex(m.alca);
  const y=topo+alt*.56;
  const lados=`<path d="${d}" transform="translate(${prof} -5)" fill="${shade(m.cor[0],.64)}"/>`;
  const fenda=m.pegador==='rasgo'?`M${x-w*.13} ${topo+7}h${w*.26}v6h${-w*.26}Z`:'';
  const frente=`<path d="${d}${fenda}" fill="${corpo}" fill-rule="evenodd" stroke="${shade(m.cor[0],.76)}" stroke-width="1.4" stroke-linejoin="round"/>`;
  const alturaAlca=m.pegador==='arco'?25:16;
  const curva=(a,b,t)=>`<path d="M${a} ${topo+b}Q${x} ${Math.max(3,topo-alturaAlca)} ${t} ${topo+b}" fill="none" stroke="${alca}" stroke-width="${m.pegador==='dupla'?4.8:3.2}" stroke-linecap="round"/>`;
  const tiras=m.pegador==='rasgo'?'':m.pegador==='arco'?curva(x-w*.41,1,x+w*.41):curva(x-w*.31+prof*.28,-2,x+w*.31+prof*.28)+curva(x-w*.29,2,x+w*.29);
  let detalhe='';
  if(m.forma==='estojo')detalhe=`<path d="M${x-w*.29} ${topo+2}v${alt-4}M${x-w*.48} ${y-10}h${w*.96}" stroke="${marca}" stroke-width="4"/><path d="M${x-4} ${y+8}h${w*.30}" stroke="${marca}" stroke-width="2"/>`;
  else if(m.forma==='cesta')detalhe=[.31,.48,.65,.81].map((v,i)=>`<path d="M${x-w*(.44-i*.026)} ${topo+alt*v}h${w*(.88-i*.052)}" stroke="${marca}" stroke-width="2.7"/>`).join('')+`<path d="M${x-w*.26} ${topo+2}l${w*.12} ${alt-5}M${x} ${topo+2}v${alt-4}M${x+w*.26} ${topo+2}l${-w*.12} ${alt-5}" stroke="${alca}" stroke-width="1.9"/>`;
  else if(m.forma==='tecido')detalhe=`<path d="M${x-w*.41} ${fundo-7}h${w*.82}l${-w*.04} 5h${-w*.74}z" fill="${alca}"/><path d="M${x-w*.17} ${y-6}h${w*.34}v11h${-w*.34}z" fill="${marca}"/>`;
  else if(m.forma==='triangular')detalhe=`<path d="M${x-w*.48} ${topo+alt*.245}h${w*.96}" stroke="${alca}" stroke-width="1.4"/><rect x="${x-w*.39}" y="${y-2}" width="${w*.78}" height="8" fill="${marca}"/><path d="M${x-w*.20} ${y+2}h${w*.40}" stroke="${alca}" stroke-width="1"/>`;
  else if(m.id==='papel')detalhe=[-8,0,8].map(dx=>`<path d="M${x+dx} ${y-6}l5 5-5 5-5-5Z" fill="${marca}"/>`).join('')+`<path d="M${x-w*.40} ${y+9}h${w*.80}" stroke="${marca}" stroke-width="2"/>`;
  else detalhe=`<rect x="${x-w*.24}" y="${y-10}" width="${w*.48}" height="18" rx="2" fill="${marca}"/><path d="M${x-w*.14} ${y-4}h${w*.28}m${-w*.245} 6h${w*.21}" stroke="#f5d2a2" stroke-width="1.4"/>`;
  const gargalo=m.id==='kraft'?`<path d="M${x+9} ${topo+2}V${topo-11}" stroke="#795153" stroke-width="7" stroke-linecap="round"/>`:'';
  return `<svg viewBox="0 0 180 98" aria-hidden="true" focusable="false"><path fill="#e9dfc8" d="M0 0H180V98H0Z"/><circle fill="#dfd2b8" cx="90" cy="49" r="42"/><path d="M17 88H163" stroke="#c9b899"/><ellipse cx="92" cy="89" rx="${w*.69}" ry="4" fill="#b5a585" opacity=".48"/>${lados}${gargalo}${frente}${detalhe}${tiras}</svg>`;
}
export function montarEmbalagensLoja(raiz,s,aoAlterar=()=>{}){
  if(!raiz)return null;
  const secao=h('section',{class:'jogo-embalagens'},h('style',{},estilo),
    h('div',{},h('h3',{},'Embalagens de venda'),h('p',{class:'emb-apoio'},'Escolha o que os clientes levam nas mãos após comprar. Isso não altera o preço nem o produto.')));
  for(const [local,lista] of Object.entries(EMBALAGENS_LOJA)){
    const atual=h('p',{class:'emb-atual','aria-live':'polite'});
    const problema=h('small',{class:'emb-apoio',role:'status',hidden:true});
    const botoes=[];
    const escolher=id=>{
      const anterior=embalagemLojaAtual(s,local).id;
      if(anterior===id || !escolherEmbalagemLoja(s,local,id))return;
      let salvo=true;
      try { salvo=aoAlterar({local,modelo:id})!==false; }
      catch { salvo=false; }
      if(!salvo)escolherEmbalagemLoja(s,local,anterior);
      problema.hidden=salvo;
      problema.textContent=salvo?'':'Não foi possível salvar. A escolha anterior foi mantida.';
      pintar();
    };
    const pintar=()=>{
      const estado=embalagemLojaAtual(s,local);
      atual.textContent='No balcão: '+estado.nome;
      for(const bt of botoes)bt.setAttribute('aria-pressed',String(bt.dataset.modelo===estado.id));
    };
    const grade=h('div',{class:'emb-grade',role:'group','aria-label':'Modelos de '+locais[local].nome},...lista.map(m=>{
      const bt=h('button',{class:'jogo-card emb-modelo',type:'button','data-modelo':m.id,
        'data-jogo-foco':'embalagem-'+local+'-'+m.id,onclick:()=>escolher(m.id)},
        h('span',{class:'emb-figura',html:ilustrar(m)}),
        h('strong',{},m.nome),h('small',{},m.resumo));
      botoes.push(bt);return bt;
    }));
    const variar=h('button',{type:'button',class:'bt emb-variar','data-modelo':'variar',
      'data-jogo-foco':'embalagem-'+local+'-variar',onclick:()=>escolher('variar')},'Variar por cliente');
    botoes.push(variar);pintar();
    secao.append(h('article',{class:'jogo-card emb-setor'},h('div',{class:'emb-titulo'},
      h('div',{},h('h4',{},locais[local].nome),h('p',{class:'emb-apoio'},locais[local].nota)),variar),grade,atual,problema));
  }
  raiz.replaceChildren(secao);
  return secao;
}
