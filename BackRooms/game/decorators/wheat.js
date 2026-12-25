// =============================================================================
// game/decorators/wheat.js — Nível 10 — Safra Farta
// Trigo até onde a neblina deixa ver, sebes, um celeiro, espantalhos. O trigo é um
// tapete de tufos que acompanha a câmera e lê num mapa onde pode crescer (estradas,
// celeiros e lagoas ficam limpos); balança no vento e se abre onde você passa.
// Agachado no meio dele, ninguém te vê (level.coverAt). Um dos espantalhos anda.
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { findPath, worldToCell, passable } from '../../engine/maze.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { Scarecrow } from '../creatures/scarecrow.js';
import { barn, farmMaterials, hayRoll, windpump, fallenFence, pondMaterial, reeds } from '../props/nature.js';
import { tree, leafMaterial } from '../props/street.js';

const RANGE = 23; // m de trigo em volta da câmera

function tuftTexture() {
  const S = 512; // desenha em 512, em dobro de resolução: de perto a espiga continua fina
  const c = makeCanvas(1024, 1024);
  const k = ctx2d(c);
  k.scale(2, 2);
  const rng = mulberry32(10);
  k.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 34 + rng() * (S - 68);
    const lean = (rng() - 0.5) * 90;
    const top = 74 + rng() * 120;
    const g = k.createLinearGradient(0, S, 0, top);
    g.addColorStop(0, '#4c3f22');
    g.addColorStop(0.5, '#94793f');
    g.addColorStop(1, '#bd9f5c');
    k.strokeStyle = g;
    k.lineWidth = 2.2 + rng() * 1.3;
    k.beginPath();
    k.moveTo(x, S);
    k.quadraticCurveTo(x, 280, x + lean, top);
    k.stroke();
    // folha seca, comprida
    if (rng() < 0.7) {
      const y = 270 + rng() * 160;
      const s = rng() < 0.5 ? -1 : 1;
      k.lineWidth = 3.2;
      k.beginPath();
      k.moveTo(x, y);
      k.quadraticCurveTo(x + s * 26, y - 60, x + s * (44 + rng() * 26), y - 10 + rng() * 40);
      k.stroke();
    }
    // espiga: grãos em espinha e as barbas para cima
    const tone = ['#c9aa66', '#b8954f', '#d6bb7c'][Math.floor(rng() * 3)];
    k.save();
    k.translate(x + lean, top);
    k.rotate(lean * 0.006);
    k.strokeStyle = '#d9c48c';
    k.lineWidth = 1.1;
    for (let j = 0; j < 12; j++) {
      const s = j % 2 ? 1 : -1;
      k.beginPath();
      k.moveTo(s * 2, 22 - j * 4.6);
      k.quadraticCurveTo(s * 5, -8 - j * 5, s * (7 + (j % 5) * 1.6), -30 - j * 4.5);
      k.stroke();
    }
    // grão por grão, com a sombra de um no outro
    for (let j = 0; j < 9; j++) for (const s of [-1, 1]) {
      k.save();
      k.translate(s * 2.9, 30 - j * 6.6);
      k.rotate(s * 0.36);
      k.fillStyle = '#7d6330';
      k.beginPath();
      k.ellipse(0, 0.9, 2.9 - j * 0.12, 5.7, 0, 0, 7);
      k.fill();
      k.fillStyle = tone;
      k.beginPath();
      k.ellipse(0, 0, 2.4 - j * 0.1, 5, 0, 0, 7);
      k.fill();
      k.restore();
    }
    k.restore();
  }
  return toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}

/** Marca de pneu na terra úmida: garras em espinha, beirada que se desfaz. */
function rutTexture() {
  const c = makeCanvas(64, 1024);
  const k = ctx2d(c);
  const r = mulberry32(17);
  for (let y = 0; y < 1024; y += 4) {
    const w = 21 + Math.sin(y * 0.021) * 4 + r() * 5;
    k.fillStyle = `rgba(52,41,27,${0.5 + r() * 0.2})`;
    k.fillRect(32 - w, y, w * 2, 5);
  }
  k.strokeStyle = 'rgba(26,20,12,0.5)';
  k.lineWidth = 4;
  for (let y = 0; y < 1040; y += 15) {
    if (r() < 0.12) continue;
    k.beginPath();
    k.moveTo(14, y);
    k.lineTo(32, y - 9);
    k.lineTo(50, y);
    k.stroke();
  }
  return toTexture(c, { srgb: true });
}

