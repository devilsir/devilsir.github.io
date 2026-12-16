import * as THREE from '../../vendor/three.module.js';
import { FURNITURE } from '../living-data.js';
import { clamp } from '../utils.js';

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const ACTIVITY_POINTS = {
  fetch: [[-2.4, 1.05], [2.75, -0.25], [0, 1.65]],
  'hide-treat': [[-2.4, -0.35], [1.85, 1.5], [3.05, -0.95]],
  'scent-trail': [[-3.0, 1.45], [-1.25, -1.55], [0.75, 1.35], [2.85, -1.15]],
  laser: [[-2.75, 1.2], [-0.45, -1.6], [2.45, 1.2], [1.15, -1.4]],
  'obstacle-course': [[-3.5, 1.55], [-1.2, 0.75], [1.15, -0.55], [3.35, 1.45]],
  'hide-seek': [[-3.05, -0.15], [2.65, 1.45], [0, 1.6]],
  'toy-selection': [[-1.4, 0.85], [0.1, 0.85], [1.6, 0.85]]
};

function activityColor(id) {
  return ({
    fetch: 0xff8f5e,
    'hide-treat': 0xf4c45c,
    'scent-trail': 0x72ddb7,
    laser: 0xff4c7c,
    'obstacle-course': 0x6fb7ee,
    'command-sequence': 0xa988ff,
    'hide-seek': 0x6fd0d8,
    'toy-selection': 0xf59ec0
  })[id] || 0xffd477;
}

