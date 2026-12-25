// =============================================================================
// game/factions/state.js — FactionSystem: estado das facções numa partida.
// - reputação do jogador com cada grupo (rep) e posturas (hostil…aliado)
// - relações entre grupos (podem mudar com o tempo)
// - domínio dos andares (owner, força 0–100, desafiante) e a simulação que
//   faz grupos tomarem andares uns dos outros enquanto você joga
// - amizade individual com NPCs (affinity, por chave estável do NPC)
// - histórico de acontecimentos (aparece no diário)
// Tudo é serializável (save).
// =============================================================================
import { FACTIONS, FACTION_IDS, RELATIONS, START_CONTROL, START_REP, STANCES, HOSTILE_BELOW } from './data.js';
import { BIOMES } from '../biomes.js';

const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class FactionSystem {
  constructor(game) {
    this.game = game;
    this.reset();
  }

  reset() {
    this.rep = { ...START_REP };
    this.relations = {};
    for (const [k, v] of Object.entries(RELATIONS)) {
      const [a, b] = k.split('|');
      this.relations[pairKey(a, b)] = v;
    }
    this.floors = {};
    for (const [id, owner] of Object.entries(START_CONTROL)) this.floors[id] = this._newFloor(owner);
    this.affinity = {};
    this.people = {}; // quem você conheceu (game/factions/friendship.js)
    this.fates = {}; // chave do NPC → 'party' (recrutado) | 'gone' (foi embora) | 'jerry' (convertido)
    this.history = [];
    this.simT = 60 + Math.random() * 60;
  }

  _newFloor(owner) {
    const enemies = owner ? FACTION_IDS.filter((f) => f !== owner && this.relation(owner, f) <= HOSTILE_BELOW && !FACTIONS[f].neutral) : [];
    return { owner, strength: owner ? 55 + Math.floor(Math.random() * 35) : 0, challenger: enemies.length && Math.random() < 0.6 ? enemies[Math.floor(Math.random() * enemies.length)] : null };
  }

  // ---------------------------------------------------------------------------
  // Relações
  // ---------------------------------------------------------------------------
  relation(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 100;
    if (FACTIONS[a]?.neutral || FACTIONS[b]?.neutral) return 0;
    return this.relations?.[pairKey(a, b)] ?? 0;
  }
  setRelation(a, b, v) {
    this.relations[pairKey(a, b)] = clamp(v, -100, 100);
  }
  hostile(a, b) {
    return this.relation(a, b) <= HOSTILE_BELOW;
  }

  // ---------------------------------------------------------------------------
  // Jogador
  // ---------------------------------------------------------------------------
  stance(f) {
    if (!FACTIONS[f]) return STANCES[2];
    const r = this.rep[f] ?? 0;
    return STANCES.find((s) => r >= s.min) || STANCES[STANCES.length - 1];
  }
  hostileToPlayer(f) {
    return !!FACTIONS[f] && !FACTIONS[f].neutral && (this.rep[f] ?? 0) < -50;
  }
  /** Aliados de verdade: os membros te defendem de quem te ataca (behavior.js). */
  alliedToPlayer(f) {
    return !!FACTIONS[f] && !FACTIONS[f].neutral && (this.rep[f] ?? 0) >= 60;
  }
  /** Aliado · neutro · inimigo (resumo para o diário/HUD). */
  side(f) {
    const r = this.rep[f] ?? 0;
    return r >= 25 ? 'aliado' : r < -50 ? 'inimigo' : 'neutro';
  }
  priceMul(f) {
    return this.stance(f).priceMul;
  }

  /** Muda a reputação (aliados ganham um pouco, inimigos perdem um pouco). */
  addRep(f, n, why = '') {
    if (!FACTIONS[f] || !n) return;
    const before = this.stance(f).id;
    this.rep[f] = clamp((this.rep[f] ?? 0) + n, -100, 100);
    if (!FACTIONS[f].neutral) {
      for (const o of FACTION_IDS) {
        if (o === f || FACTIONS[o].neutral) continue;
        const rel = this.relation(f, o);
        if (rel >= 35) this.rep[o] = clamp(this.rep[o] + n * 0.25, -100, 100);
        else if (rel <= HOSTILE_BELOW) this.rep[o] = clamp(this.rep[o] - n * 0.2, -100, 100);
      }
    }
    const after = this.stance(f);
    if (after.id !== before) this.game.toast?.(`${FACTIONS[f].name} agora te vê como ${after.label.toUpperCase()}${why ? ` (${why})` : ''}.`, 4);
  }

  /** Amizade individual com um NPC (−100…100). */
  npcAffinity(key) {
    return this.affinity[key] ?? 0;
  }
  addAffinity(key, n) {
    if (!key) return;
    this.affinity[key] = clamp(this.npcAffinity(key) + n, -100, 100);
  }

  // ---------------------------------------------------------------------------
  // Andares
  // ---------------------------------------------------------------------------
  floor(id) {
    if (!BIOMES[id] || BIOMES[id].safe || id === 'emergency') return null;
    if (!this.floors[id]) this.floors[id] = this._newFloor(START_CONTROL[id] ?? null);
    return this.floors[id];
  }

  /** Força um dono (console do modo criativo / eventos). */
  claim(id, owner, why = 'tomou') {
    const fl = this.floor(id);
    if (!fl) return false;
    const old = fl.owner;
    fl.owner = owner || null;
    fl.strength = owner ? 60 : 0;
    fl.challenger = old && owner && this.hostile(old, owner) ? old : null;
    this._log(owner ? `${FACTIONS[owner].name} ${why} ${BIOMES[id].name}${old ? ` de ${FACTIONS[old].name}` : ''}.` : `${BIOMES[id].name} virou território livre.`);
    return true;
  }

  /** Apoio do jogador a um grupo (missões, trocas, vendas) fortalece o domínio dele. */
  support(f, n = 3) {
    for (const fl of Object.values(this.floors)) {
      if (fl.owner === f) fl.strength = clamp(fl.strength + n, 0, 100);
      else if (fl.challenger === f) fl.strength = clamp(fl.strength - n * 0.7, 0, 100);
    }
  }

  /** Um NPC morreu numa briga: enfraquece o grupo dele no andar. */
  casualty(biomeId, f, killer) {
    const fl = this.floor(biomeId);
    if (!fl) return;
    if (fl.owner === f) {
      fl.strength = clamp(fl.strength - 8, 0, 100);
      if (killer && killer !== f && !FACTIONS[killer]?.neutral) fl.challenger = killer;
      if (fl.strength <= 0 && fl.challenger) this.claim(biomeId, fl.challenger, 'expulsou');
    } else if (fl.challenger === f) fl.strength = clamp(fl.strength + 5, 0, 100);
  }

  _log(text) {
    this.history.unshift({ t: Math.round(this.game.time?.() ?? 0), text });
    this.history.length = Math.min(this.history.length, 40);
    this.game.toast?.(`Rumor: ${text}`, 5);
  }

  /**
   * Simulação lenta: disputas pelos andares acontecem mesmo longe do jogador.
   * O andar atual não muda de dono enquanto você está nele (só por baixas reais).
   */
  tick(dt, currentId) {
    this.simT -= dt;
    if (this.simT > 0) return;
    this.simT = 75 + Math.random() * 75;
    const ids = Object.keys(this.floors).filter((id) => id !== currentId && !BIOMES[id]?.desolate); // nos níveis desertos ninguém fica
    if (!ids.length) return;
    const id = ids[Math.floor(Math.random() * ids.length)];
    const fl = this.floors[id];
    if (!fl.owner) {
      // território livre: alguém se instala
      if (Math.random() < 0.35) {
        const cands = FACTION_IDS.filter((f) => !FACTIONS[f].neutral);
        this.claim(id, cands[Math.floor(Math.random() * cands.length)], 'se instalou em');
      }
      return;
    }
    if (!fl.challenger) {
      const enemies = FACTION_IDS.filter((f) => f !== fl.owner && this.hostile(fl.owner, f));
      if (enemies.length && Math.random() < 0.4) fl.challenger = enemies[Math.floor(Math.random() * enemies.length)];
      fl.strength = clamp(fl.strength + 4, 0, 100);
      return;
    }
    // disputa: o apoio do jogador pesa
    const bias = ((this.rep[fl.owner] ?? 0) - (this.rep[fl.challenger] ?? 0)) / 200;
    fl.strength = clamp(fl.strength + (Math.random() - 0.55 + bias * 0.5) * 30, 0, 100);
    if (fl.strength <= 0) this.claim(id, fl.challenger, 'tomou');
    else if (fl.strength > 90 && Math.random() < 0.5) fl.challenger = null;
  }

  describeFloor(id) {
    const fl = this.floor(id);
    if (!fl) return 'Área neutra.';
    if (!fl.owner) return `${BIOMES[id].name} é território livre${fl.challenger ? `, mas ${FACTIONS[fl.challenger].name} anda rondando` : ''}.`;
    const s = fl.strength > 70 ? 'com mão de ferro' : fl.strength > 35 ? 'com alguma firmeza' : 'por um fio';
    return `${FACTIONS[fl.owner].name} domina ${BIOMES[id].name} ${s}${fl.challenger ? `; ${FACTIONS[fl.challenger].name} quer o andar` : ''}.`;
  }

  serialize() {
    return { rep: this.rep, relations: this.relations, floors: this.floors, affinity: this.affinity, people: this.people, fates: this.fates, history: this.history, simT: this.simT };
  }
  restore(d) {
    this.reset();
    if (!d) return;
    Object.assign(this.rep, d.rep || {});
    Object.assign(this.relations, d.relations || {});
    Object.assign(this.floors, d.floors || {});
    this.affinity = d.affinity || {};
    this.people = d.people || {};
    this.fates = d.fates || {};
    this.history = d.history || [];
    this.simT = d.simT ?? this.simT;
  }
}
