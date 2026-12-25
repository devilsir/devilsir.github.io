import * as THREE from 'three';

// Muitos sprites num só desenho. Cada item: { pos, w, h, cor, op, rot, giro }.
export function criarLote(itens, map, { blending = THREE.AdditiveBlending, dinamico = false } = {}) {
  const n = itens.length;
  const geo = new THREE.InstancedBufferGeometry();
  // Polígono justo em vez de quadrado: os cantos da imagem são vazios e custam caro
  const molde = new THREE.CircleGeometry(0.48, 12);
  geo.setAttribute('position', molde.attributes.position);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: molde.attributes.position.count * 2 }, (_, i) => molde.attributes.position.array[Math.floor(i / 2) * 3 + (i % 2)] + 0.5), 2));
  geo.setIndex(molde.index);
  geo.instanceCount = n;
  const pos = new Float32Array(n * 3);
  const forma = new Float32Array(n * 4);
  const cor = new Float32Array(n * 4);
  const c = new THREE.Color();
  itens.forEach((it, i) => {
    it.pos.toArray(pos, i * 3);
    forma.set([it.w, it.h ?? it.w, it.rot || 0, it.giro || 0], i * 4);
    c.set(it.cor);
    cor.set([c.r, c.g, c.b, it.op ?? 1], i * 4);
  });
  const aPos = new THREE.InstancedBufferAttribute(pos, 3);
  if (dinamico) aPos.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iPos', aPos);
  geo.setAttribute('iForma', new THREE.InstancedBufferAttribute(forma, 4));
  geo.setAttribute('iCor', new THREE.InstancedBufferAttribute(cor, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uMap: { value: map } },
    vertexShader: /* glsl */ `
      attribute vec3 iPos;
      attribute vec4 iForma;
      attribute vec4 iCor;
      uniform float uTime;
      varying vec2 vUv;
      varying vec4 vCor;
      void main() {
        vUv = uv;
        vCor = iCor;
        vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
        float a = iForma.z + iForma.w * uTime;
        vec2 p = position.xy * iForma.xy * length(modelMatrix[0].xyz);
        mv.xy += vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
        // O que encosta na lente se desfaz em vez de cobrir a tela (e nem é desenhado).
        float perto = max(abs(p.x), abs(p.y)) * 2.0 / max(0.01, -mv.z);
        vCor.a *= 1.0 - smoothstep(1.0, 2.2, perto);
        gl_Position = vCor.a < 0.004 ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying vec2 vUv;
      varying vec4 vCor;
      void main() { gl_FragColor = texture2D(uMap, vUv) * vCor; }
    `,
    transparent: true,
    depthWrite: false,
    blending
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

// Prepara as cenas uma única vez: guarda só os materiais que têm relógio ou pulso,
// e faz o brilho aditivo não contar como matéria opaca na hora de fundir camadas.
export function prepararGrupo(group) {
  const vivos = new Set();
  group.traverse(o => {
    [].concat(o.material || []).forEach(m => {
      if (m.uniforms?.uTime || m.uniforms?.uPulse) vivos.add(m);
      if (m.blending === THREE.AdditiveBlending) {
        m.blending = THREE.CustomBlending;
        m.blendSrc = THREE.SrcAlphaFactor;
        m.blendDst = THREE.OneFactor;
        m.blendSrcAlpha = THREE.ZeroFactor;
        m.blendDstAlpha = THREE.OneFactor;
      }
    });
  });
  group.userData.vivos = [...vivos];
}

export function animarMateriais(group, pulse, elapsed) {
  if (!group.userData.vivos) prepararGrupo(group);
  for (const m of group.userData.vivos) {
    if (m.uniforms.uTime) m.uniforms.uTime.value = elapsed;
    if (m.uniforms.uPulse) m.uniforms.uPulse.value = pulse;
  }
}

// Muitos discos inclinados (galáxias distantes) num só desenho. Item: { pos, rot, w, h, cor }.
export function criarDiscos(itens, map, opacity) {
  const mat = new THREE.MeshBasicMaterial({
    map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, itens.length);
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  itens.forEach((it, i) => {
    o.position.copy(it.pos);
    o.rotation.copy(it.rot);
    o.scale.set(it.w, it.h, 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, c.set(it.cor));
  });
  mesh.frustumCulled = false;
  return mesh;
}

// Une peças de um mesmo material translúcido numa pele só: primeiro grava a
// profundidade de todas, depois pinta apenas o que está na frente. Sem emendas à vista.
export function unirCasca(raiz, material) {
  const soFundo = material.clone();
  soFundo.colorWrite = false;
  soFundo.depthWrite = true;
  soFundo.side = THREE.FrontSide;
  material.side = THREE.FrontSide;
  const pecas = [];
  raiz.traverse(o => { if (o.material === material) pecas.push(o); });
  pecas.forEach(o => {
    const f = new THREE.Mesh(o.geometry, soFundo);
    f.renderOrder = 5;
    o.renderOrder = 6;
    o.add(f);
  });
}

// Faz a borda de um terreno sumir na neblina em vez de terminar em linha reta
export function dissolverBorda(material, dentro, fora) {
  material.transparent = true;
  material.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vChao;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvChao = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vChao;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.a *= smoothstep(${fora.toFixed(2)}, ${dentro.toFixed(2)}, length(vChao));`);
  };
}
