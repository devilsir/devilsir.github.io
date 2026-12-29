"use strict";

// Acabamento dos modelos (personagens, criaturas, itens, veículos e móveis).
// Entra em todo material Lambert/Standard que não tenha um shader próprio, sem mudar a forma de nada:
//  - converte as cores escritas em hexadecimal para a luz linear (antes saíam desbotadas);
//  - soma um grão por tipo de material: trama, fio, couro, veio, escovado... (uma única leitura de textura);
//  - acende o contorno com a luz do céu e dá aos metais um reflexo de céu e chão.
globalThis.QuimiCraftFinish=(()=>{
  // trama, fio, poro, mancha
  const weights={
    plain:[0,.05,.07,.13],
    skin:[0,.02,.028,.085],
    cloth:[.24,.05,0,.15],
    hair:[0,.52,0,.12],
    fur:[0,.21,.05,.15],
    wool:[0,.10,.42,.16],
    feather:[0,.13,.13,.12],
    leather:[0,.05,.30,.17],
    wood:[0,.46,.05,.17],
    metal:[0,.05,.03,.08],
    stone:[0,.05,.27,.25],
    hide:[0,.05,.24,.18],
    scale:[0,0,.34,.15],
    smooth:[0,0,0,.05]
  };
  // Repetições por metro em relação ao padrão.
  const fineness={fur:2.1,wool:1.5,feather:1.9,hair:.80,wood:.42,metal:1.7,hide:1.3,scale:1.1};
  const kinds=Object.keys(weights),index=Object.fromEntries(kinds.map((kind,i)=>[kind,i]));
  const SIZE=256,TILES=1.15;
  let grainTexture=null,kindUniform=null,scaleUniform=null,installed=false;

  function grainPixels(){
    const n=SIZE,data=new Uint8Array(n*n*4),field=[new Float32Array(n*n),new Float32Array(n*n),new Float32Array(n*n),new Float32Array(n*n)];
    const hash=(x,y,s)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
    const ease=t=>t*t*(3-2*t);
    // Ruído de valor que se repete sem emenda a cada volta da textura.
    const noise=(x,y,cx,cy,s)=>{
      const u=x/n*cx,v=y/n*cy,i=Math.floor(u),j=Math.floor(v),a=ease(u-i),b=ease(v-j),i1=(i+1)%cx,j1=(j+1)%cy;
      const top=hash(i,j,s)+(hash(i1,j,s)-hash(i,j,s))*a,low=hash(i,j1,s)+(hash(i1,j1,s)-hash(i,j1,s))*a;
      return top+(low-top)*b;
    };
    const cells=36,step=n/cells,points=[];
    for(let j=0;j<cells;j++)for(let i=0;i<cells;i++)points.push([(i+.15+hash(i,j,71)*.7)*step,(j+.15+hash(j,i,72)*.7)*step,hash(i,j,73)]);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const o=y*n+x;
      // trama: fios que passam por cima e por baixo, cada um com espessura própria
      const cx=x>>2,cy=y>>2,over=(cx+cy)&1,fx=(x&3)-1.5,fy=(y&3)-1.5;
      field[0][o]=(over?1-Math.abs(fy)*.42+hash(cy,3,11)*.5:.62-Math.abs(fx)*.42+hash(cx,5,12)*.5)+(hash(x,y,13)-.5)*.22;
      // fio: riscos compridos no sentido vertical
      field[1][o]=noise(x,y,128,24,21)*.80+noise(x,y,64,13,22)*.70+noise(x,y,32,16,23)*.22;
      // poro: células miúdas com sulco entre elas
      const gi=Math.floor(x/step),gj=Math.floor(y/step);let near=9e9,next=9e9,tone=0;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
        const wi=(gi+di+cells)%cells,wj=(gj+dj+cells)%cells,p=points[wj*cells+wi];
        const px=p[0]+(gi+di-wi)*step,py=p[1]+(gj+dj-wj)*step,d=Math.hypot(x-px,y-py);
        if(d<near){next=near;near=d;tone=p[2]}else if(d<next)next=d;
      }
      field[2][o]=Math.min(1,(next-near)/2.6)*.85+tone*.38-near/step*.22;
      // mancha: variação larga e suave
      field[3][o]=noise(x,y,5,5,41)*.55+noise(x,y,11,11,42)*.32+noise(x,y,24,24,43)*.20;
    }
    // Cada canal fica centrado em 0,5: de longe o mipmap some com o grão sem escurecer o modelo.
    field.forEach((values,channel)=>{
      let sum=0,square=0;for(const v of values){sum+=v;square+=v*v}
      const mean=sum/values.length,spread=Math.sqrt(square/values.length-mean*mean)||1;
      values.forEach((v,i)=>{data[i*4+channel]=Math.max(0,Math.min(255,Math.round(127.5+(v-mean)/spread*52)))});
    });
    return data;
  }

  const vertexHead=`
attribute vec4 grain;
uniform vec4 uGrainKinds[${kinds.length}];
uniform float uGrainScales[${kinds.length}];
uniform float uGrainKind;
varying vec3 vGrainAt;
varying vec4 vGrainMix;
`;
  // grain vem em milésimos. grain.w=1 é o valor que o WebGL entrega quando a malha não tem o atributo;
  // as malhas reunidas (model-batch.js) gravam a posição original da peça e (tipo+2)*1000.
  const vertexBody=`
float grainBaked=step(1500.0,grain.w);
vGrainAt=mix(position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz)),grain.xyz*.001,grainBaked);
int grainKind=int(mix(uGrainKind,grain.w*.001-2.0,grainBaked)+.5);
vGrainMix=uGrainKinds[grainKind];
vGrainAt*=uGrainScales[grainKind];
`;
  const fragmentHead=`
uniform sampler2D uGrainMap;
uniform float uPigment;
varying vec3 vGrainAt;
varying vec4 vGrainMix;
vec3 grainPigment(vec3 c){return mix(c,c*(c*(c*.305306011+.682171111)+.012522878),uPigment);}
vec4 grainTexel(){
  vec3 side=abs(cross(dFdx(vGrainAt),dFdy(vGrainAt)));
  vec2 at=side.y>max(side.x,side.z)?vGrainAt.xz:side.x>side.z?vGrainAt.zy:vGrainAt.xy;
  return texture2D(uGrainMap,at*${TILES.toFixed(2)}+vec2(.37,.11))*2.0-1.0;
}
`;
  const fragmentColor=`
#if defined(USE_COLOR_ALPHA)
diffuseColor*=vec4(grainPigment(vColor.rgb),vColor.a);
#elif defined(USE_COLOR)
diffuseColor.rgb*=grainPigment(vColor);
#endif
vec4 grainHere=grainTexel();
diffuseColor.rgb*=max(.25,1.0+dot(grainHere,vGrainMix));
`;

  const kindOf=material=>index[material.userData.finish]??(material.metalness>=.4?index.metal:index.plain);
  function decorate(shader){
    const material=this,lambert=material.isMeshLambertMaterial,data=material.userData,kind=kindOf(material);
    Object.assign(shader.uniforms,{
      uGrainMap:{value:grainTexture},uGrainKinds:kindUniform,uGrainScales:scaleUniform,uGrainKind:{value:kind},uPigment:{value:data.linearColor?0:1}
    });
    shader.vertexShader=vertexHead+(lambert?"varying float vGrainRim;\n":"")+shader.vertexShader
      .replace("#include <begin_vertex>","#include <begin_vertex>"+vertexBody);
    shader.fragmentShader=shader.fragmentShader
      .replace("#include <common>","#include <common>"+fragmentHead+(lambert?"varying float vGrainRim;\n":""))
      .replace("vec4 diffuseColor = vec4( diffuse, opacity );","vec4 diffuseColor=vec4(grainPigment(diffuse),opacity);")
      .replace("#include <color_fragment>",fragmentColor);
    if(lambert){
      shader.vertexShader=shader.vertexShader.replace("#include <lights_lambert_vertex>",`#include <lights_lambert_vertex>
float grainFacing=1.0-abs(dot(normalize(transformedNormal),normalize(mvPosition.xyz)));
vGrainRim=grainFacing*grainFacing*grainFacing;`);
      shader.fragmentShader=shader.fragmentShader.replace("#include <envmap_fragment>",`
outgoingLight+=vIndirectFront*RECIPROCAL_PI*vGrainRim*(.10+diffuseColor.rgb*.55);
#include <envmap_fragment>`);
      return;
    }
    shader.fragmentShader=shader.fragmentShader
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal=normalize(normal+(grainHere.xyz-grainHere.www*.4)*(.035+.05*metalnessFactor));`)
      .replace("#include <lights_fragment_maps>",`#include <lights_fragment_maps>
#if defined(RE_IndirectSpecular)&&!defined(USE_ENVMAP)
vec3 grainSky=ambientLightColor,grainGround=ambientLightColor*.45;
#if NUM_HEMI_LIGHTS>0
grainSky+=hemisphereLights[0].skyColor;grainGround+=hemisphereLights[0].groundColor;
#endif
vec3 grainMirror=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix);
float grainRough=material.specularRoughness,grainSoft=.10+grainRough*.9;
float grainBand=exp(-pow((grainMirror.y-.10)/(.12+grainRough*.5),2.0));
radiance+=(mix(grainGround*.55,grainSky,smoothstep(-grainSoft,grainSoft,grainMirror.y))+grainSky*grainBand*(1.0-grainRough)*.85)*1.25;
float grainFacing=1.0-saturate(dot(geometry.normal,geometry.viewDir));
reflectedLight.indirectDiffuse+=grainSky*grainFacing*grainFacing*grainFacing*(.10+material.diffuseColor*.55);
#endif`);
  }
  const cacheKey=function(){
    // Quem definiu um onBeforeCompile próprio (terreno, vidro, espectros) continua com a chave original.
    return Object.prototype.hasOwnProperty.call(this,"onBeforeCompile")?this.onBeforeCompile.toString():"acabamento-1";
  };

  function install(THREE){
    if(installed)return;
    installed=true;
    grainTexture=new THREE.DataTexture(grainPixels(),SIZE,SIZE,THREE.RGBAFormat);
    grainTexture.wrapS=grainTexture.wrapT=THREE.RepeatWrapping;
    grainTexture.magFilter=THREE.LinearFilter;grainTexture.minFilter=THREE.LinearMipmapLinearFilter;
    grainTexture.generateMipmaps=true;grainTexture.anisotropy=2;grainTexture.needsUpdate=true;
    kindUniform={value:kinds.map(kind=>new THREE.Vector4(...weights[kind]))};
    scaleUniform={value:kinds.map(kind=>fineness[kind]??1)};
    for(const type of [THREE.MeshLambertMaterial,THREE.MeshStandardMaterial]){
      type.prototype.onBeforeCompile=function(shader,renderer){
        if(renderer&&!renderer.capabilities.isWebGL2)return;
        decorate.call(this,shader);
      };
      type.prototype.customProgramCacheKey=cacheKey;
    }
  }
  // Diz de que é feito um material. linearColor marca as cores que o próprio módulo já converteu.
  function tag(material,finish,linearColor=false){
    material.userData.finish=finish;
    if(linearColor)material.userData.linearColor=true;
    return material;
  }
  function tagAll(finish,...materials){for(const material of materials)tag(material,finish)}
  // Olhos e outros materiais sem luz: a conversão é feita direto na cor.
  function pigment(...materials){for(const material of materials)material.color.convertSRGBToLinear();return materials[0]}
  return {install,tag,tagAll,pigment,kindOf,index,kinds};
})();
QuimiCraftFinish.install(THREE);
