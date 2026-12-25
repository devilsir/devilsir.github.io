import * as THREE from '../../vendor/three.module.js';
import { cilindro, grupo, torno } from '../render/kit.js';
import { malha } from '../render/temas.js';
import { fundirPorMaterial } from '../render/refino.js';
import { tuboDobrado } from './acabamento_maquinas.js';

const madeira = 0x654535, borda = 0xbe9662, verde = 0x254638, vinho = 0x653347;

// Elementos fixos e elevados: não interferem nos móveis, nas rotas nem na fila.
export function montarDetalhesLoja(loja,{add,bloco,placa}) {
  const fixos = add(loja,grupo('Arandelas da loja'),0,0,0);
  const luz = new THREE.MeshBasicMaterial({color:0xffd394,toneMapped:false});
  const nucleo = new THREE.LatheGeometry([[0,-.111],[.03,-.108],[.052,-.09],[.062,-.04],[.058,.03],[.044,.085],[.02,.108],[0,.111]].map(([r,y])=>new THREE.Vector2(r,y)),26);
  for (const [lado,z] of [[-1,-3.88],[-1,3.61],[1,-3.20],[1,3.61]]) {
    const arandela = add(fixos,grupo('Arandela de bronze'),lado*5.91,2.55,z);
    arandela.rotation.y = -lado*Math.PI/2;
    bloco(arandela,.17,.39,.037,0,0,.008,'latao',0x77573d);
    add(arandela,malha(tuboDobrado([[0,-.06,.02],[0,-.06,.07],[0,-.17,.09],[0,-.17,.174],[0,-.09,.174]],.0095),'latao',borda),0,0,0);
    add(arandela,torno([[0,0],[.05,0],[.056,.01],[.046,.018],[.03,.022],[0,.024]],'latao',borda,28),0,-.06,.027).rotation.x = Math.PI/2;
    add(arandela,torno([[.086,-.075],[.09,-.07],[.083,.02],[.086,.12],[.1,.165],[.097,.166],[.082,.12],[.079,.02]],'vidroFosco',0xfff0d8,32),0,0,.174).castShadow = false;
    add(arandela,new THREE.Mesh(nucleo,luz),0,.038,.174);
    for (const y of [-.084]) add(arandela,cilindro(.092,.092,.016,'latao',borda,32),0,y,.174);
    fundirPorMaterial(arandela);
  }

  const painel = add(loja,grupo('Vitrine histórica: da uva à garrafa'),.90,2.36,-5.391);
  bloco(painel,3.05,.77,.067,0,0,.019,'madeiraClara',madeira);
  bloco(painel,2.94,.66,.028,0,0,.059,'pintura',verde);
  for (const y of [-.374,.374]) bloco(painel,3.06,.037,.055,0,y,.075,'latao',borda);
  for (const x of [-1.508,-.498,.498,1.508]) bloco(painel,.031,.715,.051,x,0,.075,'latao',borda);
  placa(painel,1.76,.177,0,.478,.066,'DA UVA À GARRAFA');
  const nichos = ['COLHEITA','MATURAÇÃO','ENVASE'].map((nome,i) => {
    const parte = add(painel,grupo(nome),(i-1)*.995,0,.074);
    bloco(parte,.88,.039,.245,0,-.259,.115,'madeiraClara',0x926540);
    placa(parte,.63,.104,0,-.111,.012,nome);
    return parte;
  });
  const bagas = new THREE.SphereGeometry(.044,18,14);
  const arvore = new THREE.InstancedMesh(bagas,new THREE.MeshStandardMaterial({
    color:vinho, roughness:.46, metalness:.08,
  }),10);
  const pose = new THREE.Object3D();
  for (const [i,[x,y,z]] of [[-.095,.151,.077],[0,.162,.080],[.095,.151,.077],[-.14,.083,.078],[-.047,.086,.108],
    [.047,.086,.108],[.14,.083,.078],[-.087,.017,.082],[0,.005,.111],[.087,.017,.082]].entries()) {
    pose.position.set(x,y,z);
    pose.updateMatrix();
    arvore.setMatrixAt(i,pose.matrix);
  }
  arvore.instanceMatrix.needsUpdate = true;
  arvore.computeBoundingSphere();
  nichos[0].add(arvore);
  bloco(nichos[0],.024,.112,.018,.015,.212,.048,'madeiraClara',0x845f37).rotation.z = -.35;
  for (const [x,k] of [[-.055,1],[.064,-1]])
    bloco(nichos[0],.114,.026,.016,x,.195,.069,'pintura',0x67834b).rotation.z = k*.38;

  const barril = add(nichos[1],grupo('Barril de carvalho'),0,.10,.134);
  const perfil = [[0,-.107],[.101,-.107],[.126,-.060],[.136,0],[.126,.060],[.101,.107],[0,.107]];
  add(barril,torno(perfil,'madeiraClara',0xab7045,36),0,0,0);
  for (const y of [-.078,-.026,.026,.078]) {
    const r = Math.abs(y)>.05 ? .119 : .135;
    add(barril,cilindro(r,r,.014,'inoxEscuro',0x6a625a,36),0,y,0);
  }
  barril.rotation.set(.18,0,-.33);

  const garrafa = [[0,0],[.053,0],[.054,.018],[.053,.143],[.047,.166],[.021,.191],[.017,.253],[.020,.253],[.020,.269],[0,.269]];
  for (const [x,y,escala,cor] of [[-.068,-.040,1,0x3e593f],[.071,-.036,.82,0xaf754a]]) {
    add(nichos[2],torno(garrafa,'pintura',cor,30),x,y,.121).scale.setScalar(escala);
    bloco(nichos[2],.072*escala,.05*escala,.010,x,y+.088*escala,.121+.053*escala,'papel',0xefdfb8);
    add(nichos[2],cilindro(.017,.017,.028,'latao',borda,22),x,y+.263*escala,.121).scale.setScalar(escala);
  }

  return { painel, descartar() {
    luz.dispose();
    nucleo.dispose();
    bagas.dispose();
    arvore.material.dispose();
  } };
}
