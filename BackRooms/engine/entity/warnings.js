// =============================================================================
// engine/entity/warnings.js — avisos de que uma entidade está chegando: passos
// pesados posicionais (mais rápidos correndo), rosnado quando ela chega perto
// já caçando você. O jogador sempre deve ouvir antes de ser pego.
// (O aviso visual de direção fica em game/ui/threat.js.)
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================

export class StalkerWarnings {
  /**
   * @param {number} dt
   * @param {number} dist       distância até o jogador
   * @param {number} moveSpeed  velocidade real neste quadro (m/s)
   */
  _warn(dt, dist, moveSpeed) {
    const statue = this.o.freezeWhenSeen; // a estátua já se anuncia arrastando-se
    // passos: audíveis de longe, mais altos e rápidos na perseguição
    if (this.o.limp) this._limpSteps(moveSpeed, dist); // passos no ritmo da perna de pau
    else if (this.creature) this.stepTimer = 0.15; // os passos vêm das patas (animation.js)
    else if (!statue && moveSpeed > 0.4 && dist < 28) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        const running = moveSpeed > 2.4;
        this.stepTimer = running ? 0.3 : 0.56;
        this.audio.entityStep?.(this.emitter, running, this.kind);
      }
    } else this.stepTimer = Math.min(this.stepTimer, 0.15);

    // chegou perto caçando: rosnado (uma vez por perseguição)
    if (this.state === 'chase' && !statue && dist < 7 && !this.closeWarned) {
      this.closeWarned = true;
      if (this.o.voice) this._speak(true);
      else this.audio.entityClose?.({ x: this.pos.x, y: 1.6, z: this.pos.z });
    }
    if (this.state !== 'chase' || dist > 12) this.closeWarned = false;
  }
}
