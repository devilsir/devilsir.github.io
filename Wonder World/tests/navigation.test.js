import test from "node:test";
import assert from "node:assert/strict";
import { bridgeHeight, canInspectLocker, maintenanceWaypoint, steerAround, wouldCrowd } from "../src/systems/EnemyNavigation.js";

test("O desvio procura o lado livre e volta à rota quando desobstruída", () => {
    const actor = {};
    const forward = {x:0, z:1, clone() {return {...this}}};
    const heading = steerAround(actor, forward, v => v.x < -.8);
    assert.ok(heading.x < -.8);
    assert.equal(actor.detourSide, -1);
    assert.equal(steerAround(actor, forward, () => true), forward);
    assert.equal(actor.detourSide, 0);
});

test("Manequins não ocupam o mesmo espaço e conseguem se separar", () => {
    const from = {x:0, z:0};
    assert.equal(wouldCrowd(from, {x:.25,z:0}, {x:1,z:0}, .86), true);
    assert.equal(wouldCrowd(from, {x:-.1,z:0}, {x:.3,z:0}, .86), false);
    assert.equal(wouldCrowd(from, {x:0,z:.25}, {x:1,z:0}, .86), false);
});

test("Jesse só alcança um esconderijo próximo no mesmo andar e sem barreira", () => {
    const at = {x:0,y:.12,z:814};
    const door = {x:1.5,y:.12,z:816};
    assert.ok(canInspectLocker(at, door, () => false));
    assert.ok(!canInspectLocker(at, door, () => true));
    assert.ok(!canInspectLocker(at, {...door, y:4}, () => false));
    assert.ok(!canInspectLocker(at, {...door, z:830}, () => false));
    assert.ok(!canInspectLocker(at, null, () => false));
});

test("A investigação de ruídos passa pelas quatro entradas dos geradores", () => {
    for (const [side,z] of [[-1,798],[1,830],[-1,866],[1,904]]) {
        const room = {x:side*22,z:z+6};
        const aisle = {x:0,z:z-12};
        const bend = maintenanceWaypoint(aisle,room);
        assert.equal(bend.z,z);
        const through = maintenanceWaypoint(bend,room);
        assert.equal(through.z,z);
        assert.ok(through.x*side>9);
        assert.equal(maintenanceWaypoint(through,room),null);
        assert.equal(maintenanceWaypoint(room,aisle).z,z);
        assert.equal(maintenanceWaypoint(through,aisle).x,1.7*side);
    }
});

test("Altura do acompanhante segue as duas rampas e a plataforma da ponte", () => {
    for(const [z,y] of [[1926,0],[1927,0],[1933.95,4.1125],[1940.9,8.225],[1960,8.225],[1991.3,8.225],[2008,0]]) {
        assert.ok(Math.abs(bridgeHeight(z) - y) < .001);
    }
});
