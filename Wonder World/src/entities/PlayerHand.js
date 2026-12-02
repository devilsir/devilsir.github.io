import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { fittedMesh, joinDetails, sculpt } from "./HorrorMesh.js";

function curvedDigit(name, scene, points, radius) {
    const path = points.map(([x, y, z]) => new Vector3(x, y, z));
    return MeshBuilder.CreateTube(name, {
        path, tessellation: 7, cap: 3,
        radiusFunction: (index) => radius * (index === path.length - 1 ? 0.56 : index === 0 ? 0.8 : 1)
    }, scene);
}

export function makeTorchHand(scene, materials, parent) {
    const hand = new TransformNode("player-torch-hand", scene);
    hand.parent = parent;
    // The local Y axis is the shaft, so the grip stays wrapped around the wood in every pose.
    hand.position.set(-0.038, -0.301, 0);
    hand.rotation.z = -0.3;
    const glove = materials.solid("player-worn-glove", new Color3(0.27, 0.205, 0.161), 0.84);
    const sleeve = materials.solid("player-canvas-sleeve", new Color3(0.31, 0.29, 0.246), 0.95);

    const forearm = sculpt("player-sleeve", scene, [
        [-0.46, 0, 0, 0.151, -0.414], [-0.39, 0.072, 0.077, 0.134, -0.347],
        [-0.31, 0.068, 0.078, 0.116, -0.274], [-0.266, 0.073, 0.069, 0.103, -0.238],
        [-0.236, 0.061, 0.066, 0.095, -0.206], [-0.163, 0.058, 0.055, 0.074, -0.131],
        [-0.106, 0.049, 0.044, 0.062, -0.073], [-0.083, 0.046, 0.042, 0.057, -0.056]
    ], 10);
    fittedMesh(forearm, hand, sleeve, 0, 0, 0);

    const palm = sculpt("player-palm", scene, [
        [-0.132, 0, 0, 0.077, -0.107], [-0.106, 0.037, 0.043, 0.059, -0.068],
        [-0.059, 0.045, 0.046, 0.043, -0.030], [-0.018, 0.038, 0.053, 0.037, 0.005],
        [0.039, 0.033, 0.044, 0.040, 0.012], [0.067, 0.021, 0.030, 0.043, 0.008],
        [0.081, 0, 0, 0.041, 0.005]
    ], 10);
    const cuff = sculpt("player-cuff", scene, [
        [-0.137, 0.058, 0.053, 0.066, -0.103], [-0.132, 0.059, 0.055, 0.066, -0.100],
        [-0.124, 0.049, 0.044, 0.065, -0.093], [-0.107, 0.051, 0.046, 0.062, -0.073],
        [-0.102, 0.055, 0.049, 0.059, -0.068], [-0.095, 0.052, 0.046, 0.057, -0.063]
    ], 10);
    joinDetails("player-glove-palm-and-cuff", [palm, cuff], hand, glove);

    const digits = [];
    for (let index = 0; index < 4; index++) {
        const y = 0.045 - index * 0.024;
        const thickness = 0.015 - index * 0.0011;
        digits.push(curvedDigit("player-finger", scene, [
            [0.047, y + 0.009, -0.016], [0.029, y + 0.005, -0.038], [0.002, y, -0.042],
            [-0.023, y - 0.004, -0.030], [-0.033 + index * 0.003, y - 0.007, -0.009],
            [-0.026 + index * 0.004, y - 0.010, 0.012]
        ], thickness));
    }
    digits.push(curvedDigit("player-thumb", scene, [
        [0.063, -0.026, -0.039], [0.041, 0.001, -0.052], [0.019, 0.032, -0.054],
        [-0.005, 0.054, -0.047], [-0.024, 0.052, -0.034]
    ], 0.0185));
    joinDetails("player-glove-grip", digits, hand, glove);
    for (const mesh of hand.getChildMeshes()) {
        mesh.alwaysSelectAsActiveMesh = true;
        mesh.metadata = { constructionLocked: true, torchRig: true };
    }
    return hand;
}
