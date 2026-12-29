(function () {
  'use strict';

  const crmgReference = 'Currículo Referência de Minas Gerais — Língua Inglesa, Ensino Fundamental — Anos Finais';

  // `words` são gravadas na pedra do cenário da missão: o aluno corre sobre o vocabulário do tópico.
  const years = {
    6: {
      id: 6,
      label: '6º ano',
      sector: 'Home Network',
      title: 'Rede Doméstica',
      subtitle: 'Um bairro que esqueceu o nome das próprias coisas.',
      colors: { primary: '#8fdcea', secondary: '#ffcf7a' },
      boss: 'The House Glitch',
      bncc: ['EF06LI02', 'EF06LI05', 'EF06LI06', 'EF06LI09', 'EF06LI11', 'EF06LI15', 'EF06LI17', 'EF06LI19', 'EF06LI22', 'EF06LI23'],
      topics: [
        { id: 'family', label: 'Family & Personal Information', pt: 'Família e informações pessoais', objective: 'Identificar relações familiares e trocar informações pessoais simples.', words: ['mother', 'father', 'sister', 'brother', 'cousin', 'aunt', 'uncle'] },
        { id: 'plurals', label: 'Plural Nouns', pt: 'Plural dos substantivos', objective: 'Reconhecer e produzir plurais regulares e irregulares.', words: ['books', 'boxes', 'cities', 'knives', 'children', 'mice', 'feet'] },
        { id: 'possession', label: 'Possession', pt: 'De quem é?', objective: 'Usar genitive case e possessive adjectives em descrições.', words: ['my', 'your', 'his', 'her', 'its', 'our', 'their'] },
        { id: 'house', label: 'House & Furniture', pt: 'Casa e móveis', objective: 'Nomear cômodos, móveis e objetos domésticos.', words: ['kitchen', 'bedroom', 'garden', 'sofa', 'stove', 'garage', 'mirror'] },
        { id: 'location', label: 'There is/are & Prepositions', pt: 'Onde está?', objective: 'Descrever existência e localização de objetos.', words: ['on', 'under', 'behind', 'between', 'near', 'next to', 'in'] },
        { id: 'routine', label: 'WH-questions & Simple Present', pt: 'Perguntas e rotina', objective: 'Perguntar e descrever rotinas, escola e comunidade.', words: ['who', 'what', 'when', 'where', 'why', 'which', 'how'] }
      ],
      missions: [
        { id: '6-family-signal', name: 'Family Signal', topic: 'family', intro: 'Rebuild the family archive before NULL-VERB erases every connection.', introPt: 'Reconstrua o arquivo da família antes que NULL-VERB apague todos os laços.' },
        { id: '6-plural-factory', name: 'The Plural Factory', topic: 'plurals', intro: 'Repair the machines that duplicate words without corrupting their endings.', introPt: 'Conserte as máquinas que multiplicam palavras sem estragar o final delas.' },
        { id: '6-whose-object', name: 'Whose Object Is It?', topic: 'possession', intro: 'Trace each object to its owner through a maze of broken apostrophes.', introPt: 'Descubra o dono de cada objeto em um labirinto de apóstrofos quebrados.' },
        { id: '6-house-scanner', name: 'House Scanner', topic: 'house', intro: 'Scan the rooms and recover the vocabulary hidden inside the city blocks.', introPt: 'Vasculhe os cômodos e recupere as palavras escondidas no bairro.' },
        { id: '6-where-core', name: 'Where Is the Core?', topic: 'location', intro: 'Use place signals to locate the missing Language Core.', introPt: 'Siga as pistas de lugar para achar o Language Core perdido.' },
        { id: '6-routine-protocol', name: 'Daily Routine Protocol', topic: 'routine', intro: 'Synchronize the daily routines and confront The House Glitch.', introPt: 'Acerte a rotina do bairro e enfrente The House Glitch.' }
      ]
    },
    7: {
      id: 7,
      label: '7º ano',
      sector: 'Opinion Circuit',
      title: 'Circuito de Opiniões',
      subtitle: 'Torres de transmissão onde só se ouve o próprio eco.',
      colors: { primary: '#c3adff', secondary: '#ff9fc0' },
      boss: 'The Echo Chamber',
      bncc: ['EF07LI01', 'EF07LI03', 'EF07LI06', 'EF07LI07', 'EF07LI11', 'EF07LI12', 'EF07LI13', 'EF07LI15', 'EF06LI19'],
      topics: [
        { id: 'questions', label: 'WH-questions', pt: 'Perguntas com WH-', objective: 'Pedir e localizar informações em interações curtas.', words: ['who', 'what', 'when', 'where', 'why', 'which', 'how many'] },
        { id: 'present-review', label: 'Simple Present Review', pt: 'Revisão do Simple Present', objective: 'Recompor estruturas afirmativas, negativas e interrogativas.', words: ['do', 'does', 'plays', 'goes', 'reads', 'studies', 'watches'] },
        { id: 'opinions', label: 'Opinions', pt: 'Opiniões', objective: 'Expressar, justificar, concordar e discordar com respeito.', words: ['agree', 'disagree', 'believe', 'think', 'reason', 'respect', 'point'] },
        { id: 'linkers', label: 'Linking Words', pt: 'Palavras de ligação', objective: 'Conectar ideias e organizar sequências de eventos.', words: ['because', 'but', 'so', 'and', 'then', 'before', 'after'] },
        { id: 'communication', label: 'Communication', pt: 'Comunicação', objective: 'Ler mensagens curtas e participar de trocas de informação e opinião.', words: ['listen', 'speak', 'ask', 'answer', 'repeat', 'explain', 'share'] }
      ],
      missions: [
        { id: '7-question-grid', name: 'Question Grid', topic: 'questions', intro: 'Open the interview gates by restoring complete questions.', introPt: 'Abra os portões da entrevista refazendo as perguntas.' },
        { id: '7-present-signal', name: 'Present Signal', topic: 'present-review', intro: 'Recompose the Simple Present signal before the network loses its rhythm.', introPt: 'Recomponha o sinal do Simple Present antes que a rede perca o ritmo.' },
        { id: '7-opinion-arena', name: 'Opinion Arena', topic: 'opinions', intro: 'Defend your ideas without turning disagreement into damage.', introPt: 'Defenda suas ideias sem transformar discordância em ataque.' },
        { id: '7-connector-highway', name: 'Connector Highway', topic: 'linkers', intro: 'Reconnect separated messages across the media district.', introPt: 'Religue as mensagens separadas no distrito das torres.' },
        { id: '7-communication-tower', name: 'The Communication Tower', topic: 'communication', intro: 'Climb the tower and silence The Echo Chamber.', introPt: 'Suba a torre e faça The Echo Chamber silenciar.' }
      ]
    },
    8: {
      id: 8,
      label: '8º ano',
      sector: 'Future Protocol',
      title: 'Protocolo do Futuro',
      subtitle: 'Um observatório que mede um tempo que ainda não chegou.',
      colors: { primary: '#9cc4ff', secondary: '#b4f0c0' },
      boss: 'Chrono-Null',
      bncc: ['EF08LI04', 'EF08LI09', 'EF08LI10', 'EF08LI11', 'EF08LI12', 'EF08LI14'],
      topics: [
        { id: 'will', label: 'Will', pt: 'Previsões com will', objective: 'Expressar previsões e decisões espontâneas.', words: ['will', 'maybe', 'tomorrow', 'soon', 'predict', 'decide', 'promise'] },
        { id: 'going-to', label: 'Be Going To', pt: 'Planos com going to', objective: 'Expressar planos, intenções e previsões com evidência.', words: ['going to', 'plan', 'intend', 'prepare', 'evidence', 'next week', 'tonight'] },
        { id: 'about-to', label: 'Be About To', pt: 'Prestes a acontecer', objective: 'Descrever eventos prestes a acontecer.', words: ['about to', 'now', 'seconds', 'ready', 'almost', 'begin', 'leave'] },
        { id: 'future-continuous', label: 'Future Continuous', pt: 'Em progresso no futuro', objective: 'Descrever ações em progresso em um momento futuro.', words: ['will be', 'waiting', 'working', 'traveling', 'learning', 'at noon', 'at 8 p.m.'] },
        { id: 'future-perfect', label: 'Future Perfect', pt: 'Concluído no futuro', objective: 'Descrever ações concluídas antes de um momento futuro.', words: ['will have', 'finished', 'built', 'learned', 'by friday', 'before', 'completed'] }
      ],
      missions: [
        { id: '8-prediction-zone', name: 'Prediction Zone', topic: 'will', intro: 'Read the unstable forecast and choose what will happen next.', introPt: 'Leia a previsão instável e escolha o que vai acontecer.' },
        { id: '8-planned-route', name: 'Planned Route', topic: 'going-to', intro: 'Lock the team plan into the correct timeline.', introPt: 'Fixe o plano da equipe na linha do tempo certa.' },
        { id: '8-about-collapse', name: 'About to Collapse', topic: 'about-to', intro: 'React to events seconds before they become irreversible.', introPt: 'Reaja aos eventos segundos antes de não haver mais volta.' },
        { id: '8-future-progress', name: 'Future in Progress', topic: 'future-continuous', intro: 'Cross a city that is still moving in tomorrow’s time.', introPt: 'Atravesse uma cidade que ainda se move no tempo de amanhã.' },
        { id: '8-completed-timeline', name: 'Completed Timeline', topic: 'future-perfect', intro: 'Finish the timeline before Chrono-Null rewrites the future.', introPt: 'Complete a linha do tempo antes que Chrono-Null reescreva o futuro.' }
      ]
    },
    9: {
      id: 9,
      label: '9º ano',
      sector: 'Conditional Reality',
      title: 'Realidade Condicional',
      subtitle: 'Ilhas partidas, cada uma presa a um “e se”.',
      colors: { primary: '#ffb27a', secondary: '#e3a5ff' },
      boss: 'The Paradox Engine',
      bncc: ['EF09LI10', 'EF09LI12', 'EF09LI14', 'EF09LI15', 'EF08LI13'],
      topics: [
        { id: 'first-conditional', label: 'First Conditional', pt: 'Condições possíveis', objective: 'Relacionar condições reais ou possíveis a resultados futuros.', words: ['if', 'will', 'possible', 'result', 'rains', 'study', 'choose'] },
        { id: 'condition-links', label: 'Cause & Effect', pt: 'Causa e consequência', objective: 'Construir cadeias de condição, consequência e conexão.', words: ['because', 'so', 'when', 'cause', 'effect', 'unless', 'then'] },
        { id: 'second-conditional', label: 'Second Conditional', pt: 'Situações imaginárias', objective: 'Expressar situações hipotéticas ou imaginárias.', words: ['would', 'if i were', 'could', 'imagine', 'dream', 'travel', 'learn'] },
        { id: 'prefixes', label: 'Prefixes', pt: 'Prefixos', objective: 'Alterar sentidos com prefixos negativos e formadores de palavras.', words: ['un-', 'in-', 'im-', 'il-', 'ir-', 'dis-', 're-', 'mis-'] },
        { id: 'word-formation', label: 'Meaning Reconstruction', pt: 'Sentido das palavras', objective: 'Inferir significado e aplicar regras de formação em contexto.', words: ['unclear', 'rewrite', 'preview', 'invalid', 'unexpected', 'overheat', 'mislead'] }
      ],
      missions: [
        { id: '9-possible-future', name: 'Possible Future', topic: 'first-conditional', intro: 'Predict real consequences before the simulation commits them.', introPt: 'Preveja as consequências reais antes que a simulação as confirme.' },
        { id: '9-if-happens', name: 'If This Happens', topic: 'condition-links', intro: 'Reconnect causes and effects across a fractured chamber.', introPt: 'Religue causas e efeitos em uma câmara partida.' },
        { id: '9-alternate-reality', name: 'Alternate Reality', topic: 'second-conditional', intro: 'Navigate choices that exist only in imagined worlds.', introPt: 'Percorra escolhas que só existem em mundos imaginados.' },
        { id: '9-prefix-lab', name: 'Prefix Laboratory', topic: 'prefixes', intro: 'Stabilize word meanings inside a corrupted formation lab.', introPt: 'Estabilize o sentido das palavras em um laboratório corrompido.' },
        { id: '9-meaning-reconstruction', name: 'Meaning Reconstruction', topic: 'word-formation', intro: 'Decode the final language pattern and stop The Paradox Engine.', introPt: 'Decifre o último padrão da língua e pare The Paradox Engine.' }
      ]
    }
  };

  window.LexiconCurriculum = {
    trimester: 2,
    schoolYear: 2026,
    crmgReference,
    years,
    getYear(year) { return years[Number(year)] || years[6]; },
    getTopic(year, topicId) { return this.getYear(year).topics.find(t => t.id === topicId) || this.getYear(year).topics[0]; },
    findTopic(topicId) { return Object.values(years).flatMap(y => y.topics).find(t => t.id === topicId) || null; }
  };
})();
