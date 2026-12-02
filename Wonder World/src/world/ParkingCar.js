import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Engine } from "@babylonjs/core/Engines/engine";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { SpotLight } from "@babylonjs/core/Lights/spotLight";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

export const PARKING_CAR_VARIANTS = [
    {
        id: "sedan", name: "Sedã clássico", luggage: "porta-malas",
        description: "Sedã verde desbotado, de capô longo, traseira baixa e faróis redondos.",
        paint: [.23,.31,.235], top: [.36,.43,.32], w: 1.70, roof: 2.34, deck: 1.39,
        cabFront: -1.97, roofFront: -1.25, cabBack: 1.64, roofBack: .82,
        cargo: 1.62, floor: .63, wheel: .55, nose: -3.45, opening: -1.30
    },
    {
        id: "pickup", name: "Picape de manutenção", luggage: "caçamba",
        description: "Picape vinho de cabine curta, pneus altos e caçamba nervurada com tampa basculante.",
        paint: [.37,.16,.126], top: [.47,.22,.17], w: 1.73, roof: 2.67, deck: 1.41,
        cabFront: -2.23, roofFront: -1.68, cabBack: .22, roofBack: .08,
        cargo: .30, floor: .75, wheel: .64, nose: -3.47, opening: 1.47
    },
    {
        id: "wagon", name: "Perua familiar", luggage: "bagageiro",
        description: "Perua azul de teto comprido, terceira janela lateral e tampa traseira envidraçada.",
        paint: [.19,.33,.39], top: [.29,.44,.47], w: 1.76, roof: 2.48, deck: 1.37,
        cabFront: -1.98, roofFront: -1.28, cabBack: 3.51, roofBack: 3.08,
        cargo: 1.05, floor: .45, wheel: .56, nose: -3.48, opening: -1.44
    },
    {
        id: "van", name: "Furgão de serviço", luggage: "compartimento de carga",
        description: "Furgão creme de frente curta, laterais fechadas, ventilação estampada e portinhola alta.",
        paint: [.49,.43,.30], top: [.57,.51,.37], w: 1.81, roof: 3.08, deck: 1.52,
        cabFront: -3.26, roofFront: -2.66, cabBack: 3.52, roofBack: 3.44,
        cargo: -.52, floor: .58, wheel: .59, nose: -3.49, opening: -1.43
    }
];

// Extrude convex cross-sections; sections contain z, bottom/top y and half-widths.
// Emit flat faces, with seams only at the deliberate stamped-panel breaks.
function shell(name, sections, scene, mask = [0,1,2,3,4,5]) {
    const rings = sections.map(([z, y0, y1, w0, w1]) =>
        [[-w0, y0, z], [w0, y0, z], [w1, y1, z], [-w1, y1, z]]);
    const positions = [], indices = [], uvs = [];
    const face = (a, b, c, d) => {
        const i = positions.length / 3;
        positions.push(...a,...b,...c,...d);
        indices.push(i,i+1,i+2,i,i+2,i+3);
        uvs.push(0,0,1,0,1,1,0,1);
    };
    if (mask.includes(4)) face(...rings[0]);
    for (let i = 0; i < rings.length - 1; i++) {
        const a = rings[i], b = rings[i+1];
        for (let side = 0; side < 4; side++) {
            if (!mask.includes(side)) continue;
            const next = (side + 1) % 4;
            face(a[next], a[side], b[side], b[next]);
        }
    }
    if (mask.includes(5)) face(...rings[rings.length-1].slice().reverse());
    const normals = [];
    VertexData.ComputeNormals(positions, indices, normals);
    const data = new VertexData(), mesh = new Mesh(name, scene);
    Object.assign(data, { positions, indices, normals, uvs });
    data.applyToMesh(mesh);
    return mesh;
}

