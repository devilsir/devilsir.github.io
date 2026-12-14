// =============================================================================
// core/context.js — O objeto `game` compartilhado por todos os módulos.
// Junta renderer/cena/câmera (core/renderer.js) com os sistemas de jogo
// (mundo, jogador, UI, missões, eventos, construção, lembrança, economia,
// facções, câmera/gravações, modo criativo, saves). As funções de fluxo
// (setState, modais, morte…) vêm de core/flow.js e core/interact.js.
// =============================================================================
import * as THREE from 'three';
import { particleSprite, lightPanelTexture } from '../engine/textures/index.js';
import { AudioEngine } from '../engine/audio/index.js';
import { HUB_DOORS } from '../game/biomes.js';
import { World } from '../game/world.js';
import { Player } from '../game/player/index.js';
import { Inventory } from '../game/items.js';
import { QuestManager } from '../game/quests.js';
import { EventDirector } from '../game/events.js';
import { UI } from '../game/ui/index.js';
import { BuildSystem } from '../game/building/index.js';
import { Remembrance } from '../game/remembrance.js';
import { Economy } from '../game/economy.js';
import { FactionSystem } from '../game/factions/state.js';
import { JerrySystem } from '../game/jerry/system.js';
import { GearSystem } from '../game/gear/gear.js';
import { FootageSystem } from '../game/camera/footage.js';
import { CreativeMode } from '../game/creative/creative.js';
import { SaveSystem } from '../game/save/save.js';
import { PartySystem } from '../game/party/party.js';
import { freshFlags } from '../game/flags.js';
import { renderer, scene, camera, hemi, flashlight, lookPivot, QUALITY } from './renderer.js';
import { rt } from './runtime.js';
import * as flow from './flow.js';
import * as interact from './interact.js';

const audio = new AudioEngine();
const inventory = new Inventory();

export const game = {
  THREE,
  scene,
  camera,
  renderer,
  hemi,
  flashlight,
  audio,
  inventory,
  hubDoors: HUB_DOORS,
  sprite: particleSprite(),
  panelTexture: lightPanelTexture(),
  poolLights: [],
  postfx: null,
  quality: QUALITY.high,
  state: 'menu',
  interference: 0,
  shake: 0,
  vhsOn: true, // = câmera ligada
  camOn: true,
  baseExposure: 1,
  flags: freshFlags(),
  lastThumb: null,
  time: () => rt.gameTime,
  toast: (msg, s) => game.ui.toast(msg, s),
  setState: (s) => flow.setState(s),
  requestLock: () => flow.requestLock(),
  enterModal: () => flow.enterModal(),
  exitModal: () => flow.exitModal(),
  collectPickup: (pk, level) => interact.collectPickup(pk, level),
  giveItem: (id, n) => interact.giveItem(id, n),
  rest: (force) => flow.startRest(force),
  toggleCamera: (silent) => flow.toggleCamera(silent),
  grantSurvivorReward: () => interact.grantSurvivorReward(),
  onBeforeTransition: (via) => interact.onBeforeTransition(via),
  /** Barulho no mundo: entidades num raio (atenuado por paredes) vão investigar. */
  makeNoise: (x, z, radius) => {
    if (game.creative.active || game.creative.invisible) return;
    for (const e of game.world.current?.entities || []) e.hearNoise(x, z, radius);
  },
};

game.ui = new UI(game);
game.quests = new QuestManager(game);
game.events = new EventDirector(game);
game.world = new World(game);
game.build = new BuildSystem(game);
game.remembrance = new Remembrance(game);
game.player = new Player(game, lookPivot, flashlight);
game.economy = new Economy(game);
game.factions = new FactionSystem(game);
game.jerry = new JerrySystem(game);
game.gear = new GearSystem(game, camera); // armas, fogo, arremessáveis, corda (game/gear/)
game.footage = new FootageSystem(game);
game.creative = new CreativeMode(game);
game.party = new PartySystem(game);
game.saves = new SaveSystem(game, {
  getRt: () => rt,
  loadInto: (data) => flow.loadGame(data),
  onClose: () => flow.onSlotsClosed(),
});

window.addEventListener('resize', () => game.postfx?.setSize(window.innerWidth, window.innerHeight));
window.addEventListener('orientationchange', () => setTimeout(() => game.postfx?.setSize(window.innerWidth, window.innerHeight), 160));
