import { Color3 } from "@babylonjs/core/Maths/math.color";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";

export function makeTorchHand(scene, materials, parent) {
    const hand = new TransformNode("player-torch-hand", scene);
    hand.parent = parent;
    hand.position.set(-0.016, -0.33, -0.023);
    hand.rotation.z = -0.31;
    const glove = materials.solid("player-worn-glove", new Color3(0.25, 0.18, 0.14), 0.84);
    const sleeve = materials.solid("player-canvas-sleeve", new Color3(0.29, 0.26, 0.23), 0.95);
    const forearm = taperedLimb("player-sleeve", scene, 0.39, 0.074);
    fittedMesh(forearm, hand, sleeve, 0.024, -0.16, -0.09).rotation.x = -0.76;
    fittedMesh(sculpt("player-palm", scene, [
        [-0.13,0,0],[-0.10,0.065,0.05],[0.01,0.078,0.054],
        [0.094,0.059,0.047,0.021],[0.115,0,0,0.026]
    ], 8), hand, glove, 0.03, 0, -0.055).rotation.x = -0.56;
    const fingers = [];
    for (let index = 0; index < 4; index++) {
        const finger = taperedLimb("player-finger", scene, 0.10 - index * 0.007, 0.016, 6);
        finger.position.set(-0.022 + index * 0.029, 0.041 + index * 0.004, 0.011 - index * 0.003);
        finger.rotation.set(-0.44,0,0.27 + index * 0.07);
        fingers.push(finger);
    }
    joinDetails("player-glove-fingers", fingers, hand, glove);
    for (const mesh of hand.getChildMeshes()) mesh.metadata = { constructionLocked: true, torchRig: true };
    return hand;
}
