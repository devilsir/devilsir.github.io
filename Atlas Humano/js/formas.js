import {THREE as T} from './three-atlas.js';
import {tecidoLiso} from './vida.js';

export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const vet=p=>p.isVector3?p:V(...p);
export const pi=Math.PI,tau=pi*2;
export const sat=x=>Math.min(1,Math.max(0,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export const s=(x,a=0,b=1)=>{const f=sat((x-a)/(b-a));return f*f*(3-2*f)};
export function interp(arr,t){
  const q=sat(t)*(arr.length-1), i=Math.min(arr.length-2,Math.floor(q));
  return mix(arr[i],arr[i+1],q-i);
}
export const curva=pts=>new T.CatmullRomCurve3(pts.map(vet));
export const col={pele:0xda996d,mama:0xe5a27a,claro:0xffdaac,mucosa:0xc76662,
  labio:0xc96a5e,rosa:0xe68178,vinho:0x9d354c,utero:0xd35c62,interno:0xfca799,
  luz:0xffca96,canal:0x762139,ovario:0xeaa282,ouro:0xf7b947,urina:0x50bcae,
  reto:0xb87558,arteria:0xed3d3e,veia:0x427ac0,osso:0xf0dab5,ducto:0xf8e1ad};
export function grupo(g,nome=''){
  const a=new T.Group();a.name=nome;g?.add(a);return a;
}
export function mat(c,op=1,lado=T.FrontSide){
  return tecidoLiso(new T.MeshStandardMaterial({color:c,roughness:.47,metalness:0,transparent:op<1,opacity:op,depthWrite:op===1,side:lado}));
}
export function malha(g,n,geo,m,op=1){
  const o=new T.Mesh(geo,m?.isMaterial?m:mat(m,op));
  o.name=n;o.userData.nome=n;g.add(o);return o;
}
const unidade=new T.SphereGeometry(1,36,24);
export function bola(g,n,p,r,c,op=1){
  let o=malha(g,n,unidade,c,op);
  o.position.copy(vet(p));o.scale.set(...(typeof r==='number'?[r,r,r]:r));return o;
}
export function lote(g,n,lista,c,op=1,div=12){
  const m=c?.isMaterial?c:mat(c,op);
  const o=new T.InstancedMesh(new T.SphereGeometry(1,div,Math.max(6,div-4)),m,lista.length);
  o.name=n;o.userData.nome=n;g.add(o);
  const tr=new T.Object3D();
  lista.forEach(([p,k,cor],i)=>{
    tr.position.copy(vet(p));tr.scale.set(...(typeof k==='number'?[k,k,k]:k));tr.updateMatrix();
    o.setMatrixAt(i,tr.matrix);if(cor!==undefined)o.setColorAt(i,new T.Color(cor));
  });
  return o;
}
export function tubo(g,n,points,r,c,op=1,seg=36,rad=12){
  const path=Array.isArray(points)?curva(points):points;
  return malha(g,n,new T.TubeGeometry(path,seg,r,rad,false),c,op);
}
export function ponte(g,n,a,b,r,c){
  const va=vet(a),vb=vet(b),d=vb.clone().sub(va);
  const ob=bola(g,n,va.clone().lerp(vb,.5),[r,d.length()/2+r*.33,r],c);
  ob.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return ob;
}
export function peleParam(g,n,u,v,form,c,op=1,fechada=false){
  const pos=new T.BufferAttribute(new Float32Array((u+1)*(v+1)*3),3),ix=[];
  const k=v+1;
  for(let i=0;i<u;i++)for(let j=0;j<v;j++){
    let a=i*k+j,b=a+k;ix.push(a,b,a+1,b,b+1,a+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',pos);geo.setIndex(ix);
  const obj=malha(g,n,geo,c?.isMaterial?c:mat(c,op,T.DoubleSide));
  obj.userData.refaz=fn=>{
    let h=0;
    for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
      const p=fn(i/u,j/v,i,j);
      pos.setXYZ(h++,p.x??p[0],p.y??p[1],p.z??p[2]);
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
    if(fechada){
      const m=geo.attributes.normal;
      for(let i=0;i<=u;i++){
        const a=i*k,b=a+v,l=V().fromBufferAttribute(m,a).add(V().fromBufferAttribute(m,b)).normalize();
        m.setXYZ(a,l.x,l.y,l.z);m.setXYZ(b,l.x,l.y,l.z);
      }
    }
    geo.computeBoundingSphere();
  };
  obj.userData.refaz(form);return obj;
}
export function fuso(g,n,pontos,larguras,profundidades,cor,op=1,ns=36,nt=20,ref=[0,0,1]){
  const pontosCurva=curva(pontos);
  const frame=pontosCurva.getPoints(ns).map((p,i)=>{
    const dir=pontosCurva.getTangent(i/ns);
    const a=V().crossVectors(dir,vet(ref)).normalize(),b=V().crossVectors(a,dir).normalize();
    return {p,a,b};
  });
  return peleParam(g,n,ns,nt,(u,v,i)=>{
    const {p,a,b}=frame[i];
    return p.clone().addScaledVector(a,interp(larguras,u)*Math.cos(tau*v)).addScaledVector(b,interp(profundidades,u)*Math.sin(tau*v));
  },cor,op,true);
}
export function canal(g,n,pts,r,ri,c,interior=col.canal,corte=.19,ref=[0,0,1],nseg=36){
  const path=Array.isArray(pts)?curva(pts):pts;
  const frames=path.getPoints(nseg).map((p,i)=>{
    const tang=path.getTangent(i/nseg),a=V().crossVectors(tang,vet(ref));
    if(a.length()<.0001)a.crossVectors(tang,V(1,0,0));
    a.normalize();
    return [p,a,V().crossVectors(a,tang).normalize()];
  });
  const pos=(i,v,t)=>{
    const [p,a,b]=frames[i],u=i/nseg,ang=tau*(corte*.5+(1-corte)*v);
    const rad=mix(interp(ri,u),interp(r,u),t);
    return p.clone().addScaledVector(a,Math.sin(ang)*rad).addScaledVector(b,Math.cos(ang)*rad);
  };
  const gg=grupo(g,n);
  for(const f of [0,1]) {
    peleParam(gg,n,nseg,28,(u,v,i)=>pos(i,v,f),f?c:interior);
    peleParam(gg,n,1,28,(u,v)=>pos(nseg*f,v,u),col.interno);
    if(corte)peleParam(gg,n,nseg,1,(u,v,i)=>pos(i,f,v),col.interno);
  }
  return gg;
}
export function arco(g,n,p,normal,r,esp,c,proporcao=1){
  const o=malha(g,n,new T.TorusGeometry(r,esp,12,52),c);
  o.position.copy(vet(p));o.quaternion.setFromUnitVectors(V(0,0,1),vet(normal).normalize());o.scale.y=proporcao;return o;
}
export function aparecer(g,alpha){
  g.traverse(o=>{
    if(!o.isMesh)return;
    if(o.userData.cabelo){o.visible=alpha>.6;return}
    const m=o.material;
    if(m.userData.alfa===undefined)m.userData.alfa=m.opacity;
    const op=alpha*m.userData.alfa;
    if(m.transparent!==(op<1)){m.transparent=op<1;m.depthWrite=op===1;m.needsUpdate=true}
    m.opacity=op;o.userData.ignorar=op<.32;
  });
  g.visible=alpha>.002;
}
export function soltar(g){
  const geos=new Set(),mats=new Set();
  g.traverse(o=>{if(o.isMesh){if(o.geometry!==unidade&&!o.userData.base)geos.add(o.geometry);mats.add(o.material);if(o.isInstancedMesh)o.dispose()}});
  geos.forEach(x=>x.dispose());mats.forEach(x=>{x.map?.dispose();x.alphaMap?.dispose();x.dispose()});
  g.removeFromParent();
}
export function pin(nome,p,lado=1){return {nome,p,lado}}
export function faixas(x,list){
  let k=0;
  for(let j=1;j<list.length;j++)if(x>=list[j][0])k=j;
  return list[k];
}
export function camera(alvo,dir,altura,largura=altura,up=[0,1,0]){
  return {alvo:vet(alvo),dir:vet(dir).normalize(),altura,largura,up:vet(up)};
}
