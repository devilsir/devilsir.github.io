// Sistemas de partículas e efeitos fluidos de alta fidelidade ligados à simulação:
// bolhas refrativas (CO2/ebulição), pluma gasosa/vapor com textura nebulosa suave (sem esferas duras!),
// espuma orgânica, redemoinho, menisco de líquido e gotejamento contínuo.
import * as THREE from '../../../vendor/three.module.js';
import { material, malha, refracao } from '../temas.js';
import { grupo, aoAtualizar } from './base.js';

const TAU = Math.PI * 2;
const OBJ = new THREE.Object3D();

let texVaporCache = null;
function texVaporSuave() {
  if (typeof document === 'undefined') return null;
  if (texVaporCache) return texVaporCache;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, 'rgba(255,255,255,0.72)');
  g.addColorStop(0.42, 'rgba(244,250,255,0.34)');
  g.addColorStop(0.76, 'rgba(232,244,255,0.10)');
  g.addColorStop(1, 'rgba(232,244,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  texVaporCache = new THREE.CanvasTexture(c);
  texVaporCache.colorSpace = THREE.SRGBColorSpace;
  return texVaporCache;
}

/** Bolhas ascendentes refrativas com oscilação lateral senoidal e crescimento de diâmetro. */
export function bolhas({ raio = 0.4, altura = 1, getTaxa = () => 0, n = 40, chave = 'co2', tam = 0.025, cor = null, nome = 'Bolhas' }) {
  const g = grupo(nome);
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(tam, 10, 8), material(chave, undefined, cor), n);
  inst.userData.matKey = chave;
  if (cor != null) inst.userData.cor = cor;
  inst.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,altura/2,0), Math.hypot(raio,altura/2) + tam*1.3);
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  inst.visible = false;
  inst.castShadow = false;
  inst.userData.ignorarRaio = true;
  g.add(inst);
  const sementes = Array.from({ length: n }, (_, i) => [
    Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1),
    Math.abs((Math.sin(i * 78.233) * 12345.678) % 1),
    Math.abs((Math.sin(i * 3.17) * 999.13) % 1),
  ]);
  aoAtualizar(g, (anim) => {
    const taxa = Math.max(0, Math.min(1, getTaxa()));
    const ativos = Math.round(n * taxa);
    inst.visible = ativos > 0;
    inst.count = ativos;
    if (!ativos) return;
    const t = anim?.t ?? 0;
    for (let i = 0; i < ativos; i++) {
      const [a, b, c] = sementes[i];
      const u = (c + t * (0.34 + 0.48 * a)) % 1;
      const ang = a * TAU + t * 0.42;
      const r = raio * Math.sqrt(b) * 0.86;
      const wobX = Math.sin(t * 5.2 + i * 2.1) * raio * 0.07;
      const wobZ = Math.cos(t * 4.6 + i * 1.7) * raio * 0.07;
      const sc = (0.48 + 0.78 * u) * (u > 0.9 ? (1 - u) / 0.1 : 1);
      OBJ.position.set(Math.cos(ang) * r + wobX, u * altura, Math.sin(ang) * r + wobZ);
      OBJ.rotation.set(0, 0, 0);
      OBJ.scale.set(Math.max(0.01, sc * 1.05), Math.max(0.01, sc * 0.92), Math.max(0.01, sc * 1.05));
      OBJ.updateMatrix();
      inst.setMatrixAt(i, OBJ.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });
  return g;
}

/** Pluma ascendente nebulosa de vapor ou gás (sprites radiais macios com turbulência e fade suave). */
export function vaporPluma({ raio = 0.25, altura = 0.8, getTaxa = () => 0, n = 22, chave = 'vapor', tam = 0.07, cor = null, nome = 'Vapor' }) {
  const g = grupo(nome);
  const tex = texVaporSuave();
  const corObj = new THREE.Color(cor ?? (chave === 'co2' ? 0xdcf4ff : 0xffffff));
  const sprites = [];
  const sementes = Array.from({ length: n }, (_, i) => [
    Math.abs((Math.sin(i * 19.31) * 23456.78) % 1),
    Math.abs((Math.sin(i * 53.7) * 9876.54) % 1),
    i / n,
  ]);
  for (let i = 0; i < n; i++) {
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color: corObj,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    sp.userData.ignorarRaio = true;
    g.add(sp);
    sprites.push(sp);
  }
  aoAtualizar(g, (anim) => {
    const taxa = Math.max(0, Math.min(1, getTaxa()));
    const ativos = Math.round(n * taxa);
    const t = anim?.t ?? 0;
    for (let i = 0; i < n; i++) {
      const sp = sprites[i];
      if (i >= ativos) { sp.visible = false; continue; }
      sp.visible = true;
      const [a, b, fase] = sementes[i];
      const u = (fase + t * (0.28 + 0.18 * a)) % 1;
      const espalha = raio * (0.25 + 1.05 * u) * Math.sqrt(b);
      const ang = a * TAU + t * 0.65 + u * 1.6;
      const sc = tam * 3.1 * (0.55 + 1.35 * u);
      sp.position.set(Math.cos(ang) * espalha, u * altura, Math.sin(ang) * espalha);
      sp.scale.set(sc * 1.15, sc * 0.92, 1);
      sp.material.opacity = Math.sin(u * Math.PI) * 0.56 * taxa;
      sp.material.rotation = a * TAU + t * (i % 2 ? 0.35 : -0.35);
    }
  });
  return g;
}

/** Anel orgânico de espuma / krausen na superfície de fermentação ou agitação gasosa. */
export function espumaSuperficie({ raio = 0.4, getAtivo = () => 0, n = 26, cor = 0xf7f2e4, nome = 'Espuma' }) {
  const g = grupo(nome);
  const disco = malha(new THREE.CylinderGeometry(raio * 0.96, raio * 0.98, 0.032, 24), 'espuma', cor);
  disco.castShadow = false;
  disco.userData.ignorarRaio = true;
  g.add(disco);
  const geo = new THREE.SphereGeometry(raio * 0.14, 8, 6);
  const bol = new THREE.InstancedMesh(geo, material('espuma', undefined, cor), n);
  bol.userData.matKey = 'espuma';
  bol.userData.cor = cor;
  bol.castShadow = false;
  bol.userData.ignorarRaio = true;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (i % 3) * 0.2;
    const rr = raio * (0.18 + 0.72 * Math.sqrt(((i * 37) % 100) / 100));
    const sc = 0.5 + 0.75 * (((i * 19) % 10) / 10);
    OBJ.position.set(Math.cos(a) * rr, 0.015, Math.sin(a) * rr);
    OBJ.scale.set(sc, sc * 0.55, sc);
    OBJ.updateMatrix();
    bol.setMatrixAt(i, OBJ.matrix);
  }
  g.add(bol);
  aoAtualizar(g, (anim) => {
    const k = typeof getAtivo() === 'number' ? Math.max(0, Math.min(1, getAtivo())) : getAtivo() ? 1 : 0;
    g.visible = k > 0.02;
    if (!g.visible) return;
    const pulso = 1 + 0.06 * Math.sin((anim?.t ?? 0) * 2.6);
    g.scale.set(1, (0.35 + 0.95 * k) * pulso, 1);
  });
  return g;
}

