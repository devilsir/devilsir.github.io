// =============================================================================
// game/building/power.js — Rede elétrica das bases + interações dos móveis.
//   Rede = peças de energia em células vizinhas (cima/baixo/esq./dir.) — os
//   cabos ligam peças distantes. Cada rede soma a carga das suas baterias
//   (sem bateria, guarda só um pouquinho no "capacitor" do gerador).
//   Geradores (E): manivela +6, bicicleta +14 (cansa e faz barulho).
//   Consumidores: lâmpada (acende com carga), rádio (E liga/desliga).
//   Cama (E): dormir — recupera sanidade/energia (arriscado fora de abrigos).
// Mixin: métodos copiados para o protótipo de BuildSystem (ver system.js).
// =============================================================================
import * as THREE from 'three';
import { extraMats } from './models-extra.js';

const CAP_NO_BATTERY = 12;

export class BuildPower {
  /** Interação própria de cada peça nova (chamado em _spawn). */
  _extraSpawn(piece) {
    const def = piece.def;
    const rec = piece.rec;
    const c = piece.center;
    const add = (label, action, radius = 2) => {
      piece.interactable = { position: new THREE.Vector3(c.x, def.id === 'lamp' ? 2.2 : 0.7, c.z), radius, facing: 0.4, label, action };
      this.level.interactables.push(piece.interactable);
    };
    const g = this.game;
    if (def.id === 'battery') rec.charge ??= 0;
    if (def.id === 'lamp') rec.on ??= true;
    if (def.id === 'radio') rec.on ??= false;
    switch (def.id) {
      case 'bed':
        add(() => 'Dormir na cama', () => {
          if (g.ui?.isOpen) return;
          if (this._dangerNear()) return g.toast('Não dá para dormir com algo te caçando por perto.', 3), g.audio.deny();
          g.rest(true);
        });
        break;
      case 'crank':
      case 'pedal':
        add(() => `${def.id === 'crank' ? 'Girar a manivela' : 'Pedalar'} (${this._netText(piece)})`, () => this._generate(piece));
        break;
      case 'battery':
        add(() => `Bateria: ${Math.round(rec.charge)}% · rede ${this._netText(piece)}`, () => g.toast(`Bateria com ${Math.round(rec.charge)}% de carga.`, 2));
        break;
      case 'radio':
        add(() => (rec.on ? 'Desligar o rádio' : 'Ligar o rádio') + (this._powered(piece) ? '' : ' (sem energia)'), () => {
          rec.on = !rec.on;
          g.audio.uiClick();
          if (rec.on && !this._powered(piece)) g.toast('O rádio precisa de energia: ligue-o a uma bateria carregada (cabos).', 3);
          piece.radioT = 0;
        });
        break;
      case 'lamp':
        add(() => (rec.on ? 'Desligar a lâmpada' : 'Ligar a lâmpada') + (this._powered(piece) ? '' : ' (sem energia)'), () => {
          rec.on = !rec.on;
          g.audio.playSample?.('switch', { pos: c, gain: 0.5 }) || g.audio.uiClick();
        }, 2.6);
        break;
      default:
        this._craftSpawn(piece); // fogueira, forja, bancada, gerador, holofote (crafting.js)
        break;
    }
  }

  _dangerNear() {
    const p = this.game.player.pos;
    return (this.level?.entities || []).some((e) => e.active && !e.dormant && e.pos.distanceTo(p) < 14);
  }

