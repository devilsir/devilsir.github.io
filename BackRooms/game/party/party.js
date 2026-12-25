// =============================================================================
// game/party/party.js — PartySystem: os 3 amigos que caem com você.
//   - onLevelLoad(level, drop): reposiciona o grupo atrás de você; na queda
//     (início / noclip) eles caem do teto um após o outro.
//   - Q: troca o personagem controlado (você ⇄ amigo): trocam corpo e lugar.
//   - H: todos seguem / todos esperam.
//   - G: postura do grupo — 'attack' (partem para cima das entidades) ou
//     normal (desviam e fogem). trail = seu rastro, que eles seguem (follow.js).
//   - Conversa (E) com cada amigo: seguir, esperar, assumir o controle.
//   - add()/remove(): recrutados entram e saem (game/party/recruit.js).
//   - Lealdade: recrutados deixados esperando sozinhos perdem amizade e, se ela
//     cair demais, vão embora.
//   - serialize()/restore(): quem está com quem, quem espera e os recrutados.
// =============================================================================
import { FRIENDS, PROTAGONIST, CHARACTERS, byId, ensureRig } from './friends.js';
import { Companion } from './companion.js';
import { releaseCompanion } from './recruit.js';
import { Trail } from './follow.js';
import { watch } from './aware.js';
import { campTick, endCamp } from './camp.js';
import { scheduleReturn, nudgeHouse } from './house.js';
import { talentOf, updateTalents, drainMul, shieldSanity } from './talents.js';

/** Personagem de um recrutado a partir do save (o rig é recriado). */
const charFromSave = (c) => (c ? { ...c, rig: undefined } : null);
const plainChar = (c) => ({ id: c.id, name: c.name, model: c.model, color: c.color, role: c.role, recruit: c.recruit, armed: c.armed, brave: c.brave });

export class PartySystem {
  constructor(game) {
    this.game = game;
    this.members = [];
    this.enabled = true;
    this.stance = null; // 'attack' = atacam as entidades junto com você
    this.trail = new Trail();
    this.hud = document.getElementById('party');
  }

  /** Novo jogo: os 3 que estavam no corredor. */
  reset() {
    this.quietUntil = this.lostAt = this.hurtAt = 0; // intervalos entre avisos (aware.js)
    this.itemAt = 20;
    this.hush = false;
    this.talentAt = {};
    this.nudgeAt = 0;
    this.camp = null; // roda na fogueira (camp.js)
    this.campT = 0;
    for (const m of this.members) m.hide();
    this.stance = null;
    this.trail.reset();
    this.members = FRIENDS.filter((f) => f.falls).map((c, i) => new Companion(this.game, c, i));
    // os amigos do jantar já começam como amigos de verdade
    for (const c of CHARACTERS) this.game.factions.affinity[c.id] ??= 60;
    this.game.player.setChar?.(PROTAGONIST);
    this.renderHUD();
  }

  get controlled() {
    return this.game.player.char || PROTAGONIST;
  }

  // ---- talentos (talents.js): atalhos para os outros sistemas ------------------
  hasTalent(id) {
    return !!talentOf(this.game, id);
  }
  /** Multiplicador do gasto: 'sanity' (Bia) ou 'battery' (Duda). */
  drain(what) {
    return drainMul(this.game, what);
  }
  /** Roda `fn` (um susto) com a proteção da Lia. */
  shield(fn) {
    return shieldSanity(this.game, fn);
  }
  /** Comida com o Rafa por perto rende 50% mais. */
  foodBonus(before) {
    if (!this.hasTalent('rafa')) return;
    const p = this.game.player;
    p.energy = Math.min(1, p.energy + Math.max(0, p.energy - before.energy) * 0.5);
    p.sanity = Math.min(1, p.sanity + Math.max(0, p.sanity - before.sanity) * 0.5);
  }

