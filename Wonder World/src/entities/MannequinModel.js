import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { joinDetails, sculpt, stitch } from "./HorrorMesh.js";
import { LimbRig, stepCycle } from "./LimbPose.js";

export const PORCELAIN = [new Color3(0.62, 0.58, 0.51), new Color3(0.51, 0.44, 0.36), new Color3(0.45, 0.47, 0.44)];
const SHOULDER = [0.30, 1.66, 0], HIP = [0.125, 0.98, 0], ARM = [0.42, 0.44], LEG = [0.45, 0.45];

// Poses de vitrine: alvo da mão esquerda, alvo da mão direita, inclinação e giro da cabeça, torção do tronco.
// As mãos são dadas em metros a partir do chão, com a frente em +z.
const DISPLAY = [
    { left: [-0.42, 0.92, 0.10], right: [0.40, 1.02, 0.16], nod: 0.04, tilt: 0.02, twist: 0.03 },
    { left: [-0.33, 1.06, 0.13], right: [0.52, 1.92, 0.28], nod: -0.07, tilt: 0.12, twist: -0.10 },
    { left: [-0.50, 1.36, 0.50], right: [0.50, 1.36, 0.50], nod: 0.10, tilt: -0.10, twist: 0 },
    { left: [-0.40, 0.90, -0.10], right: [0.13, 1.72, 0.34], nod: -0.11, tilt: 0.18, twist: 0.14 },
    { left: [-0.10, 1.95, 0.25], right: [0.12, 1.96, 0.25], nod: 0.24, tilt: 0.05, twist: 0 },
    { left: [-0.62, 1.58, 0.12], right: [0.36, 1.06, 0.12], nod: -0.03, tilt: -0.19, twist: -0.16 }
];

// Desgaste gravado nos vértices: sujeira nas dobras, craquelê e manchas.
function weather(mesh, seed, face = false) {
    const points = mesh.getVerticesData("position"), colors = mesh.getVerticesData("color") ?? new Float32Array(points.length / 3 * 4).fill(1);
    for (let i = 0, c = 0; i < points.length; i += 3, c += 4) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        const fleck = (0.5 + 0.5 * Math.sin(x * 37.3 + y * 27.1 - z * 16.9 + seed * 5)) ** 3;
        const crazing = Math.max(0, Math.sin(x * 46 + z * 19 + y * 33 + seed) - 0.8) * 0.5;
        const grime = face && z > 0 ? Math.max(0, 1 - Math.abs(y - 0.03) / 0.09) * 0.14 : 0;
        const shade = 1.06 - fleck * 0.15 - crazing * 0.22 - grime;
        colors[c] *= shade;
        colors[c + 1] *= shade * (1 - fleck * 0.06 - grime * 0.3);
        colors[c + 2] *= shade * (1 - fleck * 0.13 - grime * 0.55);
    }
    mesh.setVerticesData("color", colors);
}

