// Sala III: parâmetros do modelo e texto da peça. Peça original.
// Os valores abaixo são ILUSTRATIVOS, na ordem de grandeza usual dos materiais.
// Não são medidas nossas nem dados de Ho e Jones.

export const MODELO = {
  mao: { temperatura: 33, efusividade: 1200 }, // °C ; J·m⁻²·K⁻¹·s⁻½
  materiais: {
    metal: { nome: "colher de metal", curto: "metal", efusividade: 7000 },
    madeira: { nome: "colher de pau", curto: "madeira", efusividade: 400 },
  },
  h: 1000, // condutância de contato, W·m⁻²·K⁻¹
  area: 0.0004, // m² (4 cm² de pele encostada)
};

export const ENSAIOS = {
  base: { id: "base", nome: "Caso da peça", iniciais: { metal: 22, madeira: 22 }, texto: "As duas colheres passaram a noite na mesma sala, a 22 °C." },
  outro: { id: "outro", nome: "Outro ensaio", iniciais: { metal: 22, madeira: 12 }, texto: "Aqui a colher de pau veio da geladeira, a 12 °C. A de metal ficou na sala, a 22 °C. Este ensaio não vale como prova do caso da peça." },
};

export const DURACOES = [5, 10, 20];

export const DEPOIMENTO = [
  { quem: "rubrica", texto: "Mesa de adereços, uma hora antes da estreia. A colher de inox e a colher de pau passaram a noite lado a lado." },
  { quem: "nair", gesto: "mostra", texto: "Peguei as duas, uma em cada mão. A de metal estava gelada. A de pau, não." },
  { quem: "tome", gesto: "mostra", texto: "Eu encostei o termômetro nas duas. Deu 22 na de metal e 22 na de pau." },
  { quem: "nair", gesto: "fala", texto: "Então alguém pôs a de metal na geladeira e devolveu agora há pouco. Eu sei o que senti." },
  { quem: "tome", gesto: "fala", texto: "Sentiu, mas 22 é 22. Você imaginou a diferença." },
  { quem: "nair", gesto: "mostra", texto: "Imaginei nada. Quer que eu pegue de novo?" },
  { quem: "rubrica", texto: "Nair e Tomé olham para a direção, que é você." },
];

export const PERGUNTAS = [
  {
    id: "repetir", para: "nair", pedido: "Nair, pegue de novo e conte o que sente.",
    resposta: "Peguei. A de metal, fria na hora. A de pau, nada demais. Igual à primeira vez.",
    efeito: "O relato ficou mais firme, porque a sensação se repetiu. Ele continua sendo um relato: nenhuma temperatura foi medida.",
  },
  {
    id: "viu", para: "nair", pedido: "Nair, você viu alguém mexer na colher?",
    resposta: "Ver, não vi. Eu concluí, pelo frio.",
    efeito: "A geladeira não foi observada. É uma inferência de Nair, feita a partir da sensação.",
  },
  {
    id: "quando", para: "tome", pedido: "Tomé, você mediu antes ou depois de Nair pegar?",
    resposta: "Não anotei. Só guardei os números.",
    efeito: "Sem o momento da medida, não dá para saber se a mão já tinha alterado as colheres. Você pode medir de novo na próxima cena.",
  },
  {
    id: "alcance", para: "tome", pedido: "Tomé, o termômetro mostra o que Nair sentiu?",
    resposta: "Não. Mostra a temperatura de onde eu encosto. A mão dela não aparece aqui.",
    efeito: "A medida informa a temperatura da colher. Ela não confirma nem desmente a sensação.",
  },
];

// Fala de Nair após um toque virtual, conforme o quanto a pele esfria no modelo.
export function falaDoToque(queda) {
  if (queda > 5.5) return "bem fria";
  if (queda > 3.6) return "fria";
  return "pouco fria";
}

