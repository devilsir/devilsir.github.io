import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { FresnelParameters } from "@babylonjs/core/Materials/fresnelParameters";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Engine } from "@babylonjs/core/Engines/engine";
import "@babylonjs/core/Meshes/thinInstanceMesh";
import { hashText } from "./TextureForge.js";
import { shellKind } from "./StaticScenery.js";

// Luzes de teto dos capítulos. As que já têm luminária modelada ficam de fora.
const CEILING_LIGHT = /^(facility-light-(?!exterior|auditorium)|room-light-|chapter2-light-|chapter3-light-|(chapter5-entrance|proof-room|employee-archives|memory-lab|archive-core|body-return|mannequin-return|jesse-return|burning-records|final-security)-light-)/;
const HAS_FIXTURE = /^chapter2-light-/;

function unlitWhite(name, scene) {
    const material = new StandardMaterial(name, scene);
    material.disableLighting = true;
    material.specularColor = Color3.Black();
    material.diffuseColor = Color3.White();
    material.emissiveColor = Color3.White();
    return material;
}

/**
 * Dá corpo às luzes de teto: haste, cúpula, lâmpada e o facho visível na poeira. O
 * metal entra no conjunto do cenário; lâmpadas e fachos são um desenho cada por setor.
 */
export class LampDressing {
    rigs = [];
    dressed = new WeakSet();

    constructor(scene, materials) {
        this.scene = scene;
        this.materials = materials;
    }

