import * as THREE from '../../vendor/three.module.js';

const TIPOS={
  terreno:[.37,.19,.79,1.00],
  colina:[.33,.20,.81,.94],
  passagem:[.63,.24,.94,.58],
  telhado:[.30,.22,.76,.97],
  copa:[.28,.17,.57,.89],
};
const neveCor=new THREE.Color(0xe3ecf0);
export function materialComNeve(original,tipo){
  if(!original?.isMeshStandardMaterial || !TIPOS[tipo])return original;
  const mat=original.clone();
  const [limite,inicio,topo,opacidade]=TIPOS[tipo];
  mat.name=(original.name||'Material')+' · neve '+tipo;
  mat.onBeforeCompile=(shader)=>{
    original.onBeforeCompile?.call(mat,shader);
    shader.uniforms.neveLocalCor={value:neveCor};
    shader.uniforms.neveLocalConf={value:new THREE.Vector4(limite,inicio,topo,opacidade)};
    shader.vertexShader='varying vec3 vNeveMundo; varying float vNeveCima;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n vNeveCima=inverseTransformDirection(transformedNormal,viewMatrix).y;');
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',[
      'vec4 vertNeve=vec4(transformed,1.0);',
      '#ifdef USE_INSTANCING',
      '  vertNeve=instanceMatrix*vertNeve;',
      '#endif',
      'vNeveMundo=(modelMatrix*vertNeve).xyz;',
      '#include <project_vertex>',
    ].join('\n'));
    shader.fragmentShader=[
      'varying vec3 vNeveMundo; varying float vNeveCima; uniform vec3 neveLocalCor; uniform vec4 neveLocalConf;',
      'float sementeNeve(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
      'float ruidoNeve(vec2 p){vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sementeNeve(i),sementeNeve(i+vec2(1.,0.)),f.x),mix(sementeNeve(i+vec2(0.,1.)),sementeNeve(i+vec2(1.,1.)),f.x),f.y);}',
      shader.fragmentShader,
    ].join('\n');
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',[
      '#include <color_fragment>',
      'vec2 qNeve=vNeveMundo.xz;',
      'float nNeve=ruidoNeve(qNeve*.43); float finaNeve=ruidoNeve(qNeve*1.71+vec2(11.,-7.));',
      'float placaNeve=.14+nNeve*.53+finaNeve*.30;',
      'float camadaNeve=smoothstep(neveLocalConf.x-.18,neveLocalConf.x+.11,placaNeve)*smoothstep(neveLocalConf.y,neveLocalConf.z,vNeveCima)*neveLocalConf.w;',
      'float microNeve=.95+.05*finaNeve;',
      'diffuseColor.rgb=mix(diffuseColor.rgb,neveLocalCor*microNeve,camadaNeve);',
      'diffuseColor.a=mix(diffuseColor.a,1.0,camadaNeve);',
    ].join('\n'));
  };
  // O tipo só muda uniformes: todos dividem o mesmo shader.
  mat.customProgramCacheKey=()=>original.customProgramCacheKey()+'::inverno-visual';
  return mat;
}

function texCinza(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=4;c.height=128;
  const ctx=c.getContext('2d');if(!ctx)return null;
  const g=ctx.createLinearGradient(0,0,0,128);
  for(const [x,cor] of [[0,'#6c7782'],[.22,'#828d96'],[.40,'#abb2b8'],[.49,'#c4cbd0'],[.57,'#adb6b9'],[1,'#667274']])g.addColorStop(x,cor);
  ctx.fillStyle=g;ctx.fillRect(0,0,4,128);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

export function montarInvernoVisual(raiz,paisagem){
  const domo=paisagem.children.find(o=>o.material?.side===THREE.BackSide);
  const nuvens=paisagem.getObjectByName('Nuvens 3D');
  const sol=paisagem.children.find(o=>o.isGroup&&o.children.some(m=>m.geometry?.parameters?.radius===4.4));
  const lua=paisagem.getObjectByName('Lua'),estrelas=paisagem.children.filter(o=>o.isPoints);
  const originalCeu=domo?.material.map??null;
  const cinza=new THREE.Color(0xd0d9e1), nuvemCinzenta=new THREE.Color(0x9fa8ae);
  const luzFria=new THREE.Color(0xe3edf6), luar=new THREE.Color(0x7a8b9e);
  const trocas=new Map(), clones=new Map();
  let ativo=false, mapa=null, raizSazonal;
  function revestir(){
    raiz.traverse(o=>{
      const t=o.userData.neveSuperficie;
      if(!o.isMesh||!TIPOS[t])return;
      const anterior=trocas.get(o);
      if(anterior&&o.material===clones.get(anterior.uuid+':'+t))return;
      if(!o.material?.isMeshStandardMaterial){trocas.delete(o);return;}
      const org=o.material, k=org.uuid+':'+t;
      if(!clones.has(k))clones.set(k,materialComNeve(org,t));
      trocas.set(o,org);o.material=clones.get(k);
    });
  }
  function sincronizar(novo,decoracao){
    if(novo===ativo&&decoracao===raizSazonal)return;
    raizSazonal=decoracao;
    if(novo){
      if(!ativo&&domo){mapa??=texCinza();if(mapa)domo.material.map=mapa;domo.material.needsUpdate=true;}
      ativo=true;revestir();return;
    }
    ativo=false;
    for(const [o,m] of trocas)o.material=m;
    trocas.clear();clones.forEach(m=>m.dispose());clones.clear();
    if(domo){domo.material.map=originalCeu;domo.material.needsUpdate=true;}
  }
  function sombrear(luzes){
    if(!ativo)return;
    const dia=sol?.position.y??35;
    const t=THREE.MathUtils.smoothstep(dia,-5,18);
    if(domo)domo.material.color.copy(luar).lerp(cinza,t);
    if(nuvens){nuvens.material.color.copy(luar).lerp(nuvemCinzenta,t);nuvens.material.emissiveIntensity=.07+.17*t;}
    if(sol)sol.visible=false;
    if(lua)lua.visible=false;
    estrelas.forEach(s=>s.visible=false);
    const estrela=luzes?.getObjectByName('Sol da vinícola'), amb=luzes?.getObjectByName('Luz ambiente da vinícola');
    if(estrela){estrela.intensity*=.60;estrela.color.lerp(luzFria,.76);}
    if(amb){amb.intensity*=1.02;amb.color.lerp(luzFria,.60);}
  }
  return {sincronizar,sombrear,recarregar(){if(ativo)revestir();},dispose(){sincronizar(false,null);mapa?.dispose();},get ativos(){return trocas.size;}};
}
