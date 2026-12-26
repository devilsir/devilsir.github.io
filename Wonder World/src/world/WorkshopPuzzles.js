import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { fittedMesh, joinDetails, sculpt } from "../entities/HorrorMesh.js";
import { EMITTER, MIRRORS, RECEPTOR, mirrorAngle, traceBeam } from "./LightMaze.js";
import { beatWindow, matches, recordBeat, stepSequence, turnHand, workshops } from "./WorkshopRules.js";

const BEAT_MS = 800;       // ritmo mostrado; a janela aceita fica em WorkshopRules
const DEMO_STEP = 0.62, DEMO_REST = 1.7;
const NUDGE_SECONDS = 75;  // tempo na sala até a dica ficar explícita
const BEAM_HEIGHT = 1.9;
const HAND_X = [-22, -18, -14, -10];
const near = (from, to, dt, rate) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * (1 - Math.exp(-dt * rate));

/**
 * As quatro oficinas do corpo. A pista de cada uma está na própria sala: a sombra que a mão
 * deve imitar, o feixe que se vê andar, o ponteiro e a batida, os passos que se acendem.
 * A resposta escrita só aparece para quem ficou muito tempo parado na mesma sala.
 */
export class WorkshopPuzzles {
    stuck = { hands: 0, eyes: 0, heart: 0, feet: 0 };
    time = 0;
    beam = [];
    wrongUntil = 0;
    lidOpen = 0;

    constructor(world) {
        this.world = world;
        this.scene = world.scene;
        this.materials = world.materials;
        const { materials } = this;
        this.bronze = materials.solid("workshop-bronze", new Color3(0.42, 0.30, 0.19), 0.45, 0.55);
        this.iron = materials.solid("workshop-iron", new Color3(0.13, 0.125, 0.12), 0.55, 0.5);
        this.lampOff = materials.solid("workshop-lamp-off", new Color3(0.16, 0.10, 0.055), 0.4);
        this.lampOn = materials.emissive("workshop-lamp-on", new Color3(0.30, 0.95, 0.55), 0.95);
        this.rooms = [];
        this.collect(117, () => { this.buildHands(); this.buildEyes(); });
        this.collect(136, () => { this.buildHeart(); this.buildFeet(); });
        this.sync(true);
    }

    // Guarda as peças móveis de cada par de salas, para desligá-las quando ninguém está perto.
    collect(centerZ, build) {
        const known = new Set([...this.scene.meshes, ...this.scene.transformNodes]);
        build();
        const nodes = [...this.scene.meshes, ...this.scene.transformNodes].filter((node) => !known.has(node) && !node.parent && node.metadata?.dynamicModel);
        this.rooms.push({ centerZ, nodes, shown: true });
    }
    showNearby(z) {
        for (const room of this.rooms) {
            const shown = Math.abs(z - room.centerZ) < 18.5;
            if (shown === room.shown) continue;
            room.shown = shown;
            for (const node of room.nodes) node.setEnabled(shown);
            // Feixe, anel e brilhos têm o próprio estado de aceso ou apagado.
            if (shown) this.sync();
        }
    }

    // ------------------------------------------------------------ apoio
    get solved() { return this.world.solvedPuzzles; }
    clue(id, gentle, clear) {
        if (this.solved.has(id)) return "";
        return this.stuck[id] > NUDGE_SECONDS ? `${gentle}\nDica: ${clear}` : gentle;
    }
    blocked(id, message) {
        if (this.solved.has(id)) return true;
        if (this.world.powerRestored) return false;
        this.world.ui.toast(message);
        return true;
    }
    live(mesh) {
        mesh.metadata = { ...(mesh.metadata ?? {}), dynamicModel: true };
        return mesh;
    }
    place(mesh, material, x, y, z) {
        return fittedMesh(mesh, null, material, x, y, z);
    }
    drawn(name, size, draw, { glow = 0.3, width = 512, height = 512, alpha = false } = {}) {
        const texture = new DynamicTexture(name, { width, height }, this.scene, true);
        const context = texture.getContext();
        context.clearRect(0, 0, width, height);
        draw(context, width, height);
        texture.hasAlpha = alpha;
        texture.update();
        const material = this.materials.printed(name, texture, { glow });
        if (alpha) {
            material.opacityTexture = texture;
            material.zOffset = -1;
        }
        const plane = MeshBuilder.CreatePlane(name, size, this.scene);
        plane.material = material;
        plane.isPickable = false;
        return plane;
    }