export function buildMannequin(name, scene, materials, parent, { variant = 0, seed = variant, tints = PORCELAIN, roughness = 0.6 } = {}) {
    const shell = materials.solid("mannequin-weathered-porcelain", tints[variant % tints.length], roughness, 0.025);
    const steel = materials.solid("mannequin-joint-steel", new Color3(0.20, 0.185, 0.165), 0.42, 0.55);
    const dark = materials.solid("mannequin-fracture", new Color3(0.035, 0.022, 0.02), 0.94);
    const skinMeshes = [], details = [];
    const node = (id, owner, x, y, z) => {
        const part = new TransformNode(`${name}-${id}`, scene);
        part.parent = owner;
        part.position.set(x, y, z);
        return part;
    };
    const place = (mesh, owner, material, list) => {
        mesh.parent = owner;
        mesh.material = material;
        mesh.isPickable = mesh.checkCollisions = false;
        mesh.metadata = { mannequinVisual: true };
        list.push(mesh);
        return mesh;
    };
    const cast = (id, owner, pieces, face = false) => {
        const mesh = pieces.length === 1 ? pieces[0] : joinDetails(`${name}-${id}`, pieces, owner, shell);
        mesh.name = `${name}-${id}`;
        weather(mesh, seed + skinMeshes.length, face);
        return place(mesh, owner, shell, skinMeshes);
    };
    const detail = (id, owner, pieces, material) => place(joinDetails(`${name}-${id}`, pieces, owner, material), owner, material, details);
    const ball = (x, y, z, diameter) => {
        const mesh = MeshBuilder.CreateSphere("ball", { diameter, segments: 7 }, scene);
        mesh.position.set(x, y, z);
        return mesh;
    };
    const loft = (id, rings, sides = 9, options = { steps: 3 }) => sculpt(id, scene, rings, sides, 1, options);

    const body = node("body", parent, 0, 0, 0);
    // ---- tronco em duas peças, com a cintura de aço aparecendo entre elas
    const pelvis = node("pelvis", body, 0, 1.0, 0);
    cast("pelvis", pelvis, [loft("pelvis", [[-0.13, 0, 0], [-0.115, 0.085, 0.085], [-0.05, 0.165, 0.118], [0.05, 0.168, 0.112], [0.115, 0.128, 0.092], [0.125, 0, 0]], 11)]);
    const torso = node("torso", body, 0, 1.18, 0);
    cast("torso", torso, [loft("torso", [
        [-0.02, 0, 0], [-0.005, 0.118, 0.088], [0.09, 0.142, 0.100, 0, 0.004], [0.24, 0.198, 0.132, 0, 0.014], [0.36, 0.226, 0.128, 0, 0.012],
        [0.46, 0.215, 0.105], [0.535, 0.125, 0.082, 0, -0.006], [0.60, 0.062, 0.060, 0, -0.004], [0.612, 0, 0]
    ], 12)]);
    detail("spine", torso, [ball(0, -0.055, 0, 0.17), ball(0, 0.635, 0, 0.098)], steel);
    // Placa do fabricante e linhas de molde nas costas.
    detail("mould", torso, [
        ...[-1, 1].map((side) => { const line = stitch("mould", scene, 0.30, 0.007); line.position.set(side * 0.105, 0.24, 0.123); line.rotation.z = side * -0.1; return line; }),
        ...[0.08, 0.20, 0.32].map((y) => { const line = stitch("mould", scene, 0.10, 0.007); line.position.set(0, y, -0.122); return line; })
    ], dark);

    // ---- cabeça: crânio, nariz, lábios e pálpebras em relevo
    const neck = node("neck", torso, 0, 0.60, 0);
    const head = node("head", neck, 0, 0.27, 0.012);
    const skull = loft("skull", [
        [-0.215, 0, 0, 0, 0.055], [-0.200, 0.042, 0.045, 0, 0.054], [-0.150, 0.080, 0.098, 0, 0.030], [-0.075, 0.106, 0.128, 0, 0.012],
        [0.005, 0.117, 0.140], [0.085, 0.119, 0.142, 0, -0.006], [0.155, 0.092, 0.112, 0, -0.012], [0.202, 0, 0, 0, -0.016]
    ], 14, { steps: 4 });
    const nose = loft("nose", [[-0.052, 0, 0, 0, 0.133], [-0.043, 0.019, 0.017, 0, 0.142], [-0.020, 0.013, 0.021, 0, 0.140], [0.028, 0.009, 0.013, 0, 0.136], [0.046, 0, 0, 0, 0.130]], 7);
    const chin = ball(0, -0.158, 0.108, 0.062);
    chin.scaling.set(1.1, 0.8, 0.8);
    const lips = [-1, 1].map((level) => {
        const lip = ball(0, -0.096 + level * 0.008, 0.131, 1);
        lip.scaling.set(0.060 + (level < 0 ? -0.006 : 0), 0.015, 0.022);
        return lip;
    });
    const ears = [-1, 1].map((side) => {
        const ear = ball(side * 0.116, -0.005, -0.006, 1);
        ear.scaling.set(0.020, 0.062, 0.038);
        return ear;
    });
    cast("head", head, [skull, nose, chin, ...lips, ...ears], true);
    const holes = [];
    for (const side of [-1, 1]) {
        const socket = ball(side * 0.048, 0.021, 0.121, 1);
        socket.scaling.set(0.050, 0.030, 0.034);
        socket.rotation.z = side * -0.10;
        holes.push(socket);
    }
    const smile = stitch("lip-gap", scene, 0.056, 0.006);
    smile.position.set(0, -0.096, 0.143);
    smile.rotation.z = Math.PI / 2;
    holes.push(smile);
    // Um pedaço da testa se foi: dá para ver o oco. O lado muda de um manequim para o outro.
    const broken = seed % 2 ? 1 : -1;
    const wound = MeshBuilder.CreateSphere("wound", { diameter: 1, segments: 5 }, scene);
    wound.position.set(broken * 0.066, 0.108, 0.086);
    wound.scaling.set(0.076, 0.060, 0.050);
    wound.rotation.set(0.5, broken * 0.5, 0.4);
    holes.push(wound);
    for (const [x, y, length, tilt, z] of [[0.040, 0.066, 0.062, 0.5, 0.134], [0.022, 0.030, 0.050, -0.3, 0.141], [0.070, 0.050, 0.046, -0.9, 0.119], [0.060, -0.035, 0.058, 0.25, 0.121], [0.030, 0.128, 0.050, 1.2, 0.116]]) {
        const crack = stitch("crack", scene, length, 0.006);
        crack.position.set(broken * x, y, z);
        crack.rotation.set(0, broken * x * 6, broken * tilt);
        holes.push(crack);
    }
    detail("face", head, holes, dark);
    detail("neck-ring", neck, [ball(0, 0.05, 0, 0.088)], steel);

    // ---- braços e pernas, cada um com ombro/quadril, cotovelo/joelho e mão/pé
    const hand = (side) => {
        const palm = loft("palm", [[-0.105, 0, 0], [-0.10, 0.040, 0.016], [-0.045, 0.044, 0.020], [0, 0.028, 0.022], [0.012, 0, 0]], 7);
        const fingers = [-1.5, -0.5, 0.5, 1.5].map((slot) => {
            const long = 0.098 - Math.abs(slot + 0.3) * 0.011;
            const finger = MeshBuilder.CreateCapsule("finger", { height: long, radius: 0.0105, tessellation: 6, capSubdivisions: 2 }, scene);
            finger.position.set(slot * 0.021, -0.098 - long * 0.42, 0.014 + Math.abs(slot) * 0.004);
            finger.rotation.x = -0.24 - (slot + 2) * 0.05;
            return finger;
        });
        const thumb = MeshBuilder.CreateCapsule("thumb", { height: 0.078, radius: 0.0125, tessellation: 6, capSubdivisions: 2 }, scene);
        thumb.position.set(-side * 0.050, -0.062, 0.022);
        thumb.rotation.set(-0.35, 0, -side * 0.62);
        return [palm, ...fingers, thumb];
    };
    const limb = (id, side, [x, y, z], [a, b], sign, build) => {
        const upper = node(`${id}-${side}-upper`, body, side * x, y, z);
        const lower = node(`${id}-${side}-lower`, upper, 0, -a, 0);
        build(upper, lower, side);
        return new LimbRig({ upper, lower, length: a + b }, sign, Vector3.Zero());
    };
    const buildArm = (upper, lower, side) => {
        cast(`arm-${side}`, upper, [loft("upper-arm", [[-0.385, 0, 0], [-0.375, 0.040, 0.040], [-0.30, 0.050, 0.050], [-0.14, 0.058, 0.060, side * 0.004], [-0.03, 0.068, 0.070], [0.045, 0.052, 0.056], [0.066, 0, 0]])]);
        cast(`forearm-${side}`, lower, [loft("forearm", [[-0.375, 0, 0], [-0.368, 0.027, 0.025], [-0.25, 0.036, 0.034], [-0.10, 0.047, 0.047], [-0.035, 0.040, 0.041], [-0.028, 0, 0]])]);
        const palm = node(`hand-${side}`, lower, 0, -0.405, 0);
        palm.rotation.y = side * -0.55;
        cast(`hand-${side}`, palm, hand(side));
        detail(`arm-joint-${side}`, upper, [ball(-side * 0.055, 0.005, 0, 0.125)], steel);
        detail(`elbow-${side}`, lower, [ball(0, 0, 0, 0.082), ball(0, -0.387, 0, 0.050)], steel);
    };
    const buildLeg = (upper, lower, side) => {
        cast(`thigh-${side}`, upper, [loft("thigh", [[-0.415, 0, 0], [-0.405, 0.052, 0.054], [-0.31, 0.064, 0.066], [-0.15, 0.084, 0.088], [-0.02, 0.086, 0.092], [0.035, 0.055, 0.060], [0.045, 0, 0]])]);
        cast(`shin-${side}`, lower, [loft("shin", [[-0.40, 0, 0], [-0.392, 0.036, 0.038], [-0.29, 0.042, 0.046, 0, -0.004], [-0.14, 0.058, 0.066, 0, -0.014], [-0.045, 0.050, 0.054], [-0.036, 0, 0]]),
            loft("foot", [[-0.475, 0, 0, 0, 0.055], [-0.470, 0.045, 0.118, 0, 0.055], [-0.445, 0.049, 0.112, 0, 0.050], [-0.415, 0.038, 0.062, 0, 0.018], [-0.395, 0, 0]], 9)]);
        detail(`leg-joint-${side}`, upper, [ball(0, -0.002, 0, 0.13)], steel);
        detail(`knee-${side}`, lower, [ball(0, 0, 0, 0.096), ball(0, -0.402, 0, 0.066)], steel);
    };
    const arms = [-1, 1].map((side) => limb("arm", side, SHOULDER, ARM, -1, buildArm));
    const legs = [-1, 1].map((side) => limb("leg", side, HIP, LEG, 1, buildLeg));
    return { body, pelvis, torso, neck, head, arms, legs, skinMeshes, details };
}

