import * as THREE from '../../vendor/three.module.js';
import { clamp, randomBetween } from '../utils.js';
import { SpriteField, WeatherField, SPRITE, BURSTS } from './sprites.js';

const DIRT = {
  mud: { color: [0.36, 0.25, 0.16], sprite: SPRITE.smudge, size: [0.13, 0.22] },
  dust: { color: [0.7, 0.58, 0.44], sprite: SPRITE.smudge, size: [0.12, 0.2] },
  leaves: { color: [0.78, 0.5, 0.24], sprite: SPRITE.leaf, size: [0.08, 0.12] },
  water: { color: [0.72, 0.9, 0.97], sprite: SPRITE.drop, size: [0.045, 0.07] },
  snow: { color: [1, 1, 1], sprite: SPRITE.flake, size: [0.06, 0.09] }
};

// Quanto da pelagem precisa ficar com espuma para liberar o enxágue.
const COVERAGE = 0.4;

export const bathMethods = {
  createSpriteFields() {
    this.fx = new SpriteField(440, { renderOrder: 7 });
    this.coat = new SpriteField(820, { renderOrder: 6 });
    this.weatherField = new WeatherField();
    this.scene.add(this.fx.points, this.coat.points, this.weatherField.points);
  },

  spawnParticles(type = 'heart', count = 7, worldPosition = null) {
    const pet = this.currentPet;
    const burst = BURSTS[type] || BURSTS.heart;
    if (!this.fx || (!pet && !worldPosition)) return;
    const origin = worldPosition || pet.stage.position.clone().add(new THREE.Vector3(0, pet.size.y * 0.86, 0.1));
    burst(this.fx, this.settingsProvider?.().lowPerformanceMode ? Math.ceil(count / 2) : count, origin);
  },

  updateParticles(delta) {
    if (!this.fx) return;
    const height = this.renderer.domElement.height;
    for (const field of [this.fx, this.coat, this.weatherField]) field.setScale(this.camera, height);
    this.fx.update(delta);
    if (this.mode === 'selection') {
      this.coat.points.visible = this.weatherField.points.visible = false;
      return;
    }
    this.updateCoat(delta);
    this.weatherField.advance(delta, performance.now());
    if (this.mode === 'sleep' && this.currentPet) {
      this.zedClock = (this.zedClock ?? 1.2) - delta;
      if (this.zedClock <= 0) {
        this.zedClock = 4.4;
        this.spawnParticles('zed', 3, this.petHeadPosition().add(new THREE.Vector3(0.08, 0.2, 0.05)));
      }
    }
  },

  startCleanMode() {
    const pet = this.currentPet;
    if (!pet) return;
    this.cleanMode = true;
    this.cleanProgress = 0;
    this.cleanPhase = 'soap';
    this.mode = 'clean';
    this.clearMovementPath();
    const before = pet.stage.position.clone();
    const spot = this.findSafePosition(this.getRoomSpawn(this.roomId), Math.min(0.95, pet.size.z * 0.62));
    pet.stage.position.set(spot.x, 0, spot.z);
    this.glide(pet, before, { arc: 0.5, duration: 0.6 });
    // De três quartos aparece bem mais pelo para esfregar do que de frente.
    pet.turnTo = 0.85;
    pet.controller.play('idle', { fade: 0.25, force: true });
    if (!pet.surface) return;
    pet.surface.reset('foam');
    pet.surface.samples.forEach((sample) => { sample.scrubbed = false; });
    this.coverageGoal = Math.max(20, Math.round(pet.surface.samples.length * COVERAGE));
    this.scrubbedCount = 0;
    this.seedBathDirt(pet);
    this.addTub(pet);
    this.rebuildCoat();
  },

  addTub(pet) {
    this.removeTub();
    const height = Math.min(0.34, pet.size.y * 0.24);
    const profile = [[0.74, 0], [0.8, 0.02], [0.93, height * 0.55], [0.99, height * 0.94], [1.03, height], [1.0, height * 1.03], [0.955, height * 0.95], [0.89, height * 0.5], [0.78, 0.05], [0, 0.05]];
    const enamel = new THREE.MeshStandardMaterial({ color: 0xf7f2ea, roughness: 0.28, side: THREE.DoubleSide });
    const brass = new THREE.MeshStandardMaterial({ color: 0xc89b5a, roughness: 0.32, metalness: 0.55 });
    const tub = new THREE.Group();
    const oval = [pet.size.x * 0.5 + 0.34, pet.size.z * 0.5 + 0.2];
    const shell = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 44), enamel);
    shell.scale.set(oval[0], 1, oval[1]);
    shell.castShadow = shell.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.015, 0.014, 6, 56), brass);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(oval[0], oval[1], 1);
    rim.position.y = height * 1.02;
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.93, 40), new THREE.MeshStandardMaterial({ color: 0x9fd3e0, roughness: 0.12, transparent: true, opacity: 0.66 }));
    water.rotation.x = -Math.PI / 2;
    water.scale.set(oval[0], oval[1], 1);
    water.position.y = height * 0.74;
    tub.add(shell, rim, water);
    tub.traverse((child) => { child.raycast = () => {}; });
    this.tub = { group: tub, water, oval, height, grow: 0 };
    tub.scale.setScalar(0.001);
    this.scene.add(tub);
    this.tubFoam = Array.from({ length: 26 }, (_, index) => {
      const angle = index * 2.39996;
      const radius = 0.5 + 0.38 * Math.sqrt((index % 13) / 13);
      return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, size: randomBetween(0.13, 0.26), phase: index };
    });
  },

  removeTub() {
    if (!this.tub) return;
    this.tub.group.removeFromParent();
    this.disposeObject(this.tub.group);
    this.tub = null;
    this.tubFoam = null;
  },

  seedBathDirt(pet) {
    const { samples } = pet.surface;
    const wanted = Math.round(16 + clamp((100 - (this.hygieneHint ?? 60)) / 4, 0, 24));
    for (let placed = 0, tries = 0; placed < wanted && tries < 400; tries += 1) {
      const sample = samples[Math.floor(Math.random() * samples.length)];
      if (sample.dirt > 0 || sample.region === 'head') continue;
      sample.dirt = randomBetween(0.55, 0.9);
      sample.dirtKind = Math.random() < 0.65 ? 'mud' : 'dust';
      placed += 1;
    }
  },

  // Sujeira que o pet traz dos passeios e da chuva.
  setPetDirtState(dirt = {}) {
    const pet = this.currentPet;
    if (!pet?.surface || this.cleanMode) return;
    this.persistentDirtState = { ...dirt };
    pet.surface.reset('dirt');
    const settings = this.settingsProvider?.() || {};
    const entries = Object.entries(dirt).filter(([kind, value]) => DIRT[kind] && Number(value) >= 4).sort((a, b) => b[1] - a[1]);
    if (entries.length && settings.advancedDirtEffects !== false) {
      const mean = entries.reduce((sum, [, value]) => sum + Number(value || 0), 0) / entries.length;
      const count = clamp(Math.round(mean / 4), 2, settings.lowPerformanceMode ? 8 : 24);
      const lower = pet.surface.samples.filter((sample) => sample.region !== 'head');
      for (let i = 0; i < count; i += 1) {
        const [kind, amount] = entries[i % entries.length];
        const sample = lower[(i * 37 + 11) % lower.length];
        sample.dirt = clamp(0.28 + Number(amount) / 150, 0.3, 0.85);
        sample.dirtKind = kind;
      }
    }
    this.rebuildCoat();
  },

  rebuildCoat() {
    const pet = this.currentPet;
    if (!this.coat) return;
    this.coat.anchored.length = 0;
    this.coatPet = pet;
    if (!pet?.surface) return;
    for (const sample of pet.surface.samples) {
      if (sample.dirt > 0) {
        const recipe = DIRT[sample.dirtKind] || DIRT.dust;
        this.coat.anchored.push({
          sample, layer: 'dirt', sprite: recipe.sprite, r: recipe.color[0], g: recipe.color[1], b: recipe.color[2],
          base: randomBetween(...recipe.size) * clamp(pet.size.y / 1.2, 0.9, 1.3), size: 0, rot: sample.seed * 6.28, alpha: 0, x: 0, y: 0, z: 0
        });
      }
    }
    if (!this.cleanMode) return;
    for (const sample of pet.surface.samples) {
      this.coat.anchored.push({
        sample, layer: 'foam', sprite: SPRITE.foam, r: 1, g: 1, b: 1, slide: 0,
        base: (0.13 + sample.seed * 0.12) * clamp(pet.size.y / 1.2, 0.9, 1.35), size: 0, rot: sample.seed * 6.28, alpha: 0, x: 0, y: 0, z: 0
      });
    }
  },

  updateCoat(delta) {
    const { coat } = this;
    const pet = this.currentPet;
    if (this.tub && pet) {
      const { group, oval, height, water } = this.tub;
      this.tub.grow = Math.min(1, this.tub.grow + delta * (this.cleanMode ? 2.6 : -3.4));
      const t = clamp(this.tub.grow, 0, 1);
      group.scale.setScalar(Math.max(0.001, 1 - (1 - t) ** 3));
      group.position.set(pet.stage.position.x, 0, pet.stage.position.z);
      group.rotation.y = pet.modelHolder.rotation.y;
      water.position.y = height * 0.74 + Math.sin(performance.now() * 0.003) * 0.004;
      if (!this.cleanMode && t <= 0) this.removeTub();
      else if (this.cleanPhase === 'soap' && this.cleanProgress > 6 && Math.random() < delta * 5) {
        const a = Math.random() * 6.283;
        this.fx.spawn({ x: group.position.x + Math.cos(a) * oval[0], y: height, z: group.position.z + Math.sin(a) * oval[0], vy: randomBetween(0.2, 0.42), sway: 0.08, swayRate: 1.8, size: randomBetween(0.07, 0.17), life: randomBetween(1.8, 3), fadeAt: 0.86, sprite: SPRITE.bubble, add: 0.2 });
      }
    }
    if (!coat.anchored.length || this.coatPet !== pet || !pet?.surface) {
      if (this.coatPet !== pet) coat.anchored.length = 0;
      if (coat.points.visible) coat.update(delta);
      return;
    }
    pet.stage.updateMatrixWorld(true);
    pet.surface.update();
    const rinsing = this.cleanPhase === 'rinse';
    const waterline = rinsing ? this.rinseLine : Infinity;
    for (const item of coat.anchored) {
      const { sample } = item;
      const amount = sample[item.layer];
      const shown = amount > 0.01;
      if (item.layer === 'foam') {
        if (rinsing && sample.world.y > waterline) {
          sample.foam = Math.max(0, sample.foam - delta * 2.4);
          item.slide += delta * 0.7;
        }
        item.size = shown ? item.base * (0.5 + 0.62 * Math.min(1, amount)) : 0;
        item.alpha = Math.min(1, amount * 1.5);
        const lift = item.size * 0.2;
        item.x = sample.world.x + sample.worldNormal.x * lift;
        item.y = Math.max(0.03, sample.world.y + sample.worldNormal.y * lift - item.slide * item.slide);
        item.z = sample.world.z + sample.worldNormal.z * lift;
      } else {
        item.size = shown ? item.base : 0;
        item.alpha = amount * 0.85;
        item.x = sample.world.x + sample.worldNormal.x * 0.018;
        item.y = sample.world.y + sample.worldNormal.y * 0.018;
        item.z = sample.world.z + sample.worldNormal.z * 0.018;
      }
    }
    coat.update(delta);
  },

  processCleanHit(hit) {
    if (this.petControlsLocked || this.cleanPhase !== 'soap') return;
    const now = performance.now();
    if (now - this.pointerState.lastPetAt < 42) return;
    this.pointerState.lastPetAt = now;
    const pet = this.currentPet;
    const reach = pet.size.y * 0.15;
    for (const sample of pet.surface.near(hit.point, reach)) {
      if (!sample.scrubbed) {
        sample.scrubbed = true;
        this.scrubbedCount += 1;
      }
      sample.foam = Math.min(1.15, sample.foam + 0.34);
      sample.dirt = Math.max(0, sample.dirt - 0.3);
    }
    pet.affection = Math.max(pet.affection || 0, 0.35);
    if (Math.random() < 0.55) {
      this.fx.spawn({ x: hit.point.x, y: hit.point.y + 0.05, z: hit.point.z + 0.05, vx: randomBetween(-0.15, 0.15), vy: randomBetween(0.25, 0.5), sway: 0.07, swayRate: 2.2, size: randomBetween(0.06, 0.16), life: randomBetween(1.3, 2.6), fadeAt: 0.88, sprite: SPRITE.bubble, add: 0.2 });
    }
    this.cleanProgress = clamp((this.scrubbedCount / this.coverageGoal) * 100, 0, 100);
    this.onCleanProgress?.(this.cleanProgress);
  },

  // Enxágue: a água desce, leva a espuma, e o pet se sacode no fim.
  async rinsePet({ playSound = () => {} } = {}) {
    const pet = this.currentPet;
    if (!pet || this.cleanPhase !== 'soap') return false;
    this.cleanPhase = 'rinse';
    pet.surface?.reset('dirt');
    const top = pet.size.y * 1.12;
    this.rinseLine = top;
    playSound('water', { volume: 0.55 });
    const duration = 2100;
    const start = performance.now();
    let last = start;
    await new Promise((resolve) => {
      const tick = (now) => {
        if (this.cleanPhase !== 'rinse' || this.currentPet !== pet) { resolve(); return; }
        const t = clamp((now - start) / duration, 0, 1);
        this.rinseLine = top * (1 - t * 1.12);
        const amount = Math.min(9, Math.round((now - last) * 0.32));
        last = now;
        for (let i = 0; i < amount; i += 1) {
          const angle = pet.modelHolder.rotation.y;
          const along = randomBetween(-0.55, 0.55) * pet.size.z;
          const across = randomBetween(-0.5, 0.5) * pet.size.x;
          this.fx.spawn({
            x: pet.stage.position.x + Math.sin(angle) * along + Math.cos(angle) * across, y: top + randomBetween(0.35, 0.8),
            z: pet.stage.position.z + Math.cos(angle) * along - Math.sin(angle) * across, vy: randomBetween(-2.4, -3.4), gravity: 5,
            size: randomBetween(0.05, 0.095), pop: 0, life: 0.6, fadeAt: 0.8, alpha: 0.85, sprite: SPRITE.drop
          });
        }
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    if (this.currentPet !== pet || !this.cleanMode) return false;
    pet.surface?.reset('foam');
    const spray = window.setInterval(() => {
      const point = pet.stage.position.clone();
      point.y = pet.size.y * randomBetween(0.45, 0.85);
      this.spawnParticles('drop', 9, point);
    }, 110);
    playSound('toy', { volume: 0.22, rate: 0.7 });
    await this.shakePet(0.95);
    window.clearInterval(spray);
    this.spawnParticles('star', 14);
    this.spawnParticles('clean', 12);
    this.cheer(3200);
    return true;
  },

  stopCleanMode() {
    const pet = this.currentPet;
    this.cleanMode = false;
    this.cleanPhase = null;
    this.mode = 'home';
    if (pet?.surface) {
      pet.surface.reset('foam');
      pet.surface.samples.forEach((sample) => { sample.scrubbed = false; });
    }
    if (this.coat) this.coat.anchored.length = 0;
    if (pet) {
      pet.turnTo = 0;
      pet.controller.play('idle', { fade: 0.25, force: true });
    }
    this.setPetDirtState(this.persistentDirtState || {});
  }
};
