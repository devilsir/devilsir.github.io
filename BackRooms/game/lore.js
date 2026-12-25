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
  lightsout: [
    'No Nível 6 a lanterna não ajuda. Escuta. Quando ouvir o mar, vai na direção dele.',
    'Bastão de luz funciona lá. Leva uns cinco. Leva dez.',
    'Se achar um interruptor na parede, deixa ele quieto.',
  ],
  ocean: [
    'No Sete, fica em cima da tábua. Se tiver que nadar, nada devagar.',
    'São duas luzes lá embaixo. Quando elas olharem para você, sai da água.',
    'Tem um clarão verde debaixo d’água. É uma caverna. Dá para sair por ali.',
  ],
  caves: [
    'Segue as estacas laranjas. Foi a gente que pôs. A maioria ainda está no lugar.',
    'Nas cavernas o perigo fica no teto. Não olha só para o chão.',
    'Gás sobe, pedra desce. Agacha para um, sai de baixo da outra.',
  ],
  wheat: [
    'Conta os espantalhos quando chegar. Conta de novo antes de sair.',
    'Agachado no trigo ninguém te acha. Nem a gente.',
    'Tem ferro no meio da plantação. Olha onde pisa.',
  ],
  city: [
    'A cidade é quase boa. Quase. Não fica parado na esquina.',
    'Os carros só andam quando você não vê. Então olha para os dois lados, e olha de novo.',
    'Se um cachorro sem dono te encarar, encara de volta. E não corre.',
  ],
  mall: [
    'No shopping, quanto mais longe da entrada, pior. Se tiver mato no chão, volta.',
    'Um dos manequins troca de vitrine. Ninguém descobriu qual.',
    'Se alguém te cumprimentar sem piscar, agradece e vai embora. De frente.',
  ],
  arcade: [
    'Na pizzaria dá para descansar. Só não mexe em máquina que já tem gente.',
    'O Pat é gente boa. Não pergunta do dono.',
  ],
  toontown: [
    'Quando o sino tocar, larga tudo e entra no cinema.',
    'De dia eles acenam. Acena de volta. É importante acenar de volta.',
  ],
  courtyard: [
    'Se um dia você cair num pátio cheio de janelas, procura a que não tem ninguém.',
    'Tocou música, vai para o círculo de madeira. Depois eu te explico. Ninguém me explicou.',
  ],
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
    id: 'n_rafa',
    friend: 'rafa',
    title: 'Guardanapo com letra conhecida',
    text: 'RECEITA DE LASANHA DE EMERGÊNCIA\n1. Achar uma cozinha.\n2. NÃO TEM COZINHA. Tem 400 quartos, carpete vinho, um jazz que não desliga e NENHUMA cozinha.\n3. Chorar.\n4. Se alguém vir a Bia, o Caio, a Duda ou o Nando: eu estou no hotel. Eu desci atrás de vocês. Eu trouxe comida.\n— Rafa',
  },
  {
    id: 'n_lia',
    friend: 'lia',
    title: 'Lista numerada',
    text: 'HIPÓTESES\n1. Vazamento de gás. (riscado)\n2. Sonho. (riscado)\n3. O Nando armou tudo para o filme. (riscado com força)\n4. É real.\n\nFATOS: estou num escritório sem saída. Todas as janelas dão para a mesma chuva. Alguém daqui usou a minha caneca. Vou ficar perto dos computadores: pelo menos eles fazem um barulho que eu reconheço.\n— L.',
  },
  {
    id: 'n_tiago',
    friend: 'tiago',
    title: 'Planta de uma casa, a lápis',
    text: 'Sala. Cozinha. Corredor (cuidado com o tapete). Quarto.\n\nDesenhei de cabeça para comparar. Já entrei em onze casas nesta rua e as onze são a minha. O quadro torto. A cortina da minha mãe. O jantar na mesa.\n\nVou ficar na rua. Se eu entrar em mais uma, acho que não saio.\n\nSe vocês acharem isto: eu tô no subúrbio, embaixo do poste que pisca. — Tiago',
  },
  {
    id: 'n_eco',
    title: 'Fita cassete com etiqueta',
    text: '"Ouvi minha irmã me chamar para o almoço. Mesma voz, mesma frase, três vezes. Minha irmã nunca pisou aqui.\n\nEla estava de costas, no fim do corredor. Eu quase fui. O que me salvou foi a câmera: levantei para gravar e, no visor, não era ela.\n\nEles só sabem repetir. Se a voz que te chama não souber dizer que lugar é este, não é ela."',
  },
  {
    id: 'n_suburbs',
    title: 'Panfleto molhado',
    text: 'VENDE-SE CASA. Tranquila. Vizinhança silenciosa. Sem saída. Ligue para o número abaixo. (o número só tem zeros)',
  },
];

