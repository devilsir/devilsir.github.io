import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { joinDetails } from "../entities/HorrorMesh.js";

export const CHEST_OPEN_ANGLE = Math.PI * (96 / 180);

const motions = new WeakMap();

export function setChestLidOpen(hinge, open, animate = true) {
    const scene = hinge.getScene();
    const observable = scene.onBeforeRenderObservable;
    const previous = motions.get(hinge);
    if (previous) {
        observable.remove(previous);
        motions.delete(hinge);
    }
    const target = open ? CHEST_OPEN_ANGLE : 0;
    const from = hinge.rotation.x;
    const distance = Math.abs(target - from);
    if (!animate || distance < 0.002 || !hinge.isEnabled()) {
        hinge.rotation.x = target;
        return;
    }
    const duration = (open ? 470 : 405) * (0.42 + 0.58 * distance / CHEST_OPEN_ANGLE);
    const engine = scene.getEngine();
    let elapsed = 0;
    const observer = observable.add(() => {
        if (hinge.isDisposed()) {
            observable.remove(observer);
            motions.delete(hinge);
            return;
        }
        elapsed += Math.min(50, Math.max(0, engine.getDeltaTime()));
        const t = !hinge.isEnabled() ? 1 : Math.min(1, elapsed / duration);
        const eased = t * t * (3 - 2 * t);
        hinge.rotation.x = t === 1 ? target : from + (target - from) * eased;
        if (t === 1) {
            observable.remove(observer);
            motions.delete(hinge);
        }
    });
    motions.set(hinge, observer);
}

// Three small batches: fixed hardware, moving hardware, and the raised lid cap.
// All details follow the owning transform and stay out of picking/collision.
export function buildChestDetails(name, root, hinge, lid, materials, size) {
    const { width, depth, height, lidThickness } = size;
    const scene = root.getScene();
    const fixed = [], moving = [], cap = [];
    const face = -depth / 2;
    const lidY = lid.position.y;
    const lidZ = lid.position.z;
    const lidTop = lidY + lidThickness / 2;
    const lip = lidZ - depth / 2;
    const joint = hinge.position.y;
    const iron = materials.solid("chest-hardware-blackened", new Color3(0.28, 0.209, 0.146), 0.55, 0.42);
    // The editor disposes a removed object's materials along with its hierarchy.
    const metal = root.metadata?.editorCustom ? iron.clone(name + "-ironwork") : iron;
    const timber = lid.material;
    const box = (pieces, w, h, d, x, y, z) => {
        const mesh = MeshBuilder.CreateBox(name + "-detail", { width: w, height: h, depth: d }, scene);
        mesh.position.set(x, y, z);
        pieces.push(mesh);
    };
    const pin = (pieces, length, diameter, x, y, z, alongX) => {
        const mesh = MeshBuilder.CreateCylinder(name + "-pin", { height: length, diameter, tessellation: 8 }, scene);
        mesh.position.set(x, y, z);
        if (alongX) mesh.rotation.z = Math.PI / 2;
        else mesh.rotation.x = Math.PI / 2;
        pieces.push(mesh);
    };
    for (const sign of [-1, 1]) {
        const x = width * 0.32 * sign;
        // Two broad iron straps wrap over the front of the moving wooden cap.
        box(fixed, 0.115, height * 0.81, 0.055, x, height * 0.49, face - 0.012);
        box(moving, 0.115, 0.042, depth * 0.96, x, lidTop + 0.015, lidZ);
        box(moving, 0.115, lidThickness + 0.045, 0.062, x, lidY + 0.026, lip);
        for (const y of [height * 0.22, height * 0.69]) pin(fixed, 0.032, 0.056, x, y, face - 0.044, false);
        // The pins join a low fixed leaf and the moving strap at the actual pivot line.
        box(fixed, 0.19, 0.20, 0.052, x, joint - 0.085, hinge.position.z + 0.028);
        pin(fixed, 0.21, 0.089, x, joint, hinge.position.z, true);
        box(moving, 0.15, 0.048, 0.14, x, lidTop + 0.014, -0.058);
        // Long edge braces and raised caps catch light without adding full planks.
        box(fixed, 0.048, 0.085, depth * 0.98, sign * width / 2, height * 0.22, 0);
        box(cap, 0.084, 0.049, depth * 0.93, sign * width * 0.46, lidTop + 0.017, lidZ);
    }
    box(cap, width * 0.94, 0.055, depth * 0.87, 0, lidTop + 0.021, lidZ);
    box(moving, 0.25, 0.16, 0.052, 0, lidY + 0.014, lip - 0.038);
    box(fixed, 0.19, 0.22, 0.045, 0, height - 0.11, face - 0.032);
    box(moving, 0.26, 0.047, 0.056, 0, lidY - 0.03, lip - 0.12);
    for (const x of [-0.112, 0.112]) box(moving, 0.042, 0.054, 0.095, x, lidY - 0.03, lip - 0.08);
    return [
        joinDetails(name + "-body-ironwork", fixed, root, metal),
        joinDetails(name + "-lid-ironwork", moving, hinge, metal),
        joinDetails(name + "-lid-raised-wood", cap, hinge, timber)
    ];
}
