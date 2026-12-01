// =============================================================================
// engine/entity/body.js — silhueta procedural (fallback quando o glTF não carrega)
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import * as THREE from 'three';

export class StalkerBody {
  /** Silhueta procedural original (usada se o modelo glTF não carregar). */
  _buildProcedural(mat, makeEye) {
    const add = (geo, x, y, z, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, 0, rz);
      m.scale.set(sx, sy, sz);
      this.body.add(m);
      this.disposables.push(geo);
      return m;
    };
    add(new THREE.CylinderGeometry(0.17, 0.09, 1.35, 10, 24), 0, 1.6, 0, 0.12);
    add(new THREE.CylinderGeometry(0.05, 0.4, 0.12, 8, 2), 0, 2.22, 0.02, 0, 0, 1, 1, 0.55);
    add(new THREE.CylinderGeometry(0.04, 0.06, 0.4, 6, 8), 0, 2.4, 0.06, 0.35);
    this.head = add(new THREE.SphereGeometry(0.17, 16, 12), 0, 2.66, 0.12, 0.25, 0, 0.82, 1.4, 0.95);
    const armGeo = new THREE.CylinderGeometry(0.03, 0.05, 1.8, 6, 20);
    armGeo.translate(0, -0.9, 0);
    this.armL = add(armGeo, -0.3, 2.2, 0.02, 0, -0.08);
    this.armR = new THREE.Mesh(armGeo, mat);
    this.armR.position.set(0.3, 2.2, 0.02);
    this.armR.rotation.z = 0.08;
    this.body.add(this.armR);
    const legGeo = new THREE.CylinderGeometry(0.045, 0.07, 1.05, 6, 10);
    legGeo.translate(0, -0.52, 0);
    this.legL = add(legGeo, -0.09, 1.02, 0);
    this.legR = new THREE.Mesh(legGeo, mat);
    this.legR.position.set(0.09, 1.02, 0);
    this.body.add(this.legR);
    if (this.o.eyes) {
      for (const sx of [-0.055, 0.055]) {
        const e = makeEye();
        e.position.set(sx, 2.7, 0.27);
        this.body.add(e);
      }
    }
  }
}
