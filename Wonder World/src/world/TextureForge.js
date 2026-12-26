// Gerador das superfícies do jogo. Só matemática e vetores: não depende do motor 3D,
// então pode ser testado no Node. Todo desenho aqui se repete sem emenda nas bordas.

export const TILE_METERS = Object.freeze({
    concrete: 4.3, metal: 2.8, tile: 1.6, wood: 2, plastic: 1.4, plush: 0.8, glass: 2.4, burned: 2.2, solid: 1.8, asphalt: 7
});

// Quantas versões diferentes de cada superfície existem. O número pedido pelo
// cenário (que chega a passar de 200) é reduzido a uma destas, mantendo a cor.
export const VARIANTS = Object.freeze({
    concrete: 2, metal: 2, tile: 2, wood: 2, plastic: 2, plush: 3, glass: 1, burned: 1, solid: 1, asphalt: 1
});

export const PALETTES = Object.freeze({
    concrete: [
        { base: [148, 143, 129], accent: [171, 163, 144], dark: [74, 72, 64] },
        { base: [126, 132, 132], accent: [152, 154, 147], dark: [60, 65, 65] }
    ],
    metal: [
        { base: [106, 118, 120], accent: [140, 68, 38], dark: [46, 39, 36] },
        { base: [126, 108, 86], accent: [132, 60, 32], dark: [46, 36, 29] }
    ],
    plush: [
        { base: [158, 38, 31], accent: [201, 78, 49], dark: [58, 22, 19] },
        { base: [70, 100, 118], accent: [118, 140, 148], dark: [32, 41, 46] },
        { base: [170, 134, 72], accent: [205, 168, 95], dark: [70, 51, 30] }
    ],
    plastic: [
        { base: [184, 150, 74], accent: [230, 198, 110], dark: [86, 69, 40] },
        { base: [72, 122, 135], accent: [118, 164, 168], dark: [36, 60, 66] }
    ],
    tile: [
        { base: [186, 180, 160], accent: [126, 44, 36], dark: [58, 55, 48] },
        { base: [142, 170, 161], accent: [44, 60, 62], dark: [47, 58, 55] }
    ],
    wood: [
        { base: [122, 80, 47], accent: [160, 108, 62], dark: [44, 27, 17] },
        { base: [92, 64, 46], accent: [130, 90, 60], dark: [34, 22, 16] }
    ],
    glass: [{ base: [151, 171, 170], accent: [197, 207, 197], dark: [78, 91, 92] }],
    burned: [{ base: [40, 33, 30], accent: [86, 78, 72], dark: [9, 8, 8] }],
    asphalt: [{ base: [74, 75, 76], accent: [104, 102, 97], dark: [20, 21, 23] }],
    solid: [{ base: [236, 234, 229], accent: [255, 255, 252], dark: [146, 138, 126] }]
});

// Diferença de cor entre uma variante e a primeira, em luz linear. Permite desenhar as
// duas com a mesma textura quando elas estão no mesmo conjunto.
const linear = (value) => (value / 255) ** 2.2;
export function variantTint(kind, variant) {
    const [first] = PALETTES[kind];
    const other = PALETTES[kind][variant % PALETTES[kind].length];
    return other.base.map((value, channel) => linear(value) / linear(first.base[channel]));
}

export function canonicalVariant(kind, variant) {
    const count = VARIANTS[kind] ?? 1;
    return Math.abs(Math.trunc(variant) || 0) % count;
}

export function random(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function hashText(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index++)
        hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
    return hash >>> 0;
}

const clamp01 = (value) => value < 0 ? 0 : value > 1 ? 1 : value;
const smooth = (from, to, value) => {
    const t = clamp01((value - from) / (to - from));
    return t * t * (3 - 2 * t);
};

