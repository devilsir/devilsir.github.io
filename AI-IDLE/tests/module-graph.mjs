import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
const m={exports:{}};
new Function('exports','module',process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'])(m.exports,m);
const acorn=m.exports;
const root=resolve(new URL('..',import.meta.url).pathname);
const sources=new Map();
function pathOf(id,from){
 if(id==='three')return resolve(root,'vendor/three/three.module.js');
 if(id.startsWith('three/addons/'))return resolve(root,'vendor/three/addons',id.slice('three/addons/'.length));
 if(id.startsWith('.'))return resolve(dirname(from),id);
 throw new Error('Importação desconhecida '+id+' em '+from);
}
function trace(file){
 if(sources.has(file))return;
 const source=readFileSync(file,'utf8'),ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module'});sources.set(file,ast);
 for(const n of ast.body)if(n.source?.value)trace(pathOf(n.source.value,file));
}
trace(resolve(root,'src/main.js'));
assert.ok(sources.size>60);
const globals=new Set([...Object.getOwnPropertyNames(globalThis),'window','document','navigator','localStorage','sessionStorage','location','history','screen','devicePixelRatio','innerWidth','innerHeight','outerWidth','outerHeight','performance','requestAnimationFrame','cancelAnimationFrame','addEventListener','removeEventListener','matchMedia','alert','confirm','prompt','Image','Audio','AudioContext','webkitAudioContext','Path2D','CanvasRenderingContext2D','HTMLElement','HTMLCanvasElement','Node','Element','CustomEvent','Event','MouseEvent','PointerEvent','DOMParser','File','FileReader','Blob','URL','URLSearchParams','TextEncoder','TextDecoder','ResizeObserver','IntersectionObserver','MutationObserver','OffscreenCanvas','getComputedStyle','structuredClone','atob','btoa','undefined','arguments']);
const child=(n,fn)=>{for(const [k,v] of Object.entries(n)){if(k==='start'||k==='end')continue;if(v?.type)fn(v,k);else if(Array.isArray(v))for(const a of v)if(a?.type)fn(a,k);}};
const bindings=(n,set)=>{if(!n)return;switch(n.type){case'Identifier':set.add(n.name);break;case'RestElement':bindings(n.argument,set);break;case'AssignmentPattern':bindings(n.left,set);break;case'ObjectPattern':for(const p of n.properties)bindings(p.type==='RestElement'?p.argument:p.value,set);break;case'ArrayPattern':for(const t of n.elements)bindings(t,set);break;}};
function undeclared(ast){
 const names=new Set(globals),missing=new Set();
 function declare(n){switch(n.type){case'ImportDeclaration':for(const a of n.specifiers)bindings(a.local,names);break;case'VariableDeclarator':bindings(n.id,names);break;case'ClassDeclaration':case'ClassExpression':bindings(n.id,names);break;case'FunctionExpression':case'FunctionDeclaration':case'ArrowFunctionExpression':bindings(n.id,names);for(const p of n.params)bindings(p,names);break;case'CatchClause':bindings(n.param,names);break;}child(n,declare);}
 declare(ast);
 function ref(n,parent,key){
  if(n.type==='Identifier'){
   if((parent?.type==='MemberExpression'||parent?.type==='Property'||parent?.type==='MethodDefinition'||parent?.type==='PropertyDefinition')&&key==='property'&&!parent.computed)return;
   if(['Property','MethodDefinition','PropertyDefinition'].includes(parent?.type)&&key==='key'&&!parent.computed)return;
   if(['ImportSpecifier','ExportSpecifier','ImportDefaultSpecifier','ImportNamespaceSpecifier','LabeledStatement','BreakStatement','ContinueStatement','MetaProperty'].includes(parent?.type))return;
   if(!names.has(n.name))missing.add(n.name);
  }
  child(n,(a,k)=>ref(a,n,k));
 }
 ref(ast,null,'');return [...missing].sort();
}
const errors=[];
for(const [file,ast] of sources)if(file.includes('/src/'))for(const id of undeclared(ast))errors.push(file.slice(root.length+1)+': '+id);
assert.deepEqual(errors,[]);
console.log('Static imports and unbound identifiers: '+sources.size+' modules checked.');