    // ------------------------------------------------------------ mãos
    giantHand(name) {
        const loft = (rings, sides) => sculpt("part", this.scene, rings, sides, 1, { steps: 3, tile: 1 });
        const palm = loft([[-0.82, 0, 0], [-0.76, 0.30, 0.17], [-0.42, 0.42, 0.20], [0.02, 0.55, 0.20], [0.38, 0.52, 0.16], [0.52, 0, 0]], 12);
        const fingers = [-1.5, -0.5, 0.5, 1.5].map((slot) => {
            const length = 1.02 - Math.abs(slot - 0.2) * 0.13;
            const finger = loft([[0, 0, 0], [0.05, 0.115, 0.115], [length * 0.45, 0.118, 0.112], [length * 0.52, 0.128, 0.12], [length * 0.9, 0.095, 0.092], [length, 0, 0]], 8);
            finger.position.set(slot * 0.262, 0.36 - Math.abs(slot) * 0.035, 0);
            finger.rotation.set(0.10, 0, slot * -0.075);
            return finger;
        });
        const thumb = loft([[0, 0, 0], [0.06, 0.135, 0.13], [0.42, 0.13, 0.12], [0.72, 0.10, 0.095], [0.80, 0, 0]], 8);
        thumb.position.set(-0.42, -0.30, 0.02);
        thumb.rotation.set(0.12, 0, 0.86);
        const cuff = MeshBuilder.CreateTorus("cuff", { diameter: 0.62, thickness: 0.17, tessellation: 22 }, this.scene);
        cuff.position.y = -0.70;
        cuff.scaling.z = 0.66;
        return joinDetails(name, [palm, ...fingers, thumb, cuff], null, this.bronze);
    }

    buildHands() {
        const { world, scene } = this;
        world.createTextSign("hands-title", "MÃOS · IMITE AS SOMBRAS", new Vector3(-16, 5.52, 124.7), 9.5, 0.72, new Color3(0.45, 0.13, 0.08));
        this.hands = HAND_X.map((x, index) => {
            const pivot = new TransformNode(`hand-pivot-${index}`, scene);
            pivot.position.set(x, 2.1, 123.5);
            pivot.metadata = { dynamicModel: true };
            const palm = this.live(this.giantHand(`hand-palm-${index}`));
            palm.parent = pivot;
            palm.isPickable = palm.checkCollisions = true;
            const target = workshops.hands.target[index] * Math.PI / 2;
            const shadow = this.live(this.drawn(`hand-shadow-${index}`, { width: 1.72, height: 1.72 }, (c, w, h) => paintHandShadow(c, w, h, target)));
            shadow.position.set(x, 4.18, 124.7);
            const lamp = this.live(this.place(MeshBuilder.CreateSphere(`hand-lamp-${index}`, { diameter: 0.17, segments: 10 }, scene), this.lampOff, x + 0.99, 4.18, 124.62));
            world.interaction.register(palm, {
                maxDistance: 2.4,
                prompt: () => this.solved.has("hands") ? "MECANISMO DAS MÃOS ATIVO" : "[E] GIRAR A MÃO",
                contextHint: () => this.clue("hands", index === 0 || index === 3 ? "A corrente arrasta também a mão vizinha." : "Esta mão gira sozinha.",
                    "acerte primeiro as duas pontas e só depois as do meio."),
                onInteract: () => {
                    if (this.blocked("hands", "O mecanismo não tem energia.")) return;
                    turnHand(world.handsAngles, index);
                    world.audio.impact(0.23);
                    this.sync();
                    if (matches("hands", world.handsAngles)) world.solvePuzzle("hands");
                }
            });
            return { pivot, lamp };
        });
        // Eixos, placas e as correntes que mostram quais mãos andam juntas.
        const axles = [], links = [];
        for (const x of HAND_X) {
            const axle = MeshBuilder.CreateCylinder("axle", { height: 1.3, diameter: 0.2, tessellation: 14 }, scene);
            axle.rotation.x = Math.PI / 2;
            axle.position.set(x, 2.1, 124.25);
            const plate = MeshBuilder.CreateCylinder("plate", { height: 0.1, diameter: 1.5, tessellation: 30 }, scene);
            plate.rotation.x = Math.PI / 2;
            plate.position.set(x, 2.1, 124.85);
            axles.push(axle, plate);
        }
        for (const [from, to] of [[HAND_X[0], HAND_X[1]], [HAND_X[2], HAND_X[3]]]) for (const y of [1.93, 2.27]) for (let x = from + 0.05; x < to; x += 0.17) {
            const link = MeshBuilder.CreateTorus("link", { diameter: 0.15, thickness: 0.035, tessellation: 10 }, scene);
            link.position.set(x, y, 124.45);
            link.scaling.x = 1.5;
            link.rotation.x = links.length % 2 ? Math.PI / 2 : 0.2;
            links.push(link);
        }
        joinDetails("hands-axles", axles, null, this.iron);
        joinDetails("hands-chains", links, null, this.bronze);
    }

