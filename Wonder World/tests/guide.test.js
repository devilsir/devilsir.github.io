import test from "node:test";
import assert from "node:assert/strict";
import { cutCorners, pointAlong, projectOnRoute, resample } from "../src/systems/RouteShape.js";

const corner = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 10 }, { x: 10, y: 0, z: 10 }];

test("A trilha arredonda a quina, mantém as pontas e respeita obstáculos", () => {
    const smooth = cutCorners(corner);
    assert.deepEqual(smooth[0], corner[0]);
    assert.deepEqual(smooth.at(-1), corner[2]);
    assert.ok(smooth.length > corner.length);
    assert.ok(smooth.every((point) => Math.hypot(point.x - 0, point.z - 10) > 0.2 || point === corner[1]), "não passa mais pela quina");
    assert.equal(cutCorners(corner, () => false).length, 3);
});

test("Os pontos ficam igualmente espaçados e terminam no destino", () => {
    const samples = resample(corner, 0.5);
    for (let index = 1; index < samples.length; index++) {
        const gap = Math.abs(samples[index].x - samples[index - 1].x) + Math.abs(samples[index].z - samples[index - 1].z);
        assert.ok(Math.abs(gap - samples.spacing) < 1e-6);
    }
    assert.deepEqual({ ...samples.at(-1) }, corner[2]);
});

test("A posição ao longo da trilha e a projeção do jogador se correspondem", () => {
    const samples = resample(corner, 0.5);
    const point = pointAlong(samples, 13);
    assert.ok(Math.abs(point.x - 3) < 1e-6 && Math.abs(point.z - 10) < 1e-6);
    assert.ok(Math.abs(point.yaw - Math.PI / 2) < 1e-6);
    const { distance, offset } = projectOnRoute(samples, { x: 3, z: 11.5 });
    assert.ok(Math.abs(distance - 13) < 1e-6 && Math.abs(offset - 1.5) < 1e-6);
    assert.ok(pointAlong(samples, 999).x > 9.99, "além do fim fica no destino");
});
