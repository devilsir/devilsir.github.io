import {registrarDespesa} from './relatorios_vinicola.js';
import {valorDiarioNaJornada} from './tempo_vinicola.js';

const setor=(nome,base,efeito)=>Object.freeze({nome,base,efeito});
export const SETORES_VERBA=Object.freeze({
  campo:setor('Plantação',38,'Rendimento das novas colheitas e custo de insumos de plantio.'),
  cantina:setor('Cantina',58,'Volume por operação de preparo e envase.'),
  lab:setor('Laboratório',49,'Volume que cada operação consegue analisar e custo dos reagentes.'),
  adega:setor('Adega',34,'Capacidade de transferência, ritmo dos serviços e custo do suprimento geral de limpeza.'),
  mercado:setor('Loja',43,'Capacidade de atendimento no jogo e custo do estoque comercial de revenda.'),
  fabrica:setor('Oficina e horta',41,'Ritmo dos novos lotes, colheita da horta e custo dos insumos.'),
  praca:setor('Praça de alimentação',37,'Atendimentos por expediente, ritmo de reposição e custo das bebidas de fornecedor.'),
  farmacia:setor('Farmácia',29,'Organização e atendimento da equipe, além do custo de materiais didáticos.'),
  estufa:setor('Estufa',32,'Volume das novas colheitas, custo das mudas e ritmo do apoio contratado.'),
  pavilhao:setor('Pavilhão',31,'Ritmo da equipe de apoio e taxa operacional para participar dos eventos. Não muda as notas.'),
  salao:setor('Salão de festas',36,'Ritmo da equipe e avaliação da recepção dos convidados.'),
});
const nomes=Object.keys(SETORES_VERBA);
const aliases=Object.freeze({loja:'mercado',oficina:'fabrica',festas:'salao',laboratorio:'lab',plantacao:'campo',horta:'fabrica',concurso:'pavilhao',apiario:'campo'});
const tem=(tab,chave)=>Object.hasOwn(tab,chave);
const localizar=id=>tem(aliases,id)?aliases[id]:id;
const num=(x,min,max,alternativa=min)=>Number.isFinite(x)?Math.max(min,Math.min(max,x)):alternativa;
const pct=x=>Math.round(num(x,0,200,100));
const dia=s=>Math.floor(num(s?.dia,1,1e7));
const moeda=v=>Math.round(v*100)/100;
const fator=p=>p<=100?.60+.40*p/100:1+.28*(p-100)/100;
const fatorCusto=p=>p<100?.83+.17*p/100:1;

export function normalizarVerbaSetores(s,salvo=s.verbaSetores){
  const d=dia(s);
  const reconhecido=salvo?.dia===d;
  s.verbaSetores={dia:d,setores:Object.fromEntries(nomes.map(id=>{
    const anterior=salvo?.setores?.[id];
    return [id,{percentual:pct(anterior?.percentual),efetivo:reconhecido?pct(anterior?.efetivo):100,
      gasto:reconhecido?num(anterior?.gasto,0,SETORES_VERBA[id].base*2):0,
      semSaldo:reconhecido&&anterior?.semSaldo===true}];
  }))};
  return s.verbaSetores;
}
const dados=s=>s.verbaSetores??normalizarVerbaSetores(s);
function custoExtra(s,id,p){
  return valorDiarioNaJornada(s,SETORES_VERBA[id].base*Math.max(0,p-100)/100);
}
export function percentualOperacional(s,setor){
  return dados(s).setores[localizar(setor)]?.efetivo??100;
}
export function fatorOperacional(s,setor){
  return fator(percentualOperacional(s,setor));
}
export function custoOperacionalSetor(s,setor,preco){
  const p=percentualOperacional(s,setor);
  return p<100?moeda(preco*fatorCusto(p)):preco;
}
export function estadoVerbaSetor(s,setor){
  const id=localizar(setor),r=tem(SETORES_VERBA,id)?dados(s).setores[id]:null;
  if(!r)return null;
  return {percentual:r.percentual,efetivo:r.efetivo,custo:custoExtra(s,id,r.percentual),gastoHoje:r.gasto,
    fator:fator(r.efetivo),fatorCusto:fatorCusto(r.efetivo),pendente:r.percentual!==r.efetivo,semSaldo:r.semSaldo,
    descricao:SETORES_VERBA[id].efeito};
}
export function definirVerbaSetor(s,setor,percentual){
  const id=localizar(setor);
  if(!tem(SETORES_VERBA,id)||!Number.isSafeInteger(percentual)||percentual<0||percentual>200)return false;
  dados(s).setores[id].percentual=percentual;
  return true;
}
export function abrirDiaVerbaSetores(s){
  const v=dados(s),hoje=dia(s);
  if(v.dia===hoje)return false;
  v.dia=hoje;
  for(const id of nomes){
    const d=v.setores[id];
    const adicional=custoExtra(s,id,d.percentual);
    const pago=adicional===0||(Number.isFinite(s.caixa)&&s.caixa>=adicional);
    d.semSaldo=!pago;
    d.efetivo=pago?d.percentual:100;
    d.gasto=pago?adicional:0;
    if(!pago||!adicional)continue;
    s.caixa=moeda(s.caixa-adicional);s.despesa=moeda((s.despesa??0)+adicional);
    if(Array.isArray(s.movimentoDia?.saidas))registrarDespesa(s,'Verba operacional',SETORES_VERBA[id].nome,adicional);
  }
  return true;
}

// A verba geral de limpeza continua rígida. Abaixo de 100% o setor usa apenas sua fração;
// acima de 100% ganha prioridade sobre rotinas igualmente elegíveis, sem transferências.
export function cotaLimpezaOperacional(s,setor,verbaGeral){
  const p=percentualOperacional(s,setor),verba=num(verbaGeral,0,1e6);
  return {prioridade:p,limite:moeda(verba*Math.min(100,p)/100)};
}
