import * as THREE from '../../vendor/three.module.js';
import { caixa, cilindro, grupo, torno } from '../render/kit.js';

const carvalho=0xa87240, noz=0x583520, verde=0x254d3e, bronze=0xb48d54;
const montar=(g,o,x,y,z)=>{o.position.set(x,y,z);g.add(o);return o;};
const tabua=(g,w,h,d,x,y,z,cor=carvalho,chave='madeiraClara')=>montar(g,caixa(w,h,d,chave,cor),x,y,z);

const perfilVinho=[[0,0],[.046,0],[.053,.012],[.052,.217],[.044,.24],[.025,.26],[.018,.276],[.018,.324],[.021,.325],[.021,.337],[0,.337]];
// As garrafas são cenográficas: não entram no estoque nem são vendidas.
function garrafas(raiz,locais) {
  if (!locais.length) return;
  const partes=[
    {obj:torno(perfilVinho,'pintura',0xffffff,12),y:0,cores:[0x30422a,0x48291d,0x3c4d25,0x513244]},
    {obj:cilindro(.053,.053,.079,'papel',0xffffff,12),y:.128,cores:[0xd9bf88,0xe3dbc0,0xb77857,0xefe3c2]},
    {obj:cilindro(.0205,.0205,.048,'pintura',0xffffff,10),y:.310,cores:[0x622836,0xbb9453,0x262d27,0x533e33]},
  ];
  const apoio=new THREE.Object3D(), matriz=new THREE.Matrix4(), base=new THREE.Matrix4();
  for (const {obj,y,cores} of partes) {
    const lotes=new THREE.InstancedMesh(obj.geometry,obj.material,locais.length);
    lotes.name='Garrafas cenográficas agrupadas'; lotes.userData.ignorarRaio=true;
    base.makeTranslation(0,y,0);
    locais.forEach(({x,y:altura,z,rot=0,incl=0,escala=1,cor=0},i)=>{
      apoio.position.set(x,altura,z); apoio.rotation.set(incl,0,rot);
      apoio.scale.setScalar(escala); apoio.updateMatrix();
      matriz.multiplyMatrices(apoio.matrix,base);
      lotes.setMatrixAt(i,matriz);lotes.setColorAt(i,new THREE.Color(cores[cor%cores.length]));
    });
    lotes.computeBoundingSphere();raiz.add(lotes);
  }
}
const perfilTaca=[[0,0],[.041,0],[.043,.007],[.008,.014],[.006,.070],[.024,.079],[.041,.11],[.043,.145],[.036,.176],[.034,.176],[.040,.142],[.038,.112],[.022,.082],[0,.077]];
const perfilCopo=[[0,0],[.032,0],[.035,.006],[.044,.082],[.041,.082],[.032,.011],[0,.011]];
function vidro(g,x,y,z,taca=true) {
  const m=torno(taca?perfilTaca:perfilCopo,'vidro',0xebf9f3,14);
  m.castShadow=false;return montar(g,m,x,y,z);
}

export function modeloArmarioVinhos(nivel=3) {
  const g=grupo('Cristaleira de vinhos');
  tabua(g,1.56,1.14,.060,0,.57,.035,verde,'pintura');
  for (const x of [-.748,.748]) tabua(g,.064,1.16,.28,x,.58,.144,noz);
  for (const y of [.025,.39,.81,1.137]) tabua(g,1.47,.050,.282,0,y,.144);
  for (const y of [.053,1.164]) tabua(g,1.58,.028,.034,0,y,.274,0xb88b56);
  for (const x of [-.49,.49]) {
    const calha=tabua(g,.44,.018,.044,x,1.082,.181,noz);
    calha.userData.ignorarRaio=true;
  }
  if (nivel>=2) {
    for (const x of [-.53,-.315,-.104,.104,.315,.53]) {
      const taca=vidro(g,x,1.074,.188); taca.rotation.z=Math.PI;
      for (const dx of [-.03,.03]) tabua(g,.012,.024,.055,x+dx,1.064,.192,noz);
    }
    vidro(g,.455,.416,.178,false);vidro(g,.573,.416,.174,false);
  }
  if (nivel>=3) {
    // Frente basculada, apoiada por duas hastes de latão.
    tabua(g,1.40,.037,.33,0,.071,.389,verde,'pintura');
    tabua(g,1.41,.025,.025,0,.095,.541,noz);
    for (const x of [-.655,.655]) {
      tabua(g,.029,.027,.31,x,.094,.393,noz);
      const haste=tabua(g,.014,.342,.014,x,.183,.356,bronze,'latao');
      haste.rotation.x=-.89;
    }
    vidro(g,-.49,.097,.419);
    const vinho=torno([[0,0],[.029,0],[.037,.021],[0,.021]],'liquido',0x602535,12);
    vinho.castShadow=false;montar(g,vinho,-.49,.193,.419);
    tabua(g,.79,.026,.017,.03,.13,.104,noz);
  } else {
    tabua(g,1.42,.32,.027,0,.209,.267,verde,'pintura');
    tabua(g,.18,.023,.023,0,.325,.291,bronze,'latao');
  }
  garrafas(g,[
    ...[-.56,-.38,-.20,-.02,.16,.33].slice(0,nivel===1?4:6).map((x,i)=>({x,y:.415,z:.151,cor:i,escala:i===5?.88:1})),
    ...(nivel>=3?[-.19,.00,.20,.40,.58].map((x,i)=>({x,y:.091,z:.137,cor:i+2,escala:.78})):[]),
  ]);
  return g;
}

