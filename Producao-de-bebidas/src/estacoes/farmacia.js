import { infraestruturaVisual } from './acabamento_infra.js';
import * as THREE from '../../vendor/three.module.js';
import { materialFisico } from '../render/temas.js';
import { cilindro, esfera, grupo,torno } from '../render/kit.js';
import { folhagem } from './mobilia_loja.js';
import { criarModelosFarmacia } from './farmacia_modelos.js';
import { estadoOperacaoFarmacia } from './farmacia_operacao.js';
import { montarAlaFarmacia,FUNDO_ALA_FARMACIA } from './farmacia_ala.js';
import { montarHigiene } from './higiene_ambientes.js';
import { roboLimpezaInstalado } from '../sim/robos_limpeza.js';
import { criarServicoRobo, RAIO_ROBO } from './robo_percurso.js';
import { HIGIENE_PONTOS_LIXEIRA } from './higiene_utensilios.js';
import { visualFarmacia, detalheEquipamentoFarmacia } from './farmacia_perfil_visual.js';

const centro = 24.5, fundo = -14.98, fachada = -7.82;
const marfim = 0xebeadc, salvia = 0x648273, verde = 0x2d5349, pinho = 0xac8a60, ferro = 0x485e58, bronze = 0xc3a475;
const murais = [
  ['PRODUÇÃO FARMACÊUTICA','Modelos ilustrativos, sem operação real'],
  ['QUALIDADE E RASTREABILIDADE','Do lote ao controle e à distribuição'],
  ['O PRODUTO É AVALIADO','Processo, embalagem e conservação'],
];

