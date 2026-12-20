export const tabs = [
  [
    "keyboard",
    "Teclado",
    "Localize batidas, pausas e mudanças de ritmo no trecho.",
    { keys: "Batidas e pausas", sync: "Teclado em vídeo", silent: "Silêncio" },
  ],
  [
    "car-front",
    "Som do Carro",
    "Compare frequências e intervalos entre sons. Triagem acústica sem diagnóstico.",
    { car: "Dois ritmos de motor", silent: "Silêncio" },
  ],
  [
    "scan-text",
    "Escrita",
    "Encontre o quadro mais legível e confira a leitura no recorte.",
    {
      paper: "Impresso · PT-BR",
      letter: "Impresso · English",
      script: "Cursiva simulada · PT-BR",
      cursive: "Cursiva simulada · English",
    },
  ],
  [
    "glasses",
    "Reflexos",
    "Compare o recorte original com ajustes de luz e orientação.",
    {
      mirror: "Espelho",
      tiny: "Espelho com pouco detalhe",
      glasses: "Óculos",
      eye: "Olho renderizado",
    },
  ],
  [
    "speech",
    "Leitura Labial",
    "Revise hipóteses por modalidade e trecho. Use apenas gravações autorizadas.",
    {
      pt0: "Exercício 1 · PT-BR",
      pt1: "Exercício 2 · PT-BR",
      pt2: "Exercício 3 · PT-BR",
      pt3: "Frase · PT-BR",
      en0: "Exercício 1 · English",
      en1: "Exercício 2 · English",
      en2: "Exercício 3 · English",
      en3: "Frase · English",
      still: "Controle sem fala",
      move: "Movimento sem fala",
      blocked: "Boca ocultada · PT-BR",
      angle: "Ângulo oblíquo simulado · PT-BR",
      blur: "Desfoque · PT-BR",
    },
  ],
  [
    "scan-face",
    "Expressões Faciais",
    "Meça movimentos breves em uma região fixa do rosto.",
    {
      blink: "Piscar",
      gesture: "Gesto voluntário",
      shadow: "Sombra",
      shift: "Câmera instável",
      cover: "Oclusão",
      sparse: "Poucos quadros",
      vfr: "Intervalos variáveis",
    },
  ],
  [
    "smile",
    "Emoções",
    "Compare gesto, interpretação e relato voluntário sem inferir estado interno.",
    { smile: "Cena 1", smile2: "Cena 2", smile3: "Cena 3 encenada" },
  ],
  [
    "scale",
    "Verdade ou Mentira",
    "Confira afirmações pelas fontes ou faça um desafio encenado.",
    { nervous: "Rodada 1", calm: "Rodada 2", turn: "Rodada 3" },
  ],
];
export function roi(id, w, h, tab) {
  let a = {
    sync: [38, 64, 690, 304],
    gesture: [289, 242, 190, 98],
    mirror: [134, 66, 500, 300],
    tiny: [134, 66, 500, 300],
    eye: [385, 148, 78, 53],
    glasses: [81, 129, 270, 162],
  }[id];
  if (!a)
    a =
      tab === 2
        ? [68, 72, 627, 177]
        : tab === 4
          ? [288, 236, 192, 108]
          : tab === 5
            ? [262, 150, 122, 64]
            : [182, 65, 405, 309];
  if (!id) a = [115, 65, 538, 302];
  const [x, y, r, b] = a.map((v, i) =>
    Math.round(v * (i % 2 ? h / 432 : w / 768)),
  );
  return { x, y, w: Math.max(1, r), h: Math.max(1, b) };
}
