import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

function stableHash(name) {
    let hash = 2166136261;
    for (let i = 0; i < name.length; i++)
        hash = Math.imul(hash ^ name.charCodeAt(i), 16777619);
    return hash >>> 0;
}

export function createInteriorProp(scene, materials, name, type) {
    const root = new TransformNode(name, scene);
    root.metadata = { editorGroupRoot: true };
    const hash = stableHash(name + ":" + type);
    // Keep the catalog preview easy to recognise while giving installed props
    // stable, different configurations without consuming gameplay randomness.
    const showroom=name.startsWith("catalog-");
    const variant=showroom ? 0 : hash % 3;
    const offset = ((hash >>> 10 & 15) - 7) * 0.007;
    const enamel = [
        [0.44, 0.39, 0.27],
        [0.28, 0.41, 0.38],
        [0.41, 0.34, 0.37]
    ][(hash >>> 8) % 3];
    const paint = materials.solid("facility-props-flaking-paint-"+((hash>>>8)%3), new Color3(...enamel), 0.91, 0.05);
    const iron = materials.solid("facility-props-forged-iron", new Color3(0.19, 0.19, 0.2), 0.74, 0.29);
    const recess = materials.solid("facility-props-recess", new Color3(0.055, 0.046, 0.046), 0.93);
    const rust = materials.solid("facility-props-rust", new Color3(0.43, 0.23, 0.14), 0.88);
    const paper = materials.solid("facility-props-paper", new Color3(0.54, 0.46, 0.32), 0.94);
    const pilot = materials.emissive("facility-props-pilot", new Color3(0.76, 0.29, 0.075), 0.36);
    const copper=materials.solid("facility-props-tarnished-brass",new Color3(.45,.31,.16),.52,.36);
    const porcelain=materials.solid("facility-props-old-ceramic",new Color3(.67,.62,.49),.80);
    const groups = new Map();
    let target=root;
    const pivot=(label,x,y,z)=>{
        const n=new TransformNode(name+"-"+label,scene);
        n.parent=root;n.position.set(x,y,z);return n;
    };
    const tubing=(label,material,points,radius)=>{
        const hose=MeshBuilder.CreateTube(label,{path:points.map(p=>new Vector3(...p)),radius,tessellation:7,cap:3},scene);
        place(hose,material,0,0,0);
    };
    const place = (piece, material, x, y, z, pitch = 0, tilt = 0) => {
        piece.position.set(x, y, z);
        piece.rotation.x = pitch;
        piece.rotation.z = tilt;
        const batches=groups.get(target) ?? new Map();
        const group=batches.get(material) ?? [];
        group.push(piece);
        batches.set(material,group);
        groups.set(target,batches);
    };
    const box = (label, material, width, height, depth, x, y, z, tilt = 0) =>
        place(MeshBuilder.CreateBox(label, { width, height, depth }, scene), material, x, y, z, 0, tilt);
    const cylinder = (label, material, diameter, height, x, y, z, pitch = 0, tessellation = 8) =>
        place(MeshBuilder.CreateCylinder(label, { diameter, height, tessellation }, scene), material, x, y, z, pitch);
    const bolt = (x, y, z, material = iron) => cylinder("mounting-fastener", material, 0.053, 0.024, x, y, z, Math.PI / 2, 6);
    const spring=(value)=>{
        const p=Math.max(0,Math.min(1,value));return p*p*(3-2*p);
    };
    const paintedSign=(lines,x,y,z,w,h,roll=0)=>{
        if (!showroom) return;
        const map=new DynamicTexture(name+"-printed-sign",{width:256,height:160},scene,false);
        const c=map.getContext();c.fillStyle="#b9a27b";c.fillRect(0,0,256,160);
        c.fillStyle="#33302b";c.strokeStyle=c.fillStyle;c.lineWidth=3;c.strokeRect(6,6,244,148);
        c.font="bold 28px sans-serif";c.fillText(lines[0],16,46,221);
        c.fillRect(17,58,222,3);
        c.font="bold 16px monospace";c.fillText(lines[1],16,89,222);
        c.font="15px monospace";c.fillText(lines[2],16,115,222);
        c.globalAlpha=.24;c.fillStyle="#79563e";
        for(let i=0;i<17;i++)c.fillRect((i*43+13)%244,(i*29+7)%153,i%7+1,2);
        c.globalAlpha=1;map.update();
        const mat=new PBRMaterial(name+"-sign-ink",scene);
        mat.albedoTexture=map;mat.roughness=.98;
        const sign=MeshBuilder.CreatePlane(name+"-sign",{width:w,height:h},scene);
        sign.parent=target;sign.material=mat;sign.position.set(x,y,z);sign.rotation.z=roll;sign.isPickable=false;
    };

    if (type === "vent") {
        if (variant === 2) {
            box("extractor-mount", iron, 0.88, 0.86, 0.14, 0, 0.48, 0.01);
            cylinder("extractor-bezel", paint, 0.77, 0.16, 0, 0.48, -0.11, Math.PI / 2, 12);
            cylinder("extractor-throat", recess, 0.65, 0.04, 0, 0.48, -0.2, Math.PI / 2, 12);
            for (let blade = 0; blade < 3; blade++) {
                const turn = blade * Math.PI * 2 / 3;
                box("extractor-stamped-blade", blade === 1 ? rust : iron, 0.13, 0.27, 0.035,
                    -Math.sin(turn) * 0.13, 0.48 + Math.cos(turn) * 0.13, -0.236, turn - 0.28);
            }
            cylinder("extractor-hub", paint, 0.142, 0.04, 0, 0.48, -0.266, Math.PI / 2);
            for (const x of [-0.36, 0.36]) for (const y of [0.12, 0.84]) bolt(x, y, -0.079, rust);
        } else {
            const wide = variant === 1;
            const width = wide ? 1.52 : 1.27;
            const shroud=width+.16;
            box("vent-backed-recess",recess,shroud,.67,.11,0,.36,.038);
            for(const sign of [-1,1]) {
                box("vent-upright",iron,.085,.68,.25,sign*(width*.5+.047),.36,-.058);
                box("vent-beveled-edge",paint,.032,.57,.071,sign*(width*.5+.016),.36,-.169);
                box("vent-cap-rail",iron,shroud,.074,.25,0,.36+sign*.309,-.058);
                box("vent-cap-fold",paint,width,.027,.092,0,.36+sign*.274,-.176);
            }
            for (let blade=0;blade<7;blade++) {
                const wear=blade === (hash>>>16)%7, y=.129+blade*.071;
                const panel=MeshBuilder.CreateBox("vent-sloped-louver",{width:width+.022,height:.023,depth:.166},scene);
                place(panel,wear?rust:paint,0,y,-.077,-.44,wear ? offset*.36 : 0);
                box("vent-louver-downturned-lip",wear?rust:iron,width+.016,.025,.022,0,y-.028,-.152);
            }
            if (wide) for(const x of [-.24,.24]) box("vent-mullion",iron,.037,.545,.06,x,.36,-.17);
            for(const x of [-width*.515,width*.515]) for(const y of [.065,.653]) bolt(x,y,-.188,paint);
            box("vent-drip-trace",rust,.038,.09,.018,width*.31,.077,-.158,offset);
            if (showroom) paintedSign(["EXAUSTÃO","DUTO / A-04","INSPEÇÃO  06-64"],width*.28,.655,-.185,.174,.049);
        }
    } else if (type === "junction") {
        const width = variant === 1 ? 1.07 : variant === 2 ? 0.68 : 0.91;
        box("junction-backplate",iron,width,.84,.12,0,.46,.038);
        for (const sign of [-1,1]) {
            box("junction-sidewall",iron,.065,.84,.220,sign*(width*.5-.025),.46,-.064);
            box("junction-rail",iron,width,.059,.224,0,.46+sign*.389,-.064);
        }
        box("junction-bakelite-panel",recess,width-.14,.69,.056,0,.46,-.057);
        box("junction-copper-bar",copper,width-.19,.042,.036,0,.646,-.101);
        const switches=variant===1?3:variant===2?1:2;
        for(let i=0;i<switches;i++){
            const x=(i-(switches-1)/2)*.19;
            box("breaker-earthenware",porcelain,.118,.207,.07,x,.44,-.107);
            box("breaker-toggle",i?rust:iron,.066,.091,.046,x,.451,-.145,(i%2?-.12:.11));
            tubing("breaker-wiring",i%2?copper:rust,[[x,.338,-.121],[x,.282,-.122],[x-.103,.242,-.096],[x-.103,.190,-.059]],.010);
            bolt(x,.645,-.128,iron);
        }
        const conduits=variant===1?[-.28,.27]:[variant===2?-.18:.26];
        for(const x of conduits){
            cylinder("junction-inlet-gland",copper,.097,.091,x,.882,.01);
            tubing("junction-entry-conduit",iron,[[x,.906,.01],[x,1.083,.01],[x-.041,1.154,.01],[x-.127,1.154,.01]],.026);
            box("junction-conduit-clamp",paint,.073,.040,.070,x,1.024,.01);
        }
        const cover=showroom ? pivot("inspection-hinge",-width*.49,.46,-.175):null;
        const originX=cover?width*.49:0, originY=cover?0:.46, originZ=cover?0:-.177;
        if (cover) target=cover;
        box("junction-enamel-cover",paint,width-.082,.744,.066,originX,originY,originZ);
        box("junction-recessed-plate",iron,width*.45,.234,.026,originX-width*.11,originY+.125,originZ-.037);
        box("junction-window-lip",copper,width*.28,.106,.032,originX-width*.12,originY+.118,originZ-.057);
        box("junction-window-dark",recess,width*.235,.077,.018,originX-width*.12,originY+.118,originZ-.080);
        for (const x of [-.049,.045]) cylinder("junction-pilot",pilot,.032,.013,originX-width*.12+x,originY+.117,originZ-.088,Math.PI/2,10);
        box("junction-latch",copper,.091,.177,.052,originX+width*.33,originY-.053,originZ-.047);
        paintedSign(["PERIGO","QUADRO ELÉTRICO","RF / CIRCUITO 02"],originX-width*.09,originY-.200,originZ-.034,width*.40,.115);
        target=root;
        for(const y of [.236,.698]) cylinder("junction-hinge-pin",iron,.063,.142,-width*.49,y,-.176);
        if(cover) root.metadata.poseCatalog=(time,clip)=>{
            const t=time%4.7;
            const amount=clip==="Aberto"?1:clip==="Fechado"?0:spring(t/.85)*(1-spring((t-2.85)/1.06));
            cover.rotation.y=amount*1.77;
        };
    } else if (type === "notice") {
        const width = variant === 2 ? 0.94 : 1.29;
        box("notice-board",iron,width,.78,.102,0,.45,0);
        box("notice-cork-liner",rust,width-.091,.68,.041,0,.45,-.052);
        for (const side of [-1,1]){
            box("notice-frame-channel",paint,width,.056,.074,0,.45+side*.366,-.035);
            box("notice-frame-return",paint,.052,.726,.077,side*(width*.5-.03),.45,-.035);
            for (const y of [.108,.79]) bolt(side*(width*.5-.031),y,-.077,copper);
        }
        const papers = variant === 1
            ? [[-0.33, 0.48, 0.37, 0.55, -0.12], [0.14, 0.45, 0.54, 0.60, 0.07], [0.41, 0.40, 0.24, 0.24, -0.14]]
            : variant === 2 ? [[0.01, 0.49, 0.69, 0.48, 0.04], [-0.19, 0.235, 0.38, 0.22, -0.1]]
            : [[-0.25, 0.46, 0.53, 0.57, -0.09], [0.29, 0.53, 0.49, 0.31, 0.084]];
        for (const [i, [x, y, w, h, tilt]] of papers.entries()) {
            const front = -.075-i*.008;
            const turn = tilt+offset;
            const at = (dx, dy) => [x + dx * Math.cos(turn) - dy * Math.sin(turn), y + dx * Math.sin(turn) + dy * Math.cos(turn)];
            box("notice-sheet", i % 2 ? paint : paper, w, h, 0.032 + i * 0.017, x, y, front, turn);
            const [clipX, clipY] = at(0, h * 0.45);
            box("notice-clip", iron, w * 0.32, 0.04, 0.028, clipX, clipY, front - 0.021, turn);
            if (showroom) {
                paintedSign(i===0 ? ["MANUTENÇÃO","ENCERRAR ÀS 23H","AVISO INTERNO / 1964"] :
                    ["REFEITÓRIO","TROCA DE TURNO","AVISO À EQUIPE"],x,y-.015,front-(.032+i*.017)*.5-.001,w*.80,h*.62,turn);
                const [pinX,pinY]=at(-w*.34,h*.35);
                bolt(pinX,pinY,front-.016,i?copper:iron);
            }
            for (let line = 0; !showroom && line < (h > 0.4 ? 4 : 2); line++) {
                const [lineX, lineY] = at(-w * 0.05, h * (0.19 - line * 0.135));
                box("notice-ink", line === 0 && (i + variant) % 2 ? rust : recess,
                    w * (line % 3 === 1 ? 0.52 : 0.68), 0.012, 0.011, lineX, lineY, front - 0.018, turn);
            }
            const [curlX, curlY] = at(w * 0.43, -h * 0.41);
            box("notice-folded-corner", paper, 0.073, 0.075, 0.026, curlX, curlY, front - 0.016, turn - 0.5);
        }
    } else {
        const width = variant === 2 ? 0.94 : 0.7;
        box("safety-case-backing", recess, width, 1.11, 0.24, 0, 0.57, 0);
        for (const y of [0.08, 1.08]) box("safety-case-rim", iron, width, 0.11, 0.34, 0, y, -0.04);
        for (const side of [-1, 1]) box("safety-case-rail", iron, 0.075, 1.11, 0.3, side * (width / 2 - 0.04), 0.58, -0.048);
        if (variant === 1) {
            cylinder("reel-backplate", iron, 0.53, 0.1, 0, 0.62, -0.115, Math.PI / 2, 12);
            cylinder("reel-hose", rust, 0.478, 0.17, 0, 0.62, -0.174, Math.PI / 2, 12);
            cylinder("reel-inner-flange", paint, 0.343, 0.03, 0, 0.62, -0.276, Math.PI / 2, 12);
            cylinder("reel-stem", iron, 0.104, 0.07, 0, 0.62, -0.315, Math.PI / 2);
            box("hose-nozzle", paper, 0.11, 0.16, 0.09, 0.175, 0.27, -0.21, -0.32);
        } else if (variant === 2) {
            box("first-aid-kit-body", paint, 0.69, 0.42, 0.19, 0, 0.59, -0.14);
            box("first-aid-kit-handle", iron, 0.29, 0.049, 0.07, 0, 0.846, -0.16);
            for (const x of [-0.117, 0.117]) box("first-aid-handle-mount", iron, 0.034, 0.079, 0.07, x, 0.816, -0.16);
            box("first-aid-vertical", paper, 0.07, 0.235, 0.021, 0, 0.598, -0.243);
            box("first-aid-horizontal", paper, 0.236, 0.066, 0.021, 0, 0.598, -0.244);
            box("first-aid-lock", iron, 0.1, 0.049, 0.071, 0, 0.393, -0.195);
        } else {
            cylinder("extinguisher-tank", rust, 0.313, 0.59, -0.029, 0.458, -0.114, 0, 12);
            place(MeshBuilder.CreateCylinder("extinguisher-shoulder", { diameterTop: 0.14, diameterBottom: 0.313, height: 0.11, tessellation: 12 }, scene),
                rust, -0.029, 0.76, -0.114);
            box("extinguisher-label", paper, 0.21, 0.134, 0.026, -0.029, 0.55, -0.27, offset);
            box("extinguisher-valve", iron, 0.117, 0.084, 0.1, -0.029, 0.853, -0.114);
            box("extinguisher-lever", paint, 0.211, 0.047, 0.065, 0.021, 0.886, -0.12, 0.17);
            const hose = MeshBuilder.CreateTube("extinguisher-hose", {
                path: [[.014,.851,-.116],[.149,.831,-.14],[.205,.746,-.152],[.188,.63,-.167],[.149,.534,-.182]]
                    .map(point => new Vector3(...point)), radius:.024, tessellation:7, cap:3
            }, scene);
            place(hose, recess, 0, 0, 0);
            box("extinguisher-hose-nozzle", iron, .05,.112,.055,.139,.509,-.18,-.28);
            box("extinguisher-strap", iron,.31,.046,.078,-.029,.307,-.232);
            box("extinguisher-cradle", iron,.34,.064,.22,-.029,.135,-.113);
            cylinder("extinguisher-collar",copper,.153,.048,-.029,.796,-.115,0,10);
            cylinder("extinguisher-manometer",iron,.092,.045,-.020,.847,-.179,Math.PI/2,12);
            cylinder("extinguisher-dial",porcelain,.069,.015,-.020,.847,-.204,Math.PI/2,12);
            box("extinguisher-dial-needle",rust,.037,.008,.007,-.022,.846,-.213,.47);
            if(showroom) paintedSign(["INCÊNDIO","ÁGUA PRESSURIZADA","INSPECIONADO  04-64"],-.029,.551,-.284,.174,.100);
        }
    }
    if (type==="safety-case") {
        const width=variant===2?.94:.70;
        const door=showroom?pivot("safety-door-hinge",-width*.48,.58,-.218):null;
        const x=door?width*.48:0, y=door?0:.58, z=door?0:-.218;
        if(door)target=door;
        for(const side of [-1,1]){
            box("safety-viewer-stile",rust,.051,1.045,.062,x+side*(width*.5-.033),y,z);
            box("safety-viewer-rail",rust,width-.022,.06,.062,x,y+side*.49,z);
        }
        box("safety-viewer-latch",copper,.071,.135,.071,x+width*.40,y+.032,z-.026);
        target=root;
        if(door) root.metadata.poseCatalog=(time,clip)=>{
            const t=time%4.8;
            const amount=clip==="Aberto"?1:clip==="Fechado"?0:spring(t/.94)*(1-spring((t-2.62)/1.06));
            door.rotation.y=amount*1.64;
        };
    }
    // Visible groups are baked per material and rigid owner; the two
    // inspection doors only articulate in the catalog.
    for (const [owner,batches] of groups) for (const [material, pieces] of batches) {
        const merged = pieces.length === 1 ? pieces[0] : Mesh.MergeMeshes(pieces, true);
        merged.name = name + "-" + material.name;
        merged.parent = owner;
        merged.material = material;
        merged.isPickable = false;
        merged.checkCollisions = false;
    }
    return root;
}

