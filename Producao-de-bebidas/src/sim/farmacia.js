
import {registrarDespesa} from './relatorios_vinicola.js';
import {sujarSetor} from './higiene_setores.js';
import {custoOperacionalSetor} from './verba_setores.js';

export const MODOS_FARMACIA = {
  metabolito:'Substância produzida pelo microrganismo',
  recombinante:'Proteína recombinante',
  vivo:'Microrganismo vivo',
};
export const CASOS_FARMACIA = {
  penicilinas:['Penicilinas','Antibióticos','metabolito','Fungos do gênero Penicillium estão na origem das penicilinas. A amoxicilina é um exemplo de derivado semissintético; não é o produto direto da fermentação.'],
  cefalosporinas:['Cefalosporinas','Antibióticos','metabolito','A cefalosporina C tem origem fúngica, historicamente associada a Acremonium. A cefalexina é um derivado semissintético.'],
  eritromicina:['Eritromicina','Antibióticos','metabolito','A eritromicina tem origem em uma bactéria do solo, Saccharopolyspora erythraea, cuja classificação já mudou.'],
  tetraciclinas:['Tetraciclinas','Antibióticos','metabolito','A família inclui compostos de origem microbiana, como a oxitetraciclina, e derivados modificados depois.'],
  estreptomicina:['Estreptomicina','Antibióticos','metabolito','A estreptomicina foi identificada em estudos com uma bactéria do solo, Streptomyces griseus.'],
  vancomicina:['Vancomicina','Antibióticos','metabolito','A vancomicina é um produto natural associado à bactéria do solo Amycolatopsis orientalis. Nem todos esses antibióticos vêm do gênero Streptomyces.'],
  lovastatina:['Lovastatina','Estatinas','metabolito','A lovastatina é um exemplo de estatina de origem fúngica.'],
  pravastatina:['Pravastatina','Estatinas','metabolito','A pravastatina pode ser obtida por biotransformação de um precursor microbiano. Biotransformação não é sinônimo de obter o produto final diretamente do primeiro cultivo.'],
  ciclosporina:['Ciclosporina','Imunossupressores','metabolito','A ciclosporina é um metabólito fúngico, diferente de uma proteína humana recombinante.'],
  tacrolimo:['Tacrolimo','Imunossupressores','metabolito','O tacrolimo é um metabólito de origem bacteriana, associado a Streptomyces.'],
  insulina:['Insulina humana','Hormônios','recombinante','No caso da insulina humana recombinante, o microrganismo funciona como produtor da proteína; as células produtoras não são o produto final.'],
  somatropina:['Somatropina','Hormônios','recombinante','É o hormônio do crescimento humano produzido por tecnologia recombinante. Neste caso, o produto de interesse também é uma proteína.'],
  b12:['Vitamina B12','Vitaminas','metabolito','A produção microbiana de cobalamina é um exemplo de obtenção industrial de uma vitamina por fermentação.'],
  b2:['Riboflavina (B2)','Vitaminas','metabolito','Microrganismos são usados na produção industrial de riboflavina, também chamada de vitamina B2.'],
  boulardii:['Saccharomyces boulardii','Probióticos','vivo','Neste caso, a levedura viva é o produto de interesse. A liofilização pode facilitar conservação; manter a viabilidade é parte da avaliação.'],
  lactobacilos:['Lactobacilos','Probióticos','vivo','Aqui o produto contém células vivas. Identidade, viabilidade e características da cepa importam; os efeitos não são iguais para todos os produtos.'],
};
export const EQUIPAMENTOS_FARMACIA = {
  biorreator:{nome:'Maquete de biorreator',preco:0,descricao:'Representa a etapa industrial de produção, sem parâmetros de cultivo.'},
  purificacao:{nome:'Estação de separação e purificação',preco:220,descricao:'Mostra a diferença entre o material de origem e o produto de interesse.'},
  liofilizador:{nome:'Maquete de liofilizador',preco:220,descricao:'Representa a conservação de alguns produtos, como formulações com células vivas.'},
  controle:{nome:'Bancada de controle de qualidade',preco:150,descricao:'Permite revisar o registro do caso e a evidência didática.'},
  frio:{nome:'Armário de cadeia fria',preco:130,descricao:'Representa o armazenamento conforme a rotulagem do produto, quando necessário.'},
};
export const INSUMOS_FARMACIA = {
  amostras:{nome:'Amostras cenográficas lacradas',preco:35,qtd:4},
  fichas:{nome:'Fichas de rastreabilidade',preco:18,qtd:4},
  etiquetas:{nome:'Etiquetas didáticas',preco:12,qtd:4},
};
export const DECORACOES_FARMACIA = {
  paineis:{nome:'Painéis de microbiologia',preco:85},
  plantas:{nome:'Vasos decorativos',preco:60},
  vitrine:{nome:'Vitrine de exposição',preco:160},
};
const tem=(reg,id)=>typeof id==='string'&&Object.hasOwn(reg,id);
const mapa=(r,f)=>Object.fromEntries(Object.keys(r).map(k=>[k,f(k)]));
const inteiro=(n,max)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;

