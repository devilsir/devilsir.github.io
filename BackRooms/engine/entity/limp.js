// =============================================================================
// engine/entity/limp.js — andar mancando (perna de pau do Capitão Clark)
// O passo alterna: pé bom (avança rápido) e perna de pau (quase para, "toc").
// A velocidade oscila ao longo do ciclo, o corpo balança para o lado e cada
// meio-ciclo toca um passo — bota encharcada ou o "toc" seco da madeira.
// Ativado por `limp: { rate, chaseRate, depth }` na predefinição (kinds.js).
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================

export class StalkerLimp {
  /**
   * Avança o ciclo da passada e devolve o multiplicador de velocidade deste quadro.
   * Média ~1 por ciclo: a velocidade base em `speed` continua valendo.
   * @param {number} dt
   */
  _limpFactor(dt) {
    const L = this.o.limp;
    if (!L) return 1;
    const rate = this.state === 'chase' ? L.chaseRate ?? L.rate : L.rate; // ciclos (2 passos) por segundo
    this.gaitPhase = (this.gaitPhase || 0) + dt * rate * Math.PI * 2;
    // meia-onda positiva = pé bom empurrando; negativa = apoiado na perna de pau
    return Math.max(0.12, 1 + (L.depth ?? 0.7) * Math.sin(this.gaitPhase));
  }

  /** Passos sincronizados com a passada (substitui o passo por tempo de warnings.js). */
  _limpSteps(moveSpeed, dist) {
    const half = Math.floor((this.gaitPhase || 0) / Math.PI);
    if (half === this.gaitHalf) return;
    this.gaitHalf = half;
    if (moveSpeed < 0.15 || dist > 28) return;
    if (half % 2) this.audio.pegStep?.(this.emitter);
    else this.audio.entityStep?.(this.emitter, false, this.kind);
  }

  /** Balanço do corpo: tomba para o lado da perna de pau e afunda nela. */
  _limpPose(moving) {
    if (!this.o.limp || !this.body) return;
    const s = Math.sin(this.gaitPhase || 0);
    this.body.rotation.z = moving * (0.05 + 0.06 * Math.max(0, -s));
    this.body.rotation.x = moving * 0.06;
  }
}
