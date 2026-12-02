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
import { createMaintenanceExperimentRig, poseMaintenanceExperimentRig, CHAPTER3_ITEMS } from "../world/Chapter3World.js";
import { CHAPTER2_ITEMS } from "../world/Chapter2World.js";
import { CHAPTER4_ITEMS } from "../world/Chapter4World.js";
import { CHAPTER5_ITEMS } from "../world/Chapter5World.js";
import { ITEM_CATALOG } from "../world/WorldBuilder.js";
import { createCatalogItem } from "./CatalogItemModels.js";
import { sceneryAssets } from "./CatalogScenery.js";
import { buildJesseBox, JESSE_BOX_EMERGENCE_SECONDS } from "../world/JesseBox.js";
import { CHEST_OPEN_ANGLE } from "../world/ChestDetails.js";

const fire = { register() {} };
const player = { collider: { position: Vector3.Zero() } };
const audio = { mimicVoice() {} };
const ease = (time, period = 3.4) => {
    const phase = time % period / period;
    const step = Math.max(0, Math.min(1, Math.min(phase * 4, (1 - phase) * 4)));
    return step * step * (3 - 2 * step);
};

const smooth = value => {
    const p = Math.max(0, Math.min(1, value));
    return p * p * (3 - 2 * p);
};

function attackBeat(time, anticipate, strike, recover, pause=.62) {
    const t=time%(anticipate+strike+recover+pause);
    if (t<anticipate) return ["windup",t/anticipate];
    if (t<anticipate+strike) return ["strike",(t-anticipate)/strike];
    if (t<anticipate+strike+recover) return ["recover",(t-anticipate-strike)/recover];
    return ["idle",0];
}

function hingeProgress(time, clip) {
    if (clip === "Aberto") return 1;
    if (clip === "Abrir uma vez") return smooth(time / 0.68);
    if (clip !== "Abrir e fechar") return 0;
    const phase = time % 4.1;
    return phase < 1.75 ? smooth(phase / 0.68) : 1 - smooth((phase - 1.75) / 0.8);
}

