import { Color3 } from "@babylonjs/core/Maths/math.color";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";

const COLUMNS = 8;
const ROWS = 6;
const WIDTH = 64;
const HEIGHT = 128;
const CYCLE_SECONDS = 1.62;
const TAU = Math.PI * 2;

function drawFrame(ctx, phase) {
    const wave = (shift) => Math.sin(phase + shift);
    const lean = wave(0.25) * 6 + Math.sin(phase * 2 - 0.8) * 4;
    const height = 21 + wave(1.15) * 9 + Math.sin(phase * 3) * 4;
    const root = 107;
    const halo = ctx.createRadialGradient(32, 78, 4, 32, 78, 29);
    halo.addColorStop(0, "rgba(255,90,7,0.28)");
    halo.addColorStop(0.55, "rgba(255,69,0,0.10)");
    halo.addColorStop(1, "rgba(255,45,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(2, 49, 60, 59);

    const smoke = ctx.createLinearGradient(0, 74, 0, 4);
    smoke.addColorStop(0, "rgba(97,50,35,0)");
    smoke.addColorStop(0.45, "rgba(105,79,69,0.075)");
    smoke.addColorStop(1, "rgba(100,90,90,0)");
    ctx.fillStyle = smoke;
    ctx.beginPath();
    ctx.moveTo(28, 76);
    ctx.bezierCurveTo(42, 50, 17 + lean, 40, 25 - lean, 6);
    ctx.bezierCurveTo(37 - lean, 17, 31 + lean, 41, 36, 75);
    ctx.closePath();
    ctx.fill();

    function tongue(center, width, tip, tilt, palette) {
        const shade = ctx.createLinearGradient(0, root, 0, tip);
        for (const [offset, color] of palette) shade.addColorStop(offset, color);
        ctx.beginPath();
        ctx.moveTo(center - width * 0.46, root);
        ctx.bezierCurveTo(center - width * 1.12, root - 17, center + tilt - width * 0.95, tip + 37, center + tilt, tip);
        ctx.bezierCurveTo(center + tilt - width * 0.15, tip + 30, center + width * 1.62, root - 26, center + width * 0.45, root - 2);
        ctx.quadraticCurveTo(center, root + 4, center - width * 0.46, root);
        ctx.fillStyle = shade;
        ctx.fill();
    }

    tongue(28, 15, height + 14, -10 + wave(2.8) * 6, [
        [0, "#8e2209"], [0.22, "#ef5516"], [0.61, "rgba(247,65,6,0.9)"], [1, "rgba(204,35,0,0)"]
    ]);
    tongue(34, 14 + wave(4.3) * 2.1, height, lean, [
        [0, "#ce4112"], [0.26, "#ff8525"], [0.54, "#ffb549"], [0.78, "rgba(254,89,23,0.79)"], [1, "rgba(255,67,0,0)"]
    ]);
    tongue(35, 6.3 + wave(4) * 1.1, 45 + height * 0.56, lean * 0.46 + 2, [
        [0, "#eb5535"], [0.29, "#ffbc5e"], [0.48, "#ffe6ae"], [0.8, "rgba(255,155,52,0.78)"], [1, "rgba(255,121,29,0)"]
    ]);

    for (let i = 0; i < 7; i += 1) {
        const life = (phase / TAU + i / 7) % 1;
        const x = 33 + (i - 3) * life * 5 + Math.sin(phase + i * 2) * 3;
        const y = 95 - life * (66 + i * 2.5);
        const size = (1 - life) * 1.35 + 0.3;
        const alpha = Math.sin(Math.PI * life) * (0.95 - i * 0.065);
        ctx.strokeStyle = "rgba(255,135,33," + alpha * 0.54 + ")";
        ctx.lineWidth = size;
        ctx.beginPath();
        ctx.moveTo(x, y + size * 3);
        ctx.lineTo(x + 0.6, y);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,218,133," + alpha + ")";
        ctx.beginPath();
        ctx.arc(x + 0.6, y, size * 0.6, 0, TAU);
        ctx.fill();
    }
}

export function makeTorchFlame(scene, parent, material) {
    // One canvas upload for the life of the torch, then UV changes only.
    if (!material) {
        const atlas = new DynamicTexture("torch-flame-atlas", { width: WIDTH * COLUMNS, height: HEIGHT * ROWS }, scene, false);
        const ctx = atlas.getContext();
        for (let frame = 0; frame < COLUMNS * ROWS; frame += 1) {
            ctx.save();
            ctx.translate(frame % COLUMNS * WIDTH, Math.floor(frame / COLUMNS) * HEIGHT);
            drawFrame(ctx, frame / (COLUMNS * ROWS) * TAU);
            ctx.restore();
        }
        atlas.update(true);
        atlas.hasAlpha = true;
        atlas.wrapU = atlas.wrapV = 0; // Clamp to the edge, never wrap a frame.
        atlas.uScale = (WIDTH - 2) / (WIDTH * COLUMNS);
        atlas.vScale = (HEIGHT - 2) / (HEIGHT * ROWS);
        material = new StandardMaterial("torch-flame-material", scene);
        material.disableLighting = true;
        material.backFaceCulling = false;
        material.diffuseColor = Color3.Black();
        material.specularColor = Color3.Black();
        material.emissiveColor = new Color3(0.94, 0.44, 0.24);
        material.emissiveTexture = atlas;
        material.opacityTexture = atlas;
    }
    const flame = MeshBuilder.CreatePlane("torch-flame", { width: 0.27, height: 0.38 }, scene);
    flame.material = material;
    flame.parent = parent;
    flame.position.set(0.054, 0.343, -0.035);
    flame.isPickable = false;
    flame.alwaysSelectAsActiveMesh = true;
    flame.metadata = { constructionLocked: true, torchRig: true, atlasFrame: -1 };
    flame.setEnabled(false);
    return flame;
}

export function animateTorchFlame(flame, seconds, sway) {
    const frame = Math.floor((seconds % CYCLE_SECONDS) / CYCLE_SECONDS * COLUMNS * ROWS);
    if (frame !== flame.metadata.atlasFrame) {
        flame.metadata.atlasFrame = frame;
        const atlas = flame.material.emissiveTexture;
        atlas.uOffset = (frame % COLUMNS * WIDTH + 1) / (WIDTH * COLUMNS);
        atlas.vOffset = 1 - ((Math.floor(frame / COLUMNS) + 1) * HEIGHT - 1) / (HEIGHT * ROWS);
    }
    const stretch = 1 + Math.sin(seconds * 4.8) * 0.08 + Math.sin(seconds * 10.3) * 0.035;
    flame.scaling.set(1.05 - (stretch - 1) * 0.45, stretch, 1);
    flame.position.y = 0.343 + (stretch - 1) * 0.128;
    flame.rotation.z = sway * 1.25 + Math.sin(seconds * 4.4) * 0.048;
}
