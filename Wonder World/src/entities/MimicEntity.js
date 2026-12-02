import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { addContactShadow, fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
export class MimicEntity {
    identity = "maya";
    revealProgress = 0;
    revealing = false;
    visible = false;
    scene;
    materials;
    audio;
    root;
    torso;
    pelvis;
    neck;
    head;
    hair;
    maskShell;
    faceTexture;
    faceMaterial;
    drawnIdentity;
    drawnCorruption;
    clothing = [];
    victimFragments = [];
    limbs;
    reflectionRoot;
    reflectionHead;
    expressionClock = 0;
    identityClock = 0;
    currentPreset;
    targetPreset;
    reflectionDelay = 0.38;
    reflectionOverrideTimer = 0;
    reflectedIdentity = "maya";
    onRevealComplete = null;
    presets = {
        maya: {
            headScale: new Vector3(0.92, 1.02, 0.88),
            torsoScale: new Vector3(0.88, 1, 0.72),
            limbScale: 1,
            skin: "#b88d73",
            hair: "#171417",
            clothingVariant: 0,
            eyeSpacing: 0.22,
            expressionDelay: 0.22
        },
        daniel: {
            headScale: new Vector3(1.02, 1.05, 0.92),
            torsoScale: new Vector3(1.08, 1.04, 0.82),
            limbScale: 1.03,
            skin: "#aa8069",
            hair: "#352a22",
            clothingVariant: 1,
            eyeSpacing: 0.24,
            expressionDelay: 0.34
        },
        employee: {
            headScale: new Vector3(0.96, 1.08, 0.86),
            torsoScale: new Vector3(0.94, 1.02, 0.76),
            limbScale: 1.08,
            skin: "#9d7662",
            hair: "#201d1c",
            clothingVariant: 2,
            eyeSpacing: 0.2,
            expressionDelay: 0.48
        },
        child: {
            headScale: new Vector3(1.18, 1.18, 1.02),
            torsoScale: new Vector3(0.7, 0.72, 0.64),
            limbScale: 0.68,
            skin: "#c7997d",
            hair: "#4b3022",
            clothingVariant: 3,
            eyeSpacing: 0.26,
            expressionDelay: 0.6
        },
        blank: {
            headScale: new Vector3(0.94, 1.1, 0.82),
            torsoScale: new Vector3(0.9, 1, 0.7),
            limbScale: 1,
            skin: "#c7c2b7",
            hair: "#c7c2b7",
            clothingVariant: 4,
            eyeSpacing: 0,
            expressionDelay: 0.8
        },
        composite: {
            headScale: new Vector3(1.14, 1.28, 0.96),
            torsoScale: new Vector3(1.18, 1.32, 0.86),
            limbScale: 1.62,
            skin: "#8c6356",
            hair: "#181218",
            clothingVariant: 5,
            eyeSpacing: 0.34,
            expressionDelay: 1.1
        }
    };
    constructor(scene, materials, audio) {
        this.scene = scene;
        this.materials = materials;
        this.audio = audio;
        this.currentPreset = this.clonePreset(this.presets.maya);
        this.targetPreset = this.clonePreset(this.presets.maya);
        this.root = new TransformNode("mimic-root", scene);
        const lining = materials.solid("mimic-torn-lining", new Color3(0.23, 0.18, 0.16), 0.93);
        this.pelvis = MeshBuilder.CreateSphere("mimic-pelvis", { diameter: 1.05, segments: 12 }, scene);
        this.pelvis.parent = this.root;
        this.pelvis.position.y = 2.15;
        this.pelvis.scaling = new Vector3(0.86, 0.72, 0.7);
        this.pelvis.material = lining;
        this.torso = sculpt("mimic-torso", scene, [
            [-1.15, 0, 0], [-0.9, 0.45, 0.29], [-0.46, 0.39, 0.24, -0.035],
            [0.12, 0.57, 0.33, 0.065], [0.59, 0.64, 0.36, -0.035],
            [0.88, 0.42, 0.28, -0.06], [1.18, 0, 0]
        ], 10, 1);
        this.torso.parent = this.root;
        this.torso.position.y = 3.55;
        this.torso.material = lining;
        this.neck = MeshBuilder.CreateCylinder("mimic-neck", { height: 0.52, diameterTop: 0.34, diameterBottom: 0.42, tessellation: 10 }, scene);
        this.neck.parent = this.root;
        this.neck.position.y = 4.95;
        this.neck.material = materials.solid("mimic-neck-brace", new Color3(0.32, 0.27, 0.24), 0.68);
        this.faceTexture = new DynamicTexture("mimic-face-texture", 256, scene, false);
        this.faceMaterial = new PBRMaterial("mimic-face-material", scene);
        this.faceMaterial.albedoTexture = this.faceTexture;
        this.faceMaterial.roughness = 0.66;
        this.faceMaterial.metallic = 0.02;
        this.head = sculpt("mimic-head", scene, [
            [-0.54, 0, 0], [-0.42, 0.18, 0.20, 0.027, 0.12], [-0.28, 0.33, 0.34, 0.014, 0.035],
            [-0.08, 0.42, 0.47, 0.025], [0.12, 0.44, 0.42, -0.018],
            [0.32, 0.42, 0.46, -0.032], [0.48, 0.28, 0.35, -0.05], [0.56, 0, 0, -0.06]
        ], 16, 1);
        this.head.parent = this.root;
        this.head.position.y = 5.65;
        this.head.material = this.faceMaterial;
        this.hair = sculpt("mimic-hair", scene, [
            [-0.31, 0, 0, 0, -0.43], [-0.21, 0.34, 0.28, -0.12, -0.21],
            [-0.06, 0.48, 0.38, -0.11, -0.13], [0.16, 0.44, 0.43, -0.09, -0.06],
            [0.3, 0.29, 0.25, -0.1], [0.34, 0, 0, -0.11]
        ], 10, 1);
        this.hair.parent = this.head;
        this.hair.position.y = 0.25;
        this.hair.material = materials.solid("mimic-hair-material", new Color3(0.07, 0.055, 0.065), 0.86);
        const maskShards = [];
        for (const [x, y, z, length, tilt] of [
            [-0.31, 0.06, 0.29, 0.55, 0.53],
            [0.31, -0.045, 0.34, 0.45, -0.39],
            [-0.19, -0.33, 0.31, 0.29, 1.23]
        ]) {
            const shard = taperedLimb("mimic-mask-shard", scene, length, 0.094, 6);
            shard.position.set(x, y, z);
            shard.scaling.z = 0.58;
            shard.rotation.z = tilt;
            maskShards.push(shard);
        }
        this.maskShell = joinDetails("mimic-mask-shards", maskShards, this.head,
            materials.solid("mimic-split-porcelain", new Color3(0.55, 0.44, 0.4), 0.55));
        this.maskShell.setEnabled(false);
        fittedMesh(MeshBuilder.CreateSphere("mimic-corrupted-eye", { diameter: 0.057, segments: 6 }, scene), this.maskShell,
            materials.emissive("mimic-pin-light", new Color3(0.75, 0.28, 0.27), 0.31), -0.22, 0.06, 0.407);
        this.limbs = this.createLimbs(lining);
        this.createClothing();
        this.createVictimFragments();
        this.reflectionRoot = new TransformNode("mimic-reflection-root", scene);
        this.reflectionRoot.parent = this.root;
        this.reflectionRoot.position = new Vector3(0, 0, -0.12);
        this.reflectionHead = MeshBuilder.CreateSphere("mimic-reflection-head", { diameter: 1.08, segments: 14 }, scene);
        this.reflectionHead.parent = this.reflectionRoot;
        this.reflectionHead.position.y = 5.65;
        this.reflectionHead.material = materials.get("glass", 7);
        this.reflectionHead.visibility = 0.13;
        this.reflectionHead.isPickable = false;
        addContactShadow(this.root, 3.2, 2.1, 0);
        this.redrawFace(this.identity, 0);
        this.setVisible(false);
    }
    setPosition(position, rotationY = 0) {
        this.root.position.copyFrom(position);
        this.root.rotation.y = rotationY;
    }
    setVisible(visible) {
        this.visible = visible;
        this.root.setEnabled(visible);
    }
    setIdentity(identity, immediate = false) {
        this.identity = identity;
        this.maskShell.setEnabled(identity === "composite");
        this.targetPreset = this.clonePreset(this.presets[identity]);
        this.identityClock = 0;
        if (immediate) {
            this.currentPreset = this.clonePreset(this.targetPreset);
            this.applyPreset(1);
            this.redrawFace(identity, 0);
            this.reflectedIdentity = identity;
        }
    }
    startReveal(onComplete) {
        this.setVisible(true);
        this.revealing = true;
        this.revealProgress = 0;
        this.onRevealComplete = onComplete;
        this.setIdentity("composite");
        this.audio.mimicVoice();
    }
    update(deltaSeconds) {
        if (!this.visible)
            return;
        this.expressionClock += deltaSeconds;
        this.identityClock += deltaSeconds;
        this.reflectionOverrideTimer = Math.max(0, this.reflectionOverrideTimer - deltaSeconds);
        const identityBlend = Math.min(1, this.identityClock / 1.15);
        this.applyPreset(identityBlend);
        if (this.identityClock > this.targetPreset.expressionDelay && this.expressionClock > this.targetPreset.expressionDelay) {
            this.redrawFace(this.identity, this.revealing ? this.revealProgress : 0);
            this.expressionClock = 0;
        }
        if (this.reflectionOverrideTimer <= 0 && this.identityClock > this.reflectionDelay && this.reflectedIdentity !== this.identity) {
            this.reflectedIdentity = this.identity;
            const preset = this.presets[this.reflectedIdentity];
            this.reflectionHead.scaling.copyFrom(preset.headScale);
        }
        if (this.revealing)
            this.updateReveal(deltaSeconds);
        else
            this.updateIdle(deltaSeconds);
    }
    previewIdentity(identity) {
        this.setVisible(true);
        this.setIdentity(identity, true);
    }
    setMayaInjuredPose() {
        this.torso.rotation.z = 0.08;
        this.head.rotation.z = -0.1;
        this.limbs.leftArm.rotation.z = -0.42;
        this.limbs.rightArm.rotation.z = 0.2;
        this.limbs.leftLeg.rotation.z = -0.14;
        this.limbs.rightLeg.rotation.z = 0.08;
    }
    setReflectionAnomaly(identity, duration = 2.4) {
        this.reflectedIdentity = identity;
        this.reflectionOverrideTimer = Math.max(0.2, duration);
        this.reflectionHead.scaling.copyFrom(this.presets[identity].headScale);
        this.reflectionHead.visibility = identity === "blank" ? 0.28 : 0.18;
    }
    getRoot() {
        return this.root;
    }
    getReflectableMeshes() {
        return this.root.getChildMeshes(false);
    }
    inspect() {
        return `mimic identity=${this.identity} revealing=${this.revealing} progress=${this.revealProgress.toFixed(2)} reflection=${this.reflectedIdentity}`;
    }
    updateReveal(deltaSeconds) {
        this.revealProgress = Math.min(1, this.revealProgress + deltaSeconds / 5.6);
        const p = this.revealProgress;
        const unfold = 1 - Math.pow(1 - p, 3);
        this.root.scaling.y = 1 + unfold * 0.28;
        this.neck.scaling.y = 1 + unfold * 2.8;
        this.head.position.y = 5.65 + unfold * 1.15;
        this.limbs.leftArm.scaling.y = 1 + unfold * 0.78;
        this.limbs.rightArm.scaling.y = 1 + unfold * 1.04;
        this.limbs.leftLeg.scaling.y = 1 + unfold * 0.55;
        this.limbs.rightLeg.scaling.y = 1 + unfold * 0.72;
        this.limbs.leftArm.rotation.z = -0.2 - unfold * 0.48;
        this.limbs.rightArm.rotation.z = 0.2 + unfold * 0.66;
        this.head.rotation.z = Math.sin(p * Math.PI * 7) * 0.11 * p;
        this.torso.rotation.z = Math.sin(p * Math.PI * 4) * 0.08;
        this.victimFragments.forEach((fragment, index) => {
            fragment.isVisible = p > 0.28 + index * 0.035;
            fragment.visibility = Math.min(1, (p - 0.25 - index * 0.035) * 4);
            fragment.position.z = 0.45 + Math.sin(p * 5 + index) * 0.12;
        });
        this.clothing.forEach((piece, index) => {
            piece.scaling.x = 1 + unfold * (0.08 + (index % 3) * 0.06);
            piece.rotation.z = Math.sin(p * 7 + index) * 0.06 * unfold;
        });
        if (p > 0.34 && p < 0.43 && this.identity !== "daniel")
            this.setIdentity("daniel");
        if (p > 0.5 && p < 0.59 && this.identity !== "child")
            this.setIdentity("child");
        if (p > 0.66 && p < 0.75 && this.identity !== "employee")
            this.setIdentity("employee");
        if (p > 0.8 && this.identity !== "composite")
            this.setIdentity("composite");
        if (p >= 1) {
            this.revealing = false;
            this.onRevealComplete?.();
            this.onRevealComplete = null;
        }
    }
    updateIdle(deltaSeconds) {
        const breathing = Math.sin(performance.now() * 0.0017) * 0.025;
        this.torso.scaling.y += ((this.currentPreset.torsoScale.y + breathing) - this.torso.scaling.y) * Math.min(1, deltaSeconds * 5);
        this.head.rotation.y = Math.sin(performance.now() * 0.0008) * 0.045;
    }
    applyPreset(blend) {
        const b = Math.max(0, Math.min(1, blend));
        this.currentPreset.headScale = Vector3.Lerp(this.currentPreset.headScale, this.targetPreset.headScale, b * 0.16);
        this.currentPreset.torsoScale = Vector3.Lerp(this.currentPreset.torsoScale, this.targetPreset.torsoScale, b * 0.16);
        this.currentPreset.limbScale += (this.targetPreset.limbScale - this.currentPreset.limbScale) * b * 0.16;
        this.head.scaling.copyFrom(this.currentPreset.headScale);
        this.torso.scaling.copyFrom(this.currentPreset.torsoScale);
        const limbScale = this.currentPreset.limbScale;
        [this.limbs.leftArm, this.limbs.rightArm, this.limbs.leftLeg, this.limbs.rightLeg].forEach((root) => root.scaling.y = limbScale);
        this.clothing.forEach((piece, index) => piece.isVisible = index % 6 === this.targetPreset.clothingVariant || index < 2);
    }
    redrawFace(identity, corruption) {
        if (identity === "composite")
            corruption = Math.max(corruption, 0.78);
        if (identity === this.drawnIdentity && corruption === this.drawnCorruption)
            return;
        this.drawnIdentity = identity;
        this.drawnCorruption = corruption;
        const context = this.faceTexture.getContext();
        const preset = this.presets[identity];
        const gradient = context.createRadialGradient(133, 89, 22, 128, 122, 125);
        gradient.addColorStop(0, preset.skin);
        gradient.addColorStop(0.52, preset.skin);
        gradient.addColorStop(1, "#463136");
        context.fillStyle = gradient;
        context.fillRect(0, 0, 256, 256);
        if (identity !== "blank") {
            const spacing = preset.eyeSpacing * 82;
            for (const side of [-1, 1]) {
                const x = 128 + side * spacing;
                const y = 105 + side * corruption * 11;
                const bruise = context.createRadialGradient(x, y, 2, x, y, 19 + corruption * 5);
                bruise.addColorStop(0, "#301d26");
                bruise.addColorStop(1, "#492b3100");
                context.fillStyle = bruise;
                context.fillRect(x - 25, y - 25, 50, 50);
                context.fillStyle = corruption > 0.5 && side < 0 ? "#191117" : "#beb8a8";
                context.beginPath();
                context.ellipse(x, y, 10 + corruption * 4, 4 + corruption * 8, side * corruption * 0.34, 0, Math.PI * 2);
                context.fill();
                context.fillStyle = "#171216";
                context.beginPath();
                context.ellipse(x + side * corruption * 4, y + 0.7, 4, 5 + corruption, 0, 0, Math.PI * 2);
                context.fill();
            }
            context.strokeStyle = corruption > 0.5 ? "#291018" : "#694347";
            context.lineWidth = 3.5 + corruption * 9;
            context.beginPath();
            context.moveTo(109 - corruption * 7, 163);
            context.bezierCurveTo(119, 158 - corruption * 17, 140, 177 + corruption * 34, 147 + corruption * 8, 156);
            context.stroke();
        }
        context.strokeStyle = "rgba(42,24,29,0.6)";
        context.lineWidth = 1 + corruption * 1.8;
        const fissures = 3 + Math.floor(corruption * 8);
        for (let index = 0; index < fissures; index += 1) {
            const x = 83 + index * 9;
            const y = index % 2 ? 185 - index * 5 : 62 + index * 4;
            context.beginPath();
            context.moveTo(x, y);
            context.lineTo(x + 5, y + 9);
            context.lineTo(x - 4, y + 19 + corruption * 10);
            context.stroke();
        }
        this.faceTexture.update();
    }
    createLimbs(lining) {
        const plastic = this.materials.solid("mimic-faded-joint-cover", new Color3(0.28, 0.29, 0.27), 0.61);
        const leftArm = new TransformNode("mimic-left-arm-root", this.scene);
        const rightArm = new TransformNode("mimic-right-arm-root", this.scene);
        const leftLeg = new TransformNode("mimic-left-leg-root", this.scene);
        const rightLeg = new TransformNode("mimic-right-leg-root", this.scene);
        leftArm.parent = rightArm.parent = leftLeg.parent = rightLeg.parent = this.root;
        leftArm.position = new Vector3(-0.55, 4.25, 0);
        rightArm.position = new Vector3(0.55, 4.25, 0);
        leftLeg.position = new Vector3(-0.28, 2.15, 0);
        rightLeg.position = new Vector3(0.28, 2.15, 0);
        const makeSegments = (root, name, arm) => {
            const segments = [];
            let parent = root;
            const lengths = arm ? [1.25, 1.15, 0.46] : [1.35, 1.25, 0.62];
            lengths.forEach((length, index) => {
                const mesh = index < 2
                    ? taperedLimb(`${name}-${index}`, this.scene, length, arm ? 0.17 : 0.21)
                    : MeshBuilder.CreateBox(`${name}-${index}`, arm ? { width: 0.34, height: 0.48, depth: 0.18 } : { width: 0.38, height: 0.24, depth: 0.68 }, this.scene);
                mesh.parent = parent;
                mesh.position.y = -length * 0.52;
                if (!arm && index === 2)
                    mesh.position.z = 0.24;
                mesh.material = index === 1 ? plastic : lining;
                segments.push(mesh);
                parent = mesh;
            });
            return segments;
        };
        return {
            leftArm,
            rightArm,
            leftLeg,
            rightLeg,
            arms: [...makeSegments(leftArm, "mimic-left-arm", true), ...makeSegments(rightArm, "mimic-right-arm", true)],
            legs: [...makeSegments(leftLeg, "mimic-left-leg", false), ...makeSegments(rightLeg, "mimic-right-leg", false)]
        };
    }
    createClothing() {
        const colors = [
            new Color3(0.34, 0.29, 0.27), new Color3(0.34, 0.24, 0.16),
            new Color3(0.27, 0.31, 0.31), new Color3(0.39, 0.27, 0.16),
            new Color3(0.41, 0.39, 0.34), new Color3(0.30, 0.19, 0.19)
        ];
        for (let index = 0; index < 12; index += 1) {
            const piece = taperedLimb(`mimic-clothing-${index}`, this.scene, 0.46 + (index % 4) * 0.12, 0.23 + (index % 3) * 0.06, 6);
            piece.parent = this.root;
            piece.position = new Vector3((index % 3 - 1) * 0.32, 2.7 + Math.floor(index / 3) * 0.52, 0.31 + (index % 2) * 0.035);
            piece.scaling.z = 0.25;
            piece.rotation.z = (index % 2 ? 1 : -1) * 0.08;
            piece.material = this.materials.solid("mimic-victim-fabric", colors[index % 6], 0.92);
            this.clothing.push(piece);
        }
    }
    createVictimFragments() {
        const shell = this.materials.solid("mimic-victim-shell", new Color3(0.47, 0.38, 0.32), 0.66);
        const lining = this.materials.solid("mimic-victim-lining", new Color3(0.29, 0.16, 0.15), 0.91);
        for (let index = 0; index < 9; index += 1) {
            const fragment = index % 3 === 0
                ? MeshBuilder.CreateSphere(`mimic-victim-fragment-${index}`, { diameter: 0.28 + index * 0.015, segments: 8 }, this.scene)
                : taperedLimb(`mimic-victim-fragment-${index}`, this.scene, 0.46 + index * 0.04, 0.12);
            fragment.parent = this.torso;
            fragment.position = new Vector3((index % 3 - 1) * 0.36, (Math.floor(index / 3) - 1) * 0.52, 0.45);
            fragment.rotation.z = index * 0.47;
            fragment.material = index % 2 ? shell : lining;
            fragment.isVisible = false;
            this.victimFragments.push(fragment);
        }
    }
    clonePreset(preset) {
        return {
            ...preset,
            headScale: preset.headScale.clone(),
            torsoScale: preset.torsoScale.clone()
        };
    }
}
