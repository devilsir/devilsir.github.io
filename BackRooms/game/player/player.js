// =============================================================================
// game/player/player.js — Controlador em primeira pessoa + loop de sobrevivência.
// Movimento com aceleração, colisão deslizante (círculo × AABB), head-bob
// sincronizado aos passos (som por superfície), inclinação lateral, lanterna
// com atraso de mão / cookie / bateria, fôlego, energia e sanidade.
// =============================================================================
import * as THREE from 'three';
import { createRig } from '../models.js';
import { settings } from '../settings.js';
import { applyMixins } from './../../engine/mixin.js';
import { PlayerBody } from './body.js';
import { PlayerStealth } from './stealth.js';
import { PlayerSurvival } from './survival.js';
import { PlayerJump } from './jump.js';

export const PLAYER = {
  radius: 0.32,
  eye: 1.62,
  crouchEye: 0.8,
  walk: 2.6,
  run: 5.0,
  crouch: 1.25,
  // raio de ruído (m) por passo: correr ≫ andar ≫ agachar
  noise: { run: 16, walk: 6.5, crouch: 1.2 },
  staminaDrain: 0.2,
  staminaRegen: 0.14,
  batteryDrain: 1 / 160,
  batteryRegen: 1 / 600,
  energyDrain: 1 / 900,
};

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const _fwd = new THREE.Vector3();
export const _right = new THREE.Vector3();
export const _up = new THREE.Vector3();
export const _tmp = new THREE.Vector3();
export const _qRoll = new THREE.Quaternion();
export const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
export const Z_AXIS = new THREE.Vector3(0, 0, 1);

export class Player {
  constructor(game, lookPivot, flashlight) {
    this.game = game;
    this.look = lookPivot;
    this.flashlight = flashlight;
    this.radius = PLAYER.radius;
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.flashDir = new THREE.Vector3(0, 0, -1);
    this.flashPos = new THREE.Vector3();
    this.eye = new THREE.Vector3(); // cabeça do personagem (origem das interações)
    this.thirdPerson = false;
    this.camDist = 0;
    this.rig = null;
    this.reset(true);
  }

  /** Zera os medidores (full = novo jogo). */
  reset(full) {
    this.vel.set(0, 0, 0);
    this.stamina = 1;
    this.exhausted = false;
    if (full) {
      this.battery = 1;
      this.sanity = 1;
      this.energy = 1;
    }
    this.flashOn = true;
    this.bobPhase = 0;
    this.bobAmp = 0;
    this.lastStep = 0;
    this.roll = 0;
    this.running = false;
    this.moving = false;
    this.speed = 0;
    this.breathTimer = 0;
    this.whisperTimer = 8;
    this.yaw = 0;
    this.detectorTimer = 0;
    this.crouching = false;
    this.eyeH = PLAYER.eye;
    this.floorY = 0;
    this.swimming = false;
    this.wading = false;
    this.noise = 0;
    this.hidden = null;
    this.holdingBreath = false;
    this.rushT = 0; // adrenalina (stealth.js)
    this._rushAt = 0;
    this.falling = 0;
    this.dropIn = 0;
    this.pressT = 0;
    this.pressRolled = false;
    this.limpPhase = 0;
    this.camY = PLAYER.eye;
    this.snared = false; // perna presa (game/traps.js)
    this.tilt = 0; // mundo virado (evento Inversão)
    this._resetJump();
  }

  /** Teleporta e orienta. */
  spawn(x, z, yaw, { drop = false } = {}) {
    this.pos.set(x, 0, z);
    this.vel.set(0, 0, 0);
    this.hidden = null;
    this.falling = 0;
    this.snared = false;
    this.dropIn = drop ? 1 : 0;
    this.camY = PLAYER.eye;
    this.floorY = 0;
    this._resetJump();
    this.game.ui?.setHidden(false);
    this.look.quaternion.setFromEuler(_euler.set(0, yaw, 0, 'YXZ'));
    this.flashDir.set(0, 0, -1).applyQuaternion(this.look.quaternion);
    this.yaw = yaw;
  }

