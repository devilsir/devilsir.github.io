import test from "node:test";
import assert from "node:assert/strict";
import { blockedHeadOn, groundInReach } from "../src/core/MovementContact.js";
import { setHingeAngle, setChestLidOpen, CHEST_OPEN_ANGLE } from "../src/world/HingeMotion.js";

function rig() {
    const callbacks = new Set();
    const scene = {
        metadata: { wonderWorldFrameSeconds: 0 },
        onBeforeRenderObservable: {
            add(fn) { callbacks.add(fn); return fn; },
            remove(fn) { callbacks.delete(fn); }
        }
    };
    const hinge = { rotation: { x: 0, y: 0 }, getScene: () => scene, isEnabled: () => true, isDisposed: () => false };
    function update(dt) {
        scene.metadata.wonderWorldFrameSeconds = dt;
        for (const callback of [...callbacks]) callback();
    }
    return { hinge, callbacks, update };
}

test("A tampa abre sem inverter o sentido e respeita a pausa em diferentes taxas de quadros", () => {
    for (const fps of [24, 30, 60, 120, 144]) {
        const { hinge, update, callbacks } = rig();
        setChestLidOpen(hinge, true);
        for (let i = 0; i < Math.ceil(0.47 * fps); i++) {
            const previous = hinge.rotation.x;
            update(0);
            assert.equal(hinge.rotation.x, previous);
            setChestLidOpen(hinge, true);
            update(1 / fps);
            assert.ok(hinge.rotation.x >= previous && hinge.rotation.x <= CHEST_OPEN_ANGLE);
        }
        assert.equal(hinge.rotation.x, CHEST_OPEN_ANGLE);
        assert.equal(callbacks.size, 0);
    }
});

test("Inverter o movimento ou restaurar um armário cancela a animação anterior", () => {
    const { hinge, update, callbacks } = rig();
    setHingeAngle(hinge, "y", 1.45);
    update(0.09);
    const previous = hinge.rotation.y;
    const [oldCallback] = callbacks;
    setHingeAngle(hinge, "y", 0);
    assert.equal(hinge.rotation.y, previous);
    update(0.05);
    assert.ok(hinge.rotation.y > 0 && hinge.rotation.y < previous);
    setHingeAngle(hinge, "y", 1.45, false);
    oldCallback();
    update(0.05);
    assert.equal(hinge.rotation.y, 1.45);
    assert.equal(callbacks.size, 0);
});

test("O contato frontal descarta o recuo sem impedir passos curtos ou deslizamento lateral", () => {
    assert.ok(blockedHeadOn(.053, 0, -.0038, 0));
    assert.ok(blockedHeadOn(0, -.04, 0, -.002));
    assert.ok(!blockedHeadOn(.001, 0, .001, 0));
    assert.ok(!blockedHeadOn(.05, .001, 0, .001));
    assert.ok(!blockedHeadOn(0, 0, 0, 0));
});

test("O piso sustenta o jogador em pé e agachado, mas paredes e vãos não", () => {
    for (const y of [.88, .55]) {
        const radii = { x:.38, y, z:.38 };
        assert.ok(groundInReach(.42, { x:0, y:1, z:0 }, radii));
        assert.ok(groundInReach(.45, { x:0, y:.86, z:-.51 }, radii));
        assert.ok(!groundInReach(.53, { x:0, y:1, z:0 }, radii));
        assert.ok(!groundInReach(.35, { x:1, y:0, z:0 }, radii));
    }
});
