import * as THREE from '../../vendor/three.module.js';
import { BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, TACAS_VINHO } from '../sim/vinho_perfis.js';

const curva = pontos => new THREE.LatheGeometry(pontos.map(([r,y]) => new THREE.Vector2(r,y)), 36);

export function geometriaGarrafaVinho(id) {
  const { ombro, largura } = GARRAFAS_VINHO[id];
  const r = .083 * largura;
  return curva([[0,0],[r*.89,0],[r,.025],[r,.255],[r*(1-ombro*.12),.31],
    [r*(1-ombro*.59),.335+ombro*.09],[.031,.406+ombro*.07],[.026,.513],[.031,.533],[.031,.553],[.024,.555],[.024,.52]]);
}

export function geometriaFechoVinho(id) {
  const { tipo } = FECHAMENTOS_VINHO[id];
  if (tipo === 'rosca') return curva([[0,-.028],[.035,-.028],[.035,.015],[.032,.022],[0,.022]]);
  if (tipo === 'vidro') return curva([[0,-.032],[.022,-.032],[.022,-.007],[.031,-.007],[.034,.005],[.030,.018],[0,.018]]);
  return new THREE.CylinderGeometry(.0245,.0215,.048,22);
}

function colocar(g, geo, mat, x=0, y=0, z=0) {
  const mesh = new THREE.Mesh(geo,mat);
  mesh.position.set(x,y,z);
  g.add(mesh);
  return mesh;
}

function vidro(cor, opacity = .32) {
  return new THREE.MeshPhysicalMaterial({color:cor,transparent:true,opacity,roughness:.12,metalness:.06,depthWrite:false,side:THREE.FrontSide});
}

export function mostruarioVinho(perfil, cor, design = {}) {
  const g = new THREE.Group();
  const base = new THREE.MeshStandardMaterial({color:0x584638,roughness:.78});
  colocar(g,new THREE.BoxGeometry(1.20,.045,.54),base,0,-.018,0);
  const garrafa = GARRAFAS_VINHO[perfil.garrafa];
  const fecho = FECHAMENTOS_VINHO[perfil.fecho];
  const materialFecho = fecho.tipo === 'vidro' ? vidro(fecho.cor,.72) : new THREE.MeshStandardMaterial({color:fecho.cor,roughness:fecho.tipo === 'rosca' ? .32 : .85,metalness:fecho.tipo === 'rosca' ? .62 : .08});
  const vinho = new THREE.MeshStandardMaterial({ color:cor, roughness:.24, metalness:.07 });
  const rCorpo = .080 * garrafa.largura;
  const frasco = new THREE.Group();
  frasco.position.set(.323,0,-.046);
  g.add(frasco);
  colocar(frasco,geometriaGarrafaVinho(perfil.garrafa),vidro(garrafa.cor,perfil.garrafa==='transparente' ? .21 : .55));
  // Matiz e formato também ficam perceptíveis sem transmissão ou reflexo de ambiente.
  const vinhoFrasco = vinho.clone();
  vinhoFrasco.color.lerp(new THREE.Color(garrafa.cor),perfil.garrafa==='transparente' ? .09 : .57);
  colocar(frasco,curva([[0,.008],[rCorpo*.90,.008],[rCorpo,.028],[rCorpo,.253],[rCorpo*(1-garrafa.ombro*.21),.30],[.035,.383],[0,.383]]),vinhoFrasco);
  colocar(frasco,geometriaFechoVinho(perfil.fecho),materialFecho,0,.554,0);
  const etiqueta = new THREE.MeshStandardMaterial({ color:0xe9dcb5, roughness:.79,side:THREE.DoubleSide });
  const faixa = new THREE.MeshStandardMaterial({ color:0x592e3b, roughness:.74,side:THREE.DoubleSide });
  const papel = colocar(frasco,new THREE.CylinderGeometry(rCorpo+.005,rCorpo+.005,.125,22,1,true,.25,2.64),etiqueta,0,.164);
  papel.rotation.y = Math.PI;
  const barra = colocar(frasco,new THREE.CylinderGeometry(rCorpo+.006,rCorpo+.006,.014,22,1,true,.25,2.64),faixa,0,.20);
  barra.rotation.copy(papel.rotation);

  const ta = TACAS_VINHO[perfil.taca];
  const r = .111 * ta.bojo;
  const vidroTaca = vidro(0xe0f0ee,.34);
  const taca = new THREE.Group();
  taca.position.set(-.015,0,-.15);
  g.add(taca);
  colocar(taca,curva([[0,.005],[.074,.005],[.079,.009],[.075,.014],[.012,.022],[.008,.036],[.008,.147],
    [.032,.155],[r*.84,.193],[r,.247],[r*.965,.29],[r*ta.boca,.377],[r*ta.boca-.003,.377],[r*.965-.003,.29],[r-.003,.247],[r*.84-.003,.194],[.028,.158]]),vidroTaca);
  const servido = colocar(taca,curva([[0,.157],[.03,.157],[r*.80,.193],[r*.94,.22],[0,.22]]),vinho);
  servido.rotation.z = design.girando ? .084 : 0;
  const aro = colocar(taca,new THREE.TorusGeometry(r*ta.boca-.001,.0016,6,42),vidroTaca,0,.376,0);
  aro.rotation.x = Math.PI / 2;

  const barril = BARRIS_VINHO[perfil.barril];
  const inox = perfil.barril === 'inox';
  const madeira = new THREE.MeshStandardMaterial({ color:barril.cor, metalness:inox ? .74 : .0, roughness:inox ? .23 : .83 });
  const aroMat = new THREE.MeshStandardMaterial({ color:0x465358, metalness:.69,roughness:.42 });
  const tonel = new THREE.Group();
  tonel.position.set(-.355,.194,.045);
  tonel.rotation.set(0,-.43,0);
  g.add(tonel);
  const corpo = colocar(tonel,curva([[0,-.154],[.13,-.154],[.142,-.134],[inox ? .142 : .164,0],[.142,.134],[.13,.154],[0,.154]]),madeira);
  corpo.rotation.x = Math.PI/2;
  for (const z of [-.128,-.061,.061,.128]) {
    const tamanho = inox ? .143 : .142 + (.13 - Math.abs(z))*.17;
    colocar(tonel,new THREE.TorusGeometry(tamanho,.006,6,28),aroMat,0,0,z);
  }
  const batoque = colocar(tonel,new THREE.CylinderGeometry(.019,.017,.022,14),materialFecho,0,.164,0);
  batoque.rotation.z = .08;
  return g;
}