  /**
   * @param {number} dt
   * @param {object} keys  estado das teclas (KeyboardEvent.code → bool)
   * @param {import('./levelgen.js').Level} level
   */
  update(dt, keys, level) {
    const g = this.game;
    const biome = level.biome;
    const camera = g.camera;
    _euler.setFromQuaternion(this.look.quaternion, 'YXZ');
    const yaw = (this.yaw = _euler.y);
    _fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    _right.set(Math.cos(yaw), 0, -Math.sin(yaw));

    // escondido: câmera presa no esconderijo, olhando pelas frestas
    if (this.hidden) {
      const sp = this.hidden;
      this.vel.set(0, 0, 0);
      this.speed = 0;
      this.moving = this.running = false;
      this.noise = 0;
      this.pos.set(sp.pos.x, 0, sp.pos.z);
      // olhar limitado ao vão da porta (não dá para virar para dentro da parede)
      let dy = yaw - sp.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const cy = Math.max(-0.75, Math.min(0.75, dy));
      const cx = Math.max(-0.5, Math.min(0.45, _euler.x));
      if (cy !== dy || cx !== _euler.x) this.look.quaternion.setFromEuler(_euler.set(cx, sp.yaw + cy, 0, 'YXZ'));
      camera.position.set(sp.pos.x, 1.45 + Math.sin(performance.now() / 900) * 0.004, sp.pos.z);
      camera.quaternion.copy(this.look.quaternion);
      camera.updateMatrixWorld();
      this.eye.copy(camera.position);
      this._breathHold(dt, keys, level);
      this._updateFlashlight(dt, 0);
      this._updateSurvival(dt, level, false);
      return;
    }

    // caindo num buraco: a câmera despenca pelo poço (game/player/jump.js)
    if (this.holeFall) {
      const y = this._holeFallUpdate(dt, level);
      const sh = g.shake || 0;
      g.shake = Math.max(0, sh - dt);
      camera.position.set(this.pos.x + (Math.random() - 0.5) * sh * 0.06, this.floorY + this.eyeH + y, this.pos.z + (Math.random() - 0.5) * sh * 0.06);
      camera.quaternion.copy(this.look.quaternion);
      camera.updateMatrixWorld();
      this.eye.copy(camera.position);
      this.noise = 0;
      this.moving = this.running = false;
      this._updateFlashlight(dt, 0);
      this._updateSurvival(dt, level, false);
      return;
    }

    const ix = keys._touchActive ? keys._tx || 0 : (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    const iz = keys._touchActive ? keys._tz || 0 : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
    const mag = Math.hypot(ix, iz);
    const moving = mag > 0.05;
    const tired = this.energy < 0.2;
    // agachar (C): mais lento e quase silencioso; obrigatório nos túneis baixos
    let crouch = !!keys.KeyC;
    if (!crouch && this.crouching && level.collision.overlaps(this.pos.x, this.pos.z, PLAYER.radius, { player: true, crouch: false })) crouch = true; // sem espaço para levantar
    this.crouching = crouch;
    this._jumpInput(dt, keys, crouch);
    const wantsRun = (keys.ShiftLeft || keys.ShiftRight) && moving && iz >= -0.05 && this.energy > 0.02 && !crouch;
    const running = wantsRun && !this.exhausted && this.stamina > 0 && !this.swimming;

    // fôlego (Nível ! e começo de perseguição dão adrenalina: gasto reduzido)
    this.rushT = Math.max(0, this.rushT - dt);
    const drainMul = (biome.staminaMul ?? 1) * (this.rushT > 0 ? 0.45 : 1);
    if (running) this.stamina = Math.max(0, this.stamina - PLAYER.staminaDrain * drainMul * dt);
    else this.stamina = Math.min(1, this.stamina + PLAYER.staminaRegen * dt * (moving ? 0.6 : 1) * (tired ? 0.5 : 1));
    if (this.stamina <= 0 && !this.exhausted) {
      this.exhausted = true;
      this.breathTimer = 0;
    }
    if (this.exhausted && this.stamina > 0.35) this.exhausted = false;
    if (this.exhausted) {
      this.breathTimer -= dt;
      if (this.breathTimer <= 0) {
        this.breathTimer = 1.25;
        g.audio.breath();
      }
    }

    // velocidade com aceleração suave
    const fp = g.remembrance?.fp || { eye: 0, limp: 0, roll: 0 };
    const water = this.swimming ? 0.5 : this.wading ? 0.78 : 1;
    const speed = (crouch ? PLAYER.crouch : running ? PLAYER.run : PLAYER.walk * (this.exhausted ? 0.8 : 1) * (tired ? 0.85 : 1)) * water * (1 - Math.min(0.12, fp.limp * 0.04)) * (g.creative?.speed || 1) * (this.snared ? 0 : 1) * (level.speedAt?.(this.pos.x, this.pos.z) ?? 1);
    _tmp.set(0, 0, 0);
    if (moving) _tmp.addScaledVector(_fwd, iz).addScaledVector(_right, ix).normalize().multiplyScalar(speed * Math.min(1, mag));
    this.vel.lerp(_tmp, 1 - Math.exp(-dt * (moving ? 9 : 11)));

    const prevX = this.pos.x;
    const prevZ = this.pos.z;
    const p = { x: this.pos.x + this.vel.x * dt, z: this.pos.z + this.vel.z * dt };
    const blocked = g.creative?.noclip ? false : level.collision.resolveCircle(p, PLAYER.radius, { player: true, crouch, feet: this.feet });
    const hitBox = level.collision.lastHit;
    this.pos.x = p.x;
    this.pos.z = p.z;

    // forçar o corpo contra uma parede por muito tempo… às vezes você atravessa
    if (blocked && moving && hitBox && hitBox.blocksSight && !hitBox.piece && !hitBox.entityBlock && !level.safe) {
      this.pressT += dt;
      if (this.pressT > 2.6 && !this.pressRolled) {
        this.pressRolled = true;
        if (Math.random() < 0.3 && !g.world.busy) g.world.transition('random', { effect: 'noclip' });
        else g.postfx.uniforms.uGlitch.value = 0.35;
      }
    } else {
      this.pressT = 0;
      this.pressRolled = false;
    }

    // altura do piso: piscinas (nadando) e salas alagadas (água na canela)
    const built = g.build?.floorAt(this.pos.x, this.pos.z);
    const fy = built ?? level.floorAt(this.pos.x, this.pos.z);
    this.floorY += (fy - this.floorY) * Math.min(1, dt * (fy < this.floorY ? 5 : 8));
    this.swimming = fy < -0.6 && this.air < 0.05;
    this.wading = !this.swimming && fy < -0.05 && this.air < 0.05;
    this._vertical(dt, level, fy); // pulo, apoio em cima de caixas, buracos
    const inv = 1 / Math.max(dt, 1e-4);
    this.vel.x = (p.x - prevX) * inv;
    this.vel.z = (p.z - prevZ) * inv;
    const hs = Math.hypot(this.vel.x, this.vel.z);
    this.speed = hs;
    this.running = running && hs > 3.2;
    this.moving = hs > 0.4;

    // head-bob sincronizado com os passos
    const stepLen = running ? 0.95 : 0.72;
    this.bobPhase += (hs / stepLen) * Math.PI * dt;
    const ampTarget = hs > 0.25 && this.air < 0.05 ? (running ? 0.075 : 0.045) * Math.min(1, hs / PLAYER.walk) * settings.bob : 0;
    this.bobAmp += (ampTarget - this.bobAmp) * Math.min(1, dt * 8);
    const stepIndex = Math.floor(this.bobPhase / Math.PI);
    // piscina de bolinhas (Level Fun): piso rebaixado, mas é plástico, não água
    const inBalls = level.surfaceAt?.(this.pos.x, this.pos.z) === 'balls';
    const inWater = !inBalls && (this.swimming || this.wading);
    if (stepIndex !== this.lastStep) {
      this.lastStep = stepIndex;
      if (hs > 0.5 && this.air < 0.05) g.audio.footstep(inBalls ? 'balls' : inWater ? 'water' : biome.footsteps, running, Math.min(1, hs / PLAYER.walk) * (crouch ? 0.22 : 1));
      if (this.swimming && hs > 0.5 && Math.random() < 0.3) g.audio.splash({ x: this.pos.x, y: 0, z: this.pos.z });
    }
    // ruído emitido (entidades ouvem num raio)
    const N = PLAYER.noise;
    this.noise = hs < 0.4 || this.air > 0.05 ? 0 : (crouch ? N.crouch : running ? N.run : N.walk) * (inWater ? 1.6 : 1) * (biome.footsteps === 'carpet' && !inWater ? 0.85 : 1);
    const s = Math.sin(this.bobPhase);
    // manqueira (lembranças erradas): um passo mais curto que o outro
    const limp = fp.limp > 0 && hs > 0.3 ? Math.max(0, Math.sin(this.bobPhase * 0.5)) * 0.035 * Math.min(1.5, fp.limp) : 0;
    const bobY = (Math.abs(s) - 0.5) * this.bobAmp * 2 - limp;
    const bobX = s * this.bobAmp * 0.6;
    const rollTarget = -this.vel.dot(_right) * 0.011 + s * this.bobAmp * 0.12 + fp.roll + limp * 0.6;
    this.roll += (rollTarget - this.roll) * Math.min(1, dt * 7);
    // altura dos olhos: agachado, nadando, deformações
    const eyeTarget = (crouch ? PLAYER.crouchEye : PLAYER.eye + fp.eye) * (this.swimming ? 0 : 1);
    this.eyeH += (eyeTarget - this.eyeH) * Math.min(1, dt * 10);
    const camTarget = this.swimming ? -0.08 + 0.36 + Math.sin(performance.now() / 700) * 0.03 : this.floorY + this.eyeH;
    this.camY += (camTarget - this.camY) * Math.min(1, dt * 7);
    const floatY = this.camY + (this.air || 0) - (this.landDip || 0);
    // chegada caindo do teto / saída afundando pelo chão
    let dropY = 0;
    if (this.dropIn > 0) {
      this.dropIn = Math.max(0, this.dropIn - dt * 1.6);
      dropY = this.dropIn * this.dropIn * (level.maze.height - 0.3);
      if (this.dropIn === 0) {
        g.audio.impact();
        g.shake = 0.5;
      }
    }
    if (this.falling > 0) {
      this.falling += dt;
      dropY = -this.falling * this.falling * 3.2;
      g.postfx.uniforms.uGlitch.value = Math.min(1, this.falling * 1.2);
      if (this.falling > 0.7 && !g.world.busy) g.world.transition('random', { effect: 'noclip', fall: true });
    }

    // tremor (eventos, sanidade baixa)
    const shake = ((g.shake || 0) + Math.max(0, 0.35 - this.sanity) * 0.05) * settings.bob;
    g.shake = Math.max(0, (g.shake || 0) - dt);
    camera.position.set(
      this.pos.x + _right.x * bobX + (Math.random() - 0.5) * shake * 0.05,
      floatY + bobY * (this.swimming ? 0.4 : 1) + dropY + (Math.random() - 0.5) * shake * 0.05,
      this.pos.z + _right.z * bobX
    );
    _qRoll.setFromAxisAngle(Z_AXIS, this.roll + (this.tilt || 0));
    camera.quaternion.copy(this.look.quaternion).multiply(_qRoll);
    camera.updateMatrixWorld();
    this.eye.copy(camera.position);
    if (this.thirdPerson) this._thirdPersonCamera(dt, level, camera);

    this._updateFlashlight(dt, s);
    this._updateBody(dt, yaw, hs, running);
    this._updateSurvival(dt, level, running);
  }

}

applyMixins(Player, PlayerBody, PlayerStealth, PlayerSurvival, PlayerJump);
