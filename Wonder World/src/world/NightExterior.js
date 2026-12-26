import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Matrix, Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { RawTexture } from "@babylonjs/core/Materials/Textures/rawTexture";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { FresnelParameters } from "@babylonjs/core/Materials/fresnelParameters";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { Engine } from "@babylonjs/core/Engines/engine";
import "@babylonjs/core/Meshes/thinInstanceMesh";
import { TextureForge, random } from "./TextureForge.js";

const RIPPLES = 34;
export const MOONLIGHT = 2.3;
const mix = (a, b, t) => a + (b - a) * t;
const step = (from, to, value) => {
    const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return t * t * (3 - 2 * t);
};

function backdrop(mesh, parent) {
    mesh.parent = parent;
    mesh.isPickable = false;
    mesh.checkCollisions = false;
    mesh.applyFog = false;
    mesh.alwaysSelectAsActiveMesh = true;
    mesh.metadata = { constructionLocked: true, backdrop: true, dynamicModel: true };
    return mesh;
}

function unlit(name, scene) {
    const material = new StandardMaterial(name, scene);
    material.disableLighting = true;
    material.diffuseColor = Color3.Black();
    material.specularColor = Color3.Black();
    material.emissiveColor = Color3.White();
    material.backFaceCulling = false;
    return material;
}

/** Céu, horizonte, chuva e postes do estacionamento. Tudo some junto com o setor. */
export class NightExterior {
    time = 0;
    flash = 0;

    constructor(scene, materials, parent, storm) {
        this.scene = scene;
        this.materials = materials;
        this.storm = storm;
        this.root = new TransformNode("night-exterior", scene);
        this.root.parent = parent;
        this.root.metadata = { constructionLocked: true, dynamicModel: true };
        this.createSky();
        this.createSkyline();
        this.createFerrisWheel();
        this.createRain();
        this.createRipples();
        this.lamps = [
            this.createLamp(-12, -4, 0.35, "falhando"), this.createLamp(35, 13, Math.PI, "aceso"),
            this.createLamp(-37, 9, -0.5, "apagado"), this.createLamp(9, 27.4, Math.PI * 0.9, "apagado")
        ];
        this.observer = scene.onBeforeRenderObservable.add(() => this.update(scene.metadata?.wonderWorldFrameSeconds ?? 0));
        this.root.onDisposeObservable.addOnce(() => scene.onBeforeRenderObservable.remove(this.observer));
    }

    createSky() {
        const width = 512, height = 256;
        const forge = new TextureForge(512);
        const cloud = forge.field(5, 9, 6, 41), veil = forge.field(3, 5, 5, 77);
        const data = new Uint8Array(width * height * 4);
        const moonX = 0.71, moonY = 0.70;
        const grain = random(9);
        for (let y = 0; y < height; y++) {
            const v = y / height;
            // v = 0,5 é a linha do horizonte.
            const altitude = Math.max(0, (v - 0.5) * 2);
            for (let x = 0; x < width; x++) {
                const u = x / width, field = y * 2 * 512 + x;
                const mass = step(0.40, 0.80, cloud[field] * 0.74 + veil[field] * 0.36);
                const near = Math.hypot(Math.min(Math.abs(u - moonX), 1 - Math.abs(u - moonX)) * 2 * Math.cos(altitude * 1.2), v - moonY);
                const halo = Math.exp(-near * 9.5) * 0.85 + Math.exp(-near * 30) * 1.1;
                const disc = step(0.0215, 0.0175, near);
                const town = Math.exp(-altitude * 6.2) * (0.55 + 0.45 * Math.cos((u - 0.22) * Math.PI * 2));
                const edge = Math.max(0, 1 - Math.abs(cloud[field] - 0.56) * 6) * halo;
                const thin = 1 - mass * 0.86;
                const noise = (grain() - 0.5) * 1.6;
                const at = (y * width + x) * 4;
                data[at] = mix(13, 38, mass) + town * 58 + halo * 44 * thin + edge * 40 + disc * 185 * thin + noise;
                data[at + 1] = mix(18, 45, mass) + town * 41 + halo * 52 * thin + edge * 44 + disc * 190 * thin + noise;
                data[at + 2] = mix(36, 62, mass) + town * 27 + halo * 66 * thin + edge * 52 + disc * 180 * thin + noise;
                data[at + 3] = 255;
            }
        }
        const texture = RawTexture.CreateRGBATexture(data, width, height, this.scene, false, false, 2);
        texture.name = "night-sky";
        texture.wrapU = 1;
        texture.wrapV = 0;
        this.skyMaterial = unlit("night-sky-material", this.scene);
        // Neste material a textura soma com a cor, então a cor fica preta.
        this.skyMaterial.emissiveColor = Color3.Black();
        this.skyMaterial.emissiveTexture = texture;
        this.skyMaterial.disableDepthWrite = true;
        this.sky = backdrop(MeshBuilder.CreateSphere("night-sky", { diameter: 420, segments: 20, sideOrientation: 1 }, this.scene), this.root);
        this.sky.material = this.skyMaterial;
        // Gira o céu até a lua ficar atrás da roda-gigante, vista da entrada do estacionamento.
        const points = this.sky.getVerticesData("position"), map = this.sky.getVerticesData("uv");
        let closest = Infinity, bearing = 0;
        for (let index = 0; index < map.length / 2; index++) {
            const gap = Math.hypot(map[index * 2] - moonX, map[index * 2 + 1] - moonY);
            if (gap < closest) {
                closest = gap;
                bearing = Math.atan2(points[index * 3], points[index * 3 + 2]);
            }
        }
        this.sky.rotation.y = Math.atan2(40, 112) - bearing;
    }

