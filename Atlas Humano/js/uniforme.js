import {THREE as T} from './three-atlas.js';
import {grupo,tubo,bola,malha} from './formas.js';
import {feminizar} from './figura.js';
import {pecaDeCima,calca,materialRoupa,paleta} from './roupas.js';

// Distintivo do atlas preso no peito, na altura em que o tecido passa.
function distintivo(g,blusa){
  const p=blusa.geometry.attributes.position;let y=-1,melhor=1e9;
  for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i)-80,p.getY(i)-1272);if(p.getZ(i)>60&&d<melhor){melhor=d;y=i}}
  const marca=grupo(g),n=new T.Vector3().fromBufferAttribute(blusa.geometry.attributes.normal,y);
  marca.position.fromBufferAttribute(p,y).addScaledVector(n,1.5);marca.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);marca.scale.setScalar(.82);
  bola(marca,'Emblema do Atlas',[0,0,0],[22,22,3.2],0x0c4050);
  for(const d of [-1,1])tubo(marca,'Hélice de DNA',Array.from({length:23},(_,i)=>[d*8*Math.cos(i*Math.PI/11),-15+30*i/22,3.6]),1.5,d===1?0xffcd7d:0xe4fff5);
  for(const h of [-13,-10,0,10,13])tubo(marca,'Hélice de DNA',[[-5,h,3.6],[5,h,3.6]],.75,0xc2f5e2);
}
const pecas=new Map();
// partes: malhas do corpo já na silhueta certa (mm)
export async function uniforme(g,tecido,partes,fem){
  const p=paleta[fem?'feminino':'masculino'],parte=fem?'roupa':null;
  const [jeans]=await Promise.all([
    tecido(null,'jeans','Calça',null,false,{}),
    tecido(g,'lona','Tênis',null,false,{color:p.tenis,roughness:.8},parte),
    tecido(g,'borracha','Sola',null,false,{color:p.sola,roughness:.6},parte),
    tecido(g,'ilhos','Ilhoses',null,true,{metalness:1,roughness:.3},parte)
  ]);
  if(fem)feminizar(jeans.geometry,'roupa',1000);
  const baixo=calca(jeans.geometry);
  if(!pecas.has(fem))pecas.set(fem,pecaDeCima(partes,1,p.tipo,fem,baixo));
  const cima=malha(g,fem?'Blusa de uniforme':'Suéter de tricô',pecas.get(fem),materialRoupa(p.tipo,p.cima));
  cima.userData.base=true;
  const o=malha(g,'Calça',baixo,materialRoupa('sarja',{...p.baixo,escala:1000}));
  o.scale.setScalar(1000);jeans.geometry.dispose();jeans.material.dispose();
  if(fem)distintivo(g,cima);
}