function panels(scene, parent, index, materials, scope) {
    const batches = new Map();
    const put = (kind, mesh) => {
        const parts = batches.get(kind) ?? [];
        parts.push(mesh);
        batches.set(kind, parts);
        return mesh;
    };
    return {
        box(kind, x, y, z, width, height, depth) {
            const mesh = put(kind, MeshBuilder.CreateBox("car-panel", { width,height,depth }, scene));
            mesh.position.set(x,y,z);
            return mesh;
        },
        axle(kind, x, y, z, diameter, height, tessellation = 14) {
            const mesh = put(kind, MeshBuilder.CreateCylinder("car-round", { diameter,height,tessellation }, scene));
            mesh.position.set(x,y,z);
            mesh.rotation.z = Math.PI / 2;
            return mesh;
        },
        disc(kind, x, y, z, diameter, height) {
            const mesh = this.axle(kind, x,y,z,diameter,height);
            mesh.rotation.z = 0;
            return mesh;
        },
        shell(kind, sections, mask) { return put(kind, shell("car-shell",sections,scene,mask)); },
        finish() {
            return Array.from(batches, ([kind, parts]) => {
                const merge = parts.length > 1 ? Mesh.MergeMeshes(parts, true, true) : parts[0];
                merge.name = "car-" + scope + "-" + kind + "-" + index;
                merge.material = materials[kind];
                merge.parent = parent;
                // The painted hull remains selectable and occludes interactions
                // just like the old body panels; small details are not targets.
                merge.isPickable = kind === "paint" || (scope === "body" && kind === "liner");
                return merge;
            });
        }
    };
}

// Preserve the nav & interaction footprint from the original four cars. Mesh
// names/positions stay stable for saved Construction-mode transforms.
function createCollisionBody(scene, root, index) {
    const hull = [
        ["car-front-body",3.7,1.1,4.55,0,.9,-1.28],
        ["car-rear-sill-left",.42,1.05,2.45,-1.64,.88,2.35],
        ["car-rear-sill-right",.42,1.05,2.45,1.64,.88,2.35],
        ["car-trunk-floor",3,.16,2.45,0,.43,2.35],
        ["car-trunk-back",3,1.05,.18,0,.92,3.52],
        ["car-trunk-front-wall",3,.86,.18,0,.88,1.16],
        ["car-cabin",3.25,1.45,3.4,0,1.95,-.2],
    ];
    for (const [name,width,height,depth,x,y,z] of hull) {
        const mesh = MeshBuilder.CreateBox(name + "-" + index,{width,height,depth},scene);
        mesh.parent = root;
        mesh.position.set(x,y,z);
        if (name === "car-cabin") mesh.scaling.x = .9;
        mesh.checkCollisions = true;
        mesh.visibility = 0;
        mesh.isPickable = false;
    }
}

