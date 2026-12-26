import { maintenanceWaypoint } from "../systems/EnemyNavigation.js";
import { buildConnectedLayout, section } from "./ConnectedLayout.js";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { SpotLight } from "@babylonjs/core/Lights/spotLight";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { MirrorTexture } from "@babylonjs/core/Materials/Textures/mirrorTexture";
import { Plane } from "@babylonjs/core/Maths/math.plane";
import { NoiseSystem } from "../systems/NoiseSystem.js";
import { JesseSystem } from "../entities/JesseSystem.js";
import { AttackTelegraph } from "../systems/AttackTelegraph.js";
import { PathWalker, navigationFor } from "../systems/NavGrid.js";
import { buildJesseBox, JESSE_BOX_EMERGENCE_SECONDS } from "./JesseBox.js";
import { MimicEntity } from "../entities/MimicEntity.js";
import { addContactShadow, fittedMesh, joinDetails, sculpt } from "../entities/HorrorMesh.js";

const easeRig = (value) => {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
};

export function createMaintenanceExperimentRig(scene, materials, root) {
    const canvas = materials.solid("experiment-weathered-safety-canvas", new Color3(0.38, 0.302, 0.147), 0.97);
    const soot = materials.solid("experiment-collapsed-rubber", new Color3(0.082, 0.084, 0.071), 0.89);
    const steel = materials.solid("experiment-oxidized-spring-steel", new Color3(0.32, 0.295, 0.24), 0.56, 0.48);
    const warning = materials.solid("experiment-faded-ochre", new Color3(0.71, 0.52, 0.14), 0.87);
    const sight = materials.emissive("experiment-amber-optics", new Color3(0.77, 0.49, 0.145), 0.52);

    function pivot(name, parent, x, y, z) {
        const node = new TransformNode("experiment-" + name, scene);
        node.parent = parent;
        node.position.set(x, y, z);
        return node;
    }
    function arrange(piece, x, y, z, rx = 0, ry = 0, rz = 0) {
        piece.position.set(x, y, z);
        piece.rotation.set(rx, ry, rz);
        return piece;
    }
    const box = (name, w, h, d, x, y, z, rx, ry, rz) =>
        arrange(MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene), x, y, z, rx, ry, rz);
    const cylinder = (name, h, top, bottom, x, y, z, rx, ry, rz, sides = 8) =>
        arrange(MeshBuilder.CreateCylinder(name, { height: h, diameterTop: top, diameterBottom: bottom, tessellation: sides }, scene), x, y, z, rx, ry, rz);
    const tube = (name, points, radius, sides = 7) => MeshBuilder.CreateTube(name, {
        path: points.map(([x, y, z]) => new Vector3(x, y, z)), radius, tessellation: sides
    }, scene);
    function skin(name, parent, material, rows, x = 0, y = 0, z = 0, sides = 9) {
        return fittedMesh(sculpt("experiment-" + name, scene, rows, sides, 1), parent, material, x, y, z);
    }
    function metalBatch(name, pieces, parent, material = steel) {
        return joinDetails("experiment-" + name, pieces, parent, material);
    }

    const trunk = pivot("trunk-joint", root, 0.04, -0.055, 0);
    const waist = skin("belt-and-waist", root, soot, [
        [-0.24, 0.13, 0.15], [-0.16, 0.47, 0.28], [0.055, 0.53, 0.30, -0.025], [0.14, 0.18, 0.22]
    ], 0, -0.08, 0);
    const jacket = skin("pressure-jacket", trunk, canvas, [
        [-0.20, 0, 0], [-0.09, 0.48, 0.31], [0.16, 0.56, 0.39, 0.05], [0.42, 0.66, 0.43, 0.06],
        [0.75, 0.79, 0.45, -0.03], [1.02, 0.81, 0.41, -0.11], [1.22, 0.61, 0.33, -0.16],
        [1.36, 0.41, 0.26, -0.21], [1.43, 0, 0, -0.22]
    ], 0, 0, 0, 11);
    metalBatch("webbing-and-bellows", [
        box("seat-belt", 0.13, 1.17, 0.055, -0.41, 0.66, 0.388, 0, 0, -0.23),
        box("seat-belt", 0.14, 1.10, 0.055, 0.41, 0.61, 0.402, 0, 0, 0.31),
        box("lower-harness", 0.99, 0.13, 0.06, 0.018, 0.13, 0.391, 0, 0, -0.05),
        box("torn-flap", 0.36, 0.30, 0.069, 0.31, 0.35, 0.423, 0, -0.15, -0.16),
        tube("breather-interior-return", [
            [-0.11, 1.19, 0.50], [-0.47, 0.98, 0.65], [-0.77, 0.78, 0.55], [-0.88, 0.82, 0.14],
            [-0.84, 0.95, -0.31], [-0.55, 1.02, -0.52]
        ], 0.095),
        tube("thin-hydraulic-return", [
            [-0.39, 1.21, -0.50], [-0.77, 1.32, -0.29], [-0.92, 1.20, 0.14], [-0.81, 1.07, 0.31]
        ], 0.042)
    ], trunk, soot);
    metalBatch("pressure-pack", [
        cylinder("large-tank", 1.42, 0.37, 0.49, -0.32, 0.63, -0.45, -0.17, 0, -0.12),
        cylinder("small-tank", 0.97, 0.26, 0.32, 0.11, 0.65, -0.44, 0.02, 0, 0.11),
        cylinder("tank-valve", 0.18, 0.17, 0.20, -0.37, 1.41, -0.55, -0.17, 0, 0.09),
        box("pressure-box", 0.47, 0.38, 0.15, -0.08, 0.61, 0.472, 0, 0, 0.09),
        cylinder("gauge-bezel", 0.10, 0.25, 0.27, -0.07, 0.65, 0.56, Math.PI / 2),
        box("chest-buckle", 0.24, 0.115, 0.064, 0.09, 0.16, 0.446, 0, 0, -0.05)
    ], trunk);
    metalBatch("pressure-pack-labels", [
        box("yellow-tank-saddle", 0.39, 0.18, 0.07, -0.34, 0.75, -0.71, -0.18, 0, -0.11),
        box("right-shoulder-label", 0.22, 0.085, 0.06, 0.52, 0.94, 0.328, 0, 0, -0.3),
        box("diagonal-plate-stripe", 0.28, 0.071, 0.022, -0.06, 0.481, 0.557, 0, 0, 0.12),
        cylinder("instrument-paper", 0.016, 0.196, 0.196, -0.07, 0.65, 0.615, Math.PI / 2)
    ], trunk, warning);
    const needlePivot = pivot("pressure-needle-joint", trunk, -0.07, 0.65, 0.625);
    fittedMesh(MeshBuilder.CreateBox("experiment-pressure-needle", {width: 0.019, height: 0.081, depth: 0.012}, scene), needlePivot, soot, 0, 0.035, 0);

    const neck = pivot("neck-joint", trunk, -0.14, 1.37, 0.15);
    const hood = skin("reinforced-hood", neck, soot, [
        [-0.10, 0, 0], [-0.02, 0.33, 0.30, 0.03], [0.18, 0.43, 0.41, 0.035],
        [0.38, 0.49, 0.47, -0.015], [0.58, 0.48, 0.42, -0.065],
        [0.72, 0.33, 0.33, -0.13], [0.81, 0.19, 0.23, -0.15], [0.855, 0, 0, -0.19]
    ], 0, 0, 0, 11);
    metalBatch("mask-hardware", [
        cylinder("rivet-left-thick-rim", 0.25, 0.43, 0.48, -0.226, 0.448, 0.375, Math.PI / 2, -0.1),
        cylinder("rivet-right-small-rim", 0.20, 0.34, 0.38, 0.227, 0.413, 0.348, Math.PI / 2, 0.18),
        cylinder("breathing-regulator", 0.34, 0.40, 0.46, 0.065, 0.147, 0.445, -1.54, 0, 0),
        cylinder("dead-side-filter", 0.25, 0.24, 0.30, 0.315, 0.16, 0.197, 0.12, 0.1, -1.22),
        box("brow-gap", 0.22, 0.057, 0.057, -0.28, 0.65, 0.388, 0, -0.13, -0.31),
        box("mask-reinforcement", 0.065, 0.28, 0.069, -0.103, 0.235, 0.395, 0, -0.1, 0.39)
    ], neck);
    const maskInset = metalBatch("mask-inset-and-grille", [
        cylinder("regulator-inset", 0.04, 0.31, 0.31, 0.065, 0.141, 0.624, Math.PI / 2),
        box("fractured-right-lens-tape", 0.18, 0.036, 0.028, 0.235, 0.396, 0.465, 0, 0.08, -0.52),
        box("filter-smudge", 0.12, 0.021, 0.028, 0.07, 0.205, 0.641, 0, 0, -0.02)
    ], neck, soot);
    maskInset.renderOutline = false;
    metalBatch("mask-optics", [
        cylinder("large-amber-lens", 0.026, 0.32, 0.32, -0.226, 0.448, 0.52, Math.PI / 2, -0.10),
        cylinder("small-amber-lens", 0.023, 0.238, 0.238, 0.227, 0.413, 0.462, Math.PI / 2, 0.18)
    ], neck, sight);

    const heavy = pivot("actuator-shoulder", trunk, -0.68, 1.02, -0.035);
    const offhand = pivot("glove-shoulder", trunk, 0.64, 0.90, 0.015);
    const heavyElbow = pivot("actuator-elbow", heavy, -0.09, -0.72, 0.018);
    const clothElbow = pivot("glove-elbow", offhand, 0.065, -0.65, 0.012);
    const leftSleeve = skin("heavy-sleeve", heavy, canvas, [
        [-0.82, 0.11, 0.14, -0.10], [-0.72, 0.22, 0.19, -0.09], [-0.55, 0.26, 0.245, -0.08],
        [-0.35, 0.29, 0.29, -0.04], [-0.08, 0.39, 0.31, -0.06], [0.10, 0.30, 0.23, -0.09], [0.22, 0, 0, -0.08]
    ], 0, 0, 0);
    const rightSleeve = skin("torn-counter-sleeve", offhand, canvas, [
        [-0.73, 0.14, 0.143, 0.07], [-0.60, 0.202, 0.194, 0.072], [-0.46, 0.186, 0.176, 0.02],
        [-0.22, 0.25, 0.23, 0.02], [0.05, 0.294, 0.256, 0.035], [0.16, 0, 0, 0.025]
    ], 0, 0, 0);
    const rightGlove = skin("counter-hand", clothElbow, soot, [
        [-0.73, 0, 0, 0.07, 0.16], [-0.61, 0.156, 0.126, 0.06, 0.106],
        [-0.46, 0.172, 0.141, 0.04, 0.044], [-0.28, 0.12, 0.134], [-0.10, 0.185, 0.186], [0.09, 0.116, 0.122]
    ]);
    metalBatch("shoulder-plate", [
        box("shoulder-shell", 0.62, 0.27, 0.53, -0.15, 0.079, 0.038, -0.10, 0.08, 0.16),
        box("angled-plastron", 0.40, 0.34, 0.09, -0.20, 0.012, 0.301, -0.15, 0.08, 0.12),
        cylinder("repair-rivet", 0.07, 0.099, 0.11, -0.325, 0.11, 0.334, Math.PI / 2),
        cylinder("repair-rivet", 0.065, 0.091, 0.094, -0.009, 0.103, 0.357, Math.PI / 2)
    ], heavy);
    const ram = metalBatch("clamp-actuator", [
        cylinder("arm-brace", 0.61, 0.47, 0.48, -0.033, -0.31, 0.012, 0, 0, -0.08),
        cylinder("parallel-piston", 0.65, 0.12, 0.155, -0.25, -0.27, 0.13, -0.08, 0, -0.08),
        cylinder("parallel-piston", 0.66, 0.13, 0.166, 0.166, -0.26, 0.18, -0.08, 0, -0.08),
        box("clamp-palm", 0.49, 0.19, 0.39, -0.065, -0.62, 0.048, 0, 0, -0.09)
    ], heavyElbow);
    metalBatch("actuator-hazard-stripes", [
        box("safety-band-one", 0.26, 0.095, 0.045, -0.053, -0.31, 0.254, 0.01, -0.1, -0.38),
        box("safety-band-two", 0.26, 0.072, 0.045, -0.053, -0.43, 0.255, 0.01, -0.1, -0.38)
    ], heavyElbow, warning);
    const clampOuter = pivot("clamp-outer-joint", heavyElbow, -0.225, -0.665, 0.102);
    const clampInner = pivot("clamp-inner-joint", heavyElbow, 0.091, -0.665, 0.118);
    const outerPincer = metalBatch("outer-clamp-jaw", [
        box("fork-prong", 0.128, 0.29, 0.15, -0.04, -0.123, 0.025, -0.38, 0, -0.15),
        box("fork-hook", 0.119, 0.20, 0.168, 0.012, -0.245, 0.098, -0.18, 0, 0.71)
    ], clampOuter);
    const innerPincer = metalBatch("inner-clamp-jaw", [
        box("fork-prong", 0.105, 0.25, 0.14, 0.023, -0.117, 0.033, -0.38, 0, 0.15),
        box("fork-hook", 0.105, 0.19, 0.156, -0.025, -0.229, 0.096, -0.20, 0, -0.69)
    ], clampInner);

    function boot(side) {
        const hip = pivot("hip-" + side, root, side * 0.35, -0.16, 0);
        const knee = pivot("knee-" + side, hip, side * 0.045, -0.63, 0.047);
        const thigh = skin("trouser-" + side, hip, canvas, [
            [-0.72, 0.106, 0.115], [-0.62, 0.204, 0.174, side * 0.037, 0.03], [-0.46, 0.238, 0.21, side * 0.03],
            [-0.25, 0.247, 0.25, side * 0.02, -0.04], [-0.03, 0.272, 0.263], [0.12, 0.147, 0.17]
        ]);
        const bootShell = skin("shield-boot-" + side, knee, soot, [
            [-0.71, 0.14, 0.30, side * 0.025, 0.135], [-0.63, 0.257, 0.355, side * 0.022, 0.14],
            [-0.49, 0.216, 0.307, side * 0.019, 0.12], [-0.35, 0.191, 0.204], [-0.13, 0.216, 0.196], [0.035, 0.17, 0.16]
        ]);
        metalBatch("toe-and-brace-" + side, [
            box("ankle-cross-bar", 0.38, 0.12, 0.087, side * 0.026, -0.32, 0.218, -0.17, 0, 0.08 * side),
            box("toe-guard", 0.42, 0.085, 0.236, side * 0.022, -0.595, 0.335, -0.19, 0, 0.025 * side),
            cylinder("brace-bolt", 0.086, 0.138, 0.154, side * 0.177, -0.123, 0.194, Math.PI / 2)
        ], knee);
        return { hip, knee, thigh, bootShell };
    }
    const left = boot(-1);
    const right = boot(1);
    const hitMeshes = [waist, jacket, hood, leftSleeve, rightSleeve, rightGlove, ram, outerPincer, innerPincer,
        left.thigh, left.bootShell, right.thigh, right.bootShell];
    for (const mesh of hitMeshes) mesh.isPickable = true;
    return { trunk, neck, heavy, offhand, heavyElbow, clothElbow, clampOuter, clampInner, left, right, needlePivot, hitMeshes };
}

export function poseMaintenanceExperimentRig(rig, time, { windup = 0, recovery = 0, stride = 0, stagger = 0, death = 0 } = {}) {
    const brace = easeRig(windup / 0.34);
    const cock = easeRig((windup - 0.21) / 0.63);
    const strike = recovery > 0 ? 1 - easeRig(((1 - recovery) - 0.08) / 0.82) : 0;
    const fall = easeRig(death);
    const breath = Math.sin(time * 2.5);
    const gait = Math.sin(time * 7.8) * stride;
    const weight = Math.cos(time * 7.8) * stride;
    const flinch = Math.sin(time * 17) * stagger;
    rig.trunk.position.y = -0.055 - brace * 0.12 - strike * 0.15 - fall * 0.68 + Math.abs(weight) * 0.075;
    rig.trunk.rotation.x = 0.08 + breath * 0.025 - cock * 0.20 + strike * 0.49 + fall * 1.15;
    rig.trunk.rotation.y = -0.07 - cock * 0.47 + strike * 0.42;
    rig.trunk.rotation.z = 0.045 - cock * 0.2 + strike * 0.21 + gait * 0.055 + flinch * 0.13 - fall * 0.55;
    rig.neck.rotation.set(-0.13 + cock * 0.27 - strike * 0.18 + flinch * 0.08, 0.06 + cock * 0.36 - strike * 0.28 + gait * 0.05, -0.09 + cock * 0.12 - fall * 0.32);
    rig.heavy.rotation.set(0.12 + gait * 0.26 + cock * 0.62 - strike * 1.66 + fall * 0.72, -0.18 - cock * 0.21 + strike * 0.35, -0.29 - cock * 0.77 + strike * 0.21);
    rig.heavyElbow.rotation.x = -0.32 - cock * 0.88 + strike * 0.23 - fall * 0.39;
    rig.offhand.rotation.set(-0.12 - gait * 0.38 - brace * 0.46 - strike * 0.65, -cock * 0.27, 0.24 + brace * 0.18 + strike * 0.22 + fall * 0.55);
    rig.clothElbow.rotation.x = -0.18 - brace * 0.53 - strike * 0.46;
    const jaw = 0.065 + breath * 0.025 + cock * 0.43 - strike * 0.085 + fall * 0.17;
    rig.clampOuter.rotation.z = -jaw;
    rig.clampInner.rotation.z = jaw * 0.92;
    rig.left.hip.rotation.set(-gait * 0.27 - brace * 0.32 - strike * 0.3 + fall * 0.91, 0, -0.10 - brace * 0.08);
    rig.right.hip.rotation.set(gait * 0.28 + brace * 0.25 + strike * 0.17 + fall * 0.46, 0, 0.12 + brace * 0.08 + fall * 0.27);
    rig.left.knee.rotation.x = 0.08 + Math.max(gait, 0) * 0.39 + brace * 0.38 + fall * 0.41;
    rig.right.knee.rotation.x = 0.06 + Math.max(-gait, 0) * 0.43 + brace * 0.20 + fall * 0.54;
    rig.needlePivot.rotation.z = 0.37 + breath * 0.12 - cock * 1.52 + strike * 0.77 + flinch * 0.28;
}

