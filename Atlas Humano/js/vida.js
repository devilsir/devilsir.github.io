// O que mantém o corpo vivo e com volume: respiração, pulso, impulsos nervosos e o brilho de borda dos tecidos.
import {THREE as T} from './three-atlas.js';

// metro: quantos milímetros vale uma unidade da cena (1 no atlas, 1000 na página do corpo)
export const vida={tempo:{value:0},folego:{value:0},metro:{value:1}};

// Respiração em milímetros do corpo. Todas as camadas usam o mesmo campo e sobem juntas.
export const parsRespiro=`
uniform float folego,metro;
vec3 folegoEm(vec3 q){
  vec3 p=q*metro;
  float ax=abs(p.x),tronco=1.-smoothstep(118.,178.,ax);
  float t=smoothstep(1000.,1190.,p.y)*(1.-smoothstep(1290.,1405.,p.y));
  float ombro=smoothstep(1190.,1340.,p.y)*(1.-smoothstep(1395.,1475.,p.y));
  return folego/metro*vec3(p.x*.014*t*tronco,2.3*ombro,(5.4*smoothstep(-15.,95.,p.z)-1.2*smoothstep(10.,-60.,p.z))*t*tronco);
}
`;
export const respiro=`#include <project_vertex>
if(folego>0.){mvPosition.xyz+=mat3(viewMatrix)*folegoEm((modelMatrix*vec4(transformed,1.)).xyz);gl_Position=projectionMatrix*mvPosition;}`;
export function respirar(shader){
  shader.uniforms.folego=vida.folego;shader.uniforms.metro=vida.metro;
  shader.vertexShader=parsRespiro+shader.vertexShader.replace('#include <project_vertex>',respiro);
}

// Borda translúcida: a luz de trás atravessa o tecido fino e separa o volume do fundo.
const borda=`
  float beira=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.7);
  outgoingLight+=(diffuseColor.rgb*.42+vec3(.030,.036,.048))*beira;
  #include <opaque_fragment>`;
export function tecidoLiso(m){
  m.onBeforeCompile=h=>{
    respirar(h);
    h.fragmentShader=h.fragmentShader.replace('#include <opaque_fragment>',borda);
  };
  m.customProgramCacheKey=()=>'tecido-liso';
  return m;
}

export const ruido=`
float rn(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(rn(i),rn(i+vec3(1,0,0)),f.x),mix(rn(i+vec3(0,1,0)),rn(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(rn(i+vec3(0,0,1)),rn(i+vec3(1,0,1)),f.x),mix(rn(i+vec3(0,1,1)),rn(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const acabamento={
  musculos:{color:0xe0cbc6,roughness:.42},
  orgaos:{color:0xf4ece8,roughness:.34},
  vasos:{color:0xffffff,roughness:.33},
  nervos:{color:0xffffff,roughness:.46},
  esqueleto:{color:0xe6dccb,roughness:.56}
};
// No sangue corre a onda de pulso que sai do coração; nos nervos, os impulsos que descem do encéfalo.
const sinal={
  vasos:`
    float longe=distance(vCorpo,vec3(14.,1262.,45.)),arteria=smoothstep(.03,.22,diffuseColor.r-diffuseColor.b);
    float onda=exp(-pow((fract(tempo*1.12-longe/1500.)-.18)/.075,2.));
    totalEmissiveRadiance+=diffuseColor.rgb*(arteria*onda*1.05+(1.-arteria)*.10);`,
  nervos:`
    float desce=distance(vCorpo,vec3(0.,1590.,30.)),fio=vn(vCorpo*.011);
    float impulso=pow(.5+.5*cos(6.283185*(desce/330.-tempo*.62+fio*1.6)),26.);
    totalEmissiveRadiance+=vec3(1.,.72,.30)*impulso*.85+diffuseColor.rgb*.07;`
};
// recorte: [x0,x1,y0,y1] apaga aos poucos o que fica para dentro de x0 ou abaixo de y0, para a peça não terminar num corte seco
// Sem isto a luz entraria no crânio e o fundo das órbitas ficaria claro.
const sombraInterna='\ndiffuseColor.rgb*=mix(.05,1.,smoothstep(.76,.95,length((vCorpo-vec3(0.,1612.,50.))/vec3(60.,63.,90.))));\ndiffuseColor.rgb*=1.-.93*(1.-smoothstep(103.,124.,vCorpo.z))*step(60.,vCorpo.z)*(1.-smoothstep(15.,22.,length(vec2(abs(vCorpo.x)-27.,vCorpo.y-1580.))));\nvec3 doCentro=vCorpo-vec3(0.,1612.,50.);if(vCorpo.y>1535.)diffuseColor.rgb*=mix(.03,1.,smoothstep(-.25,-.02,dot(normalize(cameraPosition*metro-vCorpo),normalize(doCentro))));';
export function materialAnatomia(tipo,escala=1,recorte=null){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...acabamento[tipo],transparent:!!recorte});
  m.onBeforeCompile=h=>{
    respirar(h);
    h.uniforms.tempo=vida.tempo;h.uniforms.escalaCorpo={value:escala};
    const apaga=recorte?'\nfloat dentro=smoothstep('+recorte[0].toFixed(1)+','+recorte[1].toFixed(1)+',vCorpo.x)*smoothstep('+(recorte[2]??-2).toFixed(1)+','+(recorte[3]??-1).toFixed(1)+',vCorpo.y);diffuseColor.a*=dentro;if(dentro<.02)discard;':'';
    h.vertexShader='varying vec3 vCorpo;uniform float escalaCorpo;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCorpo=position*escalaCorpo;');
    h.fragmentShader='varying vec3 vCorpo;uniform float tempo,metro;\n'+ruido+h.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat trama=vn(vCorpo*.055);diffuseColor.rgb*=.90+.20*trama;'+(tipo==='esqueleto'?sombraInterna:'')+apaga)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(trama-.5)*.22,.18,1.);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(sinal[tipo]||''))
      .replace('#include <opaque_fragment>',borda);
  };
  m.customProgramCacheKey=()=>'anatomia-'+(sinal[tipo]||tipo==='esqueleto'?tipo:'comum')+(recorte||'');
  m.userData.anatomia=tipo;
  return m;
}
// A animação é o assunto da página: fica ligada mesmo com os efeitos do sistema desligados, e o menu permite parar.
const CHAVE='atlas-movimento';
let ligado=true;
try{ligado=localStorage.getItem(CHAVE)!=='nao'}catch{}
export const semMovimento=()=>!ligado;
export function opcaoMovimento(caixa,aoMudar){
  const pinta=()=>document.documentElement.classList.toggle('parado',!ligado);
  caixa.checked=ligado;pinta();
  caixa.onchange=()=>{ligado=caixa.checked;try{localStorage.setItem(CHAVE,ligado?'sim':'nao')}catch{}pinta();aoMudar?.(ligado)};
}
