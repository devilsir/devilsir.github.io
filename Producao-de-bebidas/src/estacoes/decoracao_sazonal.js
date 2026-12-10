import * as THREE from '../../vendor/three.module.js';
import {grupo,cilindro,esfera,torno} from '../render/kit.js';
import {festaNoMes,FESTAS_CAMPUS} from '../sim/calendario_festas.js';
import { montarNatalCampus } from './natal_campus.js';
import { montarFestaNoMapa } from './festa_no_mapa.js';
import { agruparMalhasEstaticas } from './lotes_campus.js';
import { criarPlacaPlano } from './placas_proporcionais.js';

const raizLocal=[5.91,13.25]; // canteiro ao sul: não ocupa a faixa dos entregadores nem a entrada do pavilhão
const cintas = [0xd18d45,0xc1a464,0xecd28f];
export function montarDecoracaoSazonal(pai,{add,bloco,coberturas=[],agora=()=>new Date(),habilitada=()=>true,incluirVilaNatal=true,ampliarMapa=false}){
  const raiz=add(pai,grupo('Decoração sazonal da vinícola'),raizLocal[0],0,raizLocal[1]);
  let atual=null,verEm=-1,cenario=null,vilaNatal=null,festaNoMapa=null,luzes=[],mats=[],loteLuzes=null,ultimaLuz=-1,ultimaPreferencia=null;
  const tinta=new THREE.Color();
  const colisoes=[];
  const ap=(p,o,x,y,z)=>{const q=add(p,o,x,y,z);q.castShadow=false;return q;};
  const b=(p,w,h,d,x,y,z,m,c)=>{const o=bloco(p,w,h,d,x,y,z,m,c);o.castShadow=false;return o;};
  const c=(p,ra,rb,h,x,y,z,m,cor,seg=12)=>ap(p,cilindro(ra,rb,h,m,cor,seg),x,y,z);
  const e=(p,r,x,y,z,m,cor)=>ap(p,esfera(r,m,cor,12),x,y,z);
  const haste=(p,a,bp,r,cor)=>{
    const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...bp), dir=vb.clone().sub(va);
    const o=c(p,r,r,dir.length(),...a,'madeira',cor,8);o.position.lerp(vb,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return o;
  };
  function descartar(p){
    if(!p)return;
    const geometrias=new Set(),materiais=new Set();
    p.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)geometrias.add(o.geometry);
      if(o.material?.map&&!o.userData.matKey)materiais.add(o.material);
    });
    geometrias.forEach(g=>g.dispose());
    materiais.forEach(m=>{m.map.dispose();m.dispose();});
    mats.forEach(m=>m.dispose());mats=[];luzes=[];loteLuzes=null;ultimaLuz=-1;p.removeFromParent();
  }
  function lampada(p,x,y,z,cor,i) {
    c(p,.014,.014,.031,x,y+.031,z,'inoxEscuro',0x5b5a50,8);
    luzes.push({x,y,z,base:cor,i});
  }
  function instanciarLuzes(p) {
    if(!luzes.length)return;
    const m=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
    mats.push(m);
    loteLuzes=new THREE.InstancedMesh(new THREE.SphereGeometry(.024,7,5),m,luzes.length);
    loteLuzes.name='Lâmpadas festivas agrupadas';loteLuzes.castShadow=false;
    const matriz=new THREE.Matrix4();
    luzes.forEach((l,i)=>{
      loteLuzes.setMatrixAt(i,matriz.makeTranslation(l.x,l.y,l.z));
      loteLuzes.setColorAt(i,tinta.setHex(l.base));
    });
    loteLuzes.instanceColor.setUsage(THREE.DynamicDrawUsage);
    loteLuzes.computeBoundingSphere();
    p.add(loteLuzes);
  }
  function cartaz(p,d) {
    for(const x of [-.775,.775]){
      b(p,.055,1.7,.070,x,.85,0,'madeira',0x634f3b);
      b(p,.18,.085,.21,x,.043,0,'pedraVinicola',0xae9c7d);
    }
    b(p,1.63,.42,.088,0,1.52,0,'madeira',d.cores[0]);
    const frente=criarPlacaPlano({largura:1.49,altura:.34,titulo:d.titulo,subtitulo:d.linha});
    const verso=frente.clone();
    ap(p,frente,0,1.52,.047);
    ap(p,verso,0,1.52,-.047).rotation.y=Math.PI;
    // Os rebites ficam na moldura, não sobre as linhas de texto.
    for(const x of [-.78,.78])for(const z of [-.047,.047])e(p,.015,x,1.52,z,'latao',0xc19b59);
  }
  function motivo(p,nome,pontos,x,y,z,cor,angulo=0) {
    const esc=new THREE.Shape();
    pontos.forEach(([a,b],i)=>i?esc.lineTo(a,b):esc.moveTo(a,b));esc.closePath();
    const mat=new THREE.MeshStandardMaterial({color:cor,roughness:.58});mats.push(mat);
    const o=ap(p,new THREE.Mesh(new THREE.ExtrudeGeometry(esc,{depth:.022,bevelEnabled:false}),mat),x,y,z);
    o.name=nome;o.rotation.y=angulo;return o;
  }
  function halloween(p,d){
    const morcego=[[-.28,.08],[-.21,-.055],[-.125,.011],[-.075,-.082],[0,-.03],[.075,-.082],[.125,.011],[.21,-.055],[.28,.08],[.14,.051],[.074,.018],[.048,.07],[.025,.031],[-.025,.031],[-.048,.07],[-.074,.018],[-.14,.051]];
    for(const x of [-.40,.40]){haste(p,[x,1.724,.033],[x,1.92,.075],.012,0x5f4b45);motivo(p,'Morcego ornamental',morcego,x,1.923,.062,0x322335);}
    for(let i=0;i<3;i++){
      const r=.14+(i%2)*.045,x=.93+i*.28,z=.08+(i%2)*.17;
      const a=e(p,r,x,r*.77,z,'pintura',d.cores[1]);a.scale.set(1,.79,1);
      for(let j=0;j<8;j++){
        const t=j*Math.PI/4;
        const g=e(p,r*.66,x+Math.sin(t)*r*.41,r*.77,z+Math.cos(t)*r*.41,'pintura',j%2?0xd9823b:0xc57131);g.scale.set(1,1.14,1);
      }
      c(p,.018,.024,.082,x,r*1.59+.024,z,'madeira',0x596344);
      for(const lado of [-1,1])lampada(p,x+lado*r*.29,r*.94,z-.92*r,0xffb04a,i*2+lado);
    }
  }
  function pascoa(p,d){
    tiras(p,d);
    const cesta=torno([[0,0],[.21,0],[.234,.035],[.29,.181],[.29,.208],[.265,.208],[.251,.116],[.205,.025],[0,.025]],'madeiraClara',0xc09965,22);
    ap(p,cesta,1.28,0,.09);
    const alca=ap(p,new THREE.Mesh(new THREE.TorusGeometry(.247,.016,7,25,Math.PI),new THREE.MeshStandardMaterial({color:0xb78b5a})),1.28,.195,.09);mats.push(alca.material);
    for(let i=0;i<6;i++){
      const a=i*2.399,x=1.28+Math.cos(a)*.119,z=.09+Math.sin(a)*.106;
      const o=e(p,.068,x,.118+(i%3)*.021,z,'pintura',d.cores[i%3]);o.scale.set(.86,1.28,.86);o.rotation.z=Math.sin(a)*.53;
    }
  }
  function tiras(p,d){
    for(const x of [-.79,.79])c(p,.024,.026,.75,x,1.92,.07,'madeira',0x876a50);
    for(let i=0;i<10;i++){
      const x=-.78+i*(1.56/9),y=2.26-.23*Math.cos((x/.8)*Math.PI/2);
      if(i){const xp=x-1.56/9;haste(p,[xp,2.26-.23*Math.cos((xp/.8)*Math.PI/2),.07],[x,y,.07],.008,0x9a8054);}
      const g=new THREE.Group();ap(p,g,x,y-.046,.071);
      for(let j=0;j<3;j++){const fita=b(g,.071-j*.019,.039,.013,0,-j*.034,0,'pintura',d.cores[(i+j)%d.cores.length]);fita.rotation.z=.11*Math.sin(i);}
      if(i%2===0)lampada(p,x,y-.027,.048,d.cores[(i+1)%d.cores.length],i);
    }
  }
  function carnaval(p,d){
    tiras(p,d);
    const mascara=[[-.27,.046],[-.20,.10],[-.08,.011],[0,-.012],[.08,.011],[.20,.10],[.27,.046],[.20,-.063],[.08,-.083],[0,-.032],[-.08,-.083],[-.20,-.063]];
    motivo(p,'Máscara de Carnaval',mascara,0,1.84,.074,0xd78521);
    for(const x of [-.105,.105]){
      const olho=e(p,.035,x,1.853,.103,'pintura',0x6a306d);olho.scale.set(1.6,.62,.20);
    }
    for(const lado of [-1,1])for(let j=0;j<4;j++){
      const x=lado*(.16+j*.028);
      haste(p,[lado*.164,1.85,.096],[x,1.96+j%2*.055,.102],.01,d.cores[j%d.cores.length]);
      const pena=e(p,.045,x,1.99+j%2*.055,.103,'pintura',d.cores[j%d.cores.length]);
      pena.scale.set(.49,1.76,.31);pena.rotation.z=-lado*(.34+j*.18);
    }
  }
  function novo(p,d){
    tiras(p,d);
    for(let i=0;i<3;i++){
      const x=1.0+i*.25,h=.37+(i%2)*.11;
      c(p,.077,.093,.066,x,.033,.13,'pedraVinicola',0xafa694);
      c(p,.052,.057,h,x,.064+h/2,.13,'latao',cintas[i]);
      lampada(p,x,h+.087,.13,0xffdf8e,i);
    }
  }
  function combinarCenario(p){
    const objetos=[];p.traverse(o=>{if(o.isMesh&&!o.material?.map&&o.userData.matKey)objetos.push(o)});
    agruparMalhasEstaticas(objetos,{bloquearRaio:true,descartarGeometria:g=>g.dispose()});
  }
  function sincronizar(forcar=false){
    const data=agora(),t=data.getTime();
    const ligada=habilitada()!==false;
    if(!forcar&&ligada===ultimaPreferencia&&t>=verEm-60000&&t<verEm)return atual;
    ultimaPreferencia=ligada;
    verEm=t+60000;
    const k=ligada?festaNoMes(data):null;
    if(k===atual)return atual;
    descartar(cenario);cenario=null;vilaNatal?.dispose();vilaNatal=null;festaNoMapa?.dispose();festaNoMapa=null;atual=k;
    raiz.userData.festa=k;
    colisoes.length=0;
    if(!k){raiz.visible=false;return atual;}
    raiz.visible=true;
    const d=FESTAS_CAMPUS[k];
    cenario=add(raiz,grupo('Tema festivo: '+k),0,0,0);
    cartaz(cenario,d);
    colisoes.push([raizLocal[0]-.84,raizLocal[0]+.82,raizLocal[1]-.12,raizLocal[1]+.13]);
    if(ampliarMapa){
      festaNoMapa=montarFestaNoMapa(pai,k);
      colisoes.push(...festaNoMapa.colisoes);
    }
    if(k==='natal'){
      combinarCenario(cenario);
      if(!incluirVilaNatal)return atual;
      vilaNatal=montarNatalCampus(pai,{coberturas});
      colisoes.push(...vilaNatal.obstaculos);
      return atual;
    }
    if(k!=='carnaval')colisoes.push([raizLocal[0]+.83,raizLocal[0]+1.66,raizLocal[1]-.40,raizLocal[1]+.52]);
    ({halloween,pascoa,carnaval,'ano-novo':novo})[k]?.(cenario,d);
    combinarCenario(cenario);
    instanciarLuzes(cenario);
    return atual;
  }
  const tick=anim=>{
    sincronizar();
    vilaNatal?.tick(anim);
    festaNoMapa?.tick(anim);
    const pos=anim.camera?.position;
    raiz.visible=!!cenario&&(!pos||Math.hypot(pos.x-raizLocal[0],pos.z-raizLocal[1])<30);
    if(!raiz.visible||!loteLuzes)return;
    const t=anim.t??0,passo=Math.floor(t*12);
    if(passo===ultimaLuz)return;
    ultimaLuz=passo;
    luzes.forEach(({base,i},n)=>loteLuzes.setColorAt(n,tinta.setHex(base).multiplyScalar(.86+.14*Math.sin(i*.78+t*1.85))));
    loteLuzes.instanceColor.needsUpdate=true;
  };
  sincronizar(true);
  return {raiz,tick,colisoes,sincronizar,get natal(){return atual==='natal';},get vila(){return vilaNatal?.raiz;},dispose(){descartar(cenario);vilaNatal?.dispose();festaNoMapa?.dispose();raiz.removeFromParent();}};
}
