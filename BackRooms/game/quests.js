// =============================================================================
// game/quests.js — Missões secundárias 100% opcionais. Aceitas com guardas
// M.E.G., no quadro de avisos dos abrigos ou em rádios. Nada é forçado na
// tela: o progresso fica no diário (tecla J).
//
// Tipos: supply (coleta), scout (reconhecimento), register (registrar porta de
// noclip), signal (investigar fenômeno sonoro), missing (resgate), diary
// (recuperar diário nos Arquivos), delivery (entrega entre abrigos via Hub).
// Para criar um novo tipo: adicione um template em TEMPLATES e trate o gatilho
// (onBiomeEnter, update, onPickup, turnInOptions…).
// =============================================================================
import { ITEMS, describeItems } from './items.js';
import { BIOMES, HUB_DOORS } from './biomes.js';
import { NAMES } from './lore.js';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const SCOUT_TARGETS = ['poolrooms', 'hotel', 'fun', 'archives', 'substation', 'suburbs', 'pipes', 'lightsout', 'caves', 'wheat', 'city', 'mall', 'arcade'];

/** Templates: cada um retorna os dados da missão ou null se não couber agora. */
const TEMPLATES = {
  supply: () => {
    const opt = pick([
      { item: 'almond_water', count: 2 },
      { item: 'battery', count: 3 },
      { item: 'part', count: 3 },
      { item: 'record', count: 2 },
      { item: 'ration', count: 3 },
    ]);
    return {
      title: `Abastecer o posto: ${opt.count}× ${ITEMS[opt.item].name}`,
      desc: `O posto está com estoque baixo. Traga ${opt.count}× ${ITEMS[opt.item].name} e entregue a qualquer guarda M.E.G.`,
      params: opt,
      turnIn: 'guard',
    };
  },
  scout: (qm) => {
    const options = SCOUT_TARGETS.filter((b) => !qm.game.flags.discovered.has(b));
    const b = pick(options.length ? options : SCOUT_TARGETS);
    return {
      title: `Reconhecimento: ${BIOMES[b].title}`,
      desc: `Precisamos de alguém que confirme uma entrada para "${BIOMES[b].title}" (${BIOMES[b].name}). Basta chegar lá. Use portas deslocadas, paredes instáveis ou o Hub.`,
      params: { biome: b },
    };
  },
  register: () => ({
    title: 'Registrar uma porta de noclip',
    desc: 'Encontre uma porta fora de contexto (uma porta que não combina com a sala) e chegue perto dela para registrar a localização.',
    params: {},
  }),
  signal: () => {
    const b = pick(['lobby', 'office', 'pipes', 'substation', 'hotel', 'suburbs', 'archives', 'caves', 'city', 'mall']);
    return {
      title: `Investigar sinal em ${BIOMES[b].title}`,
      desc: `Captamos um sinal de rádio repetitivo vindo de "${BIOMES[b].title}". Encontre a fonte (siga os bipes) e investigue.`,
      params: { biome: b },
    };
  },
  missing: () => {
    const b = pick(['archives', 'hotel', 'suburbs', 'pipes', 'office', 'caves', 'wheat', 'mall']);
    const name = pick(NAMES.survivor);
    return {
      title: `Resgate: ${name}`,
      desc: `${name} saiu em expedição para "${BIOMES[b].title}" e não voltou. Encontre-a(o) e mostre o caminho de volta.`,
      params: { biome: b, name },
    };
  },
  diary: () => ({
    title: 'O diário perdido',
    desc: 'Um explorador deixou o diário em algum lugar dos Arquivos. Recupere-o e entregue a um guarda M.E.G.',
    params: { biome: 'archives' },
    turnIn: 'guard',
  }),
  delivery: (qm) => {
    if (qm.game.inventory.has('package')) return null;
    return {
      title: 'Entrega para o B.N.T.G.',
      desc: 'Leve este pacote lacrado a um comerciante B.N.T.G. (há um posto no Escritório, Nível 4). O Hub liga os dois abrigos.',
      params: {},
      turnIn: 'trader',
      onAccept: (g) => g.inventory.add('package'),
    };
  },
};

export class QuestManager {
  constructor(game) {
    this.game = game;
    this.quests = [];
    this.nextId = 1;
    game.inventory.onChange(() => this._refreshReady());
  }

  reset() {
    this.quests = [];
    this.nextId = 1;
  }

  get active() {
    return this.quests.filter((q) => q.status === 'active' || q.status === 'ready');
  }
  get done() {
    return this.quests.filter((q) => q.status === 'done');
  }

  /** Gera uma oferta (ainda não aceita). source: guard | board | radio */
  offer(source) {
    const types = source === 'radio' ? ['signal', 'scout', 'missing'] : ['supply', 'scout', 'register', 'signal', 'missing', 'diary', 'delivery'];
    const activeTypes = new Set(this.active.map((q) => q.type));
    const candidates = types.filter((t) => !activeTypes.has(t) && !(t === 'register' && this.done.some((q) => q.type === 'register')));
    if (!candidates.length) return null;
    const type = pick(candidates);
    const data = TEMPLATES[type](this);
    if (!data) return null;
    return { id: this.nextId++, type, status: 'offered', reward: this._reward(type), source, ...data };
  }