NOTES.push(
  {
    id: 'n_dark',
    title: 'Caderno escrito às cegas',
    text: 'letras tortas, umas por cima das outras\n\nno começo eu contava os passos. depois contei as paredes. agora eu conto as respirações e elas são mais do que as minhas\n\nse você ler isto é porque tem luz. não precisa me contar o que tem na página de trás',
  },
  {
    id: 'n_ocean',
    title: 'Diário de bordo, Forte Rendição',
    text: 'Dia 1: somos nove. Fizemos uma cerca de tábua virada para a água.\nDia 12: somos nove. Ela passou por baixo do píer e o píer subiu um palmo.\nDia 13: ajoelhamos quando ela passa. Ela passa mais devagar.\nDia 40: somos quatro. Tiramos a cerca do lado da água. Era falta de educação.',
  },
  {
    id: 'n_caves',
    title: 'Relatório da 9ª Estrada',
    text: 'Estaca a cada quinze passos, lâmpada laranja, pilha para dois anos. Perdemos três estacas na primeira semana. Não foram arrancadas: estão em outro lugar, em fila, levando a um buraco.\n\nInstrução: se a fila de estacas descer, não é a nossa.',
  },
  {
    id: 'n_wheat',
    title: 'Papel pregado num espantalho',
    text: 'CONTAGEM\nsegunda: 6\nterça: 6\nquarta: 7\nquinta: 7, mas o 7 está mais perto da casa\nsexta: não vou contar hoje',
  },
  {
    id: 'n_city',
    title: 'Multa de estacionamento',
    text: 'INFRAÇÃO: veículo estacionado em local diferente do que estava ontem.\nCONDUTOR: não havia.\nTESTEMUNHAS: todas olhavam para o outro lado.\nVALOR: 14 passos.',
  },
  {
    id: 'n_mall',
    title: 'Memorando da administração',
    text: 'Aos lojistas: solicitamos que NÃO sejam posicionados manequins fora das vitrines. A loja 204 alega que não os colocou lá. A loja 204 não existe desde a reforma. Ainda assim, solicitamos.',
  },
  {
    id: 'n_skin',
    title: 'Lista plastificada (M.E.G.)',
    text: 'COMO SABER SE É ALGUÉM\n1. Pisca?\n2. A boca acompanha a voz?\n3. Sabe dizer que lugar é este?\n\nDuas respostas "não": afaste-se de frente, sem pressa.\nNÃO dê as costas. É isso que ele está esperando.',
  },
  {
    id: 'n_hound',
    title: 'Bilhete com marca de dente',
    text: 'eu li que tinha que encarar. encarei. funciona. o que não está escrito é que ele também está te encarando, e que ele pisca primeiro, mas que ele fica com raiva de ter piscado',
  },
  {
    id: 'n_toon',
    title: 'Cartaz do Cine Movimento',
    text: 'HOJE: "VOCÊ", em dois rolos.\nMatinê: comédia. Noite: comédia.\n\nA gerência informa que os personagens não têm autorização para sair da tela depois do sino. A gerência informa que já avisou os personagens.',
  },
  {
    id: 'n_court',
    title: 'Cartão com borda dourada',
    text: 'A senhora está convidada para o chá no pátio. As janelas já confirmaram presença. Pedimos que, durante a valsa, permaneça dentro do círculo. Não é uma dança.',
  }
);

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
  survivor: ['Ilda', 'Otto', 'Pietra', 'Ruan', 'Dona Olga', 'Thiago', 'Mirela', 'Fábio'],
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
