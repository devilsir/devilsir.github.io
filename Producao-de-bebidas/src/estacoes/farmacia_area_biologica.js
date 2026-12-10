
import * as T from '../../vendor/three.module.js';
import { grupo, aoAtualizar } from '../render/kit.js';
import { criarCabineBiosseguranca } from './cabine_biosseguranca.js';
import { criarZonaBiosseguranca } from './zonas_biosseguranca.js';
import { visualFarmacia, detalheEquipamentoFarmacia } from './farmacia_perfil_visual.js';
import { pausarMatrizesOcultas } from './visibilidade_interiores.js';

export const FUNDO_AREA_BIO = -36.48;

export function montarAreaBiologica({raiz,internos,add,peca,painel,janela,ob,fixos,registro,porta,centro}){
  const z=porta.z-.18, largura=8.68, x0=porta.largura/2+.037, x1=largura/2;
  const tintas={metal:0x49605a,base:0x406c68,parede:0xdbe7e1,limpo:0x2e7a73,separado:0xba8c4b};
  const area=add(raiz,grupo('Limite da sala de proteção biológica'),0,0,0);
  const interior=add(internos,grupo('Sala de proteção biológica'),0,0,0);
  pausarMatrizesOcultas(interior);
  for(const lado of [-1,1]){
    const x=lado*(x0+x1)*.5,w=x1-x0;
    peca(area,w,.85,.16,x,.425,z,'pintura',tintas.base);
    janela(area,w-.08,1.75,x,1.754,z);
    for(const xBarra of [lado*x0,x,lado*x1])
      peca(area,.073,1.78,.17,xBarra,1.736,z,'inoxEscuro',tintas.metal);
    for(const y of [.869,2.650])peca(area,w,.064,.18,x,y,z,'inoxEscuro',tintas.metal);
    ob(fixos,x,z,w,.16);
  }
  peca(area,largura,.495,.16,0,2.95,z,'rebocoVinicola',tintas.parede);
  peca(area,largura,.075,.18,0,2.694,z,'inoxEscuro',tintas.metal);
  painel(area,4.4,.34,0,3.17,z+.093,'SALA DE PROTEÇÃO BIOLÓGICA','ÁREA DIDÁTICA · ACESSO SEPARADO');
  const fit= (x,z,w,d,tipo) => add(interior,criarZonaBiosseguranca({largura:w,profundidade:d,tipo}),x,.008,z);
  fit(0,-33.48,2.02,.62,'transicao');
  fit(-2.66,-35.19,2.39,1.77,'protegida');
  fit(2.68,-35.18,2.24,1.76,'apoio');
  painel(interior,2.38,.30,-2.68,2.74,FUNDO_AREA_BIO+.12,'01 · ÁREA PROTEGIDA','CABINE DE SEGURANÇA BIOLÓGICA');
  painel(interior,2.38,.30,2.65,2.74,FUNDO_AREA_BIO+.12,'02 · MATERIAL SEPARADO','ITENS USADOS E RESÍDUOS');
  painel(interior,2.51,.28,0,2.30,FUNDO_AREA_BIO+.12,'BARREIRAS, NÃO GARANTIAS','CONSULTE BIOSSEGURANÇA NA BIBLIOTECA');

  const modelo=criarCabineBiosseguranca();
  modelo.g.position.set(-2.65,.029,-35.63);interior.add(modelo.g);
  ob(fixos,-2.65,-35.63,1.57,.89);
  // Two isolated surfaces make clean/used flows visible without relying on color.
  const apoio=add(interior,grupo('Bancada de separação visual'),2.62,0,-35.56);
  const b=(w,h,d,x,y,z,mat,cor)=>peca(apoio,w,h,d,x,y,z,mat,cor);
  b(1.72,.08,.64,0,.92,0,'inox',0xc6d5d1);
  b(1.60,.59,.58,0,.57,0,'pintura',0x6c9288);
  b(1.62,.075,.59,0,.269,0,'inoxEscuro',tintas.metal);
  for(const x of [-.72,.72])for(const zz of [-.224,.224]) b(.056,.27,.065,x,.144,zz,'inoxEscuro',tintas.metal);
  for(const [x,cor,titulo] of [[-.45,tintas.limpo,'LIMPO'],[.45,tintas.separado,'USADO']]){
    b(.60,.052,.44,x,.986,0,'pintura',cor);
    b(.60,.045,.046,x,1.019,.19,'inoxEscuro',tintas.metal);
    b(.60,.045,.046,x,1.019,-.19,'inoxEscuro',tintas.metal);
    for(const a of [-.28,.28]) b(.034,.045,.44,x+a,1.019,0,'inoxEscuro',tintas.metal);
    const bandeja=add(apoio,grupo(titulo==='LIMPO'?'Bandeja fechada de itens limpos':'Bandeja fechada de itens usados'),x,0,0);
    const f=(w,h,d,y,z,c)=>peca(bandeja,w,h,d,0,y,z,'pintura',c);
    f(.33,.126,.27,1.078,0,0xdde9e2);f(.35,.038,.289,1.148,0,cor);
    painel(apoio,.35,.114,x,.68,.312,titulo,titulo==='LIMPO'?'ENVELOPE FECHADO':'SEPARADO');
  }
  ob(fixos,2.62,-35.56,1.80,.70);
  const res=add(interior,grupo('Coletor fechado de resíduos biológicos'),3.87,0,-34.86);
  peca(res,.51,.558,.49,0,.297,0,'pintura',0xb18752);
  peca(res,.53,.065,.52,0,.60,0,'inoxEscuro',tintas.metal);
  peca(res,.175,.041,.105,0,.041,.29,'inoxEscuro',tintas.metal);
  painel(res,.38,.19,0,.338,.257,'RESÍDUOS','COLETOR FECHADO');
  ob(fixos,3.87,-34.86,.53,.57);

  let aberto=false,ligada=true,ultimoT=null,proximo=0,ultimoFx;
  if(modelo.botao){
    registro(modelo.botao,'demonstrarFarmacia','area-biosseguranca',-2.65,-34.33,'Abrir ou fechar o visor da cabine biológica');
    const iniciar=add(modelo.botao.parent,new T.Mesh(new T.CylinderGeometry(.019,.019,.017,12),
      new T.MeshStandardMaterial({color:0x79bc9d,roughness:.49})),.010,-.064,.030);
    iniciar.rotation.x=Math.PI/2;iniciar.name='Acionar indicação de fluxo da cabine biológica';
    registro(iniciar,'demonstrarFarmacia','operar-area-biosseguranca',-2.48,-34.33,'Ligar ou desligar a indicação de fluxo da cabine');
  }
  modelo.atualizar({t:0,dt:0,ativo:true,aberto:false,efeitos:false});
  return {acionar(tipo){if(tipo==='operacao')ligada=!ligada;else aberto=!aberto;proximo=0;return true;},tick(a){
    const p=a.camera?.position,t=a.t??0;
    const visual=visualFarmacia(a);
    const d2=p?(p.x-(centro-2.65))**2+(p.z+35.63)**2:0;
    interior.visible=d2<=(visual.perfil.alcanceZona+6.8)**2;
    if(!interior.visible){ultimoT=null;return;}
    const {efeitos,hz}=detalheEquipamentoFarmacia(visual,d2);
    if(ultimoFx===efeitos&&hz&&t<proximo)return;
    const dt=ultimoT==null?(a.dt??0):Math.min(.22,Math.max(a.dt??0,t-ultimoT));
    modelo.atualizar({t,dt,ativo:ligada&&!aberto&&(modelo.g.userData.aberturaVisor??0)<.014,aberto,efeitos});
    ultimoT=t;ultimoFx=efeitos;proximo=hz?t+1/hz:0;
  }};
}

