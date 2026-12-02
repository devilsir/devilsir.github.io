import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { fittedMesh, joinDetails, sculpt } from "../entities/HorrorMesh.js";

function workshopParts(root,materials,id) {
    const scene=root.getScene(), batches=new Map();
    const finish=(name,r,g,b,rough=.84,metal=.12)=>materials.solid("workshop-"+name,new Color3(r,g,b),rough,metal);
    const stage=(m,mat,x,y,z,pitch=0,roll=0)=>{
        m.position.set(x,y,z);m.rotation.set(pitch,0,roll);
        if(!batches.has(mat))batches.set(mat,[]);
        batches.get(mat).push(m);
        return m;
    };
    const box=(label,mat,w,h,d,x,y,z,pitch=0,roll=0)=>
        stage(MeshBuilder.CreateBox(id+"-"+label,{width:w,height:h,depth:d},scene),mat,x,y,z,pitch,roll);
    const cylinder=(label,mat,lower,upper,h,x,y,z,pitch=0,tessellation=14)=>
        stage(MeshBuilder.CreateCylinder(id+"-"+label,{diameterBottom:lower,diameterTop:upper,height:h,tessellation},scene),mat,x,y,z,pitch);
    const bake=()=>{
        const finished=[];
        for(const [mat,parts] of batches) {
            const material=mat.clone(id+"-"+mat.name);
            const mesh=joinDetails(id+"-"+mat.name,parts,root,material);
            mesh.checkCollisions=false;
            finished.push(mesh);
        }
        return finished;
    };
    const tube=(label,mat,points,radius)=>stage(MeshBuilder.CreateTube(id+"-"+label,{
        path:points.map(p=>new Vector3(...p)),radius,tessellation:7,cap:3
    },scene),mat,0,0,0);
    return {scene,finish,box,cylinder,tube,bake};
}

export function dressMetalBarrel(anchor,materials) {
    const scene=anchor.getScene(), shell=new TransformNode(anchor.name+"-steel-skin",scene);
    shell.parent=anchor;shell.position.y=-.775;
    const {finish,box,cylinder,bake}=workshopParts(shell,materials,anchor.name+"-trim");
    const paint=finish("drum-oxide-enamel",.28,.348,.346,.90,.21);
    const edge=finish("drum-rolled-steel",.237,.254,.238,.66,.42);
    const rust=finish("drum-rust",.44,.24,.12,.92,.13);
    const primer=finish("drum-aged-label",.64,.548,.331,.95);
    fittedMesh(sculpt(anchor.name+"-pressed-steel",scene,[
        [.021,.398,.390],[.050,.441,.432],[.086,.430,.426],
        [.24,.415,.426,.012,-.002],[.33,.429,.430],[.406,.433,.435],
        [.49,.423,.419,-.014,.009],[.62,.408,.420,-.016,.012],
        [.78,.434,.428,-.010],[.94,.427,.441,0,.009],[1.041,.415,.43,-.008],
        [1.119,.426,.435],[1.211,.431,.432,.011,0],[1.35,.417,.416],
        [1.46,.433,.438],[1.49,.447,.447],[1.533,.416,.414]
    ],18,1),shell,paint.clone(anchor.name+"-enamel"),0,0,0);
    for(const y of [.061,.361,1.150,1.506]) {
        cylinder("rolled-collar",edge,.892,.900,.051,0,y,0,0,18);
        cylinder("collar-wear",rust,.906,.906,.009,0,y+.014,0,0,18);
    }
    cylinder("inset-top",edge,.832,.810,.043,0,1.501,0,0,18);
    cylinder("lid-inset",paint,.735,.735,.017,0,1.526,0,0,18);
    cylinder("wide-fill-plug",rust,.167,.147,.031,-.18,1.544,.106,0,8);
    cylinder("small-breather",edge,.089,.074,.022,.184,1.543,-.14,0,8);
    for(const side of [-1,1]) {
        box("dated-label",primer,.296,.162,.046,0,.815,side*.408,0,side*.08);
        box("stencil-top",rust,.198,.025,.021,0,.846,side*.438,0,side*.08);
        box("stencil-bottom",edge,.166,.017,.024,0,.785,side*.435,0,side*.08);
    }
    bake();
    // Keep the unchanged cylinder for picking and motion collision.
    anchor.visibility=.001;
    return shell;
}