  /** Coloca o grupo no nível novo. drop = chegou caindo (eles caem logo depois). */
  onLevelLoad(level, { drop = false, first = false, front = false } = {}) {
    const p = this.game.player;
    this.trail.reset();
    endCamp(this);
    for (const m of this.members) {
      m.calm(); // medo/esconderijo do nível anterior
      if (m.downed && !m.fromSave) {
        m.downT = 0; // foi carregado por vocês até aqui
        m.savedAt = this.game.time();
        m.hp = 25;
      }
      m.fromSave = false;
      if (!m.rig) m.setChar(m.char); // modelos podem ter carregado depois
      m.mode = m.mode === 'wait' && !first ? 'follow' : m.mode; // quem esperou no nível anterior vem junto (não há como deixar para trás)
      const spot = this._freeSpot(level, p.pos.x, p.pos.z, p.yaw + (front ? Math.PI : 0), m.slot);
      m.place(spot.x, spot.z, front ? p.yaw : p.yaw + Math.PI);
      m.y = 0;
      m.getUp = 0;
      if (drop) m.fallIn(0.9 + m.slot * 0.55);
      else {
        m.dropDelay = 0;
        m.drop = 0;
        if (m.rig) m.rig.root.visible = true;
      }
      if (!level.interactables.includes(m.interactable)) level.interactables.push(m.interactable);
    }
    this.renderHUD();
  }

  _freeSpot(level, x, z, yaw, i) {
    const col = level.collision;
    const tries = [
      [1.3, (i - 1) * 0.8],
      [2.0, (i - 1) * 0.7],
      [0.9, i % 2 ? 0.9 : -0.9],
      [0, i % 2 ? 1.1 : -1.1],
      [-1.2, (i - 1) * 0.8],
    ];
    const sx = Math.sin(yaw);
    const sz = Math.cos(yaw);
    for (const [b, s] of tries) {
      const px = x + sx * b + sz * s;
      const pz = z + sz * b - sx * s;
      if (!col.overlaps(px, pz, 0.32) && !col.segmentBlocked(x, z, px, pz)) return { x: px, z: pz };
    }
    return { x, z };
  }

  /** Recrutado entra no grupo (perto de `at`). */
  add(char, at = null) {
    const c = new Companion(this.game, char, this.members.length);
    c.mode = 'follow';
    const p = this.game.player;
    c.place(at?.x ?? p.pos.x, at?.z ?? p.pos.z, at?.yaw ?? p.yaw);
    const lvl = this.game.world.current;
    if (lvl && !lvl.interactables.includes(c.interactable)) lvl.interactables.push(c.interactable);
    this.members.push(c);
    this.renderHUD();
    if (this.game.ui.npc?.name === char.name) this.game.ui.swapTalker(c); // entrou conversando: a conversa segue com ele
    return c;
  }

  /** Tira alguém do grupo (dispensado, desertou, convertido). */
  remove(comp) {
    comp.calm();
    comp.hide();
    const lvl = this.game.world.current;
    const i = lvl?.interactables.indexOf(comp.interactable);
    if (i >= 0) lvl.interactables.splice(i, 1);
    this.members = this.members.filter((m) => m !== comp);
    this.members.forEach((m, k) => (m.slot = k));
    this.renderHUD();
  }

  /** Lealdade dos recrutados (a cada ~10 s). */
  _loyalty(dt) {
    this._loyT = (this._loyT ?? 10) - dt;
    if (this._loyT > 0) return;
    this._loyT = 10;
    const g = this.game;
    for (const m of [...this.members]) {
      if (!m.char.recruit || m.fear?.mode) continue;
      const far = m.pos.distanceTo(g.player.pos) > 30;
      if (m.mode === 'wait' && far) g.factions.addAffinity(m.char.id, -1); // abandonado esperando
      if (g.factions.npcAffinity(m.char.id) < -25) {
        g.toast(`${m.char.name} cansou de você e saiu do grupo.`, 4);
        releaseCompanion(g, m);
      }
    }
  }

