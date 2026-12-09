import * as THREE from '../../../vendor/three.module.js';
import { aoAtualizar,caixa,cilindro,grupo,torno,V } from '../../render/kit.js';
import { malha } from '../../render/temas.js';

// Peça visual de uma pipa fechada: a tampa se distingue da cuba aberta,
// e as bolhas atravessam a água do suspiro apenas com liberação de CO₂ simulada.
export function tampaComSuspiro({raio=.60,getAtividade=()=>0}={}) {
  const g = grupo('Tampa fechada com suspiro');
  const r = raio;
  const tampa = torno([[0,-.019],[r*.98,-.019],[r*1.01,0],[r*1.01,.030],[r*.89,.046],[r*.698,.096],[r*.36,.119],[0,.127]],'inox',0xa6b3b9,32);
  tampa.name='Tampa abaulada da pipa';
  tampa.userData.casca=true;
  g.add(tampa);
  for (let i=0;i<6;i++) {
    const a = ((i+.5)/6)*Math.PI*2;
    const tr = caixa(.081,.041,.055,'inoxEscuro',0x667881);
    tr.position.set(Math.cos(a)*r*.987,.022,Math.sin(a)*r*.987);
    tr.rotation.y = -a;
    g.add(tr);
  }
  const flange = cilindro(.050,.055,.033,'inoxEscuro',0x687b83,14);
  flange.position.set(-r*.40,.122,0);g.add(flange);
  const entrada = cilindro(.033,.037,.076,'inox',0xbabfc1,14);
  entrada.position.set(-r*.40,.142,0);g.add(entrada);
  // O ressalto do tampão cobre a tomada de enchimento; a vedação do suspiro é independente.
  const tampaCega=torno([[0,0],[.036,0],[.041,.007],[.041,.020],[.029,.026],[0,.026]],'inox',0xaebdc1,16);
  tampaCega.position.set(-r*.40,.177,0);g.add(tampaCega);
  const junta=torno([[r*.942,-.016],[r*.982,-.016],[r*.985,-.012],[r*.984,-.004],[r*.942,-.004]],'borracha',0x495b5b,32);
  junta.name='Junta sob o flange';g.add(junta);
  const conjunto = grupo('Suspiro em S com selo líquido');
  conjunto.position.set(r*.13,.113,.048);
  g.add(conjunto);
  const tubo = new THREE.CatmullRomCurve3([
    V(-.155,0,0),V(-.155,.186,0),V(-.129,.262,0),V(-.073,.273,0),V(-.032,.225,0),
    V(-.028,.112,0),V(.006,.054,0),V(.071,.052,0),V(.113,.104,0),V(.117,.206,0),V(.118,.273,0)
  ]);
  const selo = new THREE.CatmullRomCurve3([
    V(-.028,.121,0),V(-.021,.087,0),V(.006,.055,0),V(.071,.053,0),V(.103,.079,0),V(.116,.126,0)
  ]);
  const borracha = cilindro(.037,.041,.061,'borracha',0x3b403d,14);
  const inserto=torno([[.024,-.032],[.039,-.032],[.043,-.026],[.037,.012],[.029,.018],[.024,.011]],'inox',0x748990,18);
  inserto.name='Passagem de aço soldada à tampa';inserto.position.x=-.155;conjunto.add(inserto);
  borracha.position.set(-.155,.021,0);conjunto.add(borracha);
  const vidro = new THREE.MeshPhysicalMaterial({color:0xe0f7ff,roughness:.23,transparent:true,opacity:.36,
    depthWrite:false,side:THREE.FrontSide,metalness:.04});
  const casca = new THREE.Mesh(new THREE.TubeGeometry(tubo,40,.022,12,false),vidro);
  casca.name='Tubo transparente do suspiro';
  casca.userData.ignorarRaio=true;
  casca.castShadow=false;
  casca.renderOrder=1;
  conjunto.add(casca);
  const agua = malha(new THREE.TubeGeometry(selo,20,.0156,9,false),'liquido',0x75d3d8);
  agua.name='Selo de água no suspiro';
  agua.userData.ignorarRaio=true;
  agua.castShadow=false;
  conjunto.add(agua);
  const prot = cilindro(.031,.028,.019,'plasticoEscuro',0x394c51,12);
  prot.position.set(.118,.279,0);conjunto.add(prot);
  const bolhaMat = new THREE.MeshBasicMaterial({color:0xfff9df,toneMapped:false});
  const bolhaGeo = new THREE.SphereGeometry(.010,8,6);
  const bolhas = new THREE.InstancedMesh(bolhaGeo,bolhaMat,4);
  bolhas.name='Bolhas de CO₂ no selo líquido';
  bolhas.visible=false;
  bolhas.castShadow=false;
  bolhas.userData.ignorarRaio=true;
  conjunto.add(bolhas);
  const ponto = new THREE.Vector3(), dummy = new THREE.Object3D();
  let fase=0;
  aoAtualizar(conjunto,anim=>{
    const a = getAtividade();
    const ativa = Number.isFinite(a) && a>1e-5;
    bolhas.visible=ativa;
    if (!ativa) return;
    const ritmo = .40+Math.min(.8,Math.sqrt(a)*.46);
    if(anim?.frameFixo!=null) fase=(anim.t??0)*ritmo;
    else fase=(fase+(anim?.dt??.016)*ritmo)%1;
    for(let i=0;i<bolhas.count;i++){
      const p = (fase+i/bolhas.count)%1;
      selo.getPointAt(p,ponto);
      dummy.position.copy(ponto);
      dummy.position.z = .010;
      dummy.scale.setScalar((.62+(i%3)*.15)*Math.min(1,p*14,(1-p)*14));
      dummy.updateMatrix();
      bolhas.setMatrixAt(i,dummy.matrix);
    }
    bolhas.instanceMatrix.needsUpdate=true;
  });
  return g;
}

