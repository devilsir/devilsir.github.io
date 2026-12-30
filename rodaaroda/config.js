window.SILVIO_CONFIG = {
  // Versões do apresentador. Os arquivos leves saem dos originais (textura 2048 e só as animações usadas).
  characters: [
    { id: 'silvio_bursto_animado', label: 'Busto', path: './assets/model/silvio-busto.glb' },
    { id: 'silvio_corpo_animado', label: 'Corpo inteiro', path: './assets/model/silvio-corpo.glb' },
    { id: 'silvio_corpo_animado_2', label: 'Corpo inteiro, versão 2', path: './assets/model/silvio-corpo-2.glb' }
  ],

  finalAudio: './assets/audio/parabens-final.aac',

  // Falas por acontecimento. "chance" é a probabilidade de ele falar naquele momento (1 = sempre).
  // Jogo didático: só entram aqui falas sem palavrão nem duplo sentido. Fora desta lista, nada toca.
  voices: {
    acerto: { chance: 0.4, files: ['e-ta-bom.mp3', 'e-mesmo-e-verdade-silvio-santos.mp3', 'e-isso-ai.mp3'] },
    erro: { chance: 0.75, files: ['silvio_santos_diz_que_pena_1_.mp3', 'silvio-santos-nao-naaaaao.mp3', 'nao-consegue-ne-moises-meme_04Iqgj4.mp3', 'como_ZQTTFwJ.mp3', 'errar-faz-parte.mp3'] },
    passa: { chance: 0.8, files: ['silvio-santos-que-eu-faco.mp3', 'silvio-santos-sera-que-e-bom.mp3'] },
    perdeTudo: { chance: 1, files: ['silvio-santos-nao-naaaaao.mp3', 'silvio_santos_diz_que_pena_1_.mp3'] },
    tempo: { chance: 1, files: ['silvio-santos-o-seu-tempo-acabou.mp3'] },
    toque: { chance: 1, files: ['quem-sabe-responde.mp3', 'olha-a-roda.mp3', 'palmas-para-quem-estuda.mp3', 'esta-valendo.mp3', 'e-ta-bom.mp3', 'nao-consegue-ne-moises-meme_04Iqgj4.mp3', 'silvio-santos-sera-que-e-bom.mp3', 'silvio-santos-que-eu-faco.mp3', 'e-mesmo-e-verdade-silvio-santos.mp3', 'tmp9ynyqwxm.mp3', 'como_ZQTTFwJ.mp3'] }
  },

  defaultRules: {
    solveBonus: 1000,
    wrongSolvePenalty: 200,
    hintPenalties: [150, 250, 400],
    difficultyMultipliers: { easy: 1, medium: 1.15, hard: 1.35 },
    difficultyBonusEnabled: false,
    comboEnabled: false,
    comboStep: 0.1,
    maxComboMultiplier: 1.5,
    bankruptBehavior: 'match',
    wrongSolveLosesTurn: true
  },

  defaultPuzzles: [
    { category: 'NATUREZA', phrase: 'CACHOEIRA GELADA' },
    { category: 'NATUREZA', phrase: 'TRILHA NA MATA' },
    { category: 'NATUREZA', phrase: 'PRAIA AO AMANHECER' },
    { category: 'NATUREZA', phrase: 'JARDIM FLORIDO' },
    { category: 'NATUREZA', phrase: 'CHUVA DE VERAO' },
    { category: 'COTIDIANO', phrase: 'MERCADO DO BAIRRO' },
    { category: 'COTIDIANO', phrase: 'CAFE DA MANHA' },
    { category: 'COTIDIANO', phrase: 'PONTO DE ONIBUS' },
    { category: 'COTIDIANO', phrase: 'ROUPA NO VARAL' },
    { category: 'COTIDIANO', phrase: 'ALMOCO EM FAMILIA' },
    { category: 'CASA', phrase: 'SOFA DA SALA' },
    { category: 'CASA', phrase: 'QUARTO ARRUMADO' },
    { category: 'CASA', phrase: 'CHEIRO DE BOLO' },
    { category: 'CASA', phrase: 'MESA DA COZINHA' },
    { category: 'CASA', phrase: 'JANELA ABERTA' },
    { category: 'LAZER', phrase: 'PASSEIO NO PARQUE' },
    { category: 'LAZER', phrase: 'FILME NO DOMINGO' },
    { category: 'LAZER', phrase: 'PIQUENIQUE NO GRAMADO' },
    { category: 'LAZER', phrase: 'BICICLETA NA CICLOVIA' },
    { category: 'LAZER', phrase: 'FOTO DO POR DO SOL' }
  ],

  sampleQuestions: [
    {
      id: 'sample_cinema_jurassic_park',
      theme: 'CINEMA',
      question: 'Qual filme mostra um parque habitado por dinossauros clonados?',
      answer: 'JURASSIC PARK',
      hints: ['Foi lançado nos anos 1990.', 'Foi dirigido por Steven Spielberg.', 'O parque foi construído em uma ilha fictícia.'],
      difficulty: 'medium',
      tags: ['filmes', 'dinossauros']
    },
    {
      id: 'sample_musica_garota_ipanema',
      theme: 'MÚSICA',
      question: 'Qual canção brasileira começa descrevendo uma garota que passa cheia de graça?',
      answer: 'GAROTA DE IPANEMA',
      hints: ['É um clássico da bossa nova.', 'Tom Jobim e Vinicius de Moraes estão ligados à composição.', 'O título menciona um bairro do Rio de Janeiro.'],
      difficulty: 'easy',
      tags: ['brasil', 'bossa nova']
    },
    {
      id: 'sample_ciencia_planeta_vermelho',
      theme: 'CIÊNCIA',
      question: 'Qual planeta é conhecido como Planeta Vermelho?',
      answer: 'MARTE',
      hints: ['É um planeta rochoso.', 'Fica depois da Terra na ordem a partir do Sol.', 'Tem duas pequenas luas, Fobos e Deimos.'],
      difficulty: 'easy',
      tags: ['espaço', 'astronomia']
    },
    {
      id: 'sample_brasil_pao_queijo',
      theme: 'BRASIL',
      question: 'Qual quitute mineiro é feito tradicionalmente com polvilho e queijo?',
      answer: 'PÃO DE QUEIJO',
      hints: ['É muito comum no café da manhã.', 'É fortemente associado a Minas Gerais.', 'Costuma ser assado em pequenas porções arredondadas.'],
      difficulty: 'easy',
      tags: ['comida', 'minas gerais']
    }
  ],
  // A ordem das casas é usada também no jogo online: mudou aqui, muda para todos.
  wheelSegments: [
    { label: '100', value: 100, color: '#b5152f' },
    { label: '500', value: 500, color: '#e59a16' },
    { label: '200', value: 200, color: '#0d8259' },
    { label: '800', value: 800, color: '#6a2db3' },
    { label: '300', value: 300, color: '#d64b25' },
    { label: 'PASSA', type: 'loseTurn', color: '#efe7d3' },
    { label: '400', value: 400, color: '#1c4ad0' },
    { label: '1000', value: 1000, color: '#f4c13d' },
    { label: '600', value: 600, color: '#b5152f' },
    { label: 'PERDE TUDO', type: 'bankrupt', color: '#14131c' },
    { label: '250', value: 250, color: '#0b8496' },
    { label: '700', value: 700, color: '#6a2db3' },
    { label: '150', value: 150, color: '#d64b25' },
    { label: '900', value: 900, color: '#b91a6d' },
    { label: '350', value: 350, color: '#e59a16' },
    { label: 'PASSA', type: 'loseTurn', color: '#efe7d3' },
    { label: '450', value: 450, color: '#1c4ad0' },
    { label: '750', value: 750, color: '#0d8259' }
  ]
};