// Ruído suave que se repete: `cx` x `cy` células cobrem a textura inteira.
function addNoise(target, size, cx, cy, seed, weight) {
    const next = random(seed);
    const grid = new Float32Array(cx * cy);
    for (let index = 0; index < grid.length; index++)
        grid[index] = next();
    const left = new Uint16Array(size), right = new Uint16Array(size), blend = new Float32Array(size);
    for (let x = 0; x < size; x++) {
        const at = x / size * cx;
        const cell = Math.floor(at), t = at - cell;
        left[x] = cell % cx;
        right[x] = (cell + 1) % cx;
        blend[x] = t * t * (3 - 2 * t);
    }
    for (let y = 0; y < size; y++) {
        const at = y / size * cy;
        const cell = Math.floor(at), t = at - cell;
        const v = t * t * (3 - 2 * t);
        const top = (cell % cy) * cx, bottom = ((cell + 1) % cy) * cx;
        const row = y * size;
        for (let x = 0; x < size; x++) {
            const l = left[x], r = right[x], u = blend[x];
            const a = grid[top + l], b = grid[bottom + l];
            const upper = a + (grid[top + r] - a) * u;
            const lower = b + (grid[bottom + r] - b) * u;
            target[row + x] += (upper + (lower - upper) * v) * weight;
        }
    }
}

export class TextureForge {
    fields = new Map();

    constructor(size) {
        this.size = size;
    }

    // Soma de ruídos em escalas menores, esticada para ocupar de 0 a 1.
    field(cx, cy, octaves, seed) {
        const key = `${cx}/${cy}/${octaves}/${seed}`;
        let field = this.fields.get(key);
        if (field) return field;
        const { size } = this;
        field = new Float32Array(size * size);
        let weight = 1;
        for (let octave = 0; octave < octaves; octave++) {
            const x = cx << octave, y = cy << octave;
            if (x > size / 2 || y > size / 2) break;
            addNoise(field, size, x, y, seed * 131 + octave * 17 + 1, weight);
            weight *= 0.52;
        }
        let low = Infinity, high = -Infinity;
        for (const value of field) {
            if (value < low) low = value;
            if (value > high) high = value;
        }
        const scale = 1 / Math.max(1e-6, high - low);
        for (let index = 0; index < field.length; index++)
            field[index] = (field[index] - low) * scale;
        this.fields.set(key, field);
        return field;
    }

    // Rachaduras são caminhos quebrados com ramos, nunca curvas matemáticas.
    cracks(count, seed, length = 0.5) {
        const { size } = this;
        const mask = new Float32Array(size * size);
        const next = random(seed);
        const stamp = (x, y, strength, radius) => {
            const reach = Math.ceil(radius);
            for (let dy = -reach; dy <= reach; dy++) {
                for (let dx = -reach; dx <= reach; dx++) {
                    const fall = 1 - Math.hypot(dx, dy) / (radius + 0.5);
                    if (fall <= 0) continue;
                    const px = ((Math.round(x) + dx) % size + size) % size;
                    const py = ((Math.round(y) + dy) % size + size) % size;
                    const at = py * size + px;
                    mask[at] = Math.max(mask[at], fall * strength);
                }
            }
        };
        const walk = (x, y, angle, steps, strength, depth) => {
            const heading = angle;
            for (let step = 0; step < steps; step++) {
                if (next() < 0.16) angle = heading + (next() - 0.5) * 1.9;
                angle += (next() - 0.5) * 0.34;
                x += Math.cos(angle);
                y += Math.sin(angle);
                const fade = 1 - step / steps;
                stamp(x, y, strength * (0.35 + fade * 0.65), Math.max(0.55, size / 512 * (0.5 + fade * 1.05)));
                if (depth < 2 && next() < 0.013)
                    walk(x, y, angle + (next() < 0.5 ? -1 : 1) * (0.5 + next() * 0.8), steps * (0.2 + next() * 0.3), strength * 0.75, depth + 1);
            }
        };
        for (let index = 0; index < count; index++)
            walk(next() * size, next() * size, next() * Math.PI * 2, size * length * (0.45 + next() * 0.75), 0.7 + next() * 0.3, 0);
        return mask;
    }

    // Escorridos verticais: nascem num ponto e enfraquecem para baixo.
    drips(count, seed) {
        const { size } = this;
        const mask = new Float32Array(size * size);
        const next = random(seed);
        for (let index = 0; index < count; index++) {
            const x0 = next() * size, y0 = next() * size;
            const width = size * (0.004 + next() * 0.013), length = size * (0.16 + next() * 0.42);
            const strength = 0.3 + next() * 0.6;
            const sway = next() * 6;
            for (let step = 0; step < length; step++) {
                const fade = (1 - step / length) * Math.min(1, step / 5);
                const center = x0 + Math.sin(step / size * 9 + sway) * width * 0.5;
                const reach = Math.ceil(width);
                for (let dx = -reach; dx <= reach; dx++) {
                    const fall = 1 - Math.abs(dx) / (width + 0.6);
                    if (fall <= 0) continue;
                    // v cresce para cima nas paredes, então o escorrido desce em -v.
                    const px = ((Math.round(center) + dx) % size + size) % size;
                    const py = ((Math.round(y0 - step)) % size + size) % size;
                    const at = py * size + px;
                    mask[at] = Math.max(mask[at], fall * fade * strength);
                }
            }
        }
        return mask;
    }

