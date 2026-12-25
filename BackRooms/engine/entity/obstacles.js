// =============================================================================
// engine/entity/obstacles.js — a entidade bateu num móvel no caminho:
//   - contorna (desvio lateral por alguns décimos de segundo), ou
//   - arrebenta o móvel (pancadas até ele quebrar; caçando, ela prefere quebrar).
// Se o desvio não resolver em ~1,6 s, ela quebra de qualquer jeito.
// O móvel é a caixa de colisão com `furn` (game/furniture/breakable.js).
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================

export class StalkerObstacles {
  /**
   * @param {object} hit  caixa de colisão atingida (com .furn)
   * @param {number} dx,dz  direção desejada (não normalizada)
   */
  _obstacle(hit, dt, dx, dz) {
    const f = hit.furn;
    if (!f || f.broken) return;
    const hunting = this.state === 'chase' || this.state === 'hunt';
    if (this.obst?.f !== f || this.obst.age > 4) {
      const smash = Math.random() < (hunting ? 0.6 : 0.3) * (f.sturdy ? 0.6 : 1);
      this.obst = { f, smash, t: 0, age: 0, side: Math.random() < 0.5 ? 1 : -1 };
    }
    const ob = this.obst;
    ob.t += dt;
    if (ob.smash || ob.t > 1.6) {
      this.attackT -= dt;
      if (this.attackT <= 0) {
        this.attackT = hunting ? 0.7 : 1.0;
        this.lungeT = 0.3;
        this.ownNoise = true; // não sai da busca por causa do próprio estrondo
        f.hit(this.o.breakDmg, this);
        this.ownNoise = false;
      }
      return;
    }
    // contorna: empurrão lateral (perpendicular ao destino)
    const d = Math.hypot(dx, dz) || 1;
    this.detour = { x: (-dz / d) * ob.side, z: (dx / d) * ob.side, t: 0.45 };
    if (ob.t > 0.8 && !ob.flipped) {
      ob.flipped = true;
      ob.side *= -1; // não deu de um lado, tenta o outro
    }
  }

  /** Aplica o desvio em andamento à direção do passo. */
  _detourDir(dirX, dirZ, dt) {
    const dt0 = this.detour;
    if (!dt0 || dt0.t <= 0) return null;
    dt0.t -= dt;
    if (this.obst) this.obst.age += dt;
    const x = dirX + dt0.x * 1.3;
    const z = dirZ + dt0.z * 1.3;
    const l = Math.hypot(x, z) || 1;
    return { x: x / l, z: z / l };
  }
}
