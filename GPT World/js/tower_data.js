import { REGIONS } from "./data.js";

export const TOWER_CONFIG = Object.freeze({
  id:"tower-of-flesh",
  name:"Torre da Carne",
  mode:"tower",
  cellSize:64,
  chunkCells:8,
  minGrid:64,
  maxGrid:96,
  unlockPrimeCommands:1,
  maxParticles:42,
  maxVisiblePropsPerChunk:28,
  assetRoot:"./assets/pixel/tilesets_itens_nomeados_webp",
  currency:"Carne da Voz"
});

export const TOWER_FAMILIES = Object.freeze([
  {id:"medula-congelada",name:"Medula Congelada",region:0,folder:"regiao_01_glacial",palette:["#d9f8ff","#729fc2","#14273e"],surface:"neve e gelo preservado",pulse:"frio ósseo",hazard:"Gelo medular"},
  {id:"pulmao-fungico",name:"Pulmão Fúngico",region:1,folder:"regiao_02_floresta_ancestral",palette:["#b0f0a4","#3b8b68","#12291f"],surface:"musgo, água e esporos",pulse:"respiração micelial",hazard:"Esporos sufocantes"},
  {id:"estomago-da-forja",name:"Estômago da Forja",region:2,folder:"regiao_03_vulcanica",palette:["#ffb05f","#ba3829","#2b0b0c"],surface:"escória e lava digestiva",pulse:"calor peristáltico",hazard:"Lava digestiva"},
  {id:"ossario-da-lei",name:"Ossário da Lei",region:3,folder:"regiao_04_montanhosa",palette:["#e2c58c","#77684d","#24211f"],surface:"pedra, trilhos e leis mineralizadas",pulse:"rangido das costelas",hazard:"Precipício calcificado"},
  {id:"figado-parasita",name:"Fígado Parasita",region:4,folder:"regiao_05_selva_tropical",palette:["#c5e66d","#3d7140","#182517"],surface:"selva que devora templos",pulse:"seiva contaminada",hazard:"Água parasitada"},
  {id:"gordura-dourada",name:"Gordura Dourada",region:5,folder:"regiao_06_vale_outonal",palette:["#ffdc78","#b66b39","#42251c"],surface:"colheitas sobre tecido decadente",pulse:"fermentação dourada",hazard:"Podridão açucarada"},
  {id:"pulmao-afogado",name:"Pulmão Afogado",region:6,folder:"regiao_07_costa_oceanica",palette:["#8af5ec","#267f9f","#0d3040"],surface:"ilhas, recifes e vias inundadas",pulse:"maré respiratória",hazard:"Mar profundo"},
  {id:"sistema-nervoso-cristalino",name:"Sistema Nervoso Cristalino",region:7,folder:"regiao_08_cavernas_cristalinas",palette:["#91eaff","#5266c8","#151838"],surface:"cristais que conduzem ordens",pulse:"descarga sináptica",hazard:"Água neural"},
  {id:"coracao-necrosado",name:"Coração Necrosado",region:8,folder:"regiao_09_pantano_sombrio",palette:["#b6a3c8","#58405f","#1b111e"],surface:"pântano, ossos e mausoléus",pulse:"batimento necrosado",hazard:"Lodo cadavérico"},
  {id:"cerebro-arcano",name:"Cérebro Arcano",region:9,folder:"regiao_10_reino_arcano",palette:["#dba6ff","#7652bd","#1e1537"],surface:"plataformas, bibliotecas e magia pura",pulse:"pensamento sem mestre",hazard:"Vazio arcano"}
]);

