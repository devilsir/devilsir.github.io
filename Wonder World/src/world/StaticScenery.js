import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { TILE_METERS, hashText, variantTint } from "./TextureForge.js";
import { appendContactShadow, appendShell, createBuffers, metricUVs } from "./ShellGeometry.js";

const CELL_DEPTH = 36;
const TINTED = new Set(["concrete", "metal", "wood"]);
const WATCH_SLICES = 7;
const FORBIDDEN = ["torchRig", "guideMarker", "mannequinVisual", "editorCustom", "editorHelper", "dynamicModel"];

const toArray = ({ x, y, z }) => [x, y, z];

export function shellKind(mesh) {
    const { metadata, name } = mesh;
    if (metadata?.roomWall || metadata?.corridorWall) return "wall";
    if (metadata?.roomCeiling || metadata?.corridorCeiling) return "ceiling";
    if (metadata?.guideFloor || /(^|-)floor(:|$)/.test(name)) return "floor";
    if (/(^|-)(ceiling|roof)$/.test(name)) return "ceiling";
    if (/^parking-ground$/.test(name)) return "floor";
    if (/(^facility-(outer|front)-wall|^side-hall-|-connector-side-|-wall-infill-)/.test(name)) return "wall";
    return null;
}

/**
 * Junta as peças paradas do cenário em poucos desenhos por trecho do mapa.
 *
 * As peças originais permanecem na cena: colisão, mira, puzzles e o modo construção
 * continuam falando com elas. Se uma delas se mover, sumir ou trocar de material, ela
 * sai do conjunto e volta a ser desenhada sozinha.
 */
export class StaticScenery {
    entries = [];
    batches = new Set();
    suspended = false;
    cursor = 0;
    absorbed = new WeakSet();

    constructor(scene, materials, isInteractive) {
        this.scene = scene;
        this.materials = materials;
        this.isInteractive = isInteractive;
        this.shadowMaterial = new StandardMaterial("scenery-contact-shadow", scene);
        this.shadowMaterial.disableLighting = true;
        this.shadowMaterial.diffuseColor = Color3.Black();
        this.shadowMaterial.emissiveColor = Color3.Black();
        this.shadowMaterial.specularColor = Color3.Black();
        this.shadowMaterial.alpha = 0.999;
        this.shadowMaterial.disableDepthWrite = true;
        this.shadowMaterial.zOffset = -2;
    }

    canJoin(mesh, root) {
        if (mesh.staticEntry || !(mesh instanceof Mesh) || mesh.getClassName() !== "Mesh" || !mesh.geometry
            || mesh.hasInstances || mesh.hasThinInstances || mesh.skeleton || mesh.morphTargetManager || mesh.actionManager
            || !mesh.isVisible || mesh.visibility < 1 || mesh.billboardMode || mesh.renderingGroupId || mesh.alwaysSelectAsActiveMesh
            || mesh.subMeshes.length !== 1 || this.isInteractive(mesh))
            return false;
        if (mesh.metadata && FORBIDDEN.some((flag) => mesh.metadata[flag])) return false;
        for (let node = mesh; node && node !== root; node = node.parent)
            if (!node.isEnabled(false) || node.metadata?.dynamicModel) return false;
        const { material } = mesh;
        const recipe = material?.metadata?.surface;
        return material instanceof PBRMaterial && Boolean(recipe) && recipe.kind !== "emissive" && recipe.kind !== "glass"
            && material.alpha === 1 && !material.emissiveTexture && !material.opacityTexture
            && (recipe.kind === "burned" || material.emissiveColor.r + material.emissiveColor.g + material.emissiveColor.b < 0.001)
            && (recipe.kind !== "solid" || material.albedoTexture === this.materials.surface("solid").albedo);
    }

