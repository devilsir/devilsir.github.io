import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { addContactShadow, fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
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
        this.collider.ellipsoid = new Vector3(0.62, 2.25, 0.62);
        this.root = new TransformNode("jesse-root", scene);
        this.root.parent = this.collider;
        this.root.position.y = -2.35;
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
            [-0.69, 0, 0], [-0.52, 0.24, 0.18], [-0.29, 0.15, 0.11, -0.06],
            [0.12, 0.125, 0.09, 0.085], [0.44, 0.22, 0.135, 0.1], [0.58, 0, 0, 0.16]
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
        this.setFoldedPose(1);
        this.audio.startJesseMelody("slow", position);
    }
    startChase(route, checkpoint = 0) {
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
        this.spawnForInvestigation(position);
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
        if (!this.collider.isEnabled())
            this.spawnForInvestigation(event.position);
        if (this.state === "dormant") {
            this.investigationTime = 0;
            this.setState("investigating");
        }
        this.audio.startJesseMelody(perceived > 0.7 ? "danger" : "distant", this.collider.position);
    }
    updateEmergence(deltaSeconds) {
        this.emergence = Math.min(1, this.emergence + deltaSeconds / 3.2);
        const eased = 1 - Math.pow(1 - this.emergence, 3);
        this.setFoldedPose(1 - eased);
        this.root.position.y = -2.35 + Math.sin(eased * Math.PI) * 0.35;
        if (this.emergence >= 1) {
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
        const target = this.chaseTurn ?? playerPosition.add(anticipation);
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
            if (recoveryPoint && Vector3.Distance(recoveryPoint, playerPosition) > 12) {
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
        const distance = Vector3.Distance(this.collider.position, this.investigationTarget);
        if (distance > 1.8) {
            this.moveToward(this.investigationTarget, 5.1 + this.suspicion * 0.22, deltaSeconds);
            this.faceToward(this.investigationTarget, deltaSeconds * 5);
            return;
        }
        this.searchTimer = 4.2 + this.suspicion * 0.45;
        this.listenTimer = 2.2;
        this.setState(this.playerHidden && this.hiddenSpot && Vector3.Distance(this.hiddenSpot, this.investigationTarget) < 5 ? "listening" : "searching");
    }
    updateSearch(deltaSeconds) {
        this.searchTimer -= deltaSeconds;
        this.root.rotation.y += Math.sin(this.stateElapsed * 2.8) * deltaSeconds * 0.12;
        if (this.playerHidden && this.hiddenSpot && Vector3.Distance(this.collider.position, this.hiddenSpot) < 4.4) {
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
        this.head.rotation.z = Math.sin(this.stateElapsed * 4) * 0.18;
        if (!this.playerHidden) {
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
            const reach = Math.min(1, this.stateElapsed / 1.7);
            this.rightArm.root.rotation.x = -0.7 - reach * 1.25;
            this.rightArm.lower.rotation.x = -0.4 - reach;
        }
        if (!this.playerHidden) {
            this.setState("searching");
            return;
        }
        if (this.stateElapsed > 2.1 && this.attackCooldown <= 0) {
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
        const direction = target.subtract(this.collider.position);
        direction.y = 0;
        const distance = direction.length();
        if (distance < 0.05)
            return;
        direction.normalize();
        const movement = direction.scale(Math.min(distance, speed * deltaSeconds));
        this.collider.surroundingMeshes = this.player.getCollisionMeshes();
        this.collider.moveWithCollisions(movement);
    }
    faceToward(target, amount) {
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
        const running = this.state === "chasing" || this.state === "investigating" || this.state === "retreating";
        const amplitude = running ? 0.72 : 0.16;
        const wave = Math.sin(this.gait);
        const counter = Math.sin(this.gait + Math.PI);
        if (this.state !== "emerging" && this.state !== "reaching") {
            this.leftArm.root.rotation.x += ((wave * amplitude - 0.1) - this.leftArm.root.rotation.x) * Math.min(1, deltaSeconds * 9);
            this.rightArm.root.rotation.x += ((counter * amplitude - 0.1) - this.rightArm.root.rotation.x) * Math.min(1, deltaSeconds * 9);
            this.leftLeg.root.rotation.x += ((counter * amplitude * 0.7) - this.leftLeg.root.rotation.x) * Math.min(1, deltaSeconds * 9);
            this.rightLeg.root.rotation.x += ((wave * amplitude * 0.7) - this.rightLeg.root.rotation.x) * Math.min(1, deltaSeconds * 9);
        }
        const spring = running ? Math.abs(Math.sin(this.gait * 0.5)) * 0.16 : Math.sin(this.stateElapsed * 1.8) * 0.025;
        this.root.position.y += ((-2.35 + spring) - this.root.position.y) * Math.min(1, deltaSeconds * 8);
        this.torso.rotation.z = Math.sin(this.gait * 0.5) * (running ? 0.08 : 0.015);
        this.head.rotation.y = Math.sin(this.stateElapsed * 1.2) * 0.09;
        this.jaw.rotation.x = this.state === "chasing" ? 0.25 + Math.abs(Math.sin(this.gait)) * 0.22 : Math.sin(this.stateElapsed * 0.8) * 0.04;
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
        const node = this.chooseHiddenEntrance(target) ?? this.closestEntrance(target);
        if (node) {
            this.collider.position.copyFrom(node.position);
            this.targetNode = node;
        }
        else {
            this.spawnBehindPlayer();
        }
        this.collider.setEnabled(true);
    }
    spawnBehindPlayer() {
        const node = this.closestBehindNode(this.player.collider.position);
        this.collider.position.copyFrom(node?.position ?? this.player.collider.position.subtract(this.player.forward().scale(14)));
        this.collider.setEnabled(true);
    }
    chooseHiddenEntrance(target) {
        const forward = this.player.forward();
        const cameraPosition = this.player.camera.globalPosition;
        const candidates = this.traversalNodes.filter((node) => {
            if (!node.entrance)
                return false;
            const toNode = node.position.subtract(cameraPosition);
            const distance = toNode.length();
            if (distance < 10 || distance > 45)
                return false;
            toNode.normalize();
            return Vector3.Dot(forward, toNode) < 0.35 && Vector3.Distance(node.position, target) < 36;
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
        const upper = taperedLimb(`${name}-upper`, this.scene, arm ? 2.65 : 2.5, arm ? 0.25 : 0.28);
        upper.parent = root;
        upper.position.y = -(arm ? 1.18 : 1.15);
        upper.material = cloth;
        const joint = MeshBuilder.CreatePolyhedron(`${name}-joint`, { type: 1, size: arm ? 0.24 : 0.28 }, this.scene);
        joint.parent = root;
        joint.position.y = -(arm ? 2.35 : 2.25);
        joint.material = brace;
        const lower = taperedLimb(`${name}-lower`, this.scene, arm ? 2.85 : 2.7, arm ? 0.19 : 0.23);
        lower.parent = joint;
        lower.position.y = -(arm ? 1.28 : 1.2);
        lower.rotation.x = arm ? -0.12 : 0.08;
        lower.material = cloth;
        const extremity = arm ? taperedLimb(`${name}-hand`, this.scene, 0.84, 0.26)
            : sculpt(`${name}-foot`, this.scene, [
                [-0.16, 0, 0], [-0.15, 0.25, 0.5, 0, 0.13], [0.025, 0.21, 0.46, 0.03, 0.08],
                [0.13, 0.18, 0.22], [0.18, 0, 0]
            ], 8, 1);
        extremity.parent = lower;
        extremity.position.y = arm ? -1.58 : -1.42;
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
        return { root, upper, lower, extremity, side, baseY };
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
        this.leftArm.lower.rotation.x = -2.2 * amount;
        this.rightArm.lower.rotation.x = -2.05 * amount;
        this.leftLeg.root.rotation.x = 1.85 * amount;
        this.rightLeg.root.rotation.x = 2.15 * amount;
        this.leftLeg.lower.rotation.x = -2.25 * amount;
        this.rightLeg.lower.rotation.x = -2.05 * amount;
        this.head.rotation.x = -0.72 * amount;
    }
}
