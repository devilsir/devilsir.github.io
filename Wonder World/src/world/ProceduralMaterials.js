import { Color3 } from "@babylonjs/core/Maths/math.color";
import { RawTexture } from "@babylonjs/core/Materials/Textures/rawTexture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { TextureForge, canonicalVariant } from "./TextureForge.js";

const LINEAR_MIPMAP = 3; // Texture.TRILINEAR_SAMPLINGMODE
const SOLID_GAIN = 1.16; // compensa a camada de desgaste, que é um pouco mais escura que branco
const RELIEF_LEVEL = { plush: 0.75, glass: 0.4, plastic: 0.7, concrete: 0.95 };

// A ordem é a de aparição na campanha, para o começo do jogo ficar pronto primeiro.
const PREWARM = [
    ["asphalt", 0],
    ["solid", 0], ["concrete", 0], ["metal", 0], ["wood", 0], ["plush", 0], ["concrete", 1], ["metal", 1], ["wood", 1],
    ["tile", 0, true], ["tile", 0], ["plush", 1], ["plush", 2], ["plastic", 0], ["glass", 0], ["plastic", 1],
    ["tile", 1, true], ["tile", 1], ["burned", 0]
];

export class ProceduralMaterials {
    scene;
    cache = new Map();
    surfaces = new Map();
    drawn = new Map();
    size;
    relief;
    forge = null;
    workers = new Set();

    constructor(scene, textureSize = 512, { anisotropy = 4, prewarm = false } = {}) {
        this.scene = scene;
        this.size = textureSize;
        this.relief = textureSize > 128;
        this.anisotropy = anisotropy;
        if (prewarm) this.prewarm();
    }

