import { bridgeHeight } from "../systems/EnemyNavigation.js";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { fittedMesh, joinDetails, sculpt } from "./HorrorMesh.js";
const NOAH_HIP_HEIGHT = 0.875;
const NOAH_HEAD_HEIGHT = 0.746;
const NOAH_THIGH_LENGTH = 0.412;
const NOAH_SHIN_LENGTH = 0.388;

// A sleeve / trouser leg is one loft. Bend its lower rings around the rig joint,
// blending through the joint itself so there is no visible peg or open seam.
function bindClothBend(mesh, hinge, blendWidth, anchorWaist = false) {
    const points = Float32Array.from(mesh.getVerticesData("position"));
    const normals = Float32Array.from(mesh.getVerticesData("normal"));
    const posedPoints = points.slice();
    const posedNormals = normals.slice();
    mesh.setVerticesData("position", posedPoints, true);
    mesh.setVerticesData("normal", posedNormals, true);
    const bands = [];
    for (let first = 0; first < points.length;) {
        let last = first + 3;
        const y = points[first + 1];
        while (last < points.length && points[last + 1] === y) last += 3;
        const t = Math.max(0, Math.min(1, (hinge + blendWidth - y) / (2 * blendWidth)));
        const waist = anchorWaist ? Math.max(0, Math.min(1, (y + .255) / .20)) : 0;
        if (t > 0 || waist > 0) bands.push({
            first, last, weight: t * t * (3 - 2 * t), waistWeight: waist * waist * (3 - 2 * waist)
        });
        first = last;
    }
    let lastAngle = 0, lastWaist = 0;
    return (angle, waistAngle = 0) => {
        if (Math.abs(lastAngle - angle) < .004 && Math.abs(lastWaist - waistAngle) < .004) return;
        lastAngle = angle;
        lastWaist = waistAngle;
        for (const { first, last, weight, waistWeight } of bands) {
            // Knee and waist bands do not overlap. Each uses its own pivot.
            const pivot = waistWeight > 0 ? 0 : hinge;
            const bend = angle * weight + waistAngle * waistWeight;
            const sin = Math.sin(bend);
            const cos = Math.cos(bend);
            for (let i = first; i < last; i += 3) {
                const y = points[i + 1] - pivot;
                const z = points[i + 2];
                posedPoints[i + 1] = pivot + cos * y - sin * z;
                posedPoints[i + 2] = sin * y + cos * z;
                posedNormals[i + 1] = cos * normals[i + 1] - sin * normals[i + 2];
                posedNormals[i + 2] = sin * normals[i + 1] + cos * normals[i + 2];
            }
        }
        mesh.updateVerticesData("position", posedPoints, true);
        mesh.updateVerticesData("normal", posedNormals);
    };
}

