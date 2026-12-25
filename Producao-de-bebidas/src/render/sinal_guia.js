// Sinalização da aula no 3D: a peça certa brilha, um marcador dourado paira sobre ela e um anel marca o chão.
// Substitui a caixa de arame, que cercava a máquina inteira e não dizia onde mexer.
import * as THREE from '../../vendor/three.module.js';
import { movimentoReduzido } from './movimento.js';

const OURO = 0xffcf7d, LIMITE_MALHAS = 36;

const matBrilho = () => new THREE.ShaderMaterial({
  uniforms: { cor: { value: new THREE.Color(OURO) }, forca: { value: 0 } },
  vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * mv; }`,
  // Contorno luminoso (fresnel) e uma faixa de luz que sobe pela peça.
  fragmentShader: `uniform vec3 cor; uniform float forca; varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(cor * (f * 1.35 + 0.16) * forca, 1.0); }`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthFunc: THREE.LessEqualDepth, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide, toneMapped: false,
});

export class SinalGuia {
  constructor(cena) {
    this.grupo = new THREE.Group();
    this.grupo.name = 'Sinal do guia';
    this.grupo.visible = false;
    this.brilho = matBrilho();
    this.capas = [];
    this.ancora = new THREE.Vector3(); // ponto que a etiqueta da tela segue
    this.nasceu = 0;
    const basico = (op, frente = false) => new THREE.MeshBasicMaterial({ color: OURO, transparent: true, opacity: op, depthWrite: false, depthTest: !frente, side: THREE.DoubleSide, fog: false, toneMapped: false });
    // Marcador: gota invertida com aro. A cópia apagada atravessa os objetos, para nunca sumir atrás de uma máquina.
    const gota = new THREE.LatheGeometry([[0, 0], [.1, .16], [.2, .36], [.235, .52], [.2, .68], [.1, .78], [0, .81]].map(([r, y]) => new THREE.Vector2(r, y)), 20), aro = new THREE.TorusGeometry(.36, .018, 8, 40);
    this.pino = new THREE.Group();
    const corpo = new THREE.Mesh(gota, new THREE.MeshStandardMaterial({ color: 0xe9bd6a, metalness: .85, roughness: .22, emissive: 0xb67a22, emissiveIntensity: .55, fog: false }));
    const fantasma = new THREE.Mesh(gota, basico(.22, true));
    this.aro = new THREE.Mesh(aro, basico(.85)); this.aro.position.y = .5; this.aro.rotation.x = Math.PI / 2;
    this.pino.add(fantasma, corpo, this.aro);
    // Anel no chão: um fixo e dois que se abrem
    this.aneis = [0, 1, 2].map((i) => new THREE.Mesh(new THREE.RingGeometry(i ? .982 : .966, 1, 72), basico(i ? .5 : .9)));
    this.chao = new THREE.Group(); this.chao.rotation.x = -Math.PI / 2; this.chao.add(...this.aneis);
    this.grupo.add(this.pino, this.chao);
    this.grupo.traverse((o) => { o.userData.ignorarRaio = true; o.castShadow = false; if (o.isMesh) { o.renderOrder = 30; o.raycast = () => {}; } });
    cena.add(this.grupo);
  }

  get visible() { return this.grupo.visible; }

  /** Troca a peça sinalizada. As capas de brilho são filhas das malhas, então acompanham qualquer animação. */
  definir(obj, t = 0) {
    for (const c of this.capas) c.removeFromParent();
    this.capas.length = 0;
    this.obj = obj;
    this.nasceu = t;
    if (!obj) { this.grupo.visible = false; return; }
    const malhas = [];
    obj.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.rotulo && !o.userData.visor && !o.userData.sinal && o.geometry.attributes.normal && o.geometry.attributes.position.count < 16000 && !(o.material.transparent && o.material.opacity < .5)) malhas.push(o); });
    if (malhas.length > LIMITE_MALHAS) malhas.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count).length = LIMITE_MALHAS;
    for (const o of malhas) {
      const c = new THREE.Mesh(o.geometry, this.brilho);
      c.userData.sinal = c.userData.ignorarRaio = true;
      c.castShadow = false; c.renderOrder = 6; c.raycast = () => {};
      c.layers.mask = o.layers.mask;
      o.add(c); this.capas.push(c);
    }
  }

  /** `limites` é a caixa da peça no mundo; o tamanho do marcador acompanha a distância da câmera. */
  posicionar(limites) {
    this.grupo.visible = !!this.obj && !limites.isEmpty();
    if (!this.grupo.visible) return;
    const tam = limites.getSize(this._t ??= new THREE.Vector3()), c = limites.getCenter(this._c ??= new THREE.Vector3());
    this.base = { x: c.x, y: limites.max.y, z: c.z };
    const noChao = limites.min.y < .6;
    this.chao.visible = noChao && Math.max(tam.x, tam.z) < 6;
    if (this.chao.visible) { this.chao.position.set(c.x, Math.max(.014, limites.min.y < .12 ? limites.min.y + .014 : .014), c.z); this.raio = Math.max(tam.x, tam.z) * .6 + .1; }
  }

  quadro(t, camera) {
    if (!this.grupo.visible) return;
    const parado = movimentoReduzido(), onda = parado ? .5 : .5 + .5 * Math.sin(t * 3.1), k = Math.min(1, (t - this.nasceu) * 2.6), entra = 1 - (1 - k) ** 3;
    this.brilho.uniforms.forca.value = entra * (.42 + onda * .5);
    const d = camera.position.distanceTo(this._p ??= new THREE.Vector3().copy(this.base)), s = THREE.MathUtils.clamp(d * .052, .03, .62);
    this._p.copy(this.base);
    this.pino.position.set(this.base.x, this.base.y + s * (.28 + (parado ? 0 : .13 * onda)) + (1 - entra) * s * 2.2, this.base.z);
    this.pino.scale.setScalar(s * (.4 + entra * .6));
    this.pino.rotation.y = parado ? 0 : t * 1.1;
    this.aro.rotation.set(Math.PI / 2 + (parado ? 0 : Math.sin(t * 1.7) * .22), parado ? 0 : Math.cos(t * 1.3) * .22, 0);
    this.ancora.set(this.base.x, this.base.y + s * 1.35, this.base.z);
    if (this.chao.visible) this.aneis.forEach((a, i) => {
      const f = i ? ((t * .42 + i * .5) % 1) : 0;
      a.visible = !i || !parado;
      a.scale.setScalar(this.raio * (i ? 1 + f * .34 : 1) * entra);
      a.material.opacity = i ? (1 - f) * .5 * entra : .85 * entra;
    });
  }
}
