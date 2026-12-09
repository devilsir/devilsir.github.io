import { BEBIDAS } from './catalogo_jogo.js';
import { receitaJogo,tituloReceita } from './receitas_jogo.js';
import { FECHAMENTOS_VINHO,GARRAFAS_VINHO,perfilEmbalagem,perfilVinho,ROTULOS_VINHO,TACAS_VINHO } from './vinho_perfis.js';

export const LIMITE_SAFRAS_FILA=48;
const LIMITE_HISTORICO=60;
const MAX_ID=Number.MAX_SAFE_INTEGER-1;
const fases=['fermentando','paraAdega','liberando','pronto'];
const tiposVinho=['tinto','rose','branco'];
const prioridade=['fila','preparando',...fases,'engarrafado','encerrado'];
const tem = id => typeof id==='string' && Object.hasOwn(BEBIDAS,id);
const dia = s => Number.isSafeInteger(s.dia)&&s.dia>0?s.dia:1;
export const idSafra = id => Number.isSafeInteger(id)&&id>0&&id<=MAX_ID ? id : null;
export const nomeSafraValido = nome => typeof nome==='string' ? nome.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,38) : '';
const copoValido = (copo,alternativa) => Object.hasOwn(TACAS_VINHO,copo)?copo:alternativa;

export function dadosSafra(bebida,s,opcoes={}) {
  const estilo = tiposVinho.includes(opcoes.estilo) ? opcoes.estilo : tiposVinho.includes(s.tipo) ? s.tipo : 'tinto';
  const padrao = bebida==='vinho'?s.perfil:null;
  const p = perfilEmbalagem(bebida,{...padrao,...opcoes.perfil,taca:copoValido(opcoes.copo,opcoes.perfil?.taca??padrao?.taca)});
  const entrada = {...(s.receitas?.[bebida]??{}),...opcoes.receita};
  if(bebida==='vinho' && opcoes.perfil?.barril && !opcoes.receita?.barril)entrada.barril=p.barril;
  const receita=receitaJogo(bebida,entrada,bebida==='vinho'?p.barril:'inox');
  if(bebida==='vinho') p.barril=receita.barril;
  return {bebida,receita,perfil:p,copo:p.taca,estilo,nome:nomeSafraValido(opcoes.nome),dia:dia(s)};
}

function formatoFila(s,o){
  if(!tem(o?.bebida)||!idSafra(o.id))return null;
  const dados=dadosSafra(o.bebida,s,o);
  if(Number.isSafeInteger(o.dia)&&o.dia>=1&&o.dia<=dia(s))dados.dia=o.dia;
  return {id:o.id,...dados};
}

export function metaLoteSafra(s,lote) {
  if(!idSafra(lote?.loteId))return {};
  const etapa = tem(lote.bebida)?lote.bebida:'vinho';
  const snap = dadosSafra(etapa,s,{...lote,nome:lote.nomeSafra,receita:{barril:lote.barril??lote.perfil?.barril},perfil:lote.perfil??lote});
  return {loteId:lote.loteId,nomeSafra:snap.nome,estilo:snap.estilo,perfil:snap.perfil,copo:snap.copo};
}