function animatePropMotion(prop, from, to, durationMs, arcHeight = 0) {
  return new Promise((resolve) => {
    const start = performance.now();
    const step = (now) => {
      const t = clamp((now - start) / Math.max(1, durationMs), 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      prop.position.set(
        from.x + (to.x - from.x) * ease,
        from.y + (to.y - from.y) * ease + Math.sin(t * Math.PI) * arcHeight,
        from.z + (to.z - from.z) * ease
      );
      if (arcHeight > 0) {
        prop.rotation.x += 0.14;
        prop.rotation.z += 0.08;
      }
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

export const activitiesMethods = {
  clearWorldActivity() {
    if (this.activityGroup) {
      this.activityGroup.removeFromParent();
      this.disposeObject(this.activityGroup);
    }
    this.activityGroup = null;
    this.activityState = null;
    this.contextualFocus = null;
  },

  createActivityProp(id, point, index = 0) {
    const color = activityColor(id);
    const group = new THREE.Group();
    group.position.set(point[0], 0, point[1]);
    group.userData.activityProp = true;
    group.userData.activityId = id;
    group.userData.baseY = 0;

    if (id === 'fetch') {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 18, 14),
        new THREE.MeshStandardMaterial({ color: 0xff8e5c, roughness: 0.45, metalness: 0.05 })
      );
      ball.position.y = 0.19;
      ball.castShadow = true;
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.188, 0.028, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xffe478, emissive: 0xffd24d, emissiveIntensity: 0.25, roughness: 0.4 })
      );
      stripe.position.y = 0.19;
      group.add(ball, stripe);
    } else if (id === 'hide-treat') {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.22, 0.26, 16),
        new THREE.MeshStandardMaterial({ color: 0xd99b5e, roughness: 0.72 })
      );
      cup.position.y = 0.13;
      cup.castShadow = true;
      cup.name = 'cup';
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.215, 0.02, 8, 20),
        new THREE.MeshStandardMaterial({ color: 0xf4d399, roughness: 0.6 })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.02;
      rim.name = 'rim';
      const biscuit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12),
        new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb833, emissiveIntensity: 0.48, roughness: 0.45 })
      );
      biscuit.position.y = 0.04;
      biscuit.visible = false;
      biscuit.name = 'treat';
      group.add(cup, rim, biscuit);
    } else if (id === 'scent-trail') {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.16, 0.24, 24),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.65, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      group.add(ring);
      for (let i = 0; i < 3; i += 1) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.065 + i * 0.012, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0x9ef5d4, emissive: color, emissiveIntensity: 0.5, transparent: true, opacity: 0.52 })
        );
        puff.position.set((i - 1) * 0.08, 0.14 + i * 0.07, (i % 2 ? 0.05 : -0.05));
        group.add(puff);
      }
    } else if (id === 'laser') {
      const dot = new THREE.Mesh(
        new THREE.CircleGeometry(0.07, 20),
        new THREE.MeshBasicMaterial({ color: 0xff4278, side: THREE.DoubleSide })
      );
      dot.rotation.x = -Math.PI / 2;
      dot.position.y = 0.03;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.09, 0.16, 24),
        new THREE.MeshBasicMaterial({ color: 0xff8ab2, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.025;
      group.add(dot, halo);
    } else if (id === 'obstacle-course') {
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.72 });
      const brightMat = new THREE.MeshStandardMaterial({ color: index % 2 ? 0x69b8f0 : 0xff9b62, emissive: index % 2 ? 0x3b86c4 : 0xd96b30, emissiveIntensity: 0.18, roughness: 0.48 });
      if (index % 2) {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 0.24), woodMat);
        base.position.y = 0.035;
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 10, 28), brightMat);
        hoop.position.y = 0.56;
        hoop.rotation.y = Math.PI / 2;
        hoop.castShadow = true;
        group.add(base, hoop);
      } else {
        const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.52, 10), woodMat);
        leftPost.position.set(-0.36, 0.26, 0);
        const rightPost = leftPost.clone();
        rightPost.position.x = 0.36;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.82, 12), brightMat);
        bar.rotation.z = Math.PI / 2;
        bar.position.y = 0.42;
        bar.castShadow = true;
        group.add(leftPost, rightPost, bar);
      }
    } else if (id === 'command-sequence') {
      const stageRing = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 32),
        new THREE.MeshBasicMaterial({ color: 0xd4b6ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      stageRing.rotation.x = -Math.PI / 2;
      stageRing.position.y = 0.025;
      group.add(stageRing);
      for (let i = 0; i < 3; i += 1) {
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.08, 0),
          new THREE.MeshStandardMaterial({ color: 0xffe478, emissive: 0xffc63d, emissiveIntensity: 0.2, roughness: 0.35 })
        );
        const angle = (i / 3) * Math.PI * 2;
        orb.position.set(Math.cos(angle) * 0.64, 0.26, Math.sin(angle) * 0.64);
        orb.name = `cue-${i}`;
        group.add(orb);
      }
    } else if (id === 'hide-seek') {
      const beacon = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.3, 24),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
      );
      beacon.rotation.x = -Math.PI / 2;
      beacon.position.y = 0.03;
      const floatGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.12, 0),
        new THREE.MeshStandardMaterial({ color: 0x9cf0f5, emissive: color, emissiveIntensity: 0.45, roughness: 0.35 })
      );
      floatGem.position.y = 0.34;
      floatGem.castShadow = true;
      group.add(beacon, floatGem);
    } else if (id === 'toy-selection') {
      const spotlight = new THREE.Mesh(
        new THREE.RingGeometry(0.24, 0.32, 24),
        new THREE.MeshBasicMaterial({ color: 0xffe485, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
      );
      spotlight.rotation.x = -Math.PI / 2;
      spotlight.position.y = 0.025;
      spotlight.name = 'spotlight';
      group.add(spotlight);

      if (index === 0) {
        // Striped bouncy ball
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 16, 12),
          new THREE.MeshStandardMaterial({ color: 0xff895d, roughness: 0.45 })
        );
        ball.position.y = 0.17;
        const band = new THREE.Mesh(
          new THREE.TorusGeometry(0.168, 0.026, 8, 20),
          new THREE.MeshStandardMaterial({ color: 0xffe274, roughness: 0.4 })
        );
        band.position.y = 0.17;
        ball.castShadow = true;
        group.add(ball, band);
      } else if (index === 1) {
        // Twisted rope toy
        const rope = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.12, 0.036, 36, 8, 2, 3),
          new THREE.MeshStandardMaterial({ color: 0x67d4b3, roughness: 0.65 })
        );
        rope.position.y = 0.18;
        rope.castShadow = true;
        group.add(rope);
      } else {
        // Feather wand
        const wand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.018, 0.44, 8),
          new THREE.MeshStandardMaterial({ color: 0xc58c59, roughness: 0.7 })
        );
        wand.position.set(0, 0.2, 0);
        wand.rotation.z = -0.35;
        const plume = new THREE.Mesh(
          new THREE.ConeGeometry(0.09, 0.24, 10),
          new THREE.MeshStandardMaterial({ color: 0xff8dc2, emissive: 0xff69ab, emissiveIntensity: 0.22, roughness: 0.5 })
        );
        plume.position.set(0.1, 0.36, 0);
        plume.rotation.z = -0.55;
        plume.castShadow = true;
        group.add(wand, plume);
      }
    } else {
      const orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.18, 1),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, roughness: 0.55 })
      );
      orb.position.y = 0.18;
      orb.castShadow = true;
      group.add(orb);
    }

    this.activityGroup.add(group);
    return group;
  },

  async runWorldActivity(id, options = {}) {
    if (this.activityState || !this.currentPet || this.mode !== 'home') return { ok: false, reason: 'busy' };
    this.clearWorldActivity();
    this.activityGroup = new THREE.Group();
    this.activityGroup.name = `world-activity-${id}`;
    this.scene.add(this.activityGroup);
    this.activityState = { id, startedAt: performance.now(), phase: 0, focus: null, carryProp: null };
    const pet = this.currentPet;
    const playSound = options.playSound || (() => {});
    const points = ACTIVITY_POINTS[id] || [[0, 1.4]];
    let completed = 0;
    let totalSteps = points.length;
    let objectId = id;

    try {
      if (id === 'command-sequence') {
        totalSteps = 3;
        const petPos = pet.stage.position;
        const stageProp = this.createActivityProp(id, [petPos.x, petPos.z], 0);
        const sequence = ['sit', 'give_paw', 'jump'];
        for (let i = 0; i < sequence.length; i += 1) {
          const animation = sequence[i];
          this.contextualFocus = pet.stage.position.clone();
          const orb = stageProp.getObjectByName(`cue-${i}`);
          if (orb?.material) {
            orb.material.emissiveIntensity = 0.9;
            orb.scale.setScalar(1.35);
          }
          if (animation === 'jump') {
            playSound('jump', { volume: 0.45 });
            await this.triggerJump?.();
          } else {
            playSound('click', { rate: 0.95 + i * 0.12, volume: 0.38 });
            pet.controller.play(pet.controller.has(animation) ? animation : 'idle', { force: true, loop: false, fade: 0.2 });
            await wait(720);
          }
          this.spawnParticles('star', 4);
          completed += 1;
        }
      } else if (id === 'fetch') {
        totalSteps = 2;
        const origin = pet.stage.position.clone();
        const ball = this.createActivityProp('fetch', [origin.x, origin.z], 0);
        const [tx, tz] = points[Math.floor(Math.random() * 2)];
        const landing = this.findSafePetPosition(new THREE.Vector3(tx, 0, tz), pet, { interaction: true });
        this.contextualFocus = landing.clone();
        playSound('toy', { rate: 1.08, volume: 0.55 });
        await animatePropMotion(ball, new THREE.Vector3(origin.x, 0.2, origin.z), new THREE.Vector3(landing.x, 0, landing.z), 620, 1.35);
        playSound('land', { rate: 1.15, volume: 0.35 });
        const arrivedBall = await this.moveToAndWait(landing.x, landing.z, { run: true, timeout: 4800 });
        if (arrivedBall) {
          completed += 1;
          this.activityState.carryProp = ball;
          playSound('positive', { rate: 1.05, volume: 0.42 });
          this.spawnParticles('star', 4);
          const returnSpot = this.findSafePetPosition(new THREE.Vector3(0, 0, 1.55), pet, { interaction: true });
          this.contextualFocus = returnSpot.clone();
          const returned = await this.moveToAndWait(returnSpot.x, returnSpot.z, { run: true, timeout: 4800 });
          this.activityState.carryProp = null;
          if (returned) {
            completed += 1;
            ball.position.set(returnSpot.x + 0.25, 0, returnSpot.z + 0.22);
            await this.triggerJump?.();
            playSound('toy', { rate: 1.2, volume: 0.5 });
            this.spawnParticles('heart', 6);
          }
        }
      } else if (id === 'laser') {
        totalSteps = points.length;
        const firstPoint = this.findSafePetPosition(new THREE.Vector3(points[0][0], 0, points[0][1]), pet, { interaction: true });
        const dot = this.createActivityProp('laser', [firstPoint.x, firstPoint.z], 0);
        for (let index = 0; index < points.length; index += 1) {
          const [x, z] = points[index];
          const target = this.findSafePetPosition(new THREE.Vector3(x, 0, z), pet, { interaction: true });
          this.contextualFocus = target.clone();
          if (index > 0) {
            playSound('click', { rate: 1.35 + index * 0.08, volume: 0.26 });
            await animatePropMotion(dot, dot.position.clone(), new THREE.Vector3(target.x, 0, target.z), 320, 0);
          }
          const arrived = await this.moveToAndWait(target.x, target.z, { run: true, timeout: 4400 });
          if (!arrived) continue;
          completed += 1;
          if (index === points.length - 1) await this.triggerJump?.();
          this.spawnParticles('star', 3);
          await wait(240);
        }
      } else if (id === 'toy-selection') {
        totalSteps = 2;
        const safePoints = points.map(([x, z]) => this.findSafePetPosition(new THREE.Vector3(x, 0, z), pet, { interaction: true }));
        const props = safePoints.map((pt, index) => this.createActivityProp('toy-selection', [pt.x, pt.z], index));
        const selected = Math.abs([...String(options.petId || '')].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % props.length;
        objectId = ['ball', 'rope-toy', 'feather'][selected];

        // Inspect center, then walk right up to chosen favorite toy
        const inspectPoint = safePoints[1];
        this.contextualFocus = inspectPoint.clone();
        const inspected = await this.moveToAndWait(inspectPoint.x, inspectPoint.z + 0.55, { run: false, timeout: 4200 });
        if (inspected) completed += 1;
        await wait(360);

        const chosenSpot = safePoints[selected];
        this.contextualFocus = chosenSpot.clone();
        const reached = await this.moveToAndWait(chosenSpot.x, chosenSpot.z + 0.38, { run: true, timeout: 4200 });
        if (reached) {
          completed += 1;
          props.forEach((prop, index) => {
            const spot = prop.getObjectByName('spotlight');
            if (spot?.material) spot.material.opacity = index === selected ? 0.9 : 0.08;
            if (index === selected) prop.scale.setScalar(1.24);
          });
          playSound('toy', { rate: 1.15, volume: 0.52 });
          await this.triggerJump?.();
          this.spawnParticles('heart', 7);
        }
      } else {
        const safePoints = points.map(([x, z]) => this.findSafePetPosition(new THREE.Vector3(x, 0, z), pet, { interaction: true }));
        const props = safePoints.map((pt, index) => this.createActivityProp(id, [pt.x, pt.z], index));
        const treatWinner = safePoints.length - 1;
        for (let index = 0; index < safePoints.length; index += 1) {
          const point = safePoints[index];
          this.contextualFocus = point.clone();
          this.activityState.phase = index;
          const arrived = await this.moveToAndWait(point.x, point.z, { run: ['hide-seek', 'obstacle-course'].includes(id), timeout: 4600 });
          if (!arrived) continue;
          completed += 1;
          if (id === 'obstacle-course') {
            playSound('jump', { rate: 1 + index * 0.05, volume: 0.42 });
            await this.triggerJump?.();
            this.spawnParticles('star', 4);
          } else if (id === 'hide-treat') {
            const cup = props[index]?.getObjectByName('cup');
            const treat = props[index]?.getObjectByName('treat');
            if (cup) cup.position.y = 0.34;
            if (index === treatWinner) {
              if (treat) treat.visible = true;
              playSound('treat', { volume: 0.55 });
              this.spawnParticles('star', 7);
            } else {
              playSound('click', { rate: 0.92, volume: 0.34 });
            }
            pet.controller.play(pet.controller.has('sit') && index === treatWinner ? 'sit' : 'idle', { force: true, fade: 0.16 });
          } else if (id === 'scent-trail') {
            if (props[index]) props[index].visible = false;
            playSound('positive', { rate: 0.96 + index * 0.08, volume: 0.36 });
            this.spawnParticles('star', 4);
          } else if (id === 'hide-seek') {
            pet.controller.play(index === 0 && pet.controller.has('sit') ? 'sit' : 'idle', { force: true, fade: 0.16 });
            if (props[index]) props[index].scale.multiplyScalar(1.22);
            playSound('positive', { rate: 1.05 + index * 0.06, volume: 0.38 });
            this.spawnParticles('heart', 4);
          }
          await wait(id === 'obstacle-course' ? 240 : 400);
        }
      }

      const quality = clamp(completed / Math.max(1, totalSteps), 0.25, 1);
      if (quality >= 0.5) {
        playSound('positive', { rate: 1.08, volume: 0.48 });
        this.spawnParticles('star', Math.round(4 + quality * 6));
      }
      await wait(380);
      return { ok: true, quality, objectId, completed, total: totalSteps };
    } finally {
      if (this.activityState) this.activityState.carryProp = null;
      pet.controller.play('idle', { force: true, fade: 0.2 });
      this.clearWorldActivity();
    }
  },

  setEmergentEvent(event = null) {
    if (this.emergentEventGroup) {
      this.emergentEventGroup.removeFromParent();
      this.disposeObject(this.emergentEventGroup);
    }
    this.emergentEventGroup = null;
    this.emergentVisualState = null;
    if (!event || !this.scene) {
      if (!this.activityState && !this.secondaryAction) this.contextualFocus = null;
      if (this.mode !== 'sleep') {
        requestAnimationFrame(() => {
          this.ensurePetOutsideObstacles?.(this.currentPet, this.currentPet?.stage?.position?.clone?.());
          const secondary = this.secondaryPetId ? this.pets?.get?.(this.secondaryPetId) : null;
          if (secondary) this.ensurePetOutsideObstacles?.(secondary, secondary.stage?.position?.clone?.());
        });
      }
      return;
    }
    const group = new THREE.Group();
    group.name = `emergent-${event.id}`;
    const point = event.point || (['knock', 'door-sound'].includes(event.id) ? [4.35, 1.1, -1.7] : [-1.5, 0.35, 0.8]);
    const colors = { thunder: 0x7692c5, knock: 0xe5b45f, 'lost-toy': 0xff8c73, 'strange-object': 0x9b7de0, 'illness-symptom': 0xe5c466, 'sudden-noise': 0xe78275, 'friend-visit': 0x75cfa7 };
    const color = colors[event.id] || 0xf2b76f;
    const geometry = event.id === 'lost-toy' ? new THREE.SphereGeometry(0.2, 14, 10) : event.id === 'strange-object' ? new THREE.OctahedronGeometry(0.24, 0) : new THREE.TorusGeometry(0.23, 0.045, 8, 24);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, transparent: true, opacity: 0.88 }));
    mesh.position.set(point[0], point[1], point[2]);
    if (geometry.type === 'TorusGeometry') mesh.rotation.y = Math.PI / 2;
    group.add(mesh);
    this.scene.add(group);
    this.emergentEventGroup = group;
    this.emergentVisualState = { event, mesh, phase: Math.random() * Math.PI * 2 };
    this.contextualFocus = mesh.position.clone();
    if (this.mode !== 'sleep') {
      const stabilize = () => {
        if (!this.emergentVisualState || this.mode === 'sleep') return;
        this.ensurePetOutsideObstacles?.(this.currentPet, this.currentPet?.stage?.position?.clone?.());
        const secondary = this.secondaryPetId ? this.pets?.get?.(this.secondaryPetId) : null;
        if (secondary) this.ensurePetOutsideObstacles?.(secondary, secondary.stage?.position?.clone?.());
      };
      requestAnimationFrame(stabilize);
      window.setTimeout(stabilize, 140);
    }
  },

  updateSceneNarratives(delta) {
    if (this.activityGroup) {
      const now = performance.now();
      this.activityGroup.children.forEach((child, index) => {
        if (this.activityState?.carryProp === child && this.currentPet?.stage) {
          const petStage = this.currentPet.stage;
          const forward = new THREE.Vector3(0, 0, 0.42).applyAxisAngle(new THREE.Vector3(0, 1, 0), petStage.rotation.y);
          child.position.set(petStage.position.x + forward.x, 0.24 + Math.abs(Math.sin(now * 0.01)) * 0.06, petStage.position.z + forward.z);
          return;
        }
        if (this.activityState?.id === 'laser') {
          const pulse = 1 + Math.sin(now * 0.015) * 0.18;
          child.scale.setScalar(pulse);
          return;
        }
        if (this.activityState?.id === 'command-sequence') {
          child.rotation.y += delta * 0.9;
          return;
        }
        if (this.activityState?.id !== 'obstacle-course' && this.activityState?.id !== 'hide-treat') {
          child.rotation.y += delta * (0.65 + index * 0.08);
          if (child.userData.activityProp) child.position.y = Math.sin(now * 0.0032 + index) * 0.04;
        }
      });
    }
    if (this.emergentVisualState) {
      this.emergentVisualState.phase += delta * 3;
      const pulse = 1 + Math.sin(this.emergentVisualState.phase) * 0.08;
      this.emergentVisualState.mesh.scale.setScalar(pulse);
      this.emergentVisualState.mesh.rotation.y += delta * 0.7;
    }
  },

  runSemanticAction(actionId) {
    const mapping = { 'bed-rest': this.sleepAnchor, 'trained-command': new THREE.Vector3(2.1, 0, 1.7) };
    const point = mapping[actionId] || new THREE.Vector3(0, 0, 1.6);
    return (this.moveToPlayerCommand || this.moveTo).call(this, point.x, point.z, false);
  },

  setContextualFollow(enabled = false) {
    this.contextualFollow = Boolean(enabled);
    this.contextualFocus = enabled && this.currentPet ? this.currentPet.stage.position.clone() : null;
  },

  showDecorationPreview(record = null, valid = true) {
    this.clearDecorationPreview();
    const item = record && FURNITURE[record.item];
    if (!item) return false;
    const [width, depth] = item.size;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.55, depth),
      new THREE.MeshBasicMaterial({ color: valid ? 0x57c98b : 0xe76f67, transparent: true, opacity: 0.25, wireframe: true, depthTest: false })
    );
    mesh.position.set(record.x, 0.31, record.z);
    mesh.rotation.y = record.rotation || 0;
    mesh.renderOrder = 40;
    this.scene.add(mesh);
    this.decorationPreview = mesh;
    return true;
  },

  clearDecorationPreview() {
    if (!this.decorationPreview) return;
    this.decorationPreview.removeFromParent();
    this.disposeObject(this.decorationPreview);
    this.decorationPreview = null;
  }
};