    // Devolve cor, relevo (mapa de normais) e acabamento (oclusão, aspereza, metal).
    make(kind, variant = 0, { checker = false, relief = true } = {}) {
        const { size } = this;
        const total = size * size;
        const seed = hashText(`${kind}:${variant}`) % 9973;
        const palettes = PALETTES[kind];
        const palette = palettes[variant % palettes.length];
        const color = new Uint8Array(total * 4);
        const height = new Float32Array(total);
        const finish = relief ? new Uint8Array(total * 4) : null;
        const next = random(seed + 77);
        const [b0, b1, b2] = palette.base, [a0, a1, a2] = palette.accent, [d0, d1, d2] = palette.dark;
        // tom: brilho geral; acento: mistura com a 2ª cor; sujeira: mistura com a cor escura.
        const put = (index, tone, accent, dirt, rough, metal, h, alpha = 255) => {
            const at = index * 4;
            const ac = clamp01(accent), di = clamp01(dirt);
            let r = b0 + (a0 - b0) * ac, g = b1 + (a1 - b1) * ac, b = b2 + (a2 - b2) * ac;
            r += (d0 - r) * di; g += (d1 - g) * di; b += (d2 - b) * di;
            color[at] = Math.min(255, Math.max(0, r * tone));
            color[at + 1] = Math.min(255, Math.max(0, g * tone));
            color[at + 2] = Math.min(255, Math.max(0, b * tone));
            color[at + 3] = alpha;
            height[index] = h;
            if (finish) {
                finish[at] = 255;
                finish[at + 1] = clamp01(rough) * 255;
                finish[at + 2] = clamp01(metal) * 255;
                finish[at + 3] = 255;
            }
        };
        const strength = this[`paint_${kind}`](put, { seed, variant, next, checker });
        return { size, color, finish, normal: relief ? this.normals(height, strength, finish) : null };
    }

    normals(height, strength, finish) {
        const { size } = this;
        const data = new Uint8Array(size * size * 4);
        const wrap = size - 1;
        const gain = strength * size / 256;
        for (let y = 0; y < size; y++) {
            const row = y * size, up = ((y + 1) & wrap) * size, down = ((y - 1) & wrap) * size;
            for (let x = 0; x < size; x++) {
                const l = (x - 1) & wrap, r = (x + 1) & wrap;
                const dx = (height[row + l] - height[row + r]) * gain;
                const dy = (height[down + x] - height[up + x]) * gain;
                const inverse = 127.5 / Math.sqrt(dx * dx + dy * dy + 1);
                const at = (row + x) * 4;
                data[at] = dx * inverse + 127.5;
                data[at + 1] = dy * inverse + 127.5;
                data[at + 2] = inverse + 127.5;
                data[at + 3] = 255;
                if (finish) {
                    // Frestas recebem menos luz ambiente que o entorno.
                    const around = (height[row + l] + height[row + r] + height[up + x] + height[down + x]) * 0.25;
                    finish[at] = clamp01(1 - (around - height[row + x]) * strength * 0.5) * 255;
                }
            }
        }
        return data;
    }

    paint_concrete(put, { seed, variant }) {
        const total = this.size ** 2;
        const broad = this.field(3, 3, 5, seed), fine = this.field(24, 24, 4, 5), pits = this.field(64, 64, 2, 9);
        const patch = this.field(4, 5, 5, seed + 3), damp = this.field(2, 3, 4, seed + 8);
        const crack = this.cracks(3 + variant % 2, seed + 11, 0.62), drip = this.drips(9, seed + 19);
        for (let index = 0; index < total; index++) {
            // O reboco solta em placas e mostra a massa escura por baixo.
            const bare = smooth(0.70, 0.735, patch[index]);
            const lip = smooth(0.66, 0.70, patch[index]) * (1 - bare);
            const wet = smooth(0.60, 0.92, damp[index]);
            const pit = smooth(0.80, 0.95, pits[index]);
            const tone = 0.80 + broad[index] * 0.26 + (fine[index] - 0.5) * 0.17 + lip * 0.09 - wet * 0.16;
            const dirt = bare * 0.37 + crack[index] * 0.85 + drip[index] * 0.36 + pit * 0.16 + (1 - broad[index]) * 0.16;
            put(index, tone, broad[index] * 0.55, dirt, 0.93 - wet * 0.42 - lip * 0.05, 0,
                0.62 + fine[index] * 0.10 - bare * (0.21 - fine[index] * 0.16) - crack[index] * 0.42 - pit * 0.10);
        }
        return 2.7;
    }

