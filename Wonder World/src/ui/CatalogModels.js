import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { FireSystem } from "../systems/FireSystem.js";
import { animateTorchFlame } from "../systems/TorchFlame.js";
import { ConstructionMode } from "../systems/ConstructionMode.js";
import { createInteriorProp } from "../world/InteriorDressing.js";
import { makeTorchHand } from "../entities/PlayerHand.js";
import { PlushEnemy } from "../entities/PlushEnemy.js";
import { BodyBoss } from "../entities/BodyBoss.js";
import { MannequinSystem } from "../entities/MannequinSystem.js";
import { JesseSystem } from "../entities/JesseSystem.js";
import { MimicEntity } from "../entities/MimicEntity.js";
import { MimicBoss } from "../entities/MimicBoss.js";
import { NoahCompanion } from "../entities/NoahCompanion.js";
import { Chapter3World, CHAPTER3_ITEMS } from "../world/Chapter3World.js";
import { CHAPTER2_ITEMS } from "../world/Chapter2World.js";
import { CHAPTER4_ITEMS } from "../world/Chapter4World.js";
import { CHAPTER5_ITEMS } from "../world/Chapter5World.js";
import { ITEM_CATALOG } from "../world/WorldBuilder.js";

const fire = { register() {} };
const player = { collider: { position: Vector3.Zero() } };
const audio = { mimicVoice() {} };
const ease = (time, period = 3.4) => {
    const phase = time % period / period;
    const step = Math.max(0, Math.min(1, Math.min(phase * 4, (1 - phase) * 4)));
    return step * step * (3 - 2 * step);
};

function structure(type, scene, materials) {
    const builder = Object.assign(Object.create(ConstructionMode.prototype), { scene, materials, interaction: { register() {} } });
    const record = { id: "catalog", type, position: [0,0,0], rotation: [0,0,0], scaling: [1,1,1], properties: {} };
    const runtime = builder.createCustomObject(record);
    const hinges = runtime.nodes.filter(node => node.name.includes("hinge") || node.name.includes("cabinet-pivot"));
    return { pose(time, clip) {
        const opened = clip === "Aberto" ? 1 : clip === "Abrir e fechar" ? ease(time, 4) : 0;
        for (const [index, hinge] of hinges.entries()) {
            if (type === "chest") hinge.rotation.x = opened * -Math.PI * 0.62;
            else hinge.rotation.y = opened * Math.PI * (type === "cabinet" && index === 0 ? 0.55 : -0.52);
        }
    } };
}

function torch(scene, materials, equipped) {
    const torchRoot = new TransformNode("catalog-torch", scene);
    torchRoot.position.y = 0.56;
    const rig = { scene, materials, torchRoot, torchLight: {} };
    FireSystem.prototype.createTorchVisuals.call(rig);
    if (equipped) makeTorchHand(scene, materials, torchRoot);
    return { pose(time, clip) {
        const lit = clip !== "Apagada" && clip !== "Em repouso"
            && (clip !== "Acender e apagar" || time % 4 > 1.1);
        rig.torchFlame.setEnabled(lit);
        if (lit) animateTorchFlame(rig.torchFlame, time, 0.05 * Math.sin(time * 5));
        const pace = clip === "Correr com a tocha" ? 10 : clip === "Caminhar com a tocha" ? 5 : 0;
        torchRoot.position.y = 0.56 + Math.sin(time * pace) * (pace > 5 ? 0.07 : 0.035);
        torchRoot.rotation.z = Math.sin(time * pace * 0.5) * 0.15;
    } };
}

function plush(kind, scene, materials) {
    const actor = new PlushEnemy(scene, materials, fire, player, audio, {
        position: Vector3.Zero(), name: "catalog-plush", kind, variant: kind === "watcher" ? 2 : kind === "bruiser" ? 5 : 0
    });
    return { pose(time, clip) {
        const phase = time % 3.3;
        const leap = clip === "Preparar e investir" && phase >= 1.3 && phase <= 2.1 ? Math.sin((phase - 1.3) / 0.8 * Math.PI) : 0;
        const warning = clip === "Preparar e investir" && phase < 1.3 ? phase / 1.3 : 0;
        actor.root.position.y = leap * (kind === "crawler" ? 0.36 : 0.23);
        actor.root.rotation.x = warning * 0.26 - leap * 0.11;
        actor.root.rotation.z = clip === "Aproximação" ? Math.sin(time * 8) * 0.09 : 0;
        actor.head.rotation.z = Math.sin(time * 2.7) * 0.09 - warning * 0.19;
        actor.stuffing.setEnabled(clip === "Rasgo exposto");
    } };
}