export const MAX_CASOS_FARMACIA = Object.keys(CASOS_FARMACIA).length;
const prazoObservacao=12; // cronômetro didático da maquete, não tempo biológico.
const hora=s=>Number.isFinite(s.tempo)?Math.max(0,s.tempo):0;
const vagasBase=f=>1+Number(Boolean(f.equipamentos.purificacao&&f.equipamentos.liofilizador));
const vagas=f=>Math.min(MAX_CASOS_FARMACIA,vagasBase(f)+(f.postosDidaticos??0));
const requisitaExpansao=['controle','purificacao','liofilizador','frio'];
const IDs=f=>Object.keys(f.lotes);
function atualizarFoco(f) {
  const ativos=Object.values(f.lotes);
  f.lote=ativos.find(l=>l.fase==='observacao')??ativos.find(l=>l.fase==='qualidade')??{};
}
export function normalizarFarmacia(s) {
  const a=s.farmacia,tempo=hora(s);
  const equipamentos=mapa(EQUIPAMENTOS_FARMACIA,k=>k==='biorreator'||a?.equipamentos?.[k]===true);
  const salvos=a?.lotes&&typeof a.lotes==='object'&&!Array.isArray(a.lotes)
    ? Object.entries(a.lotes):[[a?.lote?.id,a?.lote]];
  const postosDidaticos=inteiro(a?.postosDidaticos,MAX_CASOS_FARMACIA-vagasBase({equipamentos}));
  const lotes={};
  let observando=0;
  for(const [id,l] of salvos.slice(0,MAX_CASOS_FARMACIA)) {
    if(!tem(CASOS_FARMACIA,id)||!l||l.id!==id||!['fila','observacao','qualidade'].includes(l.fase))continue;
    if(l.fase!=='fila'&&(!Number.isFinite(l.ate)||l.ate<0||l.ate>tempo+60))continue;
    if(l.fase==='observacao'&&observando++>=vagas({equipamentos,postosDidaticos})) lotes[id]={id,fase:'fila',ate:0};
    else lotes[id]={id,fase:l.fase,ate:l.fase==='fila'?0:l.ate};
  }
  s.farmacia={
    equipamentos,lotes,postosDidaticos,
    insumos:mapa(INSUMOS_FARMACIA,k=>a?.insumos ? inteiro(a.insumos[k],999) : 2),
    decoracoes:mapa(DECORACOES_FARMACIA,k=>a?.decoracoes?.[k]===true),
    casos:mapa(CASOS_FARMACIA,k=>a?.casos?.[k]===true),
  };
  atualizarFoco(s.farmacia);
  return s.farmacia;
}
const estado=s=>s.farmacia?.lotes?s.farmacia:normalizarFarmacia(s);
export const casosAtivosFarmacia=s=>Object.values(estado(s).lotes);

export function comprarFarmacia(s,tipo,id) {
  if (!['equipamentos','insumos','decoracoes'].includes(tipo)) return false;
  const tabela=tipo==='equipamentos'?EQUIPAMENTOS_FARMACIA:tipo==='insumos'?INSUMOS_FARMACIA:DECORACOES_FARMACIA;
  if(!tem(tabela,id)) return false;
  const f=estado(s),d=tabela[id];
  const preco=tipo==='insumos'?custoOperacionalSetor(s,'farmacia',d.preco):d.preco;
  if(!Number.isFinite(s.caixa)||s.caixa<preco || (tipo==='insumos'?f.insumos[id]+d.qtd>999:f[tipo][id]))return false;
  s.caixa=Math.round((s.caixa-preco)*100)/100;s.despesa=Math.round(((s.despesa??0)+preco)*100)/100;
  registrarDespesa(s,'Farmácia educativa',d.nome,preco);
  if(tipo==='insumos')f.insumos[id]+=d.qtd;
  else f[tipo][id]=true;
  return true;
}
export function capacidadeFarmacia(s) {
  const f=estado(s),instaladas=vagas(f),faltam=requisitaExpansao.filter(id=>!f.equipamentos[id]);
  const preco=85+8*(f.postosDidaticos??0);
  return {instaladas,maximo:MAX_CASOS_FARMACIA,preco,faltam,
    pode:instaladas<MAX_CASOS_FARMACIA&&!faltam.length&&Number.isFinite(s.caixa)&&s.caixa>=preco};
}
export function comprarPostoFarmacia(s) {
  const p=capacidadeFarmacia(s);
  if(!p.pode)return false;
  const f=estado(s);
  s.caixa=Math.round((s.caixa-p.preco)*100)/100;
  s.despesa=Math.round(((s.despesa??0)+p.preco)*100)/100;
  f.postosDidaticos=(f.postosDidaticos??0)+1;
  registrarDespesa(s,'Farmácia educativa','Posto de observação da maquete',p.preco);
  atualizarFarmacia(s);
  return true;
}

