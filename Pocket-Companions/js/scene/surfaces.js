import * as THREE from '../../vendor/three.module.js';

// Acabamentos de piso e parede desenhados em canvas. Cada estilo é pintado uma vez
// em tom claro e tingido pela cor do material, então os cômodos dividem a mesma imagem.

const SIZE = 512;
const cache = new Map();
let grain = null;

function randomizer(seed) {
  let state = seed;
  return () => { state = (state * 16807) % 2147483647; return (state - 1) / 2147483646; };
}

function grainCanvas() {
  if (grain) return grain;
  grain = document.createElement('canvas');
  grain.width = grain.height = 128;
  const ctx = grain.getContext('2d');
  const image = ctx.createImageData(128, 128);
  const next = randomizer(91);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = image.data[i + 1] = image.data[i + 2] = next() * 255;
    image.data[i + 3] = 26;
  }
  ctx.putImageData(image, 0, 0);
  return grain;
}

const tone = (light, warm = 0) => `rgb(${Math.round(light + warm)},${Math.round(light + warm * 0.25)},${Math.round(light - warm * 0.8)})`;

function plank(ctx, next, x, y, w, h, base, warm) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const light = base + (next() - 0.5) * 34;
  ctx.fillStyle = tone(light, warm + (next() - 0.5) * 8);
  ctx.fillRect(x, y, w, h);
  const along = w > h;
  const span = along ? h : w;
  for (let i = 0; i < span / 3.2; i += 1) {
    const offset = next() * span;
    const bend = (next() - 0.5) * 7;
    ctx.strokeStyle = `rgba(96,58,32,${0.05 + next() * 0.11})`;
    ctx.lineWidth = 0.6 + next() * 1.3;
    ctx.beginPath();
    if (along) { ctx.moveTo(x, y + offset); ctx.bezierCurveTo(x + w * 0.3, y + offset + bend, x + w * 0.7, y + offset - bend, x + w, y + offset + bend * 0.4); }
    else { ctx.moveTo(x + offset, y); ctx.bezierCurveTo(x + offset + bend, y + h * 0.3, x + offset - bend, y + h * 0.7, x + offset + bend * 0.4, y + h); }
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(70,40,22,.5)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,248,236,.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 1.6, y + h - 1.6);
  ctx.lineTo(x + 1.6, y + 1.6);
  ctx.lineTo(x + w - 1.6, y + 1.6);
  ctx.stroke();
}

