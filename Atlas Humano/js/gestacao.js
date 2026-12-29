import {molhar,visual} from './fluidos.js';
import {THREE as T} from './three-atlas.js';
import {V,pi,tau,s,mix,interp,grupo,col,mat,malha,bola,tubo,ponte,fuso,canal,peleParam,lote,curva,pin} from './formas.js';

function criarFeto(g){
  const raiz=grupo(g,'Feto'),tom=0xf2ac86,face=0xf4b18b,membro=0xeea37c;
  const cab=grupo(raiz);
  cab.position.set(-.133,.453,.062);cab.rotation.z=.28;cab.rotation.y=.34;
  bola(cab,'Cabeça do feto',[.033,.034,0],[.292,.288,.252],tom);
  bola(cab,'Face do feto',[-.098,-.058,0],[.195,.196,.215],face);
  bola(cab,'Queixo',[-.18,-.173,0],[.077,.071,.113],face);
  bola(cab,'Nariz',[-.279,-.065,0],[.045,.041,.056],0xf8b594);
  tubo(cab,'Lábios',[[-.262,-.13,-.057],[-.284,-.133,0],[-.262,-.13,.057]],.011,0xc37767,1,14,7);
  for(const d of [-1,1]){
    bola(cab,'Orelha',[.024,-.061,.223*d],[.048,.069,.026],0xe38d76);
    bola(cab,'Pavilhão auricular',[.022,-.067,.243*d],[.021,.04,.01],0xc07260);
    tubo(cab,'Pálpebra',[[-.207,-.031,d*.153],[-.237,-.043,d*.134],[-.259,-.038,d*.103]],.009,0xbb7060,1,10,6);
  }
  ponte(raiz,'Pescoço',[.047,.32,.01],[.157,.135,.005],.138,tom);
  fuso(raiz,'Tronco do feto',[[.039,.335,.0],[.173,.184,0],[.217,-.062,0],[.152,-.315,0],[.08,-.415,0]],[.108,.168,.183,.177,.141],[.124,.174,.188,.202,.143],tom,1,42,26);
  bola(raiz,'Abdômen do feto',[.042,-.127,0],[.202,.223,.185],tom);
  bola(raiz,'Pelve do feto',[.078,-.361,0],[.195,.18,.191],membro);
  const bracos=[],pernas=[];
  for(const d of [-1,1]){
    const br=grupo(raiz);
    br.position.set(.11,.175,d*.144);bracos.push(br);
    const cot=V(-.207,-.194,d*.087),mao=V(-.37,.005,d*.016);
    bola(br,'Ombro',[0,0,0],.082,membro);
    ponte(br,'Braço',[0,0,0],cot,.074,membro);bola(br,'Cotovelo',cot,.066,membro);
    ponte(br,'Antebraço',cot,mao,.057,tom);
    bola(br,'Mão fetal',mao,[.061,.062,.043],tom);
    for(let j=0;j<4;j++)ponte(br,'Dedos da mão',mao.clone().add(V(-.024+j*.016,.025,d*.018)),mao.clone().add(V(-.06+j*.018,.087-.005*Math.abs(j-1.5),d*.023)),.011,tom);
    ponte(br,'Polegar',mao,mao.clone().add(V(.035,.066,d*.015)),.018,tom);
    const pe=grupo(raiz);
    pe.position.set(.037,-.351,d*.106);pernas.push(pe);
    const jo=V(-.31,.147,d*.083),to=V(-.158,-.14,d*.129);
    ponte(pe,'Coxa',[0,0,0],jo,.1,membro);bola(pe,'Joelho',jo,.082,tom);
    ponte(pe,'Perna',jo,to,.073,membro);
    bola(pe,'Tornozelo',to,.05,tom);
    ponte(pe,'Pé fetal',to,to.clone().add(V(-.138,-.025,0)),.053,tom);
    for(let k=0;k<5;k++)bola(pe,'Dedos do pé',to.clone().add(V(-.144-.006*Math.sin(k),-.03,d*(.037-.018*k))),.016-k*.0008,tom);
  }
  function atualiza(w){
    const precoce=1-s(w,10,27);
    cab.scale.setScalar(1+.23*precoce);
    bracos.forEach((a,i)=>{
      a.rotation.z=.095*Math.sin(w*1.56+i*2)-.09*precoce;
      pernas[i].rotation.z=.11*Math.sin(w*1.29+i*2.2)*(1-.6*s(w,29,40))+.02;
    });
  }
  return {raiz,atualiza};
}
function embriao(g){
  const o=grupo(g);
  const caminho=[[-.13,.205,.005],[.065,.239,0],[.191,.088,0],[.152,-.13,.016],[.042,-.23,.025],[-.111,-.183,0]];
  fuso(o,'Embrião',caminho,[.098,.126,.12,.1,.056,.008],[.11,.14,.127,.112,.077,.012],0xf6b18b);
  bola(o,'Região cefálica do embrião',[-.132,.136,.028],[.19,.169,.166],0xf6bd94);
  for(const d of [-1,1]){
    bola(o,'Broto do membro superior',[.0,.006,.09*d],[.057,.063,.049],0xe79f7f);
    bola(o,'Broto do membro inferior',[.036,-.133,.081*d],[.038,.044,.029],0xe79f7f);
  }
  bola(o,'Vesícula vitelínica',[-.212,-.166,0],.119,0xf3bd55,.89);
  tubo(o,'Ducto vitelino',[[-.16,-.142,0],[0,-.046,0],[.066,-.062,0]],.019,0xffd896);
  return o;
}

