import { BIOMES, DOOR_STYLE_TARGET, HUB_DOORS } from '../biomes.js';
import { ENTRIES } from '../camera/bestiary.js';
import { CATEGORIES, PIECES, costText } from '../building/data.js';
import { ITEMS } from '../items.js';
import { WEAPON_ORDER } from '../gear/items.js';
import { CHARACTERS } from '../party/friends.js';
import { FACTIONS } from '../factions/data.js';
import { JERRY } from '../jerry/data.js';

export const SECTIONS = [
  ['entity', 'Entidades'], ['room', 'Salas e níveis'], ['door', 'Portas e passagens'],
  ['build', 'Construções'], ['item', 'Ferramentas e itens'], ['furniture', 'Mobília'],
  ['character', 'Personagens e facções'],
];

const ROOM_NOTES = {
  lobby: 'O primeiro andar de quem cai da realidade. O carpete úmido atravessa salões amarelos, divisórias e escritórios deslocados. O assobio do Capitão Clark às vezes é o único ruído além dos fluorescentes.',
  warehouse: 'O chamado Nível 1 cresceu entre paletes, estantes de carga e trechos habitados. Um dos primeiros santuários dos Seguidores foi montado aqui, entre corredores que a Mariposa evita quando escurecem.',
  pipes: 'O Nível 2 corre pelas entranhas das Backrooms. Tubulações e galerias de serviço carregam ruídos de longe. Perto das penas azuis, os Seguidores guardam outra entrada para a Sala do Jerry.',
  substation: 'Transformadores, cabos e chaves pesadas alimentam equipamentos de destino desconhecido. As interrupções espalham escuridão pelo setor, alterando como as entidades caçam.',
  office: 'Mesas, copiadoras e salas de conferência parecem prontas para um expediente interrompido. A figura pálida conhecida como O Observado circula entre os postos vazios.',
  hotel: 'Papel de parede, móveis clássicos e portas numeradas marcam corredores que imitam um hotel antigo. Ouve-se alguém batendo do outro lado de algumas portas, mesmo quando atrás delas há só parede.',
  suburbs: 'Ruas residenciais e casas escuras se repetem sob um céu que não amanhece. Os registros avisam que a figura luminosa acima das ruas acompanha quem fica exposto.',
  poolrooms: 'Azulejos claros refletem água e luz entre colunas, passagens e salas alagadas. Alguns ralos conduzem a outros andares. É um dos poucos setores sem entidade hostil própria.',
  fun: 'Balões, presentes e brinquedos foram deixados para uma festa sem fim. Os Convidados podem acordar quando alguém recolhe pertences daqui.',
  archives: 'Estantes, mesas de leitura e registros de outros níveis se acumulam sem ordem conhecida. O Ouvinte e O Observado obrigam visitantes a escolher entre silêncio e vigilância.',
  hub: 'O Entroncamento é um corredor de portas numeradas que volta a ligar setores distantes. As rotas comuns abrem livremente. Outras foram travadas com chave ou código.',
  shelter: 'Um posto mantido por exploradores. A M.E.G. oferece orientação e abrigo, enquanto a B.N.T.G. usa seus postos para compra, venda e coleta de registros.',
  emergency: 'Quando as lâmpadas mudam para vermelho, o corredor vira uma corrida pela sobrevivência. O Perseguidor aparece atrás do visitante e a porta EXIT marca a rota de fuga.',
  lightsout: 'Concreto liso e escuro absoluto. A luz não vai longe; o som, sim. Setas fosforescentes de uma expedição antiga apontam para um barulho de ondas.',
  ocean: 'Um mar sem vento embaixo de um teto de concreto. Píeres incompletos ligam uma sala de estar a ilhas de tábua, e alguma coisa muito comprida passa por baixo.',
  caves: 'Galerias de rocha com cogumelos que brilham, poços de piche e nascentes de Água de Amêndoas. A 9ª Estrada, uma fila de estacas laranjas, leva à saída.',
  wheat: 'Trigo, sebes, celeiros e um céu sempre nublado. A plantação esconde quem se agacha. Um dos espantalhos não está preso à estaca.',
  city: 'Uma metrópole acesa e sem dono. Os carros trocam de vaga quando ninguém olha, telefones tocam nas calçadas e quem anda por ali não tem rosto.',
  mall: 'Vitrines, praças e escadas que não acabam. Perto da entrada tudo é limpo. A cada seção mais longe há mais água, mofo e hera. Um manequim muda de vitrine.',
  arcade: 'Carpete de planetas, luz negra e fileiras de máquinas ligadas. Os Clientes jogam sem aparecer. Pat, o atendente de quatro braços, troca fichas por prêmios.',
  toontown: 'Casas que respiram e flores que dançam, numa cidade de desenho animado dos anos 30. Quando o sino toca, a música para e os moradores mudam.',
  courtyard: 'Um poço de concreto branco com centenas de janelas ocupadas. Só uma está vazia. Quando o gramofone toca, o único lugar seguro é o círculo de bétula.',
};

