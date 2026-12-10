import * as THREE from '../../vendor/three.module.js';
import { caixa, cilindro, grupo, tubo, V } from '../render/kit.js';
import { malha } from '../render/temas.js';
import { pausarMatrizesOcultas } from './visibilidade_interiores.js';

const ALTURA = .914, FUNDO = .653, RALO_Z = .065, BICA_Y = 1.185;
const INOX = 0xd0ddda, ESTRUTURA = 0x778980;
const SEG_CORNER = 6;

// Anéis arredondados contínuos, do tampo ao vão do ralo. O tampo não é
// uma caixa: o raio que entra pela boca realmente chega ao fundo da cuba.
function geometriaCuba() {
  const perfis = [
    [.55,.512,.041,ALTURA-.027,0],
    [.55,.512,.041,ALTURA-.006,0],
    [.543,.505,.037,ALTURA+.003,0],
    [.420,.332,.065,ALTURA+.001,.058],
    [.406,.318,.060,ALTURA-.009,.058],
    [.375,.284,.054,FUNDO+.022,.058],
    [.361,.270,.050,FUNDO+.011,.058],
    [.041,.041,.041,FUNDO,RALO_Z],
  ];
  const coords = [], index = [], n = 4 * (SEG_CORNER + 1);
  for (const [w,d,r,y,z] of perfis) {
    for (let q=0;q<4;q++) {
      const ang = q*Math.PI/2;
      const cx = (w-r)*Math.sign(Math.cos(ang+Math.PI/4));
      const cz = z+(d-r)*Math.sign(Math.sin(ang+Math.PI/4));
      for (let j=0;j<=SEG_CORNER;j++) {
        const a=ang+j*Math.PI/(2*SEG_CORNER);
        coords.push(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r);
      }
    }
  }
  for (let k=0;k<perfis.length-1;k++) {
    for (let j=0;j<n;j++) {
      const i=k*n+j, prox=k*n+(j+1)%n, l=i+n, lProx=prox+n;
      index.push(i,l,lProx,i,lProx,prox);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

export function montarPiaAdega({add,placa}) {
  const raiz = pausarMatrizesOcultas(grupo('Estação de lavagem'));
  raiz.rotation.y = Math.PI/2; // lado utilizável voltado para o corredor, não para a parede.
  const peca = (pai,w,h,d,x,y,z,chave='inoxEscovado',cor=INOX) =>
    add(pai,caixa(w,h,d,chave,cor),x,y,z);
  const cil = (pai,r1,r2,h,x,y,z,chave='inox',cor=INOX,n=16) =>
    add(pai,cilindro(r1,r2,h,chave,cor,n),x,y,z);
  const curva = (pai,pts,raio,chave='inox',cor=INOX) =>
    pai.add(tubo(pts.map(p=>V(...p)),{raio,chave,cor,flanges:false,segmentos:18,lados:8}));

  const bacia = malha(geometriaCuba(),'inoxEscovado',INOX);
  bacia.name = 'Cuba funda em inox';
  raiz.add(bacia);
  peca(raiz,1.07,.104,.034,0,.960,-.474);
  peca(raiz,1.02,.100,.038,0,.846,.47,'inoxEscovado',0xaebdb6);
  for (const x of [-.473,.473]) for (const z of [-.412,.412]) {
    peca(raiz,.048,.817,.048,x,.441,z,'inoxEscovado',ESTRUTURA);
    cil(raiz,.028,.034,.03,x,.016,z,'borracha',0x343b38,10);
  }
  peca(raiz,.987,.037,.044,0,.245,-.41,'inoxEscovado',ESTRUTURA);
  for (const x of [-.47,.47]) peca(raiz,.039,.036,.84,x,.246,0,'inoxEscovado',ESTRUTURA);
  peca(raiz,.96,.026,.70,0,.249,.00,'inoxEscovado',0x80938d);
  peca(raiz,.83,.023,.36,.015,.279,-.104,'inoxEscovado',0xa9bbb3);
  placa(raiz,.56,.072,0,.846,.493,'LAVAGEM');

  const aro = add(raiz,malha(new THREE.TorusGeometry(.041,.005,6,24),'inox',INOX),0,FUNDO+.003,RALO_Z);
  aro.rotation.x = -Math.PI/2;
  cil(raiz,.039,.039,.025,0,FUNDO-.019,RALO_Z,'plasticoEscuro',0x242b29,20);
  for (let i=0;i<3;i++) {
    const ralo=peca(raiz,.068,.0025,.004,0,FUNDO+.003,RALO_Z,'inox',0x9baba5);
    ralo.rotation.y=i*Math.PI/3;
  }
  curva(raiz,[[0,FUNDO-.026,RALO_Z],[0,.49,RALO_Z],[0,.42,.025],[0,.42,-.125],[0,.51,-.204],[0,.52,-.455]],.021,'plastico',0x7c9390);

  // A bica e sua alavanca formam uma única área clicável.
  const torneira = add(raiz,grupo('Torneira da pia da adega'),0,1.09,-.2);
  const p = (x,y,z) => [x,y-1.09,z+.2];
  cil(torneira,.037,.045,.032,...p(0,.929,-.387));
  curva(torneira,[p(0,.941,-.387),p(0,1.191,-.387),p(0,1.312,-.321),
    p(0,1.331,-.16),p(0,1.279,-.008),p(0,1.219,RALO_Z)],.018);
  cil(torneira,.021,.020,.033,...p(0,BICA_Y+.018,RALO_Z),'inoxEscuro',0x7c8a85,16);
  cil(torneira,.024,.031,.062,...p(.186,.945,-.375));
  const registro=add(torneira,grupo('Alavanca da água'),...p(.186,.980,-.375));
  cil(registro,.024,.023,.016,0,0,0,'inox');
  peca(registro,.087,.015,.019,.05,.003,0,'inox',0xb8caca);
  peca(registro,.020,.006,.019,.085,.011,0,'plastico',0x4284aa);

  // Materiais leves e reutilizados; nada da água é desenhado enquanto parada.
  const efeito=pausarMatrizesOcultas(add(raiz,grupo('Água da pia'),0,0,0));
  efeito.visible=false;
  const transparente=(cor,opacity)=>new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity,depthWrite:false});
  const jatoMaterial=transparente(0xa3e1fc,.57);
  const gotasMaterial=transparente(0xcef1ff,.69);
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(.007,.012,BICA_Y-FUNDO,10,1,true),jatoMaterial);
  efeito.add(jato);
  const ondGeo=new THREE.TorusGeometry(.068,.0019,5,16);
  const ondas=Array.from({length:2},()=>{
    const o=add(efeito,new THREE.Mesh(ondGeo,transparente(0xbdefff,.42)),0,FUNDO+.018,RALO_Z);
    o.rotation.x = -Math.PI/2;
    return o;
  });
  const geoGota=new THREE.SphereGeometry(.006,6,4);
  const gotas=Array.from({length:7},()=>add(efeito,new THREE.Mesh(geoGota,gotasMaterial),0,0,RALO_Z));
  let abrindo=false, abertura=0, fase=0;
  function animar(dt,visivel,lavando=false){
    if (!visivel || !raiz.visible) { efeito.visible=false; abrindo=false; abertura=0; registro.rotation.y=0; return; }
    const alvo=Number(abrindo||lavando);
    abertura=THREE.MathUtils.damp(abertura,alvo,12,dt);
    if(Math.abs(abertura-alvo)<.005) abertura=alvo;
    registro.rotation.y=abertura*1.11;
    efeito.visible=abertura>.045;
    if(!efeito.visible)return;
    fase=(fase+Math.min(dt,.09))%90;
    const comprimento=(BICA_Y-FUNDO)*Math.min(1,abertura*2.7);
    jato.position.set(0,BICA_Y-comprimento*.5,RALO_Z);
    const raio=(.55+.45*abertura)*(.94+.095*Math.sin(fase*40));
    jato.scale.set(raio,comprimento/(BICA_Y-FUNDO),raio);
    const toca=abertura>.37;
    ondas.forEach((o,i)=>{
      const u=(fase*2.7+i*.5)%1;
      o.visible=toca;
      o.scale.setScalar(.42+u*1.55);
      o.material.opacity=(1-u)*.44*abertura;
    });
    gotas.forEach((g,i)=>{
      const f=(fase*(2.7+i%3*.35)+i*.157)%1, a=i*2.399;
      const r=(.035+.068*f);
      g.visible=toca;
      g.position.set(Math.cos(a)*r,FUNDO+.019+Math.sin(Math.PI*f)*(.067+i%3*.017),RALO_Z+Math.sin(a)*r);
    });
  }
  return {raiz,torneira,animar,acionar(){if(!raiz.visible)return false;abrindo=!abrindo;return true;}};
}
