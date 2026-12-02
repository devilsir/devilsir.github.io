
'use strict';

window.CAMPUS_SCENES = (() => {
  const actor = (id,x,y,dir='down') => ({id,at:[x,y],dir});
  const act = (id,kind,target,item,delay) => ({id,kind,target,item,delay});
  const beat = (speaker,text,focus=speaker,extra={}) => ({speaker,text,focus,...extra});
  const scene = (id,after,map,title,score,cast,frames,queued=false) => ({id,after,map,title,score,cast,frames,queued});
  return [
    scene('blackout',null,'lab','A noite do apagão','blackout',[
      actor('prof_dalton',16,11,'right'),actor('bento',19,11,'left'),actor('lina',21,13,'up')
    ],[
      beat('bento','Dalton, cortei a energia antes que os sensores queimassem. O terminal mostrou todas as amostras encolhendo de uma vez.','lab_terminal',{place:'Laboratório Central · 23h47',actions:[act('bento','point','lab_terminal')]}),
      beat('prof_dalton','Deixe as cápsulas onde estão. Quero ver as fichas antes de religar qualquer bancada.','prof_dalton',
        {moves:[actor('bento',18,11,'left')],zoom:1.38,actions:[act('prof_dalton','inspect','lina','notes'),act('bento','react','prof_dalton')]}),
      beat('ines','{nome}, o professor está esperando lá dentro. Vai com cuidado. A luz da entrada é a única que sobrou.','entry_lab',
        {map:'exterior',cast:[actor('player',20,25,'up'),actor('ines',22,26,'left')],actions:[act('ines','point','entry_lab')],
          task:'Mova-se com WASD ou com as setas. Use E junto à porta do laboratório.'})
    ]),
    scene('terminal_read','main_02','lab','As duas fichas','laboratory',[
      actor('prof_dalton',16,11,'right'),actor('lina',20,11,'up'),actor('player',18,12,'up')
    ],[
      beat('prof_dalton','As duas leituras vieram da mesma bancada. Na primeira, o sódio tinha onze elétrons. Na segunda, tinha dez. A etiqueta continuou igual.','lab_terminal',{actions:[act('prof_dalton','point','lab_terminal'),act('lina','inspect','lab_terminal','notes',.35)]}),
      beat('lina','Vamos conferir o aparelho com cápsulas conhecidas. O carbono ficou aqui. O hidrogênio e o oxigênio estão no pátio.','lina',
        {moves:[actor('lina',20,12,'left')],actions:[act('player','react','lina')],task:'Recolha H, C e O e leve as três amostras à bancada de Lina.'})
    ],true),
    scene('sample_check','main_03','lab','O scanner sai da gaveta','laboratory',[
      actor('lina',31,21,'right'),actor('bento',34,21,'left'),actor('player',31,22,'up')
    ],[
      beat('lina','A bancada reconheceu as três cápsulas. Leve o scanner, {nome}. Perto de uma amostra ele mostra o que a etiqueta sozinha não conta.','station_analyzer',
        {actions:[act('lina','offer','player','scanner'),act('player','react','lina',undefined,.55)]}),
      beat('bento','Aqui o relé ainda está mudo. Eu separo o fusível e o fio. Você confere o caminho do pulso antes de ligar o sensor.','bento',
        {moves:[actor('bento',33,21,'left')],actions:[act('bento','point','power_relay')],task:'Pegue as peças no armário ou com Bento e examine o relé.'})
    ],true),
    scene('relay_live','main_04','lab','O pulso volta ao laboratório','laboratory',[
      actor('bento',35,21,'up'),actor('lina',32,21,'up'),actor('player',33,22,'up')
    ],[
      beat('bento','Um pulso no relé, dois sensores respondendo. Agora posso abrir a sala de pesquisa.','power_relay',
        {moves:[actor('bento',34,21,'up')],actions:[act('bento','operate','power_relay'),act('lina','react','bento',undefined,.7)]}),
      beat('lina','A bancada voltou a ler as amostras. Falta conferir se a régua funciona numa linha e numa coluna da tabela.','lina',
        {actions:[act('lina','inspect','station_analyzer','notes')],task:'Reconstrua as trilhas do raio atômico no primeiro santuário.'})
    ],true),
    scene('garden','main_05','exterior','Um chamado do jardim','garden',[
      actor('icaro',43,21,'left')
    ],[
      beat('icaro','Se alguém estiver ouvindo, cheguei ao portão oeste. O leitor ainda responde. Os condutores, nem todos.','garden_gate_panel',{radio:true,actions:[act('icaro','inspect','garden_gate_panel','radio')]}),
      beat('icaro','Traga o cartão de Dalton até este painel. Eu fico perto da oficina para testar as cápsulas com você.','icaro',
        {moves:[actor('icaro',43,22,'left')],actions:[act('icaro','point','garden_gate_panel')],task:'Use o cartão no painel a leste do laboratório.'})
    ]),
    scene('forest','main_07','greenhouse','O mesmo sódio, duas leituras','forest',[
      actor('icaro',13,8,'left'),actor('caio',15,8,'left'),actor('player',11,8,'right')
    ],[
      beat('icaro','As cápsulas são do mesmo elemento. Na segunda, só saiu um elétron. O raio mudou, mas o painel guardou tudo na ficha do átomo neutro.','ion_bench',
        {actions:[act('icaro','inspect','ion_bench','sample'),act('caio','point','ion_bench',undefined,.25)]}),
      beat('maya','Foi por isso que pedi a Bento para cortar a energia. As duas fichas estão aqui no posto. Se vocês trouxerem o scanner, podemos descobrir onde o aparelho confundiu as leituras.','maya',
        {map:'field',cast:[actor('maya',11,7,'left')],radio:true,
          actions:[act('maya','inspect','field_station','radio')],task:'Entre no Posto da Blindagem e encontre a prancheta de Maya.'})
    ]),
    scene('field_read','main_08','field','Três sinais na trilha','forest',[
      actor('maya',11,7,'right'),actor('player',12,8,'left')
    ],[
      beat('player','A ficha de Na⁺ ainda tem onze prótons. Para entender a diferença de raio, precisamos olhar quais camadas continuam ocupadas.','field_station',{actions:[act('player','inspect','field_station','notes')]}),
      beat('maya','É isso. Ligue os marcadores do mais interno ao mais externo. Quero ver em que parte da trilha a atração que chega ao elétron de fora começa a mudar.','maya',
        {moves:[actor('maya',10,7,'right')],actions:[act('maya','point','field_station')],task:'Siga a trilha e acione os três sinalizadores na ordem.'})
    ],true),
    scene('marsh','main_09','boathouse','Uma bateria para a passarela','marsh',[
      actor('noa',11,6,'down')
    ],[
      beat('noa','Aqui é Noa, na balsa. Vi os sinais da floresta voltarem um a um. O motor da ponte está inteiro, só precisa de energia.','noa',{radio:true,actions:[act('noa','inspect','noa','radio')]}),
      beat('maya','A bateria está pronta, {nome}. Leve-a ao cais. Quando a passarela subir, procure o selo na primeira ilha.','maya',
        {map:'field',cast:[actor('maya',10,10,'right'),actor('player',11,10,'left')],
          actions:[act('maya','offer','player','battery'),act('player','react','maya',undefined,.55)],task:'Use a bateria portátil no terminal do cais.'})
    ]),
    scene('marsh_crossing','main_10','exterior','A marca na ilha','marsh',[
      actor('player',72,53,'down')
    ],[
      beat('player','A passarela aguentou. A marca aponta para a eclusa, mas as fichas daqui têm cargas diferentes.','marsh_east_marker',{actions:[act('player','inspect','marsh_east_marker','notes')]}),
      beat('icaro','A fechadura compara quantos elétrons restaram em cada cápsula. Leia a carga e o número de prótons juntos.','iso_console',
        {radio:true,actions:[act('player','point','iso_console')],task:'Monte uma série com a mesma contagem de elétrons no painel da eclusa.'})
    ],true),
    scene('ridge','main_11','archive','O mapa de Dona Célia','ridge',[
      actor('celia',23,51,'down')
    ],[
      beat('celia','O portão da crista abriu. Bia, você está me ouvindo? O meu mapa tem duas rotas: a do período e a da família. Leve as duas para os repetidores.','archive_terminal',{radio:true,actions:[act('celia','inspect','archive_terminal','notes')]}),
      beat('bia','Estou no platô. Vejo os três repetidores. A gente testa um de cada vez, de baixo para cima, como você marcou.','bia',
        {map:'exterior',cast:[actor('bia',111,59,'left')],actions:[act('bia','inspect','bia','radio')],task:'Programe os três repetidores e teste as rotas no santuário.'})
    ]),
    scene('ridge_signal','main_12','exterior','Luz no terceiro repetidor','ridge',[
      actor('bia',114,67,'down'),actor('player',112,68,'right')
    ],[
      beat('bia','O último repetidor respondeu. Dona Célia, o seu mapa ainda serve. Até os pássaros voltaram para o mesmo lado da crista.','ridge_station_3',{actions:[act('bia','operate','ridge_station_3')]}),
      beat('celia','Agora leve o que reuniu ao santuário da saída. A cúpula precisa receber as seis leituras antes de testar o núcleo.','bia',
        {radio:true,actions:[act('player','react','bia')],task:'Reúna os seis selos. O último santuário fica na saída da crista.'})
    ],true),
    scene('observatory','main_13','dome','A resposta da cúpula','observatory',[
      actor('dra_nobre',12,12,'up')
    ],[
      beat('dra_nobre','Chegaram seis sinais. A régua do núcleo misturou espécies que têm ocupações diferentes. Agora sei por onde começar.','campus_core',{radio:true,actions:[act('dra_nobre','inspect','campus_core','notes')]}),
      beat('dra_nobre','Vou preparar os controles aqui dentro. {nome}, traga as fichas que você comparou no caminho.','dra_nobre',
        {moves:[actor('dra_nobre',12,13,'down')],zoom:1.42,actions:[act('dra_nobre','point','campus_core')],task:'Abra o portão do observatório e fale com a Dra. Nobre dentro da cúpula.'})
    ]),
    scene('core_briefing','main_14','dome','As válvulas do núcleo','observatory',[
      actor('dra_nobre',12,12,'right'),actor('player',13,13,'up')
    ],[
      beat('dra_nobre','Comece pelo circuito. Quando o painel estabilizar, use uma referência neutra e confira o que o modelo prevê para as outras cápsulas.','campus_core',{actions:[act('dra_nobre','point','campus_core')]}),
      beat('player','Vou registrar a previsão antes de ligar a estação. Se a leitura sair diferente, teremos uma ficha para comparar.','player',
        {moves:[actor('player',14,13,'up')],actions:[act('player','inspect','campus_core','notes')],task:'Estabilize o núcleo pelo painel da cúpula.'})
    ],true),
    scene('core_live','main_15','dome','A luz volta à crista','observatory',[
      actor('dra_nobre',15,10,'up'),actor('player',16,10,'up')
    ],[
      beat('dra_nobre','A leitura se manteve. Vou mandar o relatório para Dalton e liberar a plataforma. A sua ficha vai junto com as medições.','campus_core',{moves:[actor('dra_nobre',15,9,'up')],zoom:1.38,actions:[act('dra_nobre','operate','campus_core')]}),
      beat('tomas','O bonde recebeu energia. Quando chegar à praça, embarque comigo. A bancada de Dalton fica perto da parada.','return_tram',
        {map:'exterior',cast:[actor('tomas',134,37,'left')],actions:[act('tomas','point','return_tram')],task:'Use o bonde da praça para voltar ao laboratório e entregar o relatório.'})
    ],true),
    scene('dawn','main_16','lab','A exposição pode abrir','dawn',[
      actor('prof_dalton',16,11,'right'),actor('lina',19,12,'left'),actor('bento',16,13,'right'),actor('player',18,12,'up')
    ],[
      beat('lina','Deixei as duas cápsulas de sódio lado a lado, com fichas separadas. Amanhã a turma vai poder repetir a comparação.','lina',{actions:[act('lina','inspect','player','sample')]}),
      beat('bento','Relé, estufas, ponte e bonde. Tudo respondendo. Só falta a gente sair do caminho antes de os primeiros visitantes chegarem.','bento',{actions:[act('lina','react','bento')]}),
      beat('prof_dalton','{nome}, coloque seu nome no relatório. Foi a sua investigação que mostrou por que a primeira leitura parecia impossível.','player',
        {moves:[actor('player',17,12,'up')],zoom:1.42,
          actions:[act('player','offer','prof_dalton','report'),act('prof_dalton','react','player',undefined,1)],task:'Abra o relatório para rever os selos e as descobertas desta campanha.'})
    ]),
    scene('lina_record','side_12','lab','O lugar da ficha de Lina','laboratory',[
      actor('lina',19,14,'left'),actor('player',18,14,'right')
    ],[
      beat('player','A ficha estava no fundo da gaveta. A ordem das três cápsulas ainda está legível.','player',{actions:[act('player','offer','lina','notes')]}),
      beat('lina','Ótimo. Vou pôr a ficha junto do expositor. Quem comparar carbono e oxigênio vai ver que duas camadas ocupadas não garantem o mesmo raio.','lina',
        {moves:[actor('lina',19,15,'left')],actions:[act('lina','inspect','player','notes')]})
    ],true),
    scene('rosa_calendar','side_14','nursery','Flores depois do apagão','garden',[
      actor('rosa',11,7,'left'),actor('player',10,8,'up')
    ],[
      beat('player','O calendário do viveiro e o desenho de rega encaixam. Dá para preparar os vasos de cada estação.','player',{actions:[act('player','offer','rosa','notes')]}),
      beat('rosa','Vou deixar um vaso perto da janela primeiro. As borboletas sempre voltam ali quando o jardim fica quieto.','rosa',
        {moves:[actor('rosa',10,7,'down')],actions:[act('rosa','inspect','player','seeds')]})
    ],true)
  ];
})();

