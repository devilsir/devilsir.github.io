import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { addContactShadow, fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
import { createMimicStageRig, poseMimicStageEmergence } from "./MimicBoss.js";
const MID_FRAME = 5.65;
export const MIMIC_REVEAL_SECONDS = 5.6;
const rangeEase = (p,a,b) => {
    const t = Math.min(1,Math.max(0,(p-a)/(b-a)));
    return t*t*(3-2*t);
};

const FACE_TRANSITIONS = [[.34,"daniel"],[.50,"child"],[.66,"employee"],[.80,"composite"]];
function blendSkin(from,to,t) {
    const a=Number.parseInt(from.slice(1),16), b=Number.parseInt(to.slice(1),16);
    const channel=(shift) => {
        const low=(a>>shift)&255,high=(b>>shift)&255;
        return Math.round(low+(high-low)*t);
    };
    return "rgb("+channel(16)+","+channel(8)+","+channel(0)+")";
}

export class MimicEntity {
    identity = "maya";
    revealProgress = 0;
    revealing = false;
    previewRevealActive = false;
    stageRig = null;
    revealBaseIdentity = "maya";
    revealLeadPose = null;
    revealCalm = false;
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
        // Anchor at the clavicles: stretching the neck during the reveal
        // should follow the rising jaw, not open a gap beneath the head.
        this.neck = sculpt("mimic-neck", scene, [
            [0,0,0,0,-.04],[.08,.28,.208,0,-.035],[.19,.23,.183,0,-.01],
            [.30,.159,.135,.017,-.04],[.40,.189,.131,.03,-.049],
            [.54,.145,.129,.02,-.031],[.63,.18,.153,0,.005],
            [.77,.179,.174,.015,.061],[.84,.149,.144,.019,.085],[.88,0,0,.03,.09]
        ], 10, 1);
        this.neck.parent = this.root;
        this.neck.position.y = 4.48;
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
        this.head.position.y = MID_FRAME;
        this.head.material = this.faceMaterial;
        this.hair = sculpt("mimic-hair", scene, [
            [-0.31, 0, 0, 0, -0.43], [-0.21, 0.34, 0.28, -0.12, -0.21],
            [-0.06, 0.48, 0.38, -0.11, -0.13], [0.16, 0.44, 0.43, -0.09, -0.06],
            [0.3, 0.29, 0.25, -0.1], [0.34, 0, 0, -0.11]
        ], 10, 1);
        this.hair.parent = this.head;
        this.hair.position.y = 0.25;
        this.hair.material = materials.solid("mimic-hair-material", new Color3(0.07, 0.055, 0.065), 0.86);
        const maskShards = [[],[]];
        for (const [x,y,z,length,width,tilt] of [
            [-.24,.11,.344,.57,.151,.49],
            [.32,-.035,.360,.45,.126,-.43],
            [-.189,-.292,.331,.31,.11,1.21],
            [.177,.28,.376,.29,.083,-.72]
        ]) {
            const shard = sculpt("mimic-inset-mask-shard", scene, [
                [-length*.50,0,0],[-length*.39,width*.43,.019,-width*.14],
                [-length*.22,width*.71,.037,-width*.07],[.04*length,width,.040,width*.10],
                [.28*length,width*.75,.031,-width*.08],[.43*length,width*.50,.023,-width*.16],[.5*length,0,0,-width*.24]
            ], 7, 1);
            shard.position.set(x,y,z);
            shard.rotation.z = tilt;
            maskShards[x<0?0:1].push(shard);
        }
        this.maskShell = new TransformNode("mimic-mask-shards",scene);
        this.maskShell.parent = this.head;
        const split = materials.solid("mimic-split-porcelain",new Color3(.55,.44,.40),.55);
        this.revealShells = maskShards.map((pieces,index) => {
            const hinge = new TransformNode("mimic-face-hinge-" + index,scene);
            hinge.parent = this.maskShell;
            joinDetails("mimic-face-porcelain-" + index,pieces,hinge,split);
            return hinge;
        });
        this.maskShell.setEnabled(false);
        fittedMesh(MeshBuilder.CreateSphere("mimic-corrupted-eye", { diameter: 0.057, segments: 6 }, scene), this.maskShell,
            materials.emissive("mimic-pin-light", new Color3(0.75, 0.28, 0.27), 0.31), -0.22, 0.06, 0.407);
        // The disguise stays unchanged: these splinters inherit corrupt-mask visibility.
        const pins = [];
        for (const [x, y, z, length, tilt] of [[-0.29, 0.19, 0.365, 0.18, -1.2], [-0.33, 0.035, 0.344, 0.16, -0.85], [0.33, -0.04, 0.38, 0.19, 0.92], [0.28, -0.16, 0.38, 0.15, 1.2]]) {
            const pin = MeshBuilder.CreateBox("mimic-mask-tension-pin", { width: 0.036, height: length, depth: 0.034 }, scene);
            pin.position.set(x, y, z);
            pin.rotation.z = tilt;
            pins.push(pin);
        }
        joinDetails("mimic-mask-tension-pins", pins, this.maskShell,
            materials.solid("mimic-mask-blackened-steel", new Color3(0.12, 0.115, 0.145), 0.58, 0.38));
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
    resetRevealPose() {
        this.revealing = false;
        this.previewRevealActive = false;
        this.revealProgress = 0;
        this.onRevealComplete = null;
        this.revealLeadPose = null;
        this.stageRig?.root.setEnabled(false);
        this.root.scaling.y = this.neck.scaling.y = 1;
        this.head.position.set(0,MID_FRAME,0);
        this.neck.position.set(0,4.48,0);
        this.torso.position.set(0,3.55,0);
        this.head.rotation.x = this.head.rotation.z = this.torso.rotation.z = this.torso.rotation.x = 0;
        for (const hinge of this.revealShells) {
            hinge.position.set(0,0,0);
            hinge.rotation.set(0,0,0);
            hinge.scaling.setAll(1);
        }
        const { leftArm, rightArm, leftLeg, rightLeg } = this.limbs;
        for (const part of [leftArm,rightArm,leftLeg,rightLeg]) {
            part.rotation.x = part.rotation.z = 0;
            part.scaling.y = this.currentPreset.limbScale;
        }
        for (const fragment of this.victimFragments) {
            fragment.isVisible = false;
            fragment.visibility = 1;
        }
        this.clothing.forEach((piece,index) => {
            piece.scaling.x = 1;
            this.resetCostumePiece(piece,index);
        });
    }
    getStageRig() {
        if (!this.stageRig) this.stageRig = createMimicStageRig(this.scene,this.materials,this.root);
        return this.stageRig;
    }
    startReveal(onComplete) {
        const identity = this.identity === "composite" ? "maya" : this.identity;
        const lead = [this.torso.rotation.z,this.head.rotation.z,this.limbs.leftArm.rotation.z,
            this.limbs.rightArm.rotation.z,this.limbs.leftLeg.rotation.z,this.limbs.rightLeg.rotation.z];
        this.resetRevealPose();
        this.getStageRig();
        this.revealBaseIdentity = identity;
        this.revealLeadPose = lead;
        this.revealCalm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
        this.setVisible(true);
        this.revealing = true;
        this.onRevealComplete = onComplete;
        this.audio.mimicVoice();
    }
    update(deltaSeconds) {
        if (!this.visible)
            return;
        this.expressionClock += deltaSeconds;
        this.identityClock += deltaSeconds;
        this.reflectionOverrideTimer = Math.max(0, this.reflectionOverrideTimer - deltaSeconds);
        if (this.revealing) {
            this.updateReveal(deltaSeconds);
            return;
        }
        const identityBlend = Math.min(1, this.identityClock / 1.15);
        this.applyPreset(identityBlend);
        if (this.identityClock > this.targetPreset.expressionDelay && this.expressionClock > this.targetPreset.expressionDelay) {
            this.redrawFace(this.identity, 0);
            this.expressionClock = 0;
        }
        if (this.reflectionOverrideTimer <= 0 && this.identityClock > this.reflectionDelay && this.reflectedIdentity !== this.identity) {
            this.reflectedIdentity = this.identity;
            const preset = this.presets[this.reflectedIdentity];
            this.reflectionHead.scaling.copyFrom(preset.headScale);
        }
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
        const step = Number.isFinite(deltaSeconds) ? Math.max(0,deltaSeconds) : 0;
        this.revealProgress = Math.min(1, this.revealProgress + step / MIMIC_REVEAL_SECONDS);
        // Avoid a one-frame callback delay at decimal frame intervals.
        if (this.revealProgress >= 1-1e-8) this.revealProgress = 1;
        this.sampleRevealPose(this.revealProgress,this.revealBaseIdentity,this.revealCalm);
        if (this.revealProgress >= 1) {
            this.revealing = false;
            this.currentPreset = this.clonePreset(this.presets.composite);
            this.targetPreset = this.clonePreset(this.presets.composite);
            const complete = this.onRevealComplete;
            this.onRevealComplete = null;
            complete?.();
        }
    }
    poseRevealPreview(seconds, calm = false) {
        const time = Number.isFinite(seconds) ? seconds : 0;
        this.previewRevealActive = true;
        if (!this.visible) this.setVisible(true);
        this.revealProgress = Math.min(1,Math.max(0,time/MIMIC_REVEAL_SECONDS));
        this.sampleRevealPose(this.revealProgress,"maya",calm);
    }
    resetCostumePiece(piece,index) {
        piece.position.set((index%3-1)*.32,2.7 + Math.floor(index/3)*.52,.31 + (index%2)*.035);
        piece.rotation.set(0,0,(index%2?1:-1)*.08);
    }
    sampleRevealPose(p, from, calm) {
        const brace = rangeEase(p,.05,.31)*(1-rangeEase(p,.35,.68));
        const splitting = rangeEase(p,.25,.48);
        const rising = rangeEase(p,.49,.94);
        const twist = (calm ? .31 : 1) * rangeEase(p,.23,.43)*(1-rangeEase(p,.56,.90));
        const jaw = rangeEase(p,.22,.45)*(1-rangeEase(p,.63,.95));
        const finalPose = rangeEase(p,.82,1);
        const identity = p<=.34?from:p<=.50?"daniel":p<=.66?"child":p<=.80?"employee":"composite";
        if (this.identity !== identity) this.setIdentity(identity);
        const lead = this.revealLeadPose;
        const inherit = lead && !this.previewRevealActive ? 1-rangeEase(p,0,.27) : 0;
        const withLead = (v,i) => v*(1-inherit) + (lead?.[i] ?? 0)*inherit;
        // The body never scales like rubber; the neck, spine and shoulders rotate together.
        this.root.scaling.y = 1;
        this.torso.position.y = 3.55-.21*brace;
        this.torso.position.z = -.13*brace + .02*rising;
        this.torso.rotation.set(-.28*brace+.08*twist,-.20*twist,withLead(-.10*twist,0));
        this.neck.position.set(0,4.48-.25*brace-.20*twist,.05*brace);
        this.neck.scaling.y = 1 - .21*brace + .22*twist;
        this.head.position.set(.08*twist,MID_FRAME-.43*brace,.11*brace);
        this.head.rotation.set(.36*brace-.16*jaw,.47*twist,withLead(.13*jaw+.062*twist,1));

        const original = this.presets[from] ?? this.presets.maya;
        const next = this.presets.composite;
        const blend = rangeEase(p,.33,.89);
        const head = this.head.scaling;
        const torso = this.torso.scaling;
        head.set(original.headScale.x+(next.headScale.x-original.headScale.x)*blend,
            original.headScale.y+(next.headScale.y-original.headScale.y)*blend,
            original.headScale.z+(next.headScale.z-original.headScale.z)*blend);
        torso.set(original.torsoScale.x+(next.torsoScale.x-original.torsoScale.x)*blend,
            original.torsoScale.y+(next.torsoScale.y-original.torsoScale.y)*blend,
            original.torsoScale.z+(next.torsoScale.z-original.torsoScale.z)*blend);
        const { leftArm, rightArm, leftLeg, rightLeg } = this.limbs;
        const reach = original.limbScale+(next.limbScale-original.limbScale)*blend;
        leftArm.scaling.y = reach;
        rightArm.scaling.y = reach + .10*twist*(1-finalPose);
        const legScale = original.limbScale+(1.18-original.limbScale)*rangeEase(p,.06,.30);
        leftLeg.scaling.y = rightLeg.scaling.y = legScale;
        leftLeg.rotation.set(-.09*brace,0,withLead(-.09*brace*(1-rising),4));
        rightLeg.rotation.set(.045*brace,0,withLead(.07*brace*(1-rising),5));
        leftArm.rotation.set(-.83*brace-.15*twist, -.15*jaw,withLead(-.09-.27*splitting+.15*finalPose,2));
        rightArm.rotation.set(-1.03*brace+.09*twist, .14*jaw,withLead(.11+.36*splitting-.17*finalPose,3));

        // Two physical halves unseat before the borrowed face changes underneath.
        const stageScale = .15+.85*rangeEase(p,.14,.29);
        this.maskShell.setEnabled(p>.14);
        for (const [index,hinge] of this.revealShells.entries()) {
            const side = index === 0 ? -1 : 1;
            const open = rangeEase(p,.22+index*.04,.47+index*.03)*(1-rangeEase(p,.59,.95));
            hinge.position.set(side*.18*open,-.049*open,.065*open);
            hinge.rotation.set(.09*open,side*.68*open,side*.34*open);
            hinge.scaling.setAll(stageScale);
        }
        this.clothing.forEach((piece,index) => {
            this.resetCostumePiece(piece,index);
            const side = index%3 === 2 ? 1 : -1;
            const lifted = rangeEase(p,.29+(index%3)*.048,.66)*(1-.36*finalPose);
            piece.isVisible = index<2 || index%6 === this.presets[identity].clothingVariant;
            piece.position.x += side*.19*lifted;
            piece.position.z -= .18*lifted;
            piece.rotation.y = side*.48*lifted;
            piece.rotation.z += side*.20*lifted;
        });
        this.victimFragments.forEach((fragment,index) => {
            const born = rangeEase(p,.33+index*.021,.61+index*.027);
            fragment.isVisible = born>.002;
            fragment.visibility = born;
            fragment.position.z = .23+.24*born -.20*finalPose;
        });
        let beforeFace = from, nextFace = null, shade = 0;
        for (const [mark,key] of FACE_TRANSITIONS) {
            if (p < mark-.034) break;
            if (p < mark+.043) {
                nextFace = key;
                shade = Math.round(rangeEase(p,mark-.034,mark+.043)*12)/12;
                break;
            }
            beforeFace = key;
        }
        this.redrawFace(beforeFace, Math.floor(p*10)/10*.82,nextFace,shade);
        poseMimicStageEmergence(this.getStageRig(),p,calm);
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
        this.limbs.leftArm.scaling.y = this.limbs.rightArm.scaling.y = limbScale;
        this.limbs.leftLeg.scaling.y = this.limbs.rightLeg.scaling.y = Math.min(1.18,limbScale);
        this.clothing.forEach((piece, index) => piece.isVisible = index % 6 === this.targetPreset.clothingVariant || index < 2);
    }
    redrawFace(identity, corruption, toward = null, mix = 0) {
        if (identity === "composite") corruption = Math.max(corruption,.78);
        if (identity === this.drawnIdentity && corruption === this.drawnCorruption &&
            toward === this.drawnToward && mix === this.drawnMix) return;
        this.drawnIdentity = identity;
        this.drawnCorruption = corruption;
        this.drawnToward = toward;
        this.drawnMix = mix;
        const context = this.faceTexture.getContext();
        const preset = this.presets[identity];
        const target = this.presets[toward];
        const tone = target ? blendSkin(preset.skin,target.skin,mix) : preset.skin;
        const porcelain = identity === "composite" ? 1 : toward === "composite" ? mix : 0;
        const gradient = context.createRadialGradient(129, 93, 16, 127, 123, 131);
        gradient.addColorStop(0, tone);
        gradient.addColorStop(.52, tone);
        gradient.addColorStop(1, "#463136");
        context.fillStyle = gradient;
        context.fillRect(0, 0, 256, 256);
        if (porcelain > 0) {
            context.save();
            context.globalAlpha = porcelain;
            context.fillStyle = "#a88d77";
            context.beginPath();
            context.moveTo(130,14);
            context.bezierCurveTo(180,23,195,90,173,153);
            context.bezierCurveTo(158,183,164,203,129,242);
            context.bezierCurveTo(148,176,126,185,145,124);
            context.bezierCurveTo(125,102,142,64,130,14);
            context.fill();
            context.strokeStyle = "#38262b";
            context.lineWidth = 2.2;
            context.stroke();
            context.restore();
        }
        if (identity !== "blank") {
            const bridge = context.createRadialGradient(131,128,0,129,130,19);
            bridge.addColorStop(0, identity === "composite" ? "#5c3736" : "#805b4e");
            bridge.addColorStop(1,"#5b423e00");
            context.fillStyle = bridge;
            context.fillRect(109,109,41,43);
            context.strokeStyle = "rgba(62,38,42,0.44)";
            context.lineWidth = 1.5;
            context.beginPath();
            context.moveTo(120,128);
            context.quadraticCurveTo(116,140,126,141);
            context.moveTo(132,141);
            context.quadraticCurveTo(141,139,138,135);
            context.stroke();
        }
        if (identity !== "blank") {
            const spacing = (preset.eyeSpacing + (target ? (target.eyeSpacing-preset.eyeSpacing)*mix : 0))*82;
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
                context.fillStyle = identity === "composite" && side > 0 ? "#361615" : "#171216";
                context.beginPath();
                context.ellipse(x + side * corruption * 4, y + 0.7, 4, 5 + corruption, 0, 0, Math.PI * 2);
                context.fill();
                context.strokeStyle = corruption > 0.5 ? "#241720" : "#594138";
                context.lineWidth = 2.35 + corruption;
                context.beginPath();
                context.moveTo(x - 13,y-5);
                context.quadraticCurveTo(x-2,y-12-side*3,x+12,y-6);
                context.stroke();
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
        const fissures = identity === "blank" ? 2 : 2 + Math.floor(corruption * 9);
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
                const mesh = index < 2 ? taperedLimb(name + "-" + index, this.scene, length, arm ? .17 : .21)
                    : arm ? sculpt(name + "-hand", this.scene, [
                        [-.24,0,0,-.045,.035],[-.205,.103,.048,-.04,.019],[-.124,.151,.065,-.026,.025],
                        [.016,.161,.087,.014,.021],[.13,.11,.067,.021],[.23,0,0,.015]
                    ], 8, 1) : sculpt(name + "-boot", this.scene, [
                        [-.14,0,0,0,.10],[-.127,.151,.262,0,.092],[-.064,.18,.303,0,.093],
                        [.019,.17,.270,0,.08],[.091,.138,.206,0,.045],[.16,.12,.138],[.20,0,0]
                    ], 9, 1);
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
            piece.material = this.materials.solid("mimic-victim-fabric-" + index % 6, colors[index % 6], 0.92);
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