    // ------------------------------------------------------------ olhos
    giantEye(name, x, z, iris) {
        const { scene, materials } = this;
        const root = new TransformNode(name, scene);
        root.position.set(x, BEAM_HEIGHT, z);
        root.metadata = { dynamicModel: true };
        const add = (mesh, material, dy = 0, dz = 0) => { this.live(fittedMesh(mesh, root, material, 0, dy, dz)); return mesh; };
        add(MeshBuilder.CreateSphere(`${name}-ball`, { diameter: 1.36, segments: 20 }, scene), materials.solid("workshop-sclera", new Color3(0.74, 0.70, 0.60), 0.28));
        const disc = (id, diameter, depth) => {
            const mesh = MeshBuilder.CreateSphere(`${name}-${id}`, { diameter, segments: 14 }, scene);
            mesh.scaling.z = 0.22;
            mesh.position.z = depth;
            return mesh;
        };
        const ring = add(disc("iris", 0.62, 0), iris, 0, -0.62), pupil = add(disc("pupil", 0.28, 0), materials.solid("workshop-pupil", new Color3(0.012, 0.012, 0.016), 0.2), 0, -0.675);
        const lid = (id, up) => {
            const mesh = MeshBuilder.CreateSphere(`${name}-${id}`, { diameter: 1.52, segments: 20, slice: 0.5, sideOrientation: 2 }, scene);
            if (!up) mesh.scaling.y = -1;
            return add(mesh, this.bronze);
        };
        const socket = MeshBuilder.CreateTorus(`${name}-socket`, { diameter: 1.72, thickness: 0.22, tessellation: 34 }, scene);
        socket.rotation.x = Math.PI / 2;
        add(socket, this.iron, 0, 0.12);
        return { root, ring, pupil, upper: lid("upper", true), lower: lid("lower", false) };
    }

    poseLids({ upper, lower }, open) {
        // Fechada, a pálpebra de cima desce além do meio; aberta, recolhe para trás.
        upper.rotation.x = -0.92 + open * 1.42;
        lower.rotation.x = 0.35 - open * 0.92;
    }

    buildEyes() {
        const { world, scene, materials } = this;
        world.createTextSign("eyes-title", "OLHOS · LEVE A LUZ DE UM AO OUTRO", new Vector3(16, 4.75, 124.7), 10.5, 0.8, new Color3(0.17, 0.32, 0.38));
        const amber = materials.emissive("workshop-eye-amber", new Color3(1, 0.72, 0.30), 1.1);
        this.sleeping = materials.solid("workshop-eye-asleep", new Color3(0.12, 0.27, 0.30), 0.3);
        this.awake = materials.emissive("workshop-eye-awake", new Color3(0.28, 0.92, 0.86), 1.05);
        this.source = this.giantEye("eye-emitter", EMITTER.x, EMITTER.z + 0.55, amber);
        this.target = this.giantEye("eye-receptor", RECEPTOR.x, RECEPTOR.z + 0.45, this.sleeping);
        this.poseLids(this.source, 1);
        const silver = materials.solid("workshop-silver", new Color3(0.66, 0.71, 0.73), 0.1, 0.95);
        const stands = [];
        this.mirrors = MIRRORS.map(({ x, z }, index) => {
            const mirror = this.live(MeshBuilder.CreateBox(`eye-mirror-${index}`, { width: 2.0, height: 2.4, depth: 0.10 }, scene));
            mirror.position.set(x, 2.1, z);
            mirror.material = silver;
            mirror.checkCollisions = true;
            const frame = [];
            for (const [w, h, fx, fy] of [[2.2, 0.12, 0, 1.24], [2.2, 0.12, 0, -1.24], [0.12, 2.5, -1.05, 0], [0.12, 2.5, 1.05, 0]]) {
                const bar = MeshBuilder.CreateBox("bar", { width: w, height: h, depth: 0.2 }, scene);
                bar.position.set(fx, fy, 0);
                frame.push(bar);
            }
            for (const [fx, fy] of [[-1.05, 1.24], [1.05, 1.24], [-1.05, -1.24], [1.05, -1.24]]) {
                const knob = MeshBuilder.CreateSphere("knob", { diameter: 0.25, segments: 9 }, scene);
                knob.position.set(fx, fy, 0);
                frame.push(knob);
            }
            this.live(joinDetails(`mirror-frame-${index}`, frame, mirror, this.bronze));
            const post = MeshBuilder.CreateCylinder("post", { height: 0.8, diameter: 0.22, tessellation: 14 }, scene);
            post.position.set(x, 0.42, z);
            const base = MeshBuilder.CreateCylinder("base", { height: 0.1, diameterTop: 1.1, diameterBottom: 1.3, tessellation: 28 }, scene);
            base.position.set(x, 0.09, z);
            stands.push(post, base);
            world.interaction.register(mirror, {
                maxDistance: 2.3,
                prompt: () => this.solved.has("eyes") ? "FEIXE ÓPTICO ESTÁVEL" : "[E] GIRAR O ESPELHO",
                contextHint: () => this.clue("eyes", "Acompanhe para onde a luz vai depois do espelho.",
                    ["este precisa jogar a luz no espelho do meio.", "este precisa jogar a luz no espelho da direita.", "este precisa jogar a luz no olho fechado."][index]),
                onInteract: () => {
                    if (this.blocked("eyes", "Os refletores estão sem energia.")) return;
                    world.eyesAngles[index] = ((world.eyesAngles[index] ?? 0) + 1) % 4;
                    world.updateEyeBeams();
                    this.sync();
                    if (matches("eyes", world.eyesAngles)) world.solvePuzzle("eyes");
                }
            });
            return mirror;
        });
        joinDetails("mirror-stands", stands, null, this.iron);
        const core = materials.emissive("workshop-beam", new Color3(1, 0.84, 0.50), 1.5);
        const halo = materials.emissive("workshop-beam-halo", new Color3(1, 0.62, 0.24), 0.8).clone("workshop-beam-halo-soft");
        halo.alpha = 0.16;
        for (let index = 0; index < 6; index++) {
            const root = new TransformNode(`eye-beam-${index}`, scene);
            root.metadata = { dynamicModel: true };
            for (const [size, material] of [[0.045, core], [0.17, halo]]) {
                const mesh = this.live(MeshBuilder.CreateBox(`eye-beam-${index}`, { width: size, height: size, depth: 1 }, scene));
                fittedMesh(mesh, root, material, 0, 0, 0);
            }
            root.setEnabled(false);
            this.beam.push(root);
        }
        this.spot = this.live(this.place(MeshBuilder.CreateSphere("eye-beam-spot", { diameter: 0.26, segments: 10 }, scene), core, 0, BEAM_HEIGHT, 0));
    }

