// Conteúdo do jogo: ilhas, falas, frases e itens. As perguntas ficam em perguntas.js.
(() => {
  const D = {};

  // As nove ilhas, na ordem da rota.
  D.ilhas = [
    {
      id: 'festival-pier',
      name: 'Festival Pier',
      sub: 'Píer das lanternas',
      region: 'neon',
      activityType: 'mission',
      activityId: 'neon-context',
      objective: 'Ajude Mara a achar o que a tempestade espalhou'
    },
    {
      id: 'prism-docks',
      name: 'Prism Docks',
      sub: 'Docas dos contêineres',
      region: 'neon',
      activityType: 'npc',
      activityId: 'neon-suri',
      objective: 'Responda à Capitã Suri'
    },
    {
      id: 'signal-lighthouse',
      name: 'Signal Lighthouse',
      sub: 'Farol da tempestade',
      region: 'neon',
      activityType: 'mission',
      activityId: 'neon-forge',
      objective: 'Fale em inglês com o robô do portão'
    },
    {
      id: 'moonroot-grove',
      name: 'Moonroot Grove',
      sub: 'Bosque da raiz lunar',
      region: 'whisper',
      activityType: 'mission',
      activityId: 'whisper-detective',
      objective: 'Investigue o sumiço da Moonseed'
    },
    {
      id: 'echo-river',
      name: 'Echo River',
      sub: 'Rio dos ecos',
      region: 'whisper',
      activityType: 'npc',
      activityId: 'whisper-lumi',
      objective: 'Ajude Lumi a fazer a pergunta certa'
    },
    {
      id: 'stag-sanctuary',
      name: 'Stag Sanctuary',
      sub: 'Santuário do cervo',
      region: 'whisper',
      activityType: 'mission',
      activityId: 'whisper-signal',
      objective: 'Siga os chamados do cervo antigo'
    },
    {
      id: 'yesterday-station',
      name: 'Yesterday Station',
      sub: 'Estação de ontem',
      region: 'clockwork',
      activityType: 'mission',
      activityId: 'clock-timeline',
      objective: 'Ponha a memória da estação em ordem'
    },
    {
      id: 'gearworks',
      name: 'The Gearworks',
      sub: 'Casa das engrenagens',
      region: 'clockwork',
      activityType: 'npc',
      activityId: 'clock-vela',
      objective: 'Estabilize a memória de Vela'
    },
    {
      id: 'tomorrow-spire',
      name: 'Tomorrow Spire',
      sub: 'Torre do amanhã',
      region: 'clockwork',
      activityType: 'mission',
      activityId: 'clock-conditional',
      objective: 'Ajude Asha a escolher a rota segura'
    }
  ];

  // Regiões e as seis missões da história.
  D.regioes = [
    {
      id: 'neon',
      name: 'Neon Harbor',
      sub: 'O porto sem palavras',
      accent: '#7fd8d2',
      missions: [
        {
          id: 'neon-context',
          region: 'neon',
          number: '01',
          title: 'The Missing Spark',
          titulo: 'A faísca perdida',
          pt: 'A chave está embaixo da velha cadeira azul.',
          resumo: 'Procure no convés do festival',
          type: 'context',
          x: 28,
          npc: 'Mara',
          falaEn: 'The gate battery fell during the storm and everything scattered across the deck. The recovered messages say where each thing is. Read the place words carefully.',
          english: 'The key is under the old blue chair.',
          reward: { xp: 80, coins: 45, echoes: 1, item: 'Harbor Pass' }
        },
        {
          id: 'neon-forge',
          region: 'neon',
          number: '02',
          title: 'Gate Protocol',
          titulo: 'Protocolo do portão',
          pt: 'Eu sou um Echo Runner.',
          resumo: 'Dê uma voz à rede',
          type: 'forge',
          x: 67,
          npc: 'Unit K-8',
          falaEn: 'IDENTITY PORT OFFLINE. Build a clean introduction and the gate will recognize you.',
          english: 'I am an Echo Runner.',
          reward: { xp: 110, coins: 60, echoes: 1, item: 'Prism Thread' }
        }
      ]
    },
    {
      id: 'whisper',
      name: 'Whisperwood',
      sub: 'A floresta que lembra',
      accent: '#bfe08c',
      missions: [
        {
          id: 'whisper-detective',
          region: 'whisper',
          number: '03',
          title: 'The Moonseed Case',
          titulo: 'O caso da Moonseed',
          pt: 'Eu vou ao rio todas as manhãs.',
          resumo: 'Interrogue as testemunhas da floresta',
          type: 'detective',
          x: 31,
          npc: 'Pip the Fox',
          falaEn: 'Someone moved the Moonseed before dawn. Ask carefully — every creature noticed something different.',
          english: 'I go to the river every morning.',
          reward: { xp: 130, coins: 70, echoes: 1, item: 'Moonseed' }
        },
        {
          id: 'whisper-signal',
          region: 'whisper',
          number: '04',
          title: 'A Path That Listens',
          titulo: 'Uma trilha que escuta',
          pt: 'Mova para a esquerda. Dê um passo à frente.',
          resumo: 'Siga os chamados da floresta',
          type: 'signal',
          x: 70,
          npc: 'Ancient Stag',
          falaEn: 'The path opens for those who listen. Hear the command, then move before the echo fades.',
          english: 'Move left. Step forward.',
          reward: { xp: 150, coins: 80, echoes: 1, item: 'Listening Leaf' }
        }
      ]
    },
    {
      id: 'clockwork',
      name: 'Clockwork City',
      sub: 'A cidade onde o amanhã vazou',
      accent: '#f5bd66',
      missions: [
        {
          id: 'clock-timeline',
          region: 'clockwork',
          number: '05',
          title: 'Yesterday’s Spark',
          titulo: 'A faísca de ontem',
          pt: 'Primeiro, as luzes da estação piscaram. Depois, um trem vazio chegou. Por fim, o relógio central parou.',
          resumo: 'Reconstrua a memória da estação',
          type: 'timeline',
          x: 28,
          npc: 'Ivo',
          falaEn: 'Three moments fell out of order. Put the station’s memory back together before the clocks overwrite it.',
          english: 'First, the station lights flickered. Then, an empty train arrived. Finally, the central clock stopped.',
          reward: { xp: 170, coins: 90, echoes: 1, item: 'Chrono Cog' }
        },
        {
          id: 'clock-conditional',
          region: 'clockwork',
          number: '06',
          title: 'The Last Delivery',
          titulo: 'A última entrega',
          pt: 'Se consertarmos o relógio, a cidade vai acordar.',
          resumo: 'Escolha a rota pelas consequências',
          type: 'conditional',
          x: 68,
          npc: 'Courier Asha',
          falaEn: 'The route simulator shows three futures. Link each action to its real consequence and get us safely to the tower.',
          english: 'If we repair the clock, the city will wake up.',
          reward: { xp: 190, coins: 100, echoes: 1, item: 'Future Map' }
        }
      ]
    }
  ];

  // Ajuda pedagógica de cada missão (conceito, tradução e dica dos pets).
  D.guias = {
    "neon-context": {
      grade: 6,
      topic: 'Preposições de lugar',
      concept: '“On” é em cima, “under” é embaixo, “behind” é atrás e “next to” é ao lado. A palavra de lugar vem antes do móvel.',
      translation: 'The key is under the old blue chair. = A chave está embaixo da velha cadeira azul.',
      objective: 'Encontre o objeto usando a frase curta em inglês e a tradução visual.',
      dialogue: 'A bateria do portão caiu na tempestade e tudo se espalhou pelo convés. As mensagens que sobraram dizem onde cada coisa foi parar. Preste atenção nas palavras de lugar.',
      petTips: {
        dog: 'Bolt fareja primeiro a palavra de lugar e só depois o móvel.',
        cat: 'Miso percebe o padrão: o lugar vem logo depois de “is”.',
        parrot: 'Loro repete: on, em cima; under, embaixo; behind, atrás; next to, ao lado.'
      }
    },
    "neon-forge": {
      grade: 6,
      topic: 'Pronomes, verb to be e possessive adjectives',
      concept: 'I significa eu e sempre combina com am. My significa meu/minha e mostra posse: my name, my signal.',
      translation: 'I am an Echo Runner. = Eu sou um Echo Runner.',
      objective: 'Monte a apresentação em inglês. A interface explica o papel de cada bloco.',
      dialogue: 'A porta de identidade não reconhece você. Monte a frase em inglês na ordem certa e o portão se abre.',
      petTips: {
        dog: 'Bolt encontra o começo: a primeira palavra tem letra maiúscula.',
        cat: 'Miso percebe que o verbo vem logo depois de quem faz a ação.',
        parrot: 'Loro repete devagar: quem, verbo, o resto.'
      }
    },
    "whisper-detective": {
      grade: 7,
      topic: 'Simple Present, rotina e possessivos',
      concept: 'O Simple Present descreve hábitos. Expressões como every morning e always mostram frequência. Her significa dela.',
      translation: 'I go to the river every morning. = Eu vou ao rio todas as manhãs.',
      objective: 'Converse em português, reconheça a rotina em inglês e descubra quem protegeu a Moonseed.',
      dialogue: 'Alguém moveu a Moonseed antes do amanhecer. Faça perguntas e observe a rotina ‘I go to the river every morning’.',
      petTips: {
        dog: 'Bolt fareja a pista no rio: every morning significa todas as manhãs.',
        cat: 'Miso liga always e every morning à ideia de rotina.',
        parrot: 'Loro repete: I go está no Simple Present porque descreve um hábito.'
      }
    },
    "whisper-signal": {
      grade: 7,
      topic: 'Imperatives e instruções',
      concept: 'Comandos em inglês começam diretamente com o verbo: Move, Step, Turn, Open.',
      translation: 'Move left = mova para a esquerda. Step forward = dê um passo à frente.',
      objective: 'Ouça ou leia o comando em inglês; a tradução aparece no modo iniciante.',
      dialogue: 'A trilha reage a comandos curtos. Leia o verbo e escolha a direção correspondente. Você pode repetir mais devagar.',
      petTips: {
        dog: 'Bolt reage à direção principal do comando: left, right, forward ou back.',
        cat: 'Miso observa primeiro o verbo e depois a direção.',
        parrot: 'Loro repete: no imperativo, o verbo vem primeiro.'
      }
    },
    "clock-timeline": {
      grade: 8,
      topic: 'Simple Past e linking words',
      concept: '“First” abre a história, “then” continua, “while” mostra duas coisas ao mesmo tempo e “finally” encerra.',
      translation: 'The lights flickered. = As luzes piscaram. The clock stopped. = O relógio parou.',
      objective: 'Reconstrua a memória usando as palavras de sequência e as traduções.',
      dialogue: 'Os acontecimentos de ontem saíram da ordem. As palavras de sequência mostram o que veio antes e o que veio depois.',
      petTips: {
        dog: 'Bolt segue o rastro: as portas só abrem depois que o trem chega.',
        cat: 'Miso começa pela placa marcada com First.',
        parrot: 'Loro repete: First, primeiro; Then, depois; Finally, por fim.'
      }
    },
    "clock-conditional": {
      grade: 9,
      topic: 'First Conditional e causa/consequência',
      concept: 'A First Conditional usa If + presente e will + verbo para uma consequência futura possível.',
      translation: 'If we repair the clock, the city will wake up. = Se consertarmos o relógio, a cidade acordará.',
      objective: 'Ligue cada ação à consequência futura usando If e will.',
      dialogue: 'O simulador mostra futuros possíveis. Conecte cada frase com If ao resultado com will.',
      petTips: {
        dog: 'Bolt fareja a consequência mais segura antes de abrir a rota.',
        cat: 'Miso lembra que “she” só pode ser a mensageira.',
        parrot: 'Loro repete a fórmula: If + presente, will + verbo.'
      }
    }
  };

  // Moradores das ilhas. As conversas de cada ano ficam em moradores.js.
  D.npcs = [
    { id: 'neon-suri', island: 'prism-docks', region: 'neon', name: 'Captain Suri', role: 'Guardiã do cais', x: 14, reward: { coins: 18, score: 70 } },
    { id: 'whisper-lumi', island: 'echo-river', region: 'whisper', name: 'Lumi', role: 'Rastreadora da floresta', x: 14, reward: { coins: 20, score: 80 } },
    { id: 'clock-vela', island: 'gearworks', region: 'clockwork', name: 'Archivist Vela', role: 'Cronista de campo', x: 14, reward: { coins: 24, score: 90 } },
    { id: 'festival-nia', island: 'festival-pier', region: 'neon', name: 'Nia', role: 'Guardiã das lanternas', x: 12, reward: { coins: 16, score: 65 } },
    { id: 'festival-bo', island: 'festival-pier', region: 'neon', name: 'Bo', role: 'Robô de bilheteria', x: 44, reward: { coins: 17, score: 70 } },
    { id: 'prism-r4', island: 'prism-docks', region: 'neon', name: 'R-4', role: 'Fiscal de rotas', x: 30, reward: { coins: 18, score: 72 } },
    { id: 'prism-mina', island: 'prism-docks', region: 'neon', name: 'Mina', role: 'Codificadora de cores', x: 46, reward: { coins: 18, score: 74 } },
    { id: 'lighthouse-sol', island: 'signal-lighthouse', region: 'neon', name: 'Sol', role: 'Técnica do farol', x: 14, reward: { coins: 19, score: 76 } },
    { id: 'lighthouse-dex', island: 'signal-lighthouse', region: 'neon', name: 'Dex', role: 'Engenheiro do portão', x: 30, reward: { coins: 20, score: 80 } },
    { id: 'moonroot-fern', island: 'moonroot-grove', region: 'whisper', name: 'Fern', role: 'Batedora das raízes', x: 14, reward: { coins: 20, score: 82 } },
    { id: 'moonroot-moss', island: 'moonroot-grove', region: 'whisper', name: 'Moss', role: 'Jardineiro lunar', x: 46, reward: { coins: 21, score: 84 } },
    { id: 'echo-reed', island: 'echo-river', region: 'whisper', name: 'Reed', role: 'Barqueiro dos ecos', x: 30, reward: { coins: 21, score: 86 } },
    { id: 'echo-aya', island: 'echo-river', region: 'whisper', name: 'Aya', role: 'Ouvinte das margens', x: 46, reward: { coins: 22, score: 88 } },
    { id: 'stag-bramble', island: 'stag-sanctuary', region: 'whisper', name: 'Bramble', role: 'Guardião da trilha', x: 14, reward: { coins: 22, score: 90 } },
    { id: 'stag-eira', island: 'stag-sanctuary', region: 'whisper', name: 'Eira', role: 'Cantora do santuário', x: 30, reward: { coins: 23, score: 92 } },
    { id: 'yesterday-ivo', island: 'yesterday-station', region: 'clockwork', name: 'Nilo', role: 'Operador da estação', x: 12, reward: { coins: 24, score: 94 } },
    { id: 'yesterday-mira', island: 'yesterday-station', region: 'clockwork', name: 'Mira', role: 'Controladora do tempo', x: 44, reward: { coins: 24, score: 96 } },
    { id: 'gearworks-pax', island: 'gearworks', region: 'clockwork', name: 'Pax', role: 'Mecânico preditivo', x: 30, reward: { coins: 25, score: 98 } },
    { id: 'gearworks-tali', island: 'gearworks', region: 'clockwork', name: 'Tali', role: 'Engenheira de alarmes', x: 46, reward: { coins: 25, score: 100 } },
    { id: 'tomorrow-asha', island: 'tomorrow-spire', region: 'clockwork', name: 'Zuri', role: 'Vigia da ponte', x: 14, reward: { coins: 26, score: 104 } },
    { id: 'tomorrow-orin', island: 'tomorrow-spire', region: 'clockwork', name: 'Orin', role: 'Analista de possibilidades', x: 30, reward: { coins: 27, score: 108 } }
  ];

  // As 27 criaturas. "x" é a posição na ilha, de 0 a 100.
  D.mobs = [
    {
      id: 'neon-byte-beetle',
      island: 'festival-pier',
      region: 'neon',
      name: 'Byte Beetle',
      title: 'Besouro de Bytes',
      description: 'Um inseto digital que devora letras de verbos simples.',
      x: 56,
      level: 1,
      hp: 6,
      attack: 'Mordida de Dados',
      reward: { xp: 45, coins: 28, drops: [{ id: 'word-shard', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#62f6ff'
    },
    {
      id: 'neon-label-leech',
      island: 'prism-docks',
      region: 'neon',
      name: 'Label Leech',
      title: 'Sanguessuga de Placas',
      description: 'Troca o significado das placas antes que alguém consiga lê-las.',
      x: 58,
      level: 2,
      hp: 8,
      attack: 'Etiqueta Falsa',
      reward: { xp: 65, coins: 38, drops: [{ id: 'neon-scrap', amount: 2 }, { id: 'word-shard', amount: 1 }] },
      accent: '#ff77d7'
    },
    {
      id: 'neon-static-crab',
      island: 'signal-lighthouse',
      region: 'neon',
      name: 'Static Crab',
      title: 'Caranguejo de Estática',
      description: 'Protege letras roubadas sob uma carapaça de placas embaralhadas.',
      x: 42,
      level: 3,
      hp: 9,
      attack: 'Pinça Ortográfica',
      reward: { xp: 78, coins: 46, drops: [{ id: 'neon-scrap', amount: 3 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#8ad8ff'
    },
    {
      id: 'whisper-mute-moth',
      island: 'moonroot-grove',
      region: 'whisper',
      name: 'Mute Moth',
      title: 'Mariposa Muda',
      description: 'Apaga verbos de rotina com a poeira de suas asas.',
      x: 58,
      level: 3,
      hp: 8,
      attack: 'Pó do Silêncio',
      reward: { xp: 75, coins: 44, drops: [{ id: 'moonleaf', amount: 1 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#a8ff78'
    },
    {
      id: 'whisper-rootling',
      island: 'echo-river',
      region: 'whisper',
      name: 'Routine Rootling',
      title: 'Raiz de Rotina',
      description: 'Prende perguntas e respostas em hábitos corrompidos.',
      x: 58,
      level: 4,
      hp: 9,
      attack: 'Laço de Raízes',
      reward: { xp: 90, coins: 52, drops: [{ id: 'moonleaf', amount: 2 }, { id: 'word-shard', amount: 2 }] },
      accent: '#77d69f'
    },
    {
      id: 'whisper-question-wolf',
      island: 'stag-sanctuary',
      region: 'whisper',
      name: 'Question Wolf',
      title: 'Lobo das Perguntas',
      description: 'Uiva WH-words incompletas e confunde todos os caminhos da mata.',
      x: 42,
      level: 5,
      hp: 10,
      attack: 'Uivo de Interrogação',
      reward: { xp: 108, coins: 62, drops: [{ id: 'moonleaf', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#b9ff8f'
    },
    {
      id: 'clock-tense-tick',
      island: 'yesterday-station',
      region: 'clockwork',
      name: 'Tense Tick',
      title: 'Carrapato Temporal',
      description: 'Salta entre tempos verbais e deixa as frases fora de ordem.',
      x: 56,
      level: 5,
      hp: 10,
      attack: 'Salto do Passado',
      reward: { xp: 105, coins: 60, drops: [{ id: 'chrono-feather', amount: 1 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#ffc45c'
    },
    {
      id: 'clock-future-vulture',
      island: 'gearworks',
      region: 'clockwork',
      name: 'Future Vulture',
      title: 'Abutre do Futuro',
      description: 'Rouba consequências de frases com if antes que elas aconteçam.',
      x: 58,
      level: 6,
      hp: 11,
      attack: 'Rajada Condicional',
      reward: { xp: 125, coins: 72, drops: [{ id: 'chrono-feather', amount: 2 }, { id: 'word-shard', amount: 2 }] },
      accent: '#ff9d6c'
    },
    {
      id: 'clock-gear-golem',
      island: 'tomorrow-spire',
      region: 'clockwork',
      name: 'Gear Golem',
      title: 'Golem de Engrenagens',
      description: 'Remonta frases em tempos impossíveis e lança peças de significado.',
      x: 42,
      level: 7,
      hp: 12,
      attack: 'Impacto Cronológico',
      reward: { xp: 145, coins: 84, drops: [{ id: 'chrono-feather', amount: 3 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#ffd583'
    },
    {
      id: 'neon-lantern-lurker',
      island: 'festival-pier',
      region: 'neon',
      name: 'Lantern Lurker',
      title: 'Predador de Lanternas',
      description: 'Embaralha preposições e apaga as lanternas que indicam posição.',
      x: 70,
      level: 2,
      hp: 8,
      attack: 'Apagão Prismático',
      reward: { xp: 58, coins: 34, drops: [{ id: 'word-shard', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#7cf7ff'
    },
    {
      id: 'neon-ticket-tangle',
      island: 'festival-pier',
      region: 'neon',
      name: 'Ticket Tangle',
      title: 'Nó de Bilhetes',
      description: 'Duplica ingressos e confunde singular e plural nos leitores do píer.',
      x: 82,
      level: 3,
      hp: 9,
      attack: 'Laço de Plurais',
      reward: { xp: 72, coins: 42, drops: [{ id: 'neon-scrap', amount: 2 }, { id: 'word-shard', amount: 1 }] },
      accent: '#ff8ddd'
    },
    {
      id: 'neon-route-rust',
      island: 'prism-docks',
      region: 'neon',
      name: 'Route Rust',
      title: 'Ferrugem de Rotas',
      description: 'Move placas de lugar e troca behind, between e next to.',
      x: 72,
      level: 3,
      hp: 9,
      attack: 'Desvio Corrosivo',
      reward: { xp: 76, coins: 44, drops: [{ id: 'neon-scrap', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#74eaff'
    },
    {
      id: 'neon-color-mimic',
      island: 'prism-docks',
      region: 'neon',
      name: 'Color Mimic',
      title: 'Mímico Cromático',
      description: 'Imita cores erradas para enviar os drones ao cais incorreto.',
      x: 82,
      level: 4,
      hp: 10,
      attack: 'Reflexo Falso',
      reward: { xp: 88, coins: 50, drops: [{ id: 'neon-scrap', amount: 3 }, { id: 'word-shard', amount: 1 }] },
      accent: '#d78cff'
    },
    {
      id: 'neon-beacon-bat',
      island: 'signal-lighthouse',
      region: 'neon',
      name: 'Beacon Bat',
      title: 'Morcego do Farol',
      description: 'Rouba palavras de países e nacionalidades do feixe principal.',
      x: 54,
      level: 4,
      hp: 10,
      attack: 'Eco de Identidade',
      reward: { xp: 92, coins: 52, drops: [{ id: 'word-shard', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#8ad8ff'
    },
    {
      id: 'neon-signal-serpent',
      island: 'signal-lighthouse',
      region: 'neon',
      name: 'Signal Serpent',
      title: 'Serpente de Sinal',
      description: 'Enrola possessive adjectives no cabo central do farol.',
      x: 82,
      level: 5,
      hp: 11,
      attack: 'Espiral Possessiva',
      reward: { xp: 104, coins: 58, drops: [{ id: 'neon-scrap', amount: 3 }, { id: 'word-shard', amount: 2 }] },
      accent: '#ff77d7'
    },
    {
      id: 'whisper-habit-hopper',
      island: 'moonroot-grove',
      region: 'whisper',
      name: 'Habit Hopper',
      title: 'Saltador de Hábitos',
      description: 'Troca advérbios de frequência e faz rotinas pularem de lugar.',
      x: 72,
      level: 4,
      hp: 9,
      attack: 'Salto Frequente',
      reward: { xp: 88, coins: 50, drops: [{ id: 'moonleaf', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#b8ff83'
    },
    {
      id: 'whisper-routine-wisp',
      island: 'moonroot-grove',
      region: 'whisper',
      name: 'Routine Wisp',
      title: 'Fagulha de Rotina',
      description: 'Apaga o -s e o -es dos verbos usados com he, she e it.',
      x: 82,
      level: 5,
      hp: 10,
      attack: 'Névoa do Verbo',
      reward: { xp: 100, coins: 56, drops: [{ id: 'moonleaf', amount: 2 }, { id: 'word-shard', amount: 2 }] },
      accent: '#72dda5'
    },
    {
      id: 'whisper-ripple-riddle',
      island: 'echo-river',
      region: 'whisper',
      name: 'Ripple Riddle',
      title: 'Enigma das Ondas',
      description: 'Transforma perguntas de lugar em ecos sem resposta.',
      x: 72,
      level: 5,
      hp: 10,
      attack: 'Interrogação Fluida',
      reward: { xp: 104, coins: 58, drops: [{ id: 'moonleaf', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#7fffd0'
    },
    {
      id: 'whisper-why-wisp',
      island: 'echo-river',
      region: 'whisper',
      name: 'Why Wisp',
      title: 'Fagulha dos Porquês',
      description: 'Esconde razões e mistura why, where e when nas margens.',
      x: 82,
      level: 6,
      hp: 11,
      attack: 'Motivo Perdido',
      reward: { xp: 116, coins: 64, drops: [{ id: 'moonleaf', amount: 3 }, { id: 'word-shard', amount: 1 }] },
      accent: '#b9ff8f'
    },
    {
      id: 'whisper-connector-crow',
      island: 'stag-sanctuary',
      region: 'whisper',
      name: 'Connector Crow',
      title: 'Corvo dos Conectores',
      description: 'Rouba first, then e finally das instruções da trilha.',
      x: 54,
      level: 6,
      hp: 11,
      attack: 'Bico Sequencial',
      reward: { xp: 120, coins: 66, drops: [{ id: 'moonleaf', amount: 3 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#a8ff78'
    },
    {
      id: 'whisper-opinion-owl',
      island: 'stag-sanctuary',
      region: 'whisper',
      name: 'Opinion Owl',
      title: 'Coruja das Opiniões',
      description: 'Confunde fatos e opiniões antes que o santuário possa responder.',
      x: 82,
      level: 7,
      hp: 12,
      attack: 'Olhar Subjetivo',
      reward: { xp: 132, coins: 72, drops: [{ id: 'moonleaf', amount: 3 }, { id: 'word-shard', amount: 2 }] },
      accent: '#d2ff9f'
    },
    {
      id: 'clock-timeline-slime',
      island: 'yesterday-station',
      region: 'clockwork',
      name: 'Timeline Slime',
      title: 'Lodo Temporal',
      description: 'Gruda ações em andamento nos eventos errados do passado.',
      x: 70,
      level: 6,
      hp: 11,
      attack: 'Visgo Contínuo',
      reward: { xp: 120, coins: 68, drops: [{ id: 'chrono-feather', amount: 1 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#ffc45c'
    },
    {
      id: 'clock-sequence-specter',
      island: 'yesterday-station',
      region: 'clockwork',
      name: 'Sequence Specter',
      title: 'Espectro da Sequência',
      description: 'Inverte first, then e finally nos painéis da estação.',
      x: 82,
      level: 7,
      hp: 12,
      attack: 'Ordem Fantasma',
      reward: { xp: 134, coins: 74, drops: [{ id: 'chrono-feather', amount: 2 }, { id: 'word-shard', amount: 2 }] },
      accent: '#ff9f70'
    },
    {
      id: 'clock-future-gear',
      island: 'gearworks',
      region: 'clockwork',
      name: 'Future Gear',
      title: 'Engrenagem do Futuro',
      description: 'Mistura will, going to e planos programados nas máquinas.',
      x: 72,
      level: 7,
      hp: 12,
      attack: 'Previsão Dentada',
      reward: { xp: 138, coins: 76, drops: [{ id: 'chrono-feather', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#ffd56b'
    },
    {
      id: 'clock-plan-drone',
      island: 'gearworks',
      region: 'clockwork',
      name: 'Plan Drone',
      title: 'Drone de Planos',
      description: 'Dispara falsos alertas sobre ações que estão prestes a acontecer.',
      x: 82,
      level: 8,
      hp: 13,
      attack: 'About-to Burst',
      reward: { xp: 150, coins: 82, drops: [{ id: 'chrono-feather', amount: 2 }, { id: 'word-shard', amount: 2 }] },
      accent: '#ffbd7a'
    },
    {
      id: 'clock-conditional-phantom',
      island: 'tomorrow-spire',
      region: 'clockwork',
      name: 'Conditional Phantom',
      title: 'Fantasma Condicional',
      description: 'Rompe a ligação entre condições possíveis e seus resultados.',
      x: 54,
      level: 8,
      hp: 13,
      attack: 'If-Will Fracture',
      reward: { xp: 154, coins: 84, drops: [{ id: 'chrono-feather', amount: 2 }, { id: 'echo-tonic', amount: 1 }] },
      accent: '#ffc45c'
    },
    {
      id: 'clock-would-wraith',
      island: 'tomorrow-spire',
      region: 'clockwork',
      name: 'Would Wraith',
      title: 'Espectro do Would',
      description: 'Transforma hipóteses em futuros impossíveis dentro da torre.',
      x: 82,
      level: 9,
      hp: 14,
      attack: 'Hipótese Sombria',
      reward: { xp: 170, coins: 92, drops: [{ id: 'chrono-feather', amount: 3 }, { id: 'word-shard', amount: 2 }] },
      accent: '#ff8db8'
    }
  ];

  // Missão 2: frases do portão, uma sorteada por vez. [frase, tradução, explicação, assunto]
  D.portao = {
    grade6: [
      ['I am an Echo Runner', 'Eu sou um Echo Runner.', '“I” sempre combina com “am”: I am = eu sou, eu estou.', 'Verb to be'],
      ['My name is on the list', 'Meu nome está na lista.', '“My” vem antes da coisa: my name. E “on the list” mostra onde ele está.', 'Possessive adjectives'],
      ['We are friends of the harbor', 'Nós somos amigos do porto.', '“We” combina com “are”: we are = nós somos.', 'Verb to be']
    ],
    grade7: [
      [
        'My companion always follows me',
        'Meu companheiro sempre me segue.',
        '“Always” vem antes do verbo, e com ele ou ela o verbo ganha -s: follows.',
        'Simple Present e frequência'
      ],
      ['I listen to the harbor every night', 'Eu escuto o porto todas as noites.', '“Listen” pede “to”, e “every night” fecha a frase.', 'Simple Present e rotina'],
      ['Echo does not forget his friends', 'Echo não esquece os amigos dele.', 'A negativa com ele ou ela usa “does not”, e o verbo fica na forma base.', 'Do / Does']
    ],
    grade8: [
      ['We are going to restore the harbor', 'Nós vamos restaurar o porto.', '“Be going to” mostra um plano: we are going to + verbo.', 'Going to'],
      [
        'The storm broke the gate last night',
        'A tempestade quebrou o portão ontem à noite.',
        '“Broke” é o passado de “break”, e “last night” diz quando foi.',
        'Simple Past'
      ],
      [
        'We were walking when the lights went out',
        'Nós estávamos andando quando as luzes se apagaram.',
        '“Were walking” é a ação longa; “went out” é o que a interrompeu.',
        'Past Continuous'
      ]
    ],
    grade9: [
      [
        'If we connect the signal the gate will open',
        'Se conectarmos o sinal, o portão abrirá.',
        'Primeiro a condição, com “if” e presente; depois o resultado, com “will”.',
        'First Conditional'
      ],
      [
        'This gate was built by the first Runners',
        'Este portão foi construído pelos primeiros Runners.',
        'Na voz passiva usamos “was” + particípio, e “by” mostra quem fez.',
        'Passive voice'
      ],
      ['I have never broken a promise', 'Eu nunca quebrei uma promessa.', '“Have” + particípio fala de experiências, e “never” fica entre os dois.', 'Present Perfect']
    ],
    integrated: [
      ['I am an Echo Runner from Neon Harbor', 'Eu sou um Echo Runner de Neon Harbor.', '“I” sempre combina com “am”, e “from” mostra de onde você vem.', 'Verb to be'],
      ['My name is on the list', 'Meu nome está na lista.', '“My” vem antes da coisa: my name. E “on the list” mostra onde ele está.', 'Possessive adjectives'],
      ['We are friends of the harbor', 'Nós somos amigos do porto.', '“We” combina com “are”: we are = nós somos.', 'Verb to be'],
      [
        'My companion always follows me',
        'Meu companheiro sempre me segue.',
        '“Always” vem antes do verbo, e com ele ou ela o verbo ganha -s: follows.',
        'Simple Present e frequência'
      ],
      ['I listen to the harbor every night', 'Eu escuto o porto todas as noites.', '“Listen” pede “to”, e “every night” fecha a frase.', 'Simple Present e rotina'],
      ['Echo does not forget his friends', 'Echo não esquece os amigos dele.', 'A negativa com ele ou ela usa “does not”, e o verbo fica na forma base.', 'Do / Does']
    ]
  };

  // Última fase do Guardião: uma frase sorteada. [frase, tradução]
  D.promessas = {
    grade6: [
      ['There is a bright signal in the city', 'Há um sinal brilhante na cidade.'],
      ['Your words are safe with us', 'Suas palavras estão seguras conosco.'],
      ['These voices are from nine islands', 'Estas vozes são de nove ilhas.']
    ],
    grade7: [
      ['Echo always follows the safest path', 'Echo sempre segue o caminho mais seguro.'],
      ['We never leave a friend behind', 'Nós nunca deixamos um amigo para trás.'],
      ['The city does not sleep without stories', 'A cidade não dorme sem histórias.']
    ],
    grade8: [
      ['We were repairing the gate when the storm arrived', 'Estávamos consertando o portão quando a tempestade chegou.'],
      ['We are going to rebuild the city together', 'Nós vamos reconstruir a cidade juntos.'],
      ['The storm was stronger than our voices', 'A tempestade foi mais forte que as nossas vozes.']
    ],
    grade9: [
      ['If we restore the words the city will remember', 'Se restaurarmos as palavras, a cidade vai se lembrar.'],
      ['No word will be forgotten again', 'Nenhuma palavra será esquecida de novo.'],
      ['We have never stopped listening to you', 'Nós nunca paramos de escutar você.']
    ],
    integrated: [
      ['We were repairing the gate when the storm arrived', 'Estávamos consertando o portão quando a tempestade chegou.'],
      ['We are going to rebuild the city together', 'Nós vamos reconstruir a cidade juntos.'],
      ['The storm was stronger than our voices', 'A tempestade foi mais forte que as nossas vozes.'],
      ['If we restore the words the city will remember', 'Se restaurarmos as palavras, a cidade vai se lembrar.'],
      ['No word will be forgotten again', 'Nenhuma palavra será esquecida de novo.'],
      ['We have never stopped listening to you', 'Nós nunca paramos de escutar você.']
    ]
  };

  // Cofres de frase do Arcade: o jogador monta "answer" a partir da tradução.
  D.cofres = [
    {
      id: 'vault-there-is',
      title: 'Câmara Singular',
      grade: 6,
      topic: 'There is',
      translation: 'Há uma chave azul aqui.',
      answer: ['There', 'is', 'a', 'blue', 'key', 'here'],
      reward: 160
    },
    {
      id: 'vault-possessive',
      title: 'Marca de Posse',
      grade: 6,
      topic: 'Possessive adjectives',
      translation: 'A mochila dela está perto da porta.',
      answer: ['Her', 'backpack', 'is', 'near', 'the', 'door'],
      reward: 190
    },
    {
      id: 'vault-there-are',
      title: 'Câmara Plural',
      grade: 6,
      topic: 'There are',
      translation: 'Há dois livros sobre a mesa.',
      answer: ['There', 'are', 'two', 'books', 'on', 'the', 'desk'],
      reward: 200
    },
    {
      id: 'vault-from',
      title: 'Marca de Origem',
      grade: 6,
      topic: 'Verb to be',
      translation: 'Nós somos de uma cidade pequena.',
      answer: ['We', 'are', 'from', 'a', 'small', 'town'],
      reward: 205
    },
    {
      id: 'vault-sister',
      title: 'Câmara da Família',
      grade: 6,
      topic: 'Verb to be',
      translation: 'Minha irmã está na cozinha.',
      answer: ['My', 'sister', 'is', 'in', 'the', 'kitchen'],
      reward: 210
    },
    {
      id: 'vault-cats',
      title: 'Três Sombras',
      grade: 6,
      topic: 'There are',
      translation: 'Há três gatos embaixo da mesa.',
      answer: ['There', 'are', 'three', 'cats', 'under', 'the', 'table'],
      reward: 215
    },
    {
      id: 'vault-shoes',
      title: 'Passo Novo',
      grade: 6,
      topic: 'Demonstratives',
      translation: 'Estes são meus sapatos novos.',
      answer: ['These', 'are', 'my', 'new', 'shoes'],
      reward: 215
    },
    {
      id: 'vault-park',
      title: 'Portão do Parque',
      grade: 6,
      topic: 'There is',
      translation: 'Há um parque aqui perto?',
      answer: ['Is', 'there', 'a', 'park', 'near', 'here'],
      reward: 220
    },
    {
      id: 'vault-teacher',
      title: 'Mapa de Longe',
      grade: 6,
      topic: 'Possessive adjectives',
      translation: 'Nossa professora é do Canadá.',
      answer: ['Our', 'teacher', 'is', 'from', 'Canada'],
      reward: 220
    },
    {
      id: 'vault-not-home',
      title: 'Casa Vazia',
      grade: 6,
      topic: 'Verb to be',
      translation: 'O irmão dele não está em casa.',
      answer: ['His', 'brother', 'is', 'not', 'at', 'home'],
      reward: 225
    },
    {
      id: 'vault-routine',
      title: 'Engrenagem de Rotina',
      grade: 7,
      topic: 'Simple Present',
      translation: 'Ela sempre caminha para a escola.',
      answer: ['She', 'always', 'walks', 'to', 'school'],
      reward: 220
    },
    {
      id: 'vault-question',
      title: 'Portal das Perguntas',
      grade: 7,
      topic: 'WH-questions',
      translation: 'Onde seu primo mora?',
      answer: ['Where', 'does', 'your', 'cousin', 'live'],
      reward: 250
    },
    {
      id: 'vault-not-like',
      title: 'Selo do Não',
      grade: 7,
      topic: 'Simple Present',
      translation: 'Meu irmão não gosta de chuva.',
      answer: ['My', 'brother', 'does', 'not', 'like', 'rain'],
      reward: 255
    },
    {
      id: 'vault-when',
      title: 'Portal do Quando',
      grade: 7,
      topic: 'WH-questions',
      translation: 'Quando você joga futebol?',
      answer: ['When', 'do', 'you', 'play', 'soccer'],
      reward: 260
    },
    {
      id: 'vault-coffee',
      title: 'Trava da Noite',
      grade: 7,
      topic: 'Adverbs of frequency',
      translation: 'Eu nunca bebo café à noite.',
      answer: ['I', 'never', 'drink', 'coffee', 'at', 'night'],
      reward: 265
    },
    {
      id: 'vault-sundays',
      title: 'Dia de Descanso',
      grade: 7,
      topic: 'Do / Does',
      translation: 'Ela não trabalha aos domingos.',
      answer: ['She', 'does', 'not', 'work', 'on', 'Sundays'],
      reward: 265
    },
    {
      id: 'vault-class-time',
      title: 'Sino da Aula',
      grade: 7,
      topic: 'WH-questions',
      translation: 'A que horas a aula começa?',
      answer: ['What', 'time', 'does', 'the', 'class', 'start'],
      reward: 270
    },
    {
      id: 'vault-garden',
      title: 'Jardim Agora',
      grade: 7,
      topic: 'Present Continuous',
      translation: 'Eles estão brincando no jardim.',
      answer: ['They', 'are', 'playing', 'in', 'the', 'garden'],
      reward: 270
    },
    {
      id: 'vault-swim',
      title: 'Chave do Lago',
      grade: 7,
      topic: 'Can',
      translation: 'Seu cachorro consegue nadar no lago?',
      answer: ['Can', 'your', 'dog', 'swim', 'in', 'the', 'lake'],
      reward: 275
    },
    {
      id: 'vault-gets-up',
      title: 'Primeira Luz',
      grade: 7,
      topic: 'Daily routines',
      translation: 'Ele geralmente se levanta às seis.',
      answer: ['He', 'usually', 'gets', 'up', 'at', 'six'],
      reward: 275
    },
    {
      id: 'vault-past',
      title: 'Memória em Movimento',
      grade: 8,
      topic: 'Past Continuous',
      translation: 'Eles estavam consertando o relógio.',
      answer: ['They', 'were', 'repairing', 'the', 'clock'],
      reward: 280
    },
    {
      id: 'vault-plan',
      title: 'Mapa do Amanhã',
      grade: 8,
      topic: 'Going to',
      translation: 'Nós vamos visitar o Arquivo.',
      answer: ['We', 'are', 'going', 'to', 'visit', 'the', 'Archive'],
      reward: 320
    },
    {
      id: 'vault-found',
      title: 'Rastro de Ontem',
      grade: 8,
      topic: 'Simple Past',
      translation: 'Ela encontrou a chave embaixo da cama.',
      answer: ['She', 'found', 'the', 'key', 'under', 'the', 'bed'],
      reward: 330
    },
    {
      id: 'vault-rang',
      title: 'Instante Partido',
      grade: 8,
      topic: 'Past Continuous',
      translation: 'Eu estava lendo quando o telefone tocou.',
      answer: ['I', 'was', 'reading', 'when', 'the', 'phone', 'rang'],
      reward: 340
    },
    {
      id: 'vault-not-see',
      title: 'Trem Perdido',
      grade: 8,
      topic: 'Simple Past',
      translation: 'Nós não vimos o trem.',
      answer: ['We', 'did', 'not', 'see', 'the', 'train'],
      reward: 345
    },
    {
      id: 'vault-movie',
      title: 'Balança de Histórias',
      grade: 8,
      topic: 'Comparatives',
      translation: 'O filme foi melhor que o livro.',
      answer: ['The', 'movie', 'was', 'better', 'than', 'the', 'book'],
      reward: 350
    },
    {
      id: 'vault-call',
      title: 'Promessa da Tarde',
      grade: 8,
      topic: 'Future with will',
      translation: 'Eu vou ligar para você depois da aula.',
      answer: ['I', 'will', 'call', 'you', 'after', 'school'],
      reward: 350
    },
    {
      id: 'vault-oldest',
      title: 'Relógio Mestre',
      grade: 8,
      topic: 'Superlatives',
      translation: 'É o relógio mais antigo da cidade.',
      answer: ['It', 'is', 'the', 'oldest', 'clock', 'in', 'town'],
      reward: 355
    },
    {
      id: 'vault-cooking',
      title: 'Duas Memórias',
      grade: 8,
      topic: 'Past Continuous',
      translation: 'Ela estava cozinhando enquanto ele dormia.',
      answer: ['She', 'was', 'cooking', 'while', 'he', 'was', 'sleeping'],
      reward: 360
    },
    {
      id: 'vault-weekend',
      title: 'Arquivo do Sábado',
      grade: 8,
      topic: 'Simple Past',
      translation: 'O que você fez no fim de semana passado?',
      answer: ['What', 'did', 'you', 'do', 'last', 'weekend'],
      reward: 360
    },
    {
      id: 'vault-first-if',
      title: 'Corrente Possível',
      grade: 9,
      topic: 'First Conditional',
      translation: 'Se eu estudar, entenderei o sinal.',
      answer: ['If', 'I', 'study', 'I', 'will', 'understand', 'the', 'signal'],
      reward: 370
    },
    {
      id: 'vault-second-if',
      title: 'Realidade Impossível',
      grade: 9,
      topic: 'Second Conditional',
      translation: 'Se eu pudesse voar, atravessaria a tempestade.',
      answer: ['If', 'I', 'could', 'fly', 'I', 'would', 'cross', 'the', 'storm'],
      reward: 430
    },
    {
      id: 'vault-should',
      title: 'Conselho do Mapa',
      grade: 9,
      topic: 'Modal verbs',
      translation: 'Você deveria conferir o mapa antes de sair.',
      answer: ['You', 'should', 'check', 'the', 'map', 'before', 'leaving'],
      reward: 440
    },
    {
      id: 'vault-never-seen',
      title: 'Lugar Inédito',
      grade: 9,
      topic: 'Present Perfect',
      translation: 'Nós nunca vimos este lugar.',
      answer: ['We', 'have', 'never', 'seen', 'this', 'place'],
      reward: 450
    },
    {
      id: 'vault-rains',
      title: 'Trava da Chuva',
      grade: 9,
      topic: 'First Conditional',
      translation: 'Se chover, ficaremos em casa.',
      answer: ['If', 'it', 'rains', 'we', 'will', 'stay', 'home'],
      reward: 455
    },
    {
      id: 'vault-bridge',
      title: 'Pedra sobre Pedra',
      grade: 9,
      topic: 'Passive voice',
      translation: 'A ponte foi construída em dois anos.',
      answer: ['The', 'bridge', 'was', 'built', 'in', 'two', 'years'],
      reward: 460
    },
    {
      id: 'vault-ten-years',
      title: 'Dez Anos Aqui',
      grade: 9,
      topic: 'Present Perfect',
      translation: 'Eu moro aqui há dez anos.',
      answer: ['I', 'have', 'lived', 'here', 'for', 'ten', 'years'],
      reward: 460
    },
    {
      id: 'vault-must-not',
      title: 'Porta Proibida',
      grade: 9,
      topic: 'Modal verbs',
      translation: 'Você não pode abrir esta porta: é proibido.',
      answer: ['You', 'must', 'not', 'open', 'this', 'door'],
      reward: 465
    },
    {
      id: 'vault-would-help',
      title: 'Ajuda Imaginária',
      grade: 9,
      topic: 'Second Conditional',
      translation: 'Ela nos ajudaria se estivesse aqui.',
      answer: ['She', 'would', 'help', 'us', 'if', 'she', 'were', 'here'],
      reward: 470
    },
    {
      id: 'vault-kept',
      title: 'Último Fôlego',
      grade: 9,
      topic: 'Linking words',
      translation: 'Embora estivesse cansado, ele continuou andando.',
      answer: ['Although', 'he', 'was', 'tired', 'he', 'kept', 'walking'],
      reward: 480
    }
  ];

  // Minijogos do Arcade.
  D.jogos = [
    {
      id: 'verb-rush',
      title: 'Verb Rush',
      sub: 'Verbos em ondas',
      description: 'Letras e formas verbais contra o relógio.',
      color: '#f08a6b',
      kinds: ['letters', 'verb'],
      rounds: 7,
      timeLimit: 11
    },
    {
      id: 'meaning-rift',
      title: 'Meaning Rift',
      sub: 'Significados',
      description: 'Descubra o sentido das palavras pelo contexto.',
      color: '#7fd8d2',
      kinds: ['meaning'],
      rounds: 7,
      timeLimit: 12
    },
    {
      id: 'grammar-core',
      title: 'Grammar Core',
      sub: 'Padrões de gramática',
      description: 'Reconheça estruturas e mantenha a sequência.',
      color: '#f5bd66',
      kinds: ['concept', 'verb'],
      rounds: 8,
      timeLimit: 10
    },
    {
      id: 'listening-wave',
      title: 'Listening Wave',
      sub: 'Só de ouvido',
      description: 'Ouça a frase em inglês e escolha a tradução.',
      color: '#bfa3f0',
      kinds: ['listen'],
      rounds: 7,
      timeLimit: 16
    }
  ];

  // Itens do Mercado Noturno.
  D.loja = [
    {
      id: 'scan-plus',
      name: 'Circuito Scan+',
      category: '+1 Scan por desafio',
      description: 'Aumenta as cargas de Scan de 2 para 3.',
      kind: 'help',
      price: 120,
      color: '#62f6ff'
    },
    {
      id: 'link-plus',
      name: 'Nó de Conexão',
      category: '+1 Link por desafio',
      description: 'Permite conectar uma segunda pista.',
      kind: 'help',
      price: 100,
      color: '#a8ff78'
    },
    {
      id: 'hint-plus',
      name: 'Chip Bilíngue',
      category: '+1 dica PT por desafio',
      description: 'Libera uma tradução adicional no modo aventura.',
      kind: 'help',
      price: 70,
      color: '#ffc45c'
    },
    {
      id: 'battle-time',
      name: 'Cronômetro Prisma',
      category: '+3 segundos nas batalhas',
      description: 'Amplia o tempo de todos os turnos de combate.',
      kind: 'help',
      price: 145,
      color: '#8ad8ff'
    },
    {
      id: 'battle-pulse',
      name: 'Pulso de Precisão',
      category: 'Remove uma alternativa',
      description: 'Oculta uma opção incorreta em cada turno de batalha.',
      kind: 'help',
      price: 175,
      color: '#ff77d7'
    },
    {
      id: 'armor-weave',
      name: 'Trama Guardiã',
      category: '-1 dano recebido',
      description: 'Amortece os contra-ataques das criaturas corrompidas.',
      kind: 'help',
      price: 210,
      color: '#a8ff78'
    },
    {
      id: 'power-coil',
      name: 'Bobina de Impacto',
      category: '+1 dano por acerto',
      description: 'Fortalece os golpes disparados por respostas corretas.',
      kind: 'help',
      price: 230,
      color: '#ffc45c'
    },
    {
      id: 'runner-cape',
      name: 'Capa de Sinal',
      category: 'Costas do Runner',
      description: 'Uma capa energética que reage ao movimento.',
      kind: 'cosmetic',
      price: 95,
      color: '#ff77d7',
      slot: 'back'
    },
    {
      id: 'runner-antenna',
      name: 'Antena Celeste',
      category: 'Cabeça do Runner',
      description: 'Capta transmissões perdidas acima das nuvens.',
      kind: 'cosmetic',
      price: 115,
      color: '#62f6ff',
      slot: 'head'
    },
    {
      id: 'runner-visor',
      name: 'Visor Prisma',
      category: 'Rosto do Runner',
      description: 'Projeta uma faixa luminosa sobre os olhos.',
      kind: 'cosmetic',
      price: 125,
      color: '#a8ff78',
      slot: 'face'
    },
    {
      id: 'runner-boots',
      name: 'Botas de Pulso',
      category: 'Botas do Runner',
      description: 'Deixam pequenos rastros de energia a cada passo.',
      kind: 'cosmetic',
      price: 135,
      color: '#ffc45c',
      slot: 'boots'
    },
    {
      id: 'runner-halo',
      name: 'Halo de Frequência',
      category: 'Aura do Runner',
      description: 'Um anel orbital acompanha o Runner na exploração.',
      kind: 'cosmetic',
      price: 170,
      color: '#c792ff',
      slot: 'aura'
    },
    {
      id: 'echo-amber',
      name: 'Echo Âmbar',
      category: 'Casco do Echo',
      description: 'Troca o brilho do Echo para âmbar.',
      kind: 'cosmetic',
      price: 120,
      color: '#ffc45c',
      slot: 'echo'
    },
    {
      id: 'echo-mint',
      name: 'Echo Menta',
      category: 'Casco do Echo',
      description: 'Troca o brilho do Echo para verde menta.',
      kind: 'cosmetic',
      price: 140,
      color: '#a8ff78',
      slot: 'echo'
    },
    {
      id: 'echo-violet',
      name: 'Echo Violeta',
      category: 'Casco do Echo',
      description: 'Transforma o núcleo do Echo em violeta cósmico.',
      kind: 'cosmetic',
      price: 155,
      color: '#c792ff',
      slot: 'echo'
    },
    {
      id: 'echo-rose',
      name: 'Echo Rosa Neon',
      category: 'Casco do Echo',
      description: 'Aplica uma frequência rosa intensa ao companheiro.',
      kind: 'cosmetic',
      price: 165,
      color: '#ff77d7',
      slot: 'echo'
    },
    {
      id: 'pet-dog',
      name: 'Bolt, o cachorro',
      category: 'Pet guardião',
      description: 'Fareja pistas e reduz em 1 o dano de ataques inimigos.',
      kind: 'pet',
      price: 130,
      color: '#62f6ff'
    },
    {
      id: 'pet-cat',
      name: 'Miso, o gato',
      category: 'Pet de ataque',
      description: 'Encontra padrões e acrescenta 1 de dano aos seus golpes.',
      kind: 'pet',
      price: 160,
      color: '#ff77d7'
    },
    {
      id: 'pet-parrot',
      name: 'Loro, o papagaio',
      category: 'Pet de tempo',
      description: 'Adiciona 3 segundos e remove uma alternativa incorreta.',
      kind: 'pet',
      price: 190,
      color: '#a8ff78'
    }
  ];

  // Companheiros.
  D.pets = [
    {
      id: 'dog',
      name: 'Bolt',
      color: '#62f6ff',
      specialty: 'Cão guardião',
      description: 'Fareja pistas e protege o Runner dos ataques inimigos.',
      bonusKind: 'guard',
      battleBonus: 'Reduz em 1 o dano de cada ataque recebido.'
    },
    {
      id: 'cat',
      name: 'Miso',
      color: '#ff77d7',
      specialty: 'Gato caçador',
      description: 'Encontra padrões rapidamente e fortalece seus golpes.',
      bonusKind: 'power',
      battleBonus: 'Acrescenta 1 de dano a cada resposta correta.'
    },
    {
      id: 'parrot',
      name: 'Loro',
      color: '#a8ff78',
      specialty: 'Papagaio de eco',
      description: 'Repete estruturas importantes e abre mais tempo para pensar.',
      bonusKind: 'echo',
      battleBonus: 'Adiciona 3 segundos e elimina uma alternativa incorreta.'
    }
  ];

  // Itens deixados pelas criaturas.
  D.itens = {
    "word-shard": { id: 'word-shard', name: 'Fragmento de Palavra', color: '#62f6ff', category: 'material', description: 'Resíduo linguístico deixado por criaturas corrompidas.' },
    "echo-tonic": { id: 'echo-tonic', name: 'Tônico de Eco', color: '#a8ff78', category: 'consumable', description: 'Restaura 3 pontos de vida durante uma batalha.' },
    "neon-scrap": { id: 'neon-scrap', name: 'Sucata Neon', color: '#62f6ff', category: 'material', description: 'Peça de sinal usada pelas criaturas do porto.' },
    moonleaf: { id: 'moonleaf', name: 'Folha Lunar', color: '#a8ff78', category: 'rare', description: 'Uma folha rara que ainda guarda a voz da floresta.' },
    "chrono-feather": { id: 'chrono-feather', name: 'Pena Cronal', color: '#ffc45c', category: 'rare', description: 'Vibra entre passado e futuro quando uma frase muda.' }
  };

  // Itens da história (nome em inglês → tradução).
  D.itensMissao = {
    "Harbor Pass": 'Passe do porto',
    "Prism Thread": 'Fio de prisma',
    Moonseed: 'Semente da lua',
    "Listening Leaf": 'Folha que escuta',
    "Chrono Cog": 'Engrenagem do tempo',
    "Future Map": 'Mapa do futuro',
    "Echo Lens": 'Lente de eco',
    "Curious Circuit": 'Circuito curioso',
    "Steady Signal Pin": 'Broche do sinal calmo',
    "Brave Signal Pin": 'Broche do sinal corajoso',
    "Warden Core": 'Núcleo do Guardião'
  };

  // Conquistas.
  D.emblemas = [
    { id: 'first-echo', name: 'Primeira frequência', description: 'Recupere seu primeiro fragmento' },
    { id: 'clean-signal', name: 'Sinal limpo', description: 'Resolva uma missão na primeira tentativa' },
    { id: 'harbor-restored', name: 'Luzes do porto', description: 'Restaure Neon Harbor' },
    { id: 'forest-restored', name: 'Voz da floresta', description: 'Restaure Whisperwood' },
    { id: 'all-fragments', name: 'Seis ecos', description: 'Recupere todos os fragmentos' },
    { id: 'warden', name: 'Quebra-estática', description: 'Vença o Guardião de Estática' },
    { id: 'first-battle', name: 'Primeiro golpe', description: 'Vença sua primeira batalha' },
    { id: 'mob-hunter', name: 'Dicionário vivo', description: 'Purifique as 27 criaturas' },
    { id: 'all-vaults', name: 'Chaveiro mestre', description: 'Abra todos os cofres da sua trilha' },
    { id: 'review-10', name: 'Memória firme', description: 'Corrija 10 palavras no Caderno de erros' }
  ];

  // Abertura, no modo Iniciante (pt) e Aventura (en).
  D.prologo = [
    {
      pt: {
        eyebrow: 'NEON HARBOR · FESTIVAL DA UNIÃO',
        title: 'Cada voz tinha seu lugar.',
        body: 'Trens cruzavam a baía enquanto visitantes de todas as regiões trocavam histórias, músicas e comidas estranhas.'
      },
      en: {
        eyebrow: 'NEON HARBOR · UNITY FESTIVAL',
        title: 'Every voice had a place.',
        body: 'Sky-trains crossed the bay while visitors from every region traded stories, songs, and strange little snacks.'
      }
    },
    {
      pt: {
        eyebrow: '17:42 · EVENTO DE SINAL',
        title: 'Então o céu esqueceu as palavras.',
        body: 'Uma tempestade digital atravessou o festival. Placas ficaram vazias, anúncios se misturaram e as conversas viraram ruído.'
      },
      en: {
        eyebrow: '17:42 · SIGNAL EVENT',
        title: 'Then the sky forgot the words.',
        body: 'A digital storm tore through the festival. Signs emptied. Announcements twisted. Conversations became noise.'
      }
    },
    {
      pt: {
        eyebrow: 'DISPOSITIVO DESCONHECIDO',
        title: 'Can you understand me?',
        body: 'Um pequeno dispositivo cai ao seu lado. O olho dele pisca e uma voz falha pergunta: você consegue me entender?'
      },
      en: { eyebrow: 'UNKNOWN DEVICE FOUND', title: 'Can you understand me?', body: 'A small floating device crashes beside you. Its eye flickers once.' }
    },
    {
      pt: {
        eyebrow: 'ECHO RUNNER CONECTADO',
        title: 'Então vamos recuperar cada voz.',
        body: 'O dispositivo se chama Echo. Juntos, vocês conseguem recuperar as palavras escondidas na tempestade.'
      },
      en: {
        eyebrow: 'ECHO RUNNER LINKED',
        title: 'Then let’s bring every voice back.',
        body: 'The device calls itself Echo. Together, you can recover the fragments hidden inside the storm.'
      }
    }
  ];

  // Trilhas escolares.
  D.modos = {
    grade6: {
      id: 'grade6',
      grade: 6,
      label: '6º ano',
      curto: '6º ano',
      color: '#7fd8d2',
      description: 'Construa uma base forte para compreender o mundo e se comunicar.',
      topics: ['There is / There are', 'Verb to be', 'Pronomes', 'Possessivos', 'Lugares e objetos']
    },
    grade7: {
      id: 'grade7',
      grade: 7,
      label: '7º ano',
      curto: '7º ano',
      color: '#bfe08c',
      description: 'Investigue rotinas, preferências e relações entre personagens.',
      topics: ['Simple Present', 'Do / Does', 'WH-questions', 'Frequência', 'Likes and dislikes']
    },
    grade8: {
      id: 'grade8',
      grade: 8,
      label: '8º ano',
      curto: '8º ano',
      color: '#f5bd66',
      description: 'Reconstrua acontecimentos e programe planos para o futuro.',
      topics: ['Simple Past', 'Past Continuous', 'Will', 'Going to', 'Linking words']
    },
    grade9: {
      id: 'grade9',
      grade: 9,
      label: '9º ano',
      curto: '9º ano',
      color: '#f08a6b',
      description: 'Domine consequências, hipóteses e transformação de palavras.',
      topics: ['Modal verbs', 'First Conditional', 'Second Conditional', 'Prefixes', 'Suffixes']
    },
    integrated: {
      id: 'integrated',
      grade: 0,
      label: 'Do 6º ao 9º ano',
      curto: '6º–9º',
      color: '#bfa3f0',
      description: 'Misture todos os anos em uma progressão completa e adaptativa.',
      topics: ['6º ao 9º ano', 'Revisão adaptativa', 'Conteúdo misto', 'Dificuldade crescente']
    }
  };

  // Missão 3: depoimentos.
  D.testemunhas = [
    { id: 'owl', name: 'Orla', role: 'Vigia da noite', statement: 'I was sleeping at dawn, but I heard someone say, ‘I always visit the river before breakfast.’' },
    {
      id: 'rabbit',
      name: 'Rumi',
      role: 'Jardineira do rio',
      statement: 'I go to the river every morning. Today, I found the Moonseed there and carried it away from the rising water.'
    },
    { id: 'deer', name: 'Dara', role: 'Guardiã da trilha', statement: 'Rumi gave the Moonseed to me. It is safe inside the hollow tree.' }
  ];

  // Missão 5: acontecimentos na ordem certa.
  D.memorias = [
    { id: 'lights', text: 'First, the station lights flickered.', pt: 'Primeiro, as luzes da estação piscaram.' },
    { id: 'train', text: 'Then, an empty train arrived.', pt: 'Depois, um trem vazio chegou.' },
    { id: 'bell', text: 'While the doors were opening, a bell rang.', pt: 'Enquanto as portas se abriam, um sino tocou.' },
    { id: 'clock', text: 'Finally, the central clock stopped.', pt: 'Por fim, o relógio central parou.' }
  ];

  window.EB = window.EB || {};
  EB.dados = D;
})();