export function dressSpotlight(root,bulb,materials) {
    const scene=root.getScene(), can=new TransformNode(root.name+"-spotlight-housing",scene);
    can.parent=root;can.rotation.x=Math.PI/2+Math.atan(.25);
    const {finish,box,cylinder,bake}=workshopParts(can,materials,root.name+"-optics");
    const casing=finish("spot-dark-enamel",.22,.235,.224,.78,.25);
    const iron=finish("spot-cast-iron",.132,.129,.114,.84,.24);
    const brass=finish("spot-aged-brass",.37,.274,.146,.63,.28);
    const glass=finish("spot-frosted-glass",.59,.553,.426,.63,.05);
    cylinder("rear-cap",iron,.40,.49,.125,0,-.305,0);
    cylinder("die-cast-body",casing,.48,.655,.49,0,-.062,0);
    cylinder("focus-collar",iron,.664,.719,.079,0,.221,0,0,16);
    cylinder("bezel",brass,.690,.681,.037,0,.27,0,0,16);
    cylinder("fresnel-support",glass,.538,.525,.025,0,.291,0,0,18);
    for(const x of [-.209,-.105,0,.105,.209])
        box("lens-flute",brass,.015,.011,Math.sqrt(.25**2-x*x)*1.88,x,.306,0);
    for(const side of [-1,1]) {
        box("vented-shell",iron,.044,.31,.125,side*.235,-.075,.127);
        for(let i=0;i<4;i++)box("vent-slit",brass,.021,.022,.081,side*.260,-.176+i*.069,.128);
        cylinder("side-pivot",brass,.139,.129,.031,side*.285,-.09,0,Math.PI/2,8).rotation.z=Math.PI/2;
    }
    const neck=bake();
    const frame=workshopParts(root,materials,root.name+"-spot-mount");
    frame.box("mount-back",iron,.64,.054,.46,0,-.41,-.15);
    for(const side of [-1,1]) {
        frame.box("mount-arm",iron,.055,.33,.088,side*.315,-.248,-.074,0,side*.08);
        frame.cylinder("mount-bolt",brass,.099,.088,.023,side*.232,-.376,-.248,0,8);
    }
    frame.bake();
    bulb.parent=can;
    bulb.position.set(0,.303,0);
    bulb.scaling.set(1.49,.095,1.49);
    return neck;
}

export function dressCheckpoint(root,base,ring,materials) {
    const {finish,box,cylinder,bake}=workshopParts(root,materials,root.name+"-pedestal");
    const shell=finish("checkpoint-black-iron",.17,.183,.181,.78,.28);
    const nickel=finish("checkpoint-knurled",.40,.43,.39,.61,.31);
    const seal=finish("checkpoint-recess",.062,.077,.078,.92);
    const emblem=finish("checkpoint-badge",.43,.35,.198,.63,.27);
    base.material=shell.clone(base.name+"-finish");
    cylinder("foot",seal,1.42,1.32,.057,0,.027,0,0,20);
    cylinder("shoulder",nickel,1.407,1.245,.067,0,.218,0,0,20);
    cylinder("recessed-inlay",seal,1.174,1.174,.026,0,.258,0,0,20);
    cylinder("raised-center",shell,.675,.54,.058,0,.290,0,0,12);
    cylinder("center-stamp",emblem,.324,.292,.013,0,.323,0,0,8);
    for(let i=0;i<8;i++){
        const a=i*Math.PI/4, s=Math.sin(a),c=Math.cos(a);
        const segment=box("raised-radial-stop",nickel,.083,.031,.124,s*.459,.288,c*.459);
        segment.rotation.y=a;
    }
    for(const x of [-.38,.38])for(const z of [-.36,.36])
        cylinder("rim-fastener",emblem,.061,.057,.019,x,.278,z,0,6);
    for(const side of [-1,1])box("plate",emblem,.334,.078,.047,0,.142,side*.670);
    ring.position.y=.280;
    return bake();
}


