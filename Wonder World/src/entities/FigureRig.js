import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { Bone } from "@babylonjs/core/Bones/bone";
import { Skeleton } from "@babylonjs/core/Bones/skeleton";
import { BoundingInfo } from "@babylonjs/core/Culling/boundingInfo";
import { bendWeight } from "./SculptProfile.js";

const VISIBLE_LAYER = 0x0FFFFFFF;
const scratch = new Matrix(), inverseRoot = new Matrix();

/**
 * Transforma um personagem montado com dezenas de peças em um ou dois desenhos com
 * esqueleto. As peças originais continuam existindo como ossos: todo o código de pose,
 * mira e colisão segue mexendo nelas, e a placa de vídeo leva a malha junto.
 *
 * Peças com `metadata.soft` ({ lower, hinge, blend }) dobram de forma contínua entre
 * dois ossos, como um braço de pano. Uma peça que troca de material, fica translúcida ou
 * some deixa o conjunto e volta sozinha quando retoma o estado normal.
 */
export class FigureRig {
    parts = [];
    skins = [];

    constructor(root, materials, { reach = 1.7, exclude = () => false } = {}) {
        this.root = root;
        this.scene = root.getScene();
        this.materials = materials;
        root.metadata = { ...(root.metadata ?? {}), dynamicModel: true };
        root.computeWorldMatrix(true);
        inverseRoot.copyFrom(root.getWorldMatrix()).invert();
        const groups = new Map();
        for (const mesh of root.getChildMeshes(false)) {
            if (exclude(mesh) || !this.canJoin(mesh)) continue;
            mesh.computeWorldMatrix(true);
            const shared = this.sharedMaterial(mesh.material);
            if (!groups.has(shared.material)) groups.set(shared.material, []);
            groups.get(shared.material).push({ mesh, tint: shared.tint });
        }
        for (const [material, members] of groups) this.buildSkin(material, members, reach);
        this.observer = this.scene.onBeforeRenderObservable.add(() => this.update());
        root.onDisposeObservable.addOnce(() => this.dispose());
        this.update(true);
    }

    canJoin(mesh) {
        const { material } = mesh;
        const recipe = material?.metadata?.surface;
        return mesh.geometry && !mesh.isAnInstance && !mesh.hasInstances && !mesh.hasThinInstances && !mesh.skeleton
            && !mesh.metadata?.looseDetail && Boolean(recipe) && !["glass", "printed"].includes(recipe.kind)
            && material.alpha === 1 && !material.opacityTexture;
    }

    // Cores lisas dividem um material com a cor nos vértices; tecidos e brilhos ficam com o seu.
    sharedMaterial(material) {
        const { kind } = material.metadata.surface;
        if (kind === "solid" && material.albedoTexture === this.materials.surface("solid").albedo) {
            const { r, g, b } = material.albedoColor;
            return { material: this.materials.painted(material.roughness, material.metallic), tint: [r, g, b] };
        }
        return { material, tint: [1, 1, 1] };
    }

