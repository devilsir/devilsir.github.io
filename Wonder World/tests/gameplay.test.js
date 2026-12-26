import test from "node:test";
import assert from "node:assert/strict";
import { workshops, turnHand, recordBeat, matches, stepSequence } from "../src/world/WorkshopRules.js";
import { SaveSystem } from "../src/systems/SaveSystem.js";
import { traceBeam } from "../src/world/LightMaze.js";

test("As duas pontas afetam as vizinhas e as 256 configurações são alcançáveis", () => {
    const states = new Set();
    for (let turns = 0; turns < 256; turns++) {
        const panel = [0, 0, 0, 0];
        for (let i = 0; i < 4; i++) {
            const count = (turns >> (2 * i)) & 3;
            for (let j = 0; j < count; j++) turnHand(panel, i);
        }
        states.add(panel.join(""));
    }
    assert.equal(states.size, 256);
    const panel = [0, 0, 0, 0];
    turnHand(panel, 3);
    assert.deepEqual(panel, [0, 0, 1, 1]);
    panel.fill(0);
    for (const i of [0, 1, 1, 2, 2]) turnHand(panel, i);
    assert.ok(matches("hands", panel));
});

test("A luz só chega ao outro olho na posição que resolve a oficina", () => {
    const solutions = [];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) {
        const { points, reached } = traceBeam([a, b, c]);
        assert.ok(points.length >= 2 && points.every(({ x, z }) => x > 7 && x < 25 && z > 109 && z < 125), "o feixe fica dentro da sala");
        if (reached) solutions.push([a, b, c]);
    }
    assert.deepEqual(solutions, [workshops.eyes.target]);
    assert.equal(traceBeam(workshops.eyes.target).points.length, 5, "passa pelos três espelhos");
});

test("A bomba ignora cliques precoces, reinicia no atraso e aceita o tempo estendido", () => {
    const beats = [];
    assert.equal(recordBeat(beats, 0, false), "next");
    assert.equal(recordBeat(beats, 200, false), "early");
    assert.equal(recordBeat(beats, 800, false), "next");
    assert.equal(recordBeat(beats, 2100, false), "late");
    assert.deepEqual(beats, [2100]);
    assert.equal(recordBeat(beats, 3500, true), "next");
    assert.equal(recordBeat(beats, 4900, true), "done");
    const normal = [];
    for (const t of [0, 800]) recordBeat(normal, t, false);
    assert.equal(recordBeat(normal, 1600, false), "done");
});

test("A volta não altera a ordem das placas na ida", () => {
    assert.deepEqual(stepSequence(1), [3, 1, 2, 0]);
    assert.deepEqual(stepSequence(0), [0, 2, 1, 3]);
});

test("Saves anteriores e valores fora dos limites não travam os mecanismos", () => {
    const saves = new SaveSystem();
    const blank = saves.sanitizeWorkshops(undefined);
    assert.deepEqual(blank.hands, [0, 0, 0, 0]);
    const partial = { ...blank, hands: [1, 3, 0, 0], heart: [2, 1, 3], feetRound: 1, feetProgress: 2 };
    assert.deepEqual(saves.sanitizeWorkshops(partial), partial);
    assert.deepEqual(saves.sanitizeWorkshops({eyes: [-1, 2, 99]}).eyes, [0, 2, 3]);
});
