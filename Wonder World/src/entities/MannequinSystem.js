import { steerAround, wouldCrowd } from "../systems/EnemyNavigation.js";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Matrix, Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import "@babylonjs/core/Meshes/instancedMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { addContactShadow, addMannequinFracture, mannequinHead, mannequinTorso, sculpt, taperedLimb } from "./HorrorMesh.js";

const RAYCAST_CELL_DEPTH = 12;
const STRIKE_POSE_SECONDS = 0.24;
// A forward toe, flared ankle and hooked knee read more clearly in silhouette.
// This replaces the leg geometry rather than adding two foot meshes per actor.
function mannequinLeg(name, scene, sides = 8) {
    return sculpt(name, scene, [
        [-0.62, 0, 0, 0, 0.045], [-0.60, 0.113, 0.18, 0, 0.083],
        [-0.50, 0.11, 0.16, -0.008, 0.064], [-0.39, 0.087, 0.103, -0.014, 0.003],
        [-0.12, 0.12, 0.12, 0.015, -0.009], [0.14, 0.126, 0.101, 0.007, 0.016],
        [0.35, 0.144, 0.13, -0.012, 0], [0.56, 0.111, 0.10, 0, -0.006], [0.63, 0, 0]
    ], sides, 1);
}

function mannequinCastArm(name, scene, sides = 8) {
    // One cast piece: tapered mitten, flanged wrist and uneven cast shoulder.
    return sculpt(name, scene, [
        [-0.575, 0, 0, 0.02, 0.065], [-0.52, 0.072, 0.065, 0.017, 0.056],
        [-0.42, 0.099, 0.059, 0.011, 0.05], [-0.31, 0.073, 0.075, -0.013, 0.025],
        [-0.19, 0.096, 0.09, -0.006, 0.015], [0.02, 0.113, 0.102, 0.025, -0.006],
        [0.22, 0.107, 0.104, 0.014, -0.016], [0.42, 0.14, 0.132, -0.002],
        [0.52, 0.111, 0.11, -0.015], [0.575, 0, 0]
    ], sides, 1);
}

const DISPLAY_POSES = [
    [0.03, -0.10, 0.02, 0.04, 0.01],
    [0.24, -0.19, 0.12, -0.07, -0.07],
    [-0.24, 0.16, -0.10, 0.10, 0.05],
    [0.15, -0.34, 0.06, -0.11, -0.04],
    [-0.06, 0.28, 0.23, 0.15, 0.07],
    [-0.35, 0.03, -0.19, -0.03, -0.06]
];