function createCargo(scene, root, index, v, palette, body) {
    const {w,deck,roof,floor,cargo,id} = v;
    const pickup = id === "pickup", sedan = id === "sedan", van = id === "van";
    const rear = 3.51, span = rear - cargo, mid = (rear + cargo) / 2, half = w-.26;
    body.box("liner",0,floor-.055,mid,2*half,.11,span);
    body.box("liner",0,(floor+deck)*.5,cargo,2*half,deck-floor,.08);
    body.box("trim",0,floor+.071,rear-.02,2*half,.15,.13);
    if (!pickup && !sedan) body.box("liner",0,(deck+roof-.16)*.5,cargo,2*half-.22,roof-deck-.16,.12);
    for (const side of [-1,1]) {
        body.box("liner",side*(half-.02),(floor+deck)*.5,mid,.11,deck-floor,span-.06);
        if (pickup) body.box("trim",side*(w-.12),deck,mid,.25,.055,span);
        body.box("liner",side*(half-.16),floor+.15,2.26,.30,.30,.92);
        if (!pickup && !sedan) body.box("steel",side*(half+.025),roof-.15,3.38,.075,.16,.25);
    }
    for (let i=-4;i<=4;i++) body.box("trim",i*.22,floor+.013,mid,.066,.026,span-.21);
    if (sedan) {
        // The deck lid closes over the raised rear sill of a deep sedan trunk.
        body.box("paint",0,(floor+deck-.136)*.5,rear-.009,2*half,deck-.136-floor,.12);
        body.box("steel",0,deck-.137,rear-.046,.26,.055,.14);
        body.box("trim",0,deck-.100,rear-.047,.11,.02,.052);
    } else if (pickup) {
        for (const side of [-1,1]) body.box("steel",side*(half-.06),deck-.134,rear-.016,.09,.096,.12);
    } else {
        body.box("steel",0,floor+.168,rear-.081,.26,.065,.14);
        body.box("trim",0,floor+.205,rear-.084,.11,.02,.052);
    }
    if (sedan) {
        body.disc("trim",-.78,floor+.16,2.38,.82,.32);
        body.disc("steel",-.78,floor+.324,2.38,.46,.02);
    }
    if (van) {
        const bin = body.box("trim",.9,floor+.15,cargo+.48,.6,.3,.68);
        bin.rotation.y = -.12;
    }

    const pivot = new TransformNode("car-trunk-lid-" + index, scene);
    const hingeY = sedan ? deck-.015 : pickup ? floor+.125 : roof-.072;
    const hingeZ = sedan ? cargo+.15 : pickup ? rear+.008 : v.roofBack-.04;
    pivot.parent = root;
    pivot.position.set(0,hingeY,hingeZ);
    const flap = panels(scene,pivot,index,palette,"lid");
    // The hinges and keeper are independent pieces attached to the exact pivot,
    // not strokes on a slab. The glazed hatches open around their high rail.
    for (const x of [-half+.20, half-.20]) {
        body.axle("steel",x,hingeY,hingeZ,.13,.28,10);
        flap.box("steel",x,sedan ? -.055 : pickup ? .086 : -.11,.037,.125,.06,.18);
    }
    let latchY, latchZ;
    if (sedan) {
        const len = rear+.017-hingeZ;
        flap.shell("paint",[[.01,-.06,.075,half-.05,half-.12], [len,-.122,.035,half-.04,half-.10]]);
        flap.box("liner",0,-.066,len*.5,half*1.70,.044,len-.10);
        latchY = -.083; latchZ = len+.018;
    } else if (pickup) {
        const h = deck-hingeY;
        flap.box("paint",0,h*.5,.042,half*2-.06,h,.125);
        flap.box("trim",0,h,.043,half*2-.07,.066,.135);
        for (let i=-4;i<=4;i++) flap.box("liner",i*.22,h*.5,-.031,.075,h-.15,.029);
        latchY = h-.15; latchZ = .114;
    } else {
        const bottom = floor+.144-hingeY, topZ = .021, bottomZ = rear-hingeZ;
        const belt = deck-hingeY, bend = topZ + (bottomZ-topZ)*.54;
        const upperHeight = -belt;
        const dz = bend-topZ;
        const slant = -Math.atan2(dz,upperHeight);
        const upper = (kind,x,ratio,width,height,depth,offset = 0) => {
            const mesh=flap.box(kind,x,belt*ratio,topZ+dz*ratio+offset,width,height,depth);
            mesh.rotation.x=slant;
            return mesh;
        };
        const sh = Math.hypot(upperHeight,dz);
        upper("trim",0,.5,half*2-.11,sh+.02,.105);
        upper(van ? "paint" : "glass",0,.50,half*2-.31,sh-.195,.043,.067);
        upper("paint",0,.036,half*2-.08,.125,.13,.012);
        const lower=flap.box("paint",0,(bottom+belt)*.5,(bend+bottomZ)*.5,half*2-.07,Math.hypot(belt-bottom,bottomZ-bend)+.04,.13);
        lower.rotation.x=-Math.atan2(bottomZ-bend,belt-bottom);
        flap.box("liner",0,belt-.17,bend-.042,half*1.74,.19,.08);
        if (van) flap.box("trim",0,belt-.43,bend+.083,.90,.14,.07);
        latchY = belt-.18; latchZ = bend+.107;
    }
    flap.box("trim",0,latchY,latchZ,.49,.139,.067);
    flap.box("steel",0,latchY+.021,latchZ+.043,.37,.052,.039);
    if (pickup) {
        for (const side of [-1,1]) flap.box("steel",side*(half-.087),deck-.138-hingeY,-.008,.091,.064,.074);
    } else {
        const catchZ = sedan ? latchZ-.074 : rear-.079-hingeZ;
        flap.box("steel",0,sedan ? -.108 : floor+.219-hingeY,catchZ,.115,.085,.060);
    }
    flap.finish();
    return pivot;
}