function mannequin(scene, materials, charred) {
    const system = new MannequinSystem(scene, materials, player, audio, {}, fire,
        [{ position: Vector3.Zero() }], () => {}, 6);
    system.setChapterEnabled(false);
    const actor = system.actors[0];
    actor.root.setEnabled(true);
    if (charred) for (const mesh of actor.skinMeshes) mesh.material = materials.solid(
        "catalog-charred-porcelain", new Color3(0.28, 0.22, 0.18), 0.75);
    return { pose(time, clip) {
        const gait = clip === "Perseguir" ? Math.sin(time * 7) * 0.7 : 0;
        const windup = clip === "Preparar golpe" ? ease(time, 2.8) : 0;
        actor.leftArm.rotation.x = gait - windup * 0.98;
        actor.rightArm.rotation.x = -gait - windup * 0.68;
        actor.leftLeg.rotation.x = -gait * 0.8;
        actor.rightLeg.rotation.x = gait * 0.8;
        actor.head.rotation.z = -0.18 + windup * 0.26;
    } };
}

function jesse(scene, materials) {
    const actor = new JesseSystem(scene, materials, player, audio, {}, { subscribe() {} }, {});
    actor.collider.position.y = 2.35;
    actor.collider.setEnabled(true);
    return { pose(time, clip) {
        actor.setFoldedPose(clip === "Sair da caixa" ? 1 - ease(time, 5) : 0);
        actor.gait = time * 8.5;
        actor.state = clip === "Perseguir" ? "chasing" : "emerging";
        actor.stateElapsed = time;
        actor.animateRig(0.05);
        if (clip === "Alcançar") actor.rightArm.root.rotation.x = -ease(time, 3.3) * 1.48;
    } };
}

function body(scene, materials) {
    const actor = new BodyBoss(scene, materials, player, fire, audio, {}, {});
    actor.root.position.set(0, 1.1, 0);
    actor.root.setEnabled(true);
    return { pose(time, clip) {
        actor.head.rotation.z = Math.sin(time * 1.4) * 0.07;
        actor.head.rotation.x = clip === "Atordoado" ? -0.46 : 0;
        const tell = ease(time, 3.3);
        for (const [index, arm] of actor.arms.entries()) {
            const side = index < 2 ? -1 : 1;
            arm.rotation.z = side * (index % 2 ? 0.38 : 0.66) + (clip === "Varredura" ? tell * side * 0.30 : 0);
            arm.rotation.x = clip === "Varredura" ? -tell * 1.1 + index % 2 * tell * 0.34
                : clip === "Investida" ? -0.36 * tell : Math.sin(time * 1.9 + index) * 0.12;
        }
        actor.seam.setEnabled(clip === "Atordoado");
    } };
}

function gas(scene, materials) {
    const context = { scene, materials };
    const enemy = Chapter3World.prototype.createMiniboss.call(context, new Vector3(0, 1.5, 0));
    context.miniboss = enemy;
    enemy.root.setEnabled(true);
    return { pose(time, clip) {
        enemy.stateElapsed = time;
        const swing = clip === "Preparar e golpear" ? time % 3.2 : 0;
        Chapter3World.prototype.poseMiniboss.call(context,
            swing > 0 && swing < 1.12 ? swing / 1.12 : 0,
            swing >= 1.12 && swing < 2.1 ? 1 - (swing - 1.12) / 0.98 : 0,
            clip === "Marcha" ? 1 : 0);
    } };
}

