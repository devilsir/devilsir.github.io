import * as THREE from '../../vendor/three.module.js';
import { BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, ROTULOS_VINHO, TACAS_VINHO } from '../sim/vinho_perfis.js';

const curva = (pontos, segmentos=36) => new THREE.LatheGeometry(pontos.map(([r,y]) => new THREE.Vector2(r,y)),segmentos);

export function geometriaGarrafaVinho(id,segmentos=36) {
  const { ombro, largura, altura=1, lateral=1 } = GARRAFAS_VINHO[id];
  const r = .083 * largura;
  return curva([[0,0],[r*.89,0],[r,.025],[r,.255],[r*(1-ombro*.12),.31],
    [r*(1-ombro*.59),.335+ombro*.09],[.031,.406+ombro*.07],[.026,.513],[.031,.533],[.031,.553],[.024,.555],[.024,.52]],segmentos)
    .scale(1,altura,lateral);
}

export function geometriaFechoVinho(id,segmentos=22) {
  const { tipo } = FECHAMENTOS_VINHO[id];
  if (tipo === 'rosca') return curva([[0,-.028],[.035,-.028],[.035,.015],[.032,.022],[0,.022]],segmentos);
  if (tipo === 'vidro') return curva([[0,-.032],[.022,-.032],[.022,-.007],[.031,-.007],[.034,.005],[.030,.018],[0,.018]],segmentos);
  if (tipo === 'cogumelo') return curva([[0,-.026],[.023,-.026],[.025,-.006],[.035,.000],[.038,.019],[.031,.032],[0,.034]],segmentos);
  if (tipo === 'bartop') return curva([[0,-.025],[.022,-.025],[.026,-.005],[.035,-.005],[.035,.018],[.030,.022],[0,.022]],segmentos);
  if (tipo === 'disco') return curva([[0,-.025],[.022,-.025],[.023,-.019],[.021,-.017],[.024,.008],[.023,.011],[.025,.013],[.025,.024],[0,.024]],segmentos);
  return new THREE.CylinderGeometry(.0245,.0215,.048,segmentos);
}