const ENTITY_SOURCE = {
  'Capitão Clark': ['lobby', 'clark'],
  'O Observado': ['office', 'watcher'],
  Mariposa: ['warehouse', 'lightseer'],
  'O Ouvinte': ['pipes', 'listener'],
  'Isso não é a lua': ['suburbs', 'stalker'],
  'Os Convidados': ['fun', 'stalker'],
  'O Perseguidor': ['emergency', 'stalker'],
  'A Sombra': ['lobby', 'stalker'],
  'O Cão': ['city', 'hound'],
  'O Amontoado': ['caves', 'clump'],
  'O Rastejante': ['caves', 'crawler'],
  'O Espantalho': ['wheat', 'scarecrow'],
  'O Manequim': ['mall', 'mannequin'],
  'As Animações': ['toontown', 'toon'],
  'A Coisa do Nível 7': ['ocean', 'leviathan'],
  'O Ladrão de Pele': ['mall', 'skin'],
};

const entries = Object.entries(ENTRIES).filter(([, note]) => note.kind === 'entity').map(([name, note]) => {
  if (name === 'Jerry') return {
    id: 'jerry', type: 'entity', name, subtitle: 'Entidade 7 · arara-azul',
    story: note.stages.join('\n\n'),
    details: [['Avistamentos', JERRY.homes.map((id) => BIOMES[id].title).join(' e ')],
      ['Vínculo', 'Depois de domado, Jerry pode ser pilotado e emprestar seus poderes de ligação.']],
  };
  if (name === 'Sorridente') return { id: 'smiler', type: 'entity', name, subtitle: 'Entidade 3 · vive no escuro',
    story: note.stages.join('\n\n'), details: [['Onde aparece', 'Apagões e trechos sem lâmpada de qualquer nível hostil']] };
  if (name === 'O Eco') return { id: 'echo', type: 'entity', name, subtitle: 'Imita vozes conhecidas',
    opts: { name, eyeColor: [12, 11, 9] }, story: note.stages.join('\n\n'), details: [['Onde aparece', 'Longe da vista, em qualquer nível hostil'], ['Como desmascarar', 'Olhe pela filmadora']] };
  if (name === 'Sem-Rosto') return { id: 'faceling', type: 'entity', name, subtitle: 'Entidade 9 · mansos', story: note.stages.join('\n\n'),
    details: [['Onde aparece', 'Cidade, shopping e em procissão'], ['Cuidado', 'Nunca bata em um deles']] };
  if (name === 'Janela') return { id: 'window', type: 'entity', name, subtitle: 'Entidade 2 · não sai da parede', story: note.stages.join('\n\n'),
    details: [['Onde aparece', 'Hotel, Escritório, Nível 0 e Pátio das Janelas'], ['Alcance', 'Um passo e meio']] };
  const [area, kind] = ENTITY_SOURCE[name];
  const biome = BIOMES[area];
  const source = name === 'A Sombra' ? biome.extraHazard : biome.hazard;
  const opts = [source].flat().find((entry) => (entry.opts.kind ?? 'stalker') === kind).opts;
  return { id: kind === 'stalker' ? name : kind, type: 'entity', name, subtitle: 'Registro de entidade',
    opts, story: note.stages.join('\n\n'), details: [['Amostra de referência', biome.title]] };
});
entries.sort((a, b) => Number(b.id === 'jerry') - Number(a.id === 'jerry'));

