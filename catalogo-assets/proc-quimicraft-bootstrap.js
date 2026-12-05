"use strict";
// This preview takes no data from the game's storage.
const localStorage=(()=>{
 const items=Object.create(null), methods={
  getItem:k=>items[k]??null,setItem:(k,v)=>{items[k]=String(v)},removeItem:k=>{delete items[k]},
  key:i=>Object.keys(items)[i]??null,clear:()=>{for(const k of Object.keys(items))delete items[k]}
 };
 return new Proxy(items,{get(t,k){return k==="length"?Object.keys(t).length:Object.hasOwn(methods,k)?methods[k]:t[k]},set(t,k,v){t[k]=String(v);return true}});
})();
Object.defineProperty(window,'localStorage',{configurable:true,value:localStorage});
Object.defineProperty(window,'indexedDB',{configurable:true,value:undefined});