function exterior(scene, root, index, v, palette) {
    const b = panels(scene,root,index,palette,"body");
    const {id,w,deck,roof,cabFront,roofFront,cabBack,roofBack,cargo,floor,wheel,nose} = v;
    const van = id === "van", wagon = id === "wagon", pickup = id === "pickup";
    const hatch = van || wagon;
    const closeEnd = cargo-.019;
    b.shell("paint",[
        [nose,.59,deck-.18,w-.20,w-.19], [nose+.55,.50,deck-.02,w-.02,w-.10],
        [Math.max(nose+.59,Math.min(cabFront+.29,closeEnd-.13)),.50,deck,w,w-.06], [closeEnd,.50,deck,w,w-.06]
    ]);
    const hoodEnd = cabFront+.04;
    if (hoodEnd-nose > .36) b.shell("top",[
        [nose+.17,deck-.137,deck-.095,w-.26,w-.32], [hoodEnd,deck-.018,deck+.035,w-.16,w-.22]
    ]);
    const glassSide = w-.125, roofSide = w-(pickup ? .35 : van ? .16 : .28);
    const cabin = [
        [cabFront,deck-.056,deck+.034,glassSide,glassSide-.03],
        [roofFront,deck-.056,roof-.079,glassSide,roofSide],
        [roofBack,deck-.056,roof-.079,glassSide,roofSide],
        [cabBack,deck-.056,hatch ? roof-.22 : deck+.076,glassSide,hatch ? roofSide : glassSide-.02],
    ];
    b.shell("glass", cabin, hatch ? [1,3] : [1,3,5]);
    b.shell("glass",[cabin[0],cabin[1]],[2]);
    if (!hatch) b.shell("glass",[cabin[2],cabin[3]],[2]);
    b.shell("top",[
        [roofFront-.075,roof-.113,roof-.065,roofSide+.075,roofSide+.035],
        [roofFront+.055,roof-.112,roof,roofSide+.07,roofSide+.013],
        [roofBack-.08,roof-.112,roof,roofSide+.07,roofSide+.013],
        [roofBack+.057,roof-.113,roof-.061,roofSide+.065,roofSide+.028]
    ]);
    if (van) {
        // Keep only the cab windows, not a continuous glass passenger belt.
        b.shell("paint",[
            [-.72,deck-.06,roof-.081,glassSide+.023,roofSide+.016],
            [3.33,deck-.06,roof-.081,glassSide+.023,roofSide+.016]
        ],[1,3]);
    }
    for (const side of [-1,1]) {
        const x=side;
        const zSpan = 3.52-cargo;
        b.box("paint",x*(w-.14),(deck+floor)*.5,3.52-zSpan*.5,.29,deck-floor,zSpan);
        b.box("steel",x*(w+.006),deck-.226,cargo+zSpan*.5,.029,.06,zSpan-.13);
        b.box("trim",x*(w-.084),.61,-.461,.17,.16,5.64);
        b.box("steel",x*(w-.075),deck-.086,(cabFront+cabBack)*.5,.048,.043,cabBack-cabFront);
        const pillars = wagon ? [-.90,.38,1.75,3.30] : van ? [-1.18,-.71,3.39] : pickup ? [-.94,.14] : [-.79,.34,1.10];
        for (const z of pillars) {
            const isEnd = hatch && z > 3;
            const h = roof - deck - (isEnd ? .17 : .092);
            const pillar=b.box("paint",x*(glassSide+roofSide)*.5,deck+h*.5-.019,z,.117,h,van ? .17 : .123);
            pillar.rotation.z=x*.15;
        }
        const pillarFront=b.box("top",x*(glassSide+roofSide)*.5,(roof+deck)*.5-.024,(cabFront+roofFront)*.5,.12,Math.hypot(roof-deck,roofFront-cabFront)-.06,.122);
        pillarFront.rotation.x=Math.atan2(roofFront-cabFront,roof-deck);
        pillarFront.rotation.z=x*.10;
        if (!hatch) {
            const rearPillar=b.box("paint",x*(glassSide+roofSide)*.5,(roof+deck)*.5-.048,(cabBack+roofBack)*.5,.133,Math.hypot(roof-deck,cabBack-roofBack)-.085,.16);
            rearPillar.rotation.x=-Math.atan2(cabBack-roofBack,roof-deck);
            rearPillar.rotation.z=x*.12;
        }
        for (const z of wagon ? [-.34,1.18] : van ? [-1.25,1.75] : pickup ? [-.55] : [-.34,.84]) {
            b.box("trim",x*(w+.012),deck-.174,z,.058,.086,.32);
            b.box("steel",x*(w+.051),deck-.152,z,.042,.035,.243);
        }
        if (van) for (let n=0;n<5;n++) b.box("trim",x*(w-.093),deck+.25+n*.12,2.61,.061,.035,.52);
        b.box("trim",x*(w+.022),deck+.192,cabFront+.52,.23,.066,.12);
        b.box("steel",x*(w+.164),deck+.244,cabFront+.57,.224,.159,.237);
        for (const z of [-2.30,2.28]) {
            const wheelX = w+.016;
            const radius = wheel;
            b.axle("trim",x*wheelX,radius,z,radius*2,.35,16);
            b.axle("steel",x*(wheelX+.18),radius,z,radius*1.21,.037,12);
            b.axle("trim",x*(wheelX+.205),radius,z,radius*.68,.028,12);
            b.axle("top",x*(wheelX+.225),radius,z,radius*.28,.048,10);
            // Dark lip around the wheel arch contrasts with the paintwork.
            for (let i=0;i<7;i++) {
                const a=(i+.5)*Math.PI/7, r=radius+.085;
                const lip=b.box("trim",x*(w+.003),radius+Math.sin(a)*r,z+Math.cos(a)*r,.066,.07,.32);
                lip.rotation.x=Math.PI/2-a;
            }
        }
        b.box("red",x*(w-.245),deck-.119,3.558,.237,van ? .42 : .24,.092);
        b.box("steel",x*(w-.245),deck-.281,3.562,.24,.071,.087);
    }
    b.box("trim",0,deck-.39,nose-.013,w*1.59,.41,.104);
    for (let i=0;i<(pickup||van ? 4 : 6);i++){
        b.box("steel",0,deck-.531+i*.055,nose-.078,w*(van ? .74 : .83),.028,.057);
    }
    b.box("steel",0,deck-.638,nose-.087,w*1.97,.16,.20);
    b.box("steel",0,floor-.072,3.553,w*1.97,.17,.22);
    b.box("trim",0,floor+.072,3.657,.54,.22,.043);
    b.box("steel",0,floor+.077,3.68,.42,.136,.026);
    if (wagon) {
        for (const side of [-1,1]) {
            b.box("steel",side*roofSide*.67,roof+.056,(roofFront+roofBack)*.5,.04,.071,roofBack-roofFront-.42);
            b.box("steel",side*roofSide*.67,roof+.019,roofFront+.45,.05,.067,.10);
            b.box("steel",side*roofSide*.67,roof+.019,roofBack-.42,.05,.067,.10);
        }
    } else if (van) {
        b.box("paint",0,roof+.05,.50,w*.98,.093,1.54);
        for (const side of [-1,1]) b.box("steel",side*(w-.31),roof-.063,(roofFront+roofBack)*.5,.056,.056,roofBack-roofFront+.042);
    }
    const lid = createCargo(scene,root,index,v,palette,b);
    b.finish();
    return lid;
}

