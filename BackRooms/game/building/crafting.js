// =============================================================================
// game/building/crafting.js — Interações e lógica das peças de ofício:
//   Fogueira  E: acender (isqueiro/fósforo) · pôr lenha (+90 s por Madeira).
//             Acesa: luz quente, aquece (+sanidade perto), queima entidades que
//             pisam nela. Conta como "luz" (fireLight) para a sanidade.
//   Forja     E: fundir 3 Sucata + 1 Madeira → 2 Barras de ferro (6 s, precisa
//             de chama para acender).
//   Bancada   E: receitas (game/gear/items.js → RECIPES) numa conversa.
//   Gerador   E: abastecer (1 Combustível = 2 min) / desligar. Ligado: +2,5 de
//             carga/s na rede, barulhento (entidades escutam).
//   Holofote  E: liga/desliga (precisa de energia; gasta bastante).
//   Estacas   entidade em cima leva dano e fica lenta — e vem quebrá-las.
//   Alarme    entidade passando perto chacoalha as latas: você ouve e é avisado.
// Mixin: métodos copiados para o protótipo de BuildSystem (ver system.js).
// =============================================================================
import * as THREE from 'three';
import { ITEMS } from '../items.js';
import { RECIPES } from '../gear/items.js';
import { createFire } from '../gear/fire.js';
import { craftMats } from './models-craft.js';

const WOOD_BURN = 90;
const GEN_FUEL = 120;
const SMELT = 6;

const need = (cost) => Object.entries(cost).map(([id, n]) => `${n} ${ITEMS[id].short || ITEMS[id].name}`).join(' + ');

export class BuildCraft {
  /** Chamado por _extraSpawn (power.js) para as peças deste arquivo. */
  _craftSpawn(piece) {
    const def = piece.def;
    const rec = piece.rec;
    const c = piece.center;
    const g = this.game;
    const add = (label, action, y = 0.7, radius = 2.1) => {
      piece.interactable = { position: new THREE.Vector3(c.x, y, c.z), radius, facing: 0.35, label, action };
      this.level.interactables.push(piece.interactable);
    };
    const fireAt = piece.parts.fireAt;
    if (fireAt) {
      piece.fire = createFire(g, def.id === 'forge' ? { size: 0.55, intensity: 1.8, distance: 5 } : { size: 1, intensity: 3, distance: 8 });
      piece.fire.group.position.copy(fireAt);
      piece.group.add(piece.fire.group);
      piece.onDestroy = () => {
        piece.fire.dispose();
        piece.loop?.stop(0.3);
      };
    }
    switch (def.id) {
      case 'campfire':
        rec.fuel ??= WOOD_BURN;
        rec.lit ??= false;
        add(() => this._campLabel(rec), () => this._campAction(piece), 0.5);
        break;
      case 'forge':
        add(() => (piece.smelt > 0 ? `Forja fundindo… ${Math.ceil(piece.smelt)} s` : `Fundir sucata (${need({ scrap: 3, wood: 1 })} → 2 Ferro)`), () => this._smelt(piece), 0.8);
        break;
      case 'workbench':
        add(() => 'Usar a bancada de trabalho', () => this._openBench(piece), 0.95);
        break;
      case 'generator':
        rec.fuel ??= 0;
        rec.on ??= false;
        piece.onDestroy = () => piece.loop?.stop(0.3);
        add(() => this._genLabel(piece), () => this._genAction(piece), 0.6);
        break;
      case 'floodlight':
        rec.on ??= true;
        add(() => (rec.on ? 'Desligar o holofote' : 'Ligar o holofote') + (this._powered(piece) ? '' : ' (sem energia)'), () => {
          rec.on = !rec.on;
          g.audio.playSample?.('switch', { pos: c, gain: 0.5 }) || g.audio.uiClick();
        }, 1.5, 2.4);
        break;
      default:
        break;
    }
  }

