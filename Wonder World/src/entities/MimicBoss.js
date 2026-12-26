import { steerAround } from "../systems/EnemyNavigation.js";
import { PathWalker, navigationFor } from "../systems/NavGrid.js";
import { AttackTelegraph } from "../systems/AttackTelegraph.js";
import { pickAttack } from "../systems/HuntDirector.js";
import { Ray } from "@babylonjs/core/Culling/ray";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => { const t = clamp01(value); return t * t * (3 - 2 * t); };
const STRIKES = {
    sweep: { seconds: 0.95, reach: 5.1, damage: 14, caption: "os braços se abrem para varrer a plataforma" },
    grab: { seconds: 0.88, reach: 4.2, damage: 15, caption: "quatro mãos se abrem antes de tentar agarrar" },
    hook: { seconds: 1.08, reach: 7.4, damage: 16, caption: "uma nota de caixa de música antecede o braço estendido" },
    charge: { seconds: 1.1, reach: 8.6, damage: 18, caption: "os apoios metálicos travam antes da investida" }
};

export function createMimicStageRig(scene, materials, parent) {
    const body = new TransformNode("mimic-boss-true-body", scene);
    body.parent = parent;
    const trueBodyParts = [], supportRigs = [], faces = [];
    const cartilage = materials.solid("mimic-cured-leather", new Color3(.27, .127, .124), .78);
    const char = materials.solid("mimic-charcoal-iron", new Color3(.16, .161, .177), .64, .50);
    const brass = materials.solid("mimic-pitted-brass", new Color3(.46, .34, .18), .65, .58);
    const porcelain = [
        materials.solid("mimic-mask-faded-cream", new Color3(.76, .67, .52), .67),
        materials.solid("mimic-mask-grey-porcelain", new Color3(.60, .63, .56), .63),
        materials.solid("mimic-mask-aged-amber", new Color3(.66, .49, .36), .73)
    ];
    const hollow = materials.solid("mimic-mask-socket", new Color3(.036, .023, .033), .92);
    const glass = materials.emissive("mimic-sealed-pilot-glass", new Color3(.70, .32, .11), .30);
    const makeTube = (name, coords, radius, tessellation = 6) => MeshBuilder.CreateTube(name, {
        path: coords.map(([x,y,z]) => new Vector3(x,y,z)), radius, tessellation, cap: 3
    }, scene);
    const node = (name, parent, x, y, z) => {
        const root = new TransformNode(name, scene);
        root.parent = parent;
        root.position.set(x,y,z);
        return root;
    };
    const inner = fittedMesh(sculpt("mimic-open-chest-recess", scene, [
        [-1.38, 0, 0], [-1.18,.43,.32],[-.82,.54,.40],[-.32,.71,.49],[.16,.78,.52],[.61,.70,.38],
        [.89,.50,.24,-.13],[1.05,.24,.19,-.24],[1.14,0,0,-.28]
    ], 10, 1), body, hollow, 0, 3.38, .08);
    trueBodyParts.push(inner);
    const ribs = [], shunts = [];
    for (const side of [-1, 1]) {
        for (let row = 0; row < 4; row++) {
            const y = 2.5 + row * .41 + (side > 0 ? .14 : 0);
            const length = .67 + row * .095 + (side > 0 ? .10 : 0);
            ribs.push(makeTube("mimic-arch-rib", [
                [side*.13,y-.09,.55], [side*.42,y,.64],
                [side*length,y+.12,.52], [side*(length+.05),y+.25,.19],
                [side*(length-.07),y+.30,-.29]
            ], .058 + row*.008));
        }
        ribs.push(makeTube("mimic-dorsal-carriage", [
            [side*.24,2.14,-.33],[side*.62,3.04,-.49],[side*.84,3.96,-.54],
            [side*1.20,4.75,-.51],[side*(side<0?1.26:1.01),5.51,-.48],
            [side*(side<0?.88:.71),6.12,-.41],[side*.44,6.27,-.32]
        ], side < 0 ? .092 : .074, 7));
        shunts.push(makeTube("mimic-open-neck-piston", [
            [side*.34,3.0,-.46],[side*.50,3.8,-.65],[side*.61,4.48,-.59],
            [side*.42,5.17,-.39],[side*.25,5.49,-.18]
        ], .047));
    }
    joinDetails("mimic-stage-cage", ribs, body, char);
    joinDetails("mimic-dorsal-shunts", shunts, body, brass);
    const plates = [];
    for (const [x,y,z,width,tilt] of [[0,2.74,-.45,.54,.16],[.04,3.2,-.56,.68,-.15],[-.02,3.71,-.61,.78,.07],
        [-.08,4.18,-.61,.69,-.23],[-.13,4.56,-.55,.52,.32],[.06,4.66,.47,.78,-.15]]) {
        const plate = MeshBuilder.CreateBox("mimic-marked-armature", { width, height: .17, depth: .11 }, scene);
        plate.position.set(x,y,z);
        plate.rotation.z = tilt;
        plates.push(plate);
    }
    joinDetails("mimic-reclaimed-harness", plates, body, brass);
    const signals = [];
    for (const x of [-.19, -.06, .11]) {
        const lamp = MeshBuilder.CreateSphere("mimic-indicator-lens", { diameter: .077, segments: 6 }, scene);
        lamp.position.set(x, 4.65 - x*.13, .542);
        lamp.scaling.z = .60;
        signals.push(lamp);
    }
    const lens = joinDetails("mimic-steady-amber-indicator", signals, body, glass);

    for (const side of [-1, 1]) {
        const long = side > 0;
        const shoulder = node("mimic-stage-wing-" + side, body, side * .79, long ? 4.52 : 4.35, -.18);
        const upperLength = long ? 1.73 : 1.46;
        fittedMesh(sculpt("mimic-wing-upper-" + side, scene, [
            [-upperLength-.17,0,0],[-upperLength-.04,.18,.15,side*.08,.03],
            [-upperLength*.77,.17,.16,side*.09,-.07],[-upperLength*.44,.22,.20,side*.10,-.03],
            [-.18,.25,.24,side*.06,-.02],[.12,.21,.18,0,.03],[.31,0,0]
        ], 8, 1), shoulder, cartilage, 0, 0, 0);
        const elbow = node("mimic-stage-hook-joint-" + side, shoulder, side*.07, -upperLength, .07);
        const foreLength = long ? 1.72 : 1.27;
        const forearm = fittedMesh(sculpt("mimic-wing-hook-" + side, scene, [
            [-foreLength-.07,0,0],[-foreLength+.04,.11,.12,-side*.11,.16],[-foreLength*.66,.13,.14,-side*.04,.09],
            [-foreLength*.32,.17,.14,side*.08,.03],[-.20,.18,.16,side*.05,.01],[.04,.19,.16],[.19,0,0]
        ], 8, 1), elbow, char, 0, 0, 0);
        const hingePlate = MeshBuilder.CreateCylinder("mimic-hook-indexed-bearing", {height:.09,diameter:.46,tessellation:8},scene);
        fittedMesh(hingePlate,elbow,brass,side*.162,.052,.010);
        hingePlate.rotation.z = Math.PI*.5;
        const hook = node("mimic-hook-finger-pivot-"+side,elbow,0,-foreLength,.10);
        const teeth = [];
        for (let tooth = 0; tooth < 3; tooth++) {
            const tine = taperedLimb("mimic-finger-tine", scene, (long?.72:.60) - tooth*.10, .072-tooth*.012, 6);
            tine.position.set(side*(-.14 + tooth*.09), -.11-tooth*.035, .10+tooth*.11);
            tine.rotation.set(-.38-tooth*.16, 0, side*(.19+tooth*.19));
            teeth.push(tine);
        }
        joinDetails("mimic-wing-three-hooks-" + side, teeth, hook, porcelain[long ? 1 : 2]);
        trueBodyParts.push(forearm);
        supportRigs.push({ side, shoulder, elbow, hook });
    }

    for (let index = 0; index < 3; index++) {
        const plate = [
            [-.50,3.31,.66,-.47,1.02],
            [.15,3.94,.75,.16,.96],
            [.52,2.95,.65,.49,.88]
        ][index];
        const [x,y,z,roll,scale] = plate;
        const face = fittedMesh(sculpt("mimic-moving-face-" + index, scene, [
            [-.376,0,0,.018,.032],[-.32,.126,.071,.012,.03],[-.16,.187,.130,-.011,.016],
            [.015,.211,.143,-.021,.019],[.135,.238,.136,-.018,.012],
            [.265,.192,.092,-.031],[.339,.096,.061,-.031,-.015],[.37,0,0,-.042,-.03]
        ], 12, 1), body, porcelain[index], x,y,z);
        face.scaling.setAll(scale);
        face.rotation.z = roll;
        const openings = [];
        for (const side of [-1, 1]) {
            const eye = MeshBuilder.CreateSphere("mimic-mask-deep-socket", { diameter: .14, segments: 6 }, scene);
            eye.position.set(side*.096, .095+side*(index === 1?.016:.025), .136);
            eye.scaling.set(.85, index === 1?.57:.80, .44);
            eye.rotation.z = side*(index === 1?.15:.37);
            openings.push(eye);
        }
        const mouth = MeshBuilder.CreateSphere("mimic-mask-hollow-voice", { diameter: .16, segments: 6 }, scene);
        mouth.position.set(.014,-.157,.14);
        mouth.scaling.set(index === 1?.91:.52,index === 1?.46:1.12,.40);
        mouth.rotation.z = index===1?-.25:.15;
        openings.push(mouth);
        const crack = MeshBuilder.CreateBox("mimic-mask-crazing", { width: .020, height: .22, depth: .028 }, scene);
        crack.position.set(index === 1 ? -.132 : .132,index===2?-.097:.158,.123);
        crack.rotation.z = index===1?-.56:.65;
        openings.push(crack);
        joinDetails("mimic-mask-cavities-" + index, openings, face, hollow);
        const jaw = index === 1 ? node("mimic-central-mask-jaw-hinge", face, .012, -.17, .108) : null;
        if (jaw) {
            fittedMesh(sculpt("mimic-central-fissured-chin",scene,[
                [-.17,0,0,.02,.02],[-.12,.063,.036,.012,.026],[-.068,.108,.049,.007,.029],
                [-.018,.12,.035,.01,.019],[.027,.079,.016,0,.011],[.039,0,0]
            ],8,1),jaw,porcelain[index],0,0,0);
        }
        faces.push({ face,z,roll,scale,side: index-1,jaw });
    }

    body.setEnabled(false);
    return { root:body, trueBodyParts, supportRigs, faces, lens };
}
// Same scaffold in the chapel reveal, the arena and the catalogue.
// The struts are behind the intact costume first; individually pivot to the
// exact idle angles used in the arena, avoiding a second boss at the handoff.
export function poseMimicStageEmergence(rig, progress, calm = false) {
    const p = clamp01(Number.isFinite(progress) ? progress : 0);
    const frame = smooth((p-.29)/.60);
    const { root, supportRigs, faces, lens } = rig;
    root.setEnabled(p>.29);
    root.scaling.set(.44 + frame*.56, .85 + frame*.15, .49 + frame*.51);
    root.position.set(0,.23*(1-frame),-.33*(1-frame));
    for (const { side, shoulder, elbow, hook } of supportRigs) {
        const right = side > 0;
        const opening = smooth((p-(right?.49:.42))/(right?.44:.43));
        const weight = calm ? 0 : Math.sin(opening*Math.PI)*.09;
        shoulder.rotation.set((1-opening)*.67 + weight, 0,
            side*((right?1.04:.78)*opening+(1-opening)*.07));
        elbow.rotation.set(.17-(1-opening)*.78,side*.12,-side*(right?.84:.64)*opening);
        hook.rotation.set((1-opening)*.39,0,0);
    }
    for (const { face, z, roll, scale, side, jaw } of faces) {
        const mounted = smooth((p-(.49+(side+1)*.043))/.31);
        face.setEnabled(mounted > .001);
        face.scaling.setAll(scale*(.53+.47*mounted));
        face.rotation.set((1-mounted)*.61,side*(1-mounted)*.44,roll);
        face.position.z=z-.31*(1-mounted);
        if (jaw) jaw.rotation.x=mounted*(1-mounted)*(calm?.11:.46);
    }
    lens.setEnabled(p>.57);
    lens.visibility = smooth((p-.57)/.22);
}

