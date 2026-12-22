import { canInspectLocker } from "../systems/EnemyNavigation.js";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { addContactShadow, fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
import { JESSE_BOX_EMERGENCE_SECONDS, JESSE_BOX_EXIT_X } from "../world/JesseBox.js";
export class JesseSystem {
    state = "dormant";
    enabled = false;
    suspicion = 0;
    investigationTarget = null;
    scene;
    materials;
    player;
    audio;
    ui;
    noise;
    callbacks;
    collider;
    root;
    torso;
    chest;
    neck;
    head;
    jaw;
    leftArm;
    rightArm;
    leftLeg;
    rightLeg;
    traversalNodes = [];
    debugTarget;
    chaseRoute = [];
    chaseCheckpoint = 0;
    chaseTurn = null;
    chaseTurnRemaining = 0;
    targetNode = null;
    hiddenSpot = null;
    playerHidden = false;
    stateElapsed = 0;
    gait = 0;
    lastVisualX = NaN;
    lastVisualZ = NaN;
    visualStride = 0;
    emergence = 0;
    searchTimer = 0;
    listenTimer = 0;
    falseCueTimer = 14;
    searchRearm = 0;
    investigationTime = 0;
    attackCooldown = 0;
    activeSearch = false;
    simplifiedChase = false;
    visualize = false;
    lastNoiseId = 0;
    tricks = 0;
    unsubscribeNoise = null;
    constructor(scene, materials, player, audio, ui, noise, callbacks) {
        this.scene = scene;
        this.materials = materials;
        this.player = player;
        this.audio = audio;
        this.ui = ui;
        this.noise = noise;
        this.callbacks = callbacks;
        this.collider = MeshBuilder.CreateCapsule("jesse-collider", { height: 4.8, radius: 0.65, tessellation: 10 }, scene);
        this.collider.isVisible = false;
        this.collider.isPickable = false;
        this.collider.checkCollisions = true;
        // Route coordinates refer to the feet, including under the lowered door frames.
        this.collider.ellipsoid = new Vector3(0.62, 1.82, 0.62);
        this.collider.ellipsoidOffset = new Vector3(0, 1.86, 0);
        this.root = new TransformNode("jesse-root", scene);
        this.root.parent = this.collider;
        this.root.position.y = -0.72;
        const cloth = materials.get("plush", 4);
        const brace = materials.solid("jesse-oxidized-brace", new Color3(0.25, 0.20, 0.17), 0.57, 0.48);
        const skin = materials.solid("jesse-cracked-mask", new Color3(0.65, 0.55, 0.44), 0.61);
        this.torso = sculpt("jesse-torso", scene, [
            [-1.55, 0, 0], [-1.23, 0.47, 0.24, -0.14], [-0.42, 0.3, 0.18, -0.11],
            [0.39, 0.45, 0.25, 0.13], [1.18, 0.61, 0.34, 0.02], [1.52, 0, 0, 0.11]
        ], 10, 1);
        this.torso.parent = this.root;
        this.torso.position.y = 4.25;
        this.torso.material = cloth;
        this.chest = sculpt("jesse-chest", scene, [
            [-0.83, 0, 0], [-0.56, 0.36, 0.21], [-0.13, 0.55, 0.36, 0.11],
            [0.32, 0.78, 0.34, -0.06], [0.68, 0.59, 0.25, -0.23], [0.93, 0, 0, -0.38]
        ], 10, 1);
        this.chest.parent = this.root;
        this.chest.position.y = 5.15;
        this.chest.material = cloth;
        this.neck = sculpt("jesse-neck", scene, [
            [-1.15, 0, 0, -.07, -.07], [-1.00, .31, .21, -.046, -.025],
            [-.83, .28, .23, -.02], [-.63, .225, .176, -.03], [-.47, .16, .118, -.06],
            [-.29, .152, .122, -.02], [.12, .129, .104, .06, .045],
            [.35, .174, .148, .08, .08], [.52, .202, .144, .12, .112], [.64, 0, 0, .13, .135]
        ], 8, 1);
        this.neck.parent = this.root;
        this.neck.position.y = 6.6;
        this.neck.material = brace;
        this.head = sculpt("jesse-head", scene, [
            [-0.74, 0, 0], [-0.5, 0.35, 0.26, 0.1, 0.09], [-0.26, 0.46, 0.53, 0.06],
            [-0.02, 0.48, 0.38, 0.03], [0.29, 0.52, 0.42, -0.07],
            [0.53, 0.40, 0.36, -0.11], [0.78, 0.15, 0.20, -0.15], [0.87, 0, 0, -0.19]
        ], 12, 1);
        this.head.parent = this.root;
        this.head.position.y = 7.55;
        this.head.material = skin;
        this.buildMask(skin);
        this.leftArm = this.createLimb("jesse-left-arm", -1, true, 5.3, cloth, brace);
        this.rightArm = this.createLimb("jesse-right-arm", 1, true, 5.3, cloth, brace);
        this.leftLeg = this.createLimb("jesse-left-leg", -1, false, 3.25, cloth, brace);
        this.rightLeg = this.createLimb("jesse-right-leg", 1, false, 3.25, cloth, brace);
        this.createClothingDetails(cloth, brace);
        this.createSpringAndHarness(brace);
        addContactShadow(this.collider, 3.65, 2.25, 0);
        this.debugTarget = MeshBuilder.CreateSphere("jesse-debug-target", { diameter: 0.55, segments: 8 }, scene);
        this.debugTarget.material = materials.emissive("jesse-debug-target-material", new Color3(0.95, 0.15, 0.08), 1.1);
        this.debugTarget.isPickable = false;
        this.debugTarget.isVisible = false;
        this.collider.setEnabled(false);
        this.unsubscribeNoise = this.noise.subscribe((event) => this.hear(event));
    }
    configure(nodes, simplifiedChase) {
        this.traversalNodes.length = 0;
        this.traversalNodes.push(...nodes.map((node) => ({ ...node, position: node.position.clone() })));
        this.simplifiedChase = simplifiedChase;
    }
    startIntroduction(position) {
        this.enabled = true;
        this.activeSearch = false;
        this.collider.setEnabled(true);
        this.collider.position.copyFrom(position);
        this.collider.rotation.y = Math.PI;
        this.emergence = 0;
        this.setState("emerging");
        this.applyVisualPose(0, "emerging", 0, 0);
        this.audio.startJesseMelody("slow", position);
    }
    startChase(route, checkpoint = 0) {
        if (this.state === "emerging") this.completeBoxExit();
        this.enabled = true;
        this.activeSearch = false;
        this.chaseRoute = route.map((point) => point.clone());
        this.chaseCheckpoint = Math.max(0, Math.min(route.length - 1, checkpoint));
        this.chaseTurn = null;
        this.chaseTurnRemaining = 0;
        this.collider.setEnabled(true);
        if (this.state === "dormant" || this.state === "disabled")
            this.spawnBehindPlayer();
        this.setState("chasing");
        this.audio.startJesseChase();
    }
    beginExploration() {
        this.enabled = true;
        this.activeSearch = true;
        this.audio.stopJesseChase();
        this.audio.stopJesseMelody();
        this.investigationTarget = null;
        this.targetNode = null;
        this.setState("dormant");
        this.collider.setEnabled(false);
        this.searchRearm = this.investigationTime = 0;
        this.falseCueTimer = 10 + Math.random() * 8;
    }
    setPlayerHidden(hidden, spot) {
        this.playerHidden = hidden;
        this.hiddenSpot = spot?.clone() ?? null;
        if (!hidden && this.state === "reaching")
            this.setState("searching");
    }
    forceSearch(position) {
        if (!this.activeSearch)
            this.beginExploration();
        this.investigationTarget = position.clone();
        this.investigationTime = 0;
        if (!this.spawnForInvestigation(position)) return;
        this.setState("investigating");
        this.audio.startJesseMelody("danger", this.collider.position);
    }
    update(deltaSeconds) {
        if (!this.enabled)
            return;
        this.stateElapsed += deltaSeconds;
        this.searchRearm = Math.max(0, this.searchRearm - deltaSeconds);
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaSeconds);
        this.gait += deltaSeconds * (this.state === "chasing" ? 9.5 : 5.2);
        if (this.state === "emerging")
            this.updateEmergence(deltaSeconds);
        else if (this.state === "chasing")
            this.updateChase(deltaSeconds);
        else if (this.state === "investigating")
            this.updateInvestigation(deltaSeconds);
        else if (this.state === "searching")
            this.updateSearch(deltaSeconds);
        else if (this.state === "listening")
            this.updateListening(deltaSeconds);
        else if (this.state === "reaching")
            this.updateReaching(deltaSeconds);
        else if (this.state === "retreating")
            this.updateRetreat(deltaSeconds);
        else if (this.state === "dormant")
            this.updateDormant(deltaSeconds);
        this.animateRig(deltaSeconds);
        this.debugTarget.isVisible = this.visualize && Boolean(this.investigationTarget);
        if (this.investigationTarget)
            this.debugTarget.position.copyFrom(this.investigationTarget);
    }
    resetChase(position, checkpoint) {
        this.collider.position.copyFrom(position);
        this.collider.setEnabled(true);
        this.chaseTurn = null;
        this.chaseTurnRemaining = 0;
        this.chaseCheckpoint = checkpoint;
        this.investigationTarget = null;
        this.attackCooldown = 1.4;
        this.setState("chasing");
        this.audio.startJesseChase();
    }
    stop() {
        this.enabled = false;
        this.activeSearch = false;
        this.collider.setEnabled(false);
        this.audio.stopJesseChase();
        this.audio.stopJesseMelody();
        this.setState("disabled");
    }
    showFearRetreat(position, exit) {
        this.enabled = true;
        this.activeSearch = false;
        this.playerHidden = false;
        this.hiddenSpot = null;
        this.investigationTarget = null;
        this.collider.setEnabled(true);
        this.collider.position.copyFrom(position);
        this.targetNode = { id: "mimic-fear-exit", position: exit.clone(), room: "maya", entrance: true };
        this.setFoldedPose(0.28);
        this.faceToward(exit, 1);
        this.audio.stopJesseChase();
        this.audio.stopJesseMelody();
        this.setState("retreating");
    }
    toggleVisualization() {
        this.visualize = !this.visualize;
        this.debugTarget.isVisible = this.visualize && Boolean(this.investigationTarget);
        this.collider.isVisible = this.visualize;
        this.collider.showBoundingBox = this.visualize;
        return this.visualize;
    }
    inspect() {
        return `jesse state=${this.state} suspicion=${this.suspicion.toFixed(2)} target=${this.investigationTarget?.toString() ?? "none"} hidden=${this.playerHidden} tricks=${this.tricks}`;
    }
    hear(event) {
        if (!this.activeSearch || this.searchRearm > 0 || this.state === "retreating"
            || this.state === "listening" || this.state === "reaching" || event.id === this.lastNoiseId)
            return;
        this.lastNoiseId = event.id;
        const origin = this.collider.isEnabled() ? this.collider.position : this.closestEntrance(event.position)?.position ?? event.position;
        const obstructed = this.callbacks.isPathObstructed(origin, event.position);
        const perceived = this.noise.perceivedIntensity(event, origin, obstructed);
        const threshold = Math.max(0.18, 0.52 - this.suspicion * 0.08);
        if (perceived < threshold && event.category !== "alarm")
            return;
        this.investigationTarget = event.position.clone();
        this.suspicion = Math.min(5, this.suspicion + event.intensity * 0.18);
        if (!this.collider.isEnabled() && !this.spawnForInvestigation(event.position)) return;
        if (this.state === "dormant" || this.state === "searching") {
            this.investigationTime = 0;
            this.setState("investigating");
        }
        this.audio.startJesseMelody(perceived > 0.7 ? "danger" : "distant", this.collider.position);
    }
    updateEmergence(deltaSeconds) {
        this.emergence = Math.min(1, this.emergence + deltaSeconds / JESSE_BOX_EMERGENCE_SECONDS);
        if (this.emergence >= 1) {
            this.completeBoxExit();
            this.ui.showSoundCaption("molas estalam como ossos compridos");
            this.setState("chasing");
            this.audio.stopJesseMelody();
            this.audio.startJesseChase();
        }
    }
    updateChase(deltaSeconds) {
        const playerPosition = this.player.collider.position;
        const routeTarget = this.chaseRoute[Math.min(this.chaseRoute.length - 1, this.chaseCheckpoint + 1)] ?? playerPosition;
        if (Vector3.Distance(playerPosition, routeTarget) < 5.5 && this.chaseCheckpoint < this.chaseRoute.length - 1) {
            this.chaseCheckpoint += 1;
            this.callbacks.onChaseCheckpoint(this.chaseCheckpoint);
        }
        const anticipation = this.player.forward().scale(-1.4);
        if (this.callbacks.getChaseTurn) {
            this.chaseTurnRemaining -= deltaSeconds;
            if (this.chaseTurnRemaining <= 0) {
                this.chaseTurnRemaining = 0.1;
                this.chaseTurn = this.callbacks.getChaseTurn(this.collider.position, playerPosition);
            }
        }
        const target = this.chaseTurn ?? (Vector3.DistanceSquared(this.collider.position, playerPosition) < 4 ** 2
            ? playerPosition : playerPosition.add(anticipation));
        const speed = this.simplifiedChase ? 5.9 : 7.4 + Math.min(1.3, this.chaseCheckpoint * 0.22);
        this.moveToward(target, speed, deltaSeconds);
        this.faceToward(target, deltaSeconds * 8);
        const distance = Vector3.Distance(this.collider.position, playerPosition);
        if (distance < 1.45 && this.attackCooldown <= 0 && !this.callbacks.isPathObstructed?.(this.collider.position, playerPosition)) {
            this.attackCooldown = 2;
            this.callbacks.onCaught("chase");
        }
        else if (distance > 26) {
            const recoveryPoint = this.callbacks.getChaseRecoveryPoint?.(playerPosition)
                ?? this.closestBehindNode(playerPosition)?.position;
            if (recoveryPoint && Vector3.Distance(recoveryPoint, playerPosition) > 12
                && this.outOfSight(recoveryPoint) && this.outOfSight(this.collider.position)) {
                this.collider.position.copyFrom(recoveryPoint);
                this.chaseTurn = null;
                this.chaseTurnRemaining = 0;
            }
        }
    }
    updateInvestigation(deltaSeconds) {
        this.investigationTime += deltaSeconds;
        if (!this.investigationTarget || this.investigationTime >= 7
            || Vector3.DistanceSquared(this.investigationTarget, this.player.collider.position) > 23 ** 2) {
            this.investigationTarget = null;
            this.setState("retreating");
            return;
        }
        const distance = Math.hypot(this.collider.position.x - this.investigationTarget.x,
            this.collider.position.z - this.investigationTarget.z);
        if (distance > 1.8 || this.callbacks.isPathObstructed?.(this.collider.position, this.investigationTarget)) {
            this.moveToward(this.investigationTarget, 5.1 + this.suspicion * 0.22, deltaSeconds);
            this.faceToward(this.investigationTarget, deltaSeconds * 5);
            return;
        }
        this.searchTimer = 4.2 + this.suspicion * 0.45;
        this.listenTimer = 2.2;
        this.setState(this.canCheckLocker() && Vector3.Distance(this.hiddenSpot, this.investigationTarget) < 5 ? "listening" : "searching");
    }
    canCheckLocker() {
        return this.playerHidden && canInspectLocker(this.collider.position, this.hiddenSpot,
            (from, to) => this.callbacks.isPathObstructed?.(from, to));
    }
    updateSearch(deltaSeconds) {
        this.searchTimer -= deltaSeconds;
        if (this.canCheckLocker()) {
            this.listenTimer = 2.2;
            this.setState("listening");
            return;
        }
        if (!this.playerHidden && Vector3.Distance(this.collider.position, this.player.collider.position) < 2.3
            && this.attackCooldown <= 0 && !this.callbacks.isPathObstructed?.(this.collider.position, this.player.collider.position)) {
            this.callbacks.onCaught("search");
            this.attackCooldown = 2;
            return;
        }
        if (this.searchTimer <= 0) {
            this.investigationTarget = null;
            this.setState("retreating");
        }
    }
    updateListening(deltaSeconds) {
        this.listenTimer -= deltaSeconds;
        if (!this.canCheckLocker()) {
            this.setState("searching");
            return;
        }
        if (this.listenTimer <= 0) {
            const chance = Math.min(0.72, 0.16 + this.suspicion * 0.08 + this.tricks * 0.1);
            if (Math.random() < chance && this.hiddenSpot) {
                this.ui.showSoundCaption("dedos raspam a borda do esconderijo");
                this.setState("reaching");
            }
            else {
                this.tricks += 1;
                this.setState("retreating");
            }
        }
    }
    updateReaching(deltaSeconds) {
        if (this.hiddenSpot) {
            this.faceToward(this.hiddenSpot, deltaSeconds * 7);
        }
        if (!this.canCheckLocker()) {
            this.setState("searching");
            return;
        }
        if (this.stateElapsed > 2.1 && this.attackCooldown <= 0 && this.canCheckLocker()) {
            this.attackCooldown = 3;
            this.callbacks.onCaught("search");
            if (this.state === "reaching") this.setState("retreating");
        }
    }
    updateRetreat(deltaSeconds) {
        const node = this.targetNode ?? this.closestEntrance(this.collider.position);
        if (!node) {
            this.collider.setEnabled(false);
            this.setState("dormant");
            return;
        }
        this.targetNode = node;
        this.moveToward(node.position, 4.7, deltaSeconds);
        if (Vector3.Distance(this.collider.position, node.position) < 1.1 || this.stateElapsed > 8) {
            this.collider.setEnabled(false);
            this.targetNode = null;
            this.setState("dormant");
            this.audio.stopJesseMelody();
        }
    }
    updateDormant(deltaSeconds) {
        if (!this.activeSearch)
            return;
        this.falseCueTimer -= deltaSeconds;
        if (this.falseCueTimer <= 0) {
            this.falseCueTimer = Math.max(7, 16 - this.suspicion) + Math.random() * 9;
            const cueNode = this.traversalNodes[Math.floor(Math.random() * Math.max(1, this.traversalNodes.length))];
            if (cueNode) {
                this.audio.playJesseFalseCue(cueNode.position);
                this.ui.showSoundCaption("uma melodia incompleta ecoa no corredor");
            }
        }
    }
    moveToward(target, speed, deltaSeconds) {
        if (this.activeSearch && this.callbacks.searchWaypoint) {
            const waypoint = this.callbacks.searchWaypoint(this.collider.position, target);
            if (waypoint) target = new Vector3(waypoint.x, 0, waypoint.z);
        }
        const direction = target.subtract(this.collider.position);
        direction.y = 0;
        const distance = direction.length();
        if (distance < 0.05)
            return;
        direction.normalize();
        const movement = direction.scale(Math.min(distance, speed * deltaSeconds));
        this.collider.surroundingMeshes = this.player.getCollisionMeshes();
        const previousY = this.collider.position.y;
        this.collider.moveWithCollisions(movement);
        this.collider.position.y = previousY;
    }
    faceToward(target, amount) {
        if (this.activeSearch && this.callbacks.searchWaypoint) {
            const waypoint = this.callbacks.searchWaypoint(this.collider.position, target);
            if (waypoint) target = new Vector3(waypoint.x, 0, waypoint.z);
        }
        const direction = target.subtract(this.collider.position);
        const desired = Math.atan2(direction.x, direction.z);
        let delta = desired - this.collider.rotation.y;
        while (delta > Math.PI)
            delta -= Math.PI * 2;
        while (delta < -Math.PI)
            delta += Math.PI * 2;
        this.collider.rotation.y += delta * Math.min(1, amount);
    }
    animateRig(deltaSeconds) {
        const { x, z } = this.collider.position;
        const dx = x - this.lastVisualX, dz = z - this.lastVisualZ;
        const distance = Math.sqrt(dx * dx + dz * dz);
        const stride = Number.isFinite(distance) && distance < 1.6
            ? Math.min(1, distance / Math.max(0.001, deltaSeconds * 4.4)) : 0;
        this.lastVisualX = x;
        this.lastVisualZ = z;
        const blend = 1 - Math.exp(-deltaSeconds * 15);
        this.visualStride += (stride - this.visualStride) * blend;
        if (this.state === "emerging") {
            this.applyVisualPose(this.stateElapsed, this.state, this.gait, this.emergence);
        } else {
            const strength = this.state === "reaching" && this.hiddenSpot ? Math.min(1, this.stateElapsed / 1.7) : this.visualStride;
            this.applyVisualPose(this.stateElapsed, this.state, this.gait, strength, blend);
            // Fold under low service ceilings while keeping the feet on the route.
            const lowPassage = z >= 609 && z < 954;
            if (lowPassage) {
                this.root.scaling.setAll(.61);
                this.root.position.y = -.44 + this.visualStride * .05;
            }
        }
    }
    completeBoxExit() {
        // Only the visual rig is lifted through the opening. Re-anchor its
        // existing collider at the landing spot before normal chase collisions.
        this.applyVisualPose(this.stateElapsed, "emerging", 0, 1);
        const side = this.root.position.x;
        const heading = this.collider.rotation.y;
        this.collider.position.x += side * Math.cos(heading);
        this.collider.position.z -= side * Math.sin(heading);
        this.root.position.x = 0;
    }
    applyBoxEmergence(progress) {
        const ramp = (start, end) => {
            const p = Math.min(1, Math.max(0, (progress - start) / (end - start)));
            return p * p * (3 - 2 * p);
        };
        const rise = ramp(0.10, 0.53);
        const across = ramp(0.54, 0.80);
        const descend = ramp(0.78, 0.97);
        const extend = ramp(0.82, 1);
        const carry = Math.sin(across * Math.PI);
        this.setFoldedPose(1 - extend);
        // Sideways motion waits until the compact figure is entirely above the rim.
        this.root.position.x = across > 0 ? JESSE_BOX_EXIT_X * across : 0;
        this.root.position.y = -1.08 + 0.36 * extend + 4.82 * rise * (1 - descend);
        const widen = ramp(0.89, 1);
        this.root.scaling.x = 0.55 + 0.45 * widen;
        this.root.scaling.z = 0.54 + 0.46 * widen;
        const elbowTuck = 0.2 + (1 - extend) * (1 - ramp(0.75, 0.86)) * 1.15;
        this.leftArm.root.rotation.z = -elbowTuck;
        this.rightArm.root.rotation.z = elbowTuck;
        this.root.rotation.set(0.08 * (1 - extend) - carry * 0.12, carry * -0.18, carry * -0.20);
        this.torso.rotation.z = carry * 0.13;
        this.head.rotation.y = carry * 0.28;
        this.head.rotation.z = (1 - extend) * 0.12;
        this.jaw.rotation.x = Math.sin(rise * Math.PI * 0.75) * (1 - extend) * 0.40;
        this.leftLeg.extremity.rotation.x = 0;
        this.rightLeg.extremity.rotation.x = 0;
    }
    applyVisualPose(time, state = "searching", gaitPhase = time * 8.5, strength = 1, blend = 1) {
        const weight = Math.min(1, Math.max(0, strength));
        const animate = (node, key, target) => { node[key] += (target - node[key]) * blend; };
        if (state === "emerging") {
            this.applyBoxEmergence(weight);
            return;
        }
        const chase = state === "chasing";
        const retreat = state === "retreating";
        const locomotion = chase || retreat || state === "investigating";
        const listening = state === "listening";
        const reaching = state === "reaching";
        const step = locomotion ? Math.sin(gaitPhase) * weight : 0;
        const stride = locomotion ? weight : 0;
        const reach = reaching ? weight * weight * (3 - 2 * weight) : 0;
        const jerk = Math.sin(time * 3.5);
        this.root.position.x = 0;
        animate(this.root.scaling, "x", 1);
        animate(this.root.scaling, "y", 1);
        animate(this.root.scaling, "z", 1);
        animate(this.root.position, "y", -0.72 + (locomotion ? Math.abs(step) * 0.19 : Math.sin(time * 2.4) * 0.02) - reach * 0.12);
        animate(this.root.rotation, "x", (chase ? 0.23 : retreat ? 0.13 : 0.025) + reach * 0.25);
        animate(this.root.rotation, "y", step * 0.13 + reach * 0.28);
        animate(this.root.rotation, "z", -step * 0.047 - reach * 0.11);
        animate(this.torso.rotation, "z", step * 0.10 + (listening ? -0.09 : reach * -0.11));
        animate(this.head.rotation, "x", chase ? -0.24 : listening ? 0.12 : -0.15 * reach);
        animate(this.head.rotation, "y", listening ? 0.26 + jerk * 0.055 : locomotion ? -step * 0.16 : Math.sin(time * 1.35) * 0.25);
        animate(this.head.rotation, "z", listening ? 0.30 + jerk * 0.083 : reach * -0.18 + step * -0.085);
        animate(this.jaw.rotation, "x", chase ? 0.28 + Math.abs(step) * 0.34 : reach * 0.42 + 0.035 + jerk * 0.025);

        const armSwing = step * (chase ? 0.78 : 0.43);
        animate(this.leftArm.root.rotation, "x", 0.08 + armSwing - reach * 0.36);
        animate(this.rightArm.root.rotation, "x", -0.13 - armSwing - reach * 1.62);
        animate(this.leftArm.root.rotation, "z", -0.20 - stride * 0.11 - reach * 0.36);
        animate(this.rightArm.root.rotation, "z", 0.20 + stride * 0.16 - reach * 0.20);
        animate(this.leftArm.joint.rotation, "x", -0.21 - Math.max(0, -step) * 0.81 - reach * 0.47);
        animate(this.rightArm.joint.rotation, "x", -0.37 - Math.max(0, step) * 0.73 - reach * 0.21);
        const legSwing = step * (chase ? 0.78 : 0.48);
        animate(this.leftLeg.root.rotation, "x", -legSwing - stride * 0.11);
        animate(this.rightLeg.root.rotation, "x", legSwing - stride * 0.11);
        animate(this.leftLeg.joint.rotation, "x", 0.06 + Math.max(0, -step) * 0.92 + stride * 0.18);
        animate(this.rightLeg.joint.rotation, "x", 0.06 + Math.max(0, step) * 0.92 + stride * 0.18);
        animate(this.leftLeg.extremity.rotation, "x", -0.11 + Math.max(0, step) * 0.30);
        animate(this.rightLeg.extremity.rotation, "x", -0.11 + Math.max(0, -step) * 0.30);
    }
    setState(state) {
        if (this.state === state)
            return;
        if (state === "retreating") this.searchRearm = 7;
        if (state === "dormant" && this.state === "retreating") {
            this.searchRearm = Math.max(this.searchRearm, 3.8);
            this.investigationTarget = null;
        }
        this.state = state;
        this.stateElapsed = 0;
        this.callbacks.onStateChanged(state);
    }
    spawnForInvestigation(target) {
        const node = this.chooseHiddenEntrance(target);
        if (node) {
            this.collider.position.copyFrom(node.position);
            this.targetNode = node;
        }
        else return false;
        this.collider.setEnabled(true);
        return true;
    }
    spawnBehindPlayer() {
        const node = this.closestBehindNode(this.player.collider.position);
        this.collider.position.copyFrom(node?.position ?? this.player.collider.position.subtract(this.player.forward().scale(14)));
        this.collider.setEnabled(true);
    }
    outOfSight(point) {
        const offset = point.subtract(this.player.camera.globalPosition);
        return Vector3.Dot(this.player.forward(), offset.normalize()) < .3
            || Boolean(this.callbacks.isPathObstructed?.(this.player.collider.position, point));
    }
    chooseHiddenEntrance(target) {
        const cameraPosition = this.player.camera.globalPosition;
        const candidates = this.traversalNodes.filter((node) => {
            if (!node.entrance)
                return false;
            const toNode = node.position.subtract(cameraPosition);
            const distance = toNode.length();
            if (distance < 10 || distance > 45)
                return false;
            toNode.normalize();
            return Vector3.Distance(node.position, target) < 36 && this.outOfSight(node.position);
        });
        return candidates.sort((a, b) => Vector3.Distance(a.position, target) - Vector3.Distance(b.position, target))[0] ?? null;
    }
    closestEntrance(position) {
        return this.traversalNodes
            .filter((node) => node.entrance)
            .sort((a, b) => Vector3.Distance(a.position, position) - Vector3.Distance(b.position, position))[0] ?? null;
    }
    closestBehindNode(position) {
        const forward = this.player.forward();
        return this.traversalNodes
            .filter((node) => {
            const direction = node.position.subtract(position);
            const distance = direction.length();
            if (distance < 10 || distance > 32)
                return false;
            direction.normalize();
            return Vector3.Dot(forward, direction) < -0.15;
        })
            .sort((a, b) => Vector3.Distance(a.position, position) - Vector3.Distance(b.position, position))[0] ?? null;
    }
    createLimb(name, side, arm, baseY, cloth, brace) {
        const root = new TransformNode(`${name}-root`, this.scene);
        root.parent = this.root;
        root.position = new Vector3(side * (arm ? 0.72 : 0.32), baseY, 0);
        root.rotation.z = side * (arm ? 0.2 : 0.04);
        const upper = taperedLimb(`${name}-upper`, this.scene, arm ? 2.39 : 1.31, arm ? 0.28 : 0.27);
        upper.parent = root;
        upper.position.y = -(arm ? 1.06 : 0.60);
        upper.material = cloth;
        const joint = MeshBuilder.CreatePolyhedron(`${name}-joint`, { type: 1, size: arm ? 0.24 : 0.28 }, this.scene);
        joint.parent = root;
        joint.position.y = -(arm ? 2.08 : 1.19);
        joint.material = brace;
        const lower = taperedLimb(`${name}-lower`, this.scene, arm ? 2.20 : 1.33, arm ? 0.20 : 0.215);
        lower.parent = joint;
        lower.position.y = -(arm ? 1.06 : 0.60);
        joint.rotation.x = arm ? -0.12 : 0.08;
        lower.material = cloth;
        const extremity = arm ? taperedLimb(`${name}-hand`, this.scene, 0.84, 0.26)
            : sculpt(`${name}-foot`, this.scene, [
                [-0.16, 0, 0], [-0.15, 0.25, 0.5, 0, 0.13], [0.025, 0.21, 0.46, 0.03, 0.08],
                [0.13, 0.18, 0.22], [0.18, 0, 0]
            ], 8, 1);
        extremity.parent = lower;
        extremity.position.y = arm ? -1.05 : -0.57;
        extremity.position.z = arm ? 0.08 : 0.32;
        extremity.material = brace;
        if (arm) {
            const fingers = [];
            for (let index = 0; index < 4; index += 1) {
                const finger = taperedLimb("jesse-hook-finger", this.scene, 0.66 + index * 0.085, 0.06, 6);
                finger.position.set((index - 1.5) * 0.115, -0.52, 0.03);
                finger.rotation.set(-0.25 - index * 0.12, 0, (index - 1.5) * 0.19);
                fingers.push(finger);
            }
            joinDetails(`${name}-hooks`, fingers, extremity, brace);
        }
        return { root, upper, joint, lower, extremity, side, baseY };
    }
    createClothingDetails(cloth, brace) {
        const collar = sculpt("jesse-torn-ruff", this.scene, [
            [-0.26, 0, 0], [-0.15, 0.77, 0.39, -0.09], [-0.01, 0.86, 0.37, -0.15],
            [0.09, 0.58, 0.28, 0.07], [0.24, 0.23, 0.18], [0.29, 0, 0]
        ], 9, 1);
        fittedMesh(collar, this.root, cloth, 0.1, 6.13, 0);
        collar.rotation.z = -0.19;
        const ribs = [];
        for (let index = 0; index < 5; index += 1) {
            const rib = MeshBuilder.CreateBox("jesse-brace", { width: 0.10, height: 0.53 + index % 3 * 0.1, depth: 0.095 }, this.scene);
            rib.position.set((index % 2 ? -1 : 1) * (0.14 + index * 0.035), 0.42 - index * 0.21, 0.29 + index * 0.01);
            rib.rotation.z = (index % 2 ? -1 : 1) * (0.31 + index * 0.15);
            ribs.push(rib);
        }
        joinDetails("jesse-exposed-braces", ribs, this.chest, brace);
        const binding = this.materials.solid("jesse-ruff-binding", new Color3(0.39, 0.22, 0.19), 0.95);
        const strips = [];
        for (const [x, y, z, height, tilt] of [[-0.54, -0.19, 0.29, 0.40, -0.45], [-0.26, -0.22, 0.35, 0.59, 0.20], [0.13, -0.16, 0.35, 0.37, -0.13], [0.40, -0.16, 0.29, 0.29, 0.46]]) {
            const strip = MeshBuilder.CreateBox("jesse-ruff-strip", { width: 0.13, height, depth: 0.052 }, this.scene);
            strip.position.set(x, y, z);
            strip.rotation.z = tilt;
            strips.push(strip);
        }
        joinDetails("jesse-frayed-ruff-binding", strips, collar, binding);
    }
    createSpringAndHarness(brace) {
        const springs = [];
        for (let i = 0; i < 7; i += 1) {
            const coil = MeshBuilder.CreateTorus("jesse-neck-spring-loop", {
                diameter: 0.39 + Math.abs(i - 3) * 0.033, thickness: 0.045, tessellation: 8
            }, this.scene);
            coil.position.set((i - 3) * 0.013, -0.51 + i * 0.125, 0.02 + i * 0.009);
            coil.rotation.x = -0.30;
            springs.push(coil);
        }
        joinDetails("jesse-crushed-clockwork-spring", springs, this.neck, brace);
        const harness = this.materials.solid("jesse-showman-oxblood", new Color3(0.41, 0.13, 0.135), 0.92);
        const straps = [];
        for (const [x, y, z, length, tilt] of [[-0.31, 0.08, 0.37, 1.15, -0.41], [0.24, 0.07, 0.38, 1.19, 0.31], [0, -0.52, 0.23, 0.66, 1.42]]) {
            const strap = MeshBuilder.CreateBox("jesse-rotted-harness-strap", { width: 0.18, height: length, depth: 0.08 }, this.scene);
            strap.position.set(x, y, z);
            strap.rotation.z = tilt;
            straps.push(strap);
        }
        joinDetails("jesse-frayed-showman-harness", straps, this.chest, harness);
        const chips = [];
        for (const [x, y, z, tilt] of [[-0.086, 0.55, 0.37, -0.12], [0.065, 0.48, 0.39, 0.53], [0.117, 0.38, 0.42, -0.33], [0.35, 0.06, 0.29, -0.63], [0.27, -0.045, 0.38, 0.46]]) {
            const seam = MeshBuilder.CreateBox("jesse-mask-fault", { width: 0.03, height: 0.17, depth: 0.023 }, this.scene);
            seam.position.set(x, y, z);
            seam.rotation.z = tilt;
            chips.push(seam);
        }
        joinDetails("jesse-split-harlequin-mask", chips, this.head, harness);
    }
    buildMask(skin) {
        const cavities = [];
        for (const side of [-1, 1]) {
            const socket = MeshBuilder.CreateSphere("jesse-eye-socket", { diameter: side < 0 ? 0.35 : 0.29, segments: 8 }, this.scene);
            socket.position.set(side * 0.21 - 0.045, side < 0 ? 0.228 : 0.17, 0.365);
            socket.scaling.set(side < 0 ? 0.82 : 1, 1.3, 0.45);
            socket.rotation.z = side * 0.33;
            cavities.push(socket);
        }
        const mouth = MeshBuilder.CreateSphere("jesse-mouth-cavity", { diameter: 0.77, segments: 8 }, this.scene);
        mouth.position.set(0.06, -0.33, 0.48);
        mouth.scaling.set(1, 0.6, 0.38);
        mouth.rotation.z = 0.24;
        cavities.push(mouth);
        joinDetails("jesse-mask-cavities", cavities, this.head,
            this.materials.solid("jesse-mask-black", new Color3(0.025, 0.009, 0.014), 0.94));
        const clasps = [];
        for (const [x, y, z, tilt] of [[-0.31, 0.394, 0.28, -0.34], [-0.37, 0.295, 0.28, -0.56], [0.35, -0.12, 0.29, 0.51]]) {
            const clasp = MeshBuilder.CreateBox("jesse-mask-clasp", { width: 0.13, height: 0.045, depth: 0.059 }, this.scene);
            clasp.position.set(x, y, z);
            clasp.rotation.z = tilt;
            clasps.push(clasp);
        }
        joinDetails("jesse-mismatched-mask-clasps", clasps, this.head,
            this.materials.solid("jesse-mask-fastener", new Color3(0.39, 0.32, 0.23), 0.64, .37));
        const lens = MeshBuilder.CreateSphere("jesse-one-good-eye", { diameter: 0.095, segments: 7 }, this.scene);
        fittedMesh(lens, this.head, this.materials.emissive("jesse-eye-pin", new Color3(0.87, 0.25, 0.13), 0.51), 0.158, 0.157, 0.443);
        this.jaw = fittedMesh(sculpt("jesse-jaw", this.scene, [
            [-0.27, 0, 0], [-0.18, 0.24, 0.17, 0.095], [-0.02, 0.38, 0.21, 0.055],
            [0.115, 0.29, 0.18, -0.075], [0.16, 0, 0, -0.12]
        ], 8, 1), this.head, skin, 0.03, -0.47, 0.45);
        const teeth = [];
        for (let index = 0; index < 6; index += 1) {
            const tooth = MeshBuilder.CreateCylinder("jesse-tooth", { height: 0.1 + index % 3 * 0.038, diameterTop: 0.06, diameterBottom: 0.075, tessellation: 5 }, this.scene);
            tooth.position.set((index - 2.5) * 0.11, 0.11 + index * 0.012, 0.2 - Math.abs(index - 3) * 0.018);
            tooth.rotation.z = index % 2 ? -0.28 : 0.23;
            teeth.push(tooth);
        }
        joinDetails("jesse-jaw-teeth", teeth, this.jaw, skin);
    }
    setFoldedPose(amount) {
        this.root.scaling.y = 0.45 + (1 - amount) * 0.55;
        this.leftArm.root.rotation.x = -2.15 * amount;
        this.rightArm.root.rotation.x = -2.55 * amount;
        this.leftArm.root.rotation.z = -0.2 - amount * 1.15;
        this.rightArm.root.rotation.z = 0.2 + amount * 1.15;
        this.leftArm.joint.rotation.x = -2.2 * amount;
        this.rightArm.joint.rotation.x = -2.05 * amount;
        this.leftLeg.root.rotation.x = 1.85 * amount;
        this.rightLeg.root.rotation.x = 2.15 * amount;
        this.leftLeg.joint.rotation.x = 2.25 * amount;
        this.rightLeg.joint.rotation.x = 2.05 * amount;
        this.head.rotation.x = -0.72 * amount;
    }
}
