import * as THREE from '../../vendor/three.module.js';
import { drawScreenProgram, screenPrograms, drawWindowView, WINDOW_PREVIEWS, drawClinicDisplay } from './screen-programs.js';
import { clamp, lerp, randomBetween } from '../utils.js';
import { FURNITURE } from '../living-data.js';

export const effectsMethods = {
  startCleanMode() {
    this.cleanMode = true;
    this.cleanProgress = 0;
    this.mode = 'clean';
    this.clearMovementPath();
    this.currentPet?.controller.play('idle', { fade: 0.25, timeScale: 0.78, force: true });
    this.persistentDirtMarks.forEach((mark) => { mark.visible = false; });
    this.seedDirtMarks();
  },

  stopCleanMode() {
    this.cleanMode = false;
    this.mode = 'home';
    this.currentPet?.controller.play('idle', { fade: 0.25, force: true });
    this.bubbles.forEach((bubble) => this.scene.remove(bubble.mesh));
    this.bubbles = [];
    this.foamMarks.forEach((foam) => {
      this.scene.remove(foam.group);
      foam.group.traverse((child) => {
        if (child.isMesh) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
    });
    this.foamMarks = [];
    this.dirtMarks.forEach((dirt) => {
      if (dirt.group.parent) dirt.group.parent.remove(dirt.group);
      dirt.group.traverse((child) => {
        if (child.isMesh) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
    });
    this.dirtMarks = [];
    this.waterDrops.forEach((drop) => {
      this.scene.remove(drop.mesh);
      drop.mesh.geometry.dispose();
      drop.mesh.material.dispose();
    });
    this.waterDrops = [];
    this.persistentDirtMarks.forEach((mark) => { mark.visible = true; });
  },

  triggerJump() {
    if (this.petControlsLocked) return false;
    return this.currentPet?.controller.jumpSequence({ fullClip: this.currentPet.id === 'pietro' });
  },

  playAnimation(name, options = {}) {
    if (this.staticPetPreview) return this.currentPet?.controller.currentAction || null;
    return this.currentPet?.controller.play(name, options);
  },

  listAnimations() {
    return this.currentPet?.controller?.list?.() || [];
  },

  currentAnimationName() {
    return this.currentPet?.controller?.currentName || null;
  },

  spawnParticles(type = 'heart', count = 7, worldPosition = null) {
    const pet = this.currentPet;
    if (!pet) return;
    const origin = worldPosition || pet.stage.position.clone().add(new THREE.Vector3(0, pet.size.y * 0.62, 0));
    const colors = type === 'clean' ? [0x9ee8ff, 0xffffff] : type === 'star' ? [0xffe477, 0xffb66f] : [0xff91b8, 0xffd4e3];
    for (let i = 0; i < count; i += 1) {
      const mesh = new THREE.Mesh(
        type === 'star' ? new THREE.OctahedronGeometry(0.07, 0) : new THREE.SphereGeometry(0.055, 8, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 0.95 })
      );
      mesh.position.copy(origin).add(new THREE.Vector3(randomBetween(-0.42, 0.42), randomBetween(-0.1, 0.45), randomBetween(-0.22, 0.22)));
      this.scene.add(mesh);
      this.particles.push({ mesh, life: randomBetween(0.7, 1.2), velocity: new THREE.Vector3(randomBetween(-0.18, 0.18), randomBetween(0.5, 0.9), randomBetween(-0.08, 0.08)) });
    }
  },

  addBubble(point) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(randomBetween(0.045, 0.095), 10, 8),
      new THREE.MeshPhysicalMaterial({ color: 0xc9f4ff, transparent: true, opacity: 0.68, roughness: 0.15, transmission: 0.2 })
    );
    mesh.position.copy(point).addScaledVector(new THREE.Vector3(randomBetween(-1, 1), randomBetween(0, 1), randomBetween(-1, 1)).normalize(), 0.08);
    this.scene.add(mesh);
    this.bubbles.push({ mesh, life: randomBetween(1.4, 2.6), velocity: randomBetween(0.1, 0.24) });
  },

  addFoam(point) {
    const group = new THREE.Group();
    const bubbleCount = Math.floor(randomBetween(5, 9));
    for (let i = 0; i < bubbleCount; i += 1) {
      const radius = randomBetween(0.028, 0.082);
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 8, 7),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe7f9ff, emissiveIntensity: 0.18, transparent: true, opacity: randomBetween(0.8, 0.96), roughness: 0.34, metalness: 0 })
      );
      mesh.position.set(randomBetween(-0.11, 0.11), randomBetween(-0.02, 0.12), randomBetween(-0.08, 0.08));
      group.add(mesh);
    }
    group.position.copy(point).add(new THREE.Vector3(randomBetween(-0.04, 0.04), randomBetween(0.01, 0.05), randomBetween(-0.04, 0.04)));
    group.rotation.set(randomBetween(-0.4, 0.4), randomBetween(-0.6, 0.6), randomBetween(-0.3, 0.3));
    this.scene.add(group);
    const foamLife = randomBetween(1.7, 2.8);
    this.foamMarks.push({ group, life: foamLife, maxLife: foamLife, drift: randomBetween(0.005, 0.018) });
    if (this.foamMarks.length > 90) {
      const oldest = this.foamMarks.shift();
      if (oldest) {
        this.scene.remove(oldest.group);
        oldest.group.traverse((child) => {
          if (child.isMesh) { child.geometry.dispose(); child.material.dispose(); }
        });
      }
    }
  },

  seedDirtMarks() {
    const pet = this.currentPet;
    if (!pet) return;
    this.dirtMarks.forEach((dirt) => {
      if (dirt.group.parent) dirt.group.parent.remove(dirt.group);
      dirt.group.traverse((child) => {
        if (child.isMesh) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
    });
    this.dirtMarks = [];
    const width = pet.size.x || 1.1;
    const height = pet.size.y || 2.2;
    const depth = pet.size.z || 0.9;
    const count = 16;
    for (let i = 0; i < count; i += 1) {
      const group = new THREE.Group();
      const blobs = Math.floor(randomBetween(3, 7));
      for (let j = 0; j < blobs; j += 1) {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(randomBetween(0.035, 0.085), 7, 6),
          new THREE.MeshStandardMaterial({ color: j % 2 === 0 ? 0x8b6a4b : 0x6f5136, transparent: true, opacity: randomBetween(0.62, 0.85), roughness: 0.95, metalness: 0 })
        );
        mesh.scale.set(randomBetween(0.8, 1.4), randomBetween(0.35, 0.75), randomBetween(0.22, 0.5));
        mesh.position.set(randomBetween(-0.08, 0.08), randomBetween(-0.04, 0.04), randomBetween(-0.03, 0.03));
        group.add(mesh);
      }
      group.position.set(
        randomBetween(-width * 0.22, width * 0.22),
        randomBetween(height * 0.15, height * 0.88),
        randomBetween(-depth * 0.12, depth * 0.18)
      );
      group.rotation.set(randomBetween(-0.55, 0.55), randomBetween(-0.8, 0.8), randomBetween(-0.25, 0.25));
      pet.model.add(group);
      this.dirtMarks.push({ group, cleaned: false });
    }
  },

  setPetDirtState(dirt = {}) {
    const pet = this.currentPet;
    if (!pet) return;
    this.persistentDirtState = { ...dirt };
    this.persistentDirtMarks.forEach((mark) => {
      mark.removeFromParent();
      this.disposeObject(mark);
    });
    this.persistentDirtMarks = [];
    const entries = Object.entries(dirt).filter(([, value]) => Number(value) >= 4).sort((a, b) => b[1] - a[1]);
    if (!entries.length) return;
    const settings = this.settingsProvider?.() || {};
    const total = entries.reduce((sum, [, value]) => sum + Number(value || 0), 0) / entries.length;
    const maximum = settings.lowPerformanceMode || settings.advancedDirtEffects === false ? 4 : 12;
    const count = clamp(Math.round(total / 8), 1, maximum);
    const colors = { mud: 0x6c4f35, dust: 0xb29473, leaves: 0xb96d3f, water: 0x8bc7d8, snow: 0xeaf5f7 };
    for (let index = 0; index < count; index += 1) {
      const [kind, amount] = entries[index % entries.length];
      const material = new THREE.MeshStandardMaterial({
        color: colors[kind] || 0x8b6a4b,
        transparent: true,
        opacity: clamp(0.28 + Number(amount) / 180, 0.3, 0.78),
        roughness: kind === 'water' ? 0.18 : 0.96,
        metalness: 0,
        depthWrite: false
      });
      const geometry = kind === 'leaves'
        ? new THREE.PlaneGeometry(0.09, 0.055)
        : kind === 'snow'
          ? new THREE.SphereGeometry(0.04, 6, 5)
          : new THREE.SphereGeometry(0.055, 7, 5);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.scale.set(randomBetween(0.7, 1.5), kind === 'mud' || kind === 'dust' ? randomBetween(0.25, 0.5) : randomBetween(0.6, 1.15), randomBetween(0.25, 0.7));
      mesh.position.set(
        randomBetween(-(pet.size.x || 1) * 0.2, (pet.size.x || 1) * 0.2),
        randomBetween((pet.size.y || 1) * 0.18, (pet.size.y || 1) * 0.76),
        randomBetween(-(pet.size.z || 1) * 0.16, (pet.size.z || 1) * 0.2)
      );
      mesh.rotation.set(randomBetween(-0.5, 0.5), randomBetween(-1, 1), randomBetween(-0.4, 0.4));
      mesh.raycast = () => {};
      pet.model.add(mesh);
      this.persistentDirtMarks.push(mesh);
    }
  },

  cleanNearbyDirt(worldPoint) {
    let cleaned = 0;
    const point = worldPoint.clone();
    for (const dirt of this.dirtMarks) {
      if (dirt.cleaned) continue;
      const dirtPos = new THREE.Vector3();
      dirt.group.getWorldPosition(dirtPos);
      if (dirtPos.distanceTo(point) < 0.34) {
        dirt.cleaned = true;
        cleaned += 1;
        dirt.group.traverse((child) => {
          if (child.isMesh) child.material.opacity *= 0.28;
        });
        dirt.group.scale.multiplyScalar(0.75);
      }
    }
    this.dirtMarks = this.dirtMarks.filter((dirt) => {
      if (!dirt.cleaned) return true;
      if (dirt.group.parent) dirt.group.parent.remove(dirt.group);
      dirt.group.traverse((child) => {
        if (child.isMesh) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
      return false;
    });
    return cleaned;
  },

  addWaterSplash(point) {
    const count = Math.floor(randomBetween(4, 8));
    for (let i = 0; i < count; i += 1) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(randomBetween(0.018, 0.042), 8, 7),
        new THREE.MeshPhysicalMaterial({ color: 0x9ee8ff, emissive: 0xd8fbff, emissiveIntensity: 0.1, transparent: true, opacity: 0.88, roughness: 0.08, transmission: 0.25 })
      );
      mesh.position.copy(point).add(new THREE.Vector3(randomBetween(-0.02, 0.02), randomBetween(0.01, 0.03), randomBetween(-0.02, 0.02)));
      this.scene.add(mesh);
      this.waterDrops.push({
        mesh,
        life: randomBetween(0.45, 0.85),
        velocity: new THREE.Vector3(randomBetween(-0.26, 0.26), randomBetween(0.2, 0.55), randomBetween(-0.16, 0.16))
      });
    }
  },

  updateParticles(delta) {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i];
      particle.life -= delta;
      particle.mesh.position.addScaledVector(particle.velocity, delta);
      particle.mesh.material.opacity = clamp(particle.life, 0, 1);
      particle.mesh.scale.multiplyScalar(1 + delta * 0.25);
      if (particle.life <= 0) {
        this.scene.remove(particle.mesh);
        particle.mesh.geometry.dispose();
        particle.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }
    for (let i = this.waterDrops.length - 1; i >= 0; i -= 1) {
      const drop = this.waterDrops[i];
      drop.life -= delta;
      drop.velocity.y -= 1.2 * delta;
      drop.mesh.position.addScaledVector(drop.velocity, delta);
      drop.mesh.material.opacity = clamp(drop.life * 1.5, 0, 0.88);
      if (drop.life <= 0) {
        this.scene.remove(drop.mesh);
        drop.mesh.geometry.dispose();
        drop.mesh.material.dispose();
        this.waterDrops.splice(i, 1);
      }
    }
    for (let i = this.foamMarks.length - 1; i >= 0; i -= 1) {
      const foam = this.foamMarks[i];
      foam.life -= delta;
      foam.group.position.y += foam.drift * delta;
      foam.group.scale.multiplyScalar(1 + delta * 0.08);
      const alpha = clamp(foam.life / foam.maxLife, 0, 1);
      foam.group.traverse((child) => {
        if (child.isMesh) child.material.opacity = alpha * 0.95;
      });
      if (foam.life <= 0) {
        this.scene.remove(foam.group);
        foam.group.traverse((child) => {
          if (child.isMesh) {
            child.geometry.dispose();
            child.material.dispose();
          }
        });
        this.foamMarks.splice(i, 1);
      }
    }
    for (let i = this.bubbles.length - 1; i >= 0; i -= 1) {
      const bubble = this.bubbles[i];
      bubble.life -= delta;
      bubble.mesh.position.y += bubble.velocity * delta;
      bubble.mesh.material.opacity = clamp(bubble.life / 1.2, 0, 0.68);
      if (bubble.life <= 0) {
        this.scene.remove(bubble.mesh);
        bubble.mesh.geometry.dispose();
        bubble.mesh.material.dispose();
        this.bubbles.splice(i, 1);
      }
    }
  },

  updateActionPose(delta) {
    if (this.staticPetPreview) return;
    const pet = this.currentPet;
    if (!pet) return;
    this.bodyLanguageClock += delta;

    if (this.eatingState) {
      this.eatingState.timeLeft -= delta;
      this.eatingState.elapsed += delta;
      const t = this.eatingState.elapsed;
      pet.model.position.copy(pet.baseModelPosition).add(new THREE.Vector3(0, -0.035 + Math.sin(t * 8) * 0.012, 0));
      pet.model.rotation.copy(pet.baseModelRotation);
      pet.model.rotation.x = -0.22 + Math.sin(t * 10) * 0.08;
      pet.model.rotation.z = Math.sin(t * 5) * 0.02;
      if (this.foodDisplay?.entry?.contentGroup) {
        const consume = Math.max(0.28, Math.min(1, this.eatingState.timeLeft / Math.max(0.1, this.eatingState.total)));
        const contents=this.foodDisplay.entry.contentGroup,dt=this.eatingState.timeLeft;
        const liquid=contents.userData.feedingWater;
        if(liquid){
          liquid.surface.position.y=(-.068*(1-consume)+Math.sin(t*9)*.003)*liquid.sc;
          liquid.surface.scale.set(.78+.22*consume,1,.78+.22*consume);
          liquid.rings.forEach((ring,i)=>{
            const p=(t*2.65+i*.47)%1;ring.position.y=liquid.surface.position.y+(.018+i*.001)*liquid.sc;
            ring.scale.setScalar(.18+p*.85);ring.material.opacity=.67*(1-p);
          });
        }else{
          const pieces=contents.userData.foodPieces||[];
          pieces.forEach(({o,y},i)=>{
            o.visible=i/Math.max(1,pieces.length)<Math.max(.06,dt/Math.max(.1,this.eatingState.total));
            const hop=Math.max(0,Math.sin(t*(9+(i%4))+i*.51))**5;
            o.position.y=y+hop*(.011+.006*(i%3));
          });
        }
      }
      return;
    }

    if (this.mode === 'sleep') return;

    const ease = Math.min(1, delta * 7);
    const basePosition = pet.baseModelPosition.clone();
    const baseRotation = pet.baseModelRotation.clone();
    const targetPosition = basePosition.clone();
    const targetRotation = baseRotation.clone();
    const isMoving = Boolean(this.target);
    const canExpress = this.mode === 'home' && !isMoving;

    if (canExpress) {
      const language = this.bodyLanguageState || { id: 'relaxed', intensity: 0.5 };
      const strength = clamp(language.intensity || 0.5, 0, 0.72);
      const phase = this.bodyLanguageClock;
      const profile = {
        'low-and-close': { x: -0.055, z: 0.018, y: -0.024 },
        'head-tilt': { x: 0, z: 0.058, y: 0.006 },
        'short-pacing': { x: 0, z: 0, y: 0, swayZ: [0.012, 4.6] },
        upright: { x: 0.03, z: 0, y: 0.02 },
        heavy: { x: -0.03, z: 0, y: -0.014 },
        bouncy: { x: 0.01, z: 0, y: 0.01, bobY: [0.012, 3.3], swayZ: [0.01, 3.3] },
        'play-bow': { x: -0.07, z: 0, y: -0.014 },
        pacing: { x: 0, z: 0, y: 0, swayZ: [0.014, 3.0] },
        approaching: { x: 0.014, z: 0, y: 0.012 },
        watchful: { x: 0.016, z: 0.012, y: 0.01 },
        'slow-looking': { x: -0.012, z: 0.01, y: -0.006 },
        relaxed: { x: 0, z: 0, y: 0 }
      }[language.id] || { x: 0, z: 0, y: 0 };

      targetPosition.y += profile.y * strength;
      if (profile.bobY) targetPosition.y += Math.sin(phase * profile.bobY[1]) * profile.bobY[0] * strength;
      targetRotation.x += profile.x * strength;
      targetRotation.z += profile.z * strength;
      if (profile.swayZ) targetRotation.z += Math.sin(phase * profile.swayZ[1]) * profile.swayZ[0] * strength;
    }

    pet.model.position.lerp(targetPosition, ease);
    pet.model.rotation.x = lerp(pet.model.rotation.x, targetRotation.x, ease);
    pet.model.rotation.y = lerp(pet.model.rotation.y, targetRotation.y, ease);
    pet.model.rotation.z = lerp(pet.model.rotation.z, targetRotation.z, ease);
    pet.modelHolder.rotation.z = lerp(pet.modelHolder.rotation.z, 0, Math.min(1, delta * 4));
    if (canExpress) this.updateExpressionBones(pet, delta);
  },

  updateExpressionBones(pet, delta) {
    const rig = pet.expressionBones;
    if (!rig || this.settingsProvider?.().reducedMotion) return;
    const language = this.bodyLanguageState?.id || 'relaxed';
    const phase = this.bodyLanguageClock;
    const intensity = clamp(this.bodyLanguageState?.intensity || 0.5, 0, 0.8);
    const headProfile = {
      'head-tilt': [0.015, Math.sin(phase * 0.75) * 0.035, 0.07],
      watchful: [-0.01, Math.sin(phase * 0.55) * 0.055, 0.015],
      'low-and-close': [0.045, 0, 0],
      'slow-looking': [0.025, Math.sin(phase * 0.38) * 0.025, 0],
      approaching: [-0.025, 0, 0],
      'play-bow': [-0.035, Math.sin(phase) * 0.02, 0]
    }[language] || [0, Math.sin(phase * 0.35) * 0.012, 0];
    if (rig.head) {
      rig.euler.set(headProfile[0] * intensity, headProfile[1] * intensity, headProfile[2] * intensity);
      rig.delta.setFromEuler(rig.euler);
      rig.head.quaternion.multiply(rig.delta);
    }
    if (!this.settingsProvider?.().lowPerformanceMode) {
      rig.ears.forEach((ear, index) => {
        const caution = ['watchful','low-and-close','pacing'].includes(language) ? -0.035 : language === 'bouncy' || language === 'play-bow' ? 0.025 : 0;
        rig.euler.set(0, 0, (index ? -1 : 1) * caution * intensity);
        rig.delta.setFromEuler(rig.euler);
        ear.quaternion.multiply(rig.delta);
      });
      if (rig.tail) {
        const wag = ['bouncy','play-bow','approaching'].includes(language) ? Math.sin(phase * 5.2) * 0.045 : ['watchful','low-and-close'].includes(language) ? -0.025 : Math.sin(phase * 1.2) * 0.012;
        rig.euler.set(0, wag * intensity, 0);
        rig.delta.setFromEuler(rig.euler);
        rig.tail.quaternion.multiply(rig.delta);
      }
    }
  },

  isOutdoorEnvironment() {
    if (this.travelLocation) return !['clinic'].includes(this.travelLocation);
    return ['garden', 'park', 'training'].includes(this.roomId);
  },

  setWorldState({ weather = this.worldState.weather, season = this.worldState.season } = {}) {
    this.worldState = { weather, season };
    if (!this.scene || !this.hemisphere || !this.keyLight || !this.weatherGroup) return;
    this.applyLighting();
    while (this.weatherGroup.children.length) {
      const object = this.weatherGroup.children[0];
      this.weatherGroup.remove(object);
      this.disposeObject(object);
    }
    this.weatherParticles = [];
    const settings = this.settingsProvider();
    const reduced = settings.reducedMotion || settings.reducedWeatherEffects;
    const outdoors = this.isOutdoorEnvironment();
    const seasonTints = { spring: 0xf3ead8, summer: 0xe9f3dc, autumn: 0xead7bd, winter: 0xdce7ee };
    const weatherTints = { rain: 0xb9c5cf, thunderstorm: 0x74808f, snow: 0xdceaf3, fog: 0xc9d0cf, sunshine: 0xffecc6, rainbow: 0xdce8f5, clear: seasonTints[season] || 0xf3ead8, wind: seasonTints[season] || 0xf3ead8 };
    const outsideTint = new THREE.Color(weatherTints[weather] ?? seasonTints[season] ?? 0xf3ead8);
    if (this.dayPhase === 'night') outsideTint.multiplyScalar(0.25);
    else if (this.dayPhase === 'sunset') outsideTint.lerp(new THREE.Color(0xe8a079), 0.32);
    if(!outdoors)return;
    this.scene.background?.copy?.(outsideTint);
    if (this.scene.fog) this.scene.fog.color.copy(outsideTint);
    const intensity = weather === 'thunderstorm' ? 0.72 : weather === 'fog' ? 0.86 : 1;
    this.hemisphere.intensity = 2.15 * intensity;
    this.keyLight.intensity = (weather === 'sunshine' ? 3.8 : weather === 'thunderstorm' ? 1.55 : 3.0) * intensity;
    const count = reduced ? 24 : this.isMobile() ? 55 : 90;
    const kind = ['rain', 'thunderstorm', 'snow', 'wind'].includes(weather) ? weather : season === 'autumn' ? 'leaves' : null;
    if (kind) {
      const geometry = kind === 'snow' ? new THREE.SphereGeometry(0.035, 5, 4) : kind === 'leaves' ? new THREE.PlaneGeometry(0.09, 0.055) : new THREE.PlaneGeometry(0.018, kind === 'rain' || kind === 'thunderstorm' ? 0.32 : 0.09);
      const material = new THREE.MeshBasicMaterial({ color: kind === 'snow' ? 0xffffff : kind === 'leaves' ? 0xd77b43 : 0x9fc7e3, transparent: true, opacity: kind === 'rain' || kind === 'thunderstorm' ? 0.62 : 0.78, depthWrite: false, side: THREE.DoubleSide });
      for (let i = 0; i < count; i += 1) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(randomBetween(-5.2, 5.2), randomBetween(0.3, 5.6), randomBetween(-3.4, 3.4));
        mesh.rotation.z = kind === 'rain' || kind === 'thunderstorm' ? -0.16 : randomBetween(-Math.PI, Math.PI);
        this.weatherGroup.add(mesh);
        this.weatherParticles.push({ mesh, kind, speed: kind === 'snow' ? randomBetween(0.25, 0.55) : kind === 'leaves' ? randomBetween(0.45, 0.9) : randomBetween(2.8, 4.5), phase: Math.random() * Math.PI * 2 });
      }
    }
    if (weather === 'rainbow') {
      const colors = [0xe36b6b, 0xf2a35b, 0xf3d969, 0x70c77d, 0x69a7db, 0x9b78d3];
      const arc = new THREE.Group();
      colors.forEach((color, index) => arc.add(new THREE.Mesh(new THREE.TorusGeometry(2.2 - index * 0.08, 0.035, 7, 48, Math.PI), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72, side: THREE.DoubleSide }))));
      arc.position.set(2.45, 0.42, -3.08);
      this.weatherGroup.add(arc);
    }
  },

  interactWithFurniture() {
    const roots=[this.environment,this.decorationGroup].filter(Boolean);
    if(!roots.some(o=>o.children.some(x=>x.userData.furnitureClips?.some(clip=>clip.interactive!==false))))return false;
    const hits=this.raycaster.intersectObjects(roots,true);
    const hit=hits.find(h=>{let n=h.object;while(n){if(!n.visible||n.userData.furnitureRayThrough)return false;n=n.parent;}return true;});
    if(!hit)return false;
    let furniture=hit.object, control=null;
    while(furniture&&!furniture.userData.furnitureClips){
      control??=furniture.userData.furnitureControl;
      furniture=furniture.parent;
    }
    const activeClips=furniture?.userData.furnitureClips||[];
    const clip=activeClips.find(x=>x.interactive!==false&&control&&x.id===control)
      || activeClips.find(x=>x.interactive!==false&&!x.controlOnly);
    if(!clip)return false;
    const state=furniture.userData.furnitureEffects?.[clip.effect];
    if(state){
      if(clip.id==='next-program'&&(state.type==='tv'||state.type==='pc')){
        state.running=true;state.selection=((state.selection??-1)+1)%screenPrograms(state.type).length;
      }else{
        state.running=!state.running;
        if(state.type==='tv'||state.type==='pc')state.selection=-1;
      }
      state.phase=0;state.frame=-1;
      this.animateFurnitureEffect(state,0,state.running,state.selection);
      if(state.running)(this.enabledFurnitureEffects??=new Map()).set(state,furniture);
      else this.enabledFurnitureEffects?.delete(state);
      return true;
    }
    const tracks=clip.targets.flatMap(([name,channel,amount])=>{
      const part=furniture.getObjectByName(name);if(!part)return [];
      const axis=channel.at(-1), prop=channel.length===2?'position':'rotation';
      const base=(part.userData.furnitureBase??={});
      return [{part,axis,prop,amount,base:base[channel]??=part[prop][axis],from:part[prop][axis]}];
    });
    if(!tracks.length)return false;
    const motionKey=clip.id?tracks[0].part:furniture;
    motionKey.userData.furnitureOpen=!motionKey.userData.furnitureOpen;
    const drops=clip.id?null:furniture.userData.showerDrops;
    if(drops){
      this.setShowerFlowVisible(drops,furniture.userData.furnitureOpen);
      if(drops.visible)this.poseShowerSpray(drops,drops.userData.phase||.16);
      if(drops.visible && this.activeShower && this.activeShower!==drops){
        const previous=this.activeShower.parent;
        this.setShowerFlowVisible(this.activeShower,false);
        if(previous){previous.userData.furnitureOpen=false;const valve=previous.getObjectByName('registro-chuveiro');if(valve)valve.rotation.z=0;this.furnitureMotion?.delete(previous);}
      }
      this.activeShower=drops.visible?drops:(this.activeShower===drops?null:this.activeShower);
    }
    (this.furnitureMotion??=new Map()).set(motionKey,{
      owner:furniture,open:motionKey.userData.furnitureOpen,time:0,tracks,
    });
    return true;
  },

  stepFurnitureMotion(delta) {
    if(!this.furnitureMotion?.size)return;
    for(const [f,m] of this.furnitureMotion){
      if(!(m.owner||f).parent){this.furnitureMotion.delete(f);continue;}
      m.time+=delta;
      const t=Math.min(m.time/(this.settingsProvider?.()?.reducedMotion ? .01 : .43),1),ease=t*t*(3-2*t);
      m.tracks.forEach(({part,axis,prop,amount,base,from})=>{part[prop][axis]=from+(base+(m.open?amount:0)-from)*ease;});
      if(t===1)this.furnitureMotion.delete(f);
    }
  },

  stepAnimatedDecor(delta) {
    const reduced=this.settingsProvider?.()?.reducedMotion;
    this.stepDoorViews?.(delta,reduced);
    // The window follows local lighting and weather while lit displays can be switched off.
    if(this.windowView?.ctx && !reduced){
      this.windowViewClock=(this.windowViewClock||0)+delta;
      if(this.windowViewClock>=.09){
        this.windowView.time=(this.windowView.time+this.windowViewClock)%360;
        this.windowViewClock=0;this.updateWindowView();
      }
    }
    // Placed copies live under decorationGroup, built-ins under environment.
    // Discover always-on effects when a room or placement changes, not every frame.
    this.decorScanClock=(this.decorScanClock||0)+delta;
    if(this.decorScanClock>=.25||!this.passiveDecorEffects){
      this.decorScanClock=0;this.passiveDecorEffects=[];
      for(const root of [this.environment,this.decorationGroup])for(const group of root?.children||[])
        for(const fx of group.userData.furnitureEffects||[])if(fx.auto)this.passiveDecorEffects.push([group,fx]);
    }
    const isVisible=(group)=>{
      if(!group.parent)return false;
      for(let p=group;p;p=p.parent)if(!p.visible)return false;
      return true;
    };
    this.decorEffectClock=(this.decorEffectClock||0)+delta;
    if(this.decorEffectClock<1/24)return;
    const step=this.decorEffectClock;this.decorEffectClock=0;
    for(const [group,fx] of this.passiveDecorEffects)if(isVisible(group)){
      fx.phase=reduced?.18:(fx.phase+step)%60;
      this.animateFurnitureEffect(fx,fx.phase,true);
    }
    for(const [fx,group] of this.enabledFurnitureEffects||[]){
      if(!group.parent){this.enabledFurnitureEffects.delete(fx);continue;}
      if(!isVisible(group))continue;
      fx.phase=reduced?.3:fx.type==='timer'?Math.min(3600,fx.phase+step):fx.type==='tap'?Math.min(3600,fx.phase+step):fx.type==='lamp'?Math.min(2,fx.phase+step):(fx.type==='tv'||fx.type==='pc')?(fx.phase+step)%3600:(fx.phase+step)%60;
      this.animateFurnitureEffect(fx,fx.phase,true,fx.selection);
    }
  },

  animateFurnitureEffect(fx,t,on=true,program=-1) {
    if(fx.type==='bowls'){
      fx.scene.visible=on;if(!on)return;
      const p=Math.max(0,Math.min(1,t*.9));
      fx.water.position.y=fx.base+fx.h*(.26+.29*p);
      fx.water.scale.set(.68+.32*p,1,.68+.32*p);
      fx.ripple.position.y=fx.water.position.y+.009;
      fx.ripple.scale.setScalar(.24+((t*1.9)%1)*.85);fx.ripple.material.opacity=.74*(1-(t*1.9)%1);
      const m=(fx.matrix??=new THREE.Matrix4());
      for(let i=0;i<fx.pieces.count;i++){
        const a=i*2.39996,r=fx.r*(.15+.43*Math.sqrt(i/fx.pieces.count));
        const sc=fx.r*(.10+.012*(i%3)),p1=Math.max(0,1-(t-i*.032)*2.6);
        m.makeRotationZ(a).scale(new THREE.Vector3(sc,sc*.82,sc)).setPosition(fx.centers[0]+Math.cos(a)*r,fx.base+fx.h*.31+sc*.55+fx.h*.56*p1*p1,Math.sin(a)*r);
        fx.pieces.setMatrixAt(i,m);
      }
      fx.pieces.instanceMatrix.needsUpdate=true;
    }else if(fx.type==='tap'){
      fx.stream.visible=on;fx.rings.forEach(r=>r.visible=on);
      if(fx.pool)fx.pool.position.y=on?Math.min(.063,t*.017):0;
      if(!on)return;
      const [x,y,z]=fx.start,[tx,ty,tz]=fx.end;
      const waterY=ty+(fx.pool?.position.y||0);
      const m=(fx.matrix??=new THREE.Matrix4());
      for(let i=0;i<fx.stream.count;i++){
        const p=(t*2.32+i*.29)%1,a=i*2.399;
        const fall=.18*p+.82*p*p,sc=.0075+(i%4)*.0011;
        const ar=.0017+.018*p*p;
        m.makeScale(sc,.045+.027*p,sc).setPosition(x+(tx-x)*p+Math.cos(a)*ar,y+(waterY-y)*fall,z+(tz-z)*p+Math.sin(a)*ar);
        fx.stream.setMatrixAt(i,m);
      }
      fx.stream.instanceMatrix.needsUpdate=true;
      fx.rings.forEach((ring,i)=>{const f=(t*1.71+i*.5)%1;ring.position.y=waterY+.011+i*.001;ring.scale.setScalar(.18+f*.81);ring.material.opacity=.66*(1-f);});
    }else if(fx.type==='timer'){
      const flames=fx.flames;
      if(flames){
        fx.ovenLamp.visible=on;fx.pilot.material.color.setHex(on?0xffd68e:0x543f38);
        fx.panes[0].color.setHex(on?0xba8c68:0x55717d);
        fx.panes[1].emissive.setHex(on?0xbf5925:0x000000);
        fx.panes[1].emissiveIntensity=on?.32:0;
        flames.visible=on;
        if(on){
          const m=(fx.matrix??=new THREE.Matrix4());
          for(let i=0;i<flames.count;i++){
            const b=Math.floor(i/9),a=(i%9)/9*Math.PI*2,j=.5+.5*Math.sin(t*12+i*3.1),h=.025+.019*j;
            const x=(b<2?-.33:.33)+Math.cos(a)*.072,z=(b%2?.22:-.22)+Math.sin(a)*.072;
            m.makeScale(.011,h,.011).setPosition(x,.987+h*.66,z);flames.setMatrixAt(i,m);
          }
          flames.instanceMatrix.needsUpdate=true;
        }
      }
      const n=on?Math.max(0,30-Math.floor(t)):-1;
      if(fx.last===n)return;
      const code=[63,6,91,79,102,109,125,7,127,111],lit=new THREE.Color(0xa2ffd1),dark=new THREE.Color(0x345448);
      for(let i=0;i<14;i++){
        const num=i<7?Math.floor(n/10):n%10;
        fx.digits.setColorAt(i,n>=0&&(code[num]&(1<<(i%7)))?lit:dark);
      }
      fx.digits.instanceColor.needsUpdate=true;fx.last=n;
    }else if(fx.type==='fountain'){
      for(const part of [fx.drops,fx.splash,...fx.ripples,...fx.streams,...fx.surfaces,...fx.shimmers])part.visible=on;
      if(!on)return;
      const m=(fx.matrix??=new THREE.Matrix4()),v=(fx.vector??=new THREE.Vector3());
      const upperCount=fx.paths.length,spillCount=fx.spills.length;
      for(let i=0;i<fx.drops.count;i++){
        const upper=i<72,j=upper?i:i-72;
        const curves=upper?fx.paths:fx.spills,n=upper?upperCount:spillCount;
        const k=j%n, p=(t*(upper?1.46:1.19)+Math.floor(j/n)*.147+k*.081)%1;
        curves[k].getPoint(p,v);
        const r=upper?.0081+.0026*(i%3):.0069+.0024*(i%4);
        const drift=(upper?.010:.016)*Math.sin(i*2.18+t*7)*p;
        m.makeScale(r,r*(1+(upper?1.3:3.2)*p),r)
          .setPosition(v.x+drift,v.y,v.z+drift*.7);
        fx.drops.setMatrixAt(i,m);
      }
      fx.drops.instanceMatrix.needsUpdate=true;
      for(let i=0;i<fx.splash.count;i++){
        const u=i>=38,n=u?upperCount:spillCount,ang=(i%n)*Math.PI*2/n+(u?0:.28);
        const p=(t*1.39+i*.618)%1,fade=Math.pow(1-p,.7),a=i*2.3999;
        const hitR=u?.218:.478,swell=.011+.087*p;
        m.makeScale(.010*fade,.014*fade,.010*fade).setPosition(
          Math.cos(ang)*hitR+Math.cos(a)*swell,
          (u?1.075:.49)+.078*4*p*(1-p),
          Math.sin(ang)*hitR+Math.sin(a)*swell
        );
        fx.splash.setMatrixAt(i,m);
      }
      fx.splash.instanceMatrix.needsUpdate=true;
      for(const [i,ripple] of fx.ripples.entries()){
        const p=(t*1.22+i*.36)%1;
        ripple.scale.setScalar(.28+.72*p);
        ripple.material.opacity=.51*(1-p);
      }
      for(const [i,film] of fx.shimmers.entries())film.material.uniforms.uWaterTime.value=t+i*.36;
    }else if(fx.type==='lamp'){
      const warmth=on?Math.min(1,t/.54)*Math.min(1,t/.54):0;
      fx.shade.material.emissiveIntensity=.025+warmth*.54;
      fx.bulb.material.emissiveIntensity=.055+warmth*1.45;
      fx.point.visible=on;fx.point.intensity=warmth*13;
      if(fx.halo){fx.halo.visible=on;fx.halo.material.uniforms.uStrength.value=warmth*.27;}
      fx.switchMesh.material.color.setHex(on?0xe0af67:0x6e6a5f);
    }else if(fx.type==='candle'){
      const fade=on?Math.min(1,t/.36):0;
      fx.point.visible=on;fx.point.intensity=fade*(1.45+Math.sin(t*8.6)*.16);
      fx.flames.forEach((flame,i)=>{flame.visible=on;flame.scale.y=(1.5+.22*Math.sin(t*10.7+i*2.1))*fade;flame.rotation.z=.09*Math.sin(t*7.3+i);});
    }else if(fx.type==='tv'||fx.type==='pc'){
      fx.program.visible=on;fx.led.material.color.setHex(on?0xaadcae:0xe5a667);
      if(!on){fx.frame=-1;return;}
      const slot=Math.floor(t*15),key=slot+':'+program;
      if(!fx.ctx||fx.frame===key)return;
      fx.frame=key;
      drawScreenProgram(fx.ctx,fx.type,slot/15,program);
      fx.texture.needsUpdate=true;
    }else if(fx.type==='clinic-display'){
      fx.screen.visible=on;fx.pilot.material.color.setHex(on?0xa5d3ae:0xcba56f);
      if(!on){fx.frame=-1;return;}
      const frame=Math.floor(t*12);
      if(!fx.ctx||fx.frame===frame)return;
      fx.frame=frame;drawClinicDisplay(fx.ctx,frame/12,fx.mode);fx.texture.needsUpdate=true;
    }else if(fx.type==='window-view'){
      const slot=on?Math.floor(t*12):0,index=on?program:1,key=slot+':'+index;
      if(!fx.ctx||fx.frame===key)return;
      fx.frame=key;
      drawWindowView(fx.ctx,slot/12,{...(WINDOW_PREVIEWS[index]||WINDOW_PREVIEWS[1]),place:fx.place});
      fx.texture.needsUpdate=true;
    }
  },

  setShowerFlowVisible(spray,on) {
    spray.visible=on;
    const fx=spray.userData;
    for(const part of [fx.cores,fx.splash,fx.film,...(fx.rings||[])])if(part)part.visible=on;
  },

  waterFilm(radius,x,y,z,kind=0) {
    const material=new THREE.ShaderMaterial({
      uniforms:{uWaterTime:{value:0},uWaterKind:{value:kind}},
      transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:`
        varying vec2 surfaceUv;
        void main(){
          surfaceUv=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
        }
      `,
      fragmentShader:`
        uniform float uWaterTime;
        uniform float uWaterKind;
        varying vec2 surfaceUv;
        void main(){
          const float tau=6.2831853;
          vec2 p=(surfaceUv-.5)*2.;
          float r=length(p),a=atan(p.y,p.x),t=uWaterTime*tau;
          float edges=1.-smoothstep(.46,1.,r);
          float weave=sin(p.x*26.+sin(p.y*22.+t)*1.7-t)*sin(p.y*22.+cos(p.x*20.-t)*2.+t);
          float ripple=pow(max(0.,cos(r*38.-t*2.+sin(a*6.+t)*.26)),12.);
          float bright=pow(max(0.,weave),7.);
          float splash=(.07+.16*edges)+ripple*.22+bright*.31;
          float alpha=mix(splash*edges,splash*(1.-smoothstep(.90,1.,r)),uWaterKind);
          vec3 base=mix(vec3(.25,.68,.79),vec3(.83,.99,1.),clamp(ripple*.49+bright*.91,0.,1.));
          gl_FragColor=vec4(base,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    const mesh=new THREE.Mesh(new THREE.CircleGeometry(radius,44),material);
    mesh.position.set(x,y,z);mesh.rotation.x=-Math.PI/2;
    mesh.renderOrder=2;mesh.userData.furnitureRayThrough=true;return mesh;
  },

  poseShowerSpray(spray,phase) {
    const data=spray.userData,matrix=(data.matrix??=new THREE.Matrix4());
    const ang0=phase*Math.PI*2;
    if(data.film)data.film.material.uniforms.uWaterTime.value=phase;
    if(data.rings)for(const [i,ring] of data.rings.entries()){
      const f=(phase*2+i*.394)%1;
      ring.scale.setScalar(.46+1.35*f);ring.material.opacity=.62*(1-f);
    }
    for(let i=0;i<spray.count;i++){
      const a=(i%21)*2.399963;
      const f=(phase+(i/21|0)*.22+(i%21)*.0313)%1;
      const spread=.023+.053*((i%7)/6)+.144*f*f;
      const travel=.28*f+.72*f*f,thin=.0077+(i%4)*.00125;
      const sway=Math.sin(ang0+a*1.2)*.014*f;
      matrix.makeScale(thin,.043+.078*f,thin)
        .setPosition(.23+Math.cos(a)*spread+sway,1.827-1.642*travel,-.05+Math.sin(a)*spread);
      spray.setMatrixAt(i,matrix);
    }
    spray.instanceMatrix.needsUpdate=true;
    if(data.cores){
      const q=(data.quat??=new THREE.Quaternion()),axis=(data.axis??=new THREE.Vector3(0,1,0));
      const dir=(data.dir??=new THREE.Vector3()),pos=(data.pos??=new THREE.Vector3()),scale=(data.scale??=new THREE.Vector3());
      for(let i=0;i<data.cores.count;i++){
        const a=(i%12)*2.399963,j=Math.floor(i/12),f=(j+.5)/4;
        const width=.041+.071*f, h=.191+.057*Math.sin(ang0+a+j);
        dir.set(Math.cos(a)*-.12,1,Math.sin(a)*-.12).normalize();q.setFromUnitVectors(axis,dir);
        pos.set(.23+Math.cos(a)*width,1.77-f*1.55,-.05+Math.sin(a)*width);
        scale.set(.0039,h,.0039);matrix.compose(pos,q,scale);data.cores.setMatrixAt(i,matrix);
      }
      data.cores.instanceMatrix.needsUpdate=true;
    }
    if(data.splash){
      for(let i=0;i<data.splash.count;i++){
        const a=i*2.399963,p=(phase*3+(i%29)*.087)%1,r=.07+(i%9)*.011+p*.094;
        const k=.007+.005*(1-p);
        matrix.makeScale(k,k*(1.2+p),k).setPosition(.23+Math.cos(a)*r,.138+4*p*(1-p)*(.034+(i%5)*.013),-.05+Math.sin(a)*r);
        data.splash.setMatrixAt(i,matrix);
      }
      data.splash.instanceMatrix.needsUpdate=true;
    }
  },

  updateWorldEffects(delta) {
    this.stepFurnitureMotion(delta);
    this.stepAnimatedDecor(delta);
    const spray=this.activeShower;
    if(spray && (!spray.parent?.parent || !spray.visible)){this.activeShower=null;}
    else if(spray && !this.settingsProvider?.()?.reducedMotion){
      const phase=((spray.userData.phase||0)+delta*1.6)%1;
      spray.userData.phase=phase;
      this.poseShowerSpray(spray,phase);
    }
    for (const particle of this.weatherParticles) {
      const { mesh, kind, speed, phase } = particle;
      mesh.position.y -= speed * delta;
      if (kind === 'snow' || kind === 'leaves' || kind === 'wind') {
        mesh.position.x += Math.sin(performance.now() * 0.0015 + phase) * delta * (kind === 'wind' ? 1.2 : 0.28);
        mesh.rotation.z += delta * (kind === 'leaves' ? 2 : 0.4);
      }
      if (mesh.position.y < -0.1) {
        mesh.position.y = randomBetween(4.4, 6.1);
        mesh.position.x = randomBetween(-5.2, 5.2);
        mesh.position.z = randomBetween(-3.4, 3.4);
      }
    }
    if (this.dreamGroup) {
      this.dreamGroup.rotation.y += delta * 0.08;
      this.dreamGroup.children.forEach((child, index) => { child.position.y += Math.sin(performance.now() * 0.0018 + index) * delta * 0.12; child.rotation.y += delta * 0.25; });
    }
  },


  semanticStaticObjects(room = this.roomId, species = 'dog') {
    const normalize = (object) => ({
      requiredOrientation: null,
      occupancy: null,
      cooldown: 0,
      animationMapping: {},
      needEffects: {},
      emotionalEffects: {},
      memoryEvents: [],
      collisionBounds: null,
      surfaceSize: object.surfaceSize ?? null,
      surfaceYaw: object.surfaceYaw ?? null,
      surfaceMargin: Number.isFinite(Number(object.surfaceMargin)) ? Number(object.surfaceMargin) : 0.06,
      navigationCost: 1,
      movable: object.type === 'movable',
      canBecomeDirty: ['bed', 'toy', 'soil', 'bench'].includes(object.type),
      canBecomeDamaged: object.type === 'movable',
      ...object,
      room,
      position: object.approach
    });
    const shared = [
      { id: 'player-space', type: 'player', approach: [0, 1.75], actions: ['seek-player', 'request-affection'], exclusive: false },
      { id: 'quiet-corner', type: 'quiet', approach: [-2.5, 1.6], actions: ['seek-solitude', 'hide'], exclusive: true }
    ];
    const roomMap = {
      living: [
        { id: 'living-window', type: 'window', approach: [1.65, -2.65], actions: ['window-watch', 'investigate-sound'], exclusive: true },
        { id: 'living-door', type: 'door', approach: [4.2, -1.5], actions: ['wait-door', 'investigate-sound'], exclusive: true }
      ],
      bedroom: [
        { id: 'bedroom-window', type: 'window', approach: [0.8, -2.6], actions: ['window-watch', 'investigate-sound'], exclusive: true }
      ],
      garden: [
        { id: 'garden-tree', type: 'tree', approach: [-5.85, -2.8], actions: ['scratch', 'investigate-sound'], exclusive: true },
        { id: 'garden-scent', type: 'scent', approach: [0.4, -1.8], actions: ['follow-scent', 'investigate-object'], exclusive: true },
        { id: 'garden-dig', type: 'soil', approach: [2.1, -1.65], actions: ['dig', 'follow-scent'], species: ['dog'], exclusive: true },
        { id: 'garden-insects', type: 'target', approach: [-0.7, 1.7], actions: ['chase-target', 'hunt'], exclusive: true }
      ],
      playroom: [
        { id: 'playroom-moving-target', type: 'target', approach: [1.2, 0.4], actions: ['chase-target', 'hunt'], exclusive: true }
      ],
      park: [
        { id: 'park-leaves', type: 'target', approach: [1.5, -1.35], actions: ['chase-target', 'hunt'], exclusive: true },
        { id: 'park-dig', type: 'soil', approach: [3.0, 1.55], actions: ['dig', 'follow-scent'], species: ['dog'], exclusive: true },
        { id: 'park-scent', type: 'scent', approach: [0.1, 1.8], actions: ['follow-scent', 'investigate-object'], exclusive: true }
      ],
      training: [
        { id: 'training-wait', type: 'marker', approach: [0.2, -2], actions: ['wait-command', 'seek-player'], exclusive: true }
      ]
    };
    return [...shared, ...(roomMap[room] || [])]
      .filter((object) => !object.species || object.species.includes(species))
      .map(normalize);
  },

  furnitureSemanticEntries(object, room = this.roomId, species = 'dog') {
    if (!object || object.visible === false) return [];
    const item = object.userData?.furnitureItem || null;
    if (!item) return [];
    const definition = FURNITURE[item] || {};
    const kind = definition.kind || item;
    object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    if (!Number.isFinite(box.min.x) || !Number.isFinite(box.max.x)) return [];
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const scale = Math.max(0.01, (object.scale.x + object.scale.y + object.scale.z) / 3 || 1);
    const baseW = Number(definition.size?.[0]) || Math.max(0.8, size.x / scale);
    const baseD = Number(definition.size?.[1]) || Math.max(0.8, size.z / scale);
    const quat = new THREE.Quaternion();
    object.getWorldQuaternion(quat);
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(quat).setY(0);
    if (forward.lengthSq() < 1e-4) forward.set(0, 0, 1); else forward.normalize();
    const yaw = Math.atan2(forward.x, forward.z);
    const sourceId = object.userData?.defaultFurnitureId || object.userData?.decorationId || item;
    const topY = box.max.y + 0.02;
    const toWorld = (x = 0, y = 0, z = 0) => object.localToWorld(new THREE.Vector3(x, y, z));
    const entries = [];
    const addEntry = (suffix, type, approachLocal, actions, options = {}) => {
      const approachWorld = Array.isArray(approachLocal) ? toWorld(...approachLocal) : center.clone().add(forward.clone().multiplyScalar(size.z * 0.45 + 0.38));
      const interactionWorld = Array.isArray(options.interactionLocal) ? toWorld(...options.interactionLocal) : (options.interaction ? new THREE.Vector3(...options.interaction) : center.clone());
      const payload = {
        id: `${sourceId}:${suffix}`,
        type,
        approach: [approachWorld.x, approachWorld.z],
        interaction: interactionWorld ? [interactionWorld.x, interactionWorld.z] : undefined,
        actions,
        exclusive: true,
        room,
        species: options.species,
        surfaceY: options.surfaceY,
        surfaceSize: options.surfaceSize,
        surfaceYaw: options.surfaceYaw,
        surfaceMargin: options.surfaceMargin,
        trainingTraversal: options.trainingTraversal
          ? {
              ...options.trainingTraversal,
              points: Array.isArray(options.trainingTraversal.points)
                ? options.trainingTraversal.points.map(([x = 0, y = 0, z = 0]) => {
                    const world = toWorld(x, y, z);
                    return { x: world.x, y: world.y, z: world.z };
                  })
                : []
            }
          : null
      };
      entries.push(payload);
    };

    if (kind === 'bed') {
      addEntry('bed', 'bed', [0, 0, baseD * 0.84], ['sleep', 'bed-rest', 'hide', 'sleep-near-pet'], {
        interactionLocal: [0, Math.max(0.18, size.y / scale * 0.92), 0],
        surfaceY: topY,
        surfaceSize: [Math.max(0.8, size.x * 0.82), Math.max(0.6, size.z * 0.72)],
        surfaceYaw: yaw - Math.PI / 2,
        surfaceMargin: 0.1
      });
    } else if (kind === 'bowl') {
      const [foodX,waterX]=object.userData.feedingCenters||[-.23,.23];
      const approach=object.userData.feedingCenters ? .9 : .58;
      addEntry('food','food',[foodX,0,approach],['eat','ask-food','steal-food'],{interactionLocal:[foodX,.08,0]});
      addEntry('water','water',[waterX,0,approach],['drink','ask-water'],{interactionLocal:[waterX,.08,0]});
    } else if (kind === 'toy' || kind === 'ball-pit') {
      addEntry('toy', 'toy', [0, 0, baseD * 0.72], kind === 'ball-pit' ? ['toy-play', 'bring-toy', 'guard-object', 'chase-target', 'bed-rest'] : ['toy-play', 'bring-toy', 'guard-object']);
    } else if (kind === 'tunnel') {
      const tunnelActions = room === 'training' ? ['hide', 'investigate-object', 'toy-play', 'trained-command'] : ['hide', 'investigate-object', 'toy-play'];
      addEntry('hide', 'hide', [-baseW * 0.72, 0, 0], tunnelActions, room === 'training' ? {
        trainingTraversal: {
          kind: 'tunnel', animation: 'run', duration: 1450,
          points: [[-baseW * 0.78, 0, 0], [0, 0, 0], [baseW * 0.78, 0, 0]]
        }
      } : {});
    } else if (kind === 'cat-tree' || kind === 'bookshelf') {
      addEntry('perch', 'perch', [0, 0, baseD * 0.78], ['climb', 'high-rest', 'investigate-object'], {
        interactionLocal: [kind === 'cat-tree' ? 0.22 : 0, kind === 'cat-tree' ? 1.82 : 1.05, 0],
        species: ['cat'],
        surfaceY: topY,
        surfaceSize: kind === 'cat-tree' ? [Math.max(0.55, size.x * 0.58), Math.max(0.45, size.z * 0.48)] : [Math.max(0.8, size.x * 0.8), Math.max(0.45, size.z * 0.72)],
        surfaceYaw: yaw,
        surfaceMargin: 0.08
      });
    } else if (kind === 'post') {
      addEntry('scratch', 'tree', [0, 0, baseD * 0.8], ['scratch', 'investigate-object']);
    } else if (kind === 'bathtub') {
      addEntry('bath', 'rest', [0, 0, baseD * 0.8], ['bed-rest', 'investigate-object'], {
        interactionLocal: [0, 0.58, 0],
        surfaceY: 0.44,
        surfaceSize: [Math.max(0.9, size.x * 0.62), Math.max(0.48, size.z * 0.46)]
      });
    } else if (kind === 'sink' || kind === 'toilet' || kind === 'hamper' || kind === 'mirror' || kind === 'shower') {
      addEntry('bathroom', 'movable', [0, 0, baseD * 0.82], ['investigate-object', 'guard-object']);
    } else if (kind === 'bench' || kind === 'sofa' || kind === 'armchair') {
      const seat = object.userData.seatSurface;
      addEntry('rest', kind === 'bench' ? 'bench' : 'bed', [0, 0, baseD * 0.88], ['sunlight-rest', 'bed-rest', 'window-watch'], {
        interactionLocal: [0, seat ?? Math.max(0.18, size.y / scale * 0.72), 0],
        surfaceY: seat == null ? Math.max(0.3, box.min.y + size.y * 0.6) : toWorld(0, seat, 0).y,
        surfaceSize: [Math.max(0.7, size.x * 0.78), Math.max(0.45, size.z * 0.65)],
        surfaceYaw: yaw,
        surfaceMargin: 0.08
      });
    } else if (kind === 'low-table') {
      addEntry('puzzle', 'puzzle', [0, 0, baseD * 0.82], ['investigate-object', 'toy-play']);
    } else if (['dining-table', 'kitchen-island', 'desk', 'picnic-table'].includes(kind)) {
      addEntry('table', kind === 'picnic-table' ? 'bench' : 'table', [0, 0, baseD * 0.92], kind === 'picnic-table' ? ['sunlight-rest', 'guard-object', 'investigate-object'] : ['guard-object', 'investigate-object']);
      if (['dining-table', 'kitchen-island'].includes(kind)) {
        addEntry('perch', 'perch', [0, 0, baseD * 0.82], ['climb', 'high-rest'], {
          interactionLocal: [0, size.y / scale, 0],
          species: ['cat'],
          surfaceY: topY,
          surfaceSize: [Math.max(0.8, size.x * 0.82), Math.max(0.6, size.z * 0.72)],
          surfaceYaw: yaw,
          surfaceMargin: 0.08
        });
      }
    } else if (['hurdle', 'ramp', 'platform', 'weave-poles', 'jump-ring'].includes(kind)) {
      const jumpDistance = Math.max(1.35, baseD * 1.8 + 0.7);
      const traversalByKind = {
        hurdle: {
          kind: 'jump', animation: 'jump', duration: 920, jumpHeight: 0.78,
          points: [[0, 0, jumpDistance], [0, 0, 0], [0, 0, -jumpDistance]]
        },
        'jump-ring': {
          kind: 'jump', animation: 'jump', duration: 980, jumpHeight: 0.92,
          points: [[0, 0, jumpDistance], [0, 0, 0], [0, 0, -jumpDistance]]
        },
        ramp: {
          kind: 'ramp', animation: 'run', duration: 1650,
          points: [[-baseW * 0.72, 0, 0], [-baseW * 0.12, 0.48, 0], [baseW * 0.48, 0.9, 0], [baseW * 0.82, 0, 0]]
        },
        'weave-poles': {
          kind: 'weave', animation: 'run', duration: 2300,
          points: [[-baseW * 0.58, 0, 0.34], [-baseW * 0.34, 0, -0.34], [-baseW * 0.1, 0, 0.34], [baseW * 0.14, 0, -0.34], [baseW * 0.38, 0, 0.34], [baseW * 0.62, 0, -0.34]]
        },
        platform: {
          kind: 'platform', animation: 'jump', duration: 1450, jumpHeight: 0.48,
          points: [[0, 0, baseD * 0.92], [0, Math.max(0.42, size.y / scale), 0], [0, 0, -baseD * 0.92]]
        }
      };
      const traversal = traversalByKind[kind];
      addEntry('train', kind === 'platform' ? 'marker' : 'obstacle', traversal.points[0], ['trained-command', 'explore'], {
        animationMapping: { 'trained-command': traversal.animation },
        holdMapping: { 'trained-command': traversal.duration + 300 },
        trainingTraversal: traversal
      });
      if (kind === 'platform') {
        addEntry('rest', 'perch', [0, 0, baseD * 0.76], ['trained-command', 'high-rest'], {
          interactionLocal: [0, Math.max(0.28, size.y / scale), 0],
          surfaceY: topY,
          surfaceSize: [Math.max(0.8, size.x * 0.72), Math.max(0.6, size.z * 0.66)],
          surfaceYaw: yaw,
          surfaceMargin: 0.08
        });
      }
    } else if (['planter', 'fountain', 'pergola'].includes(kind)) {
      addEntry('garden', kind === 'fountain' ? 'water' : 'movable', [0, 0, baseD * 0.82], kind === 'fountain' ? ['investigate-object', 'ask-water'] : ['investigate-object', 'follow-scent']);
    } else if (['dresser', 'nightstand', 'media-console', 'wardrobe', 'pantry'].includes(kind)) {
      addEntry('storage', kind === 'pantry' ? 'cabinet' : 'movable', [0, 0, baseD * 0.86], ['investigate-object', 'guard-object', 'misbehave']);
    }
    return entries
      .filter((entry) => !entry.species || entry.species.includes(species))
      .map((entry) => ({
        requiredOrientation: null,
        occupancy: null,
        cooldown: 0,
        animationMapping: {},
        needEffects: {},
        emotionalEffects: {},
        memoryEvents: [],
        collisionBounds: null,
        navigationCost: 1,
        movable: entry.type === 'movable',
        canBecomeDirty: ['bed', 'toy', 'soil', 'bench'].includes(entry.type),
        canBecomeDamaged: entry.type === 'movable',
        ...entry,
        position: entry.approach
      }));
  },

  getSemanticEnvironmentObjects(room = this.roomId, species = 'dog') {
    const entries = this.semanticStaticObjects(room, species);
    if (room !== this.roomId) return entries;
    const seen = new Set(entries.map((entry) => entry.id));
    const append = (items = []) => {
      for (const item of items) {
        if (!item || seen.has(item.id)) continue;
        seen.add(item.id);
        entries.push(item);
      }
    };
    for (const object of this.defaultFurnitureObjects || []) {
      if (!object || object.visible === false || object.userData?.defaultFurnitureStored) continue;
      append(this.furnitureSemanticEntries(object, room, species));
    }
    for (const object of this.decorationGroup?.children || []) append(this.furnitureSemanticEntries(object, room, species));
    return entries;
  },

  syncSemanticAnchors(room = this.roomId) {
    if (room !== this.roomId) return;
    const objects = this.getSemanticEnvironmentObjects(room, 'dog');
    const bed = objects.find((entry) => entry.type === 'bed' && Array.isArray(entry.interaction));
    if (bed) {
      this.sleepAnchor.set(bed.interaction[0], 0, bed.interaction[1]);
      this.sleepSurfaceY = Number.isFinite(Number(bed.surfaceY)) ? Number(bed.surfaceY) : this.sleepSurfaceY;
      if (Array.isArray(bed.approach)) this.wakeAnchor.set(bed.approach[0], 0, bed.approach[1]);
      if (Number.isFinite(Number(bed.surfaceYaw))) this.sleepYaw = Number(bed.surfaceYaw);
    }
    const food = objects.find((entry) => entry.type === 'food' && Array.isArray(entry.interaction));
    if (food) {
      this.feedAnchor.set(food.interaction[0], 0, food.interaction[1]);
      if (Array.isArray(food.approach)) this.feedApproach.set(food.approach[0], 0, food.approach[1]);
    }
  },

  createDecorationMesh(item) {
    const group = new THREE.Group();
    const definition = FURNITURE[item] || {};
    const kind = definition.kind || item;
    const wood = new THREE.MeshStandardMaterial({ color: 0xa77656, roughness: 0.86 });
    const warm = new THREE.MeshStandardMaterial({ color: 0xe7a873, roughness: 0.82 });
    const accent = new THREE.MeshStandardMaterial({ color: 0x8cc7b8, roughness: 0.78 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xfff0d7, roughness: 0.9 });
    const green = new THREE.MeshStandardMaterial({ color: 0x6e9e72, roughness: 0.94 });
    const metal = new THREE.MeshStandardMaterial({ color: 0xc7cfd3, roughness: 0.48, metalness: 0.18 });
    const B=(...args)=>this.softFurnitureBox(...args);
    const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
    const C=(r1,r2,h,m,x,y,z,segments=16)=>{
      const part=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m);
      part.position.set(x,y,z);group.add(part);return part;
    };
    const addLegs = (width, depth, height = 0.65) => {
      group.add(this.furnitureFeet([-width * 0.42, width * 0.42].flatMap(x => [-depth * 0.38, depth * 0.38].map(z => [x,z])), height, 0.05, wood));
    };
    if (kind === 'bed') {
      group.add(this.softFurnitureBox(1.7, 0.28, 1.1, 0.05, warm, 0, 0.14, 0));
      group.add(this.softFurnitureBox(1.3, 0.18, 0.78, 0.065, accent, 0, 0.36, 0));
      group.add(this.softFurnitureBox(0.48, 0.14, 0.58, 0.055, cream, -0.48, 0.52, 0));
    } else if (kind === 'sofa') {
      const [w,d]=definition.size||[2.0,1.05];
      const sofa=this.addSofa(0,0,accent,cream,1,false);
      sofa.scale.set(w*.96/2.84,.92,d*.91/1.18);
      group.add(sofa);
    } else if (kind === 'armchair') {
      group.add(this.addArmchair(0, 0, accent, cream, 1, false, true));
    } else if (kind === 'low-table') {
      const [w,d]=definition.size||[1.3,1.3];
      const detail=this.addLowTable(0,0,wood,cream,false);detail.scale.set(w*.95/1.42,.89,d*.95/1.2);
      group.add(detail);
    } else if (kind === 'coffee-table') {
      const [w, d] = definition.size || [1.4, 1];
      group.add(this.softFurnitureBox(w * 0.92, 0.12, d * 0.88, 0.034, cream, 0, kind === 'low-table' ? 0.46 : 0.62, 0));
      addLegs(w, d, kind === 'low-table' ? 0.46 : 0.62);
    } else if (kind === 'media-console') {
      const [w, d] = definition.size || [1.8, 0.75];
      const rack = this.addMediaConsole(0, 0, wood, cream, warm, false);
      // Preserve the shop model width and keep the screen inside the placement bounds.
      rack.scale.set(w * 0.94 / 1.8, 1.46 / 1.405, d * 0.90 / 0.65);
      group.add(rack);
      group.userData.furnitureEffects=rack.userData.furnitureEffects;
      group.userData.furnitureClips=rack.userData.furnitureClips;
    } else if (kind === 'dresser' || kind === 'nightstand') {
      const [w,d]=definition.size||[1.5,.75];
      const night=kind==='nightstand';
      const dresser=this.addDresser(0,0,wood,cream,false,night?2:3);
      dresser.scale.set(w*.96/2.2,night?.64:.9,d*.87/.79);
      group.add(dresser);
      group.userData.furnitureClips=dresser.userData.furnitureClips;
    } else if (kind === 'pantry' || kind === 'wardrobe') {
      const [w,d]=definition.size||[1.5,.75];
      this.addKitchenCabinetBay(group,kind==='wardrobe'?'guarda-roupa':'despensa',0,.9,w*.94,1.8,d*.86,wood,cream,metal,accent);
    } else if (kind === 'bookshelf') {
      const [w, d] = definition.size || [1.5, .75];
      const h = kind === 'pantry' || kind === 'wardrobe' ? 1.8 : kind === 'bookshelf' ? 1.25 : kind === 'nightstand' ? .72 : 1.0;
      if (kind === 'bookshelf') {
        const rack = new THREE.Group();
        const planks = [
          [.94, .08, .90, 0, .04, 0], [.94, .08, .90, 0, h-.04, 0],
          [.07, h-.16, .90, -.435, h/2, 0], [.07, h-.16, .90, .435, h/2, 0],
          [.81, h-.16, .08, 0, h/2, -.40], [.81, .055, .87, 0, h*.36, 0], [.81, .055, .87, 0, h*.68, 0]
        ];
        planks.forEach(([pw,ph,pd,x,y,z]) => rack.add(this.softFurnitureBox(w*pw,ph,d*pd,.012,wood,w*x,y,d*z)));
        const books = new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1), cream, 12);
        const colors = [0xa86270,0x7baca2,0xe1b36d,0x827da6];
        for (let i=0; i<12; i++) {
          const row=Math.floor(i/4), slot=i%4, bh=h*(.135+.019*((i*7)%5));
          const base=[.08,h*.36+.0275,h*.68+.0275][row];
          books.setMatrixAt(i,new THREE.Matrix4().makeScale(w*(.076+.014*(i%3)),bh,d*.44).setPosition(w*(-.33+slot*.127),base+bh/2,d*.07));
          books.setColorAt(i,new THREE.Color(colors[i%4]));
        }
        if (item === 'trophy-shelf') {
          books.geometry.dispose();
          const gold=mat(0xe0b34d,.27,.58),silver=mat(0xbacce0,.26,.63),bronze=mat(0xcc8c57,.32,.46);
          const jade=mat(0x679d89,.22,.22),berry=mat(0x9a606b,.65),navy=mat(0x41687a,.69);
          const hardwood=mat(0x6f4938,.77),nameplate=mat(0xe7cd9f,.37,.39);
          const shelfY=[.08,h*.36+.0275,h*.68+.0275];
          const sets=[['cristal','escudo'],['roseta','pata'],['taca','estrela']];
          const place=(g,geo,m,x,y,z)=>{const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);g.add(mesh);return mesh;};
          const plate=(g,pts,m,y,z,depth=.016)=>{
            const shape=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
            return place(g,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,bevelSize:.005,bevelThickness:.004,curveSegments:12}),m,0,y,z);
          };
          const token=(g,r,m,x,y,z)=>{
            const q=place(g,new THREE.CylinderGeometry(r,r,.015,24),m,x,y,z);q.rotation.x=Math.PI/2;return q;
          };
          for(const [row,set] of sets.entries())for(const [col,key] of set.entries()){
            const trophy=new THREE.Group();trophy.name='premio-'+key;
            if(row===2)trophy.scale.setScalar(.89);
            trophy.position.set((col?1:-1)*w*.205,shelfY[row],d*.09+(col?.033:-.045));rack.add(trophy);
            const awardMat={cristal:jade,escudo:bronze,roseta:berry,pata:silver,taca:gold,estrela:gold}[key];
            if(key==='cristal'){
              trophy.add(B(.248,.043,.19,.014,hardwood,0,.0215,0),B(.155,.032,.129,.014,silver,0,.055,0));
              const crystal=place(trophy,new THREE.CylinderGeometry(.079,.061,.139,6),jade,0,.135,0);crystal.rotation.y=.34;
              place(trophy,new THREE.ConeGeometry(.079,.08,6),jade,0,.242,0).rotation.y=.34;
              const facet=token(trophy,.036,silver,0,.131,.072);facet.scale.x=.81;
            }else{
              trophy.add(B(.243,.045,.171,.014,hardwood,0,.0225,0),B(.215,.021,.148,.01,awardMat,0,.053,0));
              if(key==='taca'){
                const lathe=new THREE.LatheGeometry([[0,.058],[.071,.058],[.071,.075],[.033,.087],[.024,.108],[.03,.136],[.068,.166],[.089,.22],[.095,.274],[.082,.283],[.076,.269],[.069,.219],[.045,.176],[.019,.149],[0,.149]].map(([r,y])=>new THREE.Vector2(r,y)),24);
                place(trophy,lathe,gold,0,0,0);
                for(const v of [-1,1]){
                  const path=new THREE.CatmullRomCurve3([[.082,.244],[.124,.25],[.131,.211],[.110,.173],[.06,.164]].map(([x,y])=>new THREE.Vector3(v*x,y,0)));
                  place(trophy,new THREE.TubeGeometry(path,14,.011,7,false),gold,0,0,0);
                }
              }else if(key==='estrela'){
                trophy.add(B(.052,.124,.056,.012,bronze,0,.115,0));
                const star=Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.048:.108;return [Math.cos(a)*r,Math.sin(a)*r];});
                plate(trophy,star,gold,.205,-.008,.025);
                token(trophy,.029,bronze,0,.203,.024);
              }else if(key==='escudo'){
                trophy.add(B(.054,.119,.05,.01,silver,0,.12,-.008));
                const crest=[[-.094,.087],[.094,.087],[.080,-.021],[0,-.096],[-.080,-.021]];
                plate(trophy,crest,silver,.196,-.016,.022);
                plate(trophy,crest.map(([x,y])=>[x*.81,y*.81]),navy,.196,.011,.009);
                for(const x of [-.04,0,.04])trophy.add(B(.016,.062,.007,.003,gold,x,.207,.026));
              }else if(key==='roseta'){
                trophy.add(B(.029,.153,.04,.008,bronze,0,.13,-.009));
                for(const v of [-1,1])
                  plate(trophy,[[v*.01,.071],[v*.044,.071],[v*.066,-.045],[v*.037,-.033],[v*.022,-.058]],berry,.121,.01,.008);
                const lace=Array.from({length:40},(_,i)=>{const a=i*Math.PI/20,r=i%2?.077:.086;return [r*Math.cos(a),r*Math.sin(a)];});
                plate(trophy,lace,berry,.223,.014,.01);
                token(trophy,.060,bronze,0,.221,.031);token(trophy,.047,gold,0,.221,.042);
              }else{
                trophy.add(B(.058,.115,.05,.012,bronze,0,.108,-.003));
                token(trophy,.095,silver,0,.212,.011);token(trophy,.079,navy,0,.212,.021);
                const pad=token(trophy,.036,gold,0,.197,.033);pad.scale.x=1.16;
                for(const [x,y] of [[-.04,.23],[-.017,.251],[.017,.251],[.04,.23]])token(trophy,.0125,gold,x,y,.034);
              }
            }
            trophy.add(B(.124,.022,.007,.004,nameplate,0,.024,.088));
            for(const x of [-.032,.032])trophy.add(B(.009,.009,.006,.002,hardwood,x,.024,.093));
          }
          for(const x of [-w*.405,w*.405])for(const y of [.128,h*.39,h*.71,h-.13])
            rack.add(B(.039,.033,.013,.006,nameplate,x,y,d*.446));
          for(const y of [h*.36,h*.68])rack.add(B(w*.797,.021,.019,.006,nameplate,0,y+.013,d*.43));
        } else {
          books.computeBoundingBox();
          rack.add(books);
        }
        group.add(rack);
      }
    } else if (kind === 'desk') {
      const [w, d] = definition.size || [1.8, 0.95];
      const desk = this.addDesk(0, 0, wood, cream, accent, false);
      // The built-in desk is larger; retain the shop tabletop width and depth.
      desk.scale.set((w - 0.1) / 2.1, 0.89 / 0.93, d - 0.1);
      group.add(desk);
      group.userData.furnitureEffects=desk.userData.furnitureEffects;
      group.userData.furnitureClips=desk.userData.furnitureClips;
    } else if (kind === 'dining-table' || kind === 'kitchen-island') {
      const [w, d] = definition.size || [2.2, 1.2];
      group.add(this.softFurnitureBox(w * .96, .18, d * .92, 0.049, kind === 'kitchen-island' ? cream : wood, 0, .9, 0));
      if (kind === 'kitchen-island') {
        group.add(B(w*.70,.083,d*.64,.028,wood,0,.045,0));
        group.add(B(w*.76,.72,d*.70,.041,accent,0,.43,0));
        for (const side of [-1,1]) {
          group.add(B(w*.338,.47,.044,.017,accent,side*w*.18,.356,d*.35));
          group.add(B(w*.338,.135,.044,.017,accent,side*w*.18,.675,d*.35));
          for(const y of [.53,.679]){
            group.add(B(w*.079,.036,.044,.013,metal,side*w*.18,y,d*.35+.026));
          }
        }
      } else {
        addLegs(w, d, .9);
        for(const side of [-1,1]){
          group.add(B(w*.80,.084,.075,.017,wood,0,.772,side*d*.344));
          group.add(B(.075,.084,d*.69,.017,wood,side*w*.40,.772,0));
        }
      }
    } else if (kind === 'stools') {
      for (const x of [-.38, .38]) {
        group.add(B(.42,.105,.42,.041,accent,x,.5875,0));
        group.add(B(.388,.045,.388,.027,wood,x,.526,0));
        for(const side of [-1,1]){
          for(const z of [-.133,.133]){
            group.add(B(.072,.52,.077,.016,wood,x+side*.133,.264,z));
            group.add(B(.077,.022,.082,.008,metal,x+side*.133,.011,z));
          }
          group.add(B(.264,.040,.044,.009,wood,x,.219,side*.133));
          group.add(B(.044,.040,.264,.009,wood,x+side*.133,.219,0));
        }
      }
    } else if (kind === 'post') {
      group.add(B(.75,.107,.75,.046,accent,0,.054,0));
      this.addSisalColumn(group,0,0,.096,1.151,.163,warm,wood,cream);
      for(const x of [-.278,.278])for(const z of [-.278,.278]){
        C(.025,.025,.018,metal,x,.104,z,12);
        group.add(B(.091,.027,.093,.014,wood,x,.014,z));
      }
      const cap=C(.207,.193,.053,wood,0,1.158,0,24);
      const pad=C(.182,.189,.029,cream,0,1.197,0,24);
      const pivot=new THREE.Group();pivot.name='bolinha-arranhador';pivot.position.set(.241,1.15,0);group.add(pivot,B(.115,.036,.061,.014,wood,.20,1.155,0));
      const string=new THREE.Mesh(new THREE.CylinderGeometry(.008,.009,.184,9),wood);string.position.y=-.087;pivot.add(string);
      const pom=new THREE.Mesh(new THREE.SphereGeometry(.058,14,10),accent);pom.position.y=-.201;pivot.add(pom);
      const patch=new THREE.Mesh(new THREE.TorusGeometry(.044,.006,8,18),cream);patch.position.set(0,-.201,.04);pivot.add(patch);
      group.userData.furnitureClips=[{name:'Balan\u00e7ar brinquedo',targets:[['bolinha-arranhador','z',.68]]}];
    } else if (kind === 'rug') {
      group.add(this.roundedRug((definition.size?.[0] || 2) * .95, (definition.size?.[1] || 1.4) * .95, 0xd6a6cb));
    } else if (kind === 'plant') {
      const plant=this.createPottedPlant(0xc78e63,true);
      group.add(plant);group.userData.furnitureClips=plant.userData.furnitureClips;
    } else if (kind === 'lamp') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(.218,.245,.062,18), metal);
      base.position.y=.031; group.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.034,.049,1.17,12), metal);
      pole.position.y=.60; group.add(pole);
      const shade = new THREE.Mesh(new THREE.LatheGeometry([[.31,.96],[.34,.96],[.34,.99],[.13,1.357],[.105,1.375],[.088,1.368],[.112,1.342],[.31,.99],[.31,.96]].map(([r,y])=>new THREE.Vector2(r,y)),24), cream);
      group.add(shade);
      const diffuser = new THREE.Mesh(new THREE.SphereGeometry(.077,12,8), warm);
      diffuser.position.y=1.139; group.add(diffuser);
      this.addLampEffect(group,shade,diffuser,[0,1.13,0]);
    } else if (kind === 'toy') {
      group.add(B(1.02,.085,.73,.031,wood,0,.043,0));
      for(const x of [-.477,.477])group.add(B(.068,.36,.73,.022,warm,x,.22,0));
      for(const z of [-.33,.33]){
        group.add(B(.89,.36,.065,.019,warm,0,.22,z));
        for(const y of [.143,.258])group.add(B(.92,.027,.079,.009,wood,0,y,z));
      }
      const lid=new THREE.Group();lid.name='tampa-brinquedos';lid.position.set(0,.407,-.338);group.add(lid);
      lid.add(B(1.08,.069,.77,.027,cream,0,.034,.338),B(.2,.041,.075,.015,metal,0,.081,.58));
      for(const x of [-.31,.31])group.add(B(.126,.063,.095,.016,metal,x,.4,-.338));
      for(const [x,z,m] of [[-.29,.09,accent],[.08,-.09,mat(0xce8c9e)],[.29,.12,cream]]){
        const toy=new THREE.Mesh(new THREE.SphereGeometry(.105,12,8),m);toy.position.set(x,.184,z);group.add(toy);
      }
      const rope=new THREE.Mesh(new THREE.TorusKnotGeometry(.092,.024,36,7),accent);
      rope.rotation.x=Math.PI/2;rope.position.set(-.135,.134,-.147);group.add(rope);
      group.userData.furnitureClips=[{name:'Abrir e fechar a caixa',targets:[['tampa-brinquedos','x',-1.16]]}];
    } else if (kind === 'bowl') {
      const basin=this.bowlShellGeometry(.201,.16);
      group.userData.feedingEntries={};
      for(const [i,x] of [-.23,.23].entries()){
        const bowlGroup=new THREE.Group();bowlGroup.position.set(x,.054,0);group.add(bowlGroup);
        bowlGroup.add(new THREE.Mesh(basin,i===0?accent:cream));
        const contentGroup=new THREE.Group();contentGroup.position.y=.108;contentGroup.visible=false;bowlGroup.add(contentGroup);
        group.userData.feedingEntries[i===0?'food':'water']={bowlGroup,contentGroup,radius:.201,height:.16};
      }
      group.add(this.softFurnitureBox(.9,.054,.57,.02,wood,0,.027,0));
      this.addFeedingPreview(group,[-.23,.23],.201,.054,.16);
    } else if (kind === 'tunnel') {
      const shell=new THREE.Mesh(this.tunnelShellGeometry(.48,1.55),accent);
      shell.rotation.z=Math.PI/2;shell.position.y=.49;group.add(shell);
      for(const x of [-.775,0,.775]){
        const ring=new THREE.Mesh(new THREE.TorusGeometry(.48,x===0?.021:.055,8,28),cream);
        ring.rotation.y=Math.PI/2;ring.position.set(x,.49,0);group.add(ring);
      }
    } else if (kind === 'cat-tree') {
      group.add(B(1.2,.14,.94,.043,wood,0,.07,0));
      this.addSisalColumn(group,-.29,0,.12,1.27,.089,warm,wood,cream);
      this.addSisalColumn(group,.30,0,.12,1.82,.094,warm,wood,cream);
      group.add(B(1.05,.12,.75,.033,accent,-.1,1.25,0),B(.82,.12,.65,.034,cream,.28,1.82,0));
      for(const z of [-.267,.267])group.add(B(.78,.061,.065,.022,warm,.28,1.907,z));
      group.add(B(.085,.061,.55,.022,warm,.637,1.907,0));
      group.add(B(.38,.086,.33,.027,cream,-.38,.67,.15));
      group.add(B(.11,.16,.125,.019,wood,-.29,.585,.055));
    } else if (kind === 'ball-pit') {
      const liner=mat(0xeec49b,.95),rubber=mat(0xa47067,.92),piping=mat(0xb96658,.86);
      group.add(B(1.65,.118,1.25,.05,rubber,0,.059,0),B(1.438,.032,1.033,.019,liner,0,.121,0));
      const outline=[
        [.815,.615,.127,.090],[.825,.621,.13,.149],[.825,.621,.134,.363],
        [.81,.607,.131,.412],[.786,.585,.127,.433],[.73,.535,.112,.433],
        [.704,.505,.097,.404],[.697,.492,.087,.365],[.697,.492,.083,.133]
      ];
      const xy=[],index=[],n=24;
      for(const [hx,hz,rad,y] of outline)for(let corner=0;corner<4;corner++){
        const sx=corner===0||corner===3?1:-1,sz=corner<2?1:-1;
        for(let k=0;k<6;k++){
          const angle=(corner+k/5)*Math.PI*.5;
          xy.push(sx*(hx-rad)+Math.cos(angle)*rad,y,sz*(hz-rad)+Math.sin(angle)*rad);
        }
      }
      const fabricShell=new THREE.BufferGeometry();
      for(let i=0;i<outline.length-1;i++){
        const start=index.length;
        for(let j=0;j<n;j++){
          const k=(j+1)%n,a=i*n+j,b=i*n+k;
          index.push(a,a+n,b,b,a+n,b+n);
        }
        fabricShell.addGroup(start,index.length-start,i>=3&&i<=5?1:i>=6?2:0);
      }
      fabricShell.setAttribute('position',new THREE.Float32BufferAttribute(xy,3));
      fabricShell.setIndex(index);fabricShell.computeVertexNormals();
      group.add(new THREE.Mesh(fabricShell,[warm,piping,liner]));
      const balls=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),mat(0xffffff,.44),44);
      const palette=[0x79b9ac,0xffcb70,0xed8a85,0x85a2cb,0xd69cc7,0xf3dfb5];
      const samples=[];
      for(let row=0;row<5;row++)for(let col=0;col<7;col++){
        const i=row*7+col, r=.073+((i*17)%5)*.0034;
        samples.push([-.600+col*.187+(row%2?.042:0)+Math.sin(i*6.1)*.012,.137+r,-.366+row*.175+Math.cos(i*1.9)*.012,r]);
      }
      for(const [c,row] of [[1,0],[4,0],[5,1],[1,2],[3,2],[4,2],[1,3],[2,3],[5,3]]){
        const cell=[samples[row*7+c],samples[row*7+c+1],samples[(row+1)*7+c+(row%2)]];
        const x=cell.reduce((v,t)=>v+t[0],0)/3,z=cell.reduce((v,t)=>v+t[2],0)/3,r=.072+((c+row)%3)*.007;
        const y=Math.max(...cell.map(([bx,by,bz,br])=>by+Math.sqrt(Math.max(0,(br+r-.002)**2-(bx-x)**2-(bz-z)**2))));
        samples.push([x,y,z,r]);
      }
      for(const [i,[x,y,z,r]] of samples.entries()){
        balls.setMatrixAt(i,new THREE.Matrix4().makeScale(r,r,r).setPosition(x,y,z));
        balls.setColorAt(i,new THREE.Color(palette[(i*5+Math.floor(i/7))%palette.length]));
      }
      balls.computeBoundingBox();group.add(balls);
    } else if (kind === 'bathtub') {
      const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf8fbfc, roughness: 0.28, metalness: 0.02, clearcoat: 0.18 });
      const water = new THREE.MeshPhysicalMaterial({ color: 0x9edbec, transparent: true, opacity: 0.85, roughness: 0.12, depthWrite: false });
      const chrome = new THREE.MeshStandardMaterial({ color: 0xcbd6dc, roughness: 0.24, metalness: 0.55 });
      const fabric = new THREE.MeshStandardMaterial({ color: 0xf0c7b8, roughness: 0.94 });
      const loop = (halfX, halfZ, r, y) => {
        const points = [];
        for (let corner = 0; corner < 4; corner += 1) {
          const cx = (corner === 0 || corner === 3 ? 1 : -1) * (halfX - r);
          const cz = (corner < 2 ? 1 : -1) * (halfZ - r);
          for (let i = 0; i <= 5; i += 1) {
            const a = (corner + i / 5) * Math.PI / 2;
            points.push([cx + r * Math.cos(a), y, cz + r * Math.sin(a)]);
          }
        }
        return points;
      };
      const shell = [
        [0.94, 0.49, 0.23, 0.14], [1.01, 0.54, 0.24, 0.225], [1.055, 0.57, 0.245, 0.596],
        [1.09, 0.59, 0.25, 0.632], [1.057, 0.564, 0.25, 0.665], [0.92, 0.45, 0.21, 0.665],
        [0.89, 0.425, 0.198, 0.62], [0.775, 0.338, 0.17, 0.25], [0.72, 0.29, 0.15, 0.22]
      ].map((ring) => loop(...ring));
      const n = shell[0].length, coordinates = shell.flat(2), indices = [];
      for (let row = 0; row < shell.length - 1; row += 1) {
        for (let i = 0; i < n; i += 1) {
          const a = row * n + i, b = row * n + (i + 1) % n;
          indices.push(a, a + n, b, b, a + n, b + n);
        }
      }
      const floorCenter = coordinates.length / 3;
      coordinates.push(0, 0.22, 0, 0, 0.14, 0);
      for (let i = 0; i < n; i += 1) {
        indices.push((shell.length - 1) * n + i, floorCenter, (shell.length - 1) * n + (i + 1) % n);
        indices.push(i, (i + 1) % n, floorCenter + 1);
      }
      const shellGeo = new THREE.BufferGeometry();
      shellGeo.setAttribute('position', new THREE.Float32BufferAttribute(coordinates, 3));
      shellGeo.setIndex(indices);
      shellGeo.computeVertexNormals();
      const tub = new THREE.Mesh(shellGeo, porcelain);
      group.add(tub, this.furnitureFeet([[-0.78, -0.42], [-0.78, 0.42], [0.78, -0.42], [0.78, 0.42]], 0.18, 0.06, chrome));
      const poolCoords = loop(0.831, 0.379, 0.183, 0.412).flat();
      const poolIdx = [];
      poolCoords.push(0, 0.412, 0);
      for (let i = 0; i < n; i += 1) poolIdx.push(i, n, (i + 1) % n);
      const poolGeo = new THREE.BufferGeometry();
      poolGeo.setAttribute('position', new THREE.Float32BufferAttribute(poolCoords, 3));
      poolGeo.setIndex(poolIdx);
      poolGeo.computeVertexNormals();
      water.side=THREE.DoubleSide;
      const poolMesh=new THREE.Mesh(poolGeo,water);poolMesh.userData.furnitureRayThrough=true;
      poolMesh.userData.catalogEffectOnly=true;group.add(poolMesh);
      const fill=this.addFixtureWater(group,'agua-banheira',[.29,1.061,-.12],[.277,.415,-.08]);
      fill.pool=poolMesh;
      const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.009, 12), chrome);
      drain.position.set(0.50, 0.225, -0.04);
      group.add(drain, this.softFurnitureBox(0.39, 0.19, 0.25, 0.035, porcelain, 0.75, 0.724, -0.37));
      const faucetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.76, 0.82, -0.37), new THREE.Vector3(0.76, 1.07, -0.37),
        new THREE.Vector3(0.64, 1.20, -0.36), new THREE.Vector3(0.45, 1.21, -0.25),
        new THREE.Vector3(0.29, 1.08, -0.12)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(faucetCurve, 18, 0.029, 8, false), chrome));
      const knobs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.056, 0.05, 10),
        new THREE.MeshStandardMaterial({ roughness: 0.5 }), 2);
      [0.63, 0.88].forEach((x, i) => {
        knobs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.839, -0.38));
        knobs.setColorAt(i, new THREE.Color(i ? 0xeab6a6 : 0x8fcbe0));
      });
      knobs.instanceMatrix.needsUpdate = knobs.instanceColor.needsUpdate = true;
      knobs.computeBoundingBox();
      group.add(knobs,
        this.softFurnitureBox(0.50, 0.032, 0.17, 0.014, fabric, -0.44, 0.675, 0.501),
        this.softFurnitureBox(0.49, 0.27, 0.024, 0.01, fabric, -0.44, 0.556, 0.585));
    } else if (kind === 'toilet') {
      const porcelain=new THREE.MeshPhysicalMaterial({color:0xf9fbfc,roughness:.26,clearcoat:.17});
      const seatMat=new THREE.MeshStandardMaterial({color:0xe9eef1,roughness:.35});
      const chrome=new THREE.MeshStandardMaterial({color:0xc7d2d7,roughness:.28,metalness:.62});
      const pedestal=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.28,0],[.30,.038],[.22,.14],[.21,.29],[.255,.397],[0,.397]].map(([r,y])=>new THREE.Vector2(r,y)),27),porcelain);
      pedestal.scale.z=1.14;pedestal.position.z=.08;group.add(pedestal);
      const bowl=new THREE.Mesh(this.bowlShellGeometry(.345,.255),porcelain);
      bowl.position.set(0,.377,.088);bowl.scale.z=1.18;group.add(bowl);
      const seat=new THREE.Mesh(new THREE.TorusGeometry(.282,.036,9,30),seatMat);
      seat.rotation.x=-Math.PI/2;seat.scale.y=1.21;seat.position.set(0,.648,.088);group.add(seat);
      group.add(this.softFurnitureBox(.47,.22,.40,.081,porcelain,0,.43,-.262));
      group.add(this.softFurnitureBox(.62,.71,.29,.062,porcelain,0,.823,-.387));
      group.add(this.softFurnitureBox(.62,.074,.32,.031,seatMat,0,1.192,-.387));
      group.add(this.softFurnitureBox(.093,.031,.061,.013,chrome,.16,1.237,-.343));
      const hinge=new THREE.Group();hinge.name='tampa-privada';hinge.position.set(0,.674,-.207);group.add(hinge);
      const lid=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.312,0],[.333,.010],[.334,.033],[.314,.053],[0,.053]].map(([r,y])=>new THREE.Vector2(r,y)),32),porcelain);
      lid.scale.z=1.18;lid.position.set(0,.009,.295);hinge.add(lid);
      for(const x of [-.165,.165]){
        const knuckle=new THREE.Mesh(new THREE.CylinderGeometry(.031,.031,.095,12),chrome);
        knuckle.rotation.z=Math.PI/2;knuckle.position.set(x,.674,-.207);group.add(knuckle);
        group.add(this.softFurnitureBox(.092,.035,.08,.008,seatMat,x,.653,-.194));
      }
      group.userData.furnitureClips=[{name:'Abrir e fechar a tampa',targets:[['tampa-privada','x',-1.22]]}];
    } else if (kind === 'sink') {
      const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf9fcfd, roughness: 0.22, metalness: 0.02, clearcoat: 0.24 });
      const cabinetWood = new THREE.MeshStandardMaterial({ color: 0x9b6748, roughness: 0.82, metalness: 0.02 });
      const cabinetFace = new THREE.MeshStandardMaterial({ color: 0xb9d1d8, roughness: 0.48, metalness: 0.02 });
      const chrome = new THREE.MeshStandardMaterial({ color: 0xd2d9dd, roughness: 0.16, metalness: 0.75 });
      const darkChrome = new THREE.MeshStandardMaterial({ color: 0x65747c, roughness: 0.26, metalness: 0.6 });
      const towelMat = new THREE.MeshStandardMaterial({ color: 0xc2dce4, roughness: 0.94 });

      group.add(this.softFurnitureBox(1.5, 0.65, 0.62, 0.025, cabinetWood, 0, 0.42, 0));
      group.add(this.softFurnitureBox(1.5, 0.139, 0.06, 0.015, cabinetWood, 0, 0.751, 0.281));
      group.add(this.softFurnitureBox(1.5, 0.139, 0.054, 0.015, cabinetWood, 0, 0.751, -0.281));
      for (const x of [-0.35, 0.35]) {
        group.add(this.softFurnitureBox(0.66, 0.55, 0.045, 0.014, cabinetFace, x, 0.448, 0.335));
      }
      for (const x of [-0.09, 0.09]) {
        group.add(this.softFurnitureBox(0.035, 0.145, 0.04, 0.012, darkChrome, x, 0.46, 0.375));
      }
      group.add(this.furnitureFeet([[-0.58,-0.22],[-0.58,0.22],[0.58,-0.22],[0.58,0.22]], 0.12, 0.05, darkChrome));
      group.add(this.softFurnitureBox(1.58, 0.12, 0.08, 0.018, porcelain, 0, 0.96, -0.34));

      // The deck, rolled lip and bowl form one continuous porcelain surface.
      const segments = 48;
      const deckProfile = [
        [0.824,0.364,0.815,0,0,true],
        [0.84,0.38,0.834,0,0,true],
        [0.84,0.38,0.887,0,0,true],
        [0.823,0.363,0.905,0,0,true],
        [0.356,0.239,0.905,-0.16,0.02,false],
        [0.332,0.216,0.899,-0.16,0.02,false],
        [0.306,0.19,0.861,-0.16,0.02,false],
        [0.242,0.143,0.779,-0.16,0.02,false],
        [0.128,0.078,0.755,-0.16,0.02,false],
        [0.036,0.03,0.75,-0.16,0.02,false],
      ];
      const vertices = [], faces = [];
      deckProfile.forEach(([w,d,y,x,z,square], row) => {
        for (let i=0; i<segments; i++) {
          const theta = i * Math.PI * 2 / segments;
          const c = Math.cos(theta), s = Math.sin(theta);
          const radial = square ? (Math.abs(c)**16 + Math.abs(s)**16)**(-1/16) : 1;
          vertices.push(x + w*c*radial, y, z + d*s*radial);
          if (row === 0) continue;
          const a=(row-1)*segments+i, b=(row-1)*segments+(i+1)%segments;
          const k=row*segments+i, l=row*segments+(i+1)%segments;
          faces.push(a,k,b,b,k,l);
        }
      });
      const deck = new THREE.BufferGeometry();
      deck.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3));
      deck.setIndex(faces);
      deck.computeVertexNormals();
      group.add(new THREE.Mesh(deck, porcelain));
      const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.042,0.042,0.011,20), chrome);
      drain.position.set(-0.16,0.752,0.02);
      group.add(drain);
      const drainHole = new THREE.Mesh(new THREE.CircleGeometry(0.019,16), darkChrome);
      drainHole.rotation.x = -Math.PI/2;
      drainHole.position.set(-0.16,0.758,0.02);
      group.add(drainHole);

      // Compact gooseneck faucet made from a continuous tube, correctly aimed at the basin.
      const faucetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.38, 0.91, -0.2),
        new THREE.Vector3(0.38, 1.08, -0.2),
        new THREE.Vector3(0.3, 1.19, -0.18),
        new THREE.Vector3(0.12, 1.22, -0.12),
        new THREE.Vector3(-0.04, 1.13, -0.04)
      ]);
      const faucet = new THREE.Mesh(new THREE.TubeGeometry(faucetCurve, 30, 0.026, 10, false), chrome);
      group.add(faucet);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.09, 12), chrome);
      nozzle.position.set(-0.04, 1.085, -0.04);
      group.add(nozzle);
      this.addFixtureWater(group,'agua-pia',[-.04,1.035,-.04],[-.072,.802,-.002]);
      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.045, 16), chrome);
      baseRing.position.set(0.38, 0.92, -0.2);
      group.add(baseRing);
      const lever = this.box(0.035, 0.16, 0.035, darkChrome, 0.54, 1.0, -0.19);
      lever.rotation.z = -0.18;
      group.add(lever);
      const leverTip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), chrome);
      leverTip.position.set(0.56, 1.075, -0.19);
      group.add(leverTip);

      const soapBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 12), accent);
      soapBottle.position.set(0.62, 0.99, 0.16);
      group.add(soapBottle);
      group.add(this.box(0.1, 0.025, 0.025, chrome, 0.62, 1.105, 0.16));
      const toothbrushCup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.15, 14), cream);
      toothbrushCup.position.set(0.58, 0.96, -0.02);
      group.add(toothbrushCup);
      for (const x of [0.55, 0.61]) {
        const brush = this.box(0.018, 0.2, 0.018, x < 0.58 ? accent : warm, x, 1.08, -0.02);
        brush.rotation.z = x < 0.58 ? -0.08 : 0.08;
        group.add(brush);
      }
      group.add(this.box(0.5, 0.035, 0.035, chrome, -0.72, 0.62, 0.05));
      group.add(this.box(0.24, 0.3, 0.035, towelMat, -0.72, 0.46, 0.07));
    } else if (kind === 'shower') {
      const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff4fb, transparent: true, opacity: 0.32, roughness: 0.12, depthWrite: false });
      const chrome = new THREE.MeshStandardMaterial({ color: 0xc8d3d9, roughness: 0.25, metalness: 0.59 });
      const tile = new THREE.MeshStandardMaterial({ color: 0xeaf4f7, roughness: 0.9 });
      const grateMat = new THREE.MeshStandardMaterial({ color: 0x889eaa, roughness: 0.54 });
      group.add(this.softFurnitureBox(1.38, 0.12, 1.06, 0.04, tile, 0, 0.06, 0));
      const batch = (geo, material, transforms) => {
        const mesh = new THREE.InstancedMesh(geo, material, transforms.length);
        transforms.forEach(([x, y, z, w = 1, h = 1, d = 1], i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z)));
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingBox();
        group.add(mesh);
        return mesh;
      };
      const unit = new THREE.BoxGeometry(1, 1, 1);
      const sides=batch(unit,glass,[[0,1.075,-.489,1.218,1.88,.025],[-.618,1.075,.003,.025,1.88,.954],[.618,1.075,.003,.025,1.88,.954]]);
      sides.userData.furnitureRayThrough=true;
      const door=new THREE.Group();door.name='porta-boxe';door.userData.furnitureControl=door.name;
      door.position.set(-.296,0,.505);group.add(door);
      [1.994,.176].forEach(y=>group.add(B(1.257,.051,.073,.012,chrome,0,y,.489)));
      const fixed=B(.604,1.807,.02,.006,glass,.3,1.085,.459);
      fixed.userData.furnitureRayThrough=true;group.add(fixed);
      group.add(B(.025,1.833,.029,.006,chrome,.011,1.085,.459));
      const sliding=B(.569,1.778,.018,.005,glass,0,1.085,0);
      sliding.userData.furnitureRayThrough=true;sliding.renderOrder=1;door.add(sliding);
      for(const x of [-.285,.285])door.add(B(.022,1.817,.028,.006,chrome,x,1.085,0));
      for(const y of [.181,1.989])door.add(B(.584,.024,.028,.007,chrome,0,y,0));
      for(const y of [1.015,1.155])door.add(B(.039,.032,.065,.008,chrome,.205,y,.027));
      door.add(B(.036,.165,.029,.01,chrome,.205,1.085,.072));
      const rails = [
        [0,2.08,-0.50,1.34,0.04,0.06],[0,0.151,-0.50,1.34,0.06,0.06],
        [-0.64,2.08,0,0.04,0.04,1.06],[0.64,2.08,0,0.04,0.04,1.06],
        [-0.64,0.151,0,0.04,0.06,1.06],[0.64,0.151,0,0.04,0.06,1.06],
        [0.38,0.99,-0.432,0.22,0.22,0.085]
      ];
      for (const x of [-0.64,0.64]) for (const z of [-0.50,0.49]) rails.push([x,1.12,z,0.04,2.0,0.045]);
      batch(unit, chrome, rails);
      const pipePath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.38,0.99,-0.413),new THREE.Vector3(0.38,1.76,-0.413),
        new THREE.Vector3(0.38,1.96,-0.31),new THREE.Vector3(0.27,1.99,-0.11),
        new THREE.Vector3(0.23,1.925,-0.05)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(pipePath,16,0.025,8,false),chrome));
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.151,0.068,16),chrome);
      head.position.set(0.23,1.907,-0.05);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.126,0.126,0.014,16),grateMat);
      face.position.set(0.23,1.869,-0.05);
      const control = new THREE.Mesh(new THREE.CylinderGeometry(0.072,0.085,0.039,14),accent);
      control.rotation.x = Math.PI / 2;
      control.position.set(0.38,0.99,-0.375);
      const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.105,0.012,14),chrome);
      drain.position.set(0.18,0.123,-0.06);
      group.add(head,face,control,drain);
      batch(unit,grateMat,[-0.049,-0.024,0,0.024,0.049].map((x)=>[0.18+x,0.131,-0.06,0.011,0.006,0.13]));
      const makeFlowBatch=(geo,material,count,order)=>{
        const mesh=new THREE.InstancedMesh(geo,material,count);
        mesh.userData.furnitureRayThrough=true;mesh.frustumCulled=false;mesh.renderOrder=order;
        group.add(mesh);return mesh;
      };
      const drops=makeFlowBatch(new THREE.SphereGeometry(1,7,5),new THREE.MeshBasicMaterial({
        color:0xffffff,transparent:true,opacity:.77,depthWrite:false
      }),105,4);
      for(let i=0;i<drops.count;i++)drops.setColorAt(i,new THREE.Color(i%3?0xa6e9fc:0xe5faff));
      const cores=makeFlowBatch(new THREE.CylinderGeometry(.85,1,1,5),new THREE.MeshBasicMaterial({color:0x92deed,transparent:true,opacity:.39,depthWrite:false}),48,3);
      const splash=makeFlowBatch(new THREE.SphereGeometry(1,6,4),new THREE.MeshBasicMaterial({color:0xe5fcff,transparent:true,opacity:.68,depthWrite:false}),56,5);
      const rings=[];
      for(const [i,x,z] of [[0,.23,-.05],[1,.155,.024],[2,.295,-.095]]){
        const ring=new THREE.Mesh(new THREE.RingGeometry(.092,.103,32),new THREE.MeshBasicMaterial({color:0xc0f0fa,transparent:true,opacity:.55,depthWrite:false}));
        ring.rotation.x=-Math.PI/2;ring.position.set(x,.138+i*.001,z);ring.renderOrder=3;ring.userData.furnitureRayThrough=true;
        group.add(ring);rings.push(ring);
      }
      const film=this.waterFilm(.303,.229,.132,-.05);film.scale.y=.85;group.add(film);
      Object.assign(drops.userData,{cores,splash,rings,film});
      this.poseShowerSpray(drops,.16);this.setShowerFlowVisible(drops,false);
      group.userData.showerDrops=drops;
      const knob=new THREE.Group();knob.name='registro-chuveiro';knob.position.copy(control.position);
      control.position.set(0,0,0);group.remove(control);knob.add(control);
      knob.add(B(.03,.09,.025,.009,chrome,0,.049,.022));group.add(knob);
      for(const z of [-.481,.481])group.add(B(1.28,.044,.066,.017,tile,0,.128,z));
      for(const x of [-.625,.625])group.add(B(.063,.044,1.01,.016,tile,x,.128,0));
      group.userData.furnitureClips=[
        {name:'Abrir e fechar a porta de correr',id:'porta-boxe',controlOnly:true,targets:[['porta-boxe','px',.588]]},
        {name:'Girar registro',targets:[['registro-chuveiro','z',-.97]]}
      ];
    } else if (kind === 'hamper') {
      const wicker=new THREE.MeshStandardMaterial({color:0xaf805b,roughness:.94});
      const cane=new THREE.MeshStandardMaterial({color:0xceaa7e,roughness:1});
      const liner=new THREE.MeshStandardMaterial({color:0xebdaca,roughness:.97});
      group.add(this.softFurnitureBox(.75,.092,.59,.031,wicker,0,.046,0));
      for(const x of [-.363,.363])group.add(this.softFurnitureBox(.069,.72,.63,.021,wicker,x,.41,0));
      for(const z of [-.289,.289])group.add(this.softFurnitureBox(.68,.72,.072,.02,wicker,0,.41,z));
      for(const x of [-.326,.326])group.add(this.softFurnitureBox(.029,.62,.55,.012,liner,x,.373,0));
      for(const z of [-.252,.252])group.add(this.softFurnitureBox(.65,.62,.026,.011,liner,0,.373,z));
      const weave=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),cane,80);let i=0;
      const strand=(w,h,d,x,y,z)=>weave.setMatrixAt(i++,new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
      for(let row=0;row<8;row++){
        const y=.127+row*.079;
        for(const sign of [-1,1]){
          for(let col=0;col<3;col++)strand(.217,.056,.027,(col-1)*.23+(row%2?.022:-.022),y,sign*.322);
          strand(.026,.056,.27,sign*.394,y,-.144);
          strand(.026,.056,.27,sign*.394,y,.147);
        }
      }
      weave.count=i;weave.computeBoundingBox();group.add(weave);
      for(const z of [-.292,.292])group.add(this.softFurnitureBox(.802,.068,.07,.02,wood,0,.759,z));
      for(const x of [-.373,.373])group.add(this.softFurnitureBox(.065,.068,.62,.021,wood,x,.759,0));
      for (const [x,y,z,color] of [[-.17,.184,.075,0x9dc9d8],[.141,.225,-.076,0xf0b6aa]]) {
        const cloth=this.softFurnitureBox(.30,.16,.31,.056,new THREE.MeshStandardMaterial({color,roughness:1}),x,y,z);
        cloth.rotation.y=x*.7;group.add(cloth);
      }
      const pivot=new THREE.Group();pivot.name='tampa-cesto';pivot.position.set(0,.801,-.303);group.add(pivot);
      pivot.add(this.softFurnitureBox(.838,.063,.69,.030,cane,0,.025,.309));
      pivot.add(this.softFurnitureBox(.27,.037,.067,.012,wood,0,.075,.55));
      for(const x of [-.233,.233])group.add(this.softFurnitureBox(.091,.045,.077,.013,wood,x,.786,-.302));
      group.userData.furnitureClips=[{name:'Abrir e fechar o cesto',targets:[['tampa-cesto','x',-1.23]]}];
    } else if (kind === 'mirror') {
      const bronze=mat(0xb99763,.32,.57),back=mat(0x7b674d,.66),glass=mat(0xcce5ee,.11,.29);
      const disk=(r,d,m,y,z)=>{
        const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,44),m);
        mesh.rotation.x=Math.PI/2;mesh.position.set(0,y,z);group.add(mesh);
      };
      disk(.469,.055,back,.92,-.018);
      disk(.44,.019,glass,.92,.016);
      for(const [r,t,z] of [[.456,.021,.026],[.43,.006,.029]]){
        const frame=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,44),bronze);
        frame.position.set(0,.92,z);group.add(frame);
      }
      group.add(B(.68,.052,.145,.022,wood,0,.39,.013),B(.52,.039,.033,.009,bronze,0,.421,.068));
      for(const x of [-.215,.215])group.add(B(.069,.146,.069,.014,bronze,x,.333,-.023));
      const haze=new THREE.Mesh(new THREE.ShapeGeometry((()=>{
        const s=new THREE.Shape();s.moveTo(-.32,.16);s.lineTo(.08,.385);s.lineTo(.174,.352);s.lineTo(-.368,.056);s.closePath();return s;
      })()),new THREE.MeshBasicMaterial({color:0xffffff,opacity:.19,transparent:true,depthWrite:false}));
      haze.position.set(0,.92,.027);group.add(haze);
    } else if (kind === 'bath-stool') {
      const cushion=mat(0x9dcbd7,.96),seam=mat(0x679cae,.91);
      const seat=C(.409,.431,.085,wood,0,.498,0,28);seat.scale.z=.81;
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.376,.014,8,28),seam);ring.rotation.x=-Math.PI/2;ring.position.y=.575;ring.scale.y=.81;group.add(ring);
      const pad=C(.369,.386,.085,cushion,0,.58,0,28);pad.scale.z=.81;
      for(const x of [-.282,.282])for(const z of [-.215,.215]){
        const leg=C(.051,.039,.462,wood,x,.274,z);leg.rotation.z=Math.sign(x)*.09;
        C(.046,.048,.045,metal,x+Math.sign(x)*.021,.023,z,12);
      }
      for(const z of [-.215,.215])group.add(B(.58,.045,.056,.011,wood,0,.22,z));
      for(const x of [-.282,.282])group.add(B(.056,.045,.43,.011,wood,x,.22,0));
    } else if (kind === 'towel-rack') {
      const steel=mat(0xbecace,.26,.61);
      const bar=C(.023,.023,1.035,steel,0,.88,.075);bar.rotation.z=Math.PI/2;
      for(const s of [-1,1]){
        group.add(B(.101,.151,.036,.014,steel,s*.49,.88,-.055));
        const arm=C(.021,.021,.142,steel,s*.49,.88,.01);arm.rotation.x=Math.PI/2;
      }
      for(const [x,w,h,color] of [[-.232,.431,.456,0x8fc2d5],[.229,.38,.374,0xf1b3aa]]){
        const fabric=mat(color,.97),border=mat(color,.94);border.color.multiplyScalar(.82);
        const profile=[[.052,.88],[.055,.91],[.081,.918],[.105,.897],[.108,.87],[.11,.88-h]];
        const xyz=[],index=[];
        for(let i=0;i<=10;i++)for(const [z,y] of profile)xyz.push(x+w*(i/10-.5),y,z+.009*Math.cos(i*1.76));
        const n=profile.length;
        for(let i=0;i<10;i++)for(let j=0;j<n-1;j++){const a=i*n+j;index.push(a,a+n,a+1,a+1,a+n,a+n+1);}
        const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));geo.setIndex(index);geo.computeVertexNormals();
        fabric.side=THREE.DoubleSide;group.add(new THREE.Mesh(geo,fabric));
        group.add(B(w,.029,.018,.006,border,x,.898-h,.11),B(w,.015,.016,.004,cream,x,.935-h,.11));
      }
    } else if (kind === 'bath-cabinet') {
      for(const x of [-.703,.703])group.add(this.softFurnitureBox(.074,1.42,.58,.023,wood,x,.71,0));
      for(const y of [.047,1.372])group.add(this.softFurnitureBox(1.46,.095,.58,.026,wood,0,y,0));
      group.add(this.softFurnitureBox(1.34,1.262,.046,.015,wood,0,.708,-.256));
      group.add(this.softFurnitureBox(1.34,.052,.487,.016,accent,0,.689,.014));
      for(const side of [-1,1]){
        const door=new THREE.Group();door.name=side<0?'porta-esquerda':'porta-direita';
        door.position.set(side*.688,.725,.303);group.add(door);
        door.add(this.softFurnitureBox(.664,1.207,.059,.024,cream,-side*.325,0,0));
        door.add(this.softFurnitureBox(.045,.173,.042,.014,metal,-side*.601,.015,.04));
      }
      for(const [x,y,z,color] of [[-.39,.734,.07,0xa4c5ce],[.22,.112,.02,0xe9af9e],[.46,.112,.02,0xacc9ad]]){
        const material=new THREE.MeshStandardMaterial({color,roughness:.94});
        group.add(this.softFurnitureBox(x<0?.42:.20,x<0?.078:.162,.28,.034,material,x,y+(x<0?.029:.069),z));
      }
      group.userData.furnitureClips=[{name:'Abrir e fechar o armário',targets:[['porta-esquerda','y',-1.12],['porta-direita','y',1.12]]}];
    } else if (kind === 'bath-mat') {
      group.add(this.roundedRug(1.7, 1.0, 0x9fcbd7, true));
    } else if (kind === 'bench') {
      const bench = item === 'trainer-bench' ? this.createTrainerBench() : this.createSimpleBench();
      group.add(bench);
      group.userData.seatSurface = bench.userData.seatSurface;
    } else if (kind === 'planter') {
      group.add(this.buildFlowerTrough(wood,accent,cream));
    } else if (kind === 'fountain') {
      const stone=mat(0x93a29e,.88),rimMat=mat(0xcab997,.62),deckMat=mat(0x637c76,.87);
      const water=new THREE.MeshPhysicalMaterial({color:0x58afbe,roughness:.2,clearcoat:.62,metalness:.03});
      const foam=new THREE.MeshBasicMaterial({color:0xdafaf7,transparent:true,opacity:.81,depthWrite:false});
      C(.55,.66,.10,deckMat,0,.05,0,12);
      C(.485,.505,.056,stone,0,.125,0,24);
      C(.192,.259,.127,stone,0,.178,0,18);
      const surfaces=[],streams=[],shimmers=[];
      for(const [r,h,y] of [[.622,.315,.224],[.32,.184,.91]]){
        const shell=new THREE.Mesh(this.bowlShellGeometry(r,h),stone);shell.position.y=y;group.add(shell);
        const top=y+h*.851;
        surfaces.push(C(r*.882,r*.882,.011,water,0,top,0,44));
        const film=this.waterFilm(r*.874,0,top+.007,0,1);shimmers.push(film);group.add(film);
        for(const k of [.94,.985]){
          const lip=new THREE.Mesh(new THREE.TorusGeometry(r*k,.011,7,36),rimMat);
          lip.rotation.x=Math.PI/2;lip.position.y=y+h*(k>.96?.984:.945);group.add(lip);
        }
      }
      C(.107,.145,.64,stone,0,.615,0,20);
      for(const y of [.468,.885])C(.144,.145,.052,rimMat,0,y,0,20);
      C(.045,.071,.186,rimMat,0,1.07,0,20);
      C(.043,.06,.034,deckMat,0,1.16,0,16);
      const paths=[],spills=[];
      const clearJet=new THREE.MeshPhysicalMaterial({color:0x7dd3e6,transparent:true,opacity:.57,roughness:.16,clearcoat:.54,depthWrite:false});
      const gleam=new THREE.MeshBasicMaterial({color:0xc1f8fd,transparent:true,opacity:.47,depthWrite:false});
      const spillMat=new THREE.MeshPhysicalMaterial({color:0x9de3ed,transparent:true,opacity:.36,roughness:.2,depthWrite:false});
      const cur=(a,coords)=>new THREE.CatmullRomCurve3(coords.map(([r,y])=>new THREE.Vector3(r*Math.cos(a),y,r*Math.sin(a))));
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        paths.push(cur(a,[[.026,1.153],[.085,1.244],[.139,1.267],[.181,1.208],[.219,1.074]]));
      }
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5+.28;
        spills.push(cur(a,[[.275,1.085],[.335,1.077],[.386,.985],[.436,.771],[.478,.491]]));
      }
      const batchTubes=(curves,material,radius,order,lift=0)=>{
        const pos=[],normal=[],indices=[];
        for(const curve of curves){
          const part=new THREE.TubeGeometry(curve,18,radius,7,false);
          const off=pos.length/3;
          for(const x of part.attributes.position.array)pos.push(x);
          for(const x of part.attributes.normal.array)normal.push(x);
          for(const x of part.index.array)indices.push(off+x);
          part.dispose();
        }
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geo.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));geo.setIndex(indices);
        const mesh=new THREE.Mesh(geo,material);mesh.position.y=lift;mesh.renderOrder=order;
        group.add(mesh);streams.push(mesh);
      };
      batchTubes(paths,clearJet,.0125,2);
      batchTubes(paths,gleam,.0046,4,.006);
      batchTubes(spills,spillMat,.012,2);
      const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),foam,142);
      drops.frustumCulled=false;drops.renderOrder=5;group.add(drops);
      const splash=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),foam,63);
      splash.frustumCulled=false;splash.renderOrder=6;group.add(splash);
      const ripples=[];
      for(const [i,[r,y]] of [[.51,.501],[.40,.502],[.283,1.075],[.239,1.078]].entries()){
        const ripp=new THREE.Mesh(new THREE.RingGeometry(r-.010,r,44),foam.clone());
        ripp.rotation.x=-Math.PI/2;ripp.position.set(i===1?.056:0,y,0);ripp.renderOrder=4;group.add(ripp);ripples.push(ripp);
      }
      for(const obj of [...streams,...surfaces,drops,splash,...ripples])obj.userData.furnitureRayThrough=true;
      const effect={type:'fountain',auto:true,phase:0,drops,splash,ripples,paths,spills,streams,surfaces,shimmers};
      group.userData.furnitureEffects=[effect];
      group.userData.furnitureClips=[{name:'Jatos, gotas e ondas',interactive:false,effect:0,targets:[]}];
      this.animateFurnitureEffect(effect,.18);
    } else if (kind === 'pergola') {
      for (const sx of [-1,1]) for (const sz of [-1,1]) {
        const x=sx*.9,z=sz*.55;
        group.add(B(.14,1.9,.14,.025,wood,x,.95,z));
        group.add(B(.16,.104,.158,.014,metal,x,.052,sz*.517));
        const knee=B(.49,.086,.102,.017,wood,x-sx*.157,1.669,z);
        knee.rotation.z=-sx*.70;
        group.add(knee);
        const cross=B(.102,.086,.42,.016,wood,x,1.672,z-sz*.135);
        cross.rotation.x=sz*.73;
        group.add(cross);
      }
      for(let i=-2;i<=2;i+=1)group.add(B(2.2,.10,.12,.018,wood,0,1.90,i*.28));
      for(const x of [-.9,.9])group.add(B(.13,.12,1.19,.015,wood,x,1.806,0));
      for(const z of [-.55,.55])group.add(B(2.06,.111,.125,.014,wood,0,1.805,z));
    } else if (kind === 'picnic-table') {
      group.add(this.buildPicnicFurniture(wood,cream));
    } else if (kind === 'hurdle') {
      for(const s of [-1,1]){
        group.add(B(.21,.075,.43,.025,metal,s*.665,.038,0),B(.108,.865,.12,.02,wood,s*.665,.45,0));
        group.add(B(.154,.16,.16,.03,cream,s*.665,.81,0),B(.145,.13,.17,.02,metal,s*.665,.71,0));
      }
      group.add(B(1.41,.107,.09,.026,accent,0,.752,0));
      [-.44,-.22,0,.22,.44].forEach(x=>group.add(B(.058,.09,.008,.003,cream,x,.752,.047)));
    } else if (kind === 'ramp') {
      const tread=mat(0x427b72,.94),rubber=mat(0x535d58,.92),sand=mat(0xf0d9a9,.91);
      // The training path climbs from negative X to positive X.
      const rise=.318,surface=x=>.558+rise*x,ang=Math.atan(rise);
      const end=1.088,thick=.115;
      const profile=new THREE.Shape([
        new THREE.Vector2(-end,surface(-end)-thick),new THREE.Vector2(end,surface(end)-thick),
        new THREE.Vector2(end,surface(end)),new THREE.Vector2(-end,surface(-end))
      ]);
      const deck=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{depth:.885,bevelEnabled:true,bevelSize:.009,bevelThickness:.008,bevelSegments:2}),accent);
      deck.position.z=-.4425;group.add(deck);
      for(const z of [-.416,.416]){
        const edge=B(2.246,.03,.050,.013,wood,0,.562,z);edge.rotation.z=ang;group.add(edge);
      }
      const pads=new THREE.InstancedMesh(new THREE.BoxGeometry(.086,.018,.747),tread,12);
      for(let i=0;i<12;i++){
        const x=-.974+i*(1.948/11);
        pads.setMatrixAt(i,new THREE.Matrix4().makeRotationZ(ang).setPosition(x,surface(x)+.009,0));
        pads.setColorAt(i,new THREE.Color(i===0||i===11?0xffdb8b:0xffffff));
      }
      pads.computeBoundingBox();group.add(pads);
      const fasteners=new THREE.InstancedMesh(new THREE.CylinderGeometry(.020,.02,.012,9),metal,8);
      let i=0;
      for(const x of [-.96,-.405,.405,.96])for(const z of [-.411,.411])
        fasteners.setMatrixAt(i++,new THREE.Matrix4().makeRotationZ(ang).setPosition(x,surface(x)+.03,z));
      fasteners.computeBoundingBox();group.add(fasteners);
      for(const x of [-.896,.896])for(const z of [-.316,.316]){
        const h=surface(x)-thick+.012;
        group.add(B(.139,h,.139,.024,wood,x,h/2,z),B(.214,.055,.21,.016,rubber,x,.0275,z));
        group.add(B(.18,.044,.171,.012,metal,x,h-.027,z));
      }
      for(const z of [-.316,.316]){
        group.add(B(1.894,.067,.083,.015,wood,0,.157,z));
        const start=new THREE.Vector3(-.85,.132,z),finish=new THREE.Vector3(.862,.674,z);
        const axis=finish.clone().sub(start),brace=B(.091,axis.length(),.075,.014,wood,0,0,z);
        brace.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
        brace.position.copy(start.add(finish).multiplyScalar(.5));group.add(brace);
      }
      for(const x of [-.896,.896])group.add(B(.106,.078,.704,.016,wood,x,.145,0));
      const tip=B(.092,.048,.746,.016,sand,-1.045,surface(-1.045)-.032,0);tip.rotation.z=ang;group.add(tip);
    } else if (kind === 'platform') {
      const rubber=mat(0x536a61,.97),top=mat(0x8bbbab,.93),raw=mat(0x80604a,.84);
      group.add(B(1.925,.12,1.356,.042,wood,0,.386,0),B(1.833,.057,1.282,.024,rubber,0,.46,0));
      group.add(B(1.765,.049,1.215,.031,top,0,.502,0));
      for(const x of [-.775,.775])for(const z of [-.529,.529]){
        group.add(B(.148,.348,.148,.029,wood,x,.174,z),B(.231,.061,.217,.021,rubber,x,.0305,z));
        group.add(B(.206,.053,.208,.014,metal,x,.321,z));
        const foot=B(.143,.067,.168,.019,raw,x,.071,z);group.add(foot);
      }
      for(const z of [-.529,.529]){
        group.add(B(1.67,.077,.096,.017,raw,0,.234,z));
        group.add(B(1.798,.053,.034,.011,accent,0,.409,z>0?.674:-.674));
      }
      for(const x of [-.775,.775])group.add(B(.094,.077,1.138,.016,raw,x,.234,0));
      const tiles=new THREE.InstancedMesh(new THREE.BoxGeometry(.175,.008,.046),cream,30);
      for(let i=0;i<30;i++){
        const col=i%6,row=Math.floor(i/6);
        tiles.setMatrixAt(i,new THREE.Matrix4().makeTranslation(-.682+col*.273,.531,-.442+row*.221));
      }
      tiles.computeBoundingBox();group.add(tiles);
      const inlay=new THREE.Mesh(new THREE.RingGeometry(.161,.176,32),mat(0x3d756b));
      inlay.rotation.x=-Math.PI/2;inlay.position.y=.5355;group.add(inlay);
      for(const z of [-.696,.696]){
        group.add(B(.299,.091,.025,.013,raw,0,.387,z<0?-.672:.672));
        const grip=new THREE.Mesh(new THREE.TorusGeometry(.095,.011,8,20,Math.PI),metal);
        grip.rotation.z=Math.PI;grip.position.set(0,.406,z);group.add(grip);
        for(const x of [-.094,.094])group.add(B(.035,.041,.04,.008,metal,x,.403,z));
      }
    } else if (kind === 'jump-ring') {
      for(const s of [-1,1]){
        group.add(B(.33,.086,.67,.029,metal,s*.697,.043,0));
        group.add(B(.105,1.15,.113,.026,wood,s*.697,.634,0));
        group.add(B(.22,.15,.128,.026,metal,s*.606,.86,0));
        group.add(B(.157,.115,.147,.024,cream,s*.501,.86,0));
      }
      const palette=[accent,cream,warm,cream];
      for(let i=0;i<8;i++){
        const grip=new THREE.Mesh(new THREE.TorusGeometry(.44,.067,10,8,Math.PI/4+.018),palette[i%4]);
        grip.rotation.z=i*Math.PI/4;grip.position.y=.86;group.add(grip);
      }
    } else if (kind === 'weave-poles') {
      const rubber=mat(0x5c7779);
      group.add(B(2.29,.062,.105,.022,metal,0,.035,0));
      const profiles=[[0,.052],[.091,.052],[.091,.09],[.055,.118],[.044,.156],[.044,.896],[.034,.921],[0,.925]];
      const geo=new THREE.LatheGeometry(profiles.map(([r,y])=>new THREE.Vector2(r,y)),14);
      for(let i=0;i<6;i++){
        const x=-1.015+i*.406;
        const pole=new THREE.Mesh(geo,i%2?accent:cream);pole.position.x=x;group.add(pole);
        for(const y of [.31,.61]) C(.048,.048,.058,i%2?cream:accent,x,y,0);
        if(i%2===0 || i===5)group.add(B(.25,.054,.65,.017,rubber,x,.027,0));
      }
    } else if (kind === 'cone-set') {
      const rubber=mat(0x665e58);
      const profiles=[[0,.025],[.121,.025],[.121,.048],[.103,.072],[.041,.335],[.026,.369],[.015,.369],[.017,.332],[.083,.073],[.102,.041],[0,.041]];
      const shell=new THREE.LatheGeometry(profiles.map(([r,y])=>new THREE.Vector2(r,y)),18);
      const stripe=new THREE.LatheGeometry([[.077,.184],[.065,.236]].map(([r,y])=>new THREE.Vector2(r,y)),18);
      for(let i=0;i<5;i++){
        const x=(i-2)*.215,z=i%2?-.17:.17;
        group.add(B(.216,.039,.218,.025,rubber,x,.02,z));
        for(const [geo,m] of [[shell,i%2?accent:warm],[stripe,cream]]){
          const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,0,z);group.add(mesh);
        }
      }
    } else {
      const [w,d]=definition.size || [1,1]; group.add(this.box(w,.55,d,warm,0,.28,0));
    }
    group.userData.furnitureItem = item;
    group.traverse((child) => {
      if(!child.isMesh)return;
      const clear=Boolean(child.userData.furnitureRayThrough);
      child.castShadow=!clear;child.receiveShadow=!clear;
      child.userData.occlusionCandidate=!clear;
    });
    return group;
  },

  validateDecorationPlacement(x, z, width, depth) {
    if (!this.scene || this.travelLocation) return true;
    const obstacle = { minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2, maxZ: z + depth / 2, dynamic: true, preview: true };
    this.obstacles.push(obstacle);
    try {
      const start = this.currentPet?.stage?.position?.clone?.() || new THREE.Vector3(0, 0, 0);
      const destinations = [
        new THREE.Vector3(0, 0, 0),
        this.feedApproach?.clone?.() || new THREE.Vector3(2.8, 0, -1.15),
        this.wakeAnchor?.clone?.() || new THREE.Vector3(-1.5, 0, -0.25),
        new THREE.Vector3(3.8, 0, 2.1),
        new THREE.Vector3(-3.8, 0, 2.1)
      ];
      return destinations.every((destination) => this.findPath(start, destination, 0.36).length > 0);
    } finally {
      const index = this.obstacles.indexOf(obstacle);
      if (index >= 0) this.obstacles.splice(index, 1);
    }
  },

  setDecorations(records = []) {
    this.decorationRecords = Array.isArray(records) ? records : [];
    this.obstacles = this.obstacles.filter((obstacle) => !obstacle.dynamic);
    if (this.decorationGroup?.parent) {
      this.decorationGroup.parent.remove(this.decorationGroup);
      this.disposeObject(this.decorationGroup);
    }
    this.decorationGroup = new THREE.Group();
    this.decorationGroup.name = 'player-decorations';
    const roomRecords = this.decorationRecords.filter((record) => record.room === this.roomId || (!record.room && this.roomId === 'living'));
    for (const record of roomRecords) {
      const object = this.createDecorationMesh(record.item);
      object.position.set(Number(record.x) || 0, clamp(Number(record.y) || 0, 0, 5.5), Number(record.z) || 0);
      object.rotation.y = Number(record.rotation) || 0;
      const scale = clamp(Number(record.scale) || 1, 0.55, 2.2);
      object.scale.setScalar(scale);
      object.userData.decorationId = record.id;
      this.decorationGroup.add(object);
      const [baseWidth, baseDepth] = FURNITURE[record.item]?.size || [1,1];
      const quarter = Math.abs(Math.sin(object.rotation.y));
      const width = (baseWidth * (1 - quarter) + baseDepth * quarter) * scale;
      const depth = (baseDepth * (1 - quarter) + baseWidth * quarter) * scale;
      if (FURNITURE[record.item]?.kind !== 'rug' && object.position.y < 0.65) this.obstacles.push({ minX: object.position.x-width/2, maxX: object.position.x+width/2, minZ: object.position.z-depth/2, maxZ: object.position.z+depth/2, dynamic: true });
    }
    this.environment.add(this.decorationGroup);
    this.syncSemanticAnchors?.();
    if (this.buildGizmoEnabled && this.buildSelectedDecorationId) this.selectDecorationForBuild?.(this.buildSelectedDecorationId);
  },

  setBodyLanguage(id = 'relaxed', intensity = 0.5) {
    const previous = this.bodyLanguageState?.id;
    this.bodyLanguageState = { id, intensity: clamp(intensity, 0, 1) };
    if (previous !== id) this.bodyLanguageClock = 0;
  },

  showScentTrail(secretId = null) {
    if (this.scentGroup) { this.scentGroup.removeFromParent(); this.disposeObject(this.scentGroup); this.scentGroup=null; }
    if (!this.currentPet) return;
    const targets = { 'buried-chest':[-2.4,1.6], 'toy-under-bed':[-3.1,-1.2], apparition:[2.7,1.5], 'shooting-star':[2.8,-1.2], 'secret-door':[4.0,-1.8], rainbow:[1.9,-1.8], 'hidden-picnic':[2.2,1.55] };
    const targetArray=targets[secretId] || [randomBetween(-3,3),randomBetween(-1.8,1.8)];
    const target=new THREE.Vector3(targetArray[0],0,targetArray[1]);
    const route=this.findPath(this.currentPet.stage.position.clone(),target);
    if(!route.length) return;
    const group=new THREE.Group();
    const material=new THREE.MeshBasicMaterial({color:0xb58cff,transparent:true,opacity:0.74});
    const points=[this.currentPet.stage.position.clone(),...route];
    for(let i=0;i<points.length-1;i+=1){ const a=points[i],b=points[i+1],distance=a.distanceTo(b),steps=Math.max(1,Math.floor(distance/0.32)); for(let j=1;j<=steps;j+=1){ const p=a.clone().lerp(b,j/steps); const mark=new THREE.Mesh(new THREE.RingGeometry(0.06,0.11,8),material); mark.rotation.x=-Math.PI/2; mark.position.copy(p); mark.position.y=0.025; group.add(mark); } }
    this.scene.add(group); this.scentGroup=group;
    setTimeout(()=>{ if(this.scentGroup===group){group.removeFromParent();this.disposeObject(group);this.scentGroup=null;} },9000);
  },

  startDream(theme = 'stars') {
    if (this.dreamGroup) this.endDream();
    this.dreamTheme=theme;
    const group=new THREE.Group();
    const colors={treats:0xffb65e,clouds:0xb9ddff,space:0x8d72d8,vacuum:0xff8e94,ocean:0x63c9db,stars:0xffdf77,memory:0xe5bca5,friends:0x9ad9b7};
    const material=new THREE.MeshStandardMaterial({color:colors[theme]||0xffdf77,emissive:colors[theme]||0xffdf77,emissiveIntensity:0.32,roughness:0.55});
    for(let i=0;i<14;i+=1){ const geometry=i%3===0?new THREE.TorusGeometry(0.14,0.045,6,12):i%3===1?new THREE.SphereGeometry(0.12,7,5):new THREE.ConeGeometry(0.11,0.28,5); const mesh=new THREE.Mesh(geometry,material); mesh.position.set(randomBetween(-4.2,4.2),randomBetween(0.5,4.5),randomBetween(-3,2)); group.add(mesh); }
    this.scene.add(group); this.dreamGroup=group;
    this.scene.background.setHex(theme==='space'?0x201a42:0xcbd9ed);
    if (this.scene.fog) this.scene.fog.color.copy(this.scene.background);
  },

  endDream() { if(this.dreamGroup){this.dreamGroup.removeFromParent();this.disposeObject(this.dreamGroup);this.dreamGroup=null;} this.dreamTheme=null; this.setWorldState(this.worldState); },

  setEventTheme(eventId = null) {
    if(this.eventGroup){this.eventGroup.removeFromParent();this.disposeObject(this.eventGroup);this.eventGroup=null;}
    if(!eventId) return;
    const group=new THREE.Group(); const color=eventId.includes('winter')?0xaee4ff:eventId.includes('spooky')?0x9b78d3:eventId.includes('spring')?0xf39ac2:0xffc868; const material=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0.18,roughness:0.7});
    for(let i=0;i<8;i+=1){const mesh=new THREE.Mesh(new THREE.SphereGeometry(0.12,7,5),material);mesh.position.set(-4+i*1.1,2.6+Math.sin(i)*0.2,-3.0);group.add(mesh);} this.scene.add(group);this.eventGroup=group;
  }
};
