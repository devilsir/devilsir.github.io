import {climaDoDia} from './clima_cultivo.js';
import {registrarDespesa} from './relatorios_vinicola.js';
export const INFRAESTRUTURA=Object.freeze({
  ventilacaoOficina:{nome:'Climatização da oficina',local:'Fábrica de fermentados',custo:620,icone:'fan',descricao:'Isola as bancadas de fermentação das oscilações térmicas do dia. Não altera os prazos de licores por maceração.'},
  purificadorFarmacia:{nome:'Purificador do acervo',local:'Farmácia de biotecnologia',custo:390,icone:'filter',descricao:'Filtragem demonstrativa do ar do acervo, com visor de operação. Não substitui infraestrutura de segurança de laboratório.'},
  geradorPavilhao:{nome:'Gerador de apoio',local:'Pavilhão de concursos',custo:740,icone:'power',descricao:'Mantém a iluminação auxiliar do pavilhão nos temporais. As notas dos jurados não mudam.'},
});
export function normalizarInfraestrutura(s,antigo=s.infraestrutura){
  s.infraestrutura=Object.fromEntries(Object.keys(INFRAESTRUTURA).map(id=>[id,antigo?.[id]===true]));
  return s.infraestrutura;
}
export function comprarInfraestrutura(s,id){
  if(!Object.hasOwn(INFRAESTRUTURA,id)||s.infraestrutura?.[id])return false;
  const d=INFRAESTRUTURA[id];
  if(!Number.isFinite(s.caixa)||s.caixa<d.custo)return false;
  if(!s.infraestrutura)normalizarInfraestrutura(s);
  s.caixa=Math.round((s.caixa-d.custo)*100)/100;
  s.despesa=Math.round(((s.despesa??0)+d.custo)*100)/100;
  s.infraestrutura[id]=true;
  if(s.movimentoDia?.saidas)registrarDespesa(s,'Instalações',d.nome,d.custo);
  if(Array.isArray(s.diario)){s.diario.unshift(`Dia ${s.dia} · ${d.nome} instalada.`);s.diario.splice(24);}
  return true;
}
const fermentados=new Set(['pao','iogurte','queijo','picles','chucrute','leite_fermentado','kefir']);
export function duracaoOficina(s,id,base){
  if(s.infraestrutura?.ventilacaoOficina||!fermentados.has(id))return base;
  const t=climaDoDia(s.dia,s.nome).tempMedia;
  return Math.round(base*(1+Math.min(.28,Math.max(0,21-t)*.032+Math.max(0,t-27)*.037)));
}
