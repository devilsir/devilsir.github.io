import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { dressConnectedRooms } from "./InteriorDressing.js";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

const WALL_THICKNESS = 0.34;
const SLAB_THICKNESS = 0.24;

export function section(name, minX, maxX, minZ, maxZ, height, floorMaterial, options = {}) {
    return { name, minX, maxX, minZ, maxZ, height, floorMaterial, ...options };
}

export function buildConnectedLayout(scene, root, sections, wallMaterial, materials) {
    root.metadata = { ...root.metadata, environmentSections: sections };
    const batches = new Map();
    const box = (name, width, height, depth, x, y, z, material, metadata) => {
        const kind = metadata.roomWall ? "wall" : metadata.roomCeiling ? "ceiling" : "floor";
        const key = `${kind}:${material.uniqueId}:${Math.floor(z / 36)}`;
        if (!batches.has(key))
            batches.set(key, []);
        batches.get(key).push({
            name, material, metadata,
            min: [x - width / 2, y - height / 2, z - depth / 2],
            max: [x + width / 2, y + height / 2, z + depth / 2]
        });
    };
    for (const room of sections) {
        const { name, minX, maxX, minZ, maxZ, height } = room;
        const material = room.wallMaterial ?? wallMaterial;
        const width = maxX - minX;
        const depth = maxZ - minZ;
        const x = (minX + maxX) / 2;
        const z = (minZ + maxZ) / 2;
        const bottom = room.wallBase ?? 0;
        if (room.floor !== false)
            box(`${name}-floor`, width, SLAB_THICKNESS, depth, x, -SLAB_THICKNESS / 2, z, room.floorMaterial, { guideFloor: true });
        box(`${name}-ceiling`, width, SLAB_THICKNESS, depth, x, height + SLAB_THICKNESS / 2, z, material, { roomCeiling: true });

        // Shared edges become passages. A wall covers the rest of each edge and
        // closes the vertical gap where it meets a room with a lower ceiling.
        for (const [side, opposite, spanMin, spanMax, acrossX] of [
            ["minX", "maxX", "minZ", "maxZ", false],
            ["maxX", "minX", "minZ", "maxZ", false],
            ["minZ", "maxZ", "minX", "maxX", true],
            ["maxZ", "minZ", "minX", "maxX", true]
        ]) {
            if (room.openEdges?.includes(side))
                continue;
            const edge = room[side];
            const makeWall = (start, end, low, high, index) => {
                if (end - start <= 0.001 || high - low <= 0.001)
                    return;
                const midpoint = (start + end) / 2;
                box(`${name}-${side}-wall-${index}`,
                    acrossX ? end - start : WALL_THICKNESS, high - low, acrossX ? WALL_THICKNESS : end - start,
                    acrossX ? midpoint : edge, (high + low) / 2, acrossX ? edge : midpoint,
                    material, { roomWall: true, room: name });
            };
            const openings = sections
                .filter(other => other !== room && other[opposite] === edge)
                .map(other => ({ start: Math.max(room[spanMin], other[spanMin]), end: Math.min(room[spanMax], other[spanMax]), height: other.height }))
                .filter(opening => opening.end > opening.start)
                .sort((a, b) => a.start - b.start);
            let cursor = room[spanMin];
            openings.forEach((opening, index) => {
                makeWall(cursor, opening.start, bottom, height, index);
                makeWall(opening.start, opening.end, opening.height, height, `lintel-${index}`);
                makeWall(opening.start, opening.end, bottom, 0, `foundation-${index}`);
                cursor = opening.end;
            });
            makeWall(cursor, room[spanMax], bottom, height, openings.length);
        }
    }
    for (const [key, pieces] of batches) {
        joinAdjacentBoxes(pieces);
        const meshes = pieces.map(({ name, min, max, material, metadata }) => {
            const mesh = MeshBuilder.CreateBox(name, {
                width: max[0] - min[0], height: max[1] - min[1], depth: max[2] - min[2]
            }, scene);
            mesh.parent = root;
            mesh.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
            mesh.material = material;
            mesh.metadata = metadata;
            mesh.checkCollisions = true;
            return mesh;
        });
        mergeShellBatch(root, `${root.name}-${key}`, meshes);
    }
    if (materials) dressConnectedRooms(scene, root, sections, materials);
}

function joinAdjacentBoxes(pieces) {
    const equal = (a, b) => Math.abs(a - b) < 0.0001;
    for (let index = 0; index < pieces.length; index++) {
        const a = pieces[index];
        for (let other = index + 1; other < pieces.length; other++) {
            const b = pieces[other];
            const axis = [0, 1, 2].find(axis =>
                (equal(a.max[axis], b.min[axis]) || equal(b.max[axis], a.min[axis]))
                && [0, 1, 2].every(i => i === axis || (equal(a.min[i], b.min[i]) && equal(a.max[i], b.max[i]))));
            if (axis === undefined)
                continue;
            a.min[axis] = Math.min(a.min[axis], b.min[axis]);
            a.max[axis] = Math.max(a.max[axis], b.max[axis]);
            pieces.splice(other, 1);
            other = index;
        }
    }
}

export function mergeShellBatch(root, name, meshes) {
    const first = meshes[0];
    if (meshes.length === 1) {
        first.freezeWorldMatrix();
        return;
    }
    const { material, metadata, isPickable, receiveShadows } = first;
    const shellParts = meshes.map(mesh => {
        mesh.computeWorldMatrix(true);
        const box = mesh.getBoundingInfo().boundingBox;
        return { min: box.minimumWorld.clone(), max: box.maximumWorld.clone() };
    });
    const merged = Mesh.MergeMeshes(meshes, true);
    if (!merged)
        return;
    merged.name = name;
    merged.parent = root;
    merged.material = material;
    merged.metadata = { ...metadata, shellParts };
    merged.isPickable = isPickable;
    merged.receiveShadows = receiveShadows;
    merged.checkCollisions = true;
    merged.freezeWorldMatrix();
}
export function buildRamp(scene, root, name, width, startZ, startY, endZ, endY, material) {
    const thickness = 0.4;
    const slope = Math.atan2(endY - startY, endZ - startZ);
    const ramp = MeshBuilder.CreateBox(name, {
        width,
        height: thickness,
        depth: Math.hypot(endY - startY, endZ - startZ)
    }, scene);
    ramp.parent = root;
    ramp.rotation.x = -slope;
    ramp.position.set(0, (startY + endY) / 2 - Math.cos(slope) * thickness / 2,
        (startZ + endZ) / 2 + Math.sin(slope) * thickness / 2);
    ramp.material = material;
    ramp.checkCollisions = true;
    ramp.metadata = { guideFloor: true };
    return ramp;
}
