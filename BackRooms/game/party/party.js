// =============================================================================
// game/party/party.js — PartySystem: os 3 amigos que caem com você.
//   - onLevelLoad(level, drop): reposiciona o grupo atrás de você; na queda
//     (início / noclip) eles caem do teto um após o outro.
//   - Q: troca o personagem controlado (você ⇄ amigo): trocam corpo e lugar.
//   - H: todos seguem / todos esperam.
//   - Conversa (E) com cada amigo: seguir, esperar, assumir o controle.
//   - serialize()/restore(): quem está com quem e quem espera.
// =============================================================================
import { FRIENDS, PROTAGONIST, CHARACTERS, byId, ensureRig } from './friends.js';
import { Companion } from './companion.js';

export class PartySystem {
  constructor(game) {
    this.game = game;
    this.members = [];
    this.enabled = true;
    this.hud = document.getElementById('party');
  }

  /** Novo jogo: os 3 que estavam no corredor. */
  reset() {
    for (const m of this.members) m.hide();
    this.members = FRIENDS.filter((f) => f.falls).map((c, i) => new Companion(this.game, c, i));
    this.game.player.setChar?.(PROTAGONIST);
    this.renderHUD();
  }

  get controlled() {
    return this.game.player.char || PROTAGONIST;
  }

  /** Coloca o grupo no nível novo. drop = chegou caindo (eles caem logo depois). */
  onLevelLoad(level, { drop = false, first = false, front = false } = {}) {
    const p = this.game.player;
    for (const m of this.members) {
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

  update(dt, level) {
    if (!this.members.length) return;
    const p = this.game.player;
    const leader = { pos: p.pos, yaw: p.yaw, running: p.running };
    this.members.forEach((m, i) => m.update(dt, level, leader, i));
  }

  /** Q: passa o controle para o próximo do grupo. */
  cycle() {
    const list = this.members.filter((m) => m.visible && !(m.drop > 0));
    if (!list.length) return this.game.toast('Ninguém por perto para assumir.', 2);
    const near = list.sort((a, b) => a.slot - b.slot);
    // próximo na ordem fixa dos personagens
    const order = CHARACTERS.map((c) => c.id);
    const cur = order.indexOf(this.controlled.id);
    let best = null;
    for (let k = 1; k <= order.length && !best; k++) best = near.find((m) => m.char.id === order[(cur + k) % order.length]);
    this.takeControl(best || near[0]);
  }

  /** Você passa a controlar `comp`: trocam corpo e posição. */
  takeControl(comp) {
    const g = this.game;
    const p = g.player;
    if (!comp || p.hidden) return;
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
    g.audio.uiClick?.();
    g.postfx.uniforms.uGlitch.value = Math.max(g.postfx.uniforms.uGlitch.value, 0.25);
    g.toast(`Agora você controla ${p.char.name}${p.char.id === PROTAGONIST.id ? ' (você)' : ''}. Q troca de novo.`, 3);
    this.renderHUD();
  }

  /** H: todos seguem / esperam. */
  orderAll(mode) {
    for (const m of this.members) m.mode = mode;
    this.game.toast(mode === 'follow' ? 'Grupo: me sigam.' : 'Grupo: esperem aqui.', 2);
    this.renderHUD();
  }
  toggleOrders() {
    const anyFollow = this.members.some((m) => m.mode === 'follow');
    this.orderAll(anyFollow ? 'wait' : 'follow');
  }

  renderHUD() {
    if (!this.hud) return;
    const me = this.controlled;
    const rows = [`<div class="pm me" style="--c:${me.color}"><i></i>${me.name}<small>controlando</small></div>`];
    for (const m of this.members) rows.push(`<div class="pm ${m.mode}" style="--c:${m.char.color}"><i></i>${m.char.name}<small>${m.mode === 'follow' ? 'seguindo' : 'esperando'}</small></div>`);
    this.hud.innerHTML = rows.join('') + '<div class="pm-keys"><kbd>Q</kbd> trocar · <kbd>H</kbd> seguir/esperar</div>';
  }

  hideAll() {
    for (const m of this.members) m.hide();
  }

  serialize() {
    return { me: this.controlled.id, members: this.members.map((m) => ({ id: m.char.id, mode: m.mode })) };
  }
  restore(d) {
    if (!d?.members) return this.reset();
    for (const m of this.members) m.hide();
    this.members = d.members.map((r, i) => {
      const c = new Companion(this.game, byId(r.id) || FRIENDS[i], i);
      c.mode = r.mode || 'follow';
      return c;
    });
    this.game.player.setChar?.(byId(d.me) || PROTAGONIST);
    this.renderHUD();
  }
}

export { ensureRig };
