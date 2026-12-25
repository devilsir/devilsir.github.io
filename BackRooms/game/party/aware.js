// =============================================================================
// game/party/aware.js — Os amigos prestam atenção.
//   - parados, cada um vigia um lado (principalmente as suas costas) e de vez em
//     quando olha para você;
//   - saem da frente quando você anda em cima deles;
//   - avisam: entidade que você não está vendo ("Atrás de você!"), item perto,
//     e chamam quando se perdem de você;
//   - com uma entidade distraída por perto, agacham sem você mandar;
//   - CAÍDO: sem vida, em vez de sumir na hora, ficam no chão por 30 s. Chegue
//     perto e aperte E (gasta água de amêndoas, ração ou a sua energia). Logo
//     depois de ser salvo, uma segunda queda é definitiva.
// watch(party, …) roda uma vez por quadro, para o grupo todo (PartySystem.update).
// Mixin: métodos copiados para o protótipo de Companion (ver companion.js).
// =============================================================================
import * as THREE from 'three';
import { ITEMS } from '../items.js';
import { touchUI } from '../settings.js';
import { bearing } from '../npc/express.js';
import { fill } from '../npc/lines.js';
import { ARRIVE, REACT, WATCH } from './lines.js';

export const DOWN_TIME = 30;
const AGAIN = 90; // s depois de salvo em que outra queda é o fim
const HELP = ['almond_water', 'ration', 'cereal_bar'];
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _g = new THREE.Vector3();
const _v = new THREE.Vector3();

export class CompanionAware {
  // ---------------------------------------------------------------------------
  // Olhar
  // ---------------------------------------------------------------------------
  /** Parado: escolhe para onde olhar e vira o corpo se for muito para o lado. */
  _idleGaze(dt, level, leader, i, n) {
    const g = (this.gz ||= { t: Math.random() * 2, leader: true, yaw: 0 });
    g.t -= dt;
    const lp = leader.pos;
    const toLeader = Math.atan2(lp.x - this.pos.x, lp.z - this.pos.z);
    const speaking = this.game.ui.speaking?.name === this.char.name && this.game.ui.subT > 0;
    if (g.t <= 0) {
      g.t = 2.2 + Math.random() * 4;
      g.leader = Math.random() < 0.4;
      if (!g.leader) {
        // setor de cada um: de um lado ao outro, pelas costas de quem lidera
        const back = leader.yaw;
        for (let k = 0; k < 5; k++) {
          g.yaw = back + (n > 1 ? (i / (n - 1) - 0.5) * 2.4 : 0) + (Math.random() - 0.5) * (1 + k * 0.7);
          if (!level.collision.segmentBlocked(this.pos.x, this.pos.z, this.pos.x + Math.sin(g.yaw) * 2.5, this.pos.z + Math.cos(g.yaw) * 2.5)) break;
        }
      }
    }
    const yaw = g.leader || speaking ? toLeader : g.yaw;
    const diff = wrap(yaw - this.yaw);
    // a cabeça vira primeiro; o corpo só acompanha quando passa de ~40°
    if (Math.abs(diff) > 0.7) g.turn = true;
    if (Math.abs(diff) < 0.15) g.turn = false;
    if (g.turn) this.yaw += diff * Math.min(1, dt * 2.6);
    if (g.leader || speaking) return _g.set(lp.x, 1.55, lp.z);
    return _g.set(this.pos.x + Math.sin(yaw) * 5, 1.45, this.pos.z + Math.cos(yaw) * 5);
  }

  /** Você vindo para cima dele: dá passagem para o lado mais livre. */
  _stepAside(dt, level, leader) {
    const v = leader.vel;
    this.asideT = Math.max(0, (this.asideT || 0) - dt);
    const sp = v ? Math.hypot(v.x, v.z) : 0;
    const dx = this.pos.x - leader.pos.x;
    const dz = this.pos.z - leader.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    if (this.asideT <= 0 && sp > 0.8 && d < 1.15 && (dx * v.x + dz * v.z) / (d * sp) > 0.6) {
      const side = dx * v.z - dz * v.x > 0 ? 1 : -1;
      for (const s of [side, -side]) {
        const x = this.pos.x + (v.z / sp) * s * 0.9;
        const z = this.pos.z - (v.x / sp) * s * 0.9;
        if (level.collision.overlaps(x, z, 0.3, this.colMode)) continue;
        this.aside = { x, z };
        this.asideT = 0.55;
        break;
      }
    }
    if (this.asideT <= 0 || !this.aside) return false;
    return this._move(this.aside.x, this.aside.z, 2.3, dt, level);
  }

  // ---------------------------------------------------------------------------
  // Caído
  // ---------------------------------------------------------------------------
  get downed() {
    return this.downT > 0;
  }

  /** Vida acabou. true = caiu (dá para salvar); false = foi levado. */
  _goDown() {
    const g = this.game;
    const now = g.time();
    if (now - (this.savedAt ?? -999) < AGAIN) return false;
    this.calm();
    this.downT = DOWN_TIME;
    this.hp = 1;
    g.ui.subtitle?.(this.char.name, pick(WATCH.down), this.char.color, 3);
    g.toast(`${this.char.name} caiu! Chegue perto e ${touchUI ? 'toque em Interagir' : 'aperte E'} para ajudar (${DOWN_TIME} s).`, 5);
    g.party.renderHUD();
    return true;
  }