export function dressConnectedRooms(scene, root, sections, materials) {
    const types = ["junction", "vent", "notice", "safety-case"];
    const candidates = sections.filter(room => room.floor !== false
        && room.maxZ - room.minZ >= 12 && room.maxX - room.minX >= 7);
    let previousType = null;
    for (const room of candidates) {
        const hash = stableHash(room.name);
        const z = room.minZ + (room.maxZ - room.minZ) * (0.23 + (hash % 5) * 0.1275);
        const sides = hash & 1 ? [1, -1] : [-1, 1];
        const side = sides.find(direction => {
            const edge = direction < 0 ? room.minX : room.maxX;
            const sideName = direction < 0 ? "minX" : "maxX";
            return !room.openEdges?.includes(sideName) && !sections.some(other =>
                other !== room && (direction < 0 ? other.maxX : other.minX) === edge
                && z > other.minZ - 1.2 && z < other.maxZ + 1.2);
        });
        if (!side) continue;
        const key = room.name.toLowerCase();
        const preferred = /cell|medical|triage/.test(key) ? "safety-case"
            : /office|entry|records|lobby|observation|archive/.test(key) ? "notice"
                : /generat|control|machin|electri/.test(key) ? "junction"
                    : /ventilat|duct|tunnel/.test(key) ? "vent" : types[(hash >>> 5) % types.length];
        const type = preferred === previousType ? types[(types.indexOf(preferred) + 1 + (hash >>> 9) % 3) % types.length] : preferred;
        previousType = type;
        const art = createInteriorProp(scene, materials, room.name + "-dressing", type);
        art.parent = root;
        art.position.set(side < 0 ? room.minX + 0.19 : room.maxX - 0.19, type === "vent" ? 2.5 : 1.15, z);
        art.rotation.y = side * Math.PI / 2;
    }
}
