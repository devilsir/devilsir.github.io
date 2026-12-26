import { makeTorchHand } from "../entities/PlayerHand.js";
import { joinDetails, sculpt } from "../entities/HorrorMesh.js";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { SpotLight } from "@babylonjs/core/Lights/spotLight";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { animateTorchFlame, makeTorchFlame } from "./TorchFlame.js";
import { flameHeat } from "./HuntDirector.js";

const HELD_X = 0.46, HELD_Y = -0.195, HELD_Z = 0.9;
const HELD_SCALE = 0.78;
export class FireSystem {
    fuel = 0;
    torchLit = false;
    infiniteFuel = false;
    torchAvailable = false;
    scene;
    camera;
    audio;
    materials;
    torchRoot;
    torchLight;
    torchBeam;
    torchFlame = null;
    torchWrap = null;
    torchHandle = null;
    torchSeconds = 0;
    heldSway = 0;
    heldBob = 0;
    heldPitch = 0;
    heldSeconds = 0;
    torchLightingActive = false;
    burnables = new Map();
    fires = [];
    scorchMarks = [];
    maxFires = 18;
    maxScorches = 28;
    torchRepulsionRadius = 6.5;
    updateAccumulator = 0;
    constructor(scene, player, audio, materials) {
        const camera = player.camera;
        this.scene = scene;
        this.player = player;
        this.camera = camera;
        this.audio = audio;
        this.materials = materials;
        this.torchRoot = new TransformNode("torch-root", scene);
        this.torchRoot.parent = camera;
        // Frame the hand and the wick together instead of leaving the grip below the camera.
        this.torchRoot.position = new Vector3(HELD_X, HELD_Y, HELD_Z);
        this.torchRoot.scaling.setAll(HELD_SCALE);
        this.torchLight = new PointLight("torch-light", new Vector3(0.05, 0.2, 0), scene);
        this.torchLight.parent = this.torchRoot;
        this.torchLight.diffuse = new Color3(1, 0.57, 0.26);
        this.torchLight.specular = new Color3(0.16, 0.06, 0.02);
        this.torchLight.range = 1.1;
        // A chama está a centímetros do pano: a queda física da luz virava um ponto branco.
        this.torchLight.falloffType = 3;
        this.torchLight.intensity = 0;
        this.torchLight.setEnabled(false);
        // A origem fica um pouco atrás dos olhos: a parede próxima não estoura e o alcance
        // da chama continua legível alguns metros à frente.
        this.torchBeam = new SpotLight("torch-beam", new Vector3(0.2, 0.12, -1.15), new Vector3(-0.02, -0.09, 1), Math.PI * 0.62, 1.5, scene);
        this.torchBeam.parent = camera;
        this.torchBeam.diffuse = new Color3(1, 0.72, 0.45);
        this.torchBeam.specular = new Color3(0.54, 0.32, 0.15);
        this.torchBeam.renderPriority = 1;
        this.torchBeam.range = 15;
        // Permanece ligada com intensidade zero. Ligar e desligar a luz obrigava o motor a
        // recompilar os materiais e travava o jogo ao apertar F.
        this.torchBeam.intensity = 0;
        this.torchRoot.metadata = { constructionLocked: true, torchRig: true };
        this.createTorchVisuals();
        this.torchRoot.setEnabled(false);
        scene.onBeforeRenderObservable.add(() => this.update(scene.metadata?.wonderWorldFrameSeconds ?? scene.getEngine().getDeltaTime() / 1000));
    }
    register(mesh, definition) {
        this.burnables.set(mesh.uniqueId, {
            ...definition,
            mesh,
            burning: false,
            currentHealth: definition.health
        });
    }
    addFuel(amount) {
        this.fuel = Math.min(100, this.fuel + amount);
    }
    setTorchAvailable(available) {
        this.torchAvailable = available;
        if (!available)
            this.torchLit = false;
        this.ensureTorchVisualIntegrity();
        this.torchRoot.setEnabled(available);
        this.syncTorchLights(available && this.torchLit);
    }
    ensureTorchVisualIntegrity() {
        if (this.torchHandle?.isDisposed() || this.torchWrap?.isDisposed() || this.torchFlame?.isDisposed()) {
            const flameMaterial = this.torchFlame?.material;
            for (const mesh of [this.torchHandle, this.torchWrap, this.torchFlame])
                if (mesh && !mesh.isDisposed()) mesh.dispose();
            this.torchFlame = null;
            this.createTorchVisuals();
            if (flameMaterial && flameMaterial !== this.torchFlame.material) flameMaterial.dispose(false, true);
            this.torchFlame.setEnabled(this.torchLightingActive);
        }
    }
    syncTorchLights(active) {
        if (active === this.torchLightingActive)
            return;
        this.torchLightingActive = active;
        this.torchFlame.setEnabled(active);
        this.torchLight.setEnabled(active);
        if (!active) this.torchBeam.intensity = 0;
    }
    toggleTorch() {
        if (!this.torchAvailable)
            return false;
        if (this.torchLit) {
            this.torchLit = false;
            this.audio.fireBurst();
            return true;
        }
        if (this.fuel <= 0 && !this.infiniteFuel)
            return false;
        this.torchLit = true;
        this.audio.fireBurst();
        return true;
    }
    useTorch() {
        if (!this.torchLit)
            return null;
        const ray = this.camera.getForwardRay(3.2);
        const pick = this.scene.pickWithRay(ray, (mesh) => mesh.isPickable && mesh.isVisible && mesh.isEnabled());
        if (!pick?.hit || !pick.pickedMesh)
            return null;
        const runtime = this.findBurnable(pick.pickedMesh);
        if (!runtime)
            return null;
        this.ignite(runtime);
        return runtime.mesh;
    }
    igniteMesh(mesh) {
        const runtime = this.findBurnable(mesh);
        if (!runtime || runtime.burning || runtime.currentHealth <= 0)
            return false;
        this.ignite(runtime);
        return true;
    }
    igniteAt(position, duration = 12, withLight = true) {
        if (this.fires.length >= this.maxFires) {
            const oldest = this.fires.shift();
            if (oldest)
                this.disposeFire(oldest);
        }
        const root = new TransformNode(`fire-${Date.now()}-${Math.random()}`, this.scene);
        root.position.copyFrom(position);
        const flameMeshes = [];
        const smokeMeshes = [];
        for (let i = 0; i < 5; i += 1) {
            const flame = MeshBuilder.CreateSphere(`flame-${i}`, { diameter: 0.18 + i * 0.025, segments: 6 }, this.scene);
            flame.parent = root;
            flame.position = new Vector3((Math.random() - 0.5) * 0.3, i * 0.11, (Math.random() - 0.5) * 0.3);
            flame.material = this.materials.emissive(`fire-${i}`, i % 2 ? new Color3(1, 0.18, 0.015) : new Color3(1, 0.62, 0.05), 1.8);
            flame.isPickable = false;
            flameMeshes.push(flame);
        }
        for (let i = 0; i < 3; i += 1) {
            const smoke = MeshBuilder.CreateSphere(`smoke-${i}`, { diameter: 0.28 + i * 0.08, segments: 5 }, this.scene);
            smoke.parent = root;
            smoke.position = new Vector3((Math.random() - 0.5) * 0.25, 0.58 + i * 0.2, (Math.random() - 0.5) * 0.25);
            const smokeMaterial = this.materials.solid(`smoke-${i}`, new Color3(0.08, 0.07, 0.065), 1);
            smokeMaterial.alpha = 0.24;
            smoke.material = smokeMaterial;
            smoke.isPickable = false;
            smokeMeshes.push(smoke);
        }
        const light = withLight ? new PointLight(`fire-light-${this.fires.length}`, new Vector3(0, 0.35, 0), this.scene) : null;
        if (light) {
            light.parent = root;
            light.diffuse = new Color3(1, 0.28, 0.04);
            light.range = 9.5;
            light.intensity = 0.85;
        }
        this.fires.push({ root, light, flameMeshes, smokeMeshes, age: 0, duration, source: null });
        if (position.y < 1.2)
            this.createScorchMark(position);
    }
    isFireNear(position, radius = 2) {
        return this.isTorchThreatNear(position, radius) || this.isGroundFireNear(position, radius);
    }
    isGroundFireNear(position, radius = 2) {
        return this.fires.some((fire) => Vector3.Distance(fire.root.position, position) <= radius);
    }
    // A chama protege para onde aponta. Antes, acesa, ela afastava tudo em volta e bastava
    // segurá-la para ninguém mais chegar perto, nem pelas costas.
    flameHeatAt(position, reach = this.torchRepulsionRadius) {
        if (!this.torchAvailable || !this.torchLit)
            return 0;
        const eye = this.camera.globalPosition, forward = this.player.forward();
        const x = position.x - eye.x, z = position.z - eye.z, distance = Math.hypot(x, z) || 0.001;
        if (Math.abs(position.y - eye.y) > 3.4) return 0;
        const facing = (x * forward.x + z * forward.z) / (distance * (Math.hypot(forward.x, forward.z) || 1));
        return flameHeat(distance, facing, reach);
    }
    isTorchThreatNear(position, radius = this.torchRepulsionRadius) {
        return this.flameHeatAt(position, radius) > 0.22;
    }
    getTorchThreatPosition() {
        return this.torchAvailable && this.torchLit ? this.camera.globalPosition.clone() : null;
    }
    nearestFireDistance(position) {
        let nearest = Infinity;
        for (const fire of this.fires)
            nearest = Math.min(nearest, Vector3.Distance(fire.root.position, position));
        return nearest;
    }
    reset() {
        for (const fire of this.fires)
            this.disposeFire(fire);
        this.fires.length = 0;
        for (const burnable of this.burnables.values()) {
            burnable.burning = false;
            burnable.currentHealth = burnable.health;
        }
    }
    ignite(runtime) {
        if (runtime.burning)
            return;
        runtime.burning = true;
        runtime.onIgnite?.();
        this.audio.fireBurst();
        this.igniteAt(runtime.mesh.getAbsolutePosition().add(new Vector3(0, 0.4, 0)), 14, this.fires.length < 7);
        const fire = this.fires[this.fires.length - 1];
        if (fire)
            fire.source = runtime;
    }
    update(deltaSeconds) {
        if (deltaSeconds <= 0)
            return;
        this.ensureTorchVisualIntegrity();
        if (!this.torchAvailable)
            this.torchLit = false;
        if (this.torchLit && !this.infiniteFuel) {
            this.fuel = Math.max(0, this.fuel - deltaSeconds * 0.72);
            if (this.fuel <= 0)
                this.torchLit = false;
        }
        const lightingActive = this.torchAvailable && this.torchLit;
        this.syncTorchLights(lightingActive);
        if (this.torchAvailable) {
            const yaw = this.camera.rotation.y;
            const pitch = this.camera.rotation.x;
            const yawDiff = yaw - (this.previousYaw ?? yaw);
            const turn = Math.atan2(Math.sin(yawDiff), Math.cos(yawDiff));
            const tilt = pitch - (this.previousPitch ?? pitch);
            this.previousYaw = yaw;
            this.previousPitch = pitch;
            this.heldSeconds += deltaSeconds;
            const blend = 1 - Math.exp(-deltaSeconds * 12);
            const animate = this.player.enabled && !this.player.settings.reducedHeadBob;
            const stride = animate ? this.player.bobWeight : 0;
            const step = this.player.bobTime;
            const targetSway = animate && Math.abs(turn) < 0.65 ? Math.max(-0.135, Math.min(0.135, turn / deltaSeconds * 0.044)) : 0;
            const targetPitch = animate && Math.abs(tilt) < 0.45 ? Math.max(-0.07, Math.min(0.07, tilt / deltaSeconds * 0.021)) : 0;
            this.heldSway += (targetSway - this.heldSway) * blend;
            this.heldPitch += (targetPitch - this.heldPitch) * blend;
            const breathe = animate ? Math.sin(this.heldSeconds * 2.15) * 0.005 * (1 - stride) : 0;
            const targetBob = breathe + Math.sin(step) * stride * 0.017;
            this.heldBob += (targetBob - this.heldBob) * blend;
            const gait = Math.sin(step * 0.5) * stride;
            this.torchRoot.position.set(HELD_X - this.heldSway * 0.11 + gait * 0.010, HELD_Y + this.heldBob, HELD_Z);
            this.torchRoot.rotation.x = -this.heldPitch * 0.5;
            this.torchRoot.rotation.z = this.heldSway * 0.41 + gait * 0.020;
        }
        if (lightingActive) {
            const fuel = this.infiniteFuel ? 1 : this.fuel / 100;
            this.torchSeconds += deltaSeconds;
            const t = this.torchSeconds;
            // Soft flicker: enough movement to feel alive without random full-frame flashes.
            const flicker = 1 + Math.sin(t * 10.6) * 0.055 + Math.sin(t * 17.9) * 0.028 + Math.sin(t * 4.1) * 0.03;
            this.torchLight.intensity = flicker * (3.4 + fuel * 1.6);
            this.torchBeam.intensity = flicker * (21 + fuel * 13);
            this.torchBeam.range = 11 + fuel * 7;
            animateTorchFlame(this.torchFlame, t, this.heldSway, fuel);
        }
        this.updateAccumulator += deltaSeconds;
        for (let index = this.fires.length - 1; index >= 0; index -= 1) {
            const fire = this.fires[index];
            fire.age += deltaSeconds;
            const life = Math.max(0, 1 - fire.age / fire.duration);
            fire.flameMeshes.forEach((flame, flameIndex) => {
                flame.position.y += deltaSeconds * (0.08 + flameIndex * 0.018);
                if (flame.position.y > 0.72)
                    flame.position.y = 0.05;
                flame.scaling.setAll((0.65 + Math.random() * 0.5) * Math.max(0.3, life));
            });
            fire.smokeMeshes.forEach((smoke, smokeIndex) => {
                smoke.position.y += deltaSeconds * (0.06 + smokeIndex * 0.03);
                smoke.scaling.setAll(0.8 + fire.age * 0.035);
            });
            if (fire.light)
                fire.light.intensity = (0.45 + Math.random() * 0.75) * life;
            if (fire.age >= fire.duration) {
                this.disposeFire(fire);
                this.fires.splice(index, 1);
            }
        }
        if (this.updateAccumulator < 0.25)
            return;
        const tick = this.updateAccumulator;
        this.updateAccumulator = 0;
        for (const fire of this.fires) {
            if (!fire.source)
                continue;
            const source = fire.source;
            source.currentHealth -= tick * 13;
            source.onBurnTick?.(tick * 13);
            if (source.currentHealth <= 0) {
                source.onDestroyed?.();
                source.burning = false;
                fire.source = null;
                continue;
            }
            const radius = source.spreadRadius ?? 1.5;
            for (const candidate of this.burnables.values()) {
                if (candidate === source || candidate.burning || candidate.currentHealth <= 0)
                    continue;
                if (Vector3.Distance(candidate.mesh.getAbsolutePosition(), source.mesh.getAbsolutePosition()) <= radius && Math.random() < 0.16) {
                    this.ignite(candidate);
                    break;
                }
            }
        }
    }
    createTorchVisuals() {
        const angle = -0.26;
        const rigFlags = { constructionLocked: true, torchRig: true };
        const accessory = mesh => {
            mesh.isPickable = false;
            mesh.alwaysSelectAsActiveMesh = true;
            mesh.metadata = { ...rigFlags };
            return mesh;
        };
        const handle = accessory(sculpt("torch-handle", this.scene, [
            [-0.351, 0, 0], [-0.338, 0.027, 0.024, -0.003, 0.004],
            [-0.279, 0.030, 0.024, -0.003, 0.003], [-0.190, 0.030, 0.025, 0.001, 0.002],
            [-0.090, 0.027, 0.025], [0.025, 0.029, 0.024, 0.001, -0.002],
            [0.145, 0.026, 0.023, 0.001, -0.004], [0.230, 0.030, 0.024, -0.002, -0.002],
            [0.309, 0.027, 0.023, -0.002], [0.352, 0.026, 0.024], [0.362, 0, 0]
        ], 9));
        this.torchHandle = handle;
        handle.parent = this.torchRoot;
        handle.rotation.z = angle;
        handle.position.y = -0.18;
        handle.material = this.materials.get("wood", 1);

        // Linen winds around the same axis as the wood; the top darkens under a tighter tie.
        const wrap = accessory(sculpt("torch-wrap", this.scene, [
            [-0.065, 0.023, 0.024], [-0.052, 0.036, 0.033], [-0.038, 0.041, 0.037, -0.003],
            [-0.015, 0.043, 0.038], [0.005, 0.046, 0.040, 0.002], [0.025, 0.046, 0.041],
            [0.046, 0.041, 0.038, -0.002], [0.066, 0.038, 0.035], [0.077, 0.031, 0.027], [0.084, 0, 0]
        ], 12));
        wrap.parent = this.torchRoot;
        wrap.position.set(0.088, 0.153, 0);
        wrap.rotation.z = angle;
        wrap.material = this.materials.solid("torch-wound-linen", new Color3(0.36, 0.30, 0.215), 0.98);
        const char = sculpt("torch-charred-head", this.scene, [
            [0.038, 0.031, 0.028], [0.052, 0.038, 0.036, -0.001],
            [0.070, 0.036, 0.032, 0.002], [0.081, 0.028, 0.028, -0.003],
            [0.091, 0.019, 0.020, -0.002], [0.099, 0, 0]
        ], 10);
        const bands = [-0.033, -0.016, 0.009].map((y, i) => {
            const radius = [0.039, 0.042, 0.045][i];
            const tie = sculpt("torch-wire", this.scene, [
                [-0.003, radius - 0.002, radius - 0.004],
                [-0.001, radius + 0.002, radius - 0.001],
                [0.002, radius + 0.001, radius - 0.001],
                [0.004, radius - 0.002, radius - 0.004]
            ], 12);
            tie.position.y = y;
            tie.rotation.x = i === 1 ? -0.13 : 0.085;
            tie.rotation.z = 0.1;
            return tie;
        });
        const charDetails = accessory(joinDetails("torch-char-and-binding", [char, ...bands], wrap,
            this.materials.solid("torch-char-and-binding", new Color3(0.135, 0.097, 0.071), 0.81)));
        this.torchWrap = wrap;
        this.torchHand?.dispose();
        this.torchHand = this.torchRoot.parent ? makeTorchHand(this.scene, this.materials, this.torchRoot) : null;
        this.torchLight.includedOnlyMeshes = [handle, wrap, charDetails, ...(this.torchHand?.getChildMeshes() ?? [])];
        this.torchFlame = makeTorchFlame(this.scene, this.torchRoot);
    }
    createScorchMark(position) {
        if (this.scorchMarks.length >= this.maxScorches)
            this.scorchMarks.shift()?.dispose();
        const scorch = MeshBuilder.CreateCylinder(`scorch-${Date.now()}-${Math.random()}`, {
            height: 0.012,
            diameter: 0.8 + Math.random() * 0.8,
            tessellation: 18
        }, this.scene);
        scorch.position = new Vector3(position.x, 0.014, position.z);
        scorch.scaling.z = 0.65 + Math.random() * 0.55;
        scorch.rotation.y = Math.random() * Math.PI;
        scorch.material = this.materials.get("burned", this.scorchMarks.length);
        scorch.isPickable = false;
        this.scorchMarks.push(scorch);
    }
    findBurnable(mesh) {
        let current = mesh;
        while (current) {
            const runtime = this.burnables.get(current.uniqueId);
            if (runtime)
                return runtime;
            current = current.parent instanceof Object && "uniqueId" in current.parent ? current.parent : null;
        }
        return null;
    }
    disposeFire(fire) {
        fire.light?.dispose();
        fire.flameMeshes.forEach((mesh) => mesh.dispose());
        fire.smokeMeshes.forEach((mesh) => mesh.dispose());
        fire.root.dispose();
    }
}