for (const [biome, data] of Object.entries(BIOMES)) {
  for (const variant of biome === 'shelter' ? ['meg', 'bntg'] : [null]) {
    const area = variant ? FACTIONS[variant].name : null;
    entries.push({
      id: variant ? `${biome}:${variant}` : biome, type: 'room', biome, variant,
      name: area ? `${data.title} · ${area}` : data.title,
      subtitle: data.name,
      story: ROOM_NOTES[biome],
      details: [['Amostras', 'Use a semente para gerar outra seção e o seletor de ambiente para mudar de sala.']],
    });
  }
}

const doorNames = {
  wood: 'Porta de madeira', hotel: 'Porta de hotel', party: 'Porta da festa', office: 'Porta de escritório',
  metal: 'Porta metálica', reinforced: 'Porta reforçada', hospital: 'Porta hospitalar',
};
for (const [style, name] of Object.entries(doorNames)) {
  const dest = DOOR_STYLE_TARGET[style];
  entries.push({
    type: 'door', id: style, name, style, subtitle: 'Folha com dobradiça',
    story: dest ? `Este acabamento também aparece em passagens fora de contexto que levam a ${BIOMES[dest].title}. Uma porta comum com a mesma folha pode abrir para outra sala ou estar trancada.`
      : 'Folha lavável usada nos corredores de azulejo. É encontrada entre salas e em vãos lacrados.',
    details: [['Demonstração', 'A dobradiça usa o mesmo modelo das portas geradas.']],
  });
}
for (const door of HUB_DOORS) {
  entries.push({
    type: 'door', id: `hub:${door.num}`, name: `Porta ${door.num} do Entroncamento`, num: door.num, subtitle: 'Rota numerada',
    story: `Rota registrada para ${BIOMES[door.target].title}. ${door.lock?.type === 'key' ? 'A fechadura exige a chave correspondente.' : door.lock?.type === 'code' ? 'O teclado exige um código encontrado nos registros.' : 'A passagem é de livre acesso.'}`,
  });
}
for (const [id, name, story] of [
  ['drain', 'Ralo de passagem', 'Os ralos anômalos da piscina descem além do que a profundidade da sala permite.'],
  ['manhole', 'Bueiro', 'Uma das rotas de serviço do Subúrbio. O poço pode levar aos Túneis de Tubulação.'],
  ['trapdoor', 'Alçapão', 'Uma tampa disfarçada no piso da festa. Atrás dela há uma descida anômala.'],
  ['elevator', 'Elevador de passagem', 'A cabine pode cruzar para outro setor quando instalada como passagem anômala. Prefira os indicadores fixos para viajar entre andares do mesmo nível.'],
  ['exit', 'Saída de emergência', 'A porta EXIT encerra a perseguição do Nível !. Luzes vermelhas e sirenes indicam que a rota deve ser percorrida sem parar.'],
]) entries.push({ type: 'door', id, name, subtitle: 'Passagem', story });

for (const def of PIECES) {
  const category = CATEGORIES.find((c) => c.id === def.cat);
  entries.push({
    ...def, type: 'build', subtitle: category.name, story: def.desc,
    details: [['Receita', costText(def.cost)], ['Resistência', `${def.hp} PV`],
      ...(def.power ? [['Rede elétrica', ({ gen: 'Gera energia', store: 'Armazena energia', use: 'Consome energia', wire: 'Conecta peças' })[def.power]]] : [])],
  });
}

for (const [id, def] of Object.entries(ITEMS)) {
  const subtitle = WEAPON_ORDER.includes(id) ? 'Arma' : def.resource ? 'Material de construção' :
    def.key ? 'Chave' : def.quest ? 'Item de missão' : def.use ? 'Item utilizável' : 'Equipamento e suprimentos';
  entries.push({ type: 'item', id, name: def.name, subtitle, story: def.desc });
}
entries.push({ type: 'item', id: 'camcorder', name: 'Filmadora VHS', subtitle: 'Ferramenta de documentação',
  story: 'Nando levou a filmadora ao jantar e a usou no corredor antes da queda. Nas Backrooms ela fotografa, grava fitas e documenta entidades e situações para o diário.' });

