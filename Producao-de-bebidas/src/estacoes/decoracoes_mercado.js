import * as THREE from '../../vendor/three.module.js';
import { cilindro, grupo, torno } from '../render/kit.js';
import { POSICOES_MERCADO, posicaoDecoracao } from '../sim/layout_mercado.js';
import { quadro } from './ambiente_mercado.js';
import { modeloArmarioVinhos } from './moveis_vinho_decorativos.js';
import { malha } from '../render/temas.js';
import { fundirPorMaterial } from '../render/refino.js';
import { almofada, decantador, floradas, folhagem, garrafas, moldura, peTorneado, tabuaQueijos, taca } from './mobilia_loja.js';

const madeira = 0x78543f;
const bronze = 0xb89454;
const verde = 0x294f42;
const creme = 0xe7d7ba;
const luz = new THREE.MeshBasicMaterial({color:0xffdeb0});

export function montarDecoracoesMercado(loja, { add, bloco, placa, entrada, letreiro }) {
  const grupos = [];
  const instalacoes = Object.fromEntries(Object.entries(POSICOES_MERCADO).map(([id,[base]]) => {
    const suporte = grupo(id), origem = grupo('Origem da decoração');
    origem.position.set(-base.x,0,-base.z);
    suporte.add(origem);
    loja.add(suporte);
    return [id,{ suporte,origem }];
  }));
  instalacoes.fachada.origem.add(letreiro);
  function criar(id,nivel,nome) {
    const raiz = grupo(nome);
    raiz.visible = false;
    instalacoes[id].origem.add(raiz);
    grupos.push({ id,nivel,raiz });
    return raiz;
  }

  const vasos = criar('plantas',1,'Vasos junto à vitrine');
  const jardineiras = criar('plantas',2,'Jardineiras da fachada');
  const flores = criar('plantas',3,'Flores da entrada');
  for (const lado of [-1,1]) {
    const x = lado*2.05, z = entrada+.58;
    const perfilVaso = [[0,0],[.19,0],[.202,.035],[.25,.26],[.275,.36],[.285,.39],[.279,.416],[.244,.416],[.238,.38],[.202,.20],[0,.20]];
    add(vasos,torno(perfilVaso,'ceramica',0xac694b,44),x,0,z);
    for (const [r,y] of [[.2475,.245],[.256,.27]]) add(vasos,torno([[r,-.006],[r+.007,0],[r,.006]],'ceramica',0x9a5a3f,44),x,y,z);
    add(vasos,cilindro(.233,.215,.035,'solo',0x473a2b,28),x,.363,z);
    for (const [dx,dz,g] of [[-.03,.01,.1],[.03,-.015,-.09],[0,.03,.03]]) { const t = add(vasos,cilindro(.012,.02,.56,'madeira',madeira,12),x+dx,.65,z+dz); t.rotation.z = g; t.rotation.x = -g*.6; }
    add(vasos,folhagem(150,[.29,.36,.29],.17,[0x2f5f38,0x3f7443,0x548a4b,0x6a9a55]),x,1.0,z);
    add(vasos,folhagem(34,[.2,.07,.2],.09,[0x4d7f45,0x6f9d55],.5),x,.41,z);
    bloco(jardineiras,1.42,.32,.49,lado*3.45,.18,z,'madeira',madeira);
    for (const borda of [-.224,.224]) {
      bloco(jardineiras,1.43,.052,.047,lado*3.45,.335,z+borda,'madeiraClara',0xc49c72);
      bloco(jardineiras,1.36,.015,.019,lado*3.45,.127,z+borda*1.12,'latao',bronze);
    }
    for (const dx of [-.66,-.33,0,.33,.66]) bloco(jardineiras,.034,.3,.012,lado*3.45+dx,.185,z+.249,'madeiraClara',0xb58a5f);
    add(jardineiras,folhagem(210,[.7,.21,.23],.13,[0x2f6440,0x4a7f47,0x6c9752],.25),lado*3.45,.44,z);
    const cachos = [];
    for (let i=0;i<9;i++) {
      const xx = lado*3.45+(i-4)*.152, y = .69+(i%3)*.045, zz = z+((i*2)%3-1)*.085;
      add(flores,cilindro(.0045,.006,y-.42,'folha',0x416b4a,8),xx,(y+.42)/2,zz);
      cachos.push([xx,y,zz,[0xe0b04e,0xd2667a,0xf0e6d8,0xb8507e][i%4]]);
    }
    add(flores,floradas(cachos,.056),0,0,0);
  }

  const tapete = criar('tapete',1,'Tapete tecido');
  bloco(tapete,2.35,.022,1.48,0,.041,3.72,'tecido',verde);
  {
    // Franja dos dois lados curtos
    const franja = malha(new THREE.BoxGeometry(.05,.006,.011),'tecido',creme), lote = new THREE.InstancedMesh(franja.geometry,franja.material,120), m = new THREE.Matrix4();
    lote.userData = {...franja.userData};
    for (let i=0;i<120;i++) lote.setMatrixAt(i,m.makeTranslation((i%2 ? 1 : -1)*1.198,.037,3.0+Math.floor(i/2)*.0244));
    lote.computeBoundingSphere(); tapete.add(lote);
  }
  const acabamento = criar('tapete',2,'Bordado do tapete');
  for (const x of [-1.09,1.09]) bloco(acabamento,.047,.007,1.39,x,.054,3.72,'tecido',bronze);
  for (const z of [3.04,4.40]) bloco(acabamento,2.18,.007,.047,0,.054,z,'tecido',bronze);
  const bordado = criar('tapete',3,'Medalhão bordado');
  for (const x of [-.22,0,.22]) bloco(bordado,.21,.008,.21,x,.056,3.71,'tecido',creme).rotation.y = Math.PI/4;

  const galeria = criar('quadros',1,'Quadros da produção');
  const molduras = criar('quadros',2,'Molduras de madeira');
  const painel = criar('quadros',3,'Galeria completa');
  for (const [x,titulo,subtitulo] of [[-3.30,'DO CAMPO','COLHEITA'],[-2.10,'AO COPO','NOSSA PRODUÇÃO']]) {
    quadro(galeria,{add,bloco},x,1.98,-5.353,0,1.01,.60,x > -3);
    placa(galeria,.88,.126,x,1.59,-5.344,titulo,subtitulo);
    bloco(molduras,1.13,.72,.055,x,1.98,-5.370,'madeira',madeira);
    bloco(molduras,.37,.045,.17,x,2.41,-5.30,'latao',bronze);
    bloco(molduras,.30,.025,.067,x,2.38,-5.253,'papel',0xffe8c2);
  }
  placa(painel,2.29,.26,-2.70,1.36,-5.36,'DA TERRA AO COPO','BEBIDAS DA CASA');

  const pendentes = criar('pendentes',1,'Luminária central');
  const laterais = criar('pendentes',2,'Luminárias laterais');
  const detalhesLuz = criar('pendentes',3,'Aros de luz');
  for (const [x,z,alvo] of [[0,1.82,pendentes],[-3.12,1.82,laterais],[2.93,1.82,laterais]]) {
    add(alvo,cilindro(.009,.009,.38,'latao',bronze,14),x,2.99,z);
    add(alvo,torno([[0,0],[.075,0],[.08,.012],[.05,.03],[0,.032]],'latao',bronze,32),x,3.115,z);
    add(alvo,torno([[.25,-.128],[.262,-.132],[.258,-.1],[.235,-.05],[.185,.016],[.11,.062],[.05,.085],[.05,.09],[0,.09]],'pintura',verde,48),x,2.73,z);
    add(alvo,torno([[.052,.088],[.056,.092],[.05,.11],[.026,.13],[.02,.15],[0,.152]],'latao',bronze,28),x,2.73,z);
    const difusor = add(alvo,cilindro(.194,.204,.016,'papel',creme,40),x,2.593,z);
    difusor.material = luz;
    delete difusor.userData.matKey;
    add(detalhesLuz,torno([[.258,-.021],[.275,-.004],[.258,.028],[.249,.016]],'latao',bronze,48),x,2.614,z);
  }

  const banco = criar('banco',1,'Assento de espera');
  const almofadas = criar('banco',2,'Assentos acolchoados');
  const mesa = criar('banco',3,'Mesa de apoio');
  for (const z of [1.98,3.41]) for (const x of [-5.61,-5.25]) add(banco,peTorneado(.385,.036,'madeira',0x5a3a28),x,0,z);
  for (const z of [1.98,3.41]) bloco(banco,.33,.03,.03,-5.43,.13,z,'madeira',0x5a3a28);
  bloco(banco,.03,.03,1.43,-5.43,.13,2.695,'madeira',0x5a3a28);
  for (const x of [-5.63,-5.53,-5.43,-5.33,-5.23]) bloco(banco,.086,.036,1.65,x,.452,2.70,'madeiraClara',madeira);
  for (const x of [-5.655,-5.205]) bloco(banco,.03,.075,1.62,x,.41,2.70,'madeira',0x5a3a28);
  for (const [y,h] of [[.6,.05],[.925,.075]]) bloco(banco,.046,h,1.6,-5.655,y,2.70,'madeira',0x5a3a28);
  for (let i=0;i<15;i++) add(banco,torno([[0,0],[.011,0],[.014,.04],[.009,.07],[.015,.13],[.009,.2],[.014,.235],[.011,.27],[0,.27]],'madeiraClara',madeira,14),-5.655,.622,2.02+i*.0972);
  for (const z of [1.98,3.41]) {
    bloco(banco,.052,.52,.056,-5.655,.7,z,'madeira',0x5a3a28);
    add(banco,torno([[0,0],[.026,0],[.03,.012],[.024,.03],[0,.036]],'latao',bronze,24),-5.655,.96,z);
    bloco(banco,.46,.036,.068,-5.44,.7,z,'madeiraClara',0xb6895c);
    add(banco,torno([[0,0],[.016,0],[.022,.05],[.013,.09],[.02,.17],[.014,.215],[0,.215]],'madeira',0x5a3a28,20),-5.25,.468,z);
  }
  for (const z of [2.21,2.70,3.19]) add(almofadas,almofada(.43,.088,.452,0x9a5f45),-5.42,.47,z);
  add(mesa,torno([[0,0],[.235,0],[.246,.008],[.25,.02],[.246,.034],[.235,.04],[0,.04]],'madeiraClara',madeira,48),-5.47,.555,1.56);
  add(mesa,torno([[0,0],[.15,0],[.155,.012],[.13,.03],[.06,.045],[.035,.07],[.03,.12],[.046,.2],[.05,.24],[.03,.3],[.026,.4],[.04,.45],[.07,.5],[.12,.54],[.13,.556],[0,.556]],'madeira',0x5a3a28,36),-5.47,0,1.56);
  add(mesa,torno([[0,0],[.03,0],[.038,.02],[.036,.06],[.018,.09],[.02,.105],[.018,.105],[.016,.09],[.033,.058],[0,.05]],'ceramica',0x3f6a63,30),-5.55,.595,1.45);
  add(mesa,floradas([[-5.55,.77,1.45,0xd2667a],[-5.52,.74,1.48,0xf0e6d8],[-5.58,.75,1.43,0xe0b04e]],.026,9),0,0,0);
  for (const g of [-.14,.02,.16]) add(mesa,cilindro(.0025,.003,.12,'folha',0x416b4a,8),-5.55+g*.15,.72,1.45).rotation.z = -g;
  bloco(mesa,.23,.024,.28,-5.44,.61,1.57,'papel',creme).rotation.y = .2;

  const degustacao = criar('degustacao',1,'Mesa de degustação');
  const tacas = criar('degustacao',2,'Serviço de degustação');
  const expositor = criar('degustacao',3,'Expositor de garrafas');
  bloco(degustacao,1.83,.064,.74,-3.64,.947,-3.34,'madeira',madeira);
  bloco(degustacao,1.81,.042,.72,-3.64,.999,-3.34,'madeiraClara',0xc4986f);
  bloco(degustacao,1.60,.056,.55,-3.64,.27,-3.34,'madeiraClara',madeira);
  for (const x of [-4.38,-2.90]) for (const z of [-3.61,-3.07]) add(degustacao,peTorneado(.912,.047,'madeira',0x5a3a28),x,0,z);
  for (const [z,g] of [[-2.985,0],[-3.695,Math.PI]]) add(degustacao,moldura(1.6,[[0,0],[.012,0],[.018,.02],[.034,.03],[.04,.05],[0,.05]],'madeira',madeira),-3.64,.865,z).rotation.y = g;
  bloco(degustacao,1.60,.08,.03,-3.64,.875,-2.999,'madeira',madeira);
  placa(degustacao,1.45,.21,-3.64,.78,-2.96,'DEGUSTAÇÃO');
  bloco(tacas,1.29,.021,.41,-3.64,1.03,-3.34,'tecido',verde);
  [[-4.12,0x5c1626],[-3.95,0xd9b45a],[-3.78,0xc4647a],[-3.61,0x7a2436]].forEach(([x,cor]) => add(tacas,taca(cor),x,1.041,-3.22));
  add(tacas,decantador(),-4.2,1.041,-3.44); add(tacas,tabuaQueijos(),-3.86,1.041,-3.46);
  for (const z of [-3.545,-3.135]) bloco(tacas,1.29,.004,.012,-3.64,1.0425,z,'tecido',bronze);
  // Suporte em arco com três garrafas inclinadas para o visitante
  for (const x of [-3.34,-3.17,-3.0]) add(expositor,torno([[0,0],[.052,0],[.054,.006],[.046,.02],[.046,.012],[0,.01]],'madeira',0x5a3a28,28),x,1.041,-3.47);
  add(expositor,garrafas([[-3.34,1.052,-3.47,0,0,0,0x1b2a17,0x6d1f2e],[-3.17,1.052,-3.47,0,.4,0,0x4d5c2c,0xb08a45],[-3.0,1.052,-3.47,0,-.3,0,0x3a1d12,0x20262a]]),0,0,0);
  bloco(expositor,.5,.012,.14,-3.17,1.035,-3.47,'madeiraClara',0xb77f4c);

  const fachada = criar('fachada',1,'Moldura da fachada');
  const boasVindas = criar('fachada',2,'Placas de boas-vindas');
  const luminarias = criar('fachada',3,'Iluminação do letreiro');
  for (const y of [2.72,3.215]) bloco(fachada,3.86,.052,.084,0,y,entrada+.105,'pintura',bronze);
  for (const x of [-1.93,1.93]) bloco(fachada,.052,.55,.084,x,2.971,entrada+.105,'pintura',bronze);
  for (const x of [-1.26,1.26]) {
    placa(boasVindas,.94,.25,x,2.39,entrada+.08,'BEM-VINDOS','MERCADO');
    const spot = bloco(luminarias,.35,.065,.28,x,2.72,entrada+.24);
    spot.material = luz;
    delete spot.userData.matKey;
  }

  for (const {raiz} of grupos) fundirPorMaterial(raiz);

  // Só monta a decoração comprada. Ao melhorar, troca de nível sem
  // deixar modelos duplicados nem construir as três versões na entrada.
  const armario=instalacoes.cristaleira.suporte;
  let armarioNivel=0, armarioModelo;
  function atualizarCristaleira(nivel) {
    if (armarioNivel===nivel) return;
    if (armarioModelo) {
      armarioModelo.removeFromParent();
      armarioModelo.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
      });
    }
    armarioNivel=nivel;
    armarioModelo=nivel ? modeloArmarioVinhos(nivel) : null;
    if (armarioModelo) {
      armarioModelo.position.y=.98;
      armario.add(armarioModelo);
    }
  }

  function aplicar(estado,id,pos) {
    const {suporte} = instalacoes[id];
    suporte.position.set(pos.x,0,pos.z);
    suporte.rotation.y = pos.angulo;
    suporte.visible = !pos.guardado;
    if (id==='cristaleira') atualizarCristaleira(suporte.visible ? estado.decoracoes[id] || 0 : 0);
    for (const item of grupos) if (item.id === id) item.raiz.visible = estado.decoracoes[id] >= item.nivel;
  }
  return {atualizar:estado => {
    for (const id of Object.keys(instalacoes)) aplicar(estado,id,posicaoDecoracao(estado,id));
  },aplicar,suporte:id => instalacoes[id].suporte};
}