function mimic(scene, materials) {
    const actor = new MimicEntity(scene, materials, audio);
    const boss = new MimicBoss(scene, actor, materials, player, fire, audio, {}, {}, Vector3.Zero(), {});
    actor.setVisible(true);
    let previous = "";
    let clock = 0;
    return { reset() { previous = ""; }, pose(time, clip) {
        const reveal = clip === "Revelação";
        const key = clip + (reveal ? Math.floor(time / 7.2) : "");
        if (key !== previous || time < clock) {
            previous = key;
            actor.revealing = false;
            actor.revealProgress = 0;
            actor.root.scaling.y = actor.neck.scaling.y = 1;
            actor.head.position.y = 5.65;
            actor.victimFragments.forEach(mesh => mesh.isVisible = false);
            actor.setIdentity(clip === "Corpo real" ? "composite" : "maya", true);
            boss.setTrueBodyVisible(clip === "Corpo real");
            if (reveal) actor.startReveal(() => boss.setTrueBodyVisible(true));
        }
        const dt = Math.max(0, Math.min(0.10, time - clock));
        actor.update(dt);
        boss.animateTrueBody(dt);
        clock = time;
    } };
}

function noah(scene, materials) {
    const actor = new NoahCompanion(scene, materials, player, audio);
    actor.root.setEnabled(true);
    return { pose(time, clip) {
        const gait = clip === "Andar" ? Math.sin(time * 6) * 0.48 : 0;
        actor.leftArm.rotation.x = -gait;
        actor.rightArm.rotation.x = gait;
        actor.leftLeg.rotation.x = gait * 0.8;
        actor.rightLeg.rotation.x = -gait * 0.8;
    } };
}

function itemPreview(item, scene, materials) {
    const root = new TransformNode("catalog-item", scene);
    const id = item.id.toLowerCase();
    const metal = materials.get("metal", 6);
    const label = materials.solid("catalog-item-latch", new Color3(0.51, 0.29, 0.17), 0.72);
    const box = (name, dimensions, x, y, z, material = metal) => {
        const mesh = MeshBuilder.CreateBox(name, dimensions, scene);
        mesh.parent = root;
        mesh.position.set(x,y,z);
        mesh.material = material;
        return mesh;
    };
    if (id.includes("fuel")) {
        box("can", { width: 0.57, height: 0.64, depth: 0.27 }, 0, 0.35, 0, label);
        box("cap", { width: 0.13, height: 0.08, depth: 0.15 }, -0.19, 0.704, 0);
        box("handle", { width: 0.24, height: 0.065, depth: 0.105 }, 0.10, 0.745, 0);
        box("metal-rib", { width: 0.39, height: 0.035, depth: 0.028 }, 0, 0.35, -0.148).rotation.z = 0.51;
    } else if (/card|reel|archive|record|document|token/.test(id)) {
        box("archive-piece", { width: 0.63, height: 0.43, depth: 0.079 }, 0, 0.39, 0).rotation.z = 0.17;
        box("archive-label", { width: 0.34, height: 0.16, depth: 0.025 }, 0.038, 0.41, -0.052, label).rotation.z = 0.17;
    } else if (/club|crowbar|crank/.test(id)) {
        const shaft = MeshBuilder.CreateCylinder("tool-shaft", { height: 0.91, diameterTop: 0.114, diameterBottom: 0.061, tessellation: 8 }, scene);
        shaft.parent = root;
        shaft.material = metal;
        shaft.position.y = 0.49;
        shaft.rotation.z = -0.27;
        box("tool-grip", { width: 0.103, height: 0.23, depth: 0.103 }, -0.08, 0.21, 0, label).rotation.z = -0.27;
    } else if (/kit|aid|bandage|armor/.test(id)) {
        box("pouch-body", { width: 0.57, height: 0.49, depth: 0.32 }, 0, 0.27, 0, label);
        for (const x of [-0.16, 0.16]) box("pouch-strap", { width: 0.085, height: 0.51, depth: 0.34 }, x, 0.28, 0);
    } else {
        const part = MeshBuilder.CreateCylinder("machine-component", { height: 0.45, diameterTop: 0.38, diameterBottom: 0.49, tessellation: 8 }, scene);
        part.parent = root;
        part.position.y = 0.28;
        part.material = metal;
        box("contact", { width: 0.14, height: 0.12, depth: 0.16 }, 0, 0.55, 0, label);
    }
    return { pose(time, clip) {
        root.rotation.y = clip === "Inspecionar" ? time * 0.63 : 0;
        root.position.y = clip === "Coletar" ? ease(time, 3.1) * 0.22 : 0;
    } };
}

