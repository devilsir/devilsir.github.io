import test from "node:test";
import assert from "node:assert/strict";
import { NavGrid, PathWalker } from "../src/systems/NavGrid.js";
import { HuntDirector, flameHeat, hearingRange, interceptPoint, sightRate } from "../src/systems/HuntDirector.js";
import { bendWeight, refineRings, sculptBuffers } from "../src/entities/SculptProfile.js";
import { cyclePerMeter, solveLimb, stepCycle } from "../src/entities/LimbPose.js";

let ids = 0;
// Caixa com a mesma interface de colisão usada pelo motor.
function box(x, z, width, depth, { y = 1.5, height = 3 } = {}) {
    const points = [], faces = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
    for (const top of [-0.5, 0.5]) for (const [sx, sz] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]])
        points.push(sx * width, top * height, sz * depth);
    const mesh = {
        uniqueId: ++ids, checkCollisions: true, x, z, isEnabled: () => true,
        getVerticesData: () => points, getIndices: () => faces,
        getWorldMatrix: () => ({ m: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, mesh.x, y, mesh.z, 1] }),
        getBoundingInfo: () => ({ boundingBox: {
            minimumWorld: { x: mesh.x - width / 2, y: y - height / 2, z: mesh.z - depth / 2 },
            maximumWorld: { x: mesh.x + width / 2, y: y + height / 2, z: mesh.z + depth / 2 }
        } })
    };
    return mesh;
}
const gridOf = (meshes) => {
    const grid = new NavGrid(() => meshes);
    grid.clock = 0;
    grid.now = () => grid.clock;
    return grid;
};

test("O caminho contorna a parede pela porta e nunca encosta nela", () => {
    const grid = gridOf([box(-6, 0, 10, 0.3), box(6, 0, 10, 0.3)]);
    const from = { x: -6, y: 0, z: -5 }, to = { x: -6, y: 0, z: 5 };
    assert.equal(grid.clear(from, to), false);
    const path = grid.path(from, to);
    assert.ok(path, "existe passagem de 2 m no meio");
    const crossing = path.findIndex((point, index) => index && path[index - 1].z < 0 && point.z >= 0);
    const a = path[crossing - 1], b = path[crossing], t = -a.z / (b.z - a.z);
    assert.ok(Math.abs(a.x + (b.x - a.x) * t) < 0.75, "atravessa pelo vão");
    for (let index = 1; index < path.length; index++) assert.ok(grid.clear(path[index - 1], path[index], 0.36));
});

test("Uma porta que fecha invalida o caminho e a que abre o devolve", () => {
    const door = box(0, 0, 2.2, 0.3);
    const room = [box(-6, 0, 10, 0.3), box(6, 0, 10, 0.3), box(-11, 0, 0.3, 24), box(11, 0, 0.3, 24), box(0, 12, 22, 0.3), box(0, -12, 22, 0.3)];
    const grid = gridOf([...room, door]);
    const from = { x: 0, y: 0, z: -4 }, to = { x: 0, y: 0, z: 4 };
    assert.equal(grid.path(from, to), null);
    door.x = 40;
    grid.clock += 1000;
    assert.ok(grid.path(from, to));
});

test("Piso, teto e rodapé não bloqueiam; mesa e parede sim", () => {
    const grid = gridOf([box(0, 0, 30, 30, { y: -0.1, height: 0.2 }), box(0, 0, 30, 30, { y: 3.2, height: 0.3 }), box(3, 0, 1, 1, { y: 0.1, height: 0.2 }), box(-3, 0, 1, 1, { y: 0.45, height: 0.9 })]);
    assert.ok(grid.roomAt({ x: 3, y: 0, z: 0 }) > 0.9);
    assert.ok(grid.roomAt({ x: -3, y: 0, z: 0 }) < 0.4);
});

test("Quem segue um caminho chega ao destino sem atravessar obstáculos", () => {
    const grid = gridOf([box(0, 0, 8, 0.4), box(4, -3, 0.4, 6), box(-4, 3, 0.4, 6)]);
    const walker = new PathWalker(), at = { x: 0, y: 0, z: -2 }, goal = { x: 0, y: 0, z: 2 };
    for (let step = 0; step < 900 && Math.hypot(goal.x - at.x, goal.z - at.z) > 0.3; step++) {
        const next = walker.next(grid, at, goal, 1 / 30);
        assert.ok(next, "há rota durante todo o trajeto");
        const length = Math.hypot(next.x - at.x, next.z - at.z) || 1, move = Math.min(length, 3 / 30);
        at.x += (next.x - at.x) / length * move;
        at.z += (next.z - at.z) / length * move;
        assert.ok(grid.roomAt(at) > 0.15, `encostou em ${at.x.toFixed(2)}, ${at.z.toFixed(2)}`);
    }
    assert.ok(Math.hypot(goal.x - at.x, goal.z - at.z) <= 0.3);
});

test("O perigo faz o inimigo dar a volta por fora do campo de visão", () => {
    const grid = gridOf([]);
    const from = { x: 0, y: 0, z: -6 }, to = { x: 0, y: 0, z: 6 };
    const path = grid.path(from, to, { danger: (x, z) => Math.hypot(x, z) < 3 ? 6 : 0 });
    assert.ok(path.every((point) => Math.hypot(point.x, point.z) > 2.6));
});