    updateBeam() {
        const { points, reached } = traceBeam(this.world.eyesAngles);
        this.reached = reached;
        const lit = this.world.powerRestored;
        this.beam.forEach((root, index) => {
            const a = points[index], b = points[index + 1];
            root.setEnabled(Boolean(lit && b));
            if (!b) return;
            const length = Math.hypot(b.x - a.x, b.z - a.z);
            root.position.set((a.x + b.x) / 2, BEAM_HEIGHT, (a.z + b.z) / 2);
            root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
            root.scaling.z = Math.max(0.01, length);
        });
        const end = points[points.length - 1];
        this.spot.position.set(end.x, BEAM_HEIGHT, end.z);
        this.spot.setEnabled(lit && !reached);
    }

    // ------------------------------------------------------------ coração
    buildHeart() {
        const { world, scene, materials } = this;
        world.createTextSign("heart-title", "CORAÇÃO · PRESSÃO E DEPOIS RITMO", new Vector3(-16, 4.6, 143.7), 9.6, 0.85, new Color3(0.55, 0.05, 0.04));
        const pipes = [];
        this.valves = [0, 1, 2].map((index) => {
            const x = -20 + index * 4;
            const dial = this.live(this.drawn(`heart-dial-${index}`, { width: 1.72, height: 1.72 },
                (c, w, h) => paintDial(c, w, h, workshops.heart.target[index]), { alpha: true, glow: 0.42 }));
            dial.position.set(x, 1.95, 142.35);
            const back = MeshBuilder.CreateCylinder("dial-back", { height: 0.14, diameter: 1.84, tessellation: 36 }, scene);
            back.rotation.x = Math.PI / 2;
            back.position.set(x, 1.95, 142.44);
            const post = MeshBuilder.CreateCylinder("dial-post", { height: 1.1, diameter: 0.2, tessellation: 12 }, scene);
            post.position.set(x, 0.55, 142.44);
            pipes.push(back, post, MeshBuilder.CreateTube("hose", {
                path: [[x, 0.9, 142.5], [x, 0.14, 142.2], [x, 0.1, 141.2], [-16 + (index - 1) * 1.1, 0.1, 134.9], [-16 + (index - 1) * 0.7, 0.2, 133.4], [-16 + (index - 1) * 0.55, 0.9, 132.7]].map((p) => new Vector3(...p)),
                radius: 0.075, tessellation: 9, cap: 3
            }, scene));
            const wheel = [MeshBuilder.CreateTorus("rim", { diameter: 0.78, thickness: 0.1, tessellation: 26 }, scene)];
            wheel[0].rotation.x = Math.PI / 2;
            for (let spoke = 0; spoke < 3; spoke++) {
                const bar = MeshBuilder.CreateCylinder("spoke", { height: 0.74, diameter: 0.06, tessellation: 9 }, scene);
                bar.rotation.z = spoke * Math.PI / 3;
                wheel.push(bar);
            }
            const valve = this.live(joinDetails(`heart-valve-${index}`, wheel, null, this.bronze));
            valve.position.set(x, 1.95, 141.9);
            valve.isPickable = true;
            const needle = new TransformNode(`pressure-dial-${index}`, scene);
            needle.position.set(x, 1.95, 142.29);
            needle.metadata = { dynamicModel: true };
            const pointer = MeshBuilder.CreateCylinder(`pressure-pointer-${index}`, { height: 0.72, diameterTop: 0.012, diameterBottom: 0.075, tessellation: 9 }, scene);
            this.live(fittedMesh(pointer, needle, materials.emissive("pressure-amber", new Color3(1, 0.46, 0.08), 1.1), 0, 0.34, 0));
            const lamp = this.live(this.place(MeshBuilder.CreateSphere(`heart-lamp-${index}`, { diameter: 0.17, segments: 10 }, scene), this.lampOff, x, 3.05, 142.4));
            world.interaction.register(valve, {
                maxDistance: 2.4,
                prompt: () => this.solved.has("heart") ? "PRESSÃO ESTÁVEL" : "[E] GIRAR A VÁLVULA",
                contextHint: () => this.clue("heart", matches("heart", world.heartValves) ? "Pressão certa. Agora acione o coração no centro da sala." : "Leve o ponteiro até a faixa verde.",
                    "as três lâmpadas acesas liberam o coração."),
                onInteract: () => {
                    if (this.blocked("heart", "A bomba está sem energia.")) return;
                    world.heartValves[index] = ((world.heartValves[index] ?? 0) + 1) % 4;
                    world.heartPulses = [];
                    world.audio.impact(0.2);
                    this.sync();
                }
            });
            return { valve, needle, lamp };
        });
        joinDetails("heart-plumbing", pipes, null, this.iron);

        const flesh = materials.solid("workshop-heart", new Color3(0.36, 0.055, 0.05), 0.42);
        const lobe = (rings, x, y, z, tilt) => {
            const mesh = sculpt("lobe", scene, rings, 13, 1, { steps: 4, tile: 1 });
            mesh.position.set(x, y, z);
            mesh.rotation.z = tilt;
            return mesh;
        };
        const vessel = (path, radius) => MeshBuilder.CreateTube("vessel", { path: path.map((p) => new Vector3(...p)), radius, tessellation: 12, cap: 3 }, scene);
        const pump = this.live(joinDetails("heart-pump", [
            lobe([[-1.02, 0, 0], [-0.86, 0.24, 0.24], [-0.42, 0.60, 0.52], [0.08, 0.80, 0.64], [0.46, 0.66, 0.56], [0.72, 0, 0]], 0.10, 0, 0, 0.30),
            lobe([[-0.56, 0, 0], [-0.40, 0.36, 0.34], [0.02, 0.52, 0.46], [0.36, 0.38, 0.36], [0.54, 0, 0]], -0.46, 0.36, 0.05, -0.25),
            vessel([[0.12, 0.4, 0], [0.10, 0.95, 0], [-0.12, 1.24, 0], [-0.46, 1.22, 0.02], [-0.62, 0.92, 0.04]], 0.155),
            vessel([[-0.34, 0.6, 0], [-0.30, 1.0, -0.10], [0.02, 1.36, -0.16]], 0.12),
            vessel([[0.46, 0.4, 0], [0.66, 0.84, 0.04], [0.92, 0.98, 0.05]], 0.10)
        ], null, flesh));
        pump.position.set(-16, 1.78, 132.2);
        pump.checkCollisions = pump.isPickable = true;
        this.pump = pump;
        const pedestal = MeshBuilder.CreateCylinder("heart-pedestal", { height: 0.72, diameterTop: 1.5, diameterBottom: 1.95, tessellation: 30 }, scene);
        this.place(pedestal, this.iron, -16, 0.4, 132.2).checkCollisions = true;
        const ring = (name, diameter, thickness) => this.live(this.place(MeshBuilder.CreateTorus(name, { diameter, thickness, tessellation: 48 }, scene), this.lampOff, -16, 0.1, 132.2));
        this.beatTarget = ring("heart-beat-target", 2.9, 0.055);
        this.beatRing = ring("heart-beat-ring", 2.9, 0.075);
        this.beatWarm = materials.emissive("workshop-beat", new Color3(1, 0.36, 0.16), 0.9);
        this.pulseLamps = [0, 1, 2].map((index) => {
            const angle = (index - 1) * 0.34;
            return [0, Math.PI].map((side) => this.live(this.place(MeshBuilder.CreateSphere(`heart-pulse-${index}`, { diameter: 0.16, segments: 9 }, scene), this.lampOff,
                -16 + Math.sin(angle + side) * 0.86, 0.66, 132.2 + Math.cos(angle + side) * 0.86)));
        });
        world.interaction.register(pump, {
            prompt: () => this.solved.has("heart") ? "CORAÇÃO ESTÁVEL" : "[E] BOMBEAR",
            contextHint: () => {
                if (this.solved.has("heart")) return "";
                if (!matches("heart", world.heartValves)) return "Sem pressão ele não bate. Acerte os três manômetros.";
                return this.clue("heart", `Bombeie quando o anel fechar. ${world.heartPulses.length}/3`, "um pulso a cada batida, três vezes seguidas.");
            },
            onInteract: () => {
                if (this.blocked("heart", "A bomba está sem energia.")) return;
                if (!matches("heart", world.heartValves)) {
                    world.ui.toast("A pressão escapa. Confira os três ponteiros.");
                    return;
                }
                const result = recordBeat(world.heartPulses, world.workshopTime, world.ui.currentSettings.extendedPuzzleWindows);
                if (result === "early") {
                    world.ui.toast("Cedo demais. Espere o anel fechar.", 700);
                    return;
                }
                if (result === "late") world.ui.toast("Perdeu a batida. O ritmo recomeça agora.", 900);
                this.squeeze = 1;
                world.audio.impact(0.4);
                if (result === "done") world.solvePuzzle("heart");
            }
        });
    }