function *inventario(s) {
  for(const etapa of fases)for(const l of s[etapa]??[]) yield {l,etapa};
  for(const l of s.garrafas??[])yield {l,etapa:'engarrafado'};
  for(const m of Object.values(s.modulosAdega??{}))for(const l of m.estoque??[])yield {l,etapa:'engarrafado'};
  for(const entrega of s.entregas??[]) {
    if(entrega.entregue||![...fases,'garrafas'].includes(entrega.tipo))continue;
    for(const l of entrega.itens??[]) yield {l,etapa:entrega.tipo==='garrafas'?'engarrafado':entrega.tipo,emTransito:true};
  }
}
export function normalizarSafrasProgramadas(s) {
  const salvo=s.safrasProgramadas;
  const set=new Set();
  let ultimo=0;
  for(const {l} of inventario(s)) if(idSafra(l.loteId)){set.add(l.loteId);ultimo=Math.max(ultimo,l.loteId);}
  for(const a of s.amostrasMesa??[]) if(idSafra(a?.lote?.loteId)) ultimo=Math.max(ultimo,a.lote.loteId);
  const historico=[], registrados=new Set();
  for(const o of (Array.isArray(salvo?.historico)?salvo.historico:[]).slice(0,LIMITE_HISTORICO)){
    const registro=formatoFila(s,o);
    if(!registro||registrados.has(registro.id))continue;
    registrados.add(registro.id);
    historico.push(registro);
    ultimo=Math.max(ultimo,registro.id);
  }
  const fila=[], vistos=new Set();
  for(const o of (Array.isArray(salvo?.fila)?salvo.fila:[]).slice(0,LIMITE_SAFRAS_FILA)){
    const registro=formatoFila(s,o);
    if(!registro||set.has(registro.id)||registrados.has(registro.id)||vistos.has(registro.id))continue;
    vistos.add(registro.id);
    fila.push(registro);
    ultimo=Math.max(ultimo,registro.id);
  }
  for(const p of s.funcionarios?.cantina??[]) {
    const t=p.trabalho;
    if(t?.plano?.id) ultimo=Math.max(ultimo,idSafra(t.plano.id)??0);
  }
  let proximoId=Math.max(ultimo+1,idSafra(salvo?.proximoId)??1);
  // Lotes líquidos de partidas anteriores recebem identidade sem alterar volume,
  // prazo nem teor; as garrafas que já existiam continuam intactas.
  for(const {l} of inventario(s)) {
    if(l.litros>0&&!idSafra(l.loteId)&&idSafra(proximoId)) l.loteId=proximoId++;
  }
  s.safrasProgramadas={fila,historico,proximoId};
  return s.safrasProgramadas;
}
const dados = s => s.safrasProgramadas??normalizarSafrasProgramadas(s);
export function criarPlanoSafra(s,bebida,opcoes={}) {
  if(!tem(bebida))return null;
  const registro=dados(s);
  if(!idSafra(registro.proximoId))return null;
  return {id:registro.proximoId++,...dadosSafra(bebida,s,opcoes)};
}
export function enfileirarSafra(s,bebida,opcoes={}) {
  const registro=dados(s);
  if(registro.fila.length>=LIMITE_SAFRAS_FILA)return false;
  const plano=criarPlanoSafra(s,bebida,opcoes);
  if(!plano)return false;
  registro.fila.push(plano);
  return true;
}
export const reservaSafra = (s,id) => (s.funcionarios?.cantina??[])
  .some(p=>p.trabalho?.id==='preparar'&&!p.trabalho.pronto&&p.trabalho.plano?.id===id);
export function cancelarSafraProgramada(s,id) {
  const fila=dados(s).fila;
  const i=fila.findIndex(plano=>plano.id===id);
  if(i<0||reservaSafra(s,id))return false;
  fila.splice(i,1);
  return true;
}
// Alterações de recipiente só antes de iniciar o lote. O perfil já usado pela
// equipe ou gravado no estoque nunca é reescrito.
export function editarPerfilSafra(s,id,valores) {
  const n=dados(s), i=n.fila.findIndex(p=>p.id===id&&p.bebida==='vinho');
  if(i<0||reservaSafra(s,id)||!valores)return false;
  const base=n.fila[i], perfil=perfilEmbalagem('vinho',{...base.perfil,...valores});
  n.fila[i]={...base,perfil,copo:perfil.taca,receita:receitaJogo('vinho',{...base.receita,barril:perfil.barril},perfil.barril)};
  return true;
}
export function safraJaIniciada(s,id) {
  if(!idSafra(id))return false;
  if(dados(s).historico.some(p=>p.id===id))return true;
  for(const {l} of inventario(s)) if(l.loteId===id)return true;
  return (s.amostrasMesa??[]).some(a=>a.lote?.loteId===id);
}
export function registrarInicioSafra(s,plano) {
  if(!plano?.id)return;
  const n=dados(s);
  const i=n.fila.findIndex(p=>p.id===plano.id);
  if(i>=0)n.fila.splice(i,1);
  n.historico.unshift({...plano,dia:dia(s)});
  n.historico.length=Math.min(n.historico.length,LIMITE_HISTORICO);
}
export const recuperarPlanoSafra = (s,p) => formatoFila(s,p);

