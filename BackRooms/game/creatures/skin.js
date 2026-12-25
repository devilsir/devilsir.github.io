// =============================================================================
// game/creatures/skin.js — O Ladrão de Pele (Entidade 10): de longe, é alguém. O
// corpo é um dos avatares do jogo, com três erros: nunca pisca, a boca não mexe
// quando a voz sai, e ele olha para você tempo demais.
//   e.shed 0..1  largou o disfarce: alto, amarelado, olhos brancos, braços compridos
// O comportamento fica em engine/entity/traits.js (disguise).
// =============================================================================
import * as THREE from 'three';
import { createRig, hasModel } from '../models.js';
import { faceOf } from '../face.js';
import { lookAt, reach } from '../cutscene/cast.js';
import { bodyLayer, twist } from '../npc/body-layer.js';
import { clamp, damp, shiver } from './kit.js';

const POOL = ['rb:Male_Adult_03', 'rb:Male_Adult_14', 'rb:Male_Adult_07', 'rb:Female_Adult_09', 'rb:Female_Adult_02', 'rb:Female_Adult_07'];
const _t = new THREE.Vector3();
const _x = new THREE.Vector3();

export class SkinStealer {
  constructor({ avatar = null } = {}) {
    const key = avatar || POOL[Math.floor(Math.random() * POOL.length)];
    this.uShed = { value: 0 };
    this.rig = createRig(hasModel(key) ? key : 'xbot', {
      tint: (m) => {
        if (!m.map || /opacity/i.test(m.name)) return;
        // a pele empalidece e fica úmida
        m.onBeforeCompile = (sh) => {
          sh.uniforms.uShed = this.uShed;
          sh.fragmentShader = sh.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform float uShed;')
            .replace('#include <map_fragment>', `#include <map_fragment>
              float sl = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.74, 0.5) * (sl * 0.9 + 0.12), uShed * 0.85);`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.25, uShed);');
        };
        m.customProgramCacheKey = () => 'skin-stealer';
      },
    });
    this.root = new THREE.Group();
    this.avatar = key;
    this.gender = /Female/.test(key) ? 'f' : 'm';
    if (!this.rig) return;
    this.root.add(this.rig.root);
    this.eyes = [];
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.3, 2.8), transparent: true, opacity: 0, fog: false });
    for (const s of ['L', 'R']) {
      const b = this.rig.bone(`Bip01_${s}Eye`);
      if (!b) continue;
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.32, 14, 10), mat);
      b.add(m);
      this.eyes.push(m);
    }
    this.eyeMat = mat;
    this.eyeY = 1.6;
    this.gaze = new THREE.Vector3();
    this.agent = { pos: new THREE.Vector3(), yaw: 0, t: 0 };
  }

  update(dt, e, { dist, chasing, t }) {
    const r = this.rig;
    if (!r) return 0;
    const shed = (this.uShed.value = damp(this.uShed.value, e.shed || 0, 4.2, dt));
    const v = e.curSpeed || 0;
    if (v > 2.4) r.play('run', { timeScale: clamp(v / r.gait('run'), 0.8, 1.7), fade: 0.2 });
    else if (v > 0.2) r.play('walk', { timeScale: clamp(v / r.gait('walk'), 0.5, 1.5), fade: 0.3 });
    else r.play('idle', { fade: 0.5, timeScale: 1 - shed * 0.6 });
    r.update(dt);
    const a = this.agent;
    a.pos.copy(e.pos);
    a.yaw = e.heading;
    bodyLayer(a, r, dt, { moving: v > 0.2 });
    // estica: coluna, pescoço e braços ficam longos demais
    r.root.scale.set(1 - shed * 0.12, 1 + shed * 0.3, 1 - shed * 0.12);
    _x.set(Math.cos(e.heading), 0, -Math.sin(e.heading));
    if (shed > 0.05) {
      twist(r, 'Spine1', _x, shed * (0.46 + shiver(t) * 0.05));
      twist(r, 'Neck', _x, -shed * 0.5);
      for (const s of ['Left', 'Right']) {
        // o osso do antebraço corre em X: comprido, sem engrossar
        r.bone(`${s}ForeArm`)?.scale.set(1 + shed * 0.6, 1 - shed * 0.12, 1 - shed * 0.12);
        r.bone(`${s}Hand`)?.scale.set(1 + shed * 0.05, 1 + shed * 0.12, 1 + shed * 0.12);
      }
    }
    if (e.seePos) this.gaze.copy(e.seePos).setY(1.6);
    // encara sem disfarçar (o corpo vira devagar; a cabeça, não)
    const stare = dist < 11 || chasing;
    lookAt(r, stare ? this.gaze : null, 1, dt, { rate: chasing ? 7 : 2 });
    if (shed > 0.3) twist(r, 'Head', _t.set(Math.sin(e.heading), 0, Math.cos(e.heading)), Math.sin(t * 1.1) * 0.3 * shed + shiver(t * 0.5, 4) * 0.08 * shed);
    const open = Math.max(chasing ? 0.8 + Math.sin(t * 11) * 0.2 : 0, (e.lungeT || 0) * 3, shed * 0.4);
    faceOf(r)?.update(dt, { still: true, mouth: { amp: 0, open, wide: shed * 0.7, round: 0 }, fear: shed * 0.6, smile: e.shed ? 0 : 0.22 });
    this.eyeMat.opacity = shed;
    const grab = chasing ? clamp(1.2 - dist / 4.5, 0, 0.95) : 0;
    if (grab > 0.02 && e.seePos) for (const [s, k] of [['Left', 1], ['Right', -1]]) reach(r, s, _t.set(e.seePos.x + _x.x * 0.18 * k, 1.35, e.seePos.z + _x.z * 0.18 * k), grab);
    return 0;
  }

  dispose() {
    this.eyes?.forEach((m) => m.geometry.dispose());
    this.eyeMat?.dispose();
    this.rig?.dispose();
  }
}
