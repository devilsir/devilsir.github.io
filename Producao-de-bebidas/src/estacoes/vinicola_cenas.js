import * as THREE from '../../vendor/three.module.js';
import { caixa, cilindro, esfera, grupo, torno } from '../render/kit.js';
import { etiqueta3D } from './etiqueta3d.js';
import { ESTILOS_VINICOLA } from '../sim/vinicola.js';
import { FECHAMENTOS_VINHO, GARRAFAS_VINHO } from '../sim/vinho_perfis.js';
import { geometriaFechoVinho, geometriaGarrafaVinho } from './vinho_apresentacao.js';

const EQUIPE = {
  campo: { cor:0x789464, pos:[[-1.7,1.8],[.5,3.4],[1.6,1.8],[-2.8,3.5]] },
  cantina: { cor:0x7389a3, pos:[[-1.25,1.3],[-2.8,1.66],[.12,2.5],[-.43,1.47]] },
  lab: { cor:0xe1eae3, pos:[[-1.55,.31],[-.08,.28],[1.48,.35],[3.74,.32]] },
};

export function mapaVinicola3D() {
  const mapa = grupo('Maquete da vinícola');
  function peca(obj, x, y, z) {
    obj.position.set(x,y,z);
    mapa.add(obj);
    return obj;
  }
  peca(caixa(3.7,.18,2.47,'pintura',0x243e37),0,-.06,0);
  peca(caixa(3.63,.042,2.39,'solo',0x63804d),0,.05,0);
  peca(caixa(3.56,.012,.22,'cimento',0xbeab89),0,.077,-.66);
  peca(caixa(.22,.015,1.38,'cimento',0xbeab89),.06,.079,.115);

  for (const z of [-.31,.035,.38,.725]) {
    peca(caixa(1.36,.038,.25,'solo',0x655241),-.99,.095,z);
    for (const x of [-1.62,-.99,-.36]) peca(caixa(.034,.40,.035,'madeira',0x9a7958),x,.286,z);
    for (const y of [.235,.388]) peca(caixa(1.29,.008,.009,'inoxEscuro',0x6a705f),-.99,y,z);
    for (let i=0;i<4;i++) {
      const x = -1.51+i*.34;
      peca(cilindro(.018,.025,.22,'colmo',0x694c39,8),x,.213,z);
      const folha = peca(esfera(.102,'folha',i % 2 ? 0x5b9a59 : 0x427954,12),x,.356,z);
      folha.scale.set(1.6,.76,.85);
      peca(esfera(.057,'uvaTinta',0x612c5c,12),x+.04,.262,z-.067).scale.y = 1.2;
    }
  }

  peca(caixa(1.54,.08,.73,'cimento',0x9c8b70),.86,.11,-.173);
  peca(caixa(1.51,.61,.68,'madeiraClara',0xb99564),.86,.415,-.173);
  for (const lado of [-1,1]) {
    const telha = peca(caixa(1.67,.061,.449,'pintura',0x944f42),.86,.753,-.173+lado*.201);
    telha.rotation.x = lado*.41;
    peca(caixa(.14,.14,.015,'vidro',0xa8d9df),.86+lado*.455,.555,-.519);
  }
  peca(caixa(.40,.38,.021,'madeira',0x4f3530),.86,.328,-.525);
  for (const x of [.70,.85,1.01]) peca(caixa(.007,.34,.005,'inoxEscuro',0x644836),x,.332,-.539);
  for (const x of [1.22,1.55]) {
    const tonel = peca(torno([[0,-.12],[.09,-.12],[.112,0],[.09,.12],[0,.12]],'madeira',0xaf774c,14),x,.202,-.704);
    tonel.rotation.x = Math.PI/2;
    for (const z of [-.78,-.63]) peca(cilindro(.099,.099,.014,'inoxEscuro',0x6b6259,14),x,.202,z).rotation.x = Math.PI/2;
  }

  peca(caixa(1.04,.052,.67,'cimento',0x97b3b4),.91,.103,.698);
  peca(caixa(1.02,.46,.035,'pintura',0x477980),.91,.336,1.02);
  for (const x of [.419,1.402]) peca(caixa(.044,.456,.66,'vidro',0x9acddd),x,.332,.698);
  for (const x of [.416,1.407]) for (const z of [.372,1.011]) peca(caixa(.035,.51,.035,'inoxEscuro',0x527177),x,.359,z);
  peca(caixa(.92,.053,.27,'bancada',0xbbd3d5),.91,.293,.847);
  for (const x of [.59,.79,.99,1.19]) {
    peca(cilindro(.023,.031,.095,'vidro',0x81c5c7,12),x,.368,.844);
    peca(cilindro(.024,.024,.013,'plasticoAzul',0x3a7493,12),x,.418,.844);
  }
  return mapa;
}

