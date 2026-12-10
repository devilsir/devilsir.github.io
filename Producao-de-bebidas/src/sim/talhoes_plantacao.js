import {manejoCampo,registrarSafra,receberSafra} from './agro_vinicola.js';
import { UVAS } from './receitas_jogo.js';
import { EXPANSOES_PLANTACAO,nivelExpansaoPlantacao } from './expansao_plantacao.js';
import { registrarDespesa,registrarProducao } from './relatorios_vinicola.js';
import {custoOperacionalSetor,fatorOperacional} from './verba_setores.js';

export const TALHOES_CAMPO = [1,2,3,4,5,6].map(numero=>({id:'campo-extra-'+numero,numero}));
export const OPCOES_TALHAO_CAMPO = {
  vinho:{nome:'Videiras',insumo:'Uvas',custo:28,duracao:105,qtd:19},
  cerveja:{nome:'Cevada para cerveja',insumo:'Cevada',custo:21,duracao:90,qtd:17},
  cachaca:{nome:'Cana-de-açúcar',insumo:'Cana-de-açúcar',custo:25,duracao:108,qtd:21},
  hidromel:{nome:'Apiário e flores',insumo:'Mel',custo:35,duracao:125,qtd:16},
  uisque:{nome:'Cevada para malte',insumo:'Cevada para malte',custo:24,duracao:100,qtd:16},
  gim:{nome:'Zimbro e botânicos',insumo:'Botânicos',custo:31,duracao:115,qtd:17},
};
const agora=s=>Math.max(0,Number(s.tempo)||0);
const maximo=100000;
const vinhoUva=s=> Object.hasOwn(UVAS,s.receitas?.vinho?.uva) ? s.receitas.vinho.uva : 'padrao';
const dinheiro=n=>Math.round(n*100)/100;

export function talhoesCampoAtivos(s) {
  return TALHOES_CAMPO.slice(0,EXPANSOES_PLANTACAO.campo[nivelExpansaoPlantacao(s,'campo')].parcelasExtras);
}
export function normalizarTalhoesCampo(salvos,tempo) {
  return Object.fromEntries(TALHOES_CAMPO.flatMap(({id})=>{
    const r=salvos?.[id];
    return Object.hasOwn(OPCOES_TALHAO_CAMPO,r?.cultura)&&Number.isFinite(r?.prontoEm)&&r.prontoEm>=0&&r.prontoEm<=tempo+300 ?
      [[id,{cultura:r.cultura,prontoEm:r.prontoEm,...(r.cultura==='vinho' ? {uva:Object.hasOwn(UVAS,r.uva)?r.uva:'padrao'}:{})}]]:[];
  }));
}
export function rendimentoTalhao(s,id,cultura) {
  const op=OPCOES_TALHAO_CAMPO[cultura];
  if (!op) return 0;
  const base=id==='campo-extra-1' && nivelExpansaoPlantacao(s,'campo')>=2 ? Math.floor(op.qtd*1.23) : op.qtd;
  return Math.max(1,Math.round(base*manejoCampo(s,cultura).multiplicadorRendimento*fatorOperacional(s,'campo')));
}
export function plantarTalhaoCampo(s,id,cultura,{uva}={}) {
  const d=Object.hasOwn(OPCOES_TALHAO_CAMPO,cultura) ? OPCOES_TALHAO_CAMPO[cultura] : null;
  const f=s.fermentados;
  const custo=d?custoOperacionalSetor(s,'campo',d.custo):0;
  if (!f || !d || !s.equipamentos?.cultivo || !talhoesCampoAtivos(s).some(t=>t.id===id) || f.talhoes?.[id] || !Number.isFinite(s.caixa) || s.caixa<custo) return false;
  (f.talhoes??={})[id]={cultura,prontoEm:agora(s)+d.duracao*manejoCampo(s,cultura).multiplicadorTempo,...(cultura==='vinho'?{uva:Object.hasOwn(UVAS,uva)?uva:vinhoUva(s)}:{})};
  s.caixa=dinheiro(s.caixa-custo);
  s.despesa=dinheiro((s.despesa??0)+custo);
  if (Array.isArray(s.movimentoDia?.saidas)) registrarDespesa(s,'Cultivo no talhão',d.nome,custo);
  return true;
}
export function colherTalhaoCampo(s,id) {
  if (!talhoesCampoAtivos(s).some(t=>t.id===id)) return false;
  const f=s.fermentados;
  const cultivo=f?.talhoes?.[id], d=Object.hasOwn(OPCOES_TALHAO_CAMPO,cultivo?.cultura)?OPCOES_TALHAO_CAMPO[cultivo.cultura]:null;
  if (!d || cultivo.prontoEm>agora(s) || !Number.isFinite(s.materia?.[cultivo.cultura])) return false;
  const n=rendimentoTalhao(s,id,cultivo.cultura);
  if (s.materia[cultivo.cultura]+n>maximo) return false;
  receberSafra(s,{bebida:cultivo.cultura,qtd:n,...registrarSafra(s,cultivo.cultura,n,manejoCampo(s,cultivo.cultura))});
  delete f.talhoes[id];
  if (Array.isArray(s.movimentoDia?.producao)) registrarProducao(s,'un. colhidas',d.insumo,n);
  return true;
}
