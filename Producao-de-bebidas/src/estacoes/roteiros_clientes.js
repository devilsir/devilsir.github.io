import { grupoVisitante } from './convidados_mercado.js';

const dias=new WeakMap(), locais=new Set(['mercado','praca','farmacia']);
const agora=s=>Number.isFinite(s.tempo)?s.tempo:0;
const outro=local=>local==='mercado'?'praca':'mercado';
const maxTransito=6;
function dia(s) {
  let d=dias.get(s);
  if(!d||d.dia!==s.dia){d={dia:s.dia,numero:0,abertos:new Map(),fila:[]};dias.set(s,d);}
  const tempo=agora(s);
  if(s.fechamentoPendente){d.fila.length=0;return d;}
  d.fila=d.fila.filter(e=>e.expira>=tempo&&e.rota.em===null&&d.abertos.has(e.rota.id));
  const pendentes=new Set(d.fila.map(e=>e.rota.id));
  for(const [id,r] of d.abertos)if(r.em===null&&!pendentes.has(id))d.abertos.delete(id);
  return d;
}
export function novoClientePrevisto(s,local) {
  if(s.fechamentoPendente||!locais.has(local))return null;
  const d=dia(s),n=d.numero;
  return grupoVisitante(n+(s.dia-1)*31);
}
export function pularNovoCliente(s) {
  if(!s.fechamentoPendente)dia(s).numero++;
}
export function clienteEmTransito(s,local) {
  if(s.fechamentoPendente||!locais.has(local))return null;
  const tempo=agora(s);
  return dia(s).fila.find(e=>e.local===local&&e.aPartir<=tempo)?.rota??null;
}
export function cancelarParadaCliente(s,rota) {
  if(!rota||rota.em!==null)return false;
  const d=dia(s);d.fila=d.fila.filter(e=>e.rota!==rota);
  d.abertos.delete(rota.id);
  return true;
}
export function entrarCliente(s,local,anterior=null) {
  if(s.fechamentoPendente||!locais.has(local))return null;
  const d=dia(s),tempo=agora(s);
  if(anterior){
    const fila=d.fila.findIndex(e=>e.rota===anterior&&e.local===local&&e.aPartir<=tempo);
    if(fila<0||anterior.em!==null||anterior.visitados.has(local))return null;
    d.fila.splice(fila,1);
    anterior.em=local;anterior.visitados.add(local);
    return anterior;
  }
  const n=d.numero++, id=s.dia+':'+n;
  const visita=grupoVisitante(n+(s.dia-1)*31);
  const multiplas=local!=='farmacia'&&(visita.tipo==='amigos'||n%6===1||n%6===4);
  const paradas=multiplas?[local,outro(local)]:[local];
  // A galeria é visita, não compra. Alguns frequentadores passam lá após as compras.
  if(local!=='farmacia'&&(n>1&&n%7===4||visita.idPerfil==='curioso'&&n%2===0))paradas.push('farmacia');
  const rota={id,dia:s.dia,visita,em:local,paradas,
    visitados:new Set([local]),compras:[]};
  d.abertos.set(id,rota);
  return rota;
}
export function registrarCompraCliente(s,rota,local,compra) {
  if(!rota||local==='farmacia'||rota.dia!==s.dia||rota.em!==local||!Number.isSafeInteger(compra?.qtd)||compra.qtd<=0||
    !dia(s).abertos.has(rota.id)||rota.compras.some(c=>c.local===local))return null;
  const registro={local,produto:compra.produto,qtd:compra.qtd,modelo:compra.modelo,semente:rota.visita.lider.semente};
  rota.compras.push(registro);
  return registro;
}
export function terminarCliente(s,rota,local) {
  if(!rota||rota.em!==local||rota.dia!==s.dia)return false;
  const d=dia(s);rota.em=null;
  const prox=rota.paradas.find(destino=>!rota.visitados.has(destino));
  if(!s.fechamentoPendente&&prox&&
    rota.compras.some(c=>c.local===local)&&d.fila.length<maxTransito) {
    const agoraVai=agora(s)+5+(rota.visita.lider.semente%4);
    d.fila.push({rota,local:prox,aPartir:agoraVai,expira:agoraVai+72});
    return true;
  }
  d.abertos.delete(rota.id);
  return false;
}
export function registrarIdentidadeCliente(npc,rota) {
  const tags=npc.raiz.userData;
  tags.rotaVisitante=rota.id;tags.paradasVisitante=rota.paradas.slice();
  tags.sementeVisitante=rota.visita.lider.semente;
  tags.comprasVisitante=rota.compras.map(c=>c.local);
}
