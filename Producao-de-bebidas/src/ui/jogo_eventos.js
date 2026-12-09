import { h,toast } from './dom.js';
import { horaSolar } from '../sim/tempo_vinicola.js';
import { DIA_GESTAO,EVENTOS_GESTAO,bonusProcuraGestao,dispensarEventoGestao,eventoGestaoPendente,historicoEventosGestao,resolverEventoGestao } from '../sim/eventos_gestao.js';

const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const pct=new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:0});
const estilo=`
.jogo-gestao-eventos{display:grid;gap:12px;min-width:0;margin:0 0 14px;}
.jogo-gestao-eventos h3,.jogo-gestao-eventos h4,.jogo-gestao-eventos p{margin:0;}
.jogo-gestao-eventos .gestao-evt-chamada{display:grid;gap:7px;border-top:3px solid var(--jogo-acento);}
.jogo-gestao-eventos .gestao-evt-chamada h3{font-size:clamp(1.12rem,3vw,1.5rem);}
.jogo-gestao-eventos .gestao-evt-tag{color:var(--jogo-acento);font-size:.72rem;font-weight:750;letter-spacing:.08em;text-transform:uppercase;}
.jogo-gestao-eventos .gestao-evt-prazo,.jogo-gestao-eventos .gestao-evt-secundario{color:var(--jogo-aux);font-size:.79rem;line-height:1.45;}
.jogo-gestao-eventos .gestao-evt-cartoes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;margin-top:5px;}
.jogo-gestao-eventos .gestao-evt-opcao{display:grid;grid-template-rows:auto 1fr auto auto;gap:7px;min-width:0;}
.jogo-gestao-eventos .gestao-evt-opcao h4{font-size:1rem;line-height:1.26;}
.jogo-gestao-eventos .gestao-evt-opcao button{min-height:44px;white-space:normal;}
.jogo-gestao-eventos .gestao-evt-efeitos{display:flex;flex-wrap:wrap;gap:5px;}
.jogo-gestao-eventos .gestao-evt-efeitos li{list-style:none;border:1px solid var(--jogo-linha);border-radius:99px;padding:3px 7px;line-height:1.3;font-size:.73rem;}
.jogo-gestao-eventos ul{padding:0;margin:0;}
.jogo-gestao-eventos .gestao-evt-hist{display:grid;gap:7px;}
.jogo-gestao-eventos .gestao-evt-hist ul{list-style:none;display:grid;gap:6px;}
.jogo-gestao-eventos .gestao-evt-hist li{padding-top:6px;border-top:1px solid var(--jogo-linha);}
.jogo-gestao-eventos .gestao-evt-hist li span,.jogo-gestao-eventos .gestao-evt-notas{display:block;}
`;
const valor=(n,f)=>n>0?'+'+f(n):n<0?'−'+f(-n):f(0);
const unidade=n=>n+' '+(n===1?'dia':'dias');
const dia=t=>Math.floor(t/DIA_GESTAO)+1;
function prazo(t){
  const minutos=Math.floor(horaSolar({tempo:t})*60);
  return 'dia '+dia(t)+', às '+String(Math.floor(minutos/60)).padStart(2,'0')+':'+String(minutos%60).padStart(2,'0');
}
function impactos(o){
  const e=o.efeito;
  return h('ul',{class:'gestao-evt-efeitos','aria-label':'Impactos da decisão'},
    h('li',{},e.caixa?valor(e.caixa,moeda.format)+' em caixa':'Sem custo'),
    h('li',{},valor(e.reputacao,x=>x+' pts de reputação')),
    !!e.procura&&h('li',{},valor(e.procura,pct.format)+' de procura por '+unidade(e.dias)));
}
function opcoes(jogo,s,evento){
  return h('div',{class:'gestao-evt-cartoes','aria-label':'Opções do evento'},...evento.opcoes.map(o=>{
    const semSaldo=s.caixa+o.efeito.caixa<0;
    return h('article',{class:'jogo-card gestao-evt-opcao'},
      h('h4',{},o.titulo),h('p',{class:'gestao-evt-secundario'},o.texto),impactos(o),
      h('div',{},h('button',{type:'button',class:'bt',disabled:semSaldo,'data-jogo-foco':'decidir-gestao-'+o.id,
        onclick:()=>{
          let ok=false;
          jogo.acao(()=>{ok=resolverEventoGestao(s,o.id);return ok;},'Confira o saldo ou se o prazo da decisão já terminou.');
          if(ok){toast('Decisão registrada: '+o.titulo+'.');if(!jogo.encerrarPausaEvento?.())jogo.focar?.('andamento-gestao');}
        }},'Escolher esta opção'),
        semSaldo&&h('small',{class:'gestao-evt-notas gestao-evt-secundario'},'Saldo insuficiente.')));
  }));
}
function registroLinha(r){
  const def=EVENTOS_GESTAO[r.id];
  const o=def?.opcoes.find(c=>c.id===r.opcao);
  const notas=[
    r.caixa&&valor(r.caixa,moeda.format),
    r.reputacao&&valor(r.reputacao,x=>x+' pts de reputação'),
    o?.efeito.procura&&(valor(o.efeito.procura,pct.format)+' de procura por '+unidade(o.efeito.dias)),
  ].filter(Boolean);
  return h('li',{},h('strong',{},'Dia '+dia(r.em)+' · '+(def?.titulo??'Evento')),
    h('span',{class:'gestao-evt-secundario'},o?.titulo??'Encerrado sem escolha'),
    notas.length>0&&h('span',{class:'gestao-evt-secundario'},notas.join(' · ')));
}

export function painelEventosGestao(jogo,s) {
  const evento=eventoGestaoPendente(s);
  const bonus=bonusProcuraGestao(s), historico=historicoEventosGestao(s);
  return h('section',{class:'jogo-gestao-eventos','aria-label':'Decisões de gestão'},
    h('style',{},estilo),
    h('article',{class:'jogo-card gestao-evt-chamada',tabindex:-1,'data-jogo-foco':'andamento-gestao'},
      h('span',{class:'gestao-evt-tag'},evento?'Nova decisão · '+evento.tipo:'Decisões de gestão'),
      h('h3',{},evento?.titulo??'Nenhuma decisão pendente'),
      h('p',{},evento?.texto??'Convites, pedidos e imprevistos aparecem conforme o relógio do jogo avança.'),
      evento&&h('p',{class:'gestao-evt-prazo'},'O relógio espera sua decisão. Se dispensar ou fechar a janela, não há cobrança.'),
      !!bonus&&h('p',{class:'gestao-evt-prazo'},'Efeito atual das decisões na procura da loja: '+valor(bonus,pct.format)+'.'),
      evento&&opcoes(jogo,s,evento),
      evento&&h('button',{type:'button',class:'bt mini','data-jogo-foco':'dispensar-evento',
        onclick:()=>{let ok=false;jogo.acao(()=>{ok=dispensarEventoGestao(s);return ok;});if(ok)jogo.encerrarPausaEvento?.();}},'Dispensar sem efeito')),
    historico.length>0&&h('article',{class:'jogo-card gestao-evt-hist'},
      h('h4',{},'Decisões anteriores'),h('ul',{},...historico.slice(0,6).map(registroLinha))));
}

