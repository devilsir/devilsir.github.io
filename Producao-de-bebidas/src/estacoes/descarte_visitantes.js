
import * as T from '../../vendor/three.module.js';
import {estadoResiduosSetor,registrarResiduo,variarTipoResiduo} from '../sim/residuos_setores.js';
import {HIGIENE_PONTOS_LIXEIRA} from './higiene_utensilios.js';

const clamp=n=>Math.max(0,Math.min(1,n));
const v=new T.Vector3();
const hash=(s,n)=>{let x=(s^n)>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0;};
const unidade=(s,n)=>hash(s,n)/0x100000000;
const distancia=(x,z,p)=>Math.hypot(p[0]-x,p[1]-z);
function caminhoCurto(x,z,trajeto){
 let total=0;
 for(const p of trajeto){total+=distancia(x,z,p);[x,z]=p;}
 return total;
}

export function prepararDescarte(s,setor,npc,{chance=1,tipos=['papel'],semente=0,mapa,chave=null,base=null,posicao=null,orientacao=null}={}){
 if(!npc?.raiz?.parent||!tipos.length||unidade(semente,382197)>=chance)return null;
 const p=posicao??npc.raiz.position,a=base??npc.raiz.parent;
 const tipo=variarTipoResiduo(setor,tipos[hash(semente,34144)%tipos.length],hash(semente,8991));
 const malEducado=unidade(semente,179863)<.155;
 const planos={s,setor,npc,tipo,semente,chave,malEducado,posicao:p,orientacao:orientacao??npc.raiz.rotation,soltou:false};
 if(!malEducado&&mapa){
   const resumo=estadoResiduosSetor(s,setor),cfg=HIGIENE_PONTOS_LIXEIRA[setor];
   const slots=Array.isArray(cfg)?cfg:cfg?[cfg]:[];
   const candidatos=[];
   for(const [i,lixeira] of resumo.lixeiras.entries()){
     if(lixeira.volume>=lixeira.capacidade)continue;
     const c=slots.find(p=>p?.id===lixeira.id)??slots[i];
     if(!c)continue;
     const real=a.worldToLocal(v.set(c.x,0,c.z)).clone();
     const frente=c.frente??[0,1];
     for(const delta of [0,.43,-.43,.91,-.91]){
       const phi=Math.atan2(frente[0],frente[1])+delta;
       const ponto=[c.x+Math.sin(phi)*.75,c.z+Math.cos(phi)*.75];
       a.worldToLocal(v.set(ponto[0],0,ponto[1]));const alvo=[v.x,v.z];
       if(!mapa.contido(alvo)||!mapa.livre(alvo,alvo))continue;
       const d=distancia(p.x,p.z,alvo);
       if(d>11)continue;
       const trajeto=mapa.buscar([p.x,p.z],alvo);
       if(!trajeto)continue;
       const custo=caminhoCurto(p.x,p.z,trajeto);
       if(custo<=13)candidatos.push({id:lixeira.id,centro:[real.x,real.z],alvo,trajeto,custo:custo+Math.abs(delta)*.30});
     }
   }
   candidatos.sort((a,b)=>a.custo-b.custo);
   planos.lixeira=candidatos[0]??null;
 }
 return planos;
}

export function alvoDescarte(plano){
 const p=plano?.posicao;
 if(!p||!plano.lixeira)return null;
 let a=plano.lixeira.centro;
 return Math.atan2(p.x-a[0],p.z-a[1]);
}

export function soltarDescarte(plano){
 if(!plano||plano.soltou)return null;
 plano.soltou=true;
 const {npc,s,setor,tipo,semente,chave,malEducado}=plano;
 // Só conta como coletado junto à lixeira alcançada, nunca pela câmera ou à distância.
 const p=plano.posicao;
 const lixeira=plano.lixeira&&distancia(p.x,p.z,plano.lixeira.centro)<1.15?plano.lixeira.id:null;
 npc.raiz.getWorldPosition(v);
 const giro=plano.orientacao.y;
 const x=v.x-.29*Math.sin(giro)+.14*Math.cos(giro);
 const z=v.z-.29*Math.cos(giro)-.14*Math.sin(giro);
 const item=registrarResiduo(s,setor,tipo,semente,{preferirChao:!lixeira,lixeira,x,z,chave});
 if(item)npc.raiz.userData.ultimoDescarte={...item,deliberado:malEducado};
 return item;
}

const geo=new T.IcosahedronGeometry(1,0);
const mat=new T.MeshLambertMaterial({color:0xe9dec4});
const matCopo=new T.MeshLambertMaterial({color:0x9bbbc1});
const geoCopo=new T.CylinderGeometry(.042,.029,.106,8,1,true);
const objetos=new WeakMap();
export function animarDescarte(plano,progresso=0){
 if(!plano)return null;
 const p=clamp(progresso);
 const {npc}=plano, r=npc.raiz;
 let obj=objetos.get(plano);
 if(!obj){
   const copo=['copo','copo_descartavel','lata'].includes(plano.tipo);
   obj=new T.Mesh(copo?geoCopo:geo,copo?matCopo:mat);
   obj.name='Resíduo sendo descartado';obj.userData.ignorarRaio=true;
   if(!copo)obj.scale.set(.055,.028,.049);
   r.add(obj);objetos.set(plano,obj);
 }
 obj.visible=!plano.soltou;
 if(obj.visible){
   const ancora=npc.ancoraMaoDireita;
   if(ancora){ancora.localToWorld(v.set(.014,-.078,-.017));obj.position.copy(r.worldToLocal(v));}
   else obj.position.set(.32,.77,-.15);
   obj.rotation.set(p*.6,.7,p*.34);
 }
 return obj;
}
export function guardarDescarte(plano){
 if(!plano)return;
 objetos.get(plano)?.removeFromParent();objetos.delete(plano);
}
