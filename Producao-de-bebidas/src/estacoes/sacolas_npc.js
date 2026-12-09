import * as THREE from '../../vendor/three.module.js';
import { modeloEmbalagemLoja,perfilSilhuetaEmbalagem } from '../sim/embalagens_loja.js';

// Reuse geometry/materials between NPCs; only the transforms are instance-local.
const bases=new Map(), ponto=new THREE.Vector3();
const caixa=new THREE.BoxGeometry(1,1,1);
const cilindro=new THREE.CylinderGeometry(1,1,1,8);
const lugares={
  mercado:{nome:'Sacola da adega',w:.235,h:.35,d:.115,cor:[0xb18455,0x95633e],marca:0x652434,alca:0x5a3927},
  praca:{nome:'Sacola da praça',w:.274,h:.217,d:.170,cor:[0xf2cc88,0xebae66],marca:0x9b4429,alca:0x976337},
  farmacia:{nome:'Sacola da farmácia',w:.164,h:.20,d:.083,cor:[0xeaefdd,0xe9e5cc],marca:0x2b7169,alca:0x5f9f8d},
  feira:{nome:'Sacola retornável da feira',w:.226,h:.278,d:.115,cor:[0x9aab62,0xa6ac6e],marca:0x425632,alca:0x4f6341}
};
const aliases={loja:'mercado',adega:'mercado'};
const mats=new Map();
function mat(cor) {
  if (!mats.has(cor)) mats.set(cor,new THREE.MeshStandardMaterial({color:cor,roughness:.91}));
  return mats.get(cor);
}
function bl(g,x,y,z,w,h,d,cor,ang=0) {
  const m=new THREE.Mesh(caixa,mat(cor));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=ang;g.add(m);return m;
}
function haste(g,x,y,z,r,h,cor) {
  const m=new THREE.Mesh(cilindro,mat(cor));m.position.set(x,y,z);m.scale.set(r,h,r);g.add(m);
}
function sacolaBase(tipo,variante,carga,produto,modelo) {
  const {nome,w:largura,h,d,cor,marca,alca,forma='sacola',pegador='corda'}=modelo??lugares[tipo];
  const w=largura*(carga===2?1.23:1), topo=pegador==='rasgo'?.027:pegador==='arco'?-.146:-.09;
  const fundo=topo-h, meio=(topo+fundo)/2;
  const pts=perfilSilhuetaEmbalagem(forma).map(([x,v])=>[x*w,topo-v*h]);
  const g=new THREE.Group();g.name=nome;
  const papel=cor[variante], interno=new THREE.Color(papel).multiplyScalar(.62).getHex();
  const contorno=new THREE.Shape();
  pts.forEach(([x,y],i)=>i?contorno.lineTo(x,y):contorno.moveTo(x,y));contorno.closePath();
  if(pegador==='rasgo'){
    const t=topo-.015,b=topo-.046,a=w*.137,r=.006;
    const mao=new THREE.Path();
    mao.moveTo(-a+r,t);mao.quadraticCurveTo(-a,t,-a,t-r);mao.lineTo(-a,b+r);mao.quadraticCurveTo(-a,b,-a+r,b);
    mao.lineTo(a-r,b);mao.quadraticCurveTo(a,b,a,b+r);mao.lineTo(a,t-r);mao.quadraticCurveTo(a,t,a-r,t);mao.closePath();
    contorno.holes.push(mao);
  }
  const gFace=new THREE.ShapeGeometry(contorno,4);
  const lados=[], aberturas=['sacola','cesta','tecido'].includes(forma);
  for(let i=0;i<pts.length;i++){
    const [a,b]=pts[i],[c,e]=pts[(i+1)%pts.length],z=d/2;
    if(aberturas&&Math.min(b,e)>topo-.014)continue;
    lados.push(a,b,z,a,b,-z,c,e,-z,a,b,z,c,e,-z,c,e,z);
  }
  const geoLados=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lados,3));
  geoLados.computeVertexNormals();g.add(new THREE.Mesh(geoLados,mat(interno)));
  for(const lado of [-1,1]) {
    const face=new THREE.Mesh(gFace,mat(papel));
    face.position.z=lado*d/2;
    if(lado<0)face.rotation.y=Math.PI;
    g.add(face);
    const z=lado*(d/2+.002);
    if(forma==='estojo'){
      bl(g,-w*.28,meio,z,.023,h*.98,.006,marca);
      bl(g,0,meio+h*.15,z,w*.92,.017,.006,marca);
      bl(g,.015,meio-.06,z,w*.46,.071,.006,interno);
      bl(g,.015,meio-.06,z+lado*.005,w*.28,.012,.005,marca);
    }else if(forma==='triangular'){
      bl(g,0,meio-.018,z,w*.83,.044,.006,marca);
      bl(g,0,meio-.018,z+lado*.004,w*.44,.009,.005,interno);
      bl(g,0,topo-h*.275,z,w*.94,.006,.007,interno);
    }else if(forma==='tecido'){
      bl(g,0,fundo+h*.13,z,w*.79,h*.16,.006,interno);
      bl(g,0,meio+.006,z,w*.42,h*.27,.006,marca);
      bl(g,0,meio+.019,z+lado*.004,w*.27,.007,.004,interno);
    }else if(forma==='cesta'){
      for(let i=0;i<4;i++)bl(g,0,fundo+h*(.22+i*.21),z,w*(.76+i*.073),.011,.006,marca);
      for(let i=-3;i<=3;i++)bl(g,i*w*.115,meio,z+lado*.005,.012,h*.78,.005,interno,-i*.09);
      bl(g,0,topo-.015,z,w*.979,.023,.012,alca);
    }else if(tipo==='farmacia'){
      bl(g,0,meio+.019,z,.063,.021,.006,marca);bl(g,0,meio+.019,z,.021,.063,.006,marca);
    }else if(tipo==='mercado'){
      bl(g,0,meio,z,w*.41,.094,.006,marca);
      bl(g,0,meio+.018,z+lado*.005,w*.25,.009,.006,0xf6d497);
      bl(g,0,meio-.012,z+lado*.005,w*.17,.008,.006,0xf6d497);
    }else if(tipo==='praca'){
      for(const x of [-.036,0,.036])bl(g,x,meio+.011,z,.049,.032,.006,marca,Math.PI/4);
      bl(g,0,meio-.037,z,w*.80,.011,.006,0xd16839);
    }else{
      bl(g,-.023,meio+.026,z,.045,.074,.006,marca,-.66);
      bl(g,.023,meio+.026,z,.045,.074,.006,marca,.66);
      bl(g,0,meio-.018,z,.009,.076,.006,marca);
    }
    if(pegador==='rasgo'||pegador==='arco'&&lado<0)continue;
    const zA=pegador==='arco'?0:lado*d*.45, ext=.28+(pegador==='arco'?.13:0);
    const curva=new THREE.CatmullRomCurve3([
      new THREE.Vector3(-w*ext,topo,zA),new THREE.Vector3(-w*.265,topo*.38,zA*.60),
      new THREE.Vector3(-.025,-.003,zA*.22),new THREE.Vector3(.025,-.003,zA*.22),
      new THREE.Vector3(w*.265,topo*.38,zA*.60),new THREE.Vector3(w*ext,topo,zA)]);
    const grossura=pegador==='dupla'||pegador==='arco'?.012:pegador==='fita'?.010:.0072;
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva,12,grossura,5,false),mat(alca)));
  }
  if(aberturas)bl(g,0,topo-.019,0,w*.86,.011,d*.89,interno);
  if(tipo==='mercado'&&forma==='sacola'){
    const tons={vinho:0x67333e,cerveja:0x67442f,cachaca:0xd8dcad,refrigerante:0xe39948,hidromel:0xd9aa4f,
      uisque:0xc88a4a,vodca:0xbfc9c1,gim:0xafb98f,kombucha:0xcd954d,cafe:0x70503b,mista:0xe87973};
    const vidro=tons[produto]??0x555d3b;
    for(let i=0;i<carga;i++){
      const x=carga===2?(i===0?-.059:.059):0, y=topo+(i===1?.029:.044);
      haste(g,x,y,0,.021,.083,vidro);
      haste(g,x,y+.044,0,.022,.014,marca);
    }
  }
  g.traverse(obj=>{obj.userData.ignorarRaio=true;obj.castShadow=false;obj.receiveShadow=false;});
  return g;
}
export function criarSacolaNPC(local,{produto='',qtd=1,semente=0,modelo}={}){
  const entrada=aliases[local]??local;
  const tipo=Object.hasOwn(lugares,entrada)?entrada:'feira';
  const variante=Math.abs(Math.trunc(Number(semente)||0))%2;
  const carga=Number(qtd)>1?2:1;
  const embalagem=modeloEmbalagemLoja(tipo,modelo);
  const bebida=tipo==='mercado'&&embalagem?.id==='kraft'&&['vinho','cerveja','cachaca','refrigerante','hidromel','uisque','vodca','gim','kombucha','cafe','mista'].includes(produto)?produto:'';
  const chave=[tipo,embalagem?.id,variante,carga,bebida].join(':');
  if(!bases.has(chave))bases.set(chave,sacolaBase(tipo,variante,carga,bebida,embalagem));
  const sacola=bases.get(chave).clone(true);
  Object.assign(sacola.userData,{tipoSacola:tipo,modelo:embalagem?.id,produto,qtd,semente});
  return sacola;
}
export function posicionarSacolaNPC(npc,sacola,anim={},velocidade=0,lado='esquerda') {
  const raiz=npc?.raiz;
  if(!raiz||!sacola)return;
  if(sacola.parent!==raiz)raiz.add(sacola);
  const direita=lado==='direita', sinal=direita?1:-1;
  const pulso=direita?(npc.ancoraMaoDireita??npc.maoDireita):(npc.ancoraMaoEsquerda??npc.maoEsquerda);
  const t=anim?.t??0, f=t*5.7+(Number(sacola.userData.semente)||0)%13+(direita?Math.PI:0);
  const vai=Math.min(1,Math.max(0,velocidade)/1.75);
  if(pulso){
    pulso.getWorldPosition(ponto);
    sacola.position.copy(raiz.worldToLocal(ponto));
    sacola.position.z-=.025;
  }else sacola.position.set(sinal*.355,.81+Math.abs(Math.sin(f))*.022*vai,-.053+Math.sin(f)*.078*vai);
  sacola.rotation.set(Math.sin(f)*.22*vai,sinal*Math.PI*.15,Math.sin(f*.72)*.075*vai+sinal*.03);
}
export function descartarSacolaNPC(sacola){
  sacola?.removeFromParent();
}
