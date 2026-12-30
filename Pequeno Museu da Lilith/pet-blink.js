import * as THREE from "three";
import { BLINK_PROFILES, BLINK_ATLAS } from './blink-profiles.js';

export function configurePetBlink(model, id, options = {}) {
  const profile = BLINK_PROFILES[id];
  if (!profile) return null;
  const meshes = [];
  let head, right, left;
  const lids = [];
  model.traverse(node => {
    if (node.isSkinnedMesh && (profile.mesh[node.name] === node.geometry.attributes.position.count || (id === 'pietro' && node.material?.name === 'Pietro_Coat' && node.geometry.attributes.position.count === 82213))) meshes.push(node);
    if (node.isBone && /^head0(?:_\d+)?$/.test(node.name)) head = node;
    if (node.isBone && (profile.mode === 'onix' ? /^lid_R(?:_|$)/ : /^eyelid_R(?:_|$)/).test(node.name)) right = node;
    if (node.isBone && (profile.mode === 'onix' ? /^lid_L(?:_|$)/ : /^eyelid_L(?:_|$)/).test(node.name)) left = node;
    if (node.isSkinnedMesh && (profile.mode === 'rig' && node.material?.name.endsWith('_Expression') || profile.mode === 'onix' && node.material?.name === 'Pálpebras | veludo')) lids.push(node);
  });
  if (!head || meshes.length !== Object.keys(profile.mesh).length || (profile.mode !== 'timed' && (!left || !right || !lids.length))) return null;
  const scale = model.scale.clone();
  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  if (!(size.y > 0)) return null;
  const camera = new THREE.OrthographicCamera(-.25,.25,.25,-.25,.001,10);
  const pos = new THREE.Vector3(), focus = new THREE.Vector3();
  model.scale.setScalar(1 / size.y);
  model.updateMatrixWorld(true);
  head.getWorldPosition(focus);
  focus.add(new THREE.Vector3(0,.02,.1));
  camera.position.copy(focus).add(new THREE.Vector3(0,0,1));
  camera.lookAt(focus); camera.updateMatrixWorld(true);
  for (const mesh of meshes) {
    const count = mesh.geometry.attributes.position.count, coords = new Float32Array(count*3);
    for (let i=0;i<count;i++) {
      mesh.getVertexPosition(i,pos);
      pos.applyMatrix4(mesh.matrixWorld).project(camera);
      coords[i*3]=(pos.x+1)*325;
      coords[i*3+1]=(1-pos.y)*325;
      coords[i*3+2]=pos.z;
    }
    mesh.geometry.setAttribute('petBlinkCoord',new THREE.BufferAttribute(coords,3));
  }
  model.scale.copy(scale); model.updateMatrixWorld(true);
  const progress = {value:new THREE.Vector2(0,0)},ready = {value:0};
  let disposed = false;
  const texture = new THREE.TextureLoader().load(options.textureUrl || new URL('./models/pet-blinks.png', import.meta.url).href, () => {
    if (disposed) return;
    for (const mesh of lids) {
      const geometry = mesh.geometry;
      const { skinIndex, skinWeight } = geometry.attributes;
      const bones = new Set([mesh.skeleton.bones.indexOf(right),mesh.skeleton.bones.indexOf(left)]);
      if (!geometry.index || bones.has(-1)) continue;
      const isLid = vertex => [0,1,2,3].some(i => bones.has(skinIndex.getComponent(vertex,i)) && skinWeight.getComponent(vertex,i) > 0.05);
      const remaining = [];
      for (let i=0; i<geometry.index.count; i+=3) {
        const tri = [geometry.index.getX(i),geometry.index.getX(i+1),geometry.index.getX(i+2)];
        if (!tri.some(isLid)) remaining.push(...tri);
      }
      geometry.setIndex(remaining);
    }
    ready.value=1;
  });
  texture.flipY=false; texture.colorSpace=THREE.SRGBColorSpace; texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;
  texture.minFilter=texture.magFilter=THREE.LinearFilter; texture.generateMipmaps=false;
  const materialSet = new Set(meshes.map(m => m.material));
  const owner=meshes[0].material;
  owner.petBlinkMap=texture;
  owner.addEventListener('dispose',()=>{disposed=true;});
  for (const material of materialSet) {
    const previous=material.onBeforeCompile, oldKey=material.customProgramCacheKey.bind(material);
    material.onBeforeCompile=function(shader,renderer) {
      previous.call(this,shader,renderer);
      shader.uniforms.uPetBlinkMap={value:texture};
      shader.uniforms.uPetBlinkReady=ready;
      shader.uniforms.uPetBlinkProgress=progress;
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 petBlinkCoord; varying vec3 vPetBlinkCoord;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPetBlinkCoord=petBlinkCoord;');
      const v=profile.eyes, z=profile.gates, [e0,e1]=v;
      const f=n=>Number(n).toFixed(7);
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vPetBlinkCoord;
uniform sampler2D uPetBlinkMap;
uniform vec2 uPetBlinkProgress;
uniform float uPetBlinkReady;
vec4 petBlinkSample(vec2 origin,vec2 tile,vec2 gate){
  vec2 q=(vPetBlinkCoord.xy-origin)/${f(BLINK_ATLAS.tile)};
  if(any(lessThan(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.)))||vPetBlinkCoord.z<gate.x||vPetBlinkCoord.z>gate.y)return vec4(0.);
  return texture2D(uPetBlinkMap,(q+tile)/vec2(${f(BLINK_ATLAS.columns)},${f(BLINK_ATLAS.rows)}));
}
float petBlinkMix(vec4 lid,float phase){
  if(phase<=.001||lid.a<.002)return 0.;
  float threshold=(lid.a*255.-5.)/249.;
  return smoothstep(threshold-.045,threshold+.045,phase);
}`).replace('#include <color_fragment>',`#include <color_fragment>
float petBlinkCover=0.;
if(uPetBlinkReady>.5&&max(uPetBlinkProgress.x,uPetBlinkProgress.y)>.001){
  vec4 lidA=petBlinkSample(vec2(${f(e0[0])},${f(e0[1])}),vec2(${f(e0[2])},${f(e0[3])}),vec2(${f(z[0][0])},${f(z[0][1])}));
  vec4 lidB=petBlinkSample(vec2(${f(e1[0])},${f(e1[1])}),vec2(${f(e1[2])},${f(e1[3])}),vec2(${f(z[1][0])},${f(z[1][1])}));
  float a=petBlinkMix(lidA,uPetBlinkProgress.x), b=petBlinkMix(lidB,uPetBlinkProgress.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,lidA.rgb,a);
  diffuseColor.rgb=mix(diffuseColor.rgb,lidB.rgb,b);
  petBlinkCover=max(a,b);
}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.94,petBlinkCover);');
    };
    material.customProgramCacheKey=()=>oldKey()+'-pet-blink-'+id;
    material.needsUpdate=true;
  }
  let next=1.5+Math.random()*1.7, timer=-1, lastResting=false, amount=0;
  const native = () => {
    if (profile.mode === 'timed') return [0,0];
    const origins=profile.open || [4.43491,4.43491], span=profile.mode==='onix'?1.4629634:.017;
    return [THREE.MathUtils.clamp((right.position.z-origins[0])/span,0,1),THREE.MathUtils.clamp((left.position.z-origins[1])/span,0,1)];
  };
  const phase=(t)=>t<.085?Math.sin(Math.PI*.5*(t/.085)):t<.135?1:t<.245?Math.cos(Math.PI*.5*((t-.135)/.11)):0;
  return {ready,progress, step(delta,pet,resting=false) {
    if (resting) {
      amount=Math.min(1,amount+delta*8);
      progress.value.setScalar(amount);lastResting=true;return;
    }
    if (lastResting) { amount=Math.max(0,amount-delta*6);progress.value.setScalar(amount);if(amount<=.001)lastResting=false;return; }
    const [nr,nl] = native();
    if (Math.max(nr,nl)>.04) { timer=-1; next=2.1+Math.random()*3.4; amount=0; progress.value.set(nr,nl); return; }
    if (timer<0) { next-=delta;if(next<=0)timer=0; }
    if(timer>=0){timer+=delta;amount=phase(timer);if(timer>=.245){timer=-1;next=2.1+Math.random()*3.4;}}
    else amount=0;
    progress.value.set(Math.max(nr,amount),Math.max(nl,amount));
  }};
}
