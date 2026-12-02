// =============================================================================
// game/jerry/data.js — Jerry (Entidade 7) e os Seguidores: números e falas.
// Jerry é uma pequena arara-azul com inteligência humana, fala e no-clip.
// Quem TOCA nele sem domá-lo antes sofre lavagem cerebral irreversível e vira
// Seguidor (facção 'jerry' em game/factions/data.js). Domar: sementes de
// girassol (sempre aceita) ou Água de Amêndoas (quase sempre).
// =============================================================================

export const JERRY = {
  /** Níveis onde fica a Sala do Jerry (Nível 1 e Nível 2). A seção de entrada sempre tem a sala. */
  homes: ['warehouse', 'pipes'],
  /** Outras seções dos níveis-casa: capela menor (seguidores, às vezes o próprio Jerry). */
  chapelHome: 0.22,
  /** Qualquer outro nível perigoso: Jerry aparece de no-clip (com 1–2 seguidores). */
  noclipVisit: 0.05,
  /** Jerry visita alguém para "converter" a cada N s (sorteado). */
  visitEvery: [28, 50],
  /** Raio (m) em volta do poleiro onde ele procura gente para tocar. */
  visitRange: 14,
  /** Encarar Jerry de perto por este tempo (s) faz ele vir pousar em VOCÊ. */
  stareLimit: 4.5,
  stareRange: 7,
  flySpeed: 3.4,
  /** Tempo (s) pousado no ombro de alguém até a conversão. */
  shoulderTime: 2.2,
  /** Chance de aceitar Água de Amêndoas (sementes: 100%). */
  almondAccept: 0.8,
  color: '#3f8cff',
};

export const LINES = {
  untamed: [
    'Olá, amigo. Jerry é tudo.',
    'Toque em Jerry. Só um toque. Jerry é macio.',
    'Jerry vê você. Jerry conhece você.',
    'Por que tem medo? Jerry é bom. Todos saúdam Jerry.',
    'Você está perdido. Jerry sabe o caminho. Chegue mais perto.',
  ],
  tamed: ['Amigo! Amigo de Jerry!', 'Jerry gosta de você. Semente?', 'Jerry voa com você. Jerry protege.', 'Os outros saúdam Jerry. Você não precisa. Você é amigo.'],
  stareWarn: ['Você olha Jerry. Jerry gosta.', 'Jerry vai até você, amigo.'],
  stareGo: ['JERRY QUER TOQUE!', 'Fique parado. Jerry chega.'],
  visit: ['Olá, irmão. Toque em Jerry.', 'Jerry tem um presente para você.'],
  convert: ['Todos… saúdam… Jerry.', 'TODOS SAÚDAM JERRY!', 'Jerry é tudo. Jerry é TUDO.', 'Eu vejo agora. Eu vejo Jerry.'],
  friendSees: ['Olha que arara linda… vem cá, lindinha.', 'Ei, um passarinho! Será que ele é manso?', 'Ele tá falando? Ele tá FALANDO comigo.'],
  shooed: 'Você puxa {name} para longe. Jerry grasna, ofendido, e volta para o poleiro.',
  insulted: 'JERRY OUVIU. JERRY NÃO ESQUECE.',
  refusedWater: 'Jerry derruba a água com o bico.',
};

/** Falas do próprio Jerry nas conversas (tudo que está entre aspas). Todas têm voz (sounds/voices/jerry/). */
export const SPEECH = {
  seeds: 'Amigo! Você é amigo de Jerry. Jerry não toca em amigo.',
  almond: 'Doce. Jerry gosta. Você é amigo.',
  refused: 'Jerry quer SEMENTE.',
  fear: 'Medo? Jerry entende. Jerry espera.',
  vain: 'Chega, amigo. Jerry é vaidoso.',
  stay: 'Jerry espera. Jerry sempre espera amigo.',
  come: 'Jerry voa com amigo! Jerry conhece TODOS os caminhos.',
  noclip: 'Segura firme. Não olha para as paredes.',
  bless: 'IRMÃOS! Este é amigo de Jerry. Quem tocar em amigo de Jerry, Jerry esquece.',
  giveBack: 'Devolver? Jerry não pega. Jerry MOSTRA. Ninguém quer voltar a não ver.',
  wait: 'Jerry espera. Jerry sempre espera.',
};

/** Falas dos Seguidores de Jerry (voz de seguidor/seguidora). As saudações ficam em factions/data.js. */
export const FOLLOWER = {
  tamedGreet: 'Amigo de Jerry! Irmão! Todos saúdam Jerry!',
  hostile: 'Você vai conhecer Jerry. Querendo ou não.',
  who: 'Jerry é tudo. Jerry era um pássaro, depois Jerry era mais. Jerry atravessa as paredes. Jerry me mostrou.',
  hail: 'IRMÃO! Eu sabia. Eu senti.',
  where: 'Jerry está em todo lugar. Mas a Sala do Jerry fica no Nível 1. E no Nível 2. Siga as penas.',
  deprogram: 'Tirar? Eu nunca estive tão bem.',
  pardon: 'Ah… você é amigo de Jerry. Perdão, irmão. Todos saúdam Jerry.',
  chase: ['Venha conhecer Jerry!', 'Não corra, irmão. Jerry te ama.', 'PEGUEM! Jerry quer esse!'],
};

/** Um amigo do grupo que toca em Jerry (voz do próprio amigo, como na introdução). */
export const COMPANION_CONVERT = 'Gente… é só um passarinho… Todos… TODOS SAÚDAM JERRY!';

/** O que outros grupos contam sobre Jerry ("Já ouviu falar de Jerry?"). */
export const RUMORS = {
  meg: 'Entidade 7. Pássaro azul, fala, atravessa níveis. Se encostar nele, já era: vira fanático. Protocolo: sementes de girassol ANTES de qualquer contato. Sem sementes, recua sem falar nada.',
  bntg: 'Aquela arara? Péssima para os negócios: os fanáticos dela não pagam nada. Mas compram semente de girassol que é uma beleza.',
  errantes: 'Vimos a Sala do Jerry no Nível 1. Um poleiro, velas azuis e gente cantando. Passamos longe. Se ele te olhar, não olha de volta.',
  culto: 'Uma falsa deusa de penas. O zumbido é o único deus. Mas… não toque nela. Ninguém que tocou voltou a ser quem era.',
  saqueadores: 'Os de pena azul pegaram o Rato. Arrastaram até a ave. Agora ele distribui panfleto. Panfleto, mano.',
  independentes: 'Ouvi dizer que se você der sementes de girassol pra arara azul, ela vira sua amiga. E que nunca, NUNCA, se deve falar mal dela.',
};
