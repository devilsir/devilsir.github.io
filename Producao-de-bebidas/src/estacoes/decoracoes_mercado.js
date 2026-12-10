import * as THREE from '../../vendor/three.module.js';
import { cilindro, esfera, grupo, torno } from '../render/kit.js';
import { POSICOES_MERCADO, posicaoDecoracao } from '../sim/layout_mercado.js';
import { quadro } from './ambiente_mercado.js';
import { modeloArmarioVinhos } from './moveis_vinho_decorativos.js';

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
    add(vasos,torno(perfilVaso,'ceramica',0xac694b,20),x,0,z);
    add(vasos,cilindro(.233,.215,.035,'solo',0x473a2b,16),x,.363,z);
    add(vasos,cilindro(.032,.041,.57,'madeira',madeira,8),x,.66,z);
    for (const [dx,y,dz] of [[0,1.02,0],[-.20,.78,.06],[.18,.86,-.06],[.04,.71,.19]]) {
      const folha = add(vasos,esfera(.20,'folha',dx < 0 ? 0x53815b : 0x366c49,12),x+dx,y,z+dz);
      folha.scale.set(1,.64,1.10);
      folha.rotation.z = dx;
    }
    bloco(jardineiras,1.42,.32,.49,lado*3.45,.18,z,'madeira',madeira);
    for (const borda of [-.224,.224]) {
      bloco(jardineiras,1.43,.052,.047,lado*3.45,.335,z+borda,'madeiraClara',0xc49c72);
      bloco(jardineiras,1.36,.015,.019,lado*3.45,.127,z+borda*1.12,'latao',bronze);
    }
    for (let i=0;i<5;i++) {
      const xx = lado*3.45+(i-2)*.25;
      const folha = add(jardineiras,esfera(.186,'folha',i%2 ? 0x699357 : 0x3b7057),xx,.39 + (i%2)*.05,z);
      folha.scale.set(1,1.28,.87);
      add(flores,cilindro(.011,.015,.29,'folha',0x416b4a,6),xx,.55,z);
      add(flores,esfera(.068,'papel',i%2 ? 0xeab76d : 0xce7683),xx,.72,z);
    }
  }

  const tapete = criar('tapete',1,'Tapete tecido');
  bloco(tapete,2.35,.022,1.48,0,.041,3.72,'tecido',verde);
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
    add(alvo,cilindro(.016,.016,.38,'inoxEscuro',0x293431,8),x,2.99,z);
    add(alvo,torno([[0,-.13],[.26,-.13],[.23,-.058],[.15,.069],[.053,.11],[0,.11]],'pintura',verde,18),x,2.73,z);
    const difusor = add(alvo,cilindro(.194,.204,.016,'papel',creme,18),x,2.593,z);
    difusor.material = luz;
    delete difusor.userData.matKey;
    add(detalhesLuz,torno([[.258,-.021],[.275,-.004],[.258,.028],[.249,.016]],'latao',bronze,18),x,2.614,z);
  }

  const banco = criar('banco',1,'Assento de espera');
  const almofadas = criar('banco',2,'Assentos acolchoados');
  const mesa = criar('banco',3,'Mesa de apoio');
  for (const z of [1.98,3.41]) bloco(banco,.47,.38,.089,-5.43,.19,z,'pintura',verde);
  bloco(banco,.49,.09,1.65,-5.43,.425,2.70,'madeiraClara',madeira);
  for (const y of [.61,.73,.85]) bloco(banco,.064,.085,1.62,-5.65,y,2.70,'madeiraClara',madeira);
  for (const z of [1.98,3.41]) {
    bloco(banco,.052,.47,.056,-5.65,.65,z,'inoxEscuro',verde);
    bloco(banco,.49,.055,.076,-5.43,.65,z,'madeiraClara',0xb6895c);
  }
  for (const z of [2.21,2.70,3.19]) bloco(almofadas,.43,.084,.448,-5.42,.511,z,'tecido',0xa16b4f);
  bloco(mesa,.47,.071,.51,-5.47,.56,1.56,'madeiraClara',madeira);
  add(mesa,cilindro(.040,.073,.52,'pintura',verde,8),-5.47,.26,1.56);
  bloco(mesa,.23,.024,.28,-5.44,.61,1.57,'papel',creme).rotation.y = .2;

  const degustacao = criar('degustacao',1,'Mesa de degustação');
  const tacas = criar('degustacao',2,'Serviço de degustação');
  const expositor = criar('degustacao',3,'Expositor de garrafas');
  bloco(degustacao,1.83,.064,.74,-3.64,.947,-3.34,'madeira',madeira);
  bloco(degustacao,1.81,.042,.72,-3.64,.999,-3.34,'madeiraClara',0xc4986f);
  bloco(degustacao,1.60,.056,.55,-3.64,.27,-3.34,'madeiraClara',madeira);
  for (const x of [-4.38,-2.90]) for (const z of [-3.61,-3.07]) {
    bloco(degustacao,.086,.87,.086,x,.452,z,'pintura',verde);
    bloco(degustacao,.098,.064,.104,x,.04,z,'latao',bronze);
  }
  bloco(degustacao,1.60,.08,.03,-3.64,.875,-2.999,'madeira',madeira);
  placa(degustacao,1.45,.21,-3.64,.78,-2.96,'DEGUSTAÇÃO');
  bloco(tacas,1.29,.021,.41,-3.64,1.03,-3.34,'tecido',verde);
  const perfilTaca = [[0,0],[.055,0],[.055,.009],[.008,.014],[.008,.093],[.036,.108],[.060,.15],[.052,.23]];
  for (const x of [-4.05,-3.84,-3.63,-3.42]) add(tacas,torno(perfilTaca,'vidro',null,12),x,1.045,-3.24);
  for (const [x,cor] of [[-3.40,0x66534d],[-3.19,0x647242],[-2.98,0x99634b]]) {
    add(expositor,torno([[0,0],[.06,0],[.057,.204],[.033,.242],[.024,.253],[.022,.317],[0,.317]],'pintura',cor,12),x,1.045,-3.49);
    add(expositor,cilindro(.022,.022,.033,'cortica',bronze,10),x,1.371,-3.49);
  }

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