const PAINT = {
  // Veio corrido, para móveis e portas.
  wood(ctx, next) {
    ctx.fillStyle = '#ddd0c2';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 190; i += 1) {
      const y = next() * SIZE;
      const phase = next() * 6.28;
      const swing = 2 + next() * 7;
      ctx.strokeStyle = next() > 0.35 ? `rgba(98,60,34,${0.05 + next() * 0.16})` : `rgba(255,246,232,${0.08 + next() * 0.14})`;
      ctx.lineWidth = 0.8 + next() * 3;
      for (const wrap of [0, SIZE, -SIZE]) {
        ctx.beginPath();
        for (let x = 0; x <= SIZE; x += 32) ctx.lineTo(x, y + wrap + Math.sin((x / SIZE) * Math.PI * 2 + phase) * swing);
        ctx.stroke();
      }
    }
  },
  wicker(ctx) {
    ctx.fillStyle = '#a98f72';
    ctx.fillRect(0, 0, SIZE, SIZE);
    const cell = 64;
    for (let row = 0; row < 16; row += 1) for (let column = -1; column < 9; column += 1) {
      const x = column * cell + (row % 2) * (cell / 2);
      const fill = ctx.createLinearGradient(0, row * 32, 0, row * 32 + 32);
      fill.addColorStop(0, '#b49a7d');
      fill.addColorStop(0.4, '#fbf1e2');
      fill.addColorStop(1, '#a58a6c');
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x + 3, row * 32 + 2, cell - 6, 28, 14);
      ctx.fill();
    }
  },
  // Espinha de peixe: o piso clássico de apartamento antigo.
  parquet(ctx, next) {
    ctx.fillStyle = '#b89c84';
    ctx.fillRect(0, 0, SIZE, SIZE);
    const w = 32;
    const length = 128;
    // A semente vem da posição dentro do ladrilho: a tábua que sai por uma borda
    // é a mesma que entra pela outra.
    const seedAt = (x, y, salt) => randomizer(1 + ((x + SIZE * 8) % SIZE) * 31 + ((y + SIZE * 8) % SIZE) * 7 + salt);
    for (let row = -4; row < 16; row += 1) for (let column = -3; column < 3; column += 1) {
      const x = row * w + column * length * 2;
      const y = row * w;
      plank(ctx, seedAt(x, y, 3), x, y, length, w, 222, 9);
      plank(ctx, seedAt(x + 224, y, 9), x + 224, y, w, length, 206, 11);
    }
    void next;
  },
  cork(ctx, next) {
    ctx.fillStyle = '#e9dccb';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 5200; i += 1) {
      ctx.fillStyle = `rgba(${120 + next() * 80},${84 + next() * 60},${54 + next() * 40},${0.1 + next() * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(next() * SIZE, next() * SIZE, 1 + next() * 4, 1 + next() * 2.4, next() * 3, 0, 7);
      ctx.fill();
    }
  },
  linen(ctx, next) {
    ctx.fillStyle = '#f2eee6';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < SIZE; i += 3) {
      ctx.fillStyle = `rgba(${next() > 0.5 ? '255,255,255' : '150,128,104'},${0.03 + next() * 0.07})`;
      ctx.fillRect(i, 0, 1.6, SIZE);
      ctx.fillStyle = `rgba(${next() > 0.5 ? '255,255,255' : '150,128,104'},${0.03 + next() * 0.07})`;
      ctx.fillRect(0, i, SIZE, 1.6);
    }
  },
  // Papel de parede com ramos finos alternados.
  paper(ctx, next) {
    ctx.fillStyle = '#f3efe8';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(140,110,90,.05)';
      ctx.fillRect(i * 128, 0, 64, SIZE);
    }
    const sprig = (x, y, flip) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip, 1);
      ctx.strokeStyle = 'rgba(126,98,78,.42)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 42);
      ctx.bezierCurveTo(-9, 16, 9, -8, 0, -42);
      ctx.stroke();
      for (let i = 0; i < 7; i += 1) {
        const side = i % 2 ? 1 : -1;
        const yy = 28 - i * 10;
        ctx.fillStyle = 'rgba(126,98,78,.3)';
        ctx.beginPath();
        ctx.ellipse(side * 9, yy - 5, 9, 3.8, side * -0.75, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(150,104,88,.42)';
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.ellipse(Math.cos(i * 1.2566) * 5, -46 + Math.sin(i * 1.2566) * 5, 4.4, 3, i * 1.2566, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    };
    for (let row = 0; row < 4; row += 1) for (let column = 0; column < 4; column += 1) sprig(column * 128 + 32 + (row % 2) * 64, row * 128 + 64, (row + column) % 2 ? 1 : -1);
    void next;
  },
  ceiling(ctx) {
    ctx.fillStyle = '#f7f3ec';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = 'rgba(150,120,96,.22)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) {
      ctx.strokeRect(i * 256 + 18, j * 256 + 18, 220, 220);
      ctx.strokeRect(i * 256 + 30, j * 256 + 30, 196, 196);
    }
  },
  // Ladrilho hidráulico em dois tons.
  tile(ctx, next) {
    const cell = 128;
    for (let row = 0; row < 4; row += 1) for (let column = 0; column < 4; column += 1) {
      const x = column * cell;
      const y = row * cell;
      ctx.fillStyle = tone(236 + (next() - 0.5) * 8, 3);
      ctx.fillRect(x, y, cell, cell);
      ctx.save();
      ctx.translate(x + cell / 2, y + cell / 2);
      ctx.fillStyle = 'rgba(122,150,140,.42)';
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.quadraticCurveTo(24, -30, 0, -54);
        ctx.quadraticCurveTo(-24, -30, 0, -12);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cell / 2, cell / 2, 27, Math.PI, Math.PI * 1.5);
        ctx.lineTo(cell / 2, cell / 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(178,132,96,.5)';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(120,104,90,.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, cell, cell);
    }
  },
  backsplash(ctx, next) {
    ctx.fillStyle = '#cbc3b6';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let row = 0; row < 8; row += 1) for (let column = -1; column < 4; column += 1) {
      const x = column * 128 + (row % 2) * 64;
      const y = row * 64;
      const light = 238 + (next() - 0.5) * 16;
      const fill = ctx.createLinearGradient(x, y, x, y + 64);
      fill.addColorStop(0, tone(Math.min(255, light + 12), 1));
      fill.addColorStop(1, tone(light - 10, 2));
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, 124, 60, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillRect(x + 9, y + 8, 96, 3);
    }
  },
  // Pastilha sextavada.
  'bath-floor'(ctx, next) {
    ctx.fillStyle = '#c3c6c6';
    ctx.fillRect(0, 0, SIZE, SIZE);
    const r = 36.95;
    const w = 64;
    const h = SIZE / 9.25;
    for (let row = -1; row < 11; row += 1) for (let column = -1; column < 9; column += 1) {
      const x = column * w + (row % 2 ? w / 2 : 0);
      const y = row * h;
      const accent = (column + 9) % 4 === 0 && (row + 10) % 5 === 0;
      ctx.fillStyle = accent ? 'rgb(150,176,184)' : tone(242 + (next() - 0.5) * 14, 0);
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) ctx.lineTo(x + Math.sin(i * Math.PI / 3) * (r - 2.6), y + Math.cos(i * Math.PI / 3) * (r - 2.6));
      ctx.closePath();
      ctx.fill();
    }
  },
  stone(ctx, next) {
    PAINT.pavers(ctx, next, 170, 102);
  },
  pavers(ctx, next, w = 128, h = 64) {
    ctx.fillStyle = '#a79b8d';
    ctx.fillRect(0, 0, SIZE, SIZE);
    const rows = Math.round(SIZE / h);
    const columns = Math.round(SIZE / w);
    const cw = SIZE / columns;
    const ch = SIZE / rows;
    for (let row = 0; row < rows; row += 1) for (let column = -1; column < columns; column += 1) {
      const x = column * cw + (row % 2) * cw / 2;
      ctx.fillStyle = tone(218 + (next() - 0.5) * 34, 6 * next());
      ctx.beginPath();
      ctx.roundRect(x + 2.5, row * ch + 2.5, cw - 5, ch - 5, 9);
      ctx.fill();
    }
  },
  grass(ctx, next) {
    ctx.fillStyle = '#cfd9bd';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 26; i += 1) {
      const x = next() * SIZE;
      const y = next() * SIZE;
      const fill = ctx.createRadialGradient(x, y, 0, x, y, 60 + next() * 60);
      const light = next() > 0.5;
      fill.addColorStop(0, light ? 'rgba(248,255,220,.32)' : 'rgba(96,120,72,.24)');
      fill.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, SIZE, SIZE);
    }
    ctx.lineCap = 'round';
    for (let i = 0; i < 5200; i += 1) {
      const x = next() * SIZE;
      const y = next() * SIZE;
      const length = 6 + next() * 12;
      const lean = (next() - 0.5) * 9;
      const shade = next();
      ctx.strokeStyle = shade > 0.62 ? `rgba(250,255,226,${0.25 + next() * 0.35})` : `rgba(74,102,52,${0.16 + next() * 0.26})`;
      ctx.lineWidth = 1 + next() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + lean * 0.3, y - length * 0.6, x + lean, y - length);
      ctx.stroke();
    }
  },
  meadow(ctx, next) {
    PAINT.grass(ctx, next);
    for (let i = 0; i < 46; i += 1) {
      const x = next() * SIZE;
      const y = next() * SIZE;
      ctx.fillStyle = next() > 0.5 ? 'rgba(255,255,255,.9)' : 'rgba(255,236,170,.9)';
      for (let j = 0; j < 5; j += 1) {
        ctx.beginPath();
        ctx.arc(x + Math.cos(j * 1.2566) * 2.6, y + Math.sin(j * 1.2566) * 2.6, 1.9, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(224,160,60,.95)';
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, 7);
      ctx.fill();
    }
  },
  track(ctx, next) {
    ctx.fillStyle = '#e3d8cc';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 7000; i += 1) {
      ctx.fillStyle = next() > 0.5 ? `rgba(255,250,240,${0.14 + next() * 0.2})` : `rgba(110,78,58,${0.1 + next() * 0.2})`;
      ctx.fillRect(next() * SIZE, next() * SIZE, 1.5 + next() * 2, 1.5 + next() * 2);
    }
  },
  sand(ctx, next) {
    ctx.fillStyle = '#f0e8d8';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 16; i += 1) {
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(168,132,88,.18)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let x = 0; x <= SIZE; x += 16) ctx.lineTo(x, i * 32 + Math.sin((x / SIZE) * Math.PI * 4 + i) * 8);
      ctx.stroke();
    }
    PAINT.speckle(ctx, next, 2600);
  },
  snow(ctx, next) {
    ctx.fillStyle = '#f6f9fc';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 18; i += 1) {
      const x = next() * SIZE;
      const y = next() * SIZE;
      const fill = ctx.createRadialGradient(x, y, 0, x, y, 90);
      fill.addColorStop(0, next() > 0.5 ? 'rgba(170,196,224,.22)' : 'rgba(255,255,255,.6)');
      fill.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, SIZE, SIZE);
    }
  },
  speckle(ctx, next, count = 3000) {
    for (let i = 0; i < count; i += 1) {
      ctx.fillStyle = next() > 0.5 ? 'rgba(255,255,255,.3)' : 'rgba(120,90,60,.2)';
      ctx.fillRect(next() * SIZE, next() * SIZE, 1.6, 1.6);
    }
  },
  soil(ctx, next) {
    ctx.fillStyle = '#ded0bd';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 8; i += 1) {
      const fill = ctx.createLinearGradient(0, i * 64, 0, i * 64 + 64);
      fill.addColorStop(0, 'rgba(90,58,34,.3)');
      fill.addColorStop(0.5, 'rgba(255,240,214,.2)');
      fill.addColorStop(1, 'rgba(90,58,34,.3)');
      ctx.fillStyle = fill;
      ctx.fillRect(0, i * 64, SIZE, 64);
    }
    PAINT.speckle(ctx, next, 6000);
  },
  hay(ctx, next) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 2600; i += 1) {
      ctx.strokeStyle = next() > 0.5 ? 'rgba(255,248,220,.5)' : 'rgba(150,112,52,.32)';
      ctx.lineWidth = 1 + next();
      const x = next() * SIZE;
      const y = next() * SIZE;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 14 + next() * 22, y + (next() - 0.5) * 9);
      ctx.stroke();
    }
  },
  water(ctx, next) {
    ctx.fillStyle = '#e4eef2';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 70; i += 1) {
      ctx.strokeStyle = next() > 0.45 ? 'rgba(255,255,255,.5)' : 'rgba(90,140,170,.2)';
      ctx.lineWidth = 1.5 + next() * 3;
      const y = next() * SIZE;
      const x = next() * SIZE;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 30, y - 7, x + 60 + next() * 40, y);
      ctx.stroke();
    }
  }
};
PAINT['bath-wall'] = PAINT.backsplash;

// Lambri: almofadas com filete de luz em cima e sombra embaixo.
PAINT.panel = (ctx) => {
  ctx.fillStyle = '#f6f2ea';
  ctx.fillRect(0, 0, SIZE, SIZE);
  const frame = (inset, light, dark, width) => {
    ctx.lineWidth = width;
    ctx.strokeStyle = dark;
    ctx.beginPath();
    ctx.moveTo(inset, SIZE - inset);
    ctx.lineTo(inset, inset);
    ctx.lineTo(SIZE - inset, inset);
    ctx.stroke();
    ctx.strokeStyle = light;
    ctx.beginPath();
    ctx.moveTo(SIZE - inset, inset);
    ctx.lineTo(SIZE - inset, SIZE - inset);
    ctx.lineTo(inset, SIZE - inset);
    ctx.stroke();
  };
  frame(66, 'rgba(255,255,255,.95)', 'rgba(110,88,68,.42)', 9);
  frame(82, 'rgba(120,98,78,.3)', 'rgba(255,255,255,.9)', 6);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fillRect(96, 96, SIZE - 192, SIZE - 192);
};

// Tapete tecido: barra, filete e losangos, em coordenadas do disco inteiro.
PAINT.rug = (ctx, next) => {
  ctx.fillStyle = '#f7f1e6';
  ctx.fillRect(0, 0, SIZE, SIZE);
  const c = SIZE / 2;
  const band = (from, to, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(c, c, to * c, 0, 7); ctx.arc(c, c, from * c, 0, 7, true); ctx.fill(); };
  band(0.86, 0.985, 'rgba(150,96,70,.72)');
  band(0.835, 0.85, 'rgba(150,96,70,.6)');
  band(0.6, 0.612, 'rgba(120,132,118,.65)');
  const motif = (count, radius, size, color) => {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      ctx.save();
      ctx.translate(c + Math.cos(a) * radius * c, c + Math.sin(a) * radius * c);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-size, 0); ctx.lineTo(0, -size * 0.55); ctx.lineTo(size, 0); ctx.lineTo(0, size * 0.55);
      ctx.fill();
      ctx.restore();
    }
  };
  motif(44, 0.922, 11, 'rgba(255,246,232,.95)');
  motif(26, 0.725, 20, 'rgba(120,132,118,.6)');
  motif(26, 0.725, 9, 'rgba(255,248,236,.95)');
  motif(14, 0.42, 22, 'rgba(182,122,84,.5)');
  motif(6, 0.16, 26, 'rgba(120,132,118,.5)');
  for (let i = 0; i < 7000; i += 1) {
    ctx.fillStyle = next() > 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(92,66,48,.13)';
    ctx.fillRect(next() * SIZE, next() * SIZE, 3, 1.3);
  }
};

// Metros cobertos por uma repetição de cada desenho.
const TILE = {
  parquet: 3.4, wood: 1.6, wicker: 1.4, cork: 3, linen: 1.7, paper: 2.6, ceiling: 2.4, tile: 2.2, backsplash: 1.3, 'bath-floor': 1.7, 'bath-wall': 1.4,
  panel: 0.86, rug: 1, stone: 3.4, pavers: 3.2, grass: 3.1, meadow: 3.4, track: 3, sand: 5, snow: 6, soil: 4.4, hay: 1.6, water: 4
};

const SMOOTH = { tile: 0.5, backsplash: 0.34, 'bath-floor': 0.42, 'bath-wall': 0.34, water: 0.2 };

export function surfaceMaterial(color, style, width = 1, height = 1) {
  const name = PAINT[style] ? style : 'linen';
  let source = cache.get(name);
  if (!source) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    PAINT[name](ctx, randomizer(name.length * 7919 + name.charCodeAt(0)));
    ctx.fillStyle = ctx.createPattern(grainCanvas(), 'repeat');
    ctx.fillRect(0, 0, SIZE, SIZE);
    source = new THREE.CanvasTexture(canvas);
    source.colorSpace = THREE.SRGBColorSpace;
    cache.set(name, source);
  }
  // O clone divide a imagem com o original, então a placa guarda uma cópia só.
  const map = source.clone();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(Math.max(0.2, width / TILE[name]), Math.max(0.2, height / TILE[name]));
  map.anisotropy = 4;
  map.needsUpdate = true;
  // Fosco não precisa do cálculo de brilho: piso e paredes em Lambert poupam ~3 ms por quadro.
  return SMOOTH[name]
    ? new THREE.MeshStandardMaterial({ color, map, roughness: SMOOTH[name] })
    : new THREE.MeshLambertMaterial({ color, map });
}