/** Céu nublado que anda devagar. `top`/`low` = cores; serve também à cidade. */
export function skyDome(ctx, { top, low, cloud = 0.5, speed = 0.01, glow = null }) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uTime: ctx.level.uTime, uTop: { value: new THREE.Color(top) }, uLow: { value: new THREE.Color(low) }, uCloud: { value: cloud }, uSpeed: { value: speed }, uGlow: { value: new THREE.Color(glow ?? 0) }, uTint: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uTop; uniform vec3 uLow; uniform float uCloud; uniform float uSpeed; uniform vec3 uGlow; uniform vec3 uTint; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += n(p) * a; p = p * 2.03 + 7.1; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vD);
        float y = max(d.y, 0.0);
        vec3 col = mix(uLow, uTop, pow(y, 0.55));
        vec2 uv = d.xz / (y + 0.16) * 0.9 + uTime * uSpeed;
        float c = fbm(uv);
        col *= 1.0 + (c - 0.5) * uCloud * smoothstep(0.02, 0.25, y) * 1.6;
        col += uGlow * exp(-y * 5.0) * (0.7 + c * 0.6);
        gl_FragColor = vec4(col * uTint, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), mat);
  m.frustumCulled = false;
  m.renderOrder = -10;
  ctx.group.add(m);
  ctx.disposables.push(mat);
  ctx.level.sky = mat;
  return mat;
}

