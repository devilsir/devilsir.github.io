import { recipienteAberto, anelTecnico, linhaTecnica, infraestruturaVisual } from './acabamento_infra.js';
import * as THREE from '../../vendor/three.module.js';
import { criarPinturaPlaca } from './placas_proporcionais.js';
import { formasCopo,vidroEmbalagem } from './vinho_apresentacao.js';
import {climaDoDia} from '../sim/clima_cultivo.js';
import { caixa,cilindro,esfera,grupo,torno } from '../render/kit.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { CONCURSOS,RIVAIS_CONCURSO,rodadaConcurso } from '../sim/concursos.js';

const X=1.87,Z=20.02,W=4.07,D=4.99;
export const AREA_CONCURSO=[X-W,X+W,Z-D,Z+D];
export const ENTRADA_CONCURSO=[X,Z-D];
export const INICIO_CONCURSO=[X,0,Z-D+.49];
const cobre=0xad7950, carvalho=0x8a6149, madeiraEscura=0x503d35, folha=0x4d725a, linho=0xdcc5a0, pedra=0xbcb19a;
const evento={
  vinho:{nome:'CONCURSO DE VINHOS',acento:0xa47891,tecido:0x674759,secundaria:0x325648,prod:'VINHO',gestos:['lerRotulo','gole','mostrar','assentir']},
  iogurte:{nome:'CONCURSO DE IOGURTES',acento:0xa9c6ae,tecido:0x667c64,secundaria:0x436462,prod:'IOGURTE',gestos:['examinar','gole','conferir','mostrar']},
  conservas:{nome:'CONCURSO DE CONSERVAS',acento:0xc4bb80,tecido:0x786c49,secundaria:0x4e6955,prod:'CONSERVAS',gestos:['examinar','lerRotulo','mostrar','assentir']},
  colheita:{nome:'FESTIVAL DA COLHEITA',acento:0xe0ad6b,tecido:0x9c5e48,secundaria:0x677052,prod:'COLHEITA',gestos:['erguerCaixa','mostrar','conferir','acenar']},
};
const estacoes=[[-2.47,.32],[2.47,.32],[-2.47,-1.63],[2.47,-1.63]];
const apoioDegustacao=.965, apoioExpositor=1.585;
const níveis={iniciante:1,estreante:1,amador:1,aprendiz:1,regional:2,intermediario:2,metodico:2.3,experiente:3.5,especialista:4,campeao:4,mestre:4};
const sm=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b);
const trunc=(n,min,max)=>Math.max(min,Math.min(max,n));
const disposicao=(d)=>Number.isFinite(Number(d))?trunc(Number(d),1,5):(níveis[String(d).normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase()]??2);
function definir(g,obj,x,y,z) {obj.position.set(x,y,z);g.add(obj);return obj;}
function semente(id) {
  let n=117;
  for(const c of String(id))n=Math.imul(n,33)+c.codePointAt(0)|0;
  return n>>>0;
}
function textoSeguro(x,fallback='') {return typeof x==='string'&&x?x:fallback;}