export function montarFarmacia(pai,{s,add,bloco,placa,portasParaRobo=[],roboAtivo=()=>true}) {
  const raiz = add(pai,grupo('Farmácia e galeria farmacêutica'),centro,0,0);
  const fixos=[],plantasColisao=[],vitrineColisao=[],colisoes=[],botoes=[];
  const kit=criarModelosFarmacia(),pecasExpostas=new Map();
  const registro=(obj,acao,equipamento,x,z,rotulo)=>{
    Object.assign(obj.userData,{acao,equipamento});
    botoes.push({obj,acao,equipamento,posicao:[centro+x,0,z],rotulo});
  };
  const internos=add(raiz,grupo("Interior detalhado da farmácia"),0,0,0);
  const purificador=infraestruturaVisual(internos,{add,bloco,placa},'purificadorFarmacia',1.95,2.56,fundo+.236);
  if(purificador.botao)registro(purificador.botao,'demonstrarFarmacia','purificador-ar',1.95,fundo+1.03,'Ligar ou desligar a demonstração do purificador');
  const vidro=materialFisico({color:0xd7e5dd,roughness:.14,transparent:true,
    opacity:.135,depthWrite:false,clearcoat:.30,side:THREE.DoubleSide});
  const glase=new THREE.MeshBasicMaterial({color:0xf3fff5,transparent:true,opacity:.105,depthWrite:false,toneMapped:false});
  const luz = new THREE.MeshBasicMaterial({color:0xffeac1,toneMapped:false});
  const luzGaleria = new THREE.MeshBasicMaterial({color:0xece6cf,toneMapped:false});
  const forroGaleria = new THREE.MeshBasicMaterial({color:0xd5dcd3});
  const ledOff = new THREE.MeshBasicMaterial({color:0x737e74,toneMapped:false});
  const ledOn = new THREE.MeshBasicMaterial({color:0x83e3bd,toneMapped:false});
  const ledPausa = new THREE.MeshBasicMaterial({color:0xe2b263,toneMapped:false});
  let feedbackCaixa=0,mostrando=null;
  const pinturaInst = new THREE.MeshStandardMaterial({roughness:.76});
  const formaCubo = new THREE.BoxGeometry(1,1,1);
  const corInst = new THREE.Color(), formaInst = new THREE.Object3D();
  function instancias(g,forma,lista){
    if(!lista.length) return;
    const m=new THREE.InstancedMesh(forma,pinturaInst,lista.length);
    lista.forEach(([x,y,z,w,h,d,cor],i)=>{
      formaInst.position.set(x,y,z);
      formaInst.scale.set(w,h,d);
      formaInst.updateMatrix();
      m.setMatrixAt(i,formaInst.matrix);
      m.setColorAt(i,corInst.setHex(cor));
    });
    m.instanceMatrix.needsUpdate=true;
    m.instanceColor.needsUpdate=true;
    g.add(m);
  }
  const cubos=(g,lista)=>instancias(g,formaCubo,lista);
  function peca(g,w,h,d,x,y,z,chave,cor,sombra = false) {
    const obj = bloco(g,w,h,d,x,y,z,chave,cor);
    obj.castShadow = sombra;
    return obj;
  }
  function ob(lista,x,z,w,d) { lista.push([centro+x-w/2,centro+x+w/2,z-d/2,z+d/2]); }
  function janela(g,w,h,x,y,z,brilho=false) {
    const folha=add(g,new THREE.Mesh(new THREE.PlaneGeometry(w,h),vidro),x,y,z);
    folha.name='Janela transparente sem plano opaco';
    folha.renderOrder=2;
    if(brilho){
      for(const [i,lado] of [-1,1].entries()){
        const faixa=add(g,new THREE.Mesh(new THREE.PlaneGeometry(.024,h*.61),glase),
          x+lado*w*.235,y+.125,z+.004);
        faixa.rotation.z=-.294;faixa.renderOrder=3;
      }
    }
    return folha;
  }
  function painel(g,w,h,x,y,z,titulo,sub,rot=0) {
    const moldura = peca(g,w+.082,h+.066,.07,x,y,z,'madeiraClara',pinho);
    moldura.rotation.y=rot;
    return placa(g,w,h,x+Math.sin(rot)*.041,y,z+Math.cos(rot)*.041,titulo,sub,rot);
  }
  function piso(z,d,cor) {
    peca(raiz,8.94,.13,d,0,-.066,z,'pedraVinicola',cor);
    // A faixa fosca delimita a passagem principal de ponta a ponta.
    for(const x of [-.91,.91]){
      peca(raiz,.036,.007,d,x,.007,z,'pintura',0xacb6a2);
    }
  }
  piso(-9.59,3.53,0xc8c4af);
  piso(-13.13,3.56,0xd5cbb7);
  peca(raiz,2.23,.10,.53,0,-.05,-7.58,'pedraVinicola',0xbdb59a);
  // Capa em madeira e reboco; vãos da fachada continuam desobstruídos.
  peca(raiz,9.08,.16,7.29,0,3.30,-11.40,'rebocoVinicola',verde);
  peca(raiz,9.20,.055,7.40,0,3.353,-11.40,'inoxEscuro',ferro).userData.neveSuperficie='telhado';
  const inicioForro=fachada-.024, fimForro=fundo+.069;
  const forro = add(raiz,new THREE.Mesh(new THREE.PlaneGeometry(8.71,inicioForro-fimForro),forroGaleria),
    0,3.208,(inicioForro+fimForro)*.5);
  forro.name='Forro claro contínuo da galeria farmacêutica';
  forro.rotation.x=Math.PI/2;
  peca(raiz,8.95,.08,.19,0,2.77,fachada+.118,'madeiraClara',pinho);
  peca(raiz,2.82,.12,.63,0,2.61,fachada+.27,'pintura',verde,true);
  peca(raiz,2.84,.038,.029,0,2.604,fachada+.597,'inox',bronze);
  cubos(raiz,Array.from({length:10},(_,i)=>[(i-4.5)*.277,2.539,fachada+.269,.040,.030,.584,pinho]));
  for(const x of [-.88,0,.88]){
    add(raiz,new THREE.Mesh(new THREE.BoxGeometry(.13,.012,.067),luz),x,2.517,fachada+.39);
  }
  for(const x of [-1.127,1.127]) {
    peca(raiz,.066,2.49,.147,x,1.245,fachada+.059,'inoxEscuro',ferro);
    peca(raiz,.018,2.30,.012,x,1.235,fachada+.138,'inox',bronze);
  }
  for (const x of [-4.42,4.42]) {
    peca(raiz,.16,3.24,7.20,x,1.62,-11.40,'rebocoVinicola',marfim,true);
    peca(raiz,.055,.47,7.03,x-Math.sign(x)*.10,.24,-11.40,'pintura',salvia);
    peca(raiz,.03,.052,7.03,x-Math.sign(x)*.14,.48,-11.40,'madeiraClara',pinho);
    ob(fixos,x,-11.40,.16,7.20);
  }
  // Dois vãos ladeiam a câmara fria da galeria já existente.
  for(const [x,w] of [[-3.46,1.96],[0,.92],[3.46,1.96]]){
    peca(raiz,w,3.24,.16,x,1.62,fundo,'rebocoVinicola',marfim,true);
    ob(fixos,x,fundo,w,.16);
  }
  peca(raiz,5.0,.45,.18,0,3.015,fundo,'pintura',verde,true).name='Verga das duas portas da farmácia';
  for(const x of [-2.48,-.48,.48,2.48])peca(raiz,.055,2.77,.205,x,1.385,fundo,'inoxEscuro',ferro);
  for(const x of [-1.32,1.32])peca(raiz,1.58,.009,.63,x,.005,fundo,'pintura',0x8baca0);
  peca(raiz,8.94,.43,.20,0,3.005,fachada,'pintura',verde,true);
  for (const lado of [-1,1]) {
    const x = lado*2.74;
    janela(raiz,3.31,2.82,x,1.42,fachada,true);
    for (const dx of [-1.65,0,1.65]) peca(raiz,.058,2.82,.082,x+dx,1.43,fachada,'inoxEscuro',ferro);
    for (const y of [.06,.97,2.78]) peca(raiz,3.35,.073,.089,x,y,fachada,'inoxEscuro',ferro);
    peca(raiz,3.34,.43,.112,x,.218,fachada,'pintura',salvia);
    cubos(raiz,Array.from({length:22},(_,i)=>[x+(i-10.5)*.144,.218,fachada+.066,.044,.35,.02,i%3===1?0xb79972:pinho]));
    peca(raiz,3.34,.044,.135,x,.432,fachada+.024,'inoxEscuro',ferro);
    ob(fixos,x,fachada,3.34,.17);
  }
  painel(raiz,3.54,.28,0,3.04,fachada+.113,'FARMÁCIA','ATENDIMENTO E GALERIA');
  peca(raiz,2.17,.015,1.014,0,.019,fachada-.504,'pintura',0x718e81);
  peca(raiz,.112,.015,.764,-.985,.022,fachada-.533,'madeiraClara',pinho);
  peca(raiz,.112,.015,.764,.985,.022,fachada-.533,'madeiraClara',pinho);
  for (const x of [-3.69,3.69]) {
    peca(raiz,.56,.57,.036,x,2.33,fachada+.053,'inoxEscuro',ferro);
    cubos(raiz,[[x,2.33,fachada+.078,.105,.38,.021,0xa2c6ae],
      [x,2.33,fachada+.080,.38,.105,.021,0xa2c6ae]]);
  }
  const geoDifusorGaleria=new THREE.BoxGeometry(4.05,.015,.144);
  for(const z of [-8.91,-10.63,-12.44,-14.15]){
    peca(raiz,4.21,.060,.22,0,3.176,z,'pintura',0x75867c).name='Perfil embutido da iluminação da galeria';
    add(raiz,new THREE.Mesh(geoDifusorGaleria,luzGaleria),0,3.141,z).name='Difusor fosco da galeria';
  }

  function estante(x,z) {
    const g=add(internos,grupo('Estante — coleção de embalagens'),x,0,z);
    g.rotation.y=Math.PI/2;
    peca(g,2.31,1.946,.067,0,1.003,-.210,'pintura',0x638579,true);
    for(const dx of [-1.147,1.147]) {
      peca(g,.073,2.022,.433,dx,1.011,0,'madeiraClara',pinho,true);
      peca(g,.031,1.789,.034,dx*.966,1.008,.208,'inox',bronze);
    }
    peca(g,2.33,.130,.372,0,.067,0,'inoxEscuro',ferro);
    for(const y of [.134,.657,1.180,1.701]){
      peca(g,2.30,.055,.454,0,y,0,'madeiraClara',pinho,true);
      peca(g,2.30,.024,.044,0,y,.224,'inox',bronze);
      kit.cx(g,0,y+.037,.207,2.078,.014,.013,0xffe4ba,'led');
    }
    const layout=[];
    for(const [lin,y] of [.162,.685,1.208,1.729].entries())
      for(let i=0;i<8;i++)layout.push([(i-3.5)*.260,y,.021+(i%3)*.018,1.0+(i%3)*.105,(i+lin*3)%8]);
    kit.produtos(g,layout);
    peca(g,2.34,.132,.449,0,2.007,.005,'inoxEscuro',ferro);
    painel(g,1.58,.117,0,2.010,.232,'COLEÇÃO DE EMBALAGENS');
    const acervo=kit.botao(g,.912,1.433,.229,0x82a993,'Abrir catálogo ilustrativo',.138);
    registro(acervo,'abrirFarmacia','catalogo',x+1.155,z+.14,'Consultar embalagens fictícias');
    ob(fixos,x,z,.535,2.41);
  }
  estante(-3.56,-9.55);

  const caixaDetalhe=kit.balcaoFarmacia(internos);
  const caixa=caixaDetalhe.raiz;
  caixa.position.set(2.64,0,-9.94);
  caixa.rotation.y=-Math.PI/2;
  caixaDetalhe.atualizar(0,0);
  registro(caixaDetalhe.abrir,'abrirFarmacia','caixa',1.63,-9.94,'Abrir atendimento da farmácia');
  ob(fixos,2.64,-9.94,.94,2.17);

  // Sala expositiva separada por painéis, com passagem central de 2,38 m.
  for(const lado of [-1,1]){
    const x=lado*2.82;
    peca(raiz,3.23,.95,.098,x,.476,-11.36,'rebocoVinicola',salvia,true);
    janela(raiz,3.20,1.24,x,1.59,-11.36);
    for (const y of [.955,2.23]) peca(raiz,3.24,.053,.113,x,y,-11.36,'madeiraClara',pinho);
    for (const dx of [-1.59,0,1.59]) peca(raiz,.043,1.258,.072,x+dx,1.59,-11.36,'inoxEscuro',ferro);
    ob(fixos,x,-11.36,3.25,.14);
  }
  painel(raiz,2.13,.30,0,2.68,-11.30,'GALERIA FARMACÊUTICA','MODELOS DIDÁTICOS');
  // Uma face por circulação, abaixo do forro e acima da verga móvel das portas.
  painel(raiz,3.44,.252,0,3.002,fundo+.119,'ALA DE PRODUÇÃO FARMACÊUTICA','CULTIVO · PURIFICAÇÃO · UTILIDADES')
    .name='Letreiro do acesso à produção farmacêutica';
  painel(raiz,3.44,.252,0,3.002,fundo-.119,'VOLTA À GALERIA','FARMÁCIA · ATENDIMENTO',Math.PI)
    .name='Letreiro do retorno à galeria farmacêutica';

  const exposicoes=[
    {x:-2.80,z:-12.29,id:'biorreator',titulo:'Biorreator',sub:'Volumetria em corte'},
    {x:-3.00,z:-13.99,id:'purificacao',titulo:'Filtração',sub:'Cartuchos cenográficos'},
    {x:2.80,z:-12.29,id:'liofilizador',titulo:'Liofilização',sub:'Câmara ilustrativa'},
    {x:2.80,z:-13.99,id:'controle',titulo:'Controle de qualidade',sub:'Bandeja ilustrativa'},
    {x:0,z:-14.35,id:'frio',titulo:'Câmara fria',sub:'Vitrine didática fechada'},
  ];
  for(const {x,z,id,titulo,sub} of exposicoes){
    const g=add(internos,grupo(titulo),x,0,z);
    g.rotation.y=x===0?0:-Math.sign(x)*Math.PI/2;
    peca(g,1.34,.49,.73,0,.25,0,'madeiraClara',pinho,true);
    peca(g,1.425,.046,.80,0,.512,0,'pedraVinicola',marfim);
    peca(g,1.31,.024,.733,0,.080,0,'inoxEscuro',ferro);
    painel(g,1.22,.207,0,.221,.374,titulo,sub);
    const o=kit.dispositivo(g,id);
    const visor=kit.painel(g,0,.667,.424,.322,.114,'VITRINE DIDÁTICA');
    kit.cx(g,.451,.625,.398,.390,.151,.109,ferro,'metal').name='Caixa dos comandos da vitrine';
    kit.cx(g,.451,.548,.368,.288,.090,.148,ferro,'metal').name='Suporte preso à bancada';
    const interagir=kit.botao(g,.553,.679,.445,0xd6a662,'Inspecionar · '+titulo,.118);
    const operar=kit.botao(g,.350,.679,.445,0x68b79d,'Demonstração visual · '+titulo,.118);
    const sinal=kit.por(g,'esfera',-.554,.674,.446,.063,.058,.026,ledOff);
    sinal.name='Indicador da vitrine · '+titulo;
    const recuo=id==='purificacao'?1.61:id==='liofilizador'?1.26:1.12;
    registro(interagir,'demonstrarFarmacia',id,
      x===0?.553:x-Math.sign(x)*recuo,x===0?z+1.54:z+(x<0?-.55:.55),'Abrir ou fechar: '+titulo);
    registro(operar,'demonstrarFarmacia','operar-'+id,
      x===0?.35:x-Math.sign(x)*recuo,x===0?z+1.54:z+(x<0?-.35:.35),'Ligar ou desligar a demonstração: '+titulo);
    pecasExpostas.set(id,{o,visor,interagir,operar,sinal,v:0,ultimo:'',ligada:true,distanciaX:centro+x,distanciaZ:z});
    // Side displays reserve the full visible sweep of the doors. The main corridor is >2 m wide.
    if(id==='frio')ob(fixos,.0,z+.402,1.44,1.61);
    else if(id==='purificacao')ob(fixos,x+.480,z,1.54,1.48);
    else if(id==='liofilizador')ob(fixos,x-.253,z,1.378,1.48);
    else if(id==='controle')ob(fixos,x-.167,z,1.18,1.48);
    else ob(fixos,x+.167,z,1.18,1.48);
  }

  const ala=montarAlaFarmacia({raiz,internos,add,peca,painel,janela,ob,fixos,kit,registro,pecasExpostas,ledOff,inicio:fundo});
  const acoesHigiene=new Map();
  for(const [x,z,d] of [[3.42,-25.78,1.02],[3.4,-31.3,.94]])ob(fixos,x,z,.66,d);
  const binsRobo=HIGIENE_PONTOS_LIXEIRA.farmacia.map(({x,z,alcance:r})=>[x-r,x+r,z-r,z+r]);
  const pisoLivre=(x,z)=>{
    const em=([a,b,c,d])=>x>a-RAIO_ROBO&&x<b+RAIO_ROBO&&z>c-RAIO_ROBO&&z<d+RAIO_ROBO;
    // Nas duas passagens técnicas o robô muda de faixa fora do curso das folhas.
    const naSoleira=Math.abs(z+21.03)<.44||Math.abs(z+26.55)<.44;
    return (!naSoleira||Math.abs(x-centro)<.77)&&!fixos.some(em)&&!binsRobo.some(em)
      &&!(s.farmacia?.decoracoes?.plantas&&plantasColisao.some(em))&&!(s.farmacia?.decoracoes?.vitrine&&vitrineColisao.some(em));
  };
  const podeAtravessar=(x,z)=>!portasParaRobo.some(p=>
    p.bloqueia(x,z)||p.bloqueia(x,z-.115)||p.bloqueia(x,z+.115));
  const servicoRobo=criarServicoRobo(s,'farmacia',{ativo:roboAtivo});
  const zonasRobo=[
    {idRobo:'farmacia-recepcao',nome:'Robô da recepção e galeria da farmácia',grade:{limites:[-3.96,3.96,-14.49,-8.19],base:[-.11,-8.83],passo:.49,livre:pisoLivre}},
    {idRobo:'farmacia-tecnica',nome:'Robô da ala técnica farmacêutica',grade:{limites:[-3.96,3.96,-32.64,-15.17],base:[.14,-30.46],passo:.45,livre:pisoLivre}},
    {idRobo:'farmacia-biologica',nome:'Robô dedicado à área biológica',grade:{limites:[-3.96,3.96,-36.09,-33.39],base:[.26,-35.77],livre:pisoLivre}},
  ].map(cfg=>({...cfg,instalado:()=>roboLimpezaInstalado(s,cfg.idRobo),aoPassar:servicoRobo}));
  const higiene=montarHigiene(internos,{nome:'Higiene da ala farmacêutica',offsetX:centro,
    pontos:[
      {id:'filtro-hepa',pos:[0,3.34,-17.55]},
      {id:'filtro-hepa',pos:[0,3.34,-23.03]},
      {id:'filtro-hepa',pos:[0,3.34,-28.54]},
      {id:'posto-higiene',pos:[3.42,0,-25.78],giro:-Math.PI/2,rotulo:'Usar posto de higienização'},
      {id:'cabine-uv',pos:[3.40,0,-31.30],giro:-Math.PI/2,rotulo:'Abrir ou fechar cabine UV'},
    ],
    patrulhas:zonasRobo,podePassar:podeAtravessar,
    registrar(obj,cfg,acionar){
      if(!cfg.rotulo)return;
      const id='higiene-'+cfg.id;
      registro(obj,'demonstrarFarmacia',id,1.81,cfg.pos[2],cfg.rotulo);
      acoesHigiene.set(id,acionar);
    },
  });

  const paineis=add(raiz,grupo('Decoração da farmácia · Painéis'),0,0,0);
  for(const [i,[titulo,sub]] of murais.entries()){
    const x=i===0?-4.308:i===1?4.308:2.85;
    const z=i===2?-11.24:-11.70;
    const rot=i===0?Math.PI/2:i===1?-Math.PI/2:0;
    painel(paineis,1.85,.44,x,2.40,z,titulo,sub,rot);
  }
  const plantas=add(raiz,grupo('Decoração da farmácia · Plantas'),0,0,0);
  for(const [x,z] of [[-3.60,-8.16],[3.59,-8.18],[-3.97,-14.44],[3.97,-14.44]]){
    add(plantas,torno([[0,0],[.2,0],[.212,.02],[.262,.33],[.284,.345],[.284,.4],[.262,.41],[.252,.36],[0,.35]],'ceramica',0xba8c65,36),x,.004,z);
    add(plantas,cilindro(.25,.25,.018,'solo',0x4d3a29,24),x,.375,z);
    for(let i=0;i<4;i++){const a=i*1.57+.4,t=add(plantas,cilindro(.008,.013,.34,'madeira',0x7a5d42,8),x+Math.cos(a)*.045,.54,z+Math.sin(a)*.045);t.rotation.set(Math.sin(a)*.24,0,-Math.cos(a)*.24);}
    add(plantas,folhagem(120,[.24,.34,.24],.17,[0x47744e,0x5d8a5c,0x79a06c,0x86ab78],.3),x,.78,z);
    add(plantas,folhagem(26,[.2,.05,.2],.09,[0x5d8a5c,0x86ab78],.5),x,.41,z);
    ob(plantasColisao,x,z,.62,.62);
  }
  const vitrine=add(internos,grupo('Decoração da farmácia · Vitrine'),-2.42,0,-10.65);
  vitrine.rotation.y=Math.PI/2;
  peca(vitrine,1.21,.73,.52,0,.365,0,'madeiraClara',pinho,true);
  peca(vitrine,1.24,.034,.53,0,1.13,0,'madeiraClara',pinho);
  janela(vitrine,1.19,.386,0,.933,.273);
  peca(vitrine,1.16,.386,.043,0,.931,-.258,'pintura',salvia);
  for(const x of [-.56,.56]) peca(vitrine,.034,.396,.54,x,.93,0,'inoxEscuro',ferro);
  kit.produtos(vitrine,[[-.401,.749,.023,.834,0],[-.165,.749,.035,.891,2],[.078,.749,.031,.905,6],[.330,.749,.018,.819,3]],'Amostras da vitrine');
  painel(vitrine,.96,.145,0,.524,.266,'EMBALAGENS','EXPOSIÇÃO ILUSTRATIVA');
  ob(vitrineColisao,-2.42,-10.65,.56,1.25);

  let ultimaChave='',tAnterior=null,estadoUltimo=null;
  function atualizarPaineis(){
    const atual=s.farmacia??{},casos=Object.values(atual.lotes??{});
    const fila=casos.filter(l=>l.fase==='fila').length;
    const assinatura=[casos.length,fila,feedbackCaixa>.08].join('|');
    if(estadoUltimo!==assinatura){
      estadoUltimo=assinatura;
      const statusCaixa=feedbackCaixa>.08?'Consulta solicitada':fila?'Fila no acervo':'Atendimento da galeria';
      caixaDetalhe.tela.exibir(statusCaixa,casos.length===1?'1 caso didático no painel':casos.length+' casos didáticos no painel',feedbackCaixa>.08?'ativo':'normal');
    }
    for(const [id,b] of pecasExpostas)atualizarPainelMaquina(id,b);
  }
  function atualizarPainelMaquina(id,b){
    const {rodando,inspecao,bloqueio}=estadoOperacaoFarmacia(id,b.v,b.ligada,mostrando===id);
    const instalado=Boolean(s.farmacia?.equipamentos?.[id]);
    const estado=rodando?'ativo':inspecao?'aberto':'normal';
    const texto=bloqueio?'Pausa na inspeção':rodando?'Demonstração ativa':inspecao?'Inspeção aberta':instalado?'Modelo instalado':'Demonstração desligada';
    if(texto===b.ultimo)return; b.ultimo=texto;
    b.visor.exibir(texto,b.sub??'Verde: demonstração · Âmbar: inspeção',estado);
    b.sinal.material=bloqueio||inspecao&&!rodando?ledPausa:rodando||instalado?ledOn:ledOff;
  }
  function sincronizar(){
    purificador.sincronizar(s.infraestrutura?.purificadorFarmacia);
    const dec=s.farmacia?.decoracoes??{};
    const chave=[Boolean(dec.paineis),Boolean(dec.plantas),Boolean(dec.vitrine)].join(':');
    if(chave!==ultimaChave){
      ultimaChave=chave;
      paineis.visible=Boolean(dec.paineis);
      plantas.visible=Boolean(dec.plantas);
      vitrine.visible=Boolean(dec.vitrine);
      colisoes.length=0;
      colisoes.push(...fixos);
      if(plantas.visible)colisoes.push(...plantasColisao);
      if(vitrine.visible)colisoes.push(...vitrineColisao);
    }
    atualizarPaineis();
  }
  function acionar(item){
    const id=item?.equipamento??item;
    if(item?.acao==='abrirFarmacia'&&id==='caixa'){
      feedbackCaixa=1;caixaDetalhe.atualizar(1,tAnterior??0);atualizarPaineis();return true;
    }
    if(item?.acao==='abrirFarmacia'&&id==='catalogo')return true;
    if(id==='purificador-ar')return purificador.alternar?.()??false;
    if(acoesHigiene.has(id))return acoesHigiene.get(id)();
    if(id==='area-biosseguranca')return ala.salaBio.acionar('visor');
    if(id==='operar-area-biosseguranca')return ala.salaBio.acionar('operacao');
    if(typeof id!=='string'||item?.acao&&item.acao!=='demonstrarFarmacia')return false;
    const operacao=id.startsWith('operar-'), chave=operacao?id.slice(7):id;
    const b=pecasExpostas.get(chave);
    if(!b||(!operacao&&!b.interagir))return false;
    if(operacao)b.ligada=!b.ligada;
    else mostrando=mostrando===id?null:id;
    const botao=operacao?b.operar:b.interagir;
    if(botao)botao.position.z=botao.userData.zOriginal-.013;
    b.proximo=0;
    atualizarPaineis();return true;
  }
  sincronizar();
  return {
    raiz,colisoes,botoes,acionar,sincronizar,
    robosHigiene:higiene.robos,roboHigiene:higiene.buscarRobo,agentesRobos:()=>higiene.robos.map(o=>o.agente),
    detalhes(mostrar){internos.visible=mostrar;},
    tick(anim,visual=visualFarmacia(anim),jogador){
      if(!anim?.camera)return;
      const p=anim.camera.position,t=anim.t??0;
      raiz.visible=(p.x-centro)**2+(p.z-Math.max(FUNDO_ALA_FARMACIA,Math.min(-7.8,p.z)))**2<34**2;
      const dt=Math.max(0,Math.min(.10,anim.dt??(tAnterior==null?0:t-tAnterior)));
      tAnterior=t;
      higiene.tickRobos(anim,jogador,roboAtivo());
      if(!raiz.visible||!internos.visible)return;
      ala.atualizarVisibilidade(p.z,visual.perfil.alcanceZona);
      higiene.tick(anim,jogador,{atualizarRobos:false});
      ala.salaBio.tick(anim);
      if(feedbackCaixa>.002){
        feedbackCaixa=Math.max(0,feedbackCaixa-dt*1.37);
        caixaDetalhe.atualizar(feedbackCaixa,t);
        if(feedbackCaixa<=.08)atualizarPaineis();
      }
      const pertoPurificador=(p.x-(centro+1.95))**2+(p.z-fundo)**2;
      purificador.tick?.({...anim,...detalheEquipamentoFarmacia(visual,pertoPurificador)});
      for(const [id,b] of pecasExpostas){
        if(b.grupoZona?.visible===false){
          b.proximo=0;b.ultimoT=null;
          continue;
        }
        const alvo=mostrando===id?1:0;
        const distancia=(p.x-b.distanciaX)**2+(p.z-b.distanciaZ)**2;
        const opt=detalheEquipamentoFarmacia(visual,distancia);
        const deveAnimar=b.ligada&&distancia<=(visual.perfil.alcanceZona+2.9)**2;
        const mudou=b.perfilFx!==opt.efeitos||b.nivelFx!==opt.nivel||b.ligadaAnterior!==deveAnimar||b.acessoAnterior!==alvo;
        const estado=estadoOperacaoFarmacia(id,b.v,deveAnimar,alvo===1);
        const pendente=Math.abs(b.v-alvo)>.001||estado.rodando||mudou;
        if(pendente&&(mudou||!opt.hz||t>=(b.proximo??0))){
          const passo=b.ultimoT==null?dt:Math.max(dt,Math.min(.24,t-b.ultimoT));
          b.ultimoT=t;b.proximo=opt.hz?t+1/opt.hz:0;b.perfilFx=opt.efeitos;b.nivelFx=opt.nivel;
          b.ligadaAnterior=deveAnimar;b.acessoAnterior=alvo;
          b.v=THREE.MathUtils.lerp(b.v,alvo,1-Math.exp(-7.5*passo));
          if(Math.abs(b.v-alvo)<.002)b.v=alvo;
          b.o.atualizar(b.v,t,deveAnimar,{...opt,abrindo:alvo===1});
          atualizarPainelMaquina(id,b);
          const pulso=estado.rodando&&opt.efeitos?1+.12*Math.sin(t*4):1;
          b.sinal.scale.set((b.didatico?.039:.063)*pulso,b.didatico?.039:.058,b.didatico?.020:.026);
        }
        for(const tecla of [b.interagir,b.operar]){
          if(!tecla)continue;
          const z=tecla.userData.zOriginal;
          if(tecla.position.z!==z)tecla.position.z=Math.min(z,tecla.position.z+dt*.085);
        }
      }
    },
    dispose(){
      higiene.dispose();
      const geo=new Set(), mats=new Set([vidro,glase,luz,luzGaleria,forroGaleria,ledOn,ledPausa,ledOff,pinturaInst]);
      raiz.traverse(o=>{
        if(o.isInstancedMesh) o.dispose();
        if(o.geometry) geo.add(o.geometry);
        if(o.material&&!o.userData.matKey) mats.add(o.material);
      });
      geo.forEach(g=>g.dispose());
      mats.forEach(m=>{m.map?.dispose();m.dispose();});
      raiz.removeFromParent();
    },
  };
}
