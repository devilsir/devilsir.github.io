// =============================================================================
// game/lore.js — Textos originais do mundo: notas de exploradores, relatos do
// quadro de avisos, transmissões de rádio, dicas por bioma e nomes de NPCs.
// =============================================================================

/** Dicas que guardas e exploradores dão sobre cada bioma. */
export const BIOME_TIPS = {
  lobby: [
    'O zumbido das lâmpadas nunca para. Quando ele some de repente, corra.',
    'Carpete molhado abafa seus passos. Correr não — aquilo escuta.',
    'Há paredes aqui que tremem quando você chega perto. Encoste nelas se tiver coragem.',
  ],
  warehouse: [
    'O Depósito é o lugar mais seguro que você vai achar. Os caixotes às vezes ainda têm comida.',
    'Siga as setas laranjas nas paredes. Levam ao nosso posto.',
    'As lâmpadas de gaiola falham de vez em quando. Não é nada. Quase sempre.',
  ],
  pipes: [
    'Nos túneis, o vapor queima. Passe rápido pelas válvulas que chiam.',
    'Os canos fazem barulho de passos. Nem todo passo é cano.',
    'Pouca luz, pouca saída. Leve pilhas extras.',
  ],
  substation: [
    'A Subestação desliga sozinha. Quando a energia volta, alguma coisa sempre mudou de lugar.',
    'Os transformadores escondem peças boas. Os comerciantes pagam em pilhas.',
    'Não toque nos fios desencapados. Sério.',
  ],
  office: [
    'As janelas do Escritório não dão para lugar nenhum. Não fique olhando a chuva.',
    'Os computadores ainda ligam. Alguns digitam sozinhos.',
    'Tem um posto B.N.T.G. por aqui. Procure a porta com fita amarela.',
  ],
  hotel: [
    'No Hotel, os números das portas mudam quando você não está olhando.',
    'Se ouvir jazz mais alto, você está indo na direção errada.',
    'Os elevadores funcionam. Para onde eles levam é outra conversa.',
  ],
  suburbs: [
    'A cidade lá fora parece normal até você notar que nenhum carro tem placa.',
    'Os bueiros levam aos túneis de tubulação. Útil numa emergência.',
    'Lojas com placa acesa costumam ter algo nas prateleiras.',
  ],
  poolrooms: [
    'Nas Poolrooms o eco carrega tudo. Ande devagar, a água denuncia.',
    'Não há nada hostil lá. Só você, a água e muito tempo para pensar. Isso já basta.',
    'Os ralos fundos são passagens. Não sei para onde.',
  ],
  fun: [
    'Se encontrar uma festa, NÃO aceite o bolo. E não pegue nada da mesa sem olhar para trás.',
    'O Level Fun está cheio de suprimentos. Por um motivo.',
    'Os balões não se mexem com vento. Lá não há vento.',
  ],
  archives: [
    'Nos Arquivos, as estantes bloqueiam a visão. É ótimo para despistar. E para ser despistado.',
    'Os registros antigos valem muito para os comerciantes.',
    'Se ouvir madeira rangendo atrás de você, não se vire rápido.',
  ],
  hub: [
    'O Hub liga os níveis. Cada porta numerada leva a um lugar diferente.',
    'Algumas portas pedem chave, outras um código. Os códigos costumam estar rabiscados em algum lugar.',
  ],
  shelter: [
    'Aqui dentro você está seguro. Durma um pouco. Coma alguma coisa.',
    'O quadro de avisos tem trabalhos para quem quiser ajudar.',
  ],
  emergency: ['Se as luzes ficarem vermelhas, não pare. Não olhe para trás. Só corra até a porta.'],
};