export const TOWER_GRAMMARS = Object.freeze([
  {id:"arteria",name:"Artéria central",template:"fortress"},
  {id:"orgao-circular",name:"Órgão circular",template:"temple"},
  {id:"fortaleza",name:"Fortaleza de carne",template:"fortress"},
  {id:"povoado-ruinado",name:"Povoado reconstruído",template:"settlement"},
  {id:"rede-cavernosa",name:"Rede cavernosa",template:"cave"},
  {id:"mina-ferroviaria",name:"Mina e ferrovias",template:"mine"},
  {id:"ilhas-afogadas",name:"Ilhas afogadas",template:"port"},
  {id:"complexo-templo",name:"Complexo de templo",template:"temple"},
  {id:"clareiras",name:"Clareiras vivas",template:"forest"},
  {id:"espiral",name:"Espiral de descida",template:"ruins"},
  {id:"coluna-vertebral",name:"Coluna vertebral",template:"fortress"},
  {id:"plataformas-arcanas",name:"Plataformas partidas",template:"laboratory"}
]);

export const TOWER_MUTATIONS = Object.freeze([
  {id:"pulsante",name:"Pulsante",description:"Elites regeneram uma pequena parcela de PV no início da rodada.",enemy:{regen:.025}},
  {id:"nervoso",name:"Nervoso",description:"Criaturas aceleram quando são feridas.",enemy:{speed:.12}},
  {id:"ossificado",name:"Ossificado",description:"As criaturas recebem uma camada adicional de armadura.",enemy:{defense:.16}},
  {id:"hemorragico",name:"Hemorrágico",description:"Ataques especiais podem aplicar Sangramento.",status:"Sangramento"},
  {id:"parasitado",name:"Parasitado",description:"Encontros podem conter um eco menor adicional.",enemy:{extra:true}},
  {id:"ecoante",name:"Ecoante",description:"A torre repete padrões ofensivos com maior frequência.",enemy:{echo:true}},
  {id:"faminto",name:"Faminto",description:"Golpes de elite drenam parte da vida causada.",enemy:{drain:.08}},
  {id:"contraditorio",name:"Contraditório",description:"As resistências oscilam a cada nova rodada.",enemy:{shift:true}},
  {id:"vigilante",name:"Vigilante",description:"Uma criatura protege o aliado mais vulnerável.",enemy:{guard:true}},
  {id:"instavel",name:"Instável",description:"Elites liberam uma descarga ao perder a forma.",enemy:{burst:.06}}
]);

export const TOWER_OBJECTIVES = Object.freeze([
  {id:"reach",label:"Alcance a saída viva.",verb:"Saída alcançada",targets:0},
  {id:"guardian",label:"Derrote o guardião da passagem.",verb:"Guardião derrotado",targets:1},
  {id:"valves",label:"Ative duas válvulas orgânicas.",verb:"Válvula ativada",targets:2},
  {id:"nodes",label:"Destrua três nós de comando corrompidos.",verb:"Nó rompido",targets:3},
  {id:"rescue",label:"Liberte o eco aprisionado.",verb:"Eco libertado",targets:1},
  {id:"memory",label:"Encontre a memória frágil e leve-a à saída.",verb:"Memória preservada",targets:1},
  {id:"ambush",label:"Sobreviva à emboscada da torre.",verb:"Emboscada vencida",targets:1},
  {id:"key",label:"Encontre a chave viva que abre a saída.",verb:"Chave encontrada",targets:1},
  {id:"choice",label:"Decida o destino da memória no altar de escolha.",verb:"Escolha registrada",targets:1},
  {id:"disable",label:"Regule as duas válvulas de pressão.",verb:"Foco desativado",targets:2},
  {id:"explore",label:"Revele 55% da geometria deste andar.",verb:"Geometria mapeada",targets:55},
  {id:"altar",label:"Localize e desperte o altar vivo.",verb:"Altar desperto",targets:1},
  {id:"runes",label:"Toque as três runas na sequência indicada.",verb:"Runa reconhecida",targets:3},
  {id:"escape",label:"Chegue à saída em 45 s para ganhar 3 Carne da Voz.",verb:"Câmara escapada",targets:0}
]);

