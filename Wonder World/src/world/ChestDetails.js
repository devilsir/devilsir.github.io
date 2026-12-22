import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { joinDetails } from "../entities/HorrorMesh.js";

export { CHEST_OPEN_ANGLE, setChestLidOpen } from "./HingeMotion.js";

// Three small batches: fixed hardware, moving hardware, and the raised lid cap.
// All details follow the owning transform and stay out of picking/collision.
export function buildChestDetails(name, root, hinge, lid, materials, size) {
    const { width, depth, height, lidThickness } = size;
    const scene = root.getScene();
    const fixed = [], moving = [], cap = [];
    const face = -depth / 2;
    const lidY = lid.position.y;
    const lidZ = lid.position.z;
    const lidTop = lidY + lidThickness / 2;
    const lip = lidZ - depth / 2;
    const joint = hinge.position.y;
    const iron = materials.solid("chest-hardware-blackened", new Color3(0.28, 0.209, 0.146), 0.55, 0.42);
    // The editor disposes a removed object's materials along with its hierarchy.
    const metal = root.metadata?.editorCustom ? iron.clone(name + "-ironwork") : iron;
    const timber = lid.material;
    const box = (pieces, w, h, d, x, y, z) => {
        const mesh = MeshBuilder.CreateBox(name + "-detail", { width: w, height: h, depth: d }, scene);
        mesh.position.set(x, y, z);
        pieces.push(mesh);
    };
    const pin = (pieces, length, diameter, x, y, z, alongX) => {
        const mesh = MeshBuilder.CreateCylinder(name + "-pin", { height: length, diameter, tessellation: 8 }, scene);
        mesh.position.set(x, y, z);
        if (alongX) mesh.rotation.z = Math.PI / 2;
        else mesh.rotation.x = Math.PI / 2;
        pieces.push(mesh);
    };
    for (const sign of [-1, 1]) {
        const x = width * 0.32 * sign;
        // Two broad iron straps wrap over the front of the moving wooden cap.
        box(fixed, 0.115, height * 0.81, 0.055, x, height * 0.49, face - 0.012);
        box(moving, 0.115, 0.042, depth * 0.96, x, lidTop + 0.05, lidZ);
        box(moving, 0.115, lidThickness + 0.072, 0.072, x, lidY + 0.036, lip);
        for (const y of [height * 0.22, height * 0.69]) pin(fixed, 0.032, 0.056, x, y, face - 0.044, false);
        // The pins join a low fixed leaf and the moving strap at the actual pivot line.
        box(fixed, 0.19, 0.20, 0.052, x, joint - 0.085, hinge.position.z + 0.028);
        pin(fixed, 0.21, 0.089, x, joint, hinge.position.z, true);
        box(moving, 0.15, 0.082, 0.14, x, lidTop + 0.037, -0.058);
        // Long edge braces and raised caps catch light without adding full planks.
        box(fixed, 0.048, 0.085, depth * 0.98, sign * width / 2, height * 0.22, 0);
        box(cap, 0.084, 0.049, depth * 0.93, sign * width * 0.46, lidTop + 0.017, lidZ);
    }
    box(cap, width * 0.94, 0.055, depth * 0.87, 0, lidTop + 0.021, lidZ);
    box(moving, 0.25, 0.16, 0.052, 0, lidY + 0.014, lip - 0.038);
    box(fixed, 0.19, 0.22, 0.045, 0, height - 0.11, face - 0.032);
    box(moving, 0.26, 0.047, 0.056, 0, lidY - 0.03, lip - 0.12);
    for (const x of [-0.112, 0.112]) box(moving, 0.042, 0.054, 0.095, x, lidY - 0.03, lip - 0.08);
    return [
        joinDetails(name + "-body-ironwork", fixed, root, metal),
        joinDetails(name + "-lid-ironwork", moving, hinge, metal),
        joinDetails(name + "-lid-raised-wood", cap, hinge, timber)
    ];
}

// Coordinates are relative to the case, so supplies follow rotated and moved containers.
export function buildSupplies(id, root, kind, materials) {
    const scene = root.getScene();
    const batches = new Map();
    const metal = materials.get("metal", 3);
    const cloth = materials.solid("supply-canvas", new Color3(0.65, 0.36, 0.12), 0.83);
    const white = materials.emissive("supply-label", new Color3(0.97, 0.86, 0.64), 0.42);
    const red = materials.solid("supply-red", new Color3(0.72, 0.09, 0.04), 0.68);
    const box = (mat, x, y, z, w, h, d) => {
        const part = MeshBuilder.CreateBox("supply-component", {width:w, height:h, depth:d}, scene);
        part.position.set(x, y, z);
        if (!batches.has(mat)) batches.set(mat, []);
        batches.get(mat).push(part);
    };
    const chest = kind === "chest";
    if (id === "exterior-emergency-chest") {
        box(red, 0, .265, -.3, 1.76, .11, .11);
        box(red, -.86, .265, -.19, .11, .11, .29);
        box(metal, -.78, .265, -.03, .25, .105, .1);
        box(metal, .92, .265, -.3, .15, .065, .15);
        box(cloth, 0, .33, .3, 1.4, .24, .44);
        for (const x of [-.4,.4]) box(metal,x,.345,.3,.1,.26,.46);
    } else {
        const x = chest ? -.49 : 0, y = chest ? .21 : 1.13;
        box(cloth,x,y+.21,0,.91,.42,.57);
        for (const side of [-1,1]) box(metal,x+side*.32,y+.22,0,.075,.44,.6);
        box(white,x,y+.21,-.295,.33,.27,.027);
        box(red,x,y+.21,-.314,.2,.056,.018);
        for (const side of [-1,1]) box(red,x,y+.21+side*.064,-.314,.056,.072,.018);
        box(white,x,y+.425,0,.34,.02,.26);
        box(red,x,y+.44,0,.19,.018,.05);
        for (const side of [-1,1]) box(red,x,y+.44,side*.06,.05,.018,.07);
        const bx = chest ? .5 : 0, by = chest ? .21 : .14;
        box(red,bx,by+.25,0,.57,.5,.38);
        box(metal,bx-.16,by+.535,0,.14,.07,.14);
        box(white,bx,by+.24,-.195,.35,.1,.025);
        for (const dx of [.035,.22]) box(metal,bx+dx,by+.55,0,.05,.1,.08);
        box(metal,bx+.127,by+.61,0,.235,.04,.08);
        if (!chest) {
            for (const dx of [-.3,0,.3]) {
                box(white,dx,2.31,0,.22,.42,.23);
                box(red,dx,2.56,0,.15,.08,.16);
            }
        }
    }
    return [...batches].map(([material, parts], i) => joinDetails(`${id}-supplies-${i}`, parts, root, material));
}
