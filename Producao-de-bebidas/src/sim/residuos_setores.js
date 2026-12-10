import {registrarDespesa} from './relatorios_vinicola.js';

// Economia fictícia; estes consumíveis só alteram atributos do jogo.
export const SETORES_RESIDUOS=Object.freeze({
  loja:{nome:'Loja'},farmacia:{nome:'Farmácia'},praca:{nome:'Praça'},festas:{nome:'Salão de festas'},
});
const lixeira=(nome,custo,capacidade)=>Object.freeze({nome,custo,capacidade});
export const TIPOS_LIXEIRA=Object.freeze({
  cesto:lixeira('Cesto compacto',48,6),seletiva:lixeira('Coletor seletivo',96,12),pedal:lixeira('Lixeira de pedal',150,20),
});
const insumo=(nome,custo,descricao,forca,tempo)=>Object.freeze({nome,custo,descricao,forca,tempo});
export const INSUMOS_LIMPEZA=Object.freeze({
  sabao:insumo('Sabão',7,'Reforço leve de limpeza na simulação.',.04,1),
  detergente:insumo('Detergente',11,'Rotina de jogo um pouco mais rápida.',.05,.85),
  limpador:insumo('Limpador',15,'Reforço maior para remover sujeira no jogo.',.13,.94),
});
export const TIPOS_RESIDUO=Object.freeze([
  'papel','copo','garrafa','embalagem','guardanapo','casca','sacola','caixa_remedio','garrafa_vinho','prato_restos',
  'papel_amassado','folha','copo_descartavel','restos_alimento','tampa','lata','recibo','canudo',
]);
// As variantes continuam sendo itens inteiros; a coleta de cada ID funciona
// do mesmo jeito, seja pelo jogador, pela equipe ou pelo robô.
const VARIANTES=Object.freeze({
  loja:{papel:['papel','papel_amassado','recibo'],garrafa:['garrafa','tampa'],embalagem:['embalagem','papel_amassado']},
  farmacia:{papel:['papel','papel_amassado','recibo'],embalagem:['embalagem','recibo']},
  praca:{papel:['papel','papel_amassado','recibo'],copo:['copo','copo_descartavel','canudo'],
    garrafa:['garrafa','lata','tampa'],embalagem:['embalagem','tampa','lata'],casca:['casca','restos_alimento'],prato_restos:['prato_restos','restos_alimento']},
  festas:{papel:['papel','papel_amassado'],copo:['copo','copo_descartavel','canudo'],
    garrafa:['garrafa','tampa','lata'],guardanapo:['guardanapo','papel_amassado'],prato_restos:['prato_restos','restos_alimento']},
});
export function variarTipoResiduo(setor,tipo,semente){
  if(!TIPOS_RESIDUO.includes(tipo))return tipo;
  const id=setorReal(setor),variantes=tem(VARIANTES,id)&&tem(VARIANTES[id],tipo)?VARIANTES[id][tipo]:null;
  return variantes?.[(semente>>>0)%variantes.length]??tipo;
}
export const MAX_LIXEIRAS_SETOR=3;
export const MAX_INSUMOS_LIMPEZA=250;
const MAX_OBJETOS_CHAO=160;
const MAX_DESCARTES_REGISTRADOS=220;
const ids=Object.keys(SETORES_RESIDUOS);
const insumos=Object.keys(INSUMOS_LIMPEZA);
const tem=(tab,id)=>typeof id==='string'&&Object.hasOwn(tab,id);
const setorReal=id=>id==='mercado'?'loja':id==='salao'?'festas':id;
const inteiro=(n,max,min=0)=>Number.isSafeInteger(n)?Math.max(min,Math.min(max,n)):min;
const moeda=n=>Math.round(n*100)/100;
const posicao=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=10000?Math.round(n*100)/100:null;
const idSeguro=n=>Number.isSafeInteger(n)&&n>0&&n<Number.MAX_SAFE_INTEGER;
const chaveValida=v=>typeof v==='string'&&v.length>0&&v.length<=70;
function ponto(x,z){x=posicao(x);z=posicao(z);return x===null||z===null?{}:{x,z};}
export function normalizarResiduosSetores(s,anterior=s.residuosSetores){
  const conhecidos=new Set();
  const chave=id=>{if(!idSeguro(id)||conhecidos.has(id))return false;conhecidos.add(id);return true;};
  const setores=Object.fromEntries(ids.map(id=>{
    const prev=anterior?.setores?.[id];
    const lixeiras=(Array.isArray(prev?.lixeiras)?prev.lixeiras:[]).slice(0,MAX_LIXEIRAS_SETOR)
      .filter(l=>tem(TIPOS_LIXEIRA,l?.tipo)&&chave(l.id))
      .map(l=>({id:l.id,tipo:l.tipo,volume:inteiro(l.volume,TIPOS_LIXEIRA[l.tipo].capacidade)}));
    const chao=(Array.isArray(prev?.chao)?prev.chao:[]).slice(0,MAX_OBJETOS_CHAO)
      .filter(i=>TIPOS_RESIDUO.includes(i?.tipo)&&chave(i.id))
      .map(i=>({id:i.id,tipo:i.tipo,semente:inteiro(i.semente,0xffffffff),...ponto(i.x,i.z)}));
    return [id,{lixeiras,chao,excesso:inteiro(prev?.excesso,99999)}];
  }));
  const preferencias={};
  for(const [id,v] of Object.entries(anterior?.preferencias??{})){
    if(['loja','cantina','oficina','farmacia','lab','praca','festas'].includes(id)&&(v==='nenhum'||tem(INSUMOS_LIMPEZA,v)))preferencias[id]=v;
  }
  const maxId=conhecidos.size?Math.max(...conhecidos):0;
  s.residuosSetores={setores,estoque:Object.fromEntries(insumos.map(id=>[id,inteiro(anterior?.estoque?.[id],MAX_INSUMOS_LIMPEZA)])),
    deposito:{total:inteiro(anterior?.deposito?.total,Number.MAX_SAFE_INTEGER)},preferencias,descartes:[...new Set((Array.isArray(anterior?.descartes)?anterior.descartes:[]).slice(-MAX_DESCARTES_REGISTRADOS).filter(chaveValida))],proximoId:Math.max(maxId+1,inteiro(anterior?.proximoId,Number.MAX_SAFE_INTEGER-1,1))};
  return s.residuosSetores;
}
const dados=s=>s.residuosSetores??normalizarResiduosSetores(s);
function setorDe(s,setor){const id=setorReal(setor);return tem(SETORES_RESIDUOS,id)?dados(s).setores[id]:null;}
export function estadoResiduosSetor(s,setor){
  const d=setorDe(s,setor);
  if(!d)return {lixeiras:[],chao:[],totalChao:0,totalVolume:0,capacidade:0};
  const lixeiras=d.lixeiras.map(l=>({...l,capacidade:TIPOS_LIXEIRA[l.tipo].capacidade}));
  return {lixeiras,chao:d.chao.map(i=>({...i})),...contagem(d)};
}
function contagem(d){
  return {totalChao:d.chao.length+d.excesso,totalVolume:d.lixeiras.reduce((n,l)=>n+l.volume,0),
    capacidade:d.lixeiras.reduce((n,l)=>n+TIPOS_LIXEIRA[l.tipo].capacidade,0)};
}
export function impactoResiduosSetor(s,setor){
  const d=setorDe(s,setor);
  if(!d)return {sujeira:0,precisaColeta:false,totalChao:0,totalVolume:0,capacidade:0};
  const v=contagem(d);
  const cheias=d.lixeiras.filter(l=>l.volume>=TIPOS_LIXEIRA[l.tipo].capacidade).length;
  return {...v,sujeira:Math.min(.55,v.totalChao*.052+cheias*.022),
    precisaColeta:v.totalChao>=3||d.lixeiras.some(l=>l.volume>=Math.ceil(TIPOS_LIXEIRA[l.tipo].capacidade*.5))};
}
function pagar(s,nome,custo){
  if(!Number.isFinite(s.caixa)||s.caixa<custo)return false;
  s.caixa=moeda(s.caixa-custo);s.despesa=moeda((s.despesa??0)+custo);
  if(Array.isArray(s.movimentoDia?.saidas))registrarDespesa(s,'Higiene e manutenção',nome,custo);
  return true;
}
export function comprarLixeira(s,setor,tipo){
  const id=setorReal(setor),d=setorDe(s,id),cfg=tem(TIPOS_LIXEIRA,tipo)?TIPOS_LIXEIRA[tipo]:null;
  if(!d||!cfg||d.lixeiras.length>=MAX_LIXEIRAS_SETOR||!pagar(s,cfg.nome+' — '+SETORES_RESIDUOS[id].nome,cfg.custo))return false;
  d.lixeiras.push({id:dados(s).proximoId++,tipo,volume:0});
  return true;
}
export function registrarResiduo(s,setor,tipo,semente,{preferirChao=false,lixeira=null,x,z,chave=null}={}){
  const setorId=setorReal(setor),d=setorDe(s,setorId);
  if(!d||!TIPOS_RESIDUO.includes(tipo))return null;
  const dadosR=dados(s),deduplicar=chaveValida(chave);
  if(deduplicar&&dadosR.descartes.includes(chave))return null;
  const id=dadosR.proximoId++,seed=Number.isSafeInteger(semente)?semente>>>0:Math.imul(id,2654435761)>>>0;
  const livre=l=>l.volume<TIPOS_LIXEIRA[l.tipo].capacidade;
  const alvo=preferirChao?null:lixeira!=null?d.lixeiras.find(l=>l.id===lixeira&&livre(l)):d.lixeiras.find(livre);
  const item={id,tipo,semente:seed,...ponto(x,z)};
  if(alvo)alvo.volume++;
  else if(d.chao.length<MAX_OBJETOS_CHAO)d.chao.push(item);
  else d.excesso=Math.min(99999,d.excesso+1);
  if(deduplicar){
    dadosR.descartes.push(chave);
    if(dadosR.descartes.length>MAX_DESCARTES_REGISTRADOS)dadosR.descartes.shift();
  }
  return {...item,setor:setorId,destino:alvo?'lixeira':'chao',lixeira:alvo?.id??null};
}
// Só na criação de partida, nunca na migração de um save.
export function semearResiduosIniciais(s){
  if(dados(s).proximoId!==1)return false;
  const estoque=dados(s).estoque;
  for(const [id,qtd] of Object.entries({sabao:3,detergente:3,limpador:2}))estoque[id]=Math.max(estoque[id],qtd);
  registrarResiduo(s,'loja','papel_amassado',193,{preferirChao:true,x:.95,z:1.38});
  registrarResiduo(s,'praca','folha',389,{preferirChao:true,x:26.23,z:6.35});
  return true;
}
export function esvaziarLixeira(s,setor,id){
  const l=setorDe(s,setor)?.lixeiras.find(l=>l.id===id);
  if(!l?.volume)return false;
  l.volume=0;return true;
}
export function recolherResiduoChao(s,setor,id){
  const d=setorDe(s,setor),i=d?.chao.findIndex(item=>item.id===id)??-1;
  if(i<0)return false;
  d.chao.splice(i,1);return true;
}
export function concluirColetaSetor(s,setor){
  const d=setorDe(s,setor);
  if(!d||(!d.chao.length&&!d.excesso&&!d.lixeiras.some(l=>l.volume)))return false;
  d.chao.length=0;d.excesso=0;
  for(const l of d.lixeiras)l.volume=0;
  return true;
}
export function recolherLixeiraParaEquipe(s,setor,id){
  const l=setorDe(s,setor)?.lixeiras.find(l=>l.id===id);
  if(!l)return 0;
  const volume=l.volume;l.volume=0;return volume;
}
export function recolherChaoParaEquipe(s,setor){
  const d=setorDe(s,setor);
  if(!d)return 0;
  const volume=d.chao.length+d.excesso;
  d.chao.length=0;d.excesso=0;return volume;
}
export function recolherCargaLimpeza(s,setor){
  const d=setorDe(s,setor);
  if(!d)return 0;
  const {totalChao,totalVolume}=contagem(d);
  concluirColetaSetor(s,setor);
  return totalChao+totalVolume;
}
export function depositarCargaLimpeza(s,carga){
  if(!Number.isSafeInteger(carga)||carga<1)return false;
  const d=dados(s);
  d.deposito??={total:0};
  d.deposito.total=Math.min(Number.MAX_SAFE_INTEGER,d.deposito.total+carga);
  return true;
}
export function estoqueInsumosLimpeza(s){return {...dados(s).estoque};}
export function comprarInsumoLimpeza(s,id,qtd=1){
  if(!tem(INSUMOS_LIMPEZA,id)||!Number.isSafeInteger(qtd)||qtd<1)return false;
  const d=dados(s),cfg=INSUMOS_LIMPEZA[id];
  if(qtd>MAX_INSUMOS_LIMPEZA-d.estoque[id]||!pagar(s,cfg.nome+' × '+qtd,cfg.custo*qtd))return false;
  d.estoque[id]+=qtd;return true;
}
export function preferenciaInsumoLimpeza(s,setor){return dados(s).preferencias[setor]??'auto';}
export function definirInsumoRotinaLimpeza(s,setor,id){
  if(!['loja','cantina','oficina','farmacia','lab','praca','festas'].includes(setor)||
    (id!=='nenhum'&&id!=='auto'&&!tem(INSUMOS_LIMPEZA,id)))return false;
  const p=dados(s).preferencias;
  if(id==='auto')delete p[setor];else p[setor]=id;
  return true;
}
const preferidos={loja:'limpador',cantina:'detergente',oficina:'detergente',farmacia:'limpador',lab:'detergente',praca:'sabao',festas:'sabao'};
export function consumirInsumoRotinaLimpeza(s,setor){
  const d=dados(s),p=preferenciaInsumoLimpeza(s,setor);
  const id=p==='auto'?[preferidos[setor],...insumos].find(id=>d.estoque[id]>0):p;
  if(!tem(INSUMOS_LIMPEZA,id)||!d.estoque[id])return null;
  d.estoque[id]--;
  return {id,...INSUMOS_LIMPEZA[id]};
}