export function equipe3D(setor, quantidade) {
  const dados = EQUIPE[setor];
  const raiz = grupo('Equipe da vinícola');
  const bracos = [];
  for (let i=0; i<quantidade; i++) {
    const pessoa = grupo(['Dani','Ravi','Lia','Cris'][i]);
    const pele = [0xc0815f,0x80513c,0xe5aa83,0xa06e4d][i];
    const [x,z] = dados.pos[i];
    pessoa.position.set(x,0,z);
    pessoa.rotation.y = setor === 'campo' ? (i%2 ? 1.25 : -1.25) : -.28 + i*.19;
    const camisa = caixa(.37,.48,.234,'tecido',dados.cor); camisa.position.y = 1.08;
    const cabeca = caixa(.285,.297,.268,'tecido',pele); cabeca.position.y = 1.565;
    const cabelo = caixa(.297,.103,.279,'tecido',i % 2 ? 0x342b26 : 0x67492f); cabelo.position.y = 1.707;
    pessoa.add(camisa,cabeca,cabelo);
    for (const lado of [-1,1]) {
      const perna = caixa(.147,.59,.163,'tecido',0x3a4951); perna.position.set(lado*.092,.383,0);
      const bota = caixa(.155,.123,.238,'borracha',0x272e2b); bota.position.set(lado*.092,.107,-.033);
      const ombro = grupo('Braço');
      ombro.position.set(lado*.223,1.29,.014);
      const manga = caixa(.120,.254,.132,'tecido',dados.cor); manga.position.y = -.099;
      const punho = caixa(.099,.183,.107,'tecido',pele); punho.position.y = -.303;
      ombro.add(manga,punho);
      pessoa.add(perna,bota,ombro);
      bracos.push({ ombro,fase:i*2.4+lado*.38 });
    }
    if (setor === 'lab') {
      const oculos = caixa(.30,.064,.042,'vidro',0xd4f2ef); oculos.position.set(0,1.585,-.138); pessoa.add(oculos);
    }
    raiz.add(pessoa);
  }
  raiz.traverse(o => { if (o.isMesh) { o.userData.ignorarRaio = true; o.castShadow = false; } });
  return { raiz, animar(t) { for (const {ombro,fase} of bracos) ombro.rotation.x = -.36 + Math.sin(t*2.9+fase)*.25; } };
}

export function mercado3D(s) {
  const g = grupo('Mercado da vinícola');
  const add = (obj,x,y,z) => { obj.position.set(x,y,z); g.add(obj); return obj; };
  add(caixa(2.15,.073,1.02,'madeiraClara',0xcfad81),0,0,0);
  add(caixa(1.96,1.28,.065,'madeira',0xd6bd91),0,.638,.32);
  for (const x of [-.99,.99]) add(caixa(.069,1.32,.51,'madeira',0x7e5c3e),x,.68,.095);
  for (const y of [.22,.57,.92]) add(caixa(1.91,.029,.43,'madeiraClara',0xf0cca0),0,y,.07);
  const faixa = etiqueta3D({ largura:1.55,altura:.17,titulo:s.nome,subtitulo:'MERCADO DA VINÍCOLA',faixa:'#294b39' });
  add(faixa,0,1.18,-.031).rotation.y = Math.PI;

  const geo = new Map(), tamps = new Map();
  let exibidas = 0;
  for (const {garrafa,fecho,qtd} of s.garrafas) {
    if (exibidas >= 18) break;
    if (!geo.has(garrafa)) geo.set(garrafa,geometriaGarrafaVinho(garrafa));
    if (!tamps.has(fecho)) tamps.set(fecho,geometriaFechoVinho(fecho));
    const vidro = new THREE.MeshStandardMaterial({color:GARRAFAS_VINHO[garrafa].cor,roughness:.21,metalness:.18});
    const cap = new THREE.MeshStandardMaterial({color:FECHAMENTOS_VINHO[fecho].cor,roughness:.31});
    for (let j=0; j<qtd && exibidas<18; j++,exibidas++) {
      const gar = new THREE.Group();
      gar.scale.setScalar(.50);
      const forma = new THREE.Mesh(geo.get(garrafa),vidro);
      const tampa = new THREE.Mesh(tamps.get(fecho),cap); tampa.position.y = .553;
      const cinta = cilindro(.085*GARRAFAS_VINHO[garrafa].largura,.085*GARRAFAS_VINHO[garrafa].largura,.126,'papel',0xeee6c2,22);
      cinta.position.y = .174;
      const detalhe = torno([[.085,.198],[.087,.198],[.087,.21],[.085,.21]],'pintura',ESTILOS_VINICOLA[s.tipo].cor,18);
      gar.add(forma,tampa,cinta,detalhe);
      add(gar,(exibidas%9 - 4)*.203,exibidas < 9 ? .24 : .59,.04);
    }
  }
  return g;
}