    canvas(name, width, height, paint) {
        const texture = new DynamicTexture(name, { width, height }, this.scene, true);
        const context = texture.getContext();
        context.clearRect(0, 0, width, height);
        paint(context, width, height);
        texture.hasAlpha = true;
        texture.update();
        return texture;
    }

    silhouette(name, texture, color) {
        const material = unlit(name, this.scene);
        material.opacityTexture = texture;
        material.emissiveColor = color;
        material.disableDepthWrite = true;
        return material;
    }

    createSkyline() {
        const next = random(1964);
        const texture = this.canvas("park-skyline-texture", 2048, 512, (c, w, h) => {
            const ground = h - 34;
            c.fillStyle = c.strokeStyle = "#fff";
            // Mata ao redor do terreno.
            for (let x = -20; x < w + 20; x += 5) {
                const tall = 30 + 26 * Math.abs(Math.sin(x * 0.0061)) + 16 * Math.abs(Math.sin(x * 0.023)) + next() * 17;
                c.beginPath();
                c.moveTo(x - 9, h);
                c.lineTo(x + next() * 4 - 2, h - 34 - tall);
                c.lineTo(x + 10, h);
                c.fill();
            }
            c.fillRect(0, ground, w, 40);
            // Montanha-russa de madeira com um trecho desabado.
            const track = (x) => 96 + 72 * Math.sin((x - 1180) * 0.0125) + 44 * Math.sin((x - 1180) * 0.027 + 1);
            for (let x = 1180; x < 1690; x += 15) {
                if (x > 1440 && x < 1492) continue;
                const top = ground - Math.max(24, track(x));
                c.lineWidth = 1.7;
                c.beginPath(); c.moveTo(x, top); c.lineTo(x, ground); c.stroke();
                c.lineWidth = 0.9;
                for (let y = top + 12; y < ground - 6; y += 24) {
                    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 15, y + 22); c.moveTo(x + 15, y); c.lineTo(x, y + 22); c.stroke();
                }
                c.lineWidth = 3.4;
                c.beginPath(); c.moveTo(x, top); c.lineTo(x + 15, ground - Math.max(24, track(x + 15))); c.stroke();
            }
            // Circo, torre do castelo e caixa d'água.
            c.beginPath();
            c.moveTo(300, ground); c.lineTo(300, ground - 38); c.quadraticCurveTo(356, ground - 58, 380, ground - 128);
            c.quadraticCurveTo(404, ground - 58, 460, ground - 38); c.lineTo(460, ground); c.fill();
            c.fillRect(378.5, ground - 156, 3, 32);
            c.beginPath(); c.moveTo(381, ground - 156); c.lineTo(402, ground - 149); c.lineTo(381, ground - 142); c.fill();
            for (const [x, width, tall] of [[1836, 26, 118], [1868, 40, 90], [1916, 22, 134]]) {
                c.fillRect(x, ground - tall, width, tall);
                c.beginPath(); c.moveTo(x - 5, ground - tall); c.lineTo(x + width / 2, ground - tall - 46); c.lineTo(x + width + 5, ground - tall); c.fill();
            }
            c.beginPath(); c.ellipse(120, ground - 124, 32, 23, 0, 0, Math.PI * 2); c.fill();
            c.lineWidth = 3;
            for (const x of [-22, -7, 7, 22]) { c.beginPath(); c.moveTo(120 + x * 0.8, ground - 106); c.lineTo(120 + x * 1.3, ground); c.stroke(); }
            // Linha de transmissão.
            c.lineWidth = 2;
            const towers = [560, 700, 840, 980, 1120];
            for (const x of towers) {
                c.beginPath(); c.moveTo(x - 9, ground); c.lineTo(x, ground - 112); c.lineTo(x + 9, ground);
                c.moveTo(x - 19, ground - 90); c.lineTo(x + 19, ground - 90); c.moveTo(x - 13, ground - 101); c.lineTo(x + 13, ground - 101); c.stroke();
            }
            c.lineWidth = 0.9;
            for (let index = 0; index < towers.length - 1; index++) for (const side of [-19, 19]) {
                c.beginPath(); c.moveTo(towers[index] + side, ground - 90);
                c.quadraticCurveTo((towers[index] + towers[index + 1]) / 2 + side, ground - 66, towers[index + 1] + side, ground - 90); c.stroke();
            }
        });
        texture.wrapU = 1;
        texture.wrapV = 0;
        this.skylineMaterial = this.silhouette("park-skyline-material", texture, new Color3(0.0062, 0.0078, 0.0125));
        this.skyline = backdrop(MeshBuilder.CreateCylinder("park-skyline", { diameter: 330, height: 82, tessellation: 40, cap: 0, sideOrientation: 1 }, this.scene), this.root);
        this.skyline.position.set(0, 34, 10);
        this.skyline.material = this.skylineMaterial;
        this.skyline.alphaIndex = 1;
    }

    createFerrisWheel() {
        const wheel = this.canvas("ferris-wheel-texture", 512, 512, (c, w) => {
            const m = w / 2;
            c.strokeStyle = c.fillStyle = "#fff";
            for (const [r, line] of [[236, 4.5], [214, 2.6], [120, 2], [22, 7]]) { c.lineWidth = line; c.beginPath(); c.arc(m, m, r, 0, Math.PI * 2); c.stroke(); }
            for (let i = 0; i < 16; i++) {
                const a = i * Math.PI / 8, b = a + Math.PI / 16;
                c.lineWidth = 1.8;
                c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.cos(a) * 236, m + Math.sin(a) * 236); c.stroke();
                c.lineWidth = 1.1;
                c.beginPath(); c.moveTo(m + Math.cos(a) * 214, m + Math.sin(a) * 214); c.lineTo(m + Math.cos(b) * 236, m + Math.sin(b) * 236);
                c.lineTo(m + Math.cos(a + Math.PI / 8) * 214, m + Math.sin(a + Math.PI / 8) * 214); c.stroke();
            }
        });
        const legs = this.canvas("ferris-legs-texture", 256, 256, (c) => {
            c.strokeStyle = "#fff";
            c.lineWidth = 6;
            c.beginPath(); c.moveTo(128, 26); c.lineTo(52, 256); c.moveTo(128, 26); c.lineTo(204, 256); c.stroke();
            c.lineWidth = 2.6;
            for (const y of [90, 150, 210]) { const s = (y - 26) * 0.33; c.beginPath(); c.moveTo(128 - s, y); c.lineTo(128 + s, y); c.stroke(); }
        });
        const color = new Color3(0.0088, 0.0108, 0.0165);
        const center = new Vector3(58, 47, 118);
        const legsPlane = backdrop(MeshBuilder.CreatePlane("ferris-legs", { width: 46, height: 52 }, this.scene), this.root);
        legsPlane.position.set(center.x, center.y - 21, center.z + 1);
        legsPlane.material = this.silhouette("ferris-legs-material", legs, color);
        legsPlane.alphaIndex = 2;
        this.wheel = backdrop(MeshBuilder.CreatePlane("ferris-wheel", { size: 74 }, this.scene), this.root);
        this.wheel.position.copyFrom(center);
        this.wheelMaterial = this.silhouette("ferris-wheel-material", wheel, color.clone());
        this.wheel.material = this.wheelMaterial;
        this.wheel.alphaIndex = 3;
        // As cabines ficam na vertical enquanto a roda gira.
        this.cabins = backdrop(MeshBuilder.CreateBox("ferris-cabins", { width: 3.5, height: 4.2, depth: 1.4 }, this.scene), this.root);
        this.cabins.material = unlit("ferris-cabins-material", this.scene);
        this.cabins.material.emissiveColor = color;
        this.cabinMatrices = new Float32Array(16 * 16);
        this.placeCabins(0);
        this.cabins.thinInstanceSetBuffer("matrix", this.cabinMatrices, 16, false);
        // Uma única cabine continua com a luz acesa.
        this.cabinLight = backdrop(MeshBuilder.CreatePlane("ferris-lit-cabin", { width: 1.5, height: 1.1 }, this.scene), this.root);
        this.cabinLight.material = unlit("ferris-lit-cabin-material", this.scene);
        this.cabinLight.material.emissiveColor = new Color3(1, 0.62, 0.24);
    }

    placeCabins(angle) {
        const { x, y, z } = this.wheel?.position ?? new Vector3(58, 47, 118);
        for (let index = 0; index < 16; index++) {
            const a = angle + index * Math.PI / 8;
            const at = index * 16;
            this.cabinMatrices.fill(0, at, at + 16);
            this.cabinMatrices[at] = this.cabinMatrices[at + 5] = this.cabinMatrices[at + 10] = this.cabinMatrices[at + 15] = 1;
            this.cabinMatrices[at + 12] = x + Math.cos(a) * 34;
            this.cabinMatrices[at + 13] = y + Math.sin(a) * 34 - 2.4;
            this.cabinMatrices[at + 14] = z - 0.4;
        }
    }

    createRain() {
        const next = random(77);
        const texture = this.canvas("rain-veil-texture", 256, 512, (c, w, h) => {
            for (let index = 0; index < 88; index++) {
                const x = next() * w, y = next() * h, length = 30 + next() * 90, light = 0.16 + next() * 0.5;
                for (const shift of [0, -h]) {
                    const gradient = c.createLinearGradient(0, y + shift, 0, y + shift + length);
                    gradient.addColorStop(0, "rgba(200,216,235,0)");
                    gradient.addColorStop(0.75, `rgba(205,220,238,${light})`);
                    gradient.addColorStop(1, "rgba(220,232,245,0)");
                    c.fillStyle = gradient;
                    c.fillRect(x, y + shift, 0.9 + next() * 0.7, length);
                }
            }
        });
        this.rain = new TransformNode("rain-veil", this.scene);
        this.rain.parent = this.root;
        this.veils = [[3.1, 3, 1.5, 0.34], [6.4, 6, 1.15, 0.30], [13, 11, 0.8, 0.26]].map(([radius, repeat, tall, alpha], index) => {
            const map = index ? texture.clone() : texture;
            map.uScale = repeat;
            map.vScale = 1.2 / tall;
            const material = unlit(`rain-veil-material-${index}`, this.scene);
            material.emissiveColor = new Color3(0.62, 0.70, 0.82);
            material.opacityTexture = map;
            material.alpha = alpha;
            material.alphaMode = Engine.ALPHA_ADD;
            material.disableDepthWrite = true;
            const veil = backdrop(MeshBuilder.CreateCylinder(`rain-veil-${index}`, { diameter: radius * 2, height: 15, tessellation: 18, cap: 0, sideOrientation: 1 }, this.scene), this.rain);
            veil.material = material;
            veil.rotation.set(0.05 + index * 0.02, index * 1.7, -0.07);
            veil.alphaIndex = 20 - index;
            return { map, material, alpha, speed: 2.5 - index * 0.35 };
        });
    }

    createRipples() {
        const texture = this.canvas("rain-ripple-texture", 64, 64, (c) => {
            c.strokeStyle = "rgba(210,225,240,.9)";
            c.lineWidth = 2.4;
            c.beginPath(); c.arc(32, 32, 26, 0, Math.PI * 2); c.stroke();
            c.strokeStyle = "rgba(210,225,240,.35)";
            c.beginPath(); c.arc(32, 32, 16, 0, Math.PI * 2); c.stroke();
        });
        const material = unlit("rain-ripple-material", this.scene);
        material.emissiveColor = new Color3(0.66, 0.74, 0.85);
        material.opacityTexture = texture;
        material.alphaMode = Engine.ALPHA_ADD;
        material.alpha = 0.16;
        material.disableDepthWrite = true;
        this.ripples = backdrop(MeshBuilder.CreateGround("rain-ripples", { width: 0.3, height: 0.3 }, this.scene), this.root);
        this.ripples.material = material;
        this.rippleState = Array.from({ length: RIPPLES }, () => ({ x: 0, z: 0, life: Math.random() * 0.5, size: 1 }));
        this.rippleMatrices = new Float32Array(RIPPLES * 16);
        this.ripples.thinInstanceSetBuffer("matrix", this.rippleMatrices, 16, false);
    }

    createLamp(x, z, turn, state) {
        const root = new TransformNode(`lot-lamp-${x}`, this.scene);
        root.parent = this.root.parent;
        root.position.set(x, 0, z);
        root.rotation.y = turn;
        const steel = this.materials.solid("lot-lamp-steel", new Color3(0.13, 0.145, 0.14), 0.62, 0.35);
        const concrete = this.materials.solid("lot-lamp-footing", new Color3(0.30, 0.29, 0.27), 0.95);
        const part = (mesh, material, px, py, pz, pitch = 0) => {
            mesh.parent = root;
            mesh.material = material;
            mesh.position.set(px, py, pz);
            mesh.rotation.x = pitch;
            mesh.isPickable = false;
            return mesh;
        };
        const pole = part(MeshBuilder.CreateCylinder("lot-lamp-pole", { diameterBottom: 0.24, diameterTop: 0.14, height: 8.2, tessellation: 10 }, this.scene), steel, 0, 4.1, 0);
        pole.checkCollisions = true;
        const footing = part(MeshBuilder.CreateCylinder("lot-lamp-footing", { diameterBottom: 0.82, diameterTop: 0.66, height: 0.62, tessellation: 12 }, this.scene), concrete, 0, 0.31, 0);
        footing.checkCollisions = true;
        part(MeshBuilder.CreateCylinder("lot-lamp-arm", { diameter: 0.1, height: 2.3, tessellation: 8 }, this.scene), steel, 0, 8.28, 1.02, Math.PI / 2 - 0.16);
        part(MeshBuilder.CreateBox("lot-lamp-head", { width: 0.42, height: 0.17, depth: 0.98 }, this.scene), steel, 0, 8.42, 2.28, -0.12);
        const lens = part(MeshBuilder.CreateBox("lot-lamp-lens", { width: 0.32, height: 0.07, depth: 0.74 }, this.scene), null, 0, 8.31, 2.3, -0.12);
        const working = state !== "apagado";
        const glow = new Color3(1, 0.60, 0.23);
        lens.material = working ? unlit(`lot-lamp-lens-${x}`, this.scene) : this.materials.solid("lot-lamp-dead-lens", new Color3(0.22, 0.21, 0.17), 0.35);
        if (!working) return { root, state };
        lens.metadata = { dynamicModel: true };
        const light = new PointLight(`lot-lamp-light-${x}`, new Vector3(0, 7.9, 2.3), this.scene);
        light.parent = root;
        light.diffuse = glow;
        light.range = 24;
        light.intensity = 3.6;
        const cone = backdrop(MeshBuilder.CreateCylinder(`lot-lamp-cone-${x}`, { diameterTop: 0.5, diameterBottom: 7.4, height: 8, tessellation: 20, cap: 0, sideOrientation: 2 }, this.scene), root);
        cone.position.set(0, 4.3, 2.3);
        cone.alwaysSelectAsActiveMesh = false;
        cone.material = this.beamMaterial ??= this.createBeamMaterial();
        cone.alphaIndex = 12;
        return { root, state, light, lens, glow, cone, power: 1 };
    }

    // Luz visível no ar úmido: forte no alto, sumindo antes de tocar o chão.
    createBeamMaterial() {
        const texture = this.canvas("lamp-beam-texture", 8, 128, (c, w, h) => {
            const gradient = c.createLinearGradient(0, 0, 0, h);
            gradient.addColorStop(0, "rgba(255,255,255,.62)");
            gradient.addColorStop(0.35, "rgba(255,255,255,.2)");
            gradient.addColorStop(1, "rgba(255,255,255,0)");
            c.fillStyle = gradient;
            c.fillRect(0, 0, w, h);
        });
        const material = unlit("lamp-beam-material", this.scene);
        material.emissiveColor = new Color3(1, 0.62, 0.28);
        material.opacityTexture = texture;
        material.alphaMode = Engine.ALPHA_ADD;
        material.alpha = 0.13;
        const edge = new FresnelParameters();
        edge.leftColor = Color3.Black();
        edge.rightColor = Color3.White();
        edge.power = 2.4;
        edge.bias = 0.02;
        material.emissiveFresnelParameters = edge;
        material.disableDepthWrite = true;
        return material;
    }

    update(deltaSeconds) {
        if (!this.root.isEnabled()) return;
        const camera = this.scene.activeCamera;
        if (!camera) return;
        this.time += deltaSeconds;
        const eye = camera.globalPosition;
        this.sky.position.set(eye.x, -4, eye.z);
        const strike = this.storm.isEnabled() ? Math.min(1, Math.max(0, (this.storm.intensity - MOONLIGHT * 1.15) / 8)) : 0;
        this.flash = Math.max(strike, this.flash - deltaSeconds * 3.4);
        this.skyMaterial.emissiveTexture.level = 1.75 + this.flash * 2.1;
        const angle = this.time * 0.028;
        this.wheel.rotation.z = angle;
        this.placeCabins(angle);
        this.cabins.thinInstanceBufferUpdated("matrix");
        const lit = 5 * 16;
        this.cabinLight.position.set(this.cabinMatrices[lit + 12], this.cabinMatrices[lit + 13] + 0.5, this.cabinMatrices[lit + 14] - 1);

        this.rain.position.set(eye.x, eye.y + 1.5, eye.z);
        for (const { map, material, alpha, speed } of this.veils) {
            map.vOffset = (map.vOffset + deltaSeconds * speed) % 1;
            material.alpha = alpha * (1 + this.flash * 1.6);
        }
        for (let index = 0; index < RIPPLES; index++) {
            const drop = this.rippleState[index];
            drop.life -= deltaSeconds;
            if (drop.life <= 0) {
                const distance = 1.2 + Math.random() * 9, bearing = Math.random() * Math.PI * 2;
                drop.x = eye.x + Math.cos(bearing) * distance;
                drop.z = eye.z + Math.sin(bearing) * distance;
                drop.life = 0.26 + Math.random() * 0.26;
                drop.total = drop.life;
                drop.size = 0.5 + Math.random() * 0.9;
            }
            const age = 1 - drop.life / (drop.total ?? 0.5);
            const scale = drop.size * (0.15 + age) * (age > 0.8 ? (1 - age) * 5 : 1);
            const at = index * 16;
            this.rippleMatrices[at] = this.rippleMatrices[at + 10] = scale;
            this.rippleMatrices[at + 5] = this.rippleMatrices[at + 15] = 1;
            this.rippleMatrices[at + 12] = drop.x;
            this.rippleMatrices[at + 13] = 0.03;
            this.rippleMatrices[at + 14] = drop.z;
        }
        this.ripples.thinInstanceBufferUpdated("matrix");
        for (const lamp of this.lamps) {
            if (!lamp.light) continue;
            let power = 0.96 + Math.sin(this.time * 47) * 0.02;
            if (lamp.state === "falhando") {
                const cycle = this.time % 9.5;
                const stutter = cycle > 6.1 && cycle < 7.4 ? (Math.sin(cycle * 61) > 0.1 ? 0.75 : 0.12) : cycle >= 7.4 && cycle < 8.6 ? 0.05 : 1;
                power *= stutter;
            }
            lamp.power += (power - lamp.power) * Math.min(1, deltaSeconds * 22);
            lamp.light.intensity = 3.6 * lamp.power;
            lamp.glow.scaleToRef(0.05 + lamp.power * 1.5, lamp.lens.material.emissiveColor);
            lamp.cone.visibility = lamp.power;
        }
    }

    dispose() {
        this.root.dispose();
    }
}

