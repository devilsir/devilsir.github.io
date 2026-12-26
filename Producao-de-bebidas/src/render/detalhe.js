import * as THREE from '../../vendor/three.module.js';

function simplificar(geo) {
  // Geometrias transformadas depois da construção não podem ser recriadas pelos parâmetros.
  if (geo.attributes.position?.version || geo.morphAttributes.position) return null;
  const p = geo.parameters;
  if (!p) return null;
  switch (geo.type) {
    case 'LatheGeometry':
      return p.segments > 15 ? () => new THREE.LatheGeometry(p.points, 12, p.phiStart, p.phiLength) : null;
    case 'CylinderGeometry':
      return p.radialSegments > 12 ? () => new THREE.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,10,
        Math.min(2,p.heightSegments),p.openEnded,p.thetaStart,p.thetaLength) : null;
    case 'SphereGeometry':
      return p.widthSegments > 12 ? () => new THREE.SphereGeometry(p.radius,10,6,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength) : null;
    case 'TorusGeometry':
      return p.tubularSegments > 18 ? () => new THREE.TorusGeometry(p.radius,p.tube,5,14,p.arc) : null;
    default:
      return null;
  }
}

// Peças feitas da mesma geometria dividem também a versão simples.
const simplesDe = new WeakMap();
function versaoSimples(peca) {
  if (peca.simples) return peca.simples;
  if (!simplesDe.has(peca.original)) simplesDe.set(peca.original, peca.criar());
  return peca.simples = simplesDe.get(peca.original);
}

export class DetalheCena {
  constructor() {
    this.pecas = [];
    this.registradas = new WeakMap();
    this.vidros = new WeakMap();
    this.frustum = new THREE.Frustum();
    this.projecao = new THREE.Matrix4();
    this.esfera = new THREE.Sphere();
    this.proximo = -Infinity;
  }

  registrar(raiz) {
    raiz.traverse(obj => {
      if (!obj.isMesh || obj.isInstancedMesh || obj.userData.visor || this.registradas.has(obj)) return;
      const original = obj.geometry;
      const criar = simplificar(original);
      const vidro = ['vidro','vidroAmbar','vidroFosco'].includes(obj.userData.matKey);
      if (!criar && !vidro) return;
      if (!original.boundingSphere) original.computeBoundingSphere();
      const peca = { obj, original, criar, vidro, simples:null };
      this.registradas.set(obj,peca);
      this.pecas.push(peca);
    });
    this.proximo = -Infinity;
  }

  /** Geometrias que esta peça pode usar: a completa e a de longe. */
  versoes(obj) {
    const peca = this.registradas.get(obj);
    return peca?.criar ? [peca.original,versaoSimples(peca)] : null;
  }

  prepararCamera(camera) {
    this.frustum.setFromProjectionMatrix(this.projecao.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  }

  atualizar(camera, t, nivel, visivel, macro = false, fixo = false, mapa = false) {
    if (!fixo && t < this.proximo) return;
    this.proximo = t + .14;
    const limite = nivel === 'alta' ? 43 : nivel === 'baixa' ? 19 : 29;
    for (const peca of this.pecas) {
      const { obj, original, criar, vidro } = peca;
      if ((obj.geometry !== original && obj.geometry !== peca.simples) || !visivel(obj)) continue;
      this.esfera.copy(original.boundingSphere).applyMatrix4(obj.matrixWorld);
      if (!macro && !this.frustum.intersectsSphere(this.esfera)) continue;
      const distancia = this.esfera.center.distanceToSquared(camera.position);
      const detalhe = macro && obj.layers.isEnabled(1) || distancia < 2.25 || distancia < (this.esfera.radius * limite * camera.zoom) ** 2;
      if (detalhe) obj.geometry = original;
      else if (criar) obj.geometry = versaoSimples(peca);
      if (vidro) this.ajustarVidro(obj, !mapa||nivel==='alta' ? detalhe || distancia < (4 * camera.zoom) ** 2 : macro || distancia < 4);
    }
  }

  ajustarVidro(obj, perto) {
    const material = obj.userData.matOriginal;
    if (!material?.transparent || material.forceSinglePass || material.side !== THREE.DoubleSide || obj.userData.cutaway) return;
    let simples = this.vidros.get(material);
    if (perto) {
      if (simples && obj.material === simples) obj.material = material;
    } else if (obj.material === material) {
      if (!simples) {
        simples = material.clone();
        simples.forceSinglePass = true;
        this.vidros.set(material,simples);
      }
      obj.material = simples;
    }
  }
}
