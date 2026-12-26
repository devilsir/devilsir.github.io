import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { fittedMesh, joinDetails, sculpt, softLimb, stitch } from "./HorrorMesh.js";
import { LimbRig } from "./LimbPose.js";

// Proporções de cada boneco, em metros. A frente é -z.
const BUILD = {
    crawler: {
        chest: [0, 0.47, 0], lean: -1.16, neck: [0, 0.60, -0.40], head: 0.95, stride: 0.20, lift: 0.13,
        torso: [[-0.42, 0, 0], [-0.36, 0.20, 0.17], [-0.18, 0.29, 0.25], [0.04, 0.25, 0.21], [0.24, 0.27, 0.20], [0.38, 0.17, 0.14], [0.43, 0, 0]],
        arms: [[0.24, 0.53, -0.27, 0.70, 0.092], [0.24, 0.53, -0.27, 0.70, 0.092]], armRest: [0.35, 0.05, -0.55], armSign: 1,
        legs: [0.19, 0.42, 0.27, 0.58, 0.108], legRest: [0.29, 0.05, 0.36]
    },
    watcher: {
        chest: [0, 0.90, 0], lean: 0.05, neck: [0, 1.25, -0.02], head: 0.98, stride: 0.23, lift: 0.10,
        torso: [[-0.35, 0, 0], [-0.31, 0.14, 0.11], [-0.18, 0.165, 0.13], [0, 0.125, 0.10], [0.18, 0.165, 0.115], [0.29, 0.13, 0.095], [0.37, 0, 0]],
        arms: [[0.165, 1.14, 0, 0.95, 0.056], [0.165, 1.14, 0, 0.95, 0.056]], armRest: [0.27, 0.27, -0.03], armSign: 1,
        legs: [0.092, 0.66, 0, 0.68, 0.072], legRest: [0.11, 0.04, 0]
    },
    bruiser: {
        chest: [0, 0.80, -0.02], lean: -0.40, neck: [0.03, 1.19, -0.33], head: 0.93, stride: 0.21, lift: 0.10,
        torso: [[-0.44, 0, 0], [-0.38, 0.30, 0.24], [-0.16, 0.43, 0.36], [0.10, 0.47, 0.34], [0.30, 0.45, 0.28], [0.44, 0.27, 0.19], [0.50, 0, 0]],
        arms: [[0.44, 1.04, -0.20, 1.16, 0.200], [0.42, 1.03, -0.20, 1.08, 0.142]], armRest: [0.62, 0.09, -0.46], armSign: 1,
        legs: [0.22, 0.46, 0.13, 0.50, 0.152], legRest: [0.29, 0.06, 0.16]
    }
};

const cone = (name, scene, height, base) => MeshBuilder.CreateCylinder(name, { height, diameterTop: 0, diameterBottom: base, tessellation: 7 }, scene);

// Fileira de pontos em X ou em zigue-zague seguindo uma curva na superfície.
function seam(scene, path, count, length, thickness, cross = 0.55) {
    const pieces = [];
    for (let index = 0; index < count; index++) {
        const t = count > 1 ? index / (count - 1) : 0.5;
        const { x, y, z, tilt = 0, yaw = 0 } = path(t);
        const piece = stitch("stitch", scene, length * (0.86 + (index * 7 % 5) * 0.06), thickness);
        piece.position.set(x, y, z);
        piece.rotation.set(0, yaw, tilt + (index % 2 ? cross : -cross));
        pieces.push(piece);
    }
    return pieces;
}