// O leque listrado da fachada, o mesmo da pintura de abertura, com um raio caído.
export function createSunburst(scene, materials, parent) {
    const root = new TransformNode("facade-sunburst", scene);
    root.parent = parent;
    root.position.set(0, 13.7, 38.35);
    const red = materials.solid("sunburst-red", new Color3(0.36, 0.055, 0.04), 0.66, 0.05);
    const cream = materials.solid("sunburst-cream", new Color3(0.60, 0.51, 0.35), 0.7, 0.05);
    const blue = materials.solid("sunburst-blue", new Color3(0.115, 0.185, 0.21), 0.68, 0.05);
    const steel = materials.solid("sunburst-frame", new Color3(0.13, 0.11, 0.09), 0.62, 0.35);
    const rays = 13, sweep = Math.PI * 0.94, first = (Math.PI - sweep) / 2;
    const wedge = (name, from, to, inner, outer, depth, material) => {
        const steps = 3, outline = [];
        for (let index = 0; index <= steps; index++) {
            const angle = from + (to - from) * index / steps;
            outline.push([Math.cos(angle) * outer, Math.sin(angle) * outer]);
        }
        for (let index = steps; index >= 0; index--) {
            const angle = from + (to - from) * index / steps;
            outline.push([Math.cos(angle) * inner, Math.sin(angle) * inner]);
        }
        const positions = [], normals = [], uvs = [], indices = [];
        const face = (z, normal) => {
            const base = positions.length / 3;
            for (const [x, y] of outline) { positions.push(x, y, z); normals.push(0, 0, normal); uvs.push(x / 3.6, y / 3.6); }
            for (let index = 0; index < steps; index++) {
                const a = base + index, b = a + 1, c = base + outline.length - 2 - index, d = c + 1;
                if (normal < 0) indices.push(a, b, c, a, c, d);
                else indices.push(a, c, b, a, d, c);
            }
        };
        face(-depth / 2, -1);
        face(depth / 2, 1);
        for (let index = 0; index < outline.length; index++) {
            const [ax, ay] = outline[index], [bx, by] = outline[(index + 1) % outline.length];
            const length = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / length, ny = -(bx - ax) / length;
            const base = positions.length / 3;
            for (const [x, y, z, u, v] of [[ax, ay, -depth / 2, 0, 0], [bx, by, -depth / 2, length, 0], [bx, by, depth / 2, length, depth], [ax, ay, depth / 2, 0, depth]]) {
                positions.push(x, y, z); normals.push(nx, ny, 0); uvs.push(u / 3.6, v / 3.6);
            }
            indices.push(base, base + 2, base + 1, base, base + 3, base + 2);
        }
        const mesh = new Mesh(name, scene), data = new VertexData();
        Object.assign(data, { positions, normals, uvs, indices });
        data.applyToMesh(mesh);
        mesh.parent = root;
        mesh.material = material;
        mesh.isPickable = false;
        return mesh;
    };
    for (let index = 0; index < rays; index++) {
        const from = first + sweep * index / rays, to = first + sweep * (index + 1) / rays;
        const middle = Math.abs(index - (rays - 1) / 2);
        // Raios em degraus, mais altos no centro.
        const reach = 11.6 - middle * 0.42 - (index % 2 ? 0.75 : 0);
        const ray = wedge(`sunburst-ray-${index}`, from + 0.006, to - 0.006, 2.35, reach, 0.42, index % 2 ? cream : index === 4 || index === 8 ? blue : red);
        if (index === 10) {
            // Um painel solto do suporte, inclinado para fora.
            ray.position.set(0.5, -0.55, -0.42);
            ray.rotation.set(0.03, 0.02, -0.075);
        }
        const angle = (from + to) / 2;
        const spine = MeshBuilder.CreateBox(`sunburst-spine-${index}`, { width: 0.09, height: reach - 2.4, depth: 0.1 }, scene);
        spine.parent = root;
        spine.position.set(Math.cos(from) * (reach + 2.2) / 2, Math.sin(from) * (reach + 2.2) / 2, -0.26);
        spine.rotation.z = from - Math.PI / 2;
        spine.material = steel;
        spine.isPickable = false;
        const brace = MeshBuilder.CreateBox(`sunburst-brace-${index}`, { width: 0.12, height: reach * 0.72, depth: 0.12 }, scene);
        brace.parent = root;
        brace.position.set(Math.cos(angle) * reach * 0.5, Math.sin(angle) * reach * 0.5, 0.32);
        brace.rotation.z = angle - Math.PI / 2;
        brace.material = steel;
        brace.isPickable = false;
    }
    wedge("sunburst-sun", 0, Math.PI, 0.02, 2.2, 0.62, cream);
    wedge("sunburst-sun-rim", 0, Math.PI, 2.12, 2.42, 0.74, red);
    const base = MeshBuilder.CreateBox("sunburst-base", { width: 24.6, height: 0.5, depth: 0.9 }, scene);
    base.parent = root;
    base.position.y = -0.1;
    base.material = steel;
    base.isPickable = false;
    // Refletor de baixo para cima, como nos letreiros da época.
    const light = new PointLight("sunburst-uplight", new Vector3(0, 13.9, 33.4), scene);
    light.parent = parent;
    light.diffuse = new Color3(1, 0.66, 0.36);
    light.range = 24;
    light.metadata = { rigPriority: 5 };
    light.intensity = 4.2;
    return root;
}

