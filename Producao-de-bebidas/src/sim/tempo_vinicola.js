// O calendário do save usa 300 segundos canônicos por dia, independentemente
// de quantos minutos o jogador escolhe para cada jornada no relógio real.
export const SEGUNDOS_CANONICOS_DIA = 300;
export const DURACAO_DIA_PADRAO = 5;
export const DURACOES_DIA_MIN = Object.freeze([3,4,5,6,7,8,9,10]);
export const HORA_ABERTURA = 8;
export const HORA_FECHAMENTO = 22;
const temDuracao = min => DURACOES_DIA_MIN.includes(min);
export const duracaoDiaVinicola = s => temDuracao(s?.duracaoDiaMin) ? s.duracaoDiaMin : DURACAO_DIA_PADRAO;
export const escalaJornada = s => duracaoDiaVinicola(s)/DURACAO_DIA_PADRAO;
export const segundosCanonicos = (s,segundosReais) => segundosReais/escalaJornada(s);
export const valorDiarioNaJornada = (s,valor) => Math.round(valor*escalaJornada(s)*100)/100;

export function horaSolar(s,encerrado=false){
  const tempo = Number.isFinite(s.tempo) ? s.tempo : 0;
  const parte = encerrado ? 1 : (Math.max(0,tempo)%SEGUNDOS_CANONICOS_DIA)/SEGUNDOS_CANONICOS_DIA;
  return HORA_ABERTURA+(HORA_FECHAMENTO-HORA_ABERTURA)*parte;
}

export function normalizarDuracaoDia(s,origem=s) {
  const configurada=duracaoDiaVinicola(origem);
  const pendente=origem?.duracaoDiaPendente;
  s.duracaoDiaMin=configurada;
  if(temDuracao(pendente)&&pendente!==configurada)s.duracaoDiaPendente=pendente;
  else delete s.duracaoDiaPendente;
}

export function configurarDuracaoDia(s,min) {
  if(!temDuracao(min)) return false;
  const ativa=duracaoDiaVinicola(s);
  if(min===ativa){
    if(!s.duracaoDiaPendente) return false;
    delete s.duracaoDiaPendente;
    return true;
  }
  const inicio=((s.dia??1)-1)*SEGUNDOS_CANONICOS_DIA;
  const comeceu=s.tempo>inicio+.00001 || s.demanda>0 || s.movimentoDia?.entradas>0 ||
    Object.values(s.funcionarios??{}).some(pessoas=>pessoas.some(p=>p.pago===s.dia));
  if(comeceu) {
    if(s.duracaoDiaPendente===min) return false;
    s.duracaoDiaPendente=min;
  } else {
    s.duracaoDiaMin=min;
    delete s.duracaoDiaPendente;
  }
  return true;
}

export function aplicarDuracaoDiaPendente(s){
  if(temDuracao(s.duracaoDiaPendente))s.duracaoDiaMin=s.duracaoDiaPendente;
  delete s.duracaoDiaPendente;
}