    prewarm() {
        if (this.workers.size || typeof Worker === "undefined") return;
        // Deixa um núcleo livre para o jogo e um para o navegador.
        const count = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 2));
        const queue = PREWARM.slice();
        const start = () => {
            const worker = new Worker(new URL("./TextureWorker.js", import.meta.url), { type: "module" });
            this.workers.add(worker);
            const finish = () => {
                worker.terminate();
                this.workers.delete(worker);
            };
            const next = () => {
                const job = queue.shift();
                if (!job) return finish();
                const [kind, variant, checker = false] = job;
                worker.postMessage({ key: this.surfaceKey(kind, variant, checker), kind, variant, checker, relief: this.relief, size: this.sizeOf(kind) });
            };
            worker.onmessage = ({ data }) => {
                if (!this.surfaces.has(data.key)) this.drawn.set(data.key, data.surface);
                next();
            };
            // Sem o processo paralelo, cada superfície é desenhada na hora em que for usada.
            worker.onerror = (event) => { event.preventDefault?.(); finish(); };
            next();
        };
        try {
            for (let index = 0; index < count; index++) start();
        }
        catch {
            for (const worker of this.workers) worker.terminate();
            this.workers.clear();
        }
    }

    // Espera o desenho paralelo das texturas terminar, sem passar do limite.
    async ready(limitMs = 6000, cancelled = () => false) {
        const limit = performance.now() + limitMs;
        while (this.workers.size && performance.now() < limit && !cancelled())
            await new Promise((resolve) => setTimeout(resolve, 40));
    }

    // O asfalto cobre sete metros por repetição e precisa do dobro de detalhe.
    sizeOf(kind) {
        return kind === "asphalt" && this.relief ? Math.min(1024, this.size * 2) : this.size;
    }

    surfaceKey(kind, variant, checker) {
        return `${kind}-${variant}${checker ? "-checker" : ""}`;
    }

    // As texturas de cada superfície existem uma única vez e são divididas por todos.
    surface(kind, variant = 0, checker = false) {
        const key = this.surfaceKey(kind, variant, checker);
        const existing = this.surfaces.get(key);
        if (existing) return existing;
        let drawn = this.drawn.get(key);
        this.drawn.delete(key);
        if (!drawn) {
            const wanted = this.sizeOf(kind);
            if (this.forge?.size !== wanted) this.forge = new TextureForge(wanted);
            drawn = this.forge.make(kind, variant, { checker, relief: this.relief });
        }
        const upload = (name, data, gamma) => {
            if (!data) return null;
            const texture = RawTexture.CreateRGBATexture(data, drawn.size, drawn.size, this.scene, true, false, LINEAR_MIPMAP);
            texture.name = `${key}-${name}`;
            texture.wrapU = texture.wrapV = 1;
            texture.gammaSpace = gamma;
            texture.anisotropicFilteringLevel = this.anisotropy;
            return texture;
        };
        const surface = {
            albedo: upload("albedo", drawn.color, true),
            bump: upload("bump", drawn.normal, false),
            finish: upload("finish", drawn.finish, false)
        };
        if (surface.bump) surface.bump.level = RELIEF_LEVEL[kind] ?? 0.9;
        this.surfaces.set(key, surface);
        return surface;
    }

    create(name, recipe) {
        const material = new PBRMaterial(name, this.scene);
        material.metadata = { surface: recipe };
        // O clone padrão do motor duplicaria as texturas a cada peça do cenário.
        material.clone = (cloneName) => this.copy(material, cloneName);
        return material;
    }

    copy(source, name) {
        const material = this.create(name, source.metadata?.surface);
        for (const key of ["albedoTexture", "bumpTexture", "metallicTexture", "emissiveTexture", "opacityTexture",
            "metallic", "roughness", "alpha", "transparencyMode", "backFaceCulling", "environmentIntensity",
            "indexOfRefraction", "useRoughnessFromMetallicTextureAlpha", "useRoughnessFromMetallicTextureGreen",
            "useMetallnessFromMetallicTextureBlue", "useAmbientOcclusionFromMetallicTextureRed", "forceDepthWrite", "zOffset"])
            material[key] = source[key];
        material.albedoColor = source.albedoColor.clone();
        material.emissiveColor = source.emissiveColor.clone();
        material.emissiveIntensity = source.emissiveIntensity;
        return material;
    }

    dress(material, kind, variant, checker = false) {
        const { albedo, bump, finish } = this.surface(kind, variant, checker);
        material.albedoTexture = albedo;
        material.bumpTexture = bump;
        if (finish && kind !== "solid") {
            material.metallicTexture = finish;
            material.useRoughnessFromMetallicTextureAlpha = false;
            material.useRoughnessFromMetallicTextureGreen = true;
            material.useMetallnessFromMetallicTextureBlue = true;
            material.useAmbientOcclusionFromMetallicTextureRed = true;
            material.metallic = 1;
            material.roughness = 1;
        }
        else {
            material.metallic = kind === "metal" ? 0.4 : 0;
            material.roughness = this.roughness(kind);
        }
        material.environmentIntensity = 1;
    }

    get(kind, variant = 0) {
        const version = canonicalVariant(kind, variant);
        const key = `${kind}-${version}`;
        const existing = this.cache.get(key);
        if (existing)
            return existing;
        const material = this.create(key, { kind, variant: version });
        this.dress(material, kind, version);
        if (kind === "glass") {
            material.alpha = 0.38;
            material.indexOfRefraction = 1.45;
            material.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND;
            material.backFaceCulling = false;
        }
        if (kind === "burned") {
            material.emissiveColor = new Color3(0.022, 0.005, 0.0015);
        }
        this.cache.set(key, material);
        return material;
    }

    floor(kind, variant = 0) {
        const version = canonicalVariant(kind, variant);
        const key = `floor-${kind}-${version}`;
        const existing = this.cache.get(key);
        if (existing)
            return existing;
        // Só o piso de azulejo muda de desenho: vira o xadrez dos parques dos anos 60.
        const material = this.create(key, { kind, variant: version, floor: true });
        this.dress(material, kind, version, kind === "tile");
        material.transparencyMode = PBRMaterial.PBRMATERIAL_OPAQUE;
        this.cache.set(key, material);
        return material;
    }

    // Versão de piso de um material qualquer do cenário.
    floorFor(material) {
        const recipe = material.metadata?.surface;
        return recipe?.kind && recipe.kind !== "solid" && !recipe.floor ? this.floor(recipe.kind, recipe.variant) : material;
    }

    emissive(name, color, intensity = 1) {
        const key = `emissive-${name}-${color.toHexString()}-${intensity}`;
        const existing = this.cache.get(key);
        if (existing)
            return existing;
        const material = this.create(key, { kind: "emissive" });
        material.albedoColor = color.scale(0.25);
        material.emissiveColor = color.scale(intensity);
        material.roughness = 0.45;
        material.metallic = 0;
        this.cache.set(key, material);
        return material;
    }

    solid(name, color, roughness = 0.7, metallic = 0) {
        const key = `solid-${name}-${color.toHexString()}-${roughness}-${metallic}`;
        const existing = this.cache.get(key);
        if (existing)
            return existing;
        const material = this.create(key, { kind: "solid" });
        this.dress(material, "solid", 0);
        material.albedoColor = color.scale(SOLID_GAIN);
        material.roughness = roughness;
        material.metallic = metallic;
        this.cache.set(key, material);
        return material;
    }

    // Peças de cor única reunidas num só desenho levam a cor nos vértices.
    painted(roughness, metallic) {
        const rough = roughness > 0.68 ? 0.86 : 0.48;
        const metal = metallic > 0.2 ? 0.4 : 0;
        const key = `painted-${rough}-${metal}`;
        const existing = this.cache.get(key);
        if (existing)
            return existing;
        const material = this.create(key, { kind: "painted" });
        this.dress(material, "solid", 0);
        material.roughness = rough;
        material.metallic = metal;
        this.cache.set(key, material);
        return material;
    }

    // Placas, papéis e cartazes: um desenho feito em canvas que reage às luzes da sala.
    // `glow` mantém o texto legível no escuro.
    printed(name, texture, { glow = 0, roughness = 0.86 } = {}) {
        const material = this.create(name, { kind: "printed" });
        material.albedoTexture = texture;
        material.metallic = 0;
        material.roughness = roughness;
        if (glow > 0) {
            material.emissiveTexture = texture;
            material.emissiveColor = new Color3(glow, glow * 0.94, glow * 0.82);
        }
        return material;
    }

    // O reflexo já chega iluminado; receber as luzes de novo deixava o espelho branco.
    mirror(name, texture) {
        const material = new StandardMaterial(name, this.scene);
        material.reflectionTexture = texture;
        material.diffuseColor = Color3.Black();
        material.specularColor = Color3.Black();
        material.emissiveColor = new Color3(0.012, 0.015, 0.017);
        material.disableLighting = true;
        return material;
    }

    releaseUnused(candidates) {
        const inUse = new Set(this.scene.meshes.flatMap(mesh =>
            mesh.material?.subMaterials ?? (mesh.material ? [mesh.material] : [])));
        const shared = new Set([...this.surfaces.values()].flatMap(({ albedo, bump, finish }) => [albedo, bump, finish]));
        const textures = new Set();
        for (const material of candidates) {
            if (inUse.has(material) || material.subMaterials)
                continue;
            for (const texture of material.getActiveTextures())
                if (!shared.has(texture)) textures.add(texture);
            for (const [key, cached] of this.cache) {
                if (cached === material)
                    this.cache.delete(key);
            }
            material.dispose(false, false);
        }
        for (const material of this.scene.materials) {
            for (const texture of material.getActiveTextures())
                textures.delete(texture);
        }
        for (const texture of textures)
            texture.dispose();
    }

    roughness(kind) {
        return {
            concrete: 0.91,
            metal: 0.55,
            plush: 0.94,
            plastic: 0.5,
            tile: 0.5,
            asphalt: 0.6,
            wood: 0.76,
            glass: 0.22,
            burned: 0.97
        }[kind] ?? 0.8;
    }
}
