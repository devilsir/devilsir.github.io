import {h,toast} from './dom.js';
import {CAMPANHAS_LOJA,campanhaLoja} from '../sim/progressao_loja.js';
import {contratarCampanhaLoja,horaSolar,SEGUNDOS_DIA} from '../sim/vinicola.js';

const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:2});
const percent=new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:0});
const paleta={
  jornal:{etiqueta:'EDIÇÃO IMPRESSA',nota:'Um anúncio na folha local apresenta a loja aos leitores da região.'},
  radio:{etiqueta:'BOLETIM DA MANHÃ',nota:'O nome da loja vai ao ar no intervalo da programação local.'},
  tv:{etiqueta:'VITRINE NA TELA',nota:'Um comercial mostra a vinícola e convida o público da região a visitar a loja.'},
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const estilos = [
  '.jogo-campanhas{display:grid;gap:clamp(12px,2vw,20px);min-width:0}',
  '.jogo-campanhas .camp-apresentacao{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:12px}',
  '.jogo-campanhas .camp-apresentacao h3{font-size:clamp(19px,3vw,27px);line-height:1.14;margin:3px 0 5px}',
  '.jogo-campanhas .camp-sobrelinha,.jogo-campanhas .camp-etiqueta{display:block;color:var(--jogo-acento);font-size:.68rem;font-weight:850;letter-spacing:.085em;text-transform:uppercase}',
  '.jogo-campanhas .camp-saldo{display:grid;gap:3px;min-width:6rem;align-self:start;text-align:right;font-variant-numeric:tabular-nums}',
  '.jogo-campanhas .camp-saldo span,.jogo-campanhas .camp-nota{color:var(--jogo-aux);font-size:.78rem}',
  '.jogo-campanhas .camp-saldo strong{font-size:1rem;white-space:nowrap}',
  '.jogo-campanhas .camp-grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr));gap:clamp(10px,2vw,17px)}',
  '.jogo-campanhas .camp-card{display:grid;grid-template-rows:auto auto 1fr auto auto;gap:9px;padding:10px;min-width:0}',
  '.jogo-campanhas .camp-card[data-ativa="true"]{border-color:var(--jogo-acento);box-shadow:inset 0 0 0 1px var(--jogo-acento)}',
  '.jogo-campanhas .camp-ilustracao{width:100%;height:auto;display:block;aspect-ratio:2.28;border-radius:6px;overflow:hidden}',
  '.jogo-campanhas .camp-card h4{font-size:1.21rem;margin:3px 0 0;line-height:1.13}',
  '.jogo-campanhas .camp-nota{margin:0;line-height:1.45}',
  '.jogo-campanhas .camp-fatos{margin:0;display:grid;grid-template-columns:minmax(max-content,1fr) minmax(max-content,1fr);gap:7px 8px;border-top:1px solid var(--jogo-linha);padding-top:8px}',
  '.jogo-campanhas .camp-fatos div{display:grid;gap:3px;min-width:0}',
  '.jogo-campanhas .camp-fatos dt{color:var(--jogo-aux);font-size:.72rem}',
  '.jogo-campanhas .camp-fatos dd{margin:0;font-weight:750;color:var(--jogo-texto);font-variant-numeric:tabular-nums}',
  '.jogo-campanhas .camp-fatos [data-bonus] dd{color:var(--jogo-acento)}',
  '.jogo-campanhas .camp-fatos [data-custo]{grid-column:1/-1}',
  '.jogo-campanhas .camp-contratar{min-height:42px;max-width:100%;width:100%;white-space:normal}',
  '.jogo-campanhas .camp-botao-grupo{display:grid;gap:4px}',
  '.jogo-campanhas .camp-status{display:grid;gap:5px;border-left:4px solid var(--jogo-acento);line-height:1.42}',
  '.jogo-campanhas .camp-status strong{font-size:.98rem}',
  '.jogo-campanhas .camp-status progress{display:block;width:min(100%,430px);height:.48rem;accent-color:var(--jogo-acento);margin-top:2px}',
  '.jogo-campanhas .camp-status:focus-visible{outline:2px solid var(--jogo-acento);outline-offset:3px}',
  '@media (max-width:480px){.jogo-campanhas .camp-apresentacao{grid-template-columns:1fr;gap:8px}.jogo-campanhas .camp-saldo{text-align:left;justify-self:start}.jogo-campanhas .camp-fatos{grid-template-columns:1fr 1fr}.jogo-campanhas .camp-ilustracao{max-height:165px}}',
].join('\n');

function svg(tag,attrs={},...filhos) {
  const n=document.createElementNS(SVG_NS,tag);
  for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
  for(const f of filhos.flat()) if(f!=null)n.append(typeof f==='string'?document.createTextNode(f):f);
  return n;
}
const ret=(x,y,width,height,fill,extra={})=>svg('rect',{x,y,width,height,fill,...extra});
const arco=(d,stroke,extra={})=>svg('path',{d,stroke,fill:'none','stroke-width':2,...extra});
const forma=(d,fill,extra={})=>svg('path',{d,fill,...extra});
const disco=(cx,cy,r,fill,extra={})=>svg('circle',{cx,cy,r,fill,...extra});
const texto=(x,y,valor,extra={})=>svg('text',{x,y,fill:'#22352a','font-weight':850,'font-family':'system-ui, sans-serif',...extra},valor);

function jornal(){
  const c='#fff0cc', tinta='#345243', papel='#f8e6bc';
  return [
    ret(0,0,400,175,'#dcbe89'),
    ...[10,25,40,55,70,85,100,115,130,145,160].map(y=>arco('M0 '+y+'H400','#724f3a',{'stroke-opacity':.12,'stroke-width':1})),
    forma('M27 124Q67 89 111 111L146 154L91 175H0V146Z','#bf9867'),
    disco(340,65,59,'#ead09a'),arco('M288 65H392M340 12V118','#987955',{'stroke-opacity':.56}),
    svg('g',{transform:'translate(84 13) rotate(-7 112 68)'},
      ret(12,11,241,148,'#826341',{rx:4,opacity:.27}),
      forma('M9 0H243V121L218 148H9Q0 148 0 137V8Q0 0 9 0Z',papel,{stroke:'#9a7b56','stroke-width':2}),
      forma('M218 148V126Q218 120 225 120H243Z','#d5b483'),
      ret(14,15,216,2,tinta),
      texto(22,39,'FOLHA DO VALE',{'font-size':25,'font-family':'Georgia, serif',fill:'#263e33','letter-spacing':.45}),
      texto(24,54,'ECONOMIA DA REGIÃO',{'font-size':8,fill:'#704f3d','letter-spacing':1.9}),
      ret(15,60,212,1,tinta),
      ret(16,72,71,57,'#95ae85'),
      forma('M17 107Q34 102 47 87Q62 73 88 90V130H17Z','#637750'),
      forma('M17 125Q50 106 84 110V130H17Z','#c2a15f'),
      forma('M49 81L55 71L58 71L61 81V103H49Z','#354f3c'),
      ret(51,89,8,8,c),
      ...[77,84,91,98,105,112,119].map((y,i)=>ret(97,y,i===0?121:i%2?99:118,2,i===0?'#315240':'#927657')),
      ret(16,135,184,1,'#977e5c')),
    forma('M355 141C373 128 385 117 398 113V153C381 166 369 170 347 171Z','#a66c52'),
    ...[[359,145],[375,141],[382,153],[365,158],[390,135]].map(([x,y],i)=>disco(x,y,7,i%2?'#5d4447':'#6d4a58')),
  ];
}

function radio(){
  return [
    ret(0,0,400,175,'#225349'),disco(199,91,104,'#376a55'),
    ...[52,67,84,102].map(r=>disco(199,91,r,'none',{stroke:'#9fbda2','stroke-width':1.1,'stroke-opacity':.47})),
    arco('M17 59H59L71 36L87 93L103 70H124M278 67H295L311 42L332 93L346 63H381','#dbb274',{'stroke-width':3.2,'stroke-linejoin':'round'}),
    arco('M91 49L62 14M67 17L92 48','#d5b98a',{'stroke-width':4,'stroke-linecap':'round'}),
    disco(61,13,3.5,'#e9ca96'),
    ret(88,54,230,105,'#183e35',{rx:15,opacity:.65}),
    ret(81,47,230,103,'#96734b',{rx:13,stroke:'#ebc984','stroke-width':3}),
    ret(91,57,210,83,'#d6af72',{rx:8}),
    ret(103,68,86,60,'#33372b',{rx:7}),
    ...[0,1,2,3,4].flatMap(i=>[0,1,2,3].map(j=>disco(115+i*15,78+j*13,2.1,'#7f8861'))),
    ret(200,67,89,26,'#3d5040',{rx:3}),
    arco('M206 82H280M210 77V84M221 77V84M232 77V84M243 77V84M254 77V84M265 77V84M276 77V84','#dcb776',{'stroke-width':1.15}),
    arco('M244 70V88','#eaa87f',{'stroke-width':2.7}),
    ...[218,264].map(x=>svg('g',{},disco(x,112,13,'#5e6146',{stroke:'#f1d099','stroke-width':1.6}),disco(x,112,8,'#304840'),arco('M'+x+' 107V111','#f2ca8e',{'stroke-width':1.4}))),
    arco('M103 150L97 158H123L126 150M268 150L272 158H296L290 150','#322e28',{'stroke-width':4}),
    texto(156,163,'RÁDIO DO VALE',{'font-size':13,fill:'#d4ddd0','letter-spacing':2.8}),
  ];
}

function tv(){
  const pixels=[[11,24],[49,68],[371,47],[344,143],[28,130],[377,125],[67,143],[323,27],[49,35],[352,79]];
  return [
    ret(0,0,400,175,'#53616f'),
    forma('M0 136L101 41L147 100L176 175H0Z','#647a82'),
    forma('M290 21L400 81V175H270L304 111Z','#425964'),
    ...pixels.map(([x,y],i)=>ret(x,y,i%2?14:7,i%2?4:7,i%2?'#a8beaa':'#e6a16d',{opacity:.75})),
    arco('M178 45L153 16M180 44L215 11','#f0d29c',{'stroke-width':4,'stroke-linecap':'round'}),
    disco(153,16,4,'#dfb57d'),disco(215,11,4,'#dfb57d'),
    ret(104,53,199,110,'#273c43',{rx:13,opacity:.55}),
    ret(98,46,199,110,'#9b6548',{rx:13,stroke:'#e1ba85','stroke-width':2}),
    ret(108,54,179,94,'#78523c',{rx:10}),
    ret(115,62,126,77,'#344a46',{rx:14}),
    ret(123,68,110,63,'#d5c795',{rx:10}),
    disco(174,83,10,'#efab71'),
    forma('M124 99Q147 84 167 97Q196 81 223 97L233 111V121Q233 131 222 131H133Q123 131 123 119Z','#69845c'),
    forma('M128 119Q172 101 232 111V121Q232 130 222 131H134Q128 130 128 119Z','#c1a369'),
    arco('M130 121Q176 103 226 113M136 129Q184 109 228 119','#394f45',{'stroke-width':1.7}),
    forma('M185 95H200L204 104V120H181V104Z','#e9d6a1',{stroke:'#41584a','stroke-width':1.2}),
    ret(187,108,11,7,'#6a8864'),
    ...[81,105].map(y=>svg('g',{},disco(264,y,9,'#293c3b',{stroke:'#dbb07c','stroke-width':1.8}),arco('M264 '+(y-5)+'V'+(y-1),'#f1d6a0',{'stroke-width':1.2}))),
    ...[120,124,128,132].map(y=>arco('M253 '+y+'H277','#583c35',{'stroke-width':1.5})),
    arco('M124 157L118 164M267 157L274 164','#342d2c',{'stroke-width':5,'stroke-linecap':'round'}),
  ];
}

const ilustracoes={jornal,radio,tv};
function midia(id) {
  return svg('svg',{viewBox:'0 0 400 175',class:'camp-ilustracao',role:'presentation','aria-hidden':'true',focusable:'false'},
    ...(ilustracoes[id]?.()??[]));
}
const dias=n=>n+' '+(n===1?'dia':'dias');
const dado=(label,valor,attr={})=>h('div',attr,h('dt',{},label),h('dd',{},valor));

function exibirPrazo(campanha){
  if(!Number.isFinite(campanha?.ateTempo))return null;
  const n=Math.floor(horaSolar({tempo:campanha.ateTempo})*60);
  const hora=String(Math.floor(n/60)).padStart(2,'0');
  const min=String(n%60).padStart(2,'0');
  return 'dia '+(Math.floor(campanha.ateTempo/SEGUNDOS_DIA)+1)+', às '+hora+':'+min;
}
function status(s,atual){
  const fim=exibirPrazo(atual);
  const registro=s.progressaoLoja?.campanha;
  const acabou=Number.isFinite(registro?.ateTempo)?registro.ateTempo<=s.tempo:registro?.ateDia<=s.dia;
  const anterior=!atual&&acabou?CAMPANHAS_LOJA[registro.id]:null;
  const duracao=atual?atual.dias*SEGUNDOS_DIA:0;
  const rodado=atual?(Number.isFinite(atual.ateTempo)?duracao-(atual.ateTempo-s.tempo):(atual.dias-atual.restantes)*SEGUNDOS_DIA):0;
  return h('section',{class:'jogo-card camp-status',role:'status','aria-live':'polite',tabindex:-1,'data-jogo-foco':'status-campanha'},
    h('strong',{},atual ? atual.nome+' · No ar' : anterior ? anterior.nome+' · Encerrada' : 'Nenhuma campanha no ar'),
    h('p',{class:'camp-nota'},atual ? (fim?'Termina no '+fim+' no relógio do jogo.':'Restam até '+dias(atual.restantes)+' de jogo.')
      : anterior?'O período contratado terminou. Você já pode contratar outra mídia.':'A loja aceita uma campanha por vez. A divulgação começa na hora da contratação.'),
    atual && h('progress',{max:duracao,value:Math.min(duracao,Math.max(0,rodado)),
      'aria-label':'Andamento da campanha'}),
  );
}

export function painelCampanhas(jogo,s){
  const atual=campanhaLoja(s);
  return h('div',{class:'jogo-campanhas'},
    h('style',{},estilos),
    h('section',{class:'jogo-card camp-apresentacao'},
      h('div',{},h('span',{class:'camp-sobrelinha'},'DIVULGAÇÃO LOCAL'),h('h3',{},'Campanhas da loja'),
        h('p',{class:'camp-nota'},'Jornal, rádio e TV trazem mais visitas à loja durante o período contratado. O aumento de público não garante vendas sem estoque.')),
      h('div',{class:'camp-saldo'},h('span',{},'Caixa disponível'),h('strong',{},moeda.format(s.caixa??0)))),
    status(s,atual),
    h('section',{class:'camp-grade','aria-label':'Canais de divulgação'},...Object.entries(CAMPANHAS_LOJA).map(([id,canal])=>{
      const texto=paleta[id]??{etiqueta:'DIVULGAÇÃO LOCAL',nota:''};
      const ativa=atual?.id===id, semSaldo=s.caixa<canal.custo;
      const motivo=ativa?'Esta campanha já está no ar.':atual?'Aguarde a campanha atual encerrar.':semSaldo?'Saldo insuficiente.':null;
      const botao=ativa?'Campanha ativa':atual?'Aguardando término':'Contratar '+canal.nome;
      return h('article',{class:'jogo-card camp-card','data-ativa':String(ativa)},
        midia(id),h('div',{},h('span',{class:'camp-etiqueta'},texto.etiqueta),h('h4',{},canal.nome)),
        h('p',{class:'camp-nota'},texto.nota),
        h('dl',{class:'camp-fatos'},dado('Duração',dias(canal.dias)),dado('Mais visitas','+'+percent.format(canal.bonus),{'data-bonus':true}),
          dado('Investimento',moeda.format(canal.custo),{'data-custo':true})),
        h('div',{class:'camp-botao-grupo'},
          h('button',{type:'button',class:'bt camp-contratar'+(!motivo?' jogo-principal':''),
            disabled:!!motivo,'data-jogo-foco':'campanha-'+id,onclick:()=>{
              let ok=false;
              jogo.acao(()=>{ok=contratarCampanhaLoja(s,id);return ok;},'Confira o saldo e se já existe uma campanha ativa.');
              if(ok){
                const contratada=campanhaLoja(s);
                if(contratada)toast(contratada.nome+' no ar.');
                jogo.focar?.('status-campanha');
              }
            }},botao),
          motivo&&h('small',{class:'camp-nota'},motivo)));
    })));
}
