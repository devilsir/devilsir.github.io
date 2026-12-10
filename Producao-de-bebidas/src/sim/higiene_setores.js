import {registrarDespesa} from './relatorios_vinicola.js';
import {cotaLimpezaOperacional} from './verba_setores.js';
import {ROBOS_LIMPEZA,normalizarRobosLimpeza,roboLimpezaInstalado} from './robos_limpeza.js';
import {concluirColetaSetor,consumirInsumoRotinaLimpeza,impactoResiduosSetor,INSUMOS_LIMPEZA,recolherCargaLimpeza,depositarCargaLimpeza,estadoResiduosSetor,recolherChaoParaEquipe,recolherLixeiraParaEquipe} from './residuos_setores.js';
import { intervaloTrajetoLimpeza,rotasLimpeza,rotaLixeiras,passoColetaLixeiras } from './logistica_limpeza.js';

// Parâmetros de jogo: não representam inspeção oficial nem técnica de higienização.
const setor=(nome,duracao,custo,limiar,desgaste)=>Object.freeze({nome,duracao,custo,limiar,desgaste});
export const SETORES_HIGIENE=Object.freeze({
  loja:setor('Loja',22,18,.39,.028),
  cantina:setor('Cantina',29,24,.43,.025),
  oficina:setor('Oficina',27,22,.41,.022),
  farmacia:setor('Farmácia',18,16,.47,.018),
  lab:setor('Laboratório',19,20,.39,.022),
  praca:setor('Praça',22,20,.39,.031),
  festas:setor('Salão de festas',24,21,.46,.015),
});
const melhoria=(nome,custo,descricao)=>Object.freeze({nome,custo,descricao});
export const UPGRADES_HIGIENE=Object.freeze({
  carrinho:melhoria('Carrinho profissional',230,'Reduz a duração das limpezas e melhora o resultado de cada rotina.'),
  lavadora:melhoria('Lavadora de piso',480,'Reforça a remoção de sujeira e reduz o custo das rotinas automáticas.'),
  preventiva:melhoria('Kit de manutenção preventiva',360,'Reduz o acúmulo de sujeira e os atrasos de equipamentos.'),
});
export const CUSTO_CONTRATAR_LIMPEZA=105;
export const MAX_EQUIPE_LIMPEZA=4;
export const MAX_VERBA_LIMPEZA=600;
const ids=Object.keys(SETORES_HIGIENE);
const aliases=Object.freeze({mercado:'loja',fabrica:'oficina',salao:'festas',laboratorio:'lab',adega:'cantina'});
const basico=0.10;
const tem=(tab,chave)=>Object.hasOwn(tab,chave);
const localizar=id=>tem(aliases,id)?aliases[id]:id;
const valido=id=>tem(SETORES_HIGIENE,id);
const num=(n,min,max,alternativo=min)=>Number.isFinite(n)?Math.min(max,Math.max(min,n)):alternativo;
const int=(n,min,max,alternativo=min)=>Math.floor(num(n,min,max,alternativo));
const moeda=n=>Math.round(n*100)/100;
const agora=s=>num(s?.tempo,0,1e10);
const dia=s=>int(s?.dia,1,1e7);
const fria=id=>id==='manual'||id==='automatica';
const proporcao=(n,b)=>num(n/Math.max(.0001,b),0,1);
function lerRota(rota,l){
  if(!rota)return null;
  const {coletaEm,saidaEm,chegadaEm,descargaEm,retornoEm}=rota;
  if(![coletaEm,saidaEm,chegadaEm,descargaEm,retornoEm].every(Number.isFinite)||
     !(l.desde<=coletaEm&&coletaEm<saidaEm&&saidaEm<chegadaEm&&chegadaEm<l.ate&&l.ate<descargaEm&&descargaEm<retornoEm)||
     retornoEm-l.desde>230)return null;
  return {coletaEm,saidaEm,chegadaEm,descargaEm,retornoEm,
    retirado:rota.retirado===true,recolhido:rota.recolhido===true,depositado:rota.depositado===true,
    carga:int(rota.carga,0,101000),
    lixeiras:Array.isArray(rota.lixeiras)?rota.lixeiras.slice(0,3).filter((x,i,a)=>
      Number.isSafeInteger(x?.id)&&x.id>0&&Number.isInteger(x.slot)&&x.slot>=0&&x.slot<3&&
      a.findIndex(y=>y?.slot===x.slot||y?.id===x.id)===i).map(x=>({id:x.id,slot:x.slot,feita:x.feita===true})):null};
}
function agendaFinal(setor,l){
  const r=l.rota;
  const saiu=l.ate+(r.lixeiras?rotaLixeiras(setor,r.lixeiras).duracao:0);
  if(!r.lixeiras)return {saiu};
  const caminhos=rotasLimpeza(setor,l.funcionario);
  const idaLavagem=r.descargaEm+2.5;
  const lavar=idaLavagem+intervaloTrajetoLimpeza(caminhos.lavarIda);
  return {saiu,idaLavagem,lavar,guardar:lavar+4};
}
function faseRota(l,t,a){
  const r=l.rota;
  if(!r)return 'limpeza';
  return t<r.saidaEm?'estoque':t<r.chegadaEm?'ida':t<l.ate?'limpeza':
    t<a.saiu?'lixeiras':t<r.descargaEm?'volta':t<r.descargaEm+2.5?'descarte':
    t<a.lavar?'idaLavagem':t<a.guardar?'lavarUtensilios':'guardar';
}
export function rotinaLogisticaLimpeza(s,setor){
  const l=s.higieneSetores?.setores?.[setor]?.limpeza;
  if(l?.origem!=='automatica')return null;
  const t=agora(s),r=l.rota,a=r?agendaFinal(setor,l):{},fase=faseRota(l,t,a);
  const limites=r?{estoque:[l.desde,r.saidaEm],ida:[r.saidaEm,r.chegadaEm],limpeza:[r.chegadaEm,l.ate],
    lixeiras:[l.ate,a.saiu],volta:[a.saiu,r.descargaEm],descarte:[r.descargaEm,r.descargaEm+2.5],
    idaLavagem:[a.idaLavagem,a.lavar],lavarUtensilios:[a.lavar,a.guardar],
    guardar:[a.guardar??r.descargaEm+2.5,r.retornoEm]}[fase]:[l.desde,l.ate];
  const coleta=fase==='lixeiras'?passoColetaLixeiras(setor,r.lixeiras,t-l.ate):null;
  return {setor,funcionario:l.funcionario,fase,progresso:proporcao(t-limites[0],limites[1]-limites[0]),coleta,
    lavarKit:!!r?.lixeiras,insumo:l.insumo,carga:r?.carga??0};
}
export function equipeLogisticaLimpeza(s,{incluirLivres=false}={}){
  const h=s.higieneSetores;
  if(!h?.equipe)return [];
  const jobs=ids.map(id=>rotinaLogisticaLimpeza(s,id)).filter(Boolean);
  if(incluirLivres)for(let funcionario=1;funcionario<=h.equipe;funcionario++){
    if(!jobs.some(j=>j.funcionario===funcionario))jobs.push({funcionario,fase:'livre',setor:null,carga:0,progresso:0});
  }
  return jobs;
}
function normalizarVistoria(r,d){
  return r&&['aprovada','advertencia','interdicao'].includes(r.resultado)&&valido(r.setorCritico)
    ? {dia:int(r.dia,1,d),resultado:r.resultado,nota:int(r.nota,0,100),setorCritico:r.setorCritico} : null;
}
export function normalizarHigieneSetores(s,salvo=s.higieneSetores){
  const t=agora(s),d=dia(s),equipe=int(salvo?.equipe,0,MAX_EQUIPE_LIMPEZA);
  const ocupados=new Set(),base=1-num(s.higiene,0,100,(1-basico)*100)/100;
  const setores=Object.fromEntries(ids.map(id=>{
    const antes=salvo?.setores?.[id],l=antes?.limpeza,u=antes?.ultimo;
    let limpeza=null;
    const f=int(l?.funcionario,1,MAX_EQUIPE_LIMPEZA,0);
    if(l&&fria(l.origem)&&Number.isFinite(l.desde)&&Number.isFinite(l.ate)&&l.desde>=0&&l.desde<=t&&l.ate>l.desde&&l.ate-l.desde<=90&&
      (l.origem==='manual'||f>0&&f<=equipe&&!ocupados.has(f))){
      limpeza={origem:l.origem,desde:l.desde,ate:l.ate,forca:num(l.forca,0,1,.38),feito:num(l.feito,0,1),funcionario:l.origem==='manual'?null:f,
        insumo:Object.hasOwn(INSUMOS_LIMPEZA,l.insumo)?l.insumo:null,rota:l.origem==='automatica'?lerRota(l.rota,l):null};
      if(f&&l.origem==='automatica')ocupados.add(f);
    }
    return [id,{sujeira:num(antes?.sujeira,0,1,base),automatica:antes?.automatica===true,limpeza,
      ultimo:u&&fria(u.origem)&&Number.isFinite(u.tempo)&&u.tempo>=0&&u.tempo<=t
        ? {dia:int(u.dia,1,d),tempo:u.tempo,origem:u.origem} : null}];
  }));
  s.higieneSetores={verba:int(salvo?.verba,0,MAX_VERBA_LIMPEZA),equipe,
    gasto:salvo?.diaGasto===d?num(salvo.gasto,0,MAX_VERBA_LIMPEZA):0,diaGasto:d,
    gastosSetor:Object.fromEntries(ids.map(id=>[id,salvo?.diaGasto===d?num(salvo.gastosSetor?.[id],0,MAX_VERBA_LIMPEZA):0])),
    upgrades:Object.fromEntries(Object.keys(UPGRADES_HIGIENE).map(id=>[id,salvo?.upgrades?.[id]===true])),
    vistoria:normalizarVistoria(salvo?.vistoria,d),robos:normalizarRobosLimpeza(salvo?.robos),setores};
  sincronizar(s);
  return s.higieneSetores;
}
const dados=s=>s.higieneSetores??normalizarHigieneSetores(s);
const arredondarNota=v=>Math.round((1-v)*100);
const sujeiraTotal=(s,id,d)=>Math.min(1,(d?.sujeira??0)+impactoResiduosSetor(s,id).sujeira);
function sincronizar(s){
  const velho=s.higiene;
  s.higiene=arredondarNota(ids.reduce((q,id)=>q+sujeiraTotal(s,id,s.higieneSetores.setores[id]),0)/ids.length);
  return velho!==s.higiene;
}
function gastoDoDia(s,dadosH=dados(s)){
  return dadosH.diaGasto===dia(s)?dadosH.gasto:0;
}
function equipeLivre(h){
  const ocupados=new Set(ids.map(id=>h.setores[id].limpeza?.funcionario).filter(Boolean));
  return Array.from({length:h.equipe},(_,i)=>i+1).filter(id=>!ocupados.has(id));
}
export function impactoHigieneSetor(s,setor){
  const id=localizar(setor),h=dados(s),d=sujeiraTotal(s,id,h.setores[id]);
  const penalidadeQualidade=-Math.round(num((d-.20)/.8,0,1)*16);
  const atrasoManutencao=num((d-.25)/.75,0,1)*.24*(h.upgrades.preventiva?.55:1);
  return {penalidadeQualidade,atrasoManutencao};
}
export function custoRotinaLimpeza(s,setor){
  const id=localizar(setor),h=dados(s),d=SETORES_HIGIENE[id];
  return valido(id)?Math.round(d.custo*(h.upgrades.lavadora?.70:1)):0;
}
export function estadoHigieneSetor(s,setor){
  const id=localizar(setor),h=dados(s);
  const d=valido(id)?h.setores[id]:null,l=d?.limpeza;
  const cota=cotaLimpezaOperacional(s,id,h.verba),sujeira=sujeiraTotal(s,id,d);
  return {limiteAuto:cota.limite,gastoAuto:h.diaGasto===dia(s)?h.gastosSetor?.[id]??0:0,prioridadeAuto:cota.prioridade,
    sujeira,ocupado:!!l,limpando:!!l&&(!l.rota ? agora(s)<l.ate : agora(s)>=l.rota.chegadaEm&&agora(s)<l.ate),insumo:l?.insumo??null,
    logistica:rotinaLogisticaLimpeza(s,id),
    progresso:l?proporcao(agora(s)-(l.rota?.chegadaEm??l.desde),l.ate-(l.rota?.chegadaEm??l.desde)):0,
    origem:l?.origem??null,funcionario:l?.funcionario??null,desde:l?.desde??null,ate:l?.ate??null,
    qualidade:arredondarNota(sujeira),automatica:d?.automatica??false,ultimo:d?.ultimo?{...d.ultimo}:null,
    ...impactoHigieneSetor(s,id)};
}
export function indiceVistoriaHigiene(s){
  const h=dados(s);
  const setorCritico=ids.reduce((crit,id)=>sujeiraTotal(s,id,h.setores[id])>sujeiraTotal(s,crit,h.setores[crit])?id:crit,ids[0]);
  return {setorCritico,nota:arredondarNota(sujeiraTotal(s,setorCritico,h.setores[setorCritico]))};
}
export function registrarVistoriaHigiene(s,resultado){
  if(!['aprovada','advertencia','interdicao'].includes(resultado))return false;
  const h=dados(s);
  h.vistoria={...indiceVistoriaHigiene(s),dia:dia(s),resultado};
  return true;
}
export function resumoHigiene(s){
  const h=dados(s), {nota,setorCritico}=indiceVistoriaHigiene(s);
  return {verba:h.verba,gasto:gastoDoDia(s,h),equipe:h.equipe,disponiveis:equipeLivre(h).length,upgrades:{...h.upgrades},
    dia:dia(s),media:s.higiene,notaVistoria:nota,setorCritico,
    risco:nota<35?'Alto':nota<72?'Atenção':'Baixo',vistoria:h.vistoria?{...h.vistoria}:null};
}
function pagar(s,nome,custo){
  if(!Number.isFinite(s.caixa)||s.caixa<custo)return false;
  s.caixa=moeda(s.caixa-custo);s.despesa=moeda((s.despesa??0)+custo);
  if(Array.isArray(s.movimentoDia?.saidas))registrarDespesa(s,'Higiene e manutenção',nome,custo);
  return true;
}
function anotar(s,texto){
  if(!Array.isArray(s.diario))return;
  s.diario.unshift('Dia '+dia(s)+' · '+texto);
  s.diario.splice(24);
}
export function definirVerbaLimpeza(s,valor){
  if(!Number.isSafeInteger(valor)||valor<0||valor>MAX_VERBA_LIMPEZA)return false;
  dados(s).verba=valor;return true;
}
export function definirLimpezaAutomatica(s,setor,ativa){
  const id=localizar(setor);
  if(!valido(id)||typeof ativa!=='boolean')return false;
  dados(s).setores[id].automatica=ativa;
  return true;
}
export function contratarEquipeLimpeza(s){
  const h=dados(s);
  if(h.equipe>=MAX_EQUIPE_LIMPEZA||!pagar(s,'Contratação · equipe de limpeza',CUSTO_CONTRATAR_LIMPEZA))return false;
  h.equipe++;
  return true;
}
export function dispensarEquipeLimpeza(s){
  const h=dados(s);
  if(!h.equipe||!equipeLivre(h).includes(h.equipe))return false;
  h.equipe--;return true;
}
export function comprarUpgradeLimpeza(s,id){
  const h=dados(s),d=tem(UPGRADES_HIGIENE,id)?UPGRADES_HIGIENE[id]:null;
  if(!d||h.upgrades[id]||!pagar(s,d.nome,d.custo))return false;
  h.upgrades[id]=true;return true;
}
export function comprarRoboLimpeza(s,id){
  if(typeof id!=='string'||!Object.hasOwn(ROBOS_LIMPEZA,id)||roboLimpezaInstalado(s,id))return false;
  const d=ROBOS_LIMPEZA[id],h=dados(s);
  if(!pagar(s,'Robô de limpeza — '+d.nome,d.custo))return false;
  if(!h.robos)h.robos=normalizarRobosLimpeza();
  h.robos[id]=true;
  return true;
}
function iniciar(s,id,origem,funcionario=null){
  const h=dados(s),d=h.setores[id],cfg=SETORES_HIGIENE[id], t=agora(s);
  const auto=origem==='automatica',insumo=auto?null:consumirInsumoRotinaLimpeza(s,id);
  const duracao=cfg.duracao*(h.upgrades.carrinho?.72:1)*(auto?.89:1)*(insumo?.tempo??1);
  const forca=(auto?.57:.39)+(h.upgrades.carrinho?.095:0)+(h.upgrades.lavadora?.105:0)+(insumo?.forca??0);
  let ate=t+duracao,rota=null;
  if(auto){
    const percursos=rotasLimpeza(id,funcionario);
    const saidaEm=t+4.0,chegadaEm=saidaEm+intervaloTrajetoLimpeza(percursos.ida);
    ate=chegadaEm+duracao;
    const lixeiras=estadoResiduosSetor(s,id).lixeiras.flatMap((l,slot)=>l.volume>0?[{id:l.id,slot,feita:false}]:[]);
    const descargaEm=ate+rotaLixeiras(id,lixeiras).duracao+intervaloTrajetoLimpeza(percursos.volta);
    rota={coletaEm:t+3,saidaEm,chegadaEm,descargaEm,lixeiras,
      retornoEm:descargaEm+2.5+intervaloTrajetoLimpeza(percursos.lavarIda)+4+intervaloTrajetoLimpeza(percursos.lavarVolta),
      retirado:false,recolhido:false,depositado:false,carga:0};
  }
  d.limpeza={origem,funcionario,desde:t,ate,forca,feito:0,insumo:insumo?.id??null,rota};
}
export function iniciarLimpezaSetor(s,setor){
  const id=localizar(setor),h=dados(s);
  if(!valido(id)||h.setores[id].limpeza||(h.setores[id].sujeira<.025&&!impactoResiduosSetor(s,id).totalChao&&!impactoResiduosSetor(s,id).totalVolume))return false;
  // Um jogador manual opera apenas uma rotina por vez. Contratados trabalham à parte.
  if(ids.some(chave=>h.setores[chave].limpeza?.origem==='manual'))return false;
  iniciar(s,id,'manual');return true;
}
export function sujarSetor(s,setor,quantidade){
  const id=localizar(setor),h=dados(s);
  if(!valido(id)||!Number.isFinite(quantidade)||quantidade<=0)return false;
  const d=h.setores[id],ant=d.sujeira;
  d.sujeira=num(d.sujeira+quantidade*(h.upgrades.preventiva?.70:1),0,1);
  sincronizar(s);return d.sujeira!==ant;
}
export function higienizarSetoresLegado(s,aumentarPontos,maximo=100,setor=null){
  const h=dados(s),limite=1-num(maximo,0,100)/100,delta=num(aumentarPontos,0,100)/100;
  const id=localizar(setor),lista=setor==null?ids:valido(id)?[id]:[];
  let mudou=false;
  for(const chave of lista){
    const d=h.setores[chave],n=Math.min(d.sujeira,Math.max(limite,d.sujeira-delta));
    if(n<d.sujeira){d.sujeira=n;mudou=true;}
  }
  sincronizar(s);return mudou;
}
export function atualizarHigieneSetores(s,dt,{agendar=true}={}){
  const h=dados(s),t=agora(s),d=dia(s),frac=num(dt,0,300)/300;
  let mudou=false;
  if(h.diaGasto!==d){h.diaGasto=d;h.gasto=0;h.gastosSetor={};mudou=true;}
  h.gastosSetor??={};
  for(const id of ids){
    const estado=h.setores[id];
    const desgaste=SETORES_HIGIENE[id].desgaste*frac*(h.upgrades.preventiva?.70:1);
    estado.sujeira=num(estado.sujeira+desgaste,0,1);
    const l=estado.limpeza;
    if(!l)continue;
    const r=l.rota;
    if(r&&!r.retirado&&t>=r.coletaEm){
      const insumo=consumirInsumoRotinaLimpeza(s,id);
      r.retirado=true;l.insumo=insumo?.id??null;
      if(insumo){
        const ajuste=(l.ate-r.chegadaEm)*(insumo.tempo-1);
        l.ate+=ajuste;r.descargaEm+=ajuste;r.retornoEm+=ajuste;l.forca+=insumo.forca;
      }
      mudou=true;
    }
    const inicio=r?.chegadaEm??l.desde;
    const valor=proporcao(t-inicio,l.ate-inicio);
    estado.sujeira=num(estado.sujeira-l.forca*Math.max(0,valor-l.feito),0,1);
    l.feito=Math.max(l.feito,valor);
    if(valor>=1&&(!r||!r.recolhido)){
      if(r){r.carga=r.lixeiras?recolherChaoParaEquipe(s,id):recolherCargaLimpeza(s,id);r.recolhido=true;}
      else{estado.limpeza=null;concluirColetaSetor(s,id);}
      estado.ultimo={dia:d,tempo:t,origem:l.origem};
      anotar(s,SETORES_HIGIENE[id].nome+': limpeza '+l.origem+' concluída.');
      mudou=true;
    }
    if(r?.lixeiras?.length&&t>=l.ate&&!r.depositado){
      for(const parada of rotaLixeiras(id,r.lixeiras).trechos){
        if(parada.slot==null||t<l.ate+parada.recolher)continue;
        const alvo=r.lixeiras.find(x=>x.slot===parada.slot);
        if(alvo.feita)continue;
        r.carga+=recolherLixeiraParaEquipe(s,id,alvo.id);
        alvo.feita=true;mudou=true;
      }
    }
    if(r&&!r.depositado&&t>=r.descargaEm+1.45){
      r.depositado=true;
      if(depositarCargaLimpeza(s,r.carga))anotar(s,'Casa de Limpeza: '+r.carga+' resíduo(s) de '+SETORES_HIGIENE[id].nome+' entregues.');
      mudou=true;
    }
    if(r&&t>=r.retornoEm){estado.limpeza=null;mudou=true;}
  }
  if(agendar&&h.equipe&&h.gasto<h.verba){
    const livres=equipeLivre(h);
    const ordem=ids.filter(id=>h.setores[id].automatica&&!h.setores[id].limpeza&&(sujeiraTotal(s,id,h.setores[id])>=SETORES_HIGIENE[id].limiar||impactoResiduosSetor(s,id).precisaColeta))
      .map(id=>({id,...cotaLimpezaOperacional(s,id,h.verba)}))
      .filter(c=>c.limite>0)
      .sort((a,b)=>b.prioridade-a.prioridade||sujeiraTotal(s,b.id,h.setores[b.id])-sujeiraTotal(s,a.id,h.setores[a.id]));
    for(const {id,limite} of ordem){
      if(!livres.length)break;
      const custo=custoRotinaLimpeza(s,id);
      if(h.gasto+custo>h.verba||(h.gastosSetor[id]??0)+custo>limite||
        !pagar(s,'Rotina automática · '+SETORES_HIGIENE[id].nome,custo))continue;
      h.gasto=moeda(h.gasto+custo);
      h.gastosSetor[id]=moeda((h.gastosSetor[id]??0)+custo);
      iniciar(s,id,'automatica',livres.shift());
      mudou=true;
    }
  }
  return sincronizar(s)||mudou;
}