export const FURNITURE_NAMES = {
  sofa: 'Sofá', armchair: 'Poltrona', woodChair: 'Cadeira de madeira', stool: 'Banqueta',
  officeChair: 'Cadeira de escritório', table: 'Mesa', coffeeTable: 'Mesa de centro', crtTV: 'Televisão de tubo',
  floorLamp: 'Abajur de chão', dresser: 'Cômoda', bookshelf: 'Estante', cardboardBox: 'Caixa de papelão',
  mattress: 'Colchão', tvStand: 'Rack de televisão',
};
const furnishingNotes = {
  crtTV: 'A tela de tubo sobrevive em salas de estar, depósitos e montagens impossíveis. Em certos arranjos a TV foi empilhada com móveis de outros setores.',
  cardboardBox: 'Volumes vazios reaparecem no Depósito e nos Escritórios. Caixas acumuladas podem estreitar um corredor.',
  bookshelf: 'As estantes dos Arquivos servem de divisória e de esconderijo visual para o que anda além delas.',
  mattress: 'Colchões largados dão sinais de ocupação antiga em cômodos e abrigos improvisados.',
};
for (const [id, name] of Object.entries(FURNITURE_NAMES)) {
  entries.push({
    type: 'furniture', id, name, subtitle: 'Mobília gerada',
    story: furnishingNotes[id] || `${name} encontrado em salas mobiliadas pelo gerador. Pode aparecer em conjuntos coerentes, isolado em corredores ou fora de escala em arranjos anômalos.`,
  });
}
const peopleNotes = {
  nando: 'Levou a câmera ao jantar e tropeçou no tapete enquanto testava uma cena de terror. É o primeiro do grupo a acordar no Saguão.',
  bia: 'Roteirista do filme improvisado. Caiu no Nível 0 com Nando e reconhece as situações que lembram seu roteiro.',
  caio: 'Responsável pelo som. Estava no corredor no momento da queda e acompanha o grupo nos primeiros níveis.',
  duda: 'Cuidava da iluminação. A queda levou Duda para o Saguão junto de Bia, Caio e Nando.',
  rafa: 'Cozinhou para o jantar. Estava na casa antes de o teste da filmadora levar o grupo ao corredor.',
  lia: 'A cética do grupo. Participou do jantar na casa onde começa a gravação.',
  tiago: 'Dono da casa que recebeu o jantar e a filmagem. O tapete de seu corredor marcou a passagem para o Saguão.',
};
for (const who of CHARACTERS) {
  entries.push({ type: 'character', id: who.id, name: who.name, subtitle: who.role, model: who.model, story: peopleNotes[who.id] });
}
for (const [id, faction] of Object.entries(FACTIONS)) {
  entries.push({ type: 'character', id: `faction:${id}`, name: faction.name, subtitle: 'Facção · modelo representativo', faction: id, story: faction.lore });
}

export const CATALOG = Object.freeze(entries);

export const ANIMATION_NAMES = {
  idle: 'Em repouso', walk: 'Andar', walk2: 'Andar alternativo', run: 'Correr', crouch: 'Agachar', jump: 'Pular',
  crouchWalk: 'Andar agachado', sneak: 'Esgueirar', kill: 'Ataque', crawl: 'Rastejar', crawlIdle: 'Repouso no chão',
  sad: 'Abalado', agree: 'Concordar', no: 'Negar', dance: 'Dançar', talk: 'Falar', sit: 'Sentar',
  talk2: 'Falar com gestos', wave: 'Acenar', laugh: 'Rir', cheer: 'Comemorar', clap: 'Bater palmas', look: 'Olhar ao redor',
  sitTalk: 'Conversar sentado', sitTalk2: 'Gesticular sentado', sitThink: 'Pensar sentado', sitLaugh: 'Rir sentado',
  sitShrug: 'Dar de ombros sentado', sitRelax: 'Relaxar sentado', sitWave: 'Acenar sentado',
  sitCheer: 'Comemorar sentado', sitClap: 'Bater palmas sentado', sitLook: 'Olhar ao redor sentado',
};