    absorb(root) {
        if (!root || root.isDisposed() || this.absorbed.has(root)) return;
        this.absorbed.add(root);
        const inverse = root.computeWorldMatrix(true).clone().invert();
        const straight = inverse.isIdentity();
        const groups = new Map(), shells = [], props = [];
        for (const mesh of root.getChildMeshes(false)) {
            if (!this.canJoin(mesh, root)) continue;
            mesh.computeWorldMatrix(true);
            const kind = straight ? shellKind(mesh) : null;
            const parts = kind ? this.shellParts(mesh) : null;
            if (parts) shells.push({ mesh, kind, parts });
            else props.push(mesh);
        }
        const neighbours = shells.flatMap(({ parts }) => parts);
        const bucket = (x, z, material) => {
            const key = `${Math.floor(z / CELL_DEPTH)}/${x < -9 ? 0 : x > 9 ? 2 : 1}/${material.uniqueId}`;
            let group = groups.get(key);
            if (!group) groups.set(key, group = { key, material, buffers: createBuffers(), ranges: [] });
            return group;
        };
        for (const { mesh, kind, parts } of shells) {
            const entry = this.remember(mesh, root);
            const recipe = mesh.material.metadata.surface;
            const { material, tint } = this.sharedMaterial(mesh.material, kind === "floor");
            for (const part of parts) {
                const group = bucket((part.min[0] + part.max[0]) / 2, (part.min[2] + part.max[2]) / 2, material);
                const start = group.buffers.indices.length, firstColor = group.buffers.colors.length;
                appendShell(group.buffers, part, { kind, neighbours, painted: recipe.kind === "concrete", tile: TILE_METERS[recipe.kind] ?? 2 });
                this.tint(group.buffers.colors, firstColor, tint);
                group.ranges.push({ entry, start, count: group.buffers.indices.length - start });
            }
        }
        for (const mesh of props) {
            const entry = this.remember(mesh, root);
            const recipe = mesh.material.metadata.surface;
            const { material, tint } = this.sharedMaterial(mesh.material);
            const center = mesh.getBoundingInfo().boundingBox.centerWorld;
            const group = bucket(center.x, center.z, material);
            const start = group.buffers.indices.length;
            if (this.appendProp(group.buffers, mesh, inverse, straight, recipe, tint))
                group.ranges.push({ entry, start, count: group.buffers.indices.length - start });
        }
        for (const group of groups.values()) this.commit(root, group);
        this.addContactShadows(root, props);
    }

    // Peças de cor única e variantes da mesma superfície dividem o material do conjunto;
    // a diferença de cor vai para os vértices.
    sharedMaterial(material, floor = false) {
        const { kind, variant = 0 } = material.metadata.surface;
        if (kind === "solid") {
            const { r, g, b } = material.albedoColor;
            return { material: this.materials.painted(material.roughness, material.metallic), tint: [r, g, b] };
        }
        if (TINTED.has(kind)) return { material: this.materials.get(kind, 0), tint: variantTint(kind, variant) };
        return { material: floor ? this.materials.floorFor(material) : material, tint: [1, 1, 1] };
    }

    remember(mesh, root) {
        const matrix = mesh.getWorldMatrix().m;
        const entry = { mesh, root, material: mesh.material, matrix: Float32Array.from(matrix), ranges: [], joined: true };
        mesh.staticEntry = entry;
        mesh.staticJoined = true;
        this.entries.push(entry);
        return entry;
    }

    shellParts(mesh) {
        if (mesh.metadata?.shellParts)
            return mesh.metadata.shellParts.map(({ min, max }) => ({ min: toArray(min), max: toArray(max) }));
        const { m } = mesh.getWorldMatrix();
        const tilted = Math.abs(m[1]) + Math.abs(m[2]) + Math.abs(m[4]) + Math.abs(m[6]) + Math.abs(m[8]) + Math.abs(m[9]) > 0.0001;
        if (tilted || mesh.getTotalVertices() !== 24) return null;
        const { minimumWorld, maximumWorld } = mesh.getBoundingInfo().boundingBox;
        return [{ min: toArray(minimumWorld), max: toArray(maximumWorld) }];
    }

    tint(colors, from, [r, g, b]) {
        for (let index = from; index < colors.length; index += 4) {
            colors[index] *= r;
            colors[index + 1] *= g;
            colors[index + 2] *= b;
        }
    }