  _reward(type) {
    const g = this.game;
    const rewards = [];
    const keys = HUB_DOORS.filter((d) => d.lock?.type === 'key' && !g.inventory.has(d.lock.item) && !g.flags.unlockedHub.has(d.num)).map((d) => d.lock.item);
    const codes = HUB_DOORS.filter((d) => d.lock?.type === 'code' && !g.flags.knownCodes.has(d.num) && !g.flags.unlockedHub.has(d.num)).map((d) => d.num);
    rewards.push({ items: { battery: 2, almond_water: 1 } }, { items: { ration: 2, almond_water: 1 } });
    if (keys.length) rewards.push({ key: pick(keys) }, { key: pick(keys) });
    if (codes.length) rewards.push({ code: pick(codes) });
    if (!g.flags.upgrades.flashlight && (type === 'missing' || type === 'signal' || type === 'delivery')) rewards.push({ upgrade: 'flashlight' });
    if (!g.flags.upgrades.detector && (type === 'register' || type === 'scout' || type === 'diary')) rewards.push({ upgrade: 'detector' });
    if (!g.flags.knowsEmergency) rewards.push({ info: 'emergency' });
    return pick(rewards);
  }

  describeReward(r) {
    if (r.items) return describeItems(r.items);
    if (r.key) return ITEMS[r.key].name;
    if (r.code) return `código da porta ${r.code} do Hub`;
    if (r.upgrade === 'flashlight') return 'Lanterna tática (melhoria)';
    if (r.upgrade === 'detector') return 'Detector de instabilidade (melhoria)';
    if (r.info === 'emergency') return 'informação sobre uma passagem rara';
    return '—';
  }

  /** Entrega a recompensa e retorna o texto descritivo. */
  grant(r) {
    const g = this.game;
    if (r.items) for (const [id, n] of Object.entries(r.items)) g.inventory.add(id, n);
    if (r.key) g.inventory.add(r.key);
    if (r.code) {
      g.flags.knownCodes.add(r.code);
      g.flags.journalTips.add(`Código da porta ${r.code} do Hub: ${g.flags.codes[r.code]}`);
    }
    if (r.upgrade) g.flags.upgrades[r.upgrade] = true;
    if (r.info === 'emergency') {
      g.flags.knowsEmergency = true;
      g.flags.journalTips.add('Passagem rara: às vezes um noclip leva a um corredor de hospital vermelho (Nível !). Não pare de correr até a porta EXIT no fim — ela leva ao Hub.');
    }
    let text = `Recompensa: ${this.describeReward(r)}`;
    if (r.code) text += ` → ${g.flags.codes[r.code]}`;
    return text;
  }

  accept(q) {
    q.status = 'active';
    this.quests.push(q);
    q.onAccept?.(this.game);
    this.game.audio.uiClick();
    this.game.toast(`Missão aceita: ${q.title}`);
    this._refreshReady();
  }

  _complete(q, silent = false) {
    q.status = 'done';
    const text = this.grant(q.reward);
    if (!silent) this.game.toast(`Missão concluída: ${q.title}. ${text}`, 5);
    this.game.audio.doorUnlock(null);
    return text;
  }

  _refreshReady() {
    const inv = this.game.inventory;
    for (const q of this.quests) {
      if (q.status !== 'active' && q.status !== 'ready') continue;
      if (q.type === 'supply') q.status = inv.has(q.params.item, q.params.count) ? 'ready' : 'active';
      if (q.type === 'diary') q.status = inv.has('diary') ? 'ready' : 'active';
      if (q.type === 'delivery') q.status = inv.has('package') ? 'ready' : 'active';
    }
  }

  // ---- Gatilhos ---------------------------------------------------------------
  onBiomeEnter(id) {
    for (const q of this.active) if (q.type === 'scout' && q.params.biome === id) this._complete(q);
  }

  onPortalUsed(portal) {
    if (portal.noclip) for (const q of this.active) if (q.type === 'register') this._complete(q);
  }

  /** Verifica proximidade de portas de noclip (registro). */
  update(level, player) {
    const reg = this.active.find((q) => q.type === 'register');
    if (!reg) return;
    for (const p of level.portals) {
      if (!p.noclip || p.kind !== 'door') continue;
      if (Math.hypot(p.position.x - player.pos.x, p.position.z - player.pos.z) < 3) {
        this._complete(reg);
        break;
      }
    }
  }

  /** O que precisa aparecer num bioma por causa de missões ativas. */
  spawnsFor(biomeId) {
    const out = [];
    for (const q of this.active) {
      if (q.params?.biome !== biomeId) continue;
      if (q.type === 'signal') out.push({ kind: 'signal', quest: q });
      if (q.type === 'missing') out.push({ kind: 'missing', quest: q });
      if (q.type === 'diary' && !this.game.inventory.has('diary')) out.push({ kind: 'diary', quest: q });
    }
    return out;
  }

  completeSignal(q, pos) {
    if (q.status !== 'active') return;
    this.game.audio.radio(pos, 2.5);
    const text = this._complete(q, true);
    this.game.ui.openReader('Sinal investigado', `Entre a estática, uma voz gravada repete números sem sentido e então: "…se você está ouvindo isto, o posto já sabe. Obrigado."\n\nMissão concluída: ${q.title}.\n${text}`);
  }

  completeMissing(q) {
    return this._complete(q, true);
  }

  turnInOptions(npc) {
    return this.active.filter((q) => q.status === 'ready' && q.turnIn === npc.kind);
  }

  turnIn(q) {
    if (q.type === 'supply') this.game.inventory.remove(q.params.item, q.params.count);
    if (q.type === 'diary') this.game.inventory.remove('diary');
    if (q.type === 'delivery') this.game.inventory.remove('package');
    const text = this._complete(q, true);
    return `Obrigado. Isso ajuda mais do que você imagina.\n\n(${text.replace(/[()]/g, '')})`;
  }
}
