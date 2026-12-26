import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Ray } from "@babylonjs/core/Culling/ray";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { addContactShadow, fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
import { FigureRig } from "./FigureRig.js";
import { AttackTelegraph } from "../systems/AttackTelegraph.js";
import { pickAttack } from "../systems/HuntDirector.js";
// The torso is nearly six metres wide. Stop a rush at its outer edge.
const CONTACT_RADIUS = 3.3;
export class BodyBoss {
    root;
    phase = 0;
    health = 100;
    active = false;
    stunned = false;
    scene;
    materials;
    player;
    fire;
    audio;
    ui;
    callbacks;
    torso;
    head;
    fabric;
    nose;
    seam;
    arms = [];
    elbows = [];
    palms = [];
    jaw;
    hat;
    costumeBow;
    visualClock = 0;
    visualRecovery = null;
    projectiles = [];
    debris = [];
    attackTimer = 0;
    phaseTimer = 0;
    tacticalTimer = 0;
    tacticalOpen = false;
    defense = 0;
    dodgeTime = 0;
    spotlightHits = 0;
    chargeTarget = Vector3.Zero();
    charging = false;
    pendingAttack = null;
    coverRay = new Ray(Vector3.Zero(), Vector3.Zero());
    tacticalDeadline = 0;
    defeated = false;
    extendedReactionWindows = false;
    legs = [];
    recent = [];
    shock = null;
    stride = 0;
    walkCycle = 0;
    fallClock = -1;
    constructor(scene, materials, player, fire, audio, ui, callbacks) {
        this.scene = scene;
        this.materials = materials;
        this.player = player;
        this.fire = fire;
        this.audio = audio;
        this.ui = ui;
        this.callbacks = callbacks;
        this.root = new TransformNode("Body-root", scene);
        this.root.position = new Vector3(0, 0, 162);
        this.root.scaling.setAll(1.12);
        this.root.setEnabled(false);
        const source = materials.get("plush", 0);
        this.fabric = materials.solid("Body-weathered-fabric", new Color3(0.58, 0.55, 0.53), 0.94);
        this.fabric.albedoTexture = source.albedoTexture;
        this.fabric.bumpTexture = source.bumpTexture;
        this.torso = sculpt("Body-torso", scene, [
            [-2.2, 0, 0], [-1.8, 1.35, 1.1], [-1.05, 1.98, 1.62, 0.1],
            [-0.15, 2.19, 2.01, 0.09], [0.75, 2.09, 1.95, -0.08],
            [1.45, 1.83, 1.42, -0.1], [2.0, 1.14, 0.79], [2.2, 0, 0]
        ], 14, 1);
        this.torso.parent = this.root;
        this.torso.position.y = 3.1;
        this.torso.scaling = new Vector3(1.18, 1.12, 0.88);
        this.torso.material = this.fabric;
        this.torso.checkCollisions = true;
        const bellyPatch = sculpt("Body-belly-patch", scene, [
            [-1.2, 0, 0], [-0.88, 0.73, 0.12, 0.25, -0.16], [-0.18, 1.02, 0.21, 0.1],
            [0.53, 0.88, 0.22, -0.05], [1.02, 0.58, 0.13, -0.24, -0.25], [1.22, 0, 0, -0.37, -0.4]
        ], 10, 1);
        fittedMesh(bellyPatch, this.torso, materials.get("plush", 2), 0.25, -0.12, 1.84);
        this.head = sculpt("Body-head", scene, [
            [-1.4, 0, 0], [-1.14, 0.83, 0.64, 0.1, 0.45], [-0.55, 1.2, 1.03, 0.08, 0.15],
            [0.23, 1.51, 1.4], [0.8, 1.36, 1.13, -0.14], [1.24, 0.97, 0.87, -0.14], [1.5, 0, 0, -0.2]
        ], 14, 1);
        this.head.parent = this.root;
        this.head.position.y = 6.1;
        this.head.scaling = new Vector3(1.08, 0.95, 0.98);
        this.head.material = this.fabric;
        this.head.checkCollisions = true;
        this.buildFace();
        this.nose = MeshBuilder.CreateSphere("Body-nose", { diameter: 0.83, segments: 10 }, scene);
        this.nose.parent = this.head;
        this.nose.position = new Vector3(0.07, -0.12, 1.48);
        this.nose.material = materials.get("plastic", 0);
        const hat = sculpt("Body-hat", scene, [
            [-0.3, 0, 0], [-0.29, 0.88, 0.78], [-0.12, 0.99, 0.77],
            [-0.08, 0.68, 0.57], [0.24, 0.56, 0.51, -0.21], [0.56, 0.42, 0.35, -0.34],
            [0.6, 0, 0, -0.47]
        ], 10);
        fittedMesh(hat, this.head, materials.get("plastic", 1), -0.43, 1.32, -0.04);
        hat.rotation.z = 0.26;
        this.hat = hat;
        this.buildCostumeHardware(hat);
        this.buildMascotRepairs(bellyPatch);
        this.createArms();
        this.createLegs();
        this.createStitches();
        this.seam = MeshBuilder.CreateBox("Body-burnable-seam", { width: 1.4, height: 2.7, depth: 0.12 }, scene);
        this.seam.parent = this.torso;
        this.seam.position = new Vector3(0, 0.05, -2.04);
        this.seam.material = materials.get("plush", 2);
        this.seam.isPickable = true;
        this.seam.setEnabled(false);
        this.telegraph = new AttackTelegraph(scene);
        this.balls = this.createBalls();
        // O nariz cai e vira pista no fim da luta, então fica fora do conjunto.
        this.rig = new FigureRig(this.root, materials, { reach: 1.25, exclude: (mesh) => mesh === this.nose || mesh === this.seam });
        let stage;
        addContactShadow(this.root, 8.5, 6.2, (position) => {
            stage ??= scene.getMeshByName("auditorium-stage");
            if (!stage) return 0;
            const { centerWorld, extendSizeWorld, maximumWorld } = stage.getBoundingInfo().boundingBox;
            const x = (position.x - centerWorld.x) / extendSizeWorld.x;
            const z = (position.z - centerWorld.z) / extendSizeWorld.z;
            return x * x + z * z <= 1 ? maximumWorld.y : 0.05;
        });
        fire.register(this.seam, {
            health: 120,
            spreadRadius: 1,
            onIgnite: () => {
                if (this.phase >= 2 && this.stunned) {
                    this.callbacks.onHint("As costuras estão queimando!");
                    this.audio.plushCry();
                }
            },
            onBurnTick: (damage) => {
                if (this.phase >= 2 && this.stunned)
                    this.applyDamage(damage * 0.19, true);
            },
            onDestroyed: () => {
                this.applyDamage(22, true);
                this.seam.material = materials.get("burned", 0);
            }
        });
        scene.onBeforeRenderObservable.add(() => {
            const seconds = scene.metadata?.wonderWorldFrameSeconds ?? scene.getEngine().getDeltaTime() / 1000;
            this.update(seconds);
            this.animateFall(seconds);
        });
    }
    buildCostumeHardware(hat) {
        const brass = this.materials.solid("Body-aged-fastener", new Color3(0.58, 0.40, 0.23), 0.63, 0.45);
        const canvas = this.materials.solid("Body-patched-canvas", new Color3(0.34, 0.23, 0.29), 0.96);
        const band = MeshBuilder.CreateTorus("Body-hat-band", { diameter: 1.25, thickness: 0.075, tessellation: 10 }, this.scene);
        fittedMesh(band, hat, canvas, -0.06, -0.075, 0);
        band.scaling.z = 0.83;
        const badge = MeshBuilder.CreateCylinder("Body-hat-medallion", { height: 0.065, diameter: 0.31, tessellation: 6 }, this.scene);
        fittedMesh(badge, hat, brass, -0.15, 0.055, 0.54);
        badge.rotation.x = Math.PI / 2;
        const buttons = [];
        for (const [x, y, z, diameter] of [[-0.09, 1.07, 1.78, 0.26], [-0.03, 0.63, 2.08, 0.28], [-0.11, 0.19, 2.10, 0.23]]) {
            const button = MeshBuilder.CreateCylinder("Body-costume-button", { height: 0.09, diameter, tessellation: 7 }, this.scene);
            button.position.set(x, y, z);
            button.rotation.x = Math.PI / 2;
            buttons.push(button);
        }
        joinDetails("Body-rusted-costume-buttons", buttons, this.torso, brass);
        const velvet = this.materials.solid("Body-faded-ringmaster-velvet",new Color3(.45,.14,.128),.91);
        const scraps=[];
        for (const side of [-1,1]) {
            const flap=sculpt("Body-bow-flap",this.scene,[
                [-.46,0,0,side*.16],[-.33,.07,.045,side*.12],[-.15,.20,.077,side*.20],
                [.07,.31,.09,side*.24],[.24,.24,.066,side*.15],[.36,0,0,side*.13]
            ],8,1);
            flap.position.set(side*.29,-.06,0);
            flap.rotation.z=side*(side>0?.55:.72);
            scraps.push(flap);
        }
        const knot=sculpt("Body-bow-knot",this.scene,[
            [-.15,0,0],[-.11,.11,.07],[0,.16,.095],[.105,.125,.084],[.15,0,0]
        ],8,1);
        knot.position.z=.073;
        scraps.push(knot);
        this.costumeBow=joinDetails("Body-ragged-ringmaster-bow",scraps,this.torso,velvet);
        this.costumeBow.position.set(.07,1.50,1.48);

    }
    buildMascotRepairs(bellyPatch) {
        const thread = this.materials.solid("Body-ticket-thread", new Color3(0.67, 0.44, 0.24), 0.9);
        const rubber = this.materials.solid("Body-stage-leather", new Color3(0.25, 0.11, 0.13), 0.76);
        const seams = [];
        for (let i = 0; i < 9; i += 1) {
            const staple = MeshBuilder.CreateBox("Body-front-staple", { width: 0.32, height: 0.055, depth: 0.07 }, this.scene);
            const y = -0.78 + i * 0.19;
            staple.position.set(0.23 + Math.sin(i * 0.73) * 0.24, y, 0.19 + Math.sin(i / 8 * Math.PI) * 0.08);
            staple.rotation.z = (i % 2 ? -1 : 1) * 0.37;
            seams.push(staple);
        }
        joinDetails("Body-front-repaired-applique", seams, bellyPatch, thread);
        const shapes = [];
        const cheeks = [];
        for (const side of [-1, 1]) {
            const lapel = sculpt("Body-ringmaster-lapel", this.scene, [
                [-0.67, 0, 0, side * -0.24], [-0.37, 0.21, 0.10], [0.14, 0.37, 0.12, side * 0.16],
                [0.56, 0.45, 0.12, side * 0.21], [0.63, 0, 0, side * 0.10]
            ], 7, 1);
            lapel.position.set(side * 0.94, 1.10, 1.47);
            lapel.rotation.z = side * -0.54;
            shapes.push(lapel);
            for (let i = 0; i < 2; i += 1) {
                const cheekPatch = MeshBuilder.CreateBox("Body-mask-scar-strap", { width: 0.40 - 0.06 * i, height: 0.092, depth: 0.08 }, this.scene);
                cheekPatch.position.set(side * (1.04 - i * 0.05), -0.14 - i * 0.22, 1.0 + i * 0.08);
                cheekPatch.rotation.set(0, side * 0.43, side * (0.22 + i * 0.13));
                cheeks.push(cheekPatch);
            }
        }
        joinDetails("Body-ringmaster-tailored-lapels", shapes, this.torso, rubber);
        joinDetails("Body-mask-repair-straps", cheeks, this.head, rubber);
    }
    buildFace() {
        const cavities = [];
        const porcelain = [];
        for (const side of [-1, 1]) {
            const eye = MeshBuilder.CreateSphere("Body-socket", { diameter: side < 0 ? 0.72 : 0.84, segments: 8 }, this.scene);
            eye.position.set(side * 0.63, side < 0 ? 0.42 : 0.29, 1.25);
            eye.scaling.set(1, 0.83, 0.42);
            eye.rotation.z = -side * 0.32;
            cavities.push(eye);
        }
        this.jaw = new TransformNode("Body-jaw-hinge", this.scene);
        this.jaw.parent = this.head;
        this.jaw.position.set(0.07, -0.57, 1.08);
        const oldVelvet = this.materials.solid("Body-muzzle-velvet",new Color3(.34,.20,.17),.89);
        fittedMesh(sculpt("Body-collapsing-lower-muzzle",this.scene,[
            [-.56,0,0,.08,-.04],[-.49,.32,.105,.065,.027],[-.37,.60,.16,.035,.07],
            [-.28,.63,.14,-.01,.08],[-.20,.48,.08,-.035,.05],[-.165,0,0,-.045,.026]
        ],11,1),this.jaw,oldVelvet,0,0,.091);

        const mouth = MeshBuilder.CreateSphere("Body-torn-mouth", { diameter: 1.62, segments: 10 }, this.scene);
        mouth.position.set(0.07, -0.65, 1.17);
        mouth.scaling.set(1, 0.44, 0.28);
        mouth.rotation.z = -0.13;
        cavities.push(mouth);
        joinDetails("Body-face-cavities", cavities, this.head, this.materials.solid("Body-cavity", new Color3(0.026, 0.011, 0.017), 0.92));
        for (let index = 0; index < 7; index += 1) {
            const tooth = MeshBuilder.CreateCylinder("Body-broken-tooth", { height: 0.16 + index % 3 * 0.065, diameterTop: 0.19, diameterBottom: 0.105, tessellation: 5 }, this.scene);
            tooth.position.set((index - 3) * 0.2, -0.57 - index * 0.023, 1.34 - Math.abs(index - 3) * 0.032);
            tooth.rotation.z = (index % 2 ? -1 : 1) * 0.19;
            porcelain.push(tooth);
        }
        joinDetails("Body-broken-teeth", porcelain, this.head, this.materials.solid("Body-porcelain", new Color3(0.68, 0.56, 0.39), 0.65));
        const lower = [];
        for (let i = 0; i < 5; i += 1) {
            const shard = MeshBuilder.CreateCylinder("Body-jaw-peg", { height: 0.13 + i % 2 * 0.09, diameterTop: 0.09, diameterBottom: 0.15, tessellation: 5 }, this.scene);
            shard.position.set((i - 2) * 0.19, -0.25 + Math.abs(i - 2) * 0.035, 0.24);
            shard.rotation.z = (i - 2) * 0.16;
            lower.push(shard);
        }
        joinDetails("Body-hinged-lower-teeth", lower, this.jaw,
            this.materials.solid("Body-porcelain", new Color3(0.68, 0.56, 0.39), 0.65));
        const ember = MeshBuilder.CreateSphere("Body-ember-eye", { diameter: 0.21, segments: 8 }, this.scene);
        fittedMesh(ember, this.head, this.materials.emissive("Body-amber-eye", new Color3(0.96, 0.35, 0.085), 0.5), -0.59, 0.42, 1.43);
        ember.scaling.set(0.85, 1.18, 0.56);
    }
    setExtendedReactionWindows(enabled) {
        this.extendedReactionWindows = enabled;
    }
    markDefeatedForRestore() {
        this.active = false;
        this.defeated = true;
        this.health = 0;
        this.phase = 3;
        this.root.setEnabled(true);
        this.root.rotation.z = Math.PI / 2;
        this.root.position = new Vector3(0, 2.2, 162);
        this.seam.setEnabled(false);
        this.detachNose();
    }
    start(phase = 1) {
        this.active = true;
        this.defeated = false;
        this.root.setEnabled(true);
        this.root.position = new Vector3(0, 0, 162);
        this.health = phase === 1 ? 100 : phase === 2 ? 66 : 32;
        this.defense = 0;
        this.dodgeTime = 0;
        this.tacticalOpen = false;
        this.ui.hideTacticalActions();
        this.setPhase(phase);
        this.ui.showBossUI("BODY");
        this.ui.setBossHealth(this.health);
        this.audio.startHorrorDrone();
        this.callbacks.onHint("Use as fileiras de cadeiras como cobertura.");
    }
    resetForPlayerRespawn() {
        if (!this.active || this.defeated) return;
        this.root.position.set(0, 0, 162);
        this.root.rotation.y = Math.PI;
        this.pendingAttack = null;
        this.charging = false;
        this.visualRecovery = null;
        this.attackTimer = 2.6;
        this.tacticalTimer = 1.5;
        this.tacticalOpen = false;
        this.dodgeTime = 0;
        this.defense = 0;
        this.ui.hideTacticalActions();
        this.clearHazards();
    }
    setPhase(phase) {
        this.phase = Math.max(1, Math.min(3, phase));
        this.phaseTimer = 0;
        this.attackTimer = 1.2;
        this.tacticalTimer = 3.5;
        this.stopThreats();
        this.spotlightHits = 0;
        this.stunned = false;
        this.charging = false;
        this.pendingAttack = null;
        this.visualRecovery = null;
        this.seam.setEnabled(this.phase >= 2);
        if (this.phase === 2) {
            this.callbacks.onHint("Redirecione dois refletores e ataque as costuras nas costas.");
            this.callbacks.onArenaDamage(2);
        }
        if (this.phase === 3) {
            this.callbacks.onHint("O auditório está pegando fogo. Continue em movimento.");
            this.torso.material = this.materials.get("burned", 0);
            this.head.material = this.materials.get("burned", 0);
            this.fire.igniteAt(this.root.position.add(new Vector3(0, 2.2, 0)), 45, true);
            this.callbacks.onArenaDamage(3);
        }
        this.callbacks.onPhaseChanged(this.phase);
    }
    activateSpotlight() {
        if (!this.active || this.phase !== 2 || this.stunned)
            return;
        this.spotlightHits += 1;
        this.audio.impact(0.35);
        if (this.spotlightHits >= 2) {
            this.stunned = true;
            this.charging = false;
            this.pendingAttack = null;
            this.stopThreats();
            this.attackTimer = 1.2;
            this.phaseTimer = 0;
            this.head.rotation.x = -0.45;
            this.callbacks.onHint("Body está cego. Vá para trás e queime as costuras!");
        }
    }
    performTacticalAction(action) {
        if (!this.tacticalOpen || !this.isInArena(this.player.collider.position))
            return;
        this.tacticalOpen = false;
        this.ui.hideTacticalActions();
        if (action === "attack") {
            if (this.phase === 2 && !this.stunned)
                this.callbacks.onHint("O tecido frontal é grosso demais.");
            else
                this.applyDamage(this.phase === 1 ? 8 : 5, false);
        }
        else if (action === "defend") {
            this.defense = 0.65;
            this.callbacks.onHint("Você se prepara para absorver o próximo golpe.");
        }
        else if (action === "item") {
            if (this.callbacks.onUseItem()) {
                this.player.heal(24);
                this.callbacks.onHint("Você usa o curativo improvisado.");
            }
            else {
                this.callbacks.onHint("Você não tem nenhum curativo disponível.");
            }
        }
        else if (action === "examine") {
            const hint = this.phase === 1
                ? "Os braços antecipam o golpe pela direção dos ombros."
                : this.phase === 2
                    ? "A luz o faz proteger os olhos e expor as costas."
                    : "As chamas o deixam rápido, mas os ataques ficam previsíveis.";
            this.callbacks.onHint(hint);
        }
        else if (action === "environment") {
            if (this.phase === 2)
                this.activateSpotlight();
            else if (this.phase === 3) {
                this.fire.igniteAt(this.root.position.add(new Vector3((Math.random() - 0.5) * 3, 0.3, (Math.random() - 0.5) * 3)), 7, false);
                this.applyDamage(4, true);
            }
            else {
                this.callbacks.onHint("As cadeiras podem interromper uma investida.");
            }
        }
        else if (action === "react") {
            this.dodgeTime = 1.5;
            this.callbacks.onHint("Esquiva ativa por 1,5 s. Aproveite para se afastar.");
        }
        this.tacticalTimer = this.phase === 3 ? 5 : 7;
    }
    getNose() {
        return this.nose;
    }
    detachNose() {
        this.nose.setParent(null);
        this.nose.position = this.root.position.add(new Vector3(0.6, 0.65, -1.2));
        this.nose.scaling.setAll(0.65);
        this.nose.checkCollisions = true;
    }
    inspectState() {
        return `Body: active=${this.active} phase=${this.phase} health=${this.health.toFixed(1)} stunned=${this.stunned} projectiles=${this.projectiles.length}`;
    }
    update(deltaSeconds) {
        if (!this.active || this.defeated || deltaSeconds <= 0)
            return;
        const position = this.player.collider.position;
        if (!this.isInArena(position)) {
            if (this.tacticalOpen) {
                this.tacticalOpen = false;
                this.ui.hideTacticalActions();
                this.tacticalTimer = 3;
            }
            this.head.rotation.x = this.stunned ? -0.45 : 0;
            this.stopThreats();
            this.pendingAttack = null;
            this.visualRecovery = null;
            this.charging = false;
            this.attackTimer = 1.25;
            for (const projectile of this.projectiles) projectile.mesh.setEnabled(false);
            this.projectiles.length = 0;
            return;
        }
        this.phaseTimer += deltaSeconds;
        this.attackTimer -= deltaSeconds;
        this.tacticalTimer -= deltaSeconds;
        this.dodgeTime = Math.max(0, this.dodgeTime - deltaSeconds);
        const playerPosition = this.player.collider.position;
        const toPlayer = playerPosition.subtract(this.root.position);
        toPlayer.y = 0;
        const distance = toPlayer.length();
        const direction = distance > 0.001 ? toPlayer.normalize() : Vector3.Zero();
        const targetRotation = this.pendingAttack?.heading ?? (this.charging ? this.root.rotation.y : Math.atan2(direction.x, direction.z));
        // The player needs to reach the back seam while the spotlights blind Body.
        if (!this.stunned)
            this.root.rotation.y += this.shortestAngle(this.root.rotation.y, targetRotation) * Math.min(1, deltaSeconds * (this.phase === 3 ? 5 : 2.3));
        this.animateBody(deltaSeconds);
        this.telegraph.update(deltaSeconds);
        this.updateShock(deltaSeconds);
        this.stalk(distance, direction, deltaSeconds);
        this.updateProjectiles(deltaSeconds);
        this.updateDebris(deltaSeconds);
        if (this.tacticalOpen && (this.tacticalDeadline -= deltaSeconds) <= 0) {
            this.tacticalOpen = false;
            this.ui.hideTacticalActions();
            this.tacticalTimer = 4;
        }
        if (this.stunned) {
            if (this.phaseTimer > (this.phase === 2 ? 7.2 : 3.5)) {
                this.stunned = false;
                this.spotlightHits = 0;
                this.head.rotation.x = 0;
                this.callbacks.onHint("Body recuperou a visão.");
            }
            return;
        }
        if (this.pendingAttack) {
            this.updateWindup(deltaSeconds);
        } else if (this.charging) {
            const offset = this.chargeTarget.subtract(this.root.position);
            offset.y = 0;
            const distanceLeft = offset.length();
            const travel = Math.min(distanceLeft, Math.max(0, distance - CONTACT_RADIUS),
                deltaSeconds * (this.phase === 3 ? 10 : 7.4));
            const next = this.root.position.add(offset.normalize().scale(travel));
            const origin = this.root.position.add(new Vector3(0, 1.35, 0));
            const end = next.add(new Vector3(0, 1.35, 0));
            const blocked = this.coverBetween(origin, end, 0.75);
            if (!blocked) this.root.position.copyFrom(next);
            const playerChest = playerPosition.add(new Vector3(0, 0.95, 0));
            const contact = Math.hypot(next.x - playerPosition.x, next.z - playerPosition.z) <= CONTACT_RADIUS + 0.01;
            const hit = !blocked && contact && !this.coverBetween(end, playerChest);
            if (hit) this.hitPlayer(this.phase === 3 ? 26 : 19);
            if (contact || blocked || distanceLeft <= travel + 0.02)
                this.finishCharge(blocked || (contact && !hit));
        } else if (this.attackTimer <= 0) {
            this.chooseAttack(distance, direction);
        }
        if (this.tacticalTimer <= 0 && !this.tacticalOpen && !this.pendingAttack && !this.charging)
            this.openTacticalWindow();
        if (this.phase === 3 && Math.random() < deltaSeconds * 0.23) {
            const firePosition = this.root.position.add(new Vector3((Math.random() - 0.5) * 15, 0.1, (Math.random() - 0.5) * 11));
            this.fire.igniteAt(firePosition, 8 + Math.random() * 6, false);
        }
        if (this.phase === 3 && this.debris.length < 8 && Math.random() < deltaSeconds * 0.34)
            this.spawnCeilingDebris();
    }
    isInArena(position) {
        return position.z >= 144.3 && position.z <= 172.2 && Math.hypot(position.x, position.z - 153) <= 19;
    }
    // Avança devagar entre um golpe e outro, sem sair da frente do palco.
    stalk(distance, direction, dt) {
        let step = 0;
        // Depois de investir ele volta ao palco andando de costas e recupera a distância.
        const retreating = distance < 5.6 && this.root.position.z < 160;
        if (!this.stunned && !this.pendingAttack && !this.charging && !this.tacticalOpen && (distance > 6.4 || retreating)) {
            const pace = [1.2, 1.2, 1.5, 2.1][this.phase];
            const next = retreating ? this.root.position.add(new Vector3(-this.root.position.x * 0.12, 0, 1).normalize().scale(pace * 1.7 * dt))
                : this.root.position.add(direction.scale(pace * dt));
            next.x = Math.max(-8, Math.min(8, next.x));
            next.z = Math.max(156, Math.min(166, next.z));
            const from = this.root.position.add(new Vector3(0, 1.35, 0));
            if (retreating || !this.coverBetween(from, next.add(new Vector3(0, 1.35, 0)), 1.6)) {
                step = Math.hypot(next.x - this.root.position.x, next.z - this.root.position.z);
                this.root.position.copyFrom(next);
            }
        }
        const running = this.charging ? dt * 7.4 : 0;
        const before = Math.floor(this.walkCycle * 2);
        this.walkCycle += step * 0.42 + running * 0.22;
        this.stride += ((step + running > 0.0005 ? 1 : 0) - this.stride) * (1 - Math.exp(-dt * 6));
        if (Math.floor(this.walkCycle * 2) !== before && this.stride > 0.4) this.audio.impact(0.16);
        for (const { leg, foot, side } of this.legs) {
            const phase = this.walkCycle * Math.PI * 2 + (side > 0 ? Math.PI : 0);
            const swing = Math.sin(phase) * this.stride, lift = Math.max(0, Math.cos(phase)) * this.stride;
            foot.position.set(side * 1.22, -0.75 + lift * 0.55, 0.55 + swing * 0.75);
            foot.rotation.x = -lift * 0.35;
            leg.position.set(side * 1.15, 0.7 + lift * 0.26, 0.2 + swing * 0.36);
            leg.rotation.x = -swing * 0.22;
        }
    }
    chooseAttack(distance, direction) {
        const ground = this.phase >= 2;
        const type = pickAttack(distance < 4.8 ? { sweep: 5, slam: ground ? 2.4 : 0, volley: 1.6 }
            : { volley: 3, charge: 3, slam: ground ? 2.6 : 0 }, this.recent);
        this.recent = [type, this.recent[0]];
        const seconds = { charge: 1.2, sweep: 0.8, volley: 0.95, slam: 1.25 }[type]
            * (this.phase === 3 ? 0.84 : 1) * (this.extendedReactionWindows ? 1.45 : 1);
        const reach = Math.min(distance, this.phase === 3 ? 11 : 9);
        const heading = Math.atan2(direction.x, direction.z), { x, z } = this.root.position;
        const floor = this.player.collider.position.y;
        const mark = type === "charge" ? this.telegraph.lane({ x, z, heading, length: reach + 1.2, width: 5.4, seconds, floor })
            : type === "sweep" ? this.telegraph.arc({ x, z, heading, radius: 4.0, seconds, floor })
                : type === "slam" ? this.telegraph.disc({ x, z, radius: 4.4, seconds, floor }) : null;
        this.pendingAttack = {
            type, seconds, remaining: seconds, direction: direction.clone(), heading, mark,
            target: this.root.position.add(direction.scale(reach))
        };
        this.audio.plushCry(this.root.position);
        this.callbacks.onHint({
            charge: "Body finca os pés. Saia da faixa marcada!",
            sweep: "Body abre os quatro braços. Recue para fora do arco.",
            volley: "Body ergue os braços. Procure cobertura.",
            slam: "Body ergue os punhos. Agache quando a onda chegar!"
        }[type]);
    }
    // A onda corre pelo chão. Passa por cima de quem está agachado ou atrás das cadeiras.
    updateShock(dt) {
        const { shock } = this;
        if (!shock) return;
        shock.radius += dt * (this.phase === 3 ? 12.5 : 10.5);
        const player = this.player.collider.position;
        this.telegraph.wave(shock.x, shock.z, shock.radius, player.y);
        const distance = Math.hypot(player.x - shock.x, player.z - shock.z);
        if (!shock.done && distance <= shock.radius + 0.4) {
            shock.done = true;
            const covered = this.coverBetween(new Vector3(shock.x, player.y + 0.55, shock.z), player.add(new Vector3(0, 0.55, 0)));
            if (!this.player.isCrouching() && !covered) this.hitPlayer(this.phase === 3 ? 18 : 14);
        }
        if (shock.radius > 19) this.endShock();
    }
    endShock() {
        if (!this.shock) return;
        this.shock = null;
        this.telegraph.wave(0, 0, 0);
    }
    stopThreats() {
        this.telegraph.clear();
        this.endShock();
    }
    // Tomba com o próprio peso em vez de aparecer deitado.
    animateFall(dt) {
        if (this.fallClock < 0) return;
        this.fallClock += dt;
        const t = Math.min(1, this.fallClock / 1.15), drop = t * t;
        const settle = this.fallClock > 1.15 ? Math.sin(Math.min(1, (this.fallClock - 1.15) / 0.45) * Math.PI) * 0.07 : 0;
        this.root.rotation.z = Math.PI / 2 * drop - settle;
        this.root.position.y = 2.2 * drop;
        this.applyVisualPose(this.visualClock, "stunned", 0);
        if (this.fallClock > 1.7) {
            this.root.rotation.z = Math.PI / 2;
            this.fallClock = -1;
        }
    }
    createBalls() {
        const colors = [new Color3(0.8, 0.08, 0.06), new Color3(0.07, 0.45, 0.78), new Color3(0.88, 0.68, 0.05), new Color3(0.36, 0.75, 0.18)];
        return Array.from({ length: 12 }, (_, index) => {
            // Bola de malabares com costura em relevo.
            const pieces = [MeshBuilder.CreateSphere("ball", { diameter: 0.44, segments: 10 }, this.scene)];
            for (const [x, z] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) {
                const band = MeshBuilder.CreateTorus("ball-seam", { diameter: 0.44, thickness: 0.028, tessellation: 20 }, this.scene);
                band.rotation.set(x, 0, z);
                pieces.push(band);
            }
            const ball = joinDetails(`Body-ball-${index}`, pieces, null, this.materials.emissive(`projectile-${index % 4}`, colors[index % 4], 0.6));
            ball.metadata = { dynamicModel: true, constructionLocked: true };
            ball.setEnabled(false);
            return ball;
        });
    }
    updateWindup(dt) {
        const attack = this.pendingAttack;
        attack.remaining -= dt;
        if (attack.remaining > 0) return;
        this.pendingAttack = null;
        this.head.rotation.x = 0;
        // Na última fase, às vezes emenda outro golpe.
        const chain = this.phase === 3 && attack.type !== "volley" && Math.random() < 0.38;
        this.attackTimer = chain ? 0.4 : this.phase === 3 ? 1.3 : 1.75;
        if (attack.type === "charge") {
            this.chargeTarget.copyFrom(attack.target);
            this.charging = true;
        } else if (attack.type === "volley") {
            this.visualRecovery = { type: "volley", elapsed: 0, duration: 0.62 };
            this.spawnProjectileVolley(this.phase === 1 ? 3 : this.phase === 2 ? 4 : 6);
            this.applyVisualPose(this.visualClock, "volley", 1, "strike");
        } else if (attack.type === "slam") {
            this.visualRecovery = { type: "slam", elapsed: 0, duration: 0.8 };
            this.audio.impact(1.3);
            this.shock = { x: this.root.position.x, z: this.root.position.z, radius: 1.6, done: false };
            this.applyVisualPose(this.visualClock, "slam", 1, "strike");
        } else {
            this.visualRecovery = { type: "sweep", elapsed: 0, duration: 0.58 };
            this.fourArmStrike(attack.direction);
            this.applyVisualPose(this.visualClock, "sweep", 1, "strike");
        }
    }
    finishCharge(blocked) {
        this.charging = false;
        this.attackTimer = blocked ? 2.65 : 1.4;
        this.visualRecovery = { type: "charge", elapsed: 0, duration: blocked ? 0.96 : 0.52 };
        this.audio.impact(blocked ? 1.4 : 0.72);
        if (blocked) {
            this.callbacks.onArenaDamage(1);
            this.callbacks.onHint("A investida bateu na cobertura. Body precisa se recompor.");
        }
    }
    coverBetween(from, to, padding = 0) {
        const offset = to.subtract(from);
        const length = offset.length();
        if (length <= 0.001) return false;
        const ray = this.coverRay;
        ray.origin.copyFrom(from);
        ray.direction.copyFrom(offset.scale(1 / length));
        ray.length = length + padding;
        for (const mesh of this.player.getCollisionMeshes()) {
            if (mesh === this.player.collider || !mesh.checkCollisions || !mesh.isEnabled()) continue;
            const { minimumWorld, maximumWorld } = mesh.getBoundingInfo().boundingBox;
            if (!ray.intersectsBoxMinMax(minimumWorld, maximumWorld) || mesh.isDescendantOf(this.root)) continue;
            const pick = mesh.hasThinInstances && mesh.thinInstanceEnablePicking
                ? this.scene.pickWithRay(ray, candidate => candidate === mesh) : ray.intersectsMesh(mesh, true);
            if (pick?.hit && pick.distance <= ray.length) return true;
        }
        return false;
    }
    fourArmStrike(direction) {
        this.audio.impact(0.8);
        const player = this.player.collider.position;
        const offset = player.subtract(this.root.position);
        const horizontal = Math.hypot(offset.x, offset.z);
        const insideArc = offset.x * direction.x + offset.z * direction.z >= horizontal * 0.52;
        if (horizontal < 4.0 && Math.abs(offset.y) < 2 && insideArc
            && !this.coverBetween(this.root.position.add(new Vector3(0, 1.55, 0)), player.add(new Vector3(0, 0.95, 0)))) {
            this.hitPlayer(this.phase === 3 ? 22 : 15);
        }
    }
    spawnProjectileVolley(count) {
        const speed = this.phase === 3 ? 8.8 : 6.6, player = this.player.collider.position;
        const flight = Vector3.Distance(this.root.position, player) / speed;
        const lead = this.player.velocity.scale(Math.min(0.8, flight * 0.65));
        for (let i = 0; i < count; i += 1) {
            const mesh = this.balls.find((ball) => !ball.isEnabled());
            if (!mesh) break;
            const colorIndex = this.balls.indexOf(mesh) % 4;
            mesh.setEnabled(true);
            mesh.position.copyFrom(this.root.position).addInPlaceFromFloats((i - count / 2) * 0.4, 4.2 + Math.sin(i) * 0.4, 0.6);
            // Uma parte mira onde você vai estar e o resto cobre as laterais.
            const target = player.add(new Vector3((i - (count - 1) / 2) * 0.75, 0.9, 0));
            if (i % 2 === 0) target.addInPlaceFromFloats(lead.x, 0, lead.z);
            const velocity = target.subtract(mesh.position).normalize().scale(speed);
            this.projectiles.push({ mesh, velocity, age: 0, colorIndex });
        }
        this.audio.plushCry();
    }
    updateProjectiles(deltaSeconds) {
        for (let index = this.projectiles.length - 1; index >= 0; index -= 1) {
            const projectile = this.projectiles[index];
            projectile.age += deltaSeconds;
            const from = projectile.mesh.position;
            const step = projectile.velocity.scale(deltaSeconds);
            const next = from.add(step);
            const player = this.player.collider.position.add(new Vector3(0, 0.8, 0));
            const t = Math.max(0, Math.min(1, Vector3.Dot(player.subtract(from), step) / step.lengthSquared()));
            const nearest = from.add(step.scale(t));
            const blocked = this.coverBetween(from, next);
            const hit = Vector3.DistanceSquared(nearest, player) < 0.75 ** 2
                && (!blocked || !this.coverBetween(from, nearest));
            projectile.mesh.position.copyFrom(next);
            projectile.mesh.rotation.x += deltaSeconds * (4 + projectile.colorIndex);
            if (hit) this.hitPlayer(8 + projectile.colorIndex * 1.5);
            if (hit || blocked || projectile.age > 6) {
                projectile.mesh.setEnabled(false);
                this.projectiles.splice(index, 1);
            }
        }
    }
    openTacticalWindow() {
        this.tacticalOpen = true;
        const extended = this.extendedReactionWindows ? 1.65 : 1;
        // Só o que serve agora: três escolhas, nenhuma inútil.
        const heal = this.player.health < 88 && this.callbacks.canUseItem();
        this.ui.showTacticalActions([
            this.phase === 2 && !this.stunned ? { id: "environment", label: "VIRAR O REFLETOR" } : { id: "attack", label: "ATACAR" },
            this.phase === 3 ? { id: "react", label: "ESQUIVAR" } : { id: "defend", label: "DEFENDER" },
            heal ? { id: "item", label: "USAR CURATIVO" } : this.phase === 3 ? { id: "environment", label: "ALIMENTAR O FOGO" } : { id: "examine", label: "EXAMINAR" }
        ], (action) => this.performTacticalAction(action));
        this.tacticalDeadline = 3.6 * extended;
    }
    spawnCeilingDebris() {
        const target = this.player.collider.position.add(new Vector3((Math.random() - 0.5) * 5, 0, (Math.random() - 0.5) * 5));
        target.x = Math.max(-15, Math.min(15, target.x));
        target.z = Math.max(145.5, Math.min(170, target.z));
        const mesh = MeshBuilder.CreateBox(`ceiling-debris-${Date.now()}-${this.debris.length}`, {
            width: 0.45 + Math.random() * 0.8,
            height: 0.28 + Math.random() * 0.5,
            depth: 0.45 + Math.random() * 0.8
        }, this.scene);
        mesh.position = new Vector3(target.x, 9.4 + Math.random() * 2.4, target.z);
        mesh.metadata = { dynamicModel: true };
        mesh.material = this.materials.get(Math.random() > 0.45 ? "concrete" : "metal", this.debris.length);
        mesh.isPickable = false;
        const velocity = 1.8 + Math.random() * 2.4, drop = mesh.position.y - 0.35;
        // Tempo de queda, para a marca no chão fechar junto com o impacto.
        this.telegraph.disc({ x: target.x, z: target.z, radius: 1.65, floor: this.player.collider.position.y,
            seconds: (Math.sqrt(velocity * velocity + 21 * drop) - velocity) / 10.5 });
        this.debris.push({
            mesh,
            velocity,
            angularVelocity: new Vector3(Math.random() * 4, Math.random() * 4, Math.random() * 4),
            age: 0
        });
        this.callbacks.onHint("Poeira cai do teto — saia da área!");
    }
    updateDebris(deltaSeconds) {
        for (let index = this.debris.length - 1; index >= 0; index -= 1) {
            const piece = this.debris[index];
            piece.age += deltaSeconds;
            piece.velocity += deltaSeconds * 10.5;
            piece.mesh.position.y -= piece.velocity * deltaSeconds;
            piece.mesh.rotation.addInPlace(piece.angularVelocity.scale(deltaSeconds));
            if (piece.mesh.position.y <= 0.35) {
                if (Vector3.Distance(piece.mesh.position, this.player.collider.position) < 1.65)
                    this.hitPlayer(14);
                this.audio.impact(0.8);
                this.callbacks.onArenaDamage(1);
                piece.mesh.dispose();
                this.debris.splice(index, 1);
            }
            else if (piece.age > 5) {
                piece.mesh.dispose();
                this.debris.splice(index, 1);
            }
        }
    }
    applyDamage(amount, environmental) {
        if (!this.active || this.defeated)
            return;
        if (this.phase === 2 && !environmental && !this.stunned)
            return;
        this.health = Math.max(0, this.health - amount);
        this.ui.setBossHealth(this.health);
        this.root.scaling.setAll(1.12 + Math.sin(performance.now() * 0.03) * 0.04);
        this.audio.impact(0.35);
        if (this.health <= 66 && this.phase === 1)
            this.setPhase(2);
        else if (this.health <= 33 && this.phase === 2)
            this.setPhase(3);
        else if (this.health <= 0)
            this.defeat();
    }
    hitPlayer(amount) {
        if (this.dodgeTime > 0) return;
        const reduced = amount * (1 - Math.min(0.75, this.defense));
        this.player.damage(reduced);
        this.ui.flashDamage(reduced / 20);
        this.audio.impact(0.65);
        this.defense = 0;
    }
    defeat() {
        if (this.defeated)
            return;
        this.defeated = true;
        this.active = false;
        this.ui.hideTacticalActions();
        this.ui.setBossHealth(0);
        this.audio.stopLoop("drone");
        this.fallClock = 0;
        this.fire.igniteAt(this.root.position.add(new Vector3(0, 0.5, 0)), 18, true);
        this.clearHazards();
        window.setTimeout(() => this.callbacks.onDefeated(), 1800);
    }
    clearHazards() {
        this.stopThreats();
        this.projectiles.forEach((projectile) => projectile.mesh.setEnabled(false));
        this.projectiles.length = 0;
        this.debris.forEach((piece) => piece.mesh.dispose());
        this.debris.length = 0;
    }
    animateBody(deltaSeconds) {
        this.visualClock += deltaSeconds;
        const attack = this.pendingAttack;
        if (this.stunned) {
            this.applyVisualPose(this.visualClock, "stunned", 0);
        } else if (attack) {
            this.applyVisualPose(this.visualClock, attack.type,
                1 - Math.max(0, attack.remaining - deltaSeconds) / attack.seconds);
        } else if (this.charging) {
            this.applyVisualPose(this.visualClock, "charge", 1, "strike");
        } else if (this.visualRecovery) {
            const recovery = this.visualRecovery;
            recovery.elapsed += deltaSeconds;
            this.applyVisualPose(this.visualClock, recovery.type, recovery.elapsed / recovery.duration, "recover");
            if (recovery.elapsed >= recovery.duration) this.visualRecovery = null;
        } else {
            this.applyVisualPose(this.visualClock);
        }
    }
    applyVisualPose(time, type = "idle", progress = 0, stage = "windup") {
        const p = Math.min(1, Math.max(0, progress));
        const ease = p * p * (3 - 2 * p);
        const load = stage === "windup" ? ease : 0;
        const release = stage === "strike" ? 1 : stage === "recover" ? (1 - ease) : 0;
        const sway = Math.sin(time * 2.1);
        const churn = type === "charge" && stage === "strike" ? Math.sin(time * 11.2) : 0;
        const sweep = type === "sweep";
        const charge = type === "charge";
        const volley = type === "volley";
        const slam = type === "slam";
        const blind = type === "stunned";
        this.torso.scaling.y = 1.12 + sway * 0.028 - (charge ? load * 0.065 : 0);
        this.torso.rotation.x = slam ? -0.12 * load + 0.26 * release : charge ? 0.10 * load + 0.16 * release : 0;
        this.torso.rotation.z = sway * 0.027 + (sweep ? 0.09 * load - 0.14 * release : churn * 0.065);
        this.head.rotation.set(blind ? -0.46 : charge ? 0.22 * load - 0.28 * release : volley ? -0.28 * load + release * 0.16 : slam ? -0.34 * load + 0.46 * release : 0,
            sweep ? -0.14 * load + 0.18 * release : 0, blind ? 0.14 + sway * 0.065 : sway * 0.039);
        this.jaw.rotation.x = blind ? 0.04 : volley ? 0.19 * load + 0.58 * release : 0.08 + Math.abs(sway) * 0.065 + release * 0.11;
        // Light cloth and hat settle after the heavy shoulder pose. No timing,
        // camera or hitbox is derived from these secondary rotations.
        const ringing = stage === "recover" ? Math.sin(p * Math.PI * 2) * (1-p) : 0;
        this.hat.rotation.x = .07*load + (volley?.14:-.11)*release - .073*ringing;
        this.hat.rotation.z = .26 + sway*.041 + (sweep?.21:.08)*load - .11*release + .12*ringing;
        this.costumeBow.rotation.x = -.10*load - .24*release + ringing*.23;
        this.costumeBow.rotation.z = -.065 + sway*.045 - (sweep?.13:.04)*load + .13*release + ringing*.19;


        for (let i = 0; i < this.arms.length; i += 1) {
            const shoulder = this.arms[i];
            const elbow = this.elbows[i];
            const side = i < 2 ? -1 : 1;
            const upper = i % 2 === 0;
            const baseline = side * (upper ? 0.66 : 0.38);
            let x = Math.sin(time * (this.phase === 3 ? 3.7 : 2.1) + i * 1.4) * 0.12;
            let z = baseline + sway * 0.053, y = 0, bend = upper ? -0.19 : -0.38;
            if (sweep) {
                z += side * ((upper ? 0.78 : 0.68) * load - (upper ? 1.01 : 0.74) * release);
                x -= (upper ? 0.28 : 0.51) * load + (upper ? 1.12 : 0.88) * release;
                y = side * (load * 0.27 - release * 0.52);
                bend -= load * 0.61 - release * 0.22;
            } else if (charge) {
                z += side * (-0.20 * load + 0.19 * release);
                x += (upper ? 0.59 : 0.83) * load - (upper ? 1.02 : 0.61) * release;
                x += (i % 2 ? -1 : 1) * side * churn * 0.24;
                bend -= load * 0.53 + release * 0.19;
            } else if (volley) {
                z += side * ((upper ? 0.34 : 0.18) * load - 0.21 * release);
                x -= (upper ? 1.59 : 0.96) * load + (upper ? 0.91 : 0.65) * release;
                bend -= load * 0.56 - release * 0.37;
            } else if (slam) {
                // Os quatro punhos sobem juntos e descem no mesmo ponto.
                z += side * (0.10 * load - (upper ? 0.62 : 0.34) * release);
                x -= (upper ? 2.75 : 2.35) * load + (upper ? 0.62 : 0.48) * release;
                bend -= load * 0.34 - release * 0.10;
            } else if (blind) {
                z -= side * (upper ? 0.77 : 0.17);
                y = side * -0.32;
                x = upper ? -1.43 : -0.68;
                bend = upper ? -1.18 : -0.72;
            }
            shoulder.rotation.set(x, y, z);
            elbow.rotation.x = bend;
            elbow.rotation.z = (upper ? -1 : 1) * 0.17;
            this.palms[i].rotation.set(.13*load - .23*release + ringing*.27,
                side*(.08*load-.17*release), side*(.04+sway*.041));
        }
    }
    createArms() {
        const positions = [
            new Vector3(-2.1, 4.25, 0),
            new Vector3(-2.0, 2.55, 0.1),
            new Vector3(2.1, 4.25, 0),
            new Vector3(2.0, 2.55, 0.1)
        ];
        positions.forEach((position, index) => {
            const pivot = new TransformNode(`Body-arm-pivot-${index}`, this.scene);
            pivot.parent = this.root;
            pivot.position = position;
            pivot.rotation.z = (index < 2 ? -1 : 1) * (index % 2 ? 0.38 : 0.66);
            pivot.scaling.y = index % 2 ? 0.74 : 1;
            const upper = taperedLimb(`Body-upper-arm-${index}`, this.scene, 2.6, index % 2 ? 0.43 : 0.57);
            upper.parent = pivot;
            upper.position.y = -0.75;
            upper.material = this.fabric;
            upper.checkCollisions = true;
            const forearm = taperedLimb(`Body-forearm-${index}`, this.scene, 2.35, index % 2 ? 0.48 : 0.38);
            const elbow = new TransformNode(`Body-elbow-${index}`, this.scene);
            elbow.parent = pivot;
            elbow.position.set(0, -1.62, -0.06);
            forearm.parent = elbow;
            forearm.position.set(0, -0.73, -0.04);
            forearm.rotation.z = index % 2 ? 0.28 : -0.28;
            forearm.material = this.fabric;
            const hand = sculpt(`Body-hand-${index}`, this.scene, [
                [-0.7, 0, 0], [-0.5, 0.38, 0.34, 0.19], [-0.15, 0.61, 0.53, 0.1],
                [0.28, 0.54, 0.51], [0.49, 0.29, 0.29], [0.57, 0, 0]
            ], 8);
            hand.parent = elbow;
            hand.position.set(index % 2 ? 0.35 : -0.35, -1.93, -0.02);
            hand.scaling = new Vector3(0.85, 1.15, 0.65);
            hand.material = this.fabric;
            const fingers = [-1, 0, 1].map((slot) => {
                const finger = taperedLimb("Body-finger", this.scene, 0.86 - Math.abs(slot) * 0.10, 0.20, 7);
                finger.position.set(slot * 0.30 + 0.12, -0.78, 0.13);
                finger.rotation.set(0.42, 0, slot * 0.20);
                return finger;
            });
            const thumb = taperedLimb("Body-thumb", this.scene, 0.66, 0.19, 7);
            thumb.position.set(index < 2 ? 0.62 : -0.44, -0.30, 0.28);
            thumb.rotation.set(0.5, 0, (index < 2 ? 1 : -1) * 0.75);
            joinDetails(`Body-fingers-${index}`, [...fingers, thumb], hand, this.fabric);
            this.arms.push(pivot);
            this.elbows.push(elbow);
            this.palms.push(hand);
        });
    }
    createLegs() {
        for (const side of [-1, 1]) {
            const leg = taperedLimb(`Body-leg-${side}`, this.scene, 3.2, 0.7);
            leg.parent = this.root;
            leg.position = new Vector3(side * 1.15, 0.7, 0.2);
            leg.rotation.z = side * -0.12;
            leg.material = this.fabric;
            leg.checkCollisions = true;
            const foot = MeshBuilder.CreateSphere(`Body-foot-${side}`, { diameter: 1.5, segments: 10 }, this.scene);
            foot.parent = this.root;
            foot.position = new Vector3(side * 1.22, -0.75, 0.55);
            foot.scaling = new Vector3(0.8, 0.55, 1.3);
            foot.material = this.fabric;
            foot.checkCollisions = true;
            this.legs.push({ leg, foot, side });
        }
    }
    createStitches() {
        const stitches = [];
        for (let i = 0; i < 8; i += 1) {
            const stitch = MeshBuilder.CreateBox("Body-stitch", { width: 0.76 + (i % 3) * 0.08, height: 0.095, depth: 0.08 }, this.scene);
            stitch.position.set((i - 3.5) * 0.055, -1.15 + i * 0.33, -2.13);
            stitch.rotation.z = (i % 2 ? 1 : -1) * 0.31;
            stitches.push(stitch);
        }
        joinDetails("Body-back-stitches", stitches, this.torso, this.materials.solid("Body-thread", new Color3(0.59, 0.37, 0.23), 0.94));
    }
    shortestAngle(from, to) {
        let difference = (to - from + Math.PI) % (Math.PI * 2) - Math.PI;
        if (difference < -Math.PI)
            difference += Math.PI * 2;
        return difference;
    }
}