export class NoahCompanion {
    active = false;
    command = "wait";
    trust = 0;
    injured = true;
    carryingIdentityCard = false;
    checkpoint = "noah-introduction";
    scene;
    player;
    audio;
    callbacks;
    root;
    torso;
    head;
    leftArm;
    rightArm;
    leftLeg;
    rightLeg;
    limbs = [];
    target = null;
    targetTag = "";
    lastDistance = Infinity;
    stuckClock = 0;
    gaitClock = 0;
    stridePhase = 0;
    walkSpeed = 0;
    recoverCooldown = 0;
    hiddenRecoveryAnchor = null;
    commandClock = 0;
    constructor(scene, materials, player, audio, callbacks = {}) {
        this.scene = scene;
        this.player = player;
        this.audio = audio;
        this.callbacks = callbacks;
        this.root = new TransformNode("noah-root", scene);
        const solid = (id, r, g, b, roughness) => materials.solid("noah-" + id, new Color3(r, g, b), roughness);
        const cloth = solid("canvas-jacket", .39, .271, .18, .89);
        const collar = solid("leather-trim", .256, .163, .106, .92);
        const seam = solid("jacket-topstitch", .49, .348, .232, .94);
        const pants = solid("work-trousers", .14, .17, .18, .94);
        const boots = solid("worn-boots", .09, .074, .068, .89);
        const skin = solid("skin", .56, .378, .302, .90);
        const gauze = solid("gauze", .73, .68, .55, .96);
        const hair = solid("hair", .115, .071, .051, .91);
        const eyelid = solid("eye-shadow", .196, .116, .094, .91);
        const sclera = solid("eye-warm", .59, .47, .39, .82);
        const iris = solid("eye-iris", .14, .105, .084, .84);
        const lip = solid("lip", .38, .229, .195, .92);
        const zipper = solid("brass", .51, .37, .22, .77);
        const mark = solid("jacket-wear", .235, .105, .088, .97);
        const node = (name, parent, x, y, z) => {
            const part = new TransformNode("noah-" + name, scene);
            part.parent = parent;
            part.position.set(x, y, z);
            return part;
        };
        const loft = (name, parent, material, x, y, z, rings, sides = 10) =>
            fittedMesh(sculpt("noah-" + name, scene, rings, sides, 1, { steps: 1, smooth: 1.6, tile: 0.8 }), parent, material, x, y, z);
        const oval = (name, x, y, z, w, h, d) => {
            const part = MeshBuilder.CreateSphere(name, { diameter: 1, segments: 6 }, scene);
            part.position.set(x, y, z);
            part.scaling.set(w, h, d);
            return part;
        };
        const plate = (name, x, y, z, width, height, depth, tilt = 0) => {
            const part = MeshBuilder.CreateBox(name, { width, height, depth }, scene);
            part.position.set(x, y, z);
            part.rotation.z = tilt;
            return part;
        };
        this.upperBody = node("upper-body", this.root, 0, NOAH_HIP_HEIGHT, 0);
        this.pelvis = loft("pelvis", this.root, pants, 0, NOAH_HIP_HEIGHT, 0, [
            [-.162, 0, 0], [-.146, .103, .072, 0, -.006], [-.111, .133, .087, 0, -.004],
            [-.077, .126, .086, 0, -.003], [-.029, .120, .081], [.018, .113, .076],
            [.055, .095, .063, 0, -.003], [.085, .067, .052, 0, -.005], [.104, 0, 0]
        ]);
        // A thin tucked rim ends just below the belt. The narrower yoke sits inside it.
        this.torso = loft("torso", this.upperBody, cloth, 0, 0, 0, [
            [-.102, 0, 0], [-.101, .138, .100, 0, -.003], [-.095, .147, .106, 0, -.002],
            [-.086, .153, .109, 0, -.001], [-.047, .158, .109], [-.007, .152, .105], [.078, .139, .098],
            [.182, .146, .108, .001, .002], [.273, .157, .112, -.004, .008], [.356, .176, .111, -.004, .001],
            [.437, .193, .106, -.002, -.006], [.489, .181, .096, .001, -.009],
            [.532, .140, .080, .004, -.013], [.565, .082, .064, .002, -.002], [.587, .056, .055], [.603, 0, 0]
        ], 14);
        loft("jacket-collar", this.upperBody, collar, 0, 0, 0, [
            [.545, 0, 0], [.553, .084, .069], [.574, .069, .061], [.594, .058, .053, 0, .002],
            [.604, .049, .046, 0, .002], [.610, 0, 0]
        ], 12);
        loft("neck", this.upperBody, skin, 0, .602, 0, [
            [-.051, 0, 0], [-.042, .050, .045, 0, -.004], [-.007, .046, .042, 0, -.001],
            [.028, .044, .044, 0, .003], [.049, .044, .042, 0, .003], [.055, 0, 0]
        ], 12);
        this.head = loft("head", this.upperBody, skin, 0, NOAH_HEAD_HEIGHT, 0, [
            [-.115, 0, 0, .002, .032], [-.107, .034, .040, .002, .031], [-.092, .055, .059, .001, .021],
            [-.071, .063, .069, .001, .011], [-.045, .069, .076, 0, .009], [-.019, .077, .080, 0, .010],
            [.002, .081, .081, -.001, .009], [.024, .078, .080, -.001, .008], [.044, .079, .080, -.001, .005],
            [.064, .076, .080, -.002, .002], [.091, .072, .078, -.003, -.004],
            [.123, .053, .059, -.005, -.012], [.148, 0, 0, -.007, -.020]
        ], 20);
        loft("hair-cap", this.head, hair, 0, 0, 0, [
            [.038, .068, .051, -.004, -.031], [.054, .080, .063, -.005, -.026], [.075, .082, .079, -.004, -.010],
            [.108, .078, .078, -.005, -.007], [.137, .059, .059, -.008, -.010],
            [.151, .031, .043, -.012, -.010], [.158, 0, 0, -.015, -.015]
        ], 14);
        const wrap = sculpt("bandage-roll", scene, [
            [.049, .079, .081, 0, .003], [.053, .081, .083, 0, .003],
            [.071, .081, .083, 0, .002], [.075, .079, .081, 0, .002]
        ], 14, 1);
        wrap.position.y = .006;
        wrap.rotation.z = -.078;
        const tape = sculpt("bandage-end", scene, [[-.011, 0, 0], [-.009, .014, .004], [.007, .016, .004], [.011, 0, 0]], 8, 1);
        tape.position.set(.044, .063, .078);
        tape.rotation.z = -.16;
        joinDetails("noah-bandage-wrap", [wrap, tape], this.head, gauze);
        loft("nose", this.head, skin, 0, 0, 0, [
            [-.052, 0, 0, .001, .081], [-.043, .011, .007, .001, .087], [-.033, .017, .014, .001, .094],
            [-.025, .014, .018, .001, .092], [-.009, .011, .015, .001, .089],
            [.013, .010, .012, 0, .086], [.036, .012, .008, 0, .084], [.048, 0, 0, 0, .078]
        ], 10);
        const skinParts = [
            oval("ear-l", -.077, -.008, -.003, .020, .046, .031),
            oval("ear-r", .077, -.008, -.003, .020, .046, .031)
        ];
        skinParts[0].rotation.z = -.15;
        skinParts[1].rotation.z = .15;
        const socketParts = [], eyes = [], pupils = [], brows = [];
        for (const side of [-1, 1]) {
            // Small shallow eyelids sit at the face, not on top of toy eyeballs.
            const roll = side * -.09;
            const socket = oval("upper-lid", side * .032, .018, .082, .031, .008, .006);
            socket.rotation.z = roll;
            socketParts.push(socket);
            const eye = oval("eye-edge", side * .032, .0167, .0852, .025, .0049, .0034);
            eye.rotation.z = roll;
            eyes.push(eye);
            pupils.push(oval("iris", side * .030, .0171, .0865, .006, .0052, .0027));
            const brow = oval("eyebrow", side * .034, .040, .0805, .035, .006, .007);
            brow.rotation.z = side * .06;
            brows.push(brow);
        }
        joinDetails("noah-face-form", skinParts, this.head, skin);
        joinDetails("noah-face-lids", socketParts, this.head, eyelid);
        joinDetails("noah-face-eyes", eyes, this.head, sclera);
        joinDetails("noah-face-irises", pupils, this.head, iris);
        joinDetails("noah-face-brows", brows, this.head, hair);
        const lips = [oval("upper-lip", -.011, -.068, .085, .029, .005, .009), oval("lower-lip", .010, -.071, .084, .029, .006, .009)];
        lips[0].rotation.z = -.045;
        lips[1].rotation.z = .043;
        joinDetails("noah-mouth", lips, this.head, lip);

        const jacketTrim = [
            plate("zipper-rail", 0, .200, .117, .012, .423, .010),
            plate("pocket-flap-l", -.086, .277, .104, .079, .022, .014, -.075),
            plate("pocket-flap-r", .084, .276, .106, .079, .021, .014, .067),
            plate("strap-flap", .113, .070, .078, .066, .067, .017, .12)
        ];
        joinDetails("noah-jacket-trim", jacketTrim, this.torso, collar);
        const lapels = [-1, 1].map((side) => sculpt("noah-collar-fold", scene, [
            [.444, 0, 0, side * .014, .103], [.456, .010, .005, side * .023, .101],
            [.478, .012, .006, side * .034, .096], [.507, .015, .006, side * .050, .085],
            [.533, .016, .007, side * .064, .071], [.556, .015, .005, side * .062, .060],
            [.576, .010, .004, side * .053, .055], [.583, 0, 0, side * .045, .051]
        ], 9, 1));
        // The strap follows the chest profile up to the shoulder, rather than
        // bridging across its changing depth as a straight bar.
        const strap = sculpt("noah-contoured-strap", scene, [
            [.039, 0, 0, .124, .064], [.061, .016, .003, .115, .069], [.104, .017, .004, .096, .080],
            [.157, .018, .004, .071, .098], [.222, .017, .004, .046, .111], [.281, .017, .004, .021, .121],
            [.342, .018, .004, -.005, .115], [.395, .018, .004, -.031, .106], [.446, .017, .004, -.053, .096],
            [.484, .017, .004, -.068, .085], [.519, .016, .004, -.083, .066], [.538, 0, 0, -.090, .050]
        ], 9, 1);
        joinDetails("noah-flat-v-lapels", [...lapels, strap], this.torso, collar);
        joinDetails("noah-jacket-fasteners", [
            plate("zipper-pull", .004, .393, .126, .014, .029, .010, -.17),
            plate("strap-slider", -.011, .355, .119, .039, .018, .006, .45)
        ], this.torso, zipper);
        const folds = [
            oval("canvas-fold-l", -.103, .105, .086, .086, .013, .022),
            oval("canvas-fold-r", .093, .134, .096, .089, .011, .015),
            oval("canvas-hem", -.071, -.088, .099, .102, .008, .010),
            oval("canvas-shoulder-seam", .114, .479, .071, .101, .011, .014)
        ];
        folds[0].rotation.z = .22;
        folds[1].rotation.z = -.34;
        folds[2].rotation.z = -.07;
        folds[3].rotation.z = -.33;
        joinDetails("noah-jacket-topstitch", folds, this.torso, seam);
        fittedMesh(oval("noah-jacket-tear", 0, 0, 0, .070, .045, .018), this.torso, mark, .082, .182, -.098);

        this.leftArm = node("left-arm", this.upperBody, -.176, .475, -.006);
        this.rightArm = node("right-arm", this.upperBody, .176, .475, -.006);
        this.leftLeg = node("left-leg", this.root, -.087, NOAH_HIP_HEIGHT, 0);
        this.rightLeg = node("right-leg", this.root, .087, NOAH_HIP_HEIGHT, 0);
        this.bendRig = [];
        for (const [side, arm, leg] of [[-1, this.leftArm, this.leftLeg], [1, this.rightArm, this.rightLeg]]) {
            const hand = side < 0 ? "left" : "right";
            const elbow = node(hand + "-elbow", arm, 0, -.273, 0);
            const knee = node(hand + "-knee", leg, 0, -NOAH_THIGH_LENGTH, 0);
            const foot = node(hand + "-ankle", knee, 0, -NOAH_SHIN_LENGTH, 0);
            const sleeve = loft(hand + "-sleeve", arm, cloth, 0, 0, 0, [
                [-.519, 0, 0], [-.511, .026, .023], [-.493, .033, .030], [-.459, .033, .032],
                [-.416, .035, .032, 0, .003], [-.366, .038, .036], [-.326, .041, .039],
                [-.301, .040, .043, 0, -.002], [-.274, .044, .044], [-.247, .045, .043],
                [-.211, .048, .043], [-.152, .052, .048], [-.090, .055, .052, side * .003],
                [-.019, .055, .051, -side * .003], [.024, .050, .045, -side * .016],
                [.060, .036, .033, -side * .023], [.075, 0, 0, -side * .025]
            ], 11);
            const cuff = loft(hand + "-cuff", elbow, collar, 0, 0, 0, [
                [-.249, 0, 0], [-.244, .031, .029], [-.234, .032, .030],
                [-.210, .034, .031], [-.203, .033, .029], [-.196, 0, 0]
            ]);
            const palm = sculpt("gloveless-palm", scene, [
                [-.351, 0, 0], [-.339, .021, .011], [-.301, .028, .015], [-.275, .027, .016],
                [-.252, .023, .016], [-.23, .019, .014], [-.212, 0, 0]
            ], 8, 1);
            const thumb = sculpt("thumb", scene, [[-.025, 0, 0], [-.019, .008, .006], [-.007, .011, .008], [.016, .009, .008], [.024, 0, 0]], 7, 1);
            thumb.position.set(-side * .024, -.283, .012);
            thumb.rotation.z = -side * .32;
            this.limbs.push(sleeve, cuff, joinDetails("noah-" + hand + "-hand", [palm, thumb], elbow, skin));
            const trousers = loft(hand + "-trousers", leg, pants, 0, 0, 0, [
                [-.840, 0, 0], [-.825, .034, .037], [-.803, .040, .041], [-.777, .041, .045],
                [-.739, .040, .042], [-.693, .045, .047], [-.642, .046, .050], [-.590, .050, .052],
                [-.539, .050, .054, 0, .002], [-.496, .051, .054], [-.461, .054, .056],
                [-.427, .055, .060, 0, .003], [-.400, .055, .061, 0, .004], [-.367, .057, .061],
                [-.325, .063, .066], [-.261, .066, .069], [-.198, .065, .070], [-.146, .060, .064, -side * .007],
                [-.106, .052, .057, -side * .013], [-.072, .047, .052, -side * .018], [-.025, .045, .050, -side * .023],
                [.026, .042, .046, -side * .026], [.070, .031, .040, -side * .030], [.098, 0, 0, -side * .034]
            ], 11);
            const boot = loft(hand + "-boot", foot, boots, 0, 0, 0, [
                [-.073, 0, 0, 0, .05], [-.072, .041, .114, 0, .049], [-.058, .047, .122, 0, .052],
                [-.030, .046, .112, 0, .054], [.005, .042, .077, 0, .035], [.039, .038, .052, 0, .004], [.054, 0, 0]
            ], 10);
            boot.rotation.y = side * .065;
            this.limbs.push(trousers, boot);
            this.bendRig.push([elbow, bindClothBend(sleeve, -.273, .070)], [knee, bindClothBend(trousers, -NOAH_THIGH_LENGTH, .105, true), leg]);
            if (side < 0) {
                this.leftElbow = elbow;
                this.leftKnee = knee;
                this.leftFoot = foot;
            } else {
                this.rightElbow = elbow;
                this.rightKnee = knee;
                this.rightFoot = foot;
            }
        }
        this.walkRig = [
            [this.leftArm, this.leftElbow, this.leftLeg, this.leftKnee, this.leftFoot],
            [this.rightArm, this.rightElbow, this.rightLeg, this.rightKnee, this.rightFoot]
        ];
        this.poseIdle();
        this.setVisible(false);
    }
    setVisible(visible) {
        this.active = visible;
        this.root.setEnabled(visible);
    }
    teleport(position, rotationY = 0) {
        this.walkSpeed = 0;
        this.root.position.copyFrom(position);
        this.root.rotation.y = rotationY;
        this.stuckClock = 0;
        this.lastDistance = Infinity;
    }
    setFollow() {
        this.command = "follow";
        this.target = null;
        this.targetTag = "";
    }
    wait() {
        this.command = "wait";
        this.target = null;
        this.targetTag = "";
    }
    moveTo(position, tag = "marked-position") {
        this.command = "move";
        this.target = position.clone();
        this.targetTag = tag;
        this.lastDistance = Infinity;
        this.stuckClock = 0;
    }
    holdAt(position, tag = "held-mechanism") {
        this.command = "hold";
        this.target = position.clone();
        this.targetTag = tag;
    }
    crawlTo(position, tag = "crawl-control") {
        this.command = "crawl";
        this.target = position.clone();
        this.targetTag = tag;
    }
    distract(position) {
        this.command = "distract";
        this.target = position.clone();
        this.targetTag = "distraction";
        this.commandClock = 5.5;
        this.audio.metalLure(position, 0.65);
    }
    setHiddenRecoveryAnchor(position) {
        this.hiddenRecoveryAnchor = position?.clone() ?? null;
    }
    update(deltaSeconds) {
        if (!this.active)
            return;
        this.recoverCooldown = Math.max(0, this.recoverCooldown - deltaSeconds);
        this.gaitClock += deltaSeconds;
        this.commandClock = Math.max(0, this.commandClock - deltaSeconds);
        let destination = this.target?.clone() ?? null;
        if (this.command === "follow") {
            const backward = this.player.forward().scale(-1.65);
            backward.y = 0;
            destination = this.player.collider.position.add(backward).add(new Vector3(0.75, 0, 0));
            if (destination.z >= 1926 && destination.z <= 2009) {
                destination.x = Math.max(-1.5, Math.min(1.5, destination.x));
                destination.z = this.player.collider.position.z - .75;
            }
        }
        if (!destination || this.command === "wait") {
            this.walkSpeed = 0;
            if (this.command === "hold") {
                this.poseHolding();
            } else if (this.command === "crawl") {
                this.poseCrouched();
            } else {
                this.poseIdle();
            }
            return;
        }
        const flat = destination.subtract(this.root.position);
        flat.y = 0;
        const distance = flat.length();
        if (distance < (this.command === "follow" ? 1.35 : 0.72)) {
            this.walkSpeed = 0;
            this.poseIdle();
            if (this.command !== "follow") {
                const tag = this.targetTag;
                if (this.command === "hold")
                    this.poseHolding();
                else if (this.command === "crawl")
                    this.poseCrouched();
                else
                    this.command = "wait";
                this.target = null;
                this.targetTag = "";
                this.callbacks.onReachedTarget?.(tag);
            }
            return;
        }
        const speed = this.command === "crawl" ? 1.5 : this.command === "follow"
            ? Math.min(8.6, 2.6 + Math.max(0, distance - 2) * 1.6) : this.command === "distract" ? 3.4 : 2.45;
        const arriveAt = this.command === "follow" ? 1.35 : 0.72;
        const targetSpeed = speed * Math.max(0.24, Math.min(1, (distance - arriveAt) / 0.8));
        const blend = 1 - Math.exp(-deltaSeconds * 11);
        this.walkSpeed += (targetSpeed - this.walkSpeed) * blend;
        const direction = flat.normalize();
        const yaw = Math.atan2(direction.x, direction.z) - this.root.rotation.y;
        this.root.rotation.y += Math.atan2(Math.sin(yaw), Math.cos(yaw)) * blend;
        const step = Math.min(distance, this.walkSpeed * deltaSeconds);
        this.root.position.addInPlace(direction.scale(step));
        if (this.root.position.z >= 1926 && this.root.position.z <= 2009) {
            this.root.position.y = .08 + bridgeHeight(this.root.position.z);
        } else this.root.position.y += (destination.y - this.root.position.y) * blend;
        this.stridePhase = (this.stridePhase + step * (this.command === "crawl" ? 5.0 : 5.3)) % (Math.PI * 2);
        this.poseWalking();
        if (distance >= this.lastDistance - deltaSeconds * 0.45)
            this.stuckClock += deltaSeconds;
        else
            this.stuckClock = Math.max(0, this.stuckClock - deltaSeconds * 2);
        this.lastDistance = distance;
        if (this.stuckClock > 2.8 && this.recoverCooldown <= 0)
            this.recoverFromStuck(destination);
        if (this.command === "distract" && this.commandClock <= 0)
            this.setFollow();
    }
    serialize() {
        return {
            active: this.active,
            command: this.command,
            checkpoint: this.checkpoint,
            position: [this.root.position.x, this.root.position.y, this.root.position.z],
            trust: this.trust,
            injured: this.injured,
            carryingIdentityCard: this.carryingIdentityCard
        };
    }
    restore(state) {
        this.active = state.active;
        this.command = state.command;
        this.checkpoint = state.checkpoint;
        this.trust = Math.max(-10, Math.min(10, state.trust));
        this.injured = state.injured;
        this.carryingIdentityCard = state.carryingIdentityCard;
        this.setVisible(state.active);
        this.teleport(new Vector3(state.position[0], state.position[1], state.position[2]));
        if (state.command === "follow")
            this.setFollow();
    }
    get position() {
        return this.root.position;
    }
    getRoot() {
        return this.root;
    }
    // Both gameplay and the catalogue drive the same articulated walk.
    posePreview(time, clip) {
        this.gaitClock = time;
        this.stridePhase = time * 8.7;
        if (clip === "Andar") this.applyGait(0.83, false);
        else this.poseIdle();
    }
    updateCloth() {
        for (const [joint, bend, thigh] of this.bendRig) {
            bend(joint.rotation.x, thigh ? this.pelvis.rotation.x - thigh.rotation.x : 0);
        }
    }
    setStance(offset, lean, sway) {
        this.upperBody.position.y = this.pelvis.position.y =
            this.leftLeg.position.y = this.rightLeg.position.y = NOAH_HIP_HEIGHT + offset;
        this.upperBody.rotation.x = lean;
        this.upperBody.rotation.z = sway;
        // Carry part of the jacket pitch into the hidden waist, without tilting the leg pivots.
        this.pelvis.rotation.x = lean * .48;
        this.pelvis.rotation.z = sway * .54;
    }
    applyGait(strength, crouched) {
        const phase = this.stridePhase;
        let supportingReach = 0;
        this.torso.rotation.y = Math.sin(phase) * strength * .055;
        this.head.rotation.y = Math.sin(this.gaitClock * 1.35) * .06;
        this.head.rotation.x = crouched ? -.11 : -.012;
        for (let index = 0; index < this.walkRig.length; index++) {
            const [shoulder, elbow, thigh, knee, foot] = this.walkRig[index];
            const local = phase + index * Math.PI;
            const forward = Math.sin(local) * strength;
            const airborne = Math.max(0, -Math.cos(local)) * strength;
            shoulder.rotation.set((crouched ? -.43 : -.035) - forward * (crouched ? .13 : .26), 0, (index ? 1 : -1) * .085);
            elbow.rotation.x = (crouched ? -.39 : -.15) - .19 * Math.max(0, forward);
            thigh.rotation.x = (crouched ? -.89 : 0) + forward * (crouched ? .10 : .38);
            knee.rotation.x = (crouched ? 1.58 : .045) + airborne * (crouched ? .13 : .55);
            const shinPitch = thigh.rotation.x + knee.rotation.x;
            foot.rotation.x = -shinPitch + .09 * Math.sin(local) * airborne;
            const reach = NOAH_THIGH_LENGTH * Math.cos(thigh.rotation.x) + NOAH_SHIN_LENGTH * Math.cos(shinPitch);
            supportingReach = Math.max(supportingReach, reach);
        }
        // Keep the planted sole near its original floor as the other knee bends.
        const drop = supportingReach - (NOAH_THIGH_LENGTH + NOAH_SHIN_LENGTH);
        this.setStance(drop, crouched ? .22 : .032, Math.sin(phase) * strength * .025);
        this.updateCloth();
    }
    poseWalking() {
        this.applyGait(Math.min(1, Math.max(.25, this.walkSpeed / 2.45)), this.command === "crawl");
    }
    poseIdle(syncCloth = true) {
        this.setStance(0, .012, Math.sin(this.gaitClock * 1.15) * .007);
        this.torso.rotation.y *= .72;
        this.head.rotation.y = Math.sin(this.gaitClock * .8) * .045;
        this.head.rotation.x *= .72;
        this.leftArm.rotation.set(-.025, 0, -.083);
        this.rightArm.rotation.set(-.04, 0, .076);
        this.leftElbow.rotation.x = -.10;
        this.rightElbow.rotation.x = -.13;
        this.leftLeg.rotation.x *= .72;
        this.rightLeg.rotation.x *= .72;
        this.leftKnee.rotation.x *= .72;
        this.rightKnee.rotation.x *= .72;
        this.leftFoot.rotation.x = -(this.leftLeg.rotation.x + this.leftKnee.rotation.x);
        this.rightFoot.rotation.x = -(this.rightLeg.rotation.x + this.rightKnee.rotation.x);
        if (syncCloth) this.updateCloth();
    }
    poseHolding() {
        this.poseIdle(false);
        this.setStance(-.011, .12, 0);
        this.leftArm.rotation.set(-1.11, 0, -.12);
        this.rightArm.rotation.set(-1.07, 0, .11);
        this.leftElbow.rotation.x = -.23;
        this.rightElbow.rotation.x = -.29;
        this.leftLeg.rotation.x = -.16;
        this.rightLeg.rotation.x = -.16;
        this.leftKnee.rotation.x = .34;
        this.rightKnee.rotation.x = .34;
        this.leftFoot.rotation.x = this.rightFoot.rotation.x = -.18;
        this.updateCloth();
    }
    poseCrouched() {
        this.applyGait(0, true);
    }
    recoverFromStuck(destination) {
        this.stuckClock = 0;
        this.recoverCooldown = 6;
        const playerDistance = Vector3.Distance(this.root.position, this.player.collider.position);
        if (playerDistance < 28) {
            const lateral = new Vector3(Math.sin(this.player.camera.rotation.y), 0, Math.cos(this.player.camera.rotation.y)).scale(1.4);
            this.root.position.addInPlace(lateral);
            this.callbacks.onStuckRecovery?.();
            return;
        }
        if (this.hiddenRecoveryAnchor) {
            this.teleport(this.hiddenRecoveryAnchor);
            this.callbacks.onStuckRecovery?.();
            return;
        }
        const behind = this.player.collider.position.subtract(this.player.forward().scale(3));
        behind.y = destination.y;
        this.teleport(behind);
        this.callbacks.onStuckRecovery?.();
    }
}
