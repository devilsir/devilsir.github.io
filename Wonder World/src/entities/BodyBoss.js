import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Ray } from "@babylonjs/core/Culling/ray";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { addContactShadow, fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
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
    projectiles = [];
    debris = [];
    attackTimer = 0;
    phaseTimer = 0;
    tacticalTimer = 0;
    tacticalOpen = false;
    defense = 0;
    spotlightHits = 0;
    chargeTarget = Vector3.Zero();
    charging = false;
    pendingAttack = null;
    coverRay = new Ray(Vector3.Zero(), Vector3.Zero());
    tacticalDeadline = 0;
    defeated = false;
    extendedReactionWindows = false;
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
        this.createArms();
        this.createLegs();
        this.createStitches();
        this.seam = MeshBuilder.CreateBox("Body-burnable-seam", { width: 1.4, height: 2.7, depth: 0.12 }, scene);
        this.seam.parent = this.torso;
        this.seam.position = new Vector3(0, 0.05, -2.04);
        this.seam.material = materials.get("plush", 2);
        this.seam.isPickable = true;
        this.seam.setEnabled(false);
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
        scene.onBeforeRenderObservable.add(() => this.update(scene.metadata?.wonderWorldFrameSeconds ?? scene.getEngine().getDeltaTime() / 1000));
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
        this.setPhase(phase);
        this.ui.showBossUI("BODY");
        this.ui.setBossHealth(this.health);
        this.audio.startHorrorDrone();
        this.callbacks.onHint("Use as fileiras de cadeiras como cobertura.");
    }
    setPhase(phase) {
        this.phase = Math.max(1, Math.min(3, phase));
        this.phaseTimer = 0;
        this.attackTimer = 1.2;
        this.tacticalTimer = 3.5;
        this.spotlightHits = 0;
        this.stunned = false;
        this.charging = false;
        this.pendingAttack = null;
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
            this.root.position.addInPlace(this.player.forward().scale(-1.2));
            this.callbacks.onHint("Você escapa por pouco.");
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
            this.pendingAttack = null;
            this.charging = false;
            this.attackTimer = 1.25;
            for (const projectile of this.projectiles) projectile.mesh.dispose();
            this.projectiles.length = 0;
            return;
        }
        this.phaseTimer += deltaSeconds;
        this.attackTimer -= deltaSeconds;
        this.tacticalTimer -= deltaSeconds;
        this.defense = Math.max(0, this.defense - deltaSeconds * 0.08);
        const playerPosition = this.player.collider.position;
        const toPlayer = playerPosition.subtract(this.root.position);
        toPlayer.y = 0;
        const distance = toPlayer.length();
        const direction = distance > 0.001 ? toPlayer.normalize() : Vector3.Zero();
        const targetRotation = this.pendingAttack?.heading ?? (this.charging ? this.root.rotation.y : Math.atan2(direction.x, direction.z));
        this.root.rotation.y += this.shortestAngle(this.root.rotation.y, targetRotation) * Math.min(1, deltaSeconds * (this.phase === 3 ? 5 : 2.3));
        this.animateBody(deltaSeconds);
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
            const travel = Math.min(distanceLeft, deltaSeconds * (this.phase === 3 ? 10 : 7.4));
            const next = this.root.position.add(offset.normalize().scale(travel));
            const origin = this.root.position.add(new Vector3(0, 1.35, 0));
            const end = next.add(new Vector3(0, 1.35, 0));
            const blocked = this.coverBetween(origin, end, 0.75);
            if (!blocked) this.root.position.copyFrom(next);
            const playerChest = playerPosition.add(new Vector3(0, 0.95, 0));
            const hit = !blocked && Vector3.DistanceSquared(this.root.position, playerPosition) < 2.1 ** 2
                && !this.coverBetween(end, playerChest);
            if (hit) this.hitPlayer(this.phase === 3 ? 26 : 19);
            if (hit || blocked || distanceLeft <= travel + 0.02)
                this.finishCharge(blocked);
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
    chooseAttack(distance, direction) {
        const roll = Math.random();
        const type = distance < 3.5 && roll < 0.62 ? "sweep" : roll < 0.73 ? "volley" : "charge";
        const seconds = (type === "charge" ? 1.15 : type === "sweep" ? 0.72 : 0.9)
            * (this.phase === 3 ? 0.82 : 1) * (this.extendedReactionWindows ? 1.45 : 1);
        const reach = Math.min(distance, this.phase === 3 ? 11 : 9);
        this.pendingAttack = {
            type, seconds, remaining: seconds, direction: direction.clone(),
            heading: Math.atan2(direction.x, direction.z),
            target: this.root.position.add(direction.scale(reach))
        };
        this.audio.plushCry(this.root.position);
        this.callbacks.onHint({
            charge: "Body finca os pés. Saia da linha da investida!",
            sweep: "Body abre os quatro braços. Recuar agora evita a varredura.",
            volley: "Body ergue os braços. Procure cobertura."
        }[type]);
    }
    updateWindup(dt) {
        const attack = this.pendingAttack;
        attack.remaining -= dt;
        const anticipation = Math.min(1, 1 - attack.remaining / attack.seconds);
        this.head.rotation.x = attack.type === "charge" ? anticipation * 0.25 : -anticipation * 0.13;
        this.arms.forEach((arm, index) => {
            arm.rotation.x = anticipation * (attack.type === "sweep" ? -0.96 + index % 2 * 0.48 : -0.57);
            if (attack.type === "sweep") arm.rotation.z += (index < 2 ? -1 : 1) * anticipation * 0.32;
        });
        if (attack.remaining > 0) return;
        this.pendingAttack = null;
        this.head.rotation.x = 0;
        this.attackTimer = this.phase === 3 ? 1.3 : 1.75;
        if (attack.type === "charge") {
            this.chargeTarget.copyFrom(attack.target);
            this.charging = true;
        } else if (attack.type === "volley") {
            this.spawnProjectileVolley(this.phase === 1 ? 3 : this.phase === 2 ? 4 : 6);
        } else {
            this.fourArmStrike(attack.direction);
        }
    }
    finishCharge(blocked) {
        this.charging = false;
        this.attackTimer = blocked ? 2.65 : 1.4;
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
        this.arms.forEach((arm, index) => {
            arm.rotation.x = index % 2 ? -1.2 : 1.2;
        });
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
        const colors = [new Color3(0.8, 0.08, 0.06), new Color3(0.07, 0.45, 0.78), new Color3(0.88, 0.68, 0.05), new Color3(0.36, 0.75, 0.18)];
        for (let i = 0; i < count; i += 1) {
            const colorIndex = i % colors.length;
            const projectile = MeshBuilder.CreateSphere(`Body-projectile-${Date.now()}-${i}`, { diameter: 0.42, segments: 8 }, this.scene);
            projectile.position = this.root.position.add(new Vector3((i - count / 2) * 0.4, 4.2 + Math.sin(i) * 0.4, 0.6));
            projectile.material = this.materials.emissive(`projectile-${colorIndex}`, colors[colorIndex], 1.3);
            projectile.isPickable = false;
            const target = this.player.collider.position.add(new Vector3((i - count / 2) * 0.6, 0.9, 0));
            const velocity = target.subtract(projectile.position).normalize().scale(this.phase === 3 ? 8.5 : 6.3);
            this.projectiles.push({ mesh: projectile, velocity, age: 0, colorIndex });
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
                projectile.mesh.dispose();
                this.projectiles.splice(index, 1);
            }
        }
    }
    openTacticalWindow() {
        this.tacticalOpen = true;
        const extended = this.extendedReactionWindows ? 1.65 : 1;
        this.ui.showTacticalActions([
            { id: "attack", label: "ATACAR" },
            { id: "defend", label: "DEFENDER" },
            { id: "item", label: "USAR ITEM", enabled: this.player.health < 88 && this.callbacks.canUseItem() },
            { id: "examine", label: "EXAMINAR" },
            { id: "environment", label: "AÇÃO AMBIENTAL" },
            { id: "react", label: "REAÇÃO CONTEXTUAL" }
        ], (action) => this.performTacticalAction(action));
        this.tacticalDeadline = 3.6 * extended;
    }
    spawnCeilingDebris() {
        const target = this.player.collider.position.add(new Vector3((Math.random() - 0.5) * 5, 0, (Math.random() - 0.5) * 5));
        target.x = Math.max(-15, Math.min(15, target.x));
        target.z = Math.max(140, Math.min(170, target.z));
        const mesh = MeshBuilder.CreateBox(`ceiling-debris-${Date.now()}-${this.debris.length}`, {
            width: 0.45 + Math.random() * 0.8,
            height: 0.28 + Math.random() * 0.5,
            depth: 0.45 + Math.random() * 0.8
        }, this.scene);
        mesh.position = new Vector3(target.x, 9.4 + Math.random() * 2.4, target.z);
        mesh.material = this.materials.get(Math.random() > 0.45 ? "concrete" : "metal", this.debris.length);
        mesh.isPickable = false;
        this.debris.push({
            mesh,
            velocity: 1.8 + Math.random() * 2.4,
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
        this.root.rotation.z = Math.PI / 2;
        this.root.position.y = 2.2;
        this.fire.igniteAt(this.root.position.add(new Vector3(0, 0.5, 0)), 18, true);
        this.projectiles.forEach((projectile) => projectile.mesh.dispose());
        this.projectiles.length = 0;
        this.debris.forEach((piece) => piece.mesh.dispose());
        this.debris.length = 0;
        window.setTimeout(() => this.callbacks.onDefeated(), 1800);
    }
    animateBody(deltaSeconds) {
        const time = performance.now() * 0.001;
        this.torso.scaling.y = 1.12 + Math.sin(time * 2.2) * 0.035;
        this.head.rotation.z = Math.sin(time * 1.4) * 0.045;
        this.arms.forEach((arm, index) => {
            const speed = this.phase === 3 ? 4.4 : 2.1;
            const rest = (index < 2 ? -1 : 1) * (index % 2 ? 0.38 : 0.66);
            arm.rotation.x += (Math.sin(time * speed + index * 1.4) * 0.3 - arm.rotation.x) * Math.min(1, deltaSeconds * 5);
            arm.rotation.z += (rest + Math.cos(time * speed * 0.8 + index) * 0.13 - arm.rotation.z) * Math.min(1, deltaSeconds * 4);
        });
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
            forearm.parent = pivot;
            forearm.position = new Vector3(0, -2.35, -0.1);
            forearm.rotation.z = index % 2 ? 0.28 : -0.28;
            forearm.material = this.fabric;
            const hand = sculpt(`Body-hand-${index}`, this.scene, [
                [-0.7, 0, 0], [-0.5, 0.38, 0.34, 0.19], [-0.15, 0.61, 0.53, 0.1],
                [0.28, 0.54, 0.51], [0.49, 0.29, 0.29], [0.57, 0, 0]
            ], 8);
            hand.parent = pivot;
            hand.position = new Vector3(index % 2 ? 0.35 : -0.35, -3.55, -0.08);
            hand.scaling = new Vector3(0.85, 1.15, 0.65);
            hand.material = this.fabric;
            this.arms.push(pivot);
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