// Lâmpadas da marquise. As queimadas são tão importantes quanto as acesas.
export function dressMarquee(scene, parent) {
    const bulb = MeshBuilder.CreateSphere("marquee-bulbs", { diameter: 0.17, segments: 6 }, scene);
    bulb.parent = parent;
    bulb.isPickable = false;
    bulb.metadata = { constructionLocked: true, dynamicModel: true };
    const material = unlit("marquee-bulb-material", scene);
    material.backFaceCulling = true;
    material.diffuseColor = Color3.White();
    material.emissiveColor = Color3.White();
    bulb.material = material;
    const next = random(4), count = 46;
    const matrices = new Float32Array(count * 16), colors = new Float32Array(count * 4);
    const scratch = new Matrix();
    for (let index = 0; index < count; index++) {
        const upper = index < count / 2;
        const place = index % (count / 2) / (count / 2 - 1);
        Matrix.ComposeToRef(Vector3.One(), Quaternion.Identity(), new Vector3(-12.7 + place * 25.4, upper ? 6.93 : 6.24, 34.3), scratch);
        scratch.copyToArray(matrices, index * 16);
        const level = next() < 0.52 ? 0 : 0.55 + next() * 0.65;
        const color = level ? new Color4(1 * level, 0.66 * level, 0.30 * level, 1) : new Color4(0.035, 0.032, 0.028, 1);
        color.toArray(colors, index * 4);
    }
    // O clarão que as lâmpadas ainda boas jogam na fachada e no chão molhado.
    for (const [x, power] of [[1.5, 2.4]]) {
        const light = new PointLight(`marquee-glow-${x}`, new Vector3(x, 5.3, 32.9), scene);
        light.parent = parent;
        light.diffuse = new Color3(1, 0.58, 0.26);
        light.range = 17;
        light.metadata = { rigPriority: 4 };
        light.intensity = power;
    }
    bulb.thinInstanceSetBuffer("matrix", matrices, 16, true);
    bulb.thinInstanceSetBuffer("color", colors, 4, true);
    return bulb;
}