    animateHeart(dt) {
        const { world } = this;
        const solved = this.solved.has("heart"), primed = world.powerRestored && (solved || matches("heart", world.heartValves));
        const [min, max] = beatWindow(world.ui.currentSettings.extendedPuzzleWindows);
        const last = world.heartPulses.at(-1), since = world.workshopTime - (last ?? 0);
        const following = last !== undefined && since <= max && !solved;
        // Antes do primeiro pulso o anel já marca o compasso, para dar tempo de sentir o ritmo.
        const phase = following ? since / BEAT_MS : world.workshopTime % BEAT_MS / BEAT_MS;
        const idle = primed ? Math.max(0, 1 - Math.abs(Math.min(phase, 1.4) - 1) * 6, 1 - phase * 7) : 0;
        this.squeeze = Math.max(0, (this.squeeze ?? 0) - dt * 4.5);
        const beat = 1 + idle * 0.045 + this.squeeze * 0.10;
        this.pump.scaling.set(beat, 2 - beat, beat);
        const show = primed && !solved;
        this.beatRing.setEnabled(show && this.rooms[1].shown);
        if (show) {
            this.beatRing.scaling.setAll(following ? Math.max(1, 1.95 - phase * 0.95) : 1.95 - phase * 0.95);
            const open = following && since >= min;
            const material = open ? this.lampOn : this.beatWarm;
            if (this.beatRing.material !== material) this.beatRing.material = material;
        }
        const count = solved ? 3 : following ? world.heartPulses.length : 0;
        if (count !== this.pulseCount) {
            this.pulseCount = count;
            this.pulseLamps.forEach((pair, index) => pair.forEach((lamp) => { lamp.material = index < count ? this.lampOn : this.lampOff; }));
        }
    }