/** Notas encontráveis (arquivos de lore). */
export const NOTES = [
  {
    id: 'n_first',
    title: 'Anotação amassada',
    text: 'Dia 3? Não sei mais. As luzes nunca apagam, mas eu sinto que escurece por dentro. Achei uma garrafa de líquido branco que cheira a amêndoa. Bebi. Parei de tremer. Se você achar isto: beba sempre que a cabeça começar a girar.',
  },
  {
    id: 'n_walls',
    title: 'Relatório de campo #12',
    text: 'Confirmado: algumas paredes estão "fora de fase". A textura parece desalinhada, como um papel colado torto que treme. Encostar por alguns segundos desloca o observador para outro nível. Recomendação: não usar sem necessidade. Destinos imprevisíveis.',
  },
  {
    id: 'n_doors',
    title: 'Bilhete preso numa porta',
    text: 'Esta porta não deveria estar aqui. É uma porta de casa, com maçaneta de latão, no meio de um corredor de concreto. Do outro lado ouvi chuva. Não abri. Se você abrir, me conte como é lá.',
  },
  {
    id: 'n_entity',
    title: 'Página arrancada',
    text: 'Ele é alto demais. Os braços chegam quase ao chão. Não tem rosto, só dois pontos acesos. Percebi que ele vem quando eu corro, e quando aponto a lanterna. Andando devagar no escuro ele passou do meu lado sem me ver.',
  },
  {
    id: 'n_hub',
    title: 'Mapa rabiscado no verso',
    text: 'HUB = túnel com portas numeradas. 00 Saguão. 01 Depósito. 04 Escritório. As outras estão trancadas. Os guardas M.E.G. têm algumas chaves. Os B.N.T.G. vendem o resto, se você tiver o que trocar.',
  },
  {
    id: 'n_pool',
    title: 'Cartão-postal sem selo',
    text: 'Encontrei um lugar de azulejos brancos e água morna até o tornozelo. Silêncio absoluto, só o eco das minhas pernas. Fiquei horas. Foi o único lugar onde não senti medo. Talvez seja por isso que dá medo.',
  },
  {
    id: 'n_fun',
    title: 'Convite colorido',
    text: '=) VOCÊ ESTÁ CONVIDADO PARA A FESTA =) ... alguém riscou embaixo com caneta: "não vá, não vá, eles sorriem demais".',
  },
  {
    id: 'n_hotel',
    title: 'Papel timbrado do hotel',
    text: 'Quarto 1408? 1804? Os números trocavam a cada volta no corredor. O jazz não vem de lugar nenhum. O recepcionista não tinha olhos, só um sorriso educado. Saí pelo elevador e caí em outro lugar.',
  },
  {
    id: 'n_emergency',
    title: 'Pulseira de hospital',
    text: 'NOME: ilegível. MOTIVO DA INTERNAÇÃO: "noclip acidental". No verso, à caneta: "Se a sirene tocar, corra até a porta de saída no fim do corredor. Não pare por nada."',
  },
  {
    id: 'n_meg',
    title: 'Circular M.E.G.',
    text: 'A todos os postos: mantenham estoque de Água de Amêndoas e pilhas. Exploradores desaparecidos devem ser registrados no quadro. Qualquer passagem nova deve ser mapeada e reportada. Não confiem em sorrisos.',
  },
  {
    id: 'n_bntg',
    title: 'Tabela de preços B.N.T.G.',
    text: 'Peças eletrônicas: aceitamos. Registros antigos: aceitamos. Água de Amêndoas: só vendemos. Chaves do Hub: sob encomenda. Calotes: o Depósito é grande e escuro, lembre-se disso.',
  },
  {
    id: 'n_sanity',
    title: 'Diário — última página',
    text: 'As paredes estão respirando. Eu sei que não estão. Eu sei. Mas elas estão. Preciso de luz. Preciso de água. Preciso sair do escuro antes que o escuro entre em mim.',
  },
  {
    id: 'n_archives',
    title: 'Ficha de catálogo',
    text: 'SEÇÃO: ∞. ASSUNTO: todos os que entraram. Encontrei uma pasta com o meu nome. Dentro, fotos de mim lendo esta ficha.',
  },
  {
    id: 'n_suburbs',
    title: 'Panfleto molhado',
    text: 'VENDE-SE CASA. Tranquila. Vizinhança silenciosa. Sem saída. Ligue para o número abaixo. (o número só tem zeros)',
  },
];

