import { steerAround, wouldCrowd } from "../systems/EnemyNavigation.js";
import { PathWalker, navigationFor } from "../systems/NavGrid.js";
import { HuntDirector } from "../systems/HuntDirector.js";
import { FigureRig } from "./FigureRig.js";
import { PORCELAIN, buildFarMannequin, buildMannequin, poseMannequin } from "./MannequinModel.js";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Matrix, Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import "@babylonjs/core/Meshes/instancedMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { addContactShadow } from "./HorrorMesh.js";

const RAYCAST_CELL_DEPTH = 12;
const STRIKE_POSE_SECONDS = 0.24;
const ACTOR_SCALE = 1.07;

export class MannequinSystem {
    scene;
    materials;
    player;
    audio;
    ui;
    fire;
    onDamage;
    records = [];
    actors = [];
    director = new HuntDirector({ gap: 0.9, turn: 2.2 });
    pathBudget = { left: 0 };
    lowDetailSource;
    lowDetailMatrices;
    raycastCells = new Map();
    wideRaycastMeshes = [];
    raycastMeshesReady = null;
    raycastId = 0;
    ray = new Ray(Vector3.Zero(), Vector3.Zero());
    projectionWorld = Matrix.Identity();
    projectedTarget = Vector3.Zero();
    occlusionLines = [];
    mirrorResolver = () => false;
    movementEnabled = true;
    chapterEnabled = false;
    lightingLevel = 1;
    rulesCollapsed = 0;
    updateAccumulator = 0;
    matrixAccumulator = 0;
    lurePosition = null;
    lureExpiresAt = 0;
    observationVisualization = false;
    occlusionVisualization = false;
    aiCostMs = 0;
    lastRearCue = 0;
    countLimit;
    highDetailLimit;
    constructor(scene, materials, player, audio, ui, fire, spawns, onDamage, highDetailLimit = 14) {
        this.scene = scene;
        this.materials = materials;
        this.player = player;
        this.audio = audio;
        this.ui = ui;
        this.fire = fire;
        this.onDamage = onDamage;
        this.highDetailLimit = Math.max(6, highDetailLimit);
        this.countLimit = spawns.length;
        // Quem está longe divide uma malha só, repetida pela placa de vídeo.
        this.lowDetailSource = buildFarMannequin(scene);
        this.lowDetailSource.material = this.porcelain(0);
        this.lowDetailSource.isPickable = false;
        this.lowDetailSource.checkCollisions = false;
        this.lowDetailSource.metadata = { mannequinVisual: true };
        spawns.forEach((spawn, index) => {
            this.records.push({
                id: index,
                position: spawn.position.clone(),
                home: spawn.position.clone(),
                rotationY: spawn.rotationY ?? ((index * 1.618) % (Math.PI * 2)),
                group: spawn.group ?? index % 8,
                pose: spawn.pose ?? index % 6,
                state: "dormant",
                observed: false,
                observedUntil: 0,
                activeSlot: -1,
                enabled: spawn.enabled ?? true,
                anticipation: 0,
                strikePoseClock: 0,
                health: 100,
                lastJointCue: 0,
                movePhase: index * 0.73,
                unseen: 0,
                reach: 0,
                huntDistance: Infinity,
                walker: new PathWalker()
            });
        });
        this.lowDetailMatrices = new Float32Array(this.records.length * 16);
        this.lowDetailSource.thinInstanceSetBuffer("matrix", this.lowDetailMatrices, 16, false);
        for (let index = 0; index < this.highDetailLimit; index += 1)
            this.actors.push(this.createActor(index));
        this.refreshThinInstances(true);
    }
    setChapterEnabled(enabled) {
        this.chapterEnabled = enabled;
        this.lowDetailSource.setEnabled(enabled);
        if (enabled) this.refreshThinInstances(true);
        if (!enabled)
            this.actors.forEach((actor) => actor.root.setEnabled(false));
    }
    setMovementEnabled(enabled) {
        this.movementEnabled = enabled;
    }
    setLightingLevel(level) {
        this.lightingLevel = Math.max(0, Math.min(1, level));
    }
    setRuleCollapse(progress) {
        this.rulesCollapsed = Math.max(0, Math.min(1, progress));
    }
    setMirrorResolver(resolver) {
        this.mirrorResolver = resolver;
    }
    setCount(count) {
        this.countLimit = Math.max(8, Math.min(this.records.length, Math.round(count)));
        for (const record of this.records)
            record.enabled = record.id < this.countLimit && record.state !== "inactive";
        this.refreshThinInstances(true);
    }
    toggleObservationVisualization() {
        this.observationVisualization = !this.observationVisualization;
        return this.observationVisualization;
    }
    toggleOcclusionVisualization() {
        this.occlusionVisualization = !this.occlusionVisualization;
        if (!this.occlusionVisualization)
            this.clearOcclusionLines();
        return this.occlusionVisualization;
    }
    emitLure(position, strength = 1, duration = 8) {
        this.lurePosition = position.clone();
        this.lureRadius = 18 + strength * 14;
        this.lureExpiresAt = performance.now() * 0.001 + duration;
        this.audio.metalLure(position, strength);
        for (const record of this.records) {
            if (!record.enabled || record.state === "crushed" || record.state === "inactive")
                continue;
            const distance = Vector3.Distance(record.position, position);
            if (distance < 18 + strength * 14 && record.state === "dormant")
                record.state = "stalking";
        }
    }
    crushInRadius(center, radius) {
        let crushed = 0;
        for (const record of this.records) {
            if (!record.enabled || record.state === "crushed" || record.state === "inactive")
                continue;
            if (Vector3.Distance(record.position, center) > radius)
                continue;
            record.state = "crushed";
            record.health = 0;
            record.observed = false;
            record.anticipation = 0;
            crushed += 1;
            this.audio.mannequinBreak(record.position);
            const actor = record.activeSlot >= 0 ? this.actors[record.activeSlot] : undefined;
            if (actor) {
                actor.root.setEnabled(false);
                actor.recordId = -1;
                record.activeSlot = -1;
            }
        }
        if (crushed > 0)
            this.refreshThinInstances(true);
        return crushed;
    }
    deactivateNearest(position, radius) {
        let selected = null;
        let distance = radius;
        for (const record of this.records) {
            if (!record.enabled || record.state === "inactive" || record.state === "crushed")
                continue;
            const candidate = Vector3.Distance(position, record.position);
            if (candidate < distance) {
                selected = record;
                distance = candidate;
            }
        }
        if (selected) {
            selected.state = "inactive";
            selected.enabled = false;
            this.refreshThinInstances(true);
        }
        return selected;
    }
    attackNearest(origin, forward, range, damage, charged) {
        let selected = null;
        let bestScore = Number.POSITIVE_INFINITY;
        const horizontalForward = forward.clone();
        horizontalForward.y = 0;
        if (horizontalForward.lengthSquared() < 0.001)
            return false;
        horizontalForward.normalize();
        for (const record of this.records) {
            if (!record.enabled || record.state === "crushed" || record.state === "inactive")
                continue;
            const offset = record.position.subtract(origin);
            offset.y = 0;
            const distance = offset.length();
            if (distance > range || distance < 0.001)
                continue;
            const facing = Vector3.Dot(horizontalForward, offset.scale(1 / distance));
            if (facing < (charged ? 0.42 : 0.58))
                continue;
            const aim = record.position.add(new Vector3(0, record.state === "crawler" ? .42 : 1, 0)).subtract(origin);
            const reach = aim.length();
            if (this.rayBlocked(origin, aim.normalize(), reach, reach - .12, true)) continue;
            const score = distance + (1 - facing) * 2;
            if (score < bestScore) {
                bestScore = score;
                selected = record;
            }
        }
        if (!selected)
            return false;
        selected.health = Math.max(0, selected.health - damage);
        selected.observed = false;
        selected.anticipation = 0;
        const push = selected.position.subtract(origin);
        push.y = 0;
        if (push.lengthSquared() > 0.001)
            this.moveRecordSafely(selected, push.normalize().scale(charged ? 1.5 : 0.7));
        this.audio.mannequinBreak(selected.position);
        if (selected.health <= 0) {
            selected.state = "crushed";
            selected.enabled = false;
            const actor = selected.activeSlot >= 0 ? this.actors[selected.activeSlot] : undefined;
            if (actor) {
                actor.root.setEnabled(false);
                actor.recordId = -1;
                selected.activeSlot = -1;
            }
            this.refreshThinInstances(true);
        }
        else {
            selected.state = selected.health < 45 ? "crawler" : "stalking";
        }
        return true;
    }
    resetForPlayerRespawn() {
        this.lurePosition = null;
        this.lureExpiresAt = 0;
        for (const record of this.records) {
            if (record.state === "crushed" || record.state === "inactive" || !record.enabled)
                continue;
            record.position.copyFrom(record.home);
            record.state = "dormant";
            record.anticipation = 0;
            record.strikePoseClock = 0;
            record.movePhase = record.id * 0.73;
            record.observed = false;
            record.observedUntil = record.unseen = record.reach = 0;
            record.walker.reset();
        }
        this.director.members.clear();
        this.director.release(this.director.attacker);
        this.actors.forEach((actor) => { actor.root.setEnabled(false); actor.recordId = -1; });
        this.records.forEach((record) => { record.activeSlot = -1; });
        this.refreshThinInstances(true);
    }
    getReflectableMeshes() {
        const meshes = [this.lowDetailSource];
        for (const actor of this.actors)
            meshes.push(...actor.rig.getMeshes());
        return meshes;
    }
    getNearestRearDistance() {
        const forward = this.player.forward();
        let nearest = Infinity;
        for (const record of this.records) {
            if (!record.enabled || record.state === "crushed" || record.state === "inactive")
                continue;
            const offset = record.position.subtract(this.player.collider.position);
            const distance = offset.length();
            if (distance > 10 || distance < 0.001)
                continue;
            if (Vector3.Dot(offset.scale(1 / distance), forward) < -0.18)
                nearest = Math.min(nearest, distance);
        }
        return nearest;
    }
    update(deltaSeconds) {
        if (!this.chapterEnabled)
            return;
        const start = performance.now();
        this.updateAccumulator += deltaSeconds;
        this.matrixAccumulator += deltaSeconds;
        const tickRate = this.rulesCollapsed > 0.65 ? 0.065 : 0.095;
        if (this.updateAccumulator < tickRate) {
            this.animateActors(deltaSeconds);
            return;
        }
        const step = Math.min(0.18, this.updateAccumulator);
        this.updateAccumulator = 0;
        const now = performance.now() * 0.001;
        if (this.lurePosition && now >= this.lureExpiresAt)
            this.lurePosition = null;
        const camera = this.player.camera;
        const engine = this.scene.getEngine();
        const width = engine.getRenderWidth();
        const height = engine.getRenderHeight();
        const view = {
            position: camera.globalPosition,
            forward: camera.getForwardRay().direction.normalize(),
            viewport: camera.viewport.toGlobal(width, height),
            transform: this.scene.getTransformMatrix(),
            width,
            height
        };
        const raySamples = this.occlusionVisualization ? [] : null;
        this.raycastMeshesReady = false;
        this.pathBudget.left = 1;
        this.director.update(step);
        this.director.members.clear();
        const feet = this.player.collider.position;
        this.grid.warm({ x: feet.x, y: 0, z: feet.z });
        for (const record of this.records) {
            if (!record.enabled || record.id >= this.countLimit || record.state === "inactive" || record.state === "crushed") continue;
            const distance = Vector3.Distance(record.position, this.player.collider.position);
            // Do not pathfind a dormant group in another sector. Nearby lures still
            // wake their group even before the player is within direct line of sight.
            const hearsLure = this.lurePosition && Vector3.DistanceSquared(record.position, this.lurePosition) < this.lureRadius ** 2;
            if (distance > 36 && !hearsLure) {
              record.state = "dormant";
              record.observed = false;
              record.anticipation = 0;
              this.director.release(record);
              continue;
            }
            record.huntDistance = distance;
            if (distance < 11 && record.state !== "dormant") this.director.members.add(record);
            record.observed = this.evaluateObservation(record, now, view, raySamples);
            this.updateRecord(record, step, now, distance, hearsLure ? this.lurePosition : null);
        }
        this.raycastMeshesReady = null;
        this.raycastCells.clear();
        this.wideRaycastMeshes.length = 0;
        this.assignActors();
        this.animateActors(deltaSeconds);
        if (this.matrixAccumulator > 0.16) {
            this.matrixAccumulator = 0;
            this.refreshThinInstances(false);
        }
        this.updateRearWarning(now);
        if (raySamples)
            this.drawOcclusionLines(raySamples);
        this.aiCostMs = this.aiCostMs * 0.72 + (performance.now() - start) * 0.28;
    }
    inspect() {
        let enabled = 0;
        let observed = 0;
        let running = 0;
        let crawling = 0;
        for (const record of this.records) {
            if (!record.enabled || record.id >= this.countLimit)
                continue;
            enabled += 1;
            if (record.observed)
                observed += 1;
            if (record.state === "running")
                running += 1;
            if (record.state === "crawler")
                crawling += 1;
        }
        return {
            enabled,
            observed,
            activeActors: this.records.filter((record) => record.activeSlot >= 0).length,
            running,
            crawling,
            aiCostMs: this.aiCostMs,
            drawEstimate: 2 + this.actors.filter((actor) => actor.root.isEnabled()).length * 3,
            ruleCollapse: this.rulesCollapsed,
            lureActive: this.lurePosition !== null
        };
    }
    evaluateObservation(record, now, view, raySamples) {
        if (this.lightingLevel < 0.14)
            return false;
        const target = record.position.add(new Vector3(0, record.state === "crawler" ? 0.5 : 1.25, 0));
        const offset = target.subtract(view.position);
        const distance = offset.length();
        if (distance < 0.01 || distance > 38)
            return now < record.observedUntil;
        const direction = offset.scaleInPlace(1 / distance);
        let directCandidate = false;
        if (Vector3.Dot(view.forward, direction) > (distance < 8 ? 0.34 : 0.48)) {
            const projected = this.projectedTarget;
            Vector3.ProjectToRef(target, this.projectionWorld, view.transform, view.viewport, projected);
            directCandidate = projected.z > 0 && projected.z < 1
                && projected.x > -40 && projected.x < view.width + 40
                && projected.y > -40 && projected.y < view.height + 40;
        }
        const blocked = directCandidate && this.rayBlocked(view.position, direction, distance, distance - 0.62);
        const mirrorObserved = !directCandidate || blocked ? this.mirrorResolver(record.position, view) : false;
        const observed = (directCandidate && !blocked) || mirrorObserved;
        if (observed)
            record.observedUntil = now + 0.22;
        if (directCandidate && raySamples && raySamples.length < 12)
            raySamples.push({ from: view.position.clone(), to: target, blocked });
        return observed || now < record.observedUntil;
    }
    ignoresObservation(record) {
        return this.rulesCollapsed > 0.68
            || (this.rulesCollapsed > 0.2 && record.id % 5 === 0)
            || (this.rulesCollapsed > 0.48 && record.id % 2 === 0);
    }
    updateRecord(record, deltaSeconds, now, distanceToPlayer, lure) {
        if (record.state === "crushed" || record.state === "inactive")
            return;
        const frozen = record.observed && !this.ignoresObservation(record);
        const playerPosition = this.player.collider.position;
        record.unseen = frozen ? 0 : record.unseen + deltaSeconds;
        const homeDistance = Vector3.DistanceSquared(record.home, record.position);
        const wrongFloor = Math.abs(playerPosition.y - record.position.y) > 1.8;
        const tooFarFromHome = Vector3.DistanceSquared(record.home, playerPosition) > (this.rulesCollapsed > 0.38 ? 31 : 23) ** 2;
        if (!lure && (wrongFloor || tooFarFromHome || homeDistance > 18 ** 2)) {
            record.anticipation = 0;
            record.reach *= 0.8;
            this.director.release(record);
            if (homeDistance < 0.18) record.state = "dormant";
            else if (!frozen && this.movementEnabled) this.walkTo(record, record.home, 1.7, deltaSeconds);
            return;
        }
        const target = lure ?? playerPosition;
        const distanceToTarget = Vector3.Distance(record.position, target);
        // A chama só afasta quem está na frente dela e ainda se mexe sob o olhar.
        if (!frozen && this.fire.isTorchThreatNear(record.position, 4.8)) {
            const away = record.position.subtract(playerPosition);
            away.y = 0;
            if (away.lengthSquared() > 0.001 && this.movementEnabled) {
                this.moveRecordSafely(record, away.normalize().scale(deltaSeconds * (record.state === "crawler" ? 3.4 : 4.4)));
                record.rotationY = Math.atan2(-away.x, -away.z);
            }
            record.anticipation = 0;
            record.observed = false;
            record.state = record.health < 45 ? "crawler" : "stalking";
            this.director.release(record);
            return;
        }
        if (distanceToPlayer > 30 && !lure)
            record.state = "dormant";
        else if (record.state === "dormant" && (distanceToPlayer < 19 || lure))
            record.state = "stalking";
        if (this.rulesCollapsed > 0.38 && distanceToPlayer < 28)
            record.state = record.health < 45 ? "crawler" : "running";
        // Dormant actors stay on their marks until disturbed.
        if (record.state === "dormant") return;
        if (frozen || !this.movementEnabled) {
            record.anticipation = Math.max(0, record.anticipation - deltaSeconds * 2);
            this.director.release(record);
            if (record.observed && now - record.lastJointCue > 3.4 && Math.random() < 0.035) {
                record.lastJointCue = now;
                this.audio.mannequinJoint(record.position, 0.28);
            }
            return;
        }
        // Os braços sobem conforme ele chega perto: a cada olhada o gesto está mais adiantado.
        const wantedReach = lure ? 0 : Math.max(0, Math.min(1, (6.2 - distanceToPlayer) / 4.6));
        record.reach += (wantedReach - record.reach) * Math.min(1, deltaSeconds * 5);
        const striking = distanceToPlayer < 1.45 && !lure;
        if (striking && this.director.request(record)) {
            const offset = playerPosition.subtract(record.position);
            offset.y = 0;
            const length = offset.length();
            if (length > 0.05) record.rotationY = Math.atan2(offset.x, offset.z);
            if (length > 0.05 && this.rayBlocked(record.position.add(new Vector3(0, 0.85, 0)),
                offset.scale(1 / length), length, length - 0.08, true)) {
                record.anticipation = 0;
                this.director.release(record);
                return;
            }
            const previous = record.anticipation;
            record.anticipation += deltaSeconds * (this.rulesCollapsed > 0.7 ? 1.9 : 1.25);
            if (record.anticipation >= 0.2 && previous < 0.2) {
                this.audio.mannequinJoint(record.position, 0.9);
                this.ui.showSoundCaption("juntas de plástico estalam muito perto", 1300);
            }
            if (record.anticipation >= 1) {
                this.onDamage(this.rulesCollapsed > 0.65 ? 18 : 11);
                record.strikePoseClock = STRIKE_POSE_SECONDS;
                record.anticipation = 0;
                this.director.release(record);
                const retreat = record.position.subtract(playerPosition).normalize().scale(2.2);
                this.moveRecordSafely(record, retreat);
            }
            return;
        }
        if (!striking) this.director.release(record);
        record.anticipation = Math.max(0, record.anticipation - deltaSeconds * 1.8);
        if (distanceToTarget < 1.3 && lure) {
            record.rotationY += deltaSeconds * (record.id % 2 === 0 ? 1 : -1);
            return;
        }
        const base = record.state === "running" ? 4.25 : record.state === "crawler" ? 2.2 : 1.05 + (record.id % 4) * 0.12;
        // Dar as costas por muito tempo custa caro: eles ganham confiança.
        const speed = base * (record.state === "running" ? 1 : 1 + Math.min(0.65, Math.max(0, record.unseen - 1.2) * 0.13));
        const goal = target.clone();
        let danger = null;
        if (!lure && this.rulesCollapsed < 0.68) {
            const forward = this.player.forward(), camera = this.player.camera.rotation.y;
            const bearing = Math.atan2(record.position.x - target.x, record.position.z - target.z) - camera;
            const angle = this.director.approachAngle(record, Math.atan2(Math.sin(bearing), Math.cos(bearing)));
            const others = this.director.attacker && this.director.attacker !== record;
            if (distanceToPlayer < 5.5 && (others || Math.abs(angle) > 0.9)) {
                // Fecham o cerco em vez de formar fila.
                const ring = others ? 2.1 : 1.0;
                goal.x += Math.sin(camera + angle) * ring;
                goal.z += Math.cos(camera + angle) * ring;
            }
            if (distanceToPlayer > 3) danger = (x, z) => {
                const dx = x - target.x, dz = z - target.z, length = Math.hypot(dx, dz) || 1;
                return length < 8 ? Math.max(0, (dx * forward.x + dz * forward.z) / length - 0.35) * 3 : 0;
            };
        }
        this.walkTo(record, goal, speed, deltaSeconds, danger);
        if (now - record.lastJointCue > (record.state === "running" ? 0.7 : 1.8) && Math.random() < 0.12) {
            record.lastJointCue = now;
            this.audio.mannequinJoint(record.position, record.state === "running" ? 0.65 : 0.32);
        }
    }
    get grid() {
        return navigationFor(this.scene, this.player);
    }
    // Segue um caminho livre; sem caminho, volta ao desvio simples pelo lado aberto.
    walkTo(record, goal, speed, dt, danger = null) {
        const position = record.position;
        const next = record.walker.next(this.grid, position, goal, dt, { radius: 0.36, floor: position.y, danger, budget: this.pathBudget, limit: 1500 });
        const desired = new Vector3((next ?? goal).x - position.x, 0, (next ?? goal).z - position.z);
        const left = Math.hypot(goal.x - position.x, goal.z - position.z);
        if (desired.lengthSquared() < 0.0025 || left < 0.12) return false;
        desired.normalize();
        const heading = next ? steerAround(record, desired, (candidate) => !this.isCrowded(record, candidate.scale(0.5), 0.9), record.id % 2 ? -1 : 1)
            : this.navigationDirection(record, desired);
        const yaw = Math.atan2(heading.x, heading.z) - record.rotationY;
        record.rotationY += Math.atan2(Math.sin(yaw), Math.cos(yaw)) * (1 - Math.exp(-dt * 9));
        return this.moveRecordSafely(record, heading.scale(Math.min(left, speed * dt)));
    }
    isCrowded(record, delta, spacing) {
        for (const other of this.records) {
            if (other === record || !other.enabled || other.id >= this.countLimit
                || other.state === "inactive" || other.state === "crushed") continue;
            if (wouldCrowd(record.position, delta, other.position, spacing)) return true;
        }
        return false;
    }
    prepareRaycastMeshes() {
        for (const mesh of this.scene.meshes) {
            const collidable = mesh.checkCollisions;
            const visible = (mesh.isPickable || collidable) && mesh.isVisible && mesh.visibility > .05;
            if ((!collidable && !visible) || mesh === this.player.collider || mesh.metadata?.mannequinVisual || !mesh.isEnabled())
                continue;
            mesh.computeWorldMatrix();
            const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
            const entry = { mesh, min, max, collidable, visible, raycastId: 0 };
            const first = Math.floor(min.z / RAYCAST_CELL_DEPTH);
            const last = Math.floor(max.z / RAYCAST_CELL_DEPTH);
            if (!Number.isFinite(first) || !Number.isFinite(last) || last - first > 8) {
                this.wideRaycastMeshes.push(entry);
                continue;
            }
            for (let cell = first; cell <= last; cell++) {
                let entries = this.raycastCells.get(cell);
                if (!entries) {
                    entries = [];
                    this.raycastCells.set(cell, entries);
                }
                entries.push(entry);
            }
        }
        this.raycastMeshesReady = true;
    }

