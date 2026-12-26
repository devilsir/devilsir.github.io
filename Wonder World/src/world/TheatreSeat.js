import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";

/** Poltrona de cinema dentro da mesma caixa que o cenário já usava para colisão. */
export function buildTheatreSeat(name, width, height, depth, scene) {
    const parts = [];
    const box = (w, h, d, x, y, z, pitch = 0) => {
        const part = MeshBuilder.CreateBox(name + "-part", { width: w, height: h, depth: d }, scene);
        part.position.set(x, y, z);
        part.rotation.x = pitch;
        parts.push(part);
    };
    const roll = (length, diameter, x, y, z) => {
        const part = MeshBuilder.CreateCylinder(name + "-part", { height: length, diameter, tessellation: 12 }, scene);
        part.rotation.z = Math.PI / 2;
        part.position.set(x, y, z);
        parts.push(part);
    };
    const floor = -height / 2, inner = width * 0.74, back = -depth * 0.36;
    // O encosto dá as costas para a entrada: a plateia olha para o palco (+Z).
    box(inner, height * 0.52, depth * 0.17, 0, floor + height * 0.68, back, -0.1);
    roll(inner, depth * 0.2, 0, floor + height * 0.93, back - depth * 0.035);
    box(inner * 0.86, height * 0.36, depth * 0.08, 0, floor + height * 0.68, back + depth * 0.1, -0.1);
    box(inner, height * 0.13, depth * 0.62, 0, floor + height * 0.36, depth * 0.05, 0.07);
    roll(inner, height * 0.14, 0, floor + height * 0.355, depth * 0.36);
    for (const side of [-1, 1]) {
        const x = side * width * 0.44;
        box(width * 0.11, height * 0.56, depth * 0.72, x, floor + height * 0.28, -depth * 0.02);
        box(width * 0.12, height * 0.055, depth * 0.78, x, floor + height * 0.585, 0);
    }
    const seat = Mesh.MergeMeshes(parts, true);
    seat.name = name;
    return seat;
}
