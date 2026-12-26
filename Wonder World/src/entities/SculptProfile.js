// Matemática das esculturas: recebe poucos anéis desenhados à mão e devolve a malha
// suave. Não depende do motor 3D, então pode ser testada no Node.

// Interpolação cúbica que nunca passa dos pontos dados. Uma curva comum criaria
// barrigas onde o desenho original é reto, como na aba do chapéu de Body.
export function monotoneCurve(xs, ys) {
    const count = xs.length;
    const slope = [], tangent = new Array(count).fill(0);
    for (let index = 0; index < count - 1; index++)
        slope.push((ys[index + 1] - ys[index]) / Math.max(1e-9, xs[index + 1] - xs[index]));
    tangent[0] = slope[0] ?? 0;
    tangent[count - 1] = slope[count - 2] ?? 0;
    for (let index = 1; index < count - 1; index++) {
        const a = slope[index - 1], b = slope[index];
        if (a * b <= 0) continue;
        const before = xs[index] - xs[index - 1], after = xs[index + 1] - xs[index];
        const w1 = 2 * after + before, w2 = after + 2 * before;
        tangent[index] = (w1 + w2) / (w1 / a + w2 / b);
    }
    return (segment, t) => {
        const h = xs[segment + 1] - xs[segment], t2 = t * t, t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * ys[segment] + (t3 - 2 * t2 + t) * h * tangent[segment]
            + (-2 * t3 + 3 * t2) * ys[segment + 1] + (t3 - t2) * h * tangent[segment + 1];
    };
}

// Anel: [altura, raioX, raioZ, desvioX, desvioZ].
export function refineRings(rings, steps = 3) {
    const full = rings.map(([y, rx, rz, x = 0, z = 0]) => [y, rx, rz, x, z]);
    if (steps <= 1 || full.length < 3) return full;
    const reach = [0];
    for (let index = 1; index < full.length; index++) {
        const a = full[index - 1], b = full[index];
        reach.push(reach[index - 1] + Math.max(1e-4, Math.hypot(b[0] - a[0], ((b[1] - a[1]) + (b[2] - a[2])) / 2, b[3] - a[3], b[4] - a[4])));
    }
    const curves = [0, 1, 2, 3, 4].map((channel) => monotoneCurve(reach, full.map((ring) => ring[channel])));
    const result = [full[0]];
    for (let segment = 0; segment < full.length - 1; segment++) {
        const opening = full[segment][1] + full[segment][2] < 1e-6;
        const closing = full[segment + 1][1] + full[segment + 1][2] < 1e-6;
        for (let step = 1; step < steps; step++) {
            // Nas pontas o passo fica mais curto e o raio cresce como um quarto de círculo:
            // o que era um cone facetado vira uma extremidade arredondada.
            let t = step / steps;
            if (opening) t = 1 - Math.cos(t * Math.PI / 2);
            else if (closing) t = Math.sin(t * Math.PI / 2);
            const ring = curves.map((curve) => curve(segment, t));
            if (opening || closing) {
                const outer = full[opening ? segment + 1 : segment];
                const swell = opening ? Math.sqrt(1 - (1 - t) ** 2) : Math.sqrt(Math.max(0, 1 - t * t));
                ring[1] = outer[1] * swell;
                ring[2] = outer[2] * swell;
            }
            result.push(ring);
        }
        result.push(full[segment + 1]);
    }
    return result;
}

export function sculptBuffers(rings, sides, front = -1, { steps = 3, tile = 1 } = {}) {
    const rows = refineRings(rings, steps);
    const positions = [], normals = [], uvs = [], colors = [], indices = [];
    const stride = sides + 1;
    const bottom = rows[0][0], height = Math.max(1e-6, rows[rows.length - 1][0] - bottom);
    const girth = Math.max(...rows.map((ring) => Math.PI * (ring[1] + ring[2])));
    // Voltas inteiras ao redor do corpo, para o tecido não mostrar emenda.
    const wraps = Math.max(1, Math.round(girth / tile));
    const rise = Math.max(1, height / tile);
    rows.forEach(([y, rx, rz, x, z], row) => {
        const t = (y - bottom) / height;
        const hem = 0.62 + 0.38 * Math.min(1, t * 3.4);
        for (let side = 0; side <= sides; side++) {
            const angle = (side % sides) * 2 * Math.PI / sides - Math.PI;
            const facing = Math.cos(angle);
            positions.push(x + Math.sin(angle) * rx * front, y, z + facing * rz * front);
            normals.push(0, 0, 0);
            uvs.push(side / sides * wraps, t * rise);
            const shade = hem * (0.82 + 0.18 * (0.5 + facing * 0.5));
            colors.push(shade, shade, shade, 1);
            if (row && side < sides) {
                const a = (row - 1) * stride + side, b = a + stride;
                indices.push(a, b, a + 1, a + 1, b, b + 1);
            }
        }
    });
    // Normais somadas por área e soldadas na emenda e nos polos.
    for (let index = 0; index < indices.length; index += 3) {
        const [a, b, c] = [indices[index] * 3, indices[index + 1] * 3, indices[index + 2] * 3];
        const ux = positions[b] - positions[a], uy = positions[b + 1] - positions[a + 1], uz = positions[b + 2] - positions[a + 2];
        const vx = positions[c] - positions[a], vy = positions[c + 1] - positions[a + 1], vz = positions[c + 2] - positions[a + 2];
        const nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux;
        for (const at of [a, b, c]) { normals[at] += nx; normals[at + 1] += ny; normals[at + 2] += nz; }
    }
    rows.forEach((ring, row) => {
        const start = row * stride * 3, end = start + sides * 3;
        const pole = ring[1] + ring[2] < 1e-6;
        const sum = [0, 0, 0];
        for (let side = 0; side <= sides; side += pole ? 1 : sides)
            for (let axis = 0; axis < 3; axis++) sum[axis] += normals[start + side * 3 + axis];
        for (let side = 0; side <= sides; side += pole ? 1 : sides)
            for (let axis = 0; axis < 3; axis++) normals[start + side * 3 + axis] = sum[axis];
        for (let at = start; at <= end; at += 3) {
            const length = Math.hypot(normals[at], normals[at + 1], normals[at + 2]) || 1;
            normals[at] /= length; normals[at + 1] /= length; normals[at + 2] /= length;
        }
    });
    return { positions, normals, uvs, colors, indices };
}

// Peso de cada vértice no osso de baixo, com uma faixa suave na dobra.
export function bendWeight(y, hinge, blend) {
    const t = Math.min(1, Math.max(0, (hinge + blend - y) / (2 * blend)));
    return t * t * (3 - 2 * t);
}