// Bake wear into the existing porcelain vertices. No textures or extra draw pass.
function tintPorcelain(mesh, bias, face = false) {
    const positions = mesh.getVerticesData("position");
    if (!positions) return;
    const colors = new Float32Array(positions.length / 3 * 4);
    for (let i = 0, c = 0; i < positions.length; i += 3, c += 4) {
        const x = positions[i], y = positions[i + 1], z = positions[i + 2];
        const edge = Math.max(0, (Math.abs(y + bias) - 0.22) * 0.34);
        const fleck = (0.5 + 0.5 * Math.sin(x * 37.3 + y * 27.1 - z * 16.9 + bias * 5)) ** 3;
        const crazing = Math.max(0, Math.sin(x * 46 + z * 19 + y * 13) - 0.82) * 0.15;
        const grime = face && z > 0 ? Math.max(0, 1 - Math.abs(y - 0.06 + x * 0.13) / 0.09) * 0.12 : 0;
        const shade = 1 - edge - fleck * 0.13 - crazing - grime;
        colors[c] = shade;
        colors[c + 1] = shade * (1 - fleck * 0.055 - grime * 0.3);
        colors[c + 2] = shade * (1 - fleck * 0.12 - grime * 0.55);
        colors[c + 3] = 1;
    }
    mesh.setVerticesData("color", colors);
}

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
    jointSources = [];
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
        // Distant figures share one instanced mesh and keep the same sloping shoulders and jaw.
        const torso = mannequinTorso("mannequin-lod-torso", scene, 6);
        torso.position.y = 1.25;
        const head = mannequinHead("mannequin-lod-head", scene, 6);
        head.position.y = 2.12;
        const pieces = [torso, head];
        for (const side of [-1, 1]) {
            const arm = taperedLimb("mannequin-lod-arm", scene, 1.18, 0.102, 6);
            arm.position.set(side * 0.40, 1.22, 0);
            arm.rotation.z = side * 0.2;
            const leg = mannequinLeg("mannequin-lod-leg", scene, 5);
            leg.position.set(side * 0.17, 0.62, 0);
            pieces.push(arm, leg);
        }
        const silhouette = Mesh.MergeMeshes(pieces, true);
        if (!silhouette) {
          pieces.forEach((piece) => piece.dispose());
        }
        this.lowDetailSource = silhouette ?? MeshBuilder.CreateCylinder("mannequin-lod-fallback", { height: 2.45, diameter: 0.62, tessellation: 6 }, scene);
        this.lowDetailSource.name = "mannequin-thin-source";
        this.lowDetailSource.material = this.porcelain(1);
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
                movePhase: index * 0.73
            });
        });
        this.lowDetailMatrices = new Float32Array(this.records.length * 16);
        this.lowDetailSource.thinInstanceSetBuffer("matrix", this.lowDetailMatrices, 16, false);
        for (let index = 0; index < 4; index++) {
            const joint = MeshBuilder.CreateSphere(`mannequin-joint-source-${index}`, { diameter: 0.19, segments: 6 }, scene);
            joint.material = materials.get("metal", index);
            joint.isVisible = false;
            joint.isPickable = false;
            joint.metadata = { mannequinVisual: true };
            this.jointSources.push(joint);
        }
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
            record.observedUntil = 0;
        }
        this.actors.forEach((actor) => { actor.root.setEnabled(false); actor.recordId = -1; });
        this.records.forEach((record) => { record.activeSlot = -1; });
        this.refreshThinInstances(true);
    }
    getReflectableMeshes() {
        const meshes = [this.lowDetailSource];
        for (const actor of this.actors)
            meshes.push(...actor.skinMeshes, actor.fracture, ...actor.joints);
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
              continue;
            }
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
            drawEstimate: 2 + this.actors.filter((actor) => actor.root.isEnabled()).length * 7,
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
        const homeDistance = Vector3.DistanceSquared(record.home, record.position);
        const wrongFloor = Math.abs(playerPosition.y - record.position.y) > 1.8;
        const tooFarFromHome = Vector3.DistanceSquared(record.home, playerPosition) > (this.rulesCollapsed > 0.38 ? 31 : 23) ** 2;
        if (!lure && (wrongFloor || tooFarFromHome || homeDistance > 18 ** 2)) {
            record.anticipation = 0;
            if (homeDistance < 0.18) {
                record.state = "dormant";
            } else if (!frozen && this.movementEnabled) {
                const home = record.home.subtract(record.position);
                home.y = 0;
                const distance = home.length();
                if (distance > 0.01) {
                    const direction = home.scale(1 / distance);
                    this.moveRecordSafely(record, this.navigationDirection(record, direction).scale(Math.min(distance, deltaSeconds * 1.7)));
                    record.rotationY = Math.atan2(direction.x, direction.z);
                }
            }
            return;
        }
        const target = lure ?? playerPosition;
        const distanceToTarget = Vector3.Distance(record.position, target);
        if (!frozen && this.fire.isTorchThreatNear(record.position, 6.5)) {
            const away = record.position.subtract(this.player.collider.position);
            away.y = 0;
            if (away.lengthSquared() > 0.001 && this.movementEnabled) {
                this.moveRecordSafely(record, away.normalize().scale(deltaSeconds * (record.state === "crawler" ? 4.2 : 5.8)));
                record.rotationY = Math.atan2(away.x, away.z);
            }
            record.anticipation = 0;
            record.observed = false;
            record.state = record.health < 45 ? "crawler" : "stalking";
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
            if (record.observed && now - record.lastJointCue > 3.4 && Math.random() < 0.035) {
                record.lastJointCue = now;
                this.audio.mannequinJoint(record.position, 0.28);
            }
            return;
        }
        if (distanceToPlayer < 1.45 && !lure) {
            const offset = playerPosition.subtract(record.position);
            offset.y = 0;
            const length = offset.length();
            if (length > 0.05 && this.rayBlocked(record.position.add(new Vector3(0, 0.85, 0)),
                offset.scale(1 / length), length, length - 0.08, true)) {
                record.anticipation = 0;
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
                const retreat = record.position.subtract(this.player.collider.position).normalize().scale(2.2);
                this.moveRecordSafely(record, retreat);
            }
            return;
        }
        record.anticipation = Math.max(0, record.anticipation - deltaSeconds * 1.8);
        const speed = record.state === "running" ? 4.25 : record.state === "crawler" ? 2.2 : 1.05 + (record.id % 4) * 0.12;
        if (distanceToTarget < 1.3 && lure) {
            record.rotationY += deltaSeconds * (record.id % 2 === 0 ? 1 : -1);
            return;
        }
        const desired = target.subtract(record.position);
        desired.y = 0;
        if (desired.lengthSquared() < 0.02)
            return;
        desired.normalize();
        const navigated = this.navigationDirection(record, desired);
        record.rotationY = Math.atan2(navigated.x, navigated.z);
        this.moveRecordSafely(record, navigated.scale(speed * deltaSeconds));
        if (now - record.lastJointCue > (record.state === "running" ? 0.7 : 1.8) && Math.random() < 0.12) {
            record.lastJointCue = now;
            this.audio.mannequinJoint(record.position, record.state === "running" ? 0.65 : 0.32);
        }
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
        const canMove = (delta) => {
            const distance = delta.length();
            if (distance < 0.0001)
                return true;
            const direction = delta.scale(1 / distance);
            for (const other of this.records) {
                if (other === record || !other.enabled || other.id >= this.countLimit
                    || other.state === "inactive" || other.state === "crushed") continue;
                if (wouldCrowd(record.position, delta, other.position, .86)) return false;
            }
            const side = new Vector3(-direction.z, 0, direction.x).scale(record.state === "crawler" ? 0.24 : 0.34);
            const base = record.position.add(new Vector3(0, record.state === "crawler" ? 0.42 : 0.82, 0));
            const origins = [base, base.add(side), base.subtract(side)];
            return origins.every((origin) => !this.rayBlocked(origin, direction, distance + 0.42, distance + 0.3, true));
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
        return steerAround(record, desired, heading => {
            const look = heading.scale(.52);
            for (const other of this.records) {
                if (other === record || !other.enabled || other.id >= this.countLimit
                    || other.state === "inactive" || other.state === "crushed") continue;
                if (wouldCrowd(record.position, look, other.position, .9)) return false;
            }
            return !this.rayBlocked(origin, heading, 1.1, .87, true);
        }, record.id % 2 ? -1 : 1);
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
                const headPitch = active ? Math.max(-0.22, Math.min(0.28, (record.position.y + 0.55 - playerPosition.y) / Math.max(1.5, Math.hypot(dx, dz)))) : 0;
                const impact = active ? (record.strikePoseClock ?? 0) / STRIKE_POSE_SECONDS : 0;
                record.strikePoseClock = Math.max(0, (record.strikePoseClock ?? 0) - deltaSeconds);
                this.poseActor(actor, record.pose, record.state, actor.gaitPhase, actor.stride,
                    active ? record.anticipation : 0, actor.lookYaw, headPitch, impact);
                actor.poseReady = true;
            }
            const skinKey = this.observationVisualization ? String(record.observed) : (record.id + record.group) % 3;
            if (actor.skinKey !== skinKey) {
                actor.skinKey = skinKey;
                const material = !this.observationVisualization ? this.porcelain(skinKey) :
                    record.observed ? this.materials.emissive("mannequin-observed", new Color3(0.05, 0.65, 0.2), 0.22) :
                        this.materials.emissive("mannequin-unobserved", new Color3(0.72, 0.06, 0.035), 0.22);
                for (const mesh of actor.skinMeshes)
                    mesh.material = material;
            }
        }
    }
    poseActor(actor, poseIndex, state, gaitPhase, stride, anticipation, lookYaw = 0, lookPitch = 0, impact = 0) {
        const pose = DISPLAY_POSES[poseIndex % DISPLAY_POSES.length] ?? DISPLAY_POSES[0];
        const gait = Math.sin(gaitPhase) * stride;
        const weightShift = Math.cos(gaitPhase) * stride;
        const tell = Math.min(1, Math.max(0, anticipation));
        const crawl = state === "crawler";
        const run = state === "running";
        // Out-of-phase swing and contact: the unloaded leg lifts; the other
        // stays at the plant height. Gait distance advances only on real movement.
        const leftLift = Math.max(0, weightShift);
        const rightLift = Math.max(0, -weightShift);
        // The shoulder moves first, then one hand locks into the strike lane.
        // These visual beats use the existing anticipation and damage clock.
        const brace = Math.min(1, tell / 0.48) * (1 - impact);
        const cock = Math.max(0, (tell - 0.30) / 0.70) * (1 - impact);
        const lead = poseIndex % 2 === 0 ? -1 : 1;
        actor.body.position.y = crawl ? 0.19 + Math.abs(gait) * 0.042 : Math.abs(gait) * (run ? 0.042 : 0.016);
        actor.body.scaling.y = crawl ? 0.62 : 1;
        actor.body.scaling.x = 1 + pose[4] * 1.12;
        actor.body.rotation.x = crawl ? 1.15 + weightShift * 0.047 - impact * 0.16
            : (run ? 0.20 : 0.02) + pose[4] - brace * 0.22 + impact * 0.25;
        actor.body.rotation.z = gait * (crawl ? 0.085 : run ? 0.055 : 0.036) - impact * 0.05;
        actor.torso.rotation.y = gait * (run ? 0.13 : 0.05) - lead * cock * 0.18 + lead * impact * 0.21;
        actor.torso.rotation.x = brace * 0.12 + cock * 0.08;
        actor.leftLeg.position.y = 0.62 + leftLift * (crawl ? 0.055 : run ? 0.16 : 0.10);
        actor.rightLeg.position.y = 0.62 + rightLift * (crawl ? 0.055 : run ? 0.16 : 0.10);

        if (crawl) {
            actor.leftArm.rotation.set(-1.05 + gait * 0.68 - tell * 0.34 - impact * 0.31, -0.11, -0.23 - leftLift * 0.09);
            actor.rightArm.rotation.set(-1.05 - gait * 0.68 - tell * 0.29 - impact * 0.39, 0.11, 0.23 + rightLift * 0.09);
            actor.leftLeg.rotation.x = 0.15 - gait * 0.29;
            actor.rightLeg.rotation.x = 0.15 + gait * 0.29;
            actor.head.rotation.set(-0.58 + lookPitch, lookYaw * 0.65, pose[2] + gait * 0.046);
        } else {
            const swing = gait * (run ? 0.78 : 0.43) * (1 - tell * 0.75);
            const leftLead = lead < 0;
            actor.leftArm.rotation.set(pose[0] + swing - brace * 0.31 - cock * (leftLead ? 0.49 : 0.19) - impact * (leftLead ? 1.65 : 0.84),
                -0.06 - tell * 0.08, -0.12 - cock * (leftLead ? 0.33 : 0.17));
            actor.rightArm.rotation.set(pose[1] - swing - brace * 0.27 - cock * (leftLead ? 0.16 : 0.52) - impact * (leftLead ? 0.84 : 1.65),
                0.06 + tell * 0.04, 0.12 + cock * (leftLead ? 0.17 : 0.33));
            actor.leftLeg.rotation.x = -gait * (run ? 0.69 : 0.36);
            actor.rightLeg.rotation.x = gait * (run ? 0.69 : 0.36);
            actor.head.rotation.set(pose[3] + lookPitch - tell * 0.13 - (run ? 0.11 : 0), lookYaw, pose[2] - gait * 0.038 - tell * 0.14);
        }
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
                ? new Vector3(record.state === "crawler" ? 0.7 : 1, record.state === "crawler" ? 0.45 : 1, 1)
                : Vector3.Zero();
            const rotation = Quaternion.FromEulerAngles(record.state === "crawler" ? Math.PI / 2.4 : 0, record.rotationY, 0);
            const matrix = Matrix.Compose(scale, rotation, record.position);
            matrix.copyToArray(this.lowDetailMatrices, offset);
        }
        this.lowDetailSource.thinInstanceBufferUpdated("matrix");
        if (this.chapterEnabled) this.lowDetailSource.thinInstanceRefreshBoundingInfo();
    }
    porcelain(variant) {
        return this.materials.solid("mannequin-weathered-porcelain",
            variant === 2 ? new Color3(0.45, 0.47, 0.44) :
            variant === 1 ? new Color3(0.51, 0.44, 0.36) : new Color3(0.62, 0.58, 0.51),
            0.63, 0.025);
    }
    createActor(index) {
        const root = new TransformNode(`mannequin-actor-${index}`, this.scene);
        const body = new TransformNode('mannequin-pose-' + index, this.scene);
        body.parent = root;
        const torso = mannequinTorso(`mannequin-torso-${index}`, this.scene);
        torso.parent = body;
        torso.position.y = 1.25;
        tintPorcelain(torso, 0.1);
        const head = mannequinHead(`mannequin-head-${index}`, this.scene, 12);
        head.parent = body;
        head.position.y = 2.13;
        head.setPivotPoint(new Vector3(0, -0.24, 0));
        tintPorcelain(head, 0.04, true);
        const fracture = addMannequinFracture(head, this.materials);
        fracture.metadata = { mannequinVisual: true };
        const leftArm = mannequinCastArm(`mannequin-arm-l-${index}`, this.scene);
        leftArm.parent = body;
        leftArm.position.set(-0.38, 1.26, 0);
        leftArm.setPivotPoint(new Vector3(0, 0.43, 0));
        tintPorcelain(leftArm, 0.2);
        const rightArm = leftArm.clone(`mannequin-arm-r-${index}`);
        rightArm.parent = body;
        rightArm.position.x = 0.38;
        rightArm.setPivotPoint(new Vector3(0, 0.43, 0));
        const leftLeg = mannequinLeg(`mannequin-leg-l-${index}`, this.scene);
        leftLeg.parent = body;
        leftLeg.position.set(-0.16, 0.62, 0);
        leftLeg.setPivotPoint(new Vector3(0, 0.45, 0));
        tintPorcelain(leftLeg, -0.23);
        const rightLeg = leftLeg.clone(`mannequin-leg-r-${index}`);
        rightLeg.parent = body;
        rightLeg.position.x = 0.16;
        rightLeg.setPivotPoint(new Vector3(0, 0.45, 0));
        const skinMeshes = [torso, head, leftArm, rightArm, leftLeg, rightLeg];
        for (const mesh of skinMeshes) {
            mesh.material = this.porcelain(index % 3);
            mesh.isPickable = false;
            mesh.checkCollisions = false;
            mesh.metadata = { mannequinVisual: true };
        }
        const joints = [];
        for (const [jointIndex, position] of [
            new Vector3(-0.38, 1.69, 0), new Vector3(0.38, 1.69, 0),
            new Vector3(-0.16, 1.05, 0), new Vector3(0.16, 1.05, 0)
        ].entries()) {
            const joint = this.jointSources[jointIndex].createInstance(`mannequin-joint-${index}-${jointIndex}`);
            joint.parent = body;
            joint.position.copyFrom(position);
            joint.isVisible = true;
            joint.isPickable = false;
            joint.metadata = { mannequinVisual: true };
            joints.push(joint);
        }
        root.setEnabled(false);
        addContactShadow(root, 1.65, 1.35, 0);
        return { root, body, head, torso, leftArm, rightArm, leftLeg, rightLeg, joints, skinMeshes, fracture,
            recordId: -1, gaitPhase: 0, stride: 0, lookYaw: 0, poseReady: false };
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
