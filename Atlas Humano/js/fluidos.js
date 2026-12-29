import {THREE as T} from './three-atlas.js';
import {V,vet,curva,pi,tau,s,sat,mix,malha,grupo,peleParam,mat} from './formas.js';

export const visual={opacidade:{value:1},setas:true,realce:true};
export const cores={agua:0x29cfe9,bile:0x9bd949,urina:0xffb833,quimo:0xf7ad47,arterial:0xe64453,venoso:0x467dd7,ativo:0xff7750};
const vertice=`
varying vec3 n;
varying vec2 ponto;
#ifdef CANAL
attribute vec3 eixo;
attribute vec3 radial;
uniform vec4 frente;
uniform float borda;
uniform float pulso;
#endif
void main(){
  ponto=uv;
  vec3 pos=position;
  vec3 normalLocal=normal;
  #ifdef CANAL
    float d=min(uv.x-frente.x,frente.y-uv.x);
    float f=smoothstep(0.,max(.0001,borda),d);
    float r=frente.z*sqrt(f)*(1.+pulso*sin(6.283185*(uv.x*3.-frente.w)));
    pos=eixo+(pos-eixo)*r;
    normalLocal=radial;
  #endif
  n=normalize(normalMatrix*normalLocal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`;
const frag=`
varying vec3 n;
varying vec2 ponto;
uniform vec3 tom;
uniform float densidade;
uniform float controle;
uniform float fase;
uniform float brilho;
#ifdef CANAL
uniform vec4 frente;
uniform float faixas;
#endif
void main(){
  float onda=0.;
  #ifdef CANAL
    if(ponto.x<frente.x||ponto.x>frente.y)discard;
    onda=pow(.5+.5*cos(6.283185*(faixas*ponto.x-frente.w*faixas)),5.);
  #endif
  vec3 v=normalize(n);
  if(v.z<0.)v=-v;
  float borda=pow(1.-abs(v.z),2.1);
  float lambert=.69+.34*dot(v,normalize(vec3(-.48,.77,.43)));
  float a=dot(v,normalize(vec3(-.37+.054*sin(fase),.54,.83)));
  float b=dot(v,normalize(vec3(.61,-.25,.73)));
  float reflexo=(pow(max(a,0.),42.)+.42*pow(max(b,0.),68.))*brilho;
  vec3 pigmento=tom*(lambert+.22*onda)+vec3(.045,.06,.079)*onda;
  pigmento=mix(pigmento,sqrt(tom)*.83+.16,.61*borda)+vec3(.86,.95,1.)*reflexo;
  float alpha=clamp(densidade+.19*borda+.12*onda+reflexo*.24,0.,1.)*controle;
  gl_FragColor=vec4(pigmento,clamp(alpha,0.,.99));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function liquido(c,op=.66,luz=.76,canal=false){
  const uniforms={tom:{value:new T.Color(c)},densidade:{value:op},controle:visual.opacidade,fase:{value:0},brilho:{value:luz}};
  if(canal)Object.assign(uniforms,{frente:{value:new T.Vector4(0,1,1,0)},borda:{value:.02},pulso:{value:0},faixas:{value:5}});
  const m=new T.ShaderMaterial({vertexShader:vertice,fragmentShader:frag,uniforms,defines:canal?{CANAL:1}:{},transparent:true,depthWrite:false,side:T.DoubleSide});
  m.forceSinglePass=true;m.userData.fluido=true;
  return m;
}

export function molhar(o,c,op=.6,luz=.7){
  o.material=liquido(c,op,luz);
  o.material.side=T.FrontSide;o.renderOrder=2;
  return (t,valor=op)=>{
    const u=o.material.uniforms;u.fase.value=t*32;u.densidade.value=valor;
  };
}

export function corrente(g,n,pts,r,c,op=.69,opcoes={}){
  const p=pts.getPointAt?pts:curva(pts);
  const div=opcoes.div||Math.min(300,Math.max(52,(p.points?.length||7)*6)),rad=opcoes.rad||12;
  const geo=new T.TubeGeometry(p,div,typeof r==='number'?r:1,rad,false);
  const m=liquido(c,op,opcoes.luz??.56,true);
  const o=malha(g,n,geo,m),u=m.uniforms;
  if(opcoes.liquido===false){m.userData.fluido=false;u.controle={value:1}}
  const pos=geo.attributes.position,normal=geo.attributes.normal;
  const centros=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  for(let i=0;i<=div;i++){
    const v=p.getPointAt(i/div);
    for(let j=0;j<=rad;j++){
      const k=i*(rad+1)+j;
      centros.setXYZ(k,v.x,v.y,v.z);
      if(typeof r==='function'){
        const a=V().fromBufferAttribute(normal,k).multiplyScalar(r(i/div)).add(v);
        pos.setXYZ(k,a.x,a.y,a.z);
      }
    }
  }
  geo.setAttribute('eixo',centros);geo.setAttribute('radial',normal);
  m.side=T.FrontSide;u.borda.value=opcoes.borda??.027;
  u.pulso.value=opcoes.pulso??.038;u.faixas.value=opcoes.faixas??4;
  o.renderOrder=opcoes.ordem??2;o.userData.ignorar=true;o.frustumCulled=false;
  const atualizar=(t,inicio=0,fim=1,escala=1,inverte=false)=>{
    o.visible=escala>.02&&fim>Math.max(0,inicio)&&inicio<1;
    if(!o.visible)return;
    const fase=t*(opcoes.vel??1.9)*(inverte?-1:1);
    u.frente.value.set(sat(inicio),sat(fim),escala,fase);
    u.fase.value=fase*13;
  };
  atualizar.objeto=o;atualizar.cor=u.tom.value;
  return atualizar;
}

export function halo(o,atividade,c=cores.ativo,forca=.56){
  const m=o.material;
  if(!m.emissive)return;
  m.emissive.setHex(c).multiplyScalar(visual.realce?sat(atividade)*forca:0);
}

function disco(){
  const p=[];
  for(let i=0;i<=24;i++){
    const a=i*pi/24,x=Math.sin(a);
    p.push(new T.Vector2(x,.42*Math.cos(a)*(.46+1.42*x*x)));
  }
  const geo=new T.LatheGeometry(p,18);
  geo.rotateX(pi/2);return geo;
}
export function hemacias(g,pts,r,quant,vel,cor,op=.92){
  const p=pts.getPointAt?pts:curva(pts),tr=new T.Object3D();
  const q=new T.Quaternion(),e=V(1,0,0),z=V(0,0,1);
  const m=mat(0xffffff,op,T.DoubleSide);
  m.roughness=.36;m.forceSinglePass=true;
  const o=new T.InstancedMesh(disco(),m,quant);
  o.name='Hemácias';o.frustumCulled=false;o.renderOrder=4;g.add(o);
  const tom=new T.Color();
  return (t,f=1)=>{
    o.visible=f>.015;
    if(!o.visible)return;
    for(let k=0;k<quant;k++){
      const u=(t*vel+k/quant)%1,a=p.getTangentAt(u);
      tr.position.copy(p.getPointAt(u));
      tr.quaternion.setFromUnitVectors(e,a).multiply(q.setFromAxisAngle(e,.51*Math.sin(t*29+k*3.8)));
      tr.rotateOnAxis(z,.2*Math.cos(k*3+t*30));tr.scale.setScalar(Math.max(.001,r*f*(.93+.07*Math.sin(6.1*k))*s(u,0,.03)*(1-s(u,.97,1))));
      tr.updateMatrix();o.setMatrixAt(k,tr.matrix);
      o.setColorAt(k,tom.set(typeof cor==='function'?cor(u):cor));
    }
    o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true;
  };
}
export function hemacia(g,n,r,c){
  const ob=malha(g,n,disco(),mat(c,1,T.DoubleSide));ob.scale.setScalar(r);ob.material.roughness=.34;return ob;
}

export function fibras(g,n,origem,raios,cor,quant=8,torcao=.37){
  const gg=grupo(g);gg.position.copy(vet(origem));
  const m=mat(cor,.33,T.DoubleSide),b=[];
  m.depthWrite=false;
  for(let i=0;i<quant;i++){
    const a=tau*i/quant;
    const f=peleParam(gg,n,32,2,(u,v)=>{
      const t=.26+(pi-.53)*u,d=a+torcao*Math.cos(t)+(v-.5)*.084;
      return [Math.sin(t)*Math.cos(d)*raios[0],Math.cos(t)*raios[1],Math.sin(t)*Math.sin(d)*raios[2]];
    },m);
    f.userData.ignorar=true;f.renderOrder=3;b.push(f);
  }
  return (t,k)=>{
    m.opacity=.14+.48*k;halo(b[0],k,0xffad67,.42);
    gg.rotation.y=.12*k+.025*k*Math.sin(t*52);
  };
}

const janela=(t,a,b,c,d)=>s(t,a,b)*(1-s(t,c,d)),onda=(t,c,l)=>Math.exp(-(((t-c)/l)**2)),pico=(t,c,sobe,desce)=>onda(t,c,t<c?sobe:desce);
// curvas que acompanham a principal; valores relativos, sem escala clínica
export const companheiras={
  cardiaco:[['ECG','#f3d08a',t=>.30+.10*onda(t,.212,.018)-.07*onda(t,.322,.006)+.62*onda(t,.337,.007)-.15*onda(t,.351,.006)+.16*onda(t,.655,.034)]],
  respirar:[['Pressão alveolar','#8fd6e8',t=>.5-.30*janela(t,0,.09,.28,.42)+.30*janela(t,.51,.60,.78,.96)]],
  menstrual:[['Estradiol','#f29ac0',t=>.08+.74*pico(t,.425,.115,.04)+.36*onda(t,.75,.12)],['Progesterona','#f0b65c',t=>.05+.80*pico(t,.765,.135,.085)],['LH','#8fb7ff',t=>.12+.84*onda(t,.438,.022)],['FSH','#8be0c2',t=>.24+.14*onda(t,.10,.10)+.30*onda(t,.440,.024)-.10*janela(t,.55,.68,.90,1)]],
  ovulacao:[['Estradiol','#f29ac0',t=>.18+.62*pico(t,.235,.20,.075)+.20*s(t,.55,.9)],['Progesterona','#f0b65c',t=>.05+.75*s(t,.50,.96)],['LH','#8fb7ff',t=>.12+.82*onda(t,.295,.05)]],
  glicemia:[['Glicose','#f3d08a',t=>.46+.42*janela(t,0,.12,.24,.46)-.20*janela(t,.47,.64,.72,.93)],['Insulina','#6be5dc',t=>.07+.78*janela(t,.14,.223,.413,.54)],['Glucagon','#ff9fd0',t=>.10+.66*janela(t,.618,.72,.883,.997)]]
};
export const curvas={
  cardiaco:['Volume ventricular',t=>.44+.32*s(t,0,.202)+.24*s(t,.2,.348)-.80*s(t,.43,.747)+.24*s(t,.844,1)],
  respirar:['Expansão pulmonar',t=>janela(t,.01,.4,.52,.968)],
  movimento:['Flexão do cotovelo',t=>janela(t,.09,.46,.56,.97)],
  urina:['Volume na bexiga',t=>.16+.84*s(t,.06,.54)-.90*s(t,.61,.936)],
  bile:['Volume na vesícula',t=>.55+.48*s(t,.066,.30)-.5*s(t,.397,.74)],
  agua:['Aquaporinas 2 na membrana',t=>janela(t,.35,.52,.82,.988)],
  glicemia:['Glicogênio hepático',t=>(5+22*s(t,.25,.48)-18*s(t,.745,.93))/27],
  menstrual:['Espessura do endométrio',t=>.22+.74*(1-s(t,.008,.178))+.55*s(t,.134,.518)+.225*s(t,.518,.816)-.04*s(t,.92,1)],
  erecao:['Enchimento dos sinusoides',t=>s(t,.12,.55)*(1-s(t,.735,.989))],
  reflexo:['Contração do flexor',t=>janela(t,.695,.867,.91,1)],
  ovulacao:['Tamanho do folículo',t=>(3.3+5*s(t,.02,.33))*(1-.79*s(t,.39,.63))/8.3],
  suor:['Gota sobre a pele',t=>janela(t,.56,.75,.78,.987)],
  evacuar:['Abertura do canal anal',t=>janela(t,.52,.649,.893,.99)]
};
