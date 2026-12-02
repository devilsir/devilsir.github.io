import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

// Rings are ordered from bottom to top. Each ring has independent radii and an
// optional offset so a silhouette can lean, buckle, or widen at the shoulders.
export function sculpt(name, scene, rings, sides = 10, front = -1) {
    const positions = [], indices = [], normals = [], uvs = [], colors = [];
    const pitch = 2 * Math.PI / sides;
    const bottom = rings[0][0];
    const height = rings[rings.length - 1][0] - bottom;
    const stride = sides + 1;
    for (const [row, [y, radiusX, radiusZ, x = 0, z = 0]] of rings.entries()) {
        const t = (y - bottom) / height;
        const hem = 0.58 + 0.42 * Math.min(1, t * 3.4);
        for (let side = 0; side <= sides; side += 1) {
            const angle = (side % sides) * pitch - Math.PI;
            const facing = Math.cos(angle);
            positions.push(x + Math.sin(angle) * radiusX * front, y, z + facing * radiusZ * front);
            uvs.push(side / sides, t);
            const shade = hem * (0.8 + 0.2 * (0.5 + facing * 0.5));
            colors.push(shade, shade, shade, 1);
            if (row && side < sides) {
                const a = (row - 1) * stride + side;
                const b = a + stride;
                indices.push(a, b, a + 1, a + 1, b, b + 1);
            }
        }
    }
    VertexData.ComputeNormals(positions, indices, normals);
    for (let row = 0; row < rings.length; row += 1) {
        const start = row * stride * 3;
        const end = start + sides * 3;
        const seam = new Vector3(normals[start] + normals[end], normals[start + 1] + normals[end + 1],
            normals[start + 2] + normals[end + 2]).normalize();
        seam.toArray(normals, start);
        seam.toArray(normals, end);
    }
    const mesh = new Mesh(name, scene);
    Object.assign(new VertexData(), { positions, indices, normals, uvs, colors }).applyToMesh(mesh);
    return mesh;
}

export function taperedLimb(name, scene, length, radius, sides = 8) {
    return sculpt(name, scene, [
        [-length * 0.5, 0, 0], [-length * 0.43, radius * 0.55, radius * 0.52, radius * 0.25],
        [-length * 0.16, radius * 0.73, radius * 0.7], [length * 0.26, radius, radius * 0.86, -radius * 0.14],
        [length * 0.44, radius * 0.72, radius * 0.67], [length * 0.5, 0, 0]
    ], sides);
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
