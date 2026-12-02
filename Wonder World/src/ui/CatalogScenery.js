import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { sampleLampFlicker } from "../world/SceneryFixtures.js";
import { ConstructionMode } from "../systems/ConstructionMode.js";
import { PARKING_CAR_VARIANTS, createParkingCar, poseParkingCarTrunk, setParkingCarHeadlights } from "../world/ParkingCar.js";

const scenery = (id, name, description, height, clips, build, front = -1) =>
    ({ id, name, category: "Cenário", description, height, clips, build, front });

const panels = [
    ["floor", "Piso de concreto", "Módulo de piso de 6 × 6 m do modo Construção.", 5.2, 0.91],
    ["wall", "Parede de concreto", "Trecho de parede de 6 m do modo Construção.", 5.0, 1.25],
    ["ceiling", "Teto de concreto", "Placa de teto de 6 × 6 m do modo Construção, vista por baixo.", 5.4, 1.82],
    ["crate", "Caixote de madeira", "Caixote de madeira que pode ser inserido no mapa.", 1.35, 1.17],
    ["barrel", "Barril metálico", "Tambor de aço prensado com vincos, marcas de ferrugem e dois bocais.", 1.55, 1.19],
];
const lamps = [
    ["point-light", "Ponto de luz", "Luz pontual com vidro fosco, grade de proteção e placa de parede.", "#ffcf88"],
    ["spot-light", "Holofote", "Carcaça de metal com lente Fresnel, suporte e feixe real sobre a parede.", "#ffb36b"],
    ["flicker-light", "Lâmpada instável", "Pendente danificado com fiação exposta. A lâmpada e sua luz falham juntas.", "#f5aa5d"],
];

function editorObject(type, scene, materials, properties = {}, position = [0, 0, 0]) {
    const builder = Object.assign(Object.create(ConstructionMode.prototype), {
        scene, materials, interaction: { register() {} }
    });
    return builder.createCustomObject({
        id: "catalog-" + type, type, position, rotation: [0, 0, 0], scaling: [1, 1, 1], properties
    });
}

const ease = value => {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
};

function car(scene, materials, variant, index) {
    const model=createParkingCar(scene,materials,index,{beams:false,cones:true,variant:variant.id});
    let headlightsOn = false;
    return { fitOnBase:true,cameraBeta:1.22,cameraAlpha:.23,cameraRadiusScale:1.19,cameraTargetZ:-.9,pose(time, clip) {
        const phase = time % 4.4;
        const progress = clip === "Porta-malas aberto" ? 1 : clip === "Abrir e fechar"
            ? ease(phase / 0.83) * (1 - ease((phase - 2) / 0.96)) : 0;
        poseParkingCarTrunk(model, progress);
        // The model and orbit stay where the player left them.
        const glow=clip==="Faróis";
        if (glow !== headlightsOn) {
            setParkingCarHeadlights(model.headlights, glow);
            headlightsOn = glow;
        }
    } };
}

// Give the construction primitives a neutral inspection finish. The same
// geometry is used by the editor; the gallery markings make both faces and
// the apparent thickness legible, including the underside of the ceiling.
function architecture(runtime,type,scene,materials) {
    const color=type==="ceiling" ? new Color3(.46,.438,.39) : new Color3(.405,.383,.347);
    const concrete=materials.solid("catalog-concrete-body-"+type,color,.91);
    const joint=materials.solid("catalog-concrete-joint",new Color3(.157,.14,.124),.96);
    const iron=materials.solid("catalog-panel-frame",new Color3(.29,.269,.24),.78,.12);
    for(const mesh of runtime.nodes) if (mesh.getTotalVertices?.()) mesh.material=concrete;
    const root=runtime.root;
    const box=(name,m,w,h,d,x,y,z)=>{
        const mesh=MeshBuilder.CreateBox("catalog-"+type+"-"+name,{width:w,height:h,depth:d},scene);
        mesh.parent=root;mesh.position.set(x,y,z);mesh.material=m;mesh.isPickable=false;
    };
    if(type==="wall"){
        // The shallow casting seams are on the actual two wall faces.
        for(const side of [-1,1]){
            for(const x of [-1.96,0,1.96]) box("casting-joint",joint,.026,3.05,.013,x,1.60,side*.143);
            box("bottom-rail",iron,5.96,.13,.024,0,.122,side*.141);
            for(const y of [.53,2.62]) for(const x of [-2.53,-1,1,2.53])
                box("form-tie",iron,.056,.056,.015,x,y,side*.143);
        }
    } else if(type==="floor"){
        for(const x of [-1.982,0,1.982]){
            box("longitudinal-joint",joint,.021,.010,5.93,x,.001,0);
            box("transverse-joint",joint,5.93,.010,.021,0,.001,x);
        }
        const ochre=materials.solid("catalog-floor-worn-yellow",new Color3(.49,.35,.16),.97);
        box("painted-border",ochre,5.83,.007,.105,0,.004,2.67);
        box("painted-return",ochre,.105,.007,5.83,-2.67,.004,0);
    } else {
        for(const x of [-2.1,0,2.1]){
            box("underside-rail",iron,.089,.046,5.94,x,-.123,0);
            box("cross-rail",iron,5.94,.044,.078,0,-.122,x);
        }
        for(const x of [-2.67,2.67]) for(const z of [-2.67,2.67])
            box("mounting-plate",joint,.155,.033,.155,x,-.121,z);
    }
}

