import * as THREE from '../../vendor/three.module.js';
import { clamp, lerp } from '../utils.js';

// Camada de vida por cima dos clipes: olhar que segue o cursor, rabo, inclinação
// no carinho, saltos em arco, tremida do banho e o amassado do pouso.

const UP = new THREE.Vector3(0, 1, 0);
const axis = new THREE.Vector3();
const forward = new THREE.Vector3();
const look = new THREE.Vector3();
const headPosition = new THREE.Vector3();
const parentQuaternion = new THREE.Quaternion();
const inverseParent = new THREE.Quaternion();
const turn = new THREE.Quaternion();
const step = new THREE.Quaternion();

const damp = (from, to, rate, delta) => lerp(from, to, 1 - Math.exp(-rate * delta));
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

const TAIL = {
  dog: { rest: [0.1, 2.1], happy: [0.34, 11] },
  cat: { rest: [0.1, 1.05], happy: [0.2, 2.3] }
};

export function findRig(model) {
  const bones = [];
  model.traverse((child) => { if (child.isBone) bones.push(child); });
  const first = (pattern) => bones.find((bone) => pattern.test(bone.name)) || null;
  const rig = {
    head: first(/^head0/i) || first(/head|skull/i),
    neck: [first(/^neck0/i), first(/^neck1/i)].filter(Boolean),
    tail: bones.filter((bone) => /^tail\d/i.test(bone.name) && !/end/i.test(bone.name)).slice(0, 6),
    ears: bones.filter((bone) => /^ear/i.test(bone.name)).slice(0, 2),
    layered: new Map(),
    yaw: 0, pitch: 0, roll: 0, wag: 0
  };
  return rig;
}