export function montarPavilhaoConcurso(pai,{s,add,bloco,placa}){
  const raiz=add(pai,grupo('Pavilhão da Colheita e Concursos'),X,0,Z);
  raiz.rotation.y=Math.PI;
  const colisoes=[], matriz=new THREE.Object3D(), tom=new THREE.Color(), pulsoMundo=new THREE.Vector3(), ancoraProp=new THREE.Vector3();
  const stand=add(raiz,grupo('Pavilhão de concursos'),0,0,0);
  const atores=add(raiz,grupo('Rivais e jurados do concurso'),0,0,0);
  const gPalco=add(stand,grupo('Palco de julgamento'),0,0,-3.51);
  const palcoProps=add(gPalco,grupo('Exposição de categorias'),0,0,0);
  const energia=infraestruturaVisual(stand,{add,bloco,placa},'geradorPavilhao',2.98,.590,-4.41);
  const apoio=add(stand,new THREE.PointLight(0xffdeb0,23,8,1.8),0,2.8,-2.3);
  apoio.name='Luz auxiliar do gerador em temporais';  apoio.visible=false;
  let diaApoio=-1,temporal=false;
  // No fundo do palco, fora do corredor e das bancadas de degustação.
  obst(2.43,3.54,-4.75,-4.10);
  const gruposEventos={}, atoresAtivos=[], bancadasRivais=[], apoiosAmostras=[];
  const tecido = new THREE.MeshStandardMaterial({color:0xffffff,roughness:.78,side:THREE.DoubleSide});
  const luz = new THREE.MeshBasicMaterial({color:0xffdaa0,toneMapped:false});
  const ferroBatido = new THREE.MeshStandardMaterial({color:0x685544,roughness:.56,metalness:.45});
  const madeiraBatida = new THREE.MeshStandardMaterial({color:0xffffff,roughness:.78});
  let chaveEstado='', atual=null, categoria='vinho', proximaLeitura=0, relogio=0, origemEra=0;
  let ultimoEstado;

  function obst(x0,x1,z0,z1){colisoes.push([X-x1,X-x0,Z-z1,Z-z0]);}
  function cx(g,w,h,d,x,y,z,mat='pintura',cor=folha,sombra=false) {
    const m=bloco(g,w,h,d,x,y,z,mat,cor); m.castShadow=sombra;return m;
  }
  function cil(g,rt,rb,h,x,y,z,chave,cor,n=14) {
    const m=cilindro(rt,rb,h,chave,cor,n);m.castShadow=false;return add(g,m,x,y,z);
  }
  function placaLocal(g,w,h,x,y,z,texto,sub='',rot=0){
    const arte=criarPinturaPlaca(w,h,'pavilhao');
    if(!arte)return placa(g,w,h,x,y,z,texto,sub,rot);
    arte.desenhar(texto,sub);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:arte.textura,toneMapped:false}));
    m.name=String(texto??'Placa do pavilhão');m.rotation.y=rot;
    m.userData.rotulo=true;m.userData.ignorarRaio=true;
    return add(g,m,x,y,z);
  }
  function rotulo(g,w,h,x,y,z,texto,sub='',rot=0) {
    const moldura=cx(g,w+.106,h+.089,.062,x,y,z,'madeiraClara',carvalho);moldura.rotation.y=rot;
    return placaLocal(g,w,h,x+.037*Math.sin(rot),y,z+.037*Math.cos(rot),texto,sub,rot);
  }
  function repetidos(g,geometria,material,amostras,nome){
    if(!amostras.length)return null;
    const m=new THREE.InstancedMesh(geometria,material,amostras.length);m.name=nome;
    for(const [i,[x,y,z,sx,sy,sz,rx,ry,rz,cor]] of amostras.entries()){
      matriz.position.set(x,y,z);matriz.scale.set(sx,sy,sz);matriz.rotation.set(rx??0,ry??0,rz??0);
      matriz.updateMatrix();m.setMatrixAt(i,matriz.matrix);
      if(cor!=null)m.setColorAt(i,tom.setHex(cor));
    }
    m.computeBoundingSphere();m.receiveShadow=true;g.add(m);return m;
  }
  const peca1=new THREE.BoxGeometry(1,1,1), esfera1=new THREE.SphereGeometry(1,8,6);
  const vigotas=[], pisos=[], lampadas=[],bocais=[],flamulas=[], guarnicoes=[], pendurais=[];
  const poste=(x,z)=>{
    cx(stand,.254,.164,.257,x,.081,z,'pedraVinicola',0x909483,true);
    cx(stand,.146,3.22,.153,x,1.769,z,'madeira',madeiraEscura,true);
    cx(stand,.216,.071,.218,x,3.229,z,'latao',cobre);
    obst(x-.14,x+.14,z-.14,z+.14);
  };
  const inclinar=(x0,y0,z0,x1,y1,z1,esp=.112)=>{
    const q=new THREE.Vector3(x1-x0,y1-y0,z1-z0), len=q.length();
    const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),q.normalize()));
    vigotas.push([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,esp,len,esp,e.x,e.y,e.z,carvalho]);
  };

  cx(stand,8.08,.118,9.94,0,-.051,0,'pedraVinicola',pedra);
  cx(stand,2.42,.035,10.36,0,.011,.20,'passeioVinicola',0xd5c5a6);
  for(const y of [-1.16,1.16]){
    cx(stand,.044,.010,9.63,y,.030,.035,'pintura',0x957b52);
    for(let i=0;i<25;i++) pisos.push([y+(i%2 ? .12 : .085),.031,-4.60+i*.387,.079,.007,.078,0,Math.PI/4,0,
      i%3===0?0x74696c:i%3===1?0xa46f51:0xbc9d63]);
  }
  for(const x of [-3.92,3.92])for(const z of [-4.78,-1.62,1.63,4.78])poste(x,z);
  for(const z of [-4.78,-1.62,1.63,4.78]){
    cx(stand,7.99,.157,.121,0,3.355,z,'madeira',madeiraEscura,true);
    for(const x of [-3.91,3.91]){
      inclinar(x,2.74,z,x-Math.sign(x)*.72,3.345,z,.081);
      for(const dz of z>4.5?[-1]:z< -4.5?[1]:[-1,1]) inclinar(x,2.74,z,x,3.345,z+dz*.56,.072);
    }
    inclinar(-3.97,3.372,z,0,4.08,z,.095);
    inclinar(0,4.08,z,3.97,3.372,z,.095);
  }
  for(const x of [-3.93,0,3.93]) cx(stand,.109,.113,9.83,x,x===0?4.109:3.392,0,'madeira',madeiraEscura,true);
  for(const x of [-2.00,2.00]){
    const telhado=cx(stand,4.13,.109,10.05,x,3.786,0,'pintura',0x687666,true);
    telhado.rotation.z=-Math.sign(x)*.17;
    telhado.userData.neveSuperficie='telhado';
    for(let i=0;i<12;i++) guarnicoes.push([x,3.844,-4.72+i*.849,4.12,.051,.047,0,0,-Math.sign(x)*.17,
      i%3===0?0x84907c:0x5f6b5a]);
  }
  cx(stand,.195,.135,10.1,0,4.176,0,'pintura',0x4e6053,true);
  repetidos(stand,peca1,madeiraBatida,vigotas,'Escoras e contraventos');
  repetidos(stand,peca1,madeiraBatida,guarnicoes,'Emendas da cobertura');
  repetidos(stand,peca1,madeiraBatida,pisos,'Mosaico vinícola no corredor');
  for(const x of [-1.22,1.22])cx(stand,.047,.311,.060,x,3.280,4.811,'inoxEscuro',0x5e5147);
  rotulo(stand,3.27,.455,0,3.045,4.835,'PAVILHÃO DE CONCURSOS','ENCONTRO DE PRODUTORES');
  for (const x of [-1.89,1.89]) {
    cx(stand,.751,.082,.095,x,2.88,4.876,'latao',cobre).rotation.z=Math.sign(x)*.24;
    add(stand,esfera(.068,'latao',cobre,8),x,2.859,4.893).castShadow=false;
  }
  for(const z of [-2.50,.65,3.90]){
    const pontos=Array.from({length:15},(_,i)=>{
      const f=i/14;return new THREE.Vector3(-3.90+f*7.80,3.22-.34*Math.sin(Math.PI*f),z);
    });
    for(const x of [-3.90,3.90]){
      pendurais.push([x,3.29,z,.022,.145,.026,0,0,0],[x,3.365,z,.070,.026,.064,0,0,0]);
    }
    const cabo=new THREE.CatmullRomCurve3(pontos);
    stand.add(new THREE.Mesh(new THREE.TubeGeometry(cabo,14,.010,4,false),ferroBatido));
    for(let i=1;i<13;i++){
      const f=i/13,p=cabo.getPoint(f),cor=[0xb07a58,0xb592a3,0x84a084,0xe3c891][i%4];
      const giro=(f-.5)*.37, topo=.1225;
      flamulas.push([p.x+Math.sin(giro)*topo,p.y-Math.cos(giro)*topo,z,.212,.245,1,0,0,giro,cor]);
      if(i%3===0) {
        bocais.push([p.x,p.y-.022,z,.046,.046,.046,0,0,0]);
        lampadas.push([p.x,p.y-.056,z,.032,.047,.032,0,0,0]);
      }
    }
  }
  const flGeo=new THREE.BufferGeometry();
  flGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.5,.5,0,.5,.5,0,0,-.5,0],3));
  flGeo.computeVertexNormals();
  repetidos(stand,flGeo,tecido,flamulas,'Bandeirinhas da feira');
  repetidos(stand,new THREE.CylinderGeometry(.5,.42,1,7),ferroBatido,bocais,'Soquetes das luzes');
  repetidos(stand,esfera1,luz,lampadas,'Luz âmbar da feira');
  repetidos(stand,peca1,ferroBatido,pendurais,'Fixações dos cabos às vigas');

  function banco(x,z){
    const g=add(stand,grupo('Banco ripado para visitantes'),x,0,z);
    for(const a of [-1,1]){
      cx(g,.074,.405,.340,a*.575,.210,0,'inoxEscuro',madeiraEscura);
      cx(g,.089,.022,.365,a*.575,.019,0,'inoxEscuro',0x645447);
      cx(g,.043,.390,.049,a*.568,.599,.160,'inoxEscuro',madeiraEscura);
    }
    cx(g,1.284,.070,.275,0,.387,0,'madeira',0x594333);
    for(const q of [-.135,-.045,.045,.135])cx(g,1.43,.046,.080,0,.450,q,'madeiraClara',carvalho,true);
    for(const y of [.628,.757])cx(g,1.43,.104,.047,0,y,.173,'madeiraClara',y>.7?0xa97755:carvalho,true);
    for(const a of [-1,1])for(const y of [.628,.757])
      cil(g,.011,.011,.010,a*.566,y,.202,'latao',cobre,8).rotation.x=Math.PI/2;
    obst(x-.725,x+.725,z-.190,z+.218);
  }
  for(const x of [-2.65,2.65])banco(x,2.83);

  function prato(g,x,y,z,r=.147){
    const prato=add(g,torno([[0,0],[r*.59,0],[r*.67,.006],[r*.86,.017],[r,.026],
      [r,.032],[r*.87,.031],[r*.72,.018],[r*.59,.013],[0,.013]],'ceramica',0xeaddbf,24),x,y,z);
    prato.name='Prato de cerâmica esmaltada';
    anelTecnico(g,r*.835,.0015,x,y+.028,z,'ceramica',0xa79c7c);
    return prato;
  }
  for(const [x,z] of estacoes){
    const banca=add(stand,grupo('Bancada de concorrente'),x,0,z);
    bancadasRivais.push(banca);
    cx(banca,1.46,.073,.706,0,.879,0,'madeiraClara',carvalho,true);
    for(const v of [-.629,.629])for(const w of [-.288,.288]){
      cx(banca,.066,.84,.067,v,.427,w,'madeira',madeiraEscura,true);
      cx(banca,.091,.045,.092,v,.039,w,'inoxEscuro',0x625247);
    }
    cx(banca,1.233,.060,.608,0,.165,0,'madeira',carvalho);
    for(const w of [-.292,.292])cx(banca,1.29,.085,.041,0,.795,w,'madeira',0x664b38);
    for(const v of [-.633,.633])cx(banca,.044,.085,.587,v,.795,0,'madeira',0x664b38);
    cx(banca,1.066,.019,.488,0,.920,0,'tecido',x<0?0x826477:folha);
    for(const v of [-.475,.475])cx(banca,.012,.004,.472,v,.931,0,'tecido',0xceb393);
    cx(banca,.905,.219,.027,0,.698,.315,'pintura',x<0?0x725269:0x4c685b);
    prato(banca,.252,.930,-.083,.151);
    const portaCopos=cil(banca,.143,.139,.035,-.249,apoioDegustacao-.0175,.023,'madeiraClara',0xaa845f,18);
    portaCopos.name='Descanso da amostra de degustação';
    apoiosAmostras.push(add(banca,grupo('Ponto de apoio da amostra'),portaCopos.position.x,apoioDegustacao,portaCopos.position.z));
    anelTecnico(banca,.107,.0018,-.249,apoioDegustacao,.023,'madeira',0x694c36);
    cx(banca,.163,.008,.161,.456,.925,-.093,'tecido',0xdfc9a1).rotation.y=.115;
    obst(x-.737,x+.737,z-.372,z+.372);
  }

  cx(gPalco,7.29,.238,2.78,0,.119,0,'madeiraClara',carvalho,true);
  cx(gPalco,7.28,.062,.23,0,.175,1.397,'latao',cobre);
  cx(gPalco,7.22,.113,.18,0,.060,1.518,'madeira',madeiraEscura);
  obst(-3.69,3.69,-4.925,-2.02);
  for(const x of [-3.26,3.26]){
    cx(gPalco,.49,.77,.621,x,.629,.666,'pintura',0x745364);
    cx(gPalco,.51,.058,.647,x,1.033,.665,'latao',cobre);
    const vaso=add(gPalco,grupo('Arranjo vivo em vaso de terracota'),x,1.062,.669);
    vaso.add(recipienteAberto(.121,.149,.156,.016,'ceramica',0xab785c,20));
    anelTecnico(vaso,.143,.008,0,.148,0,'ceramica',0xbb855d);
    cil(vaso,.129,.119,.024,0,.115,0,'terra',0x45392e,16);
    const hastes=[];
    for(let i=0;i<6;i++){
      const f=i*2.399,dirX=Math.sin(f),dirZ=Math.cos(f);
      const ini=new THREE.Vector3(dirX*.018,.120,dirZ*.019);
      const fim=new THREE.Vector3(dirX*(i===5?.079:.116),.252+(i%3)*.033,dirZ*(i===5?.075:.108));
      const d=fim.clone().sub(ini);
      const r=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));
      const m=ini.clone().addScaledVector(d,.5);
      hastes.push([m.x,m.y,m.z,.012,d.length(),.012,r.x,r.y,r.z,0x6c774a]);
      const pet=add(vaso,esfera(.056,'folha',i%2?0x889668:0x536d49,8),fim.x,fim.y+.027,fim.z);
      pet.scale.set(.68,1.38,.66);pet.rotation.set(dirZ*.40,f,-dirX*.43);pet.castShadow=false;
    }
    repetidos(vaso,peca1,madeiraBatida,hastes,'Hastes presas ao substrato');
  }
  cx(gPalco,7.04,1.88,.106,0,1.342,-1.29,'rebocoVinicola',0xb8b7a1,true);
  cx(gPalco,7.07,.297,.179,0,.432,-1.211,'pintura',folha);
  for(const x of [-3.41,-2.15,2.15,3.41])cx(gPalco,.076,2.43,.086,x,1.498,-1.157,'madeiraClara',carvalho);
  const cortinaBases=[];
  for(const x of [-3.1,-2.87,-2.64,2.64,2.87,3.1])
    cortinaBases.push([x,1.740,-1.097,.24,2.26,.153,0,0,0,Math.abs(x)>2.90?0x695165:0x83596d]);
  repetidos(gPalco,peca1,madeiraBatida,cortinaBases,'Cortinas do palco');
  // Pódio lateral fica visível sem tirar a atenção da entrada do palco.
  for(const [i,h] of [.43,.62,.35].entries()){
    const x=-1.96+i*.725;
    cx(gPalco,.662,h,.695,x,.238+h/2,.65,'madeiraClara',0x946a4d,true);
    cx(gPalco,.694,.042,.728,x,.259,.65,'madeira',0x503b33);
    cx(gPalco,.674,.062,.707,x,.239+h,.649,'latao',[0xaab0aa,0xc99957,0xb78061][i]);
    for(const a of [-1,1])cx(gPalco,.022,h-.094,.020,x+a*.286,.270+(h-.094)/2,.996,'latao',0xc09468);
    rotulo(gPalco,.230,.172,x,.354,1.002,['2','1','3'][i]);
  }
  const trofeu=add(gPalco,grupo('Taça da Vinícola'),-1.235,.890,.63);
  const fundoLuz=add(gPalco,grupo('Iluminação quente da Taça da Vinícola'),-1.235,2.86,1.39);
  cx(fundoLuz,.209,.050,.155,0,.029,0,'inoxEscuro',0x38312d);
  cx(fundoLuz,.041,.412,.039,0,.260,0,'inoxEscuro',0x554337);
  cx(fundoLuz,.050,.046,.547,0,.475,.249,'inoxEscuro',0x554337);
  cx(fundoLuz,.096,.030,.102,0,.440,.498,'inoxEscuro',0x6e5847);
  const spot=new THREE.SpotLight(0xffcb81,11,3.70,.295,.65,2);
  spot.name='Foco fixo sem sombras da Taça da Vinícola';
  spot.castShadow=false;
  add(fundoLuz,spot,0,0,0);
  const foco=add(gPalco,new THREE.Object3D(),-1.235,1.05,.61);
  spot.target=foco;
  const vetorLuz=new THREE.Vector3(0,-1.81,-.78).normalize();
  const caneca=cil(fundoLuz,.089,.067,.133,0,-.030,-.013,'inoxEscuro',0x49403b,16);
  caneca.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),vetorLuz);
  const lente=add(fundoLuz,new THREE.Mesh(new THREE.CircleGeometry(.064,16),luz),0,-.092,-.039);
  lente.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),vetorLuz);
  cx(trofeu,.258,.055,.214,0,.027,0,'madeira',0x402c2e,true);
  cx(trofeu,.210,.044,.176,0,.071,0,'madeiraClara',0x654233,true);
  rotulo(trofeu,.156,.036,0,.056,.110,'TAÇA DA VINÍCOLA');
  const ouro=new THREE.MeshStandardMaterial({color:0xe6ad57,metalness:.47,roughness:.24,emissive:0x704019,emissiveIntensity:.15});
  const ouroClaro=new THREE.MeshStandardMaterial({color:0xf6d787,metalness:.50,roughness:.24});
  const perfilTaça=[[0,0],[.103,0],[.103,.010],[.086,.023],[.054,.029],[.034,.039],[.027,.061],
    [.033,.079],[.047,.084],[.054,.095],[.068,.106],[.087,.122],[.106,.153],[.116,.191],
    [.129,.237],[.136,.276],[.133,.282],[.125,.282],[.123,.273],[.114,.233],[.103,.188],
    [.091,.150],[.074,.123],[.052,.108],[.029,.105],[0,.105]];
  const taça=new THREE.Mesh(new THREE.LatheGeometry(perfilTaça.map(([r,y])=>new THREE.Vector2(r,y)),40),ouro);
  add(trofeu,taça,0,.092,0);
  const borda=new THREE.Mesh(new THREE.TorusGeometry(.132,.004,10,52),ouroClaro);
  add(trofeu,borda,0,.371,0).rotation.x=Math.PI/2;
  const anel=new THREE.Mesh(new THREE.TorusGeometry(.044,.0044,8,30),ouroClaro);
  add(trofeu,anel,0,.172,0).rotation.x=Math.PI/2;
  for(const k of [-1,1]){
    const pts=[[.128,.257],[.166,.270],[.193,.252],[.196,.221],[.177,.192],[.150,.179],[.113,.176]];
    const tubo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([a,b])=>new THREE.Vector3(k*a,b+.092,0))),32,.0084,9,false);
    trofeu.add(new THREE.Mesh(tubo,ouroClaro));
  }
  cx(gPalco,2.005,.078,.678,1.66,1.034,-.445,'madeiraClara',carvalho,true);
  for(const x of [.752,2.56])cx(gPalco,.077,.794,.594,x,.637,-.445,'madeira',madeiraEscura);
  cx(gPalco,1.889,.276,.04,1.67,.841,-.094,'tecido',0x78596f);
  rotulo(gPalco,.976,.211,1.66,.837,-.052,'JÚRI');
  for(const x of [1.22,1.68,2.16]){
    cx(gPalco,.222,.018,.322,x,1.083,-.37,'papel',linho).rotation.y=(x-1.66)*.54;
    cx(gPalco,.022,.027,.162,x+.088,1.104,-.33,'madeiraClara',carvalho).rotation.y=.31;
  }
  const balanca=add(gPalco,grupo('Balança e massas de referência do júri'),2.445,1.073,-.575);
  cx(balanca,.241,.048,.218,0,.024,0,'inoxEscuro',0x4f524c);
  cx(balanca,.156,.014,.142,0,.055,-.021,'inox',0xc4cbc7);
  const visor=cx(balanca,.104,.017,.031,0,.047,.102,'pintura',0x202928);visor.rotation.x=-.16;
  for(const x of [-.082,.082])cx(balanca,.025,.006,.025,x,.044,.089,'pintura',0x8e947b);
  const massa=(x,y,z,r,h)=>{
    cil(balanca,r,r,h,x,y+h*.5,z,'latao',0xb79a69,12);
    cil(balanca,r*.55,r*.64,.013,x,y+h+.006,z,'latao',0xd0b182,10);
  };
  massa(0,.062,-.021,.034,.044);
  massa(.144,0,-.028,.021,.030);
  massa(.148,0,.051,.015,.021);
  const totemX=1.08, totemZ=-.940;
  const totem=add(stand,grupo('Inscrição e acompanhamento'),totemX,0,totemZ);
  cx(totem,.075,1.038,.075,0,.56,0,'inoxEscuro',madeiraEscura);
  cx(totem,.460,.088,.348,0,.043,0,'inoxEscuro',madeiraEscura);
  const moldura=cx(totem,.780,.482,.102,0,1.171,0,'madeiraClara',carvalho,true);
  moldura.rotation.x=-.19;
  const alvo=cx(totem,.678,.373,.092,0,1.174,.085,'pintura',folha);
  alvo.name='Botão do pavilhão — abrir concursos';
  alvo.rotation.x=-.19;
  alvo.userData.acao='abrirConcurso';
  const inscricao=placaLocal(totem,.592,.290,0,1.175,.141,'CONCURSOS','INSCRIÇÕES E RODADAS');
  inscricao.rotation.x=-.19;
  obst(totemX-.265,totemX+.265,totemZ-.194,totemZ+.199);
  const posto={obj:alvo,acao:'abrirConcurso',posicao:[X-totemX,0,Z-totemZ]};

  function montarComida(id,pequena=false){
    const g=grupo(id==='vinho'?'Taça de prova':id==='iogurte'?'Amostra de iogurte':id==='conservas'?'Porção de conserva':'Cesto de colheita');
    if(id==='vinho'){
      const forma=formasCopo('bordalesa');
      const vidro=vidroEmbalagem(0xeffdf8,.40,.14);
      const borda=vidroEmbalagem(0xfffae9,.72,.12);
      const vinho=new THREE.MeshStandardMaterial({color:0x773044,roughness:.22});
      const copo=new THREE.Group();
      copo.scale.setScalar(.41);
      copo.add(new THREE.Mesh(forma.vidro,vidro),new THREE.Mesh(forma.liquido,vinho));
      const boca=new THREE.Mesh(new THREE.TorusGeometry(forma.borda.r,.0018,6,40),borda);
      add(copo,boca,0,forma.borda.y,0).rotation.x=Math.PI/2;
      g.add(copo);
    }else if(id==='iogurte'){
      g.add(recipienteAberto(.043,.063,.100,.008,'ceramica',0xeee2c8,16));
      cil(g,.049,.042,.020,0,.064,0,'pintura',0xe1dbbd,16);
      const swirl=esfera(.039,'pintura',0xeee4cf,9);swirl.scale.set(1,.105,.8);add(g,swirl,0,.075,0);
      const haste=cx(g,.017,.174,.014,.050,.097,-.019,'inox',0xb4bab3);haste.rotation.z=-.37;
    }else if(id==='conservas'){
      g.add(torno([[0,0],[.056,0],[.073,.013],[.083,.030],[.075,.034],[.058,.017],[0,.013]],'ceramica',0xc7dbc0,12));
      for(const [i,x] of [-.029,0,.032].entries()){
        const rodela=cil(g,.025,.022,.012,x,.035+i*.004,.008-Math.abs(x)*.15,'pintura',i%2?0x9fac64:0x62854d,9);
        rodela.rotation.z=(i-1)*.25;
      }
    }else{
      cx(g,.244,.019,.160,0,.0095,0,'madeiraClara',0xbf9365);
      for(const x of [-.119,.119])cx(g,.024,.102,.166,x,.065,0,'madeira',carvalho);
      for(const z of [-.077,.077]){
        for(const y of [.040,.075,.109])cx(g,.244,.029,.018,0,y,z,'madeiraClara',y>.08?0x9b7046:carvalho);
      }
      linhaTecnica(g,[[-.102,.064,0],[-.074,.150,0],[0,.193,0],[.074,.150,0],[.102,.064,0]],.011,'madeira',carvalho);
      for(const [i,x] of [-.069,-.025,.023,.072].entries()){
        const f=definir(g,esfera(.050,'pintura',[0x865574,0xce774c,0xb1b26a,0xd59957][i],9),x,.121,i%2 ? .029 : -.018);
        f.scale.set(1,.81,.9);
      }
    }
    if(pequena)g.scale.setScalar(.89);
    g.traverse(o=>{o.castShadow=false;o.userData.ignorarRaio=true;});
    return g;
  }

  function instrumento(id){
    const g=grupo(id==='vinho'?'Refratômetro de bancada':id==='colheita'?'Prancheta de amostras':'Medidor de acidez cenográfico');
    if(id==='colheita'){
      cx(g,.146,.021,.205,0,.014,0,'madeiraClara',carvalho);
      cx(g,.123,.008,.161,0,.026,0,'papel',linho);
      cx(g,.074,.021,.032,0,.035,-.076,'inox',cobre);
      for(let i=0;i<4;i++)cx(g,.076,.002,.006,0,.031,-.041+i*.029,'pintura',0x8c8f72);
    }else{
      cx(g,.151,.049,.100,0,.029,0,'inoxEscuro',0x435a50);
      cx(g,.115,.014,.063,-.011,.058,-.001,'vidroFosco',0x92c9af);
      cx(g,.031,.012,.015,.035,.068,.029,'pintura',cobre);
      if(id==='vinho') cil(g,.025,.026,.052,-.061,.032,-.042,'inox',0xb3b2a2,12).rotation.x=Math.PI/2;
      else cx(g,.021,.023,.120,.063,.030,-.088,'inox',0xb7c0af).rotation.y=.15;
    }
    g.traverse(o=>{o.castShadow=false;o.userData.ignorarRaio=true;});
    return g;
  }
  const placaStatus=add(gPalco,grupo('Placar visível do concurso'),0,0,0);
  cx(placaStatus,4.378,.092,.130,0,2.649,-1.177,'madeira',carvalho);
  for(const x of [-1.42,1.42])cx(placaStatus,.055,.391,.075,x,2.514,-1.103,'inoxEscuro',0x64503d);
  cx(placaStatus,3.66,.510,.132,0,2.470,-1.027,'madeira',madeiraEscura,true);
  let desenharStatus=null;
  const larguraStatus=3.544, alturaStatus=.438;
  const arteStatus=criarPinturaPlaca(larguraStatus,alturaStatus,'evento');
  if(arteStatus){
    const mat=new THREE.MeshBasicMaterial({map:arteStatus.textura,toneMapped:false});
    const face=add(placaStatus,new THREE.Mesh(new THREE.PlaneGeometry(larguraStatus,alturaStatus),mat),0,2.470,-.951);
    face.name='Placar tipográfico do concurso';face.userData.rotulo=true;face.userData.ignorarRaio=true;
    desenharStatus=(id,linha)=>arteStatus.desenhar(CONCURSOS[id]?.nome.toUpperCase()??'PAVILHÃO DE CONCURSOS',linha);
  }
  // Shelves stay fixed; their category fittings sit forward from the rear wall and curtains.
  for(const x of [-2.36,2.36]){
    const nicho=add(gPalco,grupo('Nicho fixo de exposição do concurso'),x,0,-.997);
    cx(nicho,.632,.046,.342,0,apoioExpositor-.023,.019,'madeiraClara',0x977052);
    cx(nicho,.597,.025,.022,0,apoioExpositor+.010,.190,'latao',cobre);
    for(const k of [-1,1]){
      cx(nicho,.049,.173,.048,k*.218,1.478,-.219,'madeira',madeiraEscura);
      cx(nicho,.044,.034,.300,k*.218,1.539,-.107,'latao',cobre);
    }
    const suporte=cil(nicho,.139,.139,.092,0,1.879,-.209,'madeira',madeiraEscura,20);
    suporte.rotation.x=Math.PI/2;
  }
  for(const [id,d] of Object.entries(evento)){
    const g=add(palcoProps,grupo('Montagem · '+d.nome),0,0,0);const elementos=[g];gruposEventos[id]=elementos;
    for(const x of [-2.36,2.36]){
      const medalhao=cil(g,.133,.133,.025,x,1.879,-1.158,'pintura',d.tecido,20);
      medalhao.rotation.x=Math.PI/2;
      const mold=cil(g,.112,.112,.019,x,1.879,-1.140,'pintura',d.acento,18);
      mold.rotation.x=Math.PI/2;
      const retrato=add(g,montarComida(id),x,apoioExpositor,-.970);
      retrato.name='Amostra sobre o nicho · '+d.prod;
      retrato.rotation.y=x<0?-.10:.10;
      retrato.scale.setScalar(1.06);
    }
    for(const apoio of apoiosAmostras){
      // O descanso e a amostra têm a mesma origem mesmo se a bancada for movida.
      const g2=add(apoio,montarComida(id),0,0,0);
      g2.name='Amostra sobre o descanso · '+d.prod;
      g2.scale.setScalar(1.04);
      elementos.push(g2);
    }
    for(const objeto of elementos)objeto.visible=false;
  }
  const jurado=pessoa3D({nome:'Júri do pavilhão',semente:1018461},'farmacia');
  atores.add(jurado.raiz);
  jurado.raiz.position.set(1.67,.236,-4.622);
  jurado.raiz.rotation.y=Math.PI;

  function descartarAtor(a){
    for(const obj of [a.prop,a.medidor]){
      obj.traverse(o=>o.geometry?.dispose());obj.removeFromParent();
    }
    a.npc.dispose();
    if(a.placaNivel){
      a.placaNivel.geometry?.dispose();a.placaNivel.material?.map?.dispose();a.placaNivel.material?.dispose();
      a.placaNivel.removeFromParent();
    }
  }
  function recriarRivais(rivais,id){
    for(const a of atoresAtivos)descartarAtor(a);
    atoresAtivos.length=0;
    for(const [i,p] of rivais.slice(0,estacoes.length).entries()){
      const [x,z]=estacoes[i],nome=textoSeguro(p.nome,'Produtor local');
      const seed=semente(p.id??nome), v=disposicao(p.nivel);
      const npc=pessoa3D({nome,semente:seed},'concurso');
      const prop=montarComida(id,true), medidor=instrumento(id);
      npc.raiz.add(prop,medidor);prop.visible=false;medidor.visible=false;
      npc.raiz.name=nome;npc.raiz.position.set(x,0,z+1.0);
      npc.raiz.userData.rivalConcurso=p.id??nome;
      npc.raiz.userData.nivel=p.nivel;
      npc.raiz.userData.acaoConcurso='recepcao';
      atores.add(npc.raiz);
      // Attach the nameplate to the outer part of its table, not to the wandering actor.
      const placaNivel=placaLocal(bancadasRivais[i],.430,.120,Math.sign(x)*.226,.730,.332,nome,typeof p.nivel==='number'?'Nível '+p.nivel:p.nivel??'Concorrente');
      if(placaNivel)placaNivel.name='Plaqueta · '+nome;
      atoresAtivos.push({npc,prop,medidor,x,z,v,i,seed,nome,placaNivel});
    }
  }
  function lerEstado() {
    atual=s.concursos?.ativo ? rodadaConcurso(s) : null;
    ultimoEstado=s.concursos?.ultimo??null;
    categoria=Object.hasOwn(evento,atual?.id) ? atual.id :
      Object.hasOwn(evento,ultimoEstado?.id) ? ultimoEstado.id : 'vinho';
    const lista=atual?.rivais?.length?atual.rivais:RIVAIS_CONCURSO[categoria]??[];
    const elenco=lista.map(p=>p.id+':'+p.nivel).join('|');
    const assinatura=categoria+':'+elenco;
    if(assinatura!==chaveEstado){
      chaveEstado=assinatura;recriarRivais(lista,categoria);
      for(const [id,elementos] of Object.entries(gruposEventos))for(const objeto of elementos)objeto.visible=id===categoria;
    }
    const resultadoAgora=!atual&&ultimoEstado?.estado==='concluido'&&(ultimoEstado.dia==null||ultimoEstado.dia===s.dia);
    const rodada=atual?Math.min(atual.total??1,(Number(atual.indice)||0)+1):0;
    const etapa=atual?'Rodada '+rodada+' de '+(atual.total??1)+' · '+textoSeguro(atual.titulo,'Prova') :
      resultadoAgora?(ultimoEstado.posicao?'Você terminou em '+ultimoEstado.posicao+'º lugar':'Resultado disponível no painel'):
      'Recepção aberta · escolha uma competição';
    const chaveTexto=categoria+'|'+etapa;
    if(placaStatus.userData.chave!==chaveTexto){
      placaStatus.userData.chave=chaveTexto;placaStatus.userData.etapa=etapa;
      desenharStatus?.(categoria,etapa);
      origemEra=relogio;
    }
  }

  function animarRival(a,anim,dt) {
    const n=a.npc.raiz, pos=n.position, ativo=!!atual;
    const passo=ativo?(relogio-origemEra)*(1+(a.v-2)*.045)+a.i*.85:(relogio)*(1+(a.v-2)*.057)+a.i*1.84;
    const ciclo=(passo % (ativo?10.1:11.9)+(ativo?10.1:11.9))%(ativo?10.1:11.9);
    const inicial=sm(ciclo,.11,2.2), recuo=sm(ciclo,8.0,9.95);
    const chega=ativo?inicial*(1-recuo):sm(ciclo,2.12,4.12)*(1-sm(ciclo,7.46,10.14));
    const metaZ=a.z+1.001-.36*chega, metaX=a.x-Math.sign(a.x)*.14*chega*Math.sin(ciclo*.88);
    const antesX=pos.x,antesZ=pos.z, suave=1-Math.exp(-9.0*dt);
    pos.x+=(metaX-pos.x)*suave;pos.z+=(metaZ-pos.z)*suave;
    const vel=dt?Math.hypot(pos.x-antesX,pos.z-antesZ)/dt:0;
    const rod=Number(atual?.indice)||0;
    const eventosDoTipo=evento[categoria];
    const emBanca=chega>.75, demonstrando=ativo&&ciclo>3.15&&ciclo<7.85;
    let gesto,gole,estado='recepcao';
    const idRival=n.userData.rivalConcurso;
    const escolha=atual?.rivais?.find(rival=>rival.id===idRival)?.escolha;
    if(ativo&&emBanca){
      const deslocamento=escolha?semente(escolha)%3:0;
      const j=(a.i+rod+deslocamento+Math.floor(ciclo/2.15))%eventosDoTipo.gestos.length;
      if(atual.tipo==='medir'){
        gesto=['examinar','conferir','ajustarPainel','assentir'][j];
        estado='medindo';
      } else if(atual.tipo==='preparar'){
        gesto=categoria==='colheita'?['erguerCaixa','conferir','mostrar','assentir'][j]:['lerRotulo','conferir','pegar','examinar'][j];
        estado='preparando';
      } else {
        gesto=eventosDoTipo.gestos[j];
        estado=demonstrando?'apresentando':'avaliando';
      }
      if(gesto==='gole'){
        const f=(ciclo+a.i*.19)%2;
        gole=sm(f,.21,.65)*(1-sm(f,1.18,1.63));
      }
    } else if(!ativo){
      const classificacao=ultimoEstado?.dia===s.dia&&ultimoEstado.estado==='concluido'
        ? ultimoEstado.placar?.find(p=>p.id===idRival)?.posicao : null;
      gesto=ciclo<1.55?(a.i%2===0?'acenar':'assentir'):emBanca?(a.i%2?'comparar':'conferir'):ciclo>9.5?'olharAoRedor':undefined;
      estado=emBanca?'organizando':'recepcao';
      if(classificacao&&ciclo>4.0&&ciclo<6.3){
        gesto=classificacao===1?'acenar':a.i%2?'assentir':'agradecer';estado='celebrando';
      }
    }
    if(vel>.09&&chega<.77) estado='deslocando';
    const apresentando=detectarApresentacao(demonstrando,gesto,gole);
    let rot=apresentando?-Math.sign(a.x)*1.39:(emBanca?-Math.sign(a.x)*.39:-Math.sign(a.x)*1.11);
    if(vel>.14&&!emBanca)rot=Math.atan2(antesX-pos.x,antesZ-pos.z);
    n.rotation.y+=Math.atan2(Math.sin(rot-n.rotation.y),Math.cos(rot-n.rotation.y))*(1-Math.exp(-10*dt));
    const pulso=a.npc.animar(anim,vel,false,{gesto,gole,acaoProgresso:ciclo/2.15%1,
      maneira:(a.seed%1021)/1021,cadencia:.91+a.v*.043,versao:a.i%2,
      emocao:gesto==='acenar'||apresentando?'feliz':undefined});
    n.userData.acaoConcurso=estado;
    n.userData.categoriaConcurso=categoria;
    n.userData.gestoConcurso=gesto??null;
    n.userData.escolhaConcurso=escolha??null;
    const comAmostra=(ativo&&emBanca)||(emBanca&&ciclo>4.3&&ciclo<6.77);
    const medindo=ativo&&atual.tipo==='medir';
    const objeto=medindo?a.medidor:a.prop;
    const seguro=comAmostra&&!!pulso;
    a.prop.visible=seguro&&!medindo;
    a.medidor.visible=seguro&&medindo;
    if(seguro){
      // Sample base is offset from the palm in the prop's own frame. Its actual
      // stem (or basket handle) stays inside the grip through wrist movement.
      const altura=medindo?.022:({vinho:.046,iogurte:.046,conservas:.017,colheita:.163}[categoria]??.036);
      objeto.rotation.set((gole??0)*(categoria==='vinho' ? .62 : .34),0,categoria==='colheita'?-.13:0);
      pulso.localToWorld(pulsoMundo.set(0,-.066,-.078));
      objeto.position.copy(n.worldToLocal(pulsoMundo)).sub(ancoraProp.set(0,altura,0).applyEuler(objeto.rotation));
    }
  }
  function detectarApresentacao(d,g,gole){return d&&(g==='mostrar'||g==='erguerCaixa'||(gole??0)>.35);}
  function tick(anim){
    const camera=anim.camera?.position;
    const perto=!camera||(camera.x-X)**2+(camera.z-Z)**2<33**2;
    raiz.visible=perto;
    if(!perto || !camera)return;
    const pertoAtores=(camera.x-X)**2+(camera.z-Z)**2<22**2;
    atores.visible=pertoAtores;
    if(!pertoAtores)return;
    const dt=trunc(Number(anim.dt)||0,0,.09); if(!dt)return; relogio+=dt;
    if(relogio>=proximaLeitura){proximaLeitura=relogio+.32;lerEstado();}
    const pacote={...anim,t:relogio,dt,raioDetalheNPC:Math.min(anim.raioDetalheNPC??7.4,8.1)};
    for (const a of atoresAtivos) animarRival(a,pacote,dt);
    const ciclo=relogio%5.35;
    jurado.animar(pacote,0,false,{gesto:atual?(ciclo<1.4?'conferir':ciclo<3?'examinar':'assentir'):'olharAoRedor',
      acaoProgresso:!atual?relogio/3.2%1:ciclo<1.4?ciclo/1.4:ciclo<3?(ciclo-1.4)/1.6:(ciclo-3)/2.35,maneira:.52,olhar:.06});
  }
  function sincronizar(){
    const instalado=!!s.infraestrutura?.geradorPavilhao;
    energia.sincronizar(instalado);
    if(instalado&&diaApoio!==s.dia){diaApoio=s.dia;temporal=climaDoDia(s.dia,s.nome).condicao==='temporal';}
    apoio.visible=instalado&&temporal;
    lerEstado();
  }
  function dispose(){
    atoresAtivos.forEach(descartarAtor);atoresAtivos.length=0;jurado.dispose();
    const geo=new Set(),mats=new Set();
    raiz.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)geo.add(o.geometry);
      if(o.material&&!o.userData.matKey)mats.add(o.material);
    });
    geo.forEach(g=>g.dispose());mats.forEach(m=>{m.map?.dispose();m.dispose();});
    raiz.removeFromParent();
  }
  sincronizar();
  return {raiz,colisoes,posto,sincronizar,tick,dispose};
}