const asset = (id,name,category,description,height,clips,build,front = -1) => ({ id,name,category,description,height,clips,build,front });
const fixture = (id,name,description,height) => asset(id,name,"Cenário",description,height,[],
    (scene, materials) => { createInteriorProp(scene, materials, "catalog-" + id, id); return {}; });
const structures = [["cabinet","Armário metálico",3.18],["chest","Baú de madeira",1.4],["door","Porta de serviço",3.25]];
const items = { ...ITEM_CATALOG, ...CHAPTER2_ITEMS, ...CHAPTER3_ITEMS, ...CHAPTER4_ITEMS, ...CHAPTER5_ITEMS };
export const assets = [
    ...structures.map(([id,name,height]) => asset(id,name,"Cenário","Estrutura com dobradiças funcionais.",height,
        ["Abrir e fechar","Fechado","Aberto"],(scene,materials) => structure(id,scene,materials))),
    fixture("vent","Grelha de ventilação","Aletas de metal corroído e marcas de infiltração.",1.3),
    fixture("junction","Quadro elétrico","Caixa de serviço com chaves e indicador âmbar.",1.57),
    fixture("notice","Quadro de avisos","Papéis desbotados e carimbo de inspeção.",1.45),
    fixture("safety-case","Nicho de extintor","Compartimento de emergência com visor aberto.",1.45),
    asset("torch-model","Tocha","Itens","A tocha improvisada e sua chama.",1.1,
        ["Chama acesa","Apagada","Acender e apagar"],(scene,materials) => torch(scene,materials,false)),
    asset("player","Jogador","Jogador","Mão e equipamento em primeira pessoa, com o balanço da caminhada e da corrida.",1.24,
        ["Caminhar com a tocha","Correr com a tocha","Em repouso"],(scene,materials) => torch(scene,materials,true),1),
    asset("noah","Noah","Jogador","Companheiro da campanha, em repouso ou andando.",3.4,["Andar","Repouso"],noah,1),
    ...[["crawler","Rastejante",1.73],["watcher","Vigia",2],["bruiser","Costurado",1.85]].map(([kind,name,height]) =>
        asset(kind,name,"Inimigos","Pelúcia deformada, com preparação para o bote e costuras rasgadas.",height,
            ["Preparar e investir","Aproximação","Rasgo exposto"],(scene,materials) => plush(kind,scene,materials))),
    asset("mannequin","Manequim","Inimigos","Porcelana rachada e juntas expostas. Imóvel sob observação.",2.6,
        ["Repouso","Perseguir","Preparar golpe"],(scene,materials) => mannequin(scene,materials,false),1),
    asset("mannequin-burned","Manequim queimado","Inimigos","Variação de porcelana escurecida após o incêndio.",2.6,
        ["Perseguir","Repouso","Preparar golpe"],(scene,materials) => mannequin(scene,materials,true),1),
    ...[["mob-plush","Pelúcia do editor",2.15],["mob-mannequin","Manequim do editor",2.62],["mob-creature","Criatura do editor",2.38]]
        .map(([id,name,height]) => asset(id,name,"Inimigos","Inimigo que pode ser inserido no modo Construção.",height,[],
            (scene, materials) => structure(id,scene,materials),1)),
    asset("body","Body","Chefes","Mascote de quatro braços com varredura, investida e costuras vulneráveis.",9.8,
        ["Varredura","Investida","Atordoado","Repouso"],body,1),
    asset("jesse","Jesse","Chefes","Figura articulada que se desdobra antes da perseguição.",8.5,
        ["Sair da caixa","Perseguir","Alcançar","Repouso"],jesse,1),
    asset("experiment","Experimento de manutenção","Chefes","Traje de proteção com respirador e preparação para o golpe.",4.3,
        ["Preparar e golpear","Marcha","Repouso"],gas,1),
    asset("mimic","The Mimic","Chefes","Disfarce, revelação e corpo composto com máscaras e braços adicionais.",7.5,
        ["Revelação","Corpo real","Disfarce"],mimic,1),
    ...Object.values(items).filter(item => item.id !== "torch" && item.id !== "replacementTorch").map(item =>
        asset(item.id,item.name,"Itens",item.description + " Modelo de referência do inventário.",0.98,
            ["Inspecionar","Coletar","Repouso"],(scene,materials) => itemPreview(item,scene,materials)))
];
