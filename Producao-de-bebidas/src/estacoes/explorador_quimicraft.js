/* Modelo do explorador reaproveitado de QuimiCraft/js/player-models.js. */
import * as THREE from '../../vendor/three.module.js';
import { instanciarAvatar } from './avatar_instancias.js';
import { FORMAS, TIPO, materialCorpo, CORTE_JALECO } from './formas_corpo.js';
import { poseGesto, alcancar, ROLO_SOLTO } from './gestos_npc.js';
import { PERFIL_JOGADOR, amostrarPassoNPC, amplitudePasso } from './animacoes_npc.js';
const boxGeo = FORMAS.maciaP;
const yAxis = new THREE.Vector3(0, 1, 0);
const metal = materialCorpo(0xa5c2cc, TIPO.metal);
const edge = materialCorpo(0xf3eee4, TIPO.brilho);
const brass = materialCorpo(0xd4a44e, TIPO.metal);
const dark = materialCorpo(0x1b2830, TIPO.couro);
const pupila = materialCorpo(0x0d1114, TIPO.brilho);
const leather = materialCorpo(0x5a3e33, TIPO.couro);
const thread = materialCorpo(0xd8c4a8, TIPO.tecido);
const crystal = new THREE.MeshStandardMaterial({color:0x78f0e4, emissive:0x28b8ad, emissiveIntensity:.42, roughness:.1});
const lenteCasual = new THREE.MeshStandardMaterial({color:0xcfe6ea,transparent:true,opacity:.2,depthWrite:false,roughness:.04,metalness:.1});
const tecidoPrope = materialCorpo(0x9bdddb, TIPO.tecido);
const costuraPrope = materialCorpo(0x559c9b, TIPO.tecido);
const lenteEscura = materialCorpo(0x27393a, TIPO.brilho);
const palha = materialCorpo(0xca9e60, TIPO.tecido);
const aroRedondo = new THREE.TorusGeometry(.058,.006,8,30);
const cilindroAcessorio = new THREE.CylinderGeometry(.47,.5,1,28);
/** Peças médias e grandes usam a malha fina; miudezas, a econômica. */
const formaPara = size => {
  const grande = Math.max(...size) > .13;
  if (size[2] <= Math.min(size[0],size[1])*.62) return grande ? FORMAS.chapa : FORMAS.chapaP;
  return grande ? FORMAS.macia : FORMAS.maciaP;
};
const EH_CABELO = Symbol('cabelo');
const palpebra = new THREE.TorusGeometry(1,.16,6,18,Math.PI), cilios = new THREE.TorusGeometry(1,.075,5,18,Math.PI);
const formasRosto = [
  [1,1,1,1,1], [1.04,.94,1.06,.98,.91], [.93,1.07,.86,.78,1.10], [.99,.97,1.10,1.14,.99],
  [1.10,1.03,.90,.77,.97], [.97,1.10,1.03,1.02,1.13], [.91,1.03,.98,1.20,.92], [1.05,.95,.94,.80,.88], [1.08,.99,1.04,.95,.93], [.90,1.12,.83,.90,1.12],
];
const formasOlhos = [
  [1,1,.00,.088], [.89,1.25,.08,.088], [1.09,.72,-.10,.088], [1.14,.91,.16,.088],
  [.86,1.13,-.17,.10], [1.28,.82,-.02,.10], [.93,1.05,.22,.079], [1.15,1.17,.02,.095], [1.20,.78,.10,.083], [.93,1.11,-.07,.108],
];
const formasNariz = [
  [.059,.087,.056,-.026], [.087,.071,.067,-.026], [.048,.073,.072,-.026], [.065,.117,.084,-.026],
  [.097,.066,.058,-.027], [.052,.118,.073,-.009], [.082,.086,.094,-.042], [.064,.070,.047,-.031], [.075,.109,.103,-.019], [.093,.080,.066,-.039],
];
const formasSobrancelha = [
  [1,1,.09,.104], [1.06,.88,.27,.113], [1.14,1.47,.10,.105], [1.08,.71,0,.094],
  [1.20,.58,-.05,.108], [.91,1.18,.36,.121], [.84,1.57,.25,.093], [1.18,1.22,-.12,.110], [.83,.62,.19,.116], [1.23,1.26,.30,.103],
];
const formasLabios = [[1,1],[1.12,.72],[.85,1.37],[1.28,1.08],[.82,.89],[1.05,1.29],[.92,1.53],[1.21,.81]];
const silhuetas = [
  [1,1,.365,.148,1,1], [.923,1.045,.333,.164,.95,1.012], [1.108,1.045,.402,.148,1,1],
  [.865,.91,.314,.137,1,1], [1.06,1.095,.381,.175,.98,1], [.995,.975,.355,.183,.965,1], [1.15,1.12,.413,.188,1.02,.99], [.806,.878,.302,.121,.952,1.018], [1.265,1.305,.428,.202,1.049,.975],
];
const ESCALAS_ALTURA=[1,.91,1.09,.96,1.04];
export function escalaAlturaPersonagem(config) {return ESCALAS_ALTURA[Number(config?.altura)]??1;}
export function dimensoesPersonagem(config){
  const [torsoX,torsoZ,ombros,quadril,cabecaX,cabecaY]=silhuetas[Number(config?.silhueta)]??silhuetas[0];
  const estilo=Number(config?.silhueta)||0;
  return {torsoX,torsoZ,ombros,quadril,cabecaX,cabecaY,altura:escalaAlturaPersonagem(config),
    membros:estilo===7?.84:estilo===8?1.17:1};
}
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
const bevel = (group, mat, pos, size, rot) => mesh(group, mat[EH_CABELO] && size[1] >= Math.max(size[0],size[2])*.82 && size[1] < .30 ? FORMAS.mecha : formaPara(size), mat, pos, size, rot);
const oval = (group, mat, pos, size, rot) => mesh(group, Math.max(...size) > .07 ? FORMAS.oval : FORMAS.ovalP, mat, pos, size, rot);
const membro = (group, mat, pos, size, rot) => mesh(group, FORMAS.membro, mat, pos, size, rot);
const pisante = (group, mat, pos, size, rot) => mesh(group, FORMAS.sapato, mat, pos, size, rot);

function bar(parent, mat, a, b, width, depth = width) {
  const direction = new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const segment = mesh(parent, FORMAS.barra, mat, a.map((value, index) => (value + b[index]) / 2), [width,direction.length()+width*.35,depth]);
  segment.quaternion.setFromUnitVectors(yAxis, direction.normalize());
  return segment;
}

