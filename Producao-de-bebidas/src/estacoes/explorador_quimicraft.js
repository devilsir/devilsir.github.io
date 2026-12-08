/* Modelo do explorador reaproveitado de QuimiCraft/js/player-models.js. */
import * as THREE from '../../vendor/three.module.js';
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const yAxis = new THREE.Vector3(0, 1, 0);
const cut = .065;
const outline = new THREE.Shape();
outline.moveTo(-.43 + cut, -.43);
for (const [x, y] of [[.43-cut,-.43],[.43,-.43+cut],[.43,.43-cut],[.43-cut,.43],
  [-.43+cut,.43],[-.43,.43-cut],[-.43,-.43+cut]]) outline.lineTo(x, y);
outline.closePath();
const faceted = new THREE.ExtrudeGeometry(outline, {depth:.86, bevelEnabled:true, bevelThickness:.07, bevelSize:.07, bevelSegments:1});
faceted.translate(0, 0, -.43);
const metal = new THREE.MeshStandardMaterial({color:0xa5c2cc, metalness:.64, roughness:.26});
const edge = new THREE.MeshStandardMaterial({color:0xe8f8f5, metalness:.62, roughness:.18});
const brass = new THREE.MeshStandardMaterial({color:0xd4a44e, metalness:.72, roughness:.28});
const dark = new THREE.MeshLambertMaterial({color:0x1b2830});
const leather = new THREE.MeshLambertMaterial({color:0x49342e});
const thread = new THREE.MeshLambertMaterial({color:0xd8c4a8});
const crystal = new THREE.MeshStandardMaterial({color:0x78f0e4, emissive:0x28b8ad, emissiveIntensity:.42});
function mesh(parent, geometry, mat, xyz, size, rotation = [0,0,0]) {
  const node = new THREE.Mesh(geometry, mat);
  node.position.set(...xyz);
  node.scale.set(...size);
  node.rotation.set(...rotation);
  node.userData.noShadow = Array.isArray(mat) ? mat.some(part => part.transparent) : mat.transparent;
  node.castShadow = false;
  parent.add(node);
  return node;
}
const box = (group, mat, pos, size, rot) => mesh(group, boxGeo, mat, pos, size, rot);
const bevel = (group, mat, pos, size, rot) => mesh(group, faceted, mat, pos, size, rot);

function bar(parent, mat, a, b, width, depth = width) {
  const direction = new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const segment = bevel(parent, mat, a.map((value, index) => (value + b[index]) / 2), [width,direction.length(),depth]);
  segment.quaternion.setFromUnitVectors(yAxis, direction.normalize());
  return segment;
}