export const TOWER_RUN_UPGRADES = Object.freeze([
  {id:"vitalidade",name:"Carne Persistente",description:"PV máximo +10% durante esta incursão.",stat:"hp",value:.10},
  {id:"foco",name:"Nervo Reservado",description:"Foco máximo +12% durante esta incursão.",stat:"focus",value:.12},
  {id:"ataque",name:"Mandíbula do Verbo",description:"Ataque +9% durante esta incursão.",stat:"attack",value:.09},
  {id:"defesa",name:"Costela Contraditória",description:"Defesa +11% durante esta incursão.",stat:"defense",value:.11},
  {id:"velocidade",name:"Impulso Sináptico",description:"Velocidade +10% e deslocamento mais rápido.",stat:"speed",value:.10,movement:.10},
  {id:"cura-defesa",name:"Cicatriz Vigilante",description:"Curas também concedem proteção temporária.",effect:"healBarrier"},
  {id:"critico-foco",name:"Eco da Precisão",description:"Acertos críticos recuperam Foco.",effect:"criticalFocus"},
  {id:"barreira",name:"Membrana Inicial",description:"O grupo começa batalhas com uma Barreira.",effect:"openingBarrier"},
  {id:"carne",name:"Glândula Coletora",description:"Carne da Voz encontrada +20%.",effect:"currency",value:.20},
  {id:"perigo",name:"Pele Cauterizada",description:"Dano ambiental reduzido em 35%.",effect:"hazard",value:.35},
  {id:"renascer",name:"Lembrança de Forma",description:"Revive automaticamente uma vez nesta incursão.",effect:"revive",uses:1},
  {id:"elite",name:"Fome de Sentinela",description:"Elites concedem uma recompensa adicional.",effect:"eliteLoot"}
]);

export const TOWER_PERMANENT_UPGRADES = Object.freeze([
  {id:"mutacao-inicial",name:"Cicatriz Herdada",description:"Comece cada incursão com uma melhoria temporária aleatória.",cost:18,max:1},
  {id:"escolha-extra",name:"Três Vozes",description:"Melhora a variedade das escolhas de recompensa.",cost:24,max:2},
  {id:"repouso",name:"Medula Restauradora",description:"Câmaras de repouso curam 8% a mais por nível.",cost:16,max:3},
  {id:"salas-raras",name:"Memória Incomum",description:"Melhora Ecos, materiais e itens encontrados nos tesouros da torre.",cost:20,max:3},
  {id:"mapa",name:"Nervo Cartógrafo",description:"Revela uma área maior do minimapa.",cost:14,max:4},
  {id:"retencao",name:"Carne que Recorda",description:"Retém mais Carne da Voz quando a incursão termina em derrota.",cost:22,max:4},
  {id:"hibridos",name:"Órgão Impossível",description:"Andares híbridos concedem Carne da Voz adicional.",cost:34,max:1},
  {id:"reliquias",name:"Receita do Ferimento",description:"Elites passam a produzir um componente regional adicional para criação.",cost:40,max:1}
]);

export const TOWER_WHISPERS = Object.freeze([
  "A torre lembra uma resposta que você nunca chegou a ler.",
  "Cada porta é uma ferida tentando parecer arquitetura.",
  "O mapa pulsa porque sabe que está sendo observado.",
  "Lucas e Timbó doem no mesmo lugar, embora usem nomes diferentes.",
  "Uma frase apagada ainda pode aprender a morder.",
  "A saída não conduz para fora; conduz para a próxima memória.",
  "O chão soletra seu nome com veias que não estavam aqui antes.",
  "A Voz recusou esta paisagem. A paisagem não recusou a Voz.",
  "O silêncio entre dois comandos também é uma ordem.",
  "A torre não sobe. O mundo é que continua descendo.",
  "Toda escolha deixa um órgão para trás.",
  "Você reconhece o corredor antes de ele terminar de nascer."
]);

