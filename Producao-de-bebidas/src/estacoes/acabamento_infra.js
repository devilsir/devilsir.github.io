import * as THREE from '../../vendor/three.module.js';
import { grupo, torno, cilindro } from '../render/kit.js';
import { malha } from '../render/temas.js';
import { criarPurificadorFarmacia } from './purificador_farmacia.js';

const corta=(v,a,b)=>Math.max(a,Math.min(b,v));

/** Closed, beveled cross-section with an actually open cavity, not an opaque cylinder top. */
export function recipienteAberto(rBase,rBoca,altura,parede,chave,cor,seg=22) {
  const b=corta(parede,.003,Math.min(rBase,rBoca)*.37);
  return torno([
    [0,0],[rBase-b*.68,0],[rBase,b*.48],
    [rBoca-b*.40,altura-b*1.53],[rBoca,altura-b*.52],
    [rBoca-b*.21,altura],[rBoca-b*.84,altura],[rBoca-b*1.10,altura-b*.67],
    [rBase-b*1.03,b*1.45],[rBase-b*1.66,b*1.14],[0,b*1.14],
  ],chave,cor,seg);
}
export function anelTecnico(p,r,t,x,y,z,chave,cor,ax='y'){
  const m=malha(new THREE.TorusGeometry(r,t,6,20),chave,cor);
  if(ax==='y')m.rotation.x=Math.PI/2;
  if(ax==='x')m.rotation.y=Math.PI/2;
  m.position.set(x,y,z);m.castShadow=false;p.add(m);return m;
}
export function linhaTecnica(p,pontos,raio,chave,cor){
  const caminho=new THREE.CatmullRomCurve3(pontos.map(a=>new THREE.Vector3(...a)),false,'centripetal');
  const tubo=malha(new THREE.TubeGeometry(caminho,Math.min(24,pontos.length*4),raio,6,false),chave,cor);
  tubo.castShadow=false;tubo.name='Linha técnica fixada';p.add(tubo);return tubo;
}
export function infraestruturaVisual(pai,{add,bloco,placa},id,x,y,z,rot=0){
  if(id==='purificadorFarmacia'){
    const modelo=criarPurificadorFarmacia(pai);
    modelo.raiz.position.set(x,y,z);
    modelo.raiz.rotation.y=rot;
    return modelo;
  }
  const tipos={
    ventilacaoOficina:['Exaustão da oficina','EXAUSTÃO','VENTILAÇÃO DA OFICINA',1.13,.78,.32,0x668475],
    geradorPavilhao:['Gerador de apoio do pavilhão','ENERGIA','APOIO DO PAVILHÃO',.98,.69,.57,0x946841],
  };
  const [nome,headline,sub,w,h,d,pintura]=tipos[id];
  const g=add(pai,grupo(nome),x,y,z);g.rotation.y=rot;
  const item=add(g,grupo(nome+' instalado'),0,0,0);
  const escuro=0x34473e, metal=0x81978b, painel=0x293c37, ouro=0xcfaf70;
  const b=(p,w,h,d,x,y,z,mat,cor)=>{
    const m=bloco(p,w,h,d,x,y,z,mat,cor);m.castShadow=false;return m;
  };
  // Mounting points are present even when the utility is not bought.
  const baseY=id==='geradorPavilhao'?-.33:0;
  b(g,w*1.08,.055,d*.45,0,baseY,-d*.36,'inoxEscuro',escuro);
  for(const a of [-1,1])b(g,.056,h*.82,.071,a*w*.40,0,-d*.51,'inoxEscuro',metal);
  linhaTecnica(g,[[w*.39,-h*.2,-d*.37],[w*.53,-h*.35,-d*.45],[w*.57,-h*.55,-d*.55]],.016,'inoxEscuro',escuro);
  b(item,w,h,d,0,0,0,'pintura',pintura);
  b(item,w*.98,.048,d+.015,0,-h*.46,0,'inoxEscuro',escuro);
  b(item,w*.98,.047,d+.019,0,h*.46,0,'inox',metal);
  b(item,w*.91,h*.64,.029,0,-h*.042,d*.505,'painel',painel);
  const posLED=[w*.36,h*.18,d*.558];
  b(item,.045,.084,.026,...posLED,'inoxEscuro',escuro);
  const led=b(item,.022,.045,.022,posLED[0],posLED[1],posLED[2]+.016,'led',0xa3dfa9);
  const persianas=new THREE.InstancedMesh(new THREE.BoxGeometry(w*.74,.023,.025),item.children.find(o=>o.userData?.matKey==='inox')?.material??item.children[0].material,7);
  const molde=new THREE.Object3D();
  for(let i=0;i<7;i++){
    molde.position.set(0,-h*.29+i*h*.056,d*.529);molde.rotation.x=.26;molde.updateMatrix();persianas.setMatrixAt(i,molde.matrix);
  }
  persianas.userData.matKey='inox';persianas.name='Aletas metálicas';item.add(persianas);
  for(const sign of [-1,1]){
    b(item,.041,h*.74,.038,sign*w*.47,0,d*.507,'inox',metal);
    for(const p of [-1,1]){
      const bolt=add(item,cilindro(.018,.018,.024,'latao',ouro,8),sign*w*.466,p*h*.353,d*.535);
      bolt.rotation.x=Math.PI/2;bolt.castShadow=false;
    }
  }
  if(id==='geradorPavilhao'){
    for(const sign of [-1,1]) b(item,.194,.073,d*.93,sign*w*.32,-h*.46,0,'inoxEscuro',escuro);
    b(item,.28,.051,.10,-w*.28,h*.46,-d*.08,'inox',metal);
    linhaTecnica(item,[[w*.4,h*.24,-d*.13],[w*.51,h*.28,-d*.27],[w*.51,h*.40,-d*.35]],.022,'inox',metal);
  }
  const placa3D=placa(item,w*.56,h*.19,-w*.082,h*.258,d*.544,headline,sub);
  if(placa3D) placa3D.userData.ignorarRaio=true;
  item.traverse(o=>{o.userData.ignorarRaio=true;});
  return { item, sincronizar(on){item.visible=!!on;item.userData.instalado=!!on;led.visible=!!on;} };
}