    appendProp(out, mesh, inverse, straight, recipe, [r, g, b]) {
        const positions = mesh.getVerticesData("position"), indices = mesh.getIndices();
        if (!positions || !indices?.length) return false;
        const data = new VertexData();
        data.positions = Float32Array.from(positions);
        data.normals = Float32Array.from(mesh.getVerticesData("normal") ?? new Float32Array(positions.length));
        const world = straight ? mesh.getWorldMatrix() : mesh.getWorldMatrix().multiply(inverse);
        const tile = (TILE_METERS[recipe.kind] ?? 1.8) * (mesh.metadata?.tileScale ?? 1);
        // A escala entra antes da textura, a rotação não: a estampa acompanha a peça.
        const scaling = new Vector3();
        world.decompose(scaling);
        const local = data.positions.slice();
        for (let index = 0; index < local.length; index += 3) {
            local[index] *= scaling.x;
            local[index + 1] *= scaling.y;
            local[index + 2] *= scaling.z;
        }
        const uvs = metricUVs(local, data.normals, tile, (hashText(mesh.name) % 997) / 997)
            ?? mesh.getVerticesData("uv") ?? new Float32Array(positions.length / 3 * 2);
        data.transform(world);
        const box = mesh.getBoundingInfo().boundingBox;
        const low = box.minimumWorld.y, tall = Math.max(0.2, box.maximumWorld.y - low);
        // Peças que encostam no chão escurecem perto dele.
        const grounded = low < 0.25 ? 0.66 : 1;
        const base = out.positions.length / 3;
        for (let index = 0; index < data.positions.length / 3; index++) {
            const height = Math.min(1, Math.max(0, (data.positions[index * 3 + 1] - low) / Math.min(tall, 1.4)));
            const light = grounded + (1 - grounded) * height;
            out.positions.push(data.positions[index * 3], data.positions[index * 3 + 1], data.positions[index * 3 + 2]);
            out.normals.push(data.normals[index * 3], data.normals[index * 3 + 1], data.normals[index * 3 + 2]);
            out.uvs.push(uvs[index * 2], uvs[index * 2 + 1]);
            out.colors.push(r * light, g * light, b * light, 1);
        }
        // Peça espelhada: a ordem dos triângulos precisa ser invertida.
        const flipped = world.determinant() < 0;
        for (let index = 0; index < indices.length; index += 3)
            out.indices.push(base + indices[index], base + indices[index + (flipped ? 2 : 1)], base + indices[index + (flipped ? 1 : 2)]);
        return true;
    }

    addContactShadows(root, props) {
        const cells = new Map();
        const groups = new Map();
        const alive = (mesh) => {
            for (let node = mesh; node && node !== root; node = node.parent) if (node.metadata?.dynamicModel) return true;
            return false;
        };
        for (const mesh of root.getChildMeshes(false)) {
            const { material } = mesh;
            if (alive(mesh) || !mesh.isEnabled(false) || !mesh.isVisible || mesh.visibility < 0.9 || !mesh.geometry || mesh.hasThinInstances
                || mesh.isAnInstance || !material || material.alpha < 1 || shellKind(mesh) || (mesh.metadata && FORBIDDEN.some((flag) => mesh.metadata[flag])))
                continue;
            const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
            if (min.y > 0.22 || min.y < -0.1 || max.y - min.y < 0.18) continue;
            let owner = mesh;
            while (owner.parent && owner.parent !== root) owner = owner.parent;
            const width = max.x - min.x, depth = max.z - min.z;
            if (width * depth > 30 || Math.max(width, depth) > 9) continue;
            let group = groups.get(owner);
            if (!group) groups.set(owner, group = { mesh, area: 0, minX: min.x, maxX: max.x, minZ: min.z, maxZ: max.z });
            if (width * depth > group.area) {
                group.mesh = mesh;
                group.area = width * depth;
            }
            group.minX = Math.min(group.minX, min.x); group.maxX = Math.max(group.maxX, max.x);
            group.minZ = Math.min(group.minZ, min.z); group.maxZ = Math.max(group.maxZ, max.z);
        }
        for (const { mesh, minX, maxX, minZ, maxZ } of groups.values()) {
            if ((maxX - minX) * (maxZ - minZ) > 40 || maxX - minX < 0.08 || maxZ - minZ < 0.08) continue;
            const key = Math.floor((minZ + maxZ) / 2 / CELL_DEPTH);
            let cell = cells.get(key);
            if (!cell) cells.set(key, cell = { key: `shadow/${key}`, material: this.shadowMaterial, buffers: createBuffers(), ranges: [], alpha: true });
            const start = cell.buffers.indices.length;
            appendContactShadow(cell.buffers, minX, maxX, minZ, maxZ, 0.058);
            const entry = { mesh, root, material: null, matrix: Float32Array.from(mesh.getWorldMatrix().m), ranges: [], joined: true, shadow: true };
            this.entries.push(entry);
            cell.ranges.push({ entry, start, count: cell.buffers.indices.length - start });
        }
        for (const cell of cells.values()) this.commit(root, cell);
    }