export function buildPlushModel(name, kind, variant, scene, materials, root) {
    const build = BUILD[kind];
    const watcher = kind === "watcher", bruiser = kind === "bruiser", crawler = kind === "crawler";
    const fabric = bruiser ? materials.solid("costurado-canvas", new Color3(0.39, 0.205, 0.145), 0.96)
        : watcher ? materials.solid("vigia-velvet", new Color3(0.13, 0.17, 0.205), 0.92) : materials.get("plush", variant);
    const lining = materials.solid(bruiser ? "costurado-lining" : watcher ? "vigia-lining" : "plush-lining",
        bruiser ? new Color3(0.27, 0.135, 0.10) : watcher ? new Color3(0.30, 0.13, 0.13) : new Color3(0.42, 0.24, 0.20), 0.95);
    const shell = materials.solid("vigia-porcelain", new Color3(0.70, 0.655, 0.55), 0.55);
    const recess = materials.solid("plush-recess", new Color3(0.022, 0.011, 0.014), 0.94);
    const thread = materials.solid("plush-frayed-thread", new Color3(0.62, 0.51, 0.36), 0.9);
    const bone = materials.solid("plush-needle-teeth", new Color3(0.71, 0.64, 0.48), 0.52);
    const horn = materials.solid("plush-button", new Color3(0.055, 0.042, 0.040), 0.42);
    const glow = watcher ? materials.emissive("vigia-ivory-pin", new Color3(0.94, 0.66, 0.34), 0.62)
        : materials.emissive("plush-ember-pin", new Color3(0.9, 0.2, 0.07), 0.62);
    const parts = [];
    const node = (id, parent, [x, y, z]) => {
        const part = new TransformNode(`${name}-${id}`, scene);
        part.parent = parent;
        part.position.set(x, y, z);
        return part;
    };
    const add = (mesh, parent, material, x = 0, y = 0, z = 0) => {
        parts.push(fittedMesh(mesh, parent, material, x, y, z));
        return mesh;
    };
    const join = (id, pieces, parent, material) => {
        const mesh = joinDetails(`${name}-${id}`, pieces, parent, material);
        parts.push(mesh);
        return mesh;
    };

    // O quadro inclina e salta; a raiz só guarda a posição e a direção.
    const frame = node("frame", root, [0, 0, 0]);
    const chest = node("chest", frame, build.chest);
    chest.rotation.x = build.lean;
    const body = add(sculpt(`${name}-body`, scene, build.torso, 13, -1, { steps: 4, tile: 0.62 }), chest, fabric);
    const neck = node("neck", frame, build.neck);
    const head = node("head", neck, [0, 0, 0]);
    head.scaling.setAll(build.head);

    // ---- cabeça
    const skull = watcher
        ? [[-0.24, 0, 0, 0, -0.02], [-0.20, 0.13, 0.13, 0, -0.03], [-0.06, 0.205, 0.20, 0, -0.01], [0.12, 0.225, 0.215], [0.25, 0.17, 0.17, 0, 0.01], [0.32, 0, 0, 0, 0.02]]
        : [[-0.25, 0, 0, 0, -0.03], [-0.21, 0.17, 0.16, 0.01, -0.04], [-0.08, 0.255, 0.23, 0.01, -0.02], [0.08, 0.27, 0.235, -0.01], [0.20, 0.20, 0.18, -0.02, 0.01], [0.28, 0, 0, -0.02, 0.01]];
    const headMesh = add(sculpt(`${name}-head`, scene, skull, 13, -1, { steps: 4, tile: 0.62 }), head, fabric);
    // Dois bojos sobrepostos quebram a esfera: é o que dá cara de brinquedo costurado.
    const cheeks = [];
    if (!watcher) for (const side of [-1, 1]) {
        const cheek = sculpt("cheek", scene, [[-0.10, 0, 0], [-0.07, 0.075, 0.07], [0.01, 0.105, 0.095], [0.07, 0.065, 0.06], [0.10, 0, 0]], 9, -1, { steps: 3, tile: 0.62 });
        cheek.position.set(side * 0.088, -0.105 + (side > 0 ? 0.012 : 0), -0.195);
        cheeks.push(cheek);
    }
    if (cheeks.length) join("muzzle", cheeks, head, fabric);

    const face = watcher ? add(sculpt(`${name}-mask`, scene, [
        [-0.235, 0, 0, 0, -0.10], [-0.215, 0.075, 0.05, 0, -0.12], [-0.12, 0.155, 0.085, 0, -0.135], [0.02, 0.19, 0.095, 0, -0.135],
        [0.14, 0.18, 0.085, 0, -0.125], [0.235, 0.105, 0.055, 0, -0.105], [0.262, 0, 0, 0, -0.085]
    ], 14, -1, { steps: 4 }), head, shell) : headMesh;

    const holes = [], bright = [], buttons = [], teeth = [], threads = [], cloth = [];
    const eyeY = watcher ? 0.055 : 0.062, eyeX = watcher ? 0.078 : 0.112, eyeZ = watcher ? -0.212 : -0.212;
    for (const side of [-1, 1]) {
        const socket = MeshBuilder.CreateSphere("socket", { diameter: 1, segments: 10 }, scene);
        socket.position.set(side * eyeX, eyeY + (side < 0 ? 0.008 : -0.006), eyeZ);
        socket.scaling.set(watcher ? 0.108 : 0.112, watcher ? (side < 0 ? 0.158 : 0.128) : 0.105, 0.052);
        socket.rotation.set(0, side * 0.34, side * (watcher ? -0.12 : 0.26));
        holes.push(socket);
    }
    // O olho que ainda enxerga: uma brasa dentro do buraco, com um anel de botão em volta.
    const eye = new TransformNode(`${name}-eye`, scene);
    eye.parent = head;
    const live = watcher ? 1 : -1;
    eye.position.set(live * eyeX, eyeY, eyeZ - 0.024);
    eye.rotation.y = live * 0.34;
    const iris = MeshBuilder.CreateSphere("iris", { diameter: watcher ? 0.027 : 0.046, segments: 8 }, scene);
    iris.scaling.z = 0.5;
    bright.push(iris);
    parts.push(joinDetails(`${name}-iris`, bright, eye, glow));
    const rim = MeshBuilder.CreateTorus("rim", { diameter: watcher ? 0.050 : 0.078, thickness: watcher ? 0.007 : 0.013, tessellation: 16 }, scene);
    rim.rotation.x = Math.PI / 2;
    parts.push(joinDetails(`${name}-eye-rim`, [rim], eye, horn));

    if (watcher) {
        // Lábio torto pintado, rachaduras finas e a borda lascada da máscara.
        for (let index = 0; index < 9; index++) {
            const t = index / 4 - 1, x = t * 0.118, z = -0.222 + t * t * 0.052;
            const lip = stitch("lip", scene, 0.040, 0.0125);
            lip.position.set(x, -0.137 + t * t * 0.062, z);
            lip.rotation.set(0, t * -0.7, Math.PI / 2 + t * 0.86);
            holes.push(lip);
            if (index % 2) continue;
            const tie = stitch("lip-tie", scene, 0.044, 0.0085);
            tie.position.set(x, -0.137 + t * t * 0.062, z - 0.003);
            tie.rotation.set(0, t * -0.7, t * 0.5 + (index % 4 ? 0.18 : -0.12));
            holes.push(tie);
        }
        for (const [x, top, length] of [[-0.083, -0.035, 0.078], [-0.063, -0.028, 0.046], [0.086, -0.02, 0.06]]) {
            const tear = stitch("tear", scene, length, 0.0105);
            tear.position.set(x, top - length / 2 + 0.02, -0.222 + Math.abs(x) * 0.11);
            tear.rotation.x = -0.10;
            holes.push(tear);
        }
        for (const [x, y, z, length, tilt, yaw] of [
            [-0.105, 0.165, -0.187, 0.10, 0.75, 0.42], [-0.066, 0.185, -0.196, 0.065, -0.45, 0.2], [-0.128, 0.115, -0.183, 0.062, -0.25, 0.55],
            [0.115, -0.045, -0.193, 0.085, 0.42, -0.5], [0.092, -0.085, -0.203, 0.05, -0.75, -0.4], [0.03, 0.205, -0.183, 0.075, 1.1, 0]
        ]) {
            const crack = stitch("crack", scene, length, 0.0085);
            crack.position.set(x, y, z);
            crack.rotation.set(0.2, yaw, tilt);
            holes.push(crack);
        }
    }
    else {
        const mouth = MeshBuilder.CreateSphere("mouth", { diameter: 1, segments: 12 }, scene);
        mouth.position.set(0.006, -0.168, -0.232);
        mouth.scaling.set(bruiser ? 0.27 : 0.29, bruiser ? 0.125 : 0.105, 0.10);
        mouth.rotation.z = crawler ? -0.09 : 0.07;
        holes.push(mouth);
        const nose = MeshBuilder.CreateSphere("nose", { diameter: 1, segments: 10 }, scene);
        nose.position.set(0, -0.045, -0.292);
        nose.scaling.set(0.078, 0.05, 0.046);
        buttons.push(nose);
        for (let index = 0; index < 7; index++) {
            const t = index / 6 * 2 - 1, long = 0.052 + (index * 5 % 3) * 0.013;
            const upper = cone("tooth", scene, long, 0.021);
            upper.position.set(t * 0.112, -0.137 - (1 - t * t) * 0.006, -0.284 + t * t * 0.045);
            upper.rotation.set(Math.PI, 0, t * 0.14);
            teeth.push(upper);
            if (index % 2) continue;
            const lower = cone("tooth", scene, long * 0.74, 0.019);
            lower.position.set(t * 0.094, -0.213, -0.271 + t * t * 0.036);
            lower.rotation.z = -t * 0.12;
            teeth.push(lower);
        }
        // O outro olho é um botão pendurado pelo fio.
        const button = MeshBuilder.CreateCylinder("button", { height: 0.018, diameter: 0.088, tessellation: 18 }, scene);
        button.position.set(eyeX + 0.012, eyeY - 0.088, eyeZ - 0.048);
        button.rotation.set(Math.PI / 2 - 0.2, 0.3, 0);
        buttons.push(button);
        threads.push(...seam(scene, (t) => ({ x: eyeX + 0.004 + t * 0.008, y: eyeY + 0.004 - t * 0.058, z: eyeZ - 0.034 - t * 0.012 }), 2, 0.042, 0.0075, 0.12));
        // Costura no alto da cabeça e nas bochechas.
        threads.push(...seam(scene, (t) => ({ x: -0.018 + Math.sin(t * 5) * 0.01, y: 0.265 - t * t * 0.13, z: -0.05 - Math.sin(t * 1.35) * 0.176, tilt: 0.2 }), 7, 0.05, 0.0105, 0.6));
        threads.push(...seam(scene, (t) => ({ x: -0.158 - t * 0.055, y: -0.13 + t * 0.075, z: -0.212 + t * 0.052, tilt: 0.7, yaw: 0.6 }), 4, 0.048, 0.0105, 0.3));
        if (bruiser) threads.push(...seam(scene, (t) => ({ x: 0.02 + t * 0.14, y: 0.168 - t * 0.03, z: -0.196 + t * 0.02, tilt: 1.3, yaw: -0.4 }), 4, 0.062, 0.013, 0.28));
    }

    // ---- orelhas, cada uma com um nó para balançar
    const ears = [-1, 1].map((side) => {
        const intact = side < 0;
        const pivot = node(`ear-${side}`, head, watcher ? [side * 0.10, 0.255, 0.02] : [side * 0.175, 0.185, 0.02]);
        const length = watcher ? (intact ? 0.62 : 0.30) : intact ? 0.27 : bruiser ? 0.12 : 0.20, width = watcher ? 0.058 : 0.098;
        const outer = sculpt("ear", scene, [[-0.03, 0, 0], [0, width * 0.62, 0.034], [length * 0.42, width, 0.030], [length * 0.80, width * 0.74, 0.024], [length, 0, 0]], 9, -1, { steps: 4, tile: 0.62 });
        const inner = sculpt("ear-lining", scene, [[length * 0.06, 0, 0, 0, -0.020], [length * 0.16, width * 0.44, 0.017, 0, -0.022], [length * 0.45, width * 0.68, 0.016, 0, -0.022], [length * 0.78, width * 0.44, 0.013, 0, -0.018], [length * 0.9, 0, 0, 0, -0.014]], 8, -1, { steps: 3 });
        add(outer, pivot, fabric);
        add(inner, pivot, lining);
        const rest = new Vector3(watcher ? (intact ? -0.06 : 0.25) : -0.1, 0, side * (watcher ? (intact ? -0.13 : -0.78) : intact ? -0.72 : -1.05));
        pivot.rotation.copyFrom(rest);
        return { pivot, rest, side };
    });

    // ---- tronco: costura da barriga, remendo e o rasgo de onde sai o enchimento
    const girth = (y) => {
        const ring = build.torso;
        let at = 1;
        while (at < ring.length - 1 && ring[at][0] < y) at++;
        const [a, b] = [ring[at - 1], ring[at]], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])));
        return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    };
    // Ponto da barriga na altura e no lado pedidos.
    const front = (y, x = 0) => {
        const [rx, rz] = girth(y);
        return -rz * Math.sqrt(Math.max(0.05, 1 - (x / rx) ** 2));
    };
    const low = build.torso[1][0] * 0.75, high = build.torso.at(-2)[0] * 0.72;
    join("belly-seam", seam(scene, (t) => {
        const y = low + (high - low) * t;
        return { x: 0.012 * Math.sin(t * 6), y, z: front(y) - 0.004 };
    }, bruiser ? 11 : 9, bruiser ? 0.085 : 0.052, bruiser ? 0.016 : 0.0105, 0.62), chest, thread);
    const patchY = bruiser ? 0.17 : 0.10, patchX = bruiser ? -0.20 : watcher ? -0.06 : -0.13;
    const patchRadius = bruiser ? 0.105 : watcher ? 0.044 : 0.07;
    const patchZ = front(patchY, patchX) - 0.002;
    const patchYaw = Math.atan2(front(patchY, patchX - patchRadius) - front(patchY, patchX + patchRadius), 2 * patchRadius);
    const patch = MeshBuilder.CreateSphere("patch", { diameter: 2, segments: 9 }, scene);
    patch.scaling.set(patchRadius, patchRadius * 1.12, 0.016);
    patch.position.set(patchX, patchY, patchZ);
    patch.rotation.y = patchYaw;
    cloth.push(patch);
    join("patch", cloth, chest, lining);
    join("patch-stitches", Array.from({ length: 8 }, (_, index) => {
        const angle = index / 8 * Math.PI * 2, piece = stitch("stitch", scene, bruiser ? 0.05 : 0.032, bruiser ? 0.013 : 0.009);
        const x = patchX + Math.cos(angle) * patchRadius * 0.94, y = patchY + Math.sin(angle) * patchRadius * 1.05;
        piece.position.set(x, y, front(y, x) - 0.006);
        piece.rotation.set(0, patchYaw, angle + Math.PI / 2);
        return piece;
    }), chest, thread);
    const stuffingNode = node("stuffing", chest, [bruiser ? 0.23 : watcher ? 0.07 : 0.14, -0.03, front(-0.03, bruiser ? 0.23 : watcher ? 0.07 : 0.14) * 0.97]);
    const puffs = Array.from({ length: 7 }, (_, index) => {
        const puff = MeshBuilder.CreateSphere("puff", { diameter: 0.075 + (index * 3 % 4) * 0.018, segments: 6 }, scene);
        puff.position.set(Math.sin(index * 2.4) * 0.055, Math.cos(index * 2.4) * 0.066, -0.012 - (index % 3) * 0.014);
        puff.scaling.y = 0.8;
        return puff;
    });
    const stuffing = joinDetails(`${name}-stuffing`, puffs, stuffingNode, materials.solid("plush-cotton", new Color3(0.60, 0.55, 0.45), 0.97));

    if (watcher) {
        // Laço de fita e gola: o Vigia era o mestre de cerimônias da vitrine.
        const bow = [];
        for (const side of [-1, 1]) {
            const loop = MeshBuilder.CreateSphere("bow", { diameter: 1, segments: 8 }, scene);
            loop.scaling.set(0.105, 0.066, 0.034);
            loop.position.set(side * 0.062, 0.255, -0.112);
            loop.rotation.z = side * 0.28;
            const tail = sculpt("ribbon", scene, [[-0.26, 0, 0], [-0.25, 0.026, 0.005], [-0.1, 0.021, 0.006, 0, 0.008], [0, 0.014, 0.008], [0.01, 0, 0]], 7, -1);
            tail.position.set(side * 0.022, 0.245, -0.118);
            tail.rotation.z = side * -0.13;
            bow.push(loop, tail);
        }
        const collar = MeshBuilder.CreateTorus("collar", { diameter: 0.175, thickness: 0.044, tessellation: 20 }, scene);
        collar.position.y = 0.305;
        join("bow", [...bow, collar], chest, lining);
    }

    // ---- membros
    const claws = (limb, count, spread, size, radius) => {
        const pieces = Array.from({ length: count }, (_, index) => {
            const t = count > 1 ? index / (count - 1) * 2 - 1 : 0;
            const claw = cone("claw", scene, size, size * 0.34);
            claw.position.set(t * spread, -(limb.length + limb.lower.position.y) + radius * 0.35, -radius * (watcher ? 0.95 : 1.42));
            claw.rotation.set(-1.95, t * -0.3, 0);
            return claw;
        });
        const mesh = joinDetails(`${name}-claws`, pieces, limb.lower, bone);
        parts.push(mesh);
    };
    const arms = build.arms.map(([x, y, z, length, radius], index) => {
        const side = index ? 1 : -1;
        const limb = softLimb(`${name}-arm-${index}`, scene, frame, fabric, {
            length, radius, position: new Vector3(side * x, y, z), bendAt: 0.5, sides: 9, taper: bruiser ? 1.02 : watcher ? 0.9 : 0.94, bulge: bruiser ? 0.2 : 0.1, foot: watcher ? 0 : -radius * 0.5
        });
        parts.push(limb.mesh);
        claws(limb, watcher ? 4 : 3, radius * (watcher ? 0.7 : 0.55), watcher ? 0.10 : bruiser ? 0.085 : 0.062, radius);
        const cuff = seam(scene, (t) => {
            const angle = t * Math.PI * 1.75;
            return { x: Math.cos(angle) * radius * 0.86, y: limb.lower.position.y * 0.62, z: Math.sin(angle) * radius * 0.86, yaw: -angle + Math.PI / 2, tilt: 1.57 };
        }, 8, radius * 0.5, bruiser ? 0.014 : 0.0095, 0.35);
        const cuffMesh = joinDetails(`${name}-arm-stitches`, cuff, limb.lower, thread);
        parts.push(cuffMesh);
        if (bruiser && side < 0) join("rope", [0, 1, 2, 3].map((turn) => {
            // A corda que segura o braço grande no lugar.
            const ring = MeshBuilder.CreateTorus("rope", { diameter: radius * 2.12 - turn * 0.012, thickness: 0.027, tessellation: 24 }, scene);
            ring.position.y = -0.21 - turn * 0.034;
            ring.rotation.set(0.06 * Math.sin(turn * 2), 0, 0.07 * Math.cos(turn * 3));
            return ring;
        }), limb.upper, thread);
        return new LimbRig(limb, build.armSign, new Vector3(side * build.armRest[0], build.armRest[1], build.armRest[2]));
    });
    const [hipX, hipY, hipZ, legLength, legRadius] = build.legs;
    const legs = [-1, 1].map((side) => {
        const limb = softLimb(`${name}-leg-${side}`, scene, frame, fabric, {
            length: legLength, radius: legRadius, position: new Vector3(side * hipX, hipY, hipZ), bendAt: 0.52, sides: 9, taper: 0.88, bulge: 0.16, foot: -legRadius * 0.95
        });
        parts.push(limb.mesh);
        if (!watcher) claws(limb, 3, legRadius * 0.5, bruiser ? 0.07 : 0.05, legRadius * 1.45);
        return new LimbRig(limb, -1, new Vector3(side * build.legRest[0], build.legRest[1], build.legRest[2]));
    });

    join("face-holes", holes, watcher ? head : head, recess);
    if (buttons.length) join("buttons", buttons, head, horn);
    if (teeth.length) join("teeth", teeth, head, bone);
    if (threads.length) join("face-stitches", threads, head, thread);
    return { build, frame, chest, body, neck, head, headMesh, face, eye, ears, stuffing, arms, legs, parts };
}
