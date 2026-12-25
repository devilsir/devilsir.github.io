// =============================================================================
// game/windows.js — As Janelas (Entidade 2): parecem janelas comuns, com alguém
// parado do outro lado, contra a luz. A silhueta se vira para você, sussurra… e a
// menos de um passo e meio um braço sai do vidro. Dá para olhar de longe.
//   livingWindow(ctx, mount, o)  → a janela viva (reage sozinha)
//   addLivingWindows(ctx, n)     algumas pelo nível (Hotel, Nível 0, Escritório…)
// Os braços também saem todos juntos na "hora da música" do Nível 188
// (level.windowRage > 0).
// =============================================================================
import * as THREE from 'three';
import * as P from './props/index.js';
import { Limb, fleshMaterial, clamp, damp } from './creatures/kit.js';
import { claw } from './creatures/hound.js';
import { hurt } from './traps.js';

const _t = new THREE.Vector3();
const _p = new THREE.Vector3();

/** Vidro com paisagem borrada e uma pessoa contra a luz. */
export function windowGlass(seed = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uTurn: { value: 0 }, uNear: { value: 0 }, uSeed: { value: seed }, uEmpty: { value: 0 }, uFade: { value: 1 } },
    vertexShader: `varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; // as janelas altas do Nível 188
        #endif
        gl_Position = projectionMatrix * modelViewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uTurn; uniform float uNear; uniform float uSeed; uniform float uEmpty; uniform float uFade; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float el(vec2 p, vec2 c, vec2 r){ return length((p - c) / r) - 1.0; }
      void main(){
        // fim de tarde borrado: cada janela, uma lembrança
        float tone = fract(uSeed * 7.31);
        vec3 a = mix(vec3(0.95, 0.72, 0.42), vec3(0.62, 0.75, 0.9), tone);
        vec3 b = mix(vec3(0.42, 0.36, 0.3), vec3(0.3, 0.38, 0.34), tone);
        float hill = 0.32 + 0.09 * n(vec2(vUv.x * 3.0 + uSeed, 1.0)) + 0.05 * n(vec2(vUv.x * 9.0, uSeed));
        vec3 col = mix(b, a, smoothstep(hill - 0.09, hill + 0.09, vUv.y));
        col += 0.1 * n(vUv * 6.0 + uTime * 0.05);
        // a pessoa: cabeça, pescoço, ombros. Vira de perfil para a frente
        vec2 p = vUv - vec2(0.5 + sin(uTime * 0.23 + uSeed) * 0.02, 0.0);
        p.x /= mix(0.62, 1.0, uTurn);
        float s = 1.0 + uNear * 0.3;
        p = (p - vec2(0.0, 0.2)) / s + vec2(0.0, 0.2);
        float d = min(el(p, vec2(0.0, 0.62), vec2(0.115, 0.155)), el(p, vec2(0.0, 0.08), vec2(0.3, 0.38)));
        d = min(d, el(p, vec2(0.0, 0.46), vec2(0.06, 0.12)));
        float who = (1.0 - smoothstep(-0.06, 0.16 - uNear * 0.1, d)) * (1.0 - uEmpty) * uFade;
        col = mix(col, vec3(0.02, 0.016, 0.02), who * 0.96);
        // de perto há olhos
        float eye = 0.0;
        for (int i = -1; i <= 1; i += 2) eye += 1.0 - smoothstep(0.35, 1.0, length((p - vec2(float(i) * 0.042, 0.645)) / vec2(0.016, 0.011)));
        col += vec3(1.6, 1.3, 0.8) * eye * uNear * uTurn * (1.0 - uEmpty);
        // vidro: sujeira nos cantos
        col *= 0.75 + 0.25 * smoothstep(0.0, 0.12, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
        gl_FragColor = vec4(col * 0.95, 1.0);
      }`,
  });
}

let armSkin = null;

/**
 * @param {object} mount  { x, z, nx, nz } na face da parede
 * @param {{w?, h?, y?, empty?:boolean, loot?:boolean, frame?:THREE.Material}} o
 */