  // ---- fogueira -----------------------------------------------------------------
  _campLabel(rec) {
    const inv = this.game.inventory;
    if (rec.lit) return inv.has('wood') ? `Pôr lenha na fogueira (+${WOOD_BURN} s · ${Math.ceil(rec.fuel)} s restantes)` : `Apagar a fogueira (${Math.ceil(rec.fuel)} s de lenha)`;
    if (rec.fuel <= 0) return 'Pôr lenha na fogueira (1 Madeira)';
    return 'Acender a fogueira (isqueiro ou fósforo)';
  }

  _campAction(piece) {
    const g = this.game;
    const rec = piece.rec;
    const inv = g.inventory;
    if (rec.lit) {
      if (inv.has('wood')) {
        inv.remove('wood');
        rec.fuel = Math.min(WOOD_BURN * 4, rec.fuel + WOOD_BURN);
        g.audio.build(piece.center, false);
        return g.toast(`Lenha na fogueira: ${Math.ceil(rec.fuel)} s.`, 2);
      }
      rec.lit = false;
      piece.loop?.stop(0.5);
      piece.loop = null;
      g.audio.playSample?.('flame_ignite', { pos: piece.center, gain: 0.25, rate: 0.6 });
      return;
    }
    if (rec.fuel <= 0) {
      if (!inv.has('wood')) return g.toast('Precisa de 1 Madeira.', 2), g.audio.deny();
      inv.remove('wood');
      rec.fuel = WOOD_BURN;
      g.audio.build(piece.center, false);
      return g.toast('Lenha arrumada. Agora acenda (isqueiro ou fósforo).', 2.5);
    }
    if (!g.gear.ignite('a fogueira')) return;
    rec.lit = true;
    g.audio.playSample?.('flame_ignite', { pos: piece.center, gain: 0.8 });
    if (!g.flags.fireHint) {
      g.flags.fireHint = true;
      g.toast('Fogo: perto dele a sanidade se recupera devagar e entidades que pisarem nele se queimam.', 5);
    }
  }

  /** Luz percebida das fogueiras acesas perto de `p` (0..0.6) — survival.js. */
  fireLight(p) {
    let best = 0;
    for (const pc of this.live) {
      if (pc.def.id !== 'campfire' || !pc.rec.lit) continue;
      const d = Math.hypot(pc.center.x - p.x, pc.center.z - p.z);
      best = Math.max(best, Math.max(0, 1 - d / 7) * 0.6);
    }
    return best;
  }

  // ---- forja -------------------------------------------------------------------
  _smelt(piece) {
    const g = this.game;
    const inv = g.inventory;
    if (piece.smelt > 0) return g.toast('A forja ainda está trabalhando.', 1.5);
    const cost = { scrap: 3, wood: 1 };
    if (!this.free && !inv.hasAll(cost)) return g.toast(`Precisa de ${need(cost)}.`, 2.5), g.audio.deny();
    if (!g.gear.ignite('a forja')) return;
    if (!this.free) inv.removeAll(cost);
    piece.smelt = SMELT;
    g.audio.playSample?.('flame_ignite', { pos: piece.center, gain: 0.9, rate: 0.8 });
    piece.loop = g.audio.sampleLoop?.('flame_loop', { pos: piece.center, gain: 0.5, rate: 0.7 }) || null;
    piece.loop?.set(1, 0.3);
    g.makeNoise(piece.center.x, piece.center.z, 8);
  }