// O aparador deixa uma faixa de circulação livre entre a escada e os módulos.
export const COLISAO_MOVEIS_DECORATIVOS_ADEGA=Object.freeze([[-3.18,-1.88,.587,1.203],[-5.89,-5.49,-5.40,-3.73]]);

export function montarDecoracoesAdega(porao) {
  const parede=montar(porao,grupo('Parede de safras · adega'),-5.889,.25,-4.56);
  parede.rotation.y=Math.PI/2;
  tabua(parede,1.63,1.78,.055,0,.90,.009,noz);
  for (const x of [-.79,0,.79]) tabua(parede,.050,1.79,.24,x,.90,.117);
  for (const y of [.026,.59,1.21,1.773]) tabua(parede,1.62,.045,.274,0,y,.12);
  tabua(parede,1.28,.052,.35,0,.93,.211,noz);
  const locais=[];
  for (const y of [.18,.42,.69,1.36,1.61]) {
    for (const x of [-.59,-.25,.25,.59]) {
      for (const dx of [-.044,.044]) tabua(parede,.020,.021,.34,x+dx,y-.039,.18,noz);
      locais.push({x,y,z:.031,incl:Math.PI/2,escala:.90,cor:Math.round((y*10+x*5+4))%4});
    }
  }
  for (const [i,x] of [-.47,-.28,-.087,.11,.30,.47].entries())
    locais.push({x,y:.956,z:.251,escala:.89,cor:i});
  garrafas(parede,locais);

  const aparador=montar(porao,grupo('Aparador com porta-vinhos inclinado'),-2.53,0,.895);
  aparador.rotation.y=Math.PI;
  for(const x of [-.531,.531]) for(const z of [-.21,.21]) {
    tabua(aparador,.081,.745,.082,x,.3725,z,noz);
    tabua(aparador,.085,.032,.085,x,.016,z,bronze,'latao');
  }
  tabua(aparador,1.29,.063,.615,0,.775,0,0x967457);
  tabua(aparador,1.12,.05,.49,0,.238,0,noz);
  tabua(aparador,1.15,.166,.049,0,.665,.229,0x547465);
  tabua(aparador,.64,.135,.03,0,.658,.257,0x6f8b78);
  montar(aparador,cilindro(.023,.023,.035,'latao',bronze,12),0,.657,.285).rotation.x=Math.PI/2;
  const porta=montar(aparador,grupo('Porta-vinhos de três níveis'),-.22,.808,-.035);
  for(const x of [-.27,.27]) {
    tabua(porta,.036,.58,.28,x,.29,0,noz);
    tabua(porta,.034,.046,.30,x,.018,0);
  }
  for(const [i,y] of [.118,.285,.452].entries()) {
    tabua(porta,.53,.034,.26,0,y,0).rotation.z=.14;
    tabua(porta,.536,.038,.024,0,y+.015,.119,noz).rotation.z=.14;
    tabua(porta,.536,.030,.021,0,y+.02,-.115,noz).rotation.z=.14;
  }
  garrafas(porta,[.118,.285,.452].map((y,i)=>({x:.154,y:y+.093,z:0,rot:Math.PI/2+.14,escala:.94,cor:i+1})));
  // Uma garrafa de pé e uma taca apoiadas do outro lado da mesa.
  garrafas(aparador,[{x:.36,y:.807,z:-.14,cor:2,escala:1.06}]);
  vidro(aparador,.42,.807,.13);
}
