import {GLTFLoader} from '../Pocket-Companions/vendor/GLTFLoader.js';

async function convert(url,signal){
 const path=decodeURIComponent(new URL(url,location.href).pathname).slice(1);
 const target='./api/model-preview?'+new URLSearchParams({path});
 const response=await fetch(target,{signal,headers:{'X-Catalog-Preview':'1'}});
 if(!response.ok){
   const data=await response.json().catch(()=>({}));
   throw new Error(data.message||'Conversão indisponível.');
 }
 return response.arrayBuffer();
}
function runLoader(loader,bytes){
 return new Promise((resolve,reject)=>loader.parse(bytes,'',resolve,reject)).then(result=>{
   // The bundled glTF parser imports COLOR_0 but does not enable it on the material.
   const painted=new Map(),unpainted=new Set();
   result.scene?.traverse(o=>{
     if(!o.isMesh)return;
     const materials=Array.isArray(o.material)?o.material:[o.material];
     if(!o.geometry?.getAttribute('color')){materials.forEach(m=>unpainted.add(m));return}
     const withColors=materials.map(mat=>{
       if(!mat||mat.vertexColors)return mat;
       if(!painted.has(mat)){const color=mat.clone();color.vertexColors=true;color.needsUpdate=true;painted.set(mat,color)}
       return painted.get(mat);
     });
     o.material=Array.isArray(o.material)?withColors:withColors[0];
   });
   for(const mat of painted.keys())if(!unpainted.has(mat))mat.dispose();
   return result;
 });
}
function unsupported(data){
 try{
   const v=new DataView(data), len=v.getUint32(12,true);
   if(v.getUint32(0,true)!==0x46546c67||!len||len>data.byteLength-20)return false;
   const json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,len)));
   return (json.extensionsRequired||[]).some(n=>/draco|meshopt|basisu/i.test(n))
     ||(json.images||[]).some(i=>i.uri&&!i.uri.startsWith('data:'))
     ||(json.buffers||[]).some(i=>i.uri&&!i.uri.startsWith('data:'));
 }catch{return false}
}
export async function loadModel(url,signal){
 const loader=new GLTFLoader();
 if(!/\.glb$/i.test(new URL(url,location.href).pathname))return runLoader(loader,await convert(url,signal));
 let direct;
 try{
   const res=await fetch(url,{signal});if(!res.ok)throw new Error('Arquivo original indisponível');
   const data=await res.arrayBuffer();
   if(!unsupported(data))direct=await runLoader(loader,data);
 }catch(err){if(signal?.aborted)throw err}
 if(direct){
   let geometry=false;direct.scene?.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position?.count)geometry=true});
   if(geometry)return direct;
 }
 return runLoader(loader,await convert(url,signal));
}