/** Notas com códigos das portas trancadas do Hub (geradas com o código da partida). */
export function codeNote(door, code, target) {
  const variants = [
    `Rabiscado na parede, com batom: "HUB ${door} → ${code}". Embaixo alguém escreveu "${target}. Não vale a pena."`,
    `Fita crepe com caneta: "porta ${door} do Hub — código ${code}. Funciona, testei duas vezes."`,
    `Recibo antigo. No verso: "${code} (porta ${door}, ${target}). Não conte para os B.N.T.G."`,
  ];
  return {
    id: `code_${door}`,
    title: `Código anotado (porta ${door})`,
    text: variants[(code.charCodeAt(0) + code.charCodeAt(3)) % variants.length],
    code: { door, code },
  };
}

/** Relatos fixados no quadro de avisos dos abrigos. */
export const BOARD_REPORTS = [
  '"Perdi contato com Ilda nos Arquivos. Se alguém a vir, ela tem fita vermelha no braço." — Posto 7',
  '"Paredes trêmulas perto da cantina do Depósito. NÃO encostem." — Guarda Ribeiro',
  '"Troco 3 peças por 1 Água de Amêndoas. Procure o carrinho amarelo." — B.N.T.G.',
  '"Se a sirene tocar, corram até a porta do fim. Já vi três voltarem. Só três." — anônimo',
  '"O Hub tem uma porta 37. Dizem que dá numa piscina. Quero ver para crer." — Nico',
  '"Racionamento: 1 lata por pessoa por ciclo. Ninguém sabe quanto dura um ciclo." — Administração',
  '"Lembrem: correr chama a atenção dele. Andem. Respirem." — Dra. Salles',
  '"Alguém deixou balões na entrada norte. Ninguém trouxe balões." — Posto 7',
];

/** Mensagens captadas em rádios largados pelos níveis. */
export const RADIO_MESSAGES = [
  '…aqui é o Posto Sete… se alguém ouvir… temos água… sigam as setas laranjas no Depósito…',
  '…não… não é ele… a porta mudou de novo… quarto… quarto… [estática]',
  '…repetindo: o código da porta… [estática] …está escrito no… [estática]',
  '…a festa já começou… estamos esperando você… =) …',
  '…equipe de resgate para qualquer sobrevivente: abrigos marcados com fita amarela e triângulo…',
  '…a água… a água está morna… fiquem… fiquem um pouco…',
];

export const NAMES = {
  guard: ['Ribeiro', 'Tânia', 'Moreira', 'Okafor', 'Salles', 'Jun', 'Brás', 'Vera'],
  trader: ['Zé do Carrinho', 'Madame Lúcia', 'Bento', 'Kátia "Troca-Tudo"', 'Velho Aldo'],
  survivor: ['Ilda', 'Caio', 'Pietra', 'Ruan', 'Dona Olga', 'Thiago', 'Mirela', 'Fábio'],
};

export const GREETINGS = {
  guard: [
    'Ei, devagar. Você é real? …Certo. Seja bem-vindo ao posto.',
    'Mais um que caiu pelo chão, hein? Acontece com todo mundo.',
    'Mantenha a lanterna baixa e a voz mais baixa ainda.',
  ],
  trader: [
    'Ah, um cliente! Tudo aqui tem preço, nada aqui tem garantia.',
    'B.N.T.G., ao seu dispor. O que você trouxe para mim?',
    'Não me olhe assim. Até no fim do mundo alguém precisa vender pilha.',
  ],
  survivor: [
    'Por favor… não grite… ele pode ouvir…',
    'Você… você não é uma daquelas coisas, é?',
    'Eu me perdi faz… não sei quanto tempo. Me ajuda?',
  ],
};