function placenta(g){
  const o=grupo(g);
  const m=V(-.78,.121,.023);
  o.position.copy(m);
  bola(o,'Placenta',[0,0,0],[.15,.387,.44],0xa6334f);
  const a=[];
  for(let j=0;j<50;j++){
    const f=2.39996*j,r=Math.sqrt(j/50);
    a.push([[.04*(1-r),.333*r*Math.sin(f),.395*r*Math.cos(f)],[.104,.07,.075],j%2?0xb9364b:0xc44658]);
  }
  lote(o,'Cotilédones da placenta',a,0xffffff,1,10);
  for(let i=0;i<11;i++){
    const b=i*tau/11;
    const v=r=>[.169-r*r*.115,.34*r*Math.cos(b+.25*r),.4*r*Math.sin(b+.25*r)];
    tubo(o,'Vasos da placenta',[v(0),v(.45),v(.81),v(.95)],i%2?.009:.012,i%2?0x922339:0xf48876,1,14,6);
  }
  return o;
}

function cordao(g){
  const raiz=grupo(g),n=58;
  const forma=(u,v)=>[u,v,0];
  const revest=peleParam(raiz,'Cordão umbilical',n,10,forma,0xffdec5,.55,true);
  const vasos=[0x3d6dad,0x3d6dad,0xc64f53].map((c,i)=>peleParam(raiz,i<2?'Artéria umbilical':'Veia umbilical',n,8,forma,c,1,true));
  const caminhos=vasos.map((o,k)=>{
    o.material.transparent=true;o.material.depthWrite=false;o.material.opacity=.67;
    return Array.from({length:10},()=>{
      const seta=malha(raiz,'Fluxo no cordão',new T.ConeGeometry(1,2.6,8),mat(k===2?0xffdd96:0xaaf1ff));
      seta.userData.ignorar=true;
      return seta;
    });
  });
  function atualiza(fim,r,inicio,t){
    const traj=curva([inicio,[-.52,.07,.21],[-.375,-.169,.36],[-.198,-.071,.415],[-.22,.122,.322],[fim.x-.066,fim.y+.042,.225],fim]);
    const pts=traj.getPoints(n);
    const {normals,binormals}=traj.computeFrenetFrames(n,false);
    const perto=(i,v,rx,b=0)=>pts[i].clone().addScaledVector(normals[i],Math.cos(tau*v)*rx+Math.cos(b)*r*.405).addScaledVector(binormals[i],Math.sin(tau*v)*rx+Math.sin(b)*r*.405);
    revest.userData.refaz((u,v,i)=>pts[i].clone().addScaledVector(normals[i],Math.cos(tau*v)*r).addScaledVector(binormals[i],Math.sin(tau*v)*r));
    vasos.forEach((ob,k)=>{
      const centro=i=>perto(i,0,0,tau*(i/n*2.9+k/3));
      ob.userData.refaz((u,v,i)=>perto(i,v,r*(k===2?.415:.32),tau*(u*2.9+k/3)));
      caminhos[k].forEach((o,j)=>{
        o.visible=visual.setas&&t>.145;
        const u=(t*2.84+j*.1)%1,p=(k===2?u:1-u)*(n-1);
        const i=Math.floor(p),a=centro(i),b=centro(i+1);
        o.position.copy(a).lerp(b,p-i);
        o.scale.setScalar(r*.39);
        o.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize().multiplyScalar(k===2?1:-1));
      });
    });
  }
  return {raiz,atualiza};
}

