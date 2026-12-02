'use strict';

window.CAMPUS_ROOMS = [
  {
    id:'lab',name:'Laboratório Central',region:'central',bounds:[8,6,30,19],floor:'LAB',original:true,
    door:[20,19],landing:[20,21],entry:[20,22],exit:[20,24],facade:['institute',15,17,10],
    lighting:{radius:35,color:'#ffe1ae36',window:'#b1c8cb30'},
    floorBands:[['MOSAIC',15,8,9,6],['PAVING',29,18,6,1]],
    furnishings:[['longCounter',18,8,true],['specimenShelf',14,12,true],['readingDesk',24,7,true],
      ['lampDesk',11,12],['lampDesk',26,17],['seedChest',11,20],['specimenShelf',35,8,true]],
    exhibit:{sprite:'instrument',at:[15,15],label:'Examinar a bancada óptica',title:'Bancada óptica',
      text:'O microscópio ajuda a comparar as amostras do laboratório. Os raios do jogo são estimativas de um modelo, pois a nuvem eletrônica não tem uma borda rígida.'},
    decor:[['instrument',15,8],['bookcase',11,11],['specimenCase',24,11],['windowFrame',18,7],['windowFrame',22,7],['planter',11,22],['coatStand',22,23],['rug',25,21]]
  },
  {
    id:'archive',name:'Arquivo Sul',region:'archive',bounds:[9,43,25,24],floor:'ARCHIVE',original:true,
    door:[20,48],landing:[20,50],entry:[20,45],exit:[20,43],facade:['archiveHall',16,47,9],
    lighting:{radius:32,color:'#ffbc733c',window:'#f3dabd21'},
    floorBands:[['CARPET',20,47,2,14],['PLANK',12,56,6,4]],
    furnishings:[['readingDesk',14,47,true],['readingDesk',27,57,true],['lampDesk',13,55],
      ['lampDesk',28,58],['bookcase',14,61,true],['seedChest',30,63,true],['bookcase',27,47,true]],
    exhibit:{sprite:'starMap',at:[26,48],label:'Ler a planta antiga',title:'O primeiro mapa da crista',
      text:'Ao lado das rotas, Dona Célia anotou duas pistas. Em geral, o raio cresce ao descer um grupo e ao seguir para a esquerda em um período.'},
    decor:[['bookcase',13,50],['bookcase',15,50],['bookcase',27,50],['bookcase',29,50],['mapTable',16,58],['fireplace',12,55],['rug',20,52],['windowFrame',24,44],['bookcase',29,59]]
  },
  {
    id:'greenhouse',name:'Estufa de Íons',region:'garden',bounds:[2,2,18,13],floor:'GARDEN',
    door:[60,10],landing:[60,12],entry:[10,12],exit:[10,14],facade:['greenhouse',57,9,6],
    objects:{ion_bench:[12,6]},
    lighting:{radius:38,color:'#e8d18c30',window:'#b7d7a632'},
    floorBands:[['MOSAIC',9,4,3,6],['PAVING',7,10,8,2]],
    furnishings:[['climbingVine',4,5,true],['climbingVine',17,10],['waterTray',7,8],['seedChest',15,11,true],
      ['specimenShelf',15,4,true],['lampDesk',8,5]],
    exhibit:{sprite:'waterTray',at:[7,11],label:'Examinar o gotejador',title:'Irrigação da estufa',
      text:'A água cai aos poucos nas bandejas. Do outro lado do corredor, a bancada de Ícaro usa cápsulas secas e seladas para comparar átomos e íons.'},
    decor:[['windowFrame',6,3],['windowFrame',10,3],['windowFrame',14,3],['herbTable',6,6],['herbTable',16,6],['herbTable',6,9],['herbTable',16,9],['cistern',10,5],['rug',10,10],['planter',5,12],['planter',16,12]]
  },
  {
    id:'nursery',name:'Viveiro do Jardim',region:'garden',bounds:[2,2,17,13],floor:'GARDEN',
    door:[48,10],landing:[48,12],entry:[10,12],exit:[10,14],facade:['nursery',45,9,6],
    lighting:{radius:37,color:'#ffe4a832',window:'#c7dbab3f'},
    floorBands:[['PLANK',4,9,11,3],['MOSAIC',8,4,4,4]],
    furnishings:[['climbingVine',4,5],['climbingVine',15,4],['seedChest',6,10,true],['waterTray',13,5],
      ['planter',15,11],['lampDesk',6,9],['planter',4,7],['pottingBench',13,9,true]],
    exhibit:{sprite:'seedChest',at:[5,11],label:'Ler as etiquetas das sementes',title:'Caixa de sementes de Rosa',
      text:'As sementes estão separadas por época de floração. Dessa forma, sempre há flores para as borboletas no viveiro.'},
    decor:[['windowFrame',5,3],['windowFrame',14,3],['herbTable',6,6],['herbTable',14,6],['pottingBench',5,9],['cistern',15,10],['planter',5,12],['planter',14,12]]
  },
  {
    id:'field',name:'Posto da Blindagem',region:'forest',bounds:[2,2,18,13],floor:'ARCHIVE',
    door:[88,26],landing:[88,28],entry:[10,12],exit:[10,14],facade:['cabin',85,24,6],
    objects:{forest_notes:[6,6],field_station:[13,6]},
    lighting:{radius:39,color:'#ffc38243',window:'#cee3db1f'},
    floorBands:[['PLANK',4,6,13,7],['CARPET',9,10,3,2]],
    furnishings:[['radioSet',15,8],['readingDesk',8,8,true],['lampDesk',16,6],
      ['seedChest',5,11,true],['specimenShelf',6,4,true],['climbingVine',17,11]],
    exhibit:{sprite:'radioSet',at:[14,10],label:'Examinar o rádio de Maya',title:'Rádio de campo',
      text:'Ainda chegam sinais de Bento pelo receptor. Maya deixou as duas leituras de sódio sobre a bancada para que você possa compará-las.'},
    decor:[['windowFrame',15,3],['mapTable',7,5],['bookcase',16,5],['fireplace',4,5],['rug',10,9],['specimenCase',17,7],['coatStand',15,12]]
  },
  {
    id:'boathouse',name:'Abrigo da Balsa',region:'marsh',bounds:[2,2,16,12],floor:'ARCHIVE',
    door:[61,53],landing:[61,55],entry:[9,11],exit:[9,13],facade:['bridgehouse',59,52,5],
    lighting:{radius:29,color:'#f1c3813c',window:'#bbdadb35'},
    floorBands:[['PLANK',3,4,13,9],['MOSAIC',8,8,3,3]],
    furnishings:[['ropeCoil',5,7],['lifeRing',4,4],['lifeRing',14,4],['lampDesk',11,9],
      ['seedChest',14,9,true],['ropeCoil',6,12],['boatRack',4,9,true]],
    exhibit:{sprite:'lifeRing',at:[12,10],label:'Examinar o equipamento da balsa',title:'Equipamento de Noa',
      text:'O barqueiro enrolou as cordas e pendurou a boia para secar. Pela janela, a água bate devagar contra os pilares do abrigo.'},
    decor:[['windowFrame',6,3],['windowFrame',13,3],['boatRack',5,5],['boatRack',13,7],['coatStand',13,11],['rug',9,9],['mapTable',6,8]]
  },
  {
    id:'dome',name:'Câmara do Observatório',region:'observatory',bounds:[2,2,27,20],floor:'OBSERVATORY',
    door:[145,31],landing:[145,33],entry:[15,19],exit:[15,21],facade:['dome',141,29,8],
    objects:{campus_core:[14,7],aux_telescope:[5,6],lens_cabinet:[24,15],discovery_map:[23,6],
      observatory_log_1:[23,8],observatory_emblem:[25,17],observatory_core_piece:[7,17],
      telescope_main:[20,5],stable_core_a:[9,7],stable_core_b:[19,7],observatory_console_a:[5,12],
      observatory_console_b:[24,12],observatory_lamp_a:[6,18],observatory_lamp_b:[23,18],sample_He:[7,8],sample_Ne:[22,8],sample_Ar:[19,14]},
    lighting:{radius:40,color:'#e8be9135',window:'#ccc3df3e'},
    floorBands:[['MOSAIC',9,5,12,6],['MOSAIC',5,15,6,3],['CARPET',14,10,3,10]],
    furnishings:[['starMap',8,5],['starMap',22,4],['armillary',18,11,true],['specimenShelf',25,9,true],
      ['readingDesk',8,13,true],['lampDesk',10,14],['lampDesk',20,15],['armillary',11,11,true],
      ['planter',27,17]],
    exhibit:{sprite:'armillary',at:[21,12],label:'Examinar a esfera armilar',title:'Esfera armilar',
      text:'Os anéis representam referências para observar o céu. O modelo ao lado usa anéis de outro tipo para representar camadas eletrônicas.'},
    decor:[['windowFrame',6,3],['windowFrame',11,3],['windowFrame',19,3],['windowFrame',24,3],['instrument',12,7],['instrument',17,7],['specimenCase',23,10],['planter',11,17],['planter',19,17]]
  }
];

