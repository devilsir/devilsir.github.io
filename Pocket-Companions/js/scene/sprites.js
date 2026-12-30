import * as THREE from '../../vendor/three.module.js';
import { clamp, randomBetween } from '../utils.js';

// Todas as partículas do jogo saem de uma única folha de desenhos e de uma única
// chamada de desenho, em vez de uma malha por bolinha.

const CELL = 128;
const GRID = 4;
export const SPRITE = {
  glow: 0, heart: 1, sparkle: 2, star: 3,
  bubble: 4, foam: 5, drop: 6, petal: 7,
  leaf: 8, flake: 9, note: 10, zed: 11,
  crumb: 12, dust: 13, ring: 14, smudge: 15
};

let atlas = null;

function paintAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = CELL * GRID;
  const ctx = canvas.getContext('2d');
  const draw = (index, paint) => {
    ctx.save();
    ctx.translate((index % GRID) * CELL + CELL / 2, Math.floor(index / GRID) * CELL + CELL / 2);
    ctx.beginPath();
    ctx.rect(-CELL / 2, -CELL / 2, CELL, CELL);
    ctx.clip();
    paint(ctx);
    ctx.restore();
  };
  const radial = (r, stops, x = 0, y = 0) => {
    const fill = ctx.createRadialGradient(x, y, 0, 0, 0, r);
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    return fill;
  };
  const heartPath = (s) => {
    ctx.beginPath();
    ctx.moveTo(0, 42 * s);
    ctx.bezierCurveTo(-58 * s, 4 * s, -46 * s, -42 * s, -20 * s, -40 * s);
    ctx.bezierCurveTo(-8 * s, -39 * s, -2 * s, -31 * s, 0, -23 * s);
    ctx.bezierCurveTo(2 * s, -31 * s, 8 * s, -39 * s, 20 * s, -40 * s);
    ctx.bezierCurveTo(46 * s, -42 * s, 58 * s, 4 * s, 0, 42 * s);
    ctx.closePath();
  };

  draw(SPRITE.glow, () => {
    ctx.fillStyle = radial(60, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(-64, -64, 128, 128);
  });
  draw(SPRITE.heart, () => {
    heartPath(1.12);
    ctx.fillStyle = radial(66, [[0, '#ffffff'], [0.55, '#f1e6ea'], [1, '#c9a9b4']], -18, -22);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    ctx.ellipse(-22, -24, 11, 6.5, -0.7, 0, Math.PI * 2);
    ctx.fill();
  });
  draw(SPRITE.sparkle, () => {
    ctx.fillStyle = radial(34, [[0, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(-40, -40, 80, 80);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * 58, Math.sin(a) * 58);
      ctx.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * 58, Math.sin(a + Math.PI / 2) * 58);
    }
    ctx.fill();
  });
  draw(SPRITE.star, () => {
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 23 : 46;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = radial(62, [[0, '#ffffff'], [0.6, '#fdf2d8'], [1, '#d9b46a']], -10, -14);
    ctx.strokeStyle = '#f8e3b4';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fill();
  });
  draw(SPRITE.bubble, () => {
    ctx.fillStyle = radial(54, [[0, 'rgba(255,255,255,.04)'], [0.72, 'rgba(214,240,255,.12)'], [0.93, 'rgba(226,240,255,.72)'], [1, 'rgba(255,255,255,0)']]);
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.fill();
    const film = ctx.createLinearGradient(-46, -46, 46, 46);
    [[0, 'rgba(255,190,226,.6)'], [0.35, 'rgba(255,240,190,.38)'], [0.65, 'rgba(180,244,230,.42)'], [1, 'rgba(176,196,255,.62)']].forEach(([at, c]) => film.addColorStop(at, c));
    ctx.strokeStyle = film;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 47, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 35, Math.PI * 1.08, Math.PI * 1.42);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath();
    ctx.arc(24, 26, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  draw(SPRITE.foam, () => {
    const puffs = [[0, 6, 34], [-24, 8, 24], [23, 10, 25], [-11, -16, 26], [16, -14, 23], [1, 24, 24]];
    for (const [x, y, r] of puffs) {
      const fill = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
      fill.addColorStop(0, 'rgba(255,255,255,1)');
      fill.addColorStop(0.68, 'rgba(242,249,253,.97)');
      fill.addColorStop(0.92, 'rgba(198,220,233,.72)');
      fill.addColorStop(1, 'rgba(188,214,230,0)');
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  draw(SPRITE.drop, () => {
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.bezierCurveTo(12, -18, 28, 0, 28, 20);
    ctx.arc(0, 20, 28, 0, Math.PI);
    ctx.bezierCurveTo(-28, 0, -12, -18, 0, -48);
    ctx.fillStyle = radial(58, [[0, 'rgba(255,255,255,.95)'], [0.5, 'rgba(202,236,252,.8)'], [1, 'rgba(120,190,226,.95)']], -8, 12);
    ctx.fill();
  });
  draw(SPRITE.petal, () => {
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.bezierCurveTo(-42, 18, -34, -34, -7, -42);
    ctx.lineTo(0, -32);
    ctx.lineTo(7, -42);
    ctx.bezierCurveTo(34, -34, 42, 18, 0, 46);
    const fill = ctx.createLinearGradient(0, 46, 0, -42);
    fill.addColorStop(0, '#e9b9c6');
    fill.addColorStop(1, '#ffffff');
    ctx.fillStyle = fill;
    ctx.fill();
  });
  draw(SPRITE.leaf, () => {
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.bezierCurveTo(40, -20, 30, 26, 0, 44);
    ctx.bezierCurveTo(-30, 26, -40, -20, 0, -50);
    const fill = ctx.createLinearGradient(-30, 0, 30, 0);
    fill.addColorStop(0, '#ffffff');
    fill.addColorStop(0.5, '#efe3d2');
    fill.addColorStop(0.51, '#d8c6ae');
    fill.addColorStop(1, '#f4e9da');
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,84,50,.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(0, 56);
    ctx.stroke();
  });
  draw(SPRITE.flake, () => {
    ctx.strokeStyle = '#fff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i += 1) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -44);
      ctx.moveTo(-11, -36);
      ctx.lineTo(0, -25);
      ctx.lineTo(11, -36);
      ctx.stroke();
    }
    ctx.fillStyle = radial(40, [[0, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(-44, -44, 88, 88);
  });
  draw(SPRITE.note, () => {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-12, 28);
    ctx.lineTo(-12, -36);
    ctx.lineTo(28, -44);
    ctx.lineTo(28, 18);
    ctx.stroke();
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-12, -32);
    ctx.lineTo(28, -40);
    ctx.stroke();
    for (const [x, y] of [[-23, 30], [17, 20]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 14, 10, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  draw(SPRITE.zed, () => {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 13;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, -30);
    ctx.lineTo(26, -30);
    ctx.lineTo(-26, 30);
    ctx.lineTo(26, 30);
    ctx.stroke();
  });
  draw(SPRITE.crumb, () => {
    ctx.beginPath();
    [[-20, -26], [16, -32], [36, -4], [24, 28], [-10, 34], [-34, 10]].forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = radial(46, [[0, '#ffffff'], [0.7, '#e6d2b8'], [1, '#b18e68']], -10, -14);
    ctx.fill();
  });
  draw(SPRITE.dust, () => {
    for (const [x, y, r, a] of [[-14, 6, 34, 0.5], [16, 8, 32, 0.45], [2, -12, 34, 0.5]]) {
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, `rgba(255,255,255,${a})`);
      fill.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = fill;
      ctx.fillRect(-64, -64, 128, 128);
    }
  });
  draw(SPRITE.ring, () => {
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.stroke();
  });
  draw(SPRITE.smudge, () => {
    let seed = 7;
    const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 26; i += 1) {
      const a = next() * Math.PI * 2;
      const d = next() * 30;
      const r = 7 + next() * 20;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d * 0.8;
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, 'rgba(255,255,255,.5)');
      fill.addColorStop(0.7, 'rgba(235,225,215,.3)');
      fill.addColorStop(1, 'rgba(235,225,215,0)');
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  return texture;
}

const VERTEX = `
attribute float aSize; attribute float aRot; attribute vec4 aColor; attribute float aSprite; attribute float aAdd;
uniform float uScale;
varying vec4 vColor; varying float vRot; varying float vSprite; varying float vAdd;
void main(){
  vColor=aColor; vRot=aRot; vSprite=aSprite; vAdd=aAdd;
  vec4 p=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*p;
  gl_PointSize=min(240.,aSize*uScale/max(.05,-p.z));
}`;

const FRAGMENT = `
uniform sampler2D uAtlas;
varying vec4 vColor; varying float vRot; varying float vSprite; varying float vAdd;
void main(){
  if(vColor.a<.004) discard;
  vec2 p=gl_PointCoord-.5; float c=cos(vRot), s=sin(vRot);
  p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);
  if(max(abs(p.x),abs(p.y))>.49) discard;
  float id=floor(vSprite+.5);
  vec2 cell=vec2(mod(id,4.),floor(id/4.));
  vec4 t=texture2D(uAtlas,(cell+p+.5)/4.);
  float a=t.a*vColor.a;
  gl_FragColor=vec4(t.rgb*vColor.rgb*a,a*(1.-vAdd));
}`;

export class SpriteField {
  constructor(capacity, { renderOrder = 6 } = {}) {
    this.capacity = capacity;
    this.items = [];
    this.anchored = [];
    const geometry = new THREE.BufferGeometry();
    const attribute = (name, size) => {
      const buffer = new THREE.BufferAttribute(new Float32Array(capacity * size), size);
      buffer.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(name, buffer);
      return buffer;
    };
    this.position = attribute('position', 3);
    this.size = attribute('aSize', 1);
    this.rotation = attribute('aRot', 1);
    this.color = attribute('aColor', 4);
    this.sprite = attribute('aSprite', 1);
    this.additive = attribute('aAdd', 1);
    geometry.setDrawRange(0, 0);
    atlas ||= paintAtlas();
    const material = new THREE.ShaderMaterial({
      uniforms: { uAtlas: { value: atlas }, uScale: { value: 600 } },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor
    });
    this.points = new THREE.Points(geometry, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = renderOrder;
    this.points.raycast = () => {};
    this.points.name = 'sprite-field';
  }

  setScale(camera, pixelHeight) {
    this.points.material.uniforms.uScale.value = pixelHeight * 0.5 * camera.zoom / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  }

  spawn(options) {
    if (this.items.length + this.anchored.length >= this.capacity) this.items.shift();
    this.items.push({
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gravity: 0, drag: 0,
      sway: 0, swayRate: 2, phase: Math.random() * 6.283, spin: 0, rot: 0,
      size: 0.12, grow: 0, pop: 0.16, life: 1, age: 0, alpha: 1, fadeAt: 0.6,
      r: 1, g: 1, b: 1, sprite: SPRITE.glow, add: 0, floor: null, delay: 0,
      ...options
    });
  }

  clear() { this.items.length = 0; this.anchored.length = 0; }

  update(delta) {
    const { items } = this;
    let write = 0;
    const put = (x, y, z, size, rot, r, g, b, a, sprite, add) => {
      if (write >= this.capacity) return;
      this.position.setXYZ(write, x, y, z);
      this.size.setX(write, size);
      this.rotation.setX(write, rot);
      this.color.setXYZW(write, r, g, b, a);
      this.sprite.setX(write, sprite);
      this.additive.setX(write, add);
      write += 1;
    };
    for (const item of this.anchored) {
      if (item.alpha > 0.01 && item.size > 0.001) put(item.x, item.y, item.z, item.size, item.rot, item.r, item.g, item.b, item.alpha, item.sprite, item.add || 0);
    }
    for (let i = items.length - 1; i >= 0; i -= 1) {
      const p = items[i];
      if (p.delay > 0) { p.delay -= delta; continue; }
      p.age += delta;
      if (p.age >= p.life) {
        items[i] = items[items.length - 1];
        items.pop();
        continue;
      }
      const damp = Math.exp(-p.drag * delta);
      p.vx *= damp; p.vz *= damp;
      p.vy = p.vy * damp - p.gravity * delta;
      p.x += p.vx * delta; p.y += p.vy * delta; p.z += p.vz * delta;
      p.rot += p.spin * delta;
      if (p.floor !== null && p.y < p.floor) {
        p.y = p.floor;
        p.vy = Math.abs(p.vy) > 0.5 ? Math.abs(p.vy) * 0.3 : 0;
        p.vx *= 0.5; p.vz *= 0.5; p.spin *= 0.4;
      }
      const t = p.age / p.life;
      // Nasce com um pequeno exagero e assenta: é o que dá vida ao coração e à estrela.
      let scale = 1;
      if (p.pop > 0 && p.age < p.pop) {
        const k = p.age / p.pop;
        scale = k * (1.9 - 0.9 * k) * (1 + 0.22 * Math.sin(k * Math.PI));
      }
      const alpha = p.alpha * (t > p.fadeAt ? clamp(1 - (t - p.fadeAt) / (1 - p.fadeAt), 0, 1) : 1);
      const offset = p.sway ? Math.sin(p.age * p.swayRate + p.phase) * p.sway : 0;
      put(p.x + offset, p.y, p.z, p.size * scale * (1 + p.grow * t), p.rot, p.r, p.g, p.b, alpha, p.sprite, p.add);
    }
    const geometry = this.points.geometry;
    geometry.setDrawRange(0, write);
    this.points.visible = write > 0;
    if (!write) return;
    for (const buffer of [this.position, this.size, this.rotation, this.color, this.sprite, this.additive]) {
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, write * buffer.itemSize);
      buffer.needsUpdate = true;
    }
  }

  dispose() {
    this.points.removeFromParent();
    this.points.geometry.dispose();
    this.points.material.dispose();
  }
}

const tint = (hex) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Receitas usadas por spawnParticles(tipo, quantidade, ponto).
export const BURSTS = {
  heart(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      const [r, g, b] = tint(pick([0xe8627f, 0xf08a9c, 0xd9486b]));
      field.spawn({
        x: o.x + randomBetween(-0.2, 0.2), y: o.y + randomBetween(-0.04, 0.16), z: o.z + randomBetween(-0.1, 0.18),
        vy: randomBetween(0.42, 0.72), drag: 0.7, sway: randomBetween(0.03, 0.08), swayRate: randomBetween(2.4, 3.8),
        rot: randomBetween(-0.22, 0.22), spin: randomBetween(-0.3, 0.3), size: randomBetween(0.1, 0.19), pop: 0.24,
        life: randomBetween(1.1, 1.7), fadeAt: 0.62, sprite: SPRITE.heart, r, g, b, delay: i * 0.045
      });
    }
  },
  star(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = randomBetween(0.7, 1.35);
      const twinkle = i % 3 === 2;
      const [r, g, b] = tint(pick([0xffd98a, 0xffc45e, 0xfff0c4]));
      field.spawn({
        x: o.x, y: o.y, z: o.z + 0.08, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed * 0.8 + 0.7, vz: randomBetween(-0.2, 0.3),
        gravity: 1.5, drag: 1.5, rot: Math.random() * 6, spin: randomBetween(-3, 3), size: randomBetween(0.09, 0.17),
        life: randomBetween(0.9, 1.4), sprite: twinkle ? SPRITE.star : SPRITE.sparkle, add: twinkle ? 0 : 0.7, r, g, b
      });
    }
  },
  clean(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      const bubble = i % 3 !== 0;
      field.spawn({
        x: o.x + randomBetween(-0.3, 0.3), y: o.y + randomBetween(-0.25, 0.3), z: o.z + randomBetween(-0.2, 0.3),
        vy: randomBetween(0.18, 0.46), sway: randomBetween(0.04, 0.1), swayRate: randomBetween(1.4, 2.6), drag: 0.2,
        size: bubble ? randomBetween(0.08, 0.2) : randomBetween(0.1, 0.2), life: randomBetween(1.2, 2.4), fadeAt: 0.8,
        sprite: bubble ? SPRITE.bubble : SPRITE.sparkle, add: bubble ? 0.25 : 0.8, spin: bubble ? 0.3 : 1.4
      });
    }
  },
  crumb(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      const [r, g, b] = tint(pick([0xc98d4e, 0xa9693a, 0xe0b071]));
      field.spawn({
        x: o.x + randomBetween(-0.06, 0.06), y: o.y, z: o.z + randomBetween(-0.06, 0.06),
        vx: randomBetween(-0.5, 0.5), vy: randomBetween(0.7, 1.3), vz: randomBetween(-0.1, 0.6), gravity: 4.6, floor: 0.03,
        rot: Math.random() * 6, spin: randomBetween(-8, 8), size: randomBetween(0.03, 0.055), pop: 0, life: randomBetween(0.8, 1.4), fadeAt: 0.75,
        sprite: SPRITE.crumb, r, g, b
      });
    }
  },
  drop(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const speed = randomBetween(0.3, 1.1);
      field.spawn({
        x: o.x, y: o.y, z: o.z, vx: Math.cos(a) * speed, vy: randomBetween(0.5, 1.5), vz: Math.sin(a) * speed, gravity: 4.8, floor: 0.02,
        size: randomBetween(0.035, 0.075), pop: 0, life: randomBetween(0.5, 0.95), fadeAt: 0.7, sprite: SPRITE.drop, alpha: 0.9
      });
    }
  },
  dust(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + Math.random();
      field.spawn({
        x: o.x + Math.cos(a) * 0.12, y: 0.07, z: o.z + Math.sin(a) * 0.12, vx: Math.cos(a) * 0.5, vy: 0.14, vz: Math.sin(a) * 0.4, drag: 2.6,
        size: randomBetween(0.16, 0.28), grow: 0.9, pop: 0, life: randomBetween(0.5, 0.85), fadeAt: 0.1, alpha: 0.42,
        sprite: SPRITE.dust, r: 0.95, g: 0.88, b: 0.78
      });
    }
  },
  zed(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      field.spawn({
        x: o.x + 0.06, y: o.y, z: o.z, vx: 0.09, vy: 0.24, sway: 0.05, swayRate: 1.5, rot: -0.12, spin: 0.08, size: 0.1 + i * 0.03, grow: 0.7,
        pop: 0.4, life: 3.2, fadeAt: 0.55, alpha: 0.85, sprite: SPRITE.zed, r: 0.86, g: 0.9, b: 1, delay: i * 0.7
      });
    }
  },
  note(field, count, o) {
    for (let i = 0; i < count; i += 1) {
      const [r, g, b] = tint(pick([0xf3c987, 0xe99aa8, 0x9fc9c4]));
      field.spawn({
        x: o.x + randomBetween(-0.25, 0.25), y: o.y, z: o.z, vy: randomBetween(0.3, 0.5), sway: 0.09, swayRate: 3, rot: randomBetween(-0.3, 0.3),
        size: randomBetween(0.11, 0.17), pop: 0.25, life: randomBetween(1.3, 2), sprite: SPRITE.note, r, g, b, delay: i * 0.18
      });
    }
  }
};

const WEATHER = {
  rain: { sprite: SPRITE.drop, size: [0.05, 0.085], speed: [5.2, 7.4], drift: -0.9, alpha: 0.5, color: 0xcfe6f2, count: 150 },
  thunderstorm: { sprite: SPRITE.drop, size: [0.055, 0.1], speed: [6.6, 9], drift: -1.8, alpha: 0.55, color: 0xbcd4e6, count: 210 },
  snow: { sprite: SPRITE.flake, size: [0.05, 0.13], speed: [0.3, 0.7], sway: 0.32, spin: 0.7, alpha: 0.95, color: 0xffffff, count: 150 },
  leaves: { sprite: SPRITE.leaf, size: [0.1, 0.18], speed: [0.35, 0.75], sway: 0.5, spin: 1.7, alpha: 1, color: [0xd98a3d, 0xc05a33, 0xe0b04c, 0x9a7a3e], count: 60 },
  petals: { sprite: SPRITE.petal, size: [0.07, 0.12], speed: [0.24, 0.5], sway: 0.46, spin: 1.3, alpha: 1, color: [0xf6c3d0, 0xfbdde4, 0xffffff], count: 42 },
  wind: { sprite: SPRITE.petal, size: [0.06, 0.1], speed: [0.2, 0.5], drift: 2.7, sway: 0.3, spin: 3, alpha: 0.9, color: [0xf3e6b8, 0xd7e3b5, 0xffffff], count: 60 },
  motes: { sprite: SPRITE.glow, size: [0.014, 0.032], speed: [-0.05, 0.06], sway: 0.22, alpha: 0.8, color: 0xffe2b0, count: 46, blink: true, add: 1, low: true },
  fireflies: { sprite: SPRITE.glow, size: [0.07, 0.13], speed: [-0.03, 0.03], sway: 0.6, alpha: 0.95, color: 0xf6e58a, count: 34, blink: true, add: 1, low: true }
};

export class WeatherField extends SpriteField {
  constructor() {
    super(230, { renderOrder: 5 });
    this.kind = null;
    this.bounds = { x: 7.5, top: 6.2, z: 5 };
    this.origin = { x: 0, z: 0 };
  }

  set(kind, { density = 1, width = 14, depth = 10, x = 0, z = 0 } = {}) {
    const recipe = WEATHER[kind];
    this.kind = recipe ? kind : null;
    this.anchored.length = 0;
    if (!recipe) return;
    this.bounds.x = width / 2;
    this.bounds.z = depth / 2;
    this.origin = { x, z };
    const count = Math.round(recipe.count * density);
    for (let i = 0; i < count; i += 1) {
      const [r, g, b] = tint(Array.isArray(recipe.color) ? pick(recipe.color) : recipe.color);
      this.anchored.push({
        baseX: randomBetween(-this.bounds.x, this.bounds.x), x: 0, y: randomBetween(0.1, recipe.low ? 2.4 : this.bounds.top), z: z + randomBetween(-this.bounds.z, this.bounds.z),
        speed: randomBetween(...recipe.speed), size: randomBetween(...recipe.size), rot: kind === 'rain' || kind === 'thunderstorm' ? -0.14 : Math.random() * 6,
        phase: Math.random() * 6.283, r, g, b, alpha: recipe.alpha, sprite: recipe.sprite, add: recipe.add || 0
      });
    }
  }

  advance(delta, time) {
    const recipe = WEATHER[this.kind];
    if (recipe) {
      for (const flake of this.anchored) {
        flake.y -= flake.speed * delta;
        flake.baseX += (recipe.drift || 0) * delta;
        if (recipe.spin) flake.rot += recipe.spin * delta * (flake.phase > 3 ? 1 : -1);
        if (recipe.blink) flake.alpha = recipe.alpha * Math.max(0, Math.sin(time * 0.0011 + flake.phase * 3)) ** 2;
        if (flake.y < 0.02 || flake.y > this.bounds.top + 0.1 || Math.abs(flake.baseX) > this.bounds.x) {
          if (flake.y < 0.02 && (this.kind === 'rain' || this.kind === 'thunderstorm') && Math.random() < 0.35) {
            this.spawn({ x: flake.x, y: 0.035, z: flake.z, size: 0.05, grow: 2.4, pop: 0, life: 0.34, fadeAt: 0, alpha: 0.45, sprite: SPRITE.ring, r: 0.86, g: 0.94, b: 1 });
          }
          flake.y = recipe.low || flake.y > 0.02 ? randomBetween(0.3, recipe.low ? 2.4 : this.bounds.top) : this.bounds.top;
          flake.baseX = randomBetween(-this.bounds.x, this.bounds.x);
          flake.z = this.origin.z + randomBetween(-this.bounds.z, this.bounds.z);
        }
        flake.x = this.origin.x + flake.baseX + (recipe.sway ? Math.sin(time * 0.0012 + flake.phase) * recipe.sway : 0);
      }
    }
    this.update(delta);
  }
}