/** Redemoinho 3D fiel ao SiMoEns (funil cônico refrativo Jw + 3 pás giratórias + espiral superficial de 3 braços catalogSurfaceSwirl). */
export function redemoinho({
  raio = 0.2,
  altura = null,
  getAtivo = () => false,
  getRaio = null,
  getAltura = null,
  getCor = null,
  cor = 0x60a5fa,
  nome = 'Redemoinho',
}) {
  const g = grupo(nome);
  const hBase = altura ?? Math.max(0.03, raio * 1.6);

  // Funil 3D interno (SiMoEns Jw): cone translúcido + 3 cones quadrangulares giratórios entrecruzados
  const vortexPivot = new THREE.Group();
  vortexPivot.visible = false;
  vortexPivot.userData.ignorarRaio = true;
  g.add(vortexPivot);

  const matCone = new THREE.MeshPhysicalMaterial({
    color: cor,
    ...refracao(0.2),
    roughness: 0.06,
    thickness: 0.5,
    opacity: 0.72,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const coneExt = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.08, 0.9, 32, 1, true), matCone);
  coneExt.renderOrder = 2;
  coneExt.userData.ignorarRaio = true;
  vortexPivot.add(coneExt);

  const matsPas = [];
  for (let k = 0; k < 3; k++) {
    const matPa = new THREE.MeshStandardMaterial({
      color: cor,
      roughness: 0.18,
      opacity: 0.36,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const pa = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.04, 0.85, 4, 1, true), matPa);
    pa.rotation.y = (k * Math.PI) / 3;
    pa.renderOrder = 2;
    pa.userData.ignorarRaio = true;
    vortexPivot.add(pa);
    matsPas.push(matPa);
  }

  // Espiral superficial de 3 braços (SiMoEns catalogSurfaceSwirl: 27 gotículas/espuma alongadas em espiral logarítmica)
  const nSwirl = 27;
  const matSwirl = new THREE.MeshBasicMaterial({
    color: 0xa9e7ff,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const swirlInst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), matSwirl, nSwirl);
  swirlInst.frustumCulled = false;
  swirlInst.castShadow = false;
  swirlInst.renderOrder = 7;
  swirlInst.visible = false;
  swirlInst.userData.ignorarRaio = true;
  g.add(swirlInst);

  let intensidade = 0;
  let gainSwirl = 0;
  let angVortex = 0;
  let corAnt = cor;
  const corTmp = new THREE.Color();

  aoAtualizar(g, (anim) => {
    const on = !!getAtivo();
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;

    if (anim?.frameFixo != null) {
      intensidade = on ? 1 : 0;
      gainSwirl = on ? 1 : 0;
      angVortex = on ? -t * 15 : 0;
    } else {
      intensidade = on ? Math.min(1, intensidade + dt * 1.5) : Math.max(0, intensidade - dt * 1.5);
      gainSwirl += ((on ? 1 : 0) - gainSwirl) * Math.min(1, dt * 9);
      angVortex -= dt * 15 * intensidade;
    }

    const rAt = Math.max(0.008, getRaio ? getRaio() : raio);
    const hAt = Math.max(0.012, getAltura ? getAltura() : hBase);

    // Sincroniza cor viva do vórtice com a cor do líquido (ex.: viragem de fenolftaleína)
    if (getCor) {
      const c = getCor();
      if (c != null && c !== corAnt) {
        corAnt = c;
        matCone.color.set(c);
        for (const m of matsPas) m.color.set(c);
        corTmp.set(c).lerp(new THREE.Color(0xffffff), 0.72);
        matSwirl.color.copy(corTmp);
      }
    }

    vortexPivot.visible = intensidade > 0.01 && rAt > 0.008 && hAt > 0.012;
    if (vortexPivot.visible) {
      vortexPivot.position.y = -hAt * 0.45 * intensidade;
      vortexPivot.rotation.y = angVortex;
      vortexPivot.scale.set(rAt * intensidade, hAt * intensidade, rAt * intensidade);
    }

    swirlInst.visible = gainSwirl > 0.015 && rAt > 0.008;
    if (swirlInst.visible) {
      for (let i = 0; i < nSwirl; i++) {
        const limb = Math.floor(i / 9);
        const p = ((i % 9) + 1) / 10;
        const turn = t * 5.4 + (limb * TAU) / 3 + (1 - p) * 2.3;
        const rad = rAt * (0.15 + p * 0.73);
        const y = -rAt * 0.15 * (1 - p) + Math.sin(t + i) * rAt * 0.012;
        const size = Math.max(0.0018, rAt * 0.048) * gainSwirl * (0.61 + p * 0.39);
        OBJ.position.set(Math.cos(turn) * rad, y, Math.sin(turn) * rad);
        OBJ.rotation.set(0, -turn, 0);
        OBJ.scale.set(size * 0.76, size * 0.52, size * 1.75);
        OBJ.updateMatrix();
        swirlInst.setMatrixAt(i, OBJ.matrix);
      }
      swirlInst.instanceMatrix.needsUpdate = true;
    }
  });
  return g;
}

