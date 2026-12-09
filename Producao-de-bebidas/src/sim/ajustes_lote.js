import { registrarDespesa,registrarProducao } from './relatorios_vinicola.js';
import { BEBIDAS } from './catalogo_jogo.js';

// Todos os ajustes abaixo têm escala fictícia: não representam gramas, mililitros,
// tempo de processo real, receita nem um atestado de estabilidade.
export const NIVEIS_ACUCAR = ['Não adicionar','Leve','Moderado','Alto'];
export const NIVEIS_INTENSIDADE = ['Não adicionar','Suave','Presente','Marcante'];
export const SABORES_AJUSTE = {
  frutas_vermelhas:{nome:'Frutas vermelhas',afinidade:['vinho','hidromel','kombucha','mista'],nota:'Perfil frutado no simulador.'},
  citricos:{nome:'Cítricos',afinidade:['vinho','refrigerante','cerveja','gim','kombucha'],nota:'Perfil fresco no simulador.'},
  especiarias:{nome:'Especiarias',afinidade:['vinho','cachaca','uisque','hidromel','cafe'],nota:'Perfil especiado no simulador.'},
  ervas:{nome:'Ervas aromáticas',afinidade:['gim','vodca','refrigerante','kombucha','mista'],nota:'Perfil herbal no simulador.'},
  mel:{nome:'Toque de mel',afinidade:['hidromel','cafe','cerveja','vinho'],nota:'Perfil macio no simulador; é uma escolha sensorial, não uma medida de açúcar.'},
  tosta:{nome:'Notas tostadas',afinidade:['uisque','cafe','cachaca','cerveja'],nota:'Perfil tostado no simulador.'},
};
export const NOTA_BRIX_AJUSTE = 'O °Brix equivalente é uma estimativa referida ao mosto antes da fermentação, não uma leitura da bebida pronta. O álcool interfere na leitura do refratômetro.';
export const NOTA_Brix_AJUSTE = NOTA_BRIX_AJUSTE;
export const NOTA_REAVALIACAO_AJUSTE = 'O jogo pede uma nova avaliação antes do envase. Esta liberação é simulada e não indica estabilidade de alimentos ou bebidas reais.';

const FERMENTAM = new Set(['vinho','cerveja','cachaca','hidromel','uisque','vodca','gim','kombucha','mista']);
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const nivel=n=>Number.isInteger(n)?clamp(n,0,3):0;
const tempo=s=>Number.isFinite(s.tempo)?Math.max(0,s.tempo):0;
const revisaoValida=n=>Number.isSafeInteger(n)&&n>0&&n<Number.MAX_SAFE_INTEGER;
const saborValido=id=>typeof id==='string'&&Object.hasOwn(SABORES_AJUSTE,id);
const arred=n=>Math.round(n*100)/100;
const dataFermentacao=l=>Number.isFinite(l.disponivelEm)?l.disponivelEm:Math.max(0,((l.dia??1)-1)*300);
const liberou=l=>!l.ajuste||Number.isFinite(l.ajuste.validadoEm);
export const ajustePermiteEnvase=liberou;

function notaSensorial(l,a){
  const sabor=SABORES_AJUSTE[a.sabor];
  const combina=sabor?.afinidade.includes(l.bebida);
  const aroma=!sabor?0:combina?[0,3,5,-5][a.intensidade]:[0,0,-3,-9][a.intensidade];
  const doce=['vinho','hidromel','refrigerante','kombucha','mista'].includes(l.bebida)?[0,2,1,-7]:[0,0,-3,-8];
  const excedente=a.brixEquivalente>=26?Math.max(0,a.acucarMosto-1)*2:0;
  return clamp(aroma+doce[a.acucarFinal]-excedente,-14,7);
}