export function texturaRotuloVinho(id,titulo,detalhe) {
  const estilos = ROTULOS_VINHO[id];
  const cor = n => `#${n.toString(16).padStart(6,'0')}`;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 224;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = cor(estilos.papel);
  ctx.fillRect(0,0,256,224);
  ctx.strokeStyle = cor(estilos.faixa);
  ctx.lineWidth = 6;
  ctx.strokeRect(10,10,236,204);
  ctx.lineWidth = 2;
  ctx.strokeRect(20,20,216,184);
  ctx.beginPath();
  ctx.moveTo(128,36); ctx.lineTo(157,59); ctx.lineTo(128,82); ctx.lineTo(99,59); ctx.closePath(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(112,67); ctx.lineTo(123,53); ctx.lineTo(128,61); ctx.lineTo(136,49); ctx.lineTo(145,67); ctx.stroke();
  ctx.fillStyle = cor(estilos.tinta);
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px Georgia';
  ctx.fillText(titulo.toUpperCase(),128,117,211);
  ctx.font = '600 19px sans-serif';
  ctx.fillText(detalhe.toUpperCase(),128,154,207);
  ctx.fillStyle = cor(estilos.faixa);
  ctx.fillRect(68,174,120,3);
  ctx.font = '16px Georgia';
  ctx.fillText('DA TERRA AO COPO',128,196,199);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

export function geometriaRotuloVinho(id) {
  const { largura,altura=1,lateral=1 } = GARRAFAS_VINHO[id];
  const r = .085*largura;
  return new THREE.CylinderGeometry(r,r,.145,12,1,true,-1.06,2.12).scale(1,altura,lateral).translate(0,.168*altura,0);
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

export function mostruarioVinho(perfil, cor,titulo='Vinícola') {
  const g = new THREE.Group();
  const base = new THREE.MeshStandardMaterial({color:0x584638,roughness:.78});
  colocar(g,new THREE.BoxGeometry(1.20,.045,.54),base,0,-.018,0);
  const garrafa = GARRAFAS_VINHO[perfil.garrafa];
  const fecho = FECHAMENTOS_VINHO[perfil.fecho];
  const { altura=1,lateral=1 } = garrafa;
  const materialFecho = fecho.tipo === 'vidro' ? vidro(fecho.cor,.72) : new THREE.MeshStandardMaterial({color:fecho.cor,roughness:fecho.tipo === 'rosca' ? .32 : .85,metalness:fecho.tipo === 'rosca' ? .62 : .08});
  const vinho = new THREE.MeshStandardMaterial({ color:cor, roughness:.24, metalness:.07 });
  const rCorpo = .080 * garrafa.largura;
  const frasco = new THREE.Group();
  frasco.position.set(.323,0,-.046);
  frasco.rotation.y = Math.PI;
  g.add(frasco);
  colocar(frasco,geometriaGarrafaVinho(perfil.garrafa),vidro(garrafa.cor,perfil.garrafa==='transparente' ? .21 : .55));
  // Matiz e formato também ficam perceptíveis sem transmissão ou reflexo de ambiente.
  const vinhoFrasco = vinho.clone();
  vinhoFrasco.color.lerp(new THREE.Color(garrafa.cor),perfil.garrafa==='transparente' ? .09 : .57);
  colocar(frasco,curva([[0,.008],[rCorpo*.90,.008],[rCorpo,.028],[rCorpo,.253],[rCorpo*(1-garrafa.ombro*.21),.30],[.035,.383],[0,.383]])
    .scale(1,altura,lateral),vinhoFrasco);
  colocar(frasco,geometriaFechoVinho(perfil.fecho),materialFecho,0,.554*altura,0).scale.z = lateral;
  const etiqueta = new THREE.MeshStandardMaterial({ map:texturaRotuloVinho(perfil.rotulo,titulo,ROTULOS_VINHO[perfil.rotulo].nome),roughness:.83,side:THREE.DoubleSide });
  colocar(frasco,geometriaRotuloVinho(perfil.garrafa),etiqueta);

  const ta = TACAS_VINHO[perfil.taca];
  const r = .111 * ta.bojo;
  const haste = .147*(ta.haste ?? 1), alturaBojo = ta.altura ?? 1;
  const yTaca = y => y < .04 ? y : y <= .147 ? y*haste/.147 : haste+(y-.147)*alturaBojo;
  const vidroTaca = vidro(0xe0f0ee,.34);
  const taca = new THREE.Group();
  taca.position.set(-.015,0,-.15);
  g.add(taca);
  colocar(taca,curva([[0,.005],[.074,.005],[.079,.009],[.075,.014],[.012,.022],[.008,.036],[.008,.147],
    [.032,.155],[r*.84,.193],[r,.247],[r*.965,.29],[r*ta.boca,.377],[r*ta.boca-.003,.377],[r*.965-.003,.29],[r-.003,.247],[r*.84-.003,.194],[.028,.158]]
    .map(([x,y]) => [x,yTaca(y)])),vidroTaca);
  const vinhoNaTaca = new THREE.Group();
  vinhoNaTaca.position.y = yTaca(.206);
  taca.add(vinhoNaTaca);
  colocar(vinhoNaTaca,curva([[0,.157],[.025,.157],[r*.80,.193],[r*.89,.219],[0,.219]].map(([x,y]) => [x,yTaca(y)-vinhoNaTaca.position.y])),vinho);
  const aro = colocar(taca,new THREE.TorusGeometry(r*ta.boca-.001,.0016,6,42),vidroTaca,0,yTaca(.376),0);
  aro.rotation.x = Math.PI / 2;
  g.userData.girarTaca = fase => {
    const x = fase == null ? 0 : Math.sin(fase);
    const z = fase == null ? 0 : Math.cos(fase);
    taca.position.set(-.015 + x*.018,0,-.15 + z*.018);
    taca.rotation.set(z*.043, fase ?? 0, -x*.043, 'YXZ');
    vinhoNaTaca.rotation.set(z*.08,0,x*.08);
  };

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
