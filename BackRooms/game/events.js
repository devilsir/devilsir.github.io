// =============================================================================
// game/events.js — Diretor de eventos dinâmicos para sustentar a tensão:
// luzes apagando em cadeia, portas batendo ao longe, passos fantasmas, batidas
// na parede, sussurros, ecos na água, quedas de energia e alucinações.
// Cada bioma lista os eventos possíveis em BIOMES[id].events.
// =============================================================================
import * as THREE from 'three';
import { Scares } from './scares.js';
import { liaShrugs } from './party/talents.js';
import { HAPPEN } from './happenings.js';
import { react } from './party/aware.js';

const _v = new THREE.Vector3();

/** Sustos extras com sons gravados (somados aos eventos de BIOMES[id].events). */
const EXTRA_EVENTS = {
  // 'jumpscare' = susto grande (game/scares.js); respeita o orçamento de medo
  lobby: ['distantScream', 'metalBang', 'jumpscare', 'jumpscare'],
  warehouse: ['metalBang', 'metalBang', 'distantScream', 'jumpscare'],
  pipes: ['metalBang', 'distantScream', 'crying', 'jumpscare'],
  substation: ['metalBang', 'jumpscare'],
  office: ['crying', 'distantScream', 'jumpscare'],
  hotel: ['crying', 'distantScream', 'laugh', 'jumpscare'],
  suburbs: ['distantScream', 'crying', 'jumpscare'],
  fun: ['laugh', 'laugh', 'distantScream', 'jumpscare'],
  archives: ['crying', 'whisper', 'jumpscare'],
  lightsout: ['jumpscare', 'jumpscare', 'crying'],
  caves: ['metalBang', 'jumpscare'],
  wheat: ['jumpscare'],
  city: ['distantScream', 'crying'],
  mall: ['jumpscare', 'laugh', 'metalBang'],
  courtyard: ['crying'],
};

export class EventDirector {
  constructor(game) {
    this.game = game;
    this.timer = 15;
    this.phantom = null;
    this.outageEnd = 0;
    this.scares = new Scares(game);
    this.live = []; // eventos em andamento (game/happenings.js)
  }

  reset() {
    this.timer = 12 + Math.random() * 10;
    this._removePhantom();
    this.stopAll();
    this.scares?.reset();
    this.outageEnd = 0;
  }

  /** Começa um evento de happenings.js. true = coube agora. */
  start(id, level) {
    if (this.live.some((h) => h.id === id)) return false;
    const h = HAPPEN[id]?.(this.game, level);
    if (!h) return false;
    this.live.push(Object.assign(h, { id, level }));
    react(this.game.party, id); // os amigos comentam
    return true;
  }

  stopAll() {
    for (const h of this.live || []) h.end?.();
    this.live = [];
  }

  /** Posição a `dist` metros do jogador numa direção (relativa ao olhar). */
  _around(dist, behind = false) {
    const p = this.game.player.pos;
    const cam = this.game.camera.getWorldDirection(_v);
    let a = Math.atan2(cam.x, cam.z) + (behind ? Math.PI : 0) + (Math.random() - 0.5) * 1.6;
    return { x: p.x + Math.sin(a) * dist, y: 1.4, z: p.z + Math.cos(a) * dist };
  }

  update(dt, level) {
    const g = this.game;
    if (this.outageEnd > 0) {
      this.outageEnd -= dt;
      if (this.outageEnd <= 0) {
        g.audio.powerUp();
        g.audio.fluorescentIgnite();
      }
    }
    this._updatePhantom(dt, level);
    this.scares.update(dt, level);
    for (let i = this.live.length - 1; i >= 0; i--) {
      const h = this.live[i];
      h.t -= dt;
      h.update?.(dt);
      if (h.t > 0) continue;
      this.live.splice(this.live.indexOf(h), 1);
      h.end?.();
    }
    const events = [...level.biome.events, ...(EXTRA_EVENTS[level.id] || [])];
    if (!events.length) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 14 + Math.random() * 22;
    const ev = events[Math.floor(Math.random() * events.length)];
    g.party.shield(() => this.fire(ev, level)); // com a Lia por perto, barulho não assusta
    if (['phantomSteps', 'knock', 'distantScream', 'laugh', 'metalBang', 'crying'].includes(ev)) liaShrugs(g);
  }