export const CHAPTER3_ITEMS = {
    metalClub: { id: "metalClub", name: "Porrete de metal", description: "Pesado, barulhento e útil somente a curta distância." },
    replacementTorch: { id: "replacementTorch", name: "Nova tocha", description: "Uma tocha de manutenção com reservatório parcialmente cheio." },
    portableRecorder: { id: "portableRecorder", name: "Gravador portátil", description: "Fita curta encontrada junto de Daniel." },
    generatorAccessCard: { id: "generatorAccessCard", name: "Cartão de acesso técnico", description: "Autoriza a rede de geração do departamento." },
    rotor: { id: "rotor", name: "Rotor", description: "Núcleo laminado com eixo de acoplamento." },
    insulator: { id: "insulator", name: "Isolador", description: "Peça cerâmica marcada para alta tensão." },
    brush: { id: "brush", name: "Conjunto de escovas", description: "Contatos de carbono e suporte de cobre." },
    fuse: { id: "fuse", name: "Fusível industrial", description: "Proteção de corrente para o gerador de montagem." },
    regulator: { id: "regulator", name: "Regulador", description: "Módulo mecânico de estabilização de voltagem." },
    contact: { id: "contact", name: "Placa de contato", description: "Ponte condutora com terminais numerados." },
    gasSeal: { id: "gasSeal", name: "Vedação de gás", description: "Anel de borracha industrial para a linha do gerador." },
    metalCan: { id: "metalCan", name: "Lata metálica", description: "Pode ser arremessada para criar uma distração." }
};
const CHASE_TURNS = [
    [0, 596], [0, 636], [2.55, 640], [2.55, 650], [-12, 650],
    [-12, 678], [12, 678], [12, 706], [0, 706], [0, 727]
].map(([x, z]) => new Vector3(x, 0.12, z));

function projectOntoChaseRoute(position) {
    let nearest = 0;
    let fraction = 0;
    let closest = Infinity;
    for (let index = 0; index < CHASE_TURNS.length - 1; index++) {
        const start = CHASE_TURNS[index];
        const end = CHASE_TURNS[index + 1];
        const dx = end.x - start.x;
        const dz = end.z - start.z;
        const x = position.x - start.x;
        const z = position.z - start.z;
        const t = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz)));
        const distance = (x - dx * t) ** 2 + (z - dz * t) ** 2;
        if (distance < closest) {
            nearest = index;
            fraction = t;
            closest = distance;
        }
    }
    return { index: nearest, fraction };
}

const GENERATOR1_COLORS = [new Color3(0.72, 0.13, 0.09), new Color3(0.83, 0.62, 0.12), new Color3(0.13, 0.36, 0.68)];

export class Chapter3World {
    checkpoints = {
        chapter3Start: new Vector3(0, 0.12, 539),
        musicCorridor: new Vector3(0, 0.12, 558),
        jackChamber: new Vector3(0, 0.12, 594),
        chase1: new Vector3(0, 0.12, 624),
        chase2: new Vector3(-12, 0.12, 651),
        chase3: new Vector3(12, 0.12, 678),
        chase4: new Vector3(0, 0.12, 706),
        serviceElevator: new Vector3(0, 0.12, 724),
        danielRoom: new Vector3(0, 0.12, 750),
        generator1: new Vector3(-23, 0.12, 798),
        generator2: new Vector3(23, 0.12, 830),
        generator3: new Vector3(-23, 0.12, 866),
        generator4: new Vector3(23, 0.12, 904),
        generator5: new Vector3(0, 0.12, 957),
        mayaChamber: new Vector3(0, 0.12, 990),
        chapter4: new Vector3(0, 0.12, 1027)
    };
    active = false;
    phase = "arrival";
    chaseComplete = false;
    danielRecording = false;
    clubOwned = false;
    replacementTorchOwned = false;
    accessCardObtained = false;
    generatorStates = [false, false, false, false, false];
    minibossDefeated = false;
    melodySolved = false;
    mayaEncounterState = "not-started";
    chapterComplete = false;
    collectedDocuments = new Set();
    scene;
    materials;
    interaction;
    inventory;
    objective;
    ui;
    audio;
    fire;
    player;
    callbacks;
    root;
    noise;
    jesse;
    mimic;
    mimicMirrorTexture = null;
    settings;
    lights = [];
    dangerLights = [];
    doors = [];
    hidingSpots = [];
    traversalObstacles = [];
    thrownCans = [];
    breakables = [];
    generators = [];
    componentSlots = [];
    componentMeshes = new Map();
    documentMeshes = new Map();
    chaseRoute = [];
    chaseFallingShelf;
    serviceElevatorDoors = [];
    jesseNodes = [];
    cableRoute = [0, 0, 0];
    breakerStates = [false, false, false];
    gasVents = [false, false, false];
    melodyInput = [];
    correctMelody = [4, 5, 3, 1, 2, 0];
    componentOrder = ["rotor", "insulator", "brush", "fuse", "regulator", "contact"];
    selectedComponent = "";
    gasConcentration = 0.88;
    gasBreath = 8;
    torchDisabledByChapter = false;
    jackBoxRoot;
    jackBoxRig;
    jackCrank;
    jackCrankReleaseAngle = 0;
    jackSequence = -1;
    chaseCheckpoint = 0;
    chaseStarted = false;
    chaseElevatorClosing = false;
    chaseElevatorTimer = 0;
    traversalMotion = null;
    hiddenSpot = null;
    clubCooldown = 0;
    chargedAttackReady = false;
    finalGeneratorLever;
    mayaSequence = -1;
    mimicAttackTriggered = false;
    memorySequence = -1;
    chapterExitTriggered = false;
    noiseIndicatorWasVisible = false;
    lightReaction = 0;
    generator1Attempts = 0;
    gasGeneratorRepaired = false;
    gasEntered = false;
    gasNoiseTimer = 1.5;
    miniboss;
    assemblyCheckMesh;
    gasRepairConsole;
    melodyPlayback;
    generator5PlayerLever;
    generator5MayaLever;
    accessCardMesh;
    danielItemsCollected = 0;
    lastSafeCheckpoint = "chapter3Start";
    debugForceJesse = false;
    constructor(scene, materials, interaction, inventory, objective, ui, audio, fire, player, settings, callbacks) {
        this.scene = scene;
        this.materials = materials;
        this.interaction = interaction;
        this.inventory = inventory;
        this.objective = objective;
        this.ui = ui;
        this.audio = audio;
        this.fire = fire;
        this.player = player;
        this.settings = settings;
        this.callbacks = callbacks;
        this.root = new TransformNode("chapter3-root", scene);
        this.noise = new NoiseSystem(scene, materials);
        this.jesse = new JesseSystem(scene, materials, player, audio, ui, this.noise, {
            onCaught: (reason) => this.handleJesseCaught(reason),
            onStateChanged: (state) => {
                if (state === "investigating")
                    this.ui.showSoundCaption("a melodia de Jesse se aproxima");
            },
            onChaseCheckpoint: (index) => this.setChaseCheckpoint(index),
            isPathObstructed: (from, to) => this.isPathObstructed(from, to),
            searchWaypoint: maintenanceWaypoint,
            getChaseTurn: (from, to) => this.getChaseTurn(from, to),
            getChaseRecoveryPoint: position => this.getChaseSpawnBehind(position, 18)
        });
        this.mimic = new MimicEntity(scene, materials, audio);
        this.noise.setThresholdHandler(() => this.onNoiseThreshold());
    }
    build() {
        this.createConnectedArchitecture();
        this.createMusicCorridor();
        this.createJackChamber();
        this.createChaseRoute();
        this.createServiceElevator();
        this.createDanielRoom();
        this.createMaintenanceNetwork();
        this.createGenerator1();
        this.createGenerator2();
        this.createGenerator3();
        this.createGenerator4();
        this.createGenerator5AndMaya();
        this.createHidingSpaces();
        this.createDocuments();
        this.createThrownCanPool();
        this.createJesseTraversalNodes();
        this.jesse.configure(this.jesseNodes, this.settings.simplifiedChase);
        this.root.setEnabled(false);
        this.noise.setEnabled(false);
    }
    deactivateOnExit() {
      this.active = false;
      this.root.setEnabled(false);
      this.noise.setEnabled(false);
      this.jesse.stop();
      this.mimic.setVisible(false);
    }

    startFromTransition() {
        this.active = true;
        this.phase = "arrival";
        this.root.setEnabled(true);
        this.noise.setEnabled(true);
        this.noise.restoreDanger(0);
        this.player.teleport(this.checkpoints.chapter3Start.clone(), 0);
        this.player.setEnabled(true);
        this.audio.stopMusicBoxTheme();
        this.audio.startJesseMelody("distant", this.checkpoints.jackChamber);
        this.objective.set("follow-jesse-melody", "SIGA A MELODIA ATÉ A CAIXA DE BRINQUEDO.");
        this.ui.toast("O som denuncia você. Caminhe devagar e use esconderijos quando a melodia se aproximar.", 5600);
        this.lastSafeCheckpoint = "chapter3Start";
        this.callbacks.onCheckpoint("chapter3Start");
    }
    enableForDebug() {
        this.active = true;
        this.root.setEnabled(true);
        this.noise.setEnabled(true);
        this.phase = this.chaseComplete ? "generators" : "arrival";
        this.player.setEnabled(true);
        this.jesse.configure(this.jesseNodes, this.settings.simplifiedChase);
    }
    restore(progress, checkpoint) {
        this.active = true;
        this.root.setEnabled(true);
        this.noise.setEnabled(true);
        this.chaseComplete = progress.chaseComplete;
        this.chaseCheckpoint = progress.chaseCheckpoint;
        this.danielRecording = progress.danielRecording;
        this.clubOwned = progress.clubOwned;
        this.replacementTorchOwned = progress.replacementTorchOwned;
        this.accessCardObtained = progress.accessCardObtained;
        this.generatorStates = [...progress.generatorStates];
        progress.cableRoute.forEach((value, index) => this.cableRoute[index] = value ?? 0);
        progress.breakerStates.forEach((value, index) => this.breakerStates[index] = value ?? false);
        progress.componentSlots.forEach((value, index) => {
            const slot = this.componentSlots[index];
            if (slot)
                slot.installed = value ?? "";
        });
        progress.gasVents.forEach((value, index) => this.gasVents[index] = value ?? false);
        this.minibossDefeated = progress.minibossDefeated;
        this.gasGeneratorRepaired = progress.gasGeneratorRepaired;
        this.melodyInput.push(...progress.melodyInput);
        this.melodySolved = progress.melodySolved;
        this.noise.restoreDanger(Math.min(42, progress.noiseDanger));
        this.mayaEncounterState = progress.mayaEncounterState;
        this.chapterComplete = progress.chapterComplete;
        this.collectedDocuments = new Set(progress.collectedDocuments);
        const danielEquipmentReady = this.clubOwned && this.replacementTorchOwned && this.danielRecording;
        if (this.chapterComplete)
            this.phase = "complete";
        else if (this.mayaEncounterState !== "not-started")
            this.phase = "maya";
        else if (!this.chaseComplete) {
            this.phase = checkpoint.startsWith("jesse-chase-") ? "chase" : checkpoint === "jackChamber" ? "jack" : "arrival";
        }
        else if (!danielEquipmentReady)
            this.phase = "daniel";
        else
            this.phase = "generators";
        this.applyRestoredState();
        this.jackBoxRig.poseRelease(this.phase === "chase" || this.chaseComplete ? JESSE_BOX_EMERGENCE_SECONDS : 0);
        const destination = this.destinationForCheckpoint(checkpoint);
        this.player.teleport(destination, Math.PI);
        this.player.setEnabled(!this.chapterComplete);
        this.clearHidingSpot();
        this.lastSafeCheckpoint = checkpoint;
        if (this.phase === "arrival") {
            this.jesse.stop();
            this.audio.startJesseMelody("distant", this.checkpoints.jackChamber);
            this.objective.set("follow-jesse-melody", "SIGA A MELODIA ATÉ A CAIXA DE BRINQUEDO.");
        }
        else if (this.phase === "jack") {
            this.jesse.stop();
            this.jackSequence = 0;
            this.objective.set("watch-jack-box", "ENCONTRE A ORIGEM DA MELODIA.");
        }
        else if (this.phase === "chase") {
            this.chaseStarted = true;
            this.objective.set("escape-jesse", "CORRA ATÉ O ELEVADOR DE SERVIÇO.");
            this.jesse.startChase(this.chaseRoute, this.chaseCheckpoint);
            this.jesse.resetChase(this.getChaseSpawnBehind(destination, 11), this.chaseCheckpoint);
        }
        else if (this.phase === "daniel") {
            this.jesse.stop();
            this.danielItemsCollected = [this.clubOwned, this.replacementTorchOwned, this.danielRecording].filter(Boolean).length;
            this.objective.set("collect-daniel-items", `RECOLHA O EQUIPAMENTO DE DANIEL. ${this.danielItemsCollected}/3`);
        }
        else if (this.phase === "generators") {
            this.jesse.beginExploration();
            this.objective.set(this.generatorStates.slice(0, 4).every(Boolean) && !this.generatorStates[4] ? "reach-generator5" : "activate-five-generators", this.generatorStates.slice(0, 4).every(Boolean) && !this.generatorStates[4]
                ? "ALCANCE O GERADOR FINAL. ELE EXIGE DUAS PESSOAS."
                : this.generatorObjectiveText());
        }
        else if (this.phase === "maya") {
            this.jesse.stop();
            this.mimic.setPosition(this.generator5MayaLever.position.add(new Vector3(0, -0.1, 1.2)), Math.PI);
            if (this.mayaEncounterState === "assisting") {
                this.mimic.setMayaInjuredPose();
                this.generator5MayaLever.rotation.x = -0.6;
                this.mayaSequence = this.generatorStates[4] ? 11.05 : 8.05;
                this.objective.set(this.generatorStates[4] ? "watch-maya" : "synchronize-generator5", this.generatorStates[4] ? "OBSERVE MAYA." : "SEGURE A ALAVANCA ESQUERDA ENQUANTO MAYA MANTÉM A OUTRA.");
            }
            else if (this.mayaEncounterState === "revealed") {
                this.mayaSequence = 14.55;
                this.player.setEnabled(false);
                this.objective.set("watch-maya", "OBSERVE MAYA.");
            }
            else {
                this.player.setEnabled(false);
            }
        }
    }
    serialize() {
        return {
            chaseComplete: this.chaseComplete,
            chaseCheckpoint: this.chaseCheckpoint,
            danielRecording: this.danielRecording,
            clubOwned: this.clubOwned,
            replacementTorchOwned: this.replacementTorchOwned,
            accessCardObtained: this.accessCardObtained,
            generatorStates: [...this.generatorStates],
            cableRoute: [...this.cableRoute],
            breakerStates: [...this.breakerStates],
            componentSlots: this.componentSlots.map((slot) => slot.installed),
            collectedComponents: this.componentOrder.filter((id) => this.inventory.has(id) || this.componentSlots.some((slot) => slot.installed === id)),
            gasVents: [...this.gasVents],
            minibossDefeated: this.minibossDefeated,
            gasGeneratorRepaired: this.gasGeneratorRepaired,
            melodyInput: [...this.melodyInput],
            melodySolved: this.melodySolved,
            noiseDanger: Math.min(60, this.noise.danger),
            mayaEncounterState: this.mayaEncounterState,
            chapterComplete: this.chapterComplete,
            collectedDocuments: [...this.collectedDocuments]
        };
    }
    guideTargetForObjective(objectiveId) {
        const player = this.player.collider.position;
        const meshPoint = (name, fallback) => {
            const mesh = this.scene.getMeshByName(name);
            if (!mesh || !mesh.isEnabled())
                return fallback.clone();
            mesh.computeWorldMatrix(true);
            return mesh.getBoundingInfo().boundingBox.centerWorld.clone();
        };
        const nearest = (points, fallback) => {
            const valid = points.filter(Boolean);
            return (valid.length ? valid.sort((a, b) => Vector3.Distance(a, player) - Vector3.Distance(b, player))[0] : fallback).clone();
        };
        if (objectiveId === "watch-jack-box")
            return meshPoint("jack-crank-handle", this.checkpoints.jackChamber);
        if (["inspect-daniel-room", "collect-daniel-items"].includes(objectiveId)) {
            const pending = [];
            if (!this.clubOwned)
                pending.push(meshPoint("daniel-metal-club", this.checkpoints.danielRoom));
            if (!this.replacementTorchOwned)
                pending.push(meshPoint("daniel-replacement-torch", this.checkpoints.danielRoom));
            if (!this.danielRecording)
                pending.push(meshPoint("daniel-recorder", this.checkpoints.danielRoom));
            return nearest(pending, this.checkpoints.danielRoom);
        }
        if (objectiveId === "activate-five-generators") {
            const pending = this.generatorStates.map((active, index) => active ? null : this.checkpoints[`generator${index + 1}`]);
            return nearest(pending, this.checkpoints.generator5);
        }
        if (objectiveId === "ventilate-gas-room") {
            const pending = this.gasVents.map((active, index) => active ? null : meshPoint(`gas-vent-wheel-${index}`, this.checkpoints.generator3));
            if (!this.minibossDefeated)
                pending.push(meshPoint("gas-miniboss-collider", this.checkpoints.generator3));
            if (!this.gasGeneratorRepaired)
                pending.push(meshPoint("gas-generator-repair-console", this.checkpoints.generator3));
            return nearest(pending, this.checkpoints.generator3);
        }
        if (objectiveId === "synchronize-generator5")
            return meshPoint("generator5-player-lever", this.checkpoints.generator5);
        if (objectiveId === "reach-generator5")
            return this.checkpoints.generator5.clone();
        return null;
    }
    destinationForCheckpoint(checkpoint) {
        const normalized = checkpoint.replace(/^chapter3-/, "");
        if (this.checkpoints[checkpoint])
            return this.checkpoints[checkpoint].clone();
        if (this.checkpoints[normalized])
            return this.checkpoints[normalized].clone();
        if (checkpoint.startsWith("generator-")) {
            const index = Number(checkpoint.split("-")[1]);
            return this.checkpoints[`generator${index}`]?.clone() ?? this.checkpoints.danielRoom.clone();
        }
        if (checkpoint.startsWith("jesse-chase-")) {
            const index = Math.max(0, Math.min(4, Number(checkpoint.split("-").at(-1) ?? 0)));
            return (this.chaseRoute[index] ?? this.checkpoints.chase1).clone();
        }
        if (checkpoint === "daniel")
            return this.checkpoints.danielRoom.clone();
        if (checkpoint === "maya-reveal")
            return this.checkpoints.mayaChamber.clone();
        return this.checkpoints.chapter3Start.clone();
    }
    update(deltaSeconds) {
        if (!this.active)
            return;
        this.clubCooldown = Math.max(0, this.clubCooldown - deltaSeconds);
        this.updateThrownCans(deltaSeconds);
        const snapshot = this.noise.update(deltaSeconds);
        this.ui.setNoiseDanger(snapshot.danger, this.phase === "generators" || this.phase === "maya");
        this.noiseIndicatorWasVisible = snapshot.danger > 0.5;
        this.updateDangerLights(deltaSeconds, snapshot.danger);
        this.jesse.update(deltaSeconds);
        this.mimic.update(deltaSeconds);
        if (this.mimicMirrorTexture) {
            const near = Vector3.DistanceSquared(this.player.collider.position, this.checkpoints.generator5) < 26 * 26;
            const rate = near ? (this.settings.performancePreset === "performance" ? 2 : 1) : 0;
            if (this.mimicMirrorTexture.refreshRate !== rate)
                this.mimicMirrorTexture.refreshRate = rate;
        }
        this.updateTraversal(deltaSeconds);
        this.updateJackSequence(deltaSeconds);
        this.updateChaseEnvironment(deltaSeconds);
        this.updateGasRoom(deltaSeconds);
        this.updateMiniboss(deltaSeconds);
        this.updateMayaSequence(deltaSeconds);
        this.updateMemorySequence(deltaSeconds);
        this.checkAreaTriggers();
    }
    applySettings(settings) {
        this.settings = settings;
        this.jesse.configure(this.jesseNodes, settings.simplifiedChase);
    }
    resetEnemiesForPlayerRespawn() {
        this.clearHidingSpot();
        if (this.miniboss && !this.minibossDefeated && this.miniboss.state !== "dead") {
            this.miniboss.collider.position.copyFrom(this.miniboss.home);
            this.miniboss.collider.checkCollisions = this.gasEntered;
            this.miniboss.state = this.gasEntered ? "stalking" : "dormant";
            this.miniboss.attackCooldown = 2;
            this.miniboss.stagger = 0;
            this.miniboss.stateElapsed = 0;
            this.miniboss.motionClock = 0;
            this.miniboss.root.rotation.z = 0;
            this.poseMiniboss(0, 0, 0);
            this.miniboss.root.setEnabled(this.gasEntered);
        }
    }
    emitPlayerMovementNoise(intensity, material, sprinting, crouching) {
        if (!this.active || this.phase === "complete")
            return;
        const category = crouching ? "crouch" : sprinting ? "sprint" : "footstep";
        this.emitNoise(category, intensity, material, this.player.collider.position);
    }
    emitTorchNoise(activeUse) {
        if (!this.active || !this.fire.torchLit)
            return;
        this.emitNoise("fire", activeUse ? 0.48 : 0.2, "fabric", this.player.collider.position, activeUse ? 1.8 : 0.8);
    }
    handlePrimaryAttack(charged) {
        if (!this.active || !this.clubOwned || this.phase === "chase" || this.phase === "arrival" || this.phase === "jack")
            return false;
        if (this.clubCooldown > 0)
            return true;
        const staminaCost = charged ? 36 : 18;
        if (!this.player.consumeStamina(staminaCost)) {
            this.ui.toast("Você precisa recuperar o fôlego.");
            return true;
        }
        this.clubCooldown = charged ? 1.05 : 0.48;
        this.audio.clubSwing(charged);
        this.emitNoise("attack", charged ? 1.12 : 0.74, "metal", this.player.collider.position);
        const ray = this.player.camera.getForwardRay(charged ? 3.1 : 2.45);
        const pick = this.scene.pickWithRay(ray, (mesh) => mesh.isPickable && mesh.isVisible && mesh !== this.player.collider);
        if (!pick?.hit || !pick.pickedMesh || !pick.pickedPoint)
            return true;
        const hitMesh = pick.pickedMesh;
        if (this.isMinibossMesh(hitMesh)) {
            this.damageMiniboss(charged ? 34 : 18, charged);
            this.audio.clubImpact(pick.pickedPoint, "plastic", charged);
            return true;
        }
        const breakable = this.findBreakable(hitMesh);
        if (breakable) {
            if (breakable.requiredCharge && !charged) {
                this.ui.toast("O painel cede, mas precisa de um golpe carregado.");
            }
            else {
                breakable.health -= charged ? 2 : 1;
                this.audio.clubImpact(pick.pickedPoint, "metal", charged);
                if (breakable.health <= 0)
                    this.breakBreakable(breakable);
            }
            return true;
        }
        const material = hitMesh.name.includes("metal") || hitMesh.name.includes("door") ? "metal" : hitMesh.name.includes("plastic") ? "plastic" : "concrete";
        this.audio.clubImpact(pick.pickedPoint, material, charged);
        return true;
    }
    handleContextAction() {
      if (!this.active || this.phase !== "chase" || this.traversalMotion) return false;
      const obstacle = this.findNearbyTraversal(3.2);
      if (!obstacle) return false;
      this.beginTraversal(obstacle);
      return true;
    }
    findNearbyTraversal(radius) {
        const position = this.player.collider.position;
        let nearest;
        let closest = radius * radius;
        for (const entry of this.traversalObstacles) {
            const beforeObstacle = entry.type === "vault" ? position.z < entry.end.z - 1 : position.x < entry.end.x - 1;
            if (entry.completed || !beforeObstacle)
                continue;
            // The sliding leaf is above the player; only floor distance matters.
            const dx = entry.mesh.position.x - position.x;
            const dz = entry.mesh.position.z - position.z;
            const distance = dx * dx + dz * dz;
            if (distance < closest) {
                nearest = entry;
                closest = distance;
            }
        }
        return nearest;
    }