function avatar(p) {
  const {skin, skinLight, skinShade, rubor, sleeve, coat, coatShade, pants, hair, boot, iris, boca, marcas} = p;
  const root = new THREE.Group();
  root.name = "Explorador do QuimiCraft";
  const bodyPose=new THREE.Group();
  bodyPose.name="Raiz visual da passada";
  const proporcoes=new THREE.Group();
  proporcoes.name="Altura natural do personagem";root.add(proporcoes);proporcoes.add(bodyPose);
  const torso = new THREE.Group();
  const hipHeight=.838;
  torso.position.y = 1.14;
  bodyPose.add(torso);
  mesh(torso,FORMAS.tronco,coat,[0,.004,0],[.55,.70,.345]);
  // Costuras laterais, barra e gola dão leitura de roupa ao tronco.
  bevel(torso,coatShade,[0,-.318,0],[.505,.034,.335]);
  mesh(torso,FORMAS.macia,coatShade,[0,.332,.012],[.215,.052,.226],[.09,0,0]);
  for(const k of [-1,1])bar(torso,coatShade,[k*.252,.19,.004],[k*.236,-.28,.004],.009,.012);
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
  const outfits=Array.from({length:OPCOES_PERSONAGEM.roupa.length},()=>new THREE.Group());
  outfits.slice(1).forEach((group,index)=>{group.name="Traje "+(index+1);torso.add(group)});
  const [,field,workshop,nomad,mystic,hiker,terno,moletom,suspensor,polo,pluvial,festa,jardineira,jeans,xadrez,blazer,sueter,macacao,cardiga]=outfits;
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
  for (const side of [-1,1]) {
    bevel(terno,coatShade,[side*.121,.121,-.229],[.121,.311,.075],[.03,0,-side*.27]);
    bevel(terno,sleeve,[side*.206,-.129,-.222],[.133,.052,.047]);
    bevel(moletom,sleeve,[side*.103,.277,.051],[.222,.201,.294],[0,0,side*.30]);
    bevel(moletom,coatShade,[side*.105,-.149,-.225],[.228,.145,.052],[0,0,side*.13]);
    bevel(suspensor,sleeve,[side*.148,.027,-.225],[.057,.535,.049],[0,0,side*.12]);
    box(suspensor,brass,[side*.131,-.128,-.256],[.063,.053,.019]);
    bevel(polo,sleeve,[side*.073,.226,-.227],[.100,.102,.059],[0,0,side*.43]);
    bevel(pluvial,coat,[side*.163,.008,-.216],[.275,.642,.098]);
    box(pluvial,thread,[side*.179,-.108,-.276],[.146,.026,.017]);
    bevel(festa,sleeve,[side*.186,.051,-.221],[.171,.482,.055],[0,0,side*.16]);
  }
  bevel(terno,thread,[0,.163,-.219],[.194,.223,.061]);
  bevel(terno,sleeve,[0,.114,-.265],[.059,.196,.031]);
  for (const x of [-.059,.059]) bar(moletom,thread,[x,.241,-.236],[x*1.37,.127,-.254],.013);
  for (const y of [.11,.15,.19]) box(polo,brass,[0,y,-.234],[.023,.023,.011]);
  bevel(pluvial,sleeve,[0,.281,.092],[.372,.188,.231]);
  box(pluvial,dark,[0,-.04,-.273],[.022,.527,.018]);
  for (const y of [-.142,-.046,.05]) box(festa,brass,[.061,y,-.263],[.026,.026,.017]);
  bevel(festa,sleeve,[0,.215,-.247],[.177,.067,.067]);
  bevel(jardineira,coatShade,[0,-.095,-.183],[.449,.366,.072]);
  bevel(jardineira,sleeve,[0,-.137,-.231],[.197,.123,.041]);
  bevel(xadrez,sleeve,[0,.003,-.174],[.50,.60,.065]);
  bevel(xadrez,sleeve,[0,.003,.171],[.50,.60,.065]);
  bevel(blazer,thread,[0,.073,-.193],[.267,.467,.079]);
  bevel(sueter,coatShade,[0,.032,-.175],[.514,.594,.087]);
  mesh(sueter,cilindroAcessorio,sleeve,[0,.337,0],[.236,.093,.236]);
  for (const lado of [-1,1]) {
    bar(jardineira,coatShade,[lado*.189,.296,-.07],[lado*.151,.042,-.226],.052,.053);
    bevel(jardineira,brass,[lado*.151,.057,-.24],[.055,.049,.017]);
    bevel(jeans,coatShade,[lado*.145,.008,-.185],[.252,.627,.08]);
    box(jeans,thread,[lado*.159,.098,-.236],[.155,.015,.018]);
    box(jeans,sleeve,[lado*.196,-.09,-.227],[.12,.117,.022]);
    bevel(blazer,coatShade,[lado*.197,.009,-.209],[.172,.622,.081]);
    bar(blazer,coat,[lado*.142,.257,-.254],[lado*.057,.046,-.254],.076,.049);
    box(blazer,sleeve,[lado*.195,-.119,-.252],[.107,.028,.015]);
    for (const z of [-.218,.211]) for (const x of [.085,.173]) box(xadrez,coatShade,[lado*x,0,z],[.029,.54,.018]);
  }
  for (const y of [-.191,-.10,-.01,.081,.172,.263]) {
    for (const z of [-.224,.218]) box(xadrez,coat,[0,y,z],[.465,.027,.018]);
    box(jeans,brass,[.016,y,-.242],[.019,.019,.013]);
  }
  for (const x of [-.18,-.12,-.06,0,.06,.12,.18]) box(sueter,coat,[x,.008,-.228],[.015,.507,.016]);
  const shoulderPanels=[];
  const trajeExplorador = new THREE.Group();
  torso.add(trajeExplorador);
  bevel(macacao,coatShade,[0,-.045,-.186],[.358,.573,.075]);
  bevel(macacao,sleeve,[0,-.111,-.234],[.242,.171,.062]);
  bar(macacao,metal,[0,.224,-.233],[0,-.244,-.224],.014);
  for(const lado of [-1,1]){
    bar(macacao,thread,[lado*.081,.232,-.226],[lado*.118,-.215,-.231],.009);
    bevel(macacao,brass,[lado*.117,.091,-.251],[.032,.042,.017],[0,0,lado*.15]);
    bevel(cardiga,sleeve,[lado*.158,-.034,-.194],[.218,.586,.084],[0,0,lado*.074]);
    bar(cardiga,thread,[lado*.043,.244,-.217],[lado*.084,-.256,-.237],.023);
    bevel(cardiga,coatShade,[lado*.163,-.166,-.249],[.108,.083,.028]);
  }
  for(const y of [-.157,-.058,.040])bevel(cardiga,brass,[.050,y,-.251],[.024,.024,.014]);
  bevel(trajeExplorador,coatShade,[0,-.205,0],[.49,.24,.32]);
  for (const side of [-1,1]) {
    bevel(trajeExplorador,sleeve,[side*.217,.202,-.015],[.126,.208,.331],[0,0,side*.13]);
    bevel(trajeExplorador,coatShade,[side*.128,.143,-.172],[.079,.25,.038],[0,0,side*.31]);
    bevel(trajeExplorador,coat,[side*.174,-.142,-.181],[.153,.132,.045]);
    box(trajeExplorador,brass,[side*.169,-.097,-.206],[.075,.019,.015]);
  }
  box(trajeExplorador,leather,[0,-.27,0],[.532,.071,.345]);
  bevel(trajeExplorador,brass,[0,-.27,-.185],[.105,.072,.037]);
  box(trajeExplorador,dark,[0,-.272,-.206],[.05,.028,.011]);
  box(trajeExplorador,sleeve,[0,.093,-.172],[.058,.223,.025]);
  box(trajeExplorador,metal,[.164,.098,-.185],[.085,.06,.025],[0,0,.07]);
  box(trajeExplorador,crystal,[.168,.099,-.204],[.052,.022,.012]);
  const mochila = new THREE.Group(), mochilaLeve = new THREE.Group();
  mochila.name = 'Mochila de trilha';
  mochilaLeve.name = 'Mochila leve';
  const mochilaCampo=new THREE.Group(),bolsaTiracolo=new THREE.Group();
  mochilaCampo.name='Mochila de campo com correias';bolsaTiracolo.name='Bolsa a tiracolo';
  torso.add(mochila,mochilaLeve,mochilaCampo,bolsaTiracolo);
  bevel(mochilaCampo,leather,[0,-.009,.243],[.398,.438,.233]);
  bevel(mochilaCampo,coatShade,[0,.159,.327],[.345,.118,.161]);
  bevel(mochilaCampo,sleeve,[0,-.105,.366],[.282,.185,.072]);
  for(const k of [-1,1]){
    bar(mochilaCampo,dark,[k*.144,.184,.341],[k*.129,-.192,.359],.031);
    bevel(mochilaCampo,brass,[k*.138,-.046,.398],[.066,.055,.018]);
    bar(mochilaCampo,leather,[k*.169,.248,.198],[k*.215,.158,-.139],.032);
  }
  bevel(bolsaTiracolo,leather,[.194,-.230,.141],[.218,.267,.213],[0,-.21,.12]);
  bevel(bolsaTiracolo,coatShade,[.214,-.159,.202],[.203,.092,.129],[0,-.21,.12]);
  bevel(bolsaTiracolo,brass,[.219,-.187,.266],[.056,.045,.022]);
  bar(bolsaTiracolo,leather,[-.168,.261,.153],[.205,-.159,.240],.029);
  bar(bolsaTiracolo,leather,[-.168,.261,.136],[-.202,.205,-.157],.029);
  bar(bolsaTiracolo,leather,[-.202,.205,-.169],[.245,-.213,-.166],.028);
  bar(bolsaTiracolo,leather,[.245,-.213,-.166],[.259,-.172,.142],.028);
  bevel(mochila,dark,[0,.027,.252],[.366,.409,.196]);
  bevel(mochila,leather,[0,.011,.324],[.283,.281,.095]);
  bevel(mochila,brass,[0,.054,.378],[.175,.061,.018]);
  bevel(mochilaLeve,sleeve,[0,.057,.222],[.335,.384,.160]);
  bevel(mochilaLeve,coatShade,[0,-.008,.310],[.245,.166,.060]);
  box(mochilaLeve,metal,[0,.054,.343],[.105,.016,.011]);
  for (const side of [-1,1]) {
    box(mochila,metal,[side*.155,-.15,.33],[.051,.04,.06]);
    for (const [bolsa,alca] of [[mochila,leather],[mochilaLeve,dark]]) {
      bevel(bolsa,alca,[side*.211,0,.151],[.052,.626,.052],[0,0,side*.11]);
      bar(bolsa,alca,[side*.17,.267,.194],[side*.17,.253,-.178],.052);
      bar(bolsa,alca,[side*.17,.253,-.178],[side*.21,-.18,-.183],.049);
    }
  }

  const head = new THREE.Group();
  head.position.y=1.74;
  bodyPose.add(head);
  membro(bodyPose,skinShade,[0,1.49,.006],[.156,.235,.162],[-.06,0,0]);
  const face = mesh(head,FORMAS.cabeca,skin,[0,-.012,0],[.421,.405,.407]);
  const mandibula = mesh(head,FORMAS.oval,skin,[0,-.120,-.040],[.374,.180,.262]);
  const queixo = mesh(head,FORMAS.oval,skin,[0,-.158,-.098],[.31,.132,.164]);
  const eyes=[], olho3d=[];
  const sobrancelhas=[];
  const gruposDe = id => OPCOES_PERSONAGEM[id].map(() => new THREE.Group());
  const bocas=gruposDe('boca'), sinais=gruposDe('marcas'), acessorios=gruposDe('acessorio');
  const chapeus=gruposDe('chapeu'), brincos=gruposDe('brincos');
  head.add(...bocas,...sinais,...acessorios,...chapeus,...brincos);
  [[bocas,'Boca'],[sinais,'Marca facial'],[acessorios,'Acessório facial'],[chapeus,'Chapéu'],[brincos,'Brincos']].forEach(([opcoes,nome]) => {
    opcoes.forEach((g,i) => { g.name = `${nome} ${i}`; });
  });
  for (const side of [-1,1]) {
    oval(head,skin,[side*.214,-.022,.012],[.052,.118,.078],[0,side*-.28,side*.10]);
    oval(head,skinShade,[side*.231,-.018,-.004],[.020,.070,.040],[0,side*-.28,side*.10]);
    const eye = new THREE.Group();
    eye.position.set(side*.088,.038,-.191);
    head.add(eye);eyes.push(eye);
    // Globo, íris, pupila e dois reflexos; a pálpebra e os cílios fecham o contorno.
    oval(eye,edge,[0,0,.004],[.088,.056,.038]);
    const olhar=new THREE.Group();olhar.name='Olhar';eye.add(olhar);
    oval(olhar,iris,[side*-.004,-.001,-.0130],[.043,.046,.014]);
    oval(olhar,pupila,[side*-.004,-.001,-.0180],[.0215,.0235,.0085]);
    oval(olhar,edge,[side*-.004+.0085,.0100,-.0212],[.0100,.0106,.005]);
    oval(olhar,edge,[side*-.004-.007,-.009,-.0212],[.0048,.0050,.003]);
    mesh(eye,palpebra,skinShade,[0,.0015,-.0035],[.0475,.0315,.7],[0,0,0]);
    mesh(eye,cilios,dark,[0,.0025,-.0118],[.0465,.0305,.55]);
    bar(eye,dark,[side*.042,.011,-.010],[side*.052,.021,-.006],.0056,.005);
    olho3d.push(olhar);
    sobrancelhas.push(mesh(head,FORMAS.barra,hair,[side*.092,.104,-.199],[.099,.025,.021],[0,0,side*.09]));
    bar(bocas[1],boca,[0,-.124,-.206],[side*.063,-.105,-.205],.013,.013);
    bar(bocas[2],boca,[0,-.116,-.208],[side*.058,-.127,-.203],.011,.013);
    bevel(bocas[3],boca,[side*.035,-.119,-.204],[.072,.031,.017],[0,0,side*.09]);
    bar(bocas[4],boca,[0,-.117,-.21],[side*.078,-.112,-.207],.016,.015);
    bar(bocas[5],boca,[0,-.119,-.21],[side*.056,-.117+side*.018,-.208],.018,.016);
    bevel(bocas[6],boca,[side*.027,-.110,-.202],[.062,.026,.022],[0,0,-side*.18]);
    bevel(bocas[6],boca,[side*.025,-.132,-.204],[.066,.030,.020],[0,0,side*.14]);
    bar(bocas[7],skinShade,[0,-.119,-.208],[side*.071,-.127,-.206],.008,.011);
    for (let i=0;i<5;i++) box(sinais[1],marcas,[side*(.062+i*.021),-.036-(i%3)*.011,-.208-(i===4?.001:0)],[.008,.008,.009]);
    mesh(acessorios[1],aroRedondo,brass,[side*.089,.035,-.249],[1,.83,1]);
    box(acessorios[1],lenteCasual,[side*.089,.035,-.245],[.105,.072,.007]);
    for (const y of [-.007,.082]) box(acessorios[2],dark,[side*.093,y,-.247],[.144,.013,.019]);
    for (const x of [side*.028,side*.158]) box(acessorios[2],dark,[x,.039,-.247],[.013,.091,.019]);
    box(acessorios[2],lenteCasual,[side*.093,.038,-.246],[.124,.072,.008]);
    mesh(acessorios[3],aroRedondo,brass,[side*.242,-.092,-.005],[.42,.45,.42],[0,side*.48,0]);
    bevel(acessorios[4],lenteEscura,[side*.095,.041,-.253],[.161,.104,.027],[0,0,side*.16]);
    mesh(acessorios[5],aroRedondo,metal,[side*.092,.04,-.250],[1.28,.93,1],[0,0,side*.14]);
    bevel(acessorios[5],lenteCasual,[side*.092,.04,-.255],[.131,.088,.009]);
    bar(acessorios[4],dark,[side*.162,.061,-.246],[side*.216,.067,-.010],.016);
    bar(acessorios[5],metal,[side*.157,.062,-.248],[side*.216,.066,-.012],.010);
    bevel(brincos[1],edge,[side*.244,-.081,-.031],[.026,.027,.029]);
    mesh(brincos[2],aroRedondo,metal,[side*.251,-.118,-.025],[.31,.54,.44],[0,side*.52,0]);
    bar(brincos[3],brass,[side*.244,-.082,-.030],[side*.252,-.154,-.039],.013);
    bevel(brincos[3],crystal,[side*.253,-.168,-.044],[.025,.044,.025],[0,0,Math.PI/6]);
    bevel(sinais[4],skinShade,[side*.151,-.068,-.208],[.060,.023,.011],[0,0,side*.23]);
    for (const i of [0,1,2]) box(sinais[5],marcas,[side*(.125+i*.018),-.086+i*.010,-.211],[.010,.011,.011]);
    bar(sinais[7],skinShade,[side*.133,-.064,-.215],[side*.143,-.093,-.214],.011);
  }
  for (const g of acessorios.slice(1,3)) bar(g,brass,[-.03,.045,-.251],[.03,.045,-.251],.01);
  box(acessorios[4],dark,[0,.052,-.26],[.067,.024,.022]);
  box(acessorios[5],metal,[0,.064,-.251],[.063,.010,.014]);
  mesh(acessorios[6],aroRedondo,brass,[.032,-.05,-.255],[.24,.26,.24],[0,.54,0]);
  bevel(acessorios[7],edge,[-.059,-.148,-.206],[.016,.017,.021]);
  box(sinais[2],marcas,[.099,-.087,-.211],[.015,.016,.012]);
  bar(sinais[3],skinShade,[-.154,.068,-.206],[-.124,.006,-.212],.009);
  bar(sinais[6],skinShade,[.113,.112,-.213],[.142,.056,-.217],.016);
  const ponteNariz = oval(head,skin,[0,.018,-.200],[.042,.086,.040]);
  const lateraisNariz = [-1,1].map(lado => oval(head,skin,[lado*.034,-.050,-.228],[.036,.030,.036]));
  const nariz = oval(head,skin,[0,-.026,-.209],[.059,.087,.056]);
  for(const k of [-1,1])oval(head,skinShade,[k*.013,-.066,-.222],[.012,.007,.010]);
  // Lábio superior em arco e inferior mais cheio
  for(const k of [-1,1])bar(bocas[0],boca,[0,-.1195,-.2035],[k*.041,-.1145,-.196],.0115,.012);
  oval(bocas[0],boca,[0,-.1285,-.1995],[.052,.0135,.016]);
  bevel(bocas[4],edge,[0,-.119,-.221],[.128,.015,.009]);
  for(const lado of [-1,1]){
    bar(bocas[8],boca,[0,-.117,-.211],[lado*.084,-.109,-.210],.010,.009);
    bevel(bocas[9],boca,[lado*.030,-.118,-.211],[.061,.043,.022],[0,0,lado*.27]);
    box(sinais[8],marcas,[lado*.064,-.147,-.212],[.012,.013,.011]);
    bar(sinais[9],skinShade,[lado*.079,.046,-.223],[lado*.059,.021,-.225],.008,.006);
    bevel(brincos[4],brass,[lado*.244,-.014,-.023],[.022,.051,.041],[0,0,lado*.25]);
    bar(brincos[5],metal,[lado*.250,-.089,-.028],[lado*.248,-.146,-.034],.010);
    bevel(brincos[5],crystal,[lado*.252,-.152,-.036],[.037,.037,.015],[0,0,Math.PI/4]);
    bevel(acessorios[8],lenteCasual,[lado*.091,.041,-.252],[.142,.066,.011]);
    bar(acessorios[8],dark,[lado*.021,.076,-.258],[lado*.161,.073,-.254],.013);
    bar(acessorios[8],metal,[lado*.163,.074,-.255],[lado*.216,.060,-.028],.012);
  }
  bar(acessorios[8],metal,[-.031,.062,-.261],[.031,.062,-.261],.011);
  mesh(acessorios[9],aroRedondo,brass,[.091,.039,-.252],[.94,.91,1]);
  bevel(acessorios[9],lenteCasual,[.091,.039,-.258],[.129,.100,.009]);
  bar(acessorios[9],brass,[.142,.003,-.250],[.190,-.110,-.205],.008);
  bevel(bocas[9],skinShade,[0,-.142,-.212],[.079,.015,.014]);
  const idadeMadura=new THREE.Group(),idadeIdosa=new THREE.Group(),idadeJovem=new THREE.Group();
  idadeMadura.name='Linhas de expressão · maduro';idadeIdosa.name='Linhas de expressão · idoso';idadeJovem.name='Volume facial · jovem adulto';
  head.add(idadeMadura,idadeIdosa,idadeJovem);
  for(const k of [-1,1]){
    bar(idadeMadura,skinShade,[k*.136,-.031,-.205],[k*.177,-.048,-.189],.009,.007);
    bar(idadeMadura,skinShade,[k*.065,-.056,-.225],[k*.093,-.093,-.214],.008,.007);
    for(let i=0;i<3;i++){
      bar(idadeIdosa,skinShade,[k*(.135+i*.006),.028-i*.024,-.211],[k*(.183-i*.005),.010-i*.020,-.190],.009,.008);
    }
    bar(idadeIdosa,skinShade,[k*.068,-.052,-.226],[k*.104,-.111,-.213],.010,.009);
    bar(idadeIdosa,skinShade,[k*.090,-.117,-.210],[k*.125,-.153,-.196],.009,.008);
    oval(idadeJovem,skin,[k*.112,-.066,-.140],[.110,.080,.086]);
  }
  for(const y of [.108,.130])bar(idadeIdosa,skinShade,[-.066,y,-.205],[.065,y+.003,-.205],.008,.007);
  for (const g of bocas) { g.position.y = -.12; g.userData.expressaoAnimavel = true; }
  for (const g of bocas) for (const peca of g.children) peca.position.y += .12;
  mesh(chapeus[1],cilindroAcessorio,coatShade,[0,.248,.003],[.465,.162,.459]);
  bevel(chapeus[1],sleeve,[0,.192,-.253],[.407,.035,.251],[.09,0,0]);
  bevel(chapeus[1],brass,[0,.259,-.224],[.071,.054,.019]);
  mesh(chapeus[2],cilindroAcessorio,sleeve,[.014,.225,.01],[.470,.095,.453],[0,0,-.13]);
  bevel(chapeus[2],sleeve,[.05,.281,.02],[.442,.079,.374],[0,0,-.15]);
  bevel(chapeus[2],coatShade,[.058,.331,.015],[.031,.031,.037]);
  mesh(chapeus[3],cilindroAcessorio,palha,[0,.198,0],[.672,.042,.631]);
  mesh(chapeus[3],cilindroAcessorio,palha,[0,.270,0],[.441,.134,.417]);
  mesh(chapeus[3],cilindroAcessorio,leather,[0,.233,0],[.451,.040,.430]);
  bevel(chapeus[4],coatShade,[0,.237,0],[.473,.259,.451]);
  mesh(chapeus[4],cilindroAcessorio,sleeve,[0,.165,0],[.484,.076,.467]);
  bevel(chapeus[4],thread,[0,.371,0],[.084,.074,.086]);
  mesh(chapeus[5],cilindroAcessorio,coatShade,[0,.178,.000],[.473,.064,.468]);
  bevel(chapeus[5],sleeve,[0,.168,-.258],[.404,.036,.244],[.09,0,0]);
  mesh(chapeus[6],cilindroAcessorio,coatShade,[0,.205,.003],[.641,.045,.597]);
  mesh(chapeus[6],cilindroAcessorio,dark,[0,.281,.004],[.456,.153,.431]);
  mesh(chapeus[6],cilindroAcessorio,sleeve,[0,.230,.003],[.468,.039,.447]);
  bevel(chapeus[6],brass,[.109,.237,-.215],[.079,.035,.015]);
  bevel(chapeus[7],sleeve,[0,.237,.006],[.473,.243,.461],[0,0,.06]);
  mesh(chapeus[7],cilindroAcessorio,coatShade,[0,.159,.006],[.480,.101,.455]);
  for(let i=-3;i<=3;i++)bar(chapeus[7],thread,[i*.043,.119,-.221],[i*.043,.190,-.225],.008,.006);
  const headGear = new THREE.Group();
  head.add(headGear);
  const hairStyles=[];
  for (const style of ['short','long','bun','mohawk','coils','braids','buzz','bob','pony','side','afro','locks','shaved',
    'franja','undercut','cacheado','coques','trancas-laterais','ondas','coque-baixo','cacheado-alto']) {
    const group=new THREE.Group();
    group.name="Cabelo "+style;
    group.visible=style==="short";
    head.add(group);
    hairStyles.push(group);
    if(style==="shaved")continue;
    if(style==="coque-baixo"||style==="cacheado-alto"){
      bevel(group,hair,[0,.149,.026],[.431,.161,.413]);
      bevel(group,hair,[0,.057,.174],[.378,.208,.105]);
      if(style==="coque-baixo"){
        for(const k of [-1,1]){
          bevel(group,hair,[k*.165,.051,.046],[.121,.205,.332],[0,k*.15,k*.11]);
          bar(group,hair,[k*.147,.167,-.121],[k*.111,.017,.141],.035);
        }
        bevel(group,sleeve,[0,-.021,.191],[.126,.046,.082]);
        bevel(group,hair,[0,-.071,.222],[.230,.175,.152],[.15,.16,.08]);
      }else{
        for(let j=0;j<12;j++){
          const a=j*2.4, r=j%3===0?.078:.149;
          bevel(group,hair,[Math.cos(a)*r,.234+j%4*.031,Math.sin(a)*r],[.133,.143,.142],[a,.21,a*.3]);
        }
      }
      continue;
    }
    if (['franja','undercut','cacheado','coques','trancas-laterais','ondas'].includes(style)) {
      bevel(group,hair,[0,.163,.011],[.43,.139,.426]);
      bevel(group,hair,[0,.071,.176],[.382,.162,.085]);
      if (style === 'franja') {
        for (let i=0;i<5;i++) bevel(group,hair,[(i-2)*.074,.137-i*.008,-.201],[.088,.114,.072],[0,0,-.28]);
      } else if (style === 'undercut') {
        bevel(group,hair,[-.037,.212,.013],[.32,.146,.346],[-.11,.21,-.13]);
        bevel(group,hair,[.108,.224,-.107],[.17,.168,.207],[-.17,.2,-.12]);
      } else if (style === 'cacheado') {
        for (let i=0;i<9;i++) {
          const a = i*Math.PI*2/9;
          bevel(group,hair,[Math.cos(a)*.191,.174+Math.sin(i*2.7)*.035,Math.sin(a)*.183],[.139,.156,.144],[a,.19,.20]);
        }
        bevel(group,hair,[0,.235,.016],[.245,.159,.227],[.23,.32,-.28]);
      } else if (style === 'coques') {
        for (const side of [-1,1]) {
          bevel(group,sleeve,[side*.167,.217,.082],[.134,.066,.146]);
          bevel(group,hair,[side*.202,.281,.083],[.186,.175,.187],[.16,side*.38,side*.28]);
        }
      } else if (style === 'trancas-laterais') {
        for (const side of [-1,1]) for (let i=0;i<5;i++) {
          bevel(group,i === 4 ? sleeve : hair,[side*(.20+i*.012),.059-i*.079,-.086+i*.014],[.09-i*.009,.107,.093],[.06,.36*i,side*.15]);
        }
      } else {
        for (const side of [-1,1]) for(let i=0;i<4;i++) {
          bevel(group,hair,[side*(.188+.023*Math.sin(i*2.1)),.089-i*.091,.114+i*.021],[.129,.158,.194],[.16,side*.24,side*Math.sin(i*2.1)*.25]);
        }
        bevel(group,hair,[0,-.108,.197],[.357,.343,.116],[.15,0,0]);
      }
      continue;
    }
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

  const soltos=[];
  for(const grupo of hairStyles){
    const mechas=grupo.children.filter(o=>o.position.y<.045&&(o.position.z>.08||Math.abs(o.position.x)>.19));
    if(mechas.length<2||mechas.length===grupo.children.length)continue;
    const pivo=new THREE.Group();pivo.name='Mechas soltas';pivo.position.set(0,.09,.10);
    for(const o of mechas){o.position.sub(pivo.position);pivo.add(o);}
    grupo.add(pivo);soltos.push(pivo);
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
  const beards=Array.from({length:OPCOES_PERSONAGEM.barba.length},()=>new THREE.Group());
  beards.forEach((group,i)=>{group.name="Barba "+i;head.add(group)});
  for(const side of [-1,1]){
    bevel(beards[1],hair,[side*.047,-.074,-.211],[.083,.024,.037],[0,0,-side*.19]);
    bevel(beards[2],hair,[side*.156,-.114,-.142],[.095,.108,.107],[0,0,side*.28]);
    bevel(beards[4],hair,[side*.125,-.13,-.167],[.151,.124,.09],[0,0,side*.25]);
    bevel(beards[5],hair,[side*.119,-.135,-.145],[.131,.139,.116],[0,0,side*.33]);
    bevel(beards[6],hair,[side*.139,-.13,-.169],[.108,.087,.068],[0,0,side*.4]);
    bevel(beards[7],hair,[side*.043,-.082,-.222],[.078,.025,.029],[0,0,-side*.13]);
    bar(beards[8],hair,[side*.009,-.081,-.226],[side*.082,-.095,-.223],.023);
    bar(beards[8],hair,[side*.079,-.095,-.223],[side*.124,-.066,-.216],.021);
    bevel(beards[9],hair,[side*.18,-.068,-.122],[.049,.156,.103],[0,0,side*.11]);
  }
  bevel(beards[2],hair,[0,-.188,-.127],[.324,.071,.14]);
  bevel(beards[3],hair,[0,-.167,-.176],[.112,.113,.098],[.24,0,0]);
  bevel(beards[4],hair,[0,-.181,-.158],[.279,.102,.123]);
  bevel(beards[5],hair,[0,-.19,-.159],[.255,.128,.132]);
  bevel(beards[5],hair,[0,-.276,-.189],[.126,.159,.086],[.25,0,-.11]);
  bevel(beards[5],brass,[.009,-.313,-.194],[.112,.024,.092],[.25,0,-.11]);
  bevel(beards[6],hair,[0,-.169,-.185],[.219,.081,.082]);
  bevel(beards[7],hair,[0,-.157,-.188],[.163,.058,.073]);
  bevel(beards[7],hair,[0,-.193,-.164],[.114,.064,.081]);

  for(const lado of [-1,1]){
    bevel(beards[10],hair,[lado*.126,-.129,-.168],[.127,.100,.096],[0,0,lado*.43]);
    bar(beards[11],hair,[lado*.009,-.081,-.232],[lado*.088,-.091,-.215],.018,.013);
    for(let i=0;i<3;i++)bevel(beards[11],hair,[lado*(.081+i*.030),-.162+i*.012,-.181+i*.014],[.031,.024,.024]);
  }
  bevel(beards[10],hair,[0,-.185,-.178],[.224,.099,.091]);
  bevel(beards[11],hair,[0,-.181,-.190],[.082,.052,.045]);
  const gloves=[];
  const shoes=[];
  const footwear=[];
  const pecasColoridas=[];
  const gloveMat = materialCorpo(0x5f86a8, TIPO.couro);
  const shoeMat = materialCorpo(0x40484e, TIPO.couro);
  const vinco = p.vinco;

  function hand(parent, side) {
    const cuff=bevel(parent,gloveMat,[0,.04,-.005],[.161,.091,.163]);
    gloves.push(cuff);
    const palm=bevel(parent,skin,[0,-.018,.002],[.112,.118,.074]);
    const pulso=membro(parent,skin,[0,.044,.004],[.092,.100,.084]);
    const fingers=[];
    for(let i=0;i<4;i++){
      const finger=new THREE.Group(),tip=new THREE.Group();
      finger.position.set((i-1.5)*.0265,-.066-(i===0||i===3?-.006:.002),-.004);
      tip.position.y=-.045;
      parent.add(finger);
      finger.add(tip);
      const a=mesh(finger,FORMAS.barra,skin,[0,-.024,0],[.027,.060,.029]);
      const b=mesh(tip,FORMAS.barra,skin,[0,-.019,0],[.025,.050-(i===0||i===3?.006:0),.026]);
      fingers.push({finger,tip,a,b});
    }
    const thumb=new THREE.Group();
    thumb.position.set(side*.050,.004,-.022);
    parent.add(thumb);
    const pad=mesh(thumb,FORMAS.barra,skin,[0,-.036,-.008],[.031,.078,.033]);
    function flex(strength,dt){
      const smooth=1-Math.exp(-14*dt);
      fingers.forEach(({finger,tip},i)=>{
        finger.rotation.x=THREE.MathUtils.lerp(finger.rotation.x,.13+(side<0?i:3-i)*.055+strength*(1.17+i*.05),smooth);
        tip.rotation.x=THREE.MathUtils.lerp(tip.rotation.x,.17+(side<0?i:3-i)*.035+strength*1.18,smooth);
      });
      thumb.rotation.y=side*(.10+strength*.52);
      thumb.rotation.z=side*(.28+strength*.43);
    }
    function dress(gloved){
      for(const m of [palm,pulso,pad])m.material=gloved?gloveMat:skin;
      for(const {a,b} of fingers)a.material=b.material=gloved?gloveMat:skin;
    }
    return {flex,dress};
  }

  function arm(side) {
    const shoulder = new THREE.Group();
    const elbow = new THREE.Group();
    const wrist = new THREE.Group();
    shoulder.position.set(side*.365,1.406,.03);
    bodyPose.add(shoulder);
    mesh(shoulder,FORMAS.oval,coat,[-side*.018,-.040,-.004],[.178,.168,.196]);
    membro(shoulder,coat,[0,-.128,0],[.168,.318,.182],[0,0,side*.05]);
    shoulderPanels.push(mesh(shoulder,FORMAS.macia,coatShade,[side*.004,.028,-.004],[.150,.030,.150],[0,0,side*-.34]));
    shoulderPanels.at(-1).userData.aba=true;
    elbow.position.y=-.26;
    shoulder.add(elbow);
    mesh(elbow,FORMAS.oval,coat,[0,.004,0],[.140,.140,.150]);
    membro(elbow,coat,[0,-.090,0],[.146,.276,.154]);
    bevel(elbow,sleeve,[0,-.186,0],[.140,.056,.146]);
    wrist.position.set(0,-.244,-.027);
    elbow.add(wrist);
    const fingers=hand(wrist,side);
    return {shoulder,elbow,wrist,fingers};
  }

  function calcadoColorido(grupo, material, posicao, escala, rotacao) {
    const obj = pisante(grupo,material,posicao,escala,rotacao);
    pecasColoridas.push({ obj, material });
    return obj;
  }

  function leg(side) {
    const hip = new THREE.Group();
    const knee = new THREE.Group();
    hip.position.set(side*.148,hipHeight,0);
    bodyPose.add(hip);
    hip.rotation.order="ZXY";
    membro(hip,pants,[0,-.176,0],[.232,.492,.250]);
    mesh(hip,FORMAS.oval,pants,[-side*.030,-.010,.012],[.250,.200,.262]);
    mesh(hip,FORMAS.oval,pants,[0,-.374,.004],[.186,.180,.200]);
    knee.position.y=-.374;
    hip.add(knee);
    membro(knee,pants,[0,-.136,.004],[.198,.372,.206]);
    bevel(knee,vinco,[0,-.262,.002],[.186,.028,.196]);
    const styles=Array.from({length:OPCOES_PERSONAGEM.calcado.length},()=>new THREE.Group());
    const [standard,sneaker,hiker,formal,sandals,galocha,camurca,botaAlta,mocassim]=styles;
    const ankle=new THREE.Group(),footModels=new THREE.Group();
    ankle.name=side<0?"Pé esquerdo":"Pé direito";
    ankle.position.y=-.365;footModels.position.y=.365;
    knee.add(ankle);ankle.add(footModels);
    styles.forEach((group,index)=>{group.name="Calçado "+index;footModels.add(group)});
    footwear.push(styles);
    for(const group of styles)bevel(group,group===sneaker?thread:dark,[0,-.409,-.055],[.214,.044,.340]);
    pisante(standard,boot,[0,-.301,-.050],[.216,.224,.336]);
    bevel(standard,boot,[0,-.205,.022],[.196,.070,.196]);
    for(let i=0;i<2;i++)bar(standard,thread,[-.067+i*.014,-.227,-.181],[.07-i*.017,-.255-i*.038,-.184],.016,.016);
    calcadoColorido(sneaker,sleeve,[0,-.328,-.055],[.214,.164,.326]);
    bevel(sneaker,thread,[0,-.343,-.189],[.191,.068,.067]);
    for(const z of [-.12,-.084])box(sneaker,thread,[0,-.279,z],[.107,.017,.016]);
    calcadoColorido(hiker,leather,[0,-.294,-.056],[.224,.240,.330]);
    bevel(hiker,brass,[side*.12,-.244,-.101],[.031,.071,.079]);
    bevel(hiker,dark,[0,-.358,-.179],[.239,.086,.098]);
    calcadoColorido(formal,dark,[0,-.330,-.060],[.206,.152,.342]);
    bevel(formal,brass,[0,-.275,-.105],[.131,.02,.047]);
    bevel(sandals,skin,[0,-.359,-.056],[.217,.083,.287]);
    for(const z of [-.129,.023])calcadoColorido(sandals,leather,[0,-.329,z],[.229,.046,.047],[0,side*.17,0]);
    bevel(galocha,boot,[0,-.258,.015],[.229,.281,.227]);
    pisante(galocha,boot,[0,-.330,-.060],[.220,.170,.330]);
    box(galocha,sleeve,[0,-.121,-.072],[.198,.023,.052]);
    pisante(camurca,boot,[0,-.332,-.062],[.212,.156,.328]);
    bevel(camurca,thread,[0,-.306,-.158],[.154,.022,.064]);
    calcadoColorido(botaAlta,leather,[0,-.276,-.045],[.237,.283,.319]);
    bevel(botaAlta,boot,[0,-.344,-.128],[.231,.117,.223]);
    for(const y of [-.181,-.235])bevel(botaAlta,thread,[0,y,-.167],[.122,.022,.039]);
    bevel(botaAlta,brass,[side*.103,-.215,-.117],[.034,.041,.042]);
    calcadoColorido(mocassim,leather,[0,-.338,-.055],[.208,.136,.332]);
    bevel(mocassim,boot,[0,-.334,-.117],[.168,.071,.197]);
    bevel(mocassim,brass,[0,-.293,-.160],[.124,.021,.039]);
    const prope=new THREE.Group();
    prope.name='Propé descartável';
    prope.visible=false;
    prope.userData.epiDinamico=true;
    footModels.add(prope);
    bevel(prope,tecidoPrope,[0,-.376,-.064],[.267,.114,.37]);
    bevel(prope,tecidoPrope,[0,-.341,-.15],[.249,.100,.203]);
    bevel(prope,costuraPrope,[0,-.294,-.101],[.242,.022,.148]);
    bevel(prope,costuraPrope,[0,-.422,-.064],[.264,.020,.369]);
    shoes.push(bevel(footModels,shoeMat,[0,-.301,-.066],[.258,.251,.357]));
    const thighFit=new THREE.Group(),shinFit=new THREE.Group(),bootFit=new THREE.Group();
    thighFit.name="Equipamento da coxa";shinFit.name="Equipamento da canela";bootFit.name="Bota equipada";
    hip.add(thighFit);knee.add(shinFit);footModels.add(bootFit);
    return {hip,knee,ankle,thighFit,shinFit,bootFit,prope,side};
  }
  const arms=[arm(-1),arm(1)];
  const legs=[leg(-1),leg(1)];

  const epi = {};
  const branco = materialCorpo(0xf3f3e9, TIPO.tecido);
  const costura = materialCorpo(0xadc6c2, TIPO.tecido);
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
  const tecido = materialCorpo(0xf2f2e7, TIPO.tecido);
  const lapela = new THREE.MeshStandardMaterial({ color:0xe4eae3, roughness:.92, side:THREE.DoubleSide });
  const bolsoMat = materialCorpo(0xe7ebe1, TIPO.tecido);
  const linha = materialCorpo(0xb6c6c0, TIPO.tecido);
  const botaoMat = new THREE.MeshStandardMaterial({ color:0xecede3, roughness:.39 });
  // Só as abas mostram o avesso; o resto do jaleco continua no lote de peças.
  const tecidoAba = materialCorpo(0xf2f2e7, TIPO.tecido); tecidoAba.side = THREE.DoubleSide;
  const vincoAba = -.142+.93*CORTE_JALECO, abaFrente = new THREE.Group(), abaCostas = new THREE.Group();
  abaFrente.name = 'Aba da frente'; abaCostas.name = 'Aba de trás';
  for (const [aba,forma] of [[jaleco,'jalecoCorpo'],[abaFrente,'jalecoFrente'],[abaCostas,'jalecoCostas']]) {
    const y = aba === jaleco ? 0 : vincoAba;
    if (y) { aba.position.y = y; jaleco.add(aba); }
    mesh(aba,FORMAS[forma],y ? tecidoAba : tecido,[0,-.142-y,0],[.60,.93,.424]);
  }
  bevel(jaleco,sleeve,[0,.205,-.172],[.150,.215,.062],[-.12,0,0]);
  bevel(jaleco,lapela,[0,.252,.145],[.251,.111,.078]);
  bevel(jaleco,tecido,[0,.206,.180],[.233,.196,.048]);
  bevel(jaleco,linha,[0,.132,.205],[.190,.008,.004]);
  bevel(jaleco,linha,[0,-.120,-.209],[.015,.42,.009]);
  bevel(abaFrente,linha,[0,-.455-vincoAba,-.211],[.015,.258,.009]);
  bevel(abaCostas,linha,[0,-.480-vincoAba,.208],[.011,.21,.008]);
  const botaoGeo = new THREE.CylinderGeometry(.013,.013,.006,14);
  for (const y of [.050,-.074,-.202,-.330,-.464]) {
    const naAba = y < vincoAba, dono = naAba ? abaFrente : jaleco, yb = naAba ? y-vincoAba : y;
    const btn = mesh(dono,botaoGeo,botaoMat,[.023,yb,-.221],[1,1,1],[-Math.PI/2,0,0]);
    btn.name = 'Botão do jaleco';
    box(dono,linha,[.023,yb,-.226],[.008,.003,.002]);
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
    bevel(abaFrente,bolsoMat,[xBolso,-.415-vincoAba,-.216],[.141,.139,.019]);
    box(abaFrente,linha,[xBolso,-.346-vincoAba,-.227],[.124,.012,.006]);
    box(abaFrente,linha,[xBolso,-.467-vincoAba,-.225],[.112,.007,.006]);
    const { shoulder, elbow } = arms[(lado + 1) / 2];
    for (const parte of [shoulder,elbow]) {
      const mangaBase = new THREE.Group();
      for (const mesh of parte.children.filter(obj => obj.isMesh)) mangaBase.add(mesh);
      parte.add(mangaBase);
      roupaBracos.push(mangaBase);
    }
    const manga = membro(shoulder,tecido,[0,-.118,0],[.204,.336,.224],[0,0,lado*.05]);
    const punho = membro(elbow,tecido,[0,-.096,0],[.180,.290,.190]);
    const barra = bevel(elbow,bolsoMat,[0,-.208,-.004],[.166,.036,.176]);
    (jaleco.userData.mangas ??= []).push(manga,punho,barra);
  }
  bevel(jaleco,bolsoMat,[-.175,-.052,-.213],[.119,.112,.016]);
  box(jaleco,linha,[-.175,-.003,-.223],[.108,.011,.007]);
  bevel(jaleco,sleeve,[-.200,.017,-.228],[.014,.059,.013],[0,0,-.12]);
  bevel(jaleco,brass,[-.172,.112,-.224],[.079,.046,.010]);
  box(jaleco,branco,[-.172,.110,-.231],[.055,.009,.005]);
  const oculos = novoEpi('oculos', head);
  for (const lado of [-1,1]) {
    mesh(oculos,aroRedondo,costura,[lado*.098,.034,-.226],[1.52,1.02,1.5]);
    oval(oculos,visor,[lado*.098,.034,-.224],[.168,.110,.030]);
    bar(oculos,costura,[lado*.182,.040,-.216],[lado*.218,.036,.040],.014,.020);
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
    ajustarQuadril();
    for (const manga of roupaBracos) manga.visible = !jaleco.visible;
    gloves.forEach(g => { g.visible = !!itens.luvas; });
    for (const arm of arms) arm.fingers.dress(!!itens.luvas);
    cabeloPreso = !!itens.touca;
    bocaCoberta = !!(itens.mascara || itens.pff);
    protecaoOlhos = !!(itens.oculos || itens.viseira);
    ajustarCabeca();
  }

  let penteado = 0, barba = 0, acessorio = 0, chapeu = 0, brinco = 0, cabeloPreso = false, bocaCoberta = false, protecaoOlhos = false, bocaPadrao = 0;
  function ajustarCabeca() {
    const sobChapeu = chapeu > 0 && !cabeloPreso && !protecaoOlhos;
    const ajustarCabelo = cabeloPreso || sobChapeu && chapeu !== 5;
    hairStyles.forEach((grupo, i) => { grupo.visible = !ajustarCabelo && i === penteado; });
    tucked.visible = ajustarCabelo && penteado !== 12;
    tuckedFront.visible = sobChapeu && !cabeloPreso;
    tied.visible = [1, 2, 5, 7, 8, 11, 17, 18, 19].includes(penteado);
    beards.forEach((grupo, i) => { grupo.visible = !bocaCoberta && i === barba; });
    acessorios.forEach((grupo,i) => {
      const permitido=i===3?!brinco:i===6||i===7?!bocaCoberta:!protecaoOlhos;
      grupo.visible = i === acessorio && permitido;
    });
    chapeus.forEach((grupo,i) => { grupo.visible = sobChapeu && i === chapeu; });
    brincos.forEach((grupo,i) => { grupo.visible = i === brinco; });
  }

  let medidas = null;
  /** Por baixo do jaleco, as coxas ficam dentro da largura do pano. */
  function ajustarQuadril() {
    if (!medidas) return;
    const x = jaleco.visible ? Math.min(medidas.quadril,.288*medidas.torsoX-.116*medidas.membros) : medidas.quadril;
    legs.forEach(({hip},i) => { hip.position.x = (i ? 1 : -1)*x; });
  }

  function personalizar(config) {
    const pick = (arr, id) => arr[id] ? Number(id) : 0;
    penteado = pick(hairStyles, config.cabeloEstilo);
    barba = pick(beards, config.barba);
    acessorio = pick(acessorios,config.acessorio);
    chapeu = pick(chapeus,config.chapeu);
    brinco = pick(brincos,config.brincos);
    const [larguraLabios,alturaLabios] = formasLabios[config.labios] ?? formasLabios[0];
    bocaPadrao = pick(bocas,config.boca);
    bocas.forEach((grupo,i) => {
      grupo.visible = i === bocaPadrao;
      grupo.scale.set(larguraLabios,alturaLabios,1);
    });
    sinais.forEach((grupo,i) => { grupo.visible = i === pick(sinais,config.marcas); });
    const [larguraRosto,alturaRosto,larguraMaxilar,larguraQueixo,alturaQueixo] = formasRosto[config.rosto] ?? formasRosto[0];
    face.scale.set(.421*larguraRosto,.405*alturaRosto,.407);
    mandibula.scale.x = .374*larguraMaxilar;
    queixo.scale.set(.31*larguraQueixo,.132*alturaQueixo,.164);
    const narizId = Number(config.nariz) || 0;
    const [larguraNariz,alturaNariz,prof,yNariz] = formasNariz[narizId]??formasNariz[0];
    nariz.scale.set(larguraNariz,alturaNariz,prof);
    nariz.position.y = yNariz;
    nariz.position.z = -.209-(prof-.056)*.23;
    ponteNariz.visible = [3,5,6,8].includes(narizId);
    lateraisNariz.forEach((lateral,i) => {
      lateral.visible = [1,4,6,9].includes(narizId);
      lateral.position.set((i*2-1)*larguraNariz*.43,yNariz-.025,nariz.position.z-.014);
    });
    const [larguraOlho,alturaOlho,anguloOlho,espacoOlhos] = formasOlhos[config.olhos] ?? formasOlhos[0];
    const [larguraSobrancelha,alturaSobrancelha,anguloSobrancelha,ySobrancelha] = formasSobrancelha[config.sobrancelha] ?? formasSobrancelha[0];
    eyes.forEach((olho,i) => {
      const lado = i*2-1;
      olho.userData.altura = alturaOlho;
      olho.position.x = lado*espacoOlhos;
      olho.scale.set(larguraOlho,alturaOlho,1);
      olho.rotation.z = lado*anguloOlho;
      const sobrancelha = sobrancelhas[i];
      sobrancelha.scale.set(.099*larguraSobrancelha,.025*alturaSobrancelha,.021);
      sobrancelha.rotation.z = lado*anguloSobrancelha;
      sobrancelha.userData.angulo = lado*anguloSobrancelha;
      sobrancelha.position.set(lado*(espacoOlhos+.004),ySobrancelha,-.199);
      sobrancelha.userData.y=ySobrancelha;
    });
    ajustarCabeca();
    outfits.forEach((g, i) => { g.visible = i === pick(outfits, config.roupa); });
    trajeExplorador.visible = (config.roupa ?? 0) < 12;
    mochila.visible = config.mochila === 1;
    mochilaLeve.visible = config.mochila === 2;
    mochilaCampo.visible=config.mochila===3;
    bolsaTiracolo.visible=config.mochila===4;
    for (const styles of footwear) styles.forEach((g, i) => { g.visible = i === pick(styles, config.calcado); });
    for (const { obj,material } of pecasColoridas) obj.material = config.corCalcado ? boot : material;
    shoulderPanels.forEach(g => { g.visible = config.roupa > 0; });
    const dim=dimensoesPersonagem(config), idade=Number(config.idade)||0;
    feminineChest.visible=Number(config.silhueta)===1;
    proporcoes.scale.y=dim.altura;
    torso.scale.set(dim.torsoX,1,dim.torsoZ);escalaTronco.copy(torso.scale);
    head.scale.set(dim.cabecaX*(idade===1?1.025:1),dim.cabecaY*(idade===2?.985:1),1);
    idadeJovem.visible=idade===1;
    idadeIdosa.visible=idade===2;
    idadeMadura.visible=idade===3;
    arms.forEach(({shoulder,elbow},i)=>{
      shoulder.position.x=(i?1:-1)*dim.ombros;
      for(const g of [shoulder,elbow])for(const a of g.children)if(a.isMesh){
        a.userData.larguraOriginal??=a.scale.clone();
        a.scale.x=a.userData.larguraOriginal.x*dim.membros;
        a.scale.z=a.userData.larguraOriginal.z*dim.membros;
      }
    });
    medidas=dim;ajustarQuadril();
    legs.forEach(({hip,knee})=>{
      for(const g of [hip,knee])for(const a of g.children)if(a.isMesh){
        a.userData.larguraOriginal??=a.scale.clone();
        a.scale.x=a.userData.larguraOriginal.x*dim.membros;
        a.scale.z=a.userData.larguraOriginal.z*dim.membros;
      }
    });
  }

  let movimento = 0, sentado = 0, alturaBanco = .55, giroTronco = 0, balancoCabelo = 0, velCabelo = 0, cabecaAntes = 0;
  let agachado = 0, ladoPeso = 0, guinada = 0, rumoAntes = null, ritmoAntes = 0, impulso = 0;
  const respiro = Math.random() * 6.28, escalaTronco = new THREE.Vector3(1, 1, 1), passoProprio = { fase: 0 }, escalaMundo = new THREE.Vector3();
  const peApoio=new THREE.Vector3(), rotacaoTronco=new THREE.Euler(), eixoPose=new THREE.Vector3(1,0,0), eixoAbertura=new THREE.Vector3(0,0,1);
  const SOLA=.066, CALCANHAR=.10, PONTA=.20;
  const repousoPe=legs[0].hip.position.y+legs[0].knee.position.y+legs[0].ankle.position.y;
  /** Altura do ponto mais baixo do sapato (calcanhar ou ponta), com o pé inclinado de `pisada`. */
  function alturaSola(hip,knee,ankle,tronco,pisada){
    const h=hip.rotation.x,k=knee.rotation.x;
    peApoio.set(0,ankle.position.y,ankle.position.z).applyAxisAngle(eixoPose,h+k);
    peApoio.y+=knee.position.y*Math.cos(h)-knee.position.z*Math.sin(h);
    peApoio.z+=knee.position.y*Math.sin(h)+knee.position.z*Math.cos(h);
    peApoio.applyAxisAngle(eixoAbertura,hip.rotation.z).add(hip.position).applyEuler(tronco);
    return peApoio.y-SOLA*Math.cos(pisada)-(pisada>0?CALCANHAR:-PONTA)*Math.sin(pisada);
  }
  const misturar=THREE.MathUtils.lerp, limitar=THREE.MathUtils.clamp, ateMao=new THREE.Vector3();

  /**
   * Um quadro de movimento. A passada vem de gestos_npc.js (pé apoiado parado no chão, joelho que dobra e estende, braço atrasado);
   * por cima dela entram peso, curva, gesto, conversa, comida e assento.
   */
  function animar(dt, t, velocidade, usando = false, pose = {}) {
    dt = Math.min(dt, .1);
    const amortecer = k => 1 - Math.exp(-k * dt), lerp = amortecer(12);
    if (pose.assento != null) alturaBanco = pose.assento;
    const perfilAssento=pose.npcAssento??PERFIL_JOGADOR.sentar, refeicao=pose.comer, social=pose.npcSocial, emocao=pose.emocao;
    sentado=misturar(sentado,Number(pose.assento!=null),amortecer(perfilAssento.vel));
    let p=pose.npcPasso;
    if(!p){
      root.getWorldScale(escalaMundo);
      p=amostrarPassoNPC(PERFIL_JOGADOR,velocidade,passoProprio.fase,passoProprio,velocidade*dt/Math.max(.2,escalaMundo.y*proporcoes.scale.y),amplitudePasso(velocidade));
      movimento=misturar(movimento,Math.min(1,velocidade/.45),amortecer(11));
      const rumo=root.rotation.y;
      if(rumoAntes!=null&&dt>0)guinada=misturar(guinada,limitar(Math.atan2(Math.sin(rumo-rumoAntes),Math.cos(rumo-rumoAntes))/dt,-6,6),amortecer(8));
      rumoAntes=rumo;
    }else{movimento=pose.npcMovimento;guinada=pose.npcGuinada??0;}
    const andando=movimento*(1-sentado), parado=1-andando, correndo=p.corrida>.5;
    impulso=misturar(impulso,limitar((velocidade-ritmoAntes)/Math.max(dt,.001),-6,6),amortecer(6));ritmoAntes=velocidade;
    const gesto=pose.gesto??usando;
    const coreo=social||refeicao||pose.gole!=null?null:poseGesto(gesto,pose.acaoProgresso,t,pose.maneira??0);
    const quieto=coreo?0:parado*(1-sentado);

    // Parado, o peso passa de uma perna para a outra a cada poucos segundos.
    const alterna=Math.sin(t*.27+respiro*2)+.35*Math.sin(t*.61+respiro);
    ladoPeso=misturar(ladoPeso,(coreo?coreo.peso*.9:limitar(alterna*2.2,-1,1)*.95)*parado*(1-sentado),amortecer(coreo?6:2.1));
    agachado=misturar(agachado,(coreo?.agacha??0)*(1-sentado),amortecer(7.5));

    // Tronco: inclina para arrancar e frear, deita na curva e gira contra o quadril.
    const curva=limitar(guinada*velocidade*.034,-.13,.13);
    const inclina=p.inclinacao*andando-limitar(impulso*.017,-.07,.07)*andando+(coreo?.inclina??0)*(1-sentado)+(coreo?coreo.inclina*.4*sentado:0);
    bodyPose.rotation.x=misturar(bodyPose.rotation.x,misturar(inclina,perfilAssento.inclinacao+(coreo?.inclina??0)*.5,sentado)-(refeicao?.mordida??0)*.078+(social?.inclinar??0),lerp);
    bodyPose.rotation.z=misturar(bodyPose.rotation.z,misturar(-p.lateral*p.balanco*andando+curva-ladoPeso*.020+(coreo?.pende??0),perfilAssento.pendor,sentado)+(social?.pender??0),lerp);
    bodyPose.rotation.y=-p.frente*(correndo?.10:.075)*andando;
    bodyPose.position.x=p.lateral*.018*andando+ladoPeso*.030;
    giroTronco=misturar(giroTronco,p.frente*(correndo?.30:.20)*andando+(coreo?.giro??0)+Math.sin(t*.61+respiro)*.03*quieto,amortecer(coreo?8:14));
    torso.rotation.y=giroTronco;
    const gole=pose.gole??0;
    // Respirar: o peito enche e os ombros sobem um pouco. Correndo, mais fundo e mais rápido.
    const folego=Math.sin(t*(1.55+andando*(correndo?3.2:1.1))+respiro), funda=.010+andando*.006;
    torso.scale.set(escalaTronco.x*(1+folego*funda*.55),1+folego*funda*.35,escalaTronco.z*(1+folego*funda*1.5));

    arms.forEach(({shoulder,elbow,wrist,fingers},i)=>{
      const lado=i?1:-1, solto=quieto*(.5+.5*ladoPeso*-lado);
      let ombro=misturar(p.bracos[i]*andando+(.05+solto*.05+folego*.012)*parado,perfilAssento.braco,sentado);
      let fora=lado*(.075+solto*.03+((perfilAssento.abertura??0)*.44-(perfilAssento.maoCentro??0))*sentado);
      let dobra=misturar(p.cotovelos[i]*andando+(.19+solto*.09+Math.sin(t*.8+i*2+respiro)*.02)*parado,perfilAssento.cotovelo,sentado), fechar=.05+p.corrida*.6*andando, torc=0, punho=null, rolo=misturar(ROLO_SOLTO,2.45,sentado), rapidez=coreo?10:17;
      const reservada=pose.maoOcupada==='ambas'||pose.maoOcupada===(i?'direita':'esquerda');
      const m=coreo&&(i?coreo.usaD:coreo.usaE)&&!(pose.cesto&&!i)?(i?coreo.d:coreo.e):null;
      if(m){ombro=m.ombro+(sentado?.1:0);fora=m.fora;dobra=m.dobra;torc=m.torc;punho=m.punho;rolo=m.rolo;fechar=m.fechar;}
      // Com peso na mão, o braço quase não balança.
      else if(reservada&&!sentado){ombro=ombro*.32+.05;dobra=.17;fora=lado*.13;fechar=.86;}
      if(!i&&pose.cesto){ombro=.30+Math.abs(p.frente)*.03*andando;fora=-.22;dobra=.36;fechar=.75;}
      if(refeicao&&(i||refeicao.perfil.segundo)){
        const b=refeicao.mordida,k=refeicao.perfil;
        if(i){
          ombro=misturar(k.ombro,k.ombroBoca+.054*sentado,b);
          fora=misturar(.01,-k.fecharLado+(k.segundo?.034*sentado:0)-(shoulder.position.x-.365)*2.10,b);
          dobra=misturar(.46,k.cotoveloBoca,b);fechar=.74;rolo=0;
        }else{ombro=.28+b*.17;fora=.06+b*.23;dobra=.56+b*.43;fechar=.28;}
      }
      else if(i&&pose.gole!=null){ombro=.49+gole*.64;fora=.04-gole*.75;dobra=.54+gole*.58;fechar=.68;rolo=1.35;}
      else if(social){
        const livre=i?social.ativaD:social.ativaE;
        if(livre){ombro=i?social.dx:social.ex;fora=i?social.dz:social.ez;dobra=i?social.de:social.ee;fechar=i?social.dg:social.eg;rapidez=9;rolo=social.rolo??(gesto==='comprar'?1.35:.45);}
        // Um segundo objeto na mão fica em repouso, sem entrar na conversa.
        else if(reservada&&!(pose.cesto&&!i)){ombro=.25;fora=lado*.09;dobra=.29;fechar=.73;}
      }
      else if(gesto&&!coreo&&!(pose.cesto&&!i)&&(i||gesto===true)){
        const v=Math.sin(t*4.2+i*2.4);ombro=.62+v*.10;dobra=.52+v*.12;fechar=.6;torc=lado*.15;
      }
      const seguir=amortecer(rapidez);
      shoulder.position.z=.03-lado*Math.sin(giroTronco)*.36;
      shoulder.position.y=1.406+folego*funda*.42+(m?Math.max(0,ombro-1.1)*.05:0);
      // Com um alvo no mundo (cordas, teclas, tambor), a palma vai até ele.
      const alvo=i?pose.alvoD:pose.alvoE;
      if(alvo){
        const a=alcancar(bodyPose.worldToLocal(ateMao.copy(alvo)).sub(shoulder.position),lado), ir=amortecer(22);
        shoulder.quaternion.slerp(a.q,ir);elbow.rotation.x=misturar(elbow.rotation.x,a.dobra,ir);
        const jeito=(i?pose.jeitoD:pose.jeitoE)??pose.jeito;
        wrist.rotation.set(misturar(wrist.rotation.x,jeito?.punho??0,ir),misturar(wrist.rotation.y,lado*(jeito?.rolo??1.35),ir),misturar(wrist.rotation.z,0,ir));
        fingers.flex(jeito?.fechar??.4,dt);
        return;
      }
      // O punho chega um instante depois do braço.
      wrist.rotation.x=misturar(wrist.rotation.x,(punho??(gesto||social||refeicao?0:-.10))+(shoulder.rotation.x-ombro)*.55,seguir*.7);
      wrist.rotation.y=misturar(wrist.rotation.y,lado*rolo,seguir*.7);
      wrist.rotation.z=misturar(wrist.rotation.z,fechar>.3?0:lado*-.07,lerp*.5);
      shoulder.rotation.x=misturar(shoulder.rotation.x,ombro,seguir);
      shoulder.rotation.y=misturar(shoulder.rotation.y,torc,seguir);
      shoulder.rotation.z=misturar(shoulder.rotation.z,fora,seguir);
      elbow.rotation.x=misturar(elbow.rotation.x,dobra,seguir*.86);
      fingers.flex(fechar,dt);
    });

    let alturaApoio=Infinity;
    rotacaoTronco.copy(bodyPose.rotation);
    legs.forEach(({hip,knee,ankle},i)=>{
      const lado=i?1:-1, livre=Math.max(0,-ladoPeso*lado)*parado;
      const coxaSentada=perfilAssento.coxa-lado*perfilAssento.abertura*.65;
      const coxa=p.coxas[i]*andando+livre*.17+agachado*(1.02+lado*.16);
      hip.rotation.x=misturar(coxa,coxaSentada,sentado);
      // O quadril desloca; as pernas compensam para o sapato não sair do lugar.
      hip.rotation.z=misturar(-bodyPose.position.x*1.32*parado+lado*(.022+livre*.028+agachado*.10)-bodyPose.rotation.z*.5*andando,lado*perfilAssento.abertura,sentado);
      const coxaNoMundo=coxaSentada+bodyPose.rotation.x;
      const joelhoMundo=alturaBanco+hip.position.x*Math.sin(bodyPose.rotation.z)+knee.position.y*Math.cos(coxaNoMundo);
      // Sentado, a canela dobra até o pé achar o chão, sem tirar o quadril do banco.
      const canelaNoMundo=-Math.acos(limitar(Math.max(.02,joelhoMundo-repousoPe)/(-ankle.position.y),.12,1));
      knee.rotation.x=misturar(-(p.joelhos[i]*andando+.035*parado+livre*.30+agachado*(1.86+lado*.24)),canelaNoMundo-coxaNoMundo,sentado);
      const pisada=(p.pes[i]*andando-livre*.05)*(1-sentado);
      ankle.rotation.x=-hip.rotation.x-knee.rotation.x-bodyPose.rotation.x+pisada;
      ankle.rotation.y=-lado*(.10*parado+.05);
      ankle.rotation.z=-hip.rotation.z-bodyPose.rotation.z;
      alturaApoio=Math.min(alturaApoio,alturaSola(hip,knee,ankle,rotacaoTronco,pisada));
    });
    if(jaleco.visible){
      // O pano acompanha a coxa na ida e volta com um pequeno atraso.
      const c0=legs[0].hip.rotation.x,c1=legs[1].hip.rotation.x,frente=Math.max(0,c0,c1)*.94,tras=Math.min(0,c0,c1)*.94,volta=amortecer(9);
      abaFrente.rotation.x=Math.max(frente,misturar(abaFrente.rotation.x,frente,volta));
      abaCostas.rotation.x=Math.min(tras,misturar(abaCostas.rotation.x,tras,volta));
    }
    // O sapato mais baixo encosta no chão; o quadril sobe e desce a partir dele.
    const contracao=limitar(repousoPe-SOLA-alturaApoio,-.17-agachado*.36,.12)+p.salto*andando;
    const assento=alturaBanco-hipHeight*Math.cos(bodyPose.rotation.x)*Math.cos(bodyPose.rotation.z);
    bodyPose.position.y=misturar(contracao,assento,sentado);

    const periodo=4.6+(pose.maneira??0)*1.7, tempo=t%periodo;
    const piscada=tempo<periodo-.12?1:Math.max(.11,Math.min(1,Math.abs(tempo-periodo+.06)*16));
    // Olhos vivos: pequenos saltos de um ponto a outro, com pausas, e a cabeça segue depois.
    const tique=Math.floor(t*.9+respiro*3), alvoX=(Math.sin(tique*12.98+respiro)*43758.5%1)*.0062+limitar(pose.olhar??0,-1,1)*-.004, alvoY=(Math.sin(tique*78.2+respiro)*12345.6%1)*.0036, salto=1-Math.exp(-26*dt);
    for(const o of olho3d){o.position.x=misturar(o.position.x,alvoX,salto);o.position.y=misturar(o.position.y,alvoY,salto);}
    for(const olho of eyes)olho.scale.y=olho.userData.altura*piscada*(emocao==='feliz'||social?.sorrir ? .75 : 1);
    const bocaAtiva=social?.boca?(social.sorrir?3:5):social?.sorrir||emocao==='feliz'||pose.npcSorriso?1:emocao==='triste'?2:gesto==='confuso'?5:bocaPadrao;
    bocas.forEach((b,i)=>{b.visible=i===bocaAtiva;});
    // Cabeça: antecipa a curva, compensa o giro do quadril e baixa para o trabalho das mãos.
    const vaguear=pose.postura==null&&pose.npcPasso==null?0:(Math.sin(t*.43+respiro*4)*.16+Math.sin(t*.91+(pose.postura??0)*4)*.08)*quieto;
    const cabecear=refeicao?refeicao.mordida*refeicao.perfil.cabeca+refeicao.mastigar*.045:(emocao==='triste'?-.21:gole*.31)+(coreo?.cx??0);
    const virar=(pose.olhar??vaguear)+(coreo?.cy??0)+limitar(guinada*.14,-.5,.5)*(.4+.6*andando)-bodyPose.rotation.y;
    head.rotation.x=misturar(head.rotation.x,cabecear+(social?.assentir??0)+(pose.npcErguer??0)-bodyPose.rotation.x*.45+Math.abs(p.frente)*-.02*andando,amortecer(9));
    head.rotation.y=misturar(head.rotation.y,limitar(virar,-1.05,1.05),amortecer(coreo?8:6.5));
    head.rotation.z=misturar(head.rotation.z,(social?.inclinarCabeca??(emocao==='triste'?-.085:0))+(coreo?.cz??0)-bodyPose.rotation.z*.6,amortecer(8));
    // Cabelo solto: mola amortecida puxada pelo giro da cabeça e pela passada.
    if(soltos.length&&dt>0){
      const puxao=(head.rotation.y-cabecaAntes)/dt;cabecaAntes=head.rotation.y;
      const forca=-58*balancoCabelo-7.5*velCabelo-puxao*1.6-guinada*2.2;
      velCabelo+=forca*Math.min(dt,.033);balancoCabelo=limitar(balancoCabelo+velCabelo*Math.min(dt,.033),-.42,.42);
      const tras=andando*(correndo?.30:.10)+Math.abs(p.frente)*andando*(correndo?.12:.05)-head.rotation.x*.45;
      for(const s of soltos){s.rotation.z=balancoCabelo;s.rotation.x=misturar(s.rotation.x,tras,lerp*.5);}
    }
    sobrancelhas.forEach((b,i)=>{b.position.y=(b.userData.y??=b.position.y)+(social?.boca||emocao==='feliz'?.006:0);b.rotation.z=b.userData.angulo+(gesto==='confuso'?(i?-.27:-.10):0);});
  }

  shoes.forEach(g => { g.visible = false; });
  vestir();
  personalizar({});
  return { root, personalizar, vestir, animar, mostrarPropes(ativo){for(const {prope} of legs)prope.visible=!!ativo;}, maoDireita:arms[1].wrist, maoEsquerda:arms[0].wrist };
}

export const EPIS = { jaleco: 'Jaleco', luvas: 'Luvas nitrílicas', oculos: 'Óculos de proteção', viseira: 'Viseira', pff: 'Máscara PFF', mascara: 'Máscara simples', touca: 'Touca' };
export const OPCOES_PERSONAGEM = {
  pele: ['#f1c7a6','#d99a73','#b87550','#986044','#754532','#4e3026','#ffe0c9','#e8b599','#cb9272','#a8795b','#663f33','#382420', '#d3a083', '#672f25'],
  cabelo: ['#17181b','#382921','#6d432d','#a86b3d','#d0aa70','#6a2f38','#31596c','#dad9d0',
    '#bf582f','#e3c98b','#908b8e','#58377d','#42a593','#ae4d79','#5273c2','#aebe56', '#e8e3d1', '#623c47'],
  uniforme: ['#e7ece8','#2f7c72','#446b94','#7a526f','#9b6548','#4c5c45','#d1b052','#3b3e49',
    '#a7464a','#d78363','#24365b','#0583a0','#a48bc4','#67915b','#2b292b','#e4b3ae', '#708d81', '#b86f51'],
  calca: ['#273e49','#20242d','#4e443a','#344d41','#4a3a56','#5c6670','#85a1b5','#a78667','#807e58','#572f40','#e0cbb2','#185e5c', '#374a6a', '#7c6957'],
  cabeloEstilo: ['Curto','Longo','Coque','Moicano','Crespo','Tranças','Rente','Chanel','Rabo de cavalo','Repartido','Afro','Locs','Raspado',
    'Franja lateral','Laterais baixas','Cacheado curto','Dois coques','Tranças laterais','Ondulado nos ombros', 'Coque baixo', 'Cacheado alto'],
  silhueta: ['Reta','Acinturada','Ombros largos','Esbelta','Atlética','Quadris largos','Robusta', 'Longilínea', 'Corpulenta'],
  roupa: ['Uniforme','Colete de campo','Avental','Lenço','Manto','Jaqueta de trilha','Terno e gravata','Moletom com capuz','Suspensórios',
    'Camisa polo','Capa de chuva','Colete de festa','Jardineira','Jaqueta jeans','Camisa xadrez','Blazer aberto','Suéter de gola alta', 'Macacão de oficina', 'Cardigã de bolsos'],
  barba: ['Sem barba','Bigode','Por fazer','Cavanhaque','Cheia','Trançada','Curta desenhada','Balbo','Bigode curvado','Costeletas', 'Barba curta arredondada', 'Bigode com barba rala'],
  calcado: ['Botinas','Tênis','Botas de trilha','Sapatos formais','Sandálias','Galochas','Sapatos de camurça', 'Bota alta com fivela', 'Mocassim com detalhe'],
  iris: ['#49342e','#785232','#ad752f','#53663a','#678a52','#4589ad','#697982','#724d92','#3caca8','#25232a', '#9c754d', '#55767e'],
  detalheRoupa: ['#2f7c72','#e3bf89','#b85744','#2b425e','#b5c062','#7862a0','#ece2c9','#c24b76','#225c51','#e6aa37','#92b6ce','#262630', '#8b6c50', '#527695'],
  corCalcado: ['#20282b','#5f3e31','#787a5c','#dee2e0','#7c3a40','#406977','#ad906f','#3d694d','#92758c', '#98907a', '#2f4462'],
  rosto: ['Clássico','Arredondado','Alongado','Maxilar marcado','Coração','Retangular','Triangular','Oval curto', 'Redondo e queixo suave', 'Estreito e queixo alto'],
  olhos: ['Neutros','Abertos','Estreitos','Amendoados','Cantos caídos','Alongados','Cantos levantados','Redondos', 'Amêndoas estreitas', 'Abertos e afastados'],
  sobrancelha: ['Naturais','Arqueadas','Grossas','Retas','Finas','Arco alto','Curtas e densas','Inclinadas', 'Curtas e finas', 'Arco marcado'],
  nariz: ['Reto','Largo','Arrebitado','Comprido','Base larga','Ponte alta','Convexo','Pequeno', 'Ponte alta e projetada', 'Base arredondada'],
  boca: ['Neutra','Sorriso','Séria','Lábios cheios','Sorriso aberto','Sorriso de canto','Arco do cupido','Repouso discreto', 'Sorriso discreto', 'Lábios abertos'],
  labios: ['Naturais','Finos','Volumosos','Largos','Curtos','Cheios no contorno', 'Curtos e carnudos', 'Largos e finos'],
  marcas: ['Sem marcas','Sardas','Pinta','Cicatriz','Rubor','Sardas nas bochechas','Cicatriz na sobrancelha','Covinhas', 'Pintas no queixo', 'Cicatrizes no nariz'],
  acessorio: ['Sem acessório','Óculos redondos','Óculos retangulares','Brincos de argola','Óculos escuros','Óculos aviador','Argola no nariz','Piercing no lábio', 'Óculos meia-armação', 'Monóculo'],
  brincos: ['Sem brincos','Pontos de luz','Argolas finas','Pingentes', 'Ear cuff', 'Pingentes geométricos'],
  chapeu: ['Sem chapéu','Boné','Boina','Chapéu de palha','Gorro','Viseira esportiva', 'Chapéu de feltro', 'Touca de malha'],
  mochila: ['Sem mochila','Mochila de trilha','Mochila leve', 'Mochila de campo', 'Bolsa a tiracolo'],
  altura:['Média','Baixa','Alta','Média-baixa','Média-alta'],
  idade:['Adulto','Jovem adulto','Idoso','Maduro'],
};

export function normalizarPersonagem(config = {}) {
  const padroes = { pele: 2, cabelo: 1 };
  const opcoes = Object.fromEntries(Object.entries(OPCOES_PERSONAGEM).map(([id, lista]) => [id, lista[Number(config?.[id])] ? Number(config[id]) : padroes[id] ?? 0]));
  return { ...opcoes, nome: typeof config?.nome === 'string' ? config.nome.trim().slice(0,32) : 'Explorador',
    epis: Object.fromEntries(Object.keys(EPIS).map(id => [id, !!config?.epis?.[id]])) };
}

export function criarExplorador(config, { fixo = false, propesDinamicos = false } = {}) {
  const m = materialCorpo;
  const mats = { skin: m(0xb87550,TIPO.pele), skinLight: m(0xd79a73,TIPO.pele), skinShade: m(0x9e5d43,TIPO.pele), rubor: m(0xc07a60,TIPO.pele), sleeve: m(0x2f7c72),
    coat: m(0xe7ece8), coatShade: m(0xbccbc5), pants: m(0x273e49), vinco: m(0x1d2f38), hair: m(0x382921,TIPO.cabelo), boot: m(0x20282b,TIPO.couro),
    iris:m(0x49342e,TIPO.brilho), boca:m(0x7c483f,TIPO.pele), marcas:m(0x81422f,TIPO.pele) };
  mats.hair[EH_CABELO] = true;
  const corRubor = new THREE.Color(0xd8604e), matizBoca = new THREE.Color(0xa8434f), matizGrisalho=new THREE.Color(0xbcb8ad);
  const rig = avatar(mats);
  function aplicar(entrada) {
    const p = normalizarPersonagem(entrada);
    mats.skin.color.set(OPCOES_PERSONAGEM.pele[p.pele]);
    mats.skinLight.color.copy(mats.skin.color).lerp(new THREE.Color(0xffd4b0), .25);
    mats.skinShade.color.copy(mats.skin.color).multiplyScalar(.8);
    mats.rubor.color.copy(mats.skin.color).lerp(corRubor, .2);
    mats.hair.color.set(OPCOES_PERSONAGEM.cabelo[p.cabelo]);
    if(p.idade===2)mats.hair.color.lerp(matizGrisalho,.49);
    else if(p.idade===3)mats.hair.color.lerp(matizGrisalho,.16);
    mats.iris.color.set(OPCOES_PERSONAGEM.iris[p.iris]);
    mats.boot.color.set(OPCOES_PERSONAGEM.corCalcado[p.corCalcado]);
    mats.sleeve.color.set(OPCOES_PERSONAGEM.detalheRoupa[p.detalheRoupa]);
    mats.boca.color.copy(mats.skinShade.color).lerp(matizBoca,.54);
    mats.marcas.color.copy(mats.skinShade.color).multiplyScalar(.66);
    mats.coat.color.set(OPCOES_PERSONAGEM.uniforme[p.uniforme]);
    mats.coatShade.color.copy(mats.coat.color).multiplyScalar(.77);
    mats.pants.color.set(OPCOES_PERSONAGEM.calca[p.calca]);
    mats.vinco.color.copy(mats.pants.color).multiplyScalar(.72);
    rig.personalizar(p);
    rig.vestir(p.epis);
    return p;
  }
  aplicar(config);
  const dispose = () => { for (const mat of Object.values(mats)) mat.dispose(); };
  if (!fixo) return { ...rig, aplicar, dispose };
  const ocultos = [];
  rig.root.traverse(obj => { if (!obj.visible && !obj.userData.expressaoAnimavel && !(propesDinamicos && obj.userData.epiDinamico)) ocultos.push(obj); });
  for (const obj of ocultos) obj.removeFromParent();
  const lote=instanciarAvatar(rig.root);
  return { root:rig.root, animar(...args){rig.animar(...args);lote.atualizar();},
    maoDireita:rig.maoDireita, maoEsquerda:rig.maoEsquerda, mostrarPropes:rig.mostrarPropes,
    dispose(){lote.descartar();dispose();} };
}