function avatar(p) {
  const {skin, skinLight, skinShade, sleeve, coat, coatShade, pants, hair, boot} = p;
  const root = new THREE.Group();
  root.name = "Explorador do QuimiCraft";
  const bodyPose=new THREE.Group();
  bodyPose.name="Raiz visual da passada";
  root.add(bodyPose);
  const torso = new THREE.Group();
  const hipHeight=.838;
  torso.position.y = 1.14;
  bodyPose.add(torso);
  bevel(torso,coat,[0,0,0],[.55,.66,.33]);
  const feminineChest=new THREE.Group();
  feminineChest.name="Caimento do busto";
  torso.add(feminineChest);
  const chestFit=new THREE.Group();
  chestFit.name="Equipamento do torso";
  torso.add(chestFit);
  const backFit=new THREE.Group();
  backFit.name="Equipamento das costas";
  torso.add(backFit);
  for(const side of [-1,1]){
    bevel(feminineChest,coat,[side*.114,.055,-.149],[.243,.207,.236],[.08,side*.054,side*.05]);
    bevel(feminineChest,coatShade,[side*.110,-.021,-.207],[.207,.07,.105],[.32,0,-side*.05]);
  }
  const outfits=Array.from({length:6},()=>new THREE.Group());
  outfits.slice(1).forEach((group,index)=>{group.name="Traje "+(index+1);torso.add(group)});
  const [,field,workshop,nomad,mystic,hiker]=outfits;
  for(const side of [-1,1]){
    bevel(field,sleeve,[side*.192,.035,-.196],[.178,.308,.085]);
    bevel(field,brass,[side*.193,.082,-.246],[.132,.025,.012]);
    bevel(workshop,leather,[side*.184,.029,-.208],[.079,.396,.037],[0,0,side*.12]);
    bevel(nomad,sleeve,[side*.19,.256,.013],[.263,.139,.437],[0,0,side*.18]);
    bevel(mystic,coatShade,[side*.253,.01,.156],[.124,.54,.27],[0,0,side*.08]);
    bar(mystic,brass,[side*.234,.246,-.189],[side*.042,.023,-.259],.029);
    bevel(hiker,coatShade,[side*.207,.064,-.167],[.158,.274,.124],[0,0,side*.09]);
    bevel(hiker,thread,[side*.203,-.03,-.238],[.105,.035,.012]);
  }
  bevel(workshop,sleeve,[0,-.172,-.171],[.42,.263,.083]);
  bevel(workshop,brass,[0,-.132,-.22],[.347,.024,.017]);
  bevel(nomad,sleeve,[0,.244,-.129],[.396,.108,.187]);
  bevel(nomad,coatShade,[-.058,.107,-.218],[.183,.163,.103],[.15,0,-.32]);
  bevel(mystic,sleeve,[0,-.163,.166],[.452,.398,.087],[.17,0,0]);
  bevel(hiker,sleeve,[0,.212,.055],[.48,.151,.37]);
  const shoulderPanels=[];
  bevel(torso,coatShade,[0,-.205,0],[.49,.24,.32]);
  for (const side of [-1,1]) {
    bevel(torso,sleeve,[side*.217,.202,-.015],[.126,.208,.331],[0,0,side*.13]);
    bevel(torso,coatShade,[side*.128,.143,-.172],[.079,.25,.038],[0,0,side*.31]);
    bevel(torso,coat,[side*.174,-.142,-.181],[.153,.132,.045]);
    box(torso,brass,[side*.169,-.097,-.206],[.075,.019,.015]);
    bevel(torso,leather,[side*.211,0,.151],[.059,.645,.064],[0,0,side*.11]);
  }
  box(torso,leather,[0,-.27,0],[.532,.071,.345]);
  bevel(torso,brass,[0,-.27,-.185],[.105,.072,.037]);
  box(torso,dark,[0,-.272,-.206],[.05,.028,.011]);
  box(torso,sleeve,[0,.093,-.172],[.058,.223,.025]);
  box(torso,metal,[.164,.098,-.185],[.085,.06,.025],[0,0,.07]);
  box(torso,crystal,[.168,.099,-.204],[.052,.022,.012]);
  bevel(torso,dark,[0,.027,.252],[.366,.409,.196]);
  bevel(torso,leather,[0,.011,.324],[.283,.281,.095]);
  bevel(torso,brass,[0,.054,.378],[.175,.061,.018]);
  for (const side of [-1,1]) box(torso,metal,[side*.155,-.15,.33],[.051,.04,.06]);

  const head = new THREE.Group();
  head.position.y=1.74;
  bodyPose.add(head);
  bevel(bodyPose,skinShade,[0,1.49,0],[.172,.186,.177]);
  bevel(head,skin,[0,.007,0],[.421,.405,.407]);
  bevel(head,skinShade,[0,-.125,.037],[.374,.151,.321]);
  bevel(head,skin,[0,-.127,-.117],[.31,.132,.164]);
  const eyes=[];
  for (const side of [-1,1]) {
    bevel(head,skinShade,[side*.223,-.025,.015],[.064,.122,.108]);
    bevel(head,skinLight,[side*.241,-.019,-.009],[.038,.067,.055]);
    bevel(head,skinLight,[side*.153,-.071,-.184],[.077,.061,.04]);
    const eye = new THREE.Group();
    eye.position.set(side*.088,.038,-.191);
    head.add(eye);eyes.push(eye);
    bevel(eye,dark,[0,0,0],[.086,.057,.022]);
    box(eye,edge,[0,-.001,-.014],[.07,.035,.012]);
    box(eye,leather,[side*-.009,-.001,-.022],[.036,.036,.013]);
    box(eye,dark,[side*-.012,-.001,-.03],[.018,.031,.01]);
    box(eye,edge,[.008,.01,-.036],[.01,.009,.005]);
    bevel(head,hair,[side*.092,.104,-.202],[.099,.025,.021],[0,0,side*.09]);
  }
  bevel(head,skinLight,[0,-.026,-.209],[.059,.087,.056]);
  bevel(head,skinShade,[0,-.119,-.203],[.091,.026,.015]);
  const headGear = new THREE.Group();
  head.add(headGear);
  const hairStyles=[];
  for (const style of ["short","long","bun","mohawk","coils","braids","buzz","bob","pony","side","afro","locks","shaved"]) {
    const group=new THREE.Group();
    group.name="Cabelo "+style;
    group.visible=style==="short";
    head.add(group);
    hairStyles.push(group);
    if(style==="shaved")continue;
    if(style==="buzz"){
      bevel(group,hair,[0,.174,.01],[.413,.094,.407]);
      bevel(group,hair,[0,.122,.188],[.387,.087,.044]);
      continue;
    }
    if(style==="side"){
      for(let i=0;i<5;i++)bevel(group,hair,[(i-2)*.079,.214-i*.01,-.052-i*.021],[.126,.098,.285],[.11,i*.095,-.27]);
    }
    if(style==="afro"){
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){
        bevel(group,hair,[(i-1.5)*.134,.222+(i===0||i===3?0:.062),(j-1)*.151+.022],[.185,.213,.202],[j*.17,i*.33,.15*i]);
      }
      for(const side of [-1,1])bevel(group,hair,[side*.215,.164,.1],[.154,.185,.282],[0,0,side*.2]);
    }
    if(style==="pony"){
      bevel(group,sleeve,[0,.193,.229],[.145,.103,.144]);
      for(let i=0;i<4;i++)bevel(group,hair,[.027*i,.135-i*.086,.259+i*.021],[.149-i*.016,.145,.125],[.33,i*.28,.1]);
    }
    if(style==="bob"||style==="locks"){
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const len=style==="bob"?.19:.265+i*.045;
        bevel(group,hair,[side*(.202+i*.009),.043-len*.35,.151-i*.117],[.088,len,.108],[.15,side*.12,side*.19]);
        if(style==="locks")bevel(group,brass,[side*(.205+i*.009),.043-len*.79,.15-i*.117],[.085,.025,.085],[0,0,side*.19]);
      }
    }
    if (style==="mohawk") {
      for (let i=0;i<5;i++) bevel(group,hair,[0,.231+Math.sin(i*Math.PI/5)*.06,(i-2)*.105],[.123,.184,.121],[(i-2)*.15,0,0]);
      continue;
    }
    if(style==="coils"){
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){
        bevel(group,hair,[(i-1.5)*.101,.188+(i%2+j%2)*.017,(j-1)*.117],[.124,.116,.144],[.12*j,.3*i,.18*j]);
      }
    }
    bevel(group,hair,[0,.162,.009],[.435,.158,.431]);
    bevel(group,hair,[0,.07,.177],[.388,.169,.076]);
    for (const side of [-1,1]) {
      bevel(group,hair,[side*.189,.095,.027],[.061,.177,.341],[0,0,side*.05]);
      for (let q=0;q<3;q++) bevel(group,hair,[side*(.083+q*.049),.149-q*.023,-.203],[.076,.09,.067],[0,0,side*.24]);
      if (style==="braids") {
        for(let i=0;i<5;i++)bevel(group,i===4?sleeve:hair,[side*(.217+i*.012),.028-i*.072,.115],[.071,.095,.079],[.14,i*.43,-side*.12]);
      }
      if (style==="long") {
        for (let i=0;i<3;i++) bevel(group,hair,[side*(.173+i*.027),-.098-i*.087,.164+i*.015],[.118,.23,.126],[.12,side*.18,side*.06]);
      }
    }
    if (style==="long") bevel(group,hair,[0,-.16,.189],[.361,.455,.134],[.09,0,0]);
    if (style==="bun") {
      bevel(group,sleeve,[0,.232,.148],[.154,.096,.165]);
      bevel(group,hair,[0,.3,.187],[.249,.184,.223],[.2,.33,.18]);
    }
  }

  const tucked=new THREE.Group();
  tucked.name="Cabelo ajustado ao equipamento";
  head.add(tucked);
  bevel(tucked,hair,[0,.178,.080],[.398,.103,.260]);
  const tuckedFront=bevel(tucked,hair,[0,.164,-.073],[.398,.087,.220]);
  bevel(tucked,hair,[0,.101,.159],[.347,.109,.106]);
  const tied=new THREE.Group();
  tied.name="Mechas presas na nuca";
  tucked.add(tied);
  bevel(tied,hair,[0,-.068,.191],[.281,.244,.084]);
  bevel(tied,sleeve,[0,-.147,.211],[.091,.037,.054]);
  bevel(tied,hair,[0,-.208,.208],[.118,.131,.078],[.15,0,.12]);
  const beards=Array.from({length:6},()=>new THREE.Group());
  beards.forEach((group,i)=>{group.name="Barba "+i;head.add(group)});
  for(const side of [-1,1]){
    bevel(beards[1],hair,[side*.047,-.074,-.211],[.083,.024,.037],[0,0,-side*.19]);
    bevel(beards[2],hair,[side*.156,-.114,-.142],[.095,.108,.107],[0,0,side*.28]);
    bevel(beards[4],hair,[side*.125,-.13,-.167],[.151,.124,.09],[0,0,side*.25]);
    bevel(beards[5],hair,[side*.119,-.135,-.145],[.131,.139,.116],[0,0,side*.33]);
  }
  bevel(beards[2],hair,[0,-.188,-.127],[.324,.071,.14]);
  bevel(beards[3],hair,[0,-.167,-.176],[.112,.113,.098],[.24,0,0]);
  bevel(beards[4],hair,[0,-.181,-.158],[.279,.102,.123]);
  bevel(beards[5],hair,[0,-.19,-.159],[.255,.128,.132]);
  bevel(beards[5],hair,[0,-.276,-.189],[.126,.159,.086],[.25,0,-.11]);
  bevel(beards[5],brass,[.009,-.313,-.194],[.112,.024,.092],[.25,0,-.11]);

  const gloves=[];
  const shoes=[];
  const footwear=[];
  const gloveMat = new THREE.MeshLambertMaterial({color:0x526d66});
  const shoeMat = new THREE.MeshLambertMaterial({color:0x40484e});

  function hand(parent, side) {
    const cuff=bevel(parent,gloveMat,[0,.04,-.005],[.161,.091,.163]);
    gloves.push(cuff);
    const palm=bevel(parent,skin,[0,-.014,.012],[.151,.125,.147]);
    const fingers=[];
    for(let i=0;i<4;i++){
      const finger=new THREE.Group(),tip=new THREE.Group();
      finger.position.set((i-1.5)*.034,-.055,-.043);
      tip.position.y=-.045;
      parent.add(finger);
      finger.add(tip);
      const a=bevel(finger,skinLight,[0,-.025,-.008],[.035,.058,.038]);
      const b=bevel(tip,skin,[0,-.018,0],[.034,.042,.035]);
      fingers.push({finger,tip,a,b});
    }
    const thumb=new THREE.Group();
    thumb.position.set(side*.076,-.009,-.04);
    parent.add(thumb);
    const pad=bevel(thumb,skinShade,[0,-.036,-.015],[.052,.075,.049]);
    function flex(strength,dt){
      const smooth=1-Math.exp(-14*dt);
      fingers.forEach(({finger,tip},i)=>{
        finger.rotation.x=THREE.MathUtils.lerp(finger.rotation.x,.18+strength*(1.17+i*.05),smooth);
        tip.rotation.x=THREE.MathUtils.lerp(tip.rotation.x,.15+strength*1.18,smooth);
      });
      thumb.rotation.y=side*(.10+strength*.52);
      thumb.rotation.z=side*(.28+strength*.43);
    }
    function dress(gloved){
      palm.material=gloved?gloveMat:skin;
      pad.material=gloved?gloveMat:skinShade;
      for(const {a,b} of fingers){a.material=gloved?gloveMat:skinLight;b.material=gloved?gloveMat:skin}
    }
    return {flex,dress};
  }

  function arm(side) {
    const shoulder = new THREE.Group();
    const elbow = new THREE.Group();
    const wrist = new THREE.Group();
    shoulder.position.set(side*.365,1.406,.03);
    bodyPose.add(shoulder);
    bevel(shoulder,coat,[0,-.115,0],[.194,.285,.237],[0,0,side*.074]);
    bevel(shoulder,sleeve,[side*.04,-.039,-.03],[.134,.117,.204]);
    shoulderPanels.push(bevel(shoulder,coatShade,[side*.027,-.055,-.025],[.209,.164,.258],[0,0,side*.1]));
    elbow.position.y=-.26;
    shoulder.add(elbow);
    bevel(elbow,coatShade,[0,-.083,0],[.163,.227,.186]);
    bevel(elbow,sleeve,[0,-.177,0],[.184,.066,.207]);
    wrist.position.set(0,-.244,-.027);
    elbow.add(wrist);
    const fingers=hand(wrist,side);
    return {shoulder,elbow,wrist,fingers};
  }

  function leg(side) {
    const hip = new THREE.Group();
    const knee = new THREE.Group();
    hip.position.set(side*.148,hipHeight,0);
    bodyPose.add(hip);
    hip.rotation.order="ZXY";
    bevel(hip,pants,[0,-.183,0],[.257,.426,.264]);
    bevel(hip,coatShade,[side*.097,-.136,.022],[.066,.171,.158]);
    knee.position.y=-.374;
    hip.add(knee);
    bevel(knee,pants,[0,-.124,.004],[.213,.285,.217]);
    const styles=Array.from({length:5},()=>new THREE.Group());
    const [standard,sneaker,hiker,formal,sandals]=styles;
    const ankle=new THREE.Group(),footModels=new THREE.Group();
    ankle.name=side<0?"Pé esquerdo":"Pé direito";
    ankle.position.y=-.365;footModels.position.y=.365;
    knee.add(ankle);ankle.add(footModels);
    styles.forEach((group,index)=>{group.name="Calçado "+index;footModels.add(group)});
    footwear.push(styles);
    for(const group of styles)box(group,group===sneaker?thread:dark,[0,-.407,-.051],[.246,.049,.334]);
    bevel(standard,boot,[0,-.291,-.047],[.24,.209,.324]);
    for(let i=0;i<2;i++)bar(standard,thread,[-.067+i*.014,-.227,-.181],[.07-i*.017,-.255-i*.038,-.184],.016,.016);
    bevel(sneaker,sleeve,[0,-.347,-.057],[.238,.119,.314]);
    bevel(sneaker,thread,[0,-.343,-.189],[.191,.068,.067]);
    for(const z of [-.12,-.084])box(sneaker,thread,[0,-.279,z],[.107,.017,.016]);
    bevel(hiker,leather,[0,-.289,-.058],[.24,.236,.318]);
    bevel(hiker,brass,[side*.12,-.244,-.101],[.031,.071,.079]);
    bevel(hiker,dark,[0,-.358,-.179],[.239,.086,.098]);
    bevel(formal,dark,[0,-.339,-.063],[.234,.133,.323]);
    bevel(formal,brass,[0,-.275,-.105],[.131,.02,.047]);
    bevel(sandals,skin,[0,-.359,-.056],[.217,.083,.287]);
    for(const z of [-.129,.023])bevel(sandals,leather,[0,-.329,z],[.229,.046,.047],[0,side*.17,0]);
    shoes.push(bevel(footModels,shoeMat,[0,-.301,-.066],[.258,.251,.357]));
    const thighFit=new THREE.Group(),shinFit=new THREE.Group(),bootFit=new THREE.Group();
    thighFit.name="Equipamento da coxa";shinFit.name="Equipamento da canela";bootFit.name="Bota equipada";
    hip.add(thighFit);knee.add(shinFit);footModels.add(bootFit);
    return {hip,knee,ankle,thighFit,shinFit,bootFit,side};
  }
  const arms=[arm(-1),arm(1)];
  const legs=[leg(-1),leg(1)];

  const epi = {};
  const branco = new THREE.MeshLambertMaterial({ color: 0xf3f3e9 });
  const costura = new THREE.MeshLambertMaterial({ color: 0xadc6c2 });
  const visor = new THREE.MeshPhysicalMaterial({ color: 0xaaddf7, roughness: .10, transparent: true, opacity: .38, depthWrite: false });
  const novoEpi = (id, parent) => {
    const g = new THREE.Group();
    g.visible = false;
    parent.add(g);
    epi[id] = g;
    return g;
  };
  const roupaBase = new THREE.Group();
  roupaBase.name = 'Traje e mochila por baixo do EPI';
  for (const parte of [...torso.children]) roupaBase.add(parte);
  torso.add(roupaBase);
  const roupaBracos = [];

  const jaleco = novoEpi('jaleco', torso);
  jaleco.name = 'Jaleco fechado';
  const tecido = new THREE.MeshStandardMaterial({ color:0xf2f2e7, roughness:.94, metalness:0 });
  const lapela = new THREE.MeshStandardMaterial({ color:0xe4eae3, roughness:.92, side:THREE.DoubleSide });
  const bolsoMat = new THREE.MeshStandardMaterial({ color:0xe7ebe1, roughness:.94 });
  const linha = new THREE.MeshLambertMaterial({ color:0xb6c6c0 });
  const botaoMat = new THREE.MeshStandardMaterial({ color:0xecede3, roughness:.39 });
  const contorno = new THREE.Shape();
  contorno.moveTo(-.277,-.60);
  contorno.quadraticCurveTo(-.282,-.30,-.265,-.18);
  contorno.lineTo(-.300,.215);
  contorno.quadraticCurveTo(-.291,.295,-.172,.316);
  contorno.lineTo(-.100,.308);
  contorno.lineTo(0,.111);
  contorno.lineTo(.100,.308);
  contorno.lineTo(.172,.316);
  contorno.quadraticCurveTo(.291,.295,.300,.215);
  contorno.lineTo(.265,-.18);
  contorno.quadraticCurveTo(.283,-.30,.277,-.60);
  contorno.quadraticCurveTo(0,-.627,-.277,-.60);
  const corpoJaleco = new THREE.Mesh(new THREE.ExtrudeGeometry(contorno, { depth:.375, bevelEnabled:true, bevelSize:.014, bevelThickness:.013, bevelSegments:2, curveSegments:8 }), tecido);
  corpoJaleco.position.z = -.193;
  jaleco.add(corpoJaleco);
  bevel(jaleco,sleeve,[0,.211,-.136],[.205,.183,.091]);
  bevel(jaleco,lapela,[0,.252,.145],[.251,.111,.078]);
  bevel(jaleco,tecido,[0,.206,.180],[.233,.196,.048]);
  bevel(jaleco,linha,[0,.132,.205],[.190,.008,.004]);
  bevel(jaleco,linha,[0,-.250,-.209],[.015,.673,.009]);
  bevel(jaleco,linha,[0,-.583,.199],[.492,.020,.008]);
  bevel(jaleco,linha,[0,-.520,.200],[.011,.142,.008]);
  const botaoGeo = new THREE.CylinderGeometry(.013,.013,.006,14);
  for (const y of [.050,-.074,-.202,-.330,-.464]) {
    const btn = mesh(jaleco,botaoGeo,botaoMat,[.023,y,-.221],[1,1,1],[-Math.PI/2,0,0]);
    btn.name = 'Botão do jaleco';
    box(jaleco,linha,[.023,y,-.226],[.008,.003,.002]);
  }
  for (const lado of [-1, 1]) {
    const dobra = new THREE.Shape();
    dobra.moveTo(lado*.104,.305);
    dobra.lineTo(lado*.198,.253);
    dobra.lineTo(lado*.141,.143);
    dobra.lineTo(lado*.167,.113);
    dobra.lineTo(lado*.035,.033);
    dobra.lineTo(lado*.095,.168);
    dobra.closePath();
    const frente = new THREE.Mesh(new THREE.ShapeGeometry(dobra),lapela);
    frente.position.z = -.212;
    jaleco.add(frente);
    const xBolso = lado*.163;
    bevel(jaleco,bolsoMat,[xBolso,-.337,-.210],[.141,.139,.019]);
    box(jaleco,linha,[xBolso,-.268,-.221],[.124,.012,.006]);
    box(jaleco,linha,[xBolso,-.389,-.219],[.112,.007,.006]);
    const { shoulder, elbow } = arms[(lado + 1) / 2];
    for (const parte of [shoulder,elbow]) {
      const mangaBase = new THREE.Group();
      for (const mesh of parte.children.filter(obj => obj.isMesh)) mangaBase.add(mesh);
      parte.add(mangaBase);
      roupaBracos.push(mangaBase);
    }
    const manga = bevel(shoulder,tecido,[0,-.112,0],[.218,.307,.247],[0,0,lado*.06]);
    const punho = bevel(elbow,tecido,[0,-.091,0],[.190,.257,.211]);
    const barra = bevel(elbow,bolsoMat,[0,-.205,-.004],[.192,.041,.217]);
    (jaleco.userData.mangas ??= []).push(manga,punho,barra);
  }
  bevel(jaleco,bolsoMat,[-.175,-.052,-.213],[.119,.112,.016]);
  box(jaleco,linha,[-.175,-.003,-.223],[.108,.011,.007]);
  bevel(jaleco,sleeve,[-.200,.017,-.228],[.014,.059,.013],[0,0,-.12]);
  bevel(jaleco,brass,[-.172,.112,-.224],[.079,.046,.010]);
  box(jaleco,branco,[-.172,.110,-.231],[.055,.009,.005]);
  const oculos = novoEpi('oculos', head);
  for (const lado of [-1,1]) {
    bevel(oculos, costura, [lado*.115,.03,-.220], [.220,.116,.034]);
    box(oculos, visor, [lado*.114,.032,-.246], [.181,.084,.020]);
    box(oculos, costura, [lado*.229,.033,-.07], [.027,.033,.31]);
  }
  const viseira = novoEpi('viseira', head);
  bevel(viseira, costura, [0,.147,-.154], [.492,.054,.251]);
  bevel(viseira, visor, [0,-.014,-.295], [.48,.335,.039]);
  const mascara = novoEpi('mascara', head);
  bevel(mascara, costura, [0,-.092,-.225], [.318,.175,.104]);
  for (const y of [-.145,-.105,-.065]) box(mascara, branco, [0,y,-.278], [.238,.008,.006]);
  const pff = novoEpi('pff', head);
  const filtro = bevel(pff, branco, [0,-.092,-.220], [.305,.211,.153], [.18,0,0]);
  filtro.rotation.y = .06;
  const touca = novoEpi('touca', head);
  bevel(touca, costura, [0,.173,.011], [.485,.181,.463]);
  box(touca, branco, [0,.131,-.221], [.455,.035,.024]);

  function vestir(itens = {}) {
    for (const [id, obj] of Object.entries(epi)) obj.visible = Boolean(itens[id]);
    for (const manga of jaleco.userData.mangas) manga.visible = jaleco.visible;
    roupaBase.visible = !jaleco.visible;
    for (const manga of roupaBracos) manga.visible = !jaleco.visible;
    gloves.forEach(g => { g.visible = !!itens.luvas; });
    for (const arm of arms) arm.fingers.dress(!!itens.luvas);
    cabeloPreso = !!itens.touca;
    bocaCoberta = !!(itens.mascara || itens.pff);
    ajustarCabeca();
  }

  let penteado = 0, barba = 0, cabeloPreso = false, bocaCoberta = false;
  function ajustarCabeca() {
    hairStyles.forEach((grupo, i) => { grupo.visible = !cabeloPreso && i === penteado; });
    tucked.visible = cabeloPreso && penteado !== 12;
    tuckedFront.visible = false;
    tied.visible = [1, 2, 5, 7, 8, 11].includes(penteado);
    beards.forEach((grupo, i) => { grupo.visible = !bocaCoberta && i === barba; });
  }

  function personalizar(config) {
    const pick = (arr, id) => arr[id] ? Number(id) : 0;
    penteado = pick(hairStyles, config.cabeloEstilo);
    barba = pick(beards, config.barba);
    ajustarCabeca();
    outfits.forEach((g, i) => { g.visible = i === pick(outfits, config.roupa); });
    for (const styles of footwear) styles.forEach((g, i) => { g.visible = i === pick(styles, config.calcado); });
    shoulderPanels.forEach(g => { g.visible = config.roupa > 0; });
    const busto = Number(config.silhueta) === 1;
    feminineChest.visible = busto;
    torso.scale.set(busto ? .923 : 1, 1, busto ? 1.045 : 1);
    head.scale.set(busto ? .95 : 1, busto ? 1.012 : 1, 1);
    arms.forEach(({ shoulder }, i) => { shoulder.position.x = (i ? 1 : -1) * (busto ? .333 : .365); });
    legs.forEach(({ hip }, i) => { hip.position.x = (i ? 1 : -1) * (busto ? .164 : .148); });
  }

  let fase = 0, passada = 0;
  function animar(dt, t, velocidade, usando = false) {
    const lerp = 1 - Math.exp(-12 * dt);
    passada = THREE.MathUtils.lerp(passada, Math.min(1, velocidade / 1.65), lerp);
    fase += velocidade * dt * 5.4;
    const arco = Math.sin(fase) * passada;
    bodyPose.position.y = Math.sin(t * 2.4) * .006 + Math.abs(arco) * .029;
    arms.forEach(({ shoulder, elbow, fingers }, i) => {
      const alcance = usando && i ? 1 : 0;
      shoulder.rotation.x = THREE.MathUtils.lerp(shoulder.rotation.x, arco * (i ? .46 : -.46) - 1.06 * alcance, lerp);
      shoulder.rotation.z = (i ? 1 : -1) * .07;
      elbow.rotation.x = .11 + Math.abs(arco) * .17 - .22 * alcance;
      fingers.flex(alcance * .49, dt);
    });
    legs.forEach(({ hip, knee, ankle }, i) => {
      hip.rotation.x = arco * (i ? -.46 : .46);
      knee.rotation.x = -Math.max(0, hip.rotation.x) * .59;
      ankle.rotation.x = -hip.rotation.x - knee.rotation.x;
    });
    const tempo = t % 4.6;
    for (const olho of eyes) olho.scale.y = tempo < 4.48 ? 1 : Math.max(.11, Math.abs(tempo - 4.54) * 16);
  }

  shoes.forEach(g => { g.visible = false; });
  vestir();
  personalizar({});
  return { root, personalizar, vestir, animar };
}