function structure(type, scene, materials) {
    const builder = Object.assign(Object.create(ConstructionMode.prototype), { scene, materials, interaction: { register() {} } });
    const record = { id: "catalog", type, position: [0,0,0], rotation: [0,0,0], scaling: [1,1,1], properties: {} };
    const runtime = builder.createCustomObject(record);
    const hinges = runtime.nodes.filter(node => node.name.includes("hinge") || node.name.includes("cabinet-pivot"));
    return { duration:clip=>clip==="Abrir uma vez" ? .68 : 0, pose(time, clip) {
        const opened = hingeProgress(time, clip);
        for (const [index, hinge] of hinges.entries()) {
            if (type === "chest") hinge.rotation.x = opened * CHEST_OPEN_ANGLE;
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
        const step=time*pace;
        const run=pace>5;
        torchRoot.position.set(Math.sin(step*.5)*(run?.055:.024),
            .56+(1-Math.cos(step))*(run?.040:.019),Math.sin(step)*(run?.043:.016));
        torchRoot.rotation.set(Math.sin(step)*(run?.115:.047),
            Math.sin(step*.5)*(run?.06:.02),Math.sin(step*.5)*(run?.14:.065));
    } };
}

function plush(kind, scene, materials) {
    const actor = new PlushEnemy(scene, materials, fire, player, audio, {
        position: Vector3.Zero(), name: "catalog-plush", kind, variant: kind === "watcher" ? 2 : kind === "bruiser" ? 5 : 0
    });
    return {
        duration:clip=>clip==="Sob observação" ? 3.3 : 0,
        pose(time,clip) {
            if(clip==="Sob observação") actor.posePreview(Math.min(.83,time),"Aproximação");
            else actor.posePreview(time,clip);
        }
    };
}

function mannequin(scene, materials, charred) {
    const system = new MannequinSystem(scene, materials, player, audio, {}, fire,
        [{ position: Vector3.Zero() }], () => {}, 6);
    system.setChapterEnabled(false);
    const actor = system.actors[0];
    actor.root.setEnabled(true);
    if (charred) {
        const fired = materials.solid("catalog-charred-porcelain", new Color3(.50,.38,.28), .91);
        for (const [part,mesh] of actor.skinMeshes.entries()) {
            const colors=mesh.getVerticesData("color");
            const points=mesh.getVerticesData("position");
            if (colors && points) {
                const baked=colors.slice();
                for (let i=0;i<points.length;i+=3) {
                    // Localized smoke at the joints and a jagged heat gradient
                    // across the panels. Ordinary porcelain stays untouched.
                    const x=points[i], y=points[i+1], z=points[i+2];
                    const roughness=Math.sin(x*19+z*17+part*.8)*.32+Math.cos(y*8-z*10)*.18;
                    const soot=smooth(.48+roughness+(part%2-.5)*.40-y*.45);
                    const k=i/3*4;
                    baked[k]*=1-soot*.66;
                    baked[k+1]*=1-soot*.76;
                    baked[k+2]*=1-soot*.81;
                }
                mesh.makeGeometryUnique();
                mesh.setVerticesData("color",baked);
            }
            mesh.material=fired;
        }
    }
    return { duration:clip=>clip==="Sob observação" ? 3.3 : 0, pose(time, clip) {
        const observed=clip==="Sob observação";
        const running=observed || clip==="Perseguir";
        const crawling=clip==="Rastejar";
        if(observed)time=Math.min(time,.83);
        const [beat,p] = attackBeat(time,.96,.25,.94);
        const attack = clip === "Preparar golpe";
        const windup = !attack || beat === "idle" ? 0 : beat === "windup" ? smooth(p) : beat === "strike" ? 1-p : 0;
        const impact = !attack ? 0 : beat === "strike" ? smooth(p) : beat === "recover" ? 1-smooth(p) : 0;
        const state = crawling ? "crawler" : running ? "running" : windup+impact > 0 ? "stalking" : "dormant";
        system.poseActor(actor, 2, state, time * (running ? 8.6 : 5.4),
            running || crawling ? 1 : 0, windup, windup*.16, -windup*.1, impact);
    } };
}

function jesse(scene, materials) {
    const actor = new JesseSystem(scene, materials, player, audio, {}, { subscribe() {} }, {});
    actor.collider.position.y = 0;
    actor.collider.setEnabled(true);
    const box=buildJesseBox(scene,materials);
    const lead=.41;
    return {cameraTargetX:-1.16,cameraRadiusScale:1.10,
        duration:clip=>clip==="Sair da caixa" ? lead+JESSE_BOX_EMERGENCE_SECONDS+.87 : 0,pose(time,clip) {
        const emergence=clip==="Sair da caixa", closed=clip==="Caixa fechada";
        const elapsed=emergence?Math.max(0,time-lead):0;
        box.root.setEnabled(emergence||closed);
        actor.collider.setEnabled(!closed&&(!emergence||elapsed>=.20));
        let state="searching",strength=1;
        if (emergence||closed) {
            box.poseRelease(elapsed);
            state="emerging";
            strength=Math.min(1,elapsed/JESSE_BOX_EMERGENCE_SECONDS);
        } else if (clip === "Perseguir") state="chasing";
        else if (clip === "Escutar") state="listening";
        else if (clip === "Alcançar") {
            state="reaching";
            const [beat,p]=attackBeat(time,.92,.28,1.08);
            strength=beat==="windup" ? .20*smooth(p) : beat==="strike" ? .2+.8*smooth(p) : beat==="recover" ? 1-smooth(p) : 0;
        }
        actor.applyVisualPose(time,state,time*(state==="chasing"?8.8:4.7),strength,1);
    } };
}

function body(scene, materials) {
    const actor = new BodyBoss(scene, materials, player, fire, audio, {}, {});
    actor.root.position.set(0, 1.1, 0);
    actor.root.setEnabled(true);
    const typeByClip={"Varredura":"sweep","Investida":"charge","Arremesso":"volley","Atordoado":"stunned"};
    return { pose(time, clip) {
        const type=typeByClip[clip] ?? "idle";
        const [stage,progress]=attackBeat(time, type==="charge"?1.22:1.06, type==="volley"?.24:.29,1.08);
        actor.applyVisualPose(time,stage==="idle" && type!=="stunned" ? "idle" : type,progress,stage);
        actor.seam.setEnabled(type==="stunned");
    } };
}

function gas(scene, materials) {
    const root=new TransformNode("catalog-experiment",scene);
    root.position.y=1.5;
    const rig=createMaintenanceExperimentRig(scene,materials,root);
    return { duration:clip=>clip==="Colapso" ? 2.5 : 0, pose(time,clip) {
        const [beat,p]=attackBeat(time,1.20,.21,1.30);
        const attack=clip==="Preparar e golpear";
        poseMaintenanceExperimentRig(rig,time,{
            stride:clip==="Marcha"?1:0,
            windup:!attack ? 0 : beat==="windup" ? p : beat==="strike" ? 1-smooth(p) : 0,
            recovery:!attack ? 0 : beat==="strike" ? smooth(p) : beat==="recover" ? 1-smooth(p) : 0,
            stagger:clip==="Atordoado" ? ease(time,2.9) : 0,
            death:clip==="Colapso" ? smooth((time-.30)/1.8) : 0
        });
    } };
}

function mimic(scene, materials, options={}) {
    const actor=new MimicEntity(scene,materials,audio);
    const boss=new MimicBoss(scene,actor,materials,player,fire,audio,{},{},Vector3.Zero(),{});
    const attacks={"Varredura":"sweep","Agarrar":"grab","Gancho":"hook","Investida":"charge","Recuperar":"recover"};
    actor.setVisible(true);
    let previous="";
    let clock=0;
    return {
        duration:clip=>clip==="Revelação" ? 6.8 : 0,
        reset() { previous=""; clock=0; },
        pose(time,clip) {
            const reveal=clip==="Revelação";
            const attack=attacks[clip];
            const real=clip==="Corpo real" || Boolean(attack);
            if(clip!==previous || (!reveal && time<clock)){
                actor.resetRevealPose();
                actor.setVisible(true);
                actor.setIdentity(real?"composite":"maya",true);
                boss.setTrueBodyVisible(real);
                previous=clip;
                clock=0;
            }
            if(reveal) {
                // No tick accumulation or live encounter callback: a slider
                // click can seek either direction and reach the exact pose.
                actor.poseRevealPreview(time,Boolean(options.reduceMotion));
            } else {
                const dt=Math.max(0,Math.min(.18,time-clock));
                actor.update(dt);
                if(attack) boss.poseCombatPreview(time,attack);
                else boss.animateTrueBody(dt);
            }
            clock=time;
        }
    };
}

function noah(scene, materials) {
    const actor = new NoahCompanion(scene, materials, player, audio);
    actor.root.setEnabled(true);
    return { pose(time, clip) { actor.posePreview(time, clip); } };
}

function itemPreview(item, scene, materials) {
    const root = createCatalogItem(item.id, scene, materials);
    const {min,max}=root.getHierarchyBoundingVectors(true);
    const center=min.add(max).scale(.5);
    const pivot=new TransformNode("catalog-object-grip",scene);
    pivot.position.copyFrom(center);
    root.parent=pivot;
    root.position.copyFrom(center.negate());
    return { pose(time, clip) {
        pivot.position.copyFrom(center);
        pivot.rotation.set(0,0,0);
        if (clip === "Inspecionar") {
            pivot.rotation.y=time*.54;
        } else if (clip === "Coletar") {
            const t=time%3.4, raise=smooth((t-.23)/.43)*(1-smooth((t-1.78)/.74));
            pivot.position.y+=raise*.30;
            pivot.position.x+=raise*.039;
            pivot.rotation.z=raise*.20;
            pivot.rotation.x=-raise*.16;
        }
    } };
}

const asset = (id,name,category,description,height,clips,build,front = -1) => ({ id,name,category,description,height,clips,build,front });
const fixture = (id,name,description,height,clips=[]) => asset(id,name,"Cenário",description,height,clips,
    (scene, materials) => {
        const rig=createInteriorProp(scene,materials,"catalog-"+id,id);
        return { fitOnBase:true,pose:rig.metadata.poseCatalog };
    });
const structures = [
    ["cabinet", "Armário metálico", 3.18, "Portas articuladas e compartimentos de emergência."],
    ["chest", "Baú de madeira", 2.4, "Tampa articulada com ferragens, travas e interior de madeira."],
    ["door", "Porta de serviço", 3.25, "Folha articulada, batente e puxador."],
];
const items = { ...ITEM_CATALOG, ...CHAPTER2_ITEMS, ...CHAPTER3_ITEMS, ...CHAPTER4_ITEMS, ...CHAPTER5_ITEMS };
export const assets = [
    ...sceneryAssets,
    ...structures.map(([id,name,height,description]) => asset(id,name,"Cenário",description,height,
        ["Abrir e fechar","Abrir uma vez","Fechado","Aberto"],(scene,materials) => structure(id,scene,materials))),
    fixture("vent","Grelha de ventilação","Aletas de metal corroído e marcas de infiltração.",1.3),
    fixture("junction","Quadro elétrico","Caixa elétrica esmaltada com dobradiça, chaves de porcelana e fiação de cobre.",1.57,["Abrir e fechar","Fechado","Aberto"]),
    fixture("notice","Quadro de avisos","Moldura com cortiça, avisos da equipe e carimbo de 1964.",1.45),
    fixture("safety-case","Nicho de extintor","Nicho com moldura articulada, mangueira curva e manômetro.",1.45,["Abrir e fechar","Fechado","Aberto"]),
    asset("torch-model","Tocha","Itens","Madeira, tecido amarrado e uma chama 3D.",1.06,
        ["Chama acesa","Apagada","Acender e apagar"],(scene,materials) => torch(scene,materials,false)),
    asset("player","Jogador","Jogador","Mão e equipamento em primeira pessoa, com o balanço da caminhada e da corrida.",1.24,
        ["Caminhar com a tocha","Correr com a tocha","Em repouso"],(scene,materials) => torch(scene,materials,true),1),
    asset("noah","Noah","Jogador","Companheiro da campanha, em repouso ou andando.",1.78,["Andar","Repouso"],noah,1),
    ...[["crawler","Rastejante",1.73],["watcher","Vigia",2],["bruiser","Costurado",1.85]].map(([kind,name,height]) =>
        asset(kind,name,"Inimigos","Pelúcia deformada, com preparação para o bote e costuras rasgadas.",height,
            ["Preparar e investir","Aproximação","Rasgo exposto",...(kind==="watcher"?["Sob observação"]:[])],(scene,materials) => plush(kind,scene,materials))),
    asset("mannequin","Manequim","Inimigos","Porcelana rachada e juntas expostas. Imóvel sob observação.",2.6,
        ["Repouso","Perseguir","Rastejar","Preparar golpe","Sob observação"],(scene,materials) => mannequin(scene,materials,false),1),
    asset("mannequin-burned","Manequim queimado","Inimigos","Variação de porcelana escurecida após o incêndio.",2.6,
        ["Perseguir","Rastejar","Repouso","Preparar golpe","Sob observação"],(scene,materials) => mannequin(scene,materials,true),1),
    ...[["mob-plush","Pelúcia do editor",2.15],["mob-mannequin","Manequim do editor",2.62],["mob-creature","Criatura do editor",2.38]]
        .map(([id,name,height]) => asset(id,name,"Inimigos","Inimigo que pode ser inserido no modo Construção.",height,[],
            (scene, materials) => structure(id,scene,materials),1)),
    asset("body","Body","Chefes","Mascote de quatro braços com varredura, investida e costuras vulneráveis.",9.8,
        ["Varredura","Investida","Arremesso","Atordoado","Repouso"],body,1),
    asset("jesse","Jesse","Chefes","Figura articulada que se desdobra antes da perseguição.",8.1,
        ["Caixa fechada","Sair da caixa","Perseguir","Alcançar","Escutar","Repouso"],jesse,1),
    asset("experiment","Experimento de manutenção","Chefes","Traje de proteção com respirador e preparação para o golpe.",4.3,
        ["Preparar e golpear","Marcha","Atordoado","Colapso","Repouso"],gas,1),
    asset("mimic","The Mimic","Chefes","Disfarce, revelação e corpo composto com máscaras e braços adicionais.",6.7,
        ["Revelação","Corpo real","Varredura","Agarrar","Gancho","Investida","Recuperar","Disfarce"],mimic,1),
    ...Object.values(items).filter(item => item.id !== "torch" && item.id !== "replacementTorch").map(item =>
        asset(item.id,item.name,"Itens",item.description,0.98,
            ["Inspecionar","Coletar","Repouso"],(scene,materials) => itemPreview(item,scene,materials)))
];