export class MimicBoss {
    state = "not-started";
    phase = 0;
    health = 100;
    identityRoundsCompleted = 0;
    postDefeatAttackCount = 0;
    postDefeatStopTime = 0;
    inspectedBody = false;
    attemptedImmediateExit = false;
    active = false;
    scene;
    mimic;
    materials;
    player;
    fire;
    audio;
    ui;
    callbacks;
    arenaCenter;
    settings;
    trueBodyRoot;
    trueBodyParts = [];
    faces = [];
    supportRigs = [];
    foundationTime = 0;
    strikeEcho = 0;
    strikeVisual = "sweep";
    afterimages = [];
    discoveredEvidence = new Set();
    roundEvidence = new Set();
    roundIndex = 0;
    attackClock = 0;
    pendingStrike = null;
    nextAttack = 0;
    stateClock = 0;
    weaknessWindow = 0;
    tacticalWindow = 0;
    collapseDecisionClock = 0;
    postDefeatClock = 0;
    positionTarget = Vector3.Zero();
    chargeStart = Vector3.Zero();
    chargeTarget = Vector3.Zero();
    charging = false;
    chargeProgress = 0;
    falseObjectiveIndex = 0;
    extendedWindowMultiplier = 1;
    restoringState = false;
    rounds = [
        {
            identity: "maya",
            speaker: "Maya",
            opening: "Eu consegui sair. Daniel estava atrás de mim.",
            question: "Qual mão você usou para segurar a alavanca?",
            answer: "A direita. Você viu.",
            correctEvidence: "mirrored-hand",
            accusationLabel: "A mão dominante está invertida"
        },
        {
            identity: "daniel",
            speaker: "Daniel",
            opening: "Você pegou o gravador. Eu sabia que voltaria.",
            question: "O que havia na fita?",
            answer: "Eu disse que Maya encontrou uma criança.",
            correctEvidence: "wrong-memory",
            accusationLabel: "A lembrança da gravação está errada"
        },
        {
            identity: "employee",
            speaker: "Funcionário",
            opening: "Visitante permanente 04. Seu caminho seguro termina aqui.",
            question: "Por que todas as vozes respiram do mesmo jeito?",
            answer: "Porque vocês respiram juntos quando têm medo.",
            correctEvidence: "shared-breath",
            accusationLabel: "As vozes compartilham a mesma respiração"
        }
    ];
    constructor(scene, mimic, materials, player, fire, audio, ui, settings, arenaCenter, callbacks) {
        this.scene = scene;
        this.mimic = mimic;
        this.materials = materials;
        this.player = player;
        this.fire = fire;
        this.audio = audio;
        this.ui = ui;
        this.settings = settings;
        this.arenaCenter = arenaCenter.clone();
        this.callbacks = callbacks;
        this.stageRig = this.mimic.getStageRig?.() ?? createMimicStageRig(scene, materials, this.mimic.getRoot());
        this.trueBodyRoot = this.stageRig.root;
        this.supportRigs = this.stageRig.supportRigs;
        this.trueBodyParts = this.stageRig.trueBodyParts;
        this.faces = this.stageRig.faces;
        this.lens = this.stageRig.lens;
        this.setTrueBodyVisible(false);
        this.walker = new PathWalker();
        this.recentAttacks = [];
        this.toolTurn = 0;
        this.telegraph = ui.showSoundCaption ? new AttackTelegraph(scene, { arc: 1, lane: 1 }) : null;
    }
    applySettings(settings) {
        this.settings = settings;
        this.extendedWindowMultiplier = settings.extendedBossWindows ? 1.65 : 1;
    }
    start(restoredState = "identities", restoredHealth = 100, roundsCompleted = 0, restoringState = false) {
        this.restoringState = restoringState;
        this.active = true;
        this.health = Math.max(0, Math.min(100, restoredHealth));
        this.identityRoundsCompleted = Math.max(0, Math.min(this.rounds.length, roundsCompleted));
        this.roundIndex = this.identityRoundsCompleted;
        this.mimic.setVisible(true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3(0, 0, 7)), Math.PI);
        this.stateClock = 0;
        this.attackClock = 0;
        this.pendingStrike = null;
        this.nextAttack = 0;
        this.charging = false;
        this.ui.showBossUI("THE MIMIC");
        this.ui.setBossHealth(this.health);
        if (restoredState === "not-started" || restoredState === "identities")
            this.beginIdentityPhase();
        else if (restoredState === "true-body")
            this.beginTrueBodyPhase();
        else if (restoredState === "collapse")
            this.beginCollapsePhase();
        else if (restoredState === "post-defeat")
            this.beginPostDefeat();
        else if (restoredState === "stopped" || restoredState === "complete") {
            this.state = restoredState;
            this.phase = 4;
            this.active = restoredState !== "complete";
            this.mimic.setIdentity("composite", true);
            this.setTrueBodyVisible(true);
            this.mimic.getRoot().rotation.z = 1.34;
            this.mimic.getRoot().position.copyFrom(this.arenaCenter.add(new Vector3(0, 0, 1.5)));
            this.ui.hideTacticalActions();
            this.ui.setBossHealth(0);
        }
        this.restoringState = false;
    }
    stopForWorldDisable() {
        this.active = false;
        this.pendingStrike = null;
        this.charging = false;
        this.telegraph?.clear();
        this.ui.hideBossUI();
    }
    update(deltaSeconds) {
        if (!this.active)
            return;
        this.stateClock += deltaSeconds;
        this.attackClock -= deltaSeconds;
        this.weaknessWindow = Math.max(0, this.weaknessWindow - deltaSeconds);
        this.tacticalWindow = Math.max(0, this.tacticalWindow - deltaSeconds);
        this.mimic.update(deltaSeconds);
        this.updateAfterimages(deltaSeconds);
        this.telegraph?.update(deltaSeconds);
        if (this.state === "identities")
            this.updateIdentityPhase(deltaSeconds);
        else if (this.state === "true-body")
            this.updateTrueBodyPhase(deltaSeconds);
        else if (this.state === "collapse")
            this.updateCollapsePhase(deltaSeconds);
        else if (this.state === "post-defeat")
            this.updatePostDefeat(deltaSeconds);
        this.animateTrueBody(deltaSeconds);
    }
    revealEvidence(evidence) {
        this.discoveredEvidence.add(evidence);
        this.roundEvidence.add(evidence);
        const messages = {
            "wrong-memory": "A fala contradiz a gravação de Daniel.",
            "mirrored-hand": "No espelho, a mão dominante não acompanha o gesto real.",
            "shared-breath": "Todas as vozes respiram no mesmo ritmo mecânico.",
            "missing-reflection": "Os olhos aparecem na sala, mas não no reflexo.",
            "mixed-clothing": "Uma costura pertence a outra pessoa.",
            "wrong-injury": "O ferimento está no lado errado.",
            "delayed-expression": "O rosto reage depois da voz.",
            "impossible-position": "Os pés não sustentam a posição do corpo."
        };
        this.ui.toast(messages[evidence], 3300);
        if (this.state === "identities")
            this.presentIdentityActions();
    }
    handleTacticalAction(action) {
        if (!this.active)
            return false;
        if (this.state === "identities") {
            const round = this.rounds[this.roundIndex];
            if (!round)
                return true;
            if (action === "question") {
                this.ui.showSubtitle("Protagonista", round.question, 3000);
                window.setTimeout(() => {
                    this.audio.falseVoice("answer", this.mimic.getRoot().position, 0.8);
                    this.ui.showSubtitle(round.speaker, round.answer, 4100);
                }, 1050);
                return true;
            }
            if (action === "inspect") {
                const clues = [...this.roundEvidence];
                this.ui.toast(clues.length ? `Evidências observadas: ${clues.length}.` : "Use as luzes, espelhos e o gravador dentro da arena.");
                return true;
            }
            if (action.startsWith("accuse:")) {
                const evidence = action.slice("accuse:".length);
                this.resolveAccusation(evidence);
                return true;
            }
            if (action === "attack") {
                this.resolveAccusation("impossible-position", true);
                return true;
            }
            return true;
        }
        if (this.state === "true-body") {
            if (action === "defend") {
                this.tacticalWindow = 2.4 * this.extendedWindowMultiplier;
                this.ui.toast("Você se prepara para o próximo impacto.", 1400);
            }
            else if (action === "light") {
                this.callbacks.onArenaEvent("lights");
                this.weaknessWindow = 4.4 * this.extendedWindowMultiplier;
                this.audio.electricalBurst(this.arenaCenter);
                this.ui.showSoundCaption("as luzes rotativas expõem as costuras");
            }
            else if (action === "mirror") {
                this.callbacks.onArenaEvent("afterimages");
                this.clearAfterimages();
                this.weaknessWindow = Math.max(this.weaknessWindow, 2.8 * this.extendedWindowMultiplier);
            }
            else if (action === "barrier") {
                this.callbacks.onArenaEvent("barriers");
                this.tacticalWindow = 3.2 * this.extendedWindowMultiplier;
            }
            this.ui.hideTacticalActions();
            return true;
        }
        if (this.state === "collapse") {
            this.resolveCollapseDecision(action);
            return true;
        }
        return this.state === "post-defeat";
    }
    handleAttack(charged, torchLit) {
        if (!this.active)
            return false;
        if (this.state === "post-defeat") {
            this.postDefeatAttackCount += 1;
            this.audio.clubImpact(this.mimic.getRoot().position, "plastic", charged);
            this.ui.setBossHealth(0);
            return true;
        }
        if (this.state === "identities") {
            this.resolveAccusation("impossible-position", true);
            return true;
        }
        if (this.state !== "true-body" && this.state !== "collapse")
            return true;
        const distance = Vector3.Distance(this.player.collider.position, this.mimic.getRoot().position);
        if (distance > (charged ? 3.25 : 2.55)) {
            this.audio.clubSwing(charged);
            return true;
        }
        const base = charged ? 12 : 6;
        const lightBonus = this.weaknessWindow > 0 ? 1.85 : 0.7;
        const fireBonus = torchLit ? 1.32 : 1;
        const damage = base * lightBonus * fireBonus;
        this.health = Math.max(0, this.health - damage);
        this.ui.setBossHealth(this.health);
        this.audio.clubImpact(this.mimic.getRoot().position, "plastic", charged);
        this.mimic.getRoot().rotation.z += (Math.random() - 0.5) * 0.22;
        if (torchLit && this.weaknessWindow > 0 && Math.random() < 0.45) {
            this.fire.igniteAt(this.mimic.getRoot().position.add(new Vector3(0, 2, 0)), 3.2, false);
            this.callbacks.onArenaEvent("fire");
        }
        if (this.health <= 52 && this.state === "true-body")
            this.beginCollapsePhase();
        else if (this.health <= 0 && this.state === "collapse")
            this.beginPostDefeat();
        return true;
    }
    inspectBody() {
        if (this.state !== "post-defeat")
            return;
        this.inspectedBody = true;
        this.ui.showDocument("CORPO INATIVO", "Sob a pele artificial, cabos ainda se contraem. Uma das faces mantém os olhos fechados; outra parece acompanhar sua respiração. Não há certeza de que isso seja morte.", () => this.voluntaryStop(false));
    }
    attemptLeave() {
        if (this.state !== "post-defeat")
            return false;
        this.attemptedImmediateExit = this.postDefeatClock < 4 && this.postDefeatAttackCount === 0;
        this.voluntaryStop(true);
        return true;
    }
    forcePhase(phase) {
        if (phase <= 1)
            this.beginIdentityPhase();
        else if (phase === 2)
            this.beginTrueBodyPhase();
        else if (phase === 3)
            this.beginCollapsePhase();
        else
            this.beginPostDefeat();
    }
    setPostDefeatAttackCount(count) {
        this.postDefeatAttackCount = Math.max(0, Math.min(999, Math.round(count)));
    }
    restorePostDefeatStats(attacks, elapsed, inspected, attemptedExit) {
        this.postDefeatAttackCount = Math.max(0, Math.min(999, Math.round(attacks)));
        this.postDefeatClock = Math.max(0, Math.min(3600, elapsed));
        this.postDefeatStopTime = this.postDefeatClock;
        this.inspectedBody = inspected;
        this.attemptedImmediateExit = attemptedExit;
    }
    previewIdentity(identity) {
        this.active = true;
        this.mimic.setVisible(true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3(0, 0, 5)), Math.PI);
        this.mimic.previewIdentity(identity);
        this.setTrueBodyVisible(identity === "composite");
    }
    getDiscoveredEvidence() {
        return [...this.discoveredEvidence];
    }
    restoreEvidence(ids) {
        this.discoveredEvidence.clear();
        ids.forEach((id) => this.discoveredEvidence.add(id));
    }
    isPostDefeat() {
        return this.state === "post-defeat";
    }
    inspectState() {
        return `mimicBoss state=${this.state} phase=${this.phase} health=${this.health.toFixed(1)} round=${this.identityRoundsCompleted}/${this.rounds.length} evidence=${[...this.discoveredEvidence].join(",")} postHits=${this.postDefeatAttackCount} stop=${this.postDefeatStopTime.toFixed(2)}`;
    }
    beginIdentityPhase() {
        this.state = "identities";
        this.phase = 1;
        this.health = 100;
        this.roundIndex = Math.min(this.identityRoundsCompleted, this.rounds.length - 1);
        this.stateClock = 0;
        this.setTrueBodyVisible(false);
        this.ui.showBossUI("THE MIMIC · IDENTIDADES");
        this.ui.setBossHealth(100);
        this.setupIdentityRound();
        if (!this.restoringState)
            this.callbacks.onCheckpoint(this.state, this.phase);
    }
    setupIdentityRound() {
        const round = this.rounds[this.roundIndex];
        if (!round) {
            this.beginTrueBodyPhase();
            return;
        }
        this.roundEvidence.clear();
        this.mimic.setIdentity(round.identity, true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3((this.roundIndex - 1) * 3.4, 0, 6.8)), Math.PI);
        if (round.identity === "maya")
            this.mimic.setMayaInjuredPose();
        this.audio.falseVoice("identity", this.mimic.getRoot().position, 0.75);
        this.ui.showSubtitle(round.speaker, round.opening, 4900);
        this.presentIdentityActions();
    }
    presentIdentityActions() {
        const round = this.rounds[this.roundIndex];
        if (!round)
            return;
        const actions = [
            { id: "question", label: "PERGUNTAR" },
            { id: "inspect", label: "EXAMINAR A SALA" }
        ];
        for (const evidence of this.roundEvidence) {
            actions.push({ id: `accuse:${evidence}`, label: this.evidenceLabel(evidence) });
        }
        actions.push({ id: "attack", label: "ATACAR" });
        this.ui.showTacticalActions(actions, (action) => this.handleTacticalAction(action));
    }
    resolveAccusation(evidence, blindAttack = false) {
        const round = this.rounds[this.roundIndex];
        if (!round)
            return;
        this.ui.hideTacticalActions();
        const correct = !blindAttack && evidence === round.correctEvidence && this.roundEvidence.has(evidence);
        if (!correct) {
            this.callbacks.onPlayerDamaged(blindAttack ? 13 : 9, blindAttack ? "o corpo falso reage antes do golpe" : "a identidade errada se rompe e ataca");
            this.audio.mimicVoice();
            this.spawnAfterimages(2);
            window.setTimeout(() => this.presentIdentityActions(), 1300);
            return;
        }
        this.identityRoundsCompleted += 1;
        this.roundIndex += 1;
        this.audio.electricalBurst(this.mimic.getRoot().position);
        this.mimic.setReflectionAnomaly("blank", 1.8);
        this.ui.showSoundCaption("a máscara facial perde a forma");
        this.callbacks.onCheckpoint(this.state, this.phase);
        window.setTimeout(() => this.setupIdentityRound(), 1200);
    }
    beginTrueBodyPhase() {
        this.state = "true-body";
        this.phase = 2;
        this.health = Math.min(100, Math.max(52, this.health));
        this.stateClock = 0;
        this.attackClock = 2.2;
        this.strikeEcho = 0;
        this.mimic.setIdentity("composite", true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3(0, 0, 7)), Math.PI);
        this.setTrueBodyVisible(true);
        this.ui.showBossUI("THE MIMIC · CORPO REAL");
        this.ui.setBossHealth(this.health);
        this.ui.hideTacticalActions();
        this.audio.mimicVoice();
        this.ui.showSubtitle("The Mimic", "Vocês me ensinaram cada movimento.", 4200);
        if (!this.restoringState)
            this.callbacks.onCheckpoint(this.state, this.phase);
    }
    updateIdentityPhase(deltaSeconds) {
        const root = this.mimic.getRoot();
        root.position.y = Math.sin(this.stateClock * 1.7) * 0.04;
        if (this.stateClock > 7 && Math.floor(this.stateClock) % 9 === 0 && Math.random() < deltaSeconds * 0.8) {
            this.mimic.setReflectionAnomaly("blank", 1.4);
        }
    }
    updateTrueBodyPhase(deltaSeconds) {
        const root = this.mimic.getRoot();
        const player = this.player.collider.position;
        if (Vector3.DistanceSquared(player, this.arenaCenter) > 25 ** 2) {
            this.pendingStrike = null;
            this.charging = false;
            this.telegraph?.clear();
            this.attackClock = 1.2;
            return;
        }
        if (this.pendingStrike) {
            const strike = this.pendingStrike;
            strike.remaining -= deltaSeconds;
            // Finta: no meio do gesto ele percebe para onde você foi e refaz o golpe, com novo aviso.
            if (strike.feint && strike.remaining < strike.duration * 0.42) {
                const yaw = Math.atan2(player.x - root.position.x, player.z - root.position.z), turn = yaw - strike.facing;
                strike.feint = false;
                if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > 0.45) {
                    strike.facing = root.rotation.y = yaw;
                    strike.remaining = strike.duration * 0.72;
                    this.telegraph?.cancel(strike.mark);
                    strike.mark = this.markStrike(strike, strike.remaining);
                    this.ui.showSoundCaption("ele imitou o seu desvio", 800);
                }
            }
            if (strike.remaining <= 0) {
                const facing = strike.facing;
                const offset = player.subtract(root.position);
                const toward = Math.hypot(offset.x, offset.z);
                const inArc = offset.x * Math.sin(facing) + offset.z * Math.cos(facing) >= toward * 0.58;
                this.pendingStrike = null;
                this.strikeVisual = strike.visual ?? "sweep";
                this.strikeEcho = strike.charge ? 0 : .68;
                if (strike.charge) {
                    this.charging = true;
                    this.chargeStart.copyFrom(root.position);
                    this.chargeTarget.copyFrom(root.position.add(new Vector3(Math.sin(facing), 0, Math.cos(facing)).scale(Math.min(9, strike.reach))));
                    this.chargeProgress = 0;
                } else if (toward <= strike.reach && inArc && Math.abs(offset.y) < 2.2
                    && this.tacticalWindow <= 0 && !this.arenaCover(root.position, player)) {
                    this.callbacks.onPlayerDamaged(strike.damage, strike.caption);
                }
                this.audio.impact(0.57);
            }
            return;
        }
        if (this.charging) {
            this.chargeProgress = Math.min(1, this.chargeProgress + deltaSeconds * 1.65);
            const next = Vector3.Lerp(this.chargeStart, this.chargeTarget, this.chargeProgress ** 2);
            const blocked = this.arenaCover(root.position, next);
            if (!blocked) root.position.copyFrom(next);
            const hitsPlayer = !blocked && Vector3.DistanceSquared(root.position, player) < 2.15 ** 2
                && this.tacticalWindow <= 0 && !this.arenaCover(root.position, player);
            if (hitsPlayer) this.callbacks.onPlayerDamaged(18, "o impacto pesado atravessa a plataforma");
            if (blocked || hitsPlayer || this.chargeProgress >= 1) {
                this.charging = false;
                this.strikeEcho = .86;
                this.strikeVisual = "charge";
                this.attackClock = blocked ? 2.9 : 2.1;
                if (blocked) this.ui.showSoundCaption("o corpo composto choca-se contra a cobertura");
            }
            return;
        }
        this.repositionTowardPlayer(deltaSeconds, 1.1);
        if (this.attackClock > 0) return;
        const distance = Math.hypot(player.x - root.position.x, player.z - root.position.z);
        const dark = this.recentAttacks.slice(0, 3).some((name) => name === "darkness" || name === "echo") ? 0 : 1.6;
        const pattern = pickAttack({
            sweep: distance < 5.6 ? 3 : 0, grab: distance < 4.8 ? 2.2 : 0, hook: distance < 8 ? 2 : 0,
            charge: distance > 4.4 ? 2.6 : 0.4, darkness: dark, echo: dark
        }, this.recentAttacks);
        this.recentAttacks = [pattern, ...this.recentAttacks].slice(0, 4);
        if (pattern === "darkness") {
            this.callbacks.onArenaEvent("darkness");
            this.ui.showSoundCaption("as luzes apagam; juntas plásticas se movem no escuro");
            this.spawnAfterimages(3);
            this.offerEnvironmentWindow();
        } else if (pattern === "echo") {
            this.performDarknessReposition();
        } else {
            const { seconds, reach, damage, caption } = STRIKES[pattern];
            const duration = seconds * this.extendedWindowMultiplier;
            this.pendingStrike = { duration, remaining: duration, reach, damage, caption, facing: root.rotation.y, charge: pattern === "charge", visual: pattern,
                feint: this.health < 82 && this.extendedWindowMultiplier === 1 && Math.random() < 0.34 };
            this.pendingStrike.mark = this.markStrike(this.pendingStrike, duration);
            if (pattern === "hook") this.audio.playJesseFalseCue(root.position);
            this.ui.showSoundCaption(caption, Math.round(duration * 1000));
            // O painel só aparece nos momentos em que há algo a decidir, não a cada golpe.
            if (this.recentAttacks.length > 1 && this.recentAttacks.length % 2 === 0) this.offerEnvironmentWindow();
        }
        this.attackClock = 4.0 - Math.min(1.2, (100 - this.health) * 0.018);
    }
    markStrike(strike, seconds) {
        const { x, z } = this.mimic.getRoot().position, heading = strike.facing, floor = this.player.collider.position.y;
        return strike.charge ? this.telegraph?.lane({ x, z, heading, length: Math.min(9, strike.reach) + 1.4, width: 4.0, seconds, floor })
            : this.telegraph?.arc({ x, z, heading, radius: strike.reach, seconds, floor });
    }
    arenaCover(from, to) {
        const origin = from.add(new Vector3(0, 1.12, 0));
        const offset = to.add(new Vector3(0, 1.12, 0)).subtract(origin);
        const length = offset.length();
        if (length <= 0.005) return false;
        const ray = new Ray(origin, offset.scale(1 / length), length);
        const pick = this.scene.pickWithRay(ray, mesh => mesh.checkCollisions && mesh.isEnabled()
            && mesh !== this.player.collider && !mesh.isDescendantOf(this.mimic.getRoot()));
        return Boolean(pick?.hit && pick.distance < length - 0.03);
    }
    performDarknessReposition() {
        this.callbacks.onArenaEvent("afterimages");
        this.spawnAfterimages(4);
        const angle = Math.random() * Math.PI * 2;
        for (let i = 0; i < 12; i++) {
            const a = angle + i * Math.PI / 6;
            const point = this.arenaCenter.add(new Vector3(Math.sin(a) * 9, 0, Math.cos(a) * 9));
            if (Vector3.DistanceSquared(point, this.player.collider.position) < 5 ** 2) continue;
            const nearCover = this.player.getCollisionMeshes().some(mesh => {
                if (mesh === this.player.collider || mesh.isDescendantOf(this.mimic.getRoot())) return false;
                const {minimumWorld: min, maximumWorld: max} = mesh.getBoundingInfo().boundingBox;
                return min.y < 2.4 && max.y > .3 && min.x < point.x + 1 && max.x > point.x - 1
                    && min.z < point.z + 1 && max.z > point.z - 1 && !mesh.metadata?.shellParts;
            });
            if (nearCover) continue;
            this.positionTarget = point;
            this.mimic.getRoot().position.copyFrom(point);
            break;
        }
        this.ui.showSoundCaption("passos idênticos surgem em várias direções");
        this.offerEnvironmentWindow();
    }
    offerEnvironmentWindow() {
        // Dois recursos da arena por vez, em rodízio, além da defesa.
        const tools = [{ id: "light", label: "LUZES" }, { id: "mirror", label: "ESPELHOS" }, { id: "barrier", label: "BARREIRA" }];
        const skip = this.toolTurn++ % 3;
        this.ui.showTacticalActions([{ id: "defend", label: "DEFENDER" }, ...tools.filter((_, index) => index !== skip)],
            (action) => this.handleTacticalAction(action));
    }
    beginCollapsePhase() {
        this.state = "collapse";
        this.telegraph?.clear();
        this.pendingStrike = null;
        this.charging = false;
        this.phase = 3;
        this.health = Math.max(34, this.health);
        this.stateClock = 0;
        this.collapseDecisionClock = 0;
        this.falseObjectiveIndex = 0;
        this.ui.showBossUI("THE MIMIC · COLAPSO DE IDENTIDADE");
        this.ui.setBossHealth(this.health);
        this.callbacks.onArenaEvent("memory");
        this.audio.mimicVoice();
        this.ui.showSubtitle("Vozes", "VOCÊ JÁ ESCOLHEU. VOCÊ SEMPRE ESCOLHE O CAMINHO ERRADO.", 5200);
        if (!this.restoringState)
            this.callbacks.onCheckpoint(this.state, this.phase);
    }
    updateCollapsePhase(deltaSeconds) {
        this.collapseDecisionClock -= deltaSeconds;
        if (this.collapseDecisionClock > 0)
            return;
        this.collapseDecisionClock = 5.4 * this.extendedWindowMultiplier;
        this.falseObjectiveIndex += 1;
        const identities = ["maya", "daniel", "child", "employee", "composite"];
        this.mimic.setIdentity(identities[this.falseObjectiveIndex % identities.length] ?? "composite");
        this.callbacks.onArenaEvent("memory");
        const prompts = [
            ["protect", "PROTEGER A VOZ", "mirror", "VERIFICAR O REFLEXO"],
            ["follow", "SEGUIR O OBJETIVO", "record", "COMPARAR A GRAVAÇÃO"],
            ["attack", "ATACAR A FIGURA", "listen", "OUVIR A RESPIRAÇÃO"],
            ["light", "APAGAR AS LUZES", "restore", "RESTAURAR A LUZ"]
        ];
        const prompt = prompts[this.falseObjectiveIndex % prompts.length] ?? prompts[0];
        this.ui.setObjective(this.falseObjectiveIndex % 2 ? "SIGA MAYA ATÉ A SAÍDA." : "ATAQUE ANTES QUE ELA MUDE.");
        this.ui.showTacticalActions([
            { id: prompt[0], label: prompt[1] },
            { id: prompt[2], label: prompt[3] },
            { id: "defend", label: "DEFENDER" }
        ], (action) => this.handleTacticalAction(action));
    }
    resolveCollapseDecision(action) {
        this.ui.hideTacticalActions();
        const safe = ["mirror", "record", "listen", "restore", "defend"].includes(action);
        if (safe) {
            this.weaknessWindow = 3.6 * this.extendedWindowMultiplier;
            this.health = Math.max(0, this.health - 11);
            this.ui.setBossHealth(this.health);
            this.ui.showSoundCaption("a memória falsa perde sincronização");
            this.audio.electricalBurst(this.mimic.getRoot().position);
        }
        else {
            this.callbacks.onPlayerDamaged(12, "a ordem falsa conduz diretamente ao ataque");
            this.spawnAfterimages(2);
        }
        if (this.health <= 0)
            this.beginPostDefeat();
    }
    beginPostDefeat() {
        this.state = "post-defeat";
        this.pendingStrike = null;
        this.charging = false;
        this.phase = 4;
        this.health = 0;
        this.postDefeatClock = 0;
        this.ui.setBossHealth(0);
        this.ui.hideTacticalActions();
        this.audio.stopMusicBoxTheme();
        this.mimic.setIdentity("composite", true);
        this.setTrueBodyVisible(true);
        this.mimic.getRoot().position.copyFrom(this.arenaCenter.add(new Vector3(0, 0, 1.5)));
        this.mimic.getRoot().rotation.z = 1.34;
        this.callbacks.onArenaEvent("lights");
        if (!this.restoringState) {
            this.callbacks.onDefeated();
            this.callbacks.onCheckpoint(this.state, this.phase);
        }
    }
    updatePostDefeat(deltaSeconds) {
        this.postDefeatClock += deltaSeconds;
        this.postDefeatStopTime = this.postDefeatClock;
        const root = this.mimic.getRoot();
        const pulse = Math.sin(this.postDefeatClock * 0.72) * 0.008;
        root.scaling.x = 1 + pulse;
        root.scaling.z = 1 - pulse;
    }
    voluntaryStop(fromExit) {
        if (this.state !== "post-defeat")
            return;
        this.state = "stopped";
        this.postDefeatStopTime = Math.max(0.1, this.postDefeatClock);
        if (fromExit && this.postDefeatClock < 2.5)
            this.attemptedImmediateExit = true;
        this.ui.hideBossUI();
        this.callbacks.onStopped({
            attacks: this.postDefeatAttackCount,
            stopTime: this.postDefeatStopTime,
            inspected: this.inspectedBody,
            attemptedExit: this.attemptedImmediateExit
        });
    }
    repositionTowardPlayer(deltaSeconds, speed) {
        const root = this.mimic.getRoot();
        const toward = this.player.collider.position.subtract(root.position);
        toward.y = 0;
        const distance = toward.length();
        if (distance > 4.6) {
            // Dá a volta nas barreiras por um caminho de verdade; o desvio curto fica de reserva.
            const route = this.walker.next(navigationFor(this.scene, this.player), root.position, this.player.collider.position, deltaSeconds, { radius: 0.8, limit: 1500 });
            const heading = route ? new Vector3(route.x - root.position.x, 0, route.z - root.position.z).normalize()
                : steerAround(this, toward.normalizeToNew(), dir => !this.arenaCover(root.position, root.position.add(dir.scale(1.45))));
            const next = root.position.add(heading.scale(Math.min(distance - 4.6, deltaSeconds * speed)));
            if (!this.arenaCover(root.position, next)) root.position.copyFrom(next);
        }
        else if (distance < 3.4 && distance > 0.1) {
            // Recupera o espaço depois de investir, para o corpo e os braços ficarem à vista.
            const back = root.position.subtract(toward.normalizeToNew().scale(deltaSeconds * 1.9));
            if (!this.arenaCover(root.position, back)) root.position.copyFrom(back);
        }
        if (distance > 0.1) {
            const turn = Math.atan2(toward.x, toward.z) - root.rotation.y;
            root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-deltaSeconds * 6));
        }
    }
    setTrueBodyVisible(visible) {
        if (visible) poseMimicStageEmergence(this.stageRig,1);
        else this.trueBodyRoot.setEnabled(false);
    }
    animateTrueBody(deltaSeconds) {
        if (!this.trueBodyRoot.isEnabled() || this.mimic.revealing || this.mimic.previewRevealActive) return;
        this.foundationTime += Math.max(0, deltaSeconds);
        const down = this.state === "post-defeat" || this.state === "stopped" || this.state === "complete";
        const openingClock = this.state === "true-body" ? clamp01(this.stateClock/1.35) : 1;
        if (openingClock < 1 && !this.pendingStrike && !this.charging) {
            poseMimicStageEmergence(this.stageRig,.43 + .57*openingClock,Boolean(this.settings.reducedCameraShake));
            return;
        }
        const opening = 1;
        const strike = this.pendingStrike;
        if (strike) {
            this.poseStrike(this.foundationTime, strike.visual ?? "sweep",
                smooth(1 - strike.remaining / strike.duration), 0, opening, down);
        } else if (this.charging) {
            this.poseStrike(this.foundationTime, "charge", .44, .82, opening, down);
        } else if (this.strikeEcho > 0 && !down) {
            this.strikeEcho = Math.max(0,this.strikeEcho - deltaSeconds);
            const recovery = this.strikeEcho / (this.strikeVisual === "charge" ? .86 : .68);
            this.poseStrike(this.foundationTime, this.strikeVisual, 0, smooth(recovery), opening, down);
        } else {
            this.poseStrike(this.foundationTime, "sweep", 0, 0, opening, down);
        }
    }
    poseCombatPreview(time, mode = "sweep") {
        const pattern = mode === "recover" ? "charge" : mode;
        if (mode === "recover") {
            this.poseStrike(time, pattern, 0, smooth(1 - (time % 2.7) / 1.1), 1, false);
            return;
        }
        const p = time % 3.3;
        this.poseStrike(time, pattern, p < 1.25 ? smooth((p - .33) / .92) : 0,
            p >= 1.25 ? smooth(1 - (p - 1.25) / .91) : 0, 1, false);
    }
    poseStrike(time, mode, windup, release, opened, down) {
        const breathe = Math.sin(time * 1.35) * (down ? .009 : .04);
        for (const { side, shoulder, elbow, hook } of this.supportRigs) {
            const right = side > 0;
            let lift = 0, opening = 0, fold = 0, reach = 0;
            if (mode === "sweep") {
                opening = .59*windup - .30*release;
                lift = -.23*windup - .68*release;
                fold = -side*.28*windup + side*.15*release;
                reach = -.30*release;
            } else if (mode === "grab") {
                opening = .24*windup - .52*release;
                lift = -.40*windup - .67*release;
                fold = side*.42*windup - side*.16*release;
                reach = -.54*release;
            } else if (mode === "hook") {
                opening = (right?.52:-.12)*windup + (right?.15:-.10)*release;
                lift = (right?-.60:.08)*windup - (right?.92:.22)*release;
                fold = (right?.62:-.11)*windup;
                reach = (right?-.72:-.13)*release;
            } else {
                opening = -.21*windup + .18*release;
                lift = .34*windup - .84*release;
                fold = side*.21*windup;
                reach = -.48*release;
            }
            shoulder.rotation.set(lift + breathe + (1-opened)*.64, 0,
                side*((right?1.04:.78)*opened + opening + (down?-.28:0)));
            elbow.rotation.set(.17 + reach - (1-opened)*.45,
                side*(.12+.18*release),
                -side*((right?.84:.64)*opened) + fold);
            const pinch = mode === "grab" ? .30*windup - .43*release : .17*windup - .27*release;
            hook.rotation.set(pinch, side*.07*release, side*.10*windup);
        }
        for (const { face, z, roll, side, jaw } of this.faces) {
            const phase = time * 1.1 + side * 1.4;
            face.rotation.y = Math.sin(phase) * (down?.033:.19) + side*(.19*windup-.21*release);
            face.rotation.x = .13*windup - .25*release + (1-opened)*.55;
            face.rotation.z = roll + Math.sin(phase * .78) * (down?.013:.07);
            face.position.z = z + (opened-1)*.15 + breathe + .10*release;
            if (jaw) jaw.rotation.x = down ? -.026 : -.18*windup + .31*release + breathe*.44;
        }
        if (this.mimic.identity === "composite" && !this.mimic.revealing && !down) {
            const hook = mode === "hook";
            this.mimic.head.rotation.z = (hook ? .22 : -.17)*windup + .13*release + breathe;
            this.mimic.torso.rotation.z = -.1*windup + .12*release;
            this.mimic.limbs.leftArm.rotation.z = -.21 - .48*windup + .12*release;
            this.mimic.limbs.rightArm.rotation.z = .30 + (hook?.60:.47)*windup - .15*release;
            this.mimic.limbs.leftArm.rotation.x = -.22*windup - .54*release;
            this.mimic.limbs.rightArm.rotation.x = -.39*windup - (hook?.92:.61)*release;
        }
    }
    spawnAfterimages(count) {
        this.clearAfterimages();
        for (let index = 0; index < count; index += 1) {
            const root = new TransformNode(`mimic-afterimage-${index}`, this.scene);
            const angle = (index / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.5;
            root.position.copyFrom(this.arenaCenter.add(new Vector3(Math.sin(angle) * (5 + index), 0, Math.cos(angle) * (5 + index))));
            const parts = [];
            const torso = taperedLimb(`mimic-after-torso-${index}`, this.scene, 2.8, 0.48);
            torso.parent = root;
            torso.position.y = 3;
            torso.material = this.ghostMaterial();
            torso.visibility = 0.2;
            torso.isPickable = false;
            parts.push(torso);
            const head = MeshBuilder.CreateSphere(`mimic-after-head-${index}`, { diameter: 0.9, segments: 8 }, this.scene);
            head.parent = root;
            head.position.y = 4.75;
            head.material = this.ghostMaterial();
            head.visibility = 0.18;
            head.isPickable = false;
            parts.push(head);
            this.afterimages.push({ root, parts, life: 2.8 + index * 0.25 });
        }
    }
    // Vulto sem iluminação: some no escuro e custa uma fração do vidro que havia aqui.
    ghostMaterial() {
        if (!this.ghost) {
            this.ghost = new StandardMaterial("mimic-afterimage", this.scene);
            this.ghost.disableLighting = true;
            this.ghost.diffuseColor = this.ghost.specularColor = Color3.Black();
            this.ghost.emissiveColor = new Color3(0.30, 0.34, 0.40);
            this.ghost.alpha = 0.55;
        }
        return this.ghost;
    }
    updateAfterimages(deltaSeconds) {
        for (let index = this.afterimages.length - 1; index >= 0; index -= 1) {
            const after = this.afterimages[index];
            after.life -= deltaSeconds;
            after.root.position.y = Math.sin(performance.now() * 0.003 + index) * 0.08;
            after.parts.forEach((part) => part.visibility = Math.max(0, after.life / 8));
            if (after.life <= 0) {
                after.parts.forEach((part) => part.dispose());
                after.root.dispose();
                this.afterimages.splice(index, 1);
            }
        }
    }
    clearAfterimages() {
        this.afterimages.forEach((after) => {
            after.parts.forEach((part) => part.dispose());
            after.root.dispose();
        });
        this.afterimages.length = 0;
    }
    evidenceLabel(evidence) {
        const labels = {
            "wrong-memory": "ACUSAR: MEMÓRIA ERRADA",
            "mirrored-hand": "ACUSAR: GESTO ESPELHADO",
            "shared-breath": "ACUSAR: RESPIRAÇÃO IDÊNTICA",
            "missing-reflection": "ACUSAR: REFLEXO AUSENTE",
            "mixed-clothing": "ACUSAR: ROUPA DE OUTRA VÍTIMA",
            "wrong-injury": "ACUSAR: FERIMENTO INVERTIDO",
            "delayed-expression": "ACUSAR: EXPRESSÃO ATRASADA",
            "impossible-position": "ACUSAR: POSIÇÃO IMPOSSÍVEL"
        };
        return labels[evidence];
    }
}