window.CAMPUS_RESIDENTS = [
  {id:'ines',name:'Inês',role:'Guarda do pátio',tx:24,ty:26,skin:'#bd8169',coat:'#9e5952',accent:'#eab66f',style:'caretaker',patrol:{axis:'x',range:1,speed:.5},
    intro:'O acesso do laboratório fica no pátio. Da escadaria dá para seguir até a ala verde ou descer ao Arquivo Sul.'},
  {id:'rosa',name:'Rosa',role:'Jardineira',map:'nursery',tx:11,ty:7,skin:'#945d48',coat:'#718655',accent:'#e9b374',style:'researcher',
    intro:'Deixei o viveiro aquecido durante o apagão. As borboletas voltaram primeiro. A estufa a leste é onde Ícaro põe as cápsulas à prova.'},
  {id:'caio',name:'Caio',role:'Aprendiz da Estufa de Íons',map:'greenhouse',tx:15,ty:8,skin:'#ab6d57',coat:'#786586',accent:'#cfad76',style:'student',
    intro:'Ícaro guardou na oficina uma cápsula neutra para comparar com cada íon. Repare nas camadas antes e depois da troca de elétrons.'},
  {id:'noa',name:'Noa',role:'Barqueiro',map:'boathouse',tx:11,ty:6,skin:'#c58c6b',coat:'#607786',accent:'#eab97a',style:'technician',
    intro:'Quando a passarela apaga, eu fico aqui no abrigo. À noite, as rãs se juntam entre as vitórias-régias do outro lado da ponte.'},
  {id:'tomas',name:'Tomás',role:'Operador do bonde',tx:134,ty:37,skin:'#d0ac83',coat:'#875366',accent:'#f1d291',style:'student',patrol:{axis:'y',range:1,speed:.42},
    intro:'O bonde está na plataforma. Assim que a Dra. Nobre religar o núcleo, a via leva você de volta ao laboratório.'},
  {id:'bia',name:'Bia',role:'Observadora de aves',tx:111,ty:59,skin:'#93634b',coat:'#a67053',accent:'#e3c67d',style:'assistant',patrol:{axis:'x',range:1,speed:.55},
    intro:'Os pássaros pegam as correntes que sobem na crista. Para atravessar a pé, eu deixaria as aves com o céu e seguiria pelos repetidores.'}
];