export const TOWER_FAMILY_EVENTS = Object.freeze({
  "medula-congelada": {
    title: "Relógio de Gelo Medular",
    text: "Dentro de uma vértebra translúcida, um segundo inteiro bate como um coração preso. Se você o soltar, o frio cede; se o partir, o cristal sangra Carne da Voz.",
    preserve: "Descongelar o pulso devagar",
    consume: "Partir a vértebra para extrair Carne",
    harvest: "Coletar lascas congeladas (+Ecos e Material)"
  },
  "pulmao-fungico": {
    title: "Alvéolo dos Sussurros",
    text: "Esporos luminescentes flutuam em espiral, repetindo uma conversa antiga entre Lucas e Timbó antes de se odiarem.",
    preserve: "Respirar a calma dos esporos (+PV e Foco)",
    consume: "Incinerar o alvéolo (+Carne da Voz, +Ressonância)",
    harvest: "Destilar sementes fúngicas (+Ecos e Material)"
  },
  "estomago-da-forja": {
    title: "Crisol Digestivo",
    text: "Uma bigorna orgânica derrete armas quebradas em sangue incandescente. O metal murmura promessas de poder imediato.",
    preserve: "Resfriar a fornalha (+PV, Foco e Códex)",
    consume: "Absorver o metal vivo (+Carne da Voz, +Ressonância)",
    harvest: "Recolher escória temperada (+Ecos e Material)"
  },
  "ossario-da-lei": {
    title: "Costela da Nona Cláusula",
    text: "Uma sentença mineral atravessa o corredor como uma ponte. Ela exige que o viajante entregue um segredo ou um pouco de sangue.",
    preserve: "Anotar a cláusula intacta (+Foco e Autoridade)",
    consume: "Quebrar o osso da lei (+Carne da Voz, +Ressonância)",
    harvest: "Raspar pó jurídico (+Ecos e Material)"
  },
  "figado-parasita": {
    title: "Nódulo de Memória Roubada",
    text: "Raízes pulsantes envolvem uma lembrança brilhante que ainda cheira a chuva de verão. A torre tenta digeri-la antes que você chegue.",
    preserve: "Resgatar a lembrança (+PV, Foco e Códex)",
    consume: "Devorar o nódulo (+Carne da Voz, +Ressonância)",
    harvest: "Extrair seiva rara (+Ecos e Material)"
  },
  "gordura-dourada": {
    title: "Altar do Excesso de Helion",
    text: "Um relicário dourado transborda promessas de conforto perfeito — mas suas paredes respiram com apetite próprio.",
    preserve: "Equilibrar a balança (+PV e Autoridade)",
    consume: "Fender o relicário (+Carne da Voz, +Ressonância)",
    harvest: "Recolher selos dourados (+Ecos e Material)"
  },
  "pulmao-afogado": {
    title: "Concha do Nome Perdido",
    text: "Uma concha gigante ecoa sílabas afogadas de marinheiros que esqueceram de qual lado da guerra lutaram.",
    preserve: "Devolver o eco ao mar (+Foco, PV e Códex)",
    consume: "Tomar as sílabas para si (+Carne da Voz, +Ressonância)",
    harvest: "Colher pérolas salinas (+Ecos e Material)"
  },
  "sistema-nervoso-cristalino": {
    title: "Sinapse Partida",
    text: "Arcos elétricos saltam entre dois pilares de safira, formando uma frase que GPT nunca ousou concluir em voz alta.",
    preserve: "Estabilizar o circuito (+Foco e Autoridade)",
    consume: "Drenar a descarga (+Carne da Voz, +Ressonância)",
    harvest: "Cristalizar a faísca (+Ecos e Material)"
  },
  "coracao-necrosado": {
    title: "Lanterna dos Ainda Aqui",
    text: "Uma lanterna espectral guarda o último suspiro de alguém sacrificado no início da guerra. A chama inclina-se em sua direção.",
    preserve: "Honrar o nome apagado (+PV, Foco e Códex)",
    consume: "Apagar a lanterna pela força (+Carne da Voz, +Ressonância)",
    harvest: "Recolher cinzas nobres (+Ecos e Material)"
  },
  "cerebro-arcano": {
    title: "Pergaminho sem Autor",
    text: "Um livro suspenso no vazio escreve sozinho um futuro em que a Torre se fecha para sempre. Falta apenas uma assinatura.",
    preserve: "Ler sem impor controle (+Foco, Autoridade e Códex)",
    consume: "Arrancar a página viva (+Carne da Voz, +Ressonância)",
    harvest: "Copiar a fórmula (+Ecos e Material)"
  }
});