// Silhueta para quem está longe: mesmas proporções do corpo articulado, com poucos vértices,
// para a troca de um pelo outro não aparecer.
export function buildFarMannequin(scene) {
    const piece = (rings, sides, x, y, z, tilt = 0) => {
        const mesh = sculpt("far", scene, rings, sides, 1, { steps: 1, smooth: 1 });
        mesh.position.set(x, y, z);
        mesh.rotation.z = tilt;
        return mesh;
    };
    const pieces = [
        piece([[-0.13, 0, 0], [-0.05, 0.165, 0.118], [0.05, 0.168, 0.112], [0.125, 0, 0]], 7, 0, 1.0, 0),
        piece([[-0.06, 0, 0], [0, 0.118, 0.088], [0.24, 0.198, 0.132], [0.40, 0.226, 0.12], [0.535, 0.125, 0.082], [0.70, 0.045, 0.045]], 8, 0, 1.18, 0),
        piece([[-0.215, 0, 0, 0, 0.05], [-0.15, 0.080, 0.098, 0, 0.03], [0.005, 0.117, 0.140], [0.13, 0.105, 0.125], [0.202, 0, 0]], 8, 0, 2.05, 0.012)
    ];
    for (const side of [-1, 1]) {
        pieces.push(piece([[-0.98, 0, 0], [-0.93, 0.045, 0.03], [-0.82, 0.027, 0.025], [-0.48, 0.047, 0.047], [-0.42, 0.040, 0.040], [-0.05, 0.068, 0.070], [0.06, 0, 0]], 6, side * 0.30, 1.66, 0, side * 0.14),
            piece([[-0.90, 0, 0, 0, 0.05], [-0.89, 0.047, 0.115, 0, 0.055], [-0.83, 0.037, 0.05, 0, 0.01], [-0.55, 0.058, 0.064], [-0.45, 0.048, 0.050], [-0.10, 0.085, 0.090], [0.03, 0, 0]], 6, side * 0.125, 0.98, 0));
    }
    return joinDetails("mannequin-thin-source", pieces, null, null);
}

