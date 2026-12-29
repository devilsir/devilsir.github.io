import {curvas,visual,halo} from './fluidos.js';
import {THREE as T} from './three-atlas.js';
import {V,pi,tau,s,mix,interp,grupo,col,mat,malha,bola,tubo,fuso,peleParam,lote,pin,aparecer} from './formas.js';

export function estado(t){
  const relaxa=s(t,.08,.35)*(1-s(t,.71,.9));
  const volume=curvas.erecao[1](t);
  const arterial=.22+.75*relaxa-.53*s(t,.40,.62)*(1-s(t,.73,.9));
  const saida=.51-.44*s(t,.25,.5)+.84*s(t,.715,.84)-.40*s(t,.89,.995);
  return {volume,arterial,saida,relaxa};
}

export function eixoPeniano(g){
  const raiz=grupo(g,'Tecido erétil'),interno=grupo(raiz),superficie=grupo(raiz),corte=grupo(raiz);
  const ns=54;
  const frames=Array.from({length:ns+1},()=>({p:V(),d:V(),t:V()}));
  const lateral=V(1,0,0);
  let volume=0,arterial=.22,saida=.51;
  function calcula(){
    let y=851,z=99;
    for(let i=0;i<=ns;i++){
      const u=i/ns;
      const a=mix(-.16-1.445*s(u,0,.36),.43-.16*u,volume);
      const f=frames[i];
      f.t.set(0,Math.sin(a),Math.cos(a));f.d.set(0,Math.cos(a),-Math.sin(a));
      if(i>0){y+=f.t.y*(70+63*volume)/ns;z+=f.t.z*(70+63*volume)/ns}
      f.p.set(0,y,z);
    }
  }
  calcula();
  function pos(u,x=0,d=0){
    const i=Math.floor(Math.min(ns-1,ns*u)),f=frames[i],h=frames[i+1],k=ns*u-i;
    return V(x,mix(f.p.y,h.p.y,k)+mix(f.d.y,h.d.y,k)*d,mix(f.p.z,h.p.z,k)+mix(f.d.z,h.d.z,k)*d);
  }
  const mallas=[];
  function capa(parent,nombre,from,to,x,d,r1,r2,material,ang=0,span=tau,seg=26){
    const fun=(u,v)=>{
      const a=ang+span*v;
      return pos(mix(from,to,u),x(u)+r1(u)*Math.cos(a),d(u)+r2(u)*Math.sin(a));
    };
    const obj=peleParam(parent,nombre,Math.ceil((to-from)*ns)+6,seg,fun,material,1,span===tau);
    mallas.push([obj,fun]);return obj;
  }
  const cero=()=>0,amplia=()=>1+.37*volume;
  const grosor=u=>(13.3-.95*u+2.2*(1-s(u,0,.21)))*amplia();
  const derma=mat(0xd99569,1,T.DoubleSide);
  capa(superficie,'Pele do pênis',0,.808,cero,cero,grosor,grosor,derma);
  capa(corte,'Pele em corte',0,.808,cero,cero,grosor,grosor,mat(0xe5aa81,1,T.DoubleSide),pi*.48,pi*1.08);
  const rG=u=>interp([10.2,13.3,13.6,13.0,12,10,7.5,4,1.3],u)*(1+volume*.285);
  capa(raiz,'Glande',.793,1,cero,()=>-1.1,rG,u=>rG(u)*.94,mat(0xcf766b,1,T.DoubleSide),0,tau,38);
  capa(raiz,'Coroa da glande',.793,.82,cero,()=>-1.1,u=>interp([10.4,12,13.6],u)*(1+volume*.285),u=>interp([10.1,11.8,13],u)*(1+volume*.285),mat(0xcd766e,1,T.DoubleSide));
  const cav=mat(0x9d4858,1,T.DoubleSide),alc=mat(0xf1c1a2,1,T.DoubleSide);
  const pontos=[];
  for(const sd of [-1,1]){
    const x=()=>sd*5.55*amplia(),d=()=>3.6*amplia(),rc=u=>(5.3+.55*volume)*amplia()*(1-.52*s(u,.89,1));
    const ar=()=>.53+.74*arterial;
    capa(interno,'Túnica albugínea',0,.862,x,d,u=>rc(u)+.46,u=>rc(u)+.65,alc,sd===1?1.41:0,sd===1?3.49:tau);
    capa(interno,'Corpo cavernoso '+(sd>0?'esquerdo':'direito'),0,.862,x,d,rc,u=>rc(u)*1.06,cav,sd===1?1.32:0,sd===1?3.63:tau);
    capa(interno,'Artéria cavernosa',0,.845,()=>x()+.52,d,ar,ar,mat(0xeb3933,1,T.DoubleSide),0,tau,10);
    fuso(interno,'Ramo do corpo cavernoso',[[sd*31,842,30],[sd*21,843,55],[sd*11,851,80],[sd*5.55,854.6,100]],[1.4,4.4,5.5,5.55],[1,4.6,5.6,5.8],0xa14e56);
    if(sd>0){
      for(let j=0;j<25;j++)for(let k of [-1,1]){
        const u=.025+j*.031;
        pontos.push([u,k,j]);
      }
    }
  }
  const lacunas=lote(interno,'Espaços sinusoidais dos corpos cavernosos',pontos.map(()=>[[0,0,0],1]),0xe14548,1,13);
  lacunas.frustumCulled=false;
  lacunas.material.roughness=.28;
  lacunas.material.transparent=true;lacunas.material.depthWrite=false;
  const sp=()=>5.22*(1+.2*volume);
  const dp=()=>-6.95*amplia();
  capa(interno,'Corpo esponjoso',0,.815,cero,dp,sp,u=>sp(u)*.88,mat(0xd58a84,1,T.DoubleSide),1.16,4.05);
  capa(interno,'Uretra esponjosa',0,1,cero,u=>mix(dp(),-1.4,s(u,.78,1)),()=>1.38,()=>1.45,mat(0xffcf83,1,T.DoubleSide),0,tau,12);
  fuso(interno,'Bulbo do pênis',[[0,840,37],[0,837,55],[0,843,80],[0,844,101]],[4,8,6,5.3],[4,8,6,5],0xc67574);
  tubo(interno,'Uretra',[[0,847,36],[0,839,52],[0,843,79],[0,844,101]],1.4,0xffcf83);
  capa(interno,'Veia dorsal profunda',.015,.807,()=>2.6,()=>10.5*amplia(),()=>.85+.58*saida,()=>.79+.52*saida,mat(0x426da9,1,T.DoubleSide),0,tau,14);
  const flechas=[];
  for(const venosa of [false,true])for(let j=0;j<7;j++){
    const c=new T.MeshBasicMaterial({color:venosa?0xa6eaff:0xffe4ad});
    const flecha=malha(interno,venosa?'Retorno venoso':'Entrada arterial',new T.ConeGeometry(1.27,3.45,9),c);
    flechas.push({flecha,venosa,j});
  }
  const meato=bola(raiz,'Meato uretral externo',[0,0,0],[.79,1.74,.58],0x793241);
  const tr=new T.Object3D();
  function anima(t,visao){
    const e=estado(t);
    volume=e.volume;arterial=e.arterial;saida=e.saida;
    const oculto=visao==='superficie';
    interno.visible=!oculto;
    superficie.visible=oculto;
    corte.visible=!oculto;
    calcula();
    for(const [o,fun] of mallas)if(o.parent.visible)o.userData.refaz(fun);
    meato.position.copy(pos(1,0,-1.12));meato.quaternion.setFromUnitVectors(V(0,0,1),frames[ns].t);
    if(oculto)return;
    cav.color.set(0x925368).lerp(new T.Color(0xba2946),volume);
    lacunas.material.color.set(0x974f66).lerp(new T.Color(0xf13e3c),volume);
    lacunas.material.opacity=(.54+.43*volume)*visual.opacidade.value;
    const onda=.5+.5*Math.sin(t*41);
    halo(lacunas,arterial*onda,0xff5948,.31);
    pontos.forEach(([u,k,j],i)=>{
      const f=frames[Math.round(ns*u)];
      const tamanho=.76+1.49*volume+.094*arterial*Math.sin(t*41-4*u);
      tr.position.copy(pos(u,7.02*amplia(),3.6*amplia()+k*(2.8+.68*volume)+Math.sin(j*13)*.25));
      tr.scale.set(tamanho,tamanho*.86,.78+1.1*volume);
      tr.quaternion.setFromUnitVectors(V(0,0,1),f.t);tr.updateMatrix();
      lacunas.setMatrixAt(i,tr.matrix);
    });
    lacunas.instanceMatrix.needsUpdate=true;
    const qa=t*1.8+1.12*s(t,.14,.5)+.42*s(t,.37,.75),qv=t*.05+.39*s(t,0,.33)+.82*s(t,.74,1);
    for(const {flecha,venosa,j} of flechas){
      flecha.visible=visual.setas;
      let u=((venosa?qv:qa)+j/7)%1;if(venosa)u=1-u;u=.045+u*.72;
      flecha.position.copy(pos(u,venosa?4.2:8.12*amplia(),(venosa?10.5:3.6)*amplia()));
      flecha.quaternion.setFromUnitVectors(V(0,1,0),frames[Math.round(u*ns)].t.clone().multiplyScalar(venosa?-1:1));
      flecha.scale.setScalar(venosa?.45+.86*saida:.63+.91*arterial);
    }
  }
  return {raiz,anima,pos,amplia};
}

