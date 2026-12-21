import * as THREE from 'three';

// Deterministic Mulberry32 PRNG for reproducible procedural cosmos
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x, y, z) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function noise3D(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

export function fbm3D(x, y, z, octaves = 5) {
  let value = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise3D(x * freq, y * freq, z * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

// Crisp glowing radial star/particle sprite texture
export function createGlowSpriteTexture(size = 128, power = 2.6, coreBoost = 1.0) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const half = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half + 0.5) / half;
      const dy = (y - half + 0.5) / half;
      const d = Math.sqrt(dx * dx + dy * dy);
      const v = Math.max(0, 1 - d);
      const glow = Math.pow(v, power);
      const core = Math.pow(Math.max(0, 1 - d * 2.4), 3.0) * coreBoost;
      const a = Math.min(1, glow + core);
      const idx = (y * size + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 255;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// JWST-inspired 4-point diffraction spike star sprite
export function createDiffractionStarTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const half = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half + 0.5) / half;
      const dy = (y - half + 0.5) / half;
      const d = Math.sqrt(dx * dx + dy * dy);
      const core = Math.exp(-d * d * 28.0);
      const halo = Math.exp(-d * 4.5) * 0.45;
      const spikeX = Math.exp(-Math.abs(dy) * 28.0) * Math.exp(-Math.abs(dx) * 3.0) * 0.72;
      const spikeY = Math.exp(-Math.abs(dx) * 28.0) * Math.exp(-Math.abs(dy) * 3.0) * 0.72;
      const diag1 = Math.exp(-Math.abs(dx - dy) * 26.0) * Math.exp(-d * 4.2) * 0.25;
      const diag2 = Math.exp(-Math.abs(dx + dy) * 26.0) * Math.exp(-d * 4.2) * 0.25;
      const a = Math.min(1, (core + halo + spikeX + spikeY + diag1 + diag2) * Math.max(0, 1 - d));
      const idx = (y * size + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 255;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Detailed golden photovoltaic grid texture for ISS solar arrays
export function createSolarPanelTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#332212';
  ctx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 16;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const grad = ctx.createLinearGradient(c * cw, r * ch, (c + 1) * cw, (r + 1) * ch);
      grad.addColorStop(0, '#a66b2b');
      grad.addColorStop(0.5, '#d99848');
      grad.addColorStop(1, '#7c4c1b');
      ctx.fillStyle = grad;
      ctx.fillRect(c * cw + 1.5, r * ch + 1.5, cw - 3, ch - 3);
    }
  }

  ctx.strokeStyle = 'rgba(255, 226, 178, 0.35)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cw, 0);
    ctx.lineTo(c * cw, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Aerospace-grade procedural ISS pressurized module hull texture (Whipple shield panels, rivets, thermal foil, portholes!)
export function createIssModuleTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Brushed aluminum base hull
  const bg = ctx.createLinearGradient(0, 0, size, 0);
  bg.addColorStop(0, '#cfd8e6');
  bg.addColorStop(0.5, '#eef3fa');
  bg.addColorStop(1, '#c7d1e0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Whipple micrometeoroid bumper grid panels
  const cols = 8;
  const rows = 8;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = ((r * 7 + c * 13) % 5) * 6;
      ctx.fillStyle = `rgb(${216 + shade}, ${224 + shade}, ${235 + shade})`;
      ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      ctx.strokeStyle = 'rgba(72, 86, 108, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);

      // Corner fasteners/rivets
      ctx.fillStyle = 'rgba(60, 72, 92, 0.55)';
      ctx.fillRect(c * cw + 5, r * ch + 5, 2.5, 2.5);
      ctx.fillRect((c + 1) * cw - 7.5, r * ch + 5, 2.5, 2.5);
      ctx.fillRect(c * cw + 5, (r + 1) * ch - 7.5, 2.5, 2.5);
      ctx.fillRect((c + 1) * cw - 7.5, (r + 1) * ch - 7.5, 2.5, 2.5);
    }
  }

  // Structural circumferential dark metallic ribs & gold Kapton thermal foil accent band
  ctx.fillStyle = 'rgba(54, 65, 84, 0.65)';
  ctx.fillRect(0, size * 0.24, size, 8);
  ctx.fillRect(0, size * 0.74, size, 8);

  const gold = ctx.createLinearGradient(0, size * 0.46, 0, size * 0.54);
  gold.addColorStop(0, '#9c6b1c');
  gold.addColorStop(0.5, '#e8b64c');
  gold.addColorStop(1, '#8c5d14');
  ctx.fillStyle = gold;
  ctx.fillRect(0, size * 0.47, size, size * 0.06);

  // Subtle handrails & miniature warm illuminated cabin porthole windows
  for (let i = 0; i < 4; i++) {
    const wx = (i + 0.5) * (size / 4);
    const wy = size * 0.36;
    ctx.beginPath();
    ctx.arc(wx, wy, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#2d3748';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx, wy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe5a3';
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Soft wispy cloud texture for nebulae
export function createNebulaCloudTexture(seed = 42, size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const half = size / 2;
  const ox = seed * 3.17;
  const oy = seed * 7.41;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radial = Math.max(0, 1 - dist);
      const falloff = radial * radial * (3 - 2 * radial);

      const n = fbm3D(dx * 2.5 + ox, dy * 2.5 + oy, seed * 0.37, 4);
      const wisp = Math.max(0, (n - 0.22) * 1.48);
      const alpha = Math.min(1, falloff * wisp);
      const idx = (y * size + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 255;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(alpha * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Procedural organic micro-bump texture for biological membranes, tissues, and cliffs
export function createOrganicBumpTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      // Seamless toroidal 3D sampling so texture tiles with zero seams!
      const sx = Math.cos(u) * 2.2;
      const sy = Math.sin(u) * 2.2;
      const sz = Math.cos(v) * 2.2 + Math.sin(v) * 1.4;
      const n = fbm3D(sx * 1.8, sy * 1.8, sz * 1.8, 4);
      const cell = Math.abs(fbm3D(sx * 4.2 + 3.1, sy * 4.2, sz * 4.2 - 1.7, 3) - 0.5) * 2.0;
      const val = Math.max(0, Math.min(255, Math.round((n * 0.65 + (1 - cell) * 0.35) * 255)));
      const idx = (y * size + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// High-resolution seamless procedural Earth textures (day albedo, night city lights + polar aurora, elevation bump, clouds)
export function createEarthTextures(width = 1024, height = 512) {
  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = width;
  dayCanvas.height = height;
  const dayCtx = dayCanvas.getContext('2d');
  const dayImg = dayCtx.createImageData(width, height);

  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = width;
  nightCanvas.height = height;
  const nightCtx = nightCanvas.getContext('2d');
  const nightImg = nightCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d');
  const bumpImg = bumpCtx.createImageData(width, height);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const cloudCtx = cloudCanvas.getContext('2d');
  const cloudImg = cloudCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const absLat = Math.abs(lat) / (Math.PI * 0.5);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const lon = u * Math.PI * 2;
      const sx = cosLat * Math.cos(lon);
      const sy = sinLat;
      const sz = cosLat * Math.sin(lon);

      const warp = fbm3D(sx * 1.9 + 5.2, sy * 1.9 - 1.3, sz * 1.9 + 2.8, 3) * 0.58;
      const elev = fbm3D(sx * 2.25 + warp, sy * 2.25 - warp * 0.55, sz * 2.25 + warp, 5);
      const detail = fbm3D(sx * 9.5 + 1.4, sy * 9.5 - 3.2, sz * 9.5 + 4.1, 3);
      const moisture = fbm3D(sx * 3.4 - 4.1, sy * 3.4 + 2.2, sz * 3.4 + 6.7, 4);

      const idx = (y * width + x) * 4;
      const seaLevel = 0.51;
      const polarIce = absLat + (elev - 0.5) * 0.24 > 0.84;

      let r = 0, g = 0, b = 0, spec = 0, bumpVal = 0;
      let nr = 0, ng = 0, nb = 0;

      if (polarIce) {
        r = 228; g = 238; b = 248; spec = 45; bumpVal = 80;
      } else if (elev < seaLevel) {
        const depth = Math.min(1, (seaLevel - elev) / 0.24);
        const shelf = Math.pow(1 - depth, 3.2);
        r = Math.round(7 + shelf * 24);
        g = Math.round(28 + shelf * 84);
        b = Math.round(76 + shelf * 96);
        spec = 240;
        bumpVal = 0;
      } else {
        const landH = (elev - seaLevel) / (1 - seaLevel);
        const ridge = Math.max(0, 1 - Math.abs(detail - 0.5) * 3.4);
        const relief = landH * 0.72 + ridge * landH * 0.48;
        bumpVal = Math.min(255, Math.round(relief * 290));

        if (landH > 0.42) {
          const snow = Math.min(1, (landH - 0.42) * 3.1);
          r = Math.round(112 + snow * 122);
          g = Math.round(106 + snow * 130);
          b = Math.round(98 + snow * 142);
        } else if (moisture < 0.45 && absLat < 0.54) {
          r = Math.round(186 - landH * 36 + (detail - 0.5) * 20);
          g = Math.round(156 - landH * 38 + (detail - 0.5) * 16);
          b = Math.round(106 - landH * 28);
        } else {
          const lush = Math.max(0, Math.min(1, (moisture - 0.34) * 2.2));
          r = Math.round(42 + (1 - lush) * 58 - landH * 18);
          g = Math.round(94 + lush * 28 - landH * 22);
          b = Math.round(42 + (1 - lush) * 16);
        }
        spec = 22;

        // Sharp coastal & urban city clusters on night side
        const coastal = Math.max(0, 1 - landH * 6.5);
        const cityCluster = fbm3D(sx * 18.0 + 1.1, sy * 18.0 - 2.3, sz * 18.0 + 3.7, 3);
        const citySpark = noise3D(sx * 55.0, sy * 55.0, sz * 55.0);
        const cityMask = coastal * (1 - absLat * 0.92) * Math.max(0, cityCluster - 0.53) * (0.4 + citySpark * 1.4) * 5.6;
        if (cityMask > 0.08) {
          const glow = Math.min(1, cityMask);
          nr = Math.round(255 * glow);
          ng = Math.round(196 * glow);
          nb = Math.round(104 * glow);
        }
      }

      // Subtle polar Aurora Borealis / Australis ovals visible on night-side magnetic latitudes!
      if (absLat > 0.68 && absLat < 0.84) {
        const ovalBand = Math.exp(-Math.pow((absLat - 0.76) * 24.0, 2.0));
        const aurNoise = fbm3D(sx * 7.5 + 2.0, sy * 3.0, sz * 7.5 - 1.5, 3);
        const aurMask = ovalBand * Math.max(0, aurNoise - 0.44) * 2.4;
        if (aurMask > 0.05) {
          nr = Math.min(255, nr + Math.round(52 * aurMask));
          ng = Math.min(255, ng + Math.round(235 * aurMask));
          nb = Math.min(255, nb + Math.round(165 * aurMask));
        }
      }

      dayImg.data[idx] = r;
      dayImg.data[idx + 1] = g;
      dayImg.data[idx + 2] = b;
      dayImg.data[idx + 3] = spec;

      nightImg.data[idx] = nr;
      nightImg.data[idx + 1] = ng;
      nightImg.data[idx + 2] = nb;
      nightImg.data[idx + 3] = 255;

      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;

      const swirl = fbm3D(sx * 2.6 + 8.3, sy * 3.8, sz * 2.6 - 5.1, 3) * 0.72;
      const cVal = fbm3D(sx * 3.6 + swirl, sy * 4.6, sz * 3.6 - swirl, 5);
      const cAlpha = Math.max(0, Math.min(1, (cVal - 0.49) * 3.5));
      cloudImg.data[idx] = 244;
      cloudImg.data[idx + 1] = 248;
      cloudImg.data[idx + 2] = 255;
      cloudImg.data[idx + 3] = Math.round(cAlpha * 218);
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  nightCtx.putImageData(nightImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);

  const dayTex = new THREE.CanvasTexture(dayCanvas);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  dayTex.wrapS = THREE.RepeatWrapping;

  const nightTex = new THREE.CanvasTexture(nightCanvas);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  nightTex.wrapS = THREE.RepeatWrapping;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;

  const cloudTex = new THREE.CanvasTexture(cloudCanvas);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;

  return { dayTex, nightTex, bumpTex, cloudTex };
}

// Procedural cratered Moon texture
export function createMoonTexture(width = 384, height = 192) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(width, height);

  const rand = mulberry32(9001);
  const craters = [];
  for (let i = 0; i < 64; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    craters.push({
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta),
      r: 0.06 + rand() * 0.22
    });
  }

  for (let y = 0; y < height; y++) {
    const lat = (y / (height - 1) - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let x = 0; x < width; x++) {
      const lon = (x / width) * Math.PI * 2;
      const sx = cosLat * Math.cos(lon);
      const sy = sinLat;
      const sz = cosLat * Math.sin(lon);

      const maria = fbm3D(sx * 2.2 + 1.5, sy * 2.2, sz * 2.2 - 3.1, 4);
      const micro = fbm3D(sx * 12.0, sy * 12.0, sz * 12.0, 3);
      let shade = 0.52 + (maria - 0.45) * 0.44 + (micro - 0.5) * 0.16;

      for (let c = 0; c < craters.length; c++) {
        const cr = craters[c];
        const dx = sx - cr.x;
        const dy = sy - cr.y;
        const dz = sz - cr.z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < cr.r) {
          const t = d / cr.r;
          if (t > 0.78) {
            shade += (1 - Math.abs(t - 0.89) / 0.11) * 0.14;
          } else {
            shade -= (1 - t / 0.78) * 0.2;
          }
        }
      }

      const v = Math.max(32, Math.min(225, Math.round(shade * 255)));
      const idx = (y * width + x) * 4;
      img.data[idx] = v;
      img.data[idx + 1] = Math.round(v * 0.99);
      img.data[idx + 2] = Math.round(v * 0.96);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// Botanical macro leaf cellular + venation procedural texture
export function createLeafCellularTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#1e6b3d');
  grad.addColorStop(0.5, '#2d8c52');
  grad.addColorStop(1, '#1a5934');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine hexagonal/cellular botanical venation network
  const rand = mulberry32(5512);
  ctx.strokeStyle = 'rgba(130, 238, 162, 0.22)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 14;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Luminous secondary vein lines
  ctx.strokeStyle = 'rgba(165, 250, 185, 0.35)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 24; i++) {
    const y = (i / 24) * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(size * 0.5, y - 35, size, y + 18);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Banded gas giant / rocky planet procedural texture (with optional Jupiter Great Red Spot!)
export function createPlanetTexture(palette, banded = true, seed = 1, width = 256, height = 128, redSpot = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(width, height);

  const colors = palette.map(hex => new THREE.Color(hex));

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const lon = u * Math.PI * 2;
      const sx = cosLat * Math.cos(lon);
      const sy = sinLat;
      const sz = cosLat * Math.sin(lon);

      let t = 0;
      if (banded) {
        const turb = fbm3D(sx * 3.0 + seed, sy * 6.0, sz * 3.0 - seed, 4) * 0.18;
        const band = Math.sin((v + turb) * Math.PI * 7.5 + seed) * 0.5 + 0.5;
        t = Math.max(0, Math.min(0.999, band * 0.72 + fbm3D(sx * 4.5, sy * 9.0, sz * 4.5, 3) * 0.28));
      } else {
        t = Math.max(0, Math.min(0.999, fbm3D(sx * 3.5 + seed * 2, sy * 3.5, sz * 3.5 - seed, 4)));
      }

      const scaled = t * (colors.length - 1);
      const i0 = Math.floor(scaled);
      const i1 = Math.min(colors.length - 1, i0 + 1);
      const f = scaled - i0;

      let r = colors[i0].r + (colors[i1].r - colors[i0].r) * f;
      let g = colors[i0].g + (colors[i1].g - colors[i0].g) * f;
      let b = colors[i0].b + (colors[i1].b - colors[i0].b) * f;

      if (redSpot) {
        const dx = (u - 0.36) / 0.085;
        const dy = (v - 0.62) / 0.055;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0) {
          const spot = Math.pow(1 - d2, 1.4);
          r = r * (1 - spot) + 0.84 * spot;
          g = g * (1 - spot) + 0.32 * spot;
          b = b * (1 - spot) + 0.18 * spot;
        }
      }

      const idx = (y * width + x) * 4;
      img.data[idx] = Math.round(r * 255);
      img.data[idx + 1] = Math.round(g * 255);
      img.data[idx + 2] = Math.round(b * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// Saturn multi-band translucent ring texture
export function createSaturnRingTexture(width = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(width, 8);

  for (let x = 0; x < width; x++) {
    const t = x / (width - 1);
    let density = 0;
    if (t > 0.06 && t < 0.96) {
      if (t > 0.61 && t < 0.68) {
        density = 0.05;
      } else {
        const fine = Math.sin(t * 95) * 0.16 + Math.sin(t * 210) * 0.08;
        const macro = Math.sin(t * Math.PI) * 0.85;
        density = Math.max(0.08, Math.min(0.92, macro + fine));
      }
    }
    const r = Math.round(218 - t * 28);
    const g = Math.round(196 - t * 32);
    const b = Math.round(156 - t * 26);
    const a = Math.round(density * 235);

    for (let y = 0; y < 8; y++) {
      const idx = (y * width + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