  // ---- bancada -----------------------------------------------------------------
  _openBench(piece) {
    const g = this.game;
    if (!piece.benchHead) {
      piece.benchHead = new THREE.Object3D(); // "rosto" do retrato da conversa: o tampo
      piece.benchHead.position.set(0, 1.0, 0.1);
      piece.group.add(piece.benchHead);
    }
    const bench = { name: 'Bancada de trabalho', roleLabel: 'receitas', char: { color: '#c79a5a' }, kind: 'bench', group: piece.group, model: { head: piece.benchHead } };
    const inv = g.inventory;
    const free = this.free;
    const menu = (text) => {
      const opts = RECIPES.filter((r) => !r.tool || inv.has(r.tool)).map((r) => {
        const ok = free || inv.hasAll(r.need);
        const name = r.label || `${r.n > 1 ? `${r.n}× ` : ''}${ITEMS[r.id].name}`;
        return {
          label: `${name} — ${need(r.need)}${ok ? '' : ' (falta)'}`,
          run: () => {
            if (!ok) return menu(`Falta material: ${need(r.need)}.`);
            if (!free) inv.removeAll(r.need);
            if (r.id === 'lighter_refill') g.gear.lighterFuel = 1;
            else inv.add(r.id, r.n);
            g.audio.build(piece.center, true);
            g.makeNoise(piece.center.x, piece.center.z, 5);
            return menu(r.id === 'lighter_refill' ? 'Isqueiro recarregado.' : `Feito: ${r.n > 1 ? `${r.n}× ` : ''}${ITEMS[r.id].name}.`);
          },
        };
      });
      opts.push({ label: '[Sair]', run: () => null });
      return { text, options: opts };
    };
    bench.dialogue = () => menu('Ferramentas penduradas, uma morsa e uma lata de pregos. O que fazer?');
    g.ui.openDialogue(bench);
  }

  // ---- gerador -----------------------------------------------------------------
  _genLabel(piece) {
    const rec = piece.rec;
    const inv = this.game.inventory;
    if (rec.on && rec.fuel > 0) return inv.has('fuel') ? `Abastecer o gerador (+${GEN_FUEL} s · ${Math.ceil(rec.fuel)} s)` : `Desligar o gerador (${Math.ceil(rec.fuel)} s · ${this._netText(piece)})`;
    return rec.fuel > 0 ? `Ligar o gerador (${Math.ceil(rec.fuel)} s de diesel)` : 'Abastecer o gerador (1 Combustível = 2 min)';
  }

  _genAction(piece) {
    const g = this.game;
    const rec = piece.rec;
    const inv = g.inventory;
    if ((rec.fuel <= 0 || rec.on) && inv.has('fuel')) {
      inv.remove('fuel');
      rec.fuel += GEN_FUEL;
      rec.on = true;
      g.audio.playSample?.('servo', { pos: piece.center, gain: 0.5, rate: 0.6 });
      return g.toast(`Diesel no tanque: ${Math.ceil(rec.fuel)} s. O motor pega.`, 2.5);
    }
    if (rec.fuel <= 0) return g.toast('O gerador precisa de Combustível.', 2), g.audio.deny();
    rec.on = !rec.on;
    g.audio.playSample?.('switch', { pos: piece.center, gain: 0.5 });
  }