export function normalizarAjusteLote(lote,s) {
  const a=lote.ajuste;
  if(!revisaoValida(a?.revisao))return undefined;
  const max=tempo(s)+300;
  if(!Number.isFinite(a.estabilizaEm)||a.estabilizaEm<0||a.estabilizaEm>max)return undefined;
  const contexto=a.contexto==='mosto'?'mosto':'final';
  const acucarMosto=nivel(a.acucarMosto??(contexto==='mosto'?a.acucar:0));
  const acucarFinal=nivel(a.acucarFinal??(contexto==='final'?a.acucar:0));
  const intensidade=saborValido(a.sabor)?nivel(a.intensidade):0;
  const brixEquivalente=acucarMosto>0&&Number.isFinite(a.brixEquivalente)?clamp(a.brixEquivalente,8,40):null;
  const n={revisao:a.revisao,contexto,acucarMosto,acucarFinal,
    acucar:contexto==='mosto'?acucarMosto:acucarFinal,
    sabor:intensidade?a.sabor:'',intensidade,brixEquivalente,estabilizaEm:a.estabilizaEm,
    validadoEm:Number.isFinite(a.validadoEm)&&a.validadoEm>=a.estabilizaEm&&a.validadoEm<=tempo(s)+.001?a.validadoEm:null};
  return {...n,notaSensorial:notaSensorial(lote,n)};
}

function* inventarioAjustes(s){
  for(const fase of ['fermentando','paraAdega','liberando','pronto','garrafas'])yield* s[fase]??[];
  for(const e of s.entregas??[])yield* e.itens??[];
  for(const m of Object.values(s.modulosAdega??{}))yield* m.estoque??[];
  for(const a of s.amostrasMesa??[])if(a?.lote)yield a.lote;
}

export function normalizarContadorAjustes(s,origem=s) {
  let maior=revisaoValida(origem?.proximoAjusteLote)?origem.proximoAjusteLote-1:0;
  for(const l of inventarioAjustes(s))if(revisaoValida(l.ajuste?.revisao))maior=Math.max(maior,l.ajuste.revisao);
  s.proximoAjusteLote=maior+1;
}

function situacao(l,s) {
  if(!l.ajuste)return 'livre';
  if(liberou(l))return 'reavaliado';
  return tempo(s)<l.ajuste.estabilizaEm?'estabilizando':'reavaliar';
}
function fase(l,grupo,s){
  if(grupo==='pronto')return 'pronto';
  return FERMENTAM.has(l.bebida)&&tempo(s)<dataFermentacao(l)?'mosto':'posFermentacao';
}
const chave=(l,etapa)=>l.loteId+':'+etapa+':'+(l.ajuste?.revisao??0);
function grupos(s){
  const m=new Map();
  for(const grupo of ['fermentando','pronto'])for(const lote of s[grupo]??[]){
    if(!Number.isSafeInteger(lote.loteId)||lote.loteId<1||lote.litros<=0)continue;
    const etapa=fase(lote,grupo,s), k=chave(lote,etapa);
    const g=m.get(k)??{chave:k,id:lote.loteId,nome:lote.nomeSafra||'Safra #'+lote.loteId,
      bebida:lote.bebida,etapa,grupo,saldoL:0,brixMosto:Number.isFinite(lote.brixMosto)?lote.brixMosto:null,ajuste:lote.ajuste??null,situacao:situacao(lote,s),lotes:[]};
    g.lotes.push(lote);
    g.saldoL=arred(g.saldoL+lote.litros);
    if(situacao(lote,s)==='estabilizando')g.situacao='estabilizando';
    else if(situacao(lote,s)==='reavaliar'&&g.situacao!=='estabilizando')g.situacao='reavaliar';
    m.set(k,g);
  }
  return [...m.values()];
}
export function listarLotesAjustaveis(s){
  return grupos(s).map(({lotes,grupo,...g})=>({...g,nomeBebida:BEBIDAS[g.bebida]?.nome??g.bebida,
    podeReavaliar:g.etapa==='pronto'&&g.situacao==='reavaliar'}));
}
function grupoSelecionado(s,ref){
  const encontrados=grupos(s).filter(g=>typeof ref==='string'?g.chave===ref:g.id===ref);
  return encontrados.length===1?encontrados[0]:null;
}

function aplicarAoLote(lote,anterior,g,{acucar,sabor,intensidade},revisao,s){
  const contexto=g.etapa==='mosto'?'mosto':'final';
  const acucarMosto=clamp((anterior?.acucarMosto??0)+(contexto==='mosto'?acucar:0),0,3);
  const acucarFinal=clamp((anterior?.acucarFinal??0)+(contexto==='final'?acucar:0),0,3);
  const base=lote.brixMosto;
  const brixEquivalente=acucarMosto&&Number.isFinite(base)?arred(clamp(base+acucarMosto*.55,8,40)):anterior?.brixEquivalente??null;
  const a={revisao,contexto,acucarMosto,acucarFinal,acucar:contexto==='mosto'?acucarMosto:acucarFinal,
    sabor:sabor||anterior?.sabor||'',
    intensidade:clamp((anterior?.intensidade??0)+intensidade,0,3),
    brixEquivalente,estabilizaEm:Math.max(anterior?.estabilizaEm??0,tempo(s)+22+acucar*12+intensidade*7),
    validadoEm:null};
  return {...a,notaSensorial:notaSensorial(lote,a)};
}