/** Animação de aquecimento/ebulição fiel ao SiMoEns: bolhas ascendentes aceleradas J4 + pluma de vapor térmica $4. */
export function aquecimentoSimoens({
  raio = 0.08,
  altura = 0.14,
  getAtivo = () => false,
  getRaio = null,
  getAltura = null,
  getTopY = null,
  raioBoca = null,
  esferico = false,
  nBolhas = 36,
  nVapor = 20,
  nome = 'Aquecimento SiMoEns',
}) {
  const g = grupo(nome);

  // 1) Bolhas térmicas ascendentes J4 (aceleração y^1.15, oscilação senoidal lateral e estouro no topo)
  const matBol = new THREE.MeshStandardMaterial({
    color: 0xcbf2ff,
    emissive: 0x548eac,
    emissiveIntensity: 0.42,
    roughness: 0.28,
    transparent: true,
    opacity: 0.81,
    depthWrite: false,
  });
  const instBol = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 8), matBol, nBolhas);
  instBol.frustumCulled = false;
  instBol.castShadow = false;
  instBol.renderOrder = 7;
  instBol.visible = false;
  instBol.userData.ignorarRaio = true;
  g.add(instBol);

  const dadosBol = Array.from({ length: nBolhas }, (_, i) => {
    const r1 = Math.abs((Math.sin(i * 12.9898 + 1.1) * 43758.5453) % 1);
    const r2 = Math.abs((Math.sin(i * 78.233 + 2.3) * 12345.678) % 1);
    const r3 = Math.abs((Math.sin(i * 37.719 + 4.7) * 29183.17) % 1);
    const r4 = Math.abs((Math.sin(i * 93.13 + 0.9) * 19283.41) % 1);
    return {
      angle: r1 * TAU,
      radialBias: Math.sqrt(r2) * 0.56,
      speed: 0.48 + r3 * 0.45,
      yOffset: r4,
      scaleRel: 0.058 + r2 * 0.068,
    };
  });

  // 2) Pluma de vapor ascendente $4 (expansão 1 → 3x, deriva helicoidal e fade suave acima de 70 %)
  const matVap = new THREE.MeshBasicMaterial({
    color: 0xd9eaff,
    opacity: 0.36,
    transparent: true,
    depthWrite: false,
  });
  const instVap = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 8), matVap, nVapor);
  instVap.frustumCulled = false;
  instVap.castShadow = false;
  instVap.renderOrder = 8;
  instVap.visible = false;
  instVap.userData.ignorarRaio = true;
  g.add(instVap);

  const dadosVap = Array.from({ length: nVapor }, (_, i) => {
    const r1 = Math.abs((Math.sin(i * 19.31 + 3.1) * 23456.78) % 1);
    const r2 = Math.abs((Math.sin(i * 53.7 + 1.7) * 9876.54) % 1);
    const r3 = Math.abs((Math.sin(i * 41.13 + 5.2) * 31415.92) % 1);
    const u = Math.sqrt(r2) * 0.85;
    return {
      cx: Math.cos(r1 * TAU) * u,
      cz: Math.sin(r1 * TAU) * u,
      speed: 0.48 + r3 * 0.42,
      yOffset: i / nVapor,
      scaleRel: 0.065 + r1 * 0.085,
    };
  });

  let gainB = 0;
  let gainV = 0;

  aoAtualizar(g, (anim) => {
    const on = !!getAtivo();
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;

    if (anim?.frameFixo != null) {
      gainB = on ? 1 : 0;
      gainV = on ? 1 : 0;
    } else {
      gainB = on ? Math.min(1, gainB + dt * 3.8) : Math.max(0, gainB - dt * 3.8);
      gainV = on ? Math.min(1, gainV + dt * 3.1) : Math.max(0, gainV - dt * 3.1);
    }

    const rAt = Math.max(0.008, getRaio ? getRaio() : raio);
    const hAt = Math.max(0.01, getAltura ? getAltura() : altura);
    const topY = getTopY ? getTopY() : hAt;
    const yBot = Math.max(0.004, topY - hAt);

    instBol.visible = gainB > 0.01 && hAt > 0.012;
    if (instBol.visible) {
      for (let i = 0; i < nBolhas; i++) {
        const d = dadosBol[i];
        let M = (t * d.speed + d.yOffset) % 1;
        M = Math.max(0.02, Math.min(0.98, M));
        const wy = yBot + Math.pow(M, 1.15) * hAt;
        const fracY = Math.max(0, Math.min(1, (wy - yBot) / hAt));
        let C = rAt * 0.56;
        if (esferico) C = Math.max(rAt * 0.16, rAt * (0.22 + 0.42 * Math.sin(fracY * Math.PI)));
        const rad = d.radialBias * C;
        const wobX = Math.sin(t * 5 + i) * 0.025 * C * gainB;
        const wobZ = Math.cos(t * 4 + i) * 0.025 * C * gainB;
        const maxS = Math.max(0.0022, rAt * d.scaleRel);
        let sc = (0.41 + M * 0.59) * maxS * gainB;
        if (M > 0.93) sc *= (1 - M) / 0.07;
        OBJ.position.set(Math.cos(d.angle) * rad + wobX, wy, Math.sin(d.angle) * rad + wobZ);
        OBJ.rotation.set(0, 0, 0);
        OBJ.scale.set(sc, sc, sc);
        OBJ.updateMatrix();
        instBol.setMatrixAt(i, OBJ.matrix);
      }
      instBol.instanceMatrix.needsUpdate = true;
    }

    instVap.visible = gainV > 0.01 && hAt > 0.012;
    if (instVap.visible) {
      const rVap = raioBoca ?? rAt * 0.8;
      const elevMax = Math.max(0.14, Math.min(0.46, rVap * 2.6));
      for (let i = 0; i < nVapor; i++) {
        const d = dadosVap[i];
        const prog = (t * d.speed + d.yOffset) % 1;
        const vy = topY + 0.008 + prog * elevMax;
        const baseS = Math.max(0.006, rVap * d.scaleRel);
        let sc = baseS * (1 + prog * 2.0) * gainV;
        if (prog > 0.7) sc *= (1 - prog) / 0.3;
        const dx = Math.sin(t * 2 + i) * 0.22 * prog * rVap;
        const dz = Math.cos(t * 2 + i) * 0.22 * prog * rVap;
        OBJ.position.set(d.cx * rVap + dx, vy, d.cz * rVap + dz);
        OBJ.rotation.set(0, 0, 0);
        OBJ.scale.set(sc, sc, sc);
        OBJ.updateMatrix();
        instVap.setMatrixAt(i, OBJ.matrix);
      }
      instVap.instanceMatrix.needsUpdate = true;
    }
  });
  return g;
}

