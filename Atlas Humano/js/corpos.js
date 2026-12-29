import {THREE as T, GLTFLoader} from './three-atlas.js';
import {campoFem,feminizar,peleExposta,seio,materialPele,materialOlho,prepararOlho,materialVidro} from './figura.js';
import {marcarCouro,cabeleira} from './cabelo.js';
import {PARTES_DO_TRONCO} from './roupas.js';
import {luzFios} from './luz.js';
import {fluxo} from './fluxos.js';
import {halo} from './fluidos.js';
import {V, grupo, malha, bola, tubo, lote, fuso, canal, peleParam, col, mat, s, tau, pi, interp, pin, aparecer} from './formas.js';

let dados;
export async function prepararCorpo(){
  if(dados)return;
  const glb=new GLTFLoader();
  const modelo=globalThis.atlasBin?await glb.parseAsync(await globalThis.atlasBin(), ''):await glb.loadAsync('./Pele-Anatomica.glb');
  dados=[];
  modelo.scene.traverse(o=>{
    if(!o.isMesh)return;
    const nome=o.userData.nome||o.name;
    const geo=o.geometry;
    geo.scale(1000,1000,1000);
    geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');
    if(nome==='Pele')marcarCouro(geo);
    dados.push([nome,geo]);
  });
}