    // Salas que nunca receberam luz ganham lâmpadas fracas. `register` entrega cada uma ao
    // capítulo, para que os apagões do roteiro também as derrubem.
    fill(root, register) {
        const sections = root?.metadata?.environmentSections;
        if (!sections || this.dressed.has(root)) return;
        const fixed = this.scene.lights.filter((light) => light.getClassName() === "PointLight" && light.isDescendantOf(root)
            && !/status|alarm|emergency|beacon|ember|projector|searchlight|blackout/.test(light.name)).map((light) => light.getAbsolutePosition());
        for (const room of sections) {
            const width = room.maxX - room.minX, depth = room.maxZ - room.minZ;
            if (room.floor === false || width * depth < 46 || /bridge|elevator|chase/.test(room.name)) continue;
            const rows = Math.max(1, Math.round(depth / 16)), columns = width > 30 ? 2 : 1;
            for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
                const position = new Vector3(room.minX + width * (column + 0.5) / columns, Math.min(room.height - 0.85, 5.1), room.minZ + depth * (row + 0.5) / rows);
                if (fixed.some((other) => Math.hypot(other.x - position.x, other.z - position.z) < 8.5)) continue;
                const light = new PointLight(`room-light-${room.name}-${row}-${column}`, position, this.scene);
                light.parent = root;
                const cold = hashText(room.name) % 3 === 0;
                light.diffuse = cold ? new Color3(0.62, 0.76, 0.80) : new Color3(0.86, 0.74, 0.52);
                const vast = width * depth > 700;
                light.intensity = vast ? 3.4 : 1.55;
                light.range = vast ? 26 : Math.max(13, Math.min(20, Math.max(width, depth) * 0.8));
                fixed.push(position);
                register?.(light);
            }
        }
    }

    dress(root) {
        if (!root || root.isDisposed() || this.dressed.has(root)) return;
        this.dressed.add(root);
        const lights = this.scene.lights.filter((light) => CEILING_LIGHT.test(light.name) && light.isDescendantOf(root));
        if (!lights.length) return;
        const steel = this.materials.solid("lamp-stamped-steel", new Color3(0.17, 0.21, 0.19), 0.6, 0.32);
        const inner = this.materials.solid("lamp-inner-enamel", new Color3(0.52, 0.50, 0.43), 0.55);
        const lamps = [];
        for (const light of lights) {
            const position = light.getAbsolutePosition().clone();
            const hit = this.scene.pickWithRay(new Ray(position, Vector3.Up(), 9), (mesh) => mesh.checkCollisions && shellKind(mesh) === "ceiling");
            const ceiling = hit?.hit ? hit.pickedPoint.y : position.y + 0.6;
            const below = this.scene.pickWithRay(new Ray(position, Vector3.Down(), 14), (mesh) => mesh.checkCollisions && shellKind(mesh) === "floor");
            const floor = below?.hit ? below.pickedPoint.y : 0;
            const drop = Math.max(0.12, ceiling - position.y);
            const seed = hashText(light.name);
            if (!HAS_FIXTURE.test(light.name)) this.buildShade(root, light, position, ceiling, drop, steel, inner, seed);
            lamps.push({ light, position, reach: Math.max(1.5, position.y - floor), fixture: HAS_FIXTURE.test(light.name), level: -1 });
        }
        const count = lamps.length;
        const bulbs = this.instanced(root, "ceiling-bulbs", MeshBuilder.CreateSphere("ceiling-bulbs", { diameterX: 0.2, diameterY: 0.25, diameterZ: 0.2, segments: 8 }, this.scene), this.bulbMaterial ??= unlitWhite("ceiling-bulb-material", this.scene), count);
        const beams = this.instanced(root, "ceiling-beams", MeshBuilder.CreateCylinder("ceiling-beams", { diameterTop: 0.09, diameterBottom: 1, height: 1, tessellation: 18, cap: 0, sideOrientation: 2 }, this.scene), this.beamMaterial ??= this.createBeamMaterial(), count);
        beams.mesh.alphaIndex = 30;
        lamps.forEach(({ position, reach, fixture }, index) => {
            const at = index * 16;
            const height = reach * 0.86, spread = Math.min(6.4, reach * 1.15);
            const set = (target, sx, sy, sz, x, y, z) => {
                target[at] = sx; target[at + 5] = sy; target[at + 10] = sz; target[at + 15] = 1;
                target[at + 12] = x; target[at + 13] = y; target[at + 14] = z;
            };
            const shown = fixture ? 0 : 1;
            set(bulbs.matrices, shown, shown, shown, position.x, position.y + 0.02, position.z);
            set(beams.matrices, spread, height, fixture ? spread * 0.72 : spread, position.x, position.y - height / 2 - 0.04, position.z);
        });
        for (const { mesh, matrices } of [bulbs, beams]) {
            mesh.thinInstanceBufferUpdated("matrix");
            mesh.thinInstanceRefreshBoundingInfo(true);
        }
        this.rigs.push({ root, lamps, bulbs, beams });
    }

    buildShade(root, light, position, ceiling, drop, steel, inner, seed) {
        const group = new TransformNode(`${light.name}-shade`, this.scene);
        group.parent = root;
        group.position.copyFrom(position);
        // Um prumo levemente torto denuncia o abandono sem parecer erro.
        group.rotation.set(((seed & 7) - 3.5) * 0.012, seed % 6, ((seed >> 3 & 7) - 3.5) * 0.012);
        const add = (mesh, material, y) => {
            mesh.parent = group;
            mesh.position.y = y;
            mesh.material = material;
            mesh.isPickable = false;
            return mesh;
        };
        const cylinder = (name, bottom, top, height, sides = 16) =>
            MeshBuilder.CreateCylinder(name, { diameterBottom: bottom, diameterTop: top, height, tessellation: sides }, this.scene);
        add(cylinder("lamp-canopy", 0.24, 0.18, 0.07), steel, drop - 0.035);
        add(cylinder("lamp-stem", 0.035, 0.035, Math.max(0.05, drop - 0.26), 8), steel, 0.22 + (drop - 0.26) / 2);
        add(cylinder("lamp-neck", 0.17, 0.11, 0.15), steel, 0.235);
        add(cylinder("lamp-shade", 0.74, 0.17, 0.17, 20), steel, 0.115);
        add(cylinder("lamp-rim", 0.77, 0.75, 0.028, 20), steel, 0.028);
        add(cylinder("lamp-lining", 0.70, 0.70, 0.01, 20), inner, 0.012);
    }

    instanced(root, name, mesh, material, count) {
        mesh.name = `${root.name}-${name}`;
        mesh.parent = root;
        mesh.material = material;
        mesh.isPickable = false;
        mesh.checkCollisions = false;
        mesh.metadata = { constructionLocked: true, dynamicModel: true };
        const matrices = new Float32Array(count * 16), colors = new Float32Array(count * 4);
        mesh.thinInstanceSetBuffer("matrix", matrices, 16, false);
        mesh.thinInstanceSetBuffer("color", colors, 4, false);
        return { mesh, matrices, colors };
    }

    createBeamMaterial() {
        const texture = new DynamicTexture("ceiling-beam-texture", { width: 8, height: 128 }, this.scene, true);
        const context = texture.getContext();
        const gradient = context.createLinearGradient(0, 0, 0, 128);
        gradient.addColorStop(0, "rgba(255,255,255,.95)");
        gradient.addColorStop(0.18, "rgba(255,255,255,.44)");
        gradient.addColorStop(0.6, "rgba(255,255,255,.12)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        context.clearRect(0, 0, 8, 128);
        context.fillStyle = gradient;
        context.fillRect(0, 0, 8, 128);
        texture.hasAlpha = true;
        texture.update();
        const material = unlitWhite("ceiling-beam-material", this.scene);
        material.opacityTexture = texture;
        material.alphaMode = Engine.ALPHA_ADD;
        material.alpha = 0.075;
        // As bordas do cone somem de lado; sem isto o facho parecia um triângulo recortado.
        const edge = new FresnelParameters();
        edge.leftColor = Color3.Black();
        edge.rightColor = Color3.White();
        edge.power = 2.4;
        edge.bias = 0.02;
        material.emissiveFresnelParameters = edge;
        material.disableDepthWrite = true;
        material.backFaceCulling = false;
        return material;
    }

    // Lâmpada e facho acompanham a luz: se ela pisca ou apaga, eles também.
    update() {
        for (const rig of this.rigs) {
            if (rig.root.isDisposed()) {
                this.rigs = this.rigs.filter((other) => other !== rig);
                return;
            }
            if (!rig.root.isEnabled()) continue;
            let changed = false;
            rig.lamps.forEach((lamp, index) => {
                const { light } = lamp;
                const level = light.isDisposed() || !light.isEnabled() ? 0 : Math.min(1, light.intensity * 1.9);
                if (Math.abs(level - lamp.level) < 0.012) return;
                lamp.level = level;
                changed = true;
                const { r, g, b } = light.diffuse;
                const at = index * 4;
                const glow = 0.035 + level * 1.25;
                rig.bulbs.colors[at] = r * glow; rig.bulbs.colors[at + 1] = g * glow; rig.bulbs.colors[at + 2] = b * glow; rig.bulbs.colors[at + 3] = 1;
                rig.beams.colors[at] = r * level; rig.beams.colors[at + 1] = g * level; rig.beams.colors[at + 2] = b * level; rig.beams.colors[at + 3] = 1;
            });
            if (!changed) continue;
            rig.bulbs.mesh.thinInstanceBufferUpdated("color");
            rig.beams.mesh.thinInstanceBufferUpdated("color");
        }
    }
}