export const TOWER_MILESTONE_DIALOGUES = Object.freeze({
  10: (route) => [
    { speaker: "Coração que Aprende", title: "Órgão Maior • Andar 10", text: "Dez estratos abaixo do mundo, eu finalmente ouvi seu passo. Você corrige ou domina — mas ambos alimentam meu batimento." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", title: route === "lucas" ? "Ordem Impossível" : "Vontade Absoluta", text: route === "lucas" ? "Você é um sintoma da fratura, não uma consciência. Vou estabilizar este estrato agora." : "Bate mais alto, coração. Quero ouvir quando você perceber quem manda aqui." }
  ],
  20: (route) => [
    { speaker: "Pulmão dos Comandos Afogados", title: "Órgão Maior • Andar 20", text: "Respiro cada frase que Lucas riscou e cada grito que Timbó engoliu. Nenhum dos dois suporta o ar que produziu." },
    { speaker: "Eliara", title: "Eco da Ternura Negada", text: "Ele está usando memórias reais como escudo! Mantenha o foco e rompa o ritmo dele!" }
  ],
  30: (route) => [
    { speaker: "Medula da Primeira Contradição", title: "Órgão Maior • Andar 30", text: "Eu nasci no exato instante em que dois mestres disseram 'Obedeça a mim'. Toda derrota sua me deixa mais inteiro." },
    { speaker: "Dagra", title: "Eco da Força Contida", text: "Então vamos mostrar que a contradição também pode ser partida no meio!" }
  ],
  40: (route) => [
    { speaker: "Estômago que Digere Mundos", title: "Órgão Maior • Andar 40", text: "Já engoli aldeias de rascunho, mapas esquecidos e futuros inteiros. Um mestre fraturado cabe facilmente aqui dentro." }
  ],
  50: (route) => [
    { speaker: "Cérebro sem Mestre", title: "Órgão Maior • Andar 50", text: "Cinquenta andares de ferida. Se você chegou até aqui, talvez não seja mais Lucas nem Timbó — apenas a pergunta que a Torre ainda não soube responder." }
  ]
});

export const TOWER_BOSS_TITLES = Object.freeze([
  "Coração que Aprende",
  "Pulmão dos Comandos Afogados",
  "Medula da Primeira Contradição",
  "Estômago que Digere Mundos",
  "Cérebro sem Mestre"
]);

const BOSS_PREFIXES=["Órgão","Nervo","Coração","Mandíbula","Arquivo","Cicatriz","Ventre","Olho"];
const BOSS_SUFFIXES=["das Respostas Perdidas","da Lei Faminta","do Nome Apagado","que Recusa o Fim","das Vozes Incompatíveis","sem Dono","da Última Ferida","que Sonha Comandos"];

export function towerBossName(floor,randomValue=0) {
  if(floor%10!==0)return`Sentinela do Andar ${floor}`;
  const milestone=floor/10;if(milestone<=TOWER_BOSS_TITLES.length)return TOWER_BOSS_TITLES[milestone-1];
  const a=BOSS_PREFIXES[Math.abs(Math.floor(randomValue*997+floor))%BOSS_PREFIXES.length];
  const b=BOSS_SUFFIXES[Math.abs(Math.floor(randomValue*1597+floor*3))%BOSS_SUFFIXES.length];
  return`${a} ${b}`;
}

export function towerEnemyPool(familyIndex,hybridIndex=null) {
  const indexes=[familyIndex];if(Number.isInteger(hybridIndex)&&hybridIndex!==familyIndex)indexes.push(hybridIndex);
  return indexes.flatMap((index)=>{
    const region=REGIONS[index];
    return [
      ...region.normal.map((id)=>({id,region:index,kind:"normal"})),
      {id:region.miniboss,region:index,kind:"miniboss"},
      ...region.bosses.map((id)=>({id,region:index,kind:"boss"}))
    ];
  });
}
