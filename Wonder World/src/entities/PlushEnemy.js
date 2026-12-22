import { steerAround } from "../systems/EnemyNavigation.js";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { addContactShadow, fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
const BEHAVIOR = {
    crawler: { health: 55, walk: 1.4, run: 2.25, start: 1.7, windup: 0.33, rush: 5.8, duration: 0.58, reach: 1.05, damage: 12, recovery: 2.4, arc: 0.55 },
    watcher: { health: 45, walk: 1.65, run: 2.55, start: 1.55, windup: 0.40, rush: 5.5, duration: 0.54, reach: 1.05, damage: 10, recovery: 2.4, arc: 0.42 },
    bruiser: { health: 78, walk: 0.9, run: 1.35, start: 3.6, windup: 0.76, rush: 6.3, duration: 0.63, reach: 1.17, damage: 17, recovery: 3.2, arc: 0.17 }
};

export class PlushEnemy {
    root;
    state;
    health = 55;
    scene;
    materials;
    player;
    audio;
    fire;
    parts = [];
    body;
    head;
    stuffing;
    activationDistance;
    attackCooldown = 0;
    stateTimer = 0;
    updateTimer = 0;
    lastKnownDistance = Infinity;
    deathTimer = 0;
    spawnPosition;
    initialState;
    kind;
    onCue;
    attackDirection = null;
    lastObserved = false;
    visibilityTimer = 0;
    controlCueShown = false;
    lastSeen = null;
    sightMemory = 0;
    sightClock = 0;
    returnBlocked = 0;
    rearmDelay = 0;
    pursuitTime = 0;
    eyeSignal;
    limbBatch = null;
    gaitTravel = 0;
    torsoRestY = 0;
    headRestY = 0;
    constructor(scene, materials, fire, player, audio, options) {
        this.scene = scene;
        this.materials = materials;
        this.player = player;
        this.audio = audio;
        this.fire = fire;
        this.kind = options.kind ?? "crawler";
        this.health = BEHAVIOR[this.kind].health;
        this.onCue = options.onCue;
        this.activationDistance = options.activationDistance ?? 11;
        this.state = options.dormant === false ? "watching" : "dormant";
        this.initialState = this.state;
        this.spawnPosition = options.position.clone();
        const scale = options.scale ?? 1;
        this.root = new TransformNode(options.name, scene);
        this.root.position.copyFrom(options.position);
        this.root.scaling.setAll(scale);
        this.buildModel(options.name, options.variant ?? 0);
        addContactShadow(this.root, scale * 1.7, scale * 1.3, options.position.y);
        this.stuffing.setEnabled(false);
        this.parts.forEach((part) => {
            part.checkCollisions = false;
            part.isPickable = true;
        });
        fire.register(this.body, {
            health: 46,
            spreadRadius: 2.1,
            onIgnite: () => {
                if (this.state !== "dead") {
                    this.cancelAttack("burning");
                    this.audio.plushCry();
                }
            },
            onBurnTick: (damage) => {
                this.health -= damage * 0.5;
                this.stuffing.setEnabled(true);
            },
            onDestroyed: () => this.kill()
        });
    }
    buildModel(name, variant) {
        const { scene, materials } = this;
        const watcher = this.kind === "watcher";
        const bruiser = this.kind === "bruiser";
        const crawler = this.kind === "crawler";
        const fabric = bruiser ? materials.solid("costurado-canvas", new Color3(0.39, 0.205, 0.145), 0.96)
            : watcher ? materials.solid("vigia-velvet", new Color3(0.15, 0.19, 0.22), 0.92) : materials.get("plush", variant);
        const shell = watcher ? materials.solid("vigia-porcelain", new Color3(0.68, 0.64, 0.53), 0.59) : fabric;
        const socket = materials.solid("plush-recess", new Color3(0.027, 0.012, 0.016), 0.94);
        const thread = materials.solid("plush-frayed-thread", new Color3(0.65, 0.54, 0.39), 0.9);
        const glint = watcher ? materials.emissive("vigia-ivory-pin", new Color3(0.94, 0.66, 0.34), 0.48)
            : materials.emissive("plush-ember-pin", new Color3(0.9, 0.2, 0.07), 0.42);
        const body = sculpt(`${name}-body`, scene, [
            [-0.48, 0, 0], [-0.37, 0.29, 0.22], [-0.1, 0.38, 0.31],
            [0.14, bruiser ? 0.43 : watcher ? 0.29 : 0.37, 0.29, 0.04],
            [0.36, bruiser ? 0.4 : watcher ? 0.23 : 0.32, 0.2, -0.04], [0.42, 0, 0]
        ]);
        this.body = fittedMesh(body, this.root, fabric, 0, watcher ? 0.62 : crawler ? 0.46 : 0.56, 0);
        this.body.scaling.set(bruiser ? 1.53 : watcher ? 0.71 : 1, crawler ? 0.76 : watcher ? 1.13 : 1, crawler ? 1.40 : 1);
        const head = sculpt(`${name}-head`, scene, [
            [-0.29, 0, 0], [-0.24, 0.21, 0.2, 0.04, -0.06], [-0.1, 0.31, 0.28, 0.03, -0.025],
            [0.11, 0.34, 0.27, -0.02], [0.23, 0.25, 0.21, -0.04], [0.3, 0, 0, -0.06]
        ]);
        this.head = fittedMesh(head, this.root, shell, watcher ? -0.05 : 0.035, watcher ? 1.25 : crawler ? 0.89 : 1.1, crawler ? -0.27 : bruiser ? -0.06 : -0.11);
        this.head.scaling.set(bruiser ? 0.89 : watcher ? 0.87 : 1.08, watcher ? 1.25 : crawler ? 0.76 : 0.89, 1);
        this.torsoRestY = this.body.position.y;
        this.headRestY = this.head.position.y;
        const limbs = [];
        const hinges = [];
        const ears = [];
        const cavities = [];
        const marks = [];
        for (const side of [-1, 1]) {
            const ear = taperedLimb("ear", scene, side < 0 ? (watcher ? 0.72 : crawler ? 0.46 : 0.39) : bruiser ? 0.14 : 0.31, watcher ? 0.062 : 0.13, 6);
            ear.position.set(side * 0.22, side < 0 ? (watcher ? 0.45 : 0.36) : 0.26, 0.03);
            ear.rotation.set(side < 0 ? -0.19 : 0.44, 0, side * (watcher ? (side < 0 ? -0.20 : -0.66) : crawler ? -1.01 : -0.65));
            if (watcher && side > 0) ear.scaling.set(0.75, 0.79, 0.8);
            if (crawler && side > 0) ear.rotation.y = 0.42;
            ears.push(ear);
            const armLength = bruiser ? (side < 0 ? 1.08 : 0.74) : watcher ? 0.88 : (side < 0 ? 0.94 : 0.67);
            const arm = taperedLimb("arm", scene, armLength, bruiser ? (side < 0 ? 0.26 : 0.19) : watcher ? 0.072 : 0.12, 7);
            arm.position.set(side * (bruiser ? 0.55 : watcher ? 0.28 : 0.39), bruiser ? 0.56 : watcher ? 0.55 : 0.34, side < 0 ? -0.23 : -0.38);
            arm.rotation.set(watcher ? 0.02 : crawler ? (side < 0 ? 1.18 : 0.74) : 0.64, 0, side * (watcher ? 0.15 : 0.63));
            const footLength = bruiser ? 0.66 : watcher ? 0.58 : 0.41;
            const foot = taperedLimb("foot", scene, footLength, bruiser ? 0.21 : watcher ? 0.082 : 0.14, 7);
            foot.position.set(side * (bruiser ? 0.3 : 0.23), watcher ? 0.29 : 0.24, crawler ? 0.26 : 0.12);
            foot.rotation.set(watcher ? -0.05 : -0.51, 0, side * (watcher ? 0.10 : 0.28));
            for (const [piece, length, forelimb] of [[arm, armLength, true], [foot, footLength, false]]) {
                const top = length * 0.40;
                hinges.push({
                    count: piece.getTotalVertices(), side, forelimb,
                    x: piece.position.x - Math.sin(piece.rotation.z) * Math.cos(piece.rotation.x) * top,
                    y: piece.position.y + Math.cos(piece.rotation.z) * Math.cos(piece.rotation.x) * top,
                    z: piece.position.z + Math.sin(piece.rotation.x) * top
                });
                limbs.push(piece);
            }
            const hollow = MeshBuilder.CreateSphere("socket", { diameter: side > 0 && watcher ? 0.24 : 0.185, segments: 7 }, scene);
            hollow.position.set(side * 0.132, side < 0 ? 0.081 : 0.039, -0.245);
            hollow.scaling.set(1, side > 0 ? 1.22 : 0.78, 0.48);
            hollow.rotation.z = side * 0.23;
            cavities.push(hollow);
        }
        const mouth = MeshBuilder.CreateSphere("split-mouth", { diameter: 0.42, segments: 7 }, scene);
        mouth.position.set(0.046, -0.153, -0.253);
        mouth.scaling.set(crawler ? 1.12 : 1, bruiser ? 0.51 : watcher ? 0.23 : 0.43, 0.31);
        mouth.rotation.z = crawler ? -0.18 : watcher ? 0.09 : 0.14;
        cavities.push(mouth);
        const addMark = (set, label, width, height, x, y, z, tilt) => {
            const mark = MeshBuilder.CreateBox(label, { width, height, depth: 0.026 }, scene);
            mark.position.set(x, y, z);
            mark.rotation.z = tilt;
            set.push(mark);
        };
        if (crawler) {
            addMark(cavities, "crawler-open-cheek-seam", 0.177, 0.048, -0.162, -0.103, -0.244, 0.7);
            addMark(cavities, "crawler-open-left-brow", 0.094, 0.036, -0.17, 0.139, -0.225, -0.52);
        } else if (bruiser) {
            addMark(cavities, "costurado-brow-scar", 0.174, 0.05, -0.10, 0.152, -0.242, -0.36);
            for (const [x,y,t] of [[-0.165,0.144,0.5],[-0.105,0.135,0.65],[-0.047,0.119,0.55]]) {
                addMark(marks, "costurado-brow-staple", 0.021, 0.077, x, y, -0.268, t);
            }
        } else {
            addMark(cavities, "vigia-crooked-mask-lip", 0.14, 0.028, -0.108, -0.103, -0.255, -0.39);
            addMark(marks, "vigia-short-mask-motif", 0.07, 0.029, 0.112, -0.053, -0.274, 0.27);
            addMark(marks, "vigia-short-mask-motif", 0.043, 0.024, 0.153, -0.026, -0.255, 0.39);
        }
        const damagedFace = joinDetails(`${name}-face-cavities`, cavities, this.head, socket);
        const eye = fittedMesh(MeshBuilder.CreatePolyhedron(`${name}-remaining-button`, { type: 1, size: watcher ? 0.064 : 0.044 }, scene),
            this.head, glint, watcher ? 0.125 : -0.134, watcher ? 0.04 : 0.08, -0.29);
        eye.scaling.z = 0.46;
        this.eyeSignal = eye;
        const stitches = marks;
        for (let index = 0; index < 5; index += 1) {
            const stitch = MeshBuilder.CreateBox("thread", { width: 0.024, height: 0.1 + index % 2 * 0.03, depth: 0.021 }, scene);
            stitch.position.set(-0.1 + index * 0.068, -0.163 + index * 0.008, -0.323 + Math.abs(index - 2) * 0.008);
            stitch.rotation.z = index % 2 ? 0.29 : -0.34;
            stitches.push(stitch);
        }
        if (crawler) {
            // A split cheek and skewed cross-stitches share the existing face batches.
            for (const [x, y, tilt] of [[-0.20, -0.11, -0.57], [-0.23, -0.056, 0.43], [-0.24, -0.005, -0.52]]) {
                const repair = MeshBuilder.CreateBox("crawler-cheek-repair", { width: 0.085, height: 0.025, depth: 0.025 }, scene);
                repair.position.set(x, y, -0.218);
                repair.rotation.z = tilt;
                stitches.push(repair);
            }
        }
        if (bruiser) {
            const tornHem = [];
            for (let index = 0; index < 7; index += 1) {
                const stitch = MeshBuilder.CreateBox("costurado-repair-thread", { width: 0.105, height: 0.027, depth: 0.022 }, scene);
                stitch.position.set(-0.18 + index * 0.063, 0.25 - index * 0.067, -0.273 - Math.sin(index * Math.PI / 7) * 0.052);
                stitch.rotation.z = index % 2 ? -0.16 : 0.39;
                tornHem.push(stitch);
            }
            for (const [x,y,t] of [[0.17,0.16,-0.42],[0.24,0.104,-0.44],[0.31,0.056,-0.34]]) {
                addMark(tornHem, "costurado-pad-staple", 0.076, 0.025, x, y, -0.277, t);
            }
            this.parts.push(joinDetails(`${name}-torso-stitches`, tornHem, this.body, thread));
        }
        if (watcher) {
            const cracks = [];
            for (const [x, y, length, tilt] of [
                [-0.125, 0.18, 0.14, 0.82], [-0.18, 0.142, 0.09, -0.65], [0.052, 0.14, 0.13, 0.72],
                [0.09, 0.198, 0.088, -0.46], [0.148, 0.205, 0.10, 1.31]
            ]) {
                const crack = MeshBuilder.CreateBox("vigia-porcelain-crack", { width: 0.02, height: length, depth: 0.038 }, scene);
                crack.position.set(x, y, -0.244);
                crack.rotation.z = tilt;
                cracks.push(crack);
            }
            this.parts.push(joinDetails(`${name}-porcelain-cracks`, cracks, this.head, socket));
        }
        this.stuffing = fittedMesh(sculpt(`${name}-stuffing`, scene, [
            [-0.11, 0, 0], [-0.06, 0.16, 0.10], [0.045, 0.19, 0.085, 0.02], [0.09, 0, 0, 0.08]
        ], 7), this.body, thread, 0.25, -0.03, -0.275);
        const limbMesh = joinDetails(`${name}-limbs`, limbs, this.root, fabric);
        this.prepareLimbBatch(limbMesh, hinges);
        this.parts.push(this.body, this.head, damagedFace, eye,
            joinDetails(`${name}-torn-ears`, ears, this.head, fabric),
            limbMesh,
            joinDetails(`${name}-face-stitches`, stitches, this.head, thread));
    }
    // One mutable batch preserves the original limb draw count. Each segment of
    // the merged geometry is rotated around its own planted shoulder or hip.
    prepareLimbBatch(mesh, hinges) {
        const positions = mesh.getVerticesData("position");
        const normals = mesh.getVerticesData("normal");
        if (!positions || !normals || hinges.reduce((sum, hinge) => sum + hinge.count * 3, 0) !== positions.length) return;
        const base = Float32Array.from(positions);
        const baseNormals = Float32Array.from(normals);
        const work = Float32Array.from(base);
        const workNormals = Float32Array.from(baseNormals);
        mesh.setVerticesData("position", work, true);
        mesh.setVerticesData("normal", workNormals, true);
        this.limbBatch = { mesh, hinges, base, baseNormals, work, workNormals, lastPose: [NaN, NaN, NaN] };
    }
    poseLimbs(mode, phase = 0, amount = 0) {
        const batch = this.limbBatch;
        if (!batch) return;
        const { mesh, hinges, base, baseNormals, work, workNormals, lastPose } = batch;
        if (lastPose[0] === mode && lastPose[1] === phase && lastPose[2] === amount) return;
        lastPose[0] = mode;
        lastPose[1] = phase;
        lastPose[2] = amount;
        const crawler = this.kind === "crawler";
        const watcher = this.kind === "watcher";
        let index = 0;
        for (const { side, forelimb, x, y, z, count } of hinges) {
            let pitch = 0, splay = 0, lift = 0, reach = 0;
            if (mode === "gait") {
                const wave = Math.sin(phase + (side > 0 ? Math.PI : 0) + (forelimb ? 0 : Math.PI));
                const swing = Math.max(0, Math.cos(phase + (side > 0 ? Math.PI : 0) + (forelimb ? 0 : Math.PI)));
                pitch = wave * amount * (crawler && forelimb ? 0.38 : watcher ? 0.57 : 0.36);
                lift = swing * amount * (crawler ? 0.066 : watcher ? 0.12 : 0.087);
                reach = (crawler && forelimb ? 0.073 : 0.042) * wave * amount;
                splay = side * swing * (crawler ? 0.095 : 0.054) * amount;
            } else if (mode === "wind") {
                const lead = side < 0;
                pitch = amount * (forelimb ? (watcher ? (lead ? -0.22 : 0.6) : lead ? 0.78 : 0.36) : -0.21);
                splay = side * amount * (forelimb ? (watcher ? 0.135 : 0.27) : 0.12);
                reach = amount * (forelimb ? (crawler && !lead ? -0.034 : 0.07) : -0.045);
            } else if (mode === "lunge") {
                const lead = side < 0;
                pitch = amount * (forelimb ? (lead ? -0.71 : watcher ? -0.43 : -0.31) : 0.48);
                reach = amount * (forelimb ? (lead ? -0.21 : -0.11) : 0.072);
                lift = amount * (forelimb ? 0.049 : 0.1);
                splay = side * amount * (watcher ? 0.095 : 0.16);
            } else if (mode === "land") {
                pitch = amount * (forelimb ? -0.25 : 0.28);
                splay = side * amount * (forelimb ? 0.22 : 0.10);
            } else if (mode === "flinch") {
                pitch = Math.sin(phase + side) * amount * 0.4;
                splay = side * amount * 0.13;
            }
            const cx = Math.cos(pitch), sx = Math.sin(pitch);
            const cz = Math.cos(splay), sz = Math.sin(splay);
            const limit = index + count * 3;
            for (; index < limit; index += 3) {
                const a = base[index] - x, b = base[index + 1] - y, c = base[index + 2] - z;
                const h = b * cx - c * sx;
                work[index] = x + a * cz - h * sz;
                work[index + 1] = y + a * sz + h * cz + lift;
                work[index + 2] = z + b * sx + c * cx + reach;
                const nx = baseNormals[index], ny = baseNormals[index + 1], nz = baseNormals[index + 2];
                const nh = ny * cx - nz * sx;
                workNormals[index] = nx * cz - nh * sz;
                workNormals[index + 1] = nx * sz + nh * cz;
                workNormals[index + 2] = ny * sx + nz * cx;
            }
        }
        mesh.updateVerticesData("position", work, true);
        mesh.updateVerticesData("normal", workNormals);
        const weight = mode === "wind" ? amount * 0.1 : mode === "land" ? amount * 0.08 : 0;
        this.body.position.y = this.torsoRestY - weight;
        this.head.position.y = this.headRestY - weight * 0.75;
    }
    applyAttackTell(progress) {
        const t = Math.min(1, Math.max(0, progress));
        const plant = Math.min(1, t / 0.42);
        const cock = Math.max(0, (t - 0.28) / 0.72);
        const load = cock * cock * (3 - 2 * cock);
        const watcher = this.kind === "watcher";
        const bruiser = this.kind === "bruiser";
        this.root.rotation.x = plant * (bruiser ? 0.37 : watcher ? 0.11 : 0.29);
        this.root.rotation.z = load * (bruiser ? -0.17 : watcher ? 0.04 : -0.09);
        this.head.rotation.x = plant * (watcher ? -0.21 : 0.18);
        this.head.rotation.y = load * (watcher ? -0.26 : bruiser ? 0.22 : -0.12);
        this.head.rotation.z = load * (watcher ? 0.31 : -0.16);
        this.eyeSignal.scaling.x = this.eyeSignal.scaling.y = 1 + load * (watcher ? 0.19 : 0.29);
        this.poseLimbs("wind", 0, 0.32 * plant + 0.68 * load);
    }
    applyAttackLaunch(extension) {
        this.root.rotation.z = extension * (this.kind === "bruiser" ? 0.16 : -0.10);
        this.head.rotation.x = -extension * 0.16;
        this.poseLimbs("lunge", 0, extension);
    }
    posePreview(time, clip) {
        const behavior = BEHAVIOR[this.kind];
        const cycle = time % 3.3;
        const wind = clip === "Preparar e investir" && cycle < 1.25 ? cycle / 1.25 : 0;
        const launch = clip === "Preparar e investir" && cycle >= 1.25 && cycle < 1.97
            ? Math.sin((cycle - 1.25) / 0.72 * Math.PI) : 0;
        const land = clip === "Preparar e investir" && cycle >= 1.97 && cycle < 2.6
            ? 1 - (cycle - 1.97) / 0.63 : 0;
        const approach = clip === "Aproximação";
        const phase = time * (this.kind === "bruiser" ? 5.8 : this.kind === "watcher" ? 7.8 : 8.6);
        this.root.position.y = launch * behavior.arc;
        this.root.rotation.x = wind * 0.26 - launch * 0.11;
        this.root.rotation.z = approach ? Math.sin(phase * 0.5) * 0.06 : 0;
        this.head.rotation.x = 0;
        this.head.rotation.y = 0;
        this.head.rotation.z = Math.sin(time * 2.7) * (approach ? 0.07 : 0.03) - wind * 0.19;
        this.eyeSignal.scaling.x = this.eyeSignal.scaling.y = 1 + wind * 0.33;
        this.stuffing.setEnabled(clip === "Rasgo exposto");
        if (wind > 0) this.applyAttackTell(wind);
        else if (launch > 0) this.applyAttackLaunch(launch);
        else if (land > 0) this.poseLimbs("land", 0, land);
        else this.poseLimbs(approach ? "gait" : "idle", approach ? phase : 0, approach ? 1 : 0);
    }
    animateTravel(move, stride = 1) {
        if (move.lengthSquared() > .000001) {
            const origin = this.root.position.add(new Vector3(0, .72, 0));
            const heading = steerAround(this, move.clone().normalize(),
                candidate => !this.pickCollider(origin, candidate, .86)?.hit);
            move = heading.scale(move.length());
        }
        const x = this.root.position.x, z = this.root.position.z;
        const moved = this.moveSafely(move);
        const travel = Math.hypot(this.root.position.x - x, this.root.position.z - z);
        this.gaitTravel += travel * (this.kind === "bruiser" ? 5.3 : this.kind === "watcher" ? 7.6 : 8.3);
        this.poseLimbs("gait", this.gaitTravel, moved ? stride : 0);
        return moved;
    }
    containsMesh(mesh) {
        let current = mesh;
        while (current) {
            if (current === this.root)
                return true;
            current = current.parent ?? null;
        }
        return false;
    }
    takeDamage(amount, impulseDirection) {
        if (this.state === "dead" || amount <= 0)
            return false;
        this.health = Math.max(0, this.health - amount);
        if (impulseDirection) {
            const push = impulseDirection.clone();
            push.y = 0;
            if (push.lengthSquared() > 0.001)
                this.moveSafely(push.normalize().scale(0.45));
        }
        this.cancelAttack(this.health <= 0 ? "dead" : "retreating");
        this.audio.plushCry();
        if (this.health <= 0)
            this.kill();
        return true;
    }
    repelFrom(position, strength = 1) {
        if (this.state === "dead")
            return;
        const away = this.getPosition().subtract(position);
        away.y = 0;
        if (away.lengthSquared() > 0.001)
            this.moveSafely(away.normalize().scale(Math.max(0.15, strength) * 0.52));
        this.cancelAttack("retreating");
    }
    isDead() {
        return this.state === "dead";
    }
    resetForPlayerRespawn() {
        if (this.state === "dead") {
            this.root.setEnabled(false);
            return;
        }
        this.root.position.copyFrom(this.spawnPosition);
        this.root.rotation.set(0, 0, 0);
        this.gaitTravel = 0;
        this.poseLimbs("idle");
        this.state = this.initialState;
        this.stateTimer = 0;
        this.attackCooldown = 1.5;
        this.attackDirection = null;
        this.visibilityTimer = 0;
        this.lastObserved = false;
        this.lastSeen = null;
        this.sightMemory = this.sightClock = this.returnBlocked = this.rearmDelay = this.pursuitTime = 0;
        this.eyeSignal.scaling.x = this.eyeSignal.scaling.y = 1;
    }
    activate() {
        if (this.state === "dormant") {
            this.state = "watching";
            this.stateTimer = 0;
        }
    }
    reveal() {
        this.activate();
        this.root.rotation.z = (Math.random() - 0.5) * 0.16;
    }
    getPosition() {
        return this.root.getAbsolutePosition();
    }
    dispose() {
        this.parts.forEach((part) => part.dispose());
        this.stuffing.dispose();
        this.root.dispose();
    }
    update(deltaSeconds) {
      if (deltaSeconds <= 0) return;
      if (this.state === "dead") {
        this.deathTimer += deltaSeconds;
        if (this.deathTimer > 1.35 && this.root.isEnabled()) this.root.setEnabled(false);
        return;
      }
      const position = this.getPosition();
      const distance = Vector3.Distance(position, this.player.collider.position);
      this.lastKnownDistance = distance;
      this.attackCooldown = Math.max(0, this.attackCooldown - deltaSeconds);
      this.rearmDelay = Math.max(0, this.rearmDelay - deltaSeconds);
      this.sightMemory = Math.max(0, this.sightMemory - deltaSeconds);
      this.sightClock -= deltaSeconds;
      if (distance > 28 && this.state !== "burning" && this.state !== "dormant" && this.state !== "returning")
        this.cancelAttack("returning");
      if (distance > 28 && this.state === "dormant") return;
      this.updateTimer += deltaSeconds;
      this.stateTimer += deltaSeconds;
      this.visibilityTimer = Math.max(0, (this.visibilityTimer || 0) - deltaSeconds);
      const updateInterval = distance > 14 ? 0.18 : distance > 6 ? (this.state === "dormant" ? 0.1 : 0.065) : 0;
      if (this.updateTimer < updateInterval) return;
      const step = Math.min(0.18, this.updateTimer);
      this.updateTimer = 0;

      if (this.state === "returning") {
        this.returnHome(position, distance, step);
        return;
      }
      const playerPosition = this.player.collider.position;
      const withinTerritory = Vector3.DistanceSquared(playerPosition, this.spawnPosition) < 23 ** 2
        && Vector3.DistanceSquared(position, this.spawnPosition) < 18 ** 2;
      const canSense = withinTerritory && distance < (this.state === "dormant" ? this.activationDistance : 19)
        && Math.abs(playerPosition.y - position.y) < 2;
      if (this.sightClock <= 0) {
        this.sightClock = 0.22;
        if (canSense && this.lineClearToPlayer(position)) {
          this.lastSeen = playerPosition.clone();
          this.sightMemory = 2.6;
        }
      }
      if (this.state === "dormant") {
        if (this.rearmDelay === 0 && canSense && this.sightMemory > 0
            && (!this.inView(position, 0.75) || distance < 4.2))
          this.activate();
        return;
      }
      const committed = this.state === "winding" || this.state === "lunging";
      this.pursuitTime += step;
      if (this.state !== "burning" && (!withinTerritory || (!committed && (this.sightMemory <= 0 || this.pursuitTime >= 22)))) {
        this.cancelAttack("returning");
        return;
      }

      if (this.state !== "burning" && this.state !== "retreating" && this.fire.isFireNear(position, 2.4)) {
        this.cancelAttack("retreating");
        this.audio.plushCry();
      }

      if (this.kind === "watcher" && (this.state === "watching" || this.state === "crawling" || this.state === "winding" || this.state === "lunging")) {
        if (this.visibilityTimer <= 0) {
          this.visibilityTimer = 0.12;
          this.lastObserved = this.inView(position, 0.67) && this.canBeReachedFrom(this.player.camera.globalPosition);
        }
        if (this.lastObserved) {
          if (!this.controlCueShown && distance < 8) {
            this.controlCueShown = true;
            this.onCue?.("o Vigia para assim que você o encara");
          }
          if (this.state === "winding" || this.state === "lunging") this.cancelAttack("watching", true);
          this.stateTimer = 0;
          return;
        }
      }

      const toPlayer = (this.lastSeen ?? playerPosition).subtract(position);
      toPlayer.y = 0;
      const direction = toPlayer.lengthSquared() > 0.001 ? toPlayer.normalize() : Vector3.Zero();
      const moveDirection = this.attackDirection ?? direction;
      const facing = Math.atan2(moveDirection.x, moveDirection.z) + Math.PI;
      this.root.rotation.y += this.shortestAngle(this.root.rotation.y, facing) * Math.min(1, step * 5);
      this.head.rotation.y = Math.sin(this.stateTimer * 1.7) * 0.12;
      const behavior = BEHAVIOR[this.kind ?? "crawler"];
      const floor = this.spawnPosition?.y ?? 0;

      if (this.state === "watching") {
        this.root.rotation.x *= Math.max(0, 1 - step * 8);
        this.head.rotation.x *= Math.max(0, 1 - step * 8);
        this.eyeSignal.scaling.x += (1 - this.eyeSignal.scaling.x) * Math.min(1, step * 8);
        this.eyeSignal.scaling.y = this.eyeSignal.scaling.x;
        this.poseLimbs("idle");
        this.head.rotation.z = Math.sin(this.stateTimer * 2.6) * 0.08;
        if (this.stateTimer > 0.9 || distance < 5) {
          this.state = "crawling";
          this.stateTimer = 0;
        }
      } else if (this.state === "crawling") {
        const pace = this.attackCooldown > 0.75 ? 0.62 : 1;
        this.animateTravel(direction.scale((distance < 3.2 ? behavior.run : behavior.walk) * pace * step), pace);
        this.root.position.y = floor + Math.sin(this.stateTimer * 8) * 0.018;
        this.root.rotation.z = Math.sin(this.stateTimer * 7) * 0.08;
        if (distance < behavior.start && this.attackCooldown <= 0 && this.lineClearToPlayer(position)) {
          this.state = "winding";
          this.stateTimer = 0;
          const attack = playerPosition.subtract(position);
          attack.y = 0;
          this.attackDirection = attack.lengthSquared() > .001 ? attack.normalize() : direction;
          this.audio.plushCry();
          this.onCue?.(this.kind === "bruiser" ? "o Costurado firma os pés para a investida" : "as costuras esticam antes do bote");
        }
      } else if (this.state === "winding") {
        const t = Math.min(1, this.stateTimer / behavior.windup);
        this.applyAttackTell(t);
        if (t >= 1) {
          this.stateTimer = 0;
          this.state = "lunging";
          this.root.rotation.x = 0;
        }
      } else if (this.state === "lunging") {
        const moved = this.moveSafely(moveDirection.scale(step * behavior.rush));
        const extension = Math.sin(Math.min(1, this.stateTimer / behavior.duration) * Math.PI);
        this.root.position.y = floor + extension * behavior.arc;
        this.applyAttackLaunch(extension);
        const remaining = playerPosition.subtract(this.root.position);
        remaining.y = 0;
        if (remaining.length() < behavior.reach && this.attackCooldown <= 0
            && (remaining.lengthSquared() < .12 || Vector3.Dot(moveDirection, remaining.normalize()) >= .32)
            && this.lineClearToPlayer(this.root.position)) {
            this.player.damage(behavior.damage);
          this.attackCooldown = behavior.recovery;
        }
        if (this.stateTimer > behavior.duration || (!moved && this.stateTimer > 0.12)) {
          this.cancelAttack("recovering");
          this.attackCooldown = Math.max(this.attackCooldown, behavior.recovery);
        }
      } else if (this.state === "recovering") {
        const settle = Math.min(1, this.stateTimer / (this.kind === "bruiser" ? 1.05 : 0.65));
        this.root.rotation.x = -Math.sin(settle * Math.PI) * 0.29;
        this.head.rotation.z = (1 - settle) * 0.21;
        this.poseLimbs("land", 0, 1 - settle);
        if (settle >= 1) this.cancelAttack("crawling");
      } else if (this.state === "retreating") {
        this.animateTravel(direction.scale(step * -2.8), 0.76);
        if (this.stateTimer > 1.3) this.cancelAttack("crawling");
      } else if (this.state === "burning") {
        this.moveSafely(direction.scale(step * -1.9));
        this.root.rotation.y += step * 3.4;
        this.root.rotation.z = Math.sin(this.stateTimer * 13) * 0.28;
        this.poseLimbs("flinch", this.stateTimer * 12, 0.7);
        if (this.health <= 0) this.kill();
      }
    }

    returnHome(position, playerDistance, dt) {
        const offset = this.spawnPosition.subtract(position);
        offset.y = 0;
        const distance = offset.length();
        if (distance > 0.27) {
            const direction = offset.scale(1 / distance);
            const facing = Math.atan2(direction.x, direction.z) + Math.PI;
            this.root.rotation.y += this.shortestAngle(this.root.rotation.y, facing) * Math.min(1, dt * 5);
            const moved = this.animateTravel(direction.scale(Math.min(distance, dt * 2.2)), 0.69);
            this.returnBlocked = moved ? 0 : this.returnBlocked + dt;
            if (this.returnBlocked < 3.5 || playerDistance < 13)
                return;
            this.root.position.copyFrom(this.spawnPosition);
        }
        this.lastSeen = null;
        this.sightMemory = this.returnBlocked = this.pursuitTime = 0;
        this.rearmDelay = 2.5;
        this.cancelAttack("dormant");
    }

    cancelAttack(state, keepPose = false) {
      this.state = state;
      this.stateTimer = 0;
      this.attackDirection = null;
      this.root.position.y = this.spawnPosition?.y ?? 0;
      if (keepPose) return;
      this.root.rotation.x = 0;
      this.head.rotation.x = 0;
      if (this.eyeSignal) this.eyeSignal.scaling.x = this.eyeSignal.scaling.y = 1;
      if (state === "dormant") this.poseLimbs("idle");
    }

    inView(position, angle) {
      const offset = position.add(new Vector3(0, 0.72, 0)).subtract(this.player.camera.globalPosition);
      return offset.lengthSquared() <= 0.05 || Vector3.Dot(this.player.forward(), offset.normalize()) > angle;
    }

    canBeReachedFrom(origin) {
      return this.lineIsClear(origin, this.getPosition().add(new Vector3(0, 0.72, 0)));
    }

    lineClearToPlayer(position) {
      return this.lineIsClear(position.add(new Vector3(0, 0.72, 0)), this.player.collider.position.add(new Vector3(0, 0.74, 0)));
    }

    lineIsClear(origin, target) {
      const diff = target.subtract(origin);
      const distance = diff.length();
      if (distance <= 0.06) return true;
        const hit = this.pickCollider(origin, diff.scale(1 / distance), distance);
      return !hit?.hit || hit.distance >= distance - 0.08;
    }

    pickCollider(origin, direction, distance) {
        const ray = new Ray(origin, direction, distance);
        let closest = null;
        for (const mesh of this.player.getCollisionMeshes()) {
            if (mesh === this.player.collider || !mesh.checkCollisions || !mesh.isEnabled()) continue;
            const {minimumWorld, maximumWorld} = mesh.getBoundingInfo().boundingBox;
            if (!ray.intersectsBoxMinMax(minimumWorld, maximumWorld) || this.containsMesh(mesh)) continue;
            const pick = mesh.hasThinInstances && mesh.thinInstanceEnablePicking
                ? this.scene.pickWithRay(ray, part => part === mesh) : ray.intersectsMesh(mesh, false);
            if (pick?.hit && pick.distance <= distance && (!closest || pick.distance < closest.distance)) closest = pick;
        }
        return closest;
    }

    moveSafely(movement) {
        const horizontal = movement.clone();
        horizontal.y = 0;
        if (horizontal.lengthSquared() < 0.000001)
            return false;
        const canMove = (delta) => {
            const distance = delta.length();
            if (distance < 0.0001)
                return true;
            const direction = delta.scale(1 / distance);
            const side = new Vector3(-direction.z, 0, direction.x).scale(0.38);
            const base = this.root.position.add(new Vector3(0, 0.72, 0));
            const origins = [base, base.add(side), base.subtract(side)];
            return origins.every((origin) => {
                const pick = this.pickCollider(origin, direction, distance + 0.46);
                return !pick?.hit || pick.distance > distance + 0.34;
            });
        };
        if (canMove(horizontal)) {
            this.root.position.addInPlace(horizontal);
            return true;
        }
        const axes = [new Vector3(horizontal.x, 0, 0), new Vector3(0, 0, horizontal.z)]
            .sort((a, b) => b.lengthSquared() - a.lengthSquared());
        let moved = false;
        for (const axis of axes) {
            if (axis.lengthSquared() > 0.000001 && canMove(axis)) {
                this.root.position.addInPlace(axis);
                moved = true;
            }
        }
        return moved;
    }
    kill() {
        if (this.state === "dead" && this.deathTimer > 0)
            return;
        this.state = "dead";
        this.deathTimer = 0.001;
        this.stuffing.setEnabled(true);
        this.root.rotation.z = Math.PI / 2;
        this.root.position.y = 0.22;
        this.parts.forEach((part) => {
            part.isPickable = false;
            part.checkCollisions = false;
            part.material = this.materials.get("burned", 0);
        });
    }
    shortestAngle(from, to) {
        let difference = (to - from + Math.PI) % (Math.PI * 2) - Math.PI;
        if (difference < -Math.PI)
            difference += Math.PI * 2;
        return difference;
    }
}