  fire(ev, level) {
    const g = this.game;
    const p = g.player;
    switch (ev) {
      case 'chainFlicker':
        level.chainFlicker(p.pos, Math.random() < 0.5 ? 1 : -1);
        g.audio.crackle({ x: p.pos.x, y: 2.8, z: p.pos.z }, 0.6);
        break;
      case 'phantomSteps':
        g.audio.phantomSteps(this._around(6 + Math.random() * 3, true), level.biome.footsteps);
        p.sanity = Math.max(0, p.sanity - 0.02);
        break;
      case 'knock':
        g.audio.knock(this._around(4 + Math.random() * 4));
        break;
      case 'doorSlam':
        g.audio.doorSlam(this._around(15 + Math.random() * 10));
        g.shake = 0.3;
        break;
      case 'whisper':
        if (p.sanity < 0.75) {
          g.audio.whisper(1.2 - p.sanity);
          p.sanity = Math.max(0, p.sanity - 0.01);
        }
        break;
      case 'waterEcho':
        g.audio.splash(this._around(12 + Math.random() * 10));
        break;
      case 'powerOutage':
        level.blackout = 4 + Math.random() * 5;
        this.outageEnd = level.blackout;
        g.audio.powerDown();
        g.toast('A energia caiu.', 2);
        break;
      case 'hallucination':
        this._spawnPhantom(level);
        break;
      case 'distantScream':
        g.audio.scream?.(this._around(22 + Math.random() * 12), true);
        p.sanity = Math.max(0, p.sanity - 0.02);
        break;
      case 'laugh':
        g.audio.laugh?.(this._around(10 + Math.random() * 8, true));
        p.sanity = Math.max(0, p.sanity - 0.02);
        break;
      case 'jumpscare':
        if (!this.scares.trigger(level)) g.audio.distantClang?.(this._around(20), 0.45);
        break;
      case 'sorridente':
        this.game.smiler.spawn(level, true); // game/smiler.js
        break;
      case 'eco':
        this.game.echo.vanish();
        this.game.echo.spawn(level, true); // game/echo.js
        break;
      case 'rumble':
        g.audio.rumble?.(0.6);
        g.shake = 0.2;
        break;
      case 'metalBang':
        g.audio.metalBang?.(this._around(18 + Math.random() * 12));
        g.shake = 0.15;
        break;
      case 'crying':
        g.audio.cry?.(this._around(12 + Math.random() * 8));
        break;
      default:
        this.start(ev, level); // eventos longos (game/happenings.js)
        break;
    }
  }

  // ---- Alucinação: silhueta parada no fim do corredor que some ao ser encarada
  _spawnPhantom(level) {
    if (this.phantom) return;
    const g = this.game;
    const p = g.player.pos;
    const dir = g.camera.getWorldDirection(_v).setY(0).normalize();
    let dist = 14;
    while (dist > 6 && level.collision.segmentBlocked(p.x, p.z, p.x + dir.x * dist, p.z + dir.z * dist)) dist -= 2;
    if (dist <= 6) return;
    const mat = new THREE.MeshBasicMaterial({ color: 0x050303, transparent: true, opacity: 0.9 });
    const fig = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.6, 4, 8), mat);
    body.position.y = 1.2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat);
    head.position.y = 2.25;
    fig.add(body, head);
    fig.position.set(p.x + dir.x * dist, 0, p.z + dir.z * dist);
    level.group.add(fig);
    this.phantom = { fig, mat, level, life: 7, seen: 0 };
    g.audio.whisper(0.8);
  }

  _updatePhantom(dt, level) {
    const ph = this.phantom;
    if (!ph) return;
    if (ph.level !== level) return this._removePhantom();
    const g = this.game;
    ph.life -= dt;
    const to = _v.set(ph.fig.position.x - g.camera.position.x, 1.5 - g.camera.position.y, ph.fig.position.z - g.camera.position.z);
    const d = to.length();
    const looking = to.normalize().dot(g.camera.getWorldDirection(new THREE.Vector3())) > 0.95;
    if (looking) ph.seen += dt;
    ph.mat.opacity = Math.min(0.9, ph.life) * (1 - Math.min(1, ph.seen * 2.5));
    if (ph.seen > 0.4 || d < 6 || ph.life <= 0) {
      if (ph.seen > 0.4) {
        g.player.sanity = Math.max(0, g.player.sanity - 0.05);
        g.audio.staticBurst();
        g.audio.sting?.(0.4);
        g.postfx.uniforms.uGlitch.value = 0.5;
      }
      this._removePhantom();
    }
  }

  _removePhantom() {
    const ph = this.phantom;
    if (!ph) return;
    ph.level.group.remove(ph.fig);
    ph.fig.traverse((o) => o.geometry?.dispose());
    ph.mat.dispose();
    this.phantom = null;
  }
}