    paint_tile(put, { seed, next, checker }) {
        const { size } = this;
        const cells = 8;
        const shade = Float32Array.from({ length: cells * cells }, () => next());
        const fate = Float32Array.from({ length: cells * cells }, () => next());
        const grime = this.field(3, 3, 5, seed + 5), fine = this.field(32, 32, 3, 5);
        const crack = this.cracks(3, seed + 23, 0.34), drip = this.drips(5, seed + 4);
        for (let y = 0; y < size; y++) {
            const cellY = Math.floor(y / size * cells), v = y / size * cells - cellY;
            for (let x = 0; x < size; x++) {
                const index = y * size + x;
                const cellX = Math.floor(x / size * cells), u = x / size * cells - cellX;
                const id = cellY * cells + cellX;
                const edge = Math.min(u, v, 1 - u, 1 - v);
                const body = smooth(0.022, 0.050, edge);
                const bevel = smooth(0.022, 0.115, edge);
                const missing = fate[id] > 0.965 ? body : 0;
                const tint = checker && (cellX + cellY) % 2 ? 1 : 0;
                const dirt = (1 - body) * 0.88 + missing * 0.72 + crack[index] * 0.6 * body
                    + smooth(0.52, 0.95, grime[index]) * 0.44 + drip[index] * 0.26 + (1 - bevel) * body * 0.22;
                put(index, 0.83 + shade[id] * 0.17 + fine[index] * 0.05, tint * 0.92, dirt,
                    body * (1 - missing) ? 0.30 + grime[index] * 0.34 + shade[id] * 0.08 : 0.94, 0,
                    missing ? 0.30 + fine[index] * 0.10 : 0.30 + bevel * 0.42 + shade[id] * 0.03 - crack[index] * 0.14 * body);
            }
        }
        return 2.4;
    }