  // ---------------------------------------------------------------------------
  // Redes
  // ---------------------------------------------------------------------------
  _powerRebuild() {
    const cells = new Map();
    for (const p of this.live) {
      if (!p.def.power || p.dead) continue;
      const k = `${p.rec.gx}:${p.rec.gz}`;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(p);
    }
    const seen = new Set();
    this.nets = [];
    for (const [k0] of cells) {
      if (seen.has(k0)) continue;
      const net = { pieces: [], buffer: 0 };
      const stack = [k0];
      seen.add(k0);
      while (stack.length) {
        const k = stack.pop();
        for (const p of cells.get(k)) {
          net.pieces.push(p);
          p.net = net;
        }
        const [x, z] = k.split(':').map(Number);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = `${x + dx}:${z + dz}`;
          if (cells.has(n) && !seen.has(n)) {
            seen.add(n);
            stack.push(n);
          }
        }
      }
      net.batteries = net.pieces.filter((p) => p.def.power === 'store');
      net.users = net.pieces.filter((p) => p.def.power === 'use');
      this.nets.push(net);
    }
  }

  _charge(net) {
    if (!net) return 0;
    return net.batteries.length ? net.batteries.reduce((s, b) => s + b.rec.charge, 0) : net.buffer;
  }
  _capacity(net) {
    return net.batteries.length ? net.batteries.reduce((s, b) => s + b.def.cap, 0) : CAP_NO_BATTERY;
  }
  _powered(piece) {
    return this._charge(piece.net) > 0.01;
  }
  _netText(piece) {
    const net = piece.net;
    if (!net) return 'sem rede';
    const pct = Math.round((this._charge(net) / this._capacity(net)) * 100);
    return net.batteries.length ? `carga ${pct}%` : `sem bateria · ${pct}%`;
  }

  /** Adiciona carga (preenche a bateria mais vazia primeiro). */
  _addCharge(net, amount) {
    if (!net) return;
    if (!net.batteries.length) {
      net.buffer = Math.min(CAP_NO_BATTERY, net.buffer + amount);
      return;
    }
    let left = amount;
    for (let guard = 0; left > 0.001 && guard < 8; guard++) {
      const open = net.batteries.filter((b) => b.rec.charge < b.def.cap);
      if (!open.length) break;
      const share = left / open.length;
      for (const b of open) {
        const add = Math.min(share, b.def.cap - b.rec.charge);
        b.rec.charge += add;
        left -= add;
      }
    }
  }
  _drain(net, amount) {
    if (!net.batteries.length) {
      net.buffer = Math.max(0, net.buffer - amount);
      return;
    }
    const full = net.batteries.filter((b) => b.rec.charge > 0);
    for (const b of full) b.rec.charge = Math.max(0, b.rec.charge - amount / full.length);
  }

  /** E num gerador. */
  _generate(piece) {
    const g = this.game;
    const p = g.player;
    const pedal = piece.def.id === 'pedal';
    if (p.energy < 0.05) return g.toast('Você está exausto demais para isso.', 2), g.audio.deny();
    this._addCharge(piece.net, piece.def.gen);
    p.energy = Math.max(0, p.energy - (pedal ? 0.025 : 0.01));
    p.stamina = Math.max(0, p.stamina - (pedal ? 0.25 : 0.08));
    piece.spin = pedal ? 1.6 : 1.1;
    g.audio.slide?.(piece.center) || g.audio.uiClick();
    g.makeNoise(piece.center.x, piece.center.z, pedal ? 9 : 4);
    if (!g.flags.powerHint) {
      g.flags.powerHint = true;
      g.toast('Energia: geradores, baterias, lâmpadas e rádio funcionam quando estão na mesma rede (encostados ou ligados por cabos).', 7);
    }
  }

  /** A cada frame. */
  _powerUpdate(dt) {
    if (!this.nets) this._powerRebuild();
    const g = this.game;
    const E = extraMats();
    for (const net of this.nets) {
      let draw = 0;
      for (const u of net.users) if (u.rec.on) draw += u.def.draw;
      if (draw > 0) this._drain(net, draw * dt);
      const on = this._charge(net) > 0.01;
      const level = this._charge(net) / this._capacity(net);
      for (const p of net.pieces) {
        const pr = p.parts;
        if (p.def.id === 'lamp') {
          const lit = on && p.rec.on;
          const flick = lit && level < 0.08 && Math.random() < 0.15 ? 0.3 : 1;
          pr.light.intensity = lit ? 3.2 * flick : 0;
          pr.bulb.material = lit ? E.bulbOn : E.bulbOff;
        } else if (p.def.id === 'battery') {
          const n = Math.ceil((p.rec.charge / p.def.cap) * 4 - 0.01);
          pr.leds.forEach((l, i) => (l.material = i < n ? (n <= 1 ? E.ledLow : E.ledOn) : E.ledOff));
        } else if (p.def.id === 'radio') {
          const playing = on && p.rec.on;
          pr.dial.visible = playing;
          if (playing) {
            p.radioT = (p.radioT ?? 0) - dt;
            if (p.radioT <= 0) {
              p.radioT = 3.6;
              g.audio.radio?.(p.center, 3.6);
              if (Math.random() < 0.25) g.audio.playSample?.('voices', { pos: p.center, gain: 0.25, duration: 3 });
              g.makeNoise(p.center.x, p.center.z, 5);
            }
          }
        } else if (p.spin > 0) {
          p.spin -= dt;
          if (pr.arm) pr.arm.rotation.x += dt * 9;
          if (pr.wheel) pr.wheel.rotation.z -= dt * 14;
          if (pr.pedals) pr.pedals.rotation.z -= dt * 7;
        }
      }
    }
  }
}