    buildSkin(material, members, reach) {
        const positions = [], normals = [], uvs = [], colors = [], indices = [], bones = [], weights = [];
        const nodes = [];
        const boneOf = (node, straight = false) => {
            let index = nodes.findIndex((bone) => bone.node === node);
            if (index < 0) {
                node.computeWorldMatrix(true);
                // O membro foi esculpido reto; a dobra que o nó já tiver não faz parte da pose inicial.
                const world = straight ? Matrix.Translation(node.position.x, node.position.y, node.position.z).multiply(node.parent.computeWorldMatrix(true)) : node.getWorldMatrix();
                const bind = world.multiply(inverseRoot);
                index = nodes.push({ node, inverseBind: bind.invert(), hidden: false }) - 1;
            }
            return index;
        };
        const min = new Vector3(Infinity, Infinity, Infinity), max = min.scale(-1);
        const point = new Vector3();
        for (const { mesh, tint } of members) {
            const local = mesh.getVerticesData("position"), facing = mesh.getVerticesData("normal"), faces = mesh.getIndices();
            const map = mesh.getVerticesData("uv"), shade = mesh.getVerticesData("color");
            const matrix = mesh.getWorldMatrix().multiply(inverseRoot);
            const normalMatrix = Matrix.Transpose(Matrix.Invert(matrix));
            const flipped = matrix.determinant() < 0;
            const own = boneOf(mesh), soft = mesh.metadata?.soft;
            const lower = soft ? boneOf(soft.lower, true) : own;
            const base = positions.length / 3;
            for (let index = 0; index < local.length; index += 3) {
                Vector3.TransformCoordinatesFromFloatsToRef(local[index], local[index + 1], local[index + 2], matrix, point);
                positions.push(point.x, point.y, point.z);
                min.minimizeInPlace(point);
                max.maximizeInPlace(point);
                Vector3.TransformNormalFromFloatsToRef(facing[index], facing[index + 1], facing[index + 2], normalMatrix, point);
                point.normalize();
                normals.push(point.x, point.y, point.z);
                const vertex = index / 3;
                uvs.push(map?.[vertex * 2] ?? 0, map?.[vertex * 2 + 1] ?? 0);
                colors.push((shade?.[vertex * 4] ?? 1) * tint[0], (shade?.[vertex * 4 + 1] ?? 1) * tint[1], (shade?.[vertex * 4 + 2] ?? 1) * tint[2], 1);
                const bend = soft ? bendWeight(local[index + 1], soft.hinge, soft.blend) : 0;
                bones.push(own, lower, 0, 0);
                weights.push(1 - bend, bend, 0, 0);
            }
            for (let index = 0; index < faces.length; index += 3)
                indices.push(base + faces[index], base + faces[index + (flipped ? 2 : 1)], base + faces[index + (flipped ? 1 : 2)]);
            this.parts.push({ mesh, material: mesh.material, joined: false });
        }
        const skin = new Mesh(`${this.root.name}-skin-${this.skins.length}`, this.scene);
        const data = new VertexData();
        Object.assign(data, { positions, normals, uvs, colors, indices, matricesIndices: bones, matricesWeights: weights });
        data.applyToMesh(skin, false);
        skin.parent = this.root;
        skin.material = material;
        skin.numBoneInfluencers = 2;
        skin.isPickable = false;
        skin.checkCollisions = false;
        skin.metadata = { constructionLocked: true, dynamicModel: true, figureSkin: true, mannequinVisual: true };
        // Braços erguidos e botes saem da pose inicial; a caixa de visão acompanha com folga.
        const center = min.add(max).scale(0.5), extent = max.subtract(min).scale(0.5 * reach);
        const radius = Math.max(extent.x, extent.y, extent.z);
        skin.setBoundingInfo(new BoundingInfo(center.subtractFromFloats(radius, radius, radius), center.add(new Vector3(radius, radius, radius))));
        skin.doNotSyncBoundingInfo = true;
        const skeleton = new Skeleton(`${skin.name}-bones`, `${skin.name}-bones`, this.scene);
        for (const [index] of nodes.entries()) new Bone(`bone-${index}`, skeleton, null, Matrix.Identity(), null, null, index);
        skeleton._computeTransformMatrices = (target) => this.fill(nodes, target);
        skin.skeleton = skeleton;
        this.skins.push({ mesh: skin, skeleton, nodes });
    }

    // matriz do osso = pose inicial desfeita × posição atual da peça × inverso da raiz
    fill(nodes, target) {
        inverseRoot.copyFrom(this.root.getWorldMatrix()).invert();
        let offset = 0;
        for (const bone of nodes) {
            if (bone.hidden) target.fill(0, offset, offset + 15);
            else {
                bone.inverseBind.multiplyToRef(bone.node.computeWorldMatrix(), scratch);
                scratch.multiplyToArray(inverseRoot, target, offset);
            }
            target[offset + 15] = 1;
            offset += 16;
        }
        Matrix.IdentityReadOnly.copyToArray(target, offset);
    }

    update(force = false) {
        if (!force && !this.root.isEnabled()) return;
        let changed = false;
        for (const part of this.parts) {
            const { mesh, material } = part;
            const joined = !mesh.isDisposed() && mesh.isEnabled() && mesh.isVisible && mesh.visibility > 0.995 && mesh.material === material;
            if (joined === part.joined && !force) continue;
            part.joined = joined;
            changed = true;
            // Fora da camada da câmera a peça não é desenhada, mas continua servindo de alvo.
            if (!mesh.isDisposed()) mesh.layerMask = joined ? 0 : VISIBLE_LAYER;
        }
        if (changed) {
            const gone = new Set(this.parts.filter((part) => !part.joined)
                .flatMap(({ mesh }) => mesh.metadata?.soft ? [mesh, mesh.metadata.soft.lower] : [mesh]));
            for (const { nodes } of this.skins) for (const bone of nodes) bone.hidden = gone.has(bone.node);
        }
        for (const { skeleton } of this.skins) skeleton._markAsDirty();
    }

    // Troca a aparência do conjunto inteiro; null devolve os materiais de origem.
    override(material) {
        for (const skin of this.skins) {
            skin.material ??= skin.mesh.material;
            skin.mesh.material = material ?? skin.material;
        }
    }

    getMeshes() {
        return this.skins.map(({ mesh }) => mesh);
    }

    dispose() {
        this.scene.onBeforeRenderObservable.remove(this.observer);
        for (const { mesh, skeleton } of this.skins) {
            skeleton.dispose();
            if (!mesh.isDisposed()) mesh.dispose();
        }
        this.skins.length = 0;
    }
}
