// =============================================================================
// game/player/survival.js — lanterna e sobrevivência (bateria, sanidade, energia)
// Mixin: métodos copiados para o protótipo de Player (ver game/player/player.js).
// =============================================================================
import { LIGHT_RANGE } from '../level/index.js';
import { settings } from '../settings.js';
import { difficulty } from '../difficulty.js';
import { PLAYER, _fwd, _right, _up, smooth } from './player.js';

export class PlayerSurvival {
  _updateFlashlight(dt, bobSin) {
    const g = this.game;
    const up = g.flags.upgrades.flashlight;
    if (this.flashOn) {
      this.battery = Math.max(0, this.battery - PLAYER.batteryDrain * (up ? 0.65 : 1) * g.party.drain('battery') * dt);
      if (this.battery <= 0) {
        this.flashOn = false;
        g.audio.flashlightClick(false);
        g.toast('A bateria da lanterna acabou. Procure pilhas.');
      }
    } else this.battery = Math.min(1, this.battery + PLAYER.batteryRegen * dt);

    const camera = g.camera;
    _right.setFromMatrixColumn(camera.matrixWorld, 0);
    _up.setFromMatrixColumn(camera.matrixWorld, 1);
    camera.getWorldDirection(_fwd);
    // em 3ª pessoa a lanterna sai do peito do personagem
    this.flashPos.copy(this.thirdPerson ? this.eye : camera.position).addScaledVector(_right, 0.2).addScaledVector(_up, this.thirdPerson ? -0.35 : -0.2).addScaledVector(_fwd, this.thirdPerson ? 0.35 : 0.15);
    this.flashlight.position.copy(this.flashPos);
    this.flashDir.lerp(_fwd, 1 - Math.exp(-dt * 9)).normalize();
    this.flashlight.target.position
      .copy(this.flashPos)
      .addScaledVector(this.flashDir, 6)
      .addScaledVector(_right, bobSin * this.bobAmp * 1.5)
      .addScaledVector(_up, Math.abs(bobSin) * this.bobAmp * 1.2);
    this.flashlight.target.updateMatrixWorld();
    this.flashlight.angle = up ? 0.56 : 0.5;
    let intensity = 0;
    if (this.flashOn) {
      intensity = (up ? 70 : 48) * (0.45 + 0.55 * Math.min(1, this.battery * 3.5));
      if (this.battery < 0.15 && Math.random() < 0.08) intensity *= Math.random() * 0.3;
      intensity *= g.world.current?.biome.flashMul ?? 1; // Nível 6 e cavernas engolem a luz
      if (g.interference > 0.4 && Math.random() < g.interference * (settings.reduceEntityFx ? 0.04 : 0.15)) intensity *= 0.4 + Math.random() * 0.6;
    }
    this.flashlight.intensity = intensity;
    this.flashlight.shadow.autoUpdate = intensity > 0.01; // apagada: não redesenha a sombra
  }

  /** Energia e sanidade (luz, escuridão, anomalias, entidades, abrigos). */
  _updateSurvival(dt, level, running) {
    const g = this.game;
    const biome = level.biome;
    const hard = difficulty(g).drain;
    this.energy = Math.max(0, this.energy - PLAYER.energyDrain * (running ? 3 : 1) * hard * dt);
    if (level.safe) this.energy = Math.min(1, this.energy + dt * 0.004);

    // nível de luz percebido
    const LC = biome.lights;
    const fixtureLight = smooth(LC.distance * 0.9 * LIGHT_RANGE, 1.0, level.nearestLit) * level.nearestLevel;
    const fire = (g.gear?.flameLight || 0) + (g.build?.fireLight?.(this.pos) || 0); // isqueiro/fósforo, fogueira, forja
    const light = Math.min(1, fixtureLight + (this.flashOn && this.flashlight.intensity > 1 ? 0.35 : 0) + fire + biome.hemi.intensity * 0.12);
    this.fixtureLight = fixtureLight;
    const dark = 1 - light;
    let drain = biome.sanityDrain * (0.4 + dark * 1.6);
    if (level.blackout > 0) drain += 0.006;
    drain += g.interference * 0.02;
    const anomaly = level.nearestAnomaly(this.pos);
    if (anomaly < 4) drain += 0.004 * (1 - anomaly / 4);
    drain *= hard * g.party.drain('sanity');
    if (level.safe) drain = -0.012;
    this.sanity = Math.min(1, Math.max(0, this.sanity - drain * dt));
    this.light = light;

    // efeitos de sanidade baixa
    g.postfx.uniforms.uSanity.value = smooth(0.45, 0.05, this.sanity);
    if (this.sanity < 0.35) {
      this.whisperTimer -= dt;
      if (this.whisperTimer <= 0) {
        this.whisperTimer = 6 + Math.random() * 10 * (this.sanity + 0.2);
        g.audio.whisper(1 - this.sanity);
      }
    }

    // detector de instabilidade (melhoria)
    if (g.flags.upgrades.detector && anomaly < 18) {
      this.detectorTimer -= dt;
      const strength = 1 - anomaly / 18;
      if (this.detectorTimer <= 0) {
        this.detectorTimer = 0.15 + (1 - strength) * 1.4;
        g.audio.detectorPing(strength);
        g.ui.detectorPulse(strength);
      }
    }
  }

  toggleFlashlight() {
    const g = this.game;
    if (this.hidden) return;
    if (this.flashBlocked > 0) return g.audio.flashlightClick(true); // susto: a lanterna "morreu" (game/scares.js)
    if (this.battery <= 0.02 && !this.flashOn) {
      g.audio.flashlightClick(true);
      g.toast('Sem bateria…');
      return;
    }
    this.flashOn = !this.flashOn;
    g.audio.flashlightClick(this.flashOn);
  }
}