  update(dt, level) {
    if (!this.members.length) return;
    this._loyalty(dt);
    const p = this.game.player;
    if (!p.hidden) this.trail.record(p);
    const leader = { pos: p.pos, vel: p.vel, yaw: p.yaw, running: p.running, crouching: p.crouching };
    if (!this.game.creative?.freezeAI) watch(this, dt, level);
    updateTalents(this, dt, level);
    campTick(this, dt, level);
    nudgeHouse(this);
    [...this.members].forEach((m, i) => m.update(dt, level, leader, i));
    // HUD acompanha fugir/esconder/ferido
    const sig = this.stance + this.members.map((m) => `${m.fear?.mode || ''}${m.hideSpot ? 'h' : ''}${m.crouching ? 'c' : ''}${m.hp < 60 ? 'f' : ''}${m.downed ? Math.ceil(m.downT) : ''}${m.seated ? 's' : ''}`).join();
    if (sig !== this._hudSig) {
      this._hudSig = sig;
      this.renderHUD();
    }
  }

  /** Q: passa o controle para o próximo do grupo. */
  cycle() {
    const list = this.members.filter((m) => m.visible && !(m.drop > 0) && !m.downed);
    if (!list.length) return this.game.toast('Ninguém por perto para assumir.', 2);
    const near = list.sort((a, b) => a.slot - b.slot);
    // próximo na ordem fixa dos personagens (recrutados no fim, na ordem em que entraram)
    const order = [...CHARACTERS.map((c) => c.id), ...this.members.filter((m) => m.char.recruit).map((m) => m.char.id)];
    if (this.controlled.recruit && !order.includes(this.controlled.id)) order.push(this.controlled.id);
    const cur = order.indexOf(this.controlled.id);
    let best = null;
    for (let k = 1; k <= order.length && !best; k++) best = near.find((m) => m.char.id === order[(cur + k) % order.length]);
    this.takeControl(best || near[0]);
  }

  /** Você passa a controlar `comp`: trocam corpo e posição. */
  takeControl(comp) {
    const g = this.game;
    const p = g.player;
    if (!comp || p.hidden || comp.downed) return;
    const mine = this.controlled;
    const theirs = comp.char;
    const ox = p.pos.x;
    const oz = p.pos.z;
    const oyaw = p.yaw;
    const nx = comp.pos.x;
    const nz = comp.pos.z;
    const nyaw = comp.yaw + Math.PI; // olha para onde o amigo olhava
    comp.setChar(mine);
    comp.place(ox, oz, oyaw + Math.PI);
    comp.mode = 'follow';
    p.setChar(theirs);
    p.spawn(nx, nz, nyaw);
    this.trail.reset();
    for (const m of this.members) m.tc = null;
    g.audio.uiClick?.();
    g.postfx.uniforms.uGlitch.value = Math.max(g.postfx.uniforms.uGlitch.value, 0.25);
    g.toast(`Agora você controla ${p.char.name}${p.char.id === PROTAGONIST.id ? ' (você)' : ''}. Q troca de novo.`, 3);
    this.renderHUD();
  }

  /** Um amigo foi levado por uma entidade. */
  lose(comp, e) {
    const g = this.game;
    if (comp.lost) return;
    comp.lost = true;
    comp.calm();
    comp.hide();
    const lvl = g.world.current;
    const i = lvl?.interactables.indexOf(comp.interactable);
    if (i >= 0) lvl.interactables.splice(i, 1);
    this.members = this.members.filter((m) => m !== comp);
    g.audio.scream?.(comp.pos, comp.pos.distanceTo(g.player.pos) > 14);
    g.audio.sting?.(0.6);
    g.player.sanity = Math.max(0, g.player.sanity - 0.18);
    g.postfx.uniforms.uGlitch.value = Math.max(g.postfx.uniforms.uGlitch.value, 0.5);
    g.toast(`${comp.char.name} foi levado(a) por ${e?.o?.name || 'uma entidade'}. O grito parou de repente.`, 5);
    if (!comp.char.recruit) scheduleReturn(g, comp.char.id); // talvez reapareça, perdido, em outro nível
    this.renderHUD();
  }