export const EPIS = { jaleco: 'Jaleco', luvas: 'Luvas nitrílicas', oculos: 'Óculos de proteção', viseira: 'Viseira', pff: 'Máscara PFF', mascara: 'Máscara simples', touca: 'Touca' };
export const OPCOES_PERSONAGEM = {
  pele: ['#f1c7a6','#d99a73','#b87550','#986044','#754532','#4e3026'],
  cabelo: ['#17181b','#382921','#6d432d','#a86b3d','#d0aa70','#6a2f38','#31596c','#dad9d0'],
  uniforme: ['#e7ece8','#2f7c72','#446b94','#7a526f','#9b6548','#4c5c45','#d1b052','#3b3e49'],
  calca: ['#273e49','#20242d','#4e443a','#344d41','#4a3a56','#5c6670'],
  cabeloEstilo: ['Curto','Longo','Coque','Moicano','Crespo','Tranças','Rente','Chanel','Rabo de cavalo','Repartido','Afro','Locs','Raspado'],
  silhueta: ['Reta','Acinturada'],
  roupa: ['Uniforme','Colete de campo','Avental','Lenço','Manto','Jaqueta de trilha'],
  barba: ['Sem barba','Bigode','Por fazer','Cavanhaque','Cheia','Trançada'],
  calcado: ['Botinas','Tênis','Botas de trilha','Sapatos formais','Sandálias'],
};

