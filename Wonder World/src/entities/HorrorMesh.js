import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { sculptBuffers } from "./SculptProfile.js";

// Rings are ordered from bottom to top. Each ring has independent radii and an
// optional offset so a silhouette can lean, buckle, or widen at the shoulders.
// O desenho continua sendo de poucos anéis; a malha final é interpolada e tem quase
// o dobro de lados, então as facetas somem sem refazer cada personagem.
export function sculpt(name, scene, rings, sides = 10, front = -1, { steps = 3, tile = 1.1, smooth = 1.8 } = {}) {
    const mesh = new Mesh(name, scene);
    const around = Math.min(28, Math.round(sides * smooth));
    Object.assign(new VertexData(), sculptBuffers(rings, around, front, { steps, tile })).applyToMesh(mesh);
    return mesh;
}

export function taperedLimb(name, scene, length, radius, sides = 8) {
    return sculpt(name, scene, [
        [-length * 0.5, 0, 0], [-length * 0.43, radius * 0.55, radius * 0.52, radius * 0.25],
        [-length * 0.16, radius * 0.73, radius * 0.7], [length * 0.26, radius, radius * 0.86, -radius * 0.14],
        [length * 0.44, radius * 0.72, radius * 0.67], [length * 0.5, 0, 0]
    ], sides);
}

// Membro inteiriço que dobra: um nó no ombro (ou quadril) e outro no cotovelo (ou joelho).
// A malha pende para baixo a partir do ombro e o FigureRig distribui os pesos na dobra.
export function softLimb(name, scene, parent, material, { length, radius, position, bendAt = 0.5, sides = 9, taper = 0.72, bulge = 0.12, foot = 0 }) {
    const heel = Math.abs(foot);
    const upper = new TransformNode(`${name}-upper`, scene);
    upper.parent = parent;
    upper.position.copyFrom(position);
    const lower = new TransformNode(`${name}-lower`, scene);
    lower.parent = upper;
    lower.position.y = -length * bendAt;
    const end = radius * taper;
    const mesh = sculpt(name, scene, [
        [-length, 0, 0, 0, foot * 0.8], [-length * 0.965, end * 0.92, end * 0.9 + heel * 0.55, 0, foot * 0.72],
        [-length * 0.89, end * 1.06, end * 1.02 + heel * 0.42, 0, foot * 0.4], [-length * 0.78, end * 0.86, end * 0.86],
        [-length * bendAt * 1.12, radius * 0.82, radius * 0.80], [-length * bendAt * 0.86, radius * 0.86, radius * 0.88, 0, -radius * 0.05],
        [-length * 0.24, radius * (1 + bulge), radius * 1.02], [-length * 0.05, radius * 0.96, radius * 0.9], [radius * 0.55, radius * 0.5, radius * 0.48], [radius * 0.8, 0, 0]
    ], sides, 1);
    mesh.parent = upper;
    mesh.material = material;
    mesh.metadata = { soft: { lower, hinge: -length * bendAt, blend: Math.max(radius * 0.9, length * 0.1) } };
    return { upper, lower, mesh, length };
}

// Ponto de costura arredondado. As caixinhas retas denunciavam o truque de perto.
export function stitch(name, scene, length, thickness = 0.022) {
    return MeshBuilder.CreateCapsule(name, { height: Math.max(length, thickness * 1.2), radius: thickness / 2, tessellation: 6, capSubdivisions: 2 }, scene);
}

export function mannequinTorso(name, scene, sides = 8) {
    return sculpt(name, scene, [
        [-0.59, 0, 0], [-0.51, 0.19, 0.13], [-0.22, 0.15, 0.105, -0.02],
        [0.1, 0.26, 0.135], [0.38, 0.32, 0.155, 0.02],
        [0.47, 0.21, 0.127], [0.56, 0.11, 0.08], [0.62, 0, 0]
    ], sides, 1);
}

export function mannequinHead(name, scene, sides = 8) {
    return sculpt(name, scene, [
        [-0.33, 0, 0], [-0.3, 0.09, 0.095, 0.035, 0.035],
        [-0.18, 0.15, 0.19, 0.022, 0.025], [-0.045, 0.20, 0.265, 0.015],
        [0.045, 0.214, 0.186], [0.14, 0.22, 0.22, -0.015],
        [0.24, 0.18, 0.16, -0.032], [0.31, 0, 0, -0.042]
    ], sides, 1);
}