// Sparse translucent shells: a pair of soft, forward-facing fog beams without
// extra lights, textures or per-frame particles. The original lamps still light the road.
function createHeadlightCone(root, material, index, side, x, y, z, length) {
    const scene=root.getScene(), count=14;
    const rings=[
        [0,.17,.13,.60],[.13,.27,.17,.49],[.42,.49,.25,.29],
        [.72,.73,.32,.13],[1,.92,.36,0]
    ];
    const positions=[], colors=[], indices=[];
    for(const [row,[fraction,wide,high,opacity]] of rings.entries()){
        const d=length*fraction;
        for(let k=0;k<count;k++){
            const a=k*Math.PI*2/count;
            positions.push(Math.cos(a)*wide,-.060*d+Math.sin(a)*high,-d);
            colors.push(1,1,1,opacity);
            if(row){
                const p=(row-1)*count+k, q=(row-1)*count+(k+1)%count;
                indices.push(p,p+count,q,q,p+count,q+count);
            }
        }
    }
    const mesh=new Mesh("car-light-cone-"+index+"-"+side,scene);
    const data=new VertexData();
    data.positions=positions;data.colors=colors;data.indices=indices;data.applyToMesh(mesh);
    mesh.parent=root;mesh.position.set(x,y,z-.069);mesh.material=material;
    mesh.hasVertexAlpha=true;mesh.isPickable=false;mesh.checkCollisions=false;
    return mesh;
}

