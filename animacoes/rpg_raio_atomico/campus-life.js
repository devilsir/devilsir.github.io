'use strict';

window.CAMPUS_LIFE = (() => {
  const stop = (x,y,activity) => ({x,y,activity});
  const shift = (after,stops,map) => ({after,stops,map});
  const line = (after,text) => ({after,text});

  const people = {
    prof_dalton:{
      stops:[stop(16,11,'Conferindo o terminal'),stop(16,13,'Anotando a leitura'),stop(19,12,'Revisando o caderno')],
      shifts:[shift('main_05',[stop(19,12,'Preparando a exposição'),stop(16,11,'Revendo os selos'),stop(16,13,'Escrevendo o relatório')])],
      lines:[
        line('main_01','O terminal reteve a última leitura antes do corte. Confira a ficha de sódio. Quero saber o que mudou entre as duas medições.'),
        line('main_05','O primeiro selo respondeu. A bancada está pronta para a exposição. Se os outros setores voltarem, podemos reconstruir a sequência do apagão.'),
        line('main_15','Já recebi o sinal da cúpula. Traga o relatório para fecharmos o registro desta noite.'),
        line('main_16','Agora posso mostrar a ficha do sódio ao lado da de Na⁺. Quero que a turma descubra por que as duas medidas são tão diferentes.')
      ]
    },
    lina:{
      stops:[stop(24,14,'Organizando as etiquetas'),stop(22,14,'Conferindo o inventário'),stop(23,16,'Limpando as cápsulas')],
      shifts:[shift('main_03',[stop(24,14,'Etiquetando amostras'),stop(25,15,'Revisando as fichas'),stop(23,15,'Conferindo a gaveta')])],
      lines:[
        line('main_02','Comece pela cápsula de carbono perto da bancada. As de hidrogênio e oxigênio ficaram no pátio.'),
        line('main_03','Separei as comparações do laboratório. A etiqueta velha da gaveta ainda está solta perto da bancada.'),
        line('side_12','Voltei a pôr a ficha de controle junto das cápsulas. Deixei a comparação do carbono pronta para a próxima turma.')
      ]
    },
    bento:{
      stops:[stop(14,18,'Separando as peças'),stop(15,18,'Contando os fusíveis'),stop(15,20,'Revendo a fiação')],
      shifts:[shift('main_04',[stop(31,21,'Medindo a tensão'),stop(34,21,'Conferindo o relé'),stop(33,18,'Inspecionando o corredor')])],
      lines:[
        line('main_03','O armário tem fusíveis. Posso pegar um para você. Só religue a rede depois de montar o circuito.'),
        line('main_04','A rede finalmente parou de oscilar. Vou ficar junto ao relé por um tempo. Se achar meu cartão no Arquivo Sul, pode me procurar aqui.')
      ]
    },
    ines:{
      stops:[stop(24,26,'Vigiando a escadaria'),stop(27,27,'Rondando o pátio'),stop(23,30,'Conferindo a fonte')],
      shifts:[shift('main_06',[stop(30,30,'Indicando o jardim'),stop(26,29,'Rondando as placas'),stop(24,26,'Vigiando a escadaria')])],
      lines:[
        line('main_04','A luz do corredor voltou. Se quiser visitar o Arquivo Sul, siga pela alameda abaixo da fonte.'),
        line('main_06','A passagem para o jardim está aberta. A Rosa costuma ficar entre o balcão de vasos e a caixa de sementes.'),
        line('main_16','A turma vai acordar com o pátio iluminado. Vou deixar a entrada livre para a exposição.')
      ]
    },
    icaro:{
      stops:[stop(49,14,'Conferindo as etiquetas'),stop(51,14,'Observando os condutores'),stop(49,18,'Verificando o portão')],
      shifts:[shift('main_07',[stop(13,8,'Comparando as cápsulas'),stop(11,9,'Separando os berços'),stop(13,10,'Anotando a calibração')],'greenhouse')],
      lines:[
        line('main_06','O portão abre quando os condutores somam +1. A oficina fica dentro da estufa com o telhado comprido.'),
        line('main_07','Mudei a caixa de sódio para a Estufa de Íons. Vou separar as cápsulas neutras das ionizadas antes da exposição.')
      ]
    },
    rosa:{
      stops:[stop(11,7,'Observando as borboletas'),stop(8,7,'Conferindo os vasos'),stop(8,10,'Separando as sementes')],
      lines:[
        line('main_06','As etiquetas da caixa me lembram o que floresce na primavera. O mostruário de sementes da outra estufa também precisa de uma ordem.'),
        line('side_14','Já consigo planejar os vasos do ano inteiro. Se olhar com calma, as borboletas voltam às mesmas flores.')
      ]
    },
    caio:{
      stops:[stop(15,8,'Lendo o nível da água'),stop(17,8,'Conferindo os lacres'),stop(13,11,'Separando os frascos')],
      lines:[
        line('main_07','A bancada de Ícaro voltou a funcionar. Vou manter os frascos da irrigação separados das cápsulas do experimento.')
      ]
    },
    maya:{
      stops:[stop(11,7,'Comparando as fichas'),stop(10,8,'Analisando as amostras'),stop(10,10,'Conferindo o rádio')],
      shifts:[shift('main_09',[stop(10,10,'Buscando frequência'),stop(12,8,'Revisando o diário'),stop(10,7,'Preparando a bateria')])],
      lines:[
        line('main_08','As duas leituras agora se encaixam. Ao sair, ligue os sinalizadores da camada interna à externa.'),
        line('main_09','A bateria já está carregada. O rádio ainda capta uma frequência antiga. A ficha que deixei perto da janela pode ajudar.'),
        line('side_15','Ouvi o Bento chamar de volta. Ele achou que o rádio só servia de peso para papel!')
      ]
    },
    noa:{
      stops:[stop(11,6,'Revisando as cordas'),stop(9,7,'Anotando o nível da água'),stop(11,8,'Limpando a boia')],
      lines:[
        line('main_10','A passarela voltou a acender. Quero comparar o nível da água com o registro antigo do abrigo.'),
        line('main_11','A eclusa abriu e a maré não subiu. Dá para ouvir as rãs pelas janelas do lado leste.'),
        line('side_16','Reescrevi os horários da balsa com a mesma escala da régua. Agora consigo comparar as anotações sem fazer contas de cabeça.')
      ]
    },
    bia:{
      stops:[stop(111,59,'Escutando a crista'),stop(112,60,'Contando as aves'),stop(110,61,'Anotando a rota')],
      lines:[
        line('main_12','Os repetidores voltaram a piscar. As aves sempre reaparecem depois que o sol começa a subir atrás da cúpula.')
      ]
    },
    celia:{
      stops:[stop(23,51,'Catalogando os mapas'),stop(22,54,'Arrumando as fichas'),stop(24,56,'Conferindo a estante')],
      shifts:[shift('main_12',[stop(24,56,'Guardando o mapa da crista'),stop(23,53,'Restaurando a lombada'),stop(22,51,'Lendo as anotações antigas')])],
      lines:[
        line('main_02','O mapa mais antigo tem marcas nas lombadas. Experimente olhar a carta de conservação antes de mexer na estante.'),
        line('main_12','Quando você religou a crista, voltei a pensar em quem fez o primeiro mapa. O Arquivo deve ter guardado a assinatura.'),
        line('side_13','Achei o nome dela no original. Amanhã vou colocar a assinatura ao lado dos repetidores para que ninguém esqueça da cartógrafa.')
      ]
    },
    dra_nobre:{
      stops:[stop(12,12,'Ajustando a luneta'),stop(12,14,'Conferindo a cúpula'),stop(13,13,'Revendo as medições')],
      shifts:[shift('main_15',[stop(18,15,'Registrando a calibração'),stop(17,13,'Conferindo a referência'),stop(16,11,'Acompanhando o núcleo')])],
      lines:[
        line('main_13','Recebi as seis leituras. Antes de ligar o núcleo, vamos testar uma referência neutra e conferir as válvulas.'),
        line('main_15','A cúpula está segura. O Tomás pode levar você de bonde até o laboratório. Já estou anotando os resultados da última comparação.')
      ]
    },
    tomas:{
      stops:[stop(134,37,'Verificando o bonde'),stop(135,38,'Olhando a sinalização'),stop(133,39,'Marcando a plataforma')],
      lines:[
        line('main_14','A cúpula abriu. Se encontrar a carta de orientação no observatório, posso refazer a placa da linha antes da primeira viagem.'),
        line('main_15','A energia chegou à plataforma. Embarque quando quiser. O bonde deixa você perto da bancada do Dalton.'),
        line('side_17','Alinhei a placa com os pontos da carta. Agora até quem chega pela primeira vez sabe onde nasce o sol.')
      ]
    }
  };

  const rooms = [
    {
      id:'calibration',map:'lab',clue:{at:[21,15],art:'indexCard',title:'Etiqueta de calibração',
        text:'Na etiqueta, Lina desenhou três cápsulas em ordem crescente de elétrons. Hidrogênio tem 1, carbono tem 6 e oxigênio tem 8.'},
      secret:{at:[11,18],art:'lockBox',label:'Examinar a gaveta da bancada',title:'A ficha de controle de Lina',
        text:'A ficha compara H, C e O com o mesmo critério. Lina anotou uma pergunta para a turma: por que o raio tende a diminuir de C para O, se os dois têm duas camadas ocupadas?',
        prompt:'A gaveta pede três átomos neutros do menor para o maior número de elétrons.',
        options:['O','H','C'],answer:['H','C','O']}
    },
    {
      id:'cartographer',map:'archive',clue:{at:[17,51],art:'indexCard',title:'Carta de conservação',
        text:'A arquivista limpava a estante da base para o alto. Nas três lombadas marcadas, a mais baixa é de cobre, a do meio tem uma folha e a de cima tem uma estrela.'},
      secret:{at:[30,52],art:'starDrawer',label:'Tocar as lombadas marcadas',title:'Assinatura da primeira cartógrafa',
        text:'Um fundo falso protege a planta original da crista, assinada por Alzira. Célia copiou as setas dela para as placas do campus.',
        prompt:'Pressione as lombadas da base para o alto.',
        options:['Estrela','Folha','Cobre'],answer:['Cobre','Folha','Estrela']}
    },
    {
      id:'seasons',map:'nursery',clue:{at:[13,7],art:'indexCard',title:'Calendário de Rosa',
        text:'Rosa guardou os grãos na ordem em que vai plantar: outono, inverno e primavera. A caixa tem um fecho para cada estação.'},
      secret:{at:[14,5],art:'seedDrawer',label:'Experimentar os fechos da caixa',title:'Sementes de três estações',
        text:'Há sementes suficientes para manter flores em meses diferentes. Rosa deixou um pequeno envelope marcado para a estufa.',
        prompt:'Abra os três fechos na ordem do calendário de plantio.',
        options:['Primavera','Outono','Inverno'],answer:['Outono','Inverno','Primavera']}
    },
    {
      id:'irrigation',map:'greenhouse',clue:{at:[5,8],art:'indexCard',title:'Folha de manutenção do gotejador',
        text:'Para abrir o mostruário, parta do reservatório, passe pelo filtro e termine no gotejador. Caio desenhou uma seta entre cada peça.'},
      secret:{at:[16,13],art:'waterTray',label:'Examinar o mostruário de irrigação',title:'Mostruário de rega',
        text:'A bandeja ilustrada mostra quanta água chega a cada vaso. Guardei o desenho no caderno para mostrar a Rosa.',
        prompt:'Reproduza o percurso da água pelo mostruário.',
        options:['Filtro','Gotejador','Reservatório'],answer:['Reservatório','Filtro','Gotejador']}
    },
    {
      id:'frequency',map:'field',clue:{at:[5,9],art:'indexCard',title:'Ficha de frequências',
        text:'Ao lado da lista de canais, Maya escreveu: “O sódio neutro é a chave. Use os números de elétrons por camada, da mais interna para a mais externa.” A ficha do sódio traz 2–8–1.'},
      secret:{at:[16,10],art:'radioDial',label:'Girar o seletor antigo do rádio',title:'Uma voz no rádio',
        text:'“Posto da Blindagem, na escuta? Aqui é Bento.” A voz volta por alguns segundos. Maya vai querer saber que o canal ainda funciona.',
        prompt:'Digite o canal de três posições encontrado na ficha.',
        options:['1','8','2','3'],answer:['2','8','1'],heard:'radio'}
    },
    {
      id:'tide',map:'boathouse',clue:{at:[6,6],art:'tideBoard',title:'Régua da balsa',
        text:'A régua tem três marcas de baixo para cima: juncos, amarra e lanterna. A anotação diz para seguir do nível mais baixo ao mais alto.'},
      secret:{at:[15,7],art:'lockBox',label:'Examinar a gaveta do barqueiro',title:'Registros do nível da água',
        text:'Os três papéis usam a mesma régua. Agora Noa pode comparar o nível registrado antes do apagão com o de agora.',
        prompt:'Toque as marcas no sentido de subida da água.',
        options:['Lanterna','Juncos','Amarra'],answer:['Juncos','Amarra','Lanterna']}
    },
    {
      id:'horizon',map:'dome',clue:{at:[25,13],art:'tideBoard',title:'Nota sobre a carta de orientação',
        text:'Tomás anotou o trajeto que a carta representa: primeiro o nascente, depois o meio do céu, por último o poente.'},
      secret:{at:[7,10],art:'starDrawer',label:'Examinar o arquivo de cartas celestes',title:'A carta do horizonte',
        text:'A carta mostra o amanhecer sobre a ferrovia do campus. Tomás pode usá-la para orientar os visitantes que chegam de bonde.',
        prompt:'Alinhe a carta na sequência anotada por Tomás.',
        options:['Poente','Nascente','Meio do céu'],answer:['Nascente','Meio do céu','Poente']}
    }
  ];

  const errand = (id,title,giver,after,description,ids,task,returnText,completion,rp) => ({
    id:'side_'+id,type:'side',title,giver,prereq:[after],description,completion,
    stages:[{text:task,req:{type:'set',set:'interiorSecrets',ids}}, {text:returnText,req:{type:'turnin',npc:giver}}],
    rewards:{rp}
  });
  const missions = [
    errand('12','Uma ficha fora da caixa','lina','main_03','Lina precisa da ficha de comparação que guardou na gaveta de calibração.',
      ['calibration'],'Use a etiqueta para abrir a gaveta do laboratório.','Mostre a ficha a Lina.',
      'Lina encaixa a ficha no expositor. Agora os visitantes poderão comparar as três cápsulas lado a lado.',45),
    errand('13','O nome na lombada','celia','main_02','Dona Célia quer recuperar a assinatura do primeiro mapa, guardada no fundo da estante.',
      ['cartographer'],'Use a carta de conservação para destravar a estante do Arquivo Sul.','Leve a assinatura a Dona Célia.',
      'Dona Célia encontra a assinatura de Alzira e a copia para o quadro de entrada do Arquivo.',50),
    errand('14','Um jardim para o ano inteiro','rosa','main_06','Rosa precisa do calendário de sementes do viveiro e do desenho de rega guardado na Estufa de Íons.',
      ['seasons','irrigation'],'Abra a caixa do viveiro e monte o circuito de rega na Estufa de Íons.','Mostre as duas descobertas a Rosa.',
      'Rosa combina o calendário com o desenho de rega e separa um vaso para cada estação.',60),
    errand('15','O canal esquecido','maya','main_09','Depois de sincronizar os sinalizadores, ajude Maya a recuperar a frequência que usou no primeiro teste do posto.',
      ['frequency'],'Descubra o canal anotado na ficha e sintonize o rádio do posto.','Conte a Maya de quem era a voz no rádio.',
      'Maya responde ao chamado de Bento e registra a frequência no caderno do posto.',45),
    errand('16','A régua da balsa','noa','main_10','Noa quer comparar os registros de água, mas a gaveta com as fichas ficou travada.',
      ['tide'],'Consulte a régua e destrave a gaveta do Abrigo da Balsa.','Entregue a leitura a Noa.',
      'Noa põe os registros em ordem e prepara uma nova escala junto à janela da balsa.',50),
    errand('17','A primeira viagem','tomas','main_14','Tomás precisa de uma carta celeste da cúpula para refazer a orientação da plataforma.',
      ['horizon'],'Abra o arquivo de cartas na Câmara do Observatório.','Leve a carta da cúpula a Tomás, na plataforma do bonde.',
      'Tomás prende a carta ao quadro da plataforma e ajusta a seta para o nascente.',55)
  ];

  return {people,rooms,missions};
})();
