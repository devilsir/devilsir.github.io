// Modelo didático, não uma previsão meteorológica. O ano da campanha é comprimido.
export const DIAS_ESTACAO = 24;
export const ESTACOES_CULTIVO = Object.freeze(['Verão','Outono','Inverno','Primavera']);

const perfis = [
  {min:20,max:31,chuva:.56,temporal:.26,estiagem:7},
  {min:16,max:27,chuva:.33,temporal:.14,estiagem:7},
  {min:12,max:24,chuva:.15,temporal:.06,estiagem:6},
  {min:17,max:29,chuva:.40,temporal:.19,estiagem:7},
];
const arred = n => Math.round(n*10)/10;
const limitar = (n,min,max) => Math.max(min,Math.min(max,n));
const diaValido = n => { const v=Number(n); return Number.isFinite(v) ? Math.max(1,Math.trunc(v)) : 1; };
const estacaoDoDia = d => Math.floor((d-1)/DIAS_ESTACAO)%4;
function hashSemente(semente = 'terra-ao-copo') {
  let h = 2166136261;
  for (const c of String(semente)) h = Math.imul(h ^ c.codePointAt(0),16777619);
  return h|0;
}
function aleatorio(dia,semente,canal) {
  let h = semente ^ Math.imul(dia,0x9e3779b9) ^ Math.imul(canal,0x85ebca6b);
  h = Math.imul(h ^ (h>>>16),0x7feb352d);
  h = Math.imul(h ^ (h>>>15),0x846ca68b);
  return ((h ^ (h>>>16))>>>0)/4294967296;
}
function estadoBase(dia,seed) {
  const p=perfis[estacaoDoDia(dia)];
  // Cada bloco de três dias partilha parte da umidade, sem quebrar a previsão ao salvar.
  const umidade=.30*aleatorio(Math.ceil(dia/3),seed,1)+.70*aleatorio(dia,seed,2);
  const chuva=umidade < .15+.70*p.chuva;
  const temporal=chuva && aleatorio(dia,seed,3)<p.temporal;
  return {p,chuva,temporal};
}
function diaComSeed(dia,seed) {
  const {p,chuva,temporal}=estadoBase(dia,seed);
  let diasSemChuva=0;
  if (!chuva) {
    while (diasSemChuva<15 && dia-diasSemChuva>=1 && !estadoBase(dia-diasSemChuva,seed).chuva) diasSemChuva++;
  }
  const ondaCalor=!chuva && (diasSemChuva>=p.estiagem || aleatorio(dia,seed,4)>.87);
  const estiagem=!chuva && diasSemChuva>=p.estiagem;
  const condicao=temporal?'temporal':chuva?'chuva':estiagem?'estiagem':ondaCalor?'calor':'aberto';
  const rotulo={temporal:'Temporal',chuva:'Chuva',estiagem:'Estiagem',calor:'Calor',aberto:'Tempo aberto'}[condicao];
  const minima=Math.round(p.min+4*(aleatorio(dia,seed,5)-.5)+(ondaCalor?1:0));
  const maxima=Math.round(p.max+6*(aleatorio(dia,seed,6)-.5)+(estiagem?3:ondaCalor?4:temporal?-4:chuva?-2:0));
  const chuvaMm=Math.round(temporal?24+31*aleatorio(dia,seed,7):chuva?3+18*aleatorio(dia,seed,7):0);
  const ventoKmh=Math.round(temporal?34+35*aleatorio(dia,seed,8):chuva?12+17*aleatorio(dia,seed,8):4+17*aleatorio(dia,seed,8));
  const intensidade=temporal ? .68+.32*(chuvaMm/55) : chuva ? .18+.40*(chuvaMm/21) : 0;
  return {dia,estacao:ESTACOES_CULTIVO[estacaoDoDia(dia)],condicao,rotulo,minima,maxima,tempMedia:arred((minima+maxima)/2),chuvaMm,ventoKmh,intensidade,diasSemChuva};
}
export function climaDoDia(dia,semente) {
  return diaComSeed(diaValido(dia),hashSemente(semente));
}
export function previsaoClima(dia,quantidade=5,semente) {
  const inicio=diaValido(dia),seed=hashSemente(semente);
  const n=limitar(Math.trunc(Number(quantidade)||0),0,30);
  return Array.from({length:n},(_,i)=>diaComSeed(inicio+i,seed));
}
export function efeitosDoClima(clima,{protegido=false,irrigada=false,temperaturaControlada=false}={}) {
  const c=clima ?? climaDoDia(1), temCalor=Math.max(0,c.maxima-28), frio=Math.max(0,18-c.tempMedia);
  const seca=c.condicao==='estiagem', temporal=c.condicao==='temporal';
  const calor=temCalor*(protegido ? .37 : 1);
  const penalidadeSeca=seca ? ((irrigada||protegido) ? .035 : .24) : 0;
  const penalidadeTemporal=temporal ? (protegido ? .03 : .18) : 0;
  const crescimento=limitar(1-calor*.027-frio*(protegido ? .023 : .04)-penalidadeSeca-penalidadeTemporal,.54,1.04);
  // Fração da rega habitual; em estufa não há alívio direto pela chuva.
  const consumoAgua=limitar(1+calor*.045+(seca ? .20 : 0)-(protegido?0:c.chuvaMm*.038),.18,1.58);
  // Incremento adimensional para integrar ao risco já existente, não uma probabilidade calibrada.
  const riscoDoenca=limitar((temporal ? .13 : c.chuvaMm*.006)*(protegido ? .38 : 1)+(seca ? .018 : 0),0,.16);
  // A fermentação ocorre em recinto: só uma fração da oscilação ambiente chega ao tanque.
  const tempFermentacaoDelta=temperaturaControlada?0:arred(limitar((c.tempMedia-22)*.31,-3,4));
  return {crescimento,consumoAgua,riscoDoenca,tempFermentacaoDelta};
}
