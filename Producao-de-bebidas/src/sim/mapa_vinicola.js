import { ENTRADA_MERCADO, ESCADA_ADEGA, PROFUNDIDADE_ADEGA } from './layout_mercado.js';

const {x:escadaX,inicio:escadaInicio,fim:escadaFim} = ESCADA_ADEGA;

export const SETORES_MAPA = {
  campo:{ nome:'Plantação',entrada:[-18,8.3],recebimento:[-18,6.75],inicio:[-18,0,10.1],area:[-28,-8,-5.2,8.4],origem:[-18,2] },
  cantina:{ nome:'Cantina',entrada:[-11,14.8],recebimento:[-11,17.3],inicio:[-11,0,13.6],area:[-19,-3,14.7,26.8],origem:[-11,20.8] },
  lab:{ nome:'Laboratório',entrada:[15,14.8],recebimento:[15,17.3],inicio:[15,0,13.6],area:[6.2,23.8,14.7,25.6],origem:[15,21.4] },
  mercado:{ nome:'Loja',entrada:[0,6.2],recebimento:[0,ENTRADA_MERCADO-1.6],inicio:[0,0,10.1] },
  adega:{ nome:'Adega',entrada:[0,6.2],recebimento:[escadaX,escadaFim-.53,-PROFUNDIDADE_ADEGA],
    passagem:[[0,4.07],[escadaX,4.07],[escadaX,escadaInicio],[escadaX,escadaFim,-PROFUNDIDADE_ADEGA]],
    inicio:[3.42,-PROFUNDIDADE_ADEGA,-2.22] },
};

export function trajetoEntrega(origem,destino) {
  const a = SETORES_MAPA[origem], b = SETORES_MAPA[destino];
  const pontos = [a.recebimento,...(a.passagem ?? []).slice().reverse(),a.entrada,[a.entrada[0],10],
    [b.entrada[0],10],b.entrada,...(b.passagem ?? []),b.recebimento];
  const medidas = [];
  let total = 0;
  for (let i=1;i<pontos.length;i++) {
    const ini = pontos[i-1], fim = pontos[i];
    const distancia = Math.hypot(fim[0]-ini[0],fim[1]-ini[1],(fim[2] ?? 0)-(ini[2] ?? 0));
    if (distancia > .01) { medidas.push({ini,fim,distancia,inicio:total}); total += distancia; }
  }
  return {medidas,total};
}

export function posicaoEntrega(trajeto,fracao) {
  const ponto = Math.max(0,Math.min(1,fracao))*trajeto.total;
  const trecho = trajeto.medidas.find(t => ponto < t.inicio+t.distancia) ?? trajeto.medidas.at(-1);
  const f = (ponto-trecho.inicio)/trecho.distancia;
  const dx = trecho.fim[0]-trecho.ini[0], dz = trecho.fim[1]-trecho.ini[1];
  const y = trecho.ini[2] ?? 0;
  return {x:trecho.ini[0]+dx*f,y:y+((trecho.fim[2] ?? 0)-y)*f,z:trecho.ini[1]+dz*f,angulo:Math.atan2(-dx,-dz)};
}

export const TIPOS_CARGA = { insumo:'insumos',fermentando:'lote para análise',paraAdega:'lote para maturação',pronto:'bebida liberada',garrafas:'garrafas prontas' };
