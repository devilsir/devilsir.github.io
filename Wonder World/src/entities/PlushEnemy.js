import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { PathWalker, navigationFor } from "../systems/NavGrid.js";
import { HuntDirector, hearingRange, interceptPoint, sightRate } from "../systems/HuntDirector.js";
import { addContactShadow } from "./HorrorMesh.js";
import { FigureRig } from "./FigureRig.js";
import { cyclePerMeter, stepCycle } from "./LimbPose.js";
import { buildPlushModel } from "./PlushModel.js";

// Rastejante: rápido, vem em ziguezague e foge do fogo.
// Vigia: só anda quando ninguém olha, e procura chegar por trás.
// Costurado: lento, resiste à tocha e investe em linha reta; contra a parede, fica atordoado.
const BEHAVIOR = {
    crawler: { health: 55, walk: 1.75, run: 2.75, start: 2.1, windup: 0.42, rush: 6.0, duration: 0.56, reach: 1.05, damage: 12, recovery: 2.1, arc: 0.50, sight: 13, fear: 2.3, turn: 7.5, ring: 3.3, radius: 0.36 },
    watcher: { health: 45, walk: 2.05, run: 3.0, start: 1.7, windup: 0.46, rush: 5.2, duration: 0.50, reach: 1.05, damage: 10, recovery: 2.4, arc: 0.12, sight: 16, fear: 0.55, turn: 9, ring: 3.8, radius: 0.34 },
    bruiser: { health: 78, walk: 1.05, run: 1.6, start: 5.2, windup: 0.92, rush: 6.6, duration: 1.05, reach: 1.25, damage: 17, recovery: 2.9, arc: 0, sight: 13, fear: 0.42, turn: 3.6, ring: 4.6, radius: 0.46 }
};
const FLAME_REACH = 6.2;
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => { const t = clamp01(value); return t * t * (3 - 2 * t); };