test("Agachar esconde, a tocha denuncia e pelas costas não se enxerga", () => {
    const seen = (extra) => sightRate({ distance: 8, facing: 1, moving: true, ...extra });
    assert.ok(seen({ torch: true }) > seen({}) && seen({}) > seen({ crouching: true }));
    assert.equal(seen({ facing: -1 }), 0);
    assert.ok(hearingRange({ moving: true, sprinting: true }) > hearingRange({ moving: true }) * 2);
    assert.equal(hearingRange({ moving: false }), 0);
});

test("A tocha protege na direção em que aponta e quase nada pelas costas", () => {
    assert.ok(flameHeat(3, 1, 6) > 0.7);
    assert.equal(flameHeat(3, -1, 6), 0);
    assert.ok(flameHeat(0.8, -1, 6) > 0.2 && flameHeat(0.8, -1, 6) < 0.5);
    assert.equal(flameHeat(7, 1, 6), 0);
});

test("Só um ataca por vez, com intervalo, e quem trava o turno o perde", () => {
    const director = new HuntDirector({ gap: 0.5, turn: 2 });
    const [a, b] = [{ huntDistance: 2 }, { huntDistance: 4 }];
    director.join(a); director.join(b);
    assert.ok(director.request(a));
    assert.equal(director.request(b), false);
    director.release(a);
    assert.equal(director.request(b), false);
    director.update(0.6);
    assert.ok(director.request(b));
    director.update(2.1);
    director.update(0.6);
    assert.ok(director.request(a));
    director.leave(a);
    assert.equal(director.attacker, null);
});

test("Os que esperam a vez abrem pelos flancos, cada um do seu lado", () => {
    const director = new HuntDirector();
    const pack = [1, 2, 3].map((huntDistance) => ({ huntDistance }));
    pack.forEach((actor) => director.join(actor));
    assert.equal(director.approachAngle(pack[0], 0.1), 0.1);
    assert.ok(director.approachAngle(pack[1], 0.1) > 1);
    assert.ok(director.approachAngle(pack[2], -0.1) < -1);
});

test("A antecipação mira à frente de quem corre, com limite", () => {
    const ahead = interceptPoint({ x: 0, z: 0 }, { x: 0, z: 4 }, { x: 5, z: 0 }, 4);
    assert.ok(ahead.x > 3 && ahead.x <= 5.5);
});

test("A escultura arredonda sem passar do desenho original e fecha sem emenda", () => {
    const rings = [[-0.5, 0, 0], [-0.4, 0.3, 0.2], [0, 0.4, 0.3], [0.4, 0.2, 0.2], [0.5, 0, 0]];
    const fine = refineRings(rings, 4);
    assert.ok(fine.length > rings.length * 3);
    assert.ok(Math.max(...fine.map((ring) => ring[1])) <= 0.4 + 1e-9);
    assert.ok(fine.every((ring, index) => !index || ring[0] >= fine[index - 1][0] - 1e-9), "as alturas só sobem");
    const { positions, normals, indices, uvs } = sculptBuffers(rings, 14, -1);
    assert.equal(positions.length, normals.length);
    assert.equal(positions.length / 3, uvs.length / 2);
    assert.ok([...positions, ...normals].every(Number.isFinite));
    assert.ok(Math.max(...indices) < positions.length / 3);
    for (let at = 0; at < normals.length; at += 3) {
        assert.ok(Math.abs(Math.hypot(normals[at], normals[at + 1], normals[at + 2]) - 1) < 1e-6);
        const outward = positions[at] * normals[at] + positions[at + 1] * normals[at + 1] + positions[at + 2] * normals[at + 2];
        assert.ok(outward > 0, "as normais apontam para fora");
    }
});

test("A dobra do membro passa de um osso para o outro sem degrau", () => {
    assert.equal(bendWeight(0, -0.5, 0.1), 0);
    assert.equal(bendWeight(-1, -0.5, 0.1), 1);
    assert.ok(Math.abs(bendWeight(-0.5, -0.5, 0.1) - 0.5) < 1e-9);
});

test("A pata alcança o ponto pedido, para qualquer lado da dobra", () => {
    for (const sign of [1, -1]) for (const [x, y, z] of [[0.1, -0.5, -0.3], [-0.2, -0.6, 0.2], [0, -0.3, -0.4], [0.05, -0.75, 0]]) {
        const { pitch, roll, bend } = solveLimb(x, y, z, 0.42, 0.4, sign);
        // Refaz a cadeia: dobra, rolagem em z e inclinação em x, na ordem do motor.
        const py = -0.42 - 0.4 * Math.cos(bend), pz = -0.4 * Math.sin(bend);
        const rx = -py * Math.sin(roll), ry = py * Math.cos(roll);
        const end = [rx, ry * Math.cos(pitch) - pz * Math.sin(pitch), ry * Math.sin(pitch) + pz * Math.cos(pitch)];
        [x, y, z].forEach((value, axis) => assert.ok(Math.abs(end[axis] - value) < 1e-3, `lado ${sign}: ${end} em vez de ${[x, y, z]}`));
        assert.ok(bend * sign >= 0);
    }
});

test("Na fase de apoio a pata recua exatamente o que o corpo avança", () => {
    const stride = 0.25, rate = cyclePerMeter(stride);
    const a = stepCycle(0.1), b = stepCycle(0.1 + rate * 0.1);
    assert.ok(Math.abs((a.reach - b.reach) * stride - 0.1) < 1e-9);
    assert.equal(a.lift, 0);
    assert.ok(stepCycle(0.8).lift > 0.9);
});
