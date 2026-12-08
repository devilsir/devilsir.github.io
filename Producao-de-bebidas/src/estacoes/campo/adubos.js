import * as THREE from '../../../vendor/three.module.js';
import { aoAtualizar, caixa, cilindro, grupo, tubo, V } from '../../render/kit.js';
import { malha } from '../../render/temas.js';
import { etiqueta3D } from '../etiqueta3d.js';

function corpoSaco({ aberto, cor }) {
  const saco = grupo(aberto ? 'Saco aberto de composto' : 'Saco costurado de NPK');
  const molde = new THREE.Shape();
  molde.moveTo(-.24, .035);
  molde.quadraticCurveTo(-.30, .09, -.263, .26);
  molde.lineTo(-.24, .53);
  molde.quadraticCurveTo(-.254, .63, -.197, .68);
  molde.quadraticCurveTo(0, .66, .225, .695);
  molde.lineTo(.251, .51);
  molde.lineTo(.274, .16);
  molde.quadraticCurveTo(.264, .03, .193, .034);
  molde.quadraticCurveTo(0, .06, -.24, .035);
  const geo = new THREE.ExtrudeGeometry(molde, { depth: .145, bevelEnabled: true, bevelSize: .028, bevelThickness: .044, bevelSegments: 3, curveSegments: 9 });
  geo.translate(0, 0, -.073);
  const casca = malha(geo, 'tecido', cor);
  saco.add(casca);
  const linha = (lado, y, comprimento, corLinha) => {
    const peca = tubo([V(-.22, y, lado * .086), V(-.08, y - .009, lado * .108), V(.1, y + .004, lado * .11), V(comprimento, y - .002, lado * .087)],
      { raio: .005, chave: 'tecido', cor: corLinha, flanges: false });
    saco.add(peca);
  };
  linha(1, .085, .21, aberto ? 0xb98b65 : 0xcab17e);
  linha(1, .653, .23, aberto ? 0x825238 : 0xbaa675);
  for (const lado of [-1, 1]) {
    saco.add(tubo([V(lado * .247, .107, .025), V(lado * .257, .28, .055), V(lado * .224, .49, .061), V(lado * .216, .635, .038)],
      { raio: .0047, chave: 'tecido', cor: aberto ? 0x987454 : 0xc9bd90, flanges: false }));
  }
  if (aberto) {
    const terra = malha(new THREE.IcosahedronGeometry(.225, 2), 'terra', 0x48301f);
    terra.scale.set(1, .22, .41);
    terra.position.y = .715;
    saco.add(terra);
    const dobra = tubo([V(-.212,.704,-.07),V(-.22,.73,.01),V(-.12,.718,.098),V(.07,.736,.1),V(.218,.726,.066),V(.226,.715,-.056)],
      { raio: .019, chave: 'tecido', cor: 0xc59a73, flanges: false });
    saco.add(dobra);
  }
  return saco;
}

function bombonaAdubo() {
  const obj = grupo('Bombona de adubo líquido');
  const s = new THREE.Shape();
  s.moveTo(-.218, .046); s.quadraticCurveTo(-.247, .046, -.247, .088);
  s.lineTo(-.247, .485); s.quadraticCurveTo(-.241, .553, -.173, .558);
  s.lineTo(.115, .558); s.quadraticCurveTo(.22, .558, .23, .478);
  s.lineTo(.23, .096); s.quadraticCurveTo(.225, .045, .185, .046); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: .209, bevelEnabled: true, bevelThickness: .038, bevelSize: .019, bevelSegments: 3, curveSegments: 10 });
  geo.translate(0, 0, -.105);
  obj.add(malha(geo, 'plastico', 0x1e6463));
  const gargalo = cilindro(.065,.076,.058,'plastico',0x185957,28);
  gargalo.position.set(-.142,.582,0);
  const tampa = cilindro(.079,.079,.049,'plasticoEscuro',0x263434,28);
  tampa.position.set(-.142,.623,0);
  obj.add(gargalo,tampa, tubo([V(.014,.54,-.005),V(.026,.666,-.005),V(.172,.666,-.005),V(.185,.544,-.005)],
    { raio: .024, chave: 'plastico', cor: 0x387f79, flanges: false }));
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10;
    const dente = caixa(.009,.035,.006,'plasticoEscuro',0x435456);
    dente.position.set(-.142 + Math.sin(a) * .078,.623,Math.cos(a)*.078);
    dente.rotation.y = a;
    obj.add(dente);
  }
  return obj;
}

export function adubosVinhedo(getAdubo) {
  const estacao = grupo('Adubos do vinhedo');
  estacao.position.set(5.04, 0, 3.79);
  const estrado = caixa(2.83, .085, 1.06, 'madeira', 0x956c4d);
  estrado.position.y = .065;
  estacao.add(estrado);
  for (const x of [-1.22, 0, 1.22]) {
    const longarina = caixa(.095,.047,.88,'madeira',0x69503c);
    longarina.position.set(x,.027,0);
    estacao.add(longarina);
  }
  const itens = [
    ['granulado', 'NPK', 'GRANULADO', 0xddd1a8, '#8b521a'],
    ['natural', 'COMPOSTO', 'ORGÂNICO', 0x9f754b, '#5e482b'],
    ['liquido', 'NPK', 'LÍQUIDO', 0x1e6463, '#125a54'],
  ];
  for (const [i,[id,titulo,subtitulo,cor,faixa]] of itens.entries()) {
    const unidade = grupo(titulo);
    unidade.position.set((i - 1) * .92, .108, -.1);
    const obj = id === 'liquido' ? bombonaAdubo() : corpoSaco({ aberto: id === 'natural', cor });
    const etiqueta = etiqueta3D({ titulo, subtitulo, faixa, largura: .397, altura: .253 });
    etiqueta.position.set(0,.37,id === 'liquido' ? .146 : .119);
    obj.add(etiqueta);
    unidade.add(obj);

    const bandeja = caixa(.43,.022,.20,'inoxEscuro',0x394447);
    bandeja.position.set(0,.02,.382);
    unidade.add(bandeja);
    if (id === 'liquido') {
      const visor = cilindro(.082,.076,.023,'vidro',0xa1db83,28);
      visor.position.set(0,.04,.38);
      unidade.add(visor);
    } else {
      const n = id === 'natural' ? 28 : 38;
      const grao = new THREE.IcosahedronGeometry(id === 'natural' ? .027 : .013,0);
      const mat = new THREE.MeshStandardMaterial({ roughness: .84 });
      const conjunto = new THREE.InstancedMesh(grao,mat,n);
      const pos = new THREE.Object3D();
      for (let j = 0; j < n; j++) {
        pos.position.set(-.17 + ((j * 59) % 100) * .0034,.036 + (j % 3) * .003,.31 + ((j * 43) % 100) * .0014);
        pos.rotation.set(j * 1.78, j * .43, j * 2.19);
        pos.scale.setScalar(.75 + (j % 5) * .10);
        pos.updateMatrix();
        conjunto.setMatrixAt(j,pos.matrix);
        conjunto.setColorAt(j, new THREE.Color(id === 'natural' ? [0x654128,0x926641,0x563b29][j % 3] : [0xebe4d0,0xcaaf82,0xb98a60][j % 3]));
      }
      unidade.add(conjunto);
    }
    const marca = caixa(.37,.014,.032,'pinturaVerde',0x58d2a0);
    marca.position.set(0,.012,.54);
    unidade.add(marca);
    aoAtualizar(unidade, () => { marca.visible = getAdubo() === id; });
    estacao.add(unidade);
  }
  return estacao;
}
