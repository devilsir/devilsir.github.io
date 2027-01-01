import {h,btn,tag} from './dom.js';
import {TECHMAP} from '../data/research.js';
import {has} from '../sim/core.js';

export function jumpSection(id) {
  globalThis.requestAnimationFrame?.(()=>{
    const node=document.getElementById(id);if(!node)return;
    let ancestor=node.closest?.('details');
    while(ancestor){ancestor.open=true;ancestor=ancestor.parentElement?.closest?.('details');}
    node.scrollIntoView?.({block:'start',behavior:'auto'});
  });
}
export function openTechnology(G,id){
  if(!TECHMAP[id])return;
  G.form.tech=id;G.go('pesquisa','Árvore');jumpSection('tech-focused');
}
export function techLink(G,id){
  const t=TECHMAP[id];if(!t)return null;
  return has(G.S,id)?tag(t.n+' ✓','g'):btn(['Requer: '+t.n,' →'],e=>{e?.stopPropagation?.();openTechnology(G,id);},{cls:'sm req-link',label:'Pesquisar '+t.n});
}
export function targetLink(G,label,panel,tab,setup){
  return btn(label+' →',()=>{setup?.();G.go(panel,tab);},{cls:'sm req-link'});
}
export function modelShortcut(G,id,section){
  G.form.labM=id;G.go('laboratorio','Modelos');if(section)jumpSection(section);
}