    commit(root, { key, material, buffers, ranges, alpha = false }) {
        if (!buffers.indices.length) return;
        const mesh = new Mesh(`scenery-${root.name}-${key}`, this.scene);
        const data = new VertexData();
        data.positions = new Float32Array(buffers.positions);
        data.normals = new Float32Array(buffers.normals);
        data.uvs = new Float32Array(buffers.uvs);
        data.colors = new Float32Array(buffers.colors);
        const indices = buffers.positions.length / 3 > 65535 ? new Uint32Array(buffers.indices) : new Uint16Array(buffers.indices);
        data.indices = indices;
        data.applyToMesh(mesh, false);
        mesh.parent = root;
        mesh.material = material;
        mesh.hasVertexAlpha = alpha;
        mesh.isPickable = false;
        mesh.checkCollisions = false;
        mesh.metadata = { constructionLocked: true, sceneryBatch: true };
        mesh.freezeWorldMatrix();
        mesh.doNotSyncBoundingInfo = true;
        const batch = { mesh, indices, dirty: false };
        this.batches.add(batch);
        mesh.onDisposeObservable.addOnce(() => this.batches.delete(batch));
        for (const { entry, start, count } of ranges) entry.ranges.push({ batch, start, count });
        if (this.suspended) mesh.setEnabled(false);
    }

    // Conjuntos que cruzam uma região, para os espelhos refletirem também a sala.
    near(center, radius) {
        return [...this.batches].map(({ mesh }) => mesh).filter((mesh) => {
            if (mesh.material === this.shadowMaterial) return false;
            const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
            const x = Math.max(min.x - center.x, center.x - max.x, 0), z = Math.max(min.z - center.z, center.z - max.z, 0);
            return x * x + z * z < radius * radius;
        });
    }

    // Tira uma peça do conjunto. Ela volta a ser desenhada como qualquer objeto.
    release(target) {
        const entry = target?.staticEntry ?? target;
        if (!entry?.joined) return;
        entry.joined = false;
        if (!entry.shadow) entry.mesh.staticJoined = false;
        for (const { batch, start, count } of entry.ranges) {
            batch.indices.fill(0, start, start + count);
            batch.dirty = true;
        }
    }

    changed(entry, force = false) {
        const { mesh, root, material, matrix } = entry;
        if (!mesh.isEnabled(false) || !mesh.isVisible || mesh.visibility < 1 || (material && mesh.material !== material))
            return true;
        for (let node = mesh.parent; node !== root; node = node.parent)
            if (!node || !node.isEnabled(false)) return true;
        // Na conferência completa o cálculo é forçado: o motor devolve a posição antiga se
        // ela já tiver sido lida no mesmo quadro.
        const { m } = mesh.computeWorldMatrix(force);
        for (let index = 0; index < 15; index++)
            if (Math.abs(m[index] - matrix[index]) > 0.0004) return true;
        return false;
    }

    // Confere um pedaço da lista por quadro; em sete quadros passou por tudo.
    update(all = false) {
        const { entries } = this;
        if (!entries.length) return;
        const amount = all ? entries.length : Math.ceil(entries.length / WATCH_SLICES);
        let gone = 0;
        for (let step = 0; step < amount; step++) {
            this.cursor = (this.cursor + 1) % entries.length;
            const entry = entries[this.cursor];
            if (!entry.joined) {
                gone++;
                continue;
            }
            if (entry.mesh.isDisposed() || entry.root.isEnabled() && this.changed(entry, all))
                this.release(entry);
        }
        if (gone > 40 || all && gone) {
            this.entries = entries.filter((entry) => entry.joined);
            this.cursor = 0;
        }
        for (const batch of this.batches) {
            if (!batch.dirty) continue;
            batch.dirty = false;
            batch.mesh.setIndices(batch.indices, null, true);
        }
    }

    // O modo construção edita as peças originais, então os conjuntos saem de cena.
    setSuspended(suspended) {
        if (this.suspended === suspended) return;
        this.suspended = suspended;
        for (const { mesh } of this.batches) mesh.setEnabled(!suspended);
        if (!suspended) this.update(true);
    }

    stats() {
        return { pecas: this.entries.filter((entry) => entry.joined && !entry.shadow).length, conjuntos: this.batches.size };
    }
}