export function createParkingCar(scene, materials, index, { beams = true, cones = beams, variant } = {}) {
    const v = PARKING_CAR_VARIANTS.find(model => model.id === variant)
        ?? PARKING_CAR_VARIANTS[index % PARKING_CAR_VARIANTS.length] ?? PARKING_CAR_VARIANTS[0];
    const root = new TransformNode("car-" + index, scene);
    const tint = (name,color,rough,metal = 0) => materials.solid("car-"+name, new Color3(...color),rough,metal);
    const palette = {
        paint: tint(v.id+"-paint",v.paint,.69,.24),
        top: tint(v.id+"-finish",v.top,.60,.23),
        steel: tint("old-chrome",[.39,.39,.36],.49,.57),
        trim: tint("gaskets-and-tire",[.038,.041,.039],.94),
        liner: tint("cargo-felt",[.079,.071,.058],.98),
        glass: tint("dusty-glass",[.077,.123,.137],.35,.32),
        red: tint("tail-light",[.32,.035,.025],.37),
    };
    createCollisionBody(scene,root,index);
    const trunk = exterior(scene,root,index,v,palette);
    const material = materials.solid("car-headlight-glass-" + index,
        new Color3(.32,.28,.18),.24,.19).clone("car-headlight-material-" + index);
    const lights=[], bulbs=[], lightCones=[];
    const fog=cones?new StandardMaterial("car-beam-haze-"+index,scene):null;
    if(fog){
        fog.disableLighting=true;
        fog.emissiveColor=new Color3(.87,.65,.36);
        fog.backFaceCulling=false;
        fog.disableDepthWrite=true;
        fog.alphaMode=Engine.ALPHA_ADD;
        fog.alpha=.49;
    }
    const lensPanels = panels(scene,root,index,{lens:material},"headlights");
    for (const side of [-1,1]) {
        const x = side*(v.id === "van" ? 1.21 : 1.13);
        const y = v.deck-.323, z = v.nose-.087;
        if (v.id === "sedan" || v.id === "wagon") {
            // Round lamps on the older passenger vehicles.
            const lamp = lensPanels.axle("lens",x,y,z,.43,.125,14);
            lamp.rotation.set(Math.PI / 2,0,0);
        } else lensPanels.box("lens",x,y,z,.57,.34,.13);
        if(fog) lightCones.push(createHeadlightCone(root,fog,index,side,x,y,z,beams?7.0:4.3));
        if (!beams) continue;
        // Keep campaign light anchors and values, independent of the lens mesh.
        const light = new SpotLight("car-headlight-beam-" + index + "-" + side,
            new Vector3(side*1.08,1.02,-3.76),new Vector3(0,-.07,-1),Math.PI / 3.3,18,scene);
        light.parent = root;
        light.diffuse = new Color3(1,.78,.46);
        light.specular = new Color3(1,.72,.38);
        light.range = 26;
        lights.push(light);
    }
    bulbs.push(...lensPanels.finish());
    const headlights = { bulbs, lights, material, cones:lightCones };
    setParkingCarHeadlights(headlights,false);
    return { root, trunk, headlights, variant: v };
}

export function poseParkingCarTrunk({ trunk, variant }, progress) {
    trunk.rotation.x = variant.opening * Math.max(0,Math.min(1,progress));
}

export function setParkingCarHeadlights({ material, lights, cones = [] }, enabled) {
    material.emissiveColor = enabled ? new Color3(1,.72,.32) : new Color3(.015,.012,.008);
    material.emissiveIntensity = enabled ? 3.8 : .05;
    for (const light of lights) light.intensity = enabled ? 28 : 0;
    for (const cone of cones) cone.setEnabled(enabled);
}
