import * as THREE from '../../vendor/three.module.js';

export function configureLilithBlink(model, textureUrl = new URL('../../assets/models/lilith-blink.png', import.meta.url).href) {
  let coat, expression, right, left;
  model.traverse(node => {
    if (node.isSkinnedMesh && node.material?.name === 'Lilith_Coat') coat = node;
    if (node.isSkinnedMesh && node.material?.name === 'Lilith_Expression') expression = node;
    if (node.isBone && /^eyelid_R(?:_|$)/.test(node.name)) right = node;
    if (node.isBone && /^eyelid_L(?:_|$)/.test(node.name)) left = node;
  });
  if (!coat?.material?.map || coat.geometry.attributes.position.count !== 70019 || expression?.geometry?.attributes?.position.count !== 1967 || !expression.geometry.index || !right || !left) return;
  let disposed = false;
  coat.material.addEventListener('dispose', () => { disposed = true; });
  const texture = new THREE.TextureLoader().load(textureUrl, () => {
    if (disposed) return;
    const geometry = expression.geometry;
    const { skinIndex, skinWeight } = geometry.attributes;
    const eyelids = new Set([expression.skeleton.bones.indexOf(right), expression.skeleton.bones.indexOf(left)]);
    if (eyelids.has(-1)) return;
    const isLid = vertex => [0,1,2,3].some(i => eyelids.has(skinIndex.getComponent(vertex,i)) && skinWeight.getComponent(vertex,i) > 0.05);
    const remaining = [];
    for (let i=0; i<geometry.index.count; i+=3) {
      const tri = [geometry.index.getX(i),geometry.index.getX(i+1),geometry.index.getX(i+2)];
      if (!tri.some(isLid)) remaining.push(...tri);
    }
    geometry.setIndex(remaining);
    ready.value=1;
  });
  coat.material.lilithBlinkMap = texture;
  texture.flipY=false;
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;
  texture.minFilter=THREE.LinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=false;
  const ready = {value:0};
  const blink = {value:new THREE.Vector2()};
  const previous = coat.material.onBeforeCompile;
  const cacheKey = coat.material.customProgramCacheKey.bind(coat.material);
  coat.material.onBeforeCompile = function(shader, renderer) {
    previous.call(this,shader,renderer);
    shader.uniforms.uLilithBlinkTexture = {value:texture};
    shader.uniforms.uLilithBlinkReady = ready;
    shader.uniforms.uLilithBlink = blink;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uLilithBlinkTexture;
uniform float uLilithBlinkReady;
uniform vec2 uLilithBlink;
vec4 lilithLid(vec2 p,vec2 origin,float side){
  vec2 q=(p-origin)/192.;
  if(any(lessThan(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.)))) return vec4(0.);
  return texture2D(uLilithBlinkTexture,vec2((q.x+side)*.5,q.y));
}
float lidAmount(vec4 lid,float progress){
  float threshold=(lid.a*255.-5.)/249.;
  return step(.001,lid.a)*smoothstep(threshold-.045,threshold+.045,progress);
}`).replace('#include <map_fragment>',`#include <map_fragment>
#ifdef USE_MAP
if(uLilithBlinkReady>.5 && max(uLilithBlink.x,uLilithBlink.y)>.001){
  vec2 p=vMapUv*4096.;
  vec4 l=lilithLid(p,vec2(3884.,1379.),0.);
  vec4 r=lilithLid(p,vec2(3900.,3831.),1.);
  float lm=lidAmount(l,uLilithBlink.y);
  float rm=lidAmount(r,uLilithBlink.x);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*l.rgb,lm);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*r.rgb,rm);
}
#endif`);
  };
  coat.material.customProgramCacheKey = () => cacheKey()+'-lilith-lids-1';
  coat.material.needsUpdate = true;
  const before = coat.onBeforeRender;
  coat.onBeforeRender=function(...args){
    before.apply(this,args);
    blink.value.set(THREE.MathUtils.clamp((right.position.z-.08287695)/.017,0,1),THREE.MathUtils.clamp((left.position.z-.07942846)/.017,0,1));
  };
  return {ready,blink};
}