export const CARTOES = [
  { id: "sensacao", texto: "“A de metal pareceu mais fria na minha mão.”", certo: "observacao", porque: "É um relato direto de sensação. Ele informa o que Nair sentiu, sem informar graus." },
  { id: "leitura", texto: "As duas marcaram 22 °C antes do toque.", certo: "medicao", porque: "É uma observação feita com instrumento, nas condições desta cena." },
  { id: "energia", texto: "A pele perdeu energia mais depressa para o metal.", certo: "inferencia", porque: "É uma explicação sustentada pelo modelo. Depende do contato, dos materiais e da duração." },
  { id: "geladeira", texto: "Alguém pôs a colher de metal na geladeira.", certo: "inferencia", porque: "Ninguém viu isso acontecer. É uma inferência, e as leituras anteriores ao toque não a apoiam." },
  { id: "termometro", texto: "O termômetro não diz o que Nair sentiu.", certo: "limite", porque: "A frase marca até onde a medida alcança." },
  { id: "condicoes", texto: "Isto vale para colheres que ficaram na mesma sala e foram tocadas do mesmo jeito.", certo: "limite", porque: "A frase diz em que condições a conclusão se sustenta." },
];

export const TIPOS = {
  observacao: { nome: "Observação", dica: "o que alguém percebeu" },
  medicao: { nome: "Medição", dica: "o que o instrumento marcou" },
  inferencia: { nome: "Inferência", dica: "o que se concluiu ou explicou" },
  limite: { nome: "Limite", dica: "até onde dá para afirmar" },
};

export const CONTRAPROVAS = [
  { id: "diferentes", conta: true, texto: "Antes de qualquer toque, um termômetro conferido marca 14 °C no metal e 22 °C na madeira.", porque: "Contaria contra. A hipótese supõe temperaturas iniciais iguais, e essa leitura diria que elas não eram." },
  { id: "inverso", conta: true, texto: "Com o mesmo toque, a pele perde energia mais depressa para a madeira.", porque: "Contaria contra. A explicação depende de a troca ser mais rápida com o metal." },
  { id: "outra", conta: false, texto: "Outra pessoa também acha a colher de metal mais fria.", porque: "Não contaria contra. Reforça o relato, e a hipótese já esperava por isso. Também não mede temperatura." },
  { id: "luva", conta: false, texto: "Com uma luva grossa, a diferença de sensação quase some.", porque: "Não contaria contra. A luva muda o contato e reduz a troca de energia, o que combina com a explicação." },
];

// As testemunhas respondem ao veredito escolhido, conforme o que há na mesa.
export const RESPOSTAS = {
  "explica:sustentado": [["nair", "Então eu senti direito. E a geladeira fica fora da história."], ["tome", "E o 22 também estava certo. Ele só não respondia à pergunta da Nair."]],
  "explica:suspenso": [["tome", "Gosto da ideia, mas falta prova nessa mesa."], ["nair", "Volta ao ensaio. Eu espero."]],
  "fria:contrariado": [["nair", "Eu também achava isso. Só que as duas marcaram igual antes de eu encostar."], ["tome", "Se for manter, alguém precisa mostrar onde eu medi errado."]],
  "fria:suspenso": [["tome", "Isso ninguém mediu direito ainda. Nem eu."], ["nair", "O que eu tenho é a mão. Ela não marca graus."]],
  "imaginou:contrariado": [["nair", "Imaginei? A minha pele perdeu mais energia para o metal. Está na sua mesa."], ["tome", "Eu falei demais. O termômetro estava na colher, não na mão dela."]],
  "imaginou:suspenso": [["nair", "Com base em quê?"], ["tome", "É verdade. Eu medi a colher. A sensação eu não medi."]],
  "suspenso:sustentado": [["tome", "Justo. Melhor aberto do que errado."], ["nair", "Mas não deixe aberto para sempre. A estreia é hoje."]],
  "suspenso:possivel": [["nair", "Ainda em dúvida? Então diga o que falta."], ["tome", "Pode ser outro par de colheres, outra sala, outra mão."]],
};