function planoAjuste(s,ref,{acucar=0,sabor='',intensidade=0}={}){
  if(!Number.isInteger(acucar)||acucar<0||acucar>3||!Number.isInteger(intensidade)||intensidade<0||intensidade>3||
    (intensidade>0&&!saborValido(sabor)))return null;
  const g=grupoSelecionado(s,ref);
  if(!g||(!acucar&&!intensidade))return null;
  // Não tratar aroma como ingrediente de um mosto ainda fermentando.
  if(g.etapa==='mosto'&&intensidade)return null;
  const antes=g.ajuste;
  if(intensidade&&sabor&&antes?.sabor&&sabor!==antes.sabor)return null;
  const margemAcucar=3-(g.etapa==='mosto'?antes?.acucarMosto??0:antes?.acucarFinal??0);
  const efetivoAcucar=Math.min(acucar,margemAcucar), efetivoSabor=Math.min(intensidade,3-(antes?.intensidade??0));
  if(!efetivoAcucar&&!efetivoSabor)return null;
  const custo=arred(6+efetivoAcucar*9+efetivoSabor*13+Math.min(40,g.saldoL*.12));
  return {g,custo,sabor,efetivoAcucar,efetivoSabor};
}
export const preverCustoAjuste=(s,ref,opcoes)=>planoAjuste(s,ref,opcoes)?.custo??null;

export function ajustarLote(s,ref,opcoes={}) {
  const plano=planoAjuste(s,ref,opcoes);
  if(!plano || !Number.isFinite(s.caixa) || s.caixa<plano.custo)return false;
  const {g,custo,sabor,efetivoAcucar,efetivoSabor}=plano;
  if(!revisaoValida(s.proximoAjusteLote))normalizarContadorAjustes(s);
  if(!revisaoValida(s.proximoAjusteLote))return false;
  const rev=s.proximoAjusteLote++;
  for(const lote of g.lotes)lote.ajuste=aplicarAoLote(lote,lote.ajuste,g,
    {acucar:efetivoAcucar,sabor:efetivoSabor?sabor:'',intensidade:efetivoSabor},rev,s);
  s.caixa=arred(s.caixa-custo);
  s.despesa=arred((s.despesa??0)+custo);
  if(Array.isArray(s.movimentoDia?.saidas))registrarDespesa(s,'Operação','Ajuste · '+g.nome,custo);
  if(Array.isArray(s.diario)){
    s.diario.unshift('Dia '+s.dia+' · '+g.nome+' recebeu um ajuste; aguarde o novo controle antes do envase.');
    s.diario.length=Math.min(s.diario.length,24);
  }
  return true;
}

export function ajustePodeIrAoLab(s,lote){
  return !lote.ajuste||tempo(s)>=lote.ajuste.estabilizaEm;
}
export function validarAjusteNoLab(s,lote) {
  if(!lote.ajuste||liberou(lote))return lote.ajuste;
  return {...lote.ajuste,validadoEm:tempo(s)};
}

export function reavaliarLoteAjustado(s,ref) {
  const g=grupoSelecionado(s,ref);
  if(!g||g.etapa!=='pronto'||g.situacao!=='reavaliar'||!s.equipamentos?.vidraria||!(s.suprimentos?.analises>0))return false;
  for(const lote of g.lotes)lote.ajuste=validarAjusteNoLab(s,lote);
  s.suprimentos.analises--;
  if(Array.isArray(s.movimentoDia?.producao))registrarProducao(s,'L','Reavaliação simulada · '+g.nome,g.saldoL);
  if(Array.isArray(s.diario)){
    s.diario.unshift('Dia '+s.dia+' · '+g.nome+' passou pela reavaliação simulada.');
    s.diario.length=Math.min(s.diario.length,24);
  }
  return true;
}