export function exigenciasFarmacia(id) {
  const modo=CASOS_FARMACIA[id]?.[2];
  return ['biorreator','controle',...(modo==='vivo'?['liofilizador']:modo==='recombinante'?['purificacao','frio']:['purificacao'])];
}
export function planejamentoFarmacia(s,id) {
  const f=estado(s);
  if(!tem(CASOS_FARMACIA,id))return {pode:false,motivo:'caso',equipamentos:[],insumos:[]};
  const equipamentos=exigenciasFarmacia(id).filter(k=>!f.equipamentos[k]);
  const insumos=Object.keys(INSUMOS_FARMACIA).filter(k=>!f.insumos[k]);
  const ocupadas=casosAtivosFarmacia(s).filter(l=>l.fase==='observacao').length;
  const motivo=Object.hasOwn(f.lotes,id)?'ativo':equipamentos.length?'equipamentos':insumos.length?'insumos':
    IDs(f).length>=MAX_CASOS_FARMACIA?'fila':null;
  return {pode:!motivo,motivo,equipamentos,insumos,ocupadas,vagas:vagas(f)};
}
export function iniciarCasoFarmacia(s,id) {
  const plano=planejamentoFarmacia(s,id);
  if(!plano.pode)return false;
  const f=estado(s),inicio=plano.ocupadas<plano.vagas&&!Object.values(f.lotes).some(l=>l.fase==='fila');
  for(const k of Object.keys(INSUMOS_FARMACIA))f.insumos[k]--;
  f.lotes[id]={id,fase:inicio?'observacao':'fila',ate:inicio?hora(s)+prazoObservacao:0};
  atualizarFoco(f);
  return true;
}
export function atualizarFarmacia(s) {
  const f=estado(s),tempo=hora(s),lotes=f.lotes;
  let livres,ocupadas=0,temFila=false,mudou=false;
  for(const id in lotes) {
    const l=lotes[id];
    if(l.fase==='fila'){temFila=true;continue;}
    if(l.fase!=='observacao')continue;
    ocupadas++;
    if(l.ate>tempo)continue;
    (livres??=[]).push(l.ate);
    l.fase='qualidade';mudou=true;
  }
  if(temFila&&(livres?.length||ocupadas<vagas(f))) {
    livres??=[];
    for(let i=ocupadas;i<vagas(f);i++)livres.push(tempo);
    for(const id in lotes) {
      const l=lotes[id];
      if(l.fase!=='fila'||!livres.length)continue;
      livres.sort((a,b)=>a-b);
      l.ate=livres.shift()+prazoObservacao;
      l.fase=l.ate<=tempo?'qualidade':'observacao';
      if(l.fase==='qualidade')livres.push(l.ate);
      mudou=true;
    }
  }
  // O foco da maquete só muda quando a fase de algum caso realmente muda.
  if(mudou)atualizarFoco(f);
  return mudou;
}
export function encerrarCasoFarmacia(s,resposta,caso) {
  const f=estado(s),l=caso==null?Object.values(f.lotes).find(o=>o.fase==='qualidade'):f.lotes[caso];
  if(l?.fase!=='qualidade'||CASOS_FARMACIA[l.id]?.[2]!==resposta)return false;
  const id=l.id;
  f.casos[id]=true;delete f.lotes[id];
  sujarSetor(s,'farmacia',.038);
  atualizarFoco(f);
  if(Array.isArray(s.diario)){
    s.diario.unshift('Dia '+s.dia+' · Caso didático conferido: '+CASOS_FARMACIA[id][0]+'.');
    s.diario.length=Math.min(24,s.diario.length);
  }
  return true;
}