  // ---------------------------------------------------------------------------
  // Quadro a quadro (chamado por system.update)
  // ---------------------------------------------------------------------------
  _craftUpdate(dt, level) {
    const g = this.game;
    const pp = g.player.pos;
    const X = craftMats();
    for (const p of this.live) {
      const id = p.def.id;
      const pr = p.parts;
      const rec = p.rec;
      if (id === 'campfire') {
        if (rec.lit) {
          rec.fuel -= dt;
          if (rec.fuel <= 0) {
            rec.fuel = 0;
            rec.lit = false;
            if (Math.hypot(pp.x - p.center.x, pp.z - p.center.z) < 15) g.toast('A fogueira apagou. Ponha lenha.', 2.5);
          }
          if (!p.loop) p.loop = g.audio.sampleLoop?.('flame_loop', { pos: p.center, gain: 0.35, rate: 0.8 }) || null;
          p.loop?.set(1, 0.4);
          // aquece quem está perto; queima entidades que pisam nela
          const d = Math.hypot(pp.x - p.center.x, pp.z - p.center.z);
          if (d < 3.5) g.player.sanity = Math.min(1, g.player.sanity + dt * 0.006 * (1 - d / 3.5));
          g.gear._burnEntities(p.center, 0.9, 15 * dt, level, p);
        } else if (p.loop) {
          p.loop.stop(0.6);
          p.loop = null;
        }
        pr.embers.visible = rec.lit || rec.fuel < WOOD_BURN;
        pr.embers.material = rec.lit ? X.ember : X.ash;
        p.fire.update(dt, rec.lit ? Math.min(1, 0.5 + rec.fuel / 60) : 0);
      } else if (id === 'forge') {
        if (p.smelt > 0) {
          p.smelt -= dt;
          if (p.smelt <= 0) {
            g.inventory.add('iron', 2);
            g.audio.build(p.center, true);
            g.audio.playSample?.('metal_bang', { pos: p.center, gain: 0.5 });
            g.toast('+2 Barra de ferro', 2.5);
            p.loop?.stop(1.2);
            p.loop = null;
          }
        }
        p.fire.update(dt, p.smelt > 0 ? 1 : 0);
      } else if (id === 'generator') {
        const run = rec.on && rec.fuel > 0;
        if (run) {
          rec.fuel = Math.max(0, rec.fuel - dt);
          this._addCharge(p.net, 2.5 * dt);
          pr.engine.position.set((Math.random() - 0.5) * 0.006, (Math.random() - 0.5) * 0.006, 0);
          p.noiseT = (p.noiseT ?? 0) - dt;
          if (p.noiseT <= 0) {
            p.noiseT = 2;
            g.makeNoise(p.center.x, p.center.z, 13);
          }
          if (!p.loop) p.loop = g.audio.sampleLoop?.('hum_loop', { pos: p.center, gain: 0.9, rate: 0.7 }) || null;
          p.loop?.set(1, 0.3);
          if (rec.fuel <= 0) {
            rec.on = false;
            g.toast('O gerador engasgou e parou: sem diesel.', 2.5);
          }
        } else if (p.loop) {
          p.loop.stop(0.8);
          p.loop = null;
        }
      } else if (id === 'floodlight') {
        const lit = rec.on && this._powered(p);
        pr.light.intensity = lit ? 26 : 0;
        pr.lens.material = lit ? X.lensOn : X.lensOff;
      } else if (id === 'spikes') {
        const r = this.grid() * 0.55;
        for (const e of level.entities) {
          if (!e.active || e.frozen) continue;
          if (Math.hypot(e.pos.x - p.center.x, e.pos.z - p.center.z) > r) continue;
          e.damage(22 * dt, null, p);
          e.stun = Math.max(e.stun, 0.25);
        }
      } else if (id === 'alarm') {
        p.alarmT = Math.max(0, (p.alarmT ?? 0) - dt);
        p.ring = Math.max(0, (p.ring ?? 0) - dt);
        if (p.alarmT <= 0) {
          const e = level.entities.find((en) => en.active && !en.frozen && Math.hypot(en.pos.x - p.center.x, en.pos.z - p.center.z) < 1.4);
          if (e) {
            p.alarmT = 7;
            p.ring = 1.4;
            g.audio.playSample?.('metal_bang', { pos: p.center, gain: 0.7, rate: 1.7, duration: 0.6 });
            g.audio.playSample?.('distant_clang', { pos: p.center, gain: 0.6, rate: 1.4 });
            const d = Math.hypot(pp.x - p.center.x, pp.z - p.center.z);
            if (d > 3) g.toast(`As latas do alarme chacoalharam! (${Math.round(d)} m)`, 3);
          }
        }
        pr.cans.forEach((c, i) => (c.rotation.z = p.ring > 0 ? Math.sin(p.ring * 30 + i * 2) * 0.6 * p.ring : 0));
      }
    }
  }
}