export function normalizarPersonagem(config = {}) {
  const padroes = { pele: 2, cabelo: 1 };
  const opcoes = Object.fromEntries(Object.entries(OPCOES_PERSONAGEM).map(([id, lista]) => [id, lista[Number(config?.[id])] ? Number(config[id]) : padroes[id] ?? 0]));
  return { ...opcoes, nome: typeof config?.nome === 'string' ? config.nome.trim().slice(0,32) : 'Explorador',
    epis: Object.fromEntries(Object.keys(EPIS).map(id => [id, !!config?.epis?.[id]])) };
}

export function criarExplorador(config) {
  const lambert = cor => new THREE.MeshLambertMaterial({ color: cor });
  const mats = { skin: lambert(0xb87550), skinLight: lambert(0xd79a73), skinShade: lambert(0x9e5d43), sleeve: lambert(0x2f7c72),
    coat: lambert(0xe7ece8), coatShade: lambert(0xbccbc5), pants: lambert(0x273e49), hair: lambert(0x382921), boot: lambert(0x20282b) };
  const rig = avatar(mats);
  function aplicar(entrada) {
    const p = normalizarPersonagem(entrada);
    mats.skin.color.set(OPCOES_PERSONAGEM.pele[p.pele]);
    mats.skinLight.color.copy(mats.skin.color).lerp(new THREE.Color(0xffd4b0), .25);
    mats.skinShade.color.copy(mats.skin.color).multiplyScalar(.78);
    mats.hair.color.set(OPCOES_PERSONAGEM.cabelo[p.cabelo]);
    mats.coat.color.set(OPCOES_PERSONAGEM.uniforme[p.uniforme]);
    mats.coatShade.color.copy(mats.coat.color).multiplyScalar(.77);
    mats.pants.color.set(OPCOES_PERSONAGEM.calca[p.calca]);
    rig.personalizar(p);
    rig.vestir(p.epis);
    return p;
  }
  aplicar(config);
  return { ...rig, aplicar };
}