    rayBlocked(origin, direction, length, nearDistance, collidable = false, ignored = null) {
        if (nearDistance < 0)
            return false;
        const ray = this.ray;
        ray.origin.copyFrom(origin);
        ray.direction.copyFrom(direction);
        ray.length = length;
        const blocks = (pick) => pick?.hit && (collidable ? pick.distance <= nearDistance : pick.distance < nearDistance);
        const eligible = (mesh) => (collidable ? mesh.checkCollisions : (mesh.isPickable || mesh.checkCollisions) && mesh.isVisible && mesh.visibility > .05)
            && mesh !== ignored && mesh !== this.player.collider && !mesh.metadata?.mannequinVisual && mesh.isEnabled();
        // Attacks can move a mannequin between AI updates. Use current scene state for them.
        if (this.raycastMeshesReady === null)
            return Boolean(blocks(this.scene.pickWithRay(ray, eligible)));
        if (!this.raycastMeshesReady)
            this.prepareRaycastMeshes();
        const endX = origin.x + direction.x * nearDistance;
        const endY = origin.y + direction.y * nearDistance;
        const endZ = origin.z + direction.z * nearDistance;
        const minX = Math.min(origin.x, endX) - 0.8;
        const maxX = Math.max(origin.x, endX) + 0.8;
        const minY = Math.min(origin.y, endY) - 0.8;
        const maxY = Math.max(origin.y, endY) + 0.8;
        const minZ = Math.min(origin.z, endZ) - 0.8;
        const maxZ = Math.max(origin.z, endZ) + 0.8;
        const id = ++this.raycastId;
        const hitsAny = (entries) => {
            for (const entry of entries) {
                const { mesh, min, max } = entry;
                if (entry.raycastId === id || mesh === ignored || !(collidable ? entry.collidable : entry.visible))
                    continue;
                entry.raycastId = id;
                if (max.z < minZ || min.z > maxZ || max.x < minX || min.x > maxX || max.y < minY || min.y > maxY)
                    continue;
                // The scene picker applies the transforms of individual thin instances.
                if (mesh.hasThinInstances && mesh.thinInstanceEnablePicking)
                    return Boolean(blocks(this.scene.pickWithRay(ray, eligible)));
                if (eligible(mesh) && ray.intersectsBoxMinMax(min, max, 0.8) && blocks(ray.intersectsMesh(mesh, false)))
                    return true;
            }
            return false;
        };
        const first = Math.floor(minZ / RAYCAST_CELL_DEPTH);
        const last = Math.floor(maxZ / RAYCAST_CELL_DEPTH);
        for (let cell = first; cell <= last; cell++) {
            const entries = this.raycastCells.get(cell);
            if (entries && hitsAny(entries))
                return true;
        }
        return hitsAny(this.wideRaycastMeshes);
    }