export function decorateWheat(ctx) {
  const { maze, rng, level, group, batch, M, game } = ctx;
  const { W, H, cell } = maze;
  const size = W * cell;
  skyDome(ctx, { top: 0x7d8688, low: 0xb4b5a8, cloud: 0.55, speed: 0.006 });

  // ---- mapa do trigo: 1 = cresce, 0 = limpo
  const R = 1024;
  const cv = makeCanvas(R, R);
  const k = ctx2d(cv);
  const px = R / size;
  k.fillStyle = '#fff';
  k.fillRect(0, 0, R, R);
  // falhas irregulares
  for (let i = 0; i < 26; i++) {
    const g = k.createRadialGradient(0, 0, 1, 0, 0, (2 + rng() * 5) * px);
    g.addColorStop(0, 'rgba(0,0,0,0.75)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    k.save();
    k.translate(rng() * R, rng() * R);
    k.fillStyle = g;
    k.fillRect(-60, -60, 120, 120);
    k.restore();
  }
  const clear = (x, z, w, d) => {
    k.fillStyle = '#000';
    k.fillRect((x - w / 2) * px, (z - d / 2) * px, w * px, d * px);
  };
  // sebes: nada cresce encostado
  for (const s of ctx.segs.full) clear(s.x, s.z, s.rot ? 1.5 : cell + 0.4, s.rot ? cell + 0.4 : 1.5);
  // estradas de terra: do começo às saídas e às bordas
  const center = (c) => ctx.cellCenter(c.x, c.y);
  const roads = [];
  const targets = [...level.portals.map((p) => worldToCell(maze, p.position.x, p.position.z)), ...(maze.seams || [])];
  for (const t of targets) {
    const path = findPath(maze, ctx.spawnCell.x, ctx.spawnCell.y, t.x, t.y);
    if (path.length) roads.push([ctx.spawnCell, ...path]);
  }
  k.lineCap = k.lineJoin = 'round';
  const line = (path, w, col) => {
    k.strokeStyle = col;
    k.lineWidth = w * px;
    k.beginPath();
    path.forEach((c, i) => {
      const q = center(c);
      k[i ? 'lineTo' : 'moveTo'](q.x * px, q.z * px);
    });
    k.stroke();
  };
  for (const r of roads) line(r, 2.7, '#000');
  for (const r of roads) line(r, 0.5, '#5a5a5a'); // capim ralo entre as marcas de pneu
  barns(ctx, clear);
  ponds(ctx, clear, k, px);
  farmyard(ctx, clear, roads);
  const mask = toTexture(cv, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  mask.flipY = false;
  ctx.disposables.push(mask);
  const data = k.getImageData(0, 0, R, R).data;
  const wheatAt = (x, z) => {
    const i = (Math.floor(z * px) * R + Math.floor(x * px)) * 4;
    return x < 0 || z < 0 || x >= size || z >= size ? 0 : data[i] / 255;
  };
  level.coverAt = (x, z) => (wheatAt(x, z) > 0.55 ? 0.12 : 1); // agachado: quanto da visibilidade sobra
  level.surfaceAt = (x, z) => (wheatAt(x, z) > 0.5 ? 'wheat' : null);

  // ---- estrada: terra úmida e batida nas marcas de pneu
  const rutTex = rutTexture();
  const rut = new THREE.MeshStandardMaterial({ map: rutTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, roughness: 0.8 });
  ctx.disposables.push(rut, rutTex);
  for (const r of roads) r.forEach((c, i) => {
    const n = r[i + 1];
    const a = center(c);
    const mk = (x, z, w, d) => batch.add(P.UNIT.plane, rut, P.xf(x, 0.008, z, 0, Math.min(w, d), Math.max(w, d), 1, -Math.PI / 2, w > d ? Math.PI / 2 : 0));
    if (!n) return;
    const b = center(n);
    // duas marcas de pneu
    for (const s of [-0.62, 0.62]) mk((a.x + b.x) / 2 + (a.x === b.x ? s : 0), (a.z + b.z) / 2 + (a.x === b.x ? 0 : s), a.x === b.x ? 0.46 : cell + 0.4, a.x === b.x ? cell + 0.4 : 0.46);
  });

  wheatField(ctx, mask, size);
  hedges(ctx);

  // ---- espantalhos de enfeite (um deles não é enfeite: biome.hazard)
  const stills = [];
  const free = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && ctx.dist[c.y * W + c.x] > 1);
  for (let i = 0; i < 6 && free.length; i++) {
    const c = free.splice(Math.floor(rng() * free.length), 1)[0];
    const q = center(c);
    const s = new Scarecrow({ seed: 11 + i, still: true });
    const x = q.x + (rng() - 0.5) * 3;
    const z = q.z + (rng() - 0.5) * 3;
    s.root.position.set(x, 0, z);
    s.root.rotation.y = rng() * 6;
    s.body.rotation.z = (rng() - 0.5) * 0.12;
    s.head.rotation.set(0.25, (rng() - 0.5) * 0.7, (rng() - 0.5) * 0.5);
    group.add(s.root);
    stills.push(s);
    ctx.addBox({ ...P.aabb(x, z, 0.2, 0.2) }, { sight: false });
  }
  level.loops.push({ stop: () => stills.forEach((s) => s.dispose()) });
  crows(ctx, stills);

  // ---- garoa e vento
  if (!ctx.preview && !game.flags.wheatHint) {
    game.flags.wheatHint = true;
    game.flags.journalTips.add('Nível 10: agachado no trigo, ninguém te vê. Conte os espantalhos. Se um mudou de lugar, não tire os olhos dele.');
    setTimeout(() => game.toast('Céu aberto. Trigo. Nenhum vento, e mesmo assim ele balança.', 5), 2500);
  }
}

/** Tufos instanciados que se repetem em volta da câmera. */
function wheatField(ctx, mask, size) {
  const { level, group } = ctx;
  const N = { high: 11000, medium: 7000, low: 4500 }[ctx.game.quality.key];
  const quad = new THREE.PlaneGeometry(0.95, 1.18, 1, 3).translate(0, 0.59, 0);
  const cross = quad.clone().rotateY(Math.PI / 2);
  const g = new THREE.InstancedBufferGeometry();
  const pos = [...quad.attributes.position.array, ...cross.attributes.position.array];
  const uv = [...quad.attributes.uv.array, ...cross.attributes.uv.array];
  const n0 = quad.attributes.position.count;
  const idx = [...quad.index.array, ...Array.from(cross.index.array, (i) => i + n0)];
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const off = new Float32Array(N * 4);
  const side = Math.ceil(Math.sqrt(N));
  const S = RANGE * 2;
  for (let i = 0; i < N; i++) off.set([(((i % side) + Math.random()) / side) * S, ((Math.floor(i / side) + Math.random()) / side) * S, Math.random() * 6.28, 0.78 + Math.random() * 0.42], i * 4);
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4));
  g.instanceCount = N;
  const tex = tuftTexture();
  const u = { uTime: level.uTime, uCam: { value: new THREE.Vector3() }, uYou: { value: new THREE.Vector3() }, uMask: { value: mask }, uSize: { value: size }, uDir: { value: new THREE.Vector2(0, -1) } };
  // luz de dia igual em toda parte: a cor vem do céu (follow), sem calcular 10 luzes por folha
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aOff; uniform float uTime; uniform vec3 uCam; uniform vec3 uYou; uniform sampler2D uMask; uniform float uSize; varying vec3 vShade;`)

      .replace('#include <begin_vertex>', `
        vec2 o = aOff.xy;
        vec2 wp = uCam.xz + mod(o - uCam.xz, ${S.toFixed(1)}) - ${RANGE.toFixed(1)};
        float grow = texture2D(uMask, wp / uSize).r;
        float dist = length(wp - uCam.xz);
        float vis = step(0.25, grow) * smoothstep(${RANGE.toFixed(1)}, ${(RANGE * 0.8).toFixed(1)}, dist) * step(0.0, wp.x) * step(0.0, wp.y) * step(wp.x, uSize) * step(wp.y, uSize);
        float c = cos(aOff.z), s = sin(aOff.z);
        vec3 transformed = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c);
        transformed *= aOff.w * (0.55 + 0.45 * grow) * vis;
        float bend = uv.y * uv.y;
        float gust = sin(wp.x * 0.16 + wp.y * 0.11 + uTime * 0.9) * 0.5 + sin(wp.x * 0.5 - wp.y * 0.37 + uTime * 2.1) * 0.25;
        // a rajada clareia a espiga que deita; o tom muda de um canto da roça para o outro; o pé fica na sombra
        float patchy = sin(wp.x * 0.21 + 1.3) * sin(wp.y * 0.17) + sin(wp.x * 0.07 - wp.y * 0.09);
        vShade = mix(vec3(1.06, 0.98, 0.86), vec3(0.88, 0.94, 0.84), patchy * 0.5 + 0.5) * (0.92 + fract(aOff.z * 7.3) * 0.2) * (0.55 + 0.45 * smoothstep(0.0, 0.7, uv.y)) * (1.0 + gust * 0.22 * uv.y);
        transformed.x += (0.1 + gust * 0.24) * bend;
        transformed.z += gust * 0.13 * bend;
        // abre caminho para quem passa
        vec2 dy = wp - uYou.xz;
        float near = smoothstep(1.05, 0.1, length(dy));
        transformed.xz += normalize(dy + 0.001) * near * 0.65 * uv.y;
        transformed.y *= 1.0 - near * 0.5;
        transformed.xz += wp;`);
    // longe, a média da textura fica transparente e o trigo some: a transparência compensa pelo nível do mip
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vShade;').replace('#include <map_fragment>', `#include <map_fragment>
      diffuseColor.rgb /= max(sampledDiffuseColor.a, 0.25); // tira o preto que a média traz das beiradas
      vec2 td = fwidth(vMapUv) * 1024.0;
      diffuseColor.a *= 1.0 + max(0.0, log2(max(td.x, td.y))) * 0.28;
      diffuseColor.rgb *= vShade * vec3(0.84, 0.82, 0.8);`);
  };
  mat.customProgramCacheKey = () => 'wheat';
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.receiveShadow = false;
  group.add(mesh);
  ctx.disposables.push(tex, mat);
  let rustle = 0;
  const follow = (cam, you) => {
    u.uCam.value.copy(cam);
    u.uYou.value.copy(you);
    const { hemi, scene } = ctx.game;
    mat.color.copy(hemi.color).multiplyScalar(hemi.intensity * 0.31 + (scene.environment ? scene.environmentIntensity * 0.9 : 0));
  };
  if (ctx.preview) return follow(new THREE.Vector3(size / 2, 0, size / 2), new THREE.Vector3(-99, 0, 0));
  ctx.onUpdate((dt, game) => {
    follow(game.camera.position, game.player.pos);
    const p = game.player;
    rustle -= dt * Math.min(1.4, p.speed * 0.5);
    if (rustle < 0 && p.speed > 0.6 && level.surfaceAt(p.pos.x, p.pos.z)) {
      rustle = 0.35;
      game.audio.creatureVoice && game.audio.ready && game.audio._noiseHit(game.audio.sfx, game.audio.ctx.currentTime, { type: 'highpass', freq: 3200, peak: 0.07 * Math.min(1, p.speed / 2.6), attack: 0.05, release: 0.18 });
    }
  });
}

/** Sebes: arbusto em bloco com folhas espetadas. */
function hedges(ctx) {
  const { maze, group, rng } = ctx;
  const { cell } = maze;
  const Hh = 2.5;
  const c = makeCanvas(256, 256);
  const k = ctx2d(c);
  k.fillStyle = '#1d2a14';
  k.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const s = 0.5 + rng() * 0.9;
    k.fillStyle = `rgb(${38 * s + rng() * 26 | 0},${62 * s + rng() * 30 | 0},${22 * s + rng() * 12 | 0})`;
    k.beginPath();
    k.ellipse(rng() * 256, rng() * 256, 4 + rng() * 5, 2 + rng() * 2.6, rng() * 3, 0, 7);
    k.fill();
  }
  const tex = toTexture(c, { srgb: true });
  const leaf = new THREE.MeshStandardMaterial({ map: tex, color: 0xc9b795, roughness: 0.95 });
  ctx.disposables.push(tex, leaf);
  const geo = new THREE.BoxGeometry(cell + 0.7, Hh, 1.1, 26, 9, 5);
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const b = Math.sin(x * 3.1 + y * 2) * 0.09 + Math.sin(x * 7.3 - z * 4 + y * 5) * 0.07 + Math.sin(y * 11 + x * 13) * 0.045;
    const round = 1 - Math.max(0, y / Hh + 0.15) ** 3 * 0.5;
    uv.setXY(i, (Math.abs(n.getZ(i)) > 0.5 ? x : z) * 0.5, y * 0.5 + (Math.abs(n.getY(i)) > 0.5 ? z : 0));
    // o empurrão depende só da posição: topo e lados andam juntos, sem fresta na quina
    p.setXYZ(i, x, y > Hh / 2 - 0.01 ? y + b * 1.5 : y, z * round + (Math.abs(z) > 0.54 ? Math.sign(z) * b : 0));
  }
  geo.computeVertexNormals();
  const segs = [...ctx.segs.full, ...ctx.segs.part];
  const mesh = new THREE.InstancedMesh(geo, leaf, Math.max(1, segs.length));
  const o = new THREE.Object3D();
  segs.forEach((s, i) => {
    o.position.set(s.x, Hh / 2 - 0.05, s.z);
    o.rotation.y = s.rot + (i % 2 ? Math.PI : 0);
    o.scale.set(s.kind === 'full' ? 1 : (maze.partialLen + 0.4) / cell, 0.92 + (i % 5) * 0.045, 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.count = segs.length;
  mesh.computeBoundingSphere();
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  // galhos que escapam da poda: quebram a silhueta de bloco
  const spray = leafMaterial(0x7d8f58);
  ctx.disposables.push(spray);
  const card = new THREE.PlaneGeometry(1, 1);
  const PER = 15;
  const cards = new THREE.InstancedMesh(card, spray, Math.max(1, segs.length * PER));
  const tint = new THREE.Color();
  let q = 0;
  for (const s of segs) {
    const L = s.kind === 'full' ? cell : maze.partialLen;
    const ux = Math.cos(s.rot);
    const uz = -Math.sin(s.rot);
    for (let i = 0; i < PER; i++) {
      const u = ((i + rng()) / PER - 0.5) * L;
      const side = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : -1;
      const y = side ? 0.5 + rng() * 1.8 : Hh - 0.05 + rng() * 0.2;
      const out = side * (0.56 + rng() * 0.1);
      const z = 0.55 + rng() * 0.75;
      o.position.set(s.x + ux * u + uz * -out, y, s.z + uz * u + ux * out);
      o.rotation.set((rng() - 0.5) * 0.8, s.rot + (side ? (rng() - 0.5) * 0.9 : rng() * 3), (rng() - 0.5) * 1.6);
      o.scale.set(z, z * (0.7 + rng() * 0.4), 1);
      o.updateMatrix();
      cards.setMatrixAt(q, o.matrix);
      const v = 0.7 + rng() * 0.6;
      cards.setColorAt(q++, tint.setRGB(v, v, v * 0.9));
    }
  }
  cards.count = q;
  cards.computeBoundingSphere();
  cards.receiveShadow = true;
  group.add(cards);
}

/** Cata-vento, fardos redondos, cerca caída e as árvores que sobraram. */
function farmyard(ctx, clear, roads) {
  const { rng, batch, M, maze } = ctx;
  const F = (ctx.farm ||= farmMaterials(ctx));
  const free = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && ctx.dist[c.y * maze.W + c.x] > 0);
  const onRoad = new Set(roads.flat().map((c) => `${c.x},${c.y}`));
  const off = free.filter((c) => !onRoad.has(`${c.x},${c.y}`)).sort((a, b) => ctx.dist[a.y * maze.W + a.x] - ctx.dist[b.y * maze.W + b.x]);
  if (off.length) {
    const c = off.shift();
    const q = ctx.cellCenter(c.x, c.y);
    ctx.reserve(c.x, c.y);
    clear(q.x + 0.8, q.z, 5, 3.4);
    windpump(ctx, q.x, q.z);
  }
  for (let i = 0; i < 9 && off.length; i++) {
    const c = off.splice(Math.floor(rng() * off.length), 1)[0];
    const q = ctx.cellCenter(c.x, c.y);
    const n = 1 + Math.floor(rng() * 2.6);
    for (let k = 0; k < n; k++) {
      const x = q.x + (rng() - 0.5) * 4.4;
      const z = q.z + (rng() - 0.5) * 4.4;
      if (ctx.collision.overlaps(x, z, 1.1)) continue;
      clear(x, z, 1.7, 1.7);
      ctx.addBox(hayRoll(batch, F, x, z, rng() * 6, 0.95 + rng() * 0.2));
    }
  }
  const leaf = leafMaterial(0x9a9560);
  const bark = new THREE.MeshStandardMaterial({ color: 0x4a4036, roughness: 1 });
  ctx.disposables.push(leaf, bark);
  let trees = 0;
  for (const c of free) {
    if (trees >= 14 || rng() > 0.3 || ctx.isReserved(c.x, c.y)) continue;
    const p = ctx.corner(c.x, c.y, Math.floor(rng() * 4), 1.7);
    if (ctx.collision.overlaps(p.x, p.z, 0.4)) continue;
    trees++;
    ctx.addBox(tree(batch, bark, leaf, p.x, p.z, rng, 0.95 + rng() * 0.55), { sight: false });
  }
  for (const r of roads) for (let i = 1; i < r.length; i++) {
    const a = ctx.cellCenter(r[i - 1].x, r[i - 1].y);
    const b = ctx.cellCenter(r[i].x, r[i].y);
    if (rng() > 0.5) continue;
    const vert = a.x === b.x;
    const s = rng() < 0.5 ? -1 : 1;
    fallenFence(batch, M, Math.min(a.x, b.x) + (vert ? s * 2.1 : 0.6), Math.min(a.z, b.z) + (vert ? 7.4 : s * 2.1), vert ? Math.PI / 2 : 0, 4, rng);
  }
}

/** Celeiro aberto na frente, com feno e o que sobrou. */
function barns(ctx, clear) {
  const { rng, batch, M, maze } = ctx;
  const F = (ctx.farm ||= farmMaterials(ctx));
  const hay = F.straw;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && ctx.dist[c.y * maze.W + c.x] > 2 && ctx.dist[c.y * maze.W + c.x] < 14 && !maze.seam?.[c.y * maze.W + c.x]);
  for (let i = 0; i < 2 && cells.length; i++) {
    const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
    ctx.reserve(c.x, c.y);
    const q = ctx.cellCenter(c.x, c.y);
    const w = 5.2;
    const d = 5.6;
    clear(q.x, q.z, w + 1.6, d + 1.6);
    const open = [0, 1, 2, 3].find((dir) => passable(maze, c.x, c.y, dir)) ?? 1;
    const ry = [Math.PI, 0, -Math.PI / 2, Math.PI / 2][open];
    const p = batch.at(q.x, 0, q.z, ry);
    barn(p, M, F, { w, d });
    // lampião pendurado na tesoura
    const lit = new THREE.Vector3(0, 2.15, -d * 0.25).applyMatrix4(p.matrix);
    p.part(P.UNIT.cylLow, M.string, 0, 2.45, -d * 0.25, 0.006, 0.4, 0.006);
    p.part(P.UNIT.cyl, M.rust, 0, 2.27, -d * 0.25, 0.07, 0.05, 0.07);
    p.part(P.UNIT.cyl, M.bulbWarm, 0, 2.16, -d * 0.25, 0.045, 0.14, 0.045);
    p.part(P.UNIT.cyl, M.rust, 0, 2.06, -d * 0.25, 0.075, 0.05, 0.075);
    ctx.addFixture({ x: lit.x, y: 2.1, z: lit.z, ly: 2, style: 'none', type: 'flicker', color: 0xffb060, intensityMul: 1.1 });
    const box = (lx, lz, bw, bd) => {
      const a = new THREE.Vector3(lx, 0, lz).applyMatrix4(p.matrix);
      const sw = Math.abs(Math.sin(ry)) > 0.5;
      ctx.addBox(P.aabb(a.x, a.z, (sw ? bd : bw) / 2, (sw ? bw : bd) / 2));
    };
    box(0, -d / 2, w, 0.16);
    for (const s of [-1, 1]) (box((s * w) / 2, 0, 0.16, d), box(s * (w / 2 - 0.55), d / 2, 1.1, 0.16));
    for (const [lx, ly, lz, s] of [[-1.5, 0.35, -1.7, 1], [-0.4, 0.35, -1.9, 1.05], [-1.0, 1.02, -1.8, 0.95], [1.7, 0.35, -1.1, 1]]) {
      p.part(P.UNIT.box, hay, lx, ly, lz, 1.05 * s, 0.66 * s, 0.7 * s, (rng() - 0.5) * 0.3);
      for (const e of [-0.25, 0.25]) p.part(P.UNIT.box, M.string, lx + e, ly, lz, 0.015, 0.675 * s, 0.715 * s);
    }
    // palha solta no chão
    for (let n = 0; n < 60; n++) p.part(P.UNIT.box, hay, (rng() - 0.5) * (w - 0.6), 0.008, (rng() - 0.5) * (d - 0.4), 0.2 + rng() * 0.25, 0.006, 0.012, rng() * 3);
    box(-1, -1.8, 2.2, 0.8);
    for (const [lx, lz] of [[0.6, -1.2], [1.4, 0.6], [-1.6, 0.4], [0.2, 0.4]]) ctx.lootSpots.push(new THREE.Vector3(lx, 0.01, lz).applyMatrix4(p.matrix));
    ctx.lootSpots.push(new THREE.Vector3(1.7, 0.7, -1.1).applyMatrix4(p.matrix));
  }
}

/** Lagoas rasas e limpas: dá para beber. */
function ponds(ctx, clear, k, px) {
  const { rng, group, maze } = ctx;
  const mat = pondMaterial(ctx);
  const stem = new THREE.MeshStandardMaterial({ color: 0x5d6b38, roughness: 0.9 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x55524a, roughness: 0.95 });
  ctx.disposables.push(stem, stone);
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && ctx.dist[c.y * maze.W + c.x] > 3);
  for (let i = 0; i < 2 && cells.length; i++) {
    const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
    ctx.reserve(c.x, c.y);
    const q = ctx.cellCenter(c.x, c.y);
    const g = new THREE.CircleGeometry(2.6, 40).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let j = 1; j < p.count; j++) {
      const a = Math.atan2(p.getZ(j), p.getX(j));
      const s = 1 + Math.sin(a * 2 + i) * 0.14 + Math.sin(a * 5) * 0.05;
      p.setXYZ(j, p.getX(j) * s, 0, p.getZ(j) * s);
    }
    const m = new THREE.Mesh(g, mat);
    m.position.set(q.x, 0.012, q.z);
    group.add(m);
    reeds(ctx.batch, ctx.M, stem, stone, q.x, q.z, 2.6, rng);
    k.fillStyle = '#000';
    k.beginPath();
    k.arc(q.x * px, q.z * px, 3.2 * px, 0, 7);
    k.fill();
    let sips = 2;
    ctx.addInteractable({ position: new THREE.Vector3(q.x, 0.1, q.z), radius: 3.4, facing: 0.35, label: () => 'Beber da lagoa', enabled: () => sips > 0, action: (gm) => {
      sips--;
      gm.audio.drink();
      gm.player.energy = Math.min(1, gm.player.energy + 0.18);
      gm.player.stamina = 1;
      gm.toast('Gosto de terra e de chuva. Limpa.', 2.5);
    } });
  }
}

/** Corvos nos espantalhos parados: barulho espanta (e conta para todo mundo onde você está). */
function crows(ctx, stills) {
  if (ctx.preview || !stills.length) return;
  const { group, level } = ctx;
  const mat = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.5, side: THREE.DoubleSide });
  const body = new THREE.SphereGeometry(0.07, 8, 6).scale(0.8, 0.85, 1.9);
  const wing = new THREE.PlaneGeometry(0.3, 0.15).rotateX(-Math.PI / 2).translate(0.15, 0, 0);
  ctx.disposables.push(mat, body, wing);
  const birds = [];
  stills.forEach((s, si) => {
    for (let i = 0; i < 1 + (si % 3); i++) {
      const g = new THREE.Group();
      const b = new THREE.Mesh(body, mat);
      const wl = new THREE.Mesh(wing, mat);
      const wr = new THREE.Mesh(wing, mat);
      wr.scale.x = -1;
      const beak = new THREE.Mesh(P.UNIT.cone, mat);
      beak.scale.set(0.018, 0.07, 0.018);
      beak.rotation.x = Math.PI / 2;
      beak.position.z = 0.16;
      g.add(b, wl, wr, beak);
      const a = i * 2.1 + si;
      g.position.set(s.root.position.x + Math.cos(a) * 0.55, i ? 0.09 : 1.62, s.root.position.z + Math.sin(a) * 0.55);
      g.rotation.y = a;
      group.add(g);
      birds.push({ g, wl, wr, fly: 0, v: new THREE.Vector3(), k: a });
    }
  });
  ctx.onUpdate((dt, game) => {
    const p = game.player;
    for (const b of birds) {
      const d = b.g.position.distanceTo(p.pos);
      if (!b.fly) {
        b.wl.rotation.z = 0.15;
        b.wr.rotation.z = -0.15;
        b.g.rotation.x = Math.max(0, Math.sin(level.uTime.value * 2 + b.k * 3)) * 0.4;
        if (d < 3.2 || (d < 11 && p.noise > 12)) {
          b.fly = 0.001;
          const a = Math.atan2(b.g.position.x - p.pos.x, b.g.position.z - p.pos.z) + (Math.random() - 0.5);
          b.v.set(Math.sin(a) * 5, 3.4, Math.cos(a) * 5);
          b.g.rotation.set(0, a, 0);
          game.audio.wingFlap?.(b.g.position);
          game.makeNoise(b.g.position.x, b.g.position.z, 13);
        }
        continue;
      }
      if (b.fly > 14) {
        b.g.visible = false;
        continue;
      }
      b.fly += dt;
      b.g.position.addScaledVector(b.v, dt);
      b.wl.rotation.z = Math.sin(b.fly * 24) * 0.9;
      b.wr.rotation.z = -b.wl.rotation.z;
    }
  });
}

