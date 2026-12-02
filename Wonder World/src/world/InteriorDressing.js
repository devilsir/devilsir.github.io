import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

export function createInteriorProp(scene, materials, name, type) {
    const root = new TransformNode(name, scene);
    root.metadata = { editorGroupRoot: true };
    const paint = materials.solid("facility-props-flaking-paint", new Color3(0.38, 0.35, 0.28), 0.91, 0.05);
    const iron = materials.solid("facility-props-forged-iron", new Color3(0.19, 0.19, 0.2), 0.74, 0.29);
    const recess = materials.solid("facility-props-recess", new Color3(0.055, 0.046, 0.046), 0.93);
    const rust = materials.solid("facility-props-rust", new Color3(0.43, 0.23, 0.14), 0.88);
    const paper = materials.solid("facility-props-paper", new Color3(0.54, 0.46, 0.32), 0.94);
    const pilot = materials.emissive("facility-props-pilot", new Color3(0.76, 0.29, 0.075), 0.36);
    const groups = new Map();
    const draw = (label, material, width, height, depth, x, y, z, tilt = 0) => {
        const piece = MeshBuilder.CreateBox(label, { width, height, depth }, scene);
        piece.position.set(x, y, z);
        piece.rotation.z = tilt;
        const group = groups.get(material) ?? [];
        group.push(piece);
        groups.set(material, group);
    };
    if (type === "vent") {
        draw("vent-frame", iron, 1.45, 0.64, 0.15, 0, 0.34, 0.01, 0.02);
        draw("vent-dark-opening", recess, 1.27, 0.53, 0.12, 0, 0.34, -0.05, 0.02);
        for (let blade = 0; blade < 6; blade++)
            draw("vent-louver", blade === 4 ? rust : paint, 1.18, 0.043, 0.11, 0, 0.14 + blade * 0.078, -0.16, blade === 4 ? 0.068 : 0.014);
        draw("vent-runoff", rust, 0.065, 0.45, 0.024, 0.29, -0.17, 0.035, -0.09);
    } else if (type === "junction") {
        draw("junction-case", iron, 0.92, 0.89, 0.21, 0, 0.47, 0);
        draw("junction-face", paint, 0.81, 0.8, 0.065, -0.02, 0.47, -0.13, -0.016);
        draw("junction-dark-socket", recess, 0.53, 0.17, 0.05, 0, 0.64, -0.19);
        for (const x of [-0.13, 0.13]) draw("junction-switch", rust, 0.085, 0.27, 0.07, x, 0.37, -0.2, x * 0.55);
        draw("junction-indicator", pilot, 0.062, 0.046, 0.028, -0.17, 0.64, -0.222);
        draw("junction-tube", iron, 0.055, 0.76, 0.055, 0.32, 1.18, 0.01, 0.035);
    } else if (type === "notice") {
        draw("notice-faded-board", iron, 1.21, 0.77, 0.09, 0, 0.45, 0, -0.024);
        draw("notice-main-sheet", paper, 0.53, 0.58, 0.026, -0.25, 0.44, -0.067, -0.09);
        draw("notice-stamped-sheet", paint, 0.49, 0.31, 0.029, 0.29, 0.55, -0.073, 0.084);
        draw("notice-folded-corner", rust, 0.095, 0.12, 0.021, 0.45, 0.425, -0.09, -0.37);
        for (let line = 0; line < 5; line++)
            draw("notice-faded-line", recess, 0.27 + line % 2 * 0.07, 0.016, 0.009, -0.25, 0.58 - line * 0.067, -0.088, -0.08);
        draw("notice-red-stamp", rust, 0.29, 0.055, 0.014, 0.27, 0.58, -0.092, 0.12);
    } else {
        draw("case-back", recess, 0.68, 1.12, 0.24, 0, 0.57, 0);
        draw("case-metal-edge", iron, 0.68, 0.11, 0.31, 0, 1.08, -0.048);
        draw("case-metal-shelf", iron, 0.68, 0.11, 0.31, 0, 0.08, -0.048);
        for (const side of [-1, 1]) draw("case-metal-rail", iron, 0.075, 1.11, 0.3, side * 0.29, 0.58, -0.048);
        draw("case-extinguisher", rust, 0.32, 0.61, 0.25, -0.024, 0.48, -0.096, -0.09);
        draw("case-extinguisher-label", paper, 0.22, 0.14, 0.03, -0.021, 0.56, -0.236, -0.09);
        draw("case-extinguisher-valve", paint, 0.29, 0.08, 0.09, -0.02, 0.83, -0.14, 0.11);
    }
    for (const [material, pieces] of groups) {
        const merged = pieces.length === 1 ? pieces[0] : Mesh.MergeMeshes(pieces, true);
        merged.name = name + "-" + material.name;
        merged.parent = root;
        merged.material = material;
        merged.isPickable = false;
    }
    return root;
}

export function dressConnectedRooms(scene, root, sections, materials) {
    const types = ["junction", "vent", "notice", "safety-case"];
    const candidates = sections.filter(room => room.floor !== false
        && room.maxZ - room.minZ >= 12 && room.maxX - room.minX >= 7);
    for (const [index, room] of candidates.entries()) {
        const z = room.minZ + (room.maxZ - room.minZ) * (index % 2 ? 0.72 : 0.28);
        const sides = index % 2 ? [1, -1] : [-1, 1];
        const side = sides.find(direction => {
            const edge = direction < 0 ? room.minX : room.maxX;
            const sideName = direction < 0 ? "minX" : "maxX";
            return !room.openEdges?.includes(sideName) && !sections.some(other =>
                other !== room && (direction < 0 ? other.maxX : other.minX) === edge
                && z > other.minZ - 1 && z < other.maxZ + 1);
        });
        if (!side) continue;
        const type = room.name.includes("cell") ? "safety-case" : types[index % types.length];
        const art = createInteriorProp(scene, materials, room.name + "-dressing", type);
        art.parent = root;
        art.position.set(side < 0 ? room.minX + 0.22 : room.maxX - 0.22, type === "vent" ? 2.65 : 1.18, z);
        art.rotation.y = side * Math.PI / 2;
    }
}