// Movimento de relógio velho: cada passo do ciclo parte de repente e assenta.
const tick = (value, beats) => {
    const at = value * beats, base = Math.floor(at), t = Math.min(1, (at - base) * 2.1);
    return (base + t * t * (3 - 2 * t)) / beats;
};
const mix = (a, b, t) => a + (b - a) * t;

/**
 * cycle: passos completos dados; stride: 0 parado, 1 andando; reach: braços erguidos na
 * direção do jogador; tell: preparação do golpe; impact: o golpe.
 */
export function poseMannequin(model, { pose = 0, gait = "walk", cycle = 0, stride = 0, reach = 0, tell = 0, impact = 0, yaw = 0, pitch = 0, blend = 1 }) {
    const display = DISPLAY[pose % DISPLAY.length];
    const lead = pose % 2 ? 1 : 0;
    const crawl = gait === "crawl", run = gait === "run";
    const beat = tick(cycle, 8), sway = Math.sin(beat * Math.PI * 2) * stride;
    const brace = Math.min(1, tell / 0.45) * (1 - impact), cock = Math.max(0, (tell - 0.3) / 0.7) * (1 - impact);
    const { body, torso, neck, arms, legs } = model;
    // Do chão para o espaço do corpo inclinado, para mãos e pés plantarem de verdade.
    const grounded = (y, z) => {
        const up = y - body.position.y, along = z - body.position.z, c = Math.cos(body.rotation.x), s = Math.sin(body.rotation.x);
        return [up * c + along * s, along * c - up * s];
    };
    const show = 1 - Math.max(stride, Math.min(1, reach * 1.4), tell, impact);
    if (crawl) {
        body.position.set(0, -0.02 + Math.abs(sway) * 0.025, -0.95);
        body.rotation.set(1.22 - impact * 0.20, sway * 0.08, sway * 0.07);
        torso.rotation.set(-0.16 + brace * 0.10, sway * 0.10, 0);
        neck.rotation.set(-0.98 + pitch - tell * 0.12, yaw * 0.5, display.tilt + sway * 0.05);
    }
    else {
        const lean = run ? 0.24 : 0.06;
        body.position.set(sway * 0.018, -Math.abs(Math.cos(beat * Math.PI * 2)) * stride * 0.026 - brace * 0.05 - (run ? 0.03 : 0), 0);
        body.rotation.set(lean * stride - brace * 0.12 + impact * 0.26, 0, sway * (run ? 0.045 : 0.03));
        torso.rotation.set(reach * 0.10 + cock * 0.10, display.twist * show + sway * -0.10 + (lead ? 1 : -1) * (impact * 0.26 - cock * 0.24), 0);
        neck.rotation.set(display.nod * show + pitch - lean * stride * 0.8 - tell * 0.12, yaw, display.tilt * (0.35 + show * 0.65) + reach * 0.10 - sway * 0.03);
    }
    arms.forEach((arm, index) => {
        const side = index ? 1 : -1, leading = index === lead;
        const [dx, dy, dz] = index ? display.right : display.left;
        const step = stepCycle(beat + (index ? 0 : 0.5));
        if (crawl) {
            // De bruços: as mãos plantam no chão e puxam o corpo. Coordenadas do corpo já deitado.
            const [up, along] = grounded(0.07 + step.lift * 0.15 * stride + tell * (leading ? 0.42 : 0.03), 1.02 + step.reach * 0.21 * stride + impact * 0.24 - tell * (leading ? 0.10 : 0));
            arm.reach(side * (0.40 + step.lift * 0.05), up, along, blend);
            return;
        }
        const swing = Math.sin((beat + (index ? 0 : 0.5)) * Math.PI * 2) * stride * (run ? 0.30 : 0.17);
        let x = mix(side * 0.38, dx, show), y = mix(0.92 + Math.abs(swing) * 0.10, dy, show), z = mix(0.06 + swing, dz, show);
        // Quanto mais perto, mais os braços se erguem na direção de quem olha.
        const rise = Math.max(reach, tell * 0.9);
        x = mix(x, side * (leading ? 0.16 : 0.24), rise);
        y = mix(y, leading ? 1.60 : 1.44, rise);
        z = mix(z, leading ? 0.72 : 0.60, rise);
        x += side * cock * (leading ? 0.26 : 0.10) - side * impact * (leading ? 0.20 : 0.06);
        y += cock * (leading ? 0.34 : 0.06) - impact * (leading ? 0.22 : 0.05);
        z += -cock * (leading ? 0.62 : 0.14) + impact * 0.18;
        arm.reach(x, y, z, blend);
    });
    legs.forEach((leg, index) => {
        const side = index ? 1 : -1;
        const { reach: along, lift } = stepCycle(beat + (index ? 0.5 : 0), run ? 0.42 : 0.62);
        if (crawl) {
            const [up, back] = grounded(0.07 + lift * 0.10 * stride, -0.50 + along * 0.17 * stride);
            leg.reach(side * (0.27 + lift * 0.04), up, back, blend);
            return;
        }
        const length = (run ? 0.42 : 0.34) * stride;
        const [up, ahead] = grounded(0.085 + lift * (run ? 0.20 : 0.11) * stride, along * length + (index ? -1 : 1) * 0.03 * show + (index === lead ? -0.14 : 0.10) * brace);
        leg.reach(side * (0.125 + brace * 0.05) - body.position.x, up, ahead, blend);
    });
}