export function addMannequinFracture(head, materials) {
    const scene = head.getScene();
    const pieces = [];
    for (const [x, y, z, length, tilt] of [
        [-0.105, 0.083, 0.17, 0.145, -0.3],
        [-0.137, -0.012, 0.165, 0.086, 0.48],
        [0.092, 0.025, 0.191, 0.132, -1.32],
        [0.121, -0.089, 0.198, 0.116, -0.44],
        [0.018, -0.147, 0.201, 0.137, 1.24]
    ]) {
        const crack = MeshBuilder.CreateBox("porcelain-crack", { width: 0.026, height: length, depth: 0.038 }, scene);
        crack.position.set(x, y, z);
        crack.rotation.z = tilt;
        pieces.push(crack);
    }
    return joinDetails(`${head.name}-fracture`, pieces, head, materials.solid("mannequin-fracture", new Color3(0.054, 0.029, 0.024), 0.94));
}

export function fittedMesh(mesh, parent, material, x, y, z) {
    mesh.parent = parent;
    mesh.material = material;
    mesh.position.set(x, y, z);
    mesh.isPickable = false;
    return mesh;
}

export function joinDetails(name, pieces, parent, material) {
    // Esculturas têm cor nos vértices e peças prontas do motor não; juntas, todas precisam ter.
    if (pieces.some((piece) => piece.isVerticesDataPresent("color")))
        for (const piece of pieces) if (!piece.isVerticesDataPresent("color"))
            piece.setVerticesData("color", new Float32Array(piece.getTotalVertices() * 4).fill(1));
    const mesh = Mesh.MergeMeshes(pieces, true);
    mesh.name = name;
    return fittedMesh(mesh, parent, material, 0, 0, 0);
}

const shadowMaterials = new WeakMap();

export function addContactShadow(root, width, depth, floorY = null) {
    const scene = root.getScene();
    let material = shadowMaterials.get(scene);
    if (!material) {
        const texture = new DynamicTexture("enemy-contact-shadow-opacity", 32, scene, false);
        const context = texture.getContext();
        const gradient = context.createRadialGradient(16, 16, 2, 16, 16, 15.5);
        gradient.addColorStop(0, "rgba(0,0,0,0.72)");
        gradient.addColorStop(0.52, "rgba(0,0,0,0.38)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        context.fillStyle = gradient;
        context.fillRect(0, 0, 32, 32);
        texture.update();
        material = new StandardMaterial("enemy-contact-shadow-material", scene);
        material.disableLighting = true;
        material.emissiveColor = new Color3(0.006, 0.008, 0.013);
        material.opacityTexture = texture;
        material.disableDepthWrite = true;
        shadowMaterials.set(scene, material);
    }
    const shadow = MeshBuilder.CreateGround(`${root.name}-contact-shadow`, { width, height: depth }, scene);
    shadow.material = material;
    shadow.isPickable = false;
    shadow.metadata = { constructionLocked: true };
    shadow.setEnabled(false);
    const observer = scene.onBeforeRenderObservable.add(() => {
        const camera = scene.activeCamera;
        if (!camera || !root.isEnabled()) {
            shadow.setEnabled(false);
            return;
        }
        const position = root.getAbsolutePosition();
        const visible = Vector3.DistanceSquared(camera.globalPosition, position) < 32 * 32;
        shadow.setEnabled(visible);
        if (!visible) return;
        const groundY = (typeof floorY === "function" ? floorY(position) : floorY) ?? position.y;
        shadow.position.set(position.x, groundY + 0.018, position.z);
        const heading = root.getWorldMatrix().m;
        shadow.rotation.y = Math.atan2(heading[8], heading[10]);
        shadow.visibility = 1 / (1 + Math.max(0, position.y - groundY) * 0.5);
        if (floorY === null)
            shadow.scaling.set(Math.abs(root.scaling.x), 1, Math.abs(root.scaling.z));
    });
    root.onDisposeObservable.addOnce(() => {
        scene.onBeforeRenderObservable.remove(observer);
        shadow.dispose();
    });
    return shadow;
}
