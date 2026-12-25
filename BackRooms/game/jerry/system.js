// =============================================================================
// game/jerry/system.js — JerrySystem (game.jerry): o estado do Jerry na partida.
//   tamed      domado (sementes/Água de Amêndoas): não converte ninguém, os
//              Seguidores te tratam como irmão, pode te seguir entre níveis.
//   following  domado e voando com você (aparece junto em cada nível novo).
//   spawn()    cria o Jerry num nível (Sala do Jerry = poleiro; no-clip = rondando).
//   onLevelLoad() traz o Jerry que te segue; às vezes ele aparece de no-clip.
//   convertNPC/convertCompanion/convertPlayer: o toque de Jerry (irreversível).
//   capture(npc): um Seguidor te agarrou e te arrasta até Jerry — com sementes
//              (ou Água de Amêndoas) você o doma a tempo; sem nada, é o fim.
// =============================================================================
import { cellCenter } from '../../engine/maze.js';
import { FACTIONS } from '../factions/data.js';
import { happening } from '../factions/behavior.js';
import { spawnPersonNPC, removeNPC, releaseCompanion } from '../party/recruit.js';
import { npcKey } from '../factions/friendship.js';
import { Jerry } from './jerry.js';
import { JERRY, LINES, FOLLOWER, COMPANION_CONVERT } from './data.js';
import { speak, followerVoice } from './voice.js';
import { JerryControl } from './control.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class JerrySystem {
  constructor(game) {
    this.game = game;
    this.control = new JerryControl(this);
    this.reset();
  }

  reset() {
    this.control.stop();
    this.tamed = false;
    this.following = false;
    this.met = false;
    this.blessed = false; // pediu aos Seguidores que te deixem em paz
    this.converted = 0;
    this.petT = -999;
  }

  /** O Jerry do nível atual (ou null). */
  get current() {
    return this.game.world.current?.jerry || null;
  }

  /** Cria o Jerry no nível (substitui um que já exista). */
  spawn(level, x, z, { yaw = 0, perch = true, group = null } = {}) {
    if (level.jerry) this.despawn(level);
    const j = new Jerry(this.game, level, { x, z, yaw, perch });
    (group || level.group).add(j.group);
    level.jerry = j;
    level.interactables.push(j.interactable);
    return j;
  }

  despawn(level) {
    const j = level.jerry;
    if (!j) return;
    if (this.control.jerry === j) this.control.stop();
    const i = level.interactables.indexOf(j.interactable);
    if (i >= 0) level.interactables.splice(i, 1);
    j.dispose();
    level.jerry = null;
  }

  /** Depois de carregar um nível (o jogador já está no lugar). */
  onLevelLoad(level) {
    const g = this.game;
    if (this.following && this.tamed) {
      if (level.jerry?.home) {
        // a Sala do Jerry: ele volta a seguir você, o poleiro fica vazio
        this.despawn(level);
      }
      const p = g.player.pos;
      const j = this.spawn(level, p.x, p.z, { perch: false });
      j.pos.set(p.x, 2.1, p.z);
      j.state = 'follow';
      return;
    }
    if (level.jerry || level.safe || JERRY.homes.includes(level.id) || level.id === 'emergency') return;
    if (Math.random() >= JERRY.noclipVisit) return;
    // aparição de no-clip: longe de você, com 1–2 Seguidores
    const spot = this._farSpot(level, 18);
    if (!spot) return;
    this.spawn(level, spot.x, spot.z, { perch: false }).pos.y = 1.9;
    const n = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      const F = FACTIONS.jerry;
      spawnPersonNPC(g, level, { faction: 'jerry', name: pick(F.names), x: spot.x + (Math.random() - 0.5) * 1.5, z: spot.z + (Math.random() - 0.5) * 1.5, role: 'patrol' });
    }
  }

  _farSpot(level, minD) {
    const { maze, collision } = level;
    const p = this.game.player.pos;
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(Math.random() * maze.W);
      const y = Math.floor(Math.random() * maze.H);
      if (maze.solid?.[y * maze.W + x]) continue;
      const c = cellCenter(maze, x, y);
      if (collision.overlaps(c.x, c.z, 0.5)) continue;
      if (Math.hypot(c.x - p.x, c.z - p.z) < minD) continue;
      return c;
    }
    return null;
  }

  update(dt, level) {
    level.jerry?.update(dt, level);
  }

  // ---------------------------------------------------------------------------
  // Domar
  // ---------------------------------------------------------------------------
  tame(how = 'sementes') {
    const g = this.game;
    const first = !this.tamed;
    this.tamed = true;
    this.met = true;
    g.factions.rep.jerry = Math.max(g.factions.rep.jerry ?? 0, 35);
    for (const n of g.world.current?.npcs || []) {
      if (n.faction === 'jerry' && n.ai) {
        n.ai.aggroPlayer = 0;
        n.ai.mode = 'idle';
      }
    }
    const j = this.current;
    if (j && j.state !== 'perch') j.returnHome();
    if (first) {
      g.flags.journalTips?.add(`Jerry foi domado com ${how}. Ele não converte mais ninguém e os Seguidores te tratam como irmão.`);
      g.toast(`Jerry foi DOMADO (${how}). Ele agora te considera um amigo — e os Seguidores também.`, 5);
      g.player.sanity = Math.min(1, g.player.sanity + 0.1);
    }
  }

  // ---------------------------------------------------------------------------
  // Conversões (o toque de Jerry)
  // ---------------------------------------------------------------------------
  convertNPC(level, npc) {
    const g = this.game;
    if (npc.dead || npc.faction === 'jerry') return null;
    const old = npc.faction;
    happening(level, 'conversion', npc.pos, { faction: 'jerry' });
    if (FACTIONS[old] && !FACTIONS[old].neutral) g.factions.casualty(level.id, old, 'jerry');
    const nn = spawnPersonNPC(g, level, { faction: 'jerry', name: npc.name, avatar: npc.model.avatar, x: npc.pos.x, z: npc.pos.z, yaw: npc.yaw, key: npcKey(npc), role: 'ritual' });
    const j = level.jerry;
    if (j?.home) nn.home = { x: j.home.x, z: j.home.z, r: 2.5 };
    removeNPC(level, npc);
    g.factions.fates[nn.key] = 'jerry';
    this.converted++;
    const near = g.player.pos.distanceTo(nn.pos) < 22;
    if (near) {
      const line = pick(LINES.convert);
      const dur = speak(g, followerVoice(nn.name), line, nn.pos);
      g.ui.subtitle?.(nn.name, line, JERRY.color, Math.max(3.5, dur + 0.4), { voiced: true });
      g.toast(`${nn.name}${FACTIONS[old] && !FACTIONS[old].neutral ? ` (${FACTIONS[old].name})` : ''} tocou em Jerry. Agora é um Seguidor.`, 4);
      g.player.sanity = Math.max(0, g.player.sanity - 0.04);
    }
    return nn;
  }

  convertCompanion(comp) {
    const g = this.game;
    const level = g.world.current;
    if (!g.party.members.includes(comp)) return;
    happening(level, 'conversion', comp.pos, { faction: 'jerry' });
    const nn = releaseCompanion(g, comp, 'jerry', 'ritual');
    const j = level.jerry;
    if (nn && j?.home) nn.home = { x: j.home.x, z: j.home.z, r: 2.5 };
    this.converted++;
    const dur = speak(g, comp.char.id, COMPANION_CONVERT, comp.pos);
    g.ui.subtitle?.(comp.char.name, COMPANION_CONVERT, JERRY.color, Math.max(4, dur + 0.4), { voiced: true });
    g.toast(`${comp.char.name} tocou em Jerry e virou Seguidor. Não há volta.`, 6);
    g.player.sanity = Math.max(0, g.player.sanity - 0.2);
    g.audio.sting?.(0.5);
    g.postfx.uniforms.uGlitch.value = Math.max(g.postfx.uniforms.uGlitch.value, 0.45);
  }

  /** Você foi tocado: lavagem cerebral (o loop chama startDeath('jerry')). */
  convertPlayer(why = '') {
    const g = this.game;
    if (this.tamed) return;
    if (g.creative?.god) {
      g.toast('(modo deus) Jerry encosta em você… e nada acontece. Ele parece ofendido.', 3);
      return;
    }
    this.deathWhy = why;
    g.audio.jerrySquawk?.(g.player.pos);
    g.player.jerryConverted = true;
  }

  /** Um Seguidor te agarrou (game/factions/behavior.js). */
  capture(npc) {
    const g = this.game;
    const now = g.time?.() ?? 0;
    if (now - (this._capAt ?? -99) < 4) return;
    this._capAt = now;
    if (this.tamed) {
      const dur = speak(g, followerVoice(npc.name), FOLLOWER.pardon, npc.pos);
      g.ui.subtitle?.(npc.name, FOLLOWER.pardon, JERRY.color, Math.max(3, dur + 0.4), { voiced: true });
      g.factions.rep.jerry = Math.max(g.factions.rep.jerry ?? 0, 30);
      if (npc.ai) npc.ai.aggroPlayer = 0;
      return;
    }
    g.postfx.uniforms.uFade.value = 1;
    g.audio.grunt?.(g.player.pos);
    const offer = g.inventory.has('sunflower_seeds') ? 'sunflower_seeds' : g.inventory.has('almond_water') ? 'almond_water' : null;
    if (offer) {
      g.inventory.remove(offer);
      const how = offer === 'sunflower_seeds' ? 'sementes de girassol' : 'Água de Amêndoas';
      g.toast(`${npc.name} te agarra e te arrasta até Jerry. Antes que as penas encostem em você, você estende ${how}… Jerry aceita.`, 6);
      this.tame(how);
      // os Seguidores soltam você, confusos
      for (const n of g.world.current.npcs) if (n.faction === 'jerry' && n.ai) n.ai.aggroPlayer = 0;
      return;
    }
    g.toast(`${npc.name} te agarra. Mais mãos. Te arrastam por corredores azuis até um poleiro…`, 4);
    this.convertPlayer('Os Seguidores te levaram até Jerry.');
  }

  serialize() {
    return { tamed: this.tamed, following: this.following, met: this.met, blessed: this.blessed, converted: this.converted };
  }
  restore(d) {
    this.reset();
    if (d) Object.assign(this, { tamed: !!d.tamed, following: !!d.following, met: !!d.met, blessed: !!d.blessed, converted: d.converted || 0 });
  }
}