function lamp(type,color,scene,materials,options={}) {
    const spot=type==="spot-light",broken=type==="flicker-light";
    const position=spot?[0,.94,-.46]:broken?[0,.93,.59]:[0,.92,1.09];
    const rig=editorObject(type,scene,materials,{color,intensity:3.2},position);
    const sample = materials.solid("catalog-light-sample", new Color3(.24, .24, .26), .92);
    // Two matte receiver surfaces let the actual editor light show its spread.
    const floor = MeshBuilder.CreateBox("catalog-light-sample-floor", { width: 2.4, height: .08, depth: 2.0 }, scene);
    floor.position.set(0, .04, .38);
    floor.material = sample;
    const screen = MeshBuilder.CreateBox("catalog-light-sample-screen", { width: 2.4, height: 1.38, depth: .06 }, scene);
    screen.position.set(0, .77, 1.35);
    screen.material = sample;
    rig.light.includedOnlyMeshes=[floor,screen,...rig.nodes,...(rig.fixture?.meshes??[])];
    const bulb = rig.nodes[0];
    const glow = bulb.material.emissiveColor.clone();
    return {fitOnBase:true,cameraBeta:1.30,
        duration:clip=>clip==="Oscilação"?6.4:0,pose(time,clip) {
            const brightness=clip==="Apagada"?0:clip==="Oscilação"?sampleLampFlicker(time,options.reduceMotion):1;
            rig.light.intensity=3.2*brightness;
            if(rig.fixture)rig.fixture.glow(brightness);
            else glow.scaleToRef(.015+.985*brightness,bulb.material.emissiveColor);
        }
    };
}

function checkpoint(scene, materials) {
    const rig = editorObject("checkpoint", scene, materials);
    const ring = rig.nodes[1];
    const glow = ring.material.emissiveColor.clone();
    return { fitOnBase:true,cameraBeta:.97,duration:clip=>clip==="Pulso de ativação" ? 2.9 : 0,pose(time,clip) {
        const beat=clip==="Pulso de ativação" ? ease(time/.36)*(1-ease((time-.54)/1.93)) : 0;
        ring.position.y=.280+.076*beat;
        ring.scaling.setAll(1+.089*beat);
        glow.scaleToRef(1+beat*.52,ring.material.emissiveColor);
        rig.light.intensity=1.6+.68*beat;
    } };
}

export const sceneryAssets = [
    ...PARKING_CAR_VARIANTS.map((variant,index)=>scenery(
        variant.id==="sedan"?"car":"car-"+variant.id,variant.name,
        variant.description+" Carro do estacionamento do prólogo.",6.6,
        ["Fechado","Abrir e fechar","Porta-malas aberto","Faróis"],
        (scene,materials)=>car(scene,materials,variant,index),1)),
    ...panels.map(([id, name, description, height, cameraBeta]) =>
        scenery(id, name, description, height, [], (scene, materials) => {
            const built=editorObject(id,scene,materials);
            if (id==="floor" || id==="wall" || id==="ceiling") architecture(built,id,scene,materials);
            return { fitOnBase:true,cameraBeta,hideBase:id==="ceiling",lightUnderside:id==="ceiling" };
        })),
    ...lamps.map(([id, name, description, color]) =>
        scenery(id, name, description, 2.1,
            id === "flicker-light" ? ["Oscilação", "Acesa", "Apagada"] : ["Acesa", "Apagada"],
            (scene, materials, options) => lamp(id,color,scene,materials,options))),
    scenery("checkpoint", "Checkpoint", "Base de ferro com marca gravada e aro que pulsa na ativação.",
        1.55, ["Pulso de ativação", "Em repouso"], checkpoint),
];