export class PlushEnemy {
    health = 55;
    attackCooldown = 0;
    stateTimer = 0;
    updateTimer = 0;
    lastKnownDistance = Infinity;
    huntDistance = Infinity;
    deathTimer = 0;
    attackDirection = null;
    lastObserved = false;
    visibilityTimer = 0;
    controlCueShown = false;
    lastSeen = null;
    heading = null;
    awareness = 0;
    sightMemory = 0;
    sightClock = 0;
    rearmDelay = 0;
    returnBlocked = 0;
    fear = 0;
    pace = 0;
    cycle = 0;
    clock = 0;
    lookYaw = 0;
    searchLeft = 0;
    searchPoint = null;
    walker = new PathWalker();
    pose = { stride: 0, wind: 0, launch: 0, land: 0, flinch: 0, tilt: 0, sag: 0 };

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
        this.director = options.director ?? new HuntDirector();
        this.soloDirector = !options.director;
        this.state = options.dormant === false ? "watching" : "dormant";
        this.initialState = this.state;
        this.spawnPosition = options.position.clone();
        this.scale = options.scale ?? 1;
        this.seed = (options.variant ?? 0) * 1.7 + options.position.x * 0.31;
        this.root = new TransformNode(options.name, scene);
        this.root.position.copyFrom(options.position);
        this.root.scaling.setAll(this.scale);
        this.model = buildPlushModel(options.name, this.kind, options.variant ?? 0, scene, materials, this.root);
        this.parts = this.model.parts;
        this.body = this.model.body;
        this.head = this.model.head;
        this.stuffing = this.model.stuffing;
        this.stuffing.setEnabled(false);
        for (const part of this.parts) {
            part.checkCollisions = false;
            part.isPickable = true;
        }
        this.applyPose(1);
        addContactShadow(this.root, this.scale * 1.7, this.scale * 1.3, options.position.y);
        this.rig = new FigureRig(this.root, materials);
        this.director.join(this);
        fire.register(this.body, {
            health: 46,
            spreadRadius: 2.1,
            onIgnite: () => {
                if (this.state !== "dead") {
                    this.changeState("burning");
                    this.audio.plushCry();
                }
            },
            onBurnTick: (damage) => {
                this.health -= damage * 0.5;
                this.stuffing.setEnabled(true);
            },
            onDestroyed: () => this.kill(true)
        });
    }

    get grid() {
        return navigationFor(this.scene, this.player);
    }

    // ------------------------------------------------------------ pose
    // Cada pata tem seu momento no ciclo. Quadrúpede: diagonais juntas. Bípede: alternadas.
    applyPose(blend = 1) {
        const { model, pose, kind } = this;
        const { build, frame, chest, neck, head, eye, ears, arms, legs } = model;
        const crawler = kind === "crawler", watcher = kind === "watcher", bruiser = kind === "bruiser";
        const { stride, wind, launch, land, flinch, tilt, sag } = pose;
        const breath = Math.sin(this.clock * (bruiser ? 1.5 : 2.2) + this.seed);
        const phase = this.cycle;
        const bob = Math.cos(phase * Math.PI * 4) * stride;
        const plant = ease(wind / 0.42), load = ease((wind - 0.25) / 0.75);
        const drop = plant * (crawler ? 0.13 : watcher ? 0.10 : 0.12) + land * (watcher ? 0.12 : 0.15) + sag;

        frame.position.set(0, launch * 0.05, load * (bruiser ? 0.26 : 0.17) - launch * 0.12);
        frame.rotation.set(
            (crawler ? load * 0.24 - launch * 0.30 : bruiser ? load * 0.10 - launch * 0.26 : -load * 0.05 - launch * 0.32) + land * 0.12,
            Math.sin(phase * Math.PI * 2) * stride * (watcher ? 0.10 : 0.07),
            Math.sin(phase * Math.PI * 2) * stride * (bruiser ? 0.075 : 0.045) + Math.sin(this.clock * 31) * flinch * 0.14 + (bruiser ? -load * 0.12 : 0));
        chest.position.set(build.chest[0], build.chest[1] - drop + bob * 0.014 + breath * 0.004, build.chest[2]);
        chest.rotation.set(build.lean - (watcher ? stride * 0.16 : 0) - (bruiser ? plant * 0.18 : 0), 0, Math.sin(phase * Math.PI * 2) * stride * -0.05);
        chest.scaling.setAll(1 + breath * 0.011 + load * 0.03);

        neck.position.set(build.neck[0], build.neck[1] - drop * 0.86 + bob * 0.02, build.neck[2] + (watcher ? -stride * 0.06 : 0) + load * 0.07 - launch * 0.08);
        const nod = watcher ? -0.03 : crawler ? 0.10 : 0.05;
        neck.rotation.set(nod - load * (watcher ? -0.10 : 0.30) + launch * 0.18 + land * 0.22 + breath * 0.012, this.lookYaw,
            tilt + Math.sin(phase * Math.PI * 2) * stride * 0.06 + load * (watcher ? 0.34 : -0.14) + Math.sin(this.clock * 23) * flinch * 0.22);
        head.position.y = watcher ? 0.19 : 0.13;
        eye.scaling.setAll(1 + load * 0.38 + (this.awareness > 0.4 ? 0.08 : 0));
        for (const { pivot, rest, side } of ears) {
            const flap = Math.sin(phase * Math.PI * 4 + side) * stride * 0.13 + breath * 0.02;
            pivot.rotation.set(rest.x + plant * 0.42 - launch * 0.55 + flap, rest.y, rest.z + side * (flap * 0.6 - plant * 0.16));
        }

        const reachOf = (offset) => stepCycle(phase + offset);
        arms.forEach((arm, index) => {
            const side = index ? 1 : -1, lead = index === 0;
            const { x, y, z } = arm.rest;
            let tx = x, ty = y, tz = z;
            if (watcher) {
                // Braços compridos balançam contra as pernas e sobem para agarrar.
                const swing = Math.sin((phase + (lead ? 0 : 0.5)) * Math.PI * 2) * stride;
                ty += Math.abs(swing) * 0.05 + breath * 0.004;
                tz += swing * 0.24;
                tx += side * (-0.02 * stride);
                const raise = Math.max(load, launch);
                tx += side * (raise * (lead ? 0.03 : 0.09) - launch * 0.12);
                ty += raise * (lead ? 1.02 : 0.80);
                tz += -raise * (lead ? 0.34 : 0.46) - launch * 0.22;
            }
            else {
                const { reach, lift } = reachOf(lead ? 0 : 0.5);
                tz -= reach * build.stride * stride;
                ty += lift * build.lift * stride;
                tx += side * lift * 0.02 * stride;
                if (crawler) {
                    tz += load * 0.10 - launch * 0.30;
                    ty += launch * 0.36 + (lead ? load * 0.05 : 0);
                    tx += side * (land * 0.09 + load * 0.05 - launch * 0.06);
                }
                else if (lead) {
                    // O punho grande recua e sobe antes de varrer à frente.
                    ty += load * 0.72 + launch * 0.42;
                    tz += load * 0.62 - launch * 0.46;
                    tx += side * load * 0.10 + launch * 0.18;
                }
                else {
                    tz -= load * 0.10 + launch * 0.18;
                    ty += launch * 0.10;
                }
            }
            ty += Math.abs(Math.sin(this.clock * 17 + index)) * flinch * 0.16;
            arm.reach(tx, ty, tz, blend);
        });
        legs.forEach((leg, index) => {
            const { reach, lift } = reachOf(watcher || bruiser ? (index ? 0 : 0.5) : (index ? 0 : 0.5) + 0.08);
            const { x, y, z } = leg.rest;
            leg.reach(x * (1 + land * 0.18), y + lift * build.lift * stride + launch * (watcher ? 0.10 : 0.16),
                z - reach * build.stride * stride + launch * (crawler ? 0.24 : 0.16), blend);
        });
    }

    posePreview(time, clip) {
        const behavior = BEHAVIOR[this.kind];
        const cycle = time % 3.3, attack = clip === "Preparar e investir";
        const pose = this.pose;
        this.clock = time;
        const approach = clip === "Aproximação";
        const { stride } = this.model.build;
        this.cycle = approach ? time * behavior.run * cyclePerMeter(stride) * 0.62 : 0;
        pose.stride = approach ? 1 : 0;
        pose.wind = attack && cycle < 1.25 ? cycle / 1.25 : 0;
        pose.launch = attack && cycle >= 1.25 && cycle < 1.97 ? Math.sin((cycle - 1.25) / 0.72 * Math.PI) : 0;
        pose.land = attack && cycle >= 1.97 && cycle < 2.6 ? 1 - (cycle - 1.97) / 0.63 : 0;
        pose.flinch = clip === "Rasgo exposto" ? 0.35 + 0.25 * Math.sin(time * 1.4) : 0;
        pose.sag = clip === "Rasgo exposto" ? 0.06 : 0;
        pose.tilt = Math.sin(time * 1.1) * (approach ? 0.05 : 0.11);
        this.lookYaw = Math.sin(time * 0.7) * (approach ? 0.08 : 0.2);
        this.root.position.y = pose.launch * behavior.arc;
        this.stuffing.setEnabled(clip === "Rasgo exposto");
        this.applyPose(1);
    }

    // ------------------------------------------------------------ vida
    containsMesh(mesh) {
        return mesh === this.root || Boolean(mesh?.isDescendantOf?.(this.root));
    }

    takeDamage(amount, impulseDirection) {
        if (this.state === "dead" || amount <= 0)
            return false;
        // Atordoado, o Costurado abre as costuras do peito.
        const exposed = this.state === "stunned" ? 1.7 : this.state === "recovering" ? 1.2 : 1;
        this.health = Math.max(0, this.health - amount * exposed);
        this.awareness = 1;
        this.lastSeen = this.player.collider.position.clone();
        this.sightMemory = 6;
        if (impulseDirection) {
            const push = impulseDirection.clone();
            push.y = 0;
            if (push.lengthSquared() > 0.001)
                this.moveSafely(push.normalize().scale(this.kind === "bruiser" ? 0.2 : 0.5));
        }
        this.pose.flinch = 1;
        if (this.health < BEHAVIOR[this.kind].health * 0.55) this.stuffing.setEnabled(true);
        this.audio.plushCry();
        if (this.health <= 0) this.kill();
        else if (this.kind !== "bruiser" || amount > 45 || this.state === "stunned") this.changeState("retreating");
        return true;
    }

    repelFrom(position, strength = 1) {
        if (this.state === "dead")
            return;
        const away = this.getPosition().subtract(position);
        away.y = 0;
        if (away.lengthSquared() > 0.001)
            this.moveSafely(away.normalize().scale(Math.max(0.15, strength) * 0.52));
        this.changeState("retreating");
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
        this.changeState(this.initialState);
        this.walker.reset();
        this.attackCooldown = 1.5;
        this.lastObserved = false;
        this.lastSeen = this.searchPoint = null;
        this.awareness = this.fear = this.pace = this.cycle = this.lookYaw = 0;
        this.visibilityTimer = this.sightMemory = this.sightClock = this.returnBlocked = this.rearmDelay = 0;
        for (const key of Object.keys(this.pose)) this.pose[key] = 0;
        this.applyPose(1);
    }

    activate() {
        if (this.state === "dormant") {
            this.awareness = 1;
            this.changeState("watching");
        }
    }

    reveal() {
        this.activate();
        this.pose.tilt = (Math.random() - 0.5) * 0.5;
    }

    getPosition() {
        return this.root.position;
    }

    dispose() {
        this.director.leave(this);
        this.rig.dispose();
        this.parts.forEach((part) => part.dispose());
        this.stuffing.dispose();
        this.root.dispose();
    }

    kill(burned = false) {
        if (this.state === "dead" && this.deathTimer > 0)
            return;
        this.changeState("dead");
        this.director.leave(this);
        this.deathTimer = 0.001;
        this.stuffing.setEnabled(true);
        for (const part of this.parts) {
            part.isPickable = false;
            if (burned) part.material = this.materials.get("burned", 0);
        }
    }

    changeState(state) {
        if (state !== "winding" && state !== "lunging") this.director.release(this);
        this.state = state;
        this.stateTimer = 0;
        this.attackDirection = null;
        this.root.position.y = this.spawnPosition.y;
        this.walker.reset();
    }

    // ------------------------------------------------------------ sentidos
    inView(position, angle) {
        const offset = position.add(new Vector3(0, 0.72 * this.scale, 0)).subtract(this.player.camera.globalPosition);
        return offset.lengthSquared() <= 0.05 || Vector3.Dot(this.player.forward(), offset.normalize()) > angle;
    }

    canBeReachedFrom(origin) {
        return this.lineIsClear(origin, this.getPosition().add(new Vector3(0, 0.72 * this.scale, 0)));
    }

    lineClearToPlayer(position) {
        return this.lineIsClear(position.add(new Vector3(0, 0.72 * this.scale, 0)), this.player.collider.position.add(new Vector3(0, 0.74, 0)));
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
            const { minimumWorld, maximumWorld } = mesh.getBoundingInfo().boundingBox;
            if (!ray.intersectsBoxMinMax(minimumWorld, maximumWorld) || this.containsMesh(mesh)) continue;
            const pick = mesh.hasThinInstances && mesh.thinInstanceEnablePicking
                ? this.scene.pickWithRay(ray, part => part === mesh) : ray.intersectsMesh(mesh, false);
            if (pick?.hit && pick.distance <= distance && (!closest || pick.distance < closest.distance)) closest = pick;
        }
        return closest;
    }

    perceive(position, distance, dt) {
        const { player } = this;
        const target = player.collider.position, behavior = BEHAVIOR[this.kind];
        const sameFloor = Math.abs(target.y - position.y) < 2;
        const moving = player.isMoving(), crouching = player.isCrouching(), sprinting = moving && player.isSprinting();
        this.sightMemory = Math.max(0, this.sightMemory - dt);
        this.sightClock -= dt;
        if (this.sightClock <= 0) {
            this.sightClock = 0.16 + (this.seed % 0.06);
            const reach = this.state === "dormant" ? Math.min(behavior.sight, this.activationDistance) : behavior.sight * 1.3;
            const facing = this.facingTo(target);
            const rate = sameFloor ? sightRate({ distance, facing: this.state === "dormant" ? 1 : facing, reach, crouching, moving, torch: this.fire.torchLit }) : 0;
            this.seesPlayer = rate > 0 && this.lineClearToPlayer(position);
            this.seenRate = this.seesPlayer ? rate : 0;
            this.hears = sameFloor && distance < hearingRange({ moving, sprinting, crouching });
        }
        const gain = this.seenRate + (this.hears ? 0.9 : 0) + (distance < 1.6 && sameFloor ? 4 : 0);
        this.awareness = clamp01(this.awareness + (gain > 0 ? gain * dt * 1.35 : -dt * 0.10));
        if ((this.seesPlayer && this.awareness > 0.5) || (this.hears && this.awareness > 0.7)) {
            this.lastSeen = target.clone();
            this.heading = player.velocity.clone();
            this.sightMemory = 4.5;
        }
    }

    facingTo(target) {
        const { x, z } = this.root.position, yaw = this.root.rotation.y - Math.PI + this.lookYaw;
        const dx = target.x - x, dz = target.z - z, length = Math.hypot(dx, dz) || 1;
        return (Math.sin(yaw) * dx + Math.cos(yaw) * dz) / length;
    }

    // ------------------------------------------------------------ movimento
    turnTo(direction, dt, rate = 1) {
        const yaw = Math.atan2(direction.x, direction.z) + Math.PI - this.root.rotation.y;
        const delta = Math.atan2(Math.sin(yaw), Math.cos(yaw));
        this.root.rotation.y += delta * (1 - Math.exp(-dt * BEHAVIOR[this.kind].turn * rate));
        return Math.abs(delta);
    }

    lookAt(target, dt) {
        const yaw = Math.atan2(target.x - this.root.position.x, target.z - this.root.position.z) + Math.PI - this.root.rotation.y;
        const wanted = Math.max(-0.95, Math.min(0.95, Math.atan2(Math.sin(yaw), Math.cos(yaw))));
        this.lookYaw += (wanted - this.lookYaw) * (1 - Math.exp(-dt * 6));
    }

    // Anda até o ponto por um caminho livre, afastando-se dos companheiros. Devolve a distância andada.
    travel(target, speed, dt, danger = null) {
        const behavior = BEHAVIOR[this.kind], position = this.root.position;
        const next = this.walker.next(this.grid, position, target, dt, { radius: behavior.radius, floor: this.spawnPosition.y, danger });
        let goal = 0;
        const direction = new Vector3();
        if (next) {
            direction.set(next.x - position.x, 0, next.z - position.z);
            const left = Math.hypot(target.x - position.x, target.z - position.z);
            if (direction.lengthSquared() > 0.0004) direction.normalize();
            goal = speed * Math.min(1, left / 0.5);
        }
        const heading = direction.clone();
        // Não invade o corpo do jogador: para a um braço de distância e dali prepara o bote.
        const player = this.player.collider.position, px = position.x - player.x, pz = position.z - player.z;
        const contact = Math.hypot(px, pz), space = 0.62 + behavior.radius;
        if (contact < space && Math.abs(player.y - position.y) < 1.6) {
            goal = Math.max(goal * 0.4, 0.5);
            direction.addInPlaceFromFloats(px / (contact || 1) * 2.2, 0, (pz || 0.01) / (contact || 1) * 2.2);
        }
        for (const other of this.director.members) {
            if (other === this || other.isDead()) continue;
            const dx = position.x - other.root.position.x, dz = position.z - other.root.position.z, gap = Math.hypot(dx, dz);
            const space = 1.15 * (this.scale + other.scale) / 2 + 0.35;
            if (gap < space && gap > 0.01) direction.addInPlaceFromFloats(dx / gap * (1 - gap / space) * 1.6, 0, dz / gap * (1 - gap / space) * 1.6);
        }
        if (direction.lengthSquared() < 0.0004) goal = 0;
        else {
            direction.normalize();
            // De perto encara o jogador, mesmo andando de lado ou recuando.
            if (contact < 2.4 && this.state === "crawling") heading.set(-px, 0, -pz);
            const error = this.turnTo(heading.lengthSquared() > 0.0004 ? heading : direction, dt);
            // Curva fechada custa velocidade, o que dá peso ao corpo.
            goal *= Math.max(0.25, 1 - Math.max(0, error - 0.4) * 0.6);
        }
        this.pace += (goal - this.pace) * (1 - Math.exp(-dt * 6));
        const from = position.clone();
        if (this.pace > 0.02) this.moveSafely(direction.scale(this.pace * dt));
        return this.countSteps(from, dt);
    }

    countSteps(from, dt) {
        const travelled = Math.hypot(this.root.position.x - from.x, this.root.position.z - from.z) / this.scale;
        this.cycle += travelled * cyclePerMeter(this.model.build.stride) * (this.kind === "bruiser" ? 1 : 0.62);
        const wanted = clamp01(travelled / Math.max(0.001, dt) / 0.8);
        this.pose.stride += (wanted - this.pose.stride) * (1 - Math.exp(-dt * 9));
        return travelled;
    }

    moveSafely(movement) {
        const { grid } = this, position = this.root.position, floor = this.spawnPosition.y;
        const here = grid.roomAt(position, floor);
        // Junto de um obstáculo só vale o passo que aumenta a folga.
        const step = (dx, dz) => {
            if (Math.abs(dx) + Math.abs(dz) < 1e-6) return false;
            const room = grid.roomAt({ x: position.x + dx, z: position.z + dz }, floor);
            if (room < 0.30 && room <= here) return false;
            position.x += dx;
            position.z += dz;
            return true;
        };
        const parts = Math.ceil(Math.hypot(movement.x, movement.z) / 0.2) || 1;
        let moved = false;
        for (let index = 0; index < parts; index++) {
            const dx = movement.x / parts, dz = movement.z / parts;
            if (step(dx, dz)) { moved = true; continue; }
            const first = Math.abs(dx) > Math.abs(dz);
            const slid = first ? step(dx, 0) || step(0, dz) : step(0, dz) || step(dx, 0);
            this.blocked = true;
            if (!slid) break;
            moved = true;
        }
        return moved;
    }

    // ------------------------------------------------------------ decisões
    update(deltaSeconds) {
        if (deltaSeconds <= 0) return;
        if (this.soloDirector) this.director.update(deltaSeconds);
        this.clock += deltaSeconds;
        if (this.state === "dead") {
            this.collapse(deltaSeconds);
            return;
        }
        const position = this.getPosition();
        const distance = Vector3.Distance(position, this.player.collider.position);
        this.lastKnownDistance = this.huntDistance = distance;
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaSeconds);
        this.rearmDelay = Math.max(0, this.rearmDelay - deltaSeconds);
        if (distance > 30 && this.state === "dormant") return;
        this.updateTimer += deltaSeconds;
        this.stateTimer += deltaSeconds;
        if (this.updateTimer < (distance > 16 ? 0.12 : distance > 9 && this.state === "dormant" ? 0.08 : 0)) return;
        const dt = Math.min(0.15, this.updateTimer);
        this.updateTimer = 0;
        this.think(position, distance, dt);
        const { pose } = this;
        pose.flinch *= Math.exp(-dt * (this.state === "burning" ? 0 : 4.5));
        if (this.state !== "winding") pose.wind *= Math.exp(-dt * 12);
        if (this.state !== "lunging") pose.launch *= Math.exp(-dt * 14);
        if (this.state !== "recovering" && this.state !== "stunned") {
            pose.land *= Math.exp(-dt * 7);
            pose.sag *= Math.exp(-dt * 5);
        }
        if (!this.frozen) this.applyPose(1 - Math.exp(-dt * 20));
    }

    think(position, distance, dt) {
        const behavior = BEHAVIOR[this.kind];
        const playerPosition = this.player.collider.position;
        const from = position.clone();
        this.frozen = false;
        this.blocked = false;
        this.perceive(position, distance, dt);
        const withinTerritory = Vector3.DistanceSquared(playerPosition, this.spawnPosition) < 24 ** 2
            && Vector3.DistanceSquared(position, this.spawnPosition) < 19 ** 2;
        const committed = this.state === "winding" || this.state === "lunging";

        if (this.state === "dormant") {
            // Parece um brinquedo até você se distrair. De relance, a cabeça já mudou de lado.
            const watched = this.inView(position, 0.72);
            if (this.awareness > 0.3 && !watched) this.lookAt(playerPosition, dt);
            if (this.rearmDelay === 0 && withinTerritory && this.awareness >= 0.98 && (!watched || distance < 3.6)) this.activate();
            return;
        }
        if (this.state === "returning") return this.returnHome(position, distance, dt);
        if (this.state !== "burning" && !withinTerritory) return this.changeState("returning");

        // Medo: a chama precisa ficar apontada. O Costurado aguenta, o Vigia quase ignora.
        const heat = this.fire.flameHeatAt(position, FLAME_REACH);
        this.fear = clamp01(this.fear + (heat > 0.05 ? heat * behavior.fear * dt : -dt * 0.35));
        if (this.state !== "burning" && this.state !== "retreating" && this.state !== "stunned"
            && (this.fear >= 1 || this.fire.isGroundFireNear(position, 2.1))) {
            this.fear = 0.55;
            this.changeState("retreating");
            this.audio.plushCry();
        }

        if (this.kind === "watcher" && !["burning", "retreating", "recovering"].includes(this.state) && this.heldBySight(position, distance, dt)) return;

        switch (this.state) {
            case "watching": {
                // Um instante de reconhecimento antes da caçada: a cabeça gira primeiro, o corpo depois.
                const target = this.lastSeen ?? playerPosition;
                this.lookAt(target, dt);
                this.pose.tilt += (0.32 * Math.sign(Math.sin(this.seed * 9) || 1) - this.pose.tilt) * Math.min(1, dt * 3);
                if (this.stateTimer > 0.35) this.turnTo(target.subtract(position), dt, 0.6);
                this.countSteps(from, dt);
                if (this.stateTimer > (distance < 4 ? 0.5 : 0.95)) this.changeState("crawling");
                break;
            }
            case "crawling": this.hunt(position, distance, dt, heat); break;
            case "searching": this.search(position, dt); break;
            case "winding": {
                const t = Math.min(1, this.stateTimer / behavior.windup);
                this.pose.wind = t;
                this.countSteps(from, dt);
                // Acompanha o alvo só no começo; no fim a direção já está travada e dá para esquivar.
                if (t < (this.kind === "bruiser" ? 0.62 : 0.45)) this.attackDirection = this.aim(position, behavior);
                this.turnTo(this.attackDirection, dt, 1.6);
                if (t >= 1) {
                    this.state = "lunging";
                    this.stateTimer = 0;
                    this.struck = false;
                }
                break;
            }
            case "lunging": this.lunge(position, dt, behavior); break;
            case "recovering": {
                const settle = Math.min(1, this.stateTimer / (this.kind === "bruiser" ? 1.0 : 0.62));
                this.pose.land = 1 - settle;
                this.countSteps(from, dt);
                if (settle >= 1) this.changeState("crawling");
                break;
            }
            case "stunned": {
                const settle = this.stateTimer / 2.5;
                this.pose.sag = 0.14 * Math.min(1, this.stateTimer * 5) * (1 - ease((settle - 0.75) * 4));
                this.pose.land = this.pose.sag * 4;
                this.pose.tilt = Math.sin(this.clock * 5) * 0.3 * (1 - settle);
                this.countSteps(from, dt);
                if (settle >= 1) this.changeState("crawling");
                break;
            }
            case "retreating": {
                const away = position.subtract(playerPosition);
                away.y = 0;
                away.normalize();
                // Foge para um canto fora da luz, não apenas para trás.
                const side = Math.sin(this.seed * 5) >= 0 ? 1 : -1;
                const target = position.add(new Vector3(away.x + away.z * 0.45 * side, 0, away.z - away.x * 0.45 * side).normalize().scale(2.6));
                this.travel(target, behavior.run * 1.25, dt);
                if (this.stateTimer > (heat > 0.05 ? 2.4 : 1.3)) this.changeState("crawling");
                break;
            }
            case "burning": {
                this.pose.flinch = 0.9;
                const angle = this.clock * 2.2 + this.seed;
                this.travel(position.add(new Vector3(Math.sin(angle) * 2, 0, Math.cos(angle) * 2)), 2.1, dt);
                if (this.health <= 0) this.kill(true);
                break;
            }
            default: this.changeState("crawling");
        }
        if (this.state !== "burning" && !committed && this.state !== "searching" && this.sightMemory <= 0 && this.awareness < 0.95
            && ["crawling", "watching"].includes(this.state)) this.beginSearch(position);
    }

    // O Vigia congela no meio do gesto enquanto é observado.
    heldBySight(position, distance, dt) {
        this.visibilityTimer -= dt;
        if (this.visibilityTimer <= 0) {
            this.visibilityTimer = 0.1;
            this.lastObserved = this.inView(position, 0.67) && this.canBeReachedFrom(this.player.camera.globalPosition);
        }
        if (!this.lastObserved) return false;
        if (!this.controlCueShown && distance < 9) {
            this.controlCueShown = true;
            this.onCue?.("o Vigia para assim que você o encara");
        }
        if (this.state === "winding" || this.state === "lunging") this.changeState("crawling");
        this.pace = 0;
        this.stateTimer = 0;
        this.frozen = true;
        return true;
    }

    hunt(position, distance, dt, heat) {
        const behavior = BEHAVIOR[this.kind];
        const target = this.lastSeen ?? this.player.collider.position;
        this.lookAt(target, dt);
        this.pose.tilt *= Math.exp(-dt * 3);
        const ready = this.attackCooldown <= 0 && this.seesPlayer;
        if (ready && distance < behavior.start && distance > (this.kind === "bruiser" ? 1.6 : 0) && this.facingTo(this.player.collider.position) > 0.55
            && this.director.request(this)) {
            this.attackDirection = this.aim(position, behavior);
            this.state = "winding";
            this.stateTimer = 0;
            this.pace = 0;
            this.audio.plushCry();
            this.onCue?.(this.kind === "bruiser" ? "o Costurado recua o punho para a investida" : this.kind === "watcher" ? "a porcelana estala logo atrás de você" : "as costuras esticam antes do bote");
            return;
        }
        // Só quem tem a vez chega perto; os demais circulam na borda do escuro.
        const mine = !this.director.attacker || this.director.attacker === this;
        const goal = target.clone();
        let danger = null, speed = distance < 4.5 ? behavior.run : behavior.walk;
        const yaw = this.player.camera.rotation.y;
        const bearing = Math.atan2(position.x - target.x, position.z - target.z) - yaw;
        const angle = this.director.approachAngle(this, Math.atan2(Math.sin(bearing), Math.cos(bearing)));
        const waiting = !mine || this.attackCooldown > 0.3;
        if (this.kind === "watcher") {
            // Procura as costas do jogador; o caminho evita passar pela visão dele.
            const forward = this.player.forward();
            danger = distance > 2.6 ? (x, z) => {
                const dx = x - target.x, dz = z - target.z, length = Math.hypot(dx, dz) || 1;
                return length < 9 ? Math.max(0, (dx * forward.x + dz * forward.z) / length - 0.25) * 5 : 0;
            } : null;
            if (distance > 2.6) goal.addInPlace(forward.scale(-1.3));
        }
        else if (waiting && distance < behavior.ring + 2.5) {
            const wave = Math.sin(this.clock * 0.9 + this.seed) * 0.35;
            goal.x += Math.sin(yaw + angle + wave) * behavior.ring;
            goal.z += Math.cos(yaw + angle + wave) * behavior.ring;
            speed = behavior.walk;
        }
        else if (Math.abs(angle) > 0.8 && distance > 3.4 && this.director.members.size > 1) {
            goal.x += Math.sin(yaw + angle) * 2.2;
            goal.z += Math.cos(yaw + angle) * 2.2;
        }
        else if (this.kind === "crawler" && distance > 2.8) {
            // Pequeno ziguezague, para não ser um alvo em linha reta.
            const sway = Math.sin(this.clock * 2.3 + this.seed) * 0.9;
            const dx = target.x - position.x, dz = target.z - position.z, length = Math.hypot(dx, dz) || 1;
            goal.x += -dz / length * sway;
            goal.z += dx / length * sway;
        }
        // Esbarrar na luz freia: o Costurado protege o rosto e avança devagar.
        this.travel(goal, speed * (1 - Math.min(0.65, heat * (this.kind === "bruiser" ? 0.55 : 0.8))), dt, danger);
        if (this.sightMemory < 3 && this.lastSeen && Math.hypot(position.x - this.lastSeen.x, position.z - this.lastSeen.z) < 1.2) this.beginSearch(position);
    }

    aim(position, behavior) {
        const velocity = this.player.velocity, target = this.player.collider.position;
        const lead = this.kind === "crawler" ? interceptPoint(position, target, velocity, behavior.rush, 0.32) : target;
        const direction = new Vector3(lead.x - position.x, 0, lead.z - position.z);
        return direction.lengthSquared() > 0.001 ? direction.normalize() : new Vector3(0, 0, 1);
    }

    lunge(position, dt, behavior) {
        const t = Math.min(1, this.stateTimer / behavior.duration);
        const from = this.root.position.clone();
        const heavy = this.kind === "bruiser";
        this.moveSafely(this.attackDirection.scale(dt * behavior.rush * (heavy ? Math.min(1, this.stateTimer * 5) : 1)));
        const travelled = this.countSteps(from, dt);
        this.pose.wind = 0;
        this.pose.launch = heavy ? Math.min(1, t * 5) * (1 - ease((t - 0.8) * 5)) : Math.sin(t * Math.PI);
        this.root.position.y = this.spawnPosition.y + Math.sin(t * Math.PI) * behavior.arc;
        const remaining = this.player.collider.position.subtract(this.root.position);
        remaining.y = 0;
        const gap = remaining.length();
        if (!this.struck && gap < behavior.reach
            && (gap < 0.35 || Vector3.Dot(this.attackDirection, remaining.scale(1 / gap)) >= 0.32) && this.lineClearToPlayer(this.root.position)) {
            this.struck = true;
            this.player.damage(behavior.damage);
        }
        const stopped = this.blocked && travelled < behavior.rush * dt * 0.35 && this.stateTimer > 0.1;
        if (heavy && stopped && !this.struck) {
            this.attackCooldown = behavior.recovery;
            this.changeState("stunned");
            this.pose.flinch = 1;
            this.stuffing.setEnabled(true);
            this.audio.clubImpact?.(this.root.position, "wood", true);
            this.onCue?.("o Costurado se arrebenta na parede: ataque agora");
            return;
        }
        if (t >= 1 || stopped || (this.struck && gap < 0.9)) {
            this.changeState("recovering");
            this.attackCooldown = behavior.recovery * (this.struck ? 1.15 : 0.9);
        }
    }

    beginSearch(position) {
        this.changeState("searching");
        this.searchLeft = 3;
        const guess = (this.lastSeen ?? this.player.collider.position).clone();
        // Primeiro palpite: na direção em que o jogador ia.
        if (this.heading?.lengthSquared() > 0.5) guess.addInPlace(this.heading.normalizeToNew().scale(3));
        this.searchPoint = guess;
    }

    search(position, dt) {
        if (this.awareness > 0.8 && this.sightMemory > 3.5) return this.changeState("crawling");
        const behavior = BEHAVIOR[this.kind];
        const left = Math.hypot(this.searchPoint.x - position.x, this.searchPoint.z - position.z);
        if (left > 0.9 && this.stateTimer < 4.5) {
            this.travel(this.searchPoint, behavior.walk * 0.85, dt);
            this.lookYaw += (Math.sin(this.clock * 1.6) * 0.55 - this.lookYaw) * Math.min(1, dt * 3);
            return;
        }
        // Para, escuta, vira a cabeça para os dois lados e tenta outro canto.
        this.pace = 0;
        this.countSteps(position.clone(), dt);
        this.lookYaw += (Math.sin(this.clock * 2.1) * 0.9 - this.lookYaw) * Math.min(1, dt * 4);
        this.pose.tilt = Math.sin(this.clock * 1.3) * 0.18;
        this.searchPause = (this.searchPause ?? 0) + dt;
        if (this.searchPause < 1.3) return;
        this.searchPause = 0;
        if (--this.searchLeft <= 0) return this.changeState("returning");
        const angle = this.seed + this.searchLeft * 2.4;
        this.searchPoint = position.add(new Vector3(Math.sin(angle) * 3.6, 0, Math.cos(angle) * 3.6));
        this.stateTimer = 0;
        this.walker.reset();
    }

    returnHome(position, playerDistance, dt) {
        if (this.awareness > 0.9 && this.sightMemory > 3.5 && Vector3.DistanceSquared(this.player.collider.position, this.spawnPosition) < 18 ** 2)
            return this.changeState("crawling");
        const distance = Math.hypot(this.spawnPosition.x - position.x, this.spawnPosition.z - position.z);
        if (distance > 0.3) {
            const travelled = this.travel(this.spawnPosition, 2.1, dt);
            this.lookYaw *= Math.exp(-dt * 3);
            this.returnBlocked = travelled > dt * 0.2 ? 0 : this.returnBlocked + dt;
            if (this.returnBlocked < 3.5 || playerDistance < 13) return;
            this.root.position.copyFrom(this.spawnPosition);
        }
        this.lastSeen = null;
        this.awareness = this.sightMemory = this.returnBlocked = this.pace = this.pose.stride = 0;
        this.rearmDelay = 2.5;
        this.changeState("dormant");
        this.applyPose(1);
    }

    // Desaba como um boneco sem recheio, afunda e some.
    collapse(dt) {
        this.deathTimer += dt;
        if (!this.root.isEnabled()) return;
        const fall = ease(this.deathTimer / 0.55), sink = ease((this.deathTimer - 1.7) / 0.9);
        const { frame, neck } = this.model;
        Object.assign(this.pose, { stride: 0, wind: 0, launch: 0, land: fall, flinch: 0.5 * (1 - fall), sag: fall * 0.24, tilt: fall * 0.7 });
        this.applyPose(1 - Math.exp(-dt * 16));
        frame.rotation.z = fall * 1.15;
        frame.position.y = fall * 0.16;
        neck.rotation.x += fall * 0.4;
        this.root.position.y = this.spawnPosition.y - sink * 0.55 * this.scale;
        if (this.deathTimer > 2.7) this.root.setEnabled(false);
    }
}