const g=x=>Math.exp(-x*x);
const cache=new Map();
function daFigura(nome,base,fem){
  const olho=/^Olho/.test(nome);
  if(olho&&!base.attributes.direcao)prepararOlho(base,nome.endsWith('direito')?-1:1);
  if(!fem)return base;
  if(!cache.has(nome))cache.set(nome,feminizar(base.clone(),'pele'));
  return cache.get(nome);
}
const intimas=['Pênis','Glande'];
export function corpo(pai,fem=false,dinamico=false){
  const raiz=grupo(pai,'Superfície corporal');
  const m=materialPele(1,{},fem),olhos=materialOlho();
  let pele, original;
  for(const [nome,base] of dados){
    if(intimas.includes(nome)||fem&&nome==='Escroto')continue;
    let geo=daFigura(nome,base,fem);
    const muda=dinamico&&nome==='Pele';
    if(muda){geo=geo.clone();original=geo.attributes.position.array.slice()}
    const o=malha(raiz,nome,geo,nome.startsWith('Olho')?olhos:m);
    o.userData.base=!muda;
    if(muda)pele=o;
    if(nome==='Pele')cabeleira(raiz,geo,fem,luzFios);
  }
  if(fem){
    for(const lado of [-1,1]){
      const xc=lado*76,yc=1204;
      peleParam(raiz,'Aréola',14,56,(u,v)=>{
        const x=xc+16.6*u*Math.cos(v*tau),y=yc+16*u*Math.sin(v*tau);
        return [x,y,seio(x,y)+1.2+1.4*(1-u*u)];
      },0xb96851,1,true);
      bola(raiz,'Mamilo',[xc,yc,seio(xc,yc)+2],[5.9,6.3,5.5],0xad5349);
    }
  }
  let ultimo=-1;
  function barriga(t){
    if(!pele||Math.abs(t-ultimo)<.001)return;
    ultimo=t;
    const pos=pele.geometry.attributes.position,a=pos.array;
    const centro=959+76*t;
    for(let i=0;i<a.length;i+=3){
      const x=original[i],y=original[i+1],z=original[i+2];
      if(y<810||y>1260||Math.abs(x)>176)continue;
      const f=s(z,9,108)*s(Math.abs(x),166,103)*s(y,810,895)*s(y,1250,1170);
      const perfil=(x/(97+65*t))**2+((y-centro)/(103+89*t))**2;
      a[i+2]=z+154*t*f*Math.pow(Math.max(0,1-perfil),1.18);
      a[i]=x*(1+.112*t*g((y-centro)/126)*s(z,-66,35)*s(Math.abs(x),172,135));
    }
    pos.needsUpdate=true;pele.geometry.computeVertexNormals();pele.geometry.computeBoundingSphere();
  }
  return {raiz,barriga};
}
export const malhasDoTronco=fem=>dados.filter(([n])=>PARTES_DO_TRONCO.includes(n)).map(([n,b])=>daFigura(n,b,fem));
// A mesma escultura, só com o que a roupa deixa à mostra.
export function corpoVestido(pai,fem){
  const raiz=grupo(pai,'Superfície corporal'),m=materialPele(1,{},fem),olhos=materialOlho();
  for(const [nome,base] of dados){
    const olho=nome.startsWith('Olho');
    if(nome!=='Pele'&&!olho)continue;
    const geo=daFigura(nome,base,fem);
    if(olho){malha(raiz,nome,geo,olhos).userData.base=true;continue}
    const k='vestida'+fem;
    if(!cache.has(k)){const e=peleExposta(base,1,fem);const n=fem?geo.clone():base.clone();n.setIndex(e.index);cache.set(k,n)}
    malha(raiz,nome,cache.get(k),m).userData.base=true;
    cabeleira(raiz,geo,fem,luzFios);
  }
  return raiz;
}
// No vidro a cavidade da boca apareceria por transparência: sai tudo que olha para dentro dela.
function semCavidade(geo,k){
  if(cache.has(k))return cache.get(k);
  const p=geo.attributes.position,n=geo.attributes.normal,ix=geo.index.array,fica=[];
  const dentro=i=>{
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    return Math.abs(x)<50&&y>1462&&y<1562&&z>36&&z<151&&-x*n.getX(i)+(1512-y)*n.getY(i)+(104-z)*n.getZ(i)>0;
  };
  for(let i=0;i<ix.length;i+=3)if(!(dentro(ix[i])&&dentro(ix[i+1])&&dentro(ix[i+2])))fica.push(ix[i],ix[i+1],ix[i+2]);
  const g=geo.clone();g.setIndex(fica);cache.set(k,g);return g;
}
// Contorno de vidro em volta dos órgãos. Fica fora dos toques e dos ajustes de opacidade.
export function vidro(pai,fem,faixa=null,forca=.62,ate=null){
  const raiz=grupo(pai,'Silhueta'),m=materialVidro(undefined,forca);
  if(faixa)m.uniforms.faixa.value.set(...faixa);
  if(ate)m.uniforms.ate.value.set(...ate);
  for(const [nome,base] of dados){
    if(!['Pele','Região glútea direita','Região glútea esquerda','Períneo','Sulco interglúteo','Ânus'].includes(nome))continue;
    const geo=daFigura(nome,base,fem);
    const o=malha(raiz,'Silhueta',nome==='Pele'?semCavidade(geo,'vidro'+fem):geo,m);
    o.userData.base=o.userData.ignorar=true;o.renderOrder=9;
  }
  return raiz;
}
export function vulva(g){
  const ext=grupo(g,'Vulva');
  const nivel=z=>interp([820.8,820.0,820.0,820.4,820.9,822,824,827,833,840],(z-10)/90);
  const centro=peleParam(ext,'Vestíbulo da vagina',44,32,(u,v)=>{
    const z=15+u*66,x=(v-.5)*26*Math.sin(pi*u)**.46;
    return [x,nivel(z)-3.6-.015*x*x,z];
  },0xd57c6d);
  for(const sd of [-1,1]){
    const lado=sd>0?'esquerdo':'direito';
    const prega=(nome,maior)=>{
      const inicio=maior?8:15,fim=maior?96:86;
      const t=peleParam(ext,nome+' '+lado,62,28,(u,v)=>{
        const z=inicio+u*(fim-inicio);
        const forma=Math.sin(pi*u)**.61;
        const largura=maior?10:3.5;
        const eixo=maior?19:10.5;
        const x=sd*(eixo*forma+forma*largura*Math.cos(v*tau)+.75*Math.sin(u*12)*forma);
        const y=nivel(z)-(maior?3.7:7.1)*forma+(maior?11:6.3)*forma*Math.sin(v*tau)-(maior?0:.88*Math.sin(20*u))*forma;
        return [x,y,z];
      },maior?0xd18b66:0xc96960,1,true);
      return t;
    };
    prega('Grande lábio',true);prega('Pequeno lábio',false);
    fuso(ext,'Prepúcio do clitóris',[[sd*6,814,69],[sd*5,811.5,77],[sd*2.2,814,82],[0,818,85]],[.35,2.2,3.4,1],[.5,3.1,3.5,1.1],0xc3765d,1,24,14,[0,1,0]);
  }
  bola(ext,'Glande do clitóris',[0,812.8,74.3],[3.3,3.1,4.1],0xb75455);
  for(const [nome,z,xr,zr] of [['Óstio vaginal',37,7.3,10.5],['Óstio externo da uretra',59,1.9,2.4]]){
    const y=nivel(z)-3.6;
    peleParam(ext,nome,14,40,(u,v)=>{
      const a=tau*v,xx=xr*u*Math.cos(a),zz=zr*u*Math.sin(a);
      return [xx,nivel(z+zz)-3.9-1.25*s(u,.1,.78)-.02*xx*xx,z+zz];
    },0x782738,1,true);
    peleParam(ext,nome,56,16,(u,v)=>{
      const d=z===37?1.45:.68;
      const x=(xr+d*Math.cos(tau*v))*Math.cos(tau*u);
      const zz=(zr+d*Math.cos(tau*v))*Math.sin(tau*u);
      return [x,nivel(z+zz)-5.1-.02*x*x+d*Math.sin(tau*v),z+zz];
    },0xcf7770,1,true);
  }
  for(const sd of [-1,1]){
    bola(ext,'Abertura do ducto vestibular maior',[sd*7.2,814.5,29.2],[.57,.65,.64],0x8b3640);
    bola(ext,'Abertura parauretral',[sd*2.9,817.2,59.6],.48,0x902c3e);
  }
  return ext;
}
export const rotVulva=[
  pin('Grandes lábios',[-22,807,61],-1),pin('Glande do clitóris',[0,810,74]),pin('Óstio da uretra',[0,816,59]),
  pin('Pequenos lábios',[-10,807,44],-1),pin('Óstio vaginal',[0,815,37]),pin('Períneo',[-1,824,-5],-1),pin('Ânus',[0,841,-41])
];