// Two deliberately different period fittings, with the bulb and actual
// PointLight controlled together. No shadow maps or extra emitters are used.
export function dressPointFixture(root,bulb,materials,broken=false) {
    const {finish,box,cylinder,tube,bake}=workshopParts(root,materials,root.name+"-fitting");
    const enamel=finish("fitting-enamel",.36,.41,.40,.77,.16);
    const iron=finish("fitting-cast",.145,.151,.140,.83,.25);
    const copper=finish("fitting-brass",.47,.345,.179,.67,.30);
    const rust=finish("fitting-oxide",.42,.237,.126,.93,.13);
    if(!broken){
        box("sconce-back",iron,.59,.68,.087,0,.083,.175);
        box("sconce-trim",enamel,.534,.591,.068,0,.083,.126);
        box("sconce-bracket",iron,.243,.11,.258,0,.225,.034);
        cylinder("sconce-socket",copper,.269,.295,.093,0,.185,-.108);
        bulb.position.set(0,.010,-.107);
        bulb.scaling.set(1.39,1.62,1.20);
        for(const side of [-1,1]){
            for(const y of [-.145,.310])cylinder("sconce-screw",copper,.058,.051,.020,side*.206,y,.086,Math.PI/2,8);
            tube("sconce-cage",iron,[[side*.136,.18,-.103],[side*.201,.092,-.125],
                [side*.207,-.107,-.126],[side*.157,-.211,-.121],[side*.073,-.226,-.111]],.013);
            tube("sconce-rib",copper,[[side*.119,.18,-.18],[side*.148,.063,-.244],
                [side*.133,-.116,-.243],[side*.058,-.224,-.179]],.011);
        }
        box("sconce-bottom-shoe",iron,.227,.054,.193,0,-.221,-.109);
    } else {
        box("loose-ceiling-plate",iron,.47,.079,.328,.027,.548,.024,0,.061);
        box("plate-torn-edge",rust,.125,.093,.331,.167,.536,.025,0,.10);
        for(const x of [-.123,.163])cylinder("plate-rivet",copper,.051,.044,.019,x,.492,.106,0,7);
        tube("loose-wiring",iron,[[.113,.521,.049],[.101,.424,.069],[-.035,.354,.005],
            [-.082,.267,-.017],[-.066,.218,-.041]],.025);
        tube("loose-copper-lead",rust,[[.147,.49,.045],[.179,.411,.04],[.149,.357,.038],[.187,.313,.028]],.009);
        const hat=cylinder("crushed-hood",rust,.445,.174,.152,-.047,.191,-.036);
        hat.rotation.z=-.15;
        cylinder("broken-socket",iron,.213,.217,.091,-.051,.131,-.046);
        cylinder("socket-contact",copper,.177,.175,.033,-.062,.079,-.044);
        bulb.position.set(-.075,-.030,-.065);
        bulb.rotation.z=-.16;bulb.scaling.set(.92,1.07,.85);
        tube("bent-guard",iron,[[-.245,.134,-.046],[-.259,.033,-.105],[-.212,-.123,-.134],[-.124,-.158,-.122]],.013);
        tube("broken-guard",copper,[[.104,.157,-.068],[.145,.058,-.105],[.123,.015,-.151]],.010);
    }
    const glow=bulb.material.emissiveColor.clone();
    return {
        meshes:bake(),
        glow(level) { glow.scaleToRef(.012+.988*level,bulb.material.emissiveColor); }
    };
}

export function sampleLampFlicker(seconds, calm=false, offset=0) {
    if(calm)return .79;
    const x=((seconds+offset)%6.4+6.4)%6.4;
    const smooth=t=>{const q=Math.max(0,Math.min(1,t));return q*q*(3-2*q);};
    const dip=(start,end)=>smooth((x-start)/.28)*(1-smooth((x-end)/.49));
    return (.90+.058*Math.sin(x*Math.PI/3.2))*(1-.83*dip(1.76,2.33))*(1-.64*dip(4.28,4.62));
}
