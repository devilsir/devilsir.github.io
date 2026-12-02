import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

// Each registration is printed once on a plaque fitted to the item's face;
// the model itself, including case, fasteners and recesses, remains 3D.
const ITEM_REGISTRATION = {
    fuel: ["WW // 04", "COMBUSTÍVEL", "MANTER LONGE DO CALOR", .34,.145,0,.526,-.168,"#b28a57"],
    medkit: ["ENFERMARIA  NO. 03", "PRIMEIROS SOCORROS", "LACRE DE INSPEÇÃO", .60,.071,0,.14,-.161,"#cfba95"],
    energyCell2: ["CENTRAL  //  B12", "ALTA TENSÃO", "ISOLAR ANTES DE ABRIR", .25,.103,0,.566,-.198,"#c5a64d"],
    soundEmitter: ["WW // MANUTENÇÃO", "TESTE DE SOM", "B-03", .20,.064,.012,.179,-.116,"#a6a582"],
    portableRecorder: ["ARQUIVO V-06", "REGISTRO MAGNÉTICO", "ENTRADA / SAÍDA", .32,.077,0,.624,-.106,"#adbdba"],
    generatorAccessCard: ["WONDER WORLD", "MANUTENÇÃO", "ACESSO  ///  G-02", .40,.104,.085,.469,-.050,"#bbae93"],
    archivePass: ["SETOR DE ARQUIVOS", "VISITANTE", "RETIRAR NA PORTARIA", .265,.099,0,.35,-.054,"#ccbd9f"],
    regulator: ["MOD. R-3", "REGULADOR", "ISOLAR ANTES DE ABRIR", .254,.068,0,.22,-.178,"#86a3a1"],
    evidenceTag: ["WW / EVIDÊNCIA", "REGISTRO 23:07", "SELADO", .272,.113,0,.48,-.026,"#bda57e"],
    permanentVisitorFile: ["ARQUIVO INTERNO", "VISITANTE", "REGISTRO PERMANENTE", .288,.126,.079,.424,-.104,"#b9af87"]
};

function addRegistration(id, scene, root) {
    const label=ITEM_REGISTRATION[id];
    if (!label) return;
    const [stamp,title,foot,width,height,x,y,z,stock]=label;
    const ink="#252122", texture=new DynamicTexture("item-registration-"+id,{width:256,height:96},scene,false);
    const c=texture.getContext();
    c.fillStyle=stock;
    c.fillRect(0,0,256,96);
    c.strokeStyle=ink;c.lineWidth=2;
    c.strokeRect(4,4,248,88);
    c.fillStyle=ink;
    c.font="bold 10px monospace";
    c.fillText(stamp,13,21,227);
    c.fillRect(13,28,230,2);
    c.font="bold 26px sans-serif";
    c.fillText(title,12,55,231);
    c.font="bold 10px monospace";
    c.fillText(foot,13,78,219);
    c.globalAlpha=.24;
    for(let i=0;i<25;i++){
        c.fillStyle=i%3 ? ink : "#ededcc";
        const px=(i*67+37)%247, py=(i*19+9)%88;
        c.fillRect(px,py,i%5+1,i%3+1);
    }
    c.globalAlpha=1;
    texture.update();
    const material=new PBRMaterial("item-printed-paper-"+id,scene);
    material.albedoTexture=texture;material.roughness=.94;material.metallic=0;
    const mesh=MeshBuilder.CreatePlane("item-affixed-registration-"+id,{width,height},scene);
    mesh.parent=root;mesh.position.set(x,y,z);mesh.material=material;mesh.isPickable=false;
}

