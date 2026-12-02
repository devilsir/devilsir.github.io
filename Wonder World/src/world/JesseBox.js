import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { joinDetails } from "../entities/HorrorMesh.js";

const OPEN_ANGLE = 1.92;
export const JESSE_BOX_EMERGENCE_SECONDS = 3.2;
export const JESSE_BOX_EXIT_X = -4.25; // Exit opposite the crank and its swinging handle.

// Shared with the catalog and the silhouette from the previous chapter. Local
// +Z is the decorated front; the floor and hinge are fixed in root space.
export function buildJesseBox(scene, materials, parent = null, position = null, options = {}) {
    const root = new TransformNode(options.name ?? "giant-jack-box", scene);
    root.parent = parent;
    if (position) root.position.copyFrom(position);
    const collidable = options.collidable === true;
    const lid = new TransformNode("jack-box-hinge", scene);
    lid.parent = root;
    lid.position.set(0, 3.20, -2.35);
    const crank = new TransformNode("jack-crank-root", scene);
    crank.parent = root;
    crank.position.set(2.7, 1.6, 0);
    const wood = materials.get("wood", 12);
    const red = materials.solid("jesse-box-carnival-lacquer", new Color3(0.44, 0.11, 0.13), 0.68);
    const enamel = materials.solid("jesse-box-oxidized-enamel", new Color3(0.16, 0.27, 0.255), 0.7);
    const brass = materials.solid("jesse-box-tarnished-brass", new Color3(0.49, 0.34, 0.16), 0.64, 0.43);
    const lining = materials.solid("jesse-box-shadow-lining", new Color3(0.097, 0.051, 0.067), 0.91);
    function slab(name, w, h, d, x, y, z, parent, material) {
        const mesh = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
        mesh.position.set(x, y, z);
        mesh.parent = parent;
        mesh.material = material;
        mesh.isPickable = false;
        return mesh;
    }
    // Same occupied volume as the original chamber box; the visual interior
    // is hollow, and the old travel obstruction does not become an opening.
    if (collidable) {
        const blocker = slab("jack-box-base", 4.4, 3.2, 4.4, 0, 1.6, 0, root, wood);
        blocker.isVisible = false;
        blocker.checkCollisions = true;
    }
    slab("jack-box-interior-floor", 4.37, 0.23, 4.37, 0, 0.12, 0, root, lining);
    for (const side of [-1, 1]) {
        const cheek = slab("jack-box-side-wall", 0.22, 3.35, 4.58, side * 2.18, 1.62, 0, root, wood);
        const end = slab("jack-box-end-wall", 4.58, 3.35, 0.22, 0, 1.62, side * 2.18, root, wood);
        cheek.checkCollisions = end.checkCollisions = collidable;
    }
    const closedCap = slab("jack-box-lid", 4.7, 0.35, 4.7, 0, 0.19, 2.35, lid, wood);
    closedCap.checkCollisions = collidable;
    const mainPanels = [];
    const inlays = [];
    const lowerTrim = [];
    for (let side = 0; side < 4; side += 1) {
        // Make each decorated face in local front coordinates, then turn it.
        const angle = side * Math.PI * 0.5;
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        const raised = (list, w, h, d, x, y, z, tilt = 0) => {
            const part = slab("jack-box-face-detail", w, h, d, x * cos + z * sin, y, z * cos - x * sin, null, null);
            part.rotation.y = angle;
            part.rotation.z = tilt;
            list.push(part);
        };
        raised(mainPanels, 3.65, 2.47, 0.07, 0, 1.68, 2.29);
        raised(lowerTrim, 4.55, 0.27, 0.13, 0, 0.22, 2.325);
        raised(lowerTrim, 4.47, 0.18, 0.11, 0, 3.05, 2.324);
        for (const sign of [-1, 1]) {
            raised(inlays, 3.43, 0.05, 0.065, 0, 1.68 + sign * 1.07, 2.34);
            raised(inlays, 0.054, 2.14, 0.065, sign * 1.69, 1.68, 2.34);
            raised(lowerTrim, 0.19, 2.43, 0.095, sign * 1.99, 1.66, 2.331);
            for (const y of [0.66, 1.68, 2.67]) {
                raised(inlays, 0.123, 0.123, 0.058, sign * 2, y, 2.4, Math.PI / 4);
            }
        }
        if (side !== 0) {
            raised(inlays, 0.48, 0.48, 0.09, 0, 1.72, 2.36, Math.PI / 4);
            for (const sign of [-1, 1]) raised(inlays, 0.18, 0.18, 0.065, sign * 0.58, 1.72, 2.353, Math.PI / 4);
        } else {
            raised(inlays, 0.38, 0.09, 0.064, -0.69, 1.68, 2.36);
            raised(inlays, 0.38, 0.09, 0.064, 0.69, 1.68, 2.36);
        }
    }
    joinDetails("jack-box-red-inset-panels", mainPanels, root, red);
    joinDetails("jack-box-brass-pinstriping", inlays, root, brass);
    joinDetails("jack-box-corner-guards", lowerTrim, root, enamel);
    const headplate = slab("jack-box-portrait-plaque", 0.76, 0.76, 0.1, 0, 1.68, 2.40, root, brass);
    headplate.rotation.z = Math.PI / 4;
    const badge = MeshBuilder.CreateCylinder("jack-box-badge", { height: 0.075, diameter: 0.63, tessellation: 8 }, scene);
    badge.parent = root;
    badge.position.set(0, 1.68, 2.46);
    badge.rotation.x = Math.PI / 2;
    badge.material = enamel;
    badge.isPickable = false;
    const letter = [
        slab("jack-box-initial", 0.29, 0.05, 0.032, 0.01, 1.83, 2.511, null, null),
        slab("jack-box-initial", 0.051, 0.29, 0.032, 0.065, 1.71, 2.511, null, null),
        slab("jack-box-initial", 0.177, 0.055, 0.032, 0.002, 1.566, 2.511, null, null)
    ];
    letter[2].rotation.z = -0.26;
    joinDetails("jack-box-owner-initial", letter, root, brass);
    const lidTrim = [
        slab("jack-box-lid-face", 4.15, 0.069, 4.02, 0, 0.39, 2.35, null, null),
        slab("jack-box-lid-lip", 4.70, 0.193, 0.15, 0, 0.181, 4.67, null, null)
    ];
    joinDetails("jack-box-lacquered-lid", lidTrim, lid, enamel);
    const hinges = [];
    for (const x of [-1.34, 1.34]) {
        const barrel = MeshBuilder.CreateCylinder("jack-box-hinge-barrel", { height: 0.61, diameter: 0.17, tessellation: 8 }, scene);
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(x, 3.29, -2.39);
        hinges.push(barrel);
    }
    joinDetails("jack-box-visible-hinges", hinges, root, brass);
    const latchParts = [
        slab("jack-box-latch", 0.34, 0.51, 0.16, 0, 0.001, 4.7, null, null),
        slab("jack-box-latch-bezel", 0.46, 0.23, 0.15, 0, 0.13, 4.7, null, null)
    ];
    joinDetails("jack-box-hanging-clasp", latchParts, lid, brass);
    const catchPlate = slab("jack-box-latch-keeper", 0.49, 0.25, 0.12, 0, 2.94, 2.41, root, brass);
    catchPlate.rotation.z = 0.045;
    const axle = MeshBuilder.CreateCylinder("jack-crank-axle", { height: 1.0, diameter: 0.27, tessellation: 10 }, scene);
    axle.position.x = -0.01;
    axle.rotation.z = Math.PI / 2;
    const handleArm = slab("jack-crank-arm", 0.21, 1.28, 0.22, 0.44, -0.59, 0, null, null);
    joinDetails("jack-crank-aged-metal", [axle, handleArm], crank, brass);
    const grip = MeshBuilder.CreateCylinder("jack-crank-handle", { height: 0.53, diameter: 0.29, tessellation: 10 }, scene);
    grip.parent = crank;
    grip.rotation.z = Math.PI / 2;
    grip.position.set(0.60, -1.13, 0);
    grip.material = red;
    grip.isPickable = false;
    function setLidOpen(amount) {
        const fraction = Math.min(1, Math.max(0, amount));
        lid.rotation.x = fraction > 0 ? -OPEN_ANGLE * fraction : 0;
        closedCap.checkCollisions = collidable && fraction <= 0;
    }
    function poseRelease(elapsedSeconds, startCrankAngle = 0) {
        const elapsed = Math.min(JESSE_BOX_EMERGENCE_SECONDS, Math.max(0, elapsedSeconds));
        const lidProgress = Math.min(1, elapsed / 0.56);
        setLidOpen(1 - (1 - lidProgress) ** 2.7);
        const progress = elapsed / JESSE_BOX_EMERGENCE_SECONDS;
        crank.rotation.x = startCrankAngle + Math.PI * 4 * (1 - (1 - progress) ** 2.15);
    }
    return { root, lid, crank, closedCap, setLidOpen, poseRelease };
}