    // ------------------------------------------------------------ pés
    buildFeet() {
        const { world, scene, materials } = this;
        world.createTextSign("feet-title", "PÉS · REPITA OS PASSOS E VOLTE", new Vector3(16, 4.6, 143.7), 9, 0.85, new Color3(0.5, 0.33, 0.08));
        this.stepIdle = materials.emissive("foot-idle", new Color3(0.94, 0.47, 0.1), 0.24);
        this.stepShow = materials.emissive("foot-show", new Color3(1, 0.78, 0.34), 1.35);
        this.stepWrong = materials.emissive("foot-wrong", new Color3(0.95, 0.12, 0.07), 0.8);
        this.steps = [[12.5, 132.5], [16, 132.5], [12.5, 136], [16, 136]].map(([x, z], index) => {
            const panel = this.live(MeshBuilder.CreateBox(`foot-panel-${index}`, { width: 2.8, height: 0.16, depth: 2.8 }, scene));
            panel.position.set(x, 0.12, z);
            panel.material = materials.get("metal", index);
            panel.checkCollisions = true;
            const rim = this.live(MeshBuilder.CreateTorus(`step-light-${index}`, { diameter: 2.3, thickness: 0.05, tessellation: 40 }, scene));
            fittedMesh(rim, panel, this.stepIdle, 0, 0.1, 0);
            const prints = this.live(this.drawn(`step-prints-${index}`, { width: 1.5, height: 1.5 }, (c, w, h) => paintFootprints(c, w, h, index % 2), { alpha: true, glow: 0.35 }));
            prints.parent = panel;
            prints.position.set(0, 0.09, 0);
            prints.rotation.x = Math.PI / 2;
            world.interaction.register(panel, {
                prompt: () => this.solved.has("feet") ? "SEQUÊNCIA CONCLUÍDA" : "[E] PISAR",
                contextHint: () => this.clue("feet", world.feetRound ? `Agora ao contrário   ·   ${world.feetProgress}/4` : `Observe a ordem das luzes e repita   ·   ${world.feetProgress}/4`,
                    world.feetRound ? "comece pela última placa que acendeu na ida." : "saia das placas e espere: a ordem se repete."),
                floorSwitch: true,
                maxDistance: 0.35,
                onInteract: () => this.step(index, panel)
            });
            return { panel, rim };
        });
    }