// Small inventory maquettes: recognizable silhouettes, a few flat materials,
// and no extra image downloads or per-frame geometry.
const modeledItems=new Set([
    "fuel","panelKey","fuse","cable","crank","bodyCard","generatorAccessCard","archivePass","bandage",
    "crowbar","metalClub","protectiveVest","medkit","flare","energyCell1","energyCell2","energyCell3",
    "metalCan","soundEmitter","portableRecorder","rotor","insulator","brush","regulator","contact",
    "gasSeal","evidenceTag","childhoodToken","archiveReel","permanentVisitorFile"
]);
export const hasCatalogItem=id=>modeledItems.has(id);

export function createCatalogItem(id, scene, materials, { printed = true } = {}) {
    const root = new TransformNode("catalog-item-" + id, scene);
    const swatch = (name, hex, roughness = 0.68) =>
        materials.solid("catalog-item-" + name, Color3.FromHexString(hex), roughness);
    const steel = swatch("steel", "#737A80", 0.44);
    const ink = swatch("ink", "#25262B");
    const brass = swatch("brass", "#AD854A", 0.45);
    const copper = swatch("copper", "#AC6442", 0.48);
    const paper = swatch("paper", "#CAB58F", 0.87);
    const bone = swatch("porcelain", "#CBC5B2", 0.5);
    const red = swatch("red", "#8B3536");
    const blue = swatch("blue", "#365B84");
    const amber = swatch("amber", "#C49B48");
    const olive = swatch("olive", "#555E43", 0.86);
    const cloth = swatch("cloth", "#AAA195", 0.88);
    const batches = new Map();
    const pos = (mesh, mat, x, y, z) => {
        const parts = batches.get(mat) ?? [];
        if (!batches.has(mat)) batches.set(mat, parts);
        parts.push(mesh);
        mesh.position.set(x, y, z);
        mesh.isPickable = false;
        return mesh;
    };
    // Broad pieces have real clipped corners and narrow edge facets. Small
    // engravings stay box primitives so they do not consume a bevel budget.
    const box = (name,w,h,d,x,y,z,mat) => {
        const edge = Math.min(w,h,d) * .21;
        if (Math.min(w,h) < .095 || d < .045)
            return pos(MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),mat,x,y,z);
        const a = w/2, b = h/2, c = d/2, bevel = Math.min(edge, .028);
        const ring = (inset, depth) => {
            const rx = a - inset, ry = b - inset, cut = bevel * (inset ? .35 : 1.4);
            return [[-rx+cut,-ry],[rx-cut,-ry],[rx,-ry+cut],[rx,ry-cut],
                [rx-cut,ry],[-rx+cut,ry],[-rx,ry-cut],[-rx,-ry+cut]].map(([u,v]) => [u,v,depth]);
        };
        const rings = [ring(bevel,-c),ring(0,-c+bevel),ring(0,c-bevel),ring(bevel,c)];
        const positions = [], indices = [], uvs = [], normals = [];
        const face = (points) => {
            const start = positions.length/3;
            for (const [u,v,z] of points) {
                positions.push(u,v,z);
                uvs.push((u+a)/w,(v+b)/h);
            }
            for (let i=1;i<points.length-1;i++) indices.push(start,start+i,start+i+1);
        };
        face(rings[0]);
        for (let j=0;j<3;j++) for(let i=0;i<8;i++) {
            const next = (i+1)%8;
            face([rings[j][next],rings[j][i],rings[j+1][i],rings[j+1][next]]);
        }
        face([...rings[3]].reverse());
        VertexData.ComputeNormals(positions,indices,normals);
        const mesh = new Mesh(name,scene);
        Object.assign(new VertexData(),{positions,indices,uvs,normals}).applyToMesh(mesh);
        return pos(mesh,mat,x,y,z);
    };
    const cyl = (name,d,h,x,y,z,mat,segments=12) =>
        pos(MeshBuilder.CreateCylinder(name,{diameter:d,height:h,tessellation:segments},scene),mat,x,y,z);
    const ring = (name,d,wire,x,y,z,mat,face=false) => {
        const m=pos(MeshBuilder.CreateTorus(name,{diameter:d,thickness:wire,tessellation:14},scene),mat,x,y,z);
        if(face) m.rotation.x=Math.PI/2;
        return m;
    };
    const disc = (name,d,h,x,y,z,mat,segments=16) => {
        const m=cyl(name,d,h,x,y,z,mat,segments);
        m.rotation.x=Math.PI/2;
        return m;
    };
    const tube = (name,pts,width,mat) => {
        const m=MeshBuilder.CreateTube(name,{path:pts.map(p=>new Vector3(...p)),radius:width,tessellation:7,cap:3},scene);
        return pos(m,mat,0,0,0);
    };
    const screws = (xs,ys,z,mat=brass) => {
        for(const y of ys) for(const x of xs) disc("fastener",0.046,0.021,x,y,z,mat,8);
    };
    const ticks = (x,y,z,n,mat=ink) => {
        for(let i=0;i<n;i++) box("index-mark",0.024,(i%3===0?0.097:0.054),0.014,x+i*0.046,y,z,mat);
    };
    const card = (width,height,palette,badge,stripe,style) => {
        box("enamel-card",width,height,0.053,0,0.47,0,palette);
        box("credential-inset",width*0.83,height*0.74,0.018,0,0.47,-0.032,badge);
        const front = -0.042;
        box("stripe",width*0.84,0.064,0.016,0,0.47+height*0.25,front,stripe);
        if (style === "chip") {
            box("copper-chip",.145,.109,.024,-width*.23,.47,front,brass);
            for (let i=0;i<3;i++) box("chip-track",.104,.007,.009,-width*.23,.44+i*.027,-.055,ink);
        } else if (style === "archive") {
            ring("badge-eyelet",.064,.020,0,.47+height*.39,-.029,steel,true);
            box("photo-inset",.16,.183,.016,0,.478,front,ink);
            disc("photo-seal",.093,.013,0,.469,-.051,olive,9);
        } else {
            disc("stamped-crest",.16,.022,-width*.21,.476,front,brass,9);
            box("stamped-band",.15,.032,.015,width*.18,.456,front,paper);
        }
        ticks(-width*0.3,0.47-height*0.21,front,Math.floor(width*11),ink);
    };
    switch(id) {
        case "fuel":
            box("canister",0.58,0.6,0.32,0,0.35,0,red);
            box("cap-base",0.17,0.091,0.19,-0.19,0.67,0,steel);
            cyl("threaded-cap",.16,.08,-.19,.754,0,ink);
            cyl("cap-lock-ring",.165,.019,-.19,.733,0,brass,12);
            box("pressed-base-ring",.559,.075,.335,0,.075,0,ink);
            box("rear-metal-inset",.432,.395,.024,0,.34,.155,copper);
            for(const y of [.22,.31,.4]) box("rear-rib",.356,.027,.028,0,y,.172,red);
            tube("carry-handle",[[0,0.64,0],[0.03,0.77,0],[0.23,0.77,0],[0.27,0.64,0]],0.027,steel);
            for(const a of [-0.65,0.65]) box("pressed-cross",0.42,0.038,0.033,0,0.36,-0.156,brass).rotation.z=a;
            break;
        case "panelKey":
            ring("bow",0.34,0.062,0,0.69,0,brass,true);
            box("bit",0.086,0.54,0.064,0,0.33,0,brass);
            box("tooth-tall",0.18,0.066,0.065,0.078,0.16,0,brass);
            box("tooth-short",0.15,0.056,0.065,0.06,0.248,0,brass);
            box("key-groove",.018,.29,.014,-.012,.29,-.038,ink);
            box("recessed-shoulder",.134,.108,.068,0,.54,0,brass);
            for(const x of [-.08,.08]) disc("bow-rivet",.038,.026,x,.56,-.022,copper,8);
            break;
        case "fuse":
            cyl("ceramic-barrel",0.27,0.43,0,0.41,0,bone);
            for(const y of [0.16,0.66]) { cyl("nickel-cap",0.29,0.14,0,y,0,steel); cyl("blade",0.115,0.092,0,y+(y<0.4?-0.09:0.09),0,brass,8); }
            cyl("rating-band",.277,.065,0,.465,0,red);
            for(const y of [.202,.618]){
                cyl("ferrule-rolled-end",.303,.024,0,y,0,steel,12);
                cyl("fiber-seat",.281,.021,0,y+(y<.4?.021:-.021),0,ink,12);
            }
            box("ceramic-mark",.081,.102,.013,0,.392,-.131,olive);
            break;
        case "cable":
            for(const x of [-0.048,0.015,0.074]) ring("coiled-insulation",0.57,0.069,x,0.41,0,ink,true);
            tube("jacket",[[0.15,0.67,0],[0.35,0.72,0],[0.4,0.79,0]],0.035,ink);
            for(const z of [-0.021,0,0.021]) tube("exposed-copper",[[0.39,0.78,0],[0.49,0.85,z*1.6]],0.009,copper);
            box("wrap",.129,.10,.162,-.236,.276,0,olive);
            box("wrap-keeper",.058,.049,.02,-.239,.26,-.085,brass);
            tube("braided-sheath",[[.321,.71,0],[.364,.74,0],[.397,.785,0]],.040,steel);
            break;
        case "crank":
            tube("offset-crank",[[-0.27,0.18,0],[-0.27,0.29,0],[-0.09,0.39,0],[0.24,0.65,0],[0.24,0.76,0]],0.048,steel);
            cyl("dark-rotating-grip",0.17,0.22,0.24,0.75,0,ink);
            cyl("square-shaft",0.16,0.14,-0.27,0.17,0,brass,4);
            break;
        case "bodyCard": card(0.59,0.38,red,red,paper,"crest"); break;
        case "generatorAccessCard": card(0.73,0.43,blue,paper,blue,"chip"); break;
        case "archivePass": card(0.41,0.72,olive,paper,ink,"archive"); break;
        case "bandage":
            disc("rolled-gauze",0.46,0.35,-0.09,0.3,0,cloth);
            ring("rolled-edge",0.32,0.029,-0.09,0.3,-0.183,paper,true);
            ring("cardboard-core",0.15,0.032,-0.09,0.3,-0.188,ink,true);
            tube("loose-gauze",[[.036,.137,0],[.145,.071,-.022],[.268,.061,-.056]],.026,cloth);
            for (const z of [-.09,-.045,.006,.052])
                tube("frayed-thread",[[.021,.159,z],[.135,.095,z],[.235,.070,z-.02]],.005,paper);
            break;
        case "crowbar":
            tube("bent-steel-bar",[[-0.25,0.091,0],[-0.09,0.32,0],[0.13,0.65,0],[0.23,0.81,0],[0.21,0.88,0],[0.1,0.9,0],[0.03,0.848,0]],0.039,steel);
            for(const z of [-0.026,0.026]) box("split-claw",0.084,0.039,0.028,0.009,0.828,z,brass).rotation.z=0.69;
            break;
        case "metalClub":
            cyl("steel-shaft",0.12,0.79,0,0.48,0,steel,9).rotation.z=-0.24;
            cyl("weighted-knob",0.214,0.25,0.078,0.803,0,steel,10).rotation.z=-0.24;
            cyl("wrapped-grip",0.14,0.27,-0.07,0.21,0,ink).rotation.z=-0.24;
            for(const y of [0.15,0.22,0.29]) cyl("fabric-wrap",0.15,0.024,-0.07+(y-0.21)*0.24,y,0,olive).rotation.z=-0.24;
            break;
        case "protectiveVest":
            box("vest-liner",.57,.428,.17,0,.387,0,ink);
            for (const side of [-1,1]) {
                const x=side*.159;
                box("curved-shoulder",.142,.356,.17,x,.638,.002,olive).rotation.z=side*.19;
                box("shoulder-tab",.105,.12,.033,x,.722,-.086,steel).rotation.z=side*.19;
                box("chest-padding",.242,.184,.211,x,.508,-.032,olive).rotation.z=side*.07;
                for(const y of [.278,.367]) {
                    box("utility-pocket",.232,.109,.232,x,y,-.055,olive);
                    box("pocket-flap",.201,.031,.034,x,y+.023,-.17,cloth);
                }
                box("side-buckle",.099,.082,.047,side*.264,.234,-.092,steel);
            }
            box("center-zipper",.029,.406,.036,0,.399,-.078,steel);
            for(const side of [-1,1]){
                tube("webbing-edge",[[-.024+side*.144,.585,-.134],[side*.167,.51,-.142],
                    [side*.168,.449,-.147]],.009,cloth);
                box("reinforced-back",.225,.28,.029,side*.13,.385,.089,olive);
                box("side-cinch-tab",.082,.041,.061,side*.285,.316,-.022,brass);
            }
            box("utility-belt",.619,.089,.219,0,.208,0,ink);
            break;
        case "medkit":
            box("enamel-case",0.69,0.47,0.32,0,0.315,0,red);
            box("lid-seam",0.695,0.028,0.331,0,0.43,0,ink);
            tube("carry-handle",[[-0.17,0.535,0],[-0.14,0.66,0],[0.14,0.66,0],[0.17,0.535,0]],0.026,steel);
            box("medical-mark-h",0.26,0.065,0.019,0,0.3,-0.17,bone);
            box("medical-mark-v",0.065,0.26,0.022,0,0.3,-0.172,bone);
            screws([-.28,.28],[.165,.461],-.17,steel);
            for(const x of [-.197,.197]){
                box("lid-hinge-leaf",.074,.118,.034,x,.423,.167,steel);
                box("handle-seat",.070,.044,.122,x,.529,0,brass);
            }
            for(const x of [-.27,.27])box("case-corner-guard",.091,.065,.29,x,.096,0,ink);
            break;
        case "flare":
            cyl("signal-cartridge",0.126,0.63,0,0.43,0,red);
            cyl("scored-cap",0.164,0.12,0,0.79,0,ink);
            cyl("bottom-rim",0.148,0.082,0,0.13,0,steel);
            for(const y of [0.29,0.353,0.446]) cyl("caution-band",0.131,0.022,0,y,0,amber);
            cyl("igniter-stem",.051,.068,0,.861,0,steel,8);
            ring("pull-loop",.106,.024,0,.923,0,steel,true);
            break;
        case "energyCell1":
            cyl("ceramic-cell",0.34,0.59,0,0.43,0,bone);
            for(const y of [0.17,0.26,0.59,0.69]) cyl("isolation-ridge",0.405,0.047,0,y,0,bone);
            cyl("terminal-shoulder",.253,.065,0,.734,0,steel);
            cyl("positive-terminal",.155,.101,0,.799,0,brass);
            cyl("terminal-base",.293,.077,0,.129,0,steel);
            cyl("blue-serial",0.349,0.085,0,0.415,0,blue);
            break;
        case "energyCell2":
            box("industrial-cell",0.48,0.54,0.35,0,0.405,0,steel);
            for(const x of [-0.2,0.2]) box("vertical-guard",0.062,0.59,0.39,x,0.41,0,ink);
            for(const x of [-0.12,0.12]) {
                cyl("post-socket",.162,.047,x,.678,0,ink,10);
                cyl("post",.13,.097,x,.733,0,brass,8);
            }
            for(const y of [0.29,0.35,0.41,0.47]) box("case-vent",0.22,0.022,0.023,0,y,-0.181,ink);
            box("hazard-plate",0.18,0.09,0.032,0,0.57,-0.179,amber);
            break;
        case "energyCell3":
            cyl("hex-cell",0.59,0.46,0,0.371,0,ink,6);
            cyl("collar",0.63,0.09,0,0.58,0,blue,6);
            cyl("contact-head",0.18,0.113,0,0.68,0,steel);
            box("badge-seat",.251,.215,.065,0,.38,-.243,steel);
            disc("eye-inset",.204,.035,0,.38,-.279,paper).scaling.z=.61;
            disc("pupil",.077,.023,0,.38,-.298,ink);
            box("crossed-eye",.236,.021,.022,0,.389,-.304,red).rotation.z=.54;
            break;
        case "metalCan":
            cyl("tin-body",0.392,0.59,0,0.34,0,steel,18);
            for(const y of [.074,.192,.472,.624]) cyl("rolled-rim",.416,.024,0,y,0,brass,18);
            cyl("lid-recess",.389,.023,0,.628,0,ink,16);
            cyl("stamped-top",.329,.018,0,.642,0,steel,16);
            cyl("printed-label",0.396,0.22,0,0.344,0,olive,18);
            ring("pull-tab",0.13,0.028,0,0.642,0,ink);
            break;
        case "soundEmitter":
            box("buzzer-body",0.49,0.55,0.23,0,0.37,0,olive);
            disc("speaker-flange",0.317,0.052,0,0.41,-0.122,steel);
            for(const y of [0.328,0.371,0.414,0.457,0.50]) box("speaker-slot",0.19,0.018,0.02,0,y,-0.153,ink);
            cyl("aerial-bushing",.067,.069,.16,.655,0,steel,8);
            cyl("whip-aerial",.032,.25,.16,.786,0,ink,7);
            disc("led-bezel",.081,.034,-.139,.566,-.12,steel,9);
            disc("armed-led",.05,.019,-.139,.566,-.142,red,10);
            break;
        case "portableRecorder":
            box("recorder-case",0.46,0.66,0.21,0,0.395,0,ink);
            box("cassette/window",0.323,0.17,0.03,0,0.48,-0.116,blue);
            for(const x of [-.075,.075]) {
                disc("cassette-reel",.084,.023,x,.48,-.137,paper,10);
                disc("reel-axle",.036,.014,x,.48,-.151,steel,8);
                for(let i=0;i<3;i++){
                    const a=i*Math.PI*2/3;
                    disc("reel-spoke-hole",.013,.008,x+Math.cos(a)*.028,.48+Math.sin(a)*.028,-.15,ink,6);
                }
            }
            box("head-window",.062,.033,.017,0,.443,-.139,steel);
            for(const y of [0.23,0.268,0.306,0.344]) box("mic-grille",0.24,0.017,0.026,0,y,-0.118,steel);
            box("record-key",.095,.054,.086,.15,.737,0,red);
            for (const x of [-.11,-.022]) box("transport-key",.072,.044,.085,x,.734,0,steel);
            box("cassette-latch",.061,.02,.022,0,.576,-.111,steel);
            box("battery-hatch",.273,.192,.032,0,.225,.106,steel);
            box("belt-clip-seat",.074,.252,.042,-.095,.482,.109,steel);
            box("belt-clip",.108,.222,.052,-.095,.476,.147,ink).rotation.z=.04;
            for (const x of [-.164,.164]) disc("hatch-catch",.043,.018,x,.304,.125,brass,7);
            break;
        case "rotor":
            for(let i=0;i<5;i++) disc("lamination",0.51,0.037,0,0.38,-0.095+i*0.055,steel,12);
            disc("axle",.115,.48,0,.38,.034,brass,12);
            for(const z of [-.119,.160]) disc("machined-axle-collar",.166,.028,0,.38,z,brass,10);
            disc("machined-hub-key",.088,.071,0,.38,.25,ink,6);
            for(let i=0;i<8;i++) {
                const a=i*Math.PI/4;
                disc("slot",0.057,0.027,Math.cos(a)*0.2,0.38+Math.sin(a)*0.2,-0.124,ink,8);
            }
            break;
        case "insulator":
            cyl("ceramic-column",0.21,0.58,0,0.46,0,bone);
            for(const [i,d] of [0.48,0.40,0.44,0.37,0.40].entries()) cyl("ceramic-skirt",d,0.047,0,0.22+i*0.106,0,bone);
            for(const y of [.163,.745]) {
                cyl("lug-gasket",.231,.06,0,y,0,ink);
                cyl("lug",.16,.139,0,y+(y<.4?-.04:.04),0,steel,6);
            }
            break;
        case "brush":
            box("brush-holder",0.59,0.17,0.32,0,0.24,0,copper);
            for(const x of [-0.157,0.157]) {
                box("carbon-contact",0.139,0.31,0.158,x,0.44,0,ink);
                tube("braided-contact",[[x,.552,0],[x*1.67,.58,-.058],[x*1.74,.376,-.096],[x*1.55,.302,-.096]],.022,copper);
                box("contact-clamp",.092,.06,.11,x*1.56,.312,-.096,brass);
            }
            screws([-0.216,0.216],[0.24],-0.17,steel);
            break;
        case "regulator":
            box("ribbed-module",0.57,0.48,0.30,0,0.39,0,steel);
            for(const x of [-0.2,-0.1,0,0.1,0.2]) box("heatsink-fin",0.041,0.29,0.11,x,0.425,-0.179,ink);
            for(const x of [-0.18,0,0.18]) cyl("terminal",0.088,0.1,x,0.66,0,brass,8);
            box("rating-plate",.28,.082,.03,0,.22,-.159,blue);
            box("mounting-flange",.646,.065,.333,0,.151,0,ink);
            screws([-.235,.235],[.224,.562],-.157,brass);
            break;
        case "contact":
            box("bakelite-base",0.64,0.34,0.115,0,0.34,0,ink);
            box("copper-bridge",0.48,0.088,0.056,0,0.34,-0.073,copper);
            for(const x of [-0.214,0.214]) {
                disc("terminal-post",0.171,0.13,x,0.34,-0.105,brass,8);
                box("slotted-terminal",0.076,0.018,0.016,x,0.34,-0.174,ink);
            }
            break;
        case "gasSeal":
            ring("rubber-seal",0.57,0.139,0,0.454,0,ink,true);
            ring("molded-edge",0.598,0.027,0,0.454,-0.049,olive,true);
            ring("inner-lip",0.458,0.046,0,0.454,-0.024,steel,true);
            break;
        case "evidenceTag":
            box("clipped-tag",0.41,0.49,0.05,0,0.42,0,paper);
            disc("eyelet",0.093,0.035,0,0.622,-0.034,steel);
            disc("eyelet-inset",0.044,0.041,0,0.622,-0.048,ink);
            tube("tag-twine",[[0,.626,-.056],[-.065,.746,-.03],[-.01,.859,0],[.1,.79,.009],[.025,.653,.029],[0,.622,.027]],.014,cloth);
            disc("eyelet-back",.086,.028,0,.622,.031,brass);
            ticks(-0.13,0.345,-0.032,6);
            break;
        case "childhoodToken":
            disc("blue-token",0.59,0.09,0,0.41,0,blue,26);
            ring("raised-rim",0.508,0.027,0,0.41,-0.05,steel,true);
            disc("enamel-inlay",0.273,0.018,0,0.41,-0.05,brass,7);
            box("pressed-initial-i",0.036,0.16,0.012,-0.048,0.41,-0.065,blue);
            box("pressed-initial-ii",0.036,0.16,0.012,0.048,0.41,-0.065,blue);
            for(const x of [.166,.215,.25]) box("rim-wear",.027,.017,.015,x,.41+Math.sqrt(.263**2-x*x),-.047,paper).rotation.z=-.53;
            ring("reverse-rim",.507,.022,0,.41,.047,steel,true);
            for(let i=0;i<12;i++) {
                const a=i*Math.PI/6;
                box("ridged-mint-edge",.041,.057,.044,Math.sin(a)*.291,.41+Math.cos(a)*.291,0,steel).rotation.z=-a;
            }
            disc("reverse-mark",.171,.019,0,.41,.048,brass,7);
            break;
        case "archiveReel":
            disc("wound-film",0.54,0.17,0,0.38,0,ink,18);
            for(const z of [-0.095,0.095]) {
                ring("reel-rim",0.61,0.051,0,0.38,z,steel,true);
                for(let i=0;i<3;i++) {
                    const a=i*Math.PI*2/3;
                    box("reel-spoke",0.07,0.287,0.04,-Math.sin(a)*0.151,0.38+Math.cos(a)*0.151,z,steel).rotation.z=a;
                }
            }
            disc("hub",0.15,0.248,0,0.38,0,brass,10);
            break;
        case "permanentVisitorFile":
            box("archival-folder",0.65,0.48,0.073,0,0.36,0,olive);
            box("folder-tab",.23,.105,.069,-.172,.626,.003,olive);
            box("binding-fold",.061,.451,.089,-.282,.358,-.018,ink);
            for(const x of [-.194,.017,.202]) box("back-section",.132,.316,.022,x,.396,.041,paper).rotation.z=x*.035;
            box("archive-tie-back",.054,.439,.028,.138,.36,.053,ink);
            box("archive-label",.131,.031,.018,-.172,.646,-.031,paper);
            box("stack-of-sheets",0.549,0.444,0.071,0.016,0.386,-0.048,paper);
            box("evidence-picture",0.155,0.161,0.017,-0.143,0.48,-0.093,ink);
            for(const y of [0.29,0.349,0.404,0.463]) box("typed-line",0.27,0.018,0.013,0.109,y,-0.092,olive);
            break;
        default:
            throw new Error("Missing inventory preview: " + id);
    }
    // A preview rotates as a unit. Bake pieces that share a finish rather
    // than issuing a draw call for each individual screw, rib or label.
    const batchLimit = 64000;
    for (const [material, parts] of batches) {
        for (let start=0, end=0; start<parts.length; start=end) {
            let vertices=0;
            for (end=start; end<parts.length; end++) {
                vertices+=parts[end].getTotalVertices();
                if (vertices>batchLimit && end>start) break;
            }
            const group=parts.slice(start,end);
            group.forEach(part => part.computeWorldMatrix(true));
            const mesh=group.length===1 ? group[0] : Mesh.MergeMeshes(group,true);
            mesh.parent=root;
            mesh.material=material;
            mesh.isPickable=false;
        }
    }
    if (printed) addRegistration(id,scene,root);
    return root;
}


// Reuse the recognizable shape in gameplay without importing or allocating
// the gallery's printed textures. The original hit target keeps its position,
// interactions, collision flags, and enable/disable sequence.
export function attachPickupModel(anchor,id,materials,size,pitch=0) {
    const scene=anchor.getScene();
    const model=createCatalogItem(id,scene,materials,{printed:false});
    const {min,max}=model.getHierarchyBoundingVectors(true);
    const center=min.add(max).scale(.5);
    const dims=max.subtract(min);
    const ratio=size/Math.max(.001,dims.x,dims.y,dims.z);
    const mount=new TransformNode(anchor.name+"-finished-mount",scene);
    mount.parent=anchor;
    mount.rotation.x=pitch;
    mount.metadata={constructionLocked:true};
    model.metadata={constructionLocked:true};
    model.parent=mount;
    model.scaling.setAll(ratio);
    model.position.copyFrom(center.scale(-ratio));
    for(const mesh of model.getChildMeshes())mesh.metadata={constructionLocked:true};
    anchor.visibility=.001;
    return mount;
}