export function livingWindow(ctx, mount, { w = 1.1, h = 1.5, y = 1.55, empty = false, frame = null } = {}) {
  const { level, group, batch, M } = ctx;
  const mat = windowGlass(ctx.rng() * 9);
  mat.uniforms.uEmpty.value = empty ? 1 : 0;
  level.disposables.push(mat);
  const ry = Math.atan2(mount.nx, mount.nz);
  const glass = new THREE.Mesh(P.UNIT.plane, mat);
  glass.scale.set(w, h, 1);
  glass.position.set(mount.x + mount.nx * 0.02, y, mount.z + mount.nz * 0.02);
  glass.rotation.y = ry;
  group.add(glass);
  const F = frame || M.plastic;
  const p = batch.at(mount.x + mount.nx * 0.02, y, mount.z + mount.nz * 0.02, ry);
  p.part(P.UNIT.box, F, 0, h / 2, 0.02, w + 0.14, 0.08, 0.09);
  p.part(P.UNIT.box, F, 0, -h / 2, 0.05, w + 0.2, 0.07, 0.16);
  for (const s of [-1, 1]) p.part(P.UNIT.box, F, (s * w) / 2, 0, 0.02, 0.08, h, 0.09);
  p.part(P.UNIT.box, F, 0, 0, 0.01, 0.04, h, 0.03);
  p.part(P.UNIT.box, F, 0, h * 0.08, 0.01, w, 0.04, 0.03);
  const at = new THREE.Vector3(glass.position.x, y, glass.position.z);
  const win = { at, mat, mount, empty, turn: 0, near: 0, reach: 0, cool: 0, holdT: 0 };
  let arm = null;
  const armUp = () => {
    armSkin ||= fleshMaterial({ base: '#2a2430', dark: '#08060a', vein: 'rgba(120,90,150,0.25)', seed: 2, rough: 0.35 });
    const nail = new THREE.MeshStandardMaterial({ color: 0x0d0a10, roughness: 0.3 });
    arm = new Limb({ a: 0.85, b: 0.9, r: [0.075, 0.05, 0.036, 0.036, 0.022], mat: armSkin });
    arm.end.add(claw(armSkin, nail, 1.35, 4));
    arm.mesh.position.set(at.x - mount.nx * 0.12, y - 0.1, at.z - mount.nz * 0.12);
    arm.mesh.castShadow = false;
    group.add(arm.mesh);
    armSkin.userData.shared = true;
  };
  if (ctx.preview) return win;
  win.cur = new THREE.Vector3().copy(at);
  level.updates.push((dt, game) => {
    const pl = game.player;
    const dx = pl.pos.x - at.x;
    const dz = pl.pos.z - at.z;
    const d = Math.hypot(dx, dz);
    if (d > 26) return;
    mat.uniforms.uTime.value += dt;
    if (win.empty) {
      mat.uniforms.uEmpty.value = 1;
      return;
    }
    mat.uniforms.uEmpty.value = damp(mat.uniforms.uEmpty.value, 0, 2, dt);
    const front = dx * mount.nx + dz * mount.nz > 0;
    const seen = front && d < 9 && !game.creative.invisible;
    const rage = level.windowRage > 0;
    win.turn = damp(win.turn, seen || rage ? 1 : 0, 1.6, dt);
    win.near = damp(win.near, seen ? clamp(1 - (d - 1.3) / 3.5, 0, 1) : rage ? 1 : 0, 3, dt);
    mat.uniforms.uTurn.value = win.turn;
    mat.uniforms.uNear.value = win.near;
    win.cool -= dt;
    // chama baixinho
    if (seen && d < 5) {
      win.wh = (win.wh ?? 1) - dt;
      if (win.wh <= 0) {
        win.wh = 5 + Math.random() * 5;
        game.audio.playSample?.('whisper', { pos: { x: at.x, y, z: at.z }, ref: 1.4, gain: 0.7, duration: 3, fadeOut: 0.8 });
      }
    }
    const range = rage ? 2.4 : 1.45;
    const want = front && !pl.hidden && !game.creative.invisible && d < range && win.cool <= 0;
    win.holdT = want ? win.holdT + dt : Math.max(0, win.holdT - dt * 2);
    const out = rage ? 1 : win.holdT > 0.35 ? 1 : 0;
    win.reach = damp(win.reach, out, out ? 6 : 3, dt);
    if (win.reach > 0.02) {
      if (!arm) armUp();
      arm.mesh.visible = true;
      const T = level.uTime.value;
      if (want) _t.set(pl.pos.x, 1.25, pl.pos.z);
      else _t.set(at.x + mount.nx * 1.35 + Math.sin(T * 2 + at.x) * 0.3, y - 0.3 + Math.sin(T * 3.1 + at.z) * 0.25, at.z + mount.nz * 1.35 + Math.cos(T * 1.7 + at.z) * 0.3);
      win.cur.lerp(_t, Math.min(1, dt * 7));
      _t.copy(arm.mesh.position).lerp(win.cur, win.reach);
      arm.solve(_t, _p.set(0, -1, 0).addScaledVector(new THREE.Vector3(mount.nz, 0, -mount.nx), 0.4));
      arm.end.rotation.set(0.25 + Math.sin(T * 5) * 0.2, 0, 0);
    } else if (arm) arm.mesh.visible = false;
    if (want && win.reach > 0.85) {
      win.cool = 4;
      win.holdT = 0;
      game.audio.sting?.(0.8);
      game.audio.fleshHit?.({ x: at.x, y, z: at.z });
      game.postfx.uniforms.uGlitch.value = 0.7;
      hurt(game, { energy: 0.12, sanity: 0.2, shake: 0.9, red: 0.6, noise: 10, msg: 'O braço puxa você contra o vidro. Você se arranca de lá.' });
      // empurrão para longe da parede
      pl.vel.set(mount.nx * 7, 0, mount.nz * 7);
      game.stats?.add('windowGrabs');
      game.flags.journalTips.add('Janelas: se há alguém parado do outro lado, não chegue a menos de dois passos. Janela de verdade não tem ninguém.');
    }
  });
  (level.windows ||= []).push(win);
  return win;
}

/** Janelas vivas avulsas (biome.windows = [min, max]). */
export function addLivingWindows(ctx, dist) {
  const [a, b] = ctx.biome.windows || [0, 0];
  const n = a + Math.floor(ctx.rng() * (b - a + 1));
  if (!n || ctx.preview) return;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && dist[c.y * ctx.maze.W + c.x] > 4 && ctx.mounts(c.x, c.y).length);
  for (let i = 0; i < n && cells.length; i++) {
    const c = cells.splice(Math.floor(ctx.rng() * cells.length), 1)[0];
    const ms = ctx.mounts(c.x, c.y);
    livingWindow(ctx, ms[Math.floor(ctx.rng() * ms.length)]);
    ctx.reserve(c.x, c.y);
  }
}