export function mamas(g){
  const raiz=grupo(g,'Mamas');
  for(const sd of [-1,1]){
    const base=grupo(raiz);base.position.set(sd*76,1204,133);
    const gord=[],alv=[],ram=[];
    const p=(a,r,z)=>V(Math.cos(a)*r,Math.sin(a)*r,z);
    const f=(v)=>Math.sin(v*583.7)*.5+.5;
    for(let l=0;l<16;l++){
      const a=tau*l/16+.057*Math.sin(l*14),r=36+15*f(l+4),z=8+6*f(l+7);
      const cruz=p(a,21,34+f(l)*4);
      const fim=p(a,34,z+13);
      const hue=l%2===0?0xffe8bf:0xffdda5;
      tubo(base,'Ductos lactíferos',[p(a,2.85,65),p(a+.03,7,52),cruz,fim],1.14,hue,1,23,8);
      for(let j=0;j<3;j++){
        const b=a+(j-1)*.135,bif=p(b,r+(j%2)*4+3.2*Math.cos(j*11+l*3),z+j*2.5+6*Math.sin(j+l*9));
        tubo(base,'Ductos intralobulares',[fim,p(b,38,z+9),bif],.55,hue,1,9,6);
        ram.push([bif,[4.7,4.6,5.1],l%2?0xd8635c:0xd87962]);
        for(let i=0;i<8;i++){
          const k=tau*i/8,o=V(Math.cos(k)*3.85,Math.sin(k)*3.85,2+2*f(i+l+j));
          alv.push([bif.clone().add(o),2.2+.68*f(i+j*l),l%2?0xf49a84:0xffba94]);
        }
      }
      for(let i=0;i<5;i++){
        const k=a+i*.09;
        gord.push([p(k,56+f(l*i)*4,1+f(i+l)*9),[5.5,6.3,5.5],i%2?0xeeb34f:0xf8cc78]);
      }
      if(l%3===0)tubo(base,'Ligamentos suspensores da mama',[p(a,40,-10),p(a+.15,54,12),p(a,44,31)],.75,0xffdbb6,1,15,6);
    }
    lote(base,'Lóbulos mamários',ram,0xffffff);
    lote(base,'Alvéolos mamários',alv,0xffffff,1,9);
    lote(base,'Tecido adiposo',gord,0xffffff);
    bola(base,'Músculo peitoral maior',[0,4,-17],[69,69,14],0x9d4149);
    for(let i=-4;i<=4;i++)tubo(base,'Fibras do peitoral maior',[[-sd*43,i*10,-8],[0,i*12,-4],[sd*54,i*7+13,-9]],.9,0xce6962,1,18,6);
    bola(base,'Aréola',[0,0,62],[15,15,1.8],0xb65c4a,.65);
    bola(base,'Mamilo',[0,0,65.3],[5.9,6,5.8],0xb25449);
  }
  return raiz;
}
export const rotMamas=[pin('Mamilo',[76,1204,204]),pin('Ductos lactíferos',[61,1220,168],-1),pin('Lóbulos',[110,1234,149]),pin('Tecido adiposo',[36,1165,139],-1),pin('Peitoral maior',[123,1170,119])];