export const MODELO_CATALOGO_BIO={
  id:'jogo-farmacia-cabine-biosseguranca',nome:'Cabine de segurança biológica (CSB)',categoria:'jogo-farmacia',
  descricao:'Modelo didático com visor deslizante, área de trabalho e indicação de fluxo. Uma cabine de segurança biológica não é uma capela de exaustão química.',
  referenciaVisual:['OMS · Cabines de segurança biológica','https://www.who.int/publications/i/item/9789240011335'],
  tags:['farmácia','biossegurança','cabine biológica','CSB','HEPA','contenção'],
  distanciaCamera:1.72,padrao:{aberto:false,ligada:true},
  notaControle:'O indicador de fluxo da maquete fica pausado durante a inspeção do visor.',
  controles:[
    {id:'ligada',tipo:'toggle',label:'Indicação de fluxo da cabine'},
    {id:'aberto',tipo:'toggle',label:'Abrir visor deslizante',rotuloLigado:'Aberto',rotuloDesligado:'Fechado'},
  ],
  criar(st){
    const o=criarCabineBiosseguranca();
    aoAtualizar(o.g,a=>o.atualizar({t:a.t??0,dt:a.dt??.016,aberto:!!st.aberto,ativo:!!st.ligada&&!st.aberto&&(o.g.userData.aberturaVisor??0)<.014,efeitos:a.efeitos!=='baixo'}));
    return o.g;
  },
};

