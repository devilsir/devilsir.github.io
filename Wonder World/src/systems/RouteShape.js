// Geometria da trilha da seta guia: curvas arredondadas e posição ao longo do caminho.
// Funções puras, testadas no Node.

// Corta as quinas (Chaikin). `free` recusa o corte que encostaria em um obstáculo.
export function cutCorners(points, free = () => true, rounds = 2) {
    let line = points.map(({ x, y, z }) => ({ x, y, z }));
    for (let round = 0; round < rounds && line.length > 2; round++) {
        const next = [line[0]];
        for (let index = 1; index < line.length - 1; index++) {
            const [a, b, c] = [line[index - 1], line[index], line[index + 1]];
            const mix = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: p.z + (q.z - p.z) * t });
            // Perto da quina, no máximo 1,2 m: uma reta longa não vira um arco enorme.
            const cut = (from) => Math.min(0.25, 1.2 / Math.max(0.01, Math.hypot(from.x - b.x, from.z - b.z)));
            const before = mix(b, a, cut(a)), after = mix(b, c, cut(c));
            if (free(mix(before, after, 0.5))) next.push(before, after);
            else next.push(b);
        }
        next.push(line[line.length - 1]);
        line = next;
    }
    return line;
}

// Pontos igualmente espaçados. O último é sempre o destino.
export function resample(points, spacing) {
    let total = 0;
    for (let index = 1; index < points.length; index++) total += Math.hypot(points[index].x - points[index - 1].x, points[index].z - points[index - 1].z);
    const count = Math.max(1, Math.round(total / spacing)), step = total / count;
    const result = [{ ...points[0] }];
    let segment = 1, walked = 0;
    for (let index = 1; index < count; index++) {
        const wanted = index * step;
        for (;;) {
            const a = points[segment - 1], b = points[segment], length = Math.hypot(b.x - a.x, b.z - a.z);
            if (walked + length >= wanted || segment === points.length - 1) {
                const t = length > 0 ? Math.min(1, (wanted - walked) / length) : 1;
                result.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
                break;
            }
            walked += length;
            segment++;
        }
    }
    const { x, y, z } = points[points.length - 1];
    result.push({ x, y, z });
    result.spacing = step || spacing;
    return result;
}

export function pointAlong(samples, distance) {
    const at = Math.max(0, Math.min(samples.length - 1.0001, distance / samples.spacing));
    const index = Math.floor(at), t = at - index, a = samples[index], b = samples[index + 1];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, yaw: Math.atan2(b.x - a.x, b.z - a.z) };
}

// Ponto da trilha mais próximo de alguém: distância percorrida e desvio lateral.
export function projectOnRoute(samples, point) {
    let best = Infinity, distance = 0;
    for (let index = 0; index < samples.length - 1; index++) {
        const a = samples[index], b = samples[index + 1], dx = b.x - a.x, dz = b.z - a.z;
        const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        const gap = Math.hypot(point.x - a.x - dx * t, point.z - a.z - dz * t);
        if (gap < best - 1e-6) { best = gap; distance = (index + t) * samples.spacing; }
    }
    return { distance, offset: best };
}