    throwObject() {
        if (!this.active || this.phase === "arrival" || this.phase === "jack")
            return false;
        if (!this.inventory.has("metalCan")) {
            this.ui.toast("Você precisa encontrar uma lata metálica para criar uma distração.");
            return true;
        }
        const can = this.thrownCans.find((entry) => !entry.active);
        if (!can) {
            this.ui.toast("Você não tem outra lata à mão.");
            return true;
        }
        can.active = true;
        can.life = 4.6;
        can.mesh.setEnabled(true);
        can.mesh.position.copyFrom(this.player.camera.globalPosition.add(this.player.forward().scale(0.65)));
        can.velocity = this.player.camera.getForwardRay().direction.normalize().scale(10.5).add(new Vector3(0, 2.8, 0));
        this.inventory.remove("metalCan");
        return true;
    }
    closeRearDoor() {
        if (!this.active)
            return false;
        const position = this.player.collider.position;
        const door = this.doors
            .filter((entry) => entry.open && entry.lockable)
            .sort((a, b) => Vector3.Distance(a.mesh.position, position) - Vector3.Distance(b.mesh.position, position))[0];
        if (!door || Vector3.Distance(door.mesh.position, position) > 3.8)
            return false;
        door.open = false;
        door.mesh.position.copyFrom(door.basePosition);
        door.mesh.checkCollisions = true;
        door.blocker.setEnabled(true);
        door.blocker.checkCollisions = true;
        this.audio.impact(0.55);
        this.emitNoise("door", 0.7, "metal", door.mesh.position);
        this.ui.showSoundCaption("a porta fecha atrás de você");
        return true;
    }
    canUseTorch() {
        if (!this.active)
            return true;
        if (this.torchDisabledByChapter)
            return false;
        if (this.playerInGasRoom() && this.gasConcentration > 0.28)
            return false;
        return this.replacementTorchOwned || this.inventory.has("torch");
    }
    setNoiseLevel(value) {
        this.noise.restoreDanger(value);
    }
    forceJesseSearch() {
        this.debugForceJesse = true;
        this.jesse.beginExploration();
        this.jesse.forceSearch(this.player.collider.position.add(this.player.forward().scale(7)));
    }
    toggleNoiseVisualization() {
        return this.noise.toggleVisualization();
    }
    toggleJesseVisualization() {
        return this.jesse.toggleVisualization();
    }
    startJesseIntroduction() {
        this.enableForDebug();
        this.jesse.stop();
        this.jackBoxRig.poseRelease(0);
        this.player.teleport(this.checkpoints.jackChamber.clone(), Math.PI);
        this.phase = "jack";
        this.jackSequence = 0;
    }
    startChaseSegment(index) {
        this.enableForDebug();
        const safe = Math.max(0, Math.min(4, index));
        this.phase = "chase";
        this.chaseComplete = false;
        this.chaseStarted = true;
        this.chaseCheckpoint = safe;
        this.player.teleport((this.chaseRoute[safe] ?? this.checkpoints.chase1).clone(), 0);
        const jessePosition = this.getChaseSpawnBehind(this.player.collider.position, 12);
        this.jesse.startChase(this.chaseRoute, safe);
        this.jesse.resetChase(jessePosition, safe);
    }
    grantGeneratorComponents() {
        this.accessCardObtained = true;
        this.inventory.add(CHAPTER3_ITEMS.generatorAccessCard);
        this.componentOrder.forEach((id) => this.inventory.add(CHAPTER3_ITEMS[id]));
        this.inventory.add(CHAPTER3_ITEMS.gasSeal);
        this.ui.toast("Componentes do Capítulo 3 adicionados.");
    }
    resetMelodyPuzzle() {
        this.melodyInput.length = 0;
        this.melodySolved = false;
        if (!this.generatorStates[3])
            this.ui.toast("Sequência musical reiniciada.");
    }
    spawnMiniboss() {
        this.enableForDebug();
        this.miniboss.health = 100;
        this.miniboss.stateElapsed = 0;
        this.miniboss.motionClock = 0;
        this.miniboss.deathElapsed = null;
        for (const mesh of this.miniboss.rig.hitMeshes) mesh.isPickable = true;
        this.miniboss.attackCooldown = 0;
        this.miniboss.root.rotation.z = 0;
        this.miniboss.collider.checkCollisions = true;
        this.poseMiniboss(0, 0, 0);
        this.miniboss.state = "stalking";
        this.miniboss.root.setEnabled(true);
        this.miniboss.collider.position.copyFrom(this.checkpoints.generator3.add(new Vector3(1.8, 1.5, 7)));
        this.minibossDefeated = false;
    }
    triggerMayaReveal() {
        this.enableForDebug();
        this.generatorStates = [true, true, true, true, false];
        this.player.teleport(this.checkpoints.mayaChamber.clone(), Math.PI);
        this.startMayaAssistance();
        this.mayaSequence = 7.5;
    }
    previewMimicIdentity(identity) {
        this.enableForDebug();
        this.mimic.setPosition(this.checkpoints.mayaChamber.add(new Vector3(0, 0, 4)), Math.PI);
        this.mimic.previewIdentity(identity);
    }
    inspectState() {
        return [
            `chapter3 active=${this.active} phase=${this.phase} chase=${this.chaseComplete}:${this.chaseCheckpoint}`,
            `generators=${this.generatorStates.map((value, index) => `${index + 1}:${value ? "on" : "off"}`).join(" ")}`,
            `gas=${this.gasConcentration.toFixed(2)} vents=${this.gasVents.join(",")} miniboss=${this.miniboss.state}:${this.miniboss.health}`,
            `melody=${this.melodyInput.join("-")} solved=${this.melodySolved}`,
            this.noise.inspect(),
            this.jesse.inspect(),
            this.mimic.inspect()
        ].join("\n");
    }
    createConnectedArchitecture() {
        const concrete = this.materials.get("concrete", 11);
        const tile = this.materials.get("tile", 9);
        const metal = this.materials.get("metal", 12);
        buildConnectedLayout(this.scene, this.root, [
            section("music-corridor-shell", -4, 4, 536, 579, 5.4, tile),
            section("jack-chamber-shell", -17, 17, 579, 613, 8.5, tile),
            section("chase-a-shell", -3.5, 3.5, 613, 647, 5.4, concrete),
            section("chase-b-turn", -15.5, 3.5, 647, 653, 5.4, concrete),
            section("chase-b-shell", -15.5, -8.5, 653, 674, 5.4, concrete),
            section("chase-c-shell", -15.5, 15.5, 674, 682, 5.4, metal),
            section("chase-d-shell", 8.5, 15.5, 682, 702, 5.4, concrete),
            section("chase-elevator-turn", -3.5, 15.5, 702, 718, 5.4, concrete),
            section("service-elevator-threshold", -2.6, 2.6, 718, 719, 5.4, metal),
            section("service-elevator-shell", -5.5, 5.5, 719, 730, 5.5, metal),
            section("daniel-access-shell", -3.5, 3.5, 730, 749, 5.4, tile),
            section("daniel-room-shell", -9, 9, 749, 767, 5.8, tile),
            section("maintenance-spine-a", -4, 4, 767, 844, 5.4, concrete),
            section("maintenance-spine-b", -4, 4, 844, 936, 5.4, concrete),
            section("maintenance-spine-c", -5, 5, 936, 953, 5.4, metal),
            section("generator-branch-0", -9, -4, 794.5, 801.5, 5.4, metal),
            section("generator1-room-shell", -37, -9, 785.5, 810.5, 6.2, tile),
            section("generator-branch-1", 4, 8, 826.5, 833.5, 5.4, metal),
            section("generator2-room-shell", 8, 38, 816, 844, 6.4, metal),
            section("generator-branch-2", -8, -4, 862.5, 869.5, 5.4, metal),
            section("generator3-room-shell", -38, -8, 851, 881, 7, metal),
            section("generator-branch-3", 4, 8, 900.5, 907.5, 5.4, metal),
            section("generator4-room-shell", 8, 38, 890, 918, 6.5, tile),
            section("generator5-room-shell", -17, 17, 953, 983, 8, metal),
            section("maya-chamber-shell", -12.5, 12.5, 983, 1015, 7, tile),
            section("chapter4-transition-shell", -4, 4, 1015, 1034, 5.4, concrete)
        ], concrete, this.materials);
        for (let z = 780; z <= 950; z += 18) {
            const pipe = MeshBuilder.CreateCylinder(`overhead-pipe-${z}`, { height: 18, diameter: 0.34, tessellation: 10 }, this.scene);
            pipe.parent = this.root;
            pipe.position = new Vector3(z % 36 === 0 ? -2.5 : 2.5, 4.9, z);
            pipe.rotation.x = Math.PI / 2;
            pipe.material = metal;
            pipe.isPickable = false;
            const drip = MeshBuilder.CreateCylinder(`pipe-joint-${z}`, { height: 0.7, diameter: 0.52, tessellation: 10 }, this.scene);
            drip.parent = pipe;
            drip.position.y = 0;
            drip.material = metal;
        }
        for (let index = 0; index < 22; index += 1) {
            const light = new PointLight(`chapter3-light-${index}`, new Vector3(index % 2 ? -2.8 : 2.8, 4.6, 548 + index * 21.5), this.scene);
            light.parent = this.root;
            light.diffuse = index % 4 === 0 ? new Color3(0.66, 0.76, 0.82) : new Color3(0.82, 0.76, 0.58);
            light.intensity = 0.55;
            light.range = 15;
            this.lights.push(light);
        }
    }
    createMusicCorridor() {
        const wood = this.materials.get("wood", 10);
        const metal = this.materials.get("metal", 11);
        for (let index = 0; index < 7; index += 1) {
            const cylinder = MeshBuilder.CreateCylinder(`music-cylinder-display-${index}`, { height: 1.4, diameter: 0.85, tessellation: 18 }, this.scene);
            cylinder.parent = this.root;
            cylinder.position = new Vector3(index % 2 ? 2.7 : -2.7, 1.45, 544 + index * 4.7);
            cylinder.rotation.z = Math.PI / 2;
            cylinder.material = index % 3 ? metal : wood;
            cylinder.isPickable = false;
            for (let pin = 0; pin < 8; pin += 1) {
                const tooth = MeshBuilder.CreateBox(`music-cylinder-${index}-tooth-${pin}`, { width: 0.09, height: 0.16, depth: 0.12 }, this.scene);
                tooth.parent = cylinder;
                tooth.position = new Vector3(0.42, (pin - 3.5) * 0.13, 0);
                tooth.rotation.x = pin * 0.72;
                tooth.material = metal;
            }
        }
        this.createProceduralSign("music-department-sign", "DEPARTAMENTO DE MÚSICA E RESPOSTA", new Vector3(0, 3.6, 548), Math.PI, 5.8, 1.25);
    }
    createJackChamber() {
        this.jackBoxRig = buildJesseBox(this.scene, this.materials, this.root, new Vector3(0, 0, 598), { collidable: true });
        this.jackBoxRoot = this.jackBoxRig.root;
        this.jackBoxRoot.rotation.y = Math.PI;
        this.jackCrank = this.jackBoxRig.crank;
        this.createProceduralSign("jack-panel-clown", "JESSE\nSORRIA PARA O SUSTO", new Vector3(0, 2.46, 595.61), 0, 2.43, 0.56, true);
        const chamberSpot = new SpotLight("jack-chamber-spot", new Vector3(0, 7.8, 591), new Vector3(0, -0.7, 0.8), Math.PI / 3, 2, this.scene);
        chamberSpot.parent = this.root;
        chamberSpot.diffuse = new Color3(0.8, 0.64, 0.42);
        chamberSpot.intensity = 3.2;
        chamberSpot.range = 24;
    }
    createChaseRoute() {
        this.chaseRoute.push(this.checkpoints.chase1.clone(), this.checkpoints.chase2.clone(), this.checkpoints.chase3.clone(), this.checkpoints.chase4.clone(), this.checkpoints.serviceElevator.clone());
        const metal = this.materials.get("metal", 15);
        const wood = this.materials.get("wood", 13);
        const shelf = MeshBuilder.CreateBox("chase-falling-shelf", { width: 5.2, height: 4.6, depth: 1.2 }, this.scene);
        shelf.parent = this.root;
        shelf.position = new Vector3(-3, 2.3, 632);
        shelf.material = metal;
        shelf.checkCollisions = true;
        shelf.metadata = { chaseFalling: true, triggered: false };
        this.chaseFallingShelf = shelf;
        for (let index = 0; index < 5; index += 1) {
            const box = MeshBuilder.CreateBox(`chase-box-${index}`, { width: 1.1, height: 0.8, depth: 0.9 }, this.scene);
            box.parent = this.root;
            box.position = new Vector3(-1.8 + index * 0.8, 0.45 + (index % 2) * 0.8, 645 + (index % 3));
            box.material = wood;
            box.checkCollisions = true;
        }
        const vault = MeshBuilder.CreateBox("chase-vault-obstacle", { width: 6.2, height: 1.15, depth: 1.2 }, this.scene);
        vault.parent = this.root;
        vault.position = new Vector3(-12, 0.58, 653);
        vault.material = metal;
        vault.checkCollisions = true;
        this.traversalObstacles.push({ mesh: vault, type: "vault", completed: false, checkpoint: 1, end: new Vector3(-12, 0.12, 657) });
        const slideDoor = MeshBuilder.CreateBox("chase-slide-door", { width: 6.5, height: 3.4, depth: 0.45 }, this.scene);
        slideDoor.parent = this.root;
        slideDoor.position = new Vector3(4, 3.1, 678);
        // Chase segment C runs along X; the leaf spans Z, across the passage.
        slideDoor.rotation.y = Math.PI / 2;
        slideDoor.material = metal;
        slideDoor.checkCollisions = true;
        this.traversalObstacles.push({ mesh: slideDoor, type: "slide", completed: false, checkpoint: 2, end: new Vector3(8, 0.12, 678) });
        const breakPanel = MeshBuilder.CreateBox("chase-breakable-panel", { width: 5.8, height: 3.8, depth: 0.35 }, this.scene);
        breakPanel.parent = this.root;
        breakPanel.position = new Vector3(12, 1.9, 691);
        breakPanel.material = wood;
        breakPanel.checkCollisions = true;
        this.breakables.push({ mesh: breakPanel, health: 1, requiredCharge: false });
        this.interaction.register(breakPanel, {
            prompt: "[E] EMPURRAR O PAINEL DANIFICADO",
            enabled: () => this.phase === "chase" && breakPanel.isEnabled(),
            onInteract: () => {
                breakPanel.rotation.z = 1.25;
                breakPanel.position.x += 2.3;
                breakPanel.checkCollisions = false;
                this.emitNoise("impact", 0.9, "wood", breakPanel.position);
                this.audio.impact(0.75);
            }
        });
        const choiceGateA = this.createDoor("chase-choice-gate-a", new Vector3(-12, 2, 672), new Vector3(0, 4.2, 0), true);
        const choiceGateB = this.createDoor("chase-choice-gate-b", new Vector3(12, 2, 686), new Vector3(0, 4.2, 0), true);
        choiceGateA.open = true;
        choiceGateA.mesh.position.copyFrom(choiceGateA.basePosition.add(choiceGateA.slide));
        choiceGateA.mesh.checkCollisions = false;
        choiceGateA.blocker.setEnabled(false);
        choiceGateA.blocker.checkCollisions = false;
        choiceGateB.open = true;
        choiceGateB.mesh.position.copyFrom(choiceGateB.basePosition.add(choiceGateB.slide));
        choiceGateB.mesh.checkCollisions = false;
        choiceGateB.blocker.setEnabled(false);
        choiceGateB.blocker.checkCollisions = false;
    }
    getChaseTurn(from, to) {
        const current = projectOntoChaseRoute(from).index;
        const goal = projectOntoChaseRoute(to).index;
        if (current === goal)
            return null;
        const step = goal > current ? 1 : -1;
        const turnIndex = step > 0 ? current + 1 : current;
        const turn = CHASE_TURNS[turnIndex];
        if (Vector3.DistanceSquared(from, turn) > 1.25 ** 2)
            return turn;
        return Math.abs(goal - current) > 1 ? CHASE_TURNS[turnIndex + step] : null;
    }
    getChaseSpawnBehind(position, distance) {
        const { index, fraction } = projectOntoChaseRoute(position);
        let point = Vector3.Lerp(CHASE_TURNS[index], CHASE_TURNS[index + 1], fraction);
        let remaining = distance;
        for (let segment = index; segment >= 0; segment--) {
            const start = CHASE_TURNS[segment];
            const length = Vector3.Distance(point, start);
            if (length >= remaining)
                return Vector3.Lerp(point, start, remaining / length);
            remaining -= length;
            point = start;
        }
        return CHASE_TURNS[0].clone();
    }
    getEscapeGuide(position) {
        const next = projectOntoChaseRoute(position).index + 1;
        return CHASE_TURNS.slice(next).map(point => point.clone());
    }
    createServiceElevator() {
        const metal = this.materials.get("metal", 16);
        const doorLeft = MeshBuilder.CreateBox("service-elevator-door-left", { width: 2.6, height: 4.5, depth: 0.28 }, this.scene);
        const doorRight = MeshBuilder.CreateBox("service-elevator-door-right", { width: 2.6, height: 4.5, depth: 0.28 }, this.scene);
        doorLeft.parent = doorRight.parent = this.root;
        // Start fully retracted. The old values placed both leaves already closed,
        // so the "close elevator" sequence appeared frozen and the player met a wall.
        doorLeft.position = new Vector3(-3.9, 2.25, 718);
        doorRight.position = new Vector3(3.9, 2.25, 718);
        doorLeft.material = doorRight.material = metal;
        doorLeft.checkCollisions = doorRight.checkCollisions = false;
        const elevatorHeader = MeshBuilder.CreateBox("service-elevator-header", { width: 5.2, height: 1, depth: 0.72 }, this.scene);
        elevatorHeader.parent = this.root;
        elevatorHeader.position = new Vector3(0, 5, 718);
        elevatorHeader.material = metal;
        elevatorHeader.checkCollisions = true;
        elevatorHeader.metadata = { permanentDoorWall: true };
        const button = MeshBuilder.CreateBox("service-elevator-button", { width: 0.38, height: 0.62, depth: 0.18 }, this.scene);
        button.parent = this.root;
        button.position = new Vector3(3.2, 1.5, 727.8);
        button.material = this.materials.emissive("service-elevator-button-material", new Color3(0.7, 0.18, 0.08), 0.55);
        this.interaction.register(button, {
            prompt: "[E] FECHAR ELEVADOR DE SERVIÇO",
            enabled: () => this.phase === "chase" && !this.chaseElevatorClosing && Vector3.Distance(this.player.collider.position, button.position) < 4,
            onInteract: () => {
                this.chaseElevatorClosing = true;
                this.chaseElevatorTimer = 0;
                this.player.setEnabled(false);
                this.audio.impact(0.65);
                this.emitNoise("machine", 1, "metal", button.position);
                this.objective.set("survive-elevator", "MANTENHA JESSE FORA ATÉ AS PORTAS FECHAREM.");
            }
        });
        doorLeft.metadata = { elevatorDoor: true, side: -1 };
        doorRight.metadata = { elevatorDoor: true, side: 1 };
        this.serviceElevatorDoors = [doorLeft, doorRight];
    }
    createDanielRoom() {
        const fabric = this.materials.solid("daniel-brown-jacket", new Color3(0.29, 0.17, 0.09), 0.9);
        const skin = this.materials.get("plastic", 12);
        const bodyRoot = new TransformNode("daniel-body-root", this.scene);
        bodyRoot.parent = this.root;
        bodyRoot.position = new Vector3(-2.5, 0.38, 757);
        bodyRoot.rotation.z = 1.2;
        const torso = MeshBuilder.CreateCapsule("daniel-torso", { height: 1.65, radius: 0.42, tessellation: 12 }, this.scene);
        torso.parent = bodyRoot;
        torso.position.y = 0.85;
        torso.material = fabric;
        const zipper = MeshBuilder.CreateBox("daniel-jacket-zipper", { width: 0.045, height: 0.84, depth: 0.03 }, this.scene);
        zipper.parent = bodyRoot;
        zipper.position.set(0.02, 0.92, -0.415);
        zipper.material = this.materials.get("metal", 12);
        zipper.isPickable = false;
        const badge = MeshBuilder.CreateBox("daniel-jacket-badge", { width: 0.23, height: 0.15, depth: 0.028 }, this.scene);
        badge.parent = bodyRoot;
        badge.position.set(-0.22, 1.07, -0.354);
        badge.rotation.y = -0.48;
        badge.material = this.materials.solid("daniel-badge-cream", new Color3(0.58, 0.47, 0.28), 0.78);
        badge.isPickable = false;
        const bootMaterial = this.materials.get("metal", 6);
        for (const side of [-1, 1]) {
          const boot = MeshBuilder.CreateCapsule(`daniel-boot-${side}`, { height: 0.49, radius: 0.16, tessellation: 8 }, this.scene);
          boot.parent = bodyRoot;
          boot.position.set(side * 0.71, -0.87, -0.12);
          boot.rotation.x = Math.PI / 2;
          boot.material = bootMaterial;
          boot.isPickable = false;
        }
        const head = MeshBuilder.CreateSphere("daniel-head", { diameter: 0.72, segments: 14 }, this.scene);
        head.parent = bodyRoot;
        head.position = new Vector3(0.12, 1.95, -0.15);
        head.material = skin;
        for (let index = 0; index < 4; index += 1) {
            const limb = MeshBuilder.CreateCapsule(`daniel-limb-${index}`, { height: index < 2 ? 1.35 : 1.55, radius: 0.14, tessellation: 9 }, this.scene);
            limb.parent = bodyRoot;
            limb.position = new Vector3(index % 2 ? 0.55 : -0.55, index < 2 ? 1.05 : -0.15, 0);
            limb.rotation.z = (index % 2 ? 1 : -1) * (index < 2 ? 0.8 : 0.25);
            limb.material = fabric;
        }
        this.createCollectible("daniel-metal-club", CHAPTER3_ITEMS.metalClub, new Vector3(1.6, 0.42, 754.6), "[E] PEGAR PORRETE DE METAL", () => {
            this.clubOwned = true;
            this.danielItemsCollected += 1;
            this.ui.toast("Clique esquerdo: golpe leve · clique direito: golpe carregado", 5200);
            this.updateDanielObjective();
        }, "club");
        this.createCollectible("daniel-replacement-torch", CHAPTER3_ITEMS.replacementTorch, new Vector3(0.3, 0.48, 758.6), "[E] PEGAR NOVA TOCHA", () => {
            this.replacementTorchOwned = true;
            this.fire.addFuel(72);
            this.danielItemsCollected += 1;
            this.updateDanielObjective();
        }, "torch");
        this.createCollectible("daniel-recorder", CHAPTER3_ITEMS.portableRecorder, new Vector3(-0.2, 0.35, 755.5), "[E] PEGAR GRAVADOR PORTÁTIL", () => {
            this.danielRecording = true;
            this.danielItemsCollected += 1;
            this.audio.playVoiceLikeLine(3.1);
            this.ui.showSubtitle("Daniel · gravação", "Maya encontrou alguém… mas ele sabe nossos nomes.", 6200);
            this.updateDanielObjective();
        }, "recorder");
        this.accessCardMesh = this.createCollectible("generator-access-card", CHAPTER3_ITEMS.generatorAccessCard, new Vector3(-3.35, 0.72, 755.4), "[E] RETIRAR CARTÃO DO BOLSO DE DANIEL", () => {
            this.accessCardObtained = true;
            this.updateDanielObjective();
        }, "card");
        this.createProceduralSign("daniel-room-label", "SALA DE RECUPERAÇÃO\nEQUIPE SOMENTE", new Vector3(4.1, 2.8, 750.8), -Math.PI / 2, 2.8, 1.2);
    }
    createMaintenanceNetwork() {
        const metal = this.materials.get("metal", 18);
        const glass = this.materials.get("glass", 10);
        for (let index = 0; index < 16; index += 1) {
            const machine = MeshBuilder.CreateBox(`maintenance-machine-${index}`, { width: 2.1, height: 2.8, depth: 1.3 }, this.scene);
            machine.parent = this.root;
            const side = index % 2 ? 1 : -1;
            const z = 780 + index * 10.7;
            if ([812, 850, 886, 926].some(at => Math.abs(at - z) < 1.8) ||
                [798, 830, 866, 904].some(at => Math.abs(at - z) < 4.6)) {
                machine.dispose();
                continue;
            }
            machine.position = new Vector3(side * (z < 936 ? 3.05 : 4.05), 1.4, z);
            machine.rotation.y = side * Math.PI / 2;
            machine.material = metal;
            machine.checkCollisions = true;
            const gauge = MeshBuilder.CreateCylinder(`maintenance-gauge-${index}`, { height: 0.12, diameter: 0.62, tessellation: 18 }, this.scene);
            gauge.parent = machine;
            gauge.position = new Vector3(0, 0.55, -0.72);
            gauge.rotation.x = Math.PI / 2;
            gauge.material = glass;
        }
        [812, 850, 886, 926].forEach((z, index) => {
            const door = this.createDoor(`maintenance-door-${index}`, new Vector3(0, 2, z), new Vector3(4.5, 0, 0), true);
            door.open = true;
            door.mesh.position.copyFrom(door.basePosition.add(door.slide));
            door.mesh.checkCollisions = false;
            door.blocker.setEnabled(false);
            door.blocker.checkCollisions = false;
            this.interaction.register(door.mesh, {
                prompt: () => door.open ? "[E] FECHAR PORTA" : "[E] ABRIR PORTA",
                onInteract: () => this.toggleDoor(door)
            });
        });
        const remoteBuzzer = MeshBuilder.CreateBox("remote-machinery-buzzer", { width: 0.55, height: 0.85, depth: 0.25 }, this.scene);
        remoteBuzzer.parent = this.root;
        remoteBuzzer.position = new Vector3(3.25, 1.4, 846);
        remoteBuzzer.material = this.materials.emissive("remote-buzzer-material", new Color3(0.75, 0.12, 0.05), 0.5);
        this.interaction.register(remoteBuzzer, {
            prompt: "[E] ACIONAR BUZINA REMOTA",
            onInteract: () => {
                const remote = new Vector3(-22, 1, 842);
                this.audio.startTemporaryBuzzer(remote, 4.2);
                this.emitNoise("distraction", 1.25, "electrical", remote, 4.2);
                this.ui.showSoundCaption("a buzina dispara em outro corredor");
            }
        });
    }
    createGenerator1() {
        const center = this.checkpoints.generator1;
        const rig = this.createGeneratorRig(0, center.add(new Vector3(0, 0, 4)));
        const cardReader = MeshBuilder.CreateBox("generator1-card-reader", { width: 0.5, height: 0.9, depth: 0.24 }, this.scene);
        cardReader.parent = this.root;
        cardReader.position = center.add(new Vector3(-4.2, 1.4, 1.5));
        cardReader.material = this.materials.get("plastic", 13);
        this.interaction.register(cardReader, {
            prompt: () => this.accessCardObtained ? "[E] INSERIR CARTÃO DE ACESSO" : "CARTÃO DE ACESSO NECESSÁRIO",
            enabled: () => !this.generatorStates[0],
            onInteract: () => {
                if (!this.accessCardObtained && !this.inventory.has("generatorAccessCard")) {
                    this.ui.toast("O leitor exige um cartão técnico.");
                    return;
                }
                cardReader.material = this.materials.emissive("generator1-reader-active", new Color3(0.18, 0.8, 0.32), 0.8);
                this.audio.electricalSnap(cardReader.position, 0.6);
                this.ui.toast("Acesso autorizado. Configure cabos e disjuntores.");
            }
        });
        for (let index = 0; index < 3; index += 1) {
            const cable = MeshBuilder.CreateTorus(`generator1-cable-${index}`, { diameter: 1.1, thickness: 0.16, tessellation: 18 }, this.scene);
            cable.parent = this.root;
            cable.position = center.add(new Vector3(-2.4 + index * 2.4, 1.6, 2));
            cable.rotation.x = Math.PI / 2;
            cable.material = this.materials.solid(`generator1-wire-${index}`, GENERATOR1_COLORS[index], 0.5);
            this.interaction.register(cable, {
                prompt: () => `[E] LIGAR O CABO ${"ABC"[index]} EM OUTRO TERMINAL · AGORA NO ${this.cableRoute[index] + 1}`,
                enabled: () => !this.generatorStates[0],
                onInteract: () => {
                    this.cableRoute[index] = (this.cableRoute[index] + 1) % 3;
                    cable.rotation.z = this.cableRoute[index] * Math.PI / 3;
                    this.drawGenerator1Wire(index);
                    this.audio.electricalSnap(cable.position, 0.38);
                    this.emitNoise("machine", 0.22, "electrical", cable.position);
                }
            });
            const breaker = MeshBuilder.CreateBox(`generator1-breaker-${index}`, { width: 0.4, height: 0.9, depth: 0.28 }, this.scene);
            breaker.parent = this.root;
            breaker.position = center.add(new Vector3(-2.2 + index * 2.2, 1.35, -0.6));
            breaker.material = this.materials.get("metal", 17);
            this.interaction.register(breaker, {
                prompt: () => `[E] DISJUNTOR ${index + 1}: ${this.breakerStates[index] ? "LIGADO" : "DESLIGADO"}`,
                enabled: () => !this.generatorStates[0],
                onInteract: () => {
                    this.breakerStates[index] = !this.breakerStates[index];
                    breaker.rotation.x = this.breakerStates[index] ? -0.45 : 0.45;
                    this.audio.electricalSnap(breaker.position, 0.45);
                }
            });
        }
        // Cabos de verdade, um de cada cor, entre as bobinas A, B, C e os terminais 1, 2, 3.
        this.generator1Wires = GENERATOR1_COLORS.map((color, index) => ({ mesh: null, material: this.materials.solid(`generator1-wire-${index}`, color, 0.5) }));
        for (let index = 0; index < 3; index += 1) {
            this.createProceduralSign(`generator1-coil-${index}`, "ABC"[index], center.add(new Vector3(-2.4 + index * 2.4, 2.42, 2)), Math.PI, 0.46, 0.46);
            this.createProceduralSign(`generator1-terminal-${index}`, String(index + 1), this.generator1Terminal(index).add(new Vector3(0, 0.34, -0.03)), Math.PI, 0.4, 0.4);
            const plug = MeshBuilder.CreateCylinder(`generator1-plug-${index}`, { height: 0.16, diameter: 0.3, tessellation: 16 }, this.scene);
            plug.parent = this.root;
            plug.position.copyFrom(this.generator1Terminal(index));
            plug.rotation.x = Math.PI / 2;
            plug.material = this.materials.get("metal", 17);
            this.drawGenerator1Wire(index);
        }
        this.interaction.register(rig.console, {
            prompt: "[E] TESTAR VOLTAGEM E INICIAR GERADOR 1",
            enabled: () => !this.generatorStates[0],
            onInteract: () => this.tryGenerator1()
        });
        this.createProceduralSign("generator1-diagram", "ROTA SEGURA\nA→3  B→1  C→2\nDISJUNTORES: I  II", center.add(new Vector3(0, 3.8, -5.5)), 0, 4.8, 2);
    }
    generator1Terminal(index) {
        return this.checkpoints.generator1.add(new Vector3(-1.5 + index * 1.5, 2.95, 2.5));
    }
    drawGenerator1Wire(index) {
        const wire = this.generator1Wires?.[index];
        if (!wire) return;
        const from = this.checkpoints.generator1.add(new Vector3(-2.4 + index * 2.4, 1.6, 2)), to = this.generator1Terminal(this.cableRoute[index]);
        // Uma barriga diferente para cada cabo, para não se confundirem quando cruzam.
        const path = Array.from({ length: 15 }, (_, step) => {
            const t = step / 14, sag = Math.sin(t * Math.PI);
            return new Vector3(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t * t - sag * 0.18, from.z + (to.z - from.z) * t - sag * (0.34 + index * 0.17));
        });
        wire.mesh?.dispose();
        wire.mesh = MeshBuilder.CreateTube(`generator1-wire-${index}`, { path, radius: 0.055, tessellation: 9, cap: 3 }, this.scene);
        wire.mesh.parent = this.root;
        wire.mesh.material = wire.material;
        wire.mesh.isPickable = false;
        wire.mesh.metadata = { dynamicModel: true };
    }
    // Etapas do gerador que está por perto; longe deles, o HUD mostra os cinco.
    generatorSteps() {
        const here = this.player.collider.position;
        const index = [1, 2, 3, 4].findIndex((number) => !this.generatorStates[number - 1] && Vector3.Distance(here, this.checkpoints[`generator${number}`]) < 13);
        const step = (label, done) => ({ label, done: Boolean(done) });
        if (index === 0) return [
            step("CARTÃO", this.accessCardObtained || this.inventory.has("generatorAccessCard")),
            // Só confirma depois de um teste, para o diagrama da parede continuar valendo.
            step("CABOS", this.generator1Attempts > 0 && this.cableRoute.join(",") === "2,0,1"),
            step("DISJUNTORES", this.generator1Attempts > 0 && this.breakerStates.join(",") === "true,true,false")];
        if (index === 1) return this.componentSlots.map((slot, place) => step(String(place + 1), slot.installed));
        if (index === 2) return [step("VENTILAR", this.gasVents.every(Boolean)), step("EXPERIMENTO", this.minibossDefeated), step("VEDAÇÃO", this.inventory.has("gasSeal"))];
        if (index === 3) return this.correctMelody.map((_, place) => step(String(place + 1), place < this.melodyInput.length));
        return null;
    }
    createGenerator2() {
        const center = this.checkpoints.generator2;
        const rig = this.createGeneratorRig(1, center.add(new Vector3(0, 0, 4)));
        const componentPositions = [
            center.add(new Vector3(-5.5, 0.7, -3.8)), center.add(new Vector3(4.8, 0.7, -4.5)),
            center.add(new Vector3(-6, 1.5, 3.5)), center.add(new Vector3(5.4, 1.1, 2.8)),
            center.add(new Vector3(-1.5, 0.65, 6)), center.add(new Vector3(2.2, 1.8, -5.3))
        ];
        this.componentOrder.forEach((id, index) => {
            const mesh = this.createComponentMesh(id, componentPositions[index], index);
            this.componentMeshes.set(id, mesh);
            this.interaction.register(mesh, {
                prompt: `[E] INSPECIONAR E PEGAR ${CHAPTER3_ITEMS[id].name.toUpperCase()}`,
                enabled: () => mesh.isEnabled() && !this.componentSlots.some((slot) => slot.installed === id),
                onInteract: () => {
                    if (this.inventory.add(CHAPTER3_ITEMS[id])) {
                        mesh.setEnabled(false);
                        this.selectedComponent = id;
                        this.audio.pickup();
                        this.ui.showDocument(CHAPTER3_ITEMS[id].name, CHAPTER3_ITEMS[id].description + "\n\nUse o seletor da bancada para escolher a peça antes de instalá-la.");
                    }
                }
            });
        });
        const selector = MeshBuilder.CreateCylinder("component-selector", { height: 0.42, diameter: 0.9, tessellation: 14 }, this.scene);
        selector.parent = this.root;
        selector.position = center.add(new Vector3(-5, 1.1, 1));
        selector.rotation.x = Math.PI / 2;
        selector.material = this.materials.get("metal", 20);
        this.interaction.register(selector, {
            prompt: () => `[E] SELECIONAR PEÇA · ${this.selectedComponent ? CHAPTER3_ITEMS[this.selectedComponent].name : "NENHUMA"}`,
            onInteract: () => {
                const owned = this.componentOrder.filter((id) => this.inventory.has(id));
                if (owned.length === 0) {
                    this.ui.toast("Nenhuma peça solta na bancada.");
                    return;
                }
                const current = Math.max(-1, owned.indexOf(this.selectedComponent));
                this.selectedComponent = owned[(current + 1) % owned.length] ?? "";
                this.ui.toast(`Peça selecionada: ${CHAPTER3_ITEMS[this.selectedComponent].name}`);
            }
        });
        for (let index = 0; index < 6; index += 1) {
            const socket = MeshBuilder.CreateBox(`component-slot-${index}`, { width: 0.82, height: 0.82, depth: 0.35 }, this.scene);
            socket.parent = this.root;
            socket.position = center.add(new Vector3(-3.2 + index * 1.28, 1.4, 3.1));
            socket.material = this.materials.get("metal", 21);
            const slot = { mesh: socket, index, installed: "" };
            this.componentSlots.push(slot);
            this.interaction.register(socket, {
                prompt: () => slot.installed
                    ? `[E] REMOVER ${CHAPTER3_ITEMS[slot.installed].name.toUpperCase()} DO ENCAIXE ${index + 1}`
                    : `[E] INSTALAR PEÇA SELECIONADA NO ENCAIXE ${index + 1}`,
                enabled: () => !this.generatorStates[1],
                onInteract: () => this.interactComponentSlot(slot)
            });
        }
        this.assemblyCheckMesh = rig.console;
        this.interaction.register(rig.console, {
            prompt: "[E] TESTAR MONTAGEM DO GERADOR 2",
            enabled: () => !this.generatorStates[1],
            onInteract: () => this.tryGenerator2()
        });
        this.createProceduralSign("generator2-order", "ORDEM DE MONTAGEM\nROTOR · ISOLADOR · ESCOVAS\nFUSÍVEL · REGULADOR · CONTATO", center.add(new Vector3(0, 4.1, -6)), 0, 6, 2.2);
    }
    createGenerator3() {
        const center = this.checkpoints.generator3;
        this.createGeneratorRig(2, center.add(new Vector3(0, 0, 5)));
        for (let index = 0; index < 3; index += 1) {
            const valve = MeshBuilder.CreateTorus(`gas-vent-wheel-${index}`, { diameter: 1.05, thickness: 0.14, tessellation: 18 }, this.scene);
            valve.parent = this.root;
            valve.position = center.add(new Vector3(-6 + index * 6, 1.55, -5.5 + (index % 2) * 2));
            valve.rotation.x = Math.PI / 2;
            valve.material = this.materials.get("metal", 22 + index);
            this.interaction.register(valve, {
                prompt: () => `[E] VENTILAÇÃO ${index + 1}: ${this.gasVents[index] ? "ABERTA" : "FECHADA"}`,
                onInteract: () => {
                    this.gasVents[index] = !this.gasVents[index];
                    valve.rotation.z += Math.PI / 2;
                    this.audio.gasHiss(valve.position, this.gasVents[index] ? 0.7 : 0.35);
                    this.emitNoise("gas", 0.45, "gas", valve.position, 2.5);
                }
            });
        }
        this.gasRepairConsole = MeshBuilder.CreateBox("gas-generator-repair-console", { width: 2.2, height: 1.5, depth: 0.8 }, this.scene);
        this.gasRepairConsole.parent = this.root;
        this.gasRepairConsole.position = center.add(new Vector3(0, 1, 5.6));
        this.gasRepairConsole.material = this.materials.get("metal", 25);
        this.gasRepairConsole.checkCollisions = true;
        this.interaction.register(this.gasRepairConsole, {
            prompt: "[E] REPARAR VEDAÇÃO E ATIVAR GERADOR 3",
            enabled: () => !this.generatorStates[2],
            onInteract: () => this.tryGenerator3()
        });
        this.miniboss = this.createMiniboss(center.add(new Vector3(-4, 1.5, 2)));
        this.createProceduralSign("gas-warning", "PERIGO · GÁS DE PROCESSAMENTO\nNÃO USE CHAMAS\nVENTILE ANTES DA MANUTENÇÃO", center.add(new Vector3(0, 4.6, -7)), 0, 6, 2.2, true);
        const sealMesh = this.createCollectible("gas-seal-item", CHAPTER3_ITEMS.gasSeal, center.add(new Vector3(6, 0.5, 5)), "[E] PEGAR VEDAÇÃO DE GÁS", () => undefined, "seal");
        sealMesh.rotation.z = Math.PI / 2;
    }
    createGenerator4() {
        const center = this.checkpoints.generator4;
        const rig = this.createGeneratorRig(3, center.add(new Vector3(0, 0, 5)));
        const metal = this.materials.get("metal", 27);
        for (let index = 0; index < 6; index += 1) {
            const pipe = MeshBuilder.CreateCylinder(`melody-pipe-${index}`, { height: 1.8 + index * 0.22, diameter: 0.42, tessellation: 14 }, this.scene);
            pipe.parent = this.root;
            pipe.position = center.add(new Vector3(-4.5 + index * 1.8, 1 + index * 0.11, 0.8));
            pipe.material = metal;
            const bell = MeshBuilder.CreateSphere(`melody-bell-${index}`, { diameter: 0.75, segments: 12, slice: 0.62 }, this.scene);
            bell.parent = pipe;
            bell.position.y = 1.05;
            bell.material = this.materials.get("metal", 28 + index);
            (this.melodyBells ??= [])[index] = { bell, resting: bell.material, timer: 0 };
            this.interaction.register(bell, {
                prompt: `[E] TOCAR SINO ${index + 1}`,
                enabled: () => !this.generatorStates[3],
                onInteract: () => this.pressMelodyNote(index, bell.position.add(pipe.position))
            });
        }
        this.melodyPlayback = MeshBuilder.CreateCylinder("melody-playback-control", { height: 0.45, diameter: 0.9, tessellation: 16 }, this.scene);
        this.melodyPlayback.parent = this.root;
        this.melodyPlayback.position = center.add(new Vector3(-5, 1.1, 4));
        this.melodyPlayback.rotation.x = Math.PI / 2;
        this.melodyPlayback.material = this.materials.get("plastic", 20);
        this.interaction.register(this.melodyPlayback, {
            prompt: "[E] OUVIR O CILINDRO",
            enabled: () => !this.generatorStates[3],
            onInteract: () => this.playMelodyClue()
        });
        this.interaction.register(rig.console, {
            prompt: "[E] CONFIRMAR SEQUÊNCIA E ATIVAR GERADOR 4",
            enabled: () => !this.generatorStates[3],
            onInteract: () => this.tryGenerator4()
        });
        this.createProceduralSign("melody-instruction", "O CILINDRO TOCA AO CONTRÁRIO.\nREPITA DO ÚLTIMO SINO AO PRIMEIRO.", center.add(new Vector3(0, 4.2, -6)), 0, 6.2, 1.8);
    }
    createGenerator5AndMaya() {
        const center = this.checkpoints.generator5;
        this.createGeneratorRig(4, center.add(new Vector3(0, 0, 4)));
        this.generator5PlayerLever = MeshBuilder.CreateBox("generator5-player-lever", { width: 0.4, height: 1.8, depth: 0.4 }, this.scene);
        this.generator5MayaLever = MeshBuilder.CreateBox("generator5-maya-lever", { width: 0.4, height: 1.8, depth: 0.4 }, this.scene);
        this.generator5PlayerLever.parent = this.generator5MayaLever.parent = this.root;
        this.generator5PlayerLever.position = center.add(new Vector3(-6.2, 1.2, 2));
        this.generator5MayaLever.position = center.add(new Vector3(6.2, 1.2, 2));
        this.generator5PlayerLever.material = this.generator5MayaLever.material = this.materials.get("metal", 30);
        this.finalGeneratorLever = this.generator5PlayerLever;
        this.interaction.register(this.generator5PlayerLever, {
            prompt: () => this.generatorStates.slice(0, 4).every(Boolean)
                ? "[E] SEGURAR ALAVANCA DO GERADOR 5"
                : "OS QUATRO GERADORES ANTERIORES PRECISAM ESTAR ATIVOS",
            enabled: () => !this.generatorStates[4],
            onInteract: () => {
                if (!this.generatorStates.slice(0, 4).every(Boolean)) {
                    this.ui.toast("A rede ainda não tem energia suficiente.");
                    return;
                }
                if (this.mayaEncounterState === "not-started")
                    this.startMayaAssistance();
                else if (this.mayaEncounterState === "assisting" && this.mayaSequence >= 4.5)
                    this.activateGenerator5();
            }
        });
        this.interaction.register(this.generator5MayaLever, {
            prompt: "A SEGUNDA ALAVANCA EXIGE OUTRA PESSOA",
            enabled: () => !this.generatorStates[4],
            onInteract: () => this.ui.toast("As alavancas estão longe demais para uma pessoa só.")
        });
        this.mimic.setPosition(this.checkpoints.mayaChamber.add(new Vector3(0, 0, 5)), Math.PI);
        this.createMimicObservationMirror(center.add(new Vector3(10.7, 3.1, 7)), new Vector3(-1, 0, 0));
        this.createProceduralSign("generator5-instruction", "SINCRONIZAÇÃO HUMANA\nDUAS ALAVANCAS · UM PULSO", center.add(new Vector3(0, 4.8, -7)), 0, 5.5, 1.8);
    }
    createMimicObservationMirror(position, normal) {
        const texture = new MirrorTexture("mimic-observation-mirror-render", this.settings.performancePreset === "performance" ? 256 : 512, this.scene, true);
        texture.mirrorPlane = Plane.FromPositionAndNormal(position, normal);
        texture.renderList = this.mimic.getReflectableMeshes();
        texture.level = 0.72;
        texture.refreshRate = this.settings.performancePreset === "performance" ? 2 : 1;
        this.mimicMirrorTexture = texture;
        const reflective = this.materials.mirror("mimic-observation-mirror-material", texture);
        reflective.backFaceCulling = false;
        const mirror = MeshBuilder.CreatePlane("mimic-observation-mirror", { width: 5.8, height: 4.4 }, this.scene);
        mirror.parent = this.root;
        mirror.position.copyFrom(position);
        mirror.rotation.y = -Math.PI / 2;
        mirror.material = reflective;
        mirror.isPickable = false;
        const damageTexture = new DynamicTexture("mimic-mirror-damage-texture", { width: 512, height: 384 }, this.scene, false);
        damageTexture.hasAlpha = true;
        const context = damageTexture.getContext();
        context.clearRect(0, 0, 512, 384);
        context.strokeStyle = "rgba(218,225,224,0.48)";
        context.lineWidth = 2;
        const crackOrigins = [[92, 66], [386, 104], [272, 312]];
        crackOrigins.forEach(([x, y], originIndex) => {
            for (let branch = 0; branch < 7; branch += 1) {
                context.beginPath();
                context.moveTo(x, y);
                for (let step = 1; step < 6; step += 1) {
                    const angle = branch * 0.88 + originIndex * 0.43 + Math.sin(step * 4.7 + branch) * 0.18;
                    const radius = step * (13 + originIndex * 2);
                    context.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
                }
                context.stroke();
            }
        });
        context.fillStyle = "rgba(65,54,47,0.22)";
        for (let index = 0; index < 54; index += 1) {
            const x = (index * 83) % 512;
            const y = (index * 47 + Math.sin(index) * 36 + 384) % 384;
            context.beginPath();
            context.ellipse(x, y, 5 + index % 11, 2 + index % 5, index * 0.31, 0, Math.PI * 2);
            context.fill();
        }
        damageTexture.update();
        const damageMaterial = new StandardMaterial("mimic-mirror-damage-material", this.scene);
        damageMaterial.diffuseTexture = damageTexture;
        damageMaterial.opacityTexture = damageTexture;
        damageMaterial.emissiveColor = new Color3(0.16, 0.16, 0.16);
        damageMaterial.disableLighting = true;
        damageMaterial.backFaceCulling = false;
        const damage = MeshBuilder.CreatePlane("mimic-observation-mirror-damage", { width: 5.82, height: 4.42 }, this.scene);
        damage.parent = this.root;
        damage.position.copyFrom(position.add(normal.scale(-0.018)));
        damage.rotation.y = -Math.PI / 2;
        damage.material = damageMaterial;
        damage.isPickable = false;
    }
    createHidingSpaces() {
        // The corridor walls are at ±4 m. Recess the back and face the aisle.
        [784, 816, 842, 882, 918, 944].forEach((z, index) => {
            const side = index % 2 ? 1 : -1;
            const x = side * (z > 936 ? 4.1 : 3.1);
            const cabinet = new TransformNode(`hiding-locker-${index}`, this.scene);
            cabinet.parent = this.root;
            cabinet.position.set(x, 0, z);
            cabinet.rotation.y = side * Math.PI / 2;
            const panel = (name, w, h, d, px, py, pz, collision = true) => {
                const mesh = MeshBuilder.CreateBox(`locker-${index}-${name}`, { width:w, height:h, depth:d }, this.scene);
                mesh.parent = cabinet;
                mesh.position.set(px, py, pz);
                mesh.material = this.materials.get("metal", 32 + index % 3);
                mesh.checkCollisions = collision;
                return mesh;
            };
            panel("back", 1.4, 2.65, .08, 0, 1.325, .62);
            for (const sign of [-1, 1]) panel("side", .07, 2.65, 1.24, sign * .665, 1.325, 0);
            panel("roof", 1.3, .09, 1.24, 0, 2.6, 0);
            panel("base", 1.3, .09, 1.24, 0, .045, 0);
            const door = panel("door", 1.28, 1.35, .09, 0, .69, -.62);
            panel("upper", 1.28, .72, .09, 0, 2.26, -.62);
            for (let i = 0; i < 4; i++) panel("slat", 1.28, .035, .085, 0, 1.42 + i * .14, -.62, false);
            panel("handle", .06, .36, .08, .48, 1, -.7, false).material = this.materials.get("plastic", 0);
            const spot = { door, inside: new Vector3(x, .1, z), outside: new Vector3(x - side * 1.66, .12, z),
                facing: -side * Math.PI / 2, occupied: false };
            this.hidingSpots.push(spot);
            this.interaction.register(door, {
                prompt: () => spot.occupied ? "[E] SAIR DO ESCONDERIJO" : "[E] ENTRAR NO ARMÁRIO",
                sightRoot: cabinet,
                onInteract: () => this.toggleHidingSpot(spot)
            });
        });
    }
    createDocuments() {
        const docs = [
            { id: "noise-protocol", title: "PROTOCOLO DE RUÍDO", body: "O sujeito JESSE responde à soma de vibração, impacto e repetição.\n\nPassos leves reduzem a assinatura. Portas, metal e geradores propagam o som por vários setores. Sons remotos podem redirecioná-lo, mas a repetição aumenta a suspeita.", position: new Vector3(3.2, 1.1, 770) },
            { id: "daniel-note", title: "NOTA DE DANIEL", body: "Maya disse que lembrava da ponte atrás da escola. Nós nunca fomos lá juntos. Ela riu antes de perceber que ninguém mais estava rindo.", position: new Vector3(-4, 1, 762) },
            { id: "mimic-instruction", title: "RELATÓRIO DE IDENTIDADE", body: "O modelo de imitação não copia apenas medidas. Ele retém preferências motoras, pausas de fala e fragmentos de memória observados. Reflexos revelam atrasos antes que o rosto principal falhe.", position: new Vector3(4, 1.2, 940) },
            { id: "generator-network", title: "REDE DE GERAÇÃO", body: "Os cinco geradores alimentam a ala de retenção. Falhas repetidas acionam a rotina sonora de contenção. A rotina nunca deve ser executada com JESSE fora da caixa.", position: new Vector3(-3.5, 1.2, 793) }
        ];
        docs.forEach((doc, index) => {
            const mesh = MeshBuilder.CreateBox(`chapter3-document-${doc.id}`, { width: 0.7, height: 0.05, depth: 0.95 }, this.scene);
            mesh.parent = this.root;
            mesh.position.copyFrom(doc.position);
            mesh.rotation.y = index * 0.7;
            mesh.material = this.materials.get("wood", 16 + index);
            this.documentMeshes.set(doc.id, mesh);
            this.interaction.register(mesh, {
                prompt: `[E] LER ${doc.title}`,
                enabled: () => mesh.isEnabled(),
                onInteract: () => {
                    this.collectedDocuments.add(doc.id);
                    mesh.setEnabled(false);
                    this.ui.showDocument(doc.title, doc.body);
                    this.audio.pickup();
                    this.callbacks.onCheckpoint(this.lastSafeCheckpoint);
                }
            });
        });
    }
    createThrownCanPool() {
        for (let index = 0; index < 5; index += 1) {
            const mesh = MeshBuilder.CreateCylinder(`chapter3-thrown-can-${index}`, { height: 0.48, diameter: 0.28, tessellation: 12 }, this.scene);
            mesh.parent = this.root;
            mesh.material = this.materials.get("metal", 36 + index);
            mesh.checkCollisions = false;
            mesh.isPickable = false;
            mesh.setEnabled(false);
            this.thrownCans.push({ mesh, velocity: Vector3.Zero(), active: false, life: 0 });
        }
        for (let index = 0; index < 7; index += 1) {
            const pickup = MeshBuilder.CreateCylinder(`metal-can-pickup-${index}`, { height: 0.45, diameter: 0.26, tessellation: 12 }, this.scene);
            pickup.parent = this.root;
            pickup.position = new Vector3(index % 2 ? 3.2 : -3.2, 0.25, 777 + index * 23);
            pickup.material = this.materials.get("metal", 37 + index % 3);
            this.interaction.register(pickup, {
                prompt: "[E] PEGAR LATA PARA DISTRAÇÃO",
                enabled: () => pickup.isEnabled() && !this.inventory.has("metalCan"),
                onInteract: () => {
                    this.inventory.add(CHAPTER3_ITEMS.metalCan);
                    pickup.setEnabled(false);
                    this.audio.pickup();
                }
            });
        }
    }
    createJesseTraversalNodes() {
        const positions = [
            ["jack-entry", 0, 615, "jack", true], ["chase-left", -12, 650, "chase", true], ["chase-right", 12, 684, "chase", true],
            ["maintenance-a", -1.6, 785, "maintenance", true], ["maintenance-b", 1.6, 820, "maintenance", true],
            ["generator1-door", -8, 798, "generator1", true], ["generator2-door", 8, 830, "generator2", true],
            ["generator3-door", -8, 866, "generator3", true], ["generator4-door", 8, 904, "generator4", true],
            ["maintenance-c", -1.6, 932, "maintenance", true], ["generator5-entry", 0, 948, "generator5", true],
            ["g1-inner", -23, 804, "generator1", false], ["g2-inner", 23, 836, "generator2", false],
            ["g3-inner", -23, 872, "generator3", false], ["g4-inner", 23, 910, "generator4", false]
        ];
        positions.forEach(([id, x, z, room, entrance]) => this.jesseNodes.push({ id, position: new Vector3(x, 0.12, z), room, entrance }));
    }
    updateJackSequence(deltaSeconds) {
        if (this.jackSequence < 0)
            return;
        this.jackSequence += deltaSeconds;
        const t = this.jackSequence;
        if (t <= 4.15) {
            this.jackBoxRoot.rotation.y = Math.PI + Math.sin(t * 5) * 0.012;
        }
        if (t > 2.2 && t - deltaSeconds <= 2.2) {
            this.audio.stopJesseMelody();
            this.audio.startJesseMelody("slow", this.jackBoxRoot.position);
            this.ui.showSoundCaption("a melodia desacelera");
        }
        if (t > 4.15 && t - deltaSeconds <= 4.15) {
            this.jackCrankReleaseAngle = this.jackCrank.rotation.x;
            this.jackBoxRoot.rotation.y = Math.PI;
            this.audio.springRelease(this.jackBoxRoot.position);
            this.ui.flashLightning();
            this.jesse.startIntroduction(this.jackBoxRoot.position.add(new Vector3(0, 0, 0.3)));
            this.ui.showSubtitle("Protagonista", "Não. Não, não, não...", 2600);
        }
        if (t > 4.15 && t - deltaSeconds < 4.15 + JESSE_BOX_EMERGENCE_SECONDS) {
            this.jackBoxRig.poseRelease(t - 4.15, this.jackCrankReleaseAngle);
        }
        if (t > 7.4 && !this.chaseStarted) {
            this.chaseStarted = true;
            this.phase = "chase";
            this.objective.set("escape-jesse", "CORRA ATÉ O ELEVADOR DE SERVIÇO.");
            this.ui.toast("ESPAÇO perto de barreiras: saltar ou deslizar", 4300);
            this.jesse.startChase(this.chaseRoute, 0);
            this.callbacks.onCheckpoint("jesse-chase-0");
        }
    }
    updateChaseEnvironment(deltaSeconds) {
        if (this.phase !== "chase")
            return;
        const playerPosition = this.player.collider.position;
        const shelf = this.chaseFallingShelf;
        if (playerPosition.z > 630 && shelf?.metadata?.chaseFalling && !shelf.metadata.triggered) {
            shelf.metadata.triggered = true;
            shelf.rotation.z = -1.25;
            shelf.position.x -= 2.8;
            shelf.checkCollisions = false;
            this.audio.impact(1.1);
            this.emitNoise("impact", 1.25, "metal", shelf.position);
        }
        if (this.settings.simplifiedChase && !this.traversalMotion) {
            const obstacle = this.findNearbyTraversal(2.2);
            if (obstacle)
                this.beginTraversal(obstacle);
        }
        if (this.chaseElevatorClosing) {
            this.chaseElevatorTimer += deltaSeconds;
            for (const door of this.serviceElevatorDoors) {
                const side = Number(door.metadata?.side ?? 1);
                door.position.x += ((side * 1.3) - door.position.x) * Math.min(1, deltaSeconds * 2.8);
                door.checkCollisions = Math.abs(door.position.x - side * 1.3) < 0.45;
            }
            if (this.chaseElevatorTimer > 2.1 && this.chaseElevatorTimer - deltaSeconds <= 2.1) {
                this.audio.impact(1.2);
                this.ui.showSoundCaption("dedos compridos batem do outro lado da porta");
            }
            if (this.chaseElevatorTimer > 3.3)
                this.completeChase();
        }
    }
    updateTraversal(deltaSeconds) {
        if (!this.traversalMotion)
            return;
        const motion = this.traversalMotion;
        motion.elapsed += deltaSeconds;
        const t = Math.min(1, motion.elapsed / motion.duration);
        const smooth = t * t * (3 - 2 * t);
        const position = Vector3.Lerp(motion.start, motion.end, smooth);
        if (motion.type === "vault")
            position.y += Math.sin(t * Math.PI) * 1.35;
        else
            position.y = 0.12 - Math.sin(t * Math.PI) * 0.05;
        this.player.collider.position.copyFrom(position);
        this.player.camera.position.copyFrom(position.add(new Vector3(0, motion.type === "slide" ? 1.05 : 1.62, 0)));
        if (t >= 1) {
            this.player.setEnabled(true);
            this.traversalMotion = null;
            if (motion.obstacle.checkpoint === this.chaseCheckpoint) {
              // Jesse can trigger a route marker before a nearby obstacle is crossed.
              this.callbacks.onCheckpoint(`jesse-chase-${this.chaseCheckpoint}`);
            } else {
              this.setChaseCheckpoint(motion.obstacle.checkpoint);
            }
            this.emitNoise("impact", motion.type === "vault" ? 0.55 : 0.34, "metal", motion.end);
        }
    }
    updateThrownCans(deltaSeconds) {
        for (const can of this.thrownCans) {
            if (!can.active)
                continue;
            can.life -= deltaSeconds;
            can.velocity.y -= 13 * deltaSeconds;
            const next = can.mesh.position.add(can.velocity.scale(deltaSeconds));
            const floorY = 0.22;
            if (next.y <= floorY) {
                next.y = floorY;
                can.velocity.y = Math.abs(can.velocity.y) * 0.32;
                can.velocity.x *= 0.58;
                can.velocity.z *= 0.58;
                this.audio.metalLure(next, 0.85);
                this.emitNoise("distraction", 1.05, "metal", next, 1.8);
            }
            can.mesh.position.copyFrom(next);
            can.mesh.rotation.x += deltaSeconds * 6;
            can.mesh.rotation.z += deltaSeconds * 4;
            if (can.life <= 0) {
                can.active = false;
                can.mesh.setEnabled(false);
            }
        }
    }
    updateGasRoom(deltaSeconds) {
        if (!this.active || this.generatorStates[2])
            return;
        const inRoom = this.playerInGasRoom();
        const ventCount = this.gasVents.filter(Boolean).length;
        const target = Math.max(0.08, 0.9 - ventCount * 0.27);
        this.gasConcentration += (target - this.gasConcentration) * Math.min(1, deltaSeconds * 0.42);
        if (!inRoom) {
            this.gasBreath = Math.min(8, this.gasBreath + deltaSeconds * 2.4);
            return;
        }
        this.gasNoiseTimer -= deltaSeconds;
        if (this.gasNoiseTimer <= 0) {
            this.gasNoiseTimer = 4.2 + (1 - this.gasConcentration) * 2.4;
            const leakPosition = this.checkpoints.generator3.add(new Vector3(0, 1.8, -4));
            this.audio.gasHiss(leakPosition, 0.24 + this.gasConcentration * 0.25);
            this.emitNoise("gas", 0.2 + this.gasConcentration * 0.18, "gas", leakPosition, 2.2);
        }
        if (!this.gasEntered) {
            this.gasEntered = true;
            this.ui.showSoundCaption("gás espesso escapa das tubulações");
            this.objective.set("ventilate-gas-room", "VENTILE A SALA, DERROTE O EXPERIMENTO E REPARE O GERADOR 3.");
            if (!this.minibossDefeated) {
                this.miniboss.root.setEnabled(true);
                this.miniboss.collider.checkCollisions = true;
                this.miniboss.state = "stalking";
            }
        }
        if (this.fire.torchLit && this.gasConcentration > 0.24) {
            this.fire.torchLit = false;
            this.audio.fireBurst();
            this.ui.flashDamage(0.85);
            this.player.damage(30);
            this.emitNoise("failure", 1.4, "gas", this.player.collider.position, 3.5);
            this.gasConcentration = Math.max(0.15, this.gasConcentration - 0.22);
            this.ui.toast("A tocha incendiou uma bolsa de gás. A chama se apagou.");
        }
        if (this.gasConcentration > 0.38) {
            this.gasBreath -= deltaSeconds * (0.45 + this.gasConcentration);
            if (this.gasBreath <= 0) {
                this.gasBreath = 2.2;
                this.damagePlayer(8, "O gás força você a recuar para respirar.");
            }
        }
        else {
            this.gasBreath = Math.min(8, this.gasBreath + deltaSeconds * 1.2);
        }
    }
    updateMiniboss(deltaSeconds) {
        const enemy = this.miniboss;
        if (!enemy || enemy.state === "dormant" || !enemy.root.isEnabled()) return;
        enemy.motionClock += deltaSeconds;
        if (enemy.state === "dead") {
            if (enemy.deathElapsed === null) return;
            enemy.deathElapsed += deltaSeconds;
            const death = Math.min(1, enemy.deathElapsed / 0.72);
            poseMaintenanceExperimentRig(enemy.rig, enemy.motionClock, { death });
            enemy.root.rotation.z = easeRig(death) * 0.72;
            if (enemy.deathElapsed >= 1.14) enemy.root.setEnabled(false);
            return;
        }

        const windupSeconds = this.settings.extendedPuzzleWindows ? 1.2 : 0.88;
        const recoverySeconds = 1.3;
        enemy.stateElapsed += deltaSeconds;
        enemy.attackCooldown = Math.max(0, enemy.attackCooldown - deltaSeconds);
        const target = this.player.collider.position;
        const position = enemy.collider.position;
        const dx = target.x - position.x;
        const dz = target.z - position.z;
        const distanceSquared = dx * dx + dz * dz;
        const inReachHeight = Math.abs(target.y + 0.9 - position.y) <= 1.4;
        const torchThreat = this.fire.getTorchThreatPosition();

        if (Vector3.DistanceSquared(enemy.home, target) > 17 ** 2 || Vector3.DistanceSquared(enemy.home, position) > 11 ** 2) {
            if (enemy.state !== "returning") {
                enemy.root.rotation.z = 0;
                enemy.state = "returning";
                enemy.stateElapsed = 0;
            }
            const toHome = enemy.home.subtract(position);
            toHome.y = 0;
            const distance = toHome.length();
            if (distance > 0.35) {
                enemy.collider.moveWithCollisions(toHome.scale(Math.min(distance, 2.4 * deltaSeconds) / distance));
                enemy.root.rotation.y = Math.atan2(toHome.x, toHome.z);
            }
            this.poseMiniboss(0, 0, distance > 0.35 ? 0.65 : 0);
            return;
        }
        if (enemy.state === "returning") {
            enemy.state = "stalking";
            enemy.attackCooldown = 0.75;
        }

        if (enemy.state === "staggered") {
            enemy.stagger -= deltaSeconds;
            this.poseMiniboss(0, 0, 0, Math.min(1, enemy.stagger * 2));
            if (enemy.stagger <= 0) {
                enemy.root.rotation.z = 0;
                enemy.state = "stalking";
                enemy.stateElapsed = 0;
            }
            return;
        }
        if (torchThreat && this.fire.isTorchThreatNear(position, 6.2)) {
            const away = position.subtract(torchThreat);
            away.y = 0;
            if (away.lengthSquared() > 0.001) {
                away.normalize();
                enemy.collider.moveWithCollisions(away.scale(deltaSeconds * 4.2));
                enemy.root.rotation.y = Math.atan2(away.x, away.z);
            }
            if (enemy.state !== "stalking") enemy.stateElapsed = 0;
            enemy.state = "stalking";
            enemy.attackCooldown = Math.max(enemy.attackCooldown, 0.65);
            this.poseMiniboss(0, 0, 0.2);
            return;
        }

        this.minibossTelegraph?.update(deltaSeconds);
        if (enemy.state === "windup") {
            const charge = Math.min(1, enemy.stateElapsed / windupSeconds);
            this.poseMiniboss(charge, 0, 0);
            if (enemy.stateElapsed < windupSeconds) return;
            // Facing remains committed throughout the tell; a sidestep or cover beats the sweep.
            const facing = enemy.root.rotation.y;
            const forwardDistance = dx * Math.sin(facing) + dz * Math.cos(facing);
            const insideArc = distanceSquared <= 0.04 || forwardDistance >= Math.sqrt(distanceSquared) * 0.62;
            enemy.state = "recovering";
            enemy.stateElapsed = 0;
            this.poseMiniboss(0, 1, 0);
            this.audio.clubImpact(position, "metal", false);
            this.emitNoise("attack", 0.8, "metal", position);
            if (inReachHeight && distanceSquared <= 2.35 ** 2 && insideArc && !this.isMinibossSwingBlocked(target)) {
                this.damagePlayer(14, "O experimento de manutenção golpeia você.");
            }
            return;
        }
        if (enemy.state === "recovering") {
            if (enemy.stateElapsed < recoverySeconds) {
                this.poseMiniboss(0, 1 - enemy.stateElapsed / recoverySeconds, 0);
                return;
            }
            enemy.state = "stalking";
            enemy.stateElapsed = 0;
        }

        if (inReachHeight && distanceSquared <= 2.1 ** 2 && enemy.attackCooldown <= 0) {
            if (this.isMinibossSwingBlocked(target)) {
                enemy.attackCooldown = 0.32;
            } else {
                if (distanceSquared > 0.04) enemy.root.rotation.y = Math.atan2(dx, dz);
                enemy.state = "windup";
                enemy.stateElapsed = 0;
                this.minibossTelegraph ??= new AttackTelegraph(this.scene, { arc: 1 });
                this.minibossTelegraph.arc({ x: position.x, z: position.z, heading: enemy.root.rotation.y, radius: 2.35, seconds: windupSeconds, floor: target.y });
                this.poseMiniboss(0, 0, 0);
                this.audio.springRelease(position);
                this.ui.showSoundCaption("as molas do traje rangem antes do golpe", Math.ceil(windupSeconds * 1000));
                return;
            }
        }
        if (distanceSquared > 2.1 ** 2) {
            const distance = Math.sqrt(distanceSquared);
            const speed = this.gasConcentration > 0.5 ? 2.6 : 3.35;
            enemy.walker ??= new PathWalker();
            const next = enemy.walker.next(navigationFor(this.scene, this.player), position, target, deltaSeconds, { radius: 0.6, floor: target.y, limit: 1500 }) ?? target;
            const stepX = next.x - position.x, stepZ = next.z - position.z, stepLength = Math.hypot(stepX, stepZ) || 1;
            enemy.collider.moveWithCollisions(new Vector3(stepX / stepLength * speed * deltaSeconds, 0, stepZ / stepLength * speed * deltaSeconds));
            const turn = Math.atan2(stepX, stepZ) - enemy.root.rotation.y;
            enemy.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-deltaSeconds * 8));
            this.poseMiniboss(0, 0, 1);
        } else {
            this.poseMiniboss(0, 0, 0);
        }
    }

    poseMiniboss(windup, recovery, stride, stagger = 0) {
        const enemy = this.miniboss;
        poseMaintenanceExperimentRig(enemy.rig, enemy.motionClock, { windup, recovery, stride, stagger });
    }

    isMinibossSwingBlocked(target) {
        const position = this.miniboss.collider.position;
        const direction = new Vector3(target.x - position.x, target.y + 0.9 - position.y, target.z - position.z);
        const distance = direction.length();
        if (distance < 0.08) return false;
        const pick = this.scene.pickWithRay(new Ray(position, direction.scale(1 / distance), distance), (mesh) =>
            mesh.checkCollisions && mesh.isEnabled() && mesh !== this.player.collider && mesh !== this.miniboss.collider
        );
        return Boolean(pick?.hit && pick.distance < distance - 0.05);
    }
    updateMayaSequence(deltaSeconds) {
        if (this.mayaSequence < 0)
            return;
        this.mayaSequence += deltaSeconds;
        const t = this.mayaSequence;
        if (t > 0.4 && t - deltaSeconds <= 0.4) {
            this.ui.showSubtitle("Maya", "Você está vivo... Eu achei que ele tinha pegado você.", 4600);
            this.audio.playVoiceLikeLine(2.8);
        }
        if (t > 3.2 && t - deltaSeconds <= 3.2) {
            this.ui.showSubtitle("Protagonista", "Daniel não conseguiu sair.", 3100);
        }
        if (t > 5.1 && t - deltaSeconds <= 5.1) {
            this.ui.showSubtitle("Maya", "Eu sei. A jaqueta azul dele estava coberta de óleo.", 4800);
            this.ui.toast("Daniel estava usando uma jaqueta marrom.", 3600);
        }
        if (t > 7.8 && t - deltaSeconds <= 7.8 && !this.generatorStates[4]) {
            this.mimic.setPosition(this.generator5MayaLever.position.add(new Vector3(0, -0.1, 1.2)), Math.PI);
            this.ui.showSubtitle("Maya", "Eu seguro a alavanca direita. Você sempre usa a esquerda, lembra?", 5200);
            this.generator5MayaLever.rotation.x = -0.6;
            this.objective.set("synchronize-generator5", "SEGURE A ALAVANCA ESQUERDA ENQUANTO MAYA MANTÉM A OUTRA.");
        }
        if (t > 9.35 && t - deltaSeconds <= 9.35) {
            this.mimic.setReflectionAnomaly("blank", 2.6);
            this.ui.showSoundCaption("no espelho rachado, os olhos de Maya desaparecem antes que ela pisque");
            this.ui.toast("Ela costumava saber que você usa a mão direita.", 3200);
        }
        if (this.generatorStates[4] && t > 11 && this.mayaEncounterState === "assisting") {
            this.mayaEncounterState = "revealed";
            this.phase = "maya";
            this.player.setEnabled(false);
            const fearEntrance = this.checkpoints.generator5.add(new Vector3(0, 0, -11));
            const fearExit = fearEntrance.add(new Vector3(-8, 0, -9));
            this.jesse.showFearRetreat(fearEntrance, fearExit);
            this.audio.stopJesseMelody();
            this.ui.showSoundCaption("a melodia para no meio de uma nota; Jesse recua, dobrando os membros para fugir");
            this.ui.showSubtitle("Maya", "Eles chamavam esta ala de retenção antes de você nascer.", 5200);
        }
        if (this.mayaEncounterState === "revealed" && t > 14.5 && !this.mimic.revealing && !this.mimicAttackTriggered) {
            this.ui.showSubtitle("Maya", "Eu fui todos eles.", 5200);
            this.mimic.startReveal(() => {
                this.mimicAttackTriggered = true;
                this.audio.impact(1.4);
                this.ui.flashDamage(1);
                this.memorySequence = 0;
            });
        }
    }
    updateMemorySequence(deltaSeconds) {
        if (this.memorySequence < 0)
            return;
        this.memorySequence += deltaSeconds;
        const t = this.memorySequence;
        if (t > 0.25 && t - deltaSeconds <= 0.25) {
            this.audio.memoryFragments();
            this.audio.startJesseMelody("reversed", this.checkpoints.jackChamber);
        }
        if (t > 4.4 && t - deltaSeconds <= 4.4)
            this.audio.stopJesseMelody();
        if (t > 0.8 && t - deltaSeconds <= 0.8)
            this.ui.showSubtitle("Voz fragmentada", "Maya... Daniel... Jesse... nós lembramos por você.", 4300);
        if (t > 1.1 && t < 4.8 && Math.floor(t * 5) !== Math.floor((t - deltaSeconds) * 5)) {
            this.ui.flashLightning();
            const flashes = [this.checkpoints.jackChamber, this.checkpoints.generator3, this.checkpoints.mayaChamber, this.checkpoints.danielRoom];
            const target = flashes[Math.floor(t * 3) % flashes.length];
            this.player.camera.setTarget(target.add(new Vector3(0, 2, 0)));
        }
        if (t > 5.2 && !this.chapterExitTriggered) {
            this.chapterExitTriggered = true;
            this.chapterComplete = true;
            this.mayaEncounterState = "complete";
            this.phase = "complete";
            this.callbacks.onCheckpoint("chapter4-transition");
            this.callbacks.onChapterComplete();
        }
    }
    checkAreaTriggers() {
        const position = this.player.collider.position;
        if (this.phase === "arrival" && Vector3.Distance(position, this.checkpoints.jackChamber) < 12) {
            this.phase = "jack";
            this.jackSequence = 0;
            this.objective.set("watch-jack-box", "ENCONTRE A ORIGEM DA MELODIA.");
            this.callbacks.onCheckpoint("jackChamber");
        }
        if (this.phase === "daniel" && Vector3.Distance(position, this.checkpoints.danielRoom) < 7 && this.danielItemsCollected === 0) {
            this.objective.set("inspect-daniel-room", "EXAMINE DANIEL E RECOLHA O EQUIPAMENTO PRÓXIMO.");
        }
        if (this.phase === "generators") {
            let closest = 9 * 9;
            for (let index = 1; index <= 5; index++) {
                const distance = Vector3.DistanceSquared(position, this.checkpoints[`generator${index}`]);
                if (distance < closest) {
                    closest = distance;
                    this.lastSafeCheckpoint = `generator-${index}`;
                }
            }
        }
    }
    tryGenerator1() {
        if (!this.accessCardObtained && !this.inventory.has("generatorAccessCard")) {
            this.ui.toast("O sistema permanece bloqueado sem o cartão técnico.");
            return;
        }
        const routeCorrect = this.cableRoute.join(",") === "2,0,1";
        const breakersCorrect = this.breakerStates.join(",") === "true,true,false";
        if (!routeCorrect || !breakersCorrect) {
            this.generator1Attempts += 1;
            this.audio.electricalSnap(this.checkpoints.generator1, 1.2);
            this.emitNoise("failure", 0.85 + this.generator1Attempts * 0.08, "electrical", this.checkpoints.generator1, 2.5);
            this.ui.toast(routeCorrect ? "A rota está correta, mas a proteção de voltagem não." : "A voltagem retorna pelo terminal errado.");
            return;
        }
        this.completeGenerator(0);
    }
    interactComponentSlot(slot) {
        if (slot.installed) {
            this.inventory.add(CHAPTER3_ITEMS[slot.installed]);
            this.selectedComponent = slot.installed;
            slot.installed = "";
            slot.mesh.material = this.materials.get("metal", 21);
            this.ui.toast("Peça removida e devolvida à bancada.");
            return;
        }
        if (!this.selectedComponent || !this.inventory.has(this.selectedComponent)) {
            this.ui.toast("Selecione uma peça que esteja na bancada.");
            return;
        }
        slot.installed = this.selectedComponent;
        this.inventory.remove(this.selectedComponent);
        slot.mesh.material = this.materials.get("plastic", 20 + this.componentOrder.indexOf(slot.installed));
        this.audio.electricalSnap(slot.mesh.position, 0.3);
        const remaining = this.componentOrder.filter((id) => this.inventory.has(id));
        this.selectedComponent = remaining[0] ?? "";
    }
    tryGenerator2() {
        if (this.componentSlots.some((slot) => !slot.installed)) {
            this.ui.toast("Ainda existem encaixes vazios.");
            return;
        }
        const correct = this.componentSlots.every((slot, index) => slot.installed === this.componentOrder[index]);
        if (!correct) {
            this.audio.electricalSnap(this.checkpoints.generator2, 1);
            this.emitNoise("failure", 0.9, "electrical", this.checkpoints.generator2, 2.5);
            this.ui.toast("A montagem gira fora de fase. Remova as peças incorretas.");
            return;
        }
        this.completeGenerator(1);
    }
    tryGenerator3() {
        if (!this.minibossDefeated) {
            this.ui.toast("O experimento bloqueia o painel de manutenção.");
            return;
        }
        if (!this.gasVents.every(Boolean) || this.gasConcentration > 0.2) {
            this.ui.toast("A concentração de gás ainda está acima do limite seguro.");
            return;
        }
        if (!this.inventory.has("gasSeal")) {
            this.ui.toast("A linha rompida precisa de uma nova vedação.");
            return;
        }
        this.inventory.remove("gasSeal");
        this.gasGeneratorRepaired = true;
        this.completeGenerator(2);
    }
    pressMelodyNote(index, position) {
        this.audio.playMusicNote(index, position);
        this.flashBell(index);
        this.melodyInput.push(index);
        if (this.melodyInput.length > this.correctMelody.length)
            this.melodyInput.shift();
        this.emitNoise("machine", 0.18, "metal", position);
        this.ui.toast(`Sequência: ${this.melodyInput.map((note) => note + 1).join(" · ")}`, 1600);
    }
    playMelodyClue() {
        const clue = [...this.correctMelody].reverse();
        // O sino que toca também acende: dá para resolver sem depender do ouvido.
        clue.forEach((note, index) => window.setTimeout(() => {
            this.audio.playMusicNote(note, this.melodyPlayback.position, true);
            this.flashBell(note);
        }, index * 520));
        this.emitNoise("machine", 0.36, "metal", this.melodyPlayback.position, 3.2);
        this.ui.showSoundCaption("o cilindro toca fragmentos invertidos da melodia");
    }
    flashBell(index) {
        const rig = this.melodyBells?.[index];
        if (!rig) return;
        rig.bell.material = this.materials.emissive("melody-bell-lit", new Color3(1, 0.68, 0.26), 0.9);
        window.clearTimeout(rig.timer);
        rig.timer = window.setTimeout(() => { rig.bell.material = rig.resting; }, 380);
    }
    tryGenerator4() {
        const correct = this.melodyInput.length === this.correctMelody.length
            && this.melodyInput.every((note, index) => note === this.correctMelody[index]);
        if (!correct) {
            this.melodyInput.length = 0;
            this.audio.startJesseMelody("detuned", this.checkpoints.generator4);
            this.emitNoise("failure", 1.18, "metal", this.checkpoints.generator4, 4);
            this.ui.toast("O cilindro trava e reproduz a sequência errada pelo sistema de som.");
            if (!this.settings.extendedPuzzleWindows)
                this.jesse.forceSearch(this.checkpoints.generator4);
            return;
        }
        this.melodySolved = true;
        this.completeGenerator(3);
    }
    completeGenerator(index) {
        if (this.generatorStates[index])
            return;
        this.generatorStates[index] = true;
        const rig = this.generators[index];
        if (rig) {
            rig.running = true;
            rig.light.diffuse = new Color3(0.22, 0.9, 0.35);
            rig.light.intensity = 1.4;
            rig.console.material = this.materials.emissive(`generator-${index + 1}-complete-material`, new Color3(0.18, 0.78, 0.28), 0.9);
            this.audio.generatorStart(rig.root.position);
            this.emitNoise("machine", 1.05, "metal", rig.root.position, 4.5);
        }
        const count = this.generatorStates.filter(Boolean).length;
        this.ui.toast(`GERADOR ${index + 1} ATIVO · ${count}/5`, 4200);
        this.objective.set("activate-five-generators", this.generatorObjectiveText());
        this.lastSafeCheckpoint = `generator-${index + 1}`;
        this.callbacks.onCheckpoint(this.lastSafeCheckpoint);
        if (count === 4 && !this.generatorStates[4]) {
            this.objective.set("reach-generator5", "ALCANCE O GERADOR FINAL. ELE EXIGE DUAS PESSOAS.");
            this.audio.startJesseMelody("distant", this.checkpoints.generator5);
        }
    }
    startMayaAssistance() {
        this.mayaEncounterState = "assisting";
        this.phase = "maya";
        this.mayaSequence = 0;
        this.mimic.setPosition(this.checkpoints.mayaChamber.add(new Vector3(0, 0, 1.5)), Math.PI);
        this.mimic.setVisible(true);
        this.mimic.setIdentity("maya", true);
        this.mimic.setMayaInjuredPose();
        this.jesse.stop();
        this.audio.stopJesseMelody();
        this.player.setEnabled(true);
        this.objective.set("talk-to-maya", "APROXIME-SE DE MAYA E ATIVE O GERADOR FINAL.");
        this.callbacks.onCheckpoint("maya-reveal");
    }
    activateGenerator5() {
        if (this.generatorStates[4])
            return;
        this.generator5PlayerLever.rotation.x = -0.6;
        this.generatorStates[4] = true;
        this.completeGeneratorVisualOnly(4);
        this.emitNoise("machine", 1.35, "metal", this.checkpoints.generator5, 5);
        this.ui.showSoundCaption("os cinco geradores entram em sincronia");
        this.objective.set("watch-maya", "OBSERVE MAYA.");
    }
    completeGeneratorVisualOnly(index) {
        const rig = this.generators[index];
        if (!rig)
            return;
        rig.running = true;
        rig.light.diffuse = new Color3(0.22, 0.9, 0.35);
        rig.light.intensity = 1.5;
        rig.console.material = this.materials.emissive(`generator-${index + 1}-complete-material`, new Color3(0.18, 0.78, 0.28), 0.9);
        this.audio.generatorStart(rig.root.position);
        this.callbacks.onCheckpoint("generator-5");
    }
    completeChase() {
        if (this.chaseComplete)
            return;
        this.chaseComplete = true;
        this.phase = "daniel";
        this.chaseElevatorClosing = false;
        this.jesse.stop();
        this.audio.stopJesseChase();
        this.audio.stopJesseMelody();
        this.player.teleport(this.checkpoints.danielRoom.clone(), 0);
        this.player.setEnabled(true);
        this.objective.set("inspect-daniel-room", "EXAMINE DANIEL E RECOLHA O EQUIPAMENTO PRÓXIMO.");
        this.ui.showSoundCaption("o elevador sobe um único nível e para bruscamente");
        this.callbacks.onCheckpoint("daniel");
        this.lastSafeCheckpoint = "daniel";
    }
    updateDanielObjective() {
        const required = [this.clubOwned, this.replacementTorchOwned, this.danielRecording];
        const count = required.filter(Boolean).length;
        if (count < 3) {
            this.objective.set("collect-daniel-items", `RECOLHA O EQUIPAMENTO DE DANIEL. ${count}/3`);
            return;
        }
        this.phase = "generators";
        this.objective.set("activate-five-generators", this.generatorObjectiveText());
        this.jesse.beginExploration();
        this.ui.toast("O medidor discreto indica quanto ruído o setor acumulou.", 5200);
        this.callbacks.onCheckpoint("daniel");
    }
    generatorObjectiveText() {
        return `ATIVE OS CINCO GERADORES. ${this.generatorStates.filter(Boolean).length}/5`;
    }
    onNoiseThreshold() {
        if (!this.active || this.phase !== "generators" || this.hiddenSpot || this.debugForceJesse)
            return;
        this.lightReaction = 2.6;
        this.audio.startJesseMelody("danger", this.player.collider.position.subtract(this.player.forward().scale(14)));
        this.ui.showSoundCaption("lâmpadas vibram no ritmo da melodia de Jesse");
        const strongest = this.noise.strongest(this.player.collider.position, 60);
        this.jesse.forceSearch(strongest?.position ?? this.player.collider.position.clone());
    }
    updateDangerLights(deltaSeconds, danger) {
        this.lightReaction = Math.max(0, this.lightReaction - deltaSeconds);
        const reactive = this.lightReaction > 0 || danger > 72;
        this.lights.forEach((light, index) => {
            if (reactive)
                light.intensity = 0.2 + Math.abs(Math.sin(performance.now() * 0.012 + index)) * 0.65;
            else
                light.intensity += (0.55 - light.intensity) * Math.min(1, deltaSeconds * 3);
        });
    }
    handleJesseCaught(reason) {
        this.ui.flashDamage(1);
        this.audio.impact(1.25);
        this.player.damage(reason === "chase" ? 100 : 42);
        if (reason === "chase") {
            this.traversalMotion = null;
            const checkpointPosition = this.chaseRoute[this.chaseCheckpoint] ?? this.checkpoints.chase1;
            for (const obstacle of this.traversalObstacles) {
              const beforeExit = obstacle.type === "vault" ? checkpointPosition.z < obstacle.end.z : checkpointPosition.x < obstacle.end.x && checkpointPosition.z <= obstacle.end.z;
              if (!beforeExit) continue;
              obstacle.completed = false;
              if (obstacle.type === "slide") obstacle.mesh.position.y = 3.1;
            }
            this.player.health = Math.max(35, this.player.health);
            this.player.teleport(checkpointPosition.clone(), 0);
            this.player.setEnabled(true);
            const jessePosition = this.getChaseSpawnBehind(checkpointPosition, 11);
            this.jesse.resetChase(jessePosition, this.chaseCheckpoint);
            this.ui.toast("A perseguição reiniciou no último ponto seguro.");
            this.callbacks.onPlayerDamaged();
        }
        else {
            this.player.health = Math.max(28, this.player.health);
            this.player.teleport(this.destinationForCheckpoint(this.lastSafeCheckpoint), Math.PI);
            this.player.setEnabled(true);
            this.hiddenSpot = null;
            this.hidingSpots.forEach((spot) => spot.occupied = false);
            this.jesse.setPlayerHidden(false, null);
            this.jesse.beginExploration();
            this.noise.clearDanger(100);
            this.ui.toast("Você desperta no último setor estabilizado.");
            this.callbacks.onPlayerDamaged();
        }
    }
    damagePlayer(amount, message) {
        this.player.damage(amount);
        this.ui.flashDamage(Math.min(1, amount / 22));
        this.ui.toast(message);
        if (this.player.health <= 0) {
            this.player.health = 42;
            this.player.teleport(this.destinationForCheckpoint(this.lastSafeCheckpoint), Math.PI);
            this.noise.clearDanger(80);
            this.callbacks.onPlayerDamaged();
        }
    }
    beginTraversal(obstacle) {
        obstacle.completed = true;
        this.player.setEnabled(false);
        this.traversalMotion = {
            obstacle,
            type: obstacle.type,
            elapsed: 0,
            duration: this.settings.simplifiedChase ? 0.42 : obstacle.type === "vault" ? 0.68 : 0.78,
            start: this.player.collider.position.clone(),
            end: obstacle.end.clone()
        };
        if (obstacle.type === "slide")
            obstacle.mesh.position.y += 0.7;
    }
    setChaseCheckpoint(index) {
        if (this.traversalMotion) return;
        const safe = Math.max(this.chaseCheckpoint, Math.min(4, index));
        if (safe === this.chaseCheckpoint)
            return;
        this.chaseCheckpoint = safe;
        this.callbacks.onCheckpoint(`jesse-chase-${safe}`);
    }
    clearHidingSpot() {
        if (!this.hiddenSpot) return;
        this.hiddenSpot.occupied = false;
        this.hiddenSpot = null;
        this.jesse.setPlayerHidden(false, null);
        this.player.setEnabled(true);
        this.ui.setInteractionPrompt(null);
    }
    toggleHidingSpot(spot) {
        if (this.hiddenSpot && this.hiddenSpot !== spot)
            return;
        if (!spot.occupied) {
            spot.occupied = true;
            this.hiddenSpot = spot;
            this.player.teleport(spot.inside, spot.facing);
            this.player.setEnabled(false);
            this.fire.torchLit = false;
            this.jesse.setPlayerHidden(true, spot.outside);
            this.ui.showSoundCaption("você prende a respiração dentro do armário");
            this.noise.clearDanger(14);
        }
        else {
            spot.occupied = false;
            this.hiddenSpot = null;
            this.player.teleport(spot.outside, this.player.camera.rotation.y);
            this.player.setEnabled(true);
            this.jesse.setPlayerHidden(false, null);
            this.ui.setInteractionPrompt(null);
            this.emitNoise("door", 0.24, "metal", spot.door.position);
        }
    }
    emitNoise(category, intensity, material, position, duration) {
        this.noise.emit({ category, intensity, material, position, duration });
    }
    isPathObstructed(from, to) {
        const direction = to.subtract(from);
        const distance = direction.length();
        if (distance < 0.1)
            return false;
        direction.normalize();
        const pick = this.scene.pickWithRay(new Ray(from.add(new Vector3(0, 1.2, 0)), direction, distance), (mesh) => mesh.checkCollisions && mesh.isEnabled() && mesh !== this.player.collider && !mesh.name.startsWith("jesse"));
        return Boolean(pick?.hit && pick.distance < distance - 0.4);
    }
    playerInGasRoom() {
        return Vector3.Distance(this.player.collider.position, this.checkpoints.generator3) < 15;
    }
    createDoor(name, position, slide, lockable) {
        const mesh = MeshBuilder.CreateBox(name, { width: 5, height: 4, depth: 0.32 }, this.scene);
        mesh.parent = this.root;
        mesh.position.copyFrom(position);
        const sideWallDoor = Math.abs(slide.z) > Math.abs(slide.x) && Math.abs(slide.z) > Math.abs(slide.y);
        mesh.rotation.y = sideWallDoor ? Math.PI / 2 : 0;
        mesh.material = this.materials.get("metal", 19);
        mesh.checkCollisions = true;
        // Slide the leaf into the wall instead of lifting it through the lintel.
        // The movement is derived from the wall orientation, never from the old
        // authored offset, so every door opens in the plane of its own bulkhead.
        const bulkheadSpan = name.startsWith("maintenance-door") ? 8 : 7;
        const blocker = this.createDoorFrame(name, position, 5, 4, mesh.rotation.y, bulkheadSpan, 5.5);
        const travel = 5.65;
        const openOffset = Math.abs(mesh.rotation.y) > 0.1 ? new Vector3(0, 0, -travel) : new Vector3(travel, 0, 0);
        const rig = { mesh, blocker, open: false, basePosition: position.clone(), slide: openOffset, lockable };
        this.doors.push(rig);
        return rig;
    }
    createDoorFrame(name, position, width, height, rotationY, openingSpan = width, wallHeight = 5.5) {
        const frame = new TransformNode(`${name}-frame-root`, this.scene);
        frame.parent = this.root;
        frame.position.copyFrom(position);
        frame.rotation.y = rotationY;
        const material = this.materials.get("metal", 20 + this.doors.length);
        const make = (suffix, size, local, collisions = true) => {
            const part = MeshBuilder.CreateBox(`${name}-frame-${suffix}`, size, this.scene);
            part.parent = frame;
            part.position.copyFrom(local);
            part.material = material;
            part.checkCollisions = collisions;
            part.isPickable = false;
            part.metadata = { doorFrame: true, interactionPassthrough: true };
        };
        const jamb = 0.3;
        make("left", { width: jamb, height: height + 0.45, depth: 0.62 }, new Vector3(-width / 2 - jamb / 2, 0, 0));
        make("right", { width: jamb, height: height + 0.45, depth: 0.62 }, new Vector3(width / 2 + jamb / 2, 0, 0));
        make("lintel", { width: width + jamb * 2, height: 0.3, depth: 0.62 }, new Vector3(0, height / 2 + 0.15, 0));
        make("threshold", { width: width + jamb * 2, height: 0.08, depth: 0.62 }, new Vector3(0, -height / 2 + 0.04, 0), false);
        const wingWidth = Math.max(0, (openingSpan - width - jamb * 2) / 2);
        const wallCenterY = wallHeight / 2 - position.y;
        if (wingWidth > 0.03) {
            make("bulkhead-left", { width: wingWidth, height: wallHeight, depth: 0.62 }, new Vector3(-width / 2 - jamb - wingWidth / 2, wallCenterY, 0));
            make("bulkhead-right", { width: wingWidth, height: wallHeight, depth: 0.62 }, new Vector3(width / 2 + jamb + wingWidth / 2, wallCenterY, 0));
        }
        const upperHeight = Math.max(0, wallHeight - (position.y + height / 2));
        if (upperHeight > 0.08)
            make("bulkhead-upper", { width: Math.max(openingSpan, width + jamb * 2), height: upperHeight, depth: 0.62 }, new Vector3(0, height / 2 + upperHeight / 2, 0));
        const blocker = MeshBuilder.CreateBox(`${name}-doorway-blocker`, { width: Math.max(openingSpan, width + 0.72), height: wallHeight, depth: 1.15 }, this.scene);
        blocker.position.y = wallCenterY;
        blocker.parent = frame;
        blocker.visibility = 0;
        blocker.isPickable = false;
        blocker.checkCollisions = true;
        blocker.metadata = { doorwayBlocker: true, interactionPassthrough: true };
        return blocker;
    }
    toggleDoor(door) {
        door.open = !door.open;
        door.mesh.position.copyFrom(door.open ? door.basePosition.add(door.slide) : door.basePosition);
        door.mesh.checkCollisions = !door.open;
        door.blocker.setEnabled(!door.open);
        door.blocker.checkCollisions = !door.open;
        this.audio.impact(0.45);
        this.emitNoise("door", door.open ? 0.42 : 0.68, "metal", door.mesh.position);
    }
    createGeneratorRig(index, position) {
        const root = new TransformNode(`generator-${index + 1}-root`, this.scene);
        root.parent = this.root;
        root.position.copyFrom(position);
        const base = MeshBuilder.CreateBox(`generator-${index + 1}-base`, { width: 5, height: 2.8, depth: 2.4 }, this.scene);
        base.parent = root;
        base.position.y = 1.4;
        base.material = this.materials.get("metal", 40 + index);
        base.checkCollisions = true;
        const rotor = MeshBuilder.CreateCylinder(`generator-${index + 1}-rotor`, { height: 4.2, diameter: 1.2, tessellation: 18 }, this.scene);
        rotor.parent = root;
        rotor.position = new Vector3(0, 2.9, 0);
        rotor.rotation.z = Math.PI / 2;
        rotor.material = this.materials.get("metal", 44 + index);
        const console = MeshBuilder.CreateBox(`generator-${index + 1}-console`, { width: 1.8, height: 1.35, depth: 0.65 }, this.scene);
        console.parent = root;
        console.position = new Vector3(0, 1.1, -1.55);
        console.material = this.materials.get("metal", 47 + index);
        const light = new PointLight(`generator-${index + 1}-status-light`, position.add(new Vector3(0, 3.8, -1)), this.scene);
        light.parent = this.root;
        light.diffuse = new Color3(0.85, 0.12, 0.08);
        light.intensity = 0.5;
        light.range = 8;
        const rig = { root, console, light, running: false };
        this.generators[index] = rig;
        return rig;
    }
    createCollectible(name, item, position, prompt, afterCollect, shape) {
        let mesh;
        if (shape === "club") {
            mesh = MeshBuilder.CreateCylinder(name, { height: 1.45, diameterTop: 0.2, diameterBottom: 0.34, tessellation: 12 }, this.scene);
            mesh.rotation.z = Math.PI / 2;
        }
        else if (shape === "torch") {
            mesh = MeshBuilder.CreateCylinder(name, { height: 0.95, diameter: 0.24, tessellation: 12 }, this.scene);
            mesh.rotation.z = Math.PI / 2;
        }
        else if (shape === "recorder") {
            mesh = MeshBuilder.CreateBox(name, { width: 0.62, height: 0.22, depth: 0.42 }, this.scene);
        }
        else if (shape === "card") {
            mesh = MeshBuilder.CreateBox(name, { width: 0.5, height: 0.05, depth: 0.78 }, this.scene);
        }
        else {
            mesh = MeshBuilder.CreateTorus(name, { diameter: 0.72, thickness: 0.15, tessellation: 18 }, this.scene);
        }
        mesh.parent = this.root;
        mesh.position.copyFrom(position);
        mesh.material = shape === "card" ? this.materials.get("plastic", 18) : this.materials.get("metal", 24);
        this.interaction.register(mesh, {
            prompt,
            enabled: () => mesh.isEnabled() && !this.inventory.has(item.id),
            onInteract: () => {
                if (this.inventory.add(item)) {
                    mesh.setEnabled(false);
                    this.audio.pickup();
                    afterCollect();
                }
            }
        });
        return mesh;
    }
    createComponentMesh(id, position, variant) {
        let mesh;
        if (id === "rotor")
            mesh = MeshBuilder.CreateCylinder(`component-${id}`, { height: 0.9, diameter: 0.72, tessellation: 16 }, this.scene);
        else if (id === "insulator")
            mesh = MeshBuilder.CreateCylinder(`component-${id}`, { height: 0.75, diameterTop: 0.35, diameterBottom: 0.62, tessellation: 14 }, this.scene);
        else if (id === "brush")
            mesh = MeshBuilder.CreateBox(`component-${id}`, { width: 0.8, height: 0.45, depth: 0.55 }, this.scene);
        else if (id === "fuse")
            mesh = MeshBuilder.CreateCapsule(`component-${id}`, { height: 0.85, radius: 0.18, tessellation: 10 }, this.scene);
        else if (id === "regulator")
            mesh = MeshBuilder.CreateSphere(`component-${id}`, { diameter: 0.72, segments: 12 }, this.scene);
        else
            mesh = MeshBuilder.CreateTorus(`component-${id}`, { diameter: 0.82, thickness: 0.18, tessellation: 16 }, this.scene);
        mesh.parent = this.root;
        mesh.position.copyFrom(position);
        mesh.material = id === "insulator" ? this.materials.get("plastic", 20) : this.materials.get("metal", 20 + variant);
        mesh.checkCollisions = false;
        return mesh;
    }
    createMiniboss(position) {
        const collider = MeshBuilder.CreateCapsule("gas-miniboss-collider", { height: 3, radius: 0.75, tessellation: 10 }, this.scene);
        collider.parent = this.root;
        collider.position.copyFrom(position);
        collider.isVisible = false;
        collider.isPickable = false;
        collider.checkCollisions = false;
        collider.ellipsoid = new Vector3(0.7, 1.45, 0.7);
        const root = new TransformNode("gas-miniboss-root", this.scene);
        root.parent = collider;
        root.metadata = { gasMiniboss: true };
        const rig = createMaintenanceExperimentRig(this.scene, this.materials, root);
        const shadowAnchor = new TransformNode("experiment-floor-reference", this.scene);
        shadowAnchor.parent = root;
        shadowAnchor.position.y = -1.5;
        addContactShadow(shadowAnchor, 2.9, 2.25, 0);
        poseMaintenanceExperimentRig(rig, 0);
        root.setEnabled(false);
        return { root, collider, rig, home: position.clone(), health: 100, state: "dormant", stateElapsed: 0,
            motionClock: 0, attackCooldown: 0, stagger: 0, deathElapsed: null };
    }
    isMinibossMesh(mesh) {
        let current = mesh;
        while (current) {
            if (current.metadata?.gasMiniboss)
                return true;
            current = current.parent && "uniqueId" in current.parent ? current.parent : null;
        }
        return false;
    }
    damageMiniboss(amount, charged) {
        if (this.miniboss.state === "dead")
            return;
        const exposed = this.miniboss.state === "recovering";
        this.miniboss.health = Math.max(0, this.miniboss.health - Math.round(amount * (exposed ? 1.2 : 1)));
        if (exposed || charged) {
            this.miniboss.state = "staggered";
            this.miniboss.stagger = charged ? 1.25 : 0.52;
            this.miniboss.stateElapsed = 0;
        }
        this.ui.toast(`Experimento de manutenção: ${this.miniboss.health}%`, 1500);
        if (this.miniboss.health <= 0) {
            this.miniboss.state = "dead";
            this.minibossDefeated = true;
            this.miniboss.collider.checkCollisions = false;
            this.miniboss.deathElapsed = 0;
            // Leave the fall visible without letting the corpse intercept other interactions.
            for (const mesh of this.miniboss.rig.hitMeshes) mesh.isPickable = false;
            this.audio.mannequinBreak(this.miniboss.collider.position);
            this.emitNoise("impact", 1.1, "metal", this.miniboss.collider.position, 2.8);
            this.ui.showSoundCaption("o traje de manutenção desaba e libera gás preso");
            this.callbacks.onCheckpoint("generator-3");
        }
    }
    findBreakable(mesh) {
        let current = mesh;
        while (current) {
            const found = this.breakables.find((entry) => entry.mesh === current);
            if (found)
                return found;
            current = current.parent && "uniqueId" in current.parent ? current.parent : null;
        }
        return null;
    }
    breakBreakable(rig) {
        rig.mesh.checkCollisions = false;
        rig.mesh.isPickable = false;
        rig.mesh.rotation.z = 1.4;
        rig.mesh.position.y = 0.3;
        this.emitNoise("impact", 1, "metal", rig.mesh.position);
    }
    createProceduralSign(name, text, position, rotationY, width, height, warning = false) {
        const texture = new DynamicTexture(`${name}-texture`, { width: 768, height: 256 }, this.scene, false);
        const context = texture.getContext();
        context.fillStyle = warning ? "#c8b449" : "#d5cfb8";
        context.fillRect(0, 0, 768, 256);
        context.fillStyle = warning ? "#261d10" : "#242629";
        context.font = "bold 42px Arial";
        context.textAlign = "center";
        context.textBaseline = "middle";
        const lines = text.split("\n");
        lines.forEach((line, index) => context.fillText(line, 384, 128 + (index - (lines.length - 1) / 2) * 58));
        context.strokeStyle = "rgba(52,45,38,0.55)";
        context.lineWidth = 7;
        for (let index = 0; index < 15; index += 1) {
            context.beginPath();
            context.moveTo(index * 53, 0);
            context.lineTo(index * 53 + 20, 256);
            context.stroke();
        }
        texture.update();
        const material = new PBRMaterial(`${name}-material`, this.scene);
        material.albedoTexture = texture;
        material.roughness = 0.78;
        const sign = MeshBuilder.CreatePlane(name, { width, height }, this.scene);
        sign.parent = this.root;
        sign.position.copyFrom(position);
        sign.rotation.y = rotationY;
        sign.material = material;
        sign.isPickable = false;
        return sign;
    }
    applyRestoredState() {
        this.generatorStates.forEach((running, index) => {
            if (!running)
                return;
            const rig = this.generators[index];
            if (rig) {
                rig.running = true;
                rig.light.diffuse = new Color3(0.22, 0.9, 0.35);
                rig.light.intensity = 1.4;
                rig.console.material = this.materials.emissive(`generator-${index + 1}-restored-material`, new Color3(0.18, 0.78, 0.28), 0.9);
            }
        });
        for (let index = 0; index < this.cableRoute.length; index += 1) {
            const cable = this.scene.getMeshByName(`generator1-cable-${index}`);
            if (cable)
                cable.rotation.z = this.cableRoute[index] * Math.PI / 3;
            const breaker = this.scene.getMeshByName(`generator1-breaker-${index}`);
            if (breaker)
                breaker.rotation.x = this.breakerStates[index] ? -0.45 : 0.45;
            const valve = this.scene.getMeshByName(`gas-vent-wheel-${index}`);
            if (valve)
                valve.rotation.z = this.gasVents[index] ? Math.PI / 2 : 0;
        }
        this.componentSlots.forEach((slot) => {
            if (slot.installed)
                slot.mesh.material = this.materials.get("plastic", 20 + this.componentOrder.indexOf(slot.installed));
        });
        this.componentMeshes.forEach((mesh, id) => {
            const installed = this.componentSlots.some((slot) => slot.installed === id);
            mesh.setEnabled(!installed && !this.inventory.has(id));
        });
        const cardReader = this.scene.getMeshByName("generator1-card-reader");
        if (cardReader && this.accessCardObtained)
            cardReader.material = this.materials.emissive("generator1-reader-restored", new Color3(0.18, 0.8, 0.32), 0.8);
        const gasSeal = this.scene.getMeshByName("gas-seal-item");
        if (gasSeal)
            gasSeal.setEnabled(!this.inventory.has("gasSeal") && !this.gasGeneratorRepaired);
        if (this.generatorStates[4]) {
            this.generator5PlayerLever.rotation.x = -0.6;
            this.generator5MayaLever.rotation.x = -0.6;
        }
        this.documentMeshes.forEach((mesh, id) => mesh.setEnabled(!this.collectedDocuments.has(id)));
        if (this.chaseComplete) {
            this.chaseStarted = true;
        }
        if (this.minibossDefeated) {
            this.miniboss.state = "dead";
            this.miniboss.root.setEnabled(false);
            this.miniboss.root.rotation.z = 1.35;
            this.miniboss.collider.checkCollisions = false;
        }
        if (this.clubOwned)
            this.scene.getMeshByName("daniel-metal-club")?.setEnabled(false);
        if (this.replacementTorchOwned)
            this.scene.getMeshByName("daniel-replacement-torch")?.setEnabled(false);
        if (this.danielRecording)
            this.scene.getMeshByName("daniel-recorder")?.setEnabled(false);
        if (this.accessCardObtained)
            this.accessCardMesh.setEnabled(false);
        if (this.mayaEncounterState !== "not-started") {
            this.mimic.setVisible(true);
            this.mimic.setIdentity(this.mayaEncounterState === "revealed" || this.mayaEncounterState === "complete" ? "composite" : "maya", true);
        }
    }
}
