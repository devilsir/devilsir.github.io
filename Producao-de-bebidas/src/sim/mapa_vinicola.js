import { ENTRADA_MERCADO, ESCADA_ADEGA, PROFUNDIDADE_ADEGA } from './layout_mercado.js';

const {x:escadaX,inicio:escadaInicio,fim:escadaFim} = ESCADA_ADEGA;

// `inicio`: diante da entrada. `chegada`: já do lado de dentro, para quem vem pelo mapa.
export const SETORES_MAPA = {
  limpeza:{nome:'Casa de Limpeza',entrada:[37.5,7.65],recebimento:[37.5,6.57],inicio:[37.5,0,6.51],area:[33.82,41.18,1.99,7.76],origem:[37.5,7.65]},
  biblioteca:{nome:'Biblioteca da vinícola',entrada:[13.35,-5.45],recebimento:[13.35,-6.12],inicio:[13.35,0,-4.72],
    area:[9.15,17.55,-12.55,-4.55],origem:[13.35,-9.15]},
  salao:{nome:'Salão de festas',entrada:[32,14.45],recebimento:[32,16.05],inicio:[32,0,15.3],area:[24.7,39.92,14.45,29.42],origem:[32,21]},
  concurso:{nome:'Pavilhão de concursos',entrada:[1.87,15.03],recebimento:[1.87,16],inicio:[1.87,0,15.52],area:[-2.20,5.94,14.86,25.01],origem:[1.87,20.02]},
  estufa:{nome:'Estufa de cultivo',entrada:[-8.7,-9.55],recebimento:[-9.4,-9.55],inicio:[-7.96,0,-9.55],area:[-16.56,-7.55,-13.37,-5.73],origem:[-12.6,-9.55]},
  campo:{ nome:'Plantação',entrada:[-18,8.3],recebimento:[-18,6.75],inicio:[-18,0,10.1],chegada:[-18,0,6.6],area:[-35.6,-8,-5.2,8.4],origem:[-18,2] },
  cantina:{ nome:'Cantina',entrada:[-11,14.8],recebimento:[-11,17.3],inicio:[-11,0,13.6],chegada:[-11,0,16.7],area:[-19,-3,14.7,26.8],origem:[-11,20.8] },
  lab:{ nome:'Laboratório',entrada:[15,14.8],recebimento:[15,17.3],inicio:[15,0,13.6],chegada:[15,0,16.7],area:[6.2,23.8,14.7,25.6],origem:[15,21.4] },
  fabrica:{ nome:'Oficina de fermentados',entrada:[-24.2,16],recebimento:[-24.2,17.2],inicio:[-24.2,0,16.65],area:[-35.6,-19.4,16,34.4],origem:[-24.2,22.4] },
  farmacia:{ nome:'Farmácia de biotecnologia',entrada:[24.5,-7.8],recebimento:[24.5,-9],inicio:[24.5,0,-8.18],area:[20,29,-36.55,-7.8],origem:[24.5,-11.4] },
  praca:{ nome:'Praça de alimentação',entrada:[25.4,8],recebimento:[25.4,6.7],inicio:[25.4,0,7.65],area:[21.7,29.1,-6.04,8.75],origem:[25.4,4.5] },
  mercado:{ nome:'Loja',entrada:[0,6.2],recebimento:[0,ENTRADA_MERCADO-1.6],inicio:[0,0,10.1],chegada:[0,0,3.5] },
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