    step(index, panel) {
        const { world } = this;
        if (!world.powerRestored || this.solved.has("feet")) return;
        panel.position.y = 0.07;
        window.setTimeout(() => { panel.position.y = 0.12; }, 220);
        this.demoClock = -2.2;
        const pattern = stepSequence(world.feetRound);
        if (index !== pattern[world.feetProgress]) {
            // Pisar de novo na placa que acabou de contar não apaga o progresso.
            if (world.feetProgress && index === pattern[world.feetProgress - 1]) return;
            world.feetProgress = 0;
            this.wrongUntil = this.time + 0.7;
            world.audio.impact(0.45);
            world.ui.toast(world.feetRound ? "Não. A volta começa pela última placa da ida." : "Não. Observe as luzes outra vez.");
        }
        else {
            world.feetProgress++;
            if (world.feetProgress === pattern.length && world.feetRound) world.solvePuzzle("feet");
            else {
                world.audio.objective();
                if (world.feetProgress === pattern.length) {
                    world.feetRound = 1;
                    world.feetProgress = 0;
                    world.ui.toast("Agora volte: os mesmos passos, ao contrário.", 4200);
                }
            }
        }
        this.sync();
    }

    animateFeet(dt, inside) {
        const { world } = this;
        const pattern = stepSequence(world.feetRound), solved = this.solved.has("feet");
        const wrong = this.time < this.wrongUntil;
        // A ordem se mostra sozinha enquanto ninguém pisa. Na volta, só para quem travou.
        const demo = inside && world.powerRestored && !solved && !wrong && world.feetProgress === 0
            && (world.feetRound === 0 || this.stuck.feet > NUDGE_SECONDS);
        this.demoClock = demo ? (this.demoClock ?? -0.8) + dt : Math.min(this.demoClock ?? 0, -0.6);
        const cycle = this.demoClock < 0 ? -1 : this.demoClock % (DEMO_STEP * 4 + DEMO_REST);
        const slot = cycle >= 0 && cycle < DEMO_STEP * 4 && cycle % DEMO_STEP < DEMO_STEP * 0.8 ? Math.floor(cycle / DEMO_STEP) : -1;
        if (slot >= 0 && slot !== this.demoSlot) world.audio.impact(0.07);
        this.demoSlot = slot;
        const done = pattern.slice(0, world.feetProgress);
        this.steps.forEach(({ rim }, index) => {
            const material = solved || done.includes(index) ? this.lampOn : wrong ? this.stepWrong : slot >= 0 && pattern[slot] === index ? this.stepShow : this.stepIdle;
            if (rim.material !== material) rim.material = material;
        });
    }

    // ------------------------------------------------------------ ciclo
    // Leva lâmpadas e feixe ao estado atual. `instant` pula as animações ao carregar um jogo.
    sync(instant = false) {
        const { world } = this;
        const lamp = (mesh, on) => { mesh.material = on && world.powerRestored ? this.lampOn : this.lampOff; };
        this.hands.forEach(({ lamp: mesh }, index) => lamp(mesh, world.handsAngles[index] === workshops.hands.target[index]));
        this.valves.forEach(({ lamp: mesh }, index) => lamp(mesh, world.heartValves[index] === workshops.heart.target[index]));
        this.updateBeam();
        if (instant) this.settle(1);
    }

    settle(dt) {
        const { world } = this, rate = dt >= 1 ? 99 : 9;
        this.hands.forEach(({ pivot }, index) => { pivot.rotation.z = near(pivot.rotation.z, world.handsAngles[index] * Math.PI / 2, dt, rate); });
        this.mirrors.forEach((mirror, index) => { mirror.rotation.y = near(mirror.rotation.y, mirrorAngle(index, world.eyesAngles[index]), dt, rate); });
        this.valves.forEach(({ valve, needle }, index) => {
            const angle = -world.heartValves[index] * Math.PI / 2;
            needle.rotation.z = near(needle.rotation.z, angle, dt, rate * 0.7);
            valve.rotation.z = near(valve.rotation.z, angle, dt, rate);
        });
    }

