// Trajeto do feixe na oficina dos olhos: sai de um olho, reflete nos espelhos e precisa
// chegar ao outro. Só matemática, para o desenho e os testes usarem a mesma regra.
export const MIRRORS = [{ x: 12, z: 120.5 }, { x: 16, z: 122.7 }, { x: 20, z: 120.5 }];
export const EMITTER = { x: 12, z: 124.3 };
export const RECEPTOR = { x: 20, z: 124.4, radius: 0.55 };
const ROOM = { minX: 7.2, maxX: 24.8, minZ: 109.3, maxZ: 124.85 };
const HALF_WIDTH = 1;
const SOLUTION = [1, 2, 3];
const STEP = Math.PI / 4;

const unit = (x, z) => { const length = Math.hypot(x, z); return { x: x / length, z: z / length }; };

// Cada espelho parte de um ângulo próprio, escolhido para o caminho certo cair nas
// posições 1, 2 e 3 já usadas pelos saves antigos.
const BASE = (() => {
    const stops = [EMITTER, ...MIRRORS, RECEPTOR];
    return MIRRORS.map((mirror, index) => {
        const before = stops[index], after = stops[index + 2];
        const into = unit(mirror.x - before.x, mirror.z - before.z), out = unit(after.x - mirror.x, after.z - mirror.z);
        return Math.atan2(out.x - into.x, out.z - into.z) - SOLUTION[index] * STEP;
    });
})();

export const mirrorAngle = (index, position) => BASE[index] + position * STEP;

export function traceBeam(positions) {
    const points = [{ ...EMITTER }];
    let at = { ...EMITTER }, way = { x: 0, z: -1 }, last = -1;
    for (let bounce = 0; bounce < 8; bounce++) {
        let best = Infinity, hit = null;
        MIRRORS.forEach((mirror, index) => {
            if (index === last) return;
            const angle = mirrorAngle(index, positions[index] ?? 0);
            const nx = Math.sin(angle), nz = Math.cos(angle);
            const facing = way.x * nx + way.z * nz;
            if (Math.abs(facing) < 0.02) return;
            const distance = ((mirror.x - at.x) * nx + (mirror.z - at.z) * nz) / facing;
            if (distance < 0.02 || distance >= best) return;
            const along = (at.x + way.x * distance - mirror.x) * nz - (at.z + way.z * distance - mirror.z) * nx;
            if (Math.abs(along) <= HALF_WIDTH) { best = distance; hit = { index, nx, nz, facing }; }
        });
        // O olho que recebe, tratado como um círculo na parede.
        const rx = RECEPTOR.x - at.x, rz = RECEPTOR.z - at.z, along = rx * way.x + rz * way.z;
        const miss = Math.abs(rx * way.z - rz * way.x);
        const goal = along > 0 && miss < RECEPTOR.radius && along < best;
        const wallX = way.x > 0 ? (ROOM.maxX - at.x) / way.x : way.x < 0 ? (ROOM.minX - at.x) / way.x : Infinity;
        const wallZ = way.z > 0 ? (ROOM.maxZ - at.z) / way.z : way.z < 0 ? (ROOM.minZ - at.z) / way.z : Infinity;
        const wall = Math.min(wallX, wallZ);
        if (goal) {
            points.push({ x: RECEPTOR.x, z: RECEPTOR.z });
            return { points, reached: true };
        }
        const distance = hit ? Math.min(best, wall) : wall;
        at = { x: at.x + way.x * distance, z: at.z + way.z * distance };
        points.push(at);
        if (!hit || wall < best) break;
        way = unit(way.x - 2 * hit.facing * hit.nx, way.z - 2 * hit.facing * hit.nz);
        last = hit.index;
    }
    return { points, reached: false };
}
