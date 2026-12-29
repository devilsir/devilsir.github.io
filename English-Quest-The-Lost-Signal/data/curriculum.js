/* Os quatro distritos do jogo. As cores de cada um ficam em css/styles.css ([data-hora]). */
(function(){
  window.EQ = window.EQ || {};
  EQ.CURRICULUM = {
    grades:{
      6:{name:'Home Base',place:'A casa',hour:'Entardecer',guide:'Lia',art:'casa',
        description:'Uma casa inteira se apagou. Acenda um cômodo por vez e descubra de quem é a voz de Echo.',
        topics:['Family members','Possessive adjectives','There is / There are','Prepositions','Simple Present','Daily routines']},
      7:{name:'Social District',place:'A praça',hour:'Hora azul',guide:'Kai',art:'bairro',
        description:'Ninguém conversa mais nesta praça. Faça perguntas, ligue ideias e discorde com respeito.',
        topics:['WH-questions','Linking words','Opinions','Agreement and disagreement']},
      8:{name:'Future Lab',place:'O laboratório',hour:'Meia-noite',guide:'Nova',art:'lab',
        description:'Uma tempestade vai chegar à torre. Arrume a agenda do futuro antes que o sinal pare.',
        topics:['Will','Going to','Present Continuous for future','Future Continuous','Future Perfect']},
      9:{name:'Logic Core',place:'O núcleo',hour:'Antes do amanhecer',guide:'Professor Pixel',art:'nucleo',
        description:'Consequências, hipóteses e um sinal falso. A última escolha da noite é sua.',
        topics:['First Conditional','Second Conditional','Fact and opinion','Prefixes']}
    },
    characters:{
      'Echo':{art:'echo',role:'A voz que se perdeu'},
      'Lia':{art:'lia',role:'Investiga cada pista'},
      'Kai':{art:'kai',role:'Puxa conversa com todo mundo'},
      'Nova':{art:'nova',role:'Cuida do laboratório'},
      'Professor Pixel':{art:'pixel',role:'Guarda o núcleo'},
      'Glitch':{art:'glitch',role:'Bagunça tudo o que encontra'}
    },
    teams:[['Fire','#ff8a6b'],['Water','#6fbcff'],['Earth','#86d49a'],['Air','#cdb6ff']]
  };
})();