/** Gotejamento contínuo com geometria de gota alongada. */
export function gotejamento({ de, ate, getAtivo = () => false, getCor = () => 0xd9c27a, n = 6, nome = 'Gotas' }) {
  const g = grupo(nome);
  const geo = new THREE.SphereGeometry(0.017, 10, 8);
  geo.scale(0.82, 1.5, 0.82);
  const inst = new THREE.InstancedMesh(geo, material('liquido', undefined, getCor()), n);
  inst.userData.matKey = 'liquido';
  inst.userData.cor = getCor();
  inst.frustumCulled = false;
  inst.castShadow = false;
  inst.userData.ignorarRaio = true;
  g.add(inst);
  const p = new THREE.Vector3();
  let corAnt = getCor();
  aoAtualizar(g, (anim) => {
    const on = getAtivo();
    inst.visible = !!on;
    if (!on) return;
    const c = getCor();
    if (c !== corAnt) {
      corAnt = c;
      inst.material = material('liquido', undefined, c);
      inst.userData.cor = c;
    }
    const t = anim?.t ?? 0;
    for (let i = 0; i < n; i++) {
      const u = (i / n + t * 1.25) % 1;
      p.lerpVectors(de, ate, u * u);
      OBJ.position.copy(p);
      OBJ.rotation.set(0, 0, 0);
      OBJ.scale.set(1, 0.8 + 0.65 * u, 1);
      OBJ.updateMatrix();
      inst.setMatrixAt(i, OBJ.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });
  return g;
}