export const livelinessMethods = {
  // O mixer regrava os ossos que têm trilha. Os que não têm guardariam a soma dos
  // nossos giros quadro a quadro; por isso a pose original volta antes de somar.
  restoreLayeredBones(rig) {
    for (const [bone, entry] of rig.layered) {
      if (bone.quaternion.equals(entry.written)) bone.quaternion.copy(entry.base);
    }
  },

  turnBone(rig, bone, quaternion) {
    let entry = rig.layered.get(bone);
    if (!entry) {
      entry = { base: new THREE.Quaternion(), written: new THREE.Quaternion() };
      rig.layered.set(bone, entry);
    }
    entry.base.copy(bone.quaternion);
    bone.parent.getWorldQuaternion(parentQuaternion);
    inverseParent.copy(parentQuaternion).invert();
    bone.quaternion.premultiply(parentQuaternion).premultiply(quaternion).premultiply(inverseParent);
    entry.written.copy(bone.quaternion);
  },

  gazeTarget(pet, time) {
    const pointer = this.gazePointer;
    if (pointer && time - pointer.at < 5200) {
      this.raycaster.setFromCamera(pointer.ndc, this.camera);
      // Plano imaginário entre o pet e a câmera: o olhar acompanha o cursor sem envesgar.
      const reach = Math.max(1.1, this.camera.position.distanceTo(pet.stage.position) * 0.45);
      return look.copy(this.raycaster.ray.origin).addScaledVector(this.raycaster.ray.direction, reach);
    }
    if (this.mode === 'photo' || this.mode === 'selection' || this.mode === 'title') return look.copy(this.camera.position);
    const wave = Math.sin(time * 0.00031 + 1.3) + Math.sin(time * 0.00073);
    return wave > 0.35 ? look.copy(this.camera.position) : null;
  },

  updateLiveliness(delta, time) {
    for (const pet of this.pets.values()) {
      if (!pet.stage.visible) continue;
      this.updateGlide(pet, delta);
      this.updateBodySpring(pet, delta);
      const rig = pet.rig;
      if (!rig) continue;
      this.restoreLayeredBones(rig);
      const primary = pet === this.currentPet;
      const resting = this.mode === 'sleep' && primary;
      const moving = primary ? Boolean(this.target) : Boolean(this.secondaryTarget);
      const eating = primary && Boolean(this.eatingState);
      const performing = !['idle', 'sitting_idle', 'lying_down_idle', 'walk', 'run'].includes(pet.controller.currentName);
      const affection = pet.affection = Math.max(0, (pet.affection || 0) - delta * 0.55);

      let yaw = 0;
      let pitch = 0;
      let roll = 0;
      if (!resting && !eating && !performing && rig.head) {
        const target = this.gazeTarget(pet, time + (primary ? 0 : 5200));
        if (target) {
          rig.head.getWorldPosition(headPosition);
          target.sub(headPosition);
          const relative = wrap(Math.atan2(target.x, target.z) - pet.modelHolder.rotation.y);
          if (Math.abs(relative) < 2.1) {
            yaw = clamp(relative, -0.95, 0.95);
            pitch = clamp(-Math.atan2(target.y, Math.hypot(target.x, target.z)), -0.42, 0.4);
          }
        }
        if (moving) { yaw *= 0.3; pitch *= 0.3; }
        if (pet.tiltUntil > time) roll += pet.tiltSide * 0.3;
        if (affection > 0) {
          yaw = lerp(yaw, clamp((pet.affectionSide || 0) * 0.5, -0.6, 0.6), affection);
          pitch = lerp(pitch, -0.2, affection * 0.8);
          roll += (pet.affectionSide || 0.4) * -0.26 * affection;
        }
      }
      if (resting && !pet.motionProfile?.sleepPose) {
        // Cabeça nas patas e respiração funda: o clipe sozinho dorme de cabeça em pé.
        pitch = 0.82 + Math.sin(time * 0.0013) * 0.035;
        roll = 0.16;
        const breath = Math.sin(time * 0.0013);
        pet.modelHolder.scale.set(1 + breath * 0.008, 1 + breath * 0.016, 1);
        pet.breathing = true;
      } else if (pet.breathing) {
        pet.breathing = false;
        pet.modelHolder.scale.setScalar(1);
      }
      if (eating && pet.controller.currentName !== 'eat') {
        const { elapsed, timeLeft } = this.eatingState;
        // Cão alto precisa abaixar mais do que gato para alcançar a tigela.
        const reach = clamp(0.95 + (pet.size.y - 1.08) * 0.55, 0.95, 1.4);
        pitch = timeLeft < 0.35 ? 0 : reach + Math.sin(elapsed * 11) * 0.1;
        yaw = Math.sin(elapsed * 2.3) * 0.05;
      }
      rig.yaw = damp(rig.yaw, yaw, 5.2, delta);
      rig.pitch = damp(rig.pitch, pitch, eating ? 9 : resting ? 1.4 : 5.2, delta);
      rig.roll = damp(rig.roll, roll, 6, delta);

      if (rig.head && Math.abs(rig.yaw) + Math.abs(rig.pitch) + Math.abs(rig.roll) > 0.002) {
        const heading = pet.modelHolder.rotation.y + rig.yaw;
        forward.set(Math.sin(heading), 0, Math.cos(heading));
        axis.set(forward.z, 0, -forward.x);
        const chain = [...rig.neck, rig.head];
        const share = 1 / chain.length;
        for (const bone of chain) {
          turn.setFromAxisAngle(UP, rig.yaw * share);
          turn.premultiply(step.setFromAxisAngle(axis, rig.pitch * share));
          turn.premultiply(step.setFromAxisAngle(forward, rig.roll * share));
          this.turnBone(rig, bone, turn);
        }
      }

      if (rig.tail.length && !resting) {
        const profile = TAIL[pet.species] || TAIL.cat;
        const mood = this.bodyLanguageState?.id;
        const excited = Math.max(affection, (pet.joyUntil || 0) > time ? 1 : 0, primary && ['bouncy', 'play-bow', 'approaching'].includes(mood) ? 0.75 : 0);
        rig.wag = damp(rig.wag, excited, 3, delta);
        const amplitude = lerp(profile.rest[0], profile.happy[0], rig.wag);
        pet.tailPhase = (pet.tailPhase || 0) + delta * lerp(profile.rest[1], profile.happy[1], rig.wag);
        rig.tail.forEach((bone, index) => {
          turn.setFromAxisAngle(UP, Math.sin(pet.tailPhase - index * 0.55) * amplitude * (0.55 + index * 0.16));
          this.turnBone(rig, bone, turn);
        });
      }
      if (rig.ears.length === 2 && rig.wag + affection > 0.02) {
        forward.set(Math.sin(pet.modelHolder.rotation.y), 0, Math.cos(pet.modelHolder.rotation.y));
        rig.ears.forEach((ear, index) => {
          turn.setFromAxisAngle(forward, (index ? 1 : -1) * 0.1 * affection + Math.sin(time * 0.011 + index * 2) * 0.03 * rig.wag);
          this.turnBone(rig, ear, turn);
        });
      }
    }
  },

  // A lógica muda o pet de lugar de uma vez; o desenho percorre o caminho em arco.
  glide(pet, from, { arc = 0, duration = 0.46 } = {}) {
    if (!pet?.stage || !from) return;
    const offset = from.clone().sub(pet.stage.position);
    if (pet.glide) offset.add(pet.modelHolder.position);
    const distance = offset.length();
    if (distance < 0.03 || distance > 9) return;
    pet.glide = { offset, arc, time: 0, duration: clamp(duration * (0.75 + distance * 0.16), 0.24, 0.95) };
    pet.modelHolder.position.copy(offset);
  },

  updateGlide(pet, delta) {
    const state = pet.glide;
    if (state) {
      state.time += delta;
      const t = clamp(state.time / state.duration, 0, 1);
      const ease = t * t * (3 - 2 * t);
      pet.modelHolder.position.copy(state.offset).multiplyScalar(1 - ease);
      pet.modelHolder.position.y += Math.sin(t * Math.PI) * state.arc;
      if (t >= 1) {
        pet.modelHolder.position.set(0, 0, 0);
        pet.glide = null;
        if (state.arc > 0.12) this.landPet(pet, 0.7);
      }
    }
    if (Number.isFinite(pet.turnTo)) {
      const difference = wrap(pet.turnTo - pet.modelHolder.rotation.y);
      if (this.target && pet === this.currentPet) pet.turnTo = null;
      else {
        pet.modelHolder.rotation.y += difference * (1 - Math.exp(-7 * delta));
        if (Math.abs(difference) < 0.01) pet.turnTo = null;
      }
    }
  },

  landPet(pet = this.currentPet, force = 1) {
    if (!pet) return;
    pet.squashVelocity = (pet.squashVelocity || 0) - 1.5 * force;
    this.spawnParticles?.('dust', 5, pet.stage.position.clone());
  },

  updateBodySpring(pet, delta) {
    if (pet.squash || pet.squashVelocity) {
      const steps = Math.max(1, Math.ceil(delta / 0.012));
      for (let i = 0; i < steps; i += 1) {
        const h = delta / steps;
        pet.squashVelocity = (pet.squashVelocity || 0) + (-190 * (pet.squash || 0) - 15 * (pet.squashVelocity || 0)) * h;
        pet.squash = (pet.squash || 0) + pet.squashVelocity * h;
      }
      if (Math.abs(pet.squash) < 0.0008 && Math.abs(pet.squashVelocity) < 0.01) pet.squash = pet.squashVelocity = 0;
      const y = 1 + clamp(pet.squash, -0.16, 0.12);
      const wide = 1 + (1 - y) * 0.55;
      pet.modelHolder.scale.set(wide, y, wide);
    }
    if (pet.shake) {
      pet.shake.time += delta;
      const t = clamp(pet.shake.time / pet.shake.duration, 0, 1);
      const envelope = Math.sin(t * Math.PI) ** 0.7;
      pet.modelHolder.rotation.z = Math.sin(pet.shake.time * 46) * 0.17 * envelope;
      if (t >= 1) {
        pet.modelHolder.rotation.z = 0;
        const { resolve } = pet.shake;
        pet.shake = null;
        resolve();
      }
    }
  },

  shakePet(duration = 0.95) {
    const pet = this.currentPet;
    if (!pet) return Promise.resolve();
    pet.shake?.resolve?.();
    return new Promise((resolve) => { pet.shake = { time: 0, duration, resolve }; });
  },

  tiltHead(milliseconds = 1300) {
    const pet = this.currentPet;
    if (!pet) return;
    pet.tiltUntil = performance.now() + milliseconds;
    pet.tiltSide = Math.random() < 0.5 ? -1 : 1;
  },

  cheer(milliseconds = 2600) {
    if (this.currentPet) this.currentPet.joyUntil = performance.now() + milliseconds;
  },

  petHeadPosition(target = new THREE.Vector3(), pet = this.currentPet) {
    if (!pet) return target.set(0, 1, 0);
    if (pet.rig?.head) return pet.rig.head.getWorldPosition(target);
    return target.copy(pet.stage.position).add(new THREE.Vector3(0, pet.size.y * 0.8, 0));
  }
};
