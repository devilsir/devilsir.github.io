"use strict";
(()=>{
 const params=new URLSearchParams(location.search),asset=params.get("asset"),worker=params.has("worker");
 const reply=(kind,id,extra={})=>parent.postMessage({type:kind,project:"QuimiCraft",asset:id,...extra},location.origin);
 const id=e=>String(e.category)+":"+String(e.key);
 const fail=()=>{const p=document.createElement("p");p.textContent="Não foi possível preparar a prévia original do QuimiCraft.";p.style.cssText="display:block!important;margin:24px";document.body.append(p);reply("qc-native-error",asset)};
 document.querySelectorAll("input,select,textarea").forEach((field,i)=>{
  if(!field.id&&!field.name)field.id="qc-native-field-"+i;
  if(field.matches('textarea,input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="tel"],input[type="password"]')&&!field.hasAttribute("autocomplete"))field.autocomplete="off";
 });
 try{
  const {entries,catalog}=globalThis.qcAssetSource;
  const all=entries(), byId=new Map(all.map(e=>[id(e),e]));
  const categories=Object.fromEntries([...document.querySelectorAll("#catalog [data-category]")].map(b=>[b.dataset.category,b.textContent.trim()]));
  globalThis.qcCatalogManifest=all.map(e=>({
   id:id(e),key:String(e.key),name:e.name,category:categories[e.category]??({produce:"Alimentos",location:"Locais e estruturas"}[e.category]||e.category),
   faction:categories["faction_"+e.factionGroup]||"",detail:String(e.detail||""),alias:String(e.alias||""),
   clips:typeof e.clips==="function"?[]:Object.values(e.clips??{}).map(c=>c.label),
   hasMotion:typeof e.clips==="function"||Object.keys(e.clips??{}).length>0
  }));
  if(worker){
   addEventListener("message",event=>{
    if(event.source!==parent||event.origin!==location.origin||event.data?.type!=="qc-native-thumbnail")return;
    const {asset:which}=event.data,entry=byId.get(which);let dataUrl;
    try{if(entry)dataUrl=catalog.thumbnail(entry)}catch(err){console.warn("Miniatura QuimiCraft",which,err)}
    reply("devilsir-procedural-poster",which,{dataUrl});
   });
   reply("qc-native-ready",null);
  }else if(asset){
   const entry=byId.get(asset);
   if(!entry){fail();return}
   catalog.open(null,entry);
  }else if(!params.has("inventory")){
   catalog.open(null);
  }
 }catch(err){console.error(err);fail()}
})();
