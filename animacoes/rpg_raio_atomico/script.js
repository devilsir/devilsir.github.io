'use strict';

/* ============================================================
   RPG Química — Raio Atômico & Íons: Campus Periodicum
   Canvas 2D, 16 px, execução direta em file:// e GitHub Pages.
   ============================================================ */

const {
  NEUTRAL_PM,
  ELEMENTS,
  ITEMS,
  RANKS,
  REGIONS,
  NPCS,
  MAIN_MISSIONS,
  SIDE_MISSIONS:BASE_SIDE_MISSIONS
} = window.GAME_DATA;
const life = window.CAMPUS_LIFE;
const SIDE_MISSIONS = [...BASE_SIDE_MISSIONS,...life.missions];
const interiorById = Object.fromEntries(life.rooms.map(room => [room.id,room]));
const {chapters,scenes,trials,ionBench,ridgeRoutes,circuits} = window.CAMPUS_CAMPAIGN;
const MISSION_SCENES = new Map(scenes.filter(scene => scene.queued).map(scene => [scene.after,scene]));

/* ---------- Constantes e referências ---------- */

const cvs = document.getElementById('game');
const ctx = cvs.getContext('2d', {alpha:false});
ctx.imageSmoothingEnabled = false;

const ui = document.getElementById('ui');
const uicard = document.getElementById('uicard');
const uicontent = document.getElementById('uicontent');
const muteBtn = document.getElementById('muteBtn');
const audioBtn = document.getElementById('audioBtn');
const fsBtn = document.getElementById('fsBtn');
const testBtn = document.getElementById('testBtn');
const doneEl = document.getElementById('done');
const totalEl = document.getElementById('total');
const rankEl = document.getElementById('rank');
const rpEl = document.getElementById('rp');
const objectiveEl = document.getElementById('objective');
const mapBtn = document.getElementById('mapBtn');
const toastArea = document.getElementById('toastArea');

const TILE = 16;
const PLAYER_SPRITE_DENSITY = 4;
const PLAYER_SPRITE_SIZE = TILE*PLAYER_SPRITE_DENSITY;
let VW = 640;
let VH = 360;
const rooms = window.CAMPUS_ROOMS;
const roomById = Object.fromEntries(rooms.map(room => [room.id,room]));
const WORLD_W = 160;
const WORLD_H = 86;
const SPAWN = Object.freeze({x:20 * TILE+2,y:25 * TILE+2,map:'exterior',dir:'up'});
const LAB_ARRIVAL = Object.freeze({x:18 * TILE+2,y:12 * TILE+2,map:'lab',dir:'left'});
const SAVE_KEY = 'rpg_quimica_raio_v3';
const LEGACY_SAVE_KEY = 'rpg_quimica_raio_v2';
const SAVE_VERSION = 3;
const LEGACY_RUN_ID = 'partida-anterior';
const saveStore = window.CAMPUS_SAVES.createStore(() => window.localStorage);
const DIRECTION_OFFSETS = {
  up:[0,-1],down:[0,1],left:[-1,0],right:[1,0],
  'up-left':[-1,-1],'up-right':[1,-1],'down-left':[-1,1],'down-right':[1,1]
};

const ACCESSORY_COLORS = {
  gold:['Dourado','#dfb575'],ivory:['Marfim','#f0d9ad'],coral:['Coral','#ef9e85'],
  lilac:['Lilás','#c7a6cc'],mint:['Menta','#a7c8a8'],leather:['Couro','#684939'],
  plum:['Ameixa','#894968'],pine:['Pinheiro','#537965'],ink:['Grafite','#4e4656']
};

const CHARACTER_OPTIONS = {
  skin:{label:'Tom de pele',group:'look',palette:true,choices:{
    porcelain:['Porcelana','#fae2cf'],peach:['Pêssego','#f3c5a0'],honey:['Mel','#e8ad7e'],
    golden:['Dourada','#d39a68'],bronze:['Bronze','#b87753'],copper:['Cobre','#a26849'],
    umber:['Castanha','#8b563e'],ebony:['Ébano','#653c31']
  }},
  haircut:{label:'Penteado',group:'look',choices:{
    cropped:['Curto'],wavy:['Ondulado'],coils:['Crespo'],bob:['Chanel'],long:['Comprido'],
    tied:['Rabo de cavalo'],bun:['Coque'],braids:['Tranças'],shaved:['Raspado']
  }},
  hair:{label:'Cor do cabelo',group:'look',palette:true,choices:{
    black:['Preto','#2b2732'],brown:['Castanho','#70453b'],copper:['Cobre','#a45237'],
    blond:['Loiro','#dbb466'],silver:['Prateado','#d7caca'],plum:['Ameixa','#79506e'],
    wine:['Vinho','#b65167'],sage:['Sálvia','#78916f'],pink:['Rosa queimado','#c0848b']
  }},
  face:{label:'Detalhe do rosto',group:'look',choices:{
    none:['Nenhum'],freckles:['Sardas'],bandage:['Curativo'],beard:['Barba curta'],paint:['Pintura nas bochechas']
  }},
  uniform:{label:'Corte do uniforme',group:'outfit',choices:{
    classic:['Uniforme do campus'],lab:['Jaleco'],jacket:['Jaqueta de campo'],apron:['Avental do viveiro'],
    vest:['Colete de expedição'],hoodie:['Moletom com capuz'],raincoat:['Capa de chuva'],
    coveralls:['Macacão de manutenção'],cardigan:['Cardigã do arquivo'],tunic:['Túnica do observatório']
  }},
  coat:{label:'Cor do uniforme',group:'outfit',palette:true,choices:{
    moss:['Musgo','#98b27c'],cream:['Creme','#ddc7a2'],brick:['Terracota','#d78365'],
    plum:['Ameixa','#bf8eae'],amber:['Âmbar','#e0aa60'],coast:['Petróleo','#78aead'],
    burgundy:['Bordô','#a65764'],olive:['Oliva','#84875b'],ink:['Grafite','#60616d']
  }},
  pants:{label:'Cor da calça',group:'outfit',palette:true,choices:{
    slate:['Chumbo','#53546a'],sand:['Areia','#ba9472'],earth:['Terra','#785750'],
    pine:['Pinheiro','#5d7763'],berry:['Amora','#79566d']
  }},
  trim:{label:'Cor dos detalhes',group:'outfit',palette:true,choices:{
    gold:['Dourado','#dfb575'],ivory:['Marfim','#f0d9ad'],coral:['Coral','#ef9e85'],
    lilac:['Lilás','#c7a6cc'],mint:['Menta','#a7c8a8']
  }},
  hat:{label:'Chapéu ou adereço',group:'accessories',choices:{
    none:['Nenhum'],beret:['Boina'],cap:['Boné'],sunhat:['Chapéu de palha'],beanie:['Gorro'],
    bucket:['Chapéu de pescador'],headband:['Faixa de cabelo'],clip:['Presilha de estrela']
  }},
  hatColor:{label:'Cor do chapéu ou adereço',group:'accessories',item:'hat',palette:true,choices:ACCESSORY_COLORS},
  accessory:{label:'Acessório',group:'accessories',choices:{
    none:['Nenhum'],scarf:['Lenço'],glasses:['Óculos retangulares'],round:['Óculos redondos'],
    badge:['Broche de átomo'],earring:['Brinco'],goggles:['Óculos de proteção'],
    headphones:['Fones abafadores'],pendant:['Pingente de cristal'],bowtie:['Gravata borboleta']
  }},
  accessoryColor:{label:'Cor do acessório',group:'accessories',item:'accessory',palette:true,choices:ACCESSORY_COLORS},
  bag:{label:'Bolsa ou equipamento',group:'accessories',choices:{
    none:['Nenhum'],backpack:['Mochila'],satchel:['Bolsa a tiracolo'],kit:['Estojo de campo'],
    toolbox:['Maleta de ferramentas'],tube:['Porta-mapas']
  }},
  bagColor:{label:'Cor da bolsa ou equipamento',group:'accessories',item:'bag',palette:true,choices:ACCESSORY_COLORS},
  background:{label:'Origem',group:'story',choices:{
    laboratory:['Aprendiz do Laboratório','Você ajudava Lina a catalogar as cápsulas da exposição. Na véspera, voltou para buscar as fichas que ficaram na bancada. Foi quando o campus apagou.'],
    garden:['Voluntariado no Viveiro','Você cultivava com Rosa as plantas que seriam usadas na exposição. Ao fechar a última estufa, viu um clarão na crista e seguiu para o laboratório.'],
    archive:['Pesquisa no Arquivo','Você passava as tardes com Dona Célia, refazendo as rotas nos mapas antigos. Na noite do apagão, as anotações levaram você até o Laboratório Central.'],
    visitor:['Visita à Exposição','Você chegou na véspera para ajudar a montar a exposição. Já tinha combinado de encontrar Dalton no laboratório quando a energia caiu.'],
    workshop:['Oficina de Manutenção','Bento pediu ajuda para trocar a fiação da bancada antes da exposição. Você foi entregar a caixa de ferramentas quando o rádio chamou pela primeira vez.'],
    boat:['Travessia da Balsa','Você ajudava Noa a anotar as marcas de nível do pântano. Quando o farol da balsa se apagou, o último brilho da noite apontava para o laboratório.'],
    stars:['Observação da Crista','Você esperava pela primeira estrela no mirante. Em vez dela, viu um clarão vindo da cúpula e desceu para contar a Dalton.']
  }}
};
const CHARACTER_NAME_LIMIT = 24;
const CHARACTER_BIO_LIMIT = 180;
const DEFAULT_CHARACTER = Object.freeze({
  name:'Aprendiz',skin:'porcelain',haircut:'cropped',hair:'black',face:'none',uniform:'classic',
  coat:'moss',pants:'slate',trim:'gold',hat:'none',hatColor:'gold',accessory:'none',accessoryColor:'gold',
  bag:'none',bagColor:'leather',background:'laboratory',bio:''
});

function normalizeCharacterName(value){
  return Array.from(value.replace(/[\p{Cc}\p{Bidi_Control}]/gu,' ').replace(/\s+/gu,' ').trim())
    .slice(0,CHARACTER_NAME_LIMIT).join('').trimEnd();
}

function sanitizeCharacter(candidate){
  const character = {...DEFAULT_CHARACTER};
  if(typeof candidate?.name === 'string') character.name = normalizeCharacterName(candidate.name) || character.name;
  if(typeof candidate?.bio === 'string'){
    character.bio = Array.from(candidate.bio.replace(/[\p{Cc}\p{Bidi_Control}]/gu,' ').replace(/\s+/gu,' ').trim())
      .slice(0,CHARACTER_BIO_LIMIT).join('').trimEnd();
  }
  for(const [key,{choices}] of Object.entries(CHARACTER_OPTIONS)){
    const value = candidate?.[key];
    if(typeof value === 'string' && Object.hasOwn(choices,value)) character[key] = value;
  }
  if(candidate?.accessory === 'pack' && candidate.bag === undefined) character.bag = 'backpack';
  if(candidate?.hatColor === undefined) character.hatColor = character.trim;
  if(candidate?.accessoryColor === undefined){
    character.accessoryColor = character.accessory === 'glasses' ? 'ink' : character.trim;
  }
  if(candidate?.bagColor === undefined && character.bag === 'kit') character.bagColor = character.trim;
  return character;
}

const Tile = Object.freeze({
  GRASS:0,
  ROCK:1,
  WATER:2,
  LAB:3,
  PATH:4,
  GARDEN:5,
  FOREST:6,
  MARSH:7,
  RIDGE:8,
  OBSERVATORY:9,
  WALL:10,
  FENCE:11,
  CLIFF:12,
  BRIDGE:13,
  ARCHIVE:14,
  TREE:15,
  PAVING:16,
  CARPET:17,
  VOID:18,
  MOSAIC:19,
  PLANK:20
});

const SOLID_TILE_TYPES = new Set([
  Tile.ROCK,
  Tile.WATER,
  Tile.WALL,
  Tile.FENCE,
  Tile.CLIFF,
  Tile.TREE,
  Tile.VOID
]);

const ALL_MISSIONS = [...MAIN_MISSIONS, ...SIDE_MISSIONS];
const MISSION_BY_ID = Object.fromEntries(ALL_MISSIONS.map(mission => [mission.id, mission]));
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(item => [item.id, item]));
const ELEMENT_BY_SYMBOL = Object.fromEntries(ELEMENTS.map(element => [element.symbol, element]));
const principalNpcRooms = {
  prof_dalton:['lab'],lina:['lab'],bento:['lab'],celia:['archive'],
  maya:['field',11,7],dra_nobre:['dome',12,12]
};
const residentDefinitions = [...NPCS.map(npc => {
  const location = principalNpcRooms[npc.id];
  if(!location) return {...npc,map:'exterior'};
  const [map,tx=npc.tx,ty=npc.ty] = location;
  return {...npc,map,tx,ty};
}),...window.CAMPUS_RESIDENTS.map(npc => ({map:'exterior',...npc}))];
const NPC_BY_ID = Object.fromEntries(residentDefinitions.map(npc => [npc.id,npc]));
const SHRINE_IDS = ['trend','ions','iso','zeff','period2','mix'];

const PUZZLE_DEFAULTS = Object.freeze({
  lab_repair:['fuse','wire','switch'],
  charge_balance:[-1,0,1],
  radius_order:['Cl','Na','Ar','Mg'],
  shell_distribution:[0,0,0],
  isoelectronic_gate:[]
});

const REQUIRED_OBJECT_IDS = [
  'prof_dalton','lab_terminal','power_relay','sample_H','sample_C','sample_O',
  'shrine_trend','garden_gate_panel','charge_console','ion_bench','station_analyzer','forest_notes','field_station',
  'beacon_inner','beacon_middle','beacon_outer','bridge_console',
  'marsh_east_marker','iso_console','ridge_station_1','ridge_station_2',
  'ridge_station_3','shrine_mix','observatory_gate','dra_nobre','campus_core','return_tram'
];

/* ---------- Utilitários ---------- */

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, amount) => a + (b - a) * amount;
const distance = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const tileKey = (tx, ty) => `${tx},${ty}`;

function escapeHtml(value){
  return String(value).replace(/[&<>"']/g, character => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[character]));
}

function deepClone(value){
  return JSON.parse(JSON.stringify(value));
}

function hash2(x, y, salt=0){
  let value = Math.imul(x + 37 + salt, 374761393) ^ Math.imul(y + 91, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return (value ^ (value >>> 16)) >>> 0;
}

function intersects(a, b){
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function pointInRegion(px, py, region){
  const tx = Math.floor(px / TILE);
  const ty = Math.floor(py / TILE);
  return tx >= region.x && tx < region.x + region.w && ty >= region.y && ty < region.y + region.h;
}

function symbolOf(z){
  return ELEMENTS[z - 1]?.symbol || `Z${z}`;
}

function electronsToShells(electronCount){
  let remaining = clamp(Math.round(electronCount), 0, 18);
  const first = Math.min(2, remaining);
  remaining -= first;
  const second = Math.min(8, remaining);
  remaining -= second;
  const third = Math.min(8, remaining);
  return [first, second, third];
}

function ionRadiusApprox(z, charge){
  const base = NEUTRAL_PM[z] || 100;
  if(charge === 0) return base;
  const electrons = clamp(z - charge,0,18);
  if(electrons === 0) return 20;
  const occupiedShells = electronsToShells(electrons).filter(value => value > 0).length;
  let ionicRadius;
  if(occupiedShells === 1) ionicRadius = 70 - 20*z - 5*charge;
  else if(occupiedShells === 2) ionicRadius = 240 - 10*z - 6*charge;
  else ionicRadius = 320 - 8*z - 6*charge;
  return Math.round(clamp(ionicRadius,15,260));
}

function formatCharge(charge){
  if(charge === 0) return '0';
  return charge > 0 ? `+${charge}` : String(charge);
}

function currentRank(researchPoints=state?.researchPoints || 0){
  let rank = RANKS[0];
  for(const candidate of RANKS){
    if(researchPoints >= candidate.min) rank = candidate;
  }
  return rank;
}

function clearMovement(){
  for(const key of Object.keys(keys)) keys[key] = false;
  touchDirections.clear();
  if(player){
    player.vx = 0;
    player.vy = 0;
    player.footfall = 0;
  }
}

function copyKnownShape(defaultValue, inputValue){
  if(Array.isArray(defaultValue)){
    return Array.isArray(inputValue) ? inputValue.slice() : defaultValue.slice();
  }
  if(defaultValue && typeof defaultValue === 'object'){
    const output = {};
    const input = inputValue && typeof inputValue === 'object' && !Array.isArray(inputValue)
      ? inputValue
      : {};
    for(const key of Object.keys(defaultValue)){
      output[key] = copyKnownShape(defaultValue[key], input[key]);
    }
    return output;
  }
  return typeof inputValue === typeof defaultValue ? inputValue : defaultValue;
}

/* ---------- Áudio ---------- */

const audio = window.CAMPUS_AUDIO;
const soundChannels = {music:'Trilha sonora',ambient:'Ambiente',effects:'Passos, portas e efeitos'};
const defaultMix = {music:48,ambient:58,effects:70};

function areaSoundscape(){
  if(!gameStarted) return 'menu';
  if(player.map !== 'exterior') return player.map;
  const region = regionForWorldPosition(player.cx,player.cy);
  return region?.id === 'archive' ? 'archiveYard' : region?.id || 'exterior';
}

function surfaceForStep(x,y,map){
  const tx = Math.floor(x/TILE);
  const ty = Math.floor(y/TILE);
  const tile = getTile(tx,ty,map);
  if(tile === Tile.BRIDGE || (map === exteriorMap && state.flags.bridge_open && bridgeTiles.has(tileKey(tx,ty)))) return 'wood';
  if(tile === Tile.CARPET) return 'carpet';
  if(tile === Tile.MARSH || tile === Tile.WATER) return 'wet';
  if(tile === Tile.ARCHIVE || tile === Tile.PLANK) return 'wood';
  if(tile === Tile.PATH) return 'gravel';
  if(tile === Tile.GRASS || tile === Tile.FOREST || (tile === Tile.GARDEN && map === exteriorMap)) return 'grass';
  return 'stone';
}

/* ---------- Estado e save versionado ---------- */

function defaultMissionStates(){
  const missionStates = {};
  for(const mission of ALL_MISSIONS){
    missionStates[mission.id] = {
      status:mission.id === 'main_01' ? 'active' : 'locked',
      stage:0
    };
  }
  return missionStates;
}

function defaultSettings(){
  return {sound:true,mix:{...defaultMix},reducedMotion:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false};
}

function sanitizeSettings(candidate){
  const settings = copyKnownShape(defaultSettings(),candidate);
  for(const channel of Object.keys(defaultMix)){
    const value = settings.mix[channel];
    settings.mix[channel] = Number.isFinite(value) ? clamp(Math.round(value),0,100) : defaultMix[channel];
  }
  return settings;
}

function validSaveDate(at){
  return Number.isFinite(at) && at > 0 && at <= 8.64e15;
}

function createDefaultState(){
  return {
    version:SAVE_VERSION,
    player:{...SPAWN},
    character:{...DEFAULT_CHARACTER},
    history:[],
    visitedRooms:[],
    interiorClues:[],
    interiorSecrets:[],
    shrines:Object.fromEntries(SHRINE_IDS.map(id => [id,false])),
    missions:defaultMissionStates(),
    trackedMission:'main_01',
    inventory:{},
    samples:[],
    collectedObjects:[],
    readLogs:[],
    periodicFragments:[],
    emblems:[],
    stableCorePieces:[],
    scanned:[],
    beacons:[],
    stations:[],
    repairedSigns:[],
    discoveredRegions:['central'],
    discoveredTerminals:[],
    puzzles:{},
    puzzleRewards:[],
    flags:{},
    tutorials:{movement:false,scanner:false,inventory:false,map:false,missions:false},
    cratePositions:{
      charge_crate_a:{tx:47,ty:26},
      charge_crate_b:{tx:49,ty:28}
    },
    researchPoints:0,
    rewardClaims:[],
    campaign:{seen:[],pending:[],steps:{},seconds:0},
    settings:defaultSettings(),
    saveMeta:{createdAt:Date.now(),updatedAt:Date.now()}
  };
}

function historyMilestones(source){
  const milestones = new Map();
  if(source.tutorials.movement) milestones.set('start',['Jornada','O início da investigação']);
  for(const mission of ALL_MISSIONS){
    if(source.missions[mission.id].status === 'completed'){
      milestones.set('mission:'+mission.id,[mission.type === 'main' ? 'Missão principal' : 'Missão secundária',mission.title]);
    }
  }
  for(const id of source.discoveredRegions){
    if(id !== 'central') milestones.set('region:'+id,['Região descoberta',REGIONS.find(region => region.id === id).name]);
  }
  for(const id of source.visitedRooms){
    milestones.set('room:'+id,['Interior visitado',roomById[id].name]);
  }
  for(const symbol of source.samples){
    milestones.set('sample:'+symbol,['Amostra coletada',ELEMENT_BY_SYMBOL[symbol].name+' · '+symbol]);
  }
  for(const id of source.interiorClues){
    milestones.set('clue:'+id,['Pista anotada',interiorById[id].clue.title]);
  }
  for(const id of source.interiorSecrets){
    milestones.set('secret:'+id,['Segredo descoberto',interiorById[id].secret.title]);
  }
  return milestones;
}

function sanitizeHistory(entries,source){
  const allowed = historyMilestones(source);
  return entries.filter(entry => {
    if(!allowed.has(entry?.id) || !validSaveDate(entry.at)) return false;
    allowed.delete(entry.id);
    return true;
  }).map(({id,at}) => ({id,at}));
}

function recordHistory(id){
  if(!state.history.some(entry => entry.id === id)) state.history.push({id,at:Date.now()});
}

function recordInteriorVisit(){
  if(player.map === 'exterior' || state.visitedRooms.includes(player.map)) return;
  state.visitedRooms.push(player.map);
  recordHistory('room:'+player.map);
}

function sanitizeState(candidate){
  const clean = copyKnownShape(createDefaultState(), candidate);
  clean.version = SAVE_VERSION;
  const safeCandidate = candidate && typeof candidate === 'object' ? candidate : {};
  clean.character = sanitizeCharacter(safeCandidate.character);
  clean.flags = {};
  if(safeCandidate.flags && typeof safeCandidate.flags === 'object' && !Array.isArray(safeCandidate.flags)){
    for(const [key,value] of Object.entries(safeCandidate.flags)){
      if(typeof value === 'boolean' || typeof value === 'string' || typeof value === 'number'){
        clean.flags[key] = value;
      }else if(Array.isArray(value)){
        clean.flags[key] = value.filter(entry => ['boolean','string','number'].includes(typeof entry)).slice(0,100);
      }
    }
  }
  clean.puzzles = {};
  if(safeCandidate.puzzles && typeof safeCandidate.puzzles === 'object' && !Array.isArray(safeCandidate.puzzles)){
    for(const [key,value] of Object.entries(safeCandidate.puzzles)){
      if(typeof value === 'boolean') clean.puzzles[key] = value;
    }
  }
  clean.inventory = safeCandidate.inventory && typeof safeCandidate.inventory === 'object' && !Array.isArray(safeCandidate.inventory)
    ? {...safeCandidate.inventory}
    : {};

  for(const id of SHRINE_IDS) clean.shrines[id] = Boolean(clean.shrines[id]);
  clean.samples = [...new Set(clean.samples.filter(symbol => ELEMENT_BY_SYMBOL[symbol]))];
  clean.collectedObjects = [...new Set(clean.collectedObjects.filter(value => typeof value === 'string'))];
  clean.readLogs = [...new Set(clean.readLogs.filter(value => typeof value === 'string'))];
  clean.periodicFragments = [...new Set(clean.periodicFragments.filter(value => typeof value === 'string'))];
  clean.emblems = [...new Set(clean.emblems.filter(value => typeof value === 'string'))];
  clean.stableCorePieces = [...new Set(clean.stableCorePieces.filter(value => typeof value === 'string'))];
  clean.scanned = [...new Set(clean.scanned.filter(value => typeof value === 'string'))];
  clean.beacons = [...new Set(clean.beacons.filter(value => typeof value === 'string'))];
  clean.stations = [...new Set(clean.stations.filter(value => typeof value === 'string'))];
  clean.repairedSigns = [...new Set(clean.repairedSigns.filter(value => typeof value === 'string'))];
  clean.discoveredRegions = [...new Set(clean.discoveredRegions.filter(id => REGIONS.some(region => region.id === id)))];
  if(!clean.discoveredRegions.includes('central')) clean.discoveredRegions.unshift('central');

  clean.researchPoints = clamp(Number(clean.researchPoints) || 0, 0, 999999);
  clean.player.x = Number.isFinite(Number(clean.player.x)) ? Number(clean.player.x) : SPAWN.x;
  clean.player.y = Number.isFinite(Number(clean.player.y)) ? Number(clean.player.y) : SPAWN.y;
  clean.player.dir = Object.hasOwn(DIRECTION_OFFSETS,clean.player.dir) ? clean.player.dir : 'down';
  const storedMap = safeCandidate.player?.map;
  if(storedMap === undefined && safeCandidate.player){
    const room = rooms.find(candidate => candidate.original && positionInRoom(clean.player.x,clean.player.y,candidate));
    clean.player.map = room?.id || 'exterior';
  }else if(storedMap !== undefined && storedMap !== 'exterior' && !Object.hasOwn(roomById,storedMap)){
    clean.player = {...SPAWN};
  }
  clean.visitedRooms = [...new Set(clean.visitedRooms.filter(id => Object.hasOwn(roomById,id)))];
  for(const key of ['interiorClues','interiorSecrets']){
    clean[key] = [...new Set(clean[key].filter(id => typeof id === 'string' && Object.hasOwn(interiorById,id)))];
  }

  const sanitizedInventory = {};
  for(const item of ITEMS){
    const count = Math.floor(Number(clean.inventory[item.id]) || 0);
    if(count > 0) sanitizedInventory[item.id] = clamp(count, 0, 999);
  }
  clean.inventory = sanitizedInventory;

  const validStatuses = new Set(['locked','available','active','completed']);
  for(const mission of ALL_MISSIONS){
    const missionState = clean.missions[mission.id] || {status:'locked',stage:0};
    missionState.status = validStatuses.has(missionState.status) ? missionState.status : 'locked';
    missionState.stage = clamp(Math.floor(Number(missionState.stage) || 0), 0, mission.stages.length - 1);
    clean.missions[mission.id] = missionState;
  }
  for(const position of Object.values(clean.cratePositions)){
    position.tx = clamp(Math.round(position.tx),1,WORLD_W-2);
    position.ty = clamp(Math.round(position.ty),1,WORLD_H-2);
  }
  clean.history = sanitizeHistory(clean.history,clean);
  clean.campaign.seen = scenes.filter(scene => clean.campaign.seen.includes(scene.id)).map(scene => scene.id);
  clean.campaign.pending = [...new Set(clean.campaign.pending.filter(id =>
    scenes.some(scene => scene.queued && scene.id === id && clean.missions[scene.after].status === 'completed') &&
    !clean.campaign.seen.includes(id)))];
  clean.campaign.seconds = Math.max(0,Number.isFinite(clean.campaign.seconds) ? clean.campaign.seconds : 0);
  for(const [id,trial] of Object.entries(trials)){
    const step = safeCandidate.campaign?.steps?.[id];
    if(Number.isInteger(step)) clean.campaign.steps[id] = clamp(step,0,trial.steps.length-1);
  }
  const benchStep = safeCandidate.campaign?.steps?.ion_bench;
  if(Number.isInteger(benchStep)) clean.campaign.steps.ion_bench = clamp(benchStep,0,ionBench.length-1);
  const circuitStep = safeCandidate.campaign?.steps?.lab_circuit;
  if(Number.isInteger(circuitStep)) clean.campaign.steps.lab_circuit = clamp(circuitStep,0,circuits.length-1);
  if(!safeCandidate.campaign && clean.tutorials.movement){
    clean.campaign.seen = scenes.filter(scene => !scene.queued && (!scene.after ||
      clean.missions[scene.after].status === 'completed')).map(scene => scene.id);
    if(clean.missions.main_10.status === 'active') clean.missions.main_10.stage = 0;
  }
  if(!MISSION_BY_ID[clean.trackedMission]) clean.trackedMission = findActiveMainId(clean) || 'main_01';
  clean.settings = sanitizeSettings(safeCandidate.settings);
  if(!validSaveDate(clean.saveMeta.createdAt)) clean.saveMeta.createdAt = Date.now();
  if(!validSaveDate(clean.saveMeta.updatedAt)) clean.saveMeta.updatedAt = clean.saveMeta.createdAt;
  return clean;
}

function migrateLegacySave(legacy){
  const migrated = createDefaultState();
  const legacyShrines = Array.isArray(legacy?.shrines) ? legacy.shrines : [];
  SHRINE_IDS.forEach((id, index) => {
    migrated.shrines[id] = Boolean(legacyShrines[index]);
  });
  migrated.flags.migratedFromV2 = true;
  return sanitizeState(migrated);
}

function parseSaveString(raw){
  if(typeof raw !== 'string' || !raw) return {state:createDefaultState(),valid:false};
  try{
    return {state:sanitizeState(JSON.parse(raw)),valid:true};
  }catch(error){
    return {state:createDefaultState(),valid:false,error};
  }
}

function loadPreviousSave(){
  try{
    const currentRaw = localStorage.getItem(SAVE_KEY);
    if(currentRaw){
      const parsed = parseSaveString(currentRaw);
      if(parsed.valid) return parsed.state;
    }
    const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
    if(legacyRaw) return migrateLegacySave(JSON.parse(legacyRaw));
    if(!currentRaw) return null;
  }catch(error){
    if(error.name === 'SecurityError') return null;
  }
  const recovered = createDefaultState();
  recovered.flags.recoveredCorruptSave = true;
  return recovered;
}

function hasCampaignProgress(source){
  return source.tutorials.movement || source.campaign.seen.length > 0 || source.researchPoints > 0 ||
    source.flags.migratedFromV2 || ALL_MISSIONS.some(mission => source.missions[mission.id].status === 'completed');
}

function listCampaigns(){
  return saveStore.list().map(({id,state:stored}) => ({id,state:sanitizeState(stored)}))
    .sort((a,b) => b.state.saveMeta.updatedAt-a.state.saveMeta.updatedAt);
}

function initializeCampaigns(){
  const preferences = saveStore.preferences();
  const previous = saveStore.read(LEGACY_RUN_ID) ? null : loadPreviousSave();
  const imported = previous && hasCampaignProgress(previous) ? {id:LEGACY_RUN_ID,state:previous} : null;
  if(imported) saveStore.write(imported.id,imported.state);
  const recent = listCampaigns();
  const last = recent.find(run => run.id === preferences.lastRun) || recent[0] || imported;
  const current = last?.state || previous || createDefaultState();
  current.settings = sanitizeSettings(preferences.settings || current.settings);
  return {id:last?.id || null,state:current,legacyCorrupt:Boolean(previous?.flags.recoveredCorruptSave)};
}

const initialCampaign = initializeCampaigns();
let {id:activeRunId,state} = initialCampaign;
let saveTimer = 0;
let saveFailed = false;
let rememberActiveRun = false;

function writeActiveCampaign(){
  saveTimer = 0;
  state.version = SAVE_VERSION;
  state.saveMeta.updatedAt = Date.now();
  state.player = {
    x:Math.round(player.x*10)/10,y:Math.round(player.y*10)/10,map:player.map,dir:player.dir
  };
  saveFailed = !saveStore.write(activeRunId,state);
  if(!saveFailed && rememberActiveRun){
    rememberActiveRun = !saveStore.updatePreferences({lastRun:activeRunId});
  }
  return !saveFailed;
}

function saveProgress(immediate=false){
  if(!activeRunId) return false;
  if(immediate){
    if(saveTimer) window.clearTimeout(saveTimer);
    return writeActiveCampaign();
  }
  if(!saveTimer) saveTimer = window.setTimeout(writeActiveCampaign,160);
}

function persistGameSettings(){
  if(saveStore.updatePreferences({settings:state.settings})) return;
  toast('Este navegador não conseguiu guardar as configurações.','warn');
}

function saveBeforeLeaving(){
  if(!gameStarted || saveProgress(true)) return true;
  toast('Não foi possível gravar a partida. O progresso continua aberto neste jogo.','warn');
  return false;
}

function createCampaign(character){
  if(!saveBeforeLeaving()) return;
  const fresh = createDefaultState();
  fresh.character = sanitizeCharacter(character);
  const id = window.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  startSession(id,fresh);
}

function loadCampaign(id){
  if(gameStarted && id === activeRunId){
    hidePanel();
    return;
  }
  const stored = saveStore.read(id);
  if(!stored && id !== activeRunId){
    toast('Esta partida não pôde ser carregada.','warn');
    return;
  }
  if(!saveBeforeLeaving()) return;
  startSession(id,stored ? sanitizeState(stored) : state);
}

/* ---------- Inventário e recompensas ---------- */

function inventoryCount(itemId, source=state){
  return Math.max(0, Number(source.inventory[itemId]) || 0);
}

function addItem(itemId, quantity=1, source=state, notify=true){
  const item = ITEM_BY_ID[itemId];
  if(!item || quantity <= 0) return false;
  source.inventory[itemId] = inventoryCount(itemId, source) + Math.floor(quantity);
  if(source === state && notify){
    toast(`Item obtido: ${item.name}${quantity > 1 ? ` ×${quantity}` : ''}`, 'good');
    if(item.key) state.flags.lastKeyItem = itemId;
    showControlUnlock(itemId);
  }
  return true;
}

function removeItem(itemId, quantity=1, source=state){
  const item = ITEM_BY_ID[itemId];
  if(!item || item.key || inventoryCount(itemId, source) < quantity) return false;
  source.inventory[itemId] -= quantity;
  if(source.inventory[itemId] <= 0) delete source.inventory[itemId];
  return true;
}

function hasItem(itemId, quantity=1){
  return inventoryCount(itemId) >= quantity;
}

function awardResearchPoints(amount, reason='Pesquisa concluída'){
  const before = currentRank();
  state.researchPoints += Math.max(0, Math.floor(amount));
  const after = currentRank();
  toast(`+${amount} PR · ${reason}`, 'good');
  if(after.id !== before.id){
    audio.ok();
    toast(`Nova patente: ${after.name}`, 'good');
  }
  updateHUD();
}

function awardOnce(claimId, amount, reason){
  if(state.rewardClaims.includes(claimId)) return false;
  state.rewardClaims.push(claimId);
  awardResearchPoints(amount, reason);
  return true;
}

function grantRewards(mission){
  if(state.rewardClaims.includes(`mission:${mission.id}`)) return;
  state.rewardClaims.push(`mission:${mission.id}`);
  const rewards = mission.rewards || {};
  if(rewards.items){
    for(const [itemId, quantity] of Object.entries(rewards.items)) addItem(itemId, quantity);
  }
  if(rewards.rp) awardResearchPoints(rewards.rp, mission.title);
}

/* ---------- Missões ---------- */

function findActiveMainId(source=state){
  const mission = MAIN_MISSIONS.find(candidate => source.missions[candidate.id]?.status === 'active');
  return mission?.id || '';
}

function missionState(missionId){
  return state.missions[missionId];
}

function missionCompleted(missionId){
  return state.missions[missionId]?.status === 'completed';
}

function isSideMissionAvailable(mission){
  return (mission.prereq || []).every(missionCompleted);
}

function updateMissionAvailability(){
  for(const mission of SIDE_MISSIONS){
    const status = missionState(mission.id).status;
    if(status === 'locked' && isSideMissionAvailable(mission)){
      missionState(mission.id).status = 'available';
    }
  }
}

function requirementMet(requirement){
  if(!requirement) return false;
  switch(requirement.type){
    case 'flag':
      return Boolean(state.flags[requirement.id]);
    case 'item':
      return hasItem(requirement.id, requirement.count || 1);
    case 'items':
      return Object.entries(requirement.items).every(([id, count]) => hasItem(id, count));
    case 'samples':
      return requirement.ids.every(symbol => state.samples.includes(symbol));
    case 'sample_count':
      return state.samples.length >= requirement.count;
    case 'puzzle':
      return Boolean(state.puzzles[requirement.id]);
    case 'shrine':
      return Boolean(state.shrines[requirement.id]);
    case 'all_shrines':
      return SHRINE_IDS.every(id => state.shrines[id]);
    case 'set':
      return requirement.ids.every(id => Array.isArray(state[requirement.set]) && state[requirement.set].includes(id));
    case 'region':
      return state.discoveredRegions.includes(requirement.id);
    case 'fragment_count':
      return state.periodicFragments.length >= requirement.count;
    case 'turnin':
      return false;
    default:
      return false;
  }
}

function refreshMissionProgress(){
  let changed = false;
  let safety = 0;

  do{
    changed = false;
    safety += 1;
    for(const mission of ALL_MISSIONS){
      const progress = missionState(mission.id);
      if(progress.status !== 'active') continue;
      const stage = mission.stages[progress.stage];
      if(stage.req.type === 'turnin' || !requirementMet(stage.req)) continue;

      if(progress.stage < mission.stages.length - 1){
        progress.stage += 1;
        changed = true;
        toast(`Objetivo atualizado: ${mission.title}`);
      }else{
        completeMission(mission.id, false);
        changed = true;
      }
    }
  }while(changed && safety < 30);

  updateMissionAvailability();
  syncNpcRoutines();
  updateHUD();
  saveProgress();
}

function activateNextMain(completedMission){
  const next = MAIN_MISSIONS.find(mission => mission.order === completedMission.order + 1);
  if(!next) return;
  const progress = missionState(next.id);
  if(progress.status === 'locked'){
    progress.status = 'active';
    progress.stage = 0;
    if(missionState(state.trackedMission)?.status !== 'active') state.trackedMission = next.id;
    toast(`Nova missão principal: ${next.title}`);
  }
}

function completeMission(missionId, showDialogue=true){
  const mission = MISSION_BY_ID[missionId];
  const progress = missionState(missionId);
  if(!mission || !progress || progress.status === 'completed') return false;
  progress.status = 'completed';
  progress.stage = mission.stages.length - 1;
  recordHistory('mission:'+missionId);
  const cutscene = MISSION_SCENES.get(missionId);
  if(cutscene && !state.campaign.seen.includes(cutscene.id)){
    state.campaign.pending.push(cutscene.id);
  }
  grantRewards(mission);
  if(mission.type === 'main') activateNextMain(mission);
  updateMissionAvailability();
  updateHUD();
  saveProgress(true);
  audio.ok();

  if(showDialogue && !cutscene){
    openPagedDialogue(
      mission.type === 'main' ? 'Missão principal concluída' : 'Missão paralela concluída',
      [`${mission.title}\n\n${mission.completion || mission.description}`, `Recompensa registrada. Seus dados já foram salvos no Caderno de Pesquisa.`],
      [{label:'Continuar',className:'good',callback:hidePanel}]
    );
  }else{
    toast(`Missão concluída: ${mission.title}`, 'good');
    if(showDialogue) hidePanel();
  }

  return true;
}

function acceptMission(missionId){
  const mission = MISSION_BY_ID[missionId];
  const progress = missionState(missionId);
  if(!mission || mission.type !== 'side' || progress.status !== 'available') return false;
  progress.status = 'active';
  progress.stage = 0;
  if(mission.acceptItems){
    for(const [itemId, quantity] of Object.entries(mission.acceptItems)) addItem(itemId, quantity);
  }
  state.trackedMission = mission.id;
  refreshMissionProgress();
  saveProgress(true);
  openPagedDialogue(
    mission.title,
    [mission.description, `Objetivo atual:\n${mission.stages[progress.stage].text}`],
    [{label:'Missão aceita',className:'good',callback:hidePanel}]
  );
  return true;
}

function turnInMission(missionId, npcId){
  const mission = MISSION_BY_ID[missionId];
  const progress = missionState(missionId);
  const stage = mission?.stages[progress?.stage];
  if(!mission || progress.status !== 'active' || stage?.req.type !== 'turnin' || stage.req.npc !== npcId) return false;
  return completeMission(missionId, true);
}

function setFlag(flagId, value=true){
  state.flags[flagId] = value;
  refreshMissionProgress();
}

function addToStateSet(setName, value){
  if(!Array.isArray(state[setName])) state[setName] = [];
  if(state[setName].includes(value)) return false;
  state[setName].push(value);
  refreshMissionProgress();
  return true;
}

/* ---------- Mundo autoral determinístico ---------- */

const tiles = new Uint8Array(WORLD_W * WORLD_H);
const solidTiles = new Uint8Array(WORLD_W * WORLD_H);
const worldObjects = [];
const worldObjectById = {};
const bridgeTiles = new Set();
const exteriorMap = {id:'exterior',name:'Campus Periodicum',bounds:[0,0,WORLD_W,WORLD_H],tiles,solidTiles,objects:[],npcs:[]};
const campusMaps = {exterior:exteriorMap};
for(const room of rooms){
  campusMaps[room.id] = {...room,tiles:new Uint8Array(tiles.length),solidTiles:new Uint8Array(tiles.length),objects:[],npcs:[]};
}

function positionInRoom(x,y,room){
  const [tx,ty,w,h] = room.bounds;
  return x >= tx*TILE && y >= ty*TILE && x < (tx+w)*TILE && y < (ty+h)*TILE;
}
const protectedZones = [
  {id:'spawn',x:15,y:9,w:8,h:8},
  {id:'lab',x:7,y:5,w:32,h:21},
  {id:'garden',x:40,y:5,w:35,h:32},
  {id:'forest',x:74,y:4,w:40,h:36},
  {id:'marsh',x:34,y:39,w:46,h:35},
  {id:'ridge',x:79,y:39,w:48,h:39},
  {id:'observatory',x:127,y:10,w:29,h:42}
];

function tileIndex(tx, ty){
  return ty * WORLD_W + tx;
}

function inWorld(tx, ty){
  return tx >= 0 && ty >= 0 && tx < WORLD_W && ty < WORLD_H;
}

function setTile(tx, ty, tileType, solid=SOLID_TILE_TYPES.has(tileType)){
  if(!inWorld(tx, ty)) return;
  const index = tileIndex(tx, ty);
  tiles[index] = tileType;
  solidTiles[index] = solid ? 1 : 0;
}

function getTile(tx,ty,map=exteriorMap){
  return inWorld(tx,ty) ? map.tiles[tileIndex(tx,ty)] : Tile.VOID;
}

function paintRect(tx, ty, width, height, tileType, solid=SOLID_TILE_TYPES.has(tileType)){
  for(let y=ty; y<ty + height; y++){
    for(let x=tx; x<tx + width; x++) setTile(x, y, tileType, solid);
  }
}

function outlineRect(tx, ty, width, height, tileType){
  for(let x=tx; x<tx + width; x++){
    setTile(x, ty, tileType, true);
    setTile(x, ty + height - 1, tileType, true);
  }
  for(let y=ty; y<ty + height; y++){
    setTile(tx, y, tileType, true);
    setTile(tx + width - 1, y, tileType, true);
  }
}

function paintPath(points, thickness=2){
  for(let index=0; index<points.length - 1; index++){
    const start = points[index];
    const end = points[index + 1];
    let x = start[0];
    let y = start[1];
    const dx = Math.sign(end[0] - start[0]);
    const dy = Math.sign(end[1] - start[1]);
    while(x !== end[0] || y !== end[1]){
      paintRect(x, y, thickness, thickness, Tile.PATH, false);
      if(x !== end[0]) x += dx;
      else if(y !== end[1]) y += dy;
    }
    paintRect(end[0], end[1], thickness, thickness, Tile.PATH, false);
  }
}

function addObject(id, type, tx, ty, options={}){
  if(worldObjectById[id]) throw new Error(`Objeto duplicado: ${id}`);
  const object = {
    id,
    type,
    map:options.map || exteriorMap.id,
    tx,
    ty,
    x:tx * TILE,
    y:ty * TILE,
    w:options.w || TILE,
    h:options.h || TILE,
    solid:Boolean(options.solid),
    interactive:options.interactive !== false,
    scannable:Boolean(options.scannable),
    label:options.label || '',
    data:options.data || {},
    layer:options.layer || 1
  };
  worldObjects.push(object);
  worldObjectById[id] = object;
  return object;
}

function addProp(id, type, tx, ty, options={}){
  return addObject(id, type, tx, ty, {...options,interactive:false});
}

function generateWorld(){
  tiles.fill(Tile.GRASS);
  solidTiles.fill(0);
  worldObjects.length = 0;
  for(const key of Object.keys(worldObjectById)) delete worldObjectById[key];
  bridgeTiles.clear();

  for(let x=0; x<WORLD_W; x++){
    setTile(x, 0, Tile.ROCK, true);
    setTile(x, WORLD_H - 1, Tile.ROCK, true);
  }
  for(let y=0; y<WORLD_H; y++){
    setTile(0, y, Tile.ROCK, true);
    setTile(WORLD_W - 1, y, Tile.ROCK, true);
  }

  /* Eixos de navegação entre regiões. */
  paintPath([[20,24],[20,31],[39,31],[39,20],[41,20]], 2);
  paintPath([[20,24],[20,40],[22,44]], 2);
  paintPath([[53,37],[82,37],[82,20],[75,20]], 2);
  paintPath([[82,37],[82,40]], 2);
  paintPath([[124,56],[127,56],[127,32],[128,32]], 2);
  paintPath([[53,39],[82,39]], 1);

  /* Laboratório Central. */
  paintRect(8,6,30,19,Tile.LAB,false);
  outlineRect(8,6,30,19,Tile.WALL);
  for(const tx of [19,20,21]) setTile(tx,24,Tile.LAB,false);
  for(const ty of [19,20]) setTile(37,ty,Tile.LAB,false);
  paintRect(37,19,5,2,Tile.PATH,false);
  outlineRect(27,7,10,9,Tile.WALL);
  setTile(27,12,Tile.LAB,false);
  paintRect(28,8,8,7,Tile.LAB,false);
  paintRect(10,22,25,1,Tile.PATH,false);
  paintRect(11,8,12,1,Tile.PAVING,false);
  paintRect(15,9,4,5,Tile.PAVING,false);
  paintRect(19,20,3,5,Tile.CARPET,false);

  /* Jardim Iônico. */
  paintRect(42,7,31,28,Tile.GARDEN,false);
  outlineRect(41,6,33,30,Tile.FENCE);
  for(const ty of [19,20]) setTile(41,ty,Tile.PATH,false);
  for(const ty of [19,20]) setTile(73,ty,Tile.PATH,false);
  for(const ty of [18,21]) setTile(74,ty,Tile.FENCE);
  paintRect(42,19,31,2,Tile.PATH,false);
  paintRect(56,8,2,26,Tile.PATH,false);
  paintRect(46,24,21,2,Tile.PATH,false);
  paintRect(58,24,5,5,Tile.PAVING,false);
  paintRect(68,14,4,5,Tile.PAVING,false);

  /* Floresta da Blindagem. */
  paintRect(76,6,36,32,Tile.FOREST,false);
  outlineRect(75,5,38,34,Tile.TREE);
  for(const ty of [19,20]) setTile(75,ty,Tile.PATH,false);
  for(const tx of [81,82]) setTile(tx,38,Tile.PATH,false);
  paintPath([[76,20],[91,20],[91,12],[84,12]],2);
  paintPath([[91,20],[104,20],[104,31]],2);
  paintPath([[91,20],[91,31],[82,37]],2);
  for(let layer=0; layer<3; layer++){
    const left = 83 + layer * 3;
    const top = 10 + layer * 3;
    const right = 107 - layer * 3;
    const bottom = 34 - layer * 3;
    for(let x=left; x<=right; x+=4){
      if(getTile(x,top) === Tile.FOREST) setTile(x,top,Tile.TREE,true);
      if(getTile(x,bottom) === Tile.FOREST) setTile(x,bottom,Tile.TREE,true);
    }
    for(let y=top; y<=bottom; y+=4){
      if(getTile(left,y) === Tile.FOREST) setTile(left,y,Tile.TREE,true);
      if(getTile(right,y) === Tile.FOREST) setTile(right,y,Tile.TREE,true);
    }
  }
  paintPath([[84,12],[91,12],[91,20],[104,20],[104,31]],2);

  /* Pântano Isoeletrônico e ilhas. */
  paintRect(35,40,44,33,Tile.WATER,true);
  paintRect(40,48,13,17,Tile.MARSH,false);
  paintRect(43,46,7,4,Tile.MARSH,false);
  paintRect(57,49,10,15,Tile.MARSH,false);
  paintRect(69,47,9,20,Tile.MARSH,false);
  paintRect(51,55,8,3,Tile.BRIDGE,false);
  paintRect(65,55,6,3,Tile.BRIDGE,false);
  paintRect(77,55,4,3,Tile.BRIDGE,false);
  paintRect(42,63,12,2,Tile.MARSH,false);
  for(let y=40; y<=54; y++){
    for(const x of [53,54]) bridgeTiles.add(tileKey(x,y));
  }
  paintRect(51,52,2,3,Tile.BRIDGE,false);
  paintRect(53,38,2,2,Tile.PATH,false);
  setTile(79,56,Tile.PATH,false);

  /* Arquivo Sul. */
  paintRect(9,43,25,24,Tile.ARCHIVE,false);
  outlineRect(9,43,25,24,Tile.ROCK);
  for(const tx of [20,21]) setTile(tx,43,Tile.PATH,false);
  paintRect(19,44,3,22,Tile.PATH,false);
  paintRect(11,54,21,4,Tile.PATH,false);

  /* Crista Periódica. */
  paintRect(80,40,46,37,Tile.RIDGE,false);
  outlineRect(80,40,46,37,Tile.CLIFF);
  for(const ty of [55,56,57]) setTile(80,ty,Tile.RIDGE,false);
  for(const ty of [55,56,57]) setTile(125,ty,Tile.PATH,false);
  for(let x=82; x<124; x++) if(![89,90,101,102].includes(x)) setTile(x,51,Tile.CLIFF,true);
  for(let x=82; x<124; x++) if(![98,99,114,115].includes(x)) setTile(x,63,Tile.CLIFF,true);
  paintPath([[81,56],[89,56],[89,49]],2);
  paintPath([[90,49],[101,49],[101,57],[99,57]],2);
  paintPath([[99,57],[114,57],[114,68]],2);
  paintPath([[114,68],[124,68],[124,56]],2);

  /* Observatório dos Gases Nobres. */
  paintRect(129,12,26,39,Tile.OBSERVATORY,false);
  outlineRect(128,11,28,41,Tile.WALL);
  for(const ty of [31,32,33]) setTile(128,ty,Tile.PATH,false);
  paintRect(129,31,26,3,Tile.PATH,false);
  paintRect(141,14,3,34,Tile.PATH,false);
  outlineRect(139,27,12,12,Tile.WALL);
  for(const tx of [144,145]) setTile(tx,38,Tile.OBSERVATORY,false);
  paintRect(144,33,2,6,Tile.CARPET,false);
  paintRect(132,29,7,5,Tile.PAVING,false);

  addLaboratoryObjects();
  addGardenObjects();
  addForestObjects();
  addMarshObjects();
  addRidgeObjects();
  addObservatoryObjects();
  addArchiveAndWorldObjects();
  addShrines();
  addElementSamples();
  buildInteriors();
  addInteriorFinds();
  addCampusScenery();
  for(const map of Object.values(campusMaps)) map.objects.length = 0;
  for(const object of worldObjects) campusMaps[object.map].objects.push(object);
  for(const map of Object.values(campusMaps)) map.objects.sort((a,b) => a.y - b.y || a.x - b.x);
}

function addInteriorFinds(){
  for(const {id,map,clue,secret} of life.rooms){
    addObject('clue_'+id,'interior_clue',...clue.at,{map,label:'Ler '+clue.title.toLocaleLowerCase('pt-BR'),data:{id,sprite:clue.art}});
    addObject('secret_'+id,'interior_secret',...secret.at,{map,label:secret.label,data:{id,sprite:secret.art}});
  }
}

function addCampusScenery(){
  const sites = [
    ['boatRack',50,39,2,false], ['arch',109,49,5,false], ['arch',114,66,5,false],
    ...rooms.map(room => [...room.facade,true])
  ];
  for(const [sprite,tx,ty,width,solid] of sites){
    addProp(`landmark_${tx}_${ty}`,'scenery',tx,ty,{w:width*TILE,solid,layer:2,data:{sprite}});
  }
  const details = {
    lantern:[[19,24],[22,24],[18,30],[22,38],[36,19],[40,18],[54,19],[68,18],[72,21],[54,43],[54,50],[59,56],[68,56],[79,54],[92,50],[115,62],[127,33],[140,37],[146,38]],
    banner:[[12,7],[22,7],[29,18],[31,18],[43,20],[68,15],[71,15],[84,34],[117,69],[119,69],[123,58],[129,31],[136,31],[143,39],[146,39]],
    pinetree:[[9,28],[27,37],[33,37],[6,18],[4,22],[45,4],[67,4],[77,7],[78,12],[83,8],[90,10],[94,12],[98,14],[103,13],[109,9],[97,24],[108,24],[97,34],[107,34],[110,36],[115,17],[121,28],[123,35],[132,55],[136,58],[11,71],[16,74],[22,72]],
    bush:[[8,26],[12,30],[15,26],[26,31],[31,29],[37,27],[44,11],[45,12],[54,12],[56,15],[59,13],[62,13],[65,12],[70,10],[43,27],[54,28],[57,29],[61,32],[66,33],[72,31],[84,13],[87,26],[91,27],[97,28],[103,29],[104,34],[137,38],[149,39]],
    lily:[[39,46],[38,53],[38,59],[42,69],[49,70],[55,49],[55,53],[55,60],[55,64],[60,69],[68,50],[68,61],[71,69],[76,70]],
    fountain:[[23,28],[57,18],[149,41]],
    flowerBed:[[13,25],[16,26],[26,26],[28,22],[31,24],[11,20],[15,48],[25,53],[46,12],[51,11],[53,14],[58,13],[61,13],[65,17],[67,30],[70,23],[87,28],[90,27],[132,29],[138,34],[148,37]],
    stoneWall:[[6,14],[7,28],[28,17],[32,18],[12,46],[28,48],[82,42],[87,43],[95,52],[104,60],[120,64],[136,27],[147,27]],
    cairn:[[81,54],[86,48],[94,44],[96,50],[103,51],[109,53],[113,55],[109,62],[110,69],[119,64],[124,63],[123,45],[121,73]]
  };
  addProp('front_laboratory_steps','stairs',19,18,{w:32,layer:0});
  for(const [sprite,points] of Object.entries(details)){
    for(const [tx,ty] of points) addProp(`detail_${sprite}_${tx}_${ty}`,'scenery',tx,ty,{layer:sprite === 'lily' || sprite === 'banner' ? 1 : 2,data:{sprite}});
  }
}

function buildInteriors(){
  for(const room of rooms){
    const map = campusMaps[room.id];
    const [left,top,width,height] = room.bounds;
    map.tiles.fill(Tile.VOID);
    map.solidTiles.fill(1);
    for(let y=top; y<top+height; y++){
      for(let x=left; x<left+width; x++){
        const index = tileIndex(x,y);
        const border = x === left || y === top || x === left+width-1 || y === top+height-1;
        map.tiles[index] = room.original ? tiles[index] : border ? Tile.WALL : Tile[room.floor];
        map.solidTiles[index] = room.original ? solidTiles[index] : Number(border);
      }
    }
    if(room.original){
      for(const object of worldObjects){
        if(positionInRoom(object.x,object.y,room)) object.map = room.id;
      }
      paintRect(left,top,width,height,Tile.GRASS,false);
    }
    for(const [id,[tx,ty]] of Object.entries(room.objects || {})){
      const object = worldObjectById[id];
      Object.assign(object,{map:room.id,tx,ty,x:tx*TILE,y:ty*TILE});
    }
    if(room.id === 'lab'){
      for(const [tx,ty] of [[37,19],[37,20],[19,24],[21,24]]){
        map.tiles[tileIndex(tx,ty)] = Tile.WALL;
        map.solidTiles[tileIndex(tx,ty)] = 1;
      }
      paintPath([[20,19],[20,31],[39,31],[39,20]],2);
      paintRect(16,20,10,4,Tile.PAVING,false);
      paintRect(19,17,3,3,Tile.PAVING,false);
      for(let x=10;x<35;x++){
        const index = tileIndex(x,22);
        if(map.tiles[index] === Tile.PATH) map.tiles[index] = Tile.PAVING;
      }
    }else if(room.id === 'archive'){
      paintPath([[20,39],[20,49]],2);
      paintRect(16,49,10,4,Tile.PAVING,false);
    }else if(room.id === 'dome'){
      paintRect(139,27,12,12,Tile.PAVING,false);
      for(let y=14; y<21; y++){
        map.tiles[tileIndex(15,y)] = Tile.CARPET;
      }
    }
    for(const [floor,x,y,w,h] of room.floorBands){
      for(let ty=y; ty<y+h; ty++){
        for(let tx=x; tx<x+w; tx++){
          const index = tileIndex(tx,ty);
          if(!map.solidTiles[index]) map.tiles[index] = Tile[floor];
        }
      }
    }
    const [doorX,doorY] = room.door;
    if(getTile(doorX,doorY) === Tile.TREE) setTile(doorX,doorY,Tile.PATH,false);
    const [arrivalX,arrivalY] = room.landing;
    setTile(arrivalX,arrivalY,Tile.PATH,false);
    const [exitX,exitY] = room.exit;
    map.tiles[tileIndex(exitX,exitY)] = Tile.CARPET;
    map.solidTiles[tileIndex(exitX,exitY)] = 0;
    addObject(`entry_${room.id}`,'portal',doorX,doorY,{
      label:`Entrar · ${room.name}`,solid:true,data:{destination:room.id,arrival:room.entry,dir:room.id === 'archive' ? 'down' : 'up'}
    });
    addObject(`exit_${room.id}`,'portal',exitX,exitY,{
      map:room.id,label:'Sair para o campus',solid:true,data:{destination:'exterior',arrival:room.landing,dir:'down'}
    });
    const furniture = [...room.decor,...room.furnishings];
    furniture.forEach(([sprite,tx,ty,solid=false],index) => addProp(`decor_${room.id}_${index}`,'scenery',tx,ty,{
      map:room.id,solid,layer:['rug','windowFrame','ropeCoil'].includes(sprite) ? 0 : 2,data:{sprite}
    }));
    const {at:[exhibitX,exhibitY],label,sprite,title,text} = room.exhibit;
    addObject(`exhibit_${room.id}`,'exhibit',exhibitX,exhibitY,{
      map:room.id,label,solid:true,data:{sprite,title,text}
    });
  }
  addObject('nursery_ledger','research_log',7,8,{map:'nursery',label:'Ler diário do viveiro',
    data:{title:'Diário de Rosa',text:'As borboletas passam pelas flores da estufa. Hoje deixei a claraboia aberta para elas voltarem ao jardim.'}});
  addObject('boathouse_ledger','research_log',13,5,{map:'boathouse',label:'Ler caderno da balsa',
    data:{title:'Caderno da Balsa',text:'Noa anotou os horários de travessia. Nas margens do pântano, as rãs começam a cantar antes que apareçam as primeiras estrelas.'}});
  addObject('field_wall_note','sign',6,8,{map:'field',label:'Ler quadro do posto',
    data:{text:'MAYA · Compare a contagem de prótons antes de interpretar duas leituras do mesmo elemento.'}});
}

function addLaboratoryObjects(){
  addObject('mission_board','mission_board',11,9,{solid:true,label:'Ler missões'});
  addObject('lab_terminal','lab_terminal',18,10,{solid:true,label:'Usar terminal',scannable:true});
  addObject('supply_cabinet','cabinet',13,16,{solid:true,label:'Abrir armário'});
  addObject('power_relay','relay',34,20,{solid:true,label:'Examinar relé',scannable:true});
  addObject('research_door','gate',27,12,{w:8,h:16,solid:true,label:'Abrir sala',data:{gate:'research_room'}});
  addObject('station_shell','station_shell',30,9,{solid:true,label:'Usar visualizador'});
  addObject('station_compare','station_compare',33,9,{solid:true,label:'Comparar raios'});
  addObject('station_ion','station_ion',30,13,{solid:true,label:'Converter íon'});
  addObject('station_iso','station_iso',33,13,{solid:true,label:'Montar série'});
  addObject('station_trend','station_trend',29,20,{solid:true,label:'Explorar tendências'});
  addObject('station_analyzer','station_analyzer',32,20,{solid:true,label:'Analisar amostras'});
  addObject('side_note_1','note',13,27,{label:'Coletar página'});
  addObject('side_note_2','note',28,27,{label:'Coletar página'});
  addObject('side_note_3','note',25,34,{label:'Coletar página'});
  addObject('broken_sign_1','broken_sign',36,30,{solid:true,label:'Restaurar placa'});
  addObject('campus_sign_central','sign',18,27,{solid:true,label:'Ler placa',data:{text:'LAB CENTRAL ↑  ·  ARQUIVO SUL ↓  ·  JARDIM IÔNICO →'}});

  addProp('lab_shelf_a','shelf',10,13,{solid:true});
  addProp('lab_shelf_b','shelf',10,16,{solid:true});
  addProp('lab_table_a','research_table',20,10,{w:32,solid:true});
  addProp('lab_table_b','research_table',20,17,{w:48,solid:true});
  addProp('lab_glass_a','glassware',21,16);
  addProp('lab_glass_b','glassware',23,16);
  addProp('lab_storage_a','storage',12,20,{solid:true});
  addProp('lab_storage_b','storage',14,20,{solid:true});
  addProp('lab_warning','warning',36,17);
  addProp('lab_cable_a','cable',17,18,{w:32});
  addProp('lab_monitor_a','monitor',24,9);
  addProp('lab_lamp_a','lamp',9,8);
  addProp('lab_lamp_b','lamp',36,8);
  addProp('lab_lamp_c','lamp',9,22);
}

function addGardenObjects(){
  addObject('garden_gate','gate',41,19,{w:16,h:32,solid:true,label:'Examinar portão',data:{gate:'garden'}});
  addObject('garden_gate_panel','gate_panel',39,20,{solid:true,label:'Usar painel'});
  addObject('forest_gate','gate',73,19,{w:16,h:32,solid:true,label:'Examinar passagem',data:{gate:'forest'}});
  addObject('charge_console','charge_console',60,26,{solid:true,label:'Equilibrar cargas'});
  addObject('charge_node_a','charge_node',52,16,{solid:true,label:'Alterar carga',scannable:true,data:{index:0}});
  addObject('charge_node_b','charge_node',59,16,{solid:true,label:'Alterar carga',scannable:true,data:{index:1}});
  addObject('charge_node_c','charge_node',66,16,{solid:true,label:'Alterar carga',scannable:true,data:{index:2}});
  addObject('crystal_pos_1','crystal_positive',47,11,{solid:true,label:'Examinar cristal',scannable:true,data:{charge:1}});
  addObject('crystal_neg_1','crystal_negative',51,31,{solid:true,label:'Examinar cristal',scannable:true,data:{charge:-1}});
  addObject('crystal_pos_2','crystal_positive',64,10,{solid:true,label:'Examinar cristal',scannable:true,data:{charge:2}});
  addObject('crystal_neg_2','crystal_negative',69,31,{solid:true,label:'Examinar cristal',scannable:true,data:{charge:-2}});
  addObject('charge_crate_a','crate',47,26,{solid:true,label:'Empurrar'});
  addObject('charge_crate_b','crate',49,28,{solid:true,label:'Empurrar'});
  addObject('charge_pad_a','pressure_pad',52,26,{interactive:false});
  addObject('charge_pad_b','pressure_pad',52,28,{interactive:false});
  addObject('crate_reset','reset_terminal',44,29,{solid:true,label:'Resetar blocos'});
  addObject('radius_organizer','radius_station',67,24,{solid:true,label:'Organizar raios'});
  addObject('ion_bench','ion_bench',63,15,{solid:true,scannable:true,label:'Usar a oficina de Ícaro'});
  addObject('broken_sign_2','broken_sign',43,33,{solid:true,label:'Restaurar placa'});
  addObject('garden_sign','sign',44,20,{solid:true,label:'Ler placa',data:{text:'JARDIM IÔNICO — cargas opostas se atraem; carga total é soma algébrica.'}});
  addProp('ionic_plant_a','ionic_plant',46,15);
  addProp('ionic_plant_b','ionic_plant',54,10);
  addProp('ionic_plant_c','ionic_plant',62,29);
  addProp('conductor_a','conductor',55,23,{solid:true});
  addProp('conductor_b','conductor',63,23,{solid:true});
  addProp('garden_bench','bench',45,23,{w:32,solid:true});
  addProp('garden_lamp_a','lamp',43,9);
  addProp('garden_lamp_b','lamp',71,33);
}

function addForestObjects(){
  addObject('forest_service_gate','gate',81,38,{w:48,solid:true,label:'Examinar saída sul',data:{gate:'forest'}});
  addObject('forest_notes','research_notes',89,25,{label:'Coletar notas'});
  addObject('field_station','field_station',92,25,{solid:true,label:'Comparar fichas de Maya'});
  addObject('beacon_inner','beacon',92,19,{solid:true,label:'Ativar sinalizador',scannable:true,data:{order:0,layer:'interna'}});
  addObject('beacon_middle','beacon',85,12,{solid:true,label:'Ativar sinalizador',scannable:true,data:{order:1,layer:'média'}});
  addObject('beacon_outer','beacon',104,31,{solid:true,label:'Ativar sinalizador',scannable:true,data:{order:2,layer:'externa'}});
  addObject('scan_firefly_a','firefly_signal',80,10,{label:'Examinar sinal',scannable:true});
  addObject('scan_firefly_b','firefly_signal',108,17,{label:'Examinar sinal',scannable:true});
  addObject('scan_firefly_c','firefly_signal',99,35,{label:'Examinar sinal',scannable:true});
  addObject('forest_log_1','research_log',108,10,{label:'Ler registro',data:{title:'Registro 03',text:'As camadas internas blindam parcialmente os elétrons externos da atração nuclear.'}});
  addObject('forest_emblem','emblem',78,34,{label:'Coletar emblema'});
  addObject('periodic_fragment_2','periodic_fragment',110,34,{label:'Coletar fragmento'});
  addObject('broken_sign_3','broken_sign',79,22,{solid:true,label:'Restaurar placa'});
  addObject('forest_sign','sign',77,17,{solid:true,label:'Ler placa',data:{text:'FLORESTA DA BLINDAGEM — siga do sinal interno ao externo.'}});
  addProp('forest_camp','camp',81,28,{solid:true});
  addProp('forest_mushroom_a','mushroom',87,30);
  addProp('forest_mushroom_b','mushroom',106,13);
}

function addMarshObjects(){
  addObject('bridge_console','bridge_console',52,38,{solid:true,label:'Energizar ponte'});
  addObject('marsh_east_marker','marker',72,52,{interactive:false});
  addObject('iso_console','iso_console',76,56,{solid:true,label:'Resolver portão'});
  addObject('ridge_gate','gate',79,55,{w:16,h:48,solid:true,label:'Examinar portão',data:{gate:'ridge'}});
  addObject('marsh_log_1','research_log',48,62,{label:'Ler registro',data:{title:'Registro 07',text:'Espécies isoeletrônicas têm o mesmo número de elétrons, não necessariamente a mesma carga.'}});
  addObject('periodic_fragment_3','periodic_fragment',41,52,{label:'Coletar fragmento'});
  addObject('periodic_fragment_4','periodic_fragment',62,61,{label:'Coletar fragmento'});
  addObject('marsh_core_piece','stable_core_piece',75,65,{label:'Coletar peça'});
  addObject('marsh_sign','sign',42,46,{solid:true,label:'Ler placa',data:{text:'PÂNTANO ISOELETRÔNICO — conte elétrons: e⁻ = Z − carga.'}});
  addProp('marsh_reed_a','reeds',38,45);
  addProp('marsh_reed_b','reeds',55,66);
  addProp('marsh_reed_c','reeds',68,45);
}

function addRidgeObjects(){
  addObject('ridge_east_gate','gate',125,55,{h:48,solid:true,label:'Examinar passagem da crista',data:{gate:'ridge_exit'}});
  addObject('ridge_station_1','ridge_station',88,47,{solid:true,label:'Ativar estação',scannable:true,data:{index:1}});
  addObject('ridge_station_2','ridge_station',99,57,{solid:true,label:'Ativar estação',scannable:true,data:{index:2}});
  addObject('ridge_station_3','ridge_station',114,68,{solid:true,label:'Ativar estação',scannable:true,data:{index:3}});
  addObject('ridge_log_1','research_log',121,44,{label:'Ler registro',data:{title:'Registro 11',text:'Em um período, o aumento de Z efetiva tende a contrair o raio da esquerda para a direita.'}});
  addObject('periodic_fragment_5','periodic_fragment',84,70,{label:'Coletar fragmento'});
  addObject('periodic_fragment_6','periodic_fragment',121,72,{label:'Coletar fragmento'});
  addObject('ridge_emblem','emblem',103,42,{label:'Coletar emblema'});
  addObject('broken_sign_4','broken_sign',123,57,{solid:true,label:'Restaurar placa'});
  addObject('ridge_sign','sign',82,55,{solid:true,label:'Ler placa',data:{text:'CRISTA PERIÓDICA — o raio aumenta ↓ e ←.'}});
  addProp('ridge_mineral_a','mineral',85,44,{solid:true});
  addProp('ridge_mineral_b','mineral',107,59,{solid:true});
  addProp('ridge_mineral_c','mineral',118,66,{solid:true});
  addProp('ridge_stairs_a','stairs',89,51,{w:32});
  addProp('ridge_stairs_b','stairs',98,63,{w:32});
  addProp('ridge_stairs_c','stairs',114,63,{w:32});
}

function addObservatoryObjects(){
  addObject('observatory_gate','gate',128,31,{w:16,h:48,solid:true,label:'Abrir observatório',data:{gate:'observatory'}});
  addObject('campus_core','campus_core',145,31,{w:32,h:32,solid:true,label:'Estabilizar núcleo',scannable:true});
  addObject('return_tram','tram',131,35,{w:32,h:32,solid:true,label:'Embarcar no bonde'});
  addObject('aux_telescope','telescope',135,17,{w:32,h:32,solid:true,label:'Examinar telescópio'});
  addObject('lens_cabinet','cabinet',152,44,{solid:true,label:'Abrir armário',data:{lens:true}});
  addObject('discovery_map','discovery_map',132,43,{w:32,solid:true,label:'Ver descobertas'});
  addObject('observatory_log_1','research_log',151,15,{label:'Ler registro',data:{title:'Registro 18',text:'Camadas completas explicam a baixa reatividade típica dos gases nobres no modelo introdutório.'}});
  addObject('observatory_emblem','emblem',153,48,{label:'Coletar emblema'});
  addObject('observatory_core_piece','stable_core_piece',130,48,{label:'Coletar peça'});
  addProp('telescope_main','telescope',148,18,{w:32,h:32,solid:true});
  addProp('stable_core_a','stable_core',133,29,{solid:true});
  addProp('stable_core_b','stable_core',151,36,{solid:true});
  addProp('observatory_console_a','monitor',132,14,{solid:true});
  addProp('observatory_console_b','monitor',150,42,{solid:true});
  addProp('observatory_lamp_a','lamp',130,13);
  addProp('observatory_lamp_b','lamp',153,13);
}

function addArchiveAndWorldObjects(){
  addObject('maintenance_keycard_pickup','maintenance_keycard',28,62,{label:'Coletar cartão'});
  addObject('archive_log_1','research_log',13,48,{label:'Ler registro',data:{title:'Registro 01',text:'O Campus Periodicum foi projetado para ensinar tendências por exploração, não por memorização isolada.'}});
  addObject('archive_log_2','research_log',30,46,{label:'Ler registro',data:{title:'Registro 12',text:'Valores de raio dependem do método de medida; aqui usamos aproximações didáticas coerentes com o simulador.'}});
  addObject('periodic_fragment_1','periodic_fragment',12,63,{label:'Coletar fragmento'});
  addObject('archive_emblem','emblem',31,64,{label:'Coletar emblema'});
  addObject('archive_core_piece','stable_core_piece',12,45,{label:'Coletar peça'});
  addObject('archive_terminal','terminal',29,54,{solid:true,label:'Usar terminal'});
  addObject('archive_sign','sign',17,45,{solid:true,label:'Ler placa',data:{text:'ARQUIVO SUL — registros opcionais e treinamento de grupos/períodos.'}});
  addProp('archive_shelf_a','shelf',11,50,{solid:true});
  addProp('archive_shelf_b','shelf',31,50,{solid:true});
  addProp('archive_table','research_table',24,55,{w:32,solid:true});

  addObject('central_log','research_log',38,35,{label:'Ler registro',data:{title:'Bilhete na guarita',text:'Dalton pediu que cada bancada anotasse o método ao lado do seu valor de raio. Misturar as leituras já deu problema na exposição passada. — Lina'}});
  addObject('central_emblem','emblem',6,36,{label:'Coletar emblema'});
  addProp('central_bench','bench',27,31,{w:32,solid:true});
  addProp('central_lamp_a','lamp',15,31);
  addProp('central_lamp_b','lamp',31,31);
}

function addShrines(){
  const shrineData = [
    ['shrine_trend','trend',30,20,'Tendências do Raio'],
    ['shrine_ions','ions',70,16,'Jardim Iônico'],
    ['shrine_iso','iso',46,52,'Selo das Águas'],
    ['shrine_zeff','zeff',84,35,'Blindagem'],
    ['shrine_period2','period2',118,69,'Selo das Trilhas'],
    ['shrine_mix','mix',123,60,'Selo das Seis Estações']
  ];
  for(const [objectId, shrineId, tx, ty, title] of shrineData){
    addObject(objectId,'shrine',tx,ty,{solid:true,label:'Ativar santuário',scannable:true,data:{shrineId,title}});
  }
}

function addElementSamples(){
  const placements = {
    H:[13,28], He:[141,19], Li:[48,17], Be:[86,54], B:[82,13], C:[25,19],
    N:[101,29], O:[34,28], F:[68,29], Ne:[147,27], Na:[56,11], Mg:[95,55],
    Al:[111,58], Si:[101,69], P:[105,17], S:[47,56], Cl:[73,63], Ar:[146,42]
  };
  for(const element of ELEMENTS){
    const [tx,ty] = placements[element.symbol];
    addObject(`sample_${element.symbol}`,'element_sample',tx,ty,{
      label:'Coletar amostra',
      scannable:true,
      data:{symbol:element.symbol}
    });
  }
}

generateWorld();

/* ---------- Entidades, colisão e movimento ---------- */

const keys = Object.create(null);
const touchDirections = new Map();

function movementInput(){
  let left = keys.a || keys.arrowleft;
  let right = keys.d || keys.arrowright;
  let up = keys.w || keys.arrowup;
  let down = keys.s || keys.arrowdown;
  for(const direction of touchDirections.values()){
    const [x,y] = DIRECTION_OFFSETS[direction];
    left ||= x < 0;
    right ||= x > 0;
    up ||= y < 0;
    down ||= y > 0;
  }
  const x = Number(Boolean(right))-Number(Boolean(left));
  const y = Number(Boolean(down))-Number(Boolean(up));
  return [x,y];
}

function directionForInput(x,y){
  const vertical = y < 0 ? 'up' : y > 0 ? 'down' : '';
  const horizontal = x < 0 ? 'left' : x > 0 ? 'right' : '';
  return vertical && horizontal ? vertical+'-'+horizontal : vertical || horizontal;
}

class Entity {
  constructor(x, y, width, height){
    this.x = x;
    this.y = y;
    this.w = width;
    this.h = height;
  }
  get cx(){ return this.x + this.w / 2; }
  get cy(){ return this.y + this.h / 2; }
}

class Player extends Entity {
  constructor(x, y){
    super(x, y, 12, 12);
    this.speed = 76;
    this.vx = 0;
    this.vy = 0;
    this.dir = state.player.dir || 'down';
    this.map = state.player.map;
    this.step = 0;
    this.footfall = 0;
    this.anim = 0;
    this.blinkTimer = 0;
    this.regionCheckTimer = 0;
  }

  update(dt){
    if(!gameStarted || panelOpen()) return;
    const [inputX,inputY] = movementInput();
    const magnitude = Math.hypot(inputX,inputY);
    const response = 1-Math.exp(-(magnitude ? 20 : 27)*dt);
    const targetSpeed = magnitude ? this.speed/magnitude : 0;
    if(magnitude) this.dir = directionForInput(inputX,inputY);
    this.vx += (inputX*targetSpeed-this.vx)*response;
    this.vy += (inputY*targetSpeed-this.vy)*response;
    if(!inputX && Math.abs(this.vx) < .05) this.vx = 0;
    if(!inputY && Math.abs(this.vy) < .05) this.vy = 0;

    const previousX = this.x;
    const previousY = this.y;
    this.moveBy(this.vx*dt,this.vy*dt);

    const traveled = distance(previousX,previousY,this.x,this.y);
    const moving = traveled > dt*5;
    if(moving){
      this.footfall += traveled;
      if(this.footfall >= 14){
        this.footfall -= 14;
        audio.step(surfaceForStep(this.cx,this.cy,campusMaps[this.map]));
      }
    }
    if(moving){
      this.step += traveled/11;
      this.anim = Math.floor(this.step) % 2;
      if(!state.settings.reducedMotion && hash2(Math.floor(timeSec * 30), Math.floor(this.x + this.y)) % 23 === 0){
        spawnDust(this);
      }
    }else{
      this.step = 0;
      this.anim = 0;
    }

    this.blinkTimer += dt;
    if(this.blinkTimer > 3.2 + (hash2(Math.floor(timeSec), 17) % 16) / 10) this.blinkTimer = 0;

    this.regionCheckTimer += dt;
    if(this.regionCheckTimer >= 0.18){
      this.regionCheckTimer = 0;
      discoverCurrentRegion();
      checkWorldProgressTriggers();
    }
  }

  moveBy(dx,dy,blocked=collidesRect){
    if(!dx && !dy) return;
    const position = {x:this.x+dx,y:this.y+dy,w:this.w,h:this.h};
    if(!blocked(position)){
      this.x += dx;
      this.y += dy;
      return;
    }

    this.slideAxis('x',dx,blocked);
    this.slideAxis('y',dy,blocked);
  }

  slideAxis(axis,delta,blocked){
    if(!delta) return;
    const bounds = {x:this.x,y:this.y,w:this.w,h:this.h};
    const start = bounds[axis];
    bounds[axis] = start+delta;
    if(!blocked(bounds)){
      this[axis] = bounds[axis];
      return;
    }

    let safe = 0;
    let contact = 1;
    for(let step=0; step<5; step++){
      const fraction = (safe+contact)/2;
      bounds[axis] = start+delta*fraction;
      if(blocked(bounds)) contact = fraction;
      else safe = fraction;
    }
    this[axis] = start+delta*safe;
    this['v'+axis] = 0;
  }
}

function lastStoryEntry(entries){
  return entries?.findLast(entry => missionCompleted(entry.after));
}

class NPCEntity extends Entity {
  constructor(definition){
    super(definition.tx * TILE + 2, definition.ty * TILE + 2, 12, 12);
    this.definition = definition;
    this.map = definition.map;
    this.phase = (hash2(definition.tx, definition.ty) % 628) / 100;
    this.dir = 'down';
    this.routine = null;
    this.path = [];
    this.stopIndex = 0;
    this.wait = 0;
    this.blockedFor = 0;
    this.moving = false;
  }

  get activity(){
    const stop = this.routine?.stops[this.stopIndex];
    if(!stop || this.path.length || Math.floor(this.cx/TILE) !== stop.x || Math.floor(this.cy/TILE) !== stop.y) return '';
    return stop.activity;
  }

  syncRoutine(reset){
    const person = life.people[this.definition.id];
    const routine = lastStoryEntry(person?.shifts) || person;
    if(!routine || (!reset && routine === this.routine)) return;

    const map = routine.map || this.definition.map;
    const enteringMap = map !== this.map;
    const {x,y} = routine.stops[0];
    if(enteringMap){
      const oldMap = campusMaps[this.map];
      oldMap.npcs.splice(oldMap.npcs.indexOf(this),1);
      this.map = map;
      campusMaps[map].npcs.push(this);
    }

    this.routine = routine;
    this.stopIndex = 0;
    this.wait = 7 + this.phase*.7;
    this.moving = false;
    if(reset || enteringMap || state.settings.reducedMotion){
      this.x = x*TILE+2;
      this.y = y*TILE+2;
      this.path = [];
    }else{
      this.moveToStop(0);
    }
  }

  moveToStop(index){
    this.stopIndex = index;
    this.blockedFor = 0;
    const {x,y} = this.routine.stops[index];
    this.path = walkPath(blockedWalkTiles(campusMaps[this.map]),this,
      (tx,ty) => tx === x && ty === y);
    if(this.path.length) return;
    if(Math.floor(this.cx/TILE) === x && Math.floor(this.cy/TILE) === y) return;
    this.wait = 2;
  }

  face(entity){
    const dx = entity.cx-this.cx;
    const dy = entity.cy-this.cy;
    this.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  }

  update(dt){
    this.moving = false;
    if(!this.routine || state.settings.reducedMotion) return;
    if(!this.path.length){
      this.wait -= dt;
      if(this.wait > 0) return;
      this.moveToStop((this.stopIndex+1)%this.routine.stops.length);
      return;
    }

    const {tx,ty} = this.path[0];
    const dx = tx*TILE+2-this.x;
    const dy = ty*TILE+2-this.y;
    const length = Math.hypot(dx,dy);
    const pace = Math.min(1,dt*27/Math.max(.001,length));
    const step = {x:this.x+dx*pace,y:this.y+dy*pace,w:this.w,h:this.h};
    const map = campusMaps[this.map];
    const occupants = [player,...map.npcs];
    const occupied = occupants.some(actor => actor !== this && intersects(step,actor) &&
      distance(step.x,step.y,actor.x,actor.y) < distance(this.x,this.y,actor.x,actor.y));
    if(occupied || collidesWithMap(step,map)){
      this.blockedFor += dt;
      if(this.blockedFor > 2.5){
        this.path = [];
        this.wait = 1.5+this.phase*.4;
      }
      return;
    }
    this.blockedFor = 0;

    this.face({cx:tx*TILE+8,cy:ty*TILE+8});
    this.x = step.x;
    this.y = step.y;
    this.moving = true;
    if(pace === 1){
      this.path.shift();
      if(!this.path.length) this.wait = 7+this.phase*.7;
    }
  }
}

class Particle {
  constructor(x, y, color){
    this.x = x;
    this.y = y;
    const seed = hash2(Math.floor(x * 10), Math.floor(y * 10), Math.floor(timeSec * 100));
    this.vx = ((seed % 200) / 200 - 0.5) * 14;
    this.vy = -((seed >>> 8) % 100) / 10;
    this.alpha = 1;
    this.age = 0;
    this.life = 0.45;
    this.color = color;
  }
  update(dt){
    this.age += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 20 * dt;
    this.alpha = 1 - this.age / this.life;
  }
}

const player = new Player(state.player.x, state.player.y);
const npcEntities = residentDefinitions.map(definition => new NPCEntity(definition));
for(const npc of npcEntities) campusMaps[npc.map].npcs.push(npc);
const npcEntityById = Object.fromEntries(npcEntities.map(entity => [entity.definition.id, entity]));
const particles = [];

function syncNpcRoutines(reset=false){
  for(const npc of npcEntities) npc.syncRoutine(reset);
}

function spawnDust(entity){
  const tx = Math.floor(entity.cx / TILE);
  const ty = Math.floor(entity.cy / TILE);
  const tile = getTile(tx,ty,campusMaps[player.map]);
  if([Tile.GRASS,Tile.LAB,Tile.PATH,Tile.GARDEN,Tile.FOREST,Tile.RIDGE,Tile.ARCHIVE].includes(tile)){
    const color = tile === Tile.LAB ? '#555c78' : tile === Tile.RIDGE ? '#666c81' : '#2d6743';
    if(particles.length < 70) particles.push(new Particle(entity.cx, entity.y + entity.h, color));
  }
}

function sampleTilesForRect(rect){
  const left = Math.floor(rect.x / TILE);
  const right = Math.floor((rect.x + rect.w - 1) / TILE);
  const top = Math.floor(rect.y / TILE);
  const bottom = Math.floor((rect.y + rect.h - 1) / TILE);
  const output = [];
  for(let ty=top; ty<=bottom; ty++){
    for(let tx=left; tx<=right; tx++) output.push({tx,ty});
  }
  return output;
}

function tileIsSolid(tx,ty,map=campusMaps[player.map]){
  if(!inWorld(tx,ty)) return true;
  if(map === exteriorMap && getTile(tx,ty,map) === Tile.WATER && bridgeTiles.has(tileKey(tx,ty))){
    return !state.flags.bridge_open;
  }
  return Boolean(map.solidTiles[tileIndex(tx,ty)]);
}

function objectCollected(object){
  return state.collectedObjects.includes(object.id);
}

function objectIsVisible(object){
  if(object.type === 'element_sample'){
    return !state.samples.includes(object.data.symbol);
  }
  if([
    'note','research_notes','research_log','periodic_fragment','emblem',
    'stable_core_piece','maintenance_keycard'
  ].includes(object.type)){
    return !objectCollected(object);
  }
  return true;
}

function gateIsOpen(object){
  switch(object.data.gate){
    case 'research_room':
      return Boolean(state.flags.research_room_open || missionCompleted('main_04'));
    case 'garden':
      return Boolean(state.flags.garden_gate_open);
    case 'forest':
      return Boolean(state.puzzles.charge_balance && (state.shrines.ions || missionCompleted('main_07')));
    case 'ridge':
      return Boolean(state.puzzles.isoelectronic_gate);
    case 'ridge_exit':
      return missionCompleted('main_13');
    case 'observatory':
      return Boolean(state.flags.observatory_gate_open);
    default:
      return false;
  }
}

function objectIsSolid(object){
  if(!objectIsVisible(object)) return false;
  if(object.type === 'gate') return !gateIsOpen(object);
  return object.solid;
}

function objectRect(object){
  if(object.type === 'crate'){
    const stored = state.cratePositions[object.id];
    if(stored) return {x:stored.tx * TILE,y:stored.ty * TILE,w:object.w,h:object.h};
  }
  return object;
}

function collidesRect(rect, ignoreObjectId=''){
  const map = campusMaps[player.map];
  return collidesWithMap(rect,map,ignoreObjectId) || map.npcs.some(npc => intersects(rect,npc));
}

function collidesWithMap(rect,map,ignoreObjectId=''){
  for(const tile of sampleTilesForRect(rect)){
    if(tileIsSolid(tile.tx,tile.ty,map)) return true;
  }

  for(const object of map.objects){
    if(object.id === ignoreObjectId || !objectIsSolid(object)) continue;
    if(intersects(rect, objectRect(object))) return true;
  }

  return false;
}

function ensureSafePlayerPosition(){
  if(Number.isFinite(player.x) && Number.isFinite(player.y) && !collidesRect(player)) return;
  const room = roomById[player.map];
  Object.assign(player,room ? {x:room.entry[0]*TILE+2,y:room.entry[1]*TILE+2} : SPAWN,{vx:0,vy:0});
  if(collidesRect(player)) Object.assign(player,SPAWN);
}

function travelTo(map,[tx,ty],dir='up',arrivalSound='wood'){
  const from = player.map;
  clearMovement();
  Object.assign(player,{map,x:tx*TILE+2,y:ty*TILE+2,dir});
  ensureSafePlayerPosition();
  particles.length = 0;
  hidePanel();
  recordInteriorVisit();
  discoverCurrentRegion();
  saveProgress(true);
  if(from !== player.map){
    audio.door(arrivalSound);
    toast(campusMaps[player.map].id === 'exterior' ? 'De volta ao campus' : campusMaps[player.map].name);
    document.getElementById('sceneCurtain').animate?.(
      [{opacity:.86},{opacity:0}],{duration:state.settings.reducedMotion ? 0 : 280,easing:'ease-out'}
    );
  }
}

/* ---------- Câmera ---------- */

const camera = {x:0,y:0,zoom:1,vx:0,vy:0,vzoom:0,map:''};

function fitViewport(){
  const width = cvs.clientWidth;
  const height = cvs.clientHeight;
  if(!width || !height) return;
  const zoom = clamp(height/360,1.35,3);
  VW = Math.ceil(width/zoom);
  VH = Math.ceil(height/zoom);
  const density = clamp(Math.round(Math.min(width/VW,height/VH)*(window.devicePixelRatio || 1)),1,PLAYER_SPRITE_DENSITY);
  if(cvs.width !== VW*density || cvs.height !== VH*density){
    cvs.width = VW*density;
    cvs.height = VH*density;
  }
  ctx.setTransform(density,0,0,density,0,0);
  ctx.imageSmoothingEnabled = false;
}

function cameraAxis(focus,view,start,span){
  if(view >= span) return start+(span-view)/2;
  return clamp(focus-view/2,start,start+span-view);
}

function dampCamera(current,velocity,target,dt){
  const angularSpeed = 9;
  const gap = current-target;
  const offset = (velocity+angularSpeed*gap)*dt;
  const decay = Math.exp(-angularSpeed*dt);
  return [target+(gap+offset)*decay,(velocity-angularSpeed*offset)*decay];
}

function updateCamera(){
  const stage = activeScene;
  const map = campusMaps[stage?.map || player.map];
  const snap = camera.map !== map.id || state.settings.reducedMotion;
  const targetZoom = stage?.zoom || 1;
  if(snap || !stage){
    camera.zoom = targetZoom;
    camera.vzoom = 0;
  }else{
    [camera.zoom,camera.vzoom] = dampCamera(camera.zoom,camera.vzoom,targetZoom,dtGlobal);
  }

  const [tx,ty,w,h] = map.bounds;
  const focus = stage ? sceneFocus(stage) : player;
  const width = VW/camera.zoom;
  const height = VH/camera.zoom;
  const targetX = stage ? cameraAxis(focus.cx,width,tx*TILE-48,w*TILE+96) :
    cameraAxis(focus.cx,width,tx*TILE,w*TILE);
  const targetY = stage ? cameraAxis(focus.cy+height*.15,height,ty*TILE-32,h*TILE+150) :
    cameraAxis(focus.cy,height,ty*TILE,h*TILE);
  if(stage && !snap){
    [camera.x,camera.vx] = dampCamera(camera.x,camera.vx,targetX,dtGlobal);
    [camera.y,camera.vy] = dampCamera(camera.y,camera.vy,targetY,dtGlobal);
  }else{
    camera.x = lerp(camera.x,targetX,snap ? 1 : .19);
    camera.y = lerp(camera.y,targetY,snap ? 1 : .19);
    camera.vx = 0;
    camera.vy = 0;
  }
  camera.map = map.id;
}

/* ---------- Sprites procedurais ---------- */

const spriteCanvas = document.createElement('canvas');
spriteCanvas.width = 16;
spriteCanvas.height = 16;
const spriteCtx = spriteCanvas.getContext('2d');
spriteCtx.imageSmoothingEnabled = false;

function spriteRect(x, y, width, height, color){
  spriteCtx.fillStyle = color;
  spriteCtx.fillRect(x, y, width, height);
}

const playerSpriteCanvas = document.createElement('canvas');
playerSpriteCanvas.width = PLAYER_SPRITE_SIZE;
playerSpriteCanvas.height = PLAYER_SPRITE_SIZE;
const playerSpriteCtx = playerSpriteCanvas.getContext('2d');

function playerSpriteRect(x,y,width,height,color){
  const density = PLAYER_SPRITE_DENSITY;
  playerSpriteCtx.fillStyle = color;
  playerSpriteCtx.fillRect(x*density,y*density,width*density,height*density);
}

function characterColor(character,key){
  return CHARACTER_OPTIONS[key].choices[character[key]][1];
}

function paintCharacterOutfit(character,side,back,trim){
  const coat = characterColor(character,'coat');
  const dark = '#44353c';
  playerSpriteRect(4,8,8,5,coat);
  playerSpriteRect(3,9,1,3,coat);
  playerSpriteRect(12,9,1,3,coat);
  switch(character.uniform){
    case 'classic':
      playerSpriteRect(7,8,2,1,trim);
      playerSpriteRect(4,12.5,8,.25,'#31233455');
      if(!back) playerSpriteRect(9.25,9.75,1.5,.25,trim);
      break;
    case 'lab':
      playerSpriteRect(4,13,8,1,coat);
      if(!back){
        playerSpriteRect(7,8,2,6,dark);
        playerSpriteRect(9,10,2,1,trim);
        playerSpriteRect(9,10.75,2,.25,'#3a293b88');
        playerSpriteRect(7.25,9.75,.25,3,'#eec8a299');
      }
      break;
    case 'jacket':
      playerSpriteRect(4,12,8,1,dark);
      playerSpriteRect(3,10,1,2,trim);
      playerSpriteRect(12,10,1,2,trim);
      if(!back){
        playerSpriteRect(7,8,1,4,trim);
        playerSpriteRect(7.25,8.25,.5,1,'#44353c');
        playerSpriteRect(9,10.75,2,.25,trim);
        playerSpriteRect(5,10.75,1.5,.25,trim);
      }
      break;
    case 'apron':
      playerSpriteRect(5,8,1,2,trim);
      playerSpriteRect(10,8,1,2,trim);
      playerSpriteRect(5,10,6,4,back ? coat : trim);
      playerSpriteRect(7,11,2,1,dark);
      playerSpriteRect(6,12.75,4,.25,'#563a45aa');
      playerSpriteRect(5.5,10.5,.25,2.75,'#fff0c880');
      break;
    case 'vest':
      playerSpriteRect(3,9,2,3,dark);
      playerSpriteRect(11,9,2,3,dark);
      playerSpriteRect(5,11,6,1,trim);
      if(!back) playerSpriteRect(7,8,2,5,dark);
      break;
    case 'hoodie':
      playerSpriteRect(5,8,6,2,trim);
      if(!back){
        playerSpriteRect(6,11,4,1,dark);
        playerSpriteRect(7,9,.25,1.5,'#f0d9ad');
        playerSpriteRect(8.75,9,.25,1.25,'#f0d9ad');
      }
      break;
    case 'raincoat':
      playerSpriteRect(3.5,9,9,4.75,coat);
      playerSpriteRect(3.25,12.5,9.5,1.5,coat);
      playerSpriteRect(5,8,6,1,trim);
      playerSpriteRect(3.5,13.25,9,.5,trim);
      if(!back){
        playerSpriteRect(7.5,8.5,.5,4.75,dark);
        for(const y of [9.5,10.75,12]) playerSpriteRect(7.75,y,.5,.5,trim);
      }
      break;
    case 'coveralls':
      playerSpriteRect(5,8,1,3,trim);
      playerSpriteRect(10,8,1,3,trim);
      playerSpriteRect(5,10,6,3,trim);
      playerSpriteRect(5,13,2.25,1.5,coat);
      playerSpriteRect(8.75,13,2.25,1.5,coat);
      if(!back){
        playerSpriteRect(5.25,9.25,.5,.5,dark);
        playerSpriteRect(10.25,9.25,.5,.5,dark);
        playerSpriteRect(7,11,2,.25,dark);
        playerSpriteRect(7.25,11.75,1.5,.25,'#f0d9ad');
      }
      break;
    case 'cardigan':
      playerSpriteRect(4,12,8,1,trim);
      playerSpriteRect(3,11.5,1,.75,trim);
      playerSpriteRect(12,11.5,1,.75,trim);
      if(!back){
        playerSpriteRect(7,8,2,1.75,trim);
        playerSpriteRect(7.75,9.75,.5,2.25,dark);
        for(const y of [10,10.75,11.5]) playerSpriteRect(7.75,y,.5,.25,'#e7b788');
      }
      break;
    case 'tunic':
      playerSpriteRect(4,11.5,8,2.5,coat);
      playerSpriteRect(4,13.25,8,.5,trim);
      playerSpriteRect(5.5,8,5,1.25,trim);
      playerSpriteRect(3,10.5,1,.5,trim);
      playerSpriteRect(12,10.5,1,.5,trim);
      if(!back){
        playerSpriteRect(7.75,9.5,.5,1.75,trim);
        playerSpriteRect(7.25,10,.5,.5,trim);
        playerSpriteRect(8.25,10,.5,.5,trim);
      }
      break;
  }
}

function paintCharacterGear(character,side,back){
  const bag = characterColor(character,'bagColor');
  const accent = characterColor(character,'accessoryColor');
  const edge = '#49323f';
  const stitch = '#f5d6ad99';
  const strap = side < 0 ? 10 : 5;
  const pocket = side < 0 ? 2.5 : 10.5;
  switch(character.bag){
    case 'backpack':
      playerSpriteRect(back ? 5 : strap,8,back ? 6 : 1,5,bag);
      if(back){
        playerSpriteRect(5.5,8.5,5,.25,stitch);
        playerSpriteRect(5.5,11,5,.5,edge);
        playerSpriteRect(6.25,11.5,3.5,1,bag);
        playerSpriteRect(9.25,11,.5,.75,'#f7e4b0');
        playerSpriteRect(6.5,12.25,3,.25,stitch);
      }else{
        playerSpriteRect(strap+.25,10.25,.5,.75,stitch);
      }
      break;
    case 'satchel':
      playerSpriteRect(strap,8,1,2,bag);
      playerSpriteRect(pocket,10,3.25,3,bag);
      playerSpriteRect(pocket+.25,10.75,2.75,.25,edge);
      playerSpriteRect(pocket+1.25,10.75,.75,.75,'#ead19c');
      playerSpriteRect(pocket+.25,12.5,2.75,.25,stitch);
      break;
    case 'kit':
      playerSpriteRect(4,12,8,1,edge);
      playerSpriteRect(pocket,11,3,3,bag);
      playerSpriteRect(pocket+.25,11.5,2.5,.25,edge);
      playerSpriteRect(pocket+1.25,11.75,.5,.5,stitch);
      break;
    case 'toolbox': {
      const x = side < 0 ? 1 : 10.5;
      playerSpriteRect(x+1.25,10.75,2.5,.75,edge);
      playerSpriteRect(x+1.75,11,.25,.5,stitch);
      playerSpriteRect(x,11.5,4.5,2.75,bag);
      playerSpriteRect(x+.25,12.25,4,.25,edge);
      playerSpriteRect(x+1.75,12,.75,.75,'#e5c18b');
      playerSpriteRect(x+.25,13.75,4,.25,stitch);
      break;
    }
    case 'tube': {
      const x = side < 0 ? 2.75 : 11.25;
      playerSpriteRect(strap,8,1,4,bag);
      playerSpriteRect(x,8.25,1.75,6,bag);
      playerSpriteRect(x-.25,8.25,2.25,.75,edge);
      playerSpriteRect(x-.25,13.5,2.25,.75,edge);
      playerSpriteRect(x+.25,9.5,.25,3.5,stitch);
      break;
    }
  }

  switch(character.accessory){
    case 'scarf': {
      playerSpriteRect(5,8,6,1,accent);
      const end = back || side > 0 ? 5 : 10;
      playerSpriteRect(end,9,1.5,2.25,accent);
      playerSpriteRect(end+.25,10.75,1,.25,edge);
      for(const x of [0,.5,1]) playerSpriteRect(end+x,11.25,.25,.5,accent);
      break;
    }
    case 'badge':
      if(!back){
        playerSpriteRect(9.25,9.25,2,2,edge);
        playerSpriteRect(9.5,10,1.5,.25,accent);
        playerSpriteRect(10,9.5,.25,1.5,accent);
        playerSpriteRect(10.75,9.75,.25,.25,'#fff0c8');
      }
      break;
    case 'pendant':
      if(!back){
        playerSpriteRect(6.5,8,.25,1,'#d9bba1');
        playerSpriteRect(9.25,8,.25,1,'#d9bba1');
        playerSpriteRect(6.75,9,2.5,.25,'#d9bba1');
        playerSpriteRect(7.5,9.25,1,1.5,accent);
        playerSpriteRect(7.75,9.5,.25,.5,'#fff0c8');
      }
      break;
    case 'bowtie':
      if(!back){
        playerSpriteRect(6,8,1.5,1.5,accent);
        playerSpriteRect(8.5,8,1.5,1.5,accent);
        playerSpriteRect(7.5,8.5,1,.75,accent);
        playerSpriteRect(7.75,8.5,.5,.5,stitch);
      }
      break;
  }
}

function paintCharacterHead(character,side,back,blinking,trim){
  const skin = characterColor(character,'skin');
  const hair = characterColor(character,'hair');
  const head = 5+side;
  const end = side > 0 ? head-2 : head+5;
  const haircut = character.haircut;
  if(haircut === 'long'){
    const left = head-1.75;
    const right = head+5.75;
    const strand = back ? 2 : side ? 1.25 : 1.75;
    playerSpriteRect(left,3,strand+.5,7.75,hair);
    playerSpriteRect(left-.5,6,strand+.5,4.25,hair);
    playerSpriteRect(right,3,strand+.5,8.25,hair);
    playerSpriteRect(right+.75,5.75,strand,5,hair);
    playerSpriteRect(right+.25,10.75,strand,1,hair);
  }else if(haircut === 'bob'){
    playerSpriteRect(head-1,5,8,3,hair);
  }
  if(haircut === 'tied') playerSpriteRect(end,4,3,5,hair);
  if(haircut === 'braids'){
    playerSpriteRect(head-1,6,2,4,hair);
    playerSpriteRect(head+5,6,2,4,hair);
  }
  playerSpriteRect(head,2,6,6,skin);
  if(haircut === 'shaved'){
    if(back) playerSpriteRect(head,2,6,2,hair);
  }else{
    playerSpriteRect(head-1,2,8,back ? 5 : 2,hair);
    if(haircut === 'wavy' || haircut === 'coils'){
      playerSpriteRect(head,1,6,2,hair);
      playerSpriteRect(head-1,3,2,2,hair);
      playerSpriteRect(head+5,3,2,2,hair);
    }
    if(haircut === 'coils'){
      playerSpriteRect(head-2,2,2,2,hair);
      playerSpriteRect(head+6,2,2,2,hair);
      playerSpriteRect(head+2,0,3,2,hair);
    }
    if(haircut === 'long'){
      playerSpriteRect(head-.75,1.25,7.5,2.5,hair);
      playerSpriteRect(head+4,3.25,2.25,1,hair);
      playerSpriteRect(head-.75,4.25,.75,3.25,hair);
      if(back) playerSpriteRect(head-.5,4,7,5.25,hair);
      playerSpriteRect(head-1.5,4.5,.25,4,'#f0c99955');
      playerSpriteRect(head+6.5,6,.25,4,'#f0c99955');
    }
    if(haircut === 'bun') playerSpriteRect(head+2,0,4,2,hair);
    if(haircut === 'bob') playerSpriteRect(end+(side > 0 ? 1 : 0),4,2,3,hair);
  }

  if(!back){
    if(!blinking){
      if(side <= 0) playerSpriteRect(head+1,5,1,1,'#28212a');
      if(side >= 0) playerSpriteRect(head+4,5,1,1,'#28212a');
    }
    switch(character.face){
      case 'freckles': {
        const shade = character.skin === 'ebony' ? '#bd8061' : '#804b3e';
        if(side <= 0){
          playerSpriteRect(head+.5,6.5,.25,.25,shade);
          playerSpriteRect(head+1.25,7,.5,.5,shade);
          playerSpriteRect(head+2,7.25,.25,.25,shade);
        }
        if(side >= 0){
          playerSpriteRect(head+4,7.25,.25,.25,shade);
          playerSpriteRect(head+4.5,6.75,.5,.5,shade);
          playerSpriteRect(head+5.5,7,.25,.25,shade);
        }
        break;
      }
      case 'bandage':
        playerSpriteRect(head+2.5,6,2,1,'#f3ddaa');
        playerSpriteRect(head+3.25,6.25,.5,.5,'#c28b73');
        break;
      case 'beard': {
        const jaw = head+(side < 0 ? .25 : side > 0 ? 2 : 1);
        const width = side ? 3.75 : 4;
        playerSpriteRect(jaw,6.75,.75,1.25,hair);
        playerSpriteRect(jaw+width-.75,6.75,.75,1.25,hair);
        playerSpriteRect(jaw+.25,7.75,width-.5,1,hair);
        playerSpriteRect(jaw+.75,8.75,width-1.5,.5,hair);
        playerSpriteRect(jaw+(side ? 1.25 : 1.5),7.25,1,.25,'#855746');
        break;
      }
      case 'paint':
        playerSpriteRect(head,6,1,1,trim);
        playerSpriteRect(head+5,6,1,1,trim);
        break;
    }
  }

  paintCharacterHeadwear(character,head,side,back);
}

function paintCharacterHeadwear(character,head,side,back){
  const accent = characterColor(character,'accessoryColor');
  const cap = characterColor(character,'hatColor');
  const shine = '#fff0c8';
  const seam = '#48303eaa';
  if(!back){
    if(character.accessory === 'glasses'){
      playerSpriteRect(head-.25,4.5,6.5,.5,accent);
      playerSpriteRect(head,5,.5,.75,accent);
      playerSpriteRect(head+5.5,5,.5,.75,accent);
      playerSpriteRect(head+.25,4.5,.25,.25,shine);
      playerSpriteRect(head+5.5,4.5,.25,.25,shine);
    }else if(character.accessory === 'round'){
      const lenses = side < 0 ? [head+.25] : side > 0 ? [head+3.25] : [head+.25,head+3.25];
      for(const x of lenses){
        playerSpriteRect(x+.5,4.5,1.5,.25,accent);
        playerSpriteRect(x+.5,6.25,1.5,.25,accent);
        playerSpriteRect(x+.25,4.75,.25,1.5,accent);
        playerSpriteRect(x+2,4.75,.25,1.5,accent);
      }
      if(!side) playerSpriteRect(head+2.5,5.25,1,.25,accent);
    }else if(character.accessory === 'goggles'){
      const lenses = side < 0 ? [head] : side > 0 ? [head+3] : [head,head+3];
      for(const x of lenses){
        playerSpriteRect(x,4.25,3,2.25,accent);
        playerSpriteRect(x+.5,4.75,2,1.25,'#595066');
        playerSpriteRect(x+.75,5,1.25,.25,'#cce1c7');
        playerSpriteRect(x+2.25,5.5,.25,.25,shine);
      }
    }
  }
  if(character.accessory === 'earring'){
    const ear = side > 0 ? head-.75 : head+6;
    playerSpriteRect(ear,6.25,.5,.75,accent);
    playerSpriteRect(ear-.25,7,.75,.75,accent);
    playerSpriteRect(ear,7,.25,.25,shine);
  }else if(character.accessory === 'headphones'){
    playerSpriteRect(head-1,2,8,.75,accent);
    for(const x of [head-1.5,head+6.25]){
      playerSpriteRect(x,4.25,1.25,2.75,accent);
      playerSpriteRect(x+.25,4.75,.75,1.75,'#483740');
      playerSpriteRect(x+.25,5,.25,1,'#eeccaa');
    }
  }

  switch(character.hat){
    case 'beret':
      playerSpriteRect(head-1,1,8,2,cap);
      playerSpriteRect(head+4,0,2,1,cap);
      playerSpriteRect(head,2.5,6,.25,seam);
      break;
    case 'cap':
      playerSpriteRect(head,1,6,2,cap);
      playerSpriteRect(head+(side < 0 ? -2 : 0),3,8,1,cap);
      playerSpriteRect(head+.25,3.5,5.5,.25,seam);
      if(!back) playerSpriteRect(head+2.75,1.5,.5,.5,shine);
      break;
    case 'sunhat':
      playerSpriteRect(head,0,6,2,cap);
      playerSpriteRect(head-3,2,12,1,cap);
      playerSpriteRect(head,1.25,6,.5,seam);
      playerSpriteRect(head+4,1.25,.5,.5,shine);
      playerSpriteRect(head-2.5,2.25,11,.25,'#ffeac880');
      break;
    case 'beanie':
      playerSpriteRect(head,0,6,2,cap);
      playerSpriteRect(head-1,2,8,2,cap);
      playerSpriteRect(head,3,6,.25,seam);
      for(const offset of [.5,1.5,2.5,3.5,4.5,5.5]) playerSpriteRect(head+offset,3.25,.25,.5,seam);
      break;
    case 'bucket':
      playerSpriteRect(head,0,6,2.75,cap);
      playerSpriteRect(head-1.5,2,9,1.25,cap);
      playerSpriteRect(head-2,3,10,.75,cap);
      playerSpriteRect(head-.75,2.25,7.5,.25,seam);
      playerSpriteRect(head+4.25,1.5,.25,.25,shine);
      break;
    case 'headband':
      playerSpriteRect(head-.75,3.25,7.5,.75,cap);
      if(back) playerSpriteRect(head+3.75,4,1,1.5,cap);
      playerSpriteRect(head-.5,3.25,7,.25,'#f5d6ad99');
      break;
    case 'clip': {
      const x = side < 0 ? head+.5 : head+4.5;
      playerSpriteRect(x+.5,2.25,.5,1.75,cap);
      playerSpriteRect(x,2.75,1.5,.5,cap);
      playerSpriteRect(x+.5,2.75,.25,.25,shine);
      break;
    }
  }
}

function paintPlayerSprite(character,direction,frame,blinking){
  playerSpriteCtx.clearRect(0,0,PLAYER_SPRITE_SIZE,PLAYER_SPRITE_SIZE);
  const side = direction.endsWith('left') ? -1 : direction.endsWith('right') ? 1 : 0;
  const back = direction.startsWith('up');
  const trim = characterColor(character,'trim');
  const pants = characterColor(character,'pants');
  const stride = frame%2;
  playerSpriteRect(5,13+stride,2,2,pants);
  playerSpriteRect(9,14-stride,2,2,pants);
  playerSpriteRect(5,15,2,1,'#30232d');
  playerSpriteRect(9,15,2,1,'#30232d');
  paintCharacterOutfit(character,side,back,trim);
  paintCharacterGear(character,side,back);
  paintCharacterHead(character,side,back,blinking,trim);
}

function drawPlayerSprite(screenX,screenY,direction,frame,blinking){
  paintPlayerSprite(state.character,direction,frame,blinking);
  ctx.drawImage(playerSpriteCanvas,activeScene ? screenX : Math.round(screenX),activeScene ? screenY : Math.round(screenY),16,16);
}

function drawNPCSprite(npc, screenX, screenY){
  const definition = npc.definition;
  spriteCtx.clearRect(0,0,16,16);
  const side = npc.dir === 'left' ? -1 : npc.dir === 'right' ? 1 : 0;
  const headX = 5+side;
  spriteRect(headX,2,6,6,definition.skin);
  spriteRect(4,8,8,6,definition.coat);
  const stride = npc.moving && (npc.inScene || !panelOpen()) && !state.settings.reducedMotion ? Math.floor(timeSec*7+npc.phase)%2 : 0;
  spriteRect(5,13+stride,2,2,'#786675');
  spriteRect(9,14-stride,2,2,'#786675');

  switch(definition.style){
    case 'professor':
      spriteRect(4,1,8,2,'#dce2ef');
      spriteRect(7,8,2,5,definition.accent);
      break;
    case 'assistant':
      spriteRect(4,1,8,3,'#392d2f');
      spriteRect(3,8,2,5,definition.accent);
      break;
    case 'technician':
      spriteRect(3,1,10,2,'#dca85d');
      spriteRect(11,8,2,5,definition.accent);
      spriteRect(4,10,2,2,'#473f36');
      break;
    case 'student':
      spriteRect(5,1,6,2,'#25283c');
      spriteRect(3,9,2,3,definition.accent);
      break;
    case 'researcher':
      spriteRect(3,1,10,2,'#55785f');
      spriteRect(11,3,2,2,'#55785f');
      spriteRect(6,9,4,1,definition.accent);
      break;
    case 'scientist':
      spriteRect(4,1,8,2,'#d3d6e8');
      spriteRect(4,4,2,1,'#4f5879');
      spriteRect(10,4,2,1,'#4f5879');
      spriteRect(7,8,2,5,definition.accent);
      break;
    case 'caretaker':
      spriteRect(4,1,8,3,'#6b4b3d');
      spriteRect(3,9,2,4,definition.accent);
      spriteRect(12,10,1,5,'#8d6c43');
      break;
  }

  if(npc.dir === 'up'){
    const hairColor = ['scientist','professor'].includes(definition.style) ? '#dce2ef' : '#42313a';
    spriteRect(5,3,6,4,hairColor);
    spriteRect(7,8,2,5,definition.coat);
  }else if(side){
    spriteRect(side > 0 ? headX+4 : headX+1,5,1,1,'#2d2635');
  }else{
    spriteRect(6,5,1,1,'#2d2635');
    spriteRect(9,5,1,1,'#2d2635');
  }
  ctx.drawImage(spriteCanvas,npc.inScene ? screenX : Math.round(screenX),npc.inScene ? screenY : Math.round(screenY),16,16);

}

/* ---------- Renderização do mapa ---------- */

let timeSec = 0;
let dtGlobal = 0.016;
let currentInteractionTarget = null;
let currentScanTarget = null;

function drawTile(tx,ty,screenX,screenY,map){
  const tile = getTile(tx,ty,map);
  const hash = hash2(tx,ty);
  switch(tile){
    case Tile.GRASS:
      ctx.fillStyle = ['#192f24','#192f24','#1b3225','#172d22'][(hash >>> 5)&3];
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#294831';
      if((hash & 3) === 0){
        const bladeX = 4+((hash >> 4)&7);
        ctx.fillRect(screenX+bladeX,screenY+7,1,3);
        ctx.fillRect(screenX+bladeX-2,screenY+8,2,1);
        ctx.fillRect(screenX+bladeX+1,screenY+9,2,1);
      }
      if((hash&15) === 7){
        ctx.fillStyle = '#233d2b';
        ctx.fillRect(screenX+4,screenY+12,8,2);
        ctx.fillRect(screenX+7,screenY+11,3,1);
      }
      if((hash & 15) === 1){
        ctx.fillStyle = '#ffd66b';
        ctx.fillRect(screenX + 10,screenY + 4,1,1);
      }
      if((hash & 31) === 9){
        ctx.fillStyle = '#5c6174';
        ctx.fillRect(screenX + 3,screenY + 11,2,1);
      }
      break;
    case Tile.ROCK:
      ctx.fillStyle = '#262a45';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#343b62';
      ctx.fillRect(screenX + 3,screenY + 9,3,2);
      ctx.fillRect(screenX + 10,screenY + 4,2,1);
      break;
    case Tile.WATER: {
      const wave = state.settings.reducedMotion ? 0 : Math.sin((tx + ty) * .7 + timeSec * 2.2);
      ctx.fillStyle = wave > 0 ? '#0c3c68' : '#0a2346';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = 'rgba(200,230,255,.18)';
      ctx.fillRect(screenX + (wave > 0 ? 3 : 1),screenY + 3,5,1);
      if((hash & 7) === 0) ctx.fillRect(screenX + 10,screenY + 11,3,1);
      break;
    }
    case Tile.LAB:
      ctx.fillStyle = (tx+ty)%2 ? '#3a3846' : '#3e3b49';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#332e3a';
      ctx.fillRect(screenX,screenY+15,TILE,1);
      ctx.fillRect(screenX+15,screenY,1,TILE);
      if((hash&7) === 0){
        ctx.fillStyle = '#55505d';
        ctx.fillRect(screenX+3,screenY+5,3,1);
        ctx.fillRect(screenX+10,screenY+10,2,1);
      }
      break;
    case Tile.PATH:
      ctx.fillStyle = (hash&3) === 2 ? '#50483d' : '#494336';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#6b6150';
      if((hash & 3) === 0) ctx.fillRect(screenX + 4,screenY + 5,2,1);
      if((hash & 7) === 1) ctx.fillRect(screenX + 11,screenY + 12,1,1);
      break;
    case Tile.GARDEN:
      if(map !== exteriorMap){
        ctx.fillStyle = (tx+ty)%2 ? '#435454' : '#52635a';
        ctx.fillRect(screenX,screenY,TILE,TILE);
        ctx.fillStyle = '#293b37';
        ctx.fillRect(screenX,screenY+15,TILE,1);
        ctx.fillRect(screenX+15,screenY,1,TILE);
        break;
      }
      ctx.fillStyle = '#123526';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#1b5439';
      if((hash & 3) === 0) ctx.fillRect(screenX + 8,screenY + 4,1,3);
      if((hash & 15) === 2){
        ctx.fillStyle = '#68dca4';
        ctx.fillRect(screenX + 4,screenY + 10,1,1);
      }
      break;
    case Tile.FOREST:
      ctx.fillStyle = '#0e251f';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#17372b';
      if((hash & 3) === 0) ctx.fillRect(screenX + 5,screenY + 6,2,2);
      if((hash & 31) === 4){
        ctx.fillStyle = '#728b65';
        ctx.fillRect(screenX + 11,screenY + 12,2,1);
      }
      break;
    case Tile.MARSH:
      ctx.fillStyle = '#193f42';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#2a5b50';
      if((hash & 3) === 0) ctx.fillRect(screenX + 4,screenY + 9,4,1);
      break;
    case Tile.RIDGE:
      ctx.fillStyle = '#34394f';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#474d68';
      if((hash & 3) === 0) ctx.fillRect(screenX + 3,screenY + 4,4,2);
      if((hash & 15) === 5){
        ctx.fillStyle = '#7c829c';
        ctx.fillRect(screenX + 11,screenY + 11,2,2);
      }
      break;
    case Tile.OBSERVATORY:
      ctx.fillStyle = '#30344e';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#434a70';
      ctx.fillRect(screenX,screenY + 15,TILE,1);
      ctx.fillRect(screenX + 15,screenY,1,TILE);
      if((hash & 15) === 0){
        ctx.fillStyle = '#6cf';
        ctx.fillRect(screenX + 7,screenY + 7,1,1);
      }
      break;
    case Tile.WALL:
      ctx.fillStyle = '#20243b';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#39405f';
      ctx.fillRect(screenX,screenY,TILE,3);
      ctx.fillRect(screenX + 2,screenY + 6,12,2);
      ctx.fillStyle = '#151827';
      ctx.fillRect(screenX,screenY + 14,TILE,2);
      if(map !== exteriorMap){
        ctx.fillStyle = map.floor === 'GARDEN' ? '#789081' : '#8d716e';
        ctx.fillRect(screenX,screenY,TILE,1);
        ctx.fillStyle = map.floor === 'GARDEN' ? '#273d3a' : '#44323e';
        ctx.fillRect(screenX,screenY+8,TILE,6);
        ctx.fillStyle = '#ad8c72';
        ctx.fillRect(screenX,screenY+13,TILE,1);
      }
      break;
    case Tile.FENCE:
      ctx.fillStyle = '#11251a';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#506454';
      ctx.fillRect(screenX + 3,screenY + 1,3,15);
      ctx.fillRect(screenX + 10,screenY + 1,3,15);
      ctx.fillRect(screenX,screenY + 5,TILE,2);
      ctx.fillRect(screenX,screenY + 11,TILE,2);
      break;
    case Tile.CLIFF:
      ctx.fillStyle = '#22263a';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#555b76';
      ctx.fillRect(screenX,screenY,TILE,4);
      ctx.fillStyle = '#30354c';
      ctx.fillRect(screenX + 3,screenY + 6,3,8);
      ctx.fillRect(screenX + 10,screenY + 7,2,6);
      break;
    case Tile.BRIDGE:
      drawBridgeTile(screenX,screenY);
      break;
    case Tile.ARCHIVE:
      ctx.fillStyle = (hash&3) === 3 ? '#594039' : '#513a36';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#724d42';
      ctx.fillRect(screenX,screenY+7,TILE,1);
      ctx.fillRect(screenX+((ty&1)?4:12),screenY+1,1,7);
      ctx.fillStyle = '#48332f';
      ctx.fillRect(screenX,screenY+15,TILE,1);
      ctx.fillRect(screenX+((ty&1)?12:4),screenY+8,1,7);
      break;
    case Tile.TREE:
      ctx.fillStyle = '#0b1915';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#4b3828';
      ctx.fillRect(screenX + 7,screenY + 9,3,7);
      ctx.fillStyle = '#173c2b';
      ctx.fillRect(screenX + 2,screenY + 2,12,10);
      ctx.fillStyle = '#24553a';
      ctx.fillRect(screenX + 5,screenY,6,4);
      break;
    case Tile.PAVING:
      ctx.fillStyle = (hash & 3) === 1 ? '#414a60' : '#354156';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#596376';
      ctx.fillRect(screenX,screenY,TILE,1);
      ctx.fillStyle = '#283142';
      ctx.fillRect(screenX + (ty % 2 ? 15 : 7),screenY,1,TILE);
      break;
    case Tile.MOSAIC: {
      const glaze = ({
        lab:['#665560','#b6a093'],greenhouse:['#455f53','#a6b48d'],nursery:['#54674f','#c0b282'],
        boathouse:['#545753','#ad8a67'],dome:['#58516c','#c0a272']
      })[map.id] || ['#6d5550','#c0a272'];
      ctx.fillStyle = glaze[0];
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#3e3943';
      ctx.fillRect(screenX,screenY,16,1);
      ctx.fillRect(screenX,screenY,1,16);
      ctx.fillStyle = glaze[1];
      const motif = (tx+ty)%2 ? [[7,4,1,8],[4,7,8,1]] : [[2,2,2,1],[12,2,2,1],[2,12,2,1],[12,12,2,1]];
      for(const [x,y,w,h] of motif) ctx.fillRect(screenX+x,screenY+y,w,h);
      break;
    }
    case Tile.PLANK:
      ctx.fillStyle = (hash&3) === 1 ? '#725342' : '#664737';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#8a6348';
      ctx.fillRect(screenX,screenY+2,16,1);
      ctx.fillRect(screenX+3,screenY+10,9,1);
      ctx.fillStyle = '#49352e';
      ctx.fillRect(screenX,screenY+7,16,1);
      ctx.fillRect(screenX,screenY+15,16,1);
      ctx.fillRect(screenX+(tx%2 ? 4 : 12),screenY+8,1,7);
      break;
    case Tile.CARPET:
      ctx.fillStyle = '#433a58';
      ctx.fillRect(screenX,screenY,TILE,TILE);
      ctx.fillStyle = '#6e5275';
      ctx.fillRect(screenX + 2,screenY,12,TILE);
      ctx.fillStyle = '#c89f7c';
      ctx.fillRect(screenX + 2,screenY,1,TILE);
      ctx.fillRect(screenX + 13,screenY,1,TILE);
      if(ty % 2 === 0) ctx.fillRect(screenX + 7,screenY + 6,2,3);
      break;
  }
}

function drawBridgeTile(screenX, screenY){
  ctx.fillStyle = '#0b2942';
  ctx.fillRect(screenX,screenY,TILE,TILE);
  ctx.fillStyle = '#76583c';
  for(let offset=1; offset<TILE; offset+=4) ctx.fillRect(screenX + 1,screenY + offset,TILE - 2,3);
  ctx.fillStyle = '#aa7c4c';
  ctx.fillRect(screenX + 2,screenY + 2,1,TILE - 4);
  ctx.fillRect(screenX + 13,screenY + 2,1,TILE - 4);
}

function drawDynamicBridge(gx, gy){
  if(!state.flags.bridge_open) return;
  for(const key of bridgeTiles){
    const [tx,ty] = key.split(',').map(Number);
    const screenX = tx * TILE - gx;
    const screenY = ty * TILE - gy;
    if(screenX < -TILE || screenY < -TILE || screenX > VW || screenY > VH) continue;
    drawBridgeTile(screenX,screenY);
  }
}

function drawWorldObject(object, gx, gy){
  if(!objectIsVisible(object)) return;
  const rect = objectRect(object);
  const x = Math.round(rect.x - gx);
  const y = Math.round(rect.y - gy);
  if(x + rect.w < -24 || y + rect.h < -24 || x > VW + 24 || y > VH + 90) return;
  const pulse = state.settings.reducedMotion ? 0.5 : Math.sin(timeSec * 3 + object.tx) * .5 + .5;

  switch(object.type){
    case 'portal':
      window.CAMPUS_ART.draw(ctx,'doorMarker',x+rect.w/2,y+rect.h-2);
      break;
    case 'exhibit':
    case 'interior_clue':
    case 'interior_secret':
    case 'scenery':
      window.CAMPUS_ART.draw(ctx,object.data.sprite,x+rect.w/2,y+12);
      break;
    case 'field_station':
    case 'ion_bench':
      window.CAMPUS_ART.draw(ctx,'field',x+rect.w/2,y+rect.h);
      break;
    case 'tram':
      window.CAMPUS_ART.draw(ctx,'tram',x+rect.w/2,y+rect.h);
      break;
    case 'mission_board':
      ctx.fillStyle = '#71533b'; ctx.fillRect(x+2,y+2,12,12);
      ctx.fillStyle = '#d9d0a6'; ctx.fillRect(x+4,y+3,8,8);
      ctx.fillStyle = '#44506d'; ctx.fillRect(x+5,y+5,6,1); ctx.fillRect(x+5,y+8,5,1);
      break;
    case 'lab_terminal':
    case 'terminal':
      ctx.fillStyle = '#1b2038'; ctx.fillRect(x+1,y+1,14,14);
      ctx.fillStyle = '#6cf'; ctx.fillRect(x+3,y+3,10,7);
      ctx.fillStyle = '#0a2630'; ctx.fillRect(x+4,y+4,8,5);
      ctx.fillStyle = pulse > .45 ? '#76e39f' : '#2f7251'; ctx.fillRect(x+5,y+6,6,2);
      break;
    case 'cabinet':
      ctx.fillStyle = '#4a5269'; ctx.fillRect(x+1,y,14,16);
      ctx.fillStyle = '#707a94'; ctx.fillRect(x+3,y+2,10,5); ctx.fillRect(x+3,y+9,10,5);
      ctx.fillStyle = '#ffd66b'; ctx.fillRect(x+10,y+6,1,1); ctx.fillRect(x+10,y+12,1,1);
      break;
    case 'relay':
      ctx.fillStyle = '#33384c'; ctx.fillRect(x,y,16,16);
      ctx.fillStyle = state.puzzles.lab_repair ? '#76e39f' : '#ff6b6b'; ctx.fillRect(x+3,y+3,4,4);
      ctx.fillStyle = '#ffd66b'; ctx.fillRect(x+10,y+4,2,8);
      ctx.fillStyle = '#191d2c'; ctx.fillRect(x+3,y+10,5,3);
      break;
    case 'gate':
      if(gateIsOpen(object)){
        ctx.fillStyle = '#76e39f'; ctx.fillRect(x+7,y,2,Math.min(rect.h,48));
        ctx.fillStyle = '#183728'; ctx.fillRect(x+5,y+4,6,2);
      }else{
        ctx.fillStyle = '#596078';
        for(let yy=0; yy<rect.h; yy+=8) ctx.fillRect(x+1,y+yy,14,3);
        ctx.fillStyle = '#2a2f49'; ctx.fillRect(x+4,y,3,rect.h); ctx.fillRect(x+10,y,3,rect.h);
        ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x+7,y+Math.floor(rect.h/2)-2,3,3);
      }
      break;
    case 'gate_panel':
    case 'bridge_console':
    case 'iso_console':
    case 'charge_console':
    case 'reset_terminal':
      ctx.fillStyle = '#22283e'; ctx.fillRect(x+1,y+1,14,14);
      ctx.fillStyle = object.type === 'charge_console' ? '#ffd66b' : '#6cf'; ctx.fillRect(x+3,y+3,10,7);
      ctx.fillStyle = '#0b0f1c'; ctx.fillRect(x+5,y+5,6,3);
      ctx.fillStyle = pulse > .4 ? '#76e39f' : '#315b47'; ctx.fillRect(x+5,y+12,2,2);
      break;
    case 'station_shell':
    case 'station_compare':
    case 'station_ion':
    case 'station_iso':
    case 'station_trend':
    case 'station_analyzer':
    case 'radius_station':
    case 'ridge_station':
      ctx.fillStyle = '#262c47'; ctx.fillRect(x+1,y+1,14,14);
      ctx.fillStyle = state.stations.includes(object.id) ? '#76e39f' : '#6cf'; ctx.fillRect(x+3,y+3,10,6);
      ctx.fillStyle = '#0b0f1c'; ctx.fillRect(x+5,y+5,6,2);
      ctx.fillStyle = '#7c849d'; ctx.fillRect(x+4,y+11,8,3);
      break;
    case 'shrine': {
      const complete = Boolean(state.shrines[object.data.shrineId]);
      ctx.fillStyle = '#262a45'; ctx.fillRect(x,y,16,16);
      ctx.fillStyle = complete ? '#76e39f' : '#6cf'; ctx.fillRect(x+3,y+3,10,10);
      ctx.fillStyle = '#0a0b12'; ctx.fillRect(x+6,y+6,4,4);
      ctx.fillStyle = complete ? '#dfffea' : '#ccd'; ctx.font = '7px monospace';
      ctx.fillText(complete ? '✔' : '?',x-2,y-2);
      break;
    }
    case 'element_sample': {
      const element = ELEMENT_BY_SYMBOL[object.data.symbol];
      ctx.fillStyle = '#1a2034'; ctx.fillRect(x+3,y+2,10,13);
      ctx.fillStyle = '#6cf'; ctx.fillRect(x+4,y+3,8,8);
      ctx.fillStyle = '#0d2432'; ctx.fillRect(x+5,y+4,6,6);
      ctx.fillStyle = '#e7eaf6'; ctx.font = '6px monospace'; ctx.textAlign = 'center';
      ctx.fillRect(x+7,y+6,2,2); ctx.textAlign = 'left';
      ctx.fillStyle = pulse > .5 ? '#76e39f' : '#3d7658'; ctx.fillRect(x+6,y+13,4,1);
      break;
    }
    case 'crystal_positive':
    case 'crystal_negative':
      ctx.fillStyle = object.type === 'crystal_positive' ? '#ff8d6b' : '#69baff';
      ctx.fillRect(x+6,y+1,4,14); ctx.fillRect(x+3,y+5,10,7);
      ctx.fillStyle = '#eef6ff'; ctx.fillRect(x+7,y+3,2,5);
      ctx.fillStyle = '#172033'; ctx.font = '7px monospace';
      ctx.fillText(object.type === 'crystal_positive' ? '+' : '−',x+5,y+12);
      break;
    case 'charge_node': {
      const values = state.flags.chargeNodeStates || PUZZLE_DEFAULTS.charge_balance;
      const charge = values[object.data.index] ?? 0;
      ctx.fillStyle = '#22283d'; ctx.fillRect(x,y,16,16);
      ctx.fillStyle = charge > 0 ? '#ff8d6b' : charge < 0 ? '#69baff' : '#8b93aa';
      ctx.fillRect(x+3,y+3,10,10);
      ctx.fillStyle = '#0a0b12'; ctx.font = '8px monospace';
      ctx.fillText(charge > 0 ? '+' : charge < 0 ? '−' : '0',x+5,y+11);
      break;
    }
    case 'beacon': {
      const active = state.beacons.includes(object.id);
      ctx.fillStyle = '#33453e'; ctx.fillRect(x+5,y+6,6,10);
      ctx.fillStyle = active ? '#76e39f' : '#6cf'; ctx.fillRect(x+3,y+2,10,6);
      if(active || pulse > .55){
        ctx.fillStyle = active ? 'rgba(118,227,159,.25)' : 'rgba(102,204,255,.18)';
        ctx.fillRect(x,y,16,12);
      }
      break;
    }
    case 'firefly_signal':
      ctx.fillStyle = '#173526'; ctx.fillRect(x+6,y+8,4,5);
      ctx.fillStyle = state.scanned.includes(object.id) ? '#76e39f' : '#c8f9a2';
      ctx.fillRect(x+7,y+4,2,2);
      if(pulse > .45) ctx.fillRect(x+5,y+3,6,1);
      break;
    case 'note':
    case 'research_notes':
    case 'research_log':
      ctx.fillStyle = '#d5cda7'; ctx.fillRect(x+3,y+3,10,11);
      ctx.fillStyle = '#77715d'; ctx.fillRect(x+5,y+6,6,1); ctx.fillRect(x+5,y+9,5,1);
      if(object.type === 'research_notes'){ ctx.fillStyle = '#76e39f'; ctx.fillRect(x+11,y+3,2,2); }
      break;
    case 'periodic_fragment':
      ctx.fillStyle = '#4d7fa3'; ctx.fillRect(x+3,y+3,10,10);
      ctx.fillStyle = '#b5e4ff'; ctx.fillRect(x+5,y+5,3,3); ctx.fillRect(x+9,y+9,2,2);
      break;
    case 'emblem':
      ctx.fillStyle = '#ffd66b'; ctx.fillRect(x+6,y+2,4,12); ctx.fillRect(x+2,y+6,12,4);
      ctx.fillStyle = '#6e5821'; ctx.fillRect(x+7,y+5,2,5);
      break;
    case 'stable_core_piece':
      ctx.fillStyle = '#76e39f'; ctx.fillRect(x+4,y+3,8,10);
      ctx.fillStyle = '#c7ffe0'; ctx.fillRect(x+6,y+5,4,5);
      ctx.fillStyle = '#264f39'; ctx.fillRect(x+7,y+7,2,2);
      break;
    case 'maintenance_keycard':
      ctx.fillStyle = '#76e39f'; ctx.fillRect(x+2,y+5,12,8);
      ctx.fillStyle = '#233b33'; ctx.fillRect(x+4,y+7,4,2);
      ctx.fillStyle = '#ffd66b'; ctx.fillRect(x+11,y+6,1,5);
      break;
    case 'broken_sign':
    case 'sign':
      ctx.fillStyle = '#6d5138'; ctx.fillRect(x+7,y+8,3,8);
      ctx.fillStyle = object.type === 'broken_sign' && !state.repairedSigns.includes(object.id) ? '#60443a' : '#536778';
      ctx.fillRect(x+1,y+1,14,9);
      ctx.fillStyle = object.type === 'broken_sign' && !state.repairedSigns.includes(object.id) ? '#ff6b6b' : '#d9efff';
      ctx.fillRect(x+4,y+4,8,1);
      if(object.type === 'broken_sign' && !state.repairedSigns.includes(object.id)) ctx.fillRect(x+8,y+1,1,8);
      break;
    case 'crate':
      ctx.fillStyle = '#78583c'; ctx.fillRect(x+1,y+1,14,14);
      ctx.fillStyle = '#a77a4c'; ctx.fillRect(x+3,y+3,10,2); ctx.fillRect(x+3,y+11,10,2);
      ctx.fillStyle = '#493729'; ctx.fillRect(x+7,y+5,2,6);
      ctx.fillRect(x+3,y+7,10,2);
      break;
    case 'pressure_pad': {
      const occupied = crateOnPad(object);
      ctx.fillStyle = occupied ? '#2c6b4a' : '#2a2f49'; ctx.fillRect(x+1,y+1,14,14);
      ctx.fillStyle = occupied ? '#76e39f' : '#5f6780'; ctx.fillRect(x+4,y+4,8,8);
      break;
    }
    case 'telescope':
      ctx.fillStyle = '#6d7693'; ctx.fillRect(x+5,y+3,18,6);
      ctx.fillStyle = '#a2c7df'; ctx.fillRect(x+20,y+4,7,4);
      ctx.fillStyle = '#454b63'; ctx.fillRect(x+10,y+9,3,13); ctx.fillRect(x+18,y+9,3,13);
      break;
    case 'campus_core':
      ctx.fillStyle = '#232842'; ctx.fillRect(x,y,32,32);
      ctx.fillStyle = state.puzzles.campus_core ? '#76e39f' : '#6cf';
      ctx.fillRect(x+7,y+7,18,18);
      ctx.fillStyle = '#0a0b12'; ctx.fillRect(x+11,y+11,10,10);
      ctx.fillStyle = pulse > .45 ? '#dfffea' : '#5f8fa3'; ctx.fillRect(x+14,y+14,4,4);
      break;
    case 'discovery_map':
      ctx.fillStyle = '#1d2540'; ctx.fillRect(x,y,32,16);
      ctx.fillStyle = '#6cf'; ctx.fillRect(x+3,y+3,26,10);
      ctx.fillStyle = '#0b1b28'; ctx.fillRect(x+5,y+5,22,6);
      ctx.fillStyle = '#76e39f'; ctx.fillRect(x+9,y+7,2,2); ctx.fillRect(x+21,y+6,2,2);
      break;
    case 'research_table':
      ctx.fillStyle = '#556076'; ctx.fillRect(x,y,rect.w,10);
      ctx.fillStyle = '#303649'; ctx.fillRect(x+2,y+10,3,6); ctx.fillRect(x+rect.w-5,y+10,3,6);
      break;
    case 'shelf':
      ctx.fillStyle = '#5f4936'; ctx.fillRect(x+1,y,14,16);
      ctx.fillStyle = '#b47c5b'; ctx.fillRect(x+3,y+2,3,5);
      ctx.fillStyle = '#6c8aa4'; ctx.fillRect(x+7,y+2,2,5);
      ctx.fillStyle = '#d8b25e'; ctx.fillRect(x+10,y+2,3,5);
      ctx.fillStyle = '#2b2d3e'; ctx.fillRect(x+2,y+8,12,2);
      break;
    case 'glassware':
      ctx.fillStyle = '#9eeaff'; ctx.fillRect(x+6,y+3,4,8);
      ctx.fillRect(x+4,y+10,8,4);
      ctx.fillStyle = '#4da487'; ctx.fillRect(x+5,y+11,6,2);
      break;
    case 'storage':
      ctx.fillStyle = '#495269'; ctx.fillRect(x+1,y+3,14,12);
      ctx.fillStyle = '#6d7892'; ctx.fillRect(x+3,y+5,10,3);
      ctx.fillStyle = '#ffd66b'; ctx.fillRect(x+7,y+10,2,2);
      break;
    case 'warning':
      ctx.fillStyle = '#ffd66b'; ctx.fillRect(x+2,y+2,12,12);
      ctx.fillStyle = '#292315'; ctx.fillRect(x+4,y+5,8,2); ctx.fillRect(x+7,y+8,2,4);
      break;
    case 'cable':
      ctx.fillStyle = '#0f121e'; ctx.fillRect(x,y+8,rect.w,3);
      ctx.fillStyle = '#d86f55'; ctx.fillRect(x+4,y+9,Math.max(2,rect.w-8),1);
      break;
    case 'monitor':
      ctx.fillStyle = '#20263c'; ctx.fillRect(x+1,y+2,14,12);
      ctx.fillStyle = '#6cf'; ctx.fillRect(x+3,y+4,10,6);
      ctx.fillStyle = pulse > .5 ? '#76e39f' : '#204f3a'; ctx.fillRect(x+5,y+6,6,2);
      break;
    case 'lamp':
      ctx.fillStyle = '#3a415a'; ctx.fillRect(x+7,y+6,2,10);
      ctx.fillStyle = pulse > .4 ? '#bff3ff' : '#6b8793'; ctx.fillRect(x+4,y+2,8,6);
      break;
    case 'ionic_plant':
      ctx.fillStyle = '#2b754e'; ctx.fillRect(x+7,y+7,2,8);
      ctx.fillStyle = '#59d794'; ctx.fillRect(x+3,y+5,5,4); ctx.fillRect(x+9,y+2,4,6);
      ctx.fillStyle = '#6cf'; ctx.fillRect(x+6,y+3,2,2);
      break;
    case 'conductor':
      ctx.fillStyle = '#a06f4a'; ctx.fillRect(x+2,y+5,12,7);
      ctx.fillStyle = '#ddae77'; ctx.fillRect(x+3,y+6,10,2);
      break;
    case 'bench':
      ctx.fillStyle = '#604934'; ctx.fillRect(x,y+6,rect.w,5);
      ctx.fillStyle = '#906846'; ctx.fillRect(x+2,y+4,rect.w-4,2);
      ctx.fillRect(x+3,y+11,2,5); ctx.fillRect(x+rect.w-5,y+11,2,5);
      break;
    case 'camp':
      ctx.fillStyle = '#425f4c'; ctx.fillRect(x+2,y+6,12,9);
      ctx.fillStyle = '#75956e'; ctx.fillRect(x+5,y+2,6,5);
      ctx.fillStyle = '#d9954f'; ctx.fillRect(x+7,y+11,2,3);
      break;
    case 'mushroom':
      ctx.fillStyle = '#d7c6a1'; ctx.fillRect(x+7,y+8,2,6);
      ctx.fillStyle = '#9d6682'; ctx.fillRect(x+4,y+5,8,4);
      break;
    case 'reeds':
      ctx.fillStyle = '#607e52'; ctx.fillRect(x+4,y+5,1,10); ctx.fillRect(x+8,y+2,1,13); ctx.fillRect(x+12,y+6,1,9);
      ctx.fillStyle = '#9a7d45'; ctx.fillRect(x+7,y+1,3,3);
      break;
    case 'mineral':
      ctx.fillStyle = '#596178'; ctx.fillRect(x+2,y+8,12,7);
      ctx.fillStyle = '#6cf'; ctx.fillRect(x+5,y+4,4,8);
      ctx.fillStyle = '#b8efff'; ctx.fillRect(x+6,y+5,1,4);
      break;
    case 'stairs':
      ctx.fillStyle = '#636a82';
      for(let step=0; step<4; step++) ctx.fillRect(x,y+step*4,rect.w,2);
      break;
    case 'stable_core':
      ctx.fillStyle = '#253d38'; ctx.fillRect(x+2,y+2,12,12);
      ctx.fillStyle = '#76e39f'; ctx.fillRect(x+5,y+5,6,6);
      ctx.fillStyle = '#d9ffea'; ctx.fillRect(x+7,y+7,2,2);
      break;
    case 'marker':
      break;
  }
}

const creatureHabitats = [
  {map:'exterior',type:'rabbit',spots:[[11,26],[30,24],[23,40],[83,30],[106,27]]},
  {map:'exterior',type:'deer',spots:[[94,9],[108,32],[79,29]]},
  {map:'exterior',type:'frog',spots:[[43,53],[49,62],[61,50],[68,55],[75,63]]},
  {map:'exterior',type:'butterfly',spots:[[17,28],[26,27],[46,15],[53,13],[60,20],[66,28],[71,12]]},
  {map:'greenhouse',type:'butterfly',spots:[[6,8],[16,6],[14,10]]},
  {map:'nursery',type:'butterfly',spots:[[7,6],[13,8],[7,10],[15,11]]},
  {map:'exterior',type:'firefly',spots:[[47,22],[58,28],[79,20],[82,13],[88,27],[94,19],[98,34],[108,18],[47,51],[54,48],[61,60],[71,59]]},
  {map:'exterior',type:'bird',spots:[[18,17],[58,9],[90,11],[103,50],[136,16],[145,37]]}
];

function drawHabitat(map,gx,gy,layer){
  const time = state.settings.reducedMotion ? 0 : timeSec;
  for(const {map:mapId,type,spots} of creatureHabitats){
    const ground = ['rabbit','frog','deer'].includes(type);
    if(mapId !== map.id || (layer === 'ground') !== ground ||
      (type === 'firefly' && missionCompleted('main_16'))) continue;
    for(const [tx,ty] of spots){
      const phase = (hash2(tx,ty)%65)/10;
      const angle = time*(ground ? .83 : 1.4)+phase;
      if(type === 'firefly'){
        for(let offset=0;offset<3;offset++){
          const x = Math.round((tx+.5)*TILE-gx+Math.sin(angle+offset*2)*12);
          const y = Math.round((ty+.5)*TILE-gy+Math.cos(angle*(1+offset*.34))*7);
          if(x < 0 || y < 0 || x > VW || y > VH) continue;
          ctx.globalAlpha = .25+(Math.sin(angle*1.6+offset)+1)*.35;
          ctx.fillStyle = '#f2e6a3';
          ctx.fillRect(x,y,2,2);
          ctx.globalAlpha *= .28;
          ctx.fillRect(x-2,y-2,6,6);
          ctx.globalAlpha = 1;
        }
        continue;
      }
      const x = (tx+.5)*TILE-gx+Math.sin(angle)*(type === 'bird' ? 105 : ground ? 10 : 17);
      const y = (ty+.5)*TILE-gy+Math.cos(angle*.82)*(ground ? 3 : 12);
      if(x < -25 || y < -25 || x > VW+25 || y > VH+25) continue;
      const frame = Math.floor(time*(ground ? 3 : 8)+phase)%2;
      if(type === 'bird'){
        for(let bird=0;bird<3;bird++){
          window.CAMPUS_ART.drawCreature(ctx,'bird',x+bird*15,y-bird*5,frame^(bird%2),Math.cos(angle)<0);
        }
        continue;
      }
      if(ground){
        ctx.fillStyle = '#21182066';
        ctx.fillRect(Math.round(x)-6,Math.round(y)-2,12,3);
      }
      const bounce = type === 'rabbit' ? Math.max(0,Math.sin(angle*3))*4 : 0;
      window.CAMPUS_ART.drawCreature(ctx,type,x,y-bounce,frame,Math.cos(angle)<0);
    }
  }
}

function drawMapLighting(map,gx,gy){
  const roomLight = map.lighting || {radius:31,color:'#ffe1a336',window:'#d9c9d629'};
  for(const object of map.objects){
    if(object.type !== 'lamp' && object.type !== 'portal' &&
      !['lantern','fireplace','windowFrame','lampDesk','waterTray'].includes(object.data.sprite)) continue;
    const x = object.x + object.w/2-gx;
    const y = object.y-gy-3;
    if(x < -48 || y < -48 || x > VW+48 || y > VH+48) continue;
    const radius = object.type === 'portal' ? 23 : object.data.sprite === 'lampDesk' ? 24 : roomLight.radius;
    const light = ctx.createRadialGradient(x,y,0,x,y,radius);
    light.addColorStop(0,object.data.sprite === 'windowFrame' ? roomLight.window : roomLight.color);
    light.addColorStop(1,'#ffd29000');
    ctx.fillStyle = light;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
}

function drawParticles(gx, gy){
  for(const particle of particles){
    if(particle.alpha <= 0) continue;
    ctx.globalAlpha = Math.max(0,particle.alpha);
    ctx.fillStyle = particle.color;
    ctx.fillRect(Math.round(particle.x - gx),Math.round(particle.y - gy),2,2);
  }
  ctx.globalAlpha = 1;
}

function drawTargetHighlight(target, gx, gy){
  if(!target || panelOpen()) return;
  const rect = target.kind === 'npc' ? target.entity : objectRect(target.object);
  const x = Math.round(rect.x - gx);
  const y = Math.round(rect.y - gy);
  const alpha = state.settings.reducedMotion ? .75 : .45 + Math.sin(timeSec * 5) * .2;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = target.mode === 'scan' ? '#dda989' : '#f1c981';
  ctx.lineWidth = 1;
  ctx.strokeRect(x-2,y-2,rect.w+4,rect.h+4);
  ctx.globalAlpha = 1;
}

const worldLabelLayer = document.getElementById('worldLabels');
const placeLabel = document.getElementById('placeLabel');
const interactionHint = document.getElementById('interactionHint');

function makeWorldLabel(id,label,kind){
  const node = document.createElement('span');
  node.className = `world-label ${kind}`;
  node.textContent = label;
  node.hidden = true;
  worldLabelLayer.append(node);
  return [id,node];
}

const worldLabels = Object.fromEntries([
  ...npcEntities.map(npc => makeWorldLabel(npc.definition.id,npc.definition.name,'person')),
  ...rooms.map(room => makeWorldLabel(`entry_${room.id}`,room.name,'entrance')),
  ...ELEMENTS.map(element => makeWorldLabel(`sample_${element.symbol}`,element.symbol,'sample-label'))
]);

function updateWorldLabels(map,gx,gy){
  const enabled = gameStarted && !panelOpen();
  const sx = cvs.clientWidth/VW;
  const sy = cvs.clientHeight/VH;
  worldLabelLayer.hidden = !enabled;
  placeLabel.hidden = !enabled;
  interactionHint.hidden = true;
  if(!enabled) return;
  for(const [id,label] of Object.entries(worldLabels)){
    const target = targetWorldPosition(id);
    const door = label.classList.contains('entrance');
    const sample = label.classList.contains('sample-label');
    const x = target.x-gx;
    const y = target.y-gy-(door ? 18 : sample ? 5 : 12);
    label.hidden = target.map !== map.id || (sample && !objectIsVisible(worldObjectById[id])) ||
      distance(player.cx,player.cy,target.x,target.y) > (door ? 145 : sample ? 66 : 105) ||
      x < 24 || x > VW-24 || y < 40 || y > VH-18;
    if(!label.hidden && !door && !sample){
      const npc = npcEntityById[id];
      const quest = activeSideTurnInsFor(id).length ? '✓ ' : SIDE_MISSIONS.some(mission =>
        mission.giver === id && missionState(mission.id).status === 'available') ? '! ' : '';
      const text = quest+npc.definition.name;
      if(label.textContent !== text) label.textContent = text;
    }
    if(!label.hidden) label.style.transform = `translate(${Math.round(x*sx)}px,${Math.round(y*sy)}px) translate(-50%, -100%)`;
  }
  const place = map === exteriorMap ? regionForWorldPosition(player.cx,player.cy)?.name || map.name : map.name;
  const placeText = `${place} · ${map === exteriorMap ? 'Exterior' : 'Interior'}`;
  if(placeLabel.textContent !== placeText) placeLabel.textContent = placeText;

  const action = currentInteractionTarget ? `E · ${interactionLabel(currentInteractionTarget)}` : '';
  const scan = currentScanTarget && hasItem('electron_scanner') ? 'Q · Escanear' : '';
  const activity = currentInteractionTarget?.entity?.activity || '';
  const prompt = [action,scan].filter(Boolean).join('  /  ');
  const content = [prompt,activity].filter(Boolean).join('\n');
  interactionHint.hidden = !content;
  if(interactionHint.textContent !== content) interactionHint.textContent = content;
}

function drawWorld(){
  const map = campusMaps[camera.map];
  const density = cvs.width/VW*camera.zoom;
  const gx = activeScene ? Math.round(camera.x*density)/density : Math.floor(camera.x);
  const gy = activeScene ? Math.round(camera.y*density)/density : Math.floor(camera.y);
  const width = VW/camera.zoom;
  const height = VH/camera.zoom;
  const [mx,my,mw,mh] = map.bounds;
  const startX = Math.max(mx,Math.floor(gx/TILE));
  const startY = Math.max(my,Math.floor(gy/TILE));
  const endX = Math.min(mx+mw,Math.ceil((gx+width)/TILE)+1);
  const endY = Math.min(my+mh,Math.ceil((gy+height)/TILE)+1);

  for(let ty=startY; ty<endY; ty++){
    for(let tx=startX; tx<endX; tx++){
      drawTile(tx,ty,tx*TILE-gx,ty*TILE-gy,map);
    }
  }

  if(map === exteriorMap) drawDynamicBridge(gx,gy);
  drawHabitat(map,gx,gy,'ground');

  const actors = [];
  for(const object of map.objects){
    const rect = objectRect(object);
    if(rect.x+rect.w < gx-24 || rect.x > gx+width+24 || rect.y+rect.h < gy-28 || rect.y > gy+height+85) continue;
    if(object.layer === 0) drawWorldObject(object,gx,gy);
    else actors.push([rect.y+rect.h,() => drawWorldObject(object,gx,gy)]);
  }

  for(const npc of activeScene ? [] : map.npcs){
    const sx = npc.x-gx;
    const sy = npc.y-gy;
    if(sx > -24 && sy > -24 && sx < VW+24 && sy < VH+24){
      actors.push([npc.y+npc.h,() => drawNPCSprite(npc,sx,sy)]);
    }
  }

  if(activeScene){
    for(const part of activeScene.actors){
      const pose = sceneActorPose(part,activeScene);
      actors.push([pose.y+12,() => drawSceneActor(part,pose,activeScene,gx,gy)]);
    }
  }else if(player.map === map.id){
    actors.push([player.y+player.h,() => drawPlayerSprite(player.x-gx,player.y-gy,player.dir,player.anim,player.blinkTimer < .13)]);
  }
  actors.sort((a,b) => a[0]-b[0]);
  for(const [,paint] of actors) paint();

  drawHabitat(map,gx,gy,'air');
  drawMapLighting(map,gx,gy);
  if(activeScene){
    drawSceneActions(activeScene,gx,gy);
    drawSceneFocus(gx,gy);
  }
  if(map === exteriorMap && missionCompleted('main_16')){
    const dawn = ctx.createLinearGradient(0,0,VW*.85,VH);
    dawn.addColorStop(0,'#ffd38736');
    dawn.addColorStop(.58,'#f9cc8015');
    dawn.addColorStop(1,'#f8a27008');
    ctx.fillStyle = dawn;
    ctx.fillRect(0,0,VW,VH);
  }
  if(map.id === player.map){
    drawParticles(gx,gy);
    drawMissionGuide(gx,gy);
    drawTargetHighlight(currentInteractionTarget,gx,gy);
    if(!currentInteractionTarget) drawTargetHighlight(currentScanTarget,gx,gy);
  }
  updateWorldLabels(map,gx,gy);
}

let guideCache = {id:'',until:0,route:[]};

function drawMissionGuide(gx,gy){
  if(!gameStarted || panelOpen()) return;
  const id = localTargetId(missionTargetId(),campusMaps[player.map]);
  const target = targetWorldPosition(id);
  if(!target) return;
  const x = target.x - gx;
  const y = target.y - gy - 15;
  if(x > 12 && x < VW-12 && y > 13 && y < VH-17){
    ctx.fillStyle = '#111824';
    ctx.fillRect(Math.round(x)-5,Math.round(y)-5,11,11);
    ctx.fillStyle = '#ffdf88';
    ctx.fillRect(Math.round(x)-3,Math.round(y)-3,7,7);
    ctx.fillStyle = '#5a4230';
    ctx.fillRect(Math.round(x),Math.round(y)-2,1,4);
    ctx.fillRect(Math.round(x),Math.round(y)+3,1,1);
  }
  if(distance(player.cx,player.cy,target.x,target.y) < 28) return;
  if(guideCache.id !== id || guideCache.until <= timeSec){
    guideCache = {id,until:timeSec+0.55,route:routeToObjective(id)};
  }
  ctx.fillStyle = '#dec37d';
  for(const [index,{tx,ty}] of guideCache.route.slice(1,21).entries()){
    if(index % 2) continue;
    const px = (tx + .5)*TILE - gx;
    const py = (ty + .5)*TILE - gy;
    ctx.fillRect(px-1,py-1,3,3);
  }
}

/* ---------- Painéis, diálogos e notificações ---------- */

let activePanelKind = '';
let activeScene = null;
let labAnimId = 0;
let gameStarted = false;

function panelOpen(){
  return ui.classList.contains('show');
}

function showPanel(html, options={}){
  clearMovement();
  if(labAnimId){
    cancelAnimationFrame(labAnimId);
    labAnimId = 0;
  }
  const keepScroll = options.kind === activePanelKind && options.kind === 'experiment';
  const previousScroll = keepScroll ? uicard.scrollTop : 0;
  activePanelKind = options.kind || 'generic';
  ui.dataset.kind = activePanelKind;
  uicontent.innerHTML = html;
  ui.classList.add('show');
  uicard.scrollTop = previousScroll;
  const heading = uicontent.querySelector('h1,h2,h3');
  if(heading && !heading.id) heading.id = 'panelTitle';
  if(typeof options.onMount === 'function') options.onMount();
  const focusTarget = uicontent.querySelector(options.focus || 'button:not([disabled]),input:not([disabled])');
  if(focusTarget) window.setTimeout(() => focusTarget.focus({preventScroll:true}),0);
}

function hidePanel(){
  if(!gameStarted){
    if(activePanelKind !== 'menu') openMainMenu();
    return;
  }
  if(activeScene){
    activeScene.finish();
    return;
  }
  ui.classList.remove('show');
  activePanelKind = '';
  delete ui.dataset.kind;
  if(labAnimId){
    cancelAnimationFrame(labAnimId);
    labAnimId = 0;
  }
  clearMovement();
  cvs.focus({preventScroll:true});
}

function toast(message, style=''){
  const element = document.createElement('div');
  element.className = `toast ${style}`.trim();
  element.textContent = message;
  toastArea.appendChild(element);
  while(toastArea.children.length > 4) toastArea.firstElementChild.remove();
  window.setTimeout(() => element.remove(), state.settings.reducedMotion ? 2600 : 3400);
}

function openPagedDialogue(title, pages, actions=[]){
  let page = 0;
  const safePages = pages.length ? pages : ['...'];

  const render = () => {
    const actionButtons = actions.map((action,index) => (
      `<button class="btn ${escapeHtml(action.className || '')}" type="button" data-dialog-action="${index}">${escapeHtml(action.label)}</button>`
    )).join('');
    const navigation = safePages.length > 1
      ? `<div class="row">
          <button class="btn" type="button" id="dialogPrev" ${page === 0 ? 'disabled' : ''}>← Anterior</button>
          <span class="pill">${page + 1}/${safePages.length}</span>
          <button class="btn" type="button" id="dialogNext" ${page === safePages.length - 1 ? 'disabled' : ''}>Próxima →</button>
        </div>`
      : '';

    showPanel(`
      <h2 id="panelTitle">${escapeHtml(title)}</h2>
      <pre style="white-space:pre-wrap">${escapeHtml(safePages[page])}</pre>
      <div class="sep"></div>
      <div class="foot" style="justify-content:space-between">
        ${navigation}
        <div class="row">${actionButtons}</div>
      </div>
    `,{
      kind:'dialogue',
      onMount(){
        document.getElementById('dialogPrev')?.addEventListener('click',() => { page -= 1; render(); });
        document.getElementById('dialogNext')?.addEventListener('click',() => { page += 1; render(); });
        uicontent.querySelectorAll('[data-dialog-action]').forEach(button => {
          button.addEventListener('click',() => {
            const action = actions[Number(button.dataset.dialogAction)];
            action?.callback?.();
          });
        });
      }
    });
  };
  render();
}

function stageSceneFrame(scene,page){
  let map = scene.map;
  let cast = scene.cast;
  let actors;
  for(let index=0; index<=page; index++){
    const frame = scene.frames[index];
    map = frame.map || map;
    cast = frame.cast || cast;
    actors = cast.map(part => {
      const move = frame.moves?.find(partMove => partMove.id === part.id);
      return {...(move || part),from:part.at};
    });
    cast = actors;
  }
  const frame = scene.frames[page];
  return {map,actors,focus:frame.focus,speaker:frame.speaker,actions:frame.actions || [],zoom:frame.zoom || 1.25};
}

function sceneWalkDuration(actor){
  return .56*Math.hypot(actor.at[0]-actor.from[0],actor.at[1]-actor.from[1]);
}

function sceneActorPose(actor,stage){
  const duration = sceneWalkDuration(actor);
  const t = duration && !state.settings.reducedMotion ? clamp((timeSec-stage.since)/duration,0,1) : 1;
  const progress = t*t*(3-2*t);
  const x = lerp(actor.from[0],actor.at[0],progress)*TILE+2;
  const y = lerp(actor.from[1],actor.at[1],progress)*TILE+2;
  return {x,y,cx:x+6,cy:y+6,moving:progress < 1};
}

function sceneTarget(stage,id){
  const actor = stage.actors.find(part => part.id === id);
  if(actor) return {...sceneActorPose(actor,stage),actor:true};
  const position = targetWorldPosition(id);
  return position?.map === stage.map ? {cx:position.x,cy:position.y} : null;
}

function sceneFocus(stage){
  const [tx,ty,w,h] = campusMaps[stage.map].bounds;
  return sceneTarget(stage,stage.focus) || {cx:(tx+w/2)*TILE,cy:(ty+h/2)*TILE};
}

function sceneFacing(actor,stage,pose=sceneActorPose(actor,stage)){
  if(pose.moving){
    return directionFor(actor.at[0]-actor.from[0],actor.at[1]-actor.from[1],actor.dir);
  }

  const delay = .12+stage.actors.indexOf(actor)*.05;
  if(!state.settings.reducedMotion && timeSec-stage.since < delay){
    return stage.previousFacing?.get(actor.id) || actor.dir;
  }
  const gesture = stage.actions.find(action => action.id === actor.id);
  const castSpeaker = stage.actors.find(part => part.id === stage.speaker);
  const partner = stage.actors.find(part => part.id === 'player' && part !== actor) ||
    stage.actors.find(part => part !== actor);
  const target = gesture?.target ||
    (castSpeaker && castSpeaker !== actor ? castSpeaker.id : partner?.id || stage.focus);
  const point = sceneTarget(stage,target);
  return point ? directionFor(point.cx-pose.cx,point.cy-pose.cy,actor.dir) : actor.dir;
}

function directionFor(dx,dy,fallback){
  if(Math.hypot(dx,dy)<1) return fallback;
  if(Math.abs(dx)>=Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
}

function sceneActionProgress(action,stage){
  if(state.settings.reducedMotion) return 1;
  const actor = stage.actors.find(part => part.id === action.id);
  const start = sceneWalkDuration(actor)+.18+(action.delay || 0);
  return clamp((timeSec-stage.since-start)/1.12,0,1);
}

const SCENE_ITEMS = {
  notes:['#d0a06c','#f2d7a4'],scanner:['#4e6c63','#bfdfa0'],
  battery:['#687c59','#e3b16c'],sample:['#73978d','#f4d49b'],
  report:['#835846','#f0cfa1'],seeds:['#8d704e','#ddc082'],radio:['#565068','#eece90']
};

function sceneContact(object,source){
  const rect = objectRect(object);
  return {
    x:clamp(source.cx,rect.x+2,rect.x+rect.w-2),
    y:clamp(source.cy,rect.y+2,rect.y+rect.h-2)
  };
}

function drawSceneActor(part,pose,stage,gx,gy){
  const isPlayer = part.id === 'player';
  const definition = isPlayer ? null : npcEntityById[part.id].definition;
  const dir = sceneFacing(part,stage,pose);
  const action = stage.actions.find(cue => cue.id === part.id);
  const t = action ? sceneActionProgress(action,stage) : 0;
  const motion = state.settings.reducedMotion ? 0 :
    action?.kind === 'inspect' ? Math.sin(t*Math.PI)*1.15 :
    action?.kind === 'react' ? Math.sin(t*Math.PI)*-.85 : 0;
  const x = pose.x-gx;
  const y = pose.y-gy+motion;
  if(isPlayer){
    drawPlayerSprite(x,y,dir,pose.moving ? Math.floor(timeSec*9)%2 : 0,false);
  }else{
    drawNPCSprite({definition,dir,phase:0,moving:pose.moving,inScene:true},x,y);
  }

  const speechTime = timeSec-stage.since;
  const talking = part.id === stage.speaker && speechTime>.18 && speechTime<2.25 && !state.settings.reducedMotion;
  const reach = action ? Math.min(1,t*3)*lerp(1,.32,Math.max(0,(t-.72)/.28)) :
    talking ? .42+Math.sin(speechTime*7)*.2 : 0;
  if(!reach || pose.moving) return;

  const [dx,dy] = DIRECTION_OFFSETS[dir];
  const shoulder = x+(dx<0 ? 4 : dx>0 ? 11 : dy<0 ? 8 : 10);
  const shoulderY = y+9;
  let tipX = shoulder+(dx || (dy>=0 ? 1 : -.5))*4*reach;
  let tipY = y+10+dy*4*reach-(action?.kind === 'point' || talking ? 1.2 : 0);
  if(action?.kind === 'operate'){
    const contact = sceneContact(worldObjectById[action.target],pose);
    const dx = contact.x-gx-shoulder;
    const dy = contact.y-gy-shoulderY;
    const extension = reach*Math.min(1,15/Math.max(1,Math.hypot(dx,dy)));
    tipX = shoulder+dx*extension;
    tipY = shoulderY+dy*extension;
  }
  ctx.fillStyle = definition?.coat || characterColor(state.character,'coat');
  const segments = Math.ceil(Math.hypot(tipX-shoulder,tipY-shoulderY)/1.5);
  for(let i=1; i<segments; i++){
    const step = i/segments;
    ctx.fillRect(lerp(shoulder,tipX,step),lerp(shoulderY,tipY,step),2,2);
  }
  ctx.fillStyle = definition?.skin || characterColor(state.character,'skin');
  ctx.fillRect(tipX,tipY,1.65,1.65);
}

function drawSceneActions(stage,gx,gy){
  for(const action of stage.actions){
    const t = sceneActionProgress(action,stage);
    if(t<=0) continue;
    const source = sceneTarget(stage,action.id);
    const target = sceneTarget(stage,action.target) || source;
    const object = worldObjectById[action.target];
    if(action.kind === 'operate' && object && t>.37){
      const contact = sceneContact(object,source);
      const x = contact.x-gx;
      const y = contact.y-gy;
      const pulse = state.settings.reducedMotion ? .35 : Math.max(.22,1-(t-.52)**2*3);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#a8d58e';
      ctx.fillRect(x-3,y-2,6,2);
      ctx.fillStyle = '#f1d390';
      ctx.fillRect(x-2,y-2,1,1);
      if(!state.settings.reducedMotion && t<.85){
        ctx.fillRect(x+4+t*5,y-2-t*6,1,1);
        ctx.fillRect(x-4-t*5,y-3-t*5,1,1);
      }
      ctx.restore();
    }

    if(action.item && t>.12){
      const handoff = action.kind === 'offer' ? clamp((t-.28)/.62,0,1) : 0;
      const x = lerp(source.cx,target.cx,handoff)-gx;
      const y = lerp(source.cy,target.cy,handoff)-gy+2-Math.sin(handoff*Math.PI)*3;
      const [base,detail] = SCENE_ITEMS[action.item];
      ctx.fillStyle = '#3c2936';
      ctx.fillRect(x-2.75,y-1.5,5.5,3.5);
      ctx.fillStyle = base;
      ctx.fillRect(x-2.25,y-1.25,4.5,2.5);
      ctx.fillStyle = detail;
      ctx.fillRect(x-1.75,y-.85,2.25,1);
      ctx.fillRect(x+1,y-.35,.75,.65);
    }
  }
}

function playSceneActionSounds(stage){
  for(const action of stage.actions){
    if(action.kind !== 'operate' || stage.sounded.has(action) || sceneActionProgress(action,stage)<.55) continue;
    stage.sounded.add(action);
    audio.tick();
  }
}

function drawSceneFocus(gx,gy){
  const focus = sceneFocus(activeScene);
  const x = Math.round(focus.cx-gx);
  const y = Math.round(focus.cy-gy);
  if(focus.actor){
    ctx.fillStyle = '#ffde99';
    ctx.fillRect(x-3,y-12,6,1);
    ctx.fillRect(x-2,y-11,4,1);
    ctx.fillRect(x-1,y-10,2,1);
  }else{
    const object = worldObjectById[activeScene.focus];
    if(!object) return;
    const rect = objectRect(object);
    ctx.strokeStyle = '#f7d597b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(rect.x-gx)-2,Math.round(rect.y-gy)-2,rect.w+4,rect.h+4);
  }
}

function revealSceneCut(){
  if(state.settings.reducedMotion) return;
  document.getElementById('sceneCurtain').animate?.([{opacity:.75},{opacity:0}],{duration:330,easing:'ease-out'});
}

function playCampaignScene(scene){
  let page = 0;
  const marker = scene.id === 'blackout' ? 'Prólogo' : scene.id === 'dawn' ? 'Epílogo' :
    MISSION_BY_ID[scene.after].type === 'side' ? 'Missão secundária' : 'Missão principal';
  const finish = () => {
    if(!state.campaign.seen.includes(scene.id)) state.campaign.seen.push(scene.id);
    state.campaign.pending = state.campaign.pending.filter(id => id !== scene.id);
    revealSceneCut();
    activeScene = null;
    fitViewport();
    camera.map = '';
    saveProgress(true);
    if(scene.id === 'dawn') showCertificate();
    else hidePanel();
  };
  const render = () => {
    const frame = scene.frames[page];
    const staged = stageSceneFrame(scene,page);
    const previousStage = activeScene;
    const cut = !previousStage || previousStage.map !== staged.map;
    const previousFacing = cut ? null :
      new Map(previousStage.actors.map(part => [part.id,sceneFacing(part,previousStage)]));
    if(cut){
      camera.map = '';
      revealSceneCut();
    }
    activeScene = {...staged,id:scene.id,score:scene.score,since:timeSec,finish,previousFacing,sounded:new Set()};
    const speaker = frame.speaker === 'player' ? state.character.name : npcEntityById[frame.speaker].definition.name;
    const voice = frame.radio ? speaker+' · Rádio' : speaker;
    audio.cue(scene.score,page,voice);
    const last = page === scene.frames.length-1;
    const exitLabel = scene.id === 'dawn' ? 'Abrir relatório' : 'Voltar à exploração';
    const location = frame.place || (staged.map === 'exterior' ?
      regionForWorldPosition(sceneFocus(activeScene).cx,sceneFocus(activeScene).cy)?.name || 'Campus Periodicum' :
      campusMaps[staged.map].name);
    showPanel(`
      <div class="scene-stage" aria-hidden="true">
        <div class="scene-vignette"></div>
        <div class="scene-location"><span>${marker}</span><strong>${escapeHtml(location)}</strong></div>
      </div>
      <div class="scene-card">
        <div class="scene-script">
          <p class="scene-speaker">${escapeHtml(voice)}</p>
          <h2 id="panelTitle">${escapeHtml(scene.title)}</h2>
          <p class="scene-line">${escapeHtml(frame.text.replaceAll('{nome}',() => state.character.name))}</p>
          ${frame.task ? `<p class="scene-task">${escapeHtml(frame.task)}</p>` : ''}
          <div class="foot scene-buttons">
            <span class="scene-steps muted" aria-label="Quadro ${page+1} de ${scene.frames.length}">
              ${scene.frames.map((_,index) => `<i class="${index <= page ? 'played' : ''}" aria-hidden="true"></i>`).join('')}
            </span>
            ${!last ? '<button class="btn" id="sceneSkip" type="button">Pular cena</button>' : ''}
            ${page ? '<button class="btn" id="scenePrev" type="button">Voltar</button>' : ''}
            <button class="btn primary" id="sceneNext" type="button">${last ? exitLabel : 'Avançar'}</button>
          </div>
        </div>
      </div>
    `,{
      kind:'scene',focus:'#sceneNext',
      onMount(){
        document.getElementById('sceneSkip')?.addEventListener('click',finish);
        document.getElementById('scenePrev')?.addEventListener('click',() => { page -= 1; render(); });
        document.getElementById('sceneNext').addEventListener('click',() => {
          if(last) finish();
          else { page += 1; render(); }
        });
      }
    });
  };
  render();
}

function playPendingScene(){
  if(!gameStarted || panelOpen()) return;
  const scene = scenes.find(entry => !state.campaign.seen.includes(entry.id) &&
    (entry.queued ? state.campaign.pending.includes(entry.id) : !entry.after || missionCompleted(entry.after)));
  if(scene) playCampaignScene(scene);
}

function openConfirm(title, text, onConfirm, onCancel=hidePanel){
  showPanel(`
    <h2 id="panelTitle">${escapeHtml(title)}</h2>
    <p>${escapeHtml(text)}</p>
    <div class="sep"></div>
    <div class="foot">
      <button class="btn" id="confirmCancel" type="button">Cancelar</button>
      <button class="btn danger" id="confirmAccept" type="button">Confirmar</button>
    </div>
  `,{
    kind:'confirm',
    onMount(){
      document.getElementById('confirmCancel').addEventListener('click',onCancel);
      document.getElementById('confirmAccept').addEventListener('click',onConfirm);
    }
  });
}

function showControlUnlock(itemId){
  if(itemId === 'electron_scanner' && !state.tutorials.scanner){
    state.tutorials.scanner = true;
    toast('Scanner desbloqueado — pressione Q perto de um alvo.', 'good');
  }
  if(itemId === 'research_notebook' && !state.tutorials.inventory){
    state.tutorials.inventory = true;
    toast('Inventário e Caderno — pressione I.', 'good');
  }
}

/* ---------- Seleção de alvo e feedback contextual ---------- */

function nearestTarget(mode='interact', range=28){
  let best = null;
  let bestDistance = range;
  const map = campusMaps[player.map];
  const priority = mode === 'interact' ? localTargetId(missionTargetId(),map) : '';
  const score = (id,value) => value < range ? value - (id === priority ? 7 : 0) : Infinity;

  if(mode === 'interact'){
    for(const npc of map.npcs){
      const value = distance(player.cx,player.cy,npc.cx,npc.cy);
      const priorityDistance = score(npc.definition.id,value);
      if(priorityDistance < bestDistance){
        bestDistance = priorityDistance;
        best = {kind:'npc',entity:npc,npc:npc.definition,distance:value,mode};
      }
    }
  }

  for(const object of map.objects){
    if(!objectIsVisible(object)) continue;
    if(mode === 'interact' && !object.interactive) continue;
    if(mode === 'scan' && !object.scannable) continue;
    const rect = objectRect(object);
    const value = distance(player.cx,player.cy,rect.x + rect.w/2,rect.y + rect.h/2);
    const priorityDistance = score(object.id,value);
    if(priorityDistance < bestDistance){
      bestDistance = priorityDistance;
      best = {kind:'object',object,distance:value,mode};
    }
  }
  return best;
}

function interactionLabel(target){
  if(target.kind === 'npc') return `Falar com ${target.npc.name}`;
  const object = target.object;
  if(object.type === 'crate') return 'Empurrar';
  if(object.type === 'element_sample') return 'Coletar';
  if(object.type === 'gate' && gateIsOpen(object)) return 'Examinar passagem';
  return object.label || 'Examinar';
}

function updateTargets(){
  if(!gameStarted || panelOpen()){
    currentInteractionTarget = null;
    currentScanTarget = null;
    return;
  }
  currentInteractionTarget = nearestTarget('interact',29);
  currentScanTarget = hasItem('electron_scanner') ? nearestTarget('scan',55) : null;
}

/* ---------- Coletas e descobertas ---------- */

function markObjectCollected(object){
  if(!state.collectedObjects.includes(object.id)) state.collectedObjects.push(object.id);
}

function collectElementSample(object){
  const element = ELEMENT_BY_SYMBOL[object.data.symbol];
  if(!element || state.samples.includes(element.symbol)) return;
  state.samples.push(element.symbol);
  recordHistory('sample:'+element.symbol);
  markObjectCollected(object);
  addItem('atomic_sample',1,state,false);
  awardOnce(`sample:${element.symbol}`,8,`Amostra ${element.symbol}`);
  audio.ok();
  refreshMissionProgress();
  saveProgress(true);
  openPagedDialogue(
    `Amostra ${element.symbol} — ${element.name}`,
    [
      `Número atômico: ${element.z}\nCamadas: ${element.shells.join('–')}\nRaio neutro aproximado: ${element.radius} pm`,
      `${element.fact}\n\nLocal de descoberta: ${element.location}\n* Valor didático aproximado; o raio depende do modelo e do método de medida.`
    ],
    [{label:'Guardar cápsula',className:'good',callback:hidePanel}]
  );
}

function collectResearchLog(object){
  markObjectCollected(object);
  if(!state.readLogs.includes(object.id)) state.readLogs.push(object.id);
  addItem('research_log',1,state,false);
  awardOnce(`log:${object.id}`,6,'Registro de pesquisa');
  refreshMissionProgress();
  saveProgress(true);
  openPagedDialogue(
    object.data.title || 'Registro de pesquisa',
    [object.data.text || 'Dados recuperados e arquivados no Caderno de Pesquisa.'],
    [{label:'Arquivar',callback:hidePanel}]
  );
}

function collectPeriodicFragment(object){
  markObjectCollected(object);
  if(!state.periodicFragments.includes(object.id)) state.periodicFragments.push(object.id);
  addItem('periodic_fragment',1,state,false);
  awardOnce(`fragment:${object.id}`,5,'Fragmento periódico');
  refreshMissionProgress();
  saveProgress(true);
  toast(`Fragmento periódico ${state.periodicFragments.length}/6`, 'good');
}

function collectEmblem(object){
  markObjectCollected(object);
  if(!state.emblems.includes(object.id)) state.emblems.push(object.id);
  addItem('campus_emblem',1,state,false);
  awardOnce(`emblem:${object.id}`,12,'Emblema secreto');
  saveProgress(true);
}

function collectCorePiece(object){
  markObjectCollected(object);
  if(!state.stableCorePieces.includes(object.id)) state.stableCorePieces.push(object.id);
  addItem('stable_core_piece',1,state,false);
  awardOnce(`corepiece:${object.id}`,10,'Peça de núcleo estável');
  saveProgress(true);
}

function collectGenericObject(object){
  switch(object.type){
    case 'element_sample':
      collectElementSample(object);
      break;
    case 'note':
      markObjectCollected(object);
      refreshMissionProgress();
      saveProgress(true);
      toast('Página de catálogo recuperada.', 'good');
      break;
    case 'research_notes':
      markObjectCollected(object);
      addItem('research_notes',1);
      refreshMissionProgress();
      saveProgress(true);
      openPagedDialogue(
        'Notas de blindagem recuperadas',
        ['Os dados confirmam que os sinalizadores devem ser ligados da camada interna para a externa.'],
        [{label:'Guardar notas',className:'good',callback:hidePanel}]
      );
      break;
    case 'research_log':
      collectResearchLog(object);
      break;
    case 'periodic_fragment':
      collectPeriodicFragment(object);
      break;
    case 'emblem':
      collectEmblem(object);
      break;
    case 'stable_core_piece':
      collectCorePiece(object);
      break;
    case 'maintenance_keycard':
      markObjectCollected(object);
      addItem('maintenance_keycard',1);
      refreshMissionProgress();
      saveProgress(true);
      break;
  }
}

/* ---------- Regiões, passagem e blocos móveis ---------- */

function discoverCurrentRegion(){
  const room = roomById[player.map];
  const region = room ? REGIONS.find(candidate => candidate.id === room.region) : regionForWorldPosition(player.cx,player.cy);
  if(!region || state.discoveredRegions.includes(region.id)) return;
  state.discoveredRegions.push(region.id);
  recordHistory('region:'+region.id);
  awardOnce(`region:${region.id}`,10,`Descoberta: ${region.name}`);
  toast(`Região descoberta: ${region.name}`, 'good');
  refreshMissionProgress();
  saveProgress(true);
}

function checkWorldProgressTriggers(){
  if(player.map !== exteriorMap.id) return;
  const tx = Math.floor(player.cx / TILE);
  const ty = Math.floor(player.cy / TILE);
  if(state.flags.bridge_open && tx >= 69 && tx <= 78 && ty >= 47 && ty <= 67 && !state.flags.marsh_crossed){
    setFlag('marsh_crossed',true);
  }
}

function crateOnPad(pad){
  return Object.values(state.cratePositions).some(position => position.tx === pad.tx && position.ty === pad.ty);
}

function checkCratePuzzle(){
  const complete = ['charge_pad_a','charge_pad_b'].every(id => crateOnPad(worldObjectById[id]));
  if(complete && !state.puzzles.moving_blocks){
    state.puzzles.moving_blocks = true;
    awardOnce('puzzle:moving_blocks',20,'Circuito com blocos condutores');
    toast('Circuito físico fechado! Os dois condutores estão nas placas.', 'good');
    audio.ok();
    saveProgress(true);
  }
}

function pushCrate(object){
  const position = state.cratePositions[object.id] || {tx:object.tx,ty:object.ty};
  let [dx,dy] = DIRECTION_OFFSETS[player.dir];
  if(dx && dy){
    const offsetX = (position.tx+.5)*TILE-player.cx;
    const offsetY = (position.ty+.5)*TILE-player.cy;
    if(Math.abs(offsetX) > Math.abs(offsetY)) dy = 0;
    else dx = 0;
  }
  const next = {tx:position.tx+dx,ty:position.ty+dy};
  const nextRect = {x:next.tx*TILE,y:next.ty*TILE,w:TILE,h:TILE};
  if(collidesRect(nextRect,object.id)){
    audio.no();
    toast('O bloco não pode avançar nessa direção.', 'warn');
    return;
  }
  state.cratePositions[object.id] = next;
  audio.tick();
  checkCratePuzzle();
  saveProgress();
}

function resetCrates(){
  state.cratePositions = deepClone(createDefaultState().cratePositions);
  state.puzzles.moving_blocks = false;
  saveProgress(true);
  toast('Blocos condutores retornaram às posições iniciais.');
}

/* ---------- Scanner de elétrons ---------- */

function scanDescription(object){
  if(object.type === 'element_sample'){
    const element = ELEMENT_BY_SYMBOL[object.data.symbol];
    return {
      title:`Scanner — ${element.symbol}`,
      pages:[
        `Elemento: ${element.name}\nSímbolo: ${element.symbol}\nZ: ${element.z}\nCarga: 0\nElétrons: ${element.z}`,
        `Camadas: ${element.shells.join('–')}\nRaio neutro aproximado: ${element.radius} pm\n\nPista: ${element.fact}`
      ]
    };
  }
  if(object.type.startsWith('crystal_')){
    const charge = object.data.charge || 0;
    return {
      title:'Scanner — cristal iônico',
      pages:[`Carga detectada: ${formatCharge(charge)}\nEstado: ${charge > 0 ? 'positivo' : 'negativo'}\n\nPista: some os sinais algébricos para equilibrar o sistema.`]
    };
  }
  if(object.type === 'firefly_signal'){
    return {
      title:'Scanner — sinal eletrônico',
      pages:['Assinatura fraca detectada entre as camadas.\n\nPista: elétrons internos contribuem para a blindagem sentida pelos elétrons externos.']
    };
  }
  if(object.type === 'beacon'){
    return {
      title:`Scanner — camada ${object.data.layer}`,
      pages:[`Ordem de sincronização: ${object.data.order + 1}/3.\n\nAtive os sinalizadores do mais interno para o mais externo.`]
    };
  }
  if(object.type === 'charge_node'){
    const values = state.flags.chargeNodeStates || PUZZLE_DEFAULTS.charge_balance;
    const value = values[object.data.index] ?? 0;
    return {
      title:'Scanner — nó de carga',
      pages:[`Estado atual: ${formatCharge(value)}\n\nO Manipulador de Cargas alterna apenas nós autorizados do jardim.`]
    };
  }
  if(object.type === 'shrine'){
    return {
      title:`Scanner — ${object.data.title}`,
      pages:[`Selo: ${state.shrines[object.data.shrineId] ? 'concluído' : 'pendente'}\n\n${trials[object.data.shrineId].intro}`]
    };
  }
  if(object.type === 'ion_bench'){
    return {title:'Scanner — oficina de Ícaro',pages:['Os dois recipientes sempre começam com o mesmo número de prótons. O recipiente da direita aceita receber ou ceder elétrons.']};
  }
  if(object.type === 'ridge_station'){
    return {
      title:`Scanner — estação ${object.data.index}`,
      pages:['O terminal responde a direções de tendência periódica.\nPista: raio aumenta para baixo e para a esquerda.']
    };
  }
  if(object.type === 'lab_terminal' || object.type === 'relay' || object.type === 'campus_core'){
    return {
      title:'Scanner — equipamento científico',
      pages:[`Estado: ${object.type === 'relay' && state.puzzles.lab_repair ? 'estável' : object.type === 'campus_core' && state.puzzles.campus_core ? 'sincronizado' : 'leitura disponível'}\n\nNenhuma carga arbitrária será alterada pelo scanner.`]
    };
  }
  return {title:'Scanner',pages:['Nenhum dado químico adicional disponível.']};
}

function tryScan(){
  if(panelOpen() || !gameStarted) return;
  if(!hasItem('electron_scanner')){
    toast('O Scanner de Elétrons ainda não foi desbloqueado.', 'warn');
    return;
  }
  const target = nearestTarget('scan',55);
  if(!target){
    audio.no();
    toast('Nenhum alvo compatível ao alcance.', 'warn');
    return;
  }
  const object = target.object;
  if(['firefly_signal','crystal_positive','crystal_negative'].includes(object.type)){
    if(!state.scanned.includes(object.id)){
      state.scanned.push(object.id);
      awardOnce(`scan:${object.id}`,5,'Leitura de scanner');
      refreshMissionProgress();
      saveProgress(true);
    }
  }
  const description = scanDescription(object);
  audio.tick();
  openPagedDialogue(description.title,description.pages,[{label:'Fechar leitura',callback:hidePanel}]);
}

/* ---------- Diálogos dos NPCs ---------- */

function activeSideTurnInsFor(npcId){
  return SIDE_MISSIONS.filter(mission => {
    const progress = missionState(mission.id);
    const stage = mission.stages[progress.stage];
    return progress.status === 'active' && stage.req.type === 'turnin' && stage.req.npc === npcId;
  });
}

function availableSideMissionsFor(npcId){
  updateMissionAvailability();
  return SIDE_MISSIONS.filter(mission => mission.giver === npcId && missionState(mission.id).status === 'available');
}

function activeMainHintFor(npcId){
  const activeId = findActiveMainId();
  const mission = MISSION_BY_ID[activeId];
  if(!mission || mission.giver !== npcId) return '';
  const progress = missionState(activeId);
  return `${mission.title}\n\n${mission.stages[progress.stage].text}`;
}

function openNPCDialogue(npc){
  const definition = npc.definition;
  const storyLine = lastStoryEntry(life.people[definition.id]?.lines)?.text || definition.intro;
  npc.face(player);

  if(definition.id === 'prof_dalton' && missionState('main_01').status === 'active'){
    state.flags.spoke_dalton = true;
    refreshMissionProgress();
  }

  const actions = [];
  for(const mission of activeSideTurnInsFor(definition.id)){
    actions.push({
      label:`Concluir: ${mission.title}`,
      className:'good',
      callback:() => turnInMission(mission.id,definition.id)
    });
  }
  for(const mission of availableSideMissionsFor(definition.id)){
    actions.push({
      label:`Aceitar: ${mission.title}`,
      className:'primary',
      callback:() => acceptMission(mission.id)
    });
  }

  if(definition.id === 'prof_dalton' && missionState('main_16').status === 'active'){
    actions.push({
      label:'Entregar o relatório',
      className:'good',
      callback(){
        setFlag('final_certificate');
        hidePanel();
        playPendingScene();
      }
    });
  }

  if(definition.id === 'prof_dalton' && missionCompleted('main_16')){
    actions.push({label:'Consultar o relatório final',className:'good',callback:showCertificate});
  }

  if(definition.id === 'dra_nobre' && missionState('main_14').status === 'active' && missionState('main_14').stage === 1){
    actions.push({
      label:'Receber os controles do núcleo',className:'good',
      callback(){
        setFlag('briefed_by_nobre');
        hidePanel();
      }
    });
  }
  if(definition.id === 'lina' && missionState('side_05').status === 'active' && missionState('side_05').stage === 0){
    actions.push({
      label:'Entregar amostra Na⁺ selada',
      className:'good',
      callback(){
        if(!hasItem('positive_ion_sample')){
          addItem('positive_ion_sample',1);
          toast('A cápsula foi recuperada pelo protocolo de segurança.', 'warn');
        }
        state.flags.ion_delivered = true;
        refreshMissionProgress();
        openPagedDialogue('Lina',['Carga verificada: +1. A cápsula chegou sem alteração. Ícaro vai gostar do relatório.'],[{label:'Continuar',callback:hidePanel}]);
      }
    });
  }

  if(definition.id === 'bento' && missionState('main_04').status === 'active'){
    actions.push({
      label:'Solicitar peças do relé',
      callback(){
        if(!hasItem('replacement_fuse')) addItem('replacement_fuse',1);
        if(!hasItem('conductive_wire')) addItem('conductive_wire',1);
        refreshMissionProgress();
        openPagedDialogue('Bento',['Fusível e fio separados. Se algo der errado, o armário também repõe as peças essenciais.'],[{label:'Certo',callback:hidePanel}]);
      }
    });
  }

  actions.push({label:'Fechar',callback:hidePanel});
  const hint = activeMainHintFor(definition.id);
  const pages = [storyLine];
  if(npc.activity) pages[0] = npc.activity+'.\n\n'+pages[0];
  if(hint) pages.push(hint);
  openPagedDialogue(definition.name,pages,actions);
}

/* ---------- Interações de mundo ---------- */

function handleGateInteraction(object){
  const gate = object.data.gate;
  if(gateIsOpen(object)){
    toast('A passagem está aberta.');
    return;
  }
  if(gate === 'research_room'){
    openPagedDialogue(
      'Sala de pesquisa',
      ['A porta libera automaticamente depois que o relé do laboratório é restaurado.'],
      [{label:'Fechar',callback:hidePanel}]
    );
    return;
  }
  if(gate === 'garden'){
    openPagedDialogue('Portão do Jardim Iônico',['O painel de acesso fica ao lado de fora. Cartão do laboratório necessário.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  if(gate === 'forest'){
    openPagedDialogue('Passagem para a floresta',[state.puzzles.charge_balance
      ? 'A carga já está certa. O Selo do Jardim Iônico fica ao norte da saída e libera a passagem.'
      : 'Ajuste o painel do jardim até os três condutores somarem +1.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  if(gate === 'ridge'){
    openPagedDialogue('Portão da Crista',['O terminal isoeletrônico controla esta passagem.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  if(gate === 'ridge_exit'){
    openPagedDialogue('Passagem da crista',['O Selo das Seis Estações transmite a calibração e libera a trilha do observatório.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  if(gate === 'observatory'){
    if(!missionCompleted('main_13')){
      openPagedDialogue('Observatório bloqueado',['O leitor exige os seis selos originais antes de autorizar a câmara dos gases nobres.'],[{label:'Fechar',callback:hidePanel}]);
      return;
    }
    state.flags.observatory_gate_open = true;
    state.discoveredTerminals.push('observatory_gate');
    audio.door('iron');
    refreshMissionProgress();
    saveProgress(true);
    toast('Observatório destravado.', 'good');
  }
}

function interactSupplyCabinet(object){
  if(object.data.lens){
    if(!hasItem('spectroscopy_lens') && !state.flags.telescope_repaired){
      addItem('spectroscopy_lens',1);
      saveProgress(true);
    }
    openPagedDialogue('Armário óptico',['A lente de espectroscopia está protegida em espuma antichoque.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  let restored = false;
  if(!hasItem('replacement_fuse')){ addItem('replacement_fuse',1); restored = true; }
  if(!hasItem('conductive_wire')){ addItem('conductive_wire',1); restored = true; }
  refreshMissionProgress();
  saveProgress(true);
  openPagedDialogue(
    'Armário de amostras e peças',
    [restored ? 'Peças essenciais repostas: fusível e fio condutor.' : 'Prateleiras organizadas. Peças essenciais já constam no inventário.'],
    [{label:'Fechar',callback:hidePanel}]
  );
}

function activateBeacon(object){
  const order = ['beacon_inner','beacon_middle','beacon_outer'];
  if(state.beacons.includes(object.id)){
    toast(`Sinalizador da camada ${object.data.layer} já está ativo.`);
    return;
  }
  const expected = order[state.beacons.length];
  if(object.id !== expected){
    audio.no();
    openPagedDialogue(
      'O sinal ainda não chegou',
      [`Ative primeiro o sinalizador da camada ${worldObjectById[expected].data.layer}. O mapa marca o próximo ponto da trilha.`],
      [{label:'Tentar novamente',callback:hidePanel}]
    );
    return;
  }
  state.beacons.push(object.id);
  audio.ok();
  toast(`Camada ${object.data.layer} sincronizada (${state.beacons.length}/3).`, 'good');
  refreshMissionProgress();
  saveProgress(true);
}

function cycleChargeNode(object){
  if(!hasItem('charge_manipulator')){
    toast('O Manipulador de Cargas ainda não foi desbloqueado.', 'warn');
    return;
  }
  const values = Array.isArray(state.flags.chargeNodeStates)
    ? state.flags.chargeNodeStates.slice()
    : PUZZLE_DEFAULTS.charge_balance.slice();
  const current = values[object.data.index] ?? 0;
  values[object.data.index] = current === -1 ? 0 : current === 0 ? 1 : -1;
  state.flags.chargeNodeStates = values;
  audio.tick();
  saveProgress();
  toast(`Nó alterado para ${formatCharge(values[object.data.index])}.`);
}

function repairBrokenSign(object){
  if(state.repairedSigns.includes(object.id)){
    openPagedDialogue('Placa restaurada',['A orientação está legível e registrada no mapa do campus.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  if(!hasItem('conductive_wire')){
    openPagedDialogue('Placa danificada',['A iluminação da placa precisa de um fio condutor. O armário do laboratório pode repor a peça.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  state.repairedSigns.push(object.id);
  audio.ok();
  refreshMissionProgress();
  saveProgress(true);
  toast(`Placa restaurada (${state.repairedSigns.length}/4).`, 'good');
}

function interactTelescope(){
  if(state.flags.telescope_repaired){
    openPagedDialogue('Telescópio auxiliar',['A lente revela linhas espectrais didáticas de He, Ne e Ar. O equipamento está estável.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  if(!hasItem('spectroscopy_lens')){
    openPagedDialogue('Telescópio auxiliar',['A lente está trincada. Procure uma reposição no armário óptico do observatório.'],[{label:'Fechar',callback:hidePanel}]);
    return;
  }
  state.flags.telescope_repaired = true;
  audio.ok();
  refreshMissionProgress();
  saveProgress(true);
  openPagedDialogue(
    'Telescópio reparado',
    ['A nova lente foi encaixada. Linhas luminosas de gases nobres aparecem no visor em uma representação didática.'],
    [{label:'Concluir reparo',className:'good',callback:hidePanel}]
  );
}

function openInteriorClue(id){
  const {clue} = interiorById[id];
  if(!state.interiorClues.includes(id)){
    state.interiorClues.push(id);
    recordHistory('clue:'+id);
    refreshMissionProgress();
    saveProgress(true);
    audio.tick();
  }
  openPagedDialogue(clue.title,[clue.text],[{label:'Voltar à exploração',callback:hidePanel}]);
}

function openInteriorSecret(id){
  const {clue,secret} = interiorById[id];
  const showDiscovery = () => openPagedDialogue(secret.title,[secret.text],[
    {label:'Voltar à exploração',className:'good',callback:hidePanel}
  ]);
  if(state.interiorSecrets.includes(id)){
    showDiscovery();
    return;
  }

  const selection = [];
  const count = secret.answer.length;
  showPanel(`
    <h2 id="panelTitle">${escapeHtml(secret.label)}</h2>
    <p>${escapeHtml(secret.prompt)}</p>
    <p class="small">${state.interiorClues.includes(id) ? escapeHtml(clue.text) : 'Há uma pista neste cômodo.'}</p>
    <ol class="interior-sequence" aria-label="Sequência escolhida">
      ${secret.answer.map(() => '<li><span>Vazio</span></li>').join('')}
    </ol>
    <div class="row">
      ${secret.options.map((option,index) => `<button class="btn" type="button" data-interior-option="${index}">${escapeHtml(option)}</button>`).join('')}
    </div>
    <p class="interior-feedback small" id="interiorFeedback" role="status" aria-live="polite"></p>
    <div class="row">
      <button class="btn" id="interiorUndo" type="button" disabled>Desfazer última escolha</button>
      <button class="btn primary" id="interiorSubmit" type="button" disabled>Testar sequência</button>
    </div>
  `,{kind:'interior-secret',onMount(){
    const buttons = [...uicontent.querySelectorAll('[data-interior-option]')];
    const slots = [...uicontent.querySelectorAll('.interior-sequence span')];
    const undo = document.getElementById('interiorUndo');
    const submit = document.getElementById('interiorSubmit');
    const feedback = document.getElementById('interiorFeedback');

    const update = (message='') => {
      slots.forEach((slot,index) => {
        slot.textContent = selection[index] || 'Vazio';
        slot.parentElement.classList.toggle('filled',index < selection.length);
      });
      buttons.forEach(button => {
        button.disabled = selection.length === count || selection.includes(secret.options[Number(button.dataset.interiorOption)]);
      });
      undo.disabled = !selection.length;
      submit.disabled = selection.length !== count;
      feedback.textContent = message || `${selection.length} de ${count} posições preenchidas.`;
    };

    buttons.forEach(button => button.addEventListener('click',() => {
      selection.push(secret.options[Number(button.dataset.interiorOption)]);
      audio.tick();
      update();
      (buttons.find(candidate => !candidate.disabled) || submit).focus();
    }));
    undo.addEventListener('click',() => {
      selection.pop();
      update();
      if(undo.disabled) buttons[0].focus();
    });
    submit.addEventListener('click',() => {
      if(!secret.answer.every((answer,index) => selection[index] === answer)){
        audio.no();
        selection.length = 0;
        update('A sequência não abriu o mecanismo. Confira a ordem indicada na pista.');
        buttons[0].focus();
        return;
      }
      state.interiorSecrets.push(id);
      recordHistory('secret:'+id);
      awardOnce('interior:'+id,20,secret.title);
      refreshMissionProgress();
      saveProgress(true);
      if(secret.heard === 'radio') audio.cue('forest',1,'Rádio');
      else audio.ok();
      showDiscovery();
    });
    update();
  }});
}

function interactWorldObject(object){
  switch(object.type){
    case 'portal':
      travelTo(object.data.destination,object.data.arrival,object.data.dir,object.map === 'dome' || object.data.destination === 'dome' ? 'iron' : 'wood');
      return;
    case 'exhibit':
      openPagedDialogue(object.data.title,[object.data.text],[{label:'Voltar à exploração',callback:hidePanel}]);
      return;
    case 'interior_clue':
      openInteriorClue(object.data.id);
      return;
    case 'interior_secret':
      openInteriorSecret(object.data.id);
      return;
    case 'element_sample':
    case 'note':
    case 'research_notes':
    case 'research_log':
    case 'periodic_fragment':
    case 'emblem':
    case 'stable_core_piece':
    case 'maintenance_keycard':
      collectGenericObject(object);
      return;
    case 'mission_board':
      openMissionLog('active');
      return;
    case 'lab_terminal':
      if(!state.flags.terminal_inspected){
        if(!state.discoveredTerminals.includes(object.id)) state.discoveredTerminals.push(object.id);
        setFlag('terminal_inspected');
        saveProgress(true);
        openPagedDialogue('Última leitura do laboratório',[
          '23h46 · A ficha de sódio mudou de 11 para 10 elétrons. O painel registrou as duas leituras como se fossem do mesmo átomo neutro.',
          'Lina anotou três amostras de referência no carrinho: H, C e O. Procure as cápsulas no laboratório e no pátio. O diário e o mapa marcam a próxima.'
        ],[{label:'Procurar as cápsulas',className:'good',callback:hidePanel}]);
        return;
      }
      if(!state.discoveredTerminals.includes(object.id)) state.discoveredTerminals.push(object.id);
      openLab();
      return;
    case 'terminal':
      if(!state.discoveredTerminals.includes(object.id)) state.discoveredTerminals.push(object.id);
      saveProgress();
      openNotebook('logs');
      return;
    case 'cabinet':
      interactSupplyCabinet(object);
      return;
    case 'relay':
      if(state.puzzles.lab_repair){
        openCircuit();
      }else if(!hasItem('replacement_fuse') || !hasItem('conductive_wire')){
        openPagedDialogue('Relé sem alimentação',['São necessários um fusível de reposição e um fio condutor. O armário e Bento oferecem recuperação segura.'],[{label:'Fechar',callback:hidePanel}]);
      }else{
        openRepairPuzzle();
      }
      return;
    case 'gate':
      handleGateInteraction(object);
      return;
    case 'gate_panel':
      if(state.flags.garden_gate_open){
        toast('Portão do Jardim Iônico já está aberto.');
      }else if(!hasItem('lab_keycard')){
        openPagedDialogue('Painel de acesso',['Cartão do laboratório necessário. O primeiro santuário faz parte da autorização.'],[{label:'Fechar',callback:hidePanel}]);
      }else{
        state.flags.garden_gate_open = true;
        if(!state.discoveredTerminals.includes(object.id)) state.discoveredTerminals.push(object.id);
        audio.door('iron');
        refreshMissionProgress();
        saveProgress(true);
        toast('Jardim Iônico desbloqueado.', 'good');
      }
      return;
    case 'charge_console':
      if(!hasItem('charge_manipulator')){
        openPagedDialogue('Painel de equilíbrio',['O sistema exige o Manipulador de Cargas concedido após a abertura do jardim.'],[{label:'Fechar',callback:hidePanel}]);
      }else{
        openChargePuzzle();
      }
      return;
    case 'charge_node':
      cycleChargeNode(object);
      return;
    case 'ion_bench':
      if(state.puzzles.charge_balance) openIonBench();
      else openPagedDialogue('Oficina de Ícaro',['A oficina usa os mesmos condutores do portão. Ajuste o painel de carga para alimentar a bancada.'],[{label:'Ir ao painel',callback:hidePanel}]);
      return;
    case 'beacon':
      activateBeacon(object);
      return;
    case 'bridge_console':
      if(state.flags.bridge_open){
        toast('A ponte está energizada.');
      }else if(!hasItem('portable_battery')){
        openPagedDialogue('Terminal da ponte',['A bateria interna está descarregada. Uma bateria portátil pode alimentar o mecanismo sem ser consumida.'],[{label:'Fechar',callback:hidePanel}]);
      }else{
        state.flags.bridge_open = true;
        if(!state.discoveredTerminals.includes(object.id)) state.discoveredTerminals.push(object.id);
        awardOnce('puzzle:bridge_power',15,'Ponte energizada');
        audio.ok();
        refreshMissionProgress();
        saveProgress(true);
        toast('Ponte temporária estabilizada.', 'good');
      }
      return;
    case 'iso_console':
      openIsoelectronicGatePuzzle();
      return;
    case 'ridge_station':
      openRidgeStationPuzzle(object);
      return;
    case 'shrine':
      openTrial(object.data.shrineId);
      return;
    case 'field_station':
      if(!hasItem('research_notes')){
        openPagedDialogue('Posto de campo',['A prancheta de Maya está perto da bancada. Recolha as fichas para comparar as duas leituras.'],[{label:'Entendi',callback:hidePanel}]);
      }else{
        openTrial('field_reading');
      }
      return;
    case 'station_shell':
      openShellVisualizer();
      return;
    case 'station_compare':
      openRadiusComparison();
      return;
    case 'station_ion':
      openLab();
      return;
    case 'station_iso':
      openIsoGeneric(10);
      return;
    case 'station_trend':
      if(!missionCompleted('main_05')){
        openPagedDialogue('Explorador bloqueado',['Conquiste primeiro o Santuário Tendências do Raio.'],[{label:'Fechar',callback:hidePanel}]);
      }else{
        openPeriodicExplorer();
      }
      return;
    case 'station_analyzer':
      if(!['H','C','O'].every(symbol => state.samples.includes(symbol))){
        openPagedDialogue('Bancada de Lina',['As gavetas têm espaço para H, C e O. O mapa mostra a próxima cápsula que falta.'],[{label:'Voltar ao pátio',callback:hidePanel}]);
      }else if(!missionCompleted('main_03') || state.puzzles.sample_triage){
        openTrial('sample_triage',openSampleAnalyzer);
      }else{
        openSampleAnalyzer();
      }
      return;
    case 'radius_station':
      openRadiusOrderPuzzle();
      return;
    case 'crate':
      pushCrate(object);
      return;
    case 'reset_terminal':
      openConfirm('Resetar blocos condutores','Os dois blocos voltarão às posições iniciais. Nenhuma missão será perdida.',() => {
        resetCrates();
        hidePanel();
      });
      return;
    case 'broken_sign':
      repairBrokenSign(object);
      return;
    case 'sign':
      openPagedDialogue('Placa do Campus Periodicum',[object.data.text],[{label:'Fechar',callback:hidePanel}]);
      return;
    case 'telescope':
      interactTelescope();
      return;
    case 'campus_core':
      if(missionCompleted('main_14')){
        openTrial('campus_core');
      }else{
        openPagedDialogue('Câmara do núcleo',['A Dra. Nobre está na câmara com os controles. Fale com ela para começar o teste.'],[{label:'Voltar à câmara',callback:hidePanel}]);
      }
      return;
    case 'tram':
      if(!missionCompleted('main_15')){
        openPagedDialogue('Bonde do observatório',['O circuito da via aguarda a energia do núcleo.'],[{label:'Voltar',callback:hidePanel}]);
      }else{
        openPagedDialogue('Bonde do observatório',['O primeiro bonde da manhã está de partida para o Laboratório Central.'],[
          {label:'Embarcar',className:'good',callback(){
            travelTo(LAB_ARRIVAL.map,[Math.floor(LAB_ARRIVAL.x/TILE),Math.floor(LAB_ARRIVAL.y/TILE)],LAB_ARRIVAL.dir,'tram');
            toast('Laboratório Central · última parada', 'good');
          }},
          {label:'Ficar na praça',callback:hidePanel}
        ]);
      }
      return;
    case 'discovery_map':
      openNotebook('elements');
      return;
    case 'firefly_signal':
    case 'crystal_positive':
    case 'crystal_negative':
      openPagedDialogue('Objeto de pesquisa',['Use Q com o Scanner de Elétrons para registrar uma leitura completa.'],[{label:'Fechar',callback:hidePanel}]);
      return;
    default:
      openPagedDialogue('Objeto do campus',['O equipamento está estável e não requer uma ação neste momento.'],[{label:'Fechar',callback:hidePanel}]);
  }
}

function tryInteract(){
  if(panelOpen() || !gameStarted) return;
  const target = nearestTarget('interact',29);
  if(!target){
    toast('Nada para interagir ao alcance.');
    return;
  }
  audio.ensure();
  if(target.kind === 'npc') openNPCDialogue(target.entity);
  else interactWorldObject(target.object);
}

/* ---------- Registro de missões ---------- */

function missionStatusLabel(status){
  return {
    locked:'Bloqueada',
    available:'Disponível',
    active:'Ativa',
    completed:'Concluída'
  }[status] || status;
}

function missionCardHtml(mission){
  const progress = missionState(mission.id);
  const isTracked = state.trackedMission === mission.id;
  const objective = mission.stages[progress.stage]?.text || mission.description;
  const trackButton = progress.status === 'active'
    ? `<button class="btn" type="button" data-track-mission="${escapeHtml(mission.id)}">${isTracked ? '✓ Rastreando' : 'Rastrear'}</button>`
    : '';
  return `
    <article class="quest-card ${escapeHtml(progress.status)}">
      <div class="row" style="justify-content:space-between">
        <h3>${escapeHtml(mission.title)}</h3>
        <span class="pill">${mission.type === 'main' ? 'Principal' : 'Paralela'}</span>
      </div>
      <p class="small">${escapeHtml(mission.description)}</p>
      <div class="quest-meta">
        <span class="pill">${escapeHtml(missionStatusLabel(progress.status))}</span>
        <span class="pill">Etapa ${progress.stage + 1}/${mission.stages.length}</span>
        ${isTracked ? '<span class="pill tracked">Objetivo rastreado</span>' : ''}
      </div>
      <p><b>Objetivo:</b> ${escapeHtml(objective)}</p>
      <div class="foot">${trackButton}</div>
    </article>
  `;
}

function discoverySummaryHtml(){
  const regionItems = REGIONS.map(region => {
    const discovered = state.discoveredRegions.includes(region.id);
    return `<div class="discovery-card">${discovered ? '◆' : '◇'} ${escapeHtml(discovered ? region.name : 'Região não descoberta')}</div>`;
  }).join('');
  return `
    <div class="grid wide">
      <div class="discovery-card"><b>Amostras H–Ar</b><br>${state.samples.length}/18</div>
      <div class="discovery-card"><b>Registros de pesquisa</b><br>${state.readLogs.length}/${worldObjects.filter(object => object.type === 'research_log').length}</div>
      <div class="discovery-card"><b>Fragmentos periódicos</b><br>${state.periodicFragments.length}/6</div>
      <div class="discovery-card"><b>Emblemas secretos</b><br>${state.emblems.length}/4</div>
      <div class="discovery-card"><b>Segredos dos interiores</b><br>${state.interiorSecrets.length}/${life.rooms.length}</div>
      <div class="discovery-card"><b>Peças de núcleo estável</b><br>${state.stableCorePieces.length}/3</div>
    </div>
    <div class="sep"></div>
    <h3>Regiões</h3>
    <div class="grid wide">${regionItems}</div>
    ${state.interiorClues.length || state.interiorSecrets.length ? interiorNotebookHtml() : ''}
    <h3>Interiores visitados · ${state.visitedRooms.length}/${rooms.length}</h3>
    <div class="grid wide">${state.visitedRooms.map(id => `<div class="discovery-card">${escapeHtml(roomById[id].name)}</div>`).join('')}</div>
  `;
}

function openMissionLog(tab='active'){
  state.tutorials.missions = true;
  const validTabs = ['active','completed','main','side','discoveries'];
  if(!validTabs.includes(tab)) tab = 'active';

  let missions = [];
  if(tab === 'active') missions = ALL_MISSIONS.filter(mission => ['active','available'].includes(missionState(mission.id).status));
  if(tab === 'completed') missions = ALL_MISSIONS.filter(mission => missionState(mission.id).status === 'completed');
  if(tab === 'main') missions = MAIN_MISSIONS.filter(mission => missionState(mission.id).status !== 'locked');
  if(tab === 'side') missions = SIDE_MISSIONS.filter(mission => missionState(mission.id).status !== 'locked');

  const tabs = [
    ['active','Ativas'],
    ['completed','Concluídas'],
    ['main','Principais'],
    ['side','Paralelas'],
    ['discoveries','Descobertas']
  ].map(([id,label]) => `<button class="tab ${tab === id ? 'active' : ''}" type="button" data-mission-tab="${id}">${label}</button>`).join('');

  const body = tab === 'discoveries'
    ? discoverySummaryHtml()
    : missions.length
      ? `<div class="col">${missions.map(missionCardHtml).join('')}</div>`
      : '<p class="muted">Nenhuma missão nesta seção.</p>';

  showPanel(`
    <h2 id="panelTitle">Diário de missões <span class="small">J</span></h2>
    ${tab === 'main' ? `<div class="chapter-list">${chapters.map((chapter,index) => {
      const span = MAIN_MISSIONS.slice(chapter.from-1,chapter.to);
      const count = span.filter(mission => missionCompleted(mission.id)).length;
      return `<div class="chapter-step ${count === span.length ? 'finished' : ''}">
        <b>${index+1}. ${escapeHtml(chapter.title)}</b><span>${count}/${span.length} missões</span>
      </div>`;
    }).join('')}</div>` : ''}
    <div class="tabs">${tabs}</div>
    ${body}
  `,{
    kind:'missions',
    onMount(){
      uicontent.querySelectorAll('[data-mission-tab]').forEach(button => {
        button.addEventListener('click',() => openMissionLog(button.dataset.missionTab));
      });
      uicontent.querySelectorAll('[data-track-mission]').forEach(button => {
        button.addEventListener('click',() => {
          state.trackedMission = button.dataset.trackMission;
          saveProgress();
          updateHUD();
          openMissionLog(tab);
        });
      });
    }
  });
  saveProgress();
}

/* ---------- Inventário e Caderno de Pesquisa ---------- */

function drawItemIcon(canvas, item){
  const iconContext = canvas.getContext('2d');
  iconContext.imageSmoothingEnabled = false;
  iconContext.clearRect(0,0,24,24);
  iconContext.fillStyle = '#0b0f1c';
  iconContext.fillRect(0,0,24,24);
  iconContext.fillStyle = item.color;
  if(item.kind.includes('Amostra')){
    iconContext.fillRect(7,3,10,17);
    iconContext.fillStyle = '#0b1b28';
    iconContext.fillRect(9,6,6,8);
    iconContext.fillStyle = '#dff8ff';
    iconContext.fillRect(10,8,4,2);
  }else if(item.kind.includes('Ferramenta')){
    iconContext.fillRect(4,5,16,12);
    iconContext.fillStyle = '#0b1b28';
    iconContext.fillRect(7,7,10,6);
    iconContext.fillStyle = '#e7eaf6';
    iconContext.fillRect(9,9,6,2);
    iconContext.fillStyle = '#565e78';
    iconContext.fillRect(9,18,6,3);
  }else if(item.kind.includes('Colecionável') || item.kind === 'Segredo'){
    iconContext.fillRect(8,3,8,18);
    iconContext.fillRect(3,8,18,8);
    iconContext.fillStyle = '#fff3bf';
    iconContext.fillRect(10,7,4,10);
  }else{
    iconContext.fillRect(4,6,16,13);
    iconContext.fillStyle = '#172033';
    iconContext.fillRect(7,9,10,3);
    iconContext.fillStyle = '#e7eaf6';
    iconContext.fillRect(16,8,2,7);
  }
}

function openInventory(){
  state.tutorials.inventory = true;
  const owned = ITEMS.filter(item => inventoryCount(item.id) > 0);
  const cards = owned.map(item => `
    <article class="item-card">
      <canvas class="item-icon" width="24" height="24" data-item-icon="${escapeHtml(item.id)}" aria-hidden="true"></canvas>
      <div>
        <div class="item-name">${escapeHtml(item.name)} <span class="item-qty">×${inventoryCount(item.id)}</span></div>
        <div class="small">${escapeHtml(item.kind)}${item.key ? ' · protegido' : ''}</div>
        <p class="small">${escapeHtml(item.description)}</p>
      </div>
    </article>
  `).join('');

  showPanel(`
    <h2 id="panelTitle">Inventário <span class="small">I</span></h2>
    <div class="row">
      <span class="pill">${owned.length} tipos de item</span>
      <span class="pill">${state.samples.length}/18 amostras catalogadas</span>
      <button class="btn primary" id="openNotebookBtn" type="button">Abrir Caderno de Pesquisa</button>
    </div>
    <div class="sep"></div>
    <div class="inventory-grid">${cards || '<p class="muted">O inventário está vazio.</p>'}</div>
  `,{
    kind:'inventory',
    onMount(){
      uicontent.querySelectorAll('[data-item-icon]').forEach(canvas => {
        const item = ITEM_BY_ID[canvas.dataset.itemIcon];
        if(item) drawItemIcon(canvas,item);
      });
      document.getElementById('openNotebookBtn').addEventListener('click',() => openNotebook('elements'));
    }
  });
  saveProgress();
}

function elementNotebookHtml(){
  return `
    <div class="row">
      <span class="pill">${state.samples.length}/18 cápsulas</span>
      <span class="small">Raios neutros aproximados para uso didático.</span>
    </div>
    <div class="sep"></div>
    <div class="element-grid">
      ${ELEMENTS.map(element => {
        const discovered = state.samples.includes(element.symbol);
        if(!discovered) return '<article class="element-card locked">? · amostra não descoberta</article>';
        return `
          <article class="element-card">
            <div class="row" style="justify-content:space-between">
              <span class="element-symbol">${element.symbol}</span>
              <span class="pill">Z=${element.z}</span>
            </div>
            <b>${escapeHtml(element.name)}</b>
            <div class="small">Camadas ${element.shells.join('–')} · ≈ ${element.radius} pm</div>
            <p class="small">${escapeHtml(element.fact)}</p>
            <div class="small accent">${escapeHtml(element.location)}</div>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function ionsNotebookHtml(){
  const ions = [
    {symbol:'Li',charge:1},
    {symbol:'O',charge:-2},
    {symbol:'F',charge:-1},
    {symbol:'Na',charge:1},
    {symbol:'Mg',charge:2},
    {symbol:'Al',charge:3},
    {symbol:'Cl',charge:-1}
  ];
  return `
    <p class="small">Modelo simplificado: elétrons = Z − carga. O raio iônico abaixo é uma aproximação interna do simulador, não um valor experimental exato.</p>
    <div class="grid wide">
      ${ions.map(ion => {
        const element = ELEMENT_BY_SYMBOL[ion.symbol];
        const unlocked = state.samples.includes(ion.symbol) || state.shrines.ions || state.shrines.iso;
        if(!unlocked) return '<div class="discovery-card muted">Íon ainda não registrado</div>';
        const electrons = element.z - ion.charge;
        return `
          <div class="discovery-card">
            <b>${element.symbol}<sup>${ion.charge > 0 ? `${ion.charge}+` : `${Math.abs(ion.charge)}−`}</sup></b>
            <div>${electrons} e⁻ · camadas ${electronsToShells(electrons).join('–')}</div>
            <div class="small">Raio didático ≈ ${ionRadiusApprox(element.z,ion.charge)} pm</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function interiorNotebookHtml(){
  const entries = life.rooms.filter(({id}) => state.interiorClues.includes(id) || state.interiorSecrets.includes(id));
  return `<h3>Achados nos interiores</h3><div class="col">${entries.map(({id,map,clue,secret}) => {
    const found = state.interiorSecrets.includes(id);
    const entry = found ? secret : clue;
    return `<article class="discovery-card">
      <b>${escapeHtml(entry.title)}</b>
      <p class="small">${escapeHtml(roomById[map].name)} · ${found ? 'Segredo descoberto' : 'Pista anotada'}</p>
      <p>${escapeHtml(entry.text)}</p>
    </article>`;
  }).join('')}</div>`;
}

function logsNotebookHtml(){
  const logObjects = worldObjects.filter(object => object.type === 'research_log');
  return `
    ${state.interiorClues.length || state.interiorSecrets.length ? interiorNotebookHtml() : ''}
    <div class="col">
      ${logObjects.map(object => {
        const read = state.readLogs.includes(object.id);
        return `
          <article class="discovery-card">
            <b>${read ? escapeHtml(object.data.title) : 'Registro não encontrado'}</b>
            <p class="small">${read ? escapeHtml(object.data.text) : 'Explore mesas, acampamentos e terminais opcionais.'}</p>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function comparisonsNotebookHtml(){
  const entries = [
    ['Tendências periódicas',state.shrines.trend,'O raio tende a aumentar para baixo e para a esquerda.'],
    ['Cátions e ânions',state.shrines.ions,'Cátions tendem a ser menores; ânions, maiores que o átomo neutro correspondente.'],
    ['Série isoeletrônica',state.shrines.iso || state.puzzles.isoelectronic_gate,'Com o mesmo número de elétrons, maior Z tende a produzir menor raio.'],
    ['Blindagem eletrônica',state.shrines.zeff || state.beacons.length === 3,'Camadas internas reduzem a atração sentida pelos elétrons externos.'],
    ['Ordem de raios',state.puzzles.radius_order || state.shrines.mix,'Comparações precisam considerar período, grupo, carga e contagem eletrônica.']
  ];
  return `<div class="col">${entries.map(([title,complete,text]) => `
    <article class="discovery-card">
      <b>${complete ? '✔' : '◇'} ${escapeHtml(title)}</b>
      <p class="small">${complete ? escapeHtml(text) : 'Complete a atividade associada para registrar a explicação.'}</p>
    </article>
  `).join('')}</div>`;
}

function historyNotebookHtml(){
  const milestones = historyMilestones(state);
  const dateFormat = new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
  const rows = [];
  const renderEvent = ([type,title],when='') => `
    <li><span class="history-type">${type}</span><strong>${escapeHtml(title)}</strong>${when}</li>`;
  for(const entry of [...state.history].reverse()){
    const milestone = milestones.get(entry.id);
    if(!milestone) continue;
    const date = new Date(entry.at);
    const when = `<time datetime="${date.toISOString()}">${dateFormat.format(date)}</time>`;
    rows.push(renderEvent(milestone,when));
    milestones.delete(entry.id);
  }

  const [background,story] = CHARACTER_OPTIONS.background.choices[state.character.background];
  return `
    <article class="character-bio">
      <h3><bdi>${escapeHtml(state.character.name)}</bdi></h3>
      <strong>${background}</strong>
      <p>${escapeHtml(story)}</p>
      ${state.character.bio ? `<p dir="auto">${escapeHtml(state.character.bio)}</p>` : ''}
    </article>
    ${rows.length ? `<h3>Linha do tempo</h3><ol class="history-events">${rows.join('')}</ol>` : ''}
    ${milestones.size ? `
      <h3>Progresso anterior</h3>
      <ul class="history-events">${[...milestones.values()].map(milestone => renderEvent(milestone)).join('')}</ul>` : ''}
  `;
}

function openNotebook(tab='elements'){
  const tabs = [
    ['elements','Elementos'],
    ['ions','Íons'],
    ['logs','Registros'],
    ['comparisons','Comparações'],
    ['history','Histórico']
  ];
  if(!tabs.some(([id]) => id === tab)) tab = 'elements';
  const content = {
    elements:elementNotebookHtml,
    ions:ionsNotebookHtml,
    logs:logsNotebookHtml,
    comparisons:comparisonsNotebookHtml,
    history:historyNotebookHtml
  }[tab]();
  showPanel(`
    <h2 id="panelTitle">Caderno de Pesquisa</h2>
    <div class="tabs">
      ${tabs.map(([id,label]) => `<button class="tab ${id === tab ? 'active' : ''}" type="button" aria-pressed="${id === tab}" data-notebook-tab="${id}">${label}</button>`).join('')}
    </div>
    ${content}
  `,{
    kind:'notebook',focus:'[data-notebook-tab="'+tab+'"]',
    onMount(){
      uicontent.querySelectorAll('[data-notebook-tab]').forEach(button => {
        button.addEventListener('click',() => openNotebook(button.dataset.notebookTab));
      });
    }
  });
}

/* ---------- Mapa esquemático ---------- */

function targetWorldPosition(targetId){
  const object = worldObjectById[targetId];
  if(object){
    const rect = objectRect(object);
    return {x:rect.x + rect.w/2,y:rect.y + rect.h/2,map:object.map};
  }
  const npc = npcEntityById[targetId];
  if(npc) return {x:npc.cx,y:npc.cy,map:npc.map};
  return null;
}

function regionForWorldPosition(x, y){
  return REGIONS.find(region => pointInRegion(x,y,region));
}

function missionTargetId(mission = trackedMission()){
  if(!mission) return '';
  const {req,target} = mission.stages[missionState(mission.id).stage];
  if(req.type === 'samples') return `sample_${req.ids.find(symbol => !state.samples.includes(symbol))}`;
  if(req.type === 'all_shrines') return `shrine_${SHRINE_IDS.find(id => !state.shrines[id])}`;
  if(req.type === 'set'){
    const id = req.ids.find(id => !state[req.set].includes(id));
    if(id && req.set === 'interiorSecrets') return (state.interiorClues.includes(id) ? 'secret_' : 'clue_')+id;
    return id || target;
  }
  if(req.type === 'turnin') return req.npc;
  if(target === 'aux_telescope' && !hasItem('spectroscopy_lens')) return 'lens_cabinet';
  if(mission.id === 'main_16' && (player.map === 'dome' || (player.map === 'exterior' && regionForWorldPosition(player.cx,player.cy)?.id === 'observatory'))) return 'return_tram';
  return target || '';
}

function localTargetId(targetId,map){
  const target = targetWorldPosition(targetId);
  if(!target) return '';
  if(target.map === map.id) return targetId;
  if(map === exteriorMap) return `entry_${target.map}`;
  return `exit_${map.id}`;
}

function routeToObjective(targetId,map=campusMaps[player.map],origin=player){
  const target = targetWorldPosition(localTargetId(targetId,map));
  if(!target) return [];
  return walkPath(blockedWalkTiles(map),origin,
    (tx,ty) => distance((tx+.5)*TILE,(ty+.5)*TILE,target.x,target.y) < 29);
}

function blockedWalkTiles(map){
  const blocked = new Uint8Array(map.solidTiles);
  if(map === exteriorMap && state.flags.bridge_open){
    for(const key of bridgeTiles){
      const [tx,ty] = key.split(',').map(Number);
      blocked[tileIndex(tx,ty)] = 0;
    }
  }
  for(const object of map.objects){
    if(!objectIsSolid(object)) continue;
    for(const {tx,ty} of sampleTilesForRect(objectRect(object))){
      if(inWorld(tx,ty)) blocked[tileIndex(tx,ty)] = 1;
    }
  }
  return blocked;
}

function walkPath(blocked,origin,isGoal){
  const parent = new Int16Array(blocked.length).fill(-1);
  const queue = new Int16Array(blocked.length);
  const start = tileIndex(Math.floor(origin.cx/TILE),Math.floor(origin.cy/TILE));
  parent[start] = start;
  queue[0] = start;
  let size = 1;
  for(let head=0; head<size; head++){
    const current = queue[head];
    const tx = current % WORLD_W;
    const ty = Math.floor(current / WORLD_W);
    if(isGoal(tx,ty)){
      const route = [];
      for(let point=current; point !== start; point=parent[point]){
        route.push({tx:point % WORLD_W,ty:Math.floor(point/WORLD_W)});
      }
      return route.reverse();
    }
    for(const [x,y] of [[tx,ty-1],[tx+1,ty],[tx,ty+1],[tx-1,ty]]){
      if(!inWorld(x,y)) continue;
      const next = tileIndex(x,y);
      if(blocked[next] || parent[next] !== -1) continue;
      parent[next] = current;
      queue[size++] = next;
    }
  }
  return [];
}

const mapTerrain = {
  [Tile.PATH]:'#786e54',[Tile.PAVING]:'#8a7768',[Tile.LAB]:'#61464e',[Tile.CARPET]:'#885a64',
  [Tile.WATER]:'#315b55',[Tile.MARSH]:'#477267',[Tile.BRIDGE]:'#a27e59',[Tile.TREE]:'#204336',
  [Tile.FOREST]:'#2c5446',[Tile.FENCE]:'#59715e',[Tile.GARDEN]:'#39715a',[Tile.RIDGE]:'#6b5b59',
  [Tile.CLIFF]:'#4b3d43',[Tile.OBSERVATORY]:'#724f62',[Tile.WALL]:'#a99379',[Tile.ARCHIVE]:'#62534d',[Tile.ROCK]:'#493a40',
  [Tile.MOSAIC]:'#9a846d',[Tile.PLANK]:'#815e49'
};

function drawMapCanvas(canvas,labels,map){
  const graphics = canvas.getContext('2d');
  const [left,top,width,height] = map.bounds;
  const scale = Math.min((canvas.width-76)/width,(canvas.height-40)/height);
  const offsetX = (canvas.width-width*scale)/2;
  const offsetY = (canvas.height-height*scale)/2;
  const xAt = tx => offsetX+(tx-left)*scale;
  const yAt = ty => offsetY+(ty-top)*scale;
  const paintPoint = (x,y,size,color) => {
    graphics.fillStyle = color;
    graphics.fillRect(xAt(x)-size/2,yAt(y)-size/2,size,size);
  };
  const renderLabel = (name,x,y,known=true) => {
    const label = document.createElement('span');
    label.className = known ? 'map-place' : 'map-place undiscovered';
    label.textContent = name;
    label.style.left = `${x / canvas.width * 100}%`;
    label.style.top = `${y / canvas.height * 100}%`;
    labels.append(label);
  };
  graphics.fillStyle = '#21171c';
  graphics.fillRect(0,0,canvas.width,canvas.height);
  graphics.fillStyle = '#343a2b';
  graphics.fillRect(offsetX,offsetY,width*scale,height*scale);
  for(let ty=top; ty<top+height; ty++){
    for(let tx=left; tx<left+width; tx++){
      const tile = getTile(tx,ty,map);
      const color = map === exteriorMap && state.flags.bridge_open && bridgeTiles.has(tileKey(tx,ty)) ? mapTerrain[Tile.BRIDGE] : mapTerrain[tile];
      if(!color) continue;
      graphics.fillStyle = color;
      graphics.fillRect(Math.floor(xAt(tx)),Math.floor(yAt(ty)),Math.ceil(scale),Math.ceil(scale));
    }
  }

  if(map === exteriorMap){
    for(const region of REGIONS){
      const known = state.discoveredRegions.includes(region.id);
      if(!known){
        graphics.fillStyle = 'rgba(35,22,26,.56)';
        graphics.fillRect(xAt(region.x),yAt(region.y),region.w*scale,region.h*scale);
      }
      graphics.strokeStyle = known ? '#d0b5a1' : '#87715f';
      graphics.strokeRect(xAt(region.x),yAt(region.y),region.w*scale,region.h*scale);
      renderLabel(known ? region.name : region.name.replace(' dos Gases Nobres',''),xAt(region.x)+4,yAt(region.y)+3,known);
    }
  }else{
    renderLabel(map.name,offsetX+4,offsetY+3);
  }

  for(const object of map.objects){
    const x = object.tx+.5;
    const y = object.ty+.5;
    if(object.type === 'portal') paintPoint(x,y,8,'#e5b783');
    else if(object.type === 'shrine') paintPoint(x,y,6,state.shrines[object.data.shrineId] ? '#c1cf9a' : '#e0977a');
    else if(state.discoveredTerminals.includes(object.id)) paintPoint(x,y,4,'#d2a7bb');
  }
  for(const npc of map.npcs) paintPoint(npc.cx/TILE,npc.cy/TILE,4,'#f2e6d4');

  const marker = targetWorldPosition(localTargetId(missionTargetId(),map));
  const viewOrigin = player.map === map.id ? player : exteriorMap === map && roomById[player.map] ?
    {cx:(roomById[player.map].landing[0]+.5)*TILE,cy:(roomById[player.map].landing[1]+.5)*TILE} : null;
  if(marker){
    graphics.fillStyle = '#ffe2a5';
    if(viewOrigin){
      for(const {tx,ty} of routeToObjective(missionTargetId(),map,viewOrigin)){
        graphics.fillRect(xAt(tx+.5)-1,yAt(ty+.5)-1,2,2);
      }
    }
    graphics.strokeStyle = '#ffe2a5';
    graphics.lineWidth = 2;
    graphics.strokeRect(xAt(marker.x/TILE)-5,yAt(marker.y/TILE)-5,10,10);
  }
  if(viewOrigin){
    paintPoint(viewOrigin.cx/TILE,viewOrigin.cy/TILE,7,'#fff0d4');
    paintPoint(viewOrigin.cx/TILE,viewOrigin.cy/TILE,3,'#e0977a');
  }
}

function openMap(mapId=player.map){
  state.tutorials.map = true;
  const map = campusMaps[mapId];
  const mission = trackedMission();
  const target = targetWorldPosition(missionTargetId(mission));
  const destination = target ? (target.map === 'exterior' ? regionForWorldPosition(target.x,target.y)?.name : campusMaps[target.map].name) : '';
  showPanel(`
    <h2 id="panelTitle">Mapa do Campus Periodicum <span class="small">M</span></h2>
    ${player.map !== 'exterior' ? `<div class="tabs">
      <button class="tab ${mapId === player.map ? 'active' : ''}" id="localMapTab" type="button">${escapeHtml(campusMaps[player.map].name)}</button>
      <button class="tab ${mapId === 'exterior' ? 'active' : ''}" id="exteriorMapTab" type="button">Exterior do campus</button>
    </div>` : ''}
    ${mission ? `<p><b>${escapeHtml(mission.title)}</b> · ${escapeHtml(mission.stages[missionState(mission.id).stage].text)}</p>` : ''}
    ${destination ? `<p class="small">Destino · ${escapeHtml(destination)}</p>` : ''}
    <div class="map-shell"><div class="map-board">
      <canvas id="mapCanvas" width="720" height="382" aria-label="${map === exteriorMap ? 'Planta do campus' : `Planta de ${escapeHtml(map.name)}`}"></canvas>
      <div class="map-labels" id="mapLabels"></div>
    </div></div>
    <p class="map-legend small"><span>■ Você</span><span>□ Objetivo</span><span>··· Rota</span><span>■ Porta</span><span>◆ Santuário</span><span>▪ Pessoa</span></p>
  `,{
    kind:'map',
    onMount(){
      drawMapCanvas(document.getElementById('mapCanvas'),document.getElementById('mapLabels'),map);
      document.getElementById('localMapTab')?.addEventListener('click',() => openMap(player.map));
      document.getElementById('exteriorMapTab')?.addEventListener('click',() => openMap('exterior'));
    }
  });
  saveProgress();
}

/* ---------- Teoria preservada ---------- */

function openTheory(){
  showPanel(`
    <h2 id="panelTitle">Ficha de Química — Raio Atômico</h2>
    <ul class="theory">
      <li><b>Raio atômico:</b> distância efetiva do núcleo à borda da nuvem eletrônica em uma definição operacional.</li>
      <li><b>Tendências:</b> aumenta <u>para baixo</u> no grupo, pelas novas camadas, e <u>para a esquerda</u> no período, pela menor atração nuclear efetiva comparativa.</li>
      <li><b>Íons:</b> cátion perde elétrons e tende a ficar <b>menor</b>; ânion ganha elétrons e tende a ficar <b>maior</b>.</li>
      <li><b>Série isoeletrônica:</b> com a mesma contagem de elétrons, a espécie com maior Z tende a ter <b>menor raio</b>.</li>
      <li><b>Blindagem:</b> elétrons internos reduzem parcialmente a atração sentida pelos elétrons mais externos.</li>
      <li><b>Modelo 2–8–8:</b> simplificação pedagógica usada até o argônio neste jogo.</li>
    </ul>
    <div class="sep"></div>
    <p class="small">Valores de raio e a fórmula iônica deste projeto são aproximações didáticas, não dados experimentais universais.</p>
  `,{kind:'theory'});
}

/* ---------- Laboratório: simuladores preservados e expandidos ---------- */

function prepareDiagramCanvas(canvas,width,height){
  const ratio = Math.min(window.devicePixelRatio || 1,3);
  const pixelWidth = Math.round(width*ratio);
  const pixelHeight = Math.round(height*ratio);
  if(canvas.width !== pixelWidth || canvas.height !== pixelHeight){
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const graphics = canvas.getContext('2d');
  graphics.setTransform(pixelWidth/width,0,0,pixelHeight/height,0,0);
  return graphics;
}

function drawAtomDiagram(graphics, centerX, centerY, visualRadius, shells, color, label, animate=true){
  graphics.fillStyle = '#493337';
  graphics.beginPath();
  graphics.arc(centerX,centerY,8,0,Math.PI*2);
  graphics.fill();
  const radii = [18,32,46];
  graphics.strokeStyle = '#87645d';
  graphics.lineWidth = 1;
  for(let index=0; index<shells.length; index++){
    if(shells[index] <= 0) continue;
    graphics.beginPath();
    graphics.arc(centerX,centerY,radii[index],0,Math.PI*2);
    graphics.stroke();
  }

  const animationTime = animate && !state.settings.reducedMotion ? performance.now()/1000 : 0;
  for(let shellIndex=0; shellIndex<shells.length; shellIndex++){
    const count = shells[shellIndex];
    const radius = radii[shellIndex];
    for(let electron=0; electron<count; electron++){
      const angle = animationTime * (.5 + shellIndex * .3) + electron / Math.max(1,count) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      graphics.fillStyle = '#f2e6d4';
      graphics.fillRect(Math.round(x-1),Math.round(y-1),2,2);
    }
  }

  graphics.strokeStyle = color;
  graphics.lineWidth = 2;
  graphics.beginPath();
  graphics.arc(centerX,centerY,visualRadius,0,Math.PI*2);
  graphics.stroke();
  graphics.fillStyle = '#ead5c3';
  graphics.font = '12px monospace';
  const lines = label.split('\n');
  lines.forEach((line,index) => graphics.fillText(line,centerX-45,centerY+visualRadius+16+index*14));
}

function openLab(initialZ=11, initialCharge=1){
  let z = clamp(Math.round(initialZ),1,18);
  let charge = Math.round(initialCharge);
  let animate = !state.settings.reducedMotion;

  const chargeBounds = () => ({
    min:Math.max(-3,z-18),
    max:Math.min(4,z)
  });
  const bounds = chargeBounds();
  charge = clamp(charge,bounds.min,bounds.max);

  showPanel(`
    <h2 id="panelTitle">Laboratório: Visualizador de Raio Atômico & Íons</h2>
    <div class="row">
      <div class="col">
        <label for="zRange">Elemento: <b id="labElementLabel">${symbolOf(z)}</b> — Z=<span id="labZLabel">${z}</span></label>
        <input id="zRange" name="atomic_number" type="range" min="1" max="18" value="${z}">
        <label for="qRange">Carga: <b id="labChargeLabel">${formatCharge(charge)}</b> <span class="small">(q&gt;0 cátion; q&lt;0 ânion)</span></label>
        <input id="qRange" name="ion_charge" type="range" min="${bounds.min}" max="${bounds.max}" value="${charge}">
        <div class="pill">Elétrons: <b id="labElectronCount">${z-charge}</b></div>
        <div id="labRadiusOutput"></div>
        <div class="row">
          <button class="btn" id="btnIso" type="button">Série isoeletrônica: 10 e⁻</button>
          <button class="btn" id="btnIsoAny" type="button">E variável</button>
        </div>
        <div class="row">
          <button class="btn" id="btnExamples" type="button">Exemplos rápidos</button>
          <button class="btn" id="btnResetLab" type="button">Reset: Na⁺</button>
          <button class="btn" id="btnAnimLab" type="button">${animate ? '⏸ Pausar' : '▶ Animar'}</button>
        </div>
      </div>
      <div class="col" style="flex:1;min-width:min(420px,88vw)">
        <canvas id="labviz" width="520" height="294" style="width:100%;height:auto;background:#21171c;outline:1px solid #644b4b" aria-label="Comparação visual entre átomo neutro e íon"></canvas>
      </div>
    </div>
    <div class="sep"></div>
    <p class="small">Modelo visual didático com valores aproximados. Distribuição eletrônica simplificada 2–8–8 até Ar.</p>
  `,{
    kind:'lab',
    onMount(){
      const canvas = document.getElementById('labviz');
      const graphics = prepareDiagramCanvas(canvas,520,294);
      const zRange = document.getElementById('zRange');
      const chargeRange = document.getElementById('qRange');

      const updateLabels = () => {
        const currentBounds = chargeBounds();
        chargeRange.min = currentBounds.min;
        chargeRange.max = currentBounds.max;
        charge = clamp(charge,currentBounds.min,currentBounds.max);
        chargeRange.value = charge;
        document.getElementById('labElementLabel').textContent = symbolOf(z);
        document.getElementById('labZLabel').textContent = z;
        document.getElementById('labChargeLabel').textContent = formatCharge(charge);
        document.getElementById('labElectronCount').textContent = z-charge;
        document.getElementById('labRadiusOutput').innerHTML =
          `Raio neutro ≈ <b>${NEUTRAL_PM[z]} pm</b> · raio do íon ≈ <b>${ionRadiusApprox(z,charge)} pm</b>`;
      };

      const draw = () => {
        if(!document.getElementById('labviz')) return;
        graphics.imageSmoothingEnabled = false;
        graphics.fillStyle = '#21171c';
        graphics.fillRect(0,0,520,294);
        graphics.fillStyle = '#302229';
        graphics.fillRect(0,0,520,70);
        const neutralRadius = NEUTRAL_PM[z] || 100;
        const ionRadius = ionRadiusApprox(z,charge);
        const maxRadius = Math.max(neutralRadius,ionRadius,40);
        const scale = 96/maxRadius;
        graphics.fillStyle = '#c7b4a7';
        graphics.font = '12px monospace';
        graphics.fillText('neutro',112,22);
        graphics.fillText('íon',325,22);
        graphics.fillStyle = '#644b4b';
        graphics.fillRect(70,35,170,6);
        graphics.fillRect(290,35,170,6);
        graphics.fillStyle = '#edb381';
        graphics.fillRect(70,35,neutralRadius/maxRadius*170,6);
        graphics.fillStyle = charge < 0 ? '#d2a7bb' : '#c1cf9a';
        graphics.fillRect(290,35,ionRadius/maxRadius*170,6);
        drawAtomDiagram(graphics,155,158,neutralRadius*scale,electronsToShells(z),'#edb381',`${symbolOf(z)} (0)\n${neutralRadius} pm`,animate);
        drawAtomDiagram(graphics,370,158,ionRadius*scale,electronsToShells(z-charge),charge < 0 ? '#d2a7bb' : '#c1cf9a',`${symbolOf(z)} (${formatCharge(charge)})\n${ionRadius} pm`,animate);
      };

      const animationLoop = () => {
        if(activePanelKind !== 'lab' || !document.getElementById('labviz')) return;
        draw();
        if(animate) labAnimId = requestAnimationFrame(animationLoop);
      };

      zRange.addEventListener('input',() => {
        z = Number(zRange.value);
        updateLabels();
        draw();
      });
      chargeRange.addEventListener('input',() => {
        charge = Number(chargeRange.value);
        updateLabels();
        draw();
      });
      document.getElementById('btnResetLab').addEventListener('click',() => openLab(11,1));
      document.getElementById('btnIso').addEventListener('click',() => openIsoGeneric(10));
      document.getElementById('btnIsoAny').addEventListener('click',() => openIsoGeneric(z-charge));
      document.getElementById('btnExamples').addEventListener('click',openLabExamples);
      document.getElementById('btnAnimLab').addEventListener('click',() => {
        animate = !animate;
        document.getElementById('btnAnimLab').textContent = animate ? '⏸ Pausar' : '▶ Animar';
        if(animate && !labAnimId) labAnimId = requestAnimationFrame(animationLoop);
        if(!animate && labAnimId){
          cancelAnimationFrame(labAnimId);
          labAnimId = 0;
          draw();
        }
      });
      updateLabels();
      draw();
      if(animate) labAnimId = requestAnimationFrame(animationLoop);
    }
  });
}

function openLabExamples(){
  const examples = [
    {label:'Li → Li⁺',z:3,q:1},
    {label:'Mg → Mg²⁺',z:12,q:2},
    {label:'Al → Al³⁺',z:13,q:3},
    {label:'O → O²⁻',z:8,q:-2},
    {label:'F → F⁻',z:9,q:-1},
    {label:'Cl → Cl⁻',z:17,q:-1},
    {label:'Na → Na⁺',z:11,q:1},
    {label:'Si → Si⁴⁺',z:14,q:4}
  ];
  showPanel(`
    <h2 id="panelTitle">Exemplos rápidos</h2>
    <div class="grid">${examples.map((example,index) => `<button class="btn" type="button" data-example="${index}">${example.label}</button>`).join('')}</div>
    <div class="sep"></div>
    <div class="foot"><button class="btn" id="backToLab" type="button">Voltar ao LAB</button></div>
  `,{
    kind:'examples',
    onMount(){
      uicontent.querySelectorAll('[data-example]').forEach(button => {
        button.addEventListener('click',() => {
          const example = examples[Number(button.dataset.example)];
          openLab(example.z,example.q);
        });
      });
      document.getElementById('backToLab').addEventListener('click',() => openLab());
    }
  });
}

function openIsoGeneric(initialElectrons=10){
  let electrons = clamp(Math.round(initialElectrons || 10),2,18);
  const renderList = () => {
    const items = [];
    for(let z=1; z<=18; z++){
      const charge = z - electrons;
      if(charge >= -3 && charge <= 4){
        items.push({z,charge,radius:ionRadiusApprox(z,charge),symbol:symbolOf(z)});
      }
    }
    items.sort((a,b) => b.radius - a.radius);
    const output = document.getElementById('isoList');
    if(output) output.innerHTML = items.map(item => `
      <div class="discovery-card">
        <b>${item.symbol}<sup>${item.charge === 0 ? '0' : item.charge > 0 ? `${item.charge}+` : `${Math.abs(item.charge)}−`}</sup></b>
        · Z=${item.z} · <b>≈ ${item.radius} pm</b>
      </div>
    `).join('');
  };
  showPanel(`
    <h2 id="panelTitle">Construtor de série isoeletrônica</h2>
    <label for="isoElectronRange">Número total de elétrons: <b id="isoElectronValue">${electrons}</b></label>
    <input id="isoElectronRange" name="isoelectronic_electrons" type="range" min="2" max="18" value="${electrons}">
    <p class="small">Ordem exibida do maior para o menor raio aproximado. Cargas limitadas ao intervalo didático válido do laboratório.</p>
    <div id="isoList" class="grid wide"></div>
    <div class="foot"><button class="btn" id="backToLab" type="button">Voltar ao LAB</button></div>
  `,{
    kind:'iso-builder',
    onMount(){
      const range = document.getElementById('isoElectronRange');
      range.addEventListener('input',() => {
        electrons = Number(range.value);
        document.getElementById('isoElectronValue').textContent = electrons;
        renderList();
      });
      document.getElementById('backToLab').addEventListener('click',() => openLab());
      renderList();
    }
  });
}

function openRadiusComparison(){
  let zA = 3;
  let zB = 9;
  let qA = 0;
  let qB = 0;
  const render = () => {
    const elementA = ELEMENTS[zA-1];
    const elementB = ELEMENTS[zB-1];
    const radiusA = ionRadiusApprox(zA,qA);
    const radiusB = ionRadiusApprox(zB,qB);
    const max = Math.max(radiusA,radiusB,40);
    document.getElementById('comparisonOutput').innerHTML = `
      <div class="discovery-card"><b>${elementA.symbol} (${formatCharge(qA)})</b> · ${zA-qA} e⁻ · ≈ ${radiusA} pm
        <div class="meter"><span style="width:${radiusA/max*100}%"></span></div>
      </div>
      <div class="discovery-card"><b>${elementB.symbol} (${formatCharge(qB)})</b> · ${zB-qB} e⁻ · ≈ ${radiusB} pm
        <div class="meter"><span style="width:${radiusB/max*100}%"></span></div>
      </div>
      <p class="small">${radiusA === radiusB ? 'Os valores didáticos coincidem.' : radiusA > radiusB ? `${elementA.symbol} aparece maior neste modelo.` : `${elementB.symbol} aparece maior neste modelo.`}</p>
    `;
    document.getElementById('compareALabel').textContent = elementA.symbol;
    document.getElementById('compareBLabel').textContent = elementB.symbol;
  };
  showPanel(`
    <h2 id="panelTitle">Estação de comparação de raios</h2>
    <div class="grid wide">
      <div class="puzzle-board">
        <label for="compareA">Espécie A: <b id="compareALabel">Li</b></label>
        <input id="compareA" name="comparison_element_a" type="range" min="1" max="18" value="${zA}">
        <label for="compareChargeA">Carga A</label>
        <input id="compareChargeA" name="comparison_charge_a" type="range" min="-3" max="4" value="${qA}">
      </div>
      <div class="puzzle-board">
        <label for="compareB">Espécie B: <b id="compareBLabel">F</b></label>
        <input id="compareB" name="comparison_element_b" type="range" min="1" max="18" value="${zB}">
        <label for="compareChargeB">Carga B</label>
        <input id="compareChargeB" name="comparison_charge_b" type="range" min="-3" max="4" value="${qB}">
      </div>
    </div>
    <div id="comparisonOutput" class="col" style="margin-top:10px"></div>
    <p class="small">A estação usa a mesma aproximação didática do terminal original.</p>
  `,{
    kind:'comparison',
    onMount(){
      const controls = {
        compareA:value => {zA=value;qA=clamp(qA,Math.max(-3,zA-18),Math.min(4,zA));},
        compareB:value => {zB=value;qB=clamp(qB,Math.max(-3,zB-18),Math.min(4,zB));},
        compareChargeA:value => {qA=clamp(value,Math.max(-3,zA-18),Math.min(4,zA));},
        compareChargeB:value => {qB=clamp(value,Math.max(-3,zB-18),Math.min(4,zB));}
      };
      for(const [id,callback] of Object.entries(controls)){
        document.getElementById(id).addEventListener('input',event => {
          callback(Number(event.target.value));
          render();
        });
      }
      render();
    }
  });
}

function drawShellVisualizer(canvas, z){
  const graphics = prepareDiagramCanvas(canvas,360,260);
  graphics.fillStyle = '#21171c';
  graphics.fillRect(0,0,360,260);
  drawAtomDiagram(graphics,180,122,76,electronsToShells(z),'#edb381',`${symbolOf(z)} · ${electronsToShells(z).join('–')}`,false);
}

function openShellVisualizer(){
  let z = 13;
  showPanel(`
    <h2 id="panelTitle">Visualizador de camadas eletrônicas</h2>
    <label for="shellElementRange">Elemento: <b id="shellElementLabel">Al</b> · Z=<span id="shellZLabel">13</span></label>
    <input id="shellElementRange" name="shell_visualizer_element" type="range" min="1" max="18" value="13">
    <div class="row">
      <canvas id="shellCanvas" width="360" height="260" style="width:min(360px,82vw);height:auto;background:#21171c;outline:1px solid #644b4b"></canvas>
      <div>
        <div class="pill">Distribuição: <b id="shellDistributionLabel">2–8–3</b></div>
        <p class="small">Preenchimento simplificado até Ar: primeira camada comporta 2; segunda, 8; terceira, 8.</p>
        <button class="btn primary" id="openShellTraining" type="button">Treinar distribuição</button>
      </div>
    </div>
  `,{
    kind:'shell-visualizer',
    onMount(){
      const range = document.getElementById('shellElementRange');
      const canvas = document.getElementById('shellCanvas');
      const update = () => {
        z = Number(range.value);
        document.getElementById('shellElementLabel').textContent = symbolOf(z);
        document.getElementById('shellZLabel').textContent = z;
        document.getElementById('shellDistributionLabel').textContent = electronsToShells(z).join('–');
        drawShellVisualizer(canvas,z);
      };
      range.addEventListener('input',update);
      document.getElementById('openShellTraining').addEventListener('click',openShellDistributionPuzzle);
      update();
    }
  });
}

function openPeriodicExplorer(){
  let leftZ = 11;
  let rightZ = 17;
  const render = () => {
    const left = ELEMENTS[leftZ-1];
    const right = ELEMENTS[rightZ-1];
    const result = left.radius > right.radius ? `${left.symbol} é maior` : left.radius < right.radius ? `${right.symbol} é maior` : 'Valores iguais';
    document.getElementById('periodicExplorerOutput').innerHTML = `
      <div class="row">
        <span class="pill">${left.symbol}: ≈ ${left.radius} pm</span>
        <span class="pill">${right.symbol}: ≈ ${right.radius} pm</span>
        <span class="pill good-text">${result}</span>
      </div>
      <p class="small">Ao comparar elementos de um mesmo período, a tendência geral é diminuir o raio da esquerda para a direita.</p>
    `;
    document.getElementById('periodicLeftLabel').textContent = left.symbol;
    document.getElementById('periodicRightLabel').textContent = right.symbol;
  };
  showPanel(`
    <h2 id="panelTitle">Explorador de tendências periódicas</h2>
    <div class="grid wide">
      <div>
        <label for="periodicLeft">Elemento A: <b id="periodicLeftLabel">Na</b></label>
        <input id="periodicLeft" name="periodic_element_a" type="range" min="1" max="18" value="${leftZ}">
      </div>
      <div>
        <label for="periodicRight">Elemento B: <b id="periodicRightLabel">Cl</b></label>
        <input id="periodicRight" name="periodic_element_b" type="range" min="1" max="18" value="${rightZ}">
      </div>
    </div>
    <div class="puzzle-board" id="periodicExplorerOutput"></div>
    <div class="sep"></div>
    <div class="row">
      <span class="pill">Aumento geral: ↓ e ←</span>
      <span class="pill">Contração no período: →</span>
    </div>
  `,{
    kind:'periodic-explorer',
    onMount(){
      document.getElementById('periodicLeft').addEventListener('input',event => {leftZ=Number(event.target.value);render();});
      document.getElementById('periodicRight').addEventListener('input',event => {rightZ=Number(event.target.value);render();});
      render();
    }
  });
}

function openSampleAnalyzer(){
  const discovered = ELEMENTS.filter(element => state.samples.includes(element.symbol));
  showPanel(`
    <h2 id="panelTitle">Analisador de amostras</h2>
    <p class="small">Selecione uma cápsula coletada. O equipamento não inventa dados de amostras ainda ausentes.</p>
    <div class="grid">
      ${discovered.map(element => `<button class="btn" type="button" data-analyze="${element.symbol}">${element.symbol} · ${escapeHtml(element.name)}</button>`).join('') || '<p class="muted">Nenhuma amostra coletada.</p>'}
    </div>
    <div id="sampleAnalysis" class="puzzle-board" style="margin-top:10px">Aguardando cápsula.</div>
  `,{
    kind:'sample-analyzer',
    onMount(){
      uicontent.querySelectorAll('[data-analyze]').forEach(button => {
        button.addEventListener('click',() => {
          const element = ELEMENT_BY_SYMBOL[button.dataset.analyze];
          document.getElementById('sampleAnalysis').innerHTML = `
            <h3>${element.symbol} · ${escapeHtml(element.name)}</h3>
            <p>Z=${element.z} · ${element.z} elétrons no átomo neutro · camadas ${element.shells.join('–')}</p>
            <p>Raio neutro aproximado: <b>${element.radius} pm</b></p>
            <p class="small">${escapeHtml(element.fact)}</p>
          `;
        });
      });
    }
  });
}

/* ---------- Puzzles jogáveis e resetáveis ---------- */

function freshPuzzleState(puzzleId){
  return deepClone(PUZZLE_DEFAULTS[puzzleId]);
}

function completePuzzle(puzzleId, title, explanation, researchPoints=20){
  const firstCompletion = !state.puzzles[puzzleId];
  state.puzzles[puzzleId] = true;
  if(firstCompletion) awardOnce(`puzzle:${puzzleId}`,researchPoints,title);
  refreshMissionProgress();
  saveProgress(true);
  audio.ok();
  showPanel(`
    <h2 id="panelTitle">${escapeHtml(title)} — concluído</h2>
    <p class="good-text">✔ Sistema estabilizado.</p>
    <p>${escapeHtml(explanation)}</p>
    <div class="sep"></div>
    <div class="foot"><button class="btn good" id="puzzleDone" type="button">Voltar ao campus</button></div>
  `,{
    kind:'puzzle-result',
    onMount(){
      document.getElementById('puzzleDone').addEventListener('click',hidePanel);
    }
  });
}

function openRepairPuzzle(){
  let sequence = [];
  let feedback = 'Conecte os componentes na sequência segura.';
  const target = freshPuzzleState('lab_repair');
  const labels = {
    wire:'Conectar fio',
    switch:'Liberar chave',
    fuse:'Instalar fusível'
  };

  const render = () => {
    showPanel(`
      <h2 id="panelTitle">Reparo do relé do laboratório</h2>
      <p>Bento isolou a energia. Proteja o circuito, conecte o fio e religue a chave por último.</p>
      <div class="puzzle-board">
        <div class="row">
          ${Object.entries(labels).map(([id,label]) => `<button class="btn" type="button" data-repair-part="${id}">${label}</button>`).join('')}
        </div>
        <div class="sep"></div>
        <p><b>Sequência:</b> ${sequence.map(id => labels[id]).join(' → ') || 'vazia'}</p>
        <p class="small">${escapeHtml(feedback)}</p>
      </div>
      <div class="foot">
        <button class="btn" id="repairReset" type="button">Resetar circuito</button>
      </div>
    `,{
      kind:'puzzle',
      onMount(){
        uicontent.querySelectorAll('[data-repair-part]').forEach(button => {
          button.addEventListener('click',() => {
            const part = button.dataset.repairPart;
            sequence.push(part);
            const correctPrefix = sequence.every((entry,index) => entry === target[index]);
            if(!correctPrefix){
              feedback = 'Sequência insegura. O disjuntor local reiniciou o painel sem apagar progresso.';
              sequence = [];
              audio.no();
              render();
              return;
            }
            audio.tick();
            if(sequence.length === target.length){
              state.flags.research_room_open = true;
              completePuzzle('lab_repair','Relé restaurado','Fusível antes do condutor; chave de energia por último. Essa ordem reduz o risco de energizar um circuito incompleto.',25);
            }else{
              feedback = `Etapa ${sequence.length}/${target.length} correta.`;
              render();
            }
          });
        });
        document.getElementById('repairReset').addEventListener('click',() => {
          sequence = [];
          feedback = 'Circuito devolvido ao estado inicial.';
          render();
        });
      }
    });
  };
  render();
}

const circuitDirections = [[0,-1],[1,0],[0,1],[-1,0]];
const circuitNames = ['cima','direita','baixo','esquerda'];
const circuitKey = ([x,y]) => `${x},${y}`;

function prepareCircuit({path,seed}){
  const sideOf = ([x,y],[nextX,nextY]) => circuitDirections.findIndex(([dx,dy]) => x+dx === nextX && y+dy === nextY);
  return new Map(path.map((point,index) => [circuitKey(point),{
    point,
    sockets:[index ? sideOf(point,path[index-1]) : 3, index < path.length-1 ? sideOf(point,path[index+1]) : 2],
    turns:(index*5+seed)%3+1
  }]));
}

function circuitSockets(tile){
  return tile?.sockets.map(direction => (direction + tile.turns) % 4) || [];
}

function circuitPower(board,first){
  const active = new Set();
  if(!circuitSockets(board.get(first)).includes(3)) return active;
  const pending = [first];
  active.add(first);
  while(pending.length){
    const tile = board.get(pending.pop());
    const [x,y] = tile.point;
    for(const port of circuitSockets(tile)){
      const [dx,dy] = circuitDirections[port];
      const adjacent = circuitKey([x+dx,y+dy]);
      if(active.has(adjacent) || !circuitSockets(board.get(adjacent)).includes((port+2)%4)) continue;
      active.add(adjacent);
      pending.push(adjacent);
    }
  }
  return active;
}

function openCircuit(){
  const review = Boolean(state.puzzles.lab_circuit);
  let round = review ? 0 : state.campaign.steps.lab_circuit || 0;
  let board = prepareCircuit(circuits[round]);
  let showHint = false;
  let feedback = '';

  const render = (focus='#circuitCheck') => {
    const circuit = circuits[round];
    const powered = circuitPower(board,circuitKey(circuit.path[0]));
    const receiver = circuitKey(circuit.path.at(-1));
    const hint = showHint ? [...board.keys()].find(key => !powered.has(key)) || receiver : '';
    showPanel(`
      <article class="experiment experiment-gold">
        <header class="experiment-header"><h2 id="panelTitle">${circuit.title}</h2><span class="experiment-count">${round+1}/${circuits.length}</span></header>
        <p>${circuit.text}</p>
        <div class="puzzle-board circuit-panel">
          <div class="circuit-grid" style="--grid-size:${circuit.size}">
            ${Array.from({length:circuit.size**2},(_,index) => {
              const x = index % circuit.size;
              const y = Math.floor(index / circuit.size);
              const key = circuitKey([x,y]);
              const tile = board.get(key);
              if(!tile) return '<span class="circuit-empty"></span>';
              const ports = circuitSockets(tile);
              const role = index === circuit.path[0][1]*circuit.size
                ? 'Entrada a partir da esquerda. '
                : key === receiver ? 'Sensor com saída para baixo. ' : '';
              return `<button class="btn circuit-tile ${powered.has(key) ? 'powered' : ''} ${hint === key ? 'circuit-hint' : ''}" type="button"
                data-circuit="${key}" aria-label="${role}Coluna ${x+1}, linha ${y+1}. Conexões ${ports.map(port => circuitNames[port]).join(' e ')}. ${powered.has(key) ? 'Energizada.' : ''} Girar peça">
                ${ports.map(port => `<span class="circuit-wire wire-${port}"></span>`).join('')}
                <span class="circuit-contact"></span>${role ? `<span class="circuit-label">${key === receiver ? 'Sensor' : 'Entrada'}</span>` : ''}
              </button>`;
            }).join('')}
          </div>
          <p class="small">Conectores com sinal · ${powered.size}/${board.size}</p>
          ${showHint ? '<p class="experiment-hint">Confira a peça destacada. As pontas dos dois conectores vizinhos precisam se encostar.</p>' : ''}
          <div class="experiment-feedback" aria-live="polite">${escapeHtml(feedback)}</div>
        </div>
        <div class="foot experiment-actions">
          <button class="btn" id="circuitHint" type="button" aria-expanded="${showHint}">${showHint ? 'Ocultar pista' : 'Ver pista'}</button>
          <button class="btn primary" id="circuitCheck" type="button">Testar sinal</button>
        </div>
      </article>
    `,{kind:'experiment',focus,onMount(){
      uicontent.querySelectorAll('[data-circuit]').forEach(button => button.addEventListener('click',() => {
        const tile = board.get(button.dataset.circuit);
        tile.turns = (tile.turns+1)%4;
        feedback = '';
        audio.tick();
        render(`[data-circuit="${button.dataset.circuit}"]`);
      }));
      document.getElementById('circuitHint').addEventListener('click',() => {
        showHint = !showHint;
        render('#circuitHint');
      });
      document.getElementById('circuitCheck').addEventListener('click',() => {
        if(powered.size !== board.size || !circuitSockets(board.get(receiver)).includes(2)){
          feedback = 'O pulso ainda não passa por todos os conectores até a saída do sensor.';
          showHint = true;
          audio.no();
          render();
          return;
        }
        audio.ok();
        if(round === circuits.length-1){
          delete state.campaign.steps.lab_circuit;
          completePuzzle('lab_circuit','Sensores sincronizados','O relé agora envia pulsos para as duas bancadas. Leve o sensor ao primeiro santuário para montar as trilhas de raio.',30);
          return;
        }
        if(!review){
          state.campaign.steps.lab_circuit = round+1;
          saveProgress(true);
        }
        openPagedDialogue('O sinal chegou',['O primeiro sensor respondeu. Bento confirma pelo rádio que a rede do pátio já pode ser calibrada.'],[
          {label:'Testar a rede do pátio',className:'good',callback(){
            round += 1;
            board = prepareCircuit(circuits[round]);
            showHint = false;
            feedback = '';
            render();
          }}
        ]);
      });
    }});
  };
  render();
}

function openChargePuzzle(){
  let charges = Array.isArray(state.flags.chargeNodeStates)
    ? state.flags.chargeNodeStates.slice(0,3)
    : freshPuzzleState('charge_balance');
  while(charges.length < 3) charges.push(0);
  const targetCharge = 1;
  let feedback = 'Alterne os três nós até a soma ser +1.';

  const render = () => {
    const total = charges.reduce((sum,value) => sum + value,0);
    showPanel(`
      <h2 id="panelTitle">Equilíbrio de cargas do Jardim Iônico</h2>
      <p>Clique em cada nó para alternar <b>−1 → 0 → +1</b>. Meta do sistema: <b>+1</b>.</p>
      <div class="puzzle-board">
        <div class="row">
          ${charges.map((charge,index) => `
            <button class="btn charge-node ${charge > 0 ? 'charge-positive' : charge < 0 ? 'charge-negative' : 'charge-neutral'}" type="button" data-charge-index="${index}">
              Nó ${String.fromCharCode(65+index)}<br>${formatCharge(charge)}
            </button>
          `).join('')}
        </div>
        <div class="sep"></div>
        <p>Carga total: <b class="${total === targetCharge ? 'good-text' : total > targetCharge ? 'warn-text' : 'accent'}">${formatCharge(total)}</b></p>
        <p class="small">${escapeHtml(feedback)}</p>
      </div>
      <div class="foot">
        <button class="btn" id="chargeReset" type="button">Resetar nós</button>
        <button class="btn primary" id="chargeValidate" type="button">Validar equilíbrio</button>
      </div>
    `,{
      kind:'puzzle',
      onMount(){
        uicontent.querySelectorAll('[data-charge-index]').forEach(button => {
          button.addEventListener('click',() => {
            const index = Number(button.dataset.chargeIndex);
            charges[index] = charges[index] === -1 ? 0 : charges[index] === 0 ? 1 : -1;
            state.flags.chargeNodeStates = charges.slice();
            audio.tick();
            render();
          });
        });
        document.getElementById('chargeReset').addEventListener('click',() => {
          charges = freshPuzzleState('charge_balance');
          state.flags.chargeNodeStates = charges.slice();
          feedback = 'Nós retornaram ao estado inicial.';
          render();
        });
        document.getElementById('chargeValidate').addEventListener('click',() => {
          const sum = charges.reduce((total,value) => total + value,0);
          if(sum === targetCharge){
            state.flags.chargeNodeStates = charges.slice();
            completePuzzle('charge_balance','Equilíbrio iônico','A carga total é a soma algébrica dos nós. Cargas opostas se compensam, e o sistema atingiu +1.',25);
          }else{
            feedback = `A soma atual é ${formatCharge(sum)}; ajuste até +1.`;
            audio.no();
            render();
          }
        });
      }
    });
  };
  render();
}

function openRadiusOrderPuzzle(){
  const samples = [
    {symbol:'Na',radius:NEUTRAL_PM[11]},
    {symbol:'Mg',radius:NEUTRAL_PM[12]},
    {symbol:'Cl',radius:NEUTRAL_PM[17]},
    {symbol:'Ar',radius:NEUTRAL_PM[18]}
  ];
  let availableOrder = freshPuzzleState('radius_order');
  let selected = [];
  let feedback = 'Selecione as cápsulas do maior para o menor raio neutro aproximado.';

  const render = () => {
    showPanel(`
      <h2 id="panelTitle">Organizador de raio atômico</h2>
      <p>Monte fisicamente a fila de cápsulas do <b>maior → menor</b>.</p>
      <div class="puzzle-board">
        <h3>Bancada</h3>
        <div class="row">
          ${availableOrder.filter(symbol => !selected.includes(symbol)).map(symbol => `<button class="btn sample-choice" type="button" data-radius-sample="${symbol}">${symbol}</button>`).join('') || '<span class="muted">Todas posicionadas.</span>'}
        </div>
        <div class="sep"></div>
        <h3>Fila</h3>
        <div class="row">${selected.map((symbol,index) => `<span class="pill">${index+1}. ${symbol}</span>`).join('') || '<span class="muted">vazia</span>'}</div>
        <p class="small">${escapeHtml(feedback)}</p>
      </div>
      <div class="foot">
        <button class="btn" id="radiusReset" type="button">Resetar fila</button>
        <button class="btn primary" id="radiusValidate" type="button">Validar ordem</button>
      </div>
    `,{
      kind:'puzzle',
      onMount(){
        uicontent.querySelectorAll('[data-radius-sample]').forEach(button => {
          button.addEventListener('click',() => {
            selected.push(button.dataset.radiusSample);
            audio.tick();
            render();
          });
        });
        document.getElementById('radiusReset').addEventListener('click',() => {
          selected = [];
          availableOrder = freshPuzzleState('radius_order');
          feedback = 'Todas as cápsulas voltaram para a bancada.';
          render();
        });
        document.getElementById('radiusValidate').addEventListener('click',() => {
          const target = samples.slice().sort((a,b) => b.radius-a.radius).map(sample => sample.symbol);
          if(selected.length === target.length && selected.every((symbol,index) => symbol === target[index])){
            completePuzzle('radius_order','Fila dos raios','No período 3, a tendência geral contrai o raio da esquerda para a direita: Na > Mg > Cl > Ar nos valores didáticos usados.',20);
          }else{
            feedback = selected.length < target.length
              ? 'Posicione todas as quatro cápsulas antes de validar.'
              : 'A ordem não segue a contração geral do período 3. Resete e tente novamente.';
            audio.no();
            render();
          }
        });
      }
    });
  };
  render();
}

function openShellDistributionPuzzle(){
  let shells = freshPuzzleState('shell_distribution');
  const capacities = [2,8,8];
  const target = [2,8,3];
  const electronTarget = 13;
  let feedback = 'Distribua os 13 elétrons do alumínio no modelo 2–8–8.';

  const render = () => {
    const total = shells.reduce((sum,value) => sum + value,0);
    showPanel(`
      <h2 id="panelTitle">Treino de camadas — Alumínio</h2>
      <p>Preencha as camadas de dentro para fora. Capacidade simplificada: 2, 8 e 8.</p>
      <div class="puzzle-board">
        ${shells.map((count,index) => `
          <div class="shell-row">
            <button class="btn" type="button" data-shell-minus="${index}" ${count === 0 ? 'disabled' : ''}>−</button>
            <div>
              <b>Camada ${index+1}: ${count}/${capacities[index]}</b>
              <div class="meter"><span style="width:${count/capacities[index]*100}%"></span></div>
            </div>
            <button class="btn" type="button" data-shell-plus="${index}" ${count >= capacities[index] || total >= electronTarget ? 'disabled' : ''}>+</button>
          </div>
        `).join('')}
        <p>Total: <b>${total}/${electronTarget} elétrons</b></p>
        <p class="small">${escapeHtml(feedback)}</p>
      </div>
      <div class="foot">
        <button class="btn" id="shellReset" type="button">Resetar camadas</button>
        <button class="btn primary" id="shellValidate" type="button">Validar distribuição</button>
      </div>
    `,{
      kind:'puzzle',
      onMount(){
        uicontent.querySelectorAll('[data-shell-minus]').forEach(button => {
          button.addEventListener('click',() => {
            shells[Number(button.dataset.shellMinus)] -= 1;
            audio.tick();
            render();
          });
        });
        uicontent.querySelectorAll('[data-shell-plus]').forEach(button => {
          button.addEventListener('click',() => {
            shells[Number(button.dataset.shellPlus)] += 1;
            audio.tick();
            render();
          });
        });
        document.getElementById('shellReset').addEventListener('click',() => {
          shells = freshPuzzleState('shell_distribution');
          feedback = 'Slots esvaziados.';
          render();
        });
        document.getElementById('shellValidate').addEventListener('click',() => {
          if(shells.every((value,index) => value === target[index])){
            completePuzzle('shell_distribution','Camadas calibradas','O alumínio neutro tem 13 elétrons: 2 na primeira camada, 8 na segunda e 3 na terceira no modelo simplificado.',20);
          }else{
            feedback = total === electronTarget
              ? 'A soma está correta, mas preencha as camadas internas antes da externa.'
              : `Ainda faltam ${electronTarget-total} elétrons.`;
            audio.no();
            render();
          }
        });
      }
    });
  };
  render();
}

function openIsoelectronicGatePuzzle(){
  const species = [
    {id:'O2-',label:'O²⁻',z:8,charge:-2},
    {id:'F-',label:'F⁻',z:9,charge:-1},
    {id:'Na+',label:'Na⁺',z:11,charge:1},
    {id:'Mg2+',label:'Mg²⁺',z:12,charge:2},
    {id:'Cl-',label:'Cl⁻',z:17,charge:-1}
  ];
  const correct = species.filter(item => item.z-item.charge === 10).map(item => item.id);
  let selected = freshPuzzleState('isoelectronic_gate');
  let feedback = 'Selecione todas as espécies com exatamente 10 elétrons.';

  const render = () => {
    showPanel(`
      <h2 id="panelTitle">Portão Isoeletrônico</h2>
      <p>Use <b>elétrons = Z − carga</b>. Selecione o conjunto completo de 10 e⁻.</p>
      <div class="puzzle-board">
        <div class="row">
          ${species.map(item => `
            <button class="btn sample-choice ${selected.includes(item.id) ? 'selected' : ''}" type="button" data-iso-species="${item.id}">
              ${item.label}<br><span class="small">Z=${item.z}</span>
            </button>
          `).join('')}
        </div>
        <p class="small">${escapeHtml(feedback)}</p>
      </div>
      <div class="foot">
        <button class="btn" id="isoReset" type="button">Resetar seleção</button>
        <button class="btn primary" id="isoValidate" type="button">Testar portão</button>
      </div>
    `,{
      kind:'puzzle',
      onMount(){
        uicontent.querySelectorAll('[data-iso-species]').forEach(button => {
          button.addEventListener('click',() => {
            const id = button.dataset.isoSpecies;
            selected = selected.includes(id) ? selected.filter(value => value !== id) : [...selected,id];
            audio.tick();
            render();
          });
        });
        document.getElementById('isoReset').addEventListener('click',() => {
          selected = freshPuzzleState('isoelectronic_gate');
          feedback = 'Seleção limpa; o portão permanece seguro.';
          render();
        });
        document.getElementById('isoValidate').addEventListener('click',() => {
          const matches = selected.length === correct.length && correct.every(id => selected.includes(id));
          if(matches){
            completePuzzle('isoelectronic_gate','Portão Isoeletrônico','O²⁻, F⁻, Na⁺ e Mg²⁺ têm 10 elétrons. Cl⁻ tem 18 e não pertence ao conjunto.',25);
          }else{
            feedback = 'Conjunto incorreto. Conte os elétrons de cada espécie; a seleção foi mantida para ajuste.';
            audio.no();
            render();
          }
        });
      }
    });
  };
  render();
}

function openRidgeStationPuzzle(object){
  const stationIndex = object.data.index;
  if(stationIndex > 1 && !state.stations.includes(`ridge_station_${stationIndex-1}`)){
    openPagedDialogue(
      `Estação periódica ${stationIndex}`,
      ['O sinal anterior ainda não chegou. Ative as estações da base para o topo da crista.'],
      [{label:'Voltar',callback:hidePanel}]
    );
    return;
  }
  const {title,grid,from,to,moves,hint} = ridgeRoutes[stationIndex-1];
  const origin = grid.flat().indexOf(from);
  const width = grid[0].length;
  const arrows = [
    {id:'left',label:'Esquerda',symbol:'←',dx:-1,dy:0},
    {id:'up',label:'Cima',symbol:'↑',dx:0,dy:-1},
    {id:'down',label:'Baixo',symbol:'↓',dx:0,dy:1},
    {id:'right',label:'Direita',symbol:'→',dx:1,dy:0}
  ];
  let route = [origin];
  let feedback = '';

  const render = (focus='#ridgeValidate') => {
    const current = route.at(-1);
    showPanel(`
      <h2 id="panelTitle">${escapeHtml(title)}</h2>
      <p>Leve o sinal de <b>${from}</b> a <b>${to}</b> em ${moves} movimentos. Cada passo deve levar a um átomo neutro de raio maior.</p>
      <div class="puzzle-board">
        <div class="ridge-grid" style="--ridge-columns:${width}" role="group" aria-label="Trecho da tabela periódica">
          ${grid.flat().map((symbol,index) => `<span class="ridge-cell${current === index ? ' ridge-current' : ''}${symbol === to ? ' ridge-goal' : ''}">${symbol}${current === index ? '<small>Sinal</small>' : symbol === to ? '<small>Destino</small>' : ''}</span>`).join('')}
        </div>
        <div class="row ridge-controls">
          ${arrows.map(arrow => `<button class="btn" aria-label="${arrow.label}" type="button" data-ridge-arrow="${arrow.id}">${arrow.symbol}</button>`).join('')}
        </div>
        <p aria-live="polite">Rota · <b>${route.map(index => grid.flat()[index]).join(' → ')}</b> <span class="muted">(${route.length-1}/${moves})</span></p>
        <p class="small">${escapeHtml(hint)}</p>
        <p class="warn-text" aria-live="polite">${escapeHtml(feedback)}</p>
      </div>
      <div class="foot">
        <button class="btn" id="ridgeUndo" type="button" ${route.length < 2 ? 'disabled' : ''}>Desfazer passo</button>
        <button class="btn primary" id="ridgeValidate" type="button">Transmitir rota</button>
      </div>
    `,{
      kind:'puzzle',focus,
      onMount(){
        uicontent.querySelectorAll('[data-ridge-arrow]').forEach(button => {
          button.addEventListener('click',() => {
            const {dx,dy} = arrows.find(arrow => arrow.id === button.dataset.ridgeArrow);
            const column = current % width + dx;
            const row = Math.floor(current / width) + dy;
            if(!grid[row]?.[column]) feedback = 'Essa seta sai do trecho da tabela.';
            else if(route.length > moves) feedback = 'A rota já tem todos os passos. Desfaça um para tentar outra direção.';
            else if(dx > 0 || dy < 0) feedback = 'Nessa direção, o raio tende a diminuir. Procure um vizinho de raio maior.';
            else {
              route.push(row*width+column);
              feedback = '';
              audio.tick();
            }
            render(`[data-ridge-arrow="${button.dataset.ridgeArrow}"]`);
          });
        });
        document.getElementById('ridgeUndo').addEventListener('click',() => {
          if(route.length > 1) route.pop();
          feedback = '';
          render();
        });
        document.getElementById('ridgeValidate').addEventListener('click',() => {
          if(route.length !== moves + 1 || grid.flat()[current] !== to){
            feedback = `O sinal ainda precisa chegar a ${to} em ${moves} movimentos.`;
            audio.no();
            render();
            return;
          }
          if(!state.stations.includes(object.id)) state.stations.push(object.id);
          awardOnce(`station:${object.id}`,15,`Estação periódica ${stationIndex}`);
          refreshMissionProgress();
          saveProgress(true);
          audio.ok();
          openPagedDialogue('Rota transmitida',[`${route.map(index => grid.flat()[index]).join(' → ')}. ${hint}`],[{label:'Continuar a subida',className:'good',callback:hidePanel}]);
        });
      }
    });
  };
  render();
}

function shrineComplete(shrineId){
  if(state.shrines[shrineId]) return;
  state.shrines[shrineId] = true;
  awardOnce(`shrine:${shrineId}`,25,'Selo de santuário');
  refreshMissionProgress();
  saveProgress(true);
  updateHUD();
  if(SHRINE_IDS.every(id => state.shrines[id])){
    toast('Capítulo dos seis santuários concluído!', 'good');
  }
}

function trialAnswerMatches(step, selection){
  return selection.length === step.answer.length && (step.mode === 'sort'
    ? step.answer.every((index,position) => selection[position] === index)
    : step.answer.every(index => selection.includes(index)));
}

function openIonBench(){
  const review = Boolean(state.puzzles.ion_bench);
  let stepIndex = review ? 0 : state.campaign.steps.ion_bench || 0;
  let charge = 0;
  let solved = false;
  let feedback = '';

  const render = (focus = '#benchGain') => {
    const {z,charge:goal,label,task,why} = ionBench[stepIndex];
    const element = ELEMENTS[z-1];
    const electrons = z-charge;
    const minimum = Math.max(-2,z-18);
    const last = stepIndex === ionBench.length - 1;
    const diagram = (id,currentCharge,title) => {
      const count = z-currentCharge;
      const shells = electronsToShells(count).filter(Boolean).join('–');
      return `<section class="ion-diagram">
        <strong>${title}</strong>
        <canvas id="${id}" width="156" height="140" aria-hidden="true"></canvas>
        <span>${z} p⁺ · ${count} e⁻ · ${shells}</span>
        <span>Carga ${formatCharge(currentCharge)}</span>
      </section>`;
    };
    showPanel(`
      <article class="experiment">
        <header class="experiment-header"><h2 id="panelTitle">Oficina de Ícaro</h2><span class="experiment-count">${stepIndex+1}/${ionBench.length}</span></header>
        <p>${escapeHtml(task)} <b>${label}</b></p>
        <div class="ion-comparison">
          ${diagram('benchNeutral',0,`Referência · ${element.symbol}`)}
          ${diagram('benchModel',charge,'Sua cápsula')}
        </div>
        <p class="small">Círculo colorido = raio ilustrativo. Pontos nas órbitas = elétrons no modelo de camadas.</p>
        <p class="small">Carga da sua cápsula = ${z} prótons − ${electrons} elétrons = ${formatCharge(charge)}.</p>
        <div class="experiment-feedback ${solved ? 'correct' : ''}" aria-live="polite">${escapeHtml(feedback)}</div>
        <div class="foot experiment-actions">
          ${solved ? `<button class="btn good" id="benchNext" type="button">${last ? 'Voltar ao jardim' : 'Próxima cápsula'}</button>` : `
            <button class="btn" id="benchGain" type="button" ${charge <= minimum ? 'disabled' : ''}>Receber 1 e⁻</button>
            <button class="btn" id="benchLose" type="button" ${charge >= 3 ? 'disabled' : ''}>Retirar 1 e⁻</button>
            <button class="btn primary" id="benchCheck" type="button">Testar cápsula</button>`}
        </div>
      </article>
    `,{kind:'experiment',focus,onMount(){
      for(const [id,q] of [['benchNeutral',0],['benchModel',charge]]){
        const graphics = document.getElementById(id).getContext('2d');
        const visualRadius = clamp(ionRadiusApprox(z,q)/5 + 13,17,56);
        drawAtomDiagram(graphics,78,65,visualRadius,electronsToShells(z-q),q > 0 ? '#f3ac81' : q < 0 ? '#d9bfd9' : '#c1cf9a','',false);
      }
      document.getElementById('benchGain')?.addEventListener('click',() => {
        charge -= 1;
        feedback = '';
        audio.tick();
        render(charge === minimum ? '#benchCheck' : '#benchGain');
      });
      document.getElementById('benchLose')?.addEventListener('click',() => {
        charge += 1;
        feedback = '';
        audio.tick();
        render(charge === 3 ? '#benchCheck' : '#benchLose');
      });
      document.getElementById('benchCheck')?.addEventListener('click',() => {
        solved = charge === goal;
        if(!solved){
          feedback = 'O núcleo mantém o número de prótons. Retirar um elétron sobe a carga em uma unidade. Receber um elétron faz a carga descer.';
          audio.no();
          render('#benchCheck');
          return;
        }
        feedback = why;
        audio.ok();
        if(!review){
          if(last){
            delete state.campaign.steps.ion_bench;
            state.puzzles.ion_bench = true;
            awardOnce('puzzle:ion_bench',30,'Oficina de Ícaro');
            refreshMissionProgress();
          }else{
            state.campaign.steps.ion_bench = stepIndex + 1;
          }
          saveProgress(true);
        }
        render('#benchNext');
      });
      document.getElementById('benchNext')?.addEventListener('click',() => {
        if(last){ hidePanel(); return; }
        stepIndex += 1;
        charge = 0;
        solved = false;
        feedback = '';
        render();
      });
    }});
  };
  render();
}

function openTrial(id, extraAction){
  const trial = trials[id];
  const isShrine = SHRINE_IDS.includes(id);
  const complete = isShrine ? state.shrines[id] : state.puzzles[id];
  if(!complete){
    run(state.campaign.steps[id] || 0);
    return;
  }
  openPagedDialogue(trial.title,['As suas leituras estão no registro. Você pode refazer o experimento para comparar as amostras novamente.'],[
    {label:'Refazer experimento',className:'primary',callback:() => run(0)},
    ...(extraAction ? [{label:'Abrir o catálogo de amostras',callback:extraAction}] : []),
    {label:'Voltar',callback:hidePanel}
  ]);

  function run(initialStep){
    let stepIndex = initialStep;
    let selection = [];
    let solved = false;
    let showHint = false;
    let feedback = '';

    const render = (focus = '') => {
      const step = trial.steps[stepIndex];
      const last = stepIndex === trial.steps.length - 1;
      const sort = step.mode === 'sort';
      const rule = sort ? 'Escolha as cápsulas na ordem pedida.' : step.mode === 'select'
        ? `Marque ${step.answer.length} opções.` : 'Escolha uma opção.';
      showPanel(`
        <article class="experiment experiment-${trial.color}">
          <header class="experiment-header">
            <h2 id="panelTitle">${escapeHtml(trial.title)}</h2>
            <span class="experiment-count">${stepIndex+1}/${trial.steps.length}</span>
          </header>
          <p class="experiment-intro">${escapeHtml(trial.intro)}</p>
          <div class="experiment-progress" aria-hidden="true">${trial.steps.map((_,index) => `<span class="${index < stepIndex || (index === stepIndex && solved) ? 'done' : index === stepIndex ? 'current' : ''}"></span>`).join('')}</div>
          <section class="experiment-board">
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.prompt)}</p>
            <p class="small">${escapeHtml(rule)}</p>
            <div class="specimen-grid">
              ${step.cards.map((card,index) => {
                const position = selection.indexOf(index);
                return `<button class="btn specimen" type="button" data-specimen="${index}" aria-pressed="${position !== -1}" ${solved ? 'disabled' : ''}>
                  ${sort && position !== -1 ? `<span class="specimen-position" aria-label="Posição ${position+1}">${position+1}</span>` : ''}
                  <strong>${escapeHtml(card.label)}</strong><span>${escapeHtml(card.note)}</span>
                </button>`;
              }).join('')}
            </div>
            ${sort ? `<p class="experiment-order" aria-live="polite">Ordem montada · ${selection.map(index => escapeHtml(step.cards[index].label)).join(' → ') || 'Aguardando cápsulas'}</p>` : ''}
            ${showHint && !solved ? `<p class="experiment-hint">${escapeHtml(step.hint)}</p>` : ''}
            <div class="experiment-feedback ${solved ? 'correct' : ''}" aria-live="polite">${escapeHtml(feedback)}</div>
          </section>
          <div class="foot experiment-actions">
            ${solved ? `<button class="btn good" id="trialNext" type="button">${last ? 'Voltar à exploração' : 'Próxima etapa'}</button>` : `
              <button class="btn" id="trialHint" type="button" aria-expanded="${showHint}">${showHint ? 'Ocultar pista' : 'Ver pista'}</button>
              ${step.mode !== 'choose' ? `<button class="btn" id="trialClear" type="button" ${selection.length ? '' : 'disabled'}>Limpar</button>` : ''}
              <button class="btn primary" id="trialCheck" type="button" ${selection.length === step.answer.length ? '' : 'disabled'}>Testar montagem</button>`}
          </div>
        </article>
      `,{
        kind:'experiment',
        focus:focus || (solved ? '#trialNext' : '[data-specimen]'),
        onMount(){
          uicontent.querySelectorAll('[data-specimen]').forEach(button => button.addEventListener('click',() => {
            const index = Number(button.dataset.specimen);
            if(step.mode === 'choose') selection = [index];
            else if(selection.includes(index)) selection = selection.filter(value => value !== index);
            else if(selection.length < step.answer.length) selection.push(index);
            else {
              feedback = 'Retire uma cápsula marcada antes de escolher outra.';
              render(`[data-specimen="${index}"]`);
              return;
            }
            feedback = '';
            audio.tick();
            render(`[data-specimen="${index}"]`);
          }));
          document.getElementById('trialHint')?.addEventListener('click',() => {
            showHint = !showHint;
            render('#trialHint');
          });
          document.getElementById('trialClear')?.addEventListener('click',() => {
            selection = [];
            feedback = '';
            render();
          });
          document.getElementById('trialCheck')?.addEventListener('click',() => {
            solved = trialAnswerMatches(step,selection);
            if(!solved){
              audio.no();
              showHint = true;
              feedback = sort ? 'A sequência ainda não bate com a leitura. Reordene as cápsulas usando a pista.' : 'A montagem ainda não corresponde à leitura. Use a pista e teste outra combinação.';
              render('#trialCheck');
              return;
            }
            audio.ok();
            feedback = step.why;
            if(!complete){
              if(last){
                delete state.campaign.steps[id];
                if(isShrine) shrineComplete(id);
                else{
                  state.puzzles[id] = true;
                  awardOnce(`puzzle:${id}`,id === 'campus_core' ? 40 : 25,trial.title);
                  refreshMissionProgress();
                }
              }else{
                state.campaign.steps[id] = stepIndex + 1;
              }
              saveProgress(true);
            }
            render();
          });
          document.getElementById('trialNext')?.addEventListener('click',() => {
            if(last){ hidePanel(); return; }
            stepIndex += 1;
            selection = [];
            solved = false;
            showHint = false;
            feedback = '';
            render();
          });
        }
      });
    };
    render();
  }
}

/* ---------- Certificação final ---------- */

function showCertificate(){
  const minutes = Math.floor(state.campaign.seconds / 60);
  const seconds = Math.floor(state.campaign.seconds % 60);
  showPanel(`
    <div class="cert">
      <h2 id="panelTitle">Relatório do Amanhecer</h2>
      <h3>Guardião do Campus Periodicum</h3>
      <p><strong><bdi>${escapeHtml(state.character.name)}</bdi></strong></p>
      <p>Você restaurou as estações de raio atômico, íons, blindagem, séries isoeletrônicas, grupos e períodos.</p>
      <p class="pill">Pesquisa: ${state.researchPoints} PR · ${escapeHtml(currentRank().name)}</p>
      <div class="sep"></div>
      <p>${SHRINE_IDS.filter(id => state.shrines[id]).length}/6 selos · ${SIDE_MISSIONS.filter(mission => missionCompleted(mission.id)).length}/${SIDE_MISSIONS.length} missões paralelas</p>
      <p>Amostras H–Ar: ${state.samples.length}/18 · Regiões: ${state.discoveredRegions.length}/${REGIONS.length}</p>
      ${minutes || seconds ? `<p>Tempo registrado nesta campanha · ${minutes} min ${String(seconds).padStart(2,'0')} s</p>` : ''}
      <p class="small">Os modelos e valores do jogo são didáticos e aproximados.</p>
      <div class="foot" style="justify-content:center"><button class="btn good" id="certificateClose" type="button">Continuar explorando</button></div>
    </div>
  `,{
    kind:'certificate',
    onMount(){
      document.getElementById('certificateClose').addEventListener('click',hidePanel);
    }
  });
}

/* ---------- HUD ---------- */

function trackedMission(){
  const preferred = MISSION_BY_ID[state.trackedMission];
  if(preferred && missionState(preferred.id).status === 'active') return preferred;
  const activeMainId = findActiveMainId();
  if(activeMainId){
    state.trackedMission = activeMainId;
    return MISSION_BY_ID[activeMainId];
  }
  const activeSide = SIDE_MISSIONS.find(mission => missionState(mission.id).status === 'active');
  if(activeSide){
    state.trackedMission = activeSide.id;
    return activeSide;
  }
  return null;
}

function updateHUD(){
  doneEl.textContent = SHRINE_IDS.filter(id => state.shrines[id]).length;
  totalEl.textContent = SHRINE_IDS.length;
  const rank = currentRank();
  rankEl.textContent = rank.name;
  rpEl.textContent = state.researchPoints;
  const mission = trackedMission();
  if(mission){
    const progress = missionState(mission.id);
    objectiveEl.textContent = mission.stages[progress.stage]?.text || mission.title;
    objectiveEl.title = `${mission.title}: ${objectiveEl.textContent}`;
  }else{
    objectiveEl.textContent = 'Campus estabilizado · explore descobertas opcionais';
    objectiveEl.title = objectiveEl.textContent;
  }
  muteBtn.textContent = state.settings.sound ? '🔊' : '🔇';
  muteBtn.setAttribute('aria-pressed',String(!state.settings.sound));
  document.body.classList.toggle('reduced-motion',state.settings.reducedMotion);
}

/* ---------- Validação automática ---------- */

function uniqueIds(values){
  return new Set(values).size === values.length;
}

function validationBlockedTile(map,tx,ty){
  if(!inWorld(tx,ty)) return true;
  if(map === exteriorMap && bridgeTiles.has(tileKey(tx,ty))) return false;
  if(map.solidTiles[tileIndex(tx,ty)]) return true;
  const tileRect = {x:tx*TILE+2,y:ty*TILE+2,w:TILE-4,h:TILE-4};
  return map.objects.some(object => object.type !== 'gate' && object.solid && objectIsVisible(object) && intersects(tileRect,objectRect(object)));
}

function reachableTilesForValidation(map){
  const [tx,ty] = map.entry || [Math.floor(SPAWN.x/TILE),Math.floor(SPAWN.y/TILE)];
  const start = tileIndex(tx,ty);
  const visited = new Uint8Array(WORLD_W*WORLD_H);
  const queue = [start];
  visited[start] = 1;
  for(let head=0; head<queue.length; head++){
    const pos = queue[head];
    const x = pos % WORLD_W;
    const y = Math.floor(pos/WORLD_W);
    for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      const index = tileIndex(nx,ny);
      if(visited[index] || validationBlockedTile(map,nx,ny)) continue;
      visited[index] = 1;
      queue.push(index);
    }
  }
  return visited;
}

function targetReachableInValidation(targetId,visited){
  const target = targetWorldPosition(targetId);
  if(!target) return false;
  const centerTx = Math.floor(target.x/TILE);
  const centerTy = Math.floor(target.y/TILE);
  for(let dy=-2; dy<=2; dy++){
    for(let dx=-2; dx<=2; dx++){
      const tx = centerTx+dx;
      const ty = centerTy+dy;
      if(inWorld(tx,ty) && visited[target.map][tileIndex(tx,ty)] &&
        distance((tx+.5)*TILE,(ty+.5)*TILE,target.x,target.y) < 29) return true;
    }
  }
  return false;
}

function validateMapReachability(){
  const visited = Object.fromEntries(Object.values(campusMaps).map(map => [map.id,reachableTilesForValidation(map)]));
  const unreachable = REQUIRED_OBJECT_IDS.filter(id => !targetReachableInValidation(id,visited));
  return {ok:unreachable.length === 0,unreachable,visited};
}

function missionItemReferencesValid(){
  const refs = [];
  for(const mission of ALL_MISSIONS){
    for(const stage of mission.stages){
      if(stage.req.type === 'item') refs.push(stage.req.id);
      if(stage.req.type === 'items') refs.push(...Object.keys(stage.req.items));
    }
    if(mission.rewards?.items) refs.push(...Object.keys(mission.rewards.items));
    if(mission.acceptItems) refs.push(...Object.keys(mission.acceptItems));
  }
  return refs.every(id => ITEM_BY_ID[id]);
}

function protectedSpawnValid(){
  const spawnTx = Math.floor(SPAWN.x/TILE);
  const spawnTy = Math.floor(SPAWN.y/TILE);
  for(let y=spawnTy-1; y<=spawnTy+1; y++){
    for(let x=spawnTx-1; x<=spawnTx+1; x++){
      if(tileIsSolid(x,y,exteriorMap)) return false;
    }
  }
  const spawnRect = {x:SPAWN.x-4,y:SPAWN.y-4,w:20,h:20};
  return !exteriorMap.objects.some(object => objectIsSolid(object) && intersects(spawnRect,objectRect(object)));
}

function runTests(){
  const results = [];
  const test = (name,callback) => {
    try{
      results.push([name,Boolean(callback())]);
    }catch(error){
      results.push([name,false,error.message]);
    }
  };

  test('mapa_alcancavel',() => validateMapReachability().ok);
  test('zona_spawn_protegida',protectedSpawnValid);
  test('diagonal_livre_e_deslizamento_na_parede',() => {
    const walker = new Player(0,0);
    walker.moveBy(2,2,() => false);
    if(walker.x !== 2 || walker.y !== 2 || directionForInput(1,-1) !== 'up-right') return false;
    const wall = rect => rect.x > 3;
    walker.moveBy(2,2,wall);
    if(walker.x !== 3 || walker.y !== 4) return false;
    walker.moveBy(2,2,wall);
    return walker.x === 3 && walker.y === 6;
  });
  test('personagem_personalizado_e_saves_anteriores',() => {
    const old = sanitizeState({});
    const saved = sanitizeState({player:{dir:'up-left'},character:{
      name:'  Ana   Luísa  ',skin:'ebony',haircut:'wavy',coat:'unknown',background:'garden'
    }});
    return old.character.name === DEFAULT_CHARACTER.name && saved.player.dir === 'up-left' &&
      saved.character.name === 'Ana Luísa' && saved.character.skin === 'ebony' &&
      saved.character.haircut === 'wavy' && saved.character.coat === DEFAULT_CHARACTER.coat &&
      saved.character.background === 'garden';
  });

  test('acessorios_anteriores_e_nova_aparencia_no_save',() => {
    const old = sanitizeState({character:{name:'Eva',accessory:'pack',coat:'plum'}});
    const saved = sanitizeState({character:{
      name:'Eva',haircut:'braids',face:'freckles',uniform:'jacket',pants:'pine',
      trim:'lilac',accessory:'round',bag:'satchel',hat:'beret',background:'stars',bio:'  Gosta de mapas.  '
    }});
    return old.character.bag === 'backpack' && old.character.coat === 'plum' &&
      saved.character.haircut === 'braids' && saved.character.face === 'freckles' &&
      saved.character.uniform === 'jacket' && saved.character.pants === 'pine' &&
      saved.character.trim === 'lilac' && saved.character.accessory === 'round' &&
      saved.character.bag === 'satchel' && saved.character.hat === 'beret' &&
      saved.character.background === 'stars' && saved.character.bio === 'Gosta de mapas.';
  });
  test('cores_independentes_e_compatibilidade_dos_acessorios',() => {
    const old = sanitizeCharacter({hat:'beret',accessory:'glasses',bag:'kit',trim:'mint'});
    const saved = sanitizeState({character:{
      uniform:'coveralls',hat:'bucket',accessory:'goggles',bag:'toolbox',
      trim:'ivory',hatColor:'pine',accessoryColor:'coral',bagColor:'lilac'
    }}).character;
    return old.hatColor === 'mint' && old.accessoryColor === 'ink' && old.bagColor === 'mint' &&
      saved.uniform === 'coveralls' && saved.trim === 'ivory' && saved.hatColor === 'pine' &&
      saved.accessoryColor === 'coral' && saved.bagColor === 'lilac';
  });
  test('gravacoes_independentes_e_recuperacao_de_arquivo',() => {
    const entries = new Map();
    const storage = {
      get length(){ return entries.size; },
      key:index => [...entries.keys()][index],
      getItem:key => entries.get(key) ?? null,
      setItem:(key,value) => entries.set(key,value)
    };
    const store = window.CAMPUS_SAVES.createStore(() => storage);
    const first = createDefaultState();
    first.character.name = 'Célia';
    first.player.map = 'archive';
    const second = createDefaultState();
    second.character.name = 'Nuno';
    second.researchPoints = 25;
    store.write('primeira',first);
    store.write('segunda',second);
    store.updatePreferences({settings:{sound:false}});
    store.updatePreferences({lastRun:'segunda'});
    const [firstKey] = entries.keys();
    entries.set(firstKey,'{gravação quebrada');
    const remaining = store.list();
    return remaining.length === 1 && remaining[0].state.character.name === 'Nuno' &&
      store.read('segunda').researchPoints === 25 && !store.read('primeira') &&
      store.preferences().lastRun === 'segunda' && store.preferences().settings.sound === false;
  });
  test('ranking_e_desbloqueios_por_partida',() => {
    const fresh = createDefaultState();
    const explored = createDefaultState();
    explored.missions.main_01.status = 'completed';
    explored.missions.side_12.status = 'completed';
    explored.flags.bridge_open = true;
    explored.inventory.electron_scanner = 1;
    const betterScore = createDefaultState();
    betterScore.researchPoints = 10;
    const sorted = [{id:'a',state:fresh},{id:'b',state:explored},{id:'c',state:betterScore}]
      .map(summarizeCampaign).sort(compareCampaignRank);
    return sorted.map(run => run.id).join() === 'c,b,a' &&
      campaignUnlocks(sorted[1]).includes('Scanner de Elétrons') &&
      campaignUnlocks(sorted[1]).includes('Passarela do pântano') &&
      !campaignUnlocks(sorted[2]).length && sorted[1].side[0].id === 'side_12';
  });
  test('historico_preserva_conquistas_com_e_sem_data',() => {
    const saved = sanitizeState({
      tutorials:{movement:true},missions:{main_01:{status:'completed'}},samples:['H'],visitedRooms:['lab'],
      history:[{id:'start',at:2000},{id:'sample:H',at:3000},{id:'sample:H',at:4000},{id:'sample:O',at:5000}]
    });
    const milestones = historyMilestones(saved);
    return saved.history.length === 2 && saved.history[1].at === 3000 && milestones.has('room:lab') &&
      milestones.has('mission:main_01') && !milestones.has('sample:O');
  });
  test('cenas_usam_elenco_focos_e_mapas_reais',() =>
    uniqueIds(scenes.map(scene => scene.id)) && scenes.every(scene =>
      (!scene.after || MISSION_BY_ID[scene.after]) && scene.frames.every((frame,index) => {
        const staged = stageSceneFrame(scene,index);
        const map = campusMaps[staged.map];
        const cast = staged.actors;
        return map && uniqueIds(cast.map(actor => actor.id)) &&
          (frame.speaker === 'player' || npcEntityById[frame.speaker]) &&
          (frame.radio || cast.some(actor => actor.id === frame.speaker)) &&
          (cast.some(actor => actor.id === frame.focus) || worldObjectById[frame.focus]?.map === map.id) &&
          cast.every(actor => (actor.id === 'player' || npcEntityById[actor.id]) &&
            !validationBlockedTile(map,...actor.at) && !validationBlockedTile(map,...actor.from)) &&
          (!frame.moves || frame.moves.every(move => cast.some(actor => actor.id === move.id)));
      })));
  test('acoes_cenicas_ligadas_ao_elenco_e_aos_objetos',() =>
    scenes.every(scene => scene.frames.every((frame,index) => {
      const {map,actors,actions} = stageSceneFrame(scene,index);
      const role = id => actors.some(actor => actor.id === id);
      return actions.length > 0 && uniqueIds(actions.map(action => action.id)) && actions.every(action => {
        const prop = worldObjectById[action.target]?.map === map;
        return role(action.id) && ['point','inspect','operate','offer','react'].includes(action.kind) &&
          (role(action.target) || prop) && (action.kind !== 'operate' || prop) &&
          (action.kind !== 'offer' || (role(action.target) && action.item)) &&
          (!action.item || Object.hasOwn(SCENE_ITEMS,action.item));
      });
    })));
  test('movimento_cinematografico_continuo',() => {
    const [first,v1] = dampCamera(1,0,1.4,.016);
    const [second,v2] = dampCamera(first,v1,1.4,.016);
    const [after] = dampCamera(second,v2,1.4,.9);
    return 1 < first && first < second && second < after && after < 1.4;
  });
  test('cenas_de_missao_pendentes_respeitam_o_save',() => {
    const missions = {main_02:{status:'completed'},main_03:{status:'completed'}};
    const old = sanitizeState({missions});
    const saved = sanitizeState({missions,campaign:{
      seen:['terminal_read'],pending:['sample_check','sample_check','terminal_read','relay_live','blackout']
    }});
    return !old.campaign.pending.length && saved.campaign.pending.join() === 'sample_check' &&
      saved.campaign.seen.includes('terminal_read') && MISSION_SCENES.get('side_14').id === 'rosa_calendar';
  });
  test('rotinas_em_areas_acessiveis',() => {
    const {visited} = validateMapReachability();
    return npcEntities.every(npc => {
      const person = life.people[npc.definition.id];
      return [person,...(person.shifts || [])].every(routine => {
        if(routine.after && !MISSION_BY_ID[routine.after]) return false;
        const map = campusMaps[routine.map || npc.definition.map];
        const blocked = blockedWalkTiles(map);
        return routine.stops.every(({x,y}) => {
          const index = tileIndex(x,y);
          return visited[map.id][index] && !blocked[index];
        });
      });
    });
  });
  test('pistas_e_mecanismos_dos_interiores',() => {
    const {visited} = validateMapReachability();
    return uniqueIds(life.rooms.map(room => room.id)) && life.rooms.every(({id,map,secret}) =>
      ['clue_','secret_'].every(prefix => worldObjectById[prefix+id]?.map === map &&
        targetReachableInValidation(prefix+id,visited)) &&
      uniqueIds(secret.options) && uniqueIds(secret.answer) &&
      secret.answer.every(answer => secret.options.includes(answer)));
  });
  test('save_anterior_e_achados_nos_interiores',() => {
    const old = sanitizeState({});
    const saved = sanitizeState({interiorClues:['calibration','calibration','unknown'],interiorSecrets:['tide','invalid']});
    return !old.interiorClues.length && !old.interiorSecrets.length &&
      saved.interiorClues.join() === 'calibration' && saved.interiorSecrets.join() === 'tide' &&
      life.missions.every(mission => mission.stages[0].req.ids.every(id => Object.hasOwn(interiorById,id)));
  });
  test('mundo_deterministico',() => hash2(44,22,3) === hash2(44,22,3) && hash2(44,22,3) !== hash2(45,22,3));
  test('missoes_principais_16',() => MAIN_MISSIONS.length >= 16);
  test('missoes_laterais_10',() => SIDE_MISSIONS.length >= 10);
  test('progressao_missao_principal',() => MAIN_MISSIONS.every((mission,index) => mission.order === index+1 && (index === 0 || MAIN_MISSIONS[index-1].order + 1 === mission.order)));
  test('ids_missao_unicos',() => uniqueIds(ALL_MISSIONS.map(mission => mission.id)));
  test('ids_item_unicos',() => uniqueIds(ITEMS.map(item => item.id)));
  test('ids_objeto_unicos',() => uniqueIds(worldObjects.map(object => object.id)));
  test('pre_requisitos_validos',() => SIDE_MISSIONS.every(mission => (mission.prereq||[]).every(id => MISSION_BY_ID[id] && id !== mission.id)));
  test('etapas_missao_validas',() => ALL_MISSIONS.every(mission => mission.stages.length && mission.stages.every(stage => stage.text && stage.req?.type)));
  test('itens_de_missao_disponiveis',missionItemReferencesValid);
  test('objetos_mandatorios_presentes',() => REQUIRED_OBJECT_IDS.every(id => worldObjectById[id] || npcEntityById[id]));
  test('objetos_mandatorios_alcancaveis',() => validateMapReachability().ok);
  test('objetos_interativos_alcancaveis',() => {
    const {visited} = validateMapReachability();
    return worldObjects.filter(object => object.interactive && objectIsVisible(object)).every(object => targetReachableInValidation(object.id,visited));
  });
  test('sem_sobreposicao_importante',() => {
    const interactive = worldObjects.filter(object => object.interactive && objectIsVisible(object));
    for(let first=0; first<interactive.length; first++){
      for(let second=first+1; second<interactive.length; second++){
        if(interactive[first].map === interactive[second].map && intersects(objectRect(interactive[first]),objectRect(interactive[second]))) return false;
      }
    }
    return true;
  });

  test('inventario_adicao_remocao',() => {
    const sandbox = createDefaultState();
    addItem('replacement_fuse',2,sandbox,false);
    const added = inventoryCount('replacement_fuse',sandbox) === 2;
    const removed = removeItem('replacement_fuse',1,sandbox);
    return added && removed && inventoryCount('replacement_fuse',sandbox) === 1;
  });
  test('protecao_item_chave',() => {
    const sandbox = createDefaultState();
    addItem('electron_scanner',1,sandbox,false);
    return removeItem('electron_scanner',1,sandbox) === false && inventoryCount('electron_scanner',sandbox) === 1;
  });
  test('migracao_save_v2',() => {
    const migrated = migrateLegacySave({shrines:[true,false,true,false,false,true]});
    return migrated.version === 3 && migrated.shrines.trend && migrated.shrines.iso && migrated.shrines.mix && !migrated.shrines.ions;
  });
  test('recuperacao_save_corrompido',() => {
    const parsed = parseSaveString('{save quebrado');
    return !parsed.valid && parsed.state.version === 3 && parsed.state.missions.main_01.status === 'active';
  });
  test('save_campos_versionados',() => {
    const fresh = createDefaultState();
    return fresh.version === 3 && fresh.inventory && fresh.puzzles && fresh.discoveredRegions && fresh.settings;
  });
  test('save_roundtrip_persistente',() => {
    const fresh = createDefaultState();
    fresh.flags.bridge_open = true;
    fresh.puzzles.charge_balance = true;
    fresh.inventory.portable_battery = 1;
    fresh.samples.push('H');
    const restored = sanitizeState(JSON.parse(JSON.stringify(fresh)));
    return restored.flags.bridge_open && restored.puzzles.charge_balance && restored.inventory.portable_battery === 1 && restored.samples.includes('H');
  });
  test('reset_puzzle_isolado',() => {
    const first = freshPuzzleState('charge_balance');
    first[0] = 99;
    const second = freshPuzzleState('charge_balance');
    return second[0] === -1;
  });

  test('elementos_h_ao_ar',() => ELEMENTS.length === 18 && ELEMENTS[0].symbol === 'H' && ELEMENTS[17].symbol === 'Ar');
  test('dados_elementos_completos',() => ELEMENTS.every((element,index) => element.z === index+1 && element.name && element.radius && element.shells.reduce((sum,value) => sum+value,0) === element.z));
  test('camadas_10e',() => electronsToShells(10).join(',') === '2,8,0');
  test('camadas_18e',() => electronsToShells(18).join(',') === '2,8,8');
  test('calculo_isoeletronico',() => 8-(-2) === 9-(-1) && 9-(-1) === 11-1 && 11-1 === 12-2);
  test('ordem_iso_10e',() => {
    const radii = [[8,-2],[9,-1],[11,1],[12,2],[13,3]].map(([z,q]) => ionRadiusApprox(z,q));
    return radii.every((radius,index) => index === radii.length-1 || radius > radii[index+1]);
  });
  test('faixas_carga_validas',() => ionRadiusApprox(14,4) > 0 && electronsToShells(14-4).join(',') === '2,8,0');
  test('seis_santuarios_preservados',() => SHRINE_IDS.length === 6 && SHRINE_IDS.every(id => trials[id] && worldObjectById[`shrine_${id}`]));

  test('alvo_interacao_mais_proximo',() => {
    const previous = {x:player.x,y:player.y,map:player.map};
    player.map = 'lab';
    player.x = worldObjectById.lab_terminal.x;
    player.y = worldObjectById.lab_terminal.y + TILE;
    const target = nearestTarget('interact',40);
    Object.assign(player,previous);
    return Boolean(target && target.kind === 'object' && target.object.id === 'lab_terminal');
  });
  test('colisao_paredes_autorais',() => tileIsSolid(8,8,campusMaps.lab) && !tileIsSolid(20,24,campusMaps.lab) && tileIsSolid(36,41,exteriorMap));
  test('paineis_disponiveis',() => [
    openInventory,openMissionLog,openMap,openNotebook,openTheory,openLab,
    openRepairPuzzle,openChargePuzzle,openRadiusOrderPuzzle,openShellDistributionPuzzle,
    openIsoelectronicGatePuzzle,openTrial
  ].every(value => typeof value === 'function'));
  test('arquitetura_offline',() => [...document.scripts].every(script => !/^(?:https?:)?\/\//i.test(script.getAttribute('src') || '')));
  test('montagens_distinguem_ordem_e_selecao',() => {
    const ordered = trials.trend.steps[0];
    const unordered = trials.trend.steps[2];
    return trialAnswerMatches(ordered,ordered.answer) && !trialAnswerMatches(ordered,[...ordered.answer].reverse()) &&
      trialAnswerMatches(unordered,[...unordered.answer].reverse()) && !trialAnswerMatches(unordered,[]);
  });
  test('progresso_das_bancadas_e_cenas_no_save',() => {
    const fresh = createDefaultState();
    fresh.campaign.seen.push('blackout');
    fresh.campaign.steps = {trend:2,ion_bench:3,campus_core:99};
    const restored = sanitizeState(JSON.parse(JSON.stringify(fresh)));
    return restored.campaign.seen.includes('blackout') && restored.campaign.steps.trend === 2 &&
      restored.campaign.steps.ion_bench === 3 && restored.campaign.steps.campus_core === trials.campus_core.steps.length - 1;
  });
  test('trilhas_ambientes_e_mix_por_mapa',() => {
    const restored = sanitizeState({settings:{sound:false,mix:{music:900,ambient:-5,effects:27.6}}});
    const oldSave = sanitizeState({settings:{sound:false}});
    return rooms.every(room => audio.hasSoundscape(room.id)) &&
      REGIONS.every(region => audio.hasSoundscape(region.id === 'archive' ? 'archiveYard' : region.id)) &&
      scenes.every(scene => audio.hasSoundscape(`scene/${scene.score}`)) &&
      restored.settings.mix.music === 100 && restored.settings.mix.ambient === 0 && restored.settings.mix.effects === 28 &&
      !oldSave.settings.sound && oldSave.settings.mix.music === defaultMix.music;
  });
  test('passos_respeitam_o_piso',() => {
    const [x,y] = rooms.find(room => room.id === 'lab').exit;
    return surfaceForStep(x*TILE,y*TILE,campusMaps.lab) === 'carpet' &&
      surfaceForStep(51*TILE,55*TILE,exteriorMap) === 'wood' &&
      surfaceForStep(47*TILE,52*TILE,exteriorMap) === 'wet';
  });
  test('interiores_com_entrada_e_saida_alcancaveis',() => {
    const {visited} = validateMapReachability();
    return rooms.every(room => {
      const entry = worldObjectById[`entry_${room.id}`];
      const exit = worldObjectById[`exit_${room.id}`];
      return entry.map === 'exterior' && exit.map === room.id &&
        targetReachableInValidation(entry.id,visited) && targetReachableInValidation(exit.id,visited);
    });
  });
  test('exposicoes_alcancaveis_em_todos_os_interiores',() => {
    const {visited} = validateMapReachability();
    return rooms.every(room => targetReachableInValidation(`exhibit_${room.id}`,visited));
  });
  test('save_de_interior_e_posicao_anterior',() => {
    const archived = sanitizeState({player:{map:'archive',x:320,y:720,dir:'up'},visitedRooms:['archive','inválido']});
    const previous = sanitizeState({player:{x:18*TILE,y:12*TILE,dir:'down'}});
    return archived.player.map === 'archive' && archived.visitedRooms.join() === 'archive' &&
      previous.player.map === 'lab' && previous.player.x === 18*TILE;
  });
  test('circuitos_exigem_caminho_continuo',() => circuits.every(circuit => {
    const board = prepareCircuit(circuit);
    const source = circuitKey(circuit.path[0]);
    if(circuitPower(board,source).size === board.size) return false;
    for(const tile of board.values()) tile.turns = 0;
    const receiver = board.get(circuitKey(circuit.path.at(-1)));
    return circuitPower(board,source).size === board.size && circuitSockets(receiver).includes(2);
  }));

  return results;
}

function openTestsPanel(){
  const results = runTests();
  const passed = results.filter(([,ok]) => ok).length;
  const html = results.map(([name,ok,extra]) => `
    <div class="pill" style="border-color:${ok ? '#2b5' : '#b44'}">${ok ? '✔' : '✖'} ${escapeHtml(name)}${extra ? ` — ${escapeHtml(extra)}` : ''}</div>
  `).join('');
  showPanel(`
    <h2 id="panelTitle">Testes automáticos</h2>
    <p><b>${passed}/${results.length}</b> testes aprovados.</p>
    <div class="col" style="gap:6px">${html}</div>
    <div class="sep"></div>
    <div class="small">Resultados também registrados no console do navegador.</div>
  `,{kind:'tests'});
  console.group('Campus Periodicum — testes automáticos');
  console.table(results.map(([name,ok,extra]) => ({teste:name,ok,detalhe:extra||''})));
  console.groupEnd();
}

/* ---------- Menu, início e configurações ---------- */

function applySettings(){
  audio.configure(state.settings.sound,state.settings.mix);
  document.body.classList.toggle('reduced-motion',state.settings.reducedMotion);
  updateHUD();
}

function openSoundSettings(){
  audio.ensure();
  showPanel(`
    <section class="sound-mixer">
      <h2 id="panelTitle">Áudio</h2>
      <label class="sound-switch" for="soundEnabled">
        <input id="soundEnabled" type="checkbox" ${state.settings.sound ? 'checked' : ''}>
        Ativar som do jogo
      </label>
      ${Object.entries(soundChannels).map(([id,label]) => `
        <div class="sound-channel">
          <label for="volume-${id}">${label}</label>
          <input id="volume-${id}" data-sound-channel="${id}" type="range" min="0" max="100" value="${state.settings.mix[id]}">
          <output id="level-${id}" for="volume-${id}" aria-hidden="true">${state.settings.mix[id]}%</output>
        </div>
      `).join('')}
      <div class="foot"><button id="previewSound" class="btn" type="button">Ouvir efeito de porta</button></div>
    </section>
  `,{kind:'sound',onMount(){
    document.getElementById('soundEnabled').addEventListener('change',event => {
      state.settings.sound = event.currentTarget.checked;
      applySettings();
      if(state.settings.sound) audio.ensure();
      persistGameSettings();
    });
    uicontent.querySelectorAll('[data-sound-channel]').forEach(control => {
      control.addEventListener('input',() => {
        const id = control.dataset.soundChannel;
        const value = Number(control.value);
        state.settings.mix[id] = value;
        document.getElementById(`level-${id}`).value = `${value}%`;
        audio.configure(state.settings.sound,state.settings.mix);
      });
      control.addEventListener('change',() => persistGameSettings());
    });
    document.getElementById('previewSound').addEventListener('click',() => audio.door('wood'));
  }});
}

function startSession(id,snapshot){
  const settings = state.settings;
  state = snapshot;
  state.settings = settings;
  activeRunId = id;
  rememberActiveRun = true;
  autosaveAccumulator = 0;
  guideCache = {id:'',until:0,route:[]};
  particles.length = 0;
  audio.ensure();

  Object.assign(player,state.player);
  player.vx = 0;
  player.vy = 0;
  ensureSafePlayerPosition();
  updateMissionAvailability();
  applySettings();
  gameStarted = true;
  hidePanel();
  syncNpcRoutines(true);
  ensureSafePlayerPosition();
  if(!state.tutorials.movement){
    state.tutorials.movement = true;
    recordHistory('start');
  }
  recordInteriorVisit();
  refreshMissionProgress();

  camera.map = '';
  updateCamera();

  if(!saveProgress(true)){
    toast('O progresso está aberto, mas o navegador não conseguiu gravar a partida.','warn');
  }
  playPendingScene();

  if(state.flags.migratedFromV2 && !state.flags.migrationNoticeShown){
    state.flags.migrationNoticeShown = true;
    toast('Save v2 migrado: os seis santuários foram preservados.', 'good');
    saveProgress(true);
  }
  if(state.flags.recoveredCorruptSave){
    toast('Save corrompido isolado; um estado seguro foi carregado.', 'warn');
  }
}

const CHARACTER_GROUPS = [['look','Aparência'],['outfit','Roupas'],['accessories','Acessórios'],['story','História']];
const CHARACTER_VIEWS = [['down','Frente'],['right','Perfil'],['up','Costas']];

function characterFieldHtml(key,field,profile){
  const {label,choices,palette,item} = field;
  if(palette){
    const linked = item ? `data-character-for="${item}" ${profile[item] === 'none' ? 'hidden' : ''}` : '';
    return `<fieldset class="character-palette" ${linked}>
      <legend>${label} <span data-character-color="${key}"></span></legend>
      <div class="character-swatches">
        ${Object.entries(choices).map(([value,[name,color]]) => `
          <label class="character-swatch" title="${name}">
            <input type="radio" name="${key}" value="${value}" aria-label="${name}" ${profile[key] === value ? 'checked' : ''}>
            <span style="--swatch:${color}"></span>
          </label>`).join('')}
      </div>
    </fieldset>`;
  }
  return `<label class="character-field" for="character-${key}">${label}
    <select id="character-${key}" name="${key}">
      ${Object.entries(choices).map(([value,[name]]) =>
        `<option value="${value}" ${profile[key] === value ? 'selected' : ''}>${name}</option>`).join('')}
    </select>
  </label>`;
}

function characterGroupHtml(group,profile){
  const fields = Object.entries(CHARACTER_OPTIONS).filter(([,field]) => field.group === group);
  return `<div class="character-fields" id="character-group-${group}" data-character-section="${group}" ${group === 'look' ? '' : 'hidden'}>
    ${fields.map(([key,field]) => characterFieldHtml(key,field,profile)).join('')}
    ${group === 'story' ? `
      <p id="characterStory" class="character-wide"></p>
      <label class="character-field character-wide" for="characterBio">Sobre o personagem <span class="small">Opcional · até ${CHARACTER_BIO_LIMIT} caracteres</span>
        <textarea name="bio" id="characterBio" rows="3" maxlength="${CHARACTER_BIO_LIMIT}" placeholder="O que trouxe seu personagem ao campus?">${escapeHtml(profile.bio)}</textarea>
      </label>` : ''}
  </div>`;
}

function openCharacterCreator(draft,editing=false,onBack=openMainMenu){
  const character = draft || (editing ? state.character : {...DEFAULT_CHARACTER,name:''});
  showPanel(`
    <h2 id="panelTitle">${editing ? 'Editar personagem' : 'Crie seu personagem'}</h2>
    <form id="characterForm" class="character-creator">
      <div class="character-preview">
        <canvas id="characterSprite" width="192" height="192" aria-label="Prévia do personagem" role="img"></canvas>
        <div class="character-preview-info">
          <strong id="characterPreviewName" dir="auto"></strong>
          <div class="tabs character-views" aria-label="Ângulo da prévia">
            ${CHARACTER_VIEWS.map(([id,label]) => `<button class="tab ${id === 'down' ? 'active' : ''}" type="button"
              data-character-view="${id}" aria-pressed="${id === 'down'}">${label}</button>`).join('')}
          </div>
        </div>
        <div class="row character-tools">
          <button class="btn" id="characterRandom" type="button"><span class="character-die" aria-hidden="true"></span>Sortear visual</button>
          <button class="btn" id="characterReset" type="button">Restaurar visual</button>
        </div>
      </div>
      <div class="character-editor">
        <label class="character-field" for="characterName">Nome
          <input id="characterName" name="name" type="text" required maxlength="${CHARACTER_NAME_LIMIT}" value="${escapeHtml(character.name)}" placeholder="Nome do personagem" autocomplete="off">
        </label>
        <div class="tabs character-tabs" aria-label="Personalização">
          ${CHARACTER_GROUPS.map(([id,label]) => `<button class="tab ${id === 'look' ? 'active' : ''}" type="button"
            data-character-group="${id}" aria-controls="character-group-${id}" aria-pressed="${id === 'look'}">${label}</button>`).join('')}
        </div>
        ${CHARACTER_GROUPS.map(([id]) => characterGroupHtml(id,character)).join('')}
      </div>
      <div class="row character-wide">
        <button class="btn" id="characterBack" type="button">Voltar</button>
        <button class="btn primary" type="submit">${editing ? 'Salvar personagem' : 'Começar a campanha'}</button>
      </div>
    </form>
  `,{kind:'character',focus:'#characterName',onMount(){
    const form = document.getElementById('characterForm');
    const name = document.getElementById('characterName');
    const previewName = document.getElementById('characterPreviewName');
    const story = document.getElementById('characterStory');
    const canvas = document.getElementById('characterSprite');
    const preview = canvas.getContext('2d');
    preview.imageSmoothingEnabled = false;
    const colorLabels = form.querySelectorAll('[data-character-color]');
    const gearPalettes = form.querySelectorAll('[data-character-for]');
    let direction = 'down';
    const readDraft = () => sanitizeCharacter(Object.fromEntries(new FormData(form)));
    const updatePreview = () => {
      const profile = readDraft();
      previewName.textContent = profile.name;
      story.textContent = CHARACTER_OPTIONS.background.choices[profile.background][1];
      for(const palette of gearPalettes) palette.hidden = profile[palette.dataset.characterFor] === 'none';
      for(const label of colorLabels){
        const key = label.dataset.characterColor;
        label.textContent = CHARACTER_OPTIONS[key].choices[profile[key]][0];
      }
      preview.clearRect(0,0,canvas.width,canvas.height);
      paintPlayerSprite(profile,direction,0,false);
      preview.drawImage(playerSpriteCanvas,0,0,canvas.width,canvas.height);
    };

    const setupOptions = (selector,select) => {
      const buttons = [...form.querySelectorAll(selector)];
      for(const button of buttons){
        button.addEventListener('click',() => {
          for(const candidate of buttons){
            candidate.classList.toggle('active',candidate === button);
            candidate.setAttribute('aria-pressed',String(candidate === button));
          }
          select(button);
        });
      }
    };
    setupOptions('[data-character-view]',button => {
      direction = button.dataset.characterView;
      canvas.setAttribute('aria-label','Prévia do personagem · '+button.textContent);
      updatePreview();
    });
    const sections = form.querySelectorAll('[data-character-section]');
    setupOptions('[data-character-group]',button => {
      for(const section of sections) section.hidden = section.dataset.characterSection !== button.dataset.characterGroup;
    });
    const changeLook = random => {
      for(const [key,field] of Object.entries(CHARACTER_OPTIONS)){
        if(field.group === 'story') continue;
        const choices = Object.keys(field.choices);
        form.elements.namedItem(key).value = random ? choices[Math.floor(Math.random()*choices.length)] : DEFAULT_CHARACTER[key];
      }
      updatePreview();
    };
    const randomButton = document.getElementById('characterRandom');
    randomButton.addEventListener('click',() => {
      changeLook(true);
      if(!state.settings.reducedMotion){
        randomButton.querySelector('.character-die')?.animate?.(
          [{transform:'rotate(0)'},{transform:'rotate(-35deg) scale(.85)'},{transform:'rotate(0)'}],
          {duration:210,easing:'ease-out'}
        );
      }
    });
    document.getElementById('characterReset').addEventListener('click',() => changeLook(false));
    name.addEventListener('input',() => name.setCustomValidity(''));
    form.addEventListener('input',updatePreview);
    form.addEventListener('submit',event => {
      event.preventDefault();
      if(!normalizeCharacterName(name.value)){
        name.setCustomValidity('Digite um nome para o personagem.');
        name.reportValidity();
        return;
      }

      const profile = readDraft();
      if(editing){
        const previous = state.character;
        state.character = profile;
        if(!saveProgress(true)){
          state.character = previous;
          toast('Não foi possível gravar as mudanças no personagem.','warn');
          return;
        }
        onBack();
        return;
      }
      createCampaign(profile);
    });
    document.getElementById('characterBack').addEventListener('click',onBack);
    updatePreview();
  }});
}

function openMainMenu(){
  gameStarted = false;
  clearMovement();
  const hasSave = Boolean(activeRunId);
  showPanel(`
    <div class="menu-cover">
      <div class="menu-story">
        <p class="scene-speaker">Campus Periodicum</p>
        <h1 id="panelTitle">Raio Atômico</h1>
        <p>Na véspera da exposição, o campus inteiro apaga. Siga os sinais até o observatório e descubra o que deu errado nas medições.</p>
        <p class="menu-duration">6 capítulos · 30 a 40 min estimados na primeira partida</p>
        <div class="row menu-actions">
          ${hasSave ? '<button class="btn good" id="continueGame" type="button">Continuar campanha</button>' : ''}
          <button class="btn primary" id="newGame" type="button">${hasSave ? 'Nova campanha' : 'Iniciar campanha'}</button>
          ${hasSave ? '<button class="btn" id="editCharacter" type="button">Editar personagem</button>' : ''}
          <button class="btn" id="menuSaves" type="button">Partidas</button>
          <button class="btn" id="menuAudio" type="button">Áudio</button>
          <button class="btn" id="aboutGame" type="button">Sobre o jogo</button>
        </div>
        <label class="row" for="reducedMotionSetting">
          <input id="reducedMotionSetting" name="reduced_motion" type="checkbox" ${state.settings.reducedMotion ? 'checked' : ''}>
          Reduzir animações
        </label>
      </div>
    </div>
  `,{
    kind:'menu',
    onMount(){
      document.getElementById('continueGame')?.addEventListener('click',() => loadCampaign(activeRunId));
      document.getElementById('newGame').addEventListener('click',() => openCharacterCreator());
      document.getElementById('editCharacter')?.addEventListener('click',() => openCharacterCreator(null,true));
      document.getElementById('menuSaves').addEventListener('click',() => openCampaignArchive());
      document.getElementById('menuAudio').addEventListener('click',openSoundSettings);
      document.getElementById('aboutGame').addEventListener('click',() => {
        document.getElementById('ds-project-info-modal').showModal();
      });
      document.getElementById('reducedMotionSetting').addEventListener('change',event => {
        state.settings.reducedMotion = event.target.checked;
        applySettings();
        persistGameSettings();
      });
    }
  });
}

/* ---------- Partidas salvas, histórico e ranking ---------- */

const campaignDateFormat = new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});

function summarizeCampaign({id,state:source}){
  const completed = mission => source.missions[mission.id].status === 'completed';
  const main = MAIN_MISSIONS.filter(completed);
  const side = SIDE_MISSIONS.filter(completed);
  return {
    id,source,main,side,
    seals:SHRINE_IDS.filter(seal => source.shrines[seal]).length,
    finished:source.missions.main_16.status === 'completed',
    points:source.researchPoints
  };
}

function compareCampaignRank(a,b){
  return b.points-a.points || (b.main.length+b.side.length)-(a.main.length+a.side.length) ||
    b.seals-a.seals || a.source.saveMeta.createdAt-b.source.saveMeta.createdAt || a.id.localeCompare(b.id);
}

function campaignUnlocks(summary){
  const {source,finished} = summary;
  const {flags,puzzles,shrines,inventory,missions} = source;
  const done = id => missions[id].status === 'completed';
  const accesses = [
    [flags.research_room_open || done('main_04'),'Sala do Relé'],
    [flags.garden_gate_open,'Portão do Jardim Iônico'],
    [puzzles.charge_balance && (shrines.ions || done('main_07')),'Passagem para a Floresta da Blindagem'],
    [flags.bridge_open,'Passarela do pântano'],
    [puzzles.isoelectronic_gate,'Eclusa do pântano'],
    [done('main_13'),'Passagem leste da crista'],
    [flags.observatory_gate_open,'Portão do observatório'],
    [done('main_15'),'Bonde de retorno'],
    [finished,'Relatório do Amanhecer']
  ];
  return [
    ...ITEMS.filter(item => item.key && inventory[item.id] > 0).map(item => item.name),
    ...accesses.filter(([open]) => open).map(([,label]) => label)
  ];
}

function campaignDate(at){
  return `<time datetime="${new Date(at).toISOString()}">${campaignDateFormat.format(at)}</time>`;
}

function campaignProgressLabel(summary){
  return summary.finished ? 'Campanha concluída' : 'Em andamento';
}

function campaignBrief(summary,tab,position){
  const {id,source,points,main,side,seals} = summary;
  const name = escapeHtml(source.character.name);
  const inGame = gameStarted && id === activeRunId;
  const criteria = `${main.length+side.length} missões · ${seals}/${SHRINE_IDS.length} selos`;
  const date = tab === 'history' ? 'Início em '+campaignDate(source.saveMeta.createdAt) :
    'Gravada em '+campaignDate(source.saveMeta.updatedAt);
  return `<li class="campaign-row">
    ${position ? `<span class="campaign-place" aria-label="Posição ${position}">${position}º</span>` : ''}
    <div class="campaign-row-summary">
      <strong><bdi>${name}</bdi></strong>
      <span class="small">${campaignProgressLabel(summary)}${inGame ? ' · Em jogo' : ''}</span>
      ${position ? `<span class="small">${currentRank(points).name}</span>` : `<span class="small">${date}</span>`}
    </div>
    <div class="campaign-totals"><b>${points} PR</b><span class="small">${criteria}</span></div>
    <div class="row campaign-row-actions">
      <button class="btn" type="button" data-run-details="${id}" aria-label="Ver detalhes da partida de ${name}">Detalhes</button>
      ${tab === 'saves' && !inGame ? `<button class="btn primary" type="button" data-run-load="${id}" aria-label="Carregar partida de ${name}">Carregar</button>` : ''}
    </div>
  </li>`;
}

function openCampaignArchive(tab='saves',message=''){
  const tabs = [['saves','Salvar e carregar'],['history','Histórico'],['ranking','Ranking']];
  const summaries = listCampaigns().map(summarizeCampaign);
  if(tab === 'history') summaries.sort((a,b) => b.source.saveMeta.createdAt-a.source.saveMeta.createdAt);
  if(tab === 'ranking') summaries.sort(compareCampaignRank);
  const storageWarning = saveFailed ? 'O navegador não conseguiu gravar a última tentativa.' : '';
  const legacyWarning = initialCampaign.legacyCorrupt ? 'A partida do sistema anterior não pôde ser recuperada.' : '';
  const feedback = message || storageWarning || legacyWarning;
  const listing = summaries.length ? `<ul class="campaign-list${tab === 'ranking' ? ' campaign-ranking' : ''}">
    ${summaries.map((summary,index) => campaignBrief(summary,tab,tab === 'ranking' ? index+1 : 0)).join('')}
  </ul>` : '<p class="campaign-empty">As campanhas gravadas aparecem aqui assim que você iniciar uma partida.</p>';

  showPanel(`
    <h2 id="panelTitle">Partidas</h2>
    <p class="small">As partidas e o ranking ficam neste navegador.</p>
    <div class="tabs" aria-label="Partidas">
      ${tabs.map(([id,label]) => `<button class="tab ${id === tab ? 'active' : ''}" type="button"
        data-campaign-tab="${id}" aria-pressed="${id === tab}">${label}</button>`).join('')}
    </div>
    ${tab === 'ranking' ? '<p class="small">Classificação por pontos de pesquisa, missões concluídas e selos, nessa ordem.</p>' : ''}
    ${tab === 'saves' ? `<div class="row campaign-toolbar">
      ${gameStarted ? '<button class="btn good" id="manualCampaignSave" type="button">Salvar agora</button>' : ''}
      <button class="btn primary" id="newCampaignFromArchive" type="button">Nova campanha</button>
    </div>` : ''}
    ${feedback ? `<p class="campaign-feedback" role="status">${escapeHtml(feedback)}</p>` : ''}
    ${listing}
    <div class="foot campaign-foot">
      ${gameStarted ? '<button class="btn" id="campaignMainMenu" type="button">Menu inicial</button>' : ''}
      <button class="btn" id="campaignBack" type="button">${gameStarted ? 'Voltar ao jogo' : 'Voltar ao menu'}</button>
    </div>
  `,{kind:'saves',focus:'[data-campaign-tab="'+tab+'"]',onMount(){
    uicontent.querySelectorAll('[data-campaign-tab]').forEach(button => button.addEventListener('click',() => {
      openCampaignArchive(button.dataset.campaignTab);
    }));
    uicontent.querySelectorAll('[data-run-details]').forEach(button => button.addEventListener('click',() => {
      openCampaignDetails(summaries.find(entry => entry.id === button.dataset.runDetails),tab);
    }));
    uicontent.querySelectorAll('[data-run-load]').forEach(button => button.addEventListener('click',() => {
      loadCampaign(button.dataset.runLoad);
    }));
    document.getElementById('manualCampaignSave')?.addEventListener('click',() => {
      const saved = saveProgress(true);
      openCampaignArchive('saves',saved ? 'Partida salva.' : 'Não foi possível salvar. O progresso continua aberto neste jogo.');
    });
    document.getElementById('newCampaignFromArchive')?.addEventListener('click',() => {
      openCharacterCreator(null,false,() => openCampaignArchive());
    });
    document.getElementById('campaignMainMenu')?.addEventListener('click',() => {
      if(saveBeforeLeaving()) openMainMenu();
    });
    document.getElementById('campaignBack').addEventListener('click',hidePanel);
  }});
}

function openCampaignDetails(summary,backTab){
  const {id,source,main,side,points,seals} = summary;
  const displayList = (entries,empty) => entries.length
    ? `<ul class="campaign-detail-list">${entries.map(name => `<li>${escapeHtml(name)}</li>`).join('')}</ul>`
    : `<p class="small">${empty}</p>`;
  const minute = Math.floor(source.campaign.seconds/60);
  const second = Math.floor(source.campaign.seconds%60);
  const discoveries = [...historyMilestones(source)].filter(([key]) => /^(region|room|secret):/.test(key))
    .map(([,entry]) => entry[1]);
  const unlocks = campaignUnlocks(summary);
  const completedAt = source.history.find(entry => entry.id === 'mission:main_16')?.at;
  const selected = source.missions[source.trackedMission]?.status === 'active' ? source.trackedMission : findActiveMainId(source);
  const goal = MISSION_BY_ID[selected];
  const inGame = gameStarted && id === activeRunId;
  showPanel(`
    <h2 id="panelTitle">Ficha da partida</h2>
    <h3 class="campaign-name"><bdi>${escapeHtml(source.character.name)}</bdi></h3>
    ${source.character.bio ? `<p class="small" dir="auto">${escapeHtml(source.character.bio)}</p>` : ''}
    <p class="small">${campaignProgressLabel(summary)} · Início em ${campaignDate(source.saveMeta.createdAt)}
      · Última gravação em ${campaignDate(source.saveMeta.updatedAt)}
      ${completedAt ? ' · Conclusão em '+campaignDate(completedAt) : ''}</p>
    <div class="campaign-stat-grid">
      <div class="discovery-card"><b>${points} PR</b><span>${currentRank(points).name}</span></div>
      <div class="discovery-card"><b>${main.length}/${MAIN_MISSIONS.length} principais</b><span>${side.length}/${SIDE_MISSIONS.length} secundárias concluídas</span></div>
      <div class="discovery-card"><b>${seals}/${SHRINE_IDS.length} selos</b><span>${source.samples.length}/${ELEMENTS.length} amostras coletadas</span></div>
      <div class="discovery-card"><b>${minute} min ${String(second).padStart(2,'0')} s</b><span>Tempo registrado</span></div>
    </div>
    ${goal ? `<p class="campaign-goal"><b>Missão acompanhada</b><br>
      ${escapeHtml(goal.title)} · ${escapeHtml(goal.stages[source.missions[goal.id].stage].text)}</p>` : ''}
    <div class="campaign-details-grid">
      <section><h3>Missões principais feitas</h3>${displayList(main.map(mission => mission.title),'Nenhuma missão principal concluída.')}</section>
      <section><h3>Missões secundárias feitas</h3>${displayList(side.map(mission => mission.title),'Nenhuma missão secundária concluída.')}</section>
      <section><h3>Desbloqueios</h3>${displayList(unlocks,'Os itens-chave e acessos liberados aparecerão aqui.')}</section>
      <section>
        <h3>Descobertas</h3>
        ${displayList(discoveries,'Ninguém registrou novos locais ou segredos nesta partida.')}
        ${source.samples.length ? `<p class="small"><b>Amostras</b> · ${source.samples.join(', ')}</p>` : ''}
        <p class="small">${source.readLogs.length} registros recuperados · ${source.emblems.length} emblemas</p>
      </section>
    </div>
    <div class="foot campaign-foot">
      <button class="btn" id="campaignDetailsBack" type="button">Voltar à lista</button>
      ${!inGame ? '<button class="btn primary" id="campaignDetailsLoad" type="button">Carregar partida</button>' : ''}
    </div>
  `,{kind:'saves',onMount(){
    document.getElementById('campaignDetailsBack').addEventListener('click',() => openCampaignArchive(backTab));
    document.getElementById('campaignDetailsLoad')?.addEventListener('click',() => loadCampaign(id));
  }});
}

/* ---------- Entrada de teclado e toque ---------- */

const movementKeys = new Set(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright']);

window.addEventListener('keydown',event => {
  const key = event.key.toLowerCase();
  if(event.defaultPrevented || document.getElementById('ds-project-info-modal')?.open) return;
  if(key === 'escape'){
    if(panelOpen() && activePanelKind !== 'menu') hidePanel();
    return;
  }
  if(activeScene && !event.repeat && (key === 'arrowright' || key === 'arrowleft')){
    event.preventDefault();
    document.getElementById(key === 'arrowright' ? 'sceneNext' : 'scenePrev')?.click();
    return;
  }
  if(panelOpen() || !gameStarted) return;
  if(movementKeys.has(key) || ['h','e','q','i','j','m','n','p','t'].includes(key)) event.preventDefault();

  if(movementKeys.has(key)){
    keys[key] = true;
    return;
  }
  if(event.repeat) return;
  if(key === 'e') tryInteract();
  else if(key === 'q') tryScan();
  else if(key === 'h') openTheory();
  else if(key === 'i') openInventory();
  else if(key === 'j') openMissionLog('active');
  else if(key === 'm') openMap();
  else if(key === 'n') openNotebook('elements');
  else if(key === 'p') openCampaignArchive();
  else if(key === 't') openTestsPanel();
});

window.addEventListener('keyup',event => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener('blur',clearMovement);

const touchPad = document.querySelector('.touch-dpad');
function touchDirectionAt(element){
  const button = element?.closest('[data-move]');
  return button && touchPad.contains(button) ? button.dataset.move : '';
}

touchPad.addEventListener('pointerdown',event => {
  const direction = touchDirectionAt(event.target);
  if(!direction || panelOpen() || !gameStarted) return;
  event.preventDefault();
  touchPad.setPointerCapture(event.pointerId);
  touchDirections.set(event.pointerId,direction);
});

touchPad.addEventListener('pointermove',event => {
  if(!touchPad.hasPointerCapture(event.pointerId) || panelOpen() || !gameStarted) return;
  const direction = touchDirectionAt(document.elementFromPoint(event.clientX,event.clientY));
  if(direction) touchDirections.set(event.pointerId,direction);
  else touchDirections.delete(event.pointerId);
});

for(const name of ['pointerup','pointercancel','lostpointercapture']){
  touchPad.addEventListener(name,event => touchDirections.delete(event.pointerId));
}

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click',event => {
    event.preventDefault();
    if(panelOpen() || !gameStarted) return;
    const action = button.dataset.action;
    if(action === 'interact') tryInteract();
    if(action === 'scan') tryScan();
    if(action === 'inventory') openInventory();
    if(action === 'missions') openMissionLog('active');
    if(action === 'map') openMap();
  });
});

objectiveEl.addEventListener('click',() => {
  if(gameStarted && !panelOpen()) openMissionLog('active');
});
mapBtn.addEventListener('click',() => {
  if(gameStarted && !panelOpen()) openMap();
});
document.getElementById('savesBtn').addEventListener('click',() => {
  if(gameStarted && !panelOpen()) openCampaignArchive();
});
audioBtn.addEventListener('click',() => {
  if(gameStarted && !panelOpen()) openSoundSettings();
});
ui.addEventListener('click',event => {
  if(event.target === ui && !['menu','scene'].includes(activePanelKind)) hidePanel();
});
muteBtn.addEventListener('click',() => {
  state.settings.sound = !state.settings.sound;
  applySettings();
  if(state.settings.sound){ audio.ensure(); audio.ok(); }
  persistGameSettings();
});
fsBtn.addEventListener('click',() => {
  const root = document.documentElement;
  if(!document.fullscreenElement){
    root.requestFullscreen?.().catch(() => toast('Tela cheia não foi autorizada pelo navegador.', 'warn'));
  }else{
    document.exitFullscreen?.().catch(() => {});
  }
});
testBtn.addEventListener('click',openTestsPanel);

document.addEventListener('visibilitychange',() => {
  clearMovement();
  audio.setHidden(document.hidden);
  if(document.hidden && gameStarted) saveProgress(true);
});
window.addEventListener('beforeunload',() => {
  if(gameStarted) saveProgress(true);
});

/* ---------- Loop principal ---------- */

let previousTime = 0;
let autosaveAccumulator = 0;

function updateParticles(dt){
  for(let index=particles.length-1; index>=0; index--){
    particles[index].update(dt);
    if(particles[index].alpha <= 0) particles.splice(index,1);
  }
}

function gameLoop(timestamp){
  const now = timestamp/1000;
  const elapsed = previousTime ? now-previousTime : .016;
  dtGlobal = Math.min(.033,elapsed);
  previousTime = now;
  timeSec = now;

  playPendingScene();
  audio.update(activeScene ? `scene/${activeScene.score}` : areaSoundscape(),
    panelOpen() && ['dialogue','certificate'].includes(activePanelKind));
  if(activeScene) playSceneActionSounds(activeScene);
  if(gameStarted && !panelOpen()){
    for(const npc of campusMaps[player.map].npcs) npc.update(dtGlobal);
  }
  player.update(dtGlobal);
  updateParticles(dtGlobal);
  updateCamera();
  updateTargets();

  ctx.fillStyle = '#17141a';
  ctx.fillRect(0,0,VW,VH);
  ctx.save();
  if(activeScene) ctx.scale(camera.zoom,camera.zoom);
  drawWorld();
  ctx.restore();

  if(gameStarted){
    if(!document.hidden && !['saves','character','sound'].includes(activePanelKind) && !missionCompleted('main_16')){
      state.campaign.seconds += Math.min(elapsed,1);
    }
    autosaveAccumulator += dtGlobal;
    if(autosaveAccumulator >= 2.5){
      autosaveAccumulator = 0;
      saveProgress();
    }
  }
  requestAnimationFrame(gameLoop);
}

/* ---------- Inicialização ---------- */


updateMissionAvailability();
ensureSafePlayerPosition();
fitViewport();
window.addEventListener('resize',fitViewport);
if(window.ResizeObserver) new ResizeObserver(fitViewport).observe(cvs);
applySettings();
openMainMenu();
requestAnimationFrame(gameLoop);

/* Exposição mínima para diagnóstico e para o painel de testes. */
window.CampusPeriodicum = Object.freeze({
  version:SAVE_VERSION,
  runTests,
  openTestsPanel,
  ionRadiusApprox,
  electronsToShells,
  validateMapReachability
});