export function lobulo(g){
  const raiz=grupo(g,'Lóbulo mamário ampliado');
  const ducto=[[0,-25,0],[0,-16,1],[-1,-8,2],[0,1,2]];
  canal(raiz,'Ducto intralobular',ducto,[2.4,2.35,2,1.7],[1.6,1.43,1.25,1.04],0xf9c493,0xffe9bb,.29);
  const celulas=[],nucleos=[];
  const ramos=[
    [[-13,-4,-1],[-15,2,-2],[-11,7,-3],[-7,2,-5]],
    [[13,-4,-4],[16,2,-5],[11,6,-7],[7,1,-6]],
    [[-11,11,-5],[-7,17,-3],[-1,14,-7],[4,18,-5]],
    [[-12,8,3],[-16,13,3],[-11,18,4],[-6,12,5]]
  ];
  for(const [j,lista] of ramos.entries()){
    const a=V(0,j<2?-13:-4,1.35),b=V(j%2===0?-7:6,j<2?-5:7,j===3?2:-3);
    tubo(raiz,'Ramificação do ducto',[a,a.clone().lerp(b,.42).add(V(0,1.5,0)),b],1.09,0xffd4a0);
    for(const [k,pt] of lista.entries()){
      const p=V(...pt);
      tubo(raiz,'Dúctulo mamário',[b,p.clone().lerp(b,.49),p],.64,0xffdcb3);
      const r=3.7+.42*Math.sin(j*7+k);
      bola(raiz,'Alvéolo mamário',p,[r,r*1.12,r],(k+j)%2?0xe78375:0xe69a7d);
      for(let h=0;h<29;h++){
        const f=2.39996*h,beta=Math.acos(1-2*(h+.5)/29);
        const pos=V(Math.cos(f)*Math.sin(beta),1.12*Math.cos(beta),Math.sin(f)*Math.sin(beta)).multiplyScalar(r*.85).add(p);
        celulas.push([pos,1.24,h%3?0xf1a18e:0xf4ac95]);
      }
    }
  }
  lote(raiz,'Células secretoras',celulas,0xffffff,1,12);
  const centro=V(10,10,5);
  canal(raiz,'Dúctulo mamário',[[0,-1,2],[4,2,4],[8,4,5]],[1.7,1.55,1.7],[1.08,1.01,1.1],0xffcb93,0xffedbc,.32);
  const tecido=(u,v,r)=>centro.clone().add(V(Math.cos(tau*v)*Math.sin(pi*u/2),Math.sin(tau*v)*Math.sin(pi*u/2),-Math.cos(pi*u/2)).multiplyScalar(r));
  peleParam(raiz,'Alvéolo em corte',18,48,(u,v)=>tecido(u,v,7.85),0xdd8773,1,true);
  peleParam(raiz,'Lúmen do alvéolo',18,48,(u,v)=>tecido(u,v,5.02),0xffd499,1,true);
  for(let i=0;i<17;i++){
    const a=tau*i/17,rad=V(Math.cos(a),Math.sin(a),0);
    const p=centro.clone().addScaledVector(rad,6.48);
    const b=bola(raiz,'Célula secretora',p,[1.83,1.29,1.38],i%2?0xffae91:0xf49a80);b.rotation.z=a;
    nucleos.push([p.clone().addScaledVector(rad,.42).add(V(0,0,1.26)),.43]);
  }
  lote(raiz,'Núcleo da célula secretora',nucleos,0xb85a62);
  for(let j=0;j<8;j++){
    const pts=Array.from({length:10},(_,i)=>tecido(1,j/8+i/84,8.43));
    fuso(raiz,'Célula mioepitelial',pts,[.1,.6,.8,.55,.1],[.16,.48,.56,.5,.16],0x52bcae);
  }
  // ejeção do leite: as células mioepiteliais apertam o alvéolo e o leite segue pelos ductos
  const leite=fluxo(raiz,'Leite',[[10,10,5.5],[9,6,5.6],[6.5,3.4,5],[3,1.4,4.4],[0,-3,3.4],[-1,-8,3.6],[0,-16,2.6],[0,-24,1.6]],0xfff4df,.62,14,.16);
  const aperta=[],prende=[];
  raiz.traverse(o=>{if(!o.isMesh)return;if(o.name==='Célula mioepitelial')prende.push(o);if(o.name==='Alvéolo mamário')aperta.push([o,o.scale.clone()])});
  raiz.userData.viver=t=>{
    const k=Math.pow(.5-.5*Math.cos(t*1.25),1.6);
    for(const [o,e] of aperta)o.scale.copy(e).multiplyScalar(1-.085*k);
    for(const o of prende)halo(o,k,0x54f0d8,.5);
    leite(t+.55*Math.sin(t*1.25-1.2)*.8,0,1,.78+.3*k);
  };
  return raiz;
}
export const rotLobulo=[
  pin('Alvéolos mamários',[-12,13,6],-1),pin('Dúctulos',[-6,-5,0],-1),pin('Ducto intralobular',[0,-18,1],-1),
  pin('Células mioepiteliais',[11.6,18.2,5]),pin('Células secretoras',[16,9,6]),pin('Lúmen do alvéolo',[10,10.3,4])
];
