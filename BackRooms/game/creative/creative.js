// =============================================================================
// game/creative/creative.js — Modo criativo / depuração.
// - Liga pelo menu ("Modo criativo") ou pelo comando `criativo`.
// - Console: tecla ' (aspas, Backquote) ou F1. Setas ↑/↓ = histórico,
//   Tab = completa comando/argumentos estilo Minecraft (game/creative/complete.js).
//   Lista de comandos em game/creative/commands.js.
// - Bandeiras lidas pelo resto do jogo:
//     god (não morre, status cheios), noclip (atravessa paredes), speed (×),
//     freezeAI (entidades e NPCs param), invisible (ninguém te nota),
//     freeShopping (compras de graça), timeScale (velocidade do tempo),
//     showBoxes (desenha a colisão), showFps.
// =============================================================================
import * as THREE from 'three';
import { COMMANDS, ALIASES } from './commands.js';
import { Completer } from './complete.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export class CreativeMode {
  constructor(game) {
    this.game = game;
    this.el = document.getElementById('console');
    this.logEl = this.el.querySelector('.con-log');
    this.input = this.el.querySelector('input');
    this.fpsEl = document.getElementById('fps');
    this.history = [];
    this.hIndex = -1;
    this.open = false;
    this.input.addEventListener('keydown', (e) => this._onKey(e));
    this.completer = new Completer(this, this.el.querySelector('.con-suggest'));
    this.input.addEventListener('input', () => this.completer.refresh());
    this.reset(false);
  }

  reset(active) {
    this.active = !!active;
    this.god = this.active;
    this.noclip = false;
    this.speed = 1;
    this.freezeAI = false;
    this.invisible = false;
    this.freeShopping = this.active;
    this.timeScale = 1;
    this.showFps = false;
    this.setBoxes(false);
    document.body.classList.toggle('creative', this.active);
  }

  /** Liga o modo criativo no meio de uma partida (marca o save). */
  enable(on = true) {
    this.active = on;
    this.god = on;
    this.freeShopping = on;
    document.body.classList.toggle('creative', on);
  }

  // ---------------------------------------------------------------------------
  // Console
  // ---------------------------------------------------------------------------
  toggleConsole() {
    if (this.open) return this.closeConsole();
    const g = this.game;
    if (!['playing', 'paused'].includes(g.state)) return;
    this.open = true;
    this.el.classList.add('show');
    if (document.pointerLockElement) document.exitPointerLock();
    g.setState('console');
    if (!this.logEl.childElementCount) this.print('Console do modo criativo. Digite <b>ajuda</b> para ver os comandos.', 'sys', true);
    if (!this.active) this.print('Atenção: usar comandos marca esta partida como criativa.', 'warn');
    setTimeout(() => (this.input.focus(), this.completer.refresh()), 0);
  }

  closeConsole() {
    if (!this.open) return;
    this.open = false;
    this.el.classList.remove('show');
    this.input.blur();
    const g = this.game;
    if (g.state === 'console') {
      g.setState('playing');
      g.requestLock();
    }
  }

  print(msg, cls = '', html = false) {
    const d = document.createElement('div');
    d.className = `con-line ${cls}`;
    if (html) d.innerHTML = msg;
    else d.textContent = msg;
    this.logEl.appendChild(d);
    while (this.logEl.childElementCount > 200) this.logEl.firstChild.remove();
    this.logEl.scrollTop = this.logEl.scrollHeight;
  }

  _onKey(e) {
    e.stopPropagation();
    if (e.code === 'Escape' || e.code === 'Backquote' || e.code === 'F1') {
      e.preventDefault();
      return this.closeConsole();
    }
    if (e.code === 'Enter') {
      const line = this.input.value.trim();
      this.input.value = '';
      this.completer.refresh();
      if (line) this.run(line);
      return;
    }
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      e.preventDefault();
      if (!this.history.length) return;
      this.hIndex = Math.max(-1, Math.min(this.history.length - 1, this.hIndex + (e.code === 'ArrowUp' ? 1 : -1)));
      this.input.value = this.hIndex < 0 ? '' : this.history[this.hIndex];
      this.completer.refresh();
      return;
    }
    if (e.code === 'Tab') {
      e.preventDefault();
      this.completer.tab(e.shiftKey ? -1 : 1);
    }
  }

  /** Executa uma linha de comando. */
  run(line) {
    this.history.unshift(line);
    this.history.length = Math.min(this.history.length, 50);
    this.hIndex = -1;
    this.print(`> ${line}`, 'cmd');
    const [raw, ...args] = line.split(/\s+/);
    const name = ALIASES[raw.toLowerCase()] || raw.toLowerCase();
    const cmd = COMMANDS[name];
    if (!cmd) return this.print(`Comando desconhecido: ${raw}. Digite ajuda.`, 'err');
    if (!this.active && !cmd.safe) {
      this.active = true;
      document.body.classList.add('creative');
    }
    try {
      const out = cmd.run(this.game, args, this);
      if (out) this.print(out, out.startsWith('<') ? '' : 'ok', out.startsWith('<'));
    } catch (err) {
      console.error(err);
      this.print(`Erro: ${err.message}`, 'err');
    }
  }

  // ---------------------------------------------------------------------------
  // Depuração visual
  // ---------------------------------------------------------------------------
  setBoxes(on) {
    this.showBoxes = on;
    if (this.boxes) {
      this.boxes.parent?.remove(this.boxes);
      this.boxes.geometry.dispose();
      this.boxes.material.dispose();
      this.boxes = null;
    }
    const level = this.game.world?.current;
    if (!on || !level) return;
    const pos = [];
    const seg = (a, b) => pos.push(...a, ...b);
    for (const b of level.collision.boxes) {
      if (!b || b.disabled) continue;
      const y0 = 0.02;
      const y1 = b.maxY ?? 2.4;
      const c = [
        [b.minX, b.minZ],
        [b.maxX, b.minZ],
        [b.maxX, b.maxZ],
        [b.minX, b.maxZ],
      ];
      for (let i = 0; i < 4; i++) {
        const [x0, z0] = c[i];
        const [x1, z1] = c[(i + 1) % 4];
        seg([x0, y0, z0], [x1, y0, z1]);
        seg([x0, y1, z0], [x1, y1, z1]);
        seg([x0, y0, z0], [x0, y1, z0]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.boxes = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x00ff88, depthTest: false, transparent: true, opacity: 0.6 }));
    this.boxes.renderOrder = 999;
    level.group.add(this.boxes);
  }

  /** A cada frame (mesmo pausado). */
  update(dt) {
    const g = this.game;
    if (this.god && g.state === 'playing') {
      const p = g.player;
      p.sanity = 1;
      p.energy = 1;
      p.battery = Math.max(p.battery, 0.99);
    }
    if (this.showFps && this.fpsEl) {
      this._fpsT = (this._fpsT || 0) + dt;
      this._fpsN = (this._fpsN || 0) + 1;
      if (this._fpsT > 0.5) {
        const lvl = g.world.current;
        const p = g.player.pos;
        this.fpsEl.textContent = `${Math.round(this._fpsN / this._fpsT)} fps · ${g.renderer.info.render.calls} draws · ${lvl?.id} · x ${p.x.toFixed(1)} z ${p.z.toFixed(1)}`;
        this._fpsT = 0;
        this._fpsN = 0;
      }
    }
  }

  onLevelLoad() {
    if (this.showBoxes) this.setBoxes(true);
  }

  serialize() {
    return { active: this.active };
  }
  restore(d) {
    this.reset(!!d?.active);
  }
}

export { esc };