    paint_metal(put, { seed, variant }) {
        const { size } = this;
        const brushed = this.field(4, 96, 2, 21), broad = this.field(3, 3, 5, seed), fine = this.field(40, 40, 3, 5);
        const corrosion = this.field(6, 6, 5, seed + 6), drip = this.drips(12, seed + 31);
        const split = [0.5, 0.375, 0.625, 0.5][variant % 4];
        const rivets = [];
        for (let step = 0; step < 8; step++) {
            const at = (step + 0.5) / 8;
            rivets.push([at, 0.035], [at, 0.965], [0.035, at], [0.965, at], [split - 0.035, at], [split + 0.035, at]);
        }
        const heads = new Float32Array(size * size);
        const radius = 0.0095 * size;
        for (const [rx, ry] of rivets) {
            const cx = rx * size, cy = ry * size, reach = Math.ceil(radius) + 1;
            for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
                const fall = 1 - Math.hypot(dx, dy) / radius;
                if (fall <= 0) continue;
                const px = (Math.round(cx) + dx + size) % size, py = (Math.round(cy) + dy + size) % size;
                heads[py * size + px] = Math.sqrt(fall);
            }
        }
        for (let y = 0; y < size; y++) {
            const v = y / size;
            for (let x = 0; x < size; x++) {
                const index = y * size + x, u = x / size;
                const seam = Math.min(u, 1 - u, v, 1 - v, Math.abs(u - split));
                const groove = 1 - smooth(0.002, 0.0075, seam);
                const near = 1 - smooth(0.0, 0.16, seam);
                const rust = smooth(0.60, 0.76, corrosion[index] + near * 0.17 + drip[index] * 0.14);
                const chip = smooth(0.52, 0.57, corrosion[index] + near * 0.13) * (1 - rust);
                const tone = 0.84 + broad[index] * 0.18 + (brushed[index] - 0.5) * 0.13 + chip * 0.10 + heads[index] * 0.10
                    + rust * (fine[index] - 0.5) * 0.5;
                put(index, tone, rust * 0.93, groove * 0.86 + drip[index] * 0.33 + rust * (1 - fine[index]) * 0.34 + (1 - broad[index]) * 0.13,
                    0.47 + brushed[index] * 0.13 + rust * 0.42 - chip * 0.08, (1 - rust) * (0.42 + chip * 0.34),
                    0.5 + brushed[index] * 0.022 - groove * 0.36 + heads[index] * 0.27 + rust * (fine[index] - 0.35) * 0.15 - chip * 0.03);
            }
        }
        return 2.5;
    }

    paint_wood(put, { seed, next }) {
        const { size } = this;
        const planks = 6;
        const shade = Array.from({ length: planks }, () => next());
        const shift = Array.from({ length: planks }, () => Math.floor(next() * size));
        const joint = Array.from({ length: planks }, () => next());
        const knots = Array.from({ length: 7 }, () => [next(), next(), 0.012 + next() * 0.018]);
        const grain = this.field(48, 3, 4, seed + 2), wave = this.field(10, 2, 4, seed + 5), wear = this.field(4, 4, 5, seed + 9);
        for (let y = 0; y < size; y++) {
            const v = y / size;
            for (let x = 0; x < size; x++) {
                const u = x / size, plank = Math.floor(u * planks), across = u * planks - plank;
                const from = ((y + shift[plank]) % size) * size + x, index = y * size + x;
                let ring = 0;
                for (const [kx, ky, r] of knots) {
                    const dx = Math.abs(u - kx), dy = Math.abs(v - ky);
                    ring = Math.max(ring, 1 - Math.hypot(Math.min(dx, 1 - dx), Math.min(dy, 1 - dy) * 0.42) / r);
                }
                const end = Math.abs(v - joint[plank]);
                const gap = 1 - Math.min(smooth(0.010, 0.032, Math.min(across, 1 - across)), smooth(0.0014, 0.0045, Math.min(end, 1 - end)));
                const lines = smooth(0.52, 0.82, grain[from]) * 0.6 + (wave[from] - 0.5) * 0.4;
                const scuffed = smooth(0.62, 0.86, wear[index]);
                put(index, 0.76 + shade[plank] * 0.28 + scuffed * 0.10, wave[from] * 0.62 + scuffed * 0.18,
                    gap * 0.92 + lines * 0.40 + Math.max(0, ring) * 0.62 + smooth(0.62, 0.95, 1 - wear[index]) * 0.24,
                    0.66 + lines * 0.16 + scuffed * 0.16, 0,
                    0.6 - gap * 0.45 - lines * 0.055 + shade[plank] * 0.035 - Math.max(0, ring) * 0.04);
            }
        }
        return 2.5;
    }

    paint_plush(put, { seed, variant }) {
        const { size } = this;
        const fur = this.field(64, 40, 3, 33), clump = this.field(14, 12, 4, seed), stain = this.field(3, 3, 5, seed + 4);
        const seam = [0.5, 0.34, 0.66][variant % 3];
        for (let y = 0; y < size; y++) {
            const v = y / size;
            for (let x = 0; x < size; x++) {
                const index = y * size + x, u = x / size;
                const line = seam + Math.sin(v * Math.PI * 2) * 0.012, off = u - line;
                const crease = 1 - smooth(0.003, 0.020, Math.abs(off));
                const slot = v * 14 - Math.floor(v * 14);
                const stitch = Math.abs(off - (slot - 0.5) * 0.030) < 0.0055 && Math.abs(slot - 0.5) < 0.36 ? 1 : 0;
                const worn = smooth(0.66, 0.82, stain[index]);
                put(index, 0.72 + fur[index] * 0.34 + clump[index] * 0.14, clump[index] * 0.5 + stitch * 0.9 + worn * 0.25,
                    crease * 0.5 * (1 - stitch) + worn * 0.30 + (1 - fur[index]) * 0.34, 0.97, 0,
                    0.4 + fur[index] * 0.24 + clump[index] * 0.18 - crease * 0.24 + stitch * 0.26 - worn * 0.10);
            }
        }
        return 2.1;
    }

    paint_plastic(put, { seed }) {
        const total = this.size ** 2;
        const peel = this.field(40, 40, 2, 7), broad = this.field(3, 3, 4, seed), dust = this.field(5, 5, 5, seed + 2);
        const scratch = this.cracks(9, seed + 5, 0.13);
        for (let index = 0; index < total; index++) {
            const film = smooth(0.52, 0.9, dust[index]);
            put(index, 0.90 + broad[index] * 0.13, broad[index] * 0.35 + scratch[index] * 0.4, film * 0.34,
                0.36 + film * 0.42 + scratch[index] * 0.2, 0, 0.5 + peel[index] * 0.035 - scratch[index] * 0.10);
        }
        return 1.6;
    }

    paint_glass(put, { seed }) {
        const total = this.size ** 2;
        const smear = this.field(4, 7, 5, seed), dust = this.field(24, 24, 3, 5);
        const crack = this.cracks(2, seed + 3, 0.5), drip = this.drips(12, seed + 6);
        for (let index = 0; index < total; index++) {
            const film = smooth(0.45, 0.95, smear[index]);
            put(index, 0.9 + dust[index] * 0.1, crack[index] * 0.9 + film * 0.2, drip[index] * 0.4 + film * 0.2,
                0.10 + film * 0.44, 0, 0.5 - crack[index] * 0.2 + dust[index] * 0.012, 176 + film * 60);
        }
        return 1.4;
    }

    paint_burned(put, { seed }) {
        const total = this.size ** 2;
        const ash = this.field(4, 4, 5, seed), fine = this.field(32, 32, 3, 5), scale = this.field(14, 14, 3, seed + 2);
        const crack = this.cracks(16, seed + 7, 0.36);
        for (let index = 0; index < total; index++) {
            const plate = Math.abs(scale[index] - 0.5) * 2;
            const split = Math.max(crack[index], 1 - smooth(0.02, 0.12, plate));
            put(index, 0.75 + fine[index] * 0.4, smooth(0.62, 0.9, ash[index]) * 0.75, split * 0.85 + (1 - ash[index]) * 0.25,
                0.80 + fine[index] * 0.2 - split * 0.12, 0, 0.4 + plate * 0.18 + fine[index] * 0.08 - split * 0.32);
        }
        return 2.6;
    }

    // Asfalto encharcado: a água empoça nas partes baixas e vira espelho.
    paint_asphalt(put, { seed }) {
        const total = this.size ** 2;
        const stones = this.field(128, 128, 2, 5), broad = this.field(4, 4, 5, seed), low = this.field(3, 3, 5, seed + 3);
        const crack = this.cracks(7, seed + 8, 0.5), oil = this.field(5, 5, 4, seed + 12);
        for (let index = 0; index < total; index++) {
            const pool = smooth(0.60, 0.665, low[index]);
            const damp = smooth(0.40, 0.62, low[index]);
            const stain = smooth(0.74, 0.9, oil[index]);
            const gravel = stones[index] * (1 - pool);
            put(index, 0.74 + gravel * 0.52 + broad[index] * 0.16 - damp * 0.24 - pool * 0.2, gravel * 0.55,
                crack[index] * 0.8 * (1 - pool * 0.6) + stain * 0.42 + pool * 0.34,
                0.90 - damp * 0.42 - pool * 0.43 - stain * 0.1, 0,
                (0.42 + stones[index] * 0.34 + broad[index] * 0.12 - crack[index] * 0.3) * (1 - pool) + pool * 0.42);
        }
        return 2.2;
    }

    // Camada neutra para tudo que é pintado de uma cor só: riscos, poeira e desgaste.
    paint_solid(put, { seed }) {
        const total = this.size ** 2;
        const broad = this.field(4, 4, 5, seed), fine = this.field(40, 40, 3, 5), spot = this.field(9, 9, 4, seed + 3);
        const scratch = this.cracks(14, seed + 5, 0.12), drip = this.drips(8, seed + 2);
        for (let index = 0; index < total; index++) {
            const grime = smooth(0.56, 0.9, spot[index]);
            put(index, 0.90 + broad[index] * 0.10 + (fine[index] - 0.5) * 0.08, scratch[index],
                grime * 0.42 + drip[index] * 0.32 + (1 - broad[index]) * 0.16,
                0.90 + grime * 0.1 - scratch[index] * 0.22, 1, 0.5 + fine[index] * 0.055 - scratch[index] * 0.13 - grime * 0.02);
        }
        return 1.7;
    }
}