export function gestacao(g){
  const raiz=grupo(g), saco=grupo(raiz);
  const paredes=[];
  const parede=(nome,c,fn,op=1)=>{
    const geom=peleParam(saco,nome,40,60,(u,v)=>[u,v,0],c,op);
    paredes.push([geom,fn]);return geom;
  };
  const placenta3=placenta(saco),embr=embriao(saco),feto=criarFeto(saco),fio=cordao(saco);
  const colo=grupo(raiz);
  canal(colo,'Colo do útero',[[0,885,1],[0,903,4],[0,916,8]],[10.2,11,13],[1.35,1.2,1.1],0xd9877c,0x893746,.38);
  canal(colo,'Canal vaginal',[[0,815,37],[0,845,29],[0,886,2]],[9.8,10.5,12.5],[6.7,8.3,10.1],0xc2676c,0x99374b,.34);
  let q=.25;
  function uterino(u,v,esp){
    const a=pi*(.395+1.21*v),h=1.0-2*u;
    const raio=Math.pow(Math.max(0,1-h*h),.47)*(1+.091*h*(1-q));
    const x=Math.sin(a)*raio,y=h,z=raio*Math.cos(a)-(.28+.67*q)*u**4.5;
    return [x*esp,y*esp,z*esp-.45*(1-esp)];
  }
  parede('Parede do útero',0xc94759,(u,v)=>uterino(u,v,1));
  parede('Decídua',0xe88178,(u,v)=>uterino(u,v,.926));
  for(const lado of [0,1]){
    parede('Miométrio em corte',0xef8c82,(u,v)=>uterino(u,lado,1-.064*v));
    parede('Revestimento uterino',0xfbb6a3,(u,v)=>uterino(u,lado,.937-.019*v));
  }
  const amnio=bola(saco,'Bolsa amniótica',[0,0,0],[.873,.891,.88],0x69cadd,.105);
  amnio.userData.ignorar=true;
  const meio=molhar(amnio,0x68d9f2,.142,.32);
  const ves=bola(saco,'Saco gestacional',[-.33,.17,.01],.4,0x93d4de,.23);ves.userData.ignorar=true;
  // partículas suspensas no líquido e o batimento do coração fetal, cerca de 140 por minuto
  const flocos=Array.from({length:42},(_,i)=>({a:i*2.39996,h:1-2*(i+.5)/42,r:.60+.24*((i*.618)%1),v:.05+.05*((i*.377)%1)}));
  const suspenso=new T.InstancedMesh(new T.SphereGeometry(1,8,6),mat(0xe9fbff,.62),flocos.length),tr=new T.Object3D();
  suspenso.name='Partículas do líquido amniótico';suspenso.userData.ignorar=true;suspenso.frustumCulled=false;suspenso.renderOrder=4;saco.add(suspenso);
  const peito=bola(feto.raiz,'Coração fetal',[.075,.10,.155],[.052,.060,.03],0xd6404a);peito.material.emissive.setHex(0xff4a3c);
  const cedo=bola(embr,'Coração do embrião',[.02,.07,.13],[.045,.05,.03],0xd6404a);cedo.material.emissive.setHex(0xff4a3c);
  function viver(t){
    const b=(t*2.33)%1,k=Math.exp(-(((b-.16)/.08)**2))+.45*Math.exp(-(((b-.42)/.08)**2));
    peito.scale.set(.052*(1+.22*k),.060*(1+.22*k),.03*(1+.3*k));cedo.scale.set(.045*(1+.2*k),.05*(1+.2*k),.03*(1+.3*k));
    peito.material.emissiveIntensity=.15+.75*k;cedo.material.emissiveIntensity=.15+.75*k;
    suspenso.visible=semana>=10.5;
    if(suspenso.visible){
      flocos.forEach((f,i)=>{const a=f.a+t*f.v,h=f.h+.05*Math.sin(t*.31+i),q=Math.sqrt(Math.max(0,1-h*h))*f.r;tr.position.set(q*Math.cos(a),h*f.r,Math.abs(q*Math.sin(a))*.8);tr.scale.set(.0072,.0072*saco.scale.x/saco.scale.y,.0072).multiplyScalar(.7+.6*((i*.51)%1));tr.updateMatrix();suspenso.setMatrixAt(i,tr.matrix)});
      suspenso.instanceMatrix.needsUpdate=true;
    }
  }
  let semana=4,escala=1;
  function anima(t){
    semana=4+36*t;
    q=s(semana,5,40);
    const tx=interp([32,35,42,56,70,83,99,110,116,119],t);
    const ty=interp([31,41,52,69,88,111,128,143,154,161],t);
    const tz=interp([24,33,44,53,67,79,91,99,107,110],t);
    escala=ty;
    saco.position.set(0,907+ty,18+96*q);
    saco.scale.set(tx,ty,tz);
    for(const [ob,fn] of paredes)ob.userData.refaz(fn);
    const inicio=s(semana,4,11);
    const centro=V(-.385*(1-inicio),.19*(1-inicio),0);
    ves.visible=semana<11;ves.scale.setScalar(.126+.69*inicio);ves.position.copy(centro);
    amnio.visible=semana>=10.5;meio(t,.1+.058*s(t,.14,.71));
    placenta3.scale.setScalar(.18+.81*s(semana,5,22));placenta3.position.y=.18-.06*inicio;
    placenta3.position.x=-.91+.13*placenta3.scale.x;
    embr.visible=semana<10.3;embr.position.copy(centro);
    embr.scale.setScalar(.04+1.18*s(semana,4,10.5));
    const k=interp([.0,.29,.51,.65,.71,.81,.91,.99,1.02,1.03],t);
    feto.raiz.visible=!embr.visible;
    feto.raiz.scale.set(k*1.12,k,k*1.1);
    feto.raiz.position.set(.046,.002,0);
    feto.raiz.rotation.z=-.1+pi*s(semana,24,34)+.087*Math.sin(t*14.7);
    feto.atualiza(semana);
    fio.raiz.visible=semana>=6.4;
    const ins=embr.visible?centro.clone().add(V(.006,-.038,.07)):V(-.157*k,-.122*k,.045*k).applyQuaternion(feto.raiz.quaternion).add(feto.raiz.position);
    if(fio.raiz.visible)fio.atualiza(ins,.021+.027*s(semana,6,21),placenta3.position.clone().add(V(.14*placenta3.scale.x,0,0)),t);
  }
  const ponto=(x,y,z)=>V(x,y,z).multiply(saco.scale).add(saco.position);
  function nomes(){
    const f=feto.raiz.visible;
    const nome=f?'Feto':'Embrião';
    const alvo=f?feto.raiz.position.clone().add(V(-.117,.453,.07).multiply(feto.raiz.scale).applyQuaternion(feto.raiz.quaternion)):embr.position.clone();
    const lista=[pin(nome,ponto(...alvo.toArray())),pin(semana<10?'Placenta em formação':'Placenta',ponto(placenta3.position.x+.05*placenta3.scale.x,placenta3.position.y,.08),-1),pin('Parede uterina',ponto(.61,.74,.18)),pin('Colo do útero',[0,898,3],-1)];
    if(semana>=6.4)lista.push(pin('Cordão umbilical',ponto(-.37,-.16,.37),-1));
    if(semana>12)lista.push(pin('Líquido amniótico',ponto(.57,-.27,.27)));
    return lista;
  }
  anima(0);
  return {raiz,anima,viver,nomes,centro:()=>saco.position.clone(),raio:()=>escala};
}