export function transversal(g){
  const raiz=grupo(g);
  const anel=(nome,x,y,r,w,c,ry=1)=>{
    const o=malha(raiz,nome,new T.TorusGeometry(r,w,10,54),c);
    o.position.set(x,y,1.7);o.scale.y=ry;return o;
  };
  const disco=(nome,x,y,r,c,ry=1)=>{
    const o=malha(raiz,nome,new T.CylinderGeometry(r,r,2.8,54),c);
    o.rotation.x=pi/2;o.position.set(x,y,0);o.scale.z=ry;return o;
  };
  disco('Fáscia profunda do pênis',0,0,15.4,0xb86860,.938);
  anel('Pele',0,0,15.4,1.4,0xe6ae85,.938);
  const sin=[],arts=[],veias=[],esponja=[];
  for(const d of [-1,1]){
    const x=6.39*d;
    disco('Corpo cavernoso '+(d>0?'esquerdo':'direito'),x,3.15,6.1,0x88384c).position.z=.06;
    anel('Túnica albugínea',x,3.15,6.15,.57,0xffce9d);
    for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
      const X=1.6*j+.8*(k%2),Y=1.45*k,h=Math.hypot(X,Y);
      if(h>5.05||h<1.5)continue;
      sin.push(bola(raiz,'Sinusoides cavernosos',[x+X,3.15+Y,1.49],.5,0xa15161));
    }
    arts.push(bola(raiz,'Artéria cavernosa',[x,3.15,1.6],.87,0xff5240));
    for(let j=-1;j<2;j++){
      const a=pi/2+j*.6;
      veias.push(bola(raiz,'Vênulas subtunicais',[x+5.27*Math.cos(a),3.15+5.27*Math.sin(a),1.72],[.52,.47,.3],0x5898cc));
    }
  }
  disco('Corpo esponjoso',0,-7.7,5.22,0xd77972,.87).position.z=.07;
  anel('Corpo esponjoso',0,-7.7,5.19,.42,0xf7c6a1,.87);
  for(let i=0;i<25;i++){
    const a=tau*i/25,r=i%2===0?4.03:3.11;
    esponja.push(bola(raiz,'Sinusoides do corpo esponjoso',[r*Math.cos(a),-7.7+.84*r*Math.sin(a),1.54],.4,0xb96066));
  }
  disco('Lúmen da uretra',0,-7.7,1.5,0x512331).position.z=.18;
  anel('Uretra',0,-7.7,1.59,.43,0xffdc93,.69);
  bola(raiz,'Veia dorsal profunda',[0,10.88,1.65],[1.5,1.19,.65],0x4075b5);
  for(const d of [-1,1])bola(raiz,'Artéria dorsal',[d*2.7,11.31,1.77],.65,0xf74746);
  for(const o of [...sin,...esponja]){o.material.roughness=.25;o.material.transparent=true;o.material.depthWrite=false}
  function anima(t){
    const {volume,arterial,saida}=estado(t);
    for(const o of [...sin,...esponja])o.material.opacity=(.67+.33*volume)*visual.opacidade.value;
    raiz.scale.setScalar(.78+.30*volume);
    const cor=new T.Color(0xb96b73).lerp(new T.Color(0xff433b),volume);
    sin.forEach((o,i)=>{o.scale.setScalar(.32+.445*volume+.042*Math.sin(i*9));o.material.color.copy(cor)});
    const corEsponja=new T.Color(0xb96066).lerp(new T.Color(0xda4a4b),volume);
    esponja.forEach(o=>{o.scale.setScalar(.25+.25*volume);o.material.color.copy(corEsponja)});
    arts.forEach(o=>{o.scale.setScalar(.55+(.55+.09*Math.sin(41*t))*arterial);halo(o,arterial,0xff7468,.49)});
    veias.forEach(o=>o.scale.y=.12+saida*.54);
  }
  return {raiz,anima};
}
export const tagsCorte=[pin('Corpo cavernoso',[-7,4,2],-1),pin('Túnica albugínea',[8.5,8.8,2]),pin('Artéria cavernosa',[6.4,3.15,2]),pin('Veia dorsal',[0,10.88,2],-1),pin('Vênulas',[6.39,8.42,2]),pin('Uretra',[0,-7.7,2]),pin('Corpo esponjoso',[-4,-8.8,2],-1)];
export async function anatomiaMasculina(g){
  const raw=await globalThis.atlasBin('masculino');
  const cabecalho=new DataView(raw).getUint32(0,true);
  const j=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,cabecalho)));
  let offset=cabecalho+4;
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.6});
  for(const {nome,n,k} of j.lista){
    const p=new Uint16Array(raw,offset,n*4);offset+=n*8;
    const normal=new Int8Array(raw,offset,n*4);offset+=n*4;
    const c=new Uint8Array(raw,offset,n*4);offset+=n*4;
    const ix=new Uint32Array(raw,offset,k);offset+=k*4;
    const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);
    for(let i=0;i<n;i++)for(let a=0;a<3;a++){
      const t=4*i+a,h=3*i+a;
      P[h]=1000*mix(j.min[a],j.max[a],p[t]/65535);
      N[h]=normal[t]/127;C[h]=(c[t]/255)**2;
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(P,3));
    geo.setAttribute('normal',new T.BufferAttribute(N,3));
    geo.setAttribute('color',new T.BufferAttribute(C,3));
    geo.setIndex(new T.BufferAttribute(ix,1));
    malha(g,nome,geo,m);
  }
}
