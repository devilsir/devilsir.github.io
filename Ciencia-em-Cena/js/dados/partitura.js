// Dados da Sala I. Séries SIMULADAS para fins didáticos: não são medidas de uma
// substância real. n = quantidade acumulada do produto P, em mmol; t em segundos.

export const DELTA_N = 1; // mmol por nota
export const DURACAO = 20; // s

export const SERIES = {
  A: {
    id: "A",
    nome: "Série A",
    pontos: [
      { t: 0, n: 0 },
      { t: 5, n: 4 },
      { t: 10, n: 7 },
      { t: 15, n: 9 },
      { t: 20, n: 10 },
    ],
  },
  B: {
    id: "B",
    nome: "Série B",
    pontos: [
      { t: 0, n: 0 },
      { t: 5, n: 1 },
      { t: 10, n: 3 },
      { t: 15, n: 6 },
      { t: 20, n: 10 },
    ],
  },
};

// Curva do editor: começo e fim fixos, dois pontos intermediários móveis.
export const COMPOSICAO_INICIAL = [
  { t: 0, n: 0 },
  { t: 5, n: 4 },
  { t: 15, n: 9 },
  { t: 20, n: 10 },
];
export const PASSO_EDITOR = 0.5; // mmol

// Timbre e altura apenas dizem QUAL série está tocando. Não codificam a taxa.
export const VOZES = {
  A: { timbre: "corda", freq: 587.33 },
  B: { timbre: "madeira", freq: 392.0 },
  C: { timbre: "sino", freq: 493.88 },
};

export const VELOCIDADES = [
  { v: 0.5, rotulo: "Lenta (metade)" },
  { v: 1, rotulo: "Normal" },
  { v: 2, rotulo: "Rápida (dobro)" },
];
