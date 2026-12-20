// Dados da Sala II. Analogia deliberadamente discreta de A ⇌ B, troca 1:1.
// O número fixo de passagens por ciclo é escolha da encenação, não lei química.

export const INICIAL = { A: 8, B: 4 };
export const CICLOS = 4;
export const SEGUNDOS_POR_CICLO = 4;

const repetir = (ab, ba) => Array.from({ length: CICLOS }, () => ({ ab, ba }));

export const COREOGRAFIAS = {
  vaivem: { id: "vaivem", nome: "Vaivém", resumo: "duas passagens em cada sentido", ciclos: repetir(2, 2) },
  parada: { id: "parada", nome: "Tudo parado", resumo: "nenhuma passagem", ciclos: repetir(0, 0) },
  desigual: { id: "desigual", nome: "Desencontro", resumo: "duas passagens num sentido, uma no outro", ciclos: repetir(2, 1) },
};

// Modo avançado: cada bailarino decide a cada ciclo, com probabilidade fixa.
// As chances são pequenas para o caminho até o equilíbrio ficar visível. Razão 1:2, que leva a 8 em 12.
export const IMPROVISO = { pAB: 0.05, pBA: 0.1, ciclos: 400, descarte: 80, mostrar: 40, semente: 2024 };

export const VOZES_DANCA = {
  ab: { timbre: "corda", freq: 523.25 },
  ba: { timbre: "madeira", freq: 349.23 },
};