    update(dt) {
        const { x, z } = this.world.player.collider.position;
        this.showNearby(z);
        if (Math.abs(z - 126) > 34) return;
        const room = this.world.interiorEnvironmentAt(x, z);
        this.time += dt;
        if (room in this.stuck && !this.solved.has(room) && this.world.powerRestored) this.stuck[room] += dt;
        if (this.powered !== this.world.powerRestored) {
            this.powered = this.world.powerRestored;
            this.sync();
        }
        this.settle(Math.min(dt, 0.1));
        this.animateHeart(dt);
        this.animateFeet(dt, room === "feet");
        const open = this.reached && this.powered || this.solved.has("eyes") ? 1 : 0;
        this.lidOpen += (open - this.lidOpen) * (1 - Math.exp(-dt * 4));
        this.poseLids(this.target, this.lidOpen);
        const iris = this.lidOpen > 0.5 ? this.awake : this.sleeping;
        if (this.target.ring.material !== iris) this.target.ring.material = iris;
        // O olho aberto acompanha quem anda pela sala.
        if (room === "eyes" && this.lidOpen > 0.5) {
            const dx = Math.max(-0.16, Math.min(0.16, (x - RECEPTOR.x) * 0.03));
            this.target.ring.position.x = this.target.pupil.position.x = dx;
        }
    }

    // Quem está na sala resolve olhando para ela; a seta só volta se o tempo passar.
    hidesGuide(room) {
        return room in this.stuck && !this.solved.has(room) && this.stuck[room] < NUDGE_SECONDS * 1.6;
    }
}

function paper(c, w, h) {
    c.fillStyle = "#c9b893";
    c.fillRect(0, 0, w, h);
    const edge = c.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.74);
    edge.addColorStop(0, "rgba(60,36,14,0)");
    edge.addColorStop(1, "rgba(60,36,14,0.75)");
    c.fillStyle = edge;
    c.fillRect(0, 0, w, h);
}

function paintHandShadow(c, w, h, angle) {
    paper(c, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(-angle);
    c.scale(w / 512, h / 512);
    c.fillStyle = c.strokeStyle = "#1c120b";
    c.lineCap = "round";
    c.beginPath();
    c.ellipse(0, 52, 82, 98, 0, 0, Math.PI * 2);
    c.fill();
    c.fillRect(-52, 110, 104, 78);
    for (const [x, top, width] of [[-60, -98, 36], [-20, -138, 38], [21, -142, 38], [60, -108, 35]]) {
        c.lineWidth = width;
        c.beginPath();
        c.moveTo(x * 0.9, 10);
        c.lineTo(x * 1.12, top);
        c.stroke();
    }
    c.lineWidth = 42;
    c.beginPath();
    c.moveTo(-56, 70);
    c.lineTo(-142, 2);
    c.stroke();
    c.restore();
}

// Mostrador com quatro posições; a faixa verde fica na pressão certa.
function paintDial(c, w, h, target) {
    const r = w / 2;
    c.translate(r, r);
    c.fillStyle = "#d9cba8";
    c.beginPath();
    c.arc(0, 0, r * 0.97, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = r * 0.16;
    c.strokeStyle = "#8d3a22";
    c.beginPath();
    c.arc(0, 0, r * 0.74, 0, Math.PI * 2);
    c.stroke();
    const at = target * Math.PI / 2 - Math.PI / 2;
    c.strokeStyle = "#2f9e58";
    c.beginPath();
    c.arc(0, 0, r * 0.74, at - 0.36, at + 0.36);
    c.stroke();
    c.strokeStyle = "#2a1d10";
    for (let index = 0; index < 32; index++) {
        const angle = index / 32 * Math.PI * 2, long = index % 8 === 0;
        c.lineWidth = long ? 7 : 3;
        c.beginPath();
        c.moveTo(Math.cos(angle) * r * 0.86, Math.sin(angle) * r * 0.86);
        c.lineTo(Math.cos(angle) * r * (long ? 0.62 : 0.78), Math.sin(angle) * r * (long ? 0.62 : 0.78));
        c.stroke();
    }
    c.lineWidth = r * 0.05;
    c.beginPath();
    c.arc(0, 0, r * 0.95, 0, Math.PI * 2);
    c.stroke();
}

function paintFootprints(c, w, h, turn) {
    c.fillStyle = "rgba(24,13,6,0.9)";
    c.translate(w / 2, h / 2);
    c.rotate(turn ? 0.16 : -0.12);
    for (const side of [-1, 1]) {
        c.save();
        c.translate(side * w * 0.17, side * h * 0.05);
        c.rotate(side * 0.13);
        c.beginPath();
        c.ellipse(0, -h * 0.10, w * 0.095, h * 0.165, 0, 0, Math.PI * 2);
        c.ellipse(side * -4, h * 0.17, w * 0.07, h * 0.095, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
    }
}
