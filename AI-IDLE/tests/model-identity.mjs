import assert from 'node:assert/strict';
class El {
  constructor(tag,text='') { this.tagName=tag.toUpperCase();this.txt=text;this.className='';this.children=[];this.attrs={};this.dataset={};this.style={};this.events={};this.hidden=false;this.open=false;this.value='';this.parent=null; }
  setAttribute(k,v) { this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(v); }
  appendChild(c) { c.parent=this;this.children.push(c);return c; }
  append(...nodes) { nodes.forEach(n=>this.appendChild(n)); }
  replaceChildren(...nodes) { this.children=[];this.append(...nodes); }
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
  addEventListener(k,f) { this.events[k]=f; }
  get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
  set textContent(t){this.txt=String(t);this.children=[];}
  matches(s){return s[0]==='.'?this.className.split(' ').includes(s.slice(1)):s[0]==='['?Object.hasOwn(this.attrs,s.slice(1,-1)):this.tagName===s.toUpperCase();}
  querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  contains(el){return this===el||this.children.some(c=>c.contains(el));}
  click(){this.events.click?.({target:this});}
  focus(){document.activeElement=this;this.events.focus?.({target:this});}
}
globalThis.Node=El;
globalThis.document={activeElement:null,createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
globalThis.requestAnimationFrame=()=>0;
const {newGame}=await import('../src/sim/state0.js');
const L=await import('../src/sim/lab.js');
const I=await import('../src/sim/infra.js');
const {modelIdentity}=await import('../src/ui/model-identity.js');
const {laboratorio}=await import('../src/ui/panelsB.js');
const {modelOpts}=await import('../src/ui/panelsA.js');
const S=newGame({mode:'sandbox',startDate:'2024-03-01',cash:1e8,seed:19});
S.research.done.push('visao','video','audio','moe');
S.datasets.push({id:'mixed',n:'Dados diversos',tok:1,q:.8,dup:.05,div:.7,mix:{ling:.4,vis:.2,aud:.2,vid:.2},contam:0,pii:0,risk:0});
assert.ok(I.rent(S,'a80',4).ok);
const cases=[
 ['geral','denso',['Texto']],
 ['codigo','moe',['Texto']],
 ['visao','denso',['Texto','Imagem']],
 ['geral','multimodal',['Texto','Imagem','Áudio / voz']],
 ['imagem','multimodal',['Texto','Imagem','Áudio / voz']],
 ['video','multimodal',['Texto','Imagem','Áudio / voz','Vídeo']],
 ['sinteseVoz','denso',['Texto','Áudio / voz']],
 ['midia','denso',['Texto','Imagem','Vídeo']],
];
const G={S,form:{},rerender(){},go(){}};
for(const [purpose,arch,modalities] of cases){
 const r=L.startTraining(S,{n:'Like',p:.1,purpose,arch,where:'cloud',data:['mixed']});assert.ok(r.ok,r.msg);
 r.t.done=r.t.total;assert.ok(L.trainCtl(S,r.t.id,'parar').ok);
 const m=S.models.at(-1), id=modelIdentity(m);assert.deepEqual(id.modalities,modalities);
 assert.equal(id.purpose,L.PURPOSE[purpose].n);
 assert.equal(id.arch,L.ARCH[arch].n);
 G.form.labM=m.id;
 const snapshot=JSON.stringify(m);
 const view=laboratorio.render(G,'Modelos'), card=view.querySelector('.model-identity');
 assert.ok(card.textContent.includes(id.purpose)&&card.textContent.includes(id.arch));
 for(const label of modalities)assert.ok(card.textContent.includes(label));
 assert.ok(view.querySelectorAll('option').some(o=>o.textContent.includes(m.n+' '+m.ver+' · '+id.purpose)));
 assert.ok(modelOpts(S).some(([ref,label])=>ref==='own:'+m.id&&label.includes(id.purpose)));
 assert.equal(JSON.stringify(m),snapshot);
}
assert.deepEqual(modelIdentity({s:{vis:12}}),{purpose:'Finalidade não registrada',arch:'Arquitetura não registrada',modalities:['Imagem']});
console.log('8 tipos treinados, identificação em cartões e seletores, fallback de save antigo e dados preservados.');