  /** E perto de quem caiu. */
  _help() {
    const g = this.game;
    const id = HELP.find((k) => g.inventory.has(k));
    if (id) g.inventory.remove(id);
    else if (g.player.energy > 0.3) g.player.energy -= 0.25;
    else {
      g.audio.deny();
      return g.toast('Você está sem forças e sem nada para dar. Procure água de amêndoas ou comida.', 3);
    }
    this.downT = 0;
    this.savedAt = g.time();
    this.hp = 45;
    this.getUp = 0.9;
    g.factions.addAffinity(this.char.id, 12);
    g.audio.drink?.();
    g.toast(id ? `Você dá ${ITEMS[id].name} para ${this.char.name} e ajuda a levantar.` : `Você levanta ${this.char.name} no braço. Isso cansou.`, 3);
    g.ui.subtitle?.(this.char.name, pick(WATCH.saved), this.char.color, 2.5);
    g.party.renderHUD();
  }
}

/** Alguém do grupo fala, com intervalo mínimo entre avisos. */
export function say(party, m, text, gap = 0) {
  const now = party.game.time();
  if (now < (party.quietUntil ?? 0) || party.game.ui.subT > 0) return false;
  party.quietUntil = now + 4 + gap;
  party.game.ui.subtitle(m.char.name, text, m.char.color, 2.4);
  return true;
}

/** Põe na fila as falas de quem está junto. by = { id do amigo: fala }. */
function queue(party, by, n, wait) {
  const who = party.members.filter((m) => by[m.char.id]).sort(() => Math.random() - 0.5).slice(0, n);
  if (who.length) party.remarks = { at: party.game.time() + wait, list: who.map((m) => [m, by[m.char.id]]) };
}

/** Um evento longo começou (game/events.js): às vezes alguém reage. */
export function react(party, id) {
  if (REACT[id] && Math.random() < 0.8) queue(party, REACT[id], 1, 1.6 + Math.random() * 1.6);
}

/** Primeira vez no nível: o grupo comenta. Depois solta o que estiver na fila. */
function remarks(party, level, now) {
  const g = party.game;
  if (party.hereLevel !== level) {
    party.hereLevel = level;
    party.remarks = null;
    const said = (g.flags.placeSaid ||= {});
    if (ARRIVE[level.id] && !said[level.id]) {
      said[level.id] = 1;
      queue(party, ARRIVE[level.id], 2 + Math.floor(Math.random() * 2), 6 + Math.random() * 4);
    }
  }
  const r = party.remarks;
  if (!r || now < r.at) return;
  if (now > r.at + 30 || !r.list.length) return void (party.remarks = null); // passou da hora
  if (level.entities.some((e) => e.active && e.state === 'chase')) return;
  const [m, text] = r.list[0];
  const ok = m.visible && !m.downed && party.members.includes(m) && Math.hypot(m.pos.x - g.player.pos.x, m.pos.z - g.player.pos.z) < 14;
  if (!ok) return void r.list.shift();
  if (!say(party, m, text, -1.5)) return;
  r.list.shift();
  r.at = now;
}

/** O grupo de olho em volta (~3×/s). */
export function watch(party, dt, level) {
  party.watchT = (party.watchT || 0) - dt;
  if (party.watchT > 0) return;
  party.watchT = 0.33;
  const g = party.game;
  const p = g.player;
  const now = g.time();
  const col = level.collision;
  const see = (m, x, z, r) => Math.hypot(m.pos.x - x, m.pos.z - z) < r && !col.segmentBlocked(m.pos.x, m.pos.z, x, z);
  const crew = party.members.filter((m) => m.visible && !(m.drop > 0) && !m.downed);
  g.camera.getWorldDirection(_v);
  const youSee = (x, z) => {
    const dx = x - p.pos.x;
    const dz = z - p.pos.z;
    return (dx * _v.x + dz * _v.z) / (Math.hypot(dx, dz) || 1) > 0.6 && !col.segmentBlocked(p.pos.x, p.pos.z, x, z);
  };

  party.hush = false; // entidade distraída por perto: o grupo agacha sozinho
  for (const e of level.entities) {
    if (!e.active || e.frozen || e.harmless || e.o.aquatic) continue;
    const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z);
    if (e.state !== 'chase' && e.state !== 'hunt' && d < 13) party.hush = true;
    if (d > 18 || now - (e._calledAt ?? -99) < 25 || p.hidden) continue;
    if (youSee(e.pos.x, e.pos.z)) {
      e._calledAt = now - 15; // você já viu: não precisa avisar tão cedo
      continue;
    }
    const m = crew.find((c) => !c.hideSpot && see(c, e.pos.x, e.pos.z, 15));
    if (!m) continue;
    const where = bearing(g, e.pos);
    const text = fill(e.state === 'chase' ? WATCH.chase : pick(WATCH.see), where);
    if (say(party, m, text)) e._calledAt = now;
  }
  if (p.hidden) return;
  if (!party.hush) remarks(party, level, now);

  // item que você não viu
  if (!party.hush && now > (party.itemAt ?? 20)) {
    for (const pk of level.pickups) {
      if (!pk.alive || pk.called || !ITEMS[pk.item]) continue;
      const x = pk.position.x;
      const z = pk.position.z;
      const m = crew.find((c) => c.mode === 'follow' && see(c, x, z, 4.5));
      if (!m || youSee(x, z)) continue;
      pk.called = true;
      const it = ITEMS[pk.item];
      if (say(party, m, `${pick(WATCH.item)} (${it.name})`)) party.itemAt = now + 40;
      break;
    }
  }
  // perdido de você
  for (const m of crew) {
    const far = m.mode === 'follow' && !m.fear?.mode && Math.hypot(m.pos.x - p.pos.x, m.pos.z - p.pos.z) > 13 && col.segmentBlocked(m.pos.x, m.pos.z, p.pos.x, p.pos.z);
    m.lostT = far ? (m.lostT || 0) + 0.33 : 0;
    if (m.lostT > 3 && now > (party.lostAt ?? 0) && say(party, m, pick(WATCH.lost))) party.lostAt = now + 30;
  }
}