  /** H: todos seguem / esperam. */
  orderAll(mode) {
    for (const m of this.members) m.mode = mode;
    this.game.toast(mode === 'follow' ? 'Grupo: me sigam.' : 'Grupo: esperem aqui.', 2);
    this.renderHUD();
  }
  /** G: atacar as entidades junto / só desviar e fugir. */
  setStance(stance) {
    this.stance = stance;
    this.renderHUD();
  }
  toggleStance() {
    if (!this.members.length) return this.game.toast('Ninguém no grupo.', 2);
    this.setStance(this.stance === 'attack' ? null : 'attack');
    this.game.toast(this.stance === 'attack' ? 'Grupo: ataquem as entidades junto comigo!' : 'Grupo: não ataquem — desviem e fujam.', 2.5);
  }
  toggleOrders() {
    const anyFollow = this.members.some((m) => m.mode === 'follow');
    this.orderAll(anyFollow ? 'wait' : 'follow');
  }

  renderHUD() {
    if (!this.hud) return;
    const me = this.controlled;
    const link = this.game.jerry?.control;
    const remote = link?.active;
    const rows = [`<div class="pm ${remote ? '' : 'me'}" style="--c:${me.color}"><i></i>${me.name}<small>${remote ? 'corpo humano' : 'controlando'}</small></div>`];
    if (remote) rows.unshift('<div class="pm me" style="--c:#63aaff"><i></i><span data-link-name></span><small>controlando</small></div>');
    for (const m of this.members) {
      const st = m.downed ? `<b class="hurt">caído! ${Math.ceil(m.downT)} s</b>` : m.seated ? 'na roda' : m.hideSpot ? 'escondido' : m.fear?.mode === 'flee' ? 'fugindo!' : m.fear?.mode === 'fight' ? 'lutando!' : m.mode === 'follow' ? (m.crouching ? 'agachado' : 'seguindo') : 'esperando';
      rows.push(`<div class="pm ${m.mode}" style="--c:${m.char.color}"><i></i>${m.char.name}${m.hp < 60 && !m.downed ? ' <b class="hurt">ferido</b>' : ''}<small>${st}</small></div>`);
    }
    const stance = this.stance === 'attack' ? '<b class="hurt">atacar</b>' : 'desviar';
    this.hud.innerHTML = rows.join('') + (remote ? '' : `<div class="pm-keys"><kbd>Q</kbd> trocar · <kbd>H</kbd> seguir/esperar · <kbd>G</kbd> ${stance}</div>`);
    if (remote) {
      const host = link.host;
      const name = host?.o?.name === 'Entidade' ? 'A Sombra' : host?.o?.name || host?.name || 'Jerry';
      this.hud.querySelector('[data-link-name]').textContent = name;
    }
  }

  hideAll() {
    for (const m of this.members) m.hide();
  }

  serialize() {
    const me = this.controlled;
    return {
      me: me.id,
      meChar: me.recruit ? plainChar(me) : undefined,
      members: this.members.map((m) => ({ id: m.char.id, mode: m.mode, hp: Math.round(m.hp), downT: m.downed ? +m.downT.toFixed(1) : undefined, savedAt: m.savedAt, char: m.char.recruit ? plainChar(m.char) : undefined })),
      stance: this.stance,
    };
  }
  restore(d) {
    if (!d?.members) return this.reset();
    for (const m of this.members) m.hide();
    this.members = d.members.map((r, i) => {
      const c = new Companion(this.game, byId(r.id) || charFromSave(r.char) || FRIENDS[i], i);
      c.mode = r.mode || 'follow';
      c.hp = r.hp ?? 100; // ferido ou caído continua assim ao carregar
      c.downT = r.downT || 0;
      c.savedAt = r.savedAt;
      c.fromSave = true;
      return c;
    });
    this.game.player.setChar?.(byId(d.me) || charFromSave(d.meChar) || PROTAGONIST);
    this.stance = d.stance || null;
    this.trail.reset();
    this.renderHUD();
  }
}

export { ensureRig };