export function listarSafras(s) {
  const n=dados(s), map=new Map();
  const adicionar=(id,p,etapa)=>{
    if(!idSafra(id))return null;
    if(!map.has(id)){
      const nome=nomeSafraValido(p.nome??p.nomeSafra);
      const snap=p.perfil??perfilVinho(p);
      const variante=p.variante??(p.receita?tituloReceita(p.bebida,p.receita):'');
      map.set(id,{id,nome:nome||'Safra #'+id,nomeSafra:nome,bebida:p.bebida,dia:p.safra??p.dia??dia(s),
        etapa,etapas:[],litros:0,garrafas:0,emTransito:false,rotulo:snap.rotulo,copo:p.copo??snap.taca,
        perfil:snap,variante,estilo:p.estilo,idade:p.receita?.idade??p.idade});
    }
    const o=map.get(id);
    if(!o.etapas.includes(etapa))o.etapas.push(etapa);
    if(prioridade.indexOf(etapa)>prioridade.indexOf(o.etapa))o.etapa=etapa;
    return o;
  };
  for(const p of n.fila) adicionar(p.id,p,reservaSafra(s,p.id)?'preparando':'fila');
  for(const p of s.funcionarios?.cantina??[]){
    if(p.trabalho?.id==='preparar'&&!p.trabalho.pronto&&p.trabalho.plano)
      adicionar(p.trabalho.plano.id,p.trabalho.plano,'preparando');
  }
  for(const {l,etapa,emTransito} of inventario(s)){
    const o=adicionar(l.loteId,l,etapa);
    if(!o)continue;
    o.litros+=l.litros??0;
    o.garrafas+=l.qtd??0;
    o.emTransito||=!!emTransito;
  }
  for(const p of n.historico) if(!map.has(p.id)) adicionar(p.id,p,'encerrado');
  return [...map.values()].map(o=>({...o,litros:Math.round(o.litros*100)/100}));
}

// No jogo, acabamentos variam custo e valor percebido. A taça altera a experiência
// da apresentação/degustação, não a qualidade química nem o volume do vinho.
export function efeitoEmbalagemSafra(lote) {
  if(!idSafra(lote?.loteId))return {custo:0,preco:0,apresentacao:0};
  const p=perfilVinho(lote.perfil??lote);
  const custo=Math.max(0,GARRAFAS_VINHO[p.garrafa].custo+FECHAMENTOS_VINHO[p.fecho].custo-5);
  const preco=Math.min(.09,custo*.018+(ROTULOS_VINHO[p.rotulo].peso??(p.rotulo==='reserva'?.03:['casa','sem_rotulo'].includes(p.rotulo)?0:.01)));
  return {custo,preco,apresentacao:preco>=.05?2:preco>=.01?1:0};
}
export function efeitoCopoSafra(lote) {
  if(!idSafra(lote?.loteId))return 0;
  const taca=lote.copo??lote.taca??lote.perfil?.taca;
  if(lote.bebida==='vinho'){
    if(taca==='iso'||taca==='bordalesa')return 1;
    return ((lote.estilo==='tinto'&&['borgonha','bordeaux_grande'].includes(taca)) || (['rose','branco'].includes(lote.estilo)&&(taca==='tulipa'||lote.estilo==='branco'&&taca==='riesling'))) ? 2 : 0;
  }
  return (lote.bebida==='cerveja'&&['pint','tulipa_cerveja'].includes(taca)) ||
    (lote.bebida==='refrigerante'&&taca==='copo_alto') || ['tulipa','tumbler','copa_balao'].includes(taca) ? 1 : 0;
}

