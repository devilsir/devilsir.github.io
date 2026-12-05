import * as T from '../Pocket-Companions/vendor/three.module.js';
import { loadModel } from './model-loader.mjs';

let renderer, fatal=false, queue=Promise.resolve(), cache;
function localCache(){
 if(!cache)cache=typeof caches==='undefined'?Promise.resolve(null):caches.open('catalogo-miniaturas-v5').catch(()=>null);
 return cache;
}
async function render(r){
 const modelUrl=r.previewModel||r.url;
 const jerry=r.path==='BackRooms/models/jerry_procedural.glb';
 const key=new URL(r.url,location.href);key.searchParams.set('catalogo-miniatura',String(r.revision||r.size||0));
 if(r.previewModel)key.searchParams.set('previa-texturizada',String(r.previewRevision||r.previewModel));
 // Invalidate just this poster; the GLB revision still handles future model exports.
 if(jerry)key.searchParams.set('enquadramento','jerry-ave-poleiro-v2');
 if(r.path==='BackRooms/models/jerry_flying.glb')key.searchParams.set('material','vertex-colors');
 const disk=await localCache();const hit=await disk?.match(key.href).catch(()=>null);
 if(hit)return hit.blob();
 if(r.format==='blend'&&!r.previewModel){
   const path=decodeURIComponent(new URL(r.url,location.href).pathname).slice(1);
   const response=await fetch('./api/model-poster?'+new URLSearchParams({path}),{headers:{'X-Catalog-Preview':'1'},signal:AbortSignal.timeout(20000)}).catch(()=>null);
   if(response?.ok){const b=await response.blob();if(disk)await disk.put(key.href,new Response(b,{headers:{'Content-Type':'image/png'}})).catch(()=>{});return b}
 }
 if(fatal)throw Error('WebGL indisponível');
 if(!renderer){
    try{renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(240,144,false)}
    catch(e){fatal=true;throw e}
 }
 const width=jerry?400:240,height=jerry?240:144;
 renderer.setSize(width,height,false);
 const result=await loadModel(modelUrl,AbortSignal.timeout(220000));
 try{
   const scene=new T.Scene();scene.background=new T.Color(jerry?0x435367:0x465467);scene.add(result.scene);
   scene.add(new T.HemisphereLight(0xfff4d5,0x6c7b99,2.2));
   const keyLight=new T.DirectionalLight(0xffe3bd,2.65);keyLight.position.set(3,5,4);scene.add(keyLight);const rim=new T.DirectionalLight(0xd0e6ff,2.2);rim.position.set(-3,3,-5);scene.add(rim);
   if(r.previewModel){
     const idle=result.animations.find(c=>/perched.idle/i.test(c.name));
     if(idle){const mixer=new T.AnimationMixer(result.scene);mixer.clipAction(idle).play();mixer.setTime(.35);}
   }
   const box=new T.Box3().setFromObject(result.scene), c=box.getCenter(new T.Vector3()), r0=box.getBoundingSphere(new T.Sphere()).radius;
   if(box.isEmpty()||!Number.isFinite(r0)||r0<1e-8)throw Error('modelo vazio');
   let camera;
   if(jerry){
     // Keep the complete stand and tail, but bring the bird forward in the card.
     const aspect=width/height,size=box.getSize(new T.Vector3());
     const half=Math.max(size.y*.60,Math.hypot(size.x,size.z)*.59/aspect);
     camera=new T.OrthographicCamera(-half*aspect,half*aspect,half,-half,r0*.01,r0*15);
     camera.position.copy(c).add(new T.Vector3(-.93,.17,.50).normalize().multiplyScalar(r0*4));
   }else{
     camera=new T.PerspectiveCamera(38,width/height,r0*.01,r0*32);
     camera.position.copy(c).add(new T.Vector3(2.2,1.5,3.3).multiplyScalar(r0));
   }
   camera.lookAt(c);
   renderer.render(scene,camera);
   const b=await new Promise((ok,err)=>renderer.domElement.toBlob(b=>b?ok(b):err(Error('miniatura indisponível')),'image/webp',jerry?.90:.83));
   if(disk)await disk.put(key.href,new Response(b,{headers:{'Content-Type':b.type}})).catch(()=>{});
   return b;
 }finally{
   result.scene.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){
      for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();
   }});renderer.renderLists.dispose();
 }
}
export function thumbnail(asset,stillNeeded){
 const job=queue.then(()=>stillNeeded()?render(asset):null);
 queue=job.catch(()=>{});
 return job;
}