    moveRecordSafely(record, movement) {
        const horizontal = movement.clone();
        horizontal.y = 0;
        if (horizontal.lengthSquared() < 0.000001)
            return false;
        const { grid } = this, here = grid.roomAt(record.position, record.position.y);
        const canMove = (delta) => {
            if (delta.lengthSquared() < 1e-8) return true;
            if (this.isCrowded(record, delta, 0.86)) return false;
            // Passos longos, como o recuo depois do golpe, são conferidos por inteiro.
            const parts = Math.ceil(delta.length() / 0.25);
            for (let part = 1; part <= parts; part++) {
                const room = grid.roomAt({ x: record.position.x + delta.x * part / parts, z: record.position.z + delta.z * part / parts }, record.position.y);
                if (room < 0.30 && room <= here) return false;
            }
            return true;
        };
        const gaitRate = record.state === "crawler" ? 4.45 : record.state === "running" ? 3.1 : 5.05;
        if (canMove(horizontal)) {
            record.position.addInPlace(horizontal);
            record.movePhase = (record.movePhase ?? 0) + horizontal.length() * gaitRate;
            return true;
        }
        const axes = [new Vector3(horizontal.x, 0, 0), new Vector3(0, 0, horizontal.z)]
            .sort((a, b) => b.lengthSquared() - a.lengthSquared());
        const fromX = record.position.x, fromZ = record.position.z;
        let moved = false;
        for (const axis of axes) {
            if (axis.lengthSquared() > 0.000001 && canMove(axis)) {
                record.position.addInPlace(axis);
                moved = true;
            }
        }
        if (moved) record.movePhase = (record.movePhase ?? 0)
            + Math.hypot(record.position.x - fromX, record.position.z - fromZ) * gaitRate;
        return moved;
    }
    navigationDirection(record, desired) {
        const origin = record.position.add(new Vector3(0, record.state === "crawler" ? .42 : .82, 0));
        return steerAround(record, desired, heading => !this.isCrowded(record, heading.scale(.52), .9)
            && !this.rayBlocked(origin, heading, 1.1, .87, true), record.id % 2 ? -1 : 1);
    }
    assignActors() {
        const candidates = this.records
            .filter((record) => record.enabled && record.id < this.countLimit && record.state !== "inactive" && record.state !== "crushed")
            .map((record) => ({ record, distance: Vector3.Distance(record.position, this.player.collider.position) }))
            .filter((entry) => entry.distance < 24 || entry.record.state === "running" || entry.record.state === "crawler")
            .sort((a, b) => a.distance - b.distance)
            .slice(0, this.highDetailLimit);
        const selected = new Set(candidates.map((entry) => entry.record.id));
        for (const record of this.records) {
            if (record.activeSlot >= 0 && !selected.has(record.id)) {
                const actor = this.actors[record.activeSlot];
                if (actor) {
                    actor.recordId = -1;
                    actor.root.setEnabled(false);
                }
                record.activeSlot = -1;
            }
        }
        for (const entry of candidates) {
            if (entry.record.activeSlot >= 0)
                continue;
            const slot = this.actors.findIndex((actor) => actor.recordId < 0);
            if (slot < 0)
                break;
            entry.record.activeSlot = slot;
            const actor = this.actors[slot];
            actor.recordId = entry.record.id;
            actor.root.position.copyFrom(entry.record.position);
            actor.root.rotation.y = entry.record.rotationY;
            actor.gaitPhase = entry.record.movePhase;
            actor.stride = 0;
            actor.lookYaw = 0;
            actor.poseReady = false;
            actor.root.setEnabled(true);
        }
    }
    animateActors(deltaSeconds) {
        const blend = 1 - Math.exp(-deltaSeconds * 17);
        const lookBlend = 1 - Math.exp(-deltaSeconds * 7);
        const playerPosition = this.player.collider.position;
        for (const actor of this.actors) {
            if (actor.recordId < 0)
                continue;
            const record = this.records[actor.recordId];
            if (!record || !record.enabled) {
                actor.root.setEnabled(false);
                actor.recordId = -1;
                continue;
            }
            const frozen = record.observed && !this.ignoresObservation(record);
            if (!frozen || !actor.poseReady) {
                if (!actor.poseReady || Vector3.DistanceSquared(actor.root.position, record.position) > 9)
                    actor.root.position.copyFrom(record.position);
                else
                    Vector3.LerpToRef(actor.root.position, record.position, blend, actor.root.position);
                const yaw = record.rotationY - actor.root.rotation.y;
                actor.root.rotation.y += Math.atan2(Math.sin(yaw), Math.cos(yaw)) * (actor.poseReady ? blend : 1);
            }

            // Sight locks the last pose, including its head, instead of visibly snapping to idle.
            // Returning slots still receive one pose, so they don't inherit the previous actor's stance.
            if (!frozen || !actor.poseReady) {
                const active = !frozen && this.movementEnabled && record.state !== "dormant";
                const phaseDelta = record.movePhase - actor.gaitPhase;
                actor.gaitPhase += phaseDelta * blend;
                actor.stride += ((active ? Math.min(1, Math.abs(phaseDelta) * 5) : 0) - actor.stride) * blend;
                const dx = playerPosition.x - record.position.x;
                const dz = playerPosition.z - record.position.z;
                const target = Math.atan2(dx, dz) - actor.root.rotation.y;
                const headYaw = active ? Math.atan2(Math.sin(target), Math.cos(target)) : 0;
                actor.lookYaw += (Math.max(-0.68, Math.min(0.68, headYaw)) - actor.lookYaw) * lookBlend;
                actor.reach = active ? record.reach : 0;
                const headPitch = active ? Math.max(-0.22, Math.min(0.28, (record.position.y + 0.55 - playerPosition.y) / Math.max(1.5, Math.hypot(dx, dz)))) : 0;
                const impact = active ? (record.strikePoseClock ?? 0) / STRIKE_POSE_SECONDS : 0;
                record.strikePoseClock = Math.max(0, (record.strikePoseClock ?? 0) - deltaSeconds);
                this.poseActor(actor, record.pose, record.state, actor.gaitPhase, actor.stride,
                    active ? record.anticipation : 0, actor.lookYaw, headPitch, impact);
                actor.poseReady = true;
            }
            const skinKey = this.observationVisualization ? String(record.observed) : "porcelain";
            if (actor.skinKey !== skinKey) {
                actor.skinKey = skinKey;
                actor.rig.override(!this.observationVisualization ? null :
                    record.observed ? this.materials.emissive("mannequin-observed", new Color3(0.05, 0.65, 0.2), 0.22) :
                        this.materials.emissive("mannequin-unobserved", new Color3(0.72, 0.06, 0.035), 0.22));
            }
        }
    }
    poseActor(actor, poseIndex, state, gaitPhase, stride, anticipation, lookYaw = 0, lookPitch = 0, impact = 0) {
        poseMannequin(actor.model, {
            pose: poseIndex,
            gait: state === "crawler" ? "crawl" : state === "running" ? "run" : "walk",
            cycle: gaitPhase / (Math.PI * 2), stride, reach: actor.reach ?? 0,
            tell: Math.min(1, Math.max(0, anticipation)), impact, yaw: lookYaw, pitch: lookPitch,
            blend: actor.poseReady ? 0.55 : 1
        });
    }
    refreshThinInstances(force) {
        if (!force && !this.chapterEnabled)
            return;
        for (const record of this.records) {
            const offset = record.id * 16;
            const visible = this.chapterEnabled
                && record.enabled
                && record.id < this.countLimit
                && record.activeSlot < 0
                && record.state !== "inactive"
                && record.state !== "crushed";
            const scale = visible
                ? new Vector3(1, record.state === "crawler" ? 0.6 : 1, 1).scaleInPlace(ACTOR_SCALE)
                : Vector3.Zero();
            const rotation = Quaternion.FromEulerAngles(record.state === "crawler" ? Math.PI / 2.4 : 0, record.rotationY, 0);
            const matrix = Matrix.Compose(scale, rotation, record.position);
            matrix.copyToArray(this.lowDetailMatrices, offset);
        }
        this.lowDetailSource.thinInstanceBufferUpdated("matrix");
        if (this.chapterEnabled) this.lowDetailSource.thinInstanceRefreshBoundingInfo();
    }
    porcelain(variant) {
        return this.materials.solid("mannequin-weathered-porcelain", PORCELAIN[variant % 3], 0.63, 0.025);
    }
    createActor(index) {
        const root = new TransformNode(`mannequin-actor-${index}`, this.scene);
        root.scaling.setAll(ACTOR_SCALE);
        const model = buildMannequin(`mannequin-${index}`, this.scene, this.materials, root, { variant: index % 3, seed: index });
        poseMannequin(model, { pose: index });
        const rig = new FigureRig(root, this.materials, { reach: 1.35 });
        root.setEnabled(false);
        addContactShadow(root, 1.65, 1.35, 0);
        return { root, model, rig, skinMeshes: model.skinMeshes,
            recordId: -1, gaitPhase: 0, stride: 0, lookYaw: 0, reach: 0, poseReady: false };
    }
    updateRearWarning(now) {
        const rearDistance = this.getNearestRearDistance();
        if (rearDistance >= 5.5 || now - this.lastRearCue < 2.1)
            return;
        this.lastRearCue = now;
        this.audio.rearProximity(rearDistance);
        if (rearDistance < 3.2)
            this.ui.showSoundCaption("passos secos se aproximam atrás de você", 1500);
    }
    drawOcclusionLines(samples) {
        this.clearOcclusionLines();
        samples.forEach((sample, index) => {
            const line = MeshBuilder.CreateLines(`mannequin-observation-ray-${index}`, { points: [sample.from, sample.to] }, this.scene);
            line.color = sample.blocked ? new Color3(0.9, 0.1, 0.06) : new Color3(0.08, 0.9, 0.3);
            line.isPickable = false;
            this.occlusionLines.push(line);
        });
    }
    clearOcclusionLines() {
        while (this.occlusionLines.length > 0)
            this.occlusionLines.pop()?.dispose();
    }
}
