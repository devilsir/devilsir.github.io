import {visual,liquido} from './fluidos.js';
import {THREE as T} from './three-atlas.js';
import {V,vet,s,mix,pi,tau,interp,sat,curva,grupo,canal,malha,mat,bola,tubo,lote,peleParam,camera,pin,faixas,fuso} from './formas.js';
export {fuso,T,V,vet,s,mix,pi,tau,interp,sat,curva,grupo,canal,malha,mat,bola,tubo,lote,peleParam,camera,pin,faixas};
export const aqua=0x49cad8,ouro=0xffc453,salvia=0x84cf69,rosa=0xcd6767,marrom=0x995842;
export const fase=(t,a,b)=>sat((t-a)/(b-a));
export const janela=(t,a,b,c,d)=>s(t,a,b)*(1-s(t,c,d));
export const gauss=x=>Math.exp(-x*x);
export const lado=(n,x,y,z=0)=>pin(n,[x,y,z],-1);
export const dir=(n,x,y,z=0)=>pin(n,[x,y,z]);
export const trilha=pts=>{const c=pts.isCurve||pts.getPointAt?pts:curva(pts);c.arcLengthDivisions=350;return c};
export function fluxo(g,nome,pts,cor,r=1.4,quant=9,fator=1,seta=false){
  const path=trilha(pts);
  const m=mat(cor,1,T.DoubleSide);m.emissive.set(cor);m.emissiveIntensity=.23;
  const geo=seta?new T.LatheGeometry([[.001,-1.8],[.37,-1.8],[.37,-.15],[1.01,-.14],[.012,1.72]].map(([x,y])=>new T.Vector2(x*r,y*r)),10):new T.SphereGeometry(r,12,8);
  m.roughness=.31;
  const ob=new T.InstancedMesh(geo,m,quant);g.add(ob);ob.name=nome;ob.userData.ignorar=true;ob.frustumCulled=false;
  if(seta){m.transparent=true;m.opacity=.95;m.depthWrite=false;m.forceSinglePass=true;ob.renderOrder=5}
  const tr=new T.Object3D(),eixo=V(0,1,0);
  const ponta=Math.min(.09,.32/Math.max(1,quant*.6));
  return (tempo,a=0,b=1,escala=1,volta=false)=>{
    ob.visible=(!seta||visual.setas)&&escala>.001&&b>a;
    if(!ob.visible)return;
    let k=0;
    for(let i=0;i<quant;i++){
      const z=tempo*fator+i/quant,u=volta?1-(z-Math.floor(z)):z-Math.floor(z);
      if(u<a||u>b)continue;
      const p=path.getPointAt(u);
      tr.position.copy(p);
      // nasce e some aos poucos nas pontas do trajeto
      const borda=s(u,a-.001,a+ponta)*(1-s(u,b-ponta,b+.001));
      tr.scale.setScalar(Math.max(.001,escala*(.79+.21*Math.cos(7*i))*borda));
      if(seta)tr.quaternion.setFromUnitVectors(eixo,path.getTangentAt(u).multiplyScalar(volta?-1:1));
      tr.updateMatrix();ob.setMatrixAt(k++,tr.matrix);
    }
    ob.count=k;ob.instanceMatrix.needsUpdate=true;
  };
}
export function via(g,nome,pts,raios,cor,dentro=0x843645,abertura=.36,ref=[0,0,1],tam=74){
  const path=trilha(pts),rs=typeof raios==='number'?[raios,raios]:raios;
  const bases=path.getSpacedPoints(tam).map((p,i)=>{
    const t=path.getTangentAt(i/tam);
    let x=V().crossVectors(t,vet(ref));if(x.length()<.001)x.crossVectors(t,V(1,0,0));
    x.normalize();const y=V().crossVectors(x,t).normalize();
    return {p,z:p.z,x,y,r:interp(rs,i/tam),f:1};
  });
  const gg=grupo(g,nome);
  const ponto=V();
  const calc=(i,v,rad)=>{
    const e=bases[i],a=pi*(abertura+2*v*(1-abertura)),r=e.r*e.f*rad;
    return ponto.copy(e.p).addScaledVector(e.x,r*Math.sin(a)).addScaledVector(e.y,r*Math.cos(a));
  };
  const pares=[];
  const faz=(u,v,fn,c)=>{
    const o=peleParam(gg,nome,u,v,fn,c);
    const attr=new T.BufferAttribute(new Float32Array((u+1)*(v+1)*3).fill(1),3);
    o.geometry.setAttribute('color',attr);
    o.material.vertexColors=true;o.material.roughness=.46;
    o.userData.parede=true;
    pares.push([o,fn,u,v,attr,new T.Color(c)]);
  };
  for(const l of [0,1]){
    faz(tam,20,(u,v,i)=>calc(i,v,l?1:.78),l?cor:dentro);
    faz(tam,1,(u,v,i)=>calc(i,l,.78+.22*v),0xffbaa0);
    faz(1,20,(u,v)=>calc(tam*l,v,.78+.22*u),0xffc5aa);
  }
  // Refaz só as fileiras a..b da malha, com a normal tirada das vizinhas. É o que mantém a digestão fluida.
  const du=V(),dv=V(),nm=V();
  const trecho=(o,fn,v,a,b)=>{
    const pos=o.geometry.attributes.position,nor=o.geometry.attributes.normal,P=pos.array,N=nor.array,k=v+1;
    for(let i=a;i<=b;i++)for(let j=0;j<=v;j++){const p=fn(i/tam,j/v,i,j),q=3*(i*k+j);P[q]=p.x;P[q+1]=p.y;P[q+2]=p.z}
    for(let i=Math.max(0,a-1);i<=Math.min(tam,b+1);i++)for(let j=0;j<=v;j++){
      const c=3*(Math.min(tam,i+1)*k+j),d=3*(Math.max(0,i-1)*k+j),e=3*(i*k+Math.min(v,j+1)),f=3*(i*k+Math.max(0,j-1)),q=3*(i*k+j);
      du.set(P[c]-P[d],P[c+1]-P[d+1],P[c+2]-P[d+2]);dv.set(P[e]-P[f],P[e+1]-P[f+1],P[e+2]-P[f+2]);
      nm.crossVectors(du,dv).normalize();N[q]=nm.x;N[q+1]=nm.y;N[q+2]=nm.z;
    }
    pos.needsUpdate=nor.needsUpdate=true;
  };
  // fora do tubo a onda não altera nada: a malha descansa até a próxima passagem
  let repouso=false,antes=[0,tam];const alvo=new T.Color(0xff562e);
  return {path,gg,onda:(centro,larg=.052,ampl=.36,expande=.1,deslocar=null)=>{
    const fora=!deslocar&&(centro<-3*larg||centro>1+5*larg);
    if(fora&&repouso)return;
    repouso=fora;
    for(let i=0;i<=tam;i++){
      const a=(i/tam-centro)/larg;
      bases[i].tensao=visual.realce?sat(1.6*ampl*gauss(a+1.58)+Math.max(0,-expande)*gauss(a)):0;
      if(deslocar)bases[i].p.z=bases[i].z+deslocar(i/tam);
      bases[i].f=1-ampl*gauss(a+1.58)+expande*gauss(a);
    }
    const agora=deslocar?[0,tam]:[Math.max(0,Math.floor((centro-4.6*larg)*tam)),Math.min(tam,Math.ceil((centro+3*larg)*tam))];
    const de=Math.max(0,Math.min(agora[0],antes[0])),ate=Math.min(tam,Math.max(agora[1],antes[1]));antes=agora;
    if(ate<de)return;
    for(const [o,fn,u,v,attr,cor] of pares){
      if(u===1){if(de===0||ate===tam)o.userData.refaz(fn)}else trecho(o,fn,v,de,ate);
      for(let i=u===1?0:de;i<=(u===1?1:ate);i++){
        const a=u===1?0:bases[i].tensao,r=mix(1,alvo.r/cor.r,a),g=mix(1,alvo.g/cor.g,a),b=mix(1,alvo.b/cor.b,a);
        for(let j=0;j<=v;j++)attr.setXYZ(i*(v+1)+j,r,g,b);
      }
      attr.needsUpdate=true;
    }
  }};
}export function pacote(g,nome,pts,cor,r,n=15,ext=.12){
  const path=trilha(pts);
  const fluido=nome==='Quimo'||nome==='Conteúdo intestinal';
  const m=fluido?liquido(cor,.86,.53):mat(cor,1,T.DoubleSide);
  if(!fluido)m.roughness=.58;
  const anel=20,ns=n*2,planos=[];
  let centro=0,escala=1;
  const ref=V(0,0,1);
  function mover(){
    const limite=path.getLength(),ponta=Math.min(.44,r/Math.max(1,limite*ext));
    for(let i=0;i<=ns;i++){
      const u=i/ns,dist=centro+(u-.5)*ext,q=sat(dist),p=path.getPointAt(q),t=path.getTangentAt(q);
      const x=V().crossVectors(t,Math.abs(t.z)>.96?V(0,1,0):ref).normalize();
      const y=V().crossVectors(t,x).normalize();
      const f=sat(Math.min(1,u/ponta,(1-u)/ponta));
      const j=Math.sqrt(f*(2-f))*(1+.075*Math.sin(21*u+centro*22)+.054*Math.cos(9*u));
      const b=r*escala*j*s(dist,-.01,.025)*(1-s(dist,.978,1.01));
      planos[i]={p,x:x.multiplyScalar(b),y:y.multiplyScalar(b)};
    }
  }
  const perfil=(u,v,i)=>{
    const {p,x,y}=planos[i],a=tau*v;
    return p.clone().addScaledVector(x,Math.cos(a)).addScaledVector(y,Math.sin(a));
  };
  mover();
  const o=peleParam(g,nome,ns,anel,perfil,m,1,true);
  if(fluido)o.renderOrder=2;
  return (v,k=1)=>{
    centro=v;escala=k;
    o.visible=k>.005&&v<1+ext*.5&&v>-ext*.5;
    if(o.visible){
      mover();o.userData.refaz(perfil);
      if(fluido)m.uniforms.fase.value=v*47;
      if(nome==='Resíduos em compactação')m.color.setHex(0xd09248).lerp(new T.Color(0x8f5135),s(v,.11,.94));
    }
  };
}
// Ventre muscular: feixes em fuso que se unem em tendões nas duas pontas.
export function ventre(g,nome,centro,meia,alt,feixes=9,tons=[0xb5443f,0xc9584f,0xa83a39]){
  const m=grupo(g);m.position.copy(vet(centro));
  for(let i=0;i<feixes;i++){
    const a=feixes>1?i/(feixes-1)*2-1:0,y=a*alt*.74,z=Math.cos(a*1.45)*alt*.42+(i%2?.5:-.5),r=alt*(1.62/feixes+.10);
    fuso(m,nome,[[-meia,y*.16,0],[-meia*.62,y*.84,z*.8],[0,y,z],[meia*.62,y*.84,z*.8],[meia,y*.16,0]],[.35,r*.82,r,r*.82,.35],[.35,r*.95,r*1.2,r*.95,.35],tons[i%tons.length],1,26,12);
  }
  for(const d of [-1,1]){
    const td=fuso(m,'Tendão',[[d*meia*.80,0,alt*.10],[d*meia*1.02,0,0],[d*(meia+7),0,0]],[.4,alt*.20,alt*.13],[.3,alt*.12,alt*.10],0xeee0cb,1,14,12);td.userData.tendao=true;
  }
  return m;
}
// Bloco de cantos macios, no lugar da caixa reta.
export function bloco(g,n,p,[l,h,e],c,op=1,raio=2.4){
  const r=Math.min(raio,l*.42,h*.42),b=Math.min(r*.55,e*.2),x=l/2-b,y=h/2-b,q=Math.max(.05,r-b),f=new T.Shape();
  f.moveTo(-x+q,-y);f.lineTo(x-q,-y);f.quadraticCurveTo(x,-y,x,-y+q);f.lineTo(x,y-q);f.quadraticCurveTo(x,y,x-q,y);f.lineTo(-x+q,y);f.quadraticCurveTo(-x,y,-x,y-q);f.lineTo(-x,-y+q);f.quadraticCurveTo(-x,-y,-x+q,-y);
  const geo=new T.ExtrudeGeometry(f,{depth:e-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:8});
  geo.translate(0,0,-(e-2*b)/2);const o=malha(g,n,geo,c,op);o.position.copy(vet(p));return o;
}
// Lâmina recortada por um contorno fechado, com borda arredondada.
export function lamina(g,n,contorno,esp,c,op=1,chanfro=1.1){
  const f=new T.Shape(contorno.map(([x,y])=>new T.Vector2(x,y))),geo=new T.ExtrudeGeometry(f,{depth:esp,bevelEnabled:true,bevelSize:chanfro,bevelThickness:chanfro,bevelSegments:4,curveSegments:4});
  geo.translate(0,0,-esp/2);return malha(g,n,geo,c,op);
}
export function organo(g,nome,perfil,cor,op=1){
  const es=perfil.map(([x,y,z,a,b])=>V(x,y,z)),p=curva(es),r=curva(perfil.map(([x,y,z,a,b])=>V(a,b,0)));
  return peleParam(g,nome,52,42,(u,v)=>{
    const a=p.getPoint(u),b=r.getPoint(u);
    return [a.x+b.x*Math.cos(tau*v),a.y,a.z+b.y*Math.sin(tau*v)];
  },cor,op,true);
}
export function aula(vistas,mover,nota,seguir=false){
  let modo=0,t=0;
  const campo=i=>typeof vistas[modo][i]==='function'?vistas[modo][i](t):vistas[modo][i];
  return {mudar:m=>{modo=m;vistas.forEach(([g],i)=>{if(g)g.visible=g===vistas[modo][0]})},
    animar:u=>{t=u;mover(t,modo)},cameraAtual:()=>campo(1),marcas:()=>campo(2),nota:()=>typeof nota==='function'?nota(modo):nota,seguir,mesmoPalco:(a,b)=>vistas[a]?.[0]===vistas[b]?.[0]};
}
export const frontal=(p,h,w,dir=[.08,.03,1])=>camera(p,dir,h,w);
export function anel(g,n,p,normal,r,esp,c){
  const o=malha(g,n,new T.TorusGeometry(r,esp,10,42),c);
  o.position.copy(vet(p));o.quaternion.setFromUnitVectors(V(0,0,1),vet(normal).normalize());return o;
}
