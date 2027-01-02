import {h,btn} from './dom.js';
import {SANDBOX_OPTIONS,normalizeSandbox} from '../sim/sandbox.js';
export function sandboxOptions(initial,onChange){
 let selected=normalizeSandbox(initial);
 const controls=new Map(),count=h('span.muted',{'aria-live':'polite'});
 function sync(){for(const [id,box] of controls)box.checked=selected[id];count.textContent=Object.values(selected).filter(Boolean).length+' de '+SANDBOX_OPTIONS.length+' opções ativas';}
 function update(values){selected=normalizeSandbox({...selected,...values});onChange({...selected});sync();}
 const root=h('fieldset.sandbox-options',h('legend','Facilidades do sandbox'),h('div.row.sandbox-actions',btn('Selecionar tudo',()=>update(Object.fromEntries(SANDBOX_OPTIONS.map(([k])=>[k,true]))),{cls:'sm pri'}),btn('Limpar seleção',()=>update(Object.fromEntries(SANDBOX_OPTIONS.map(([k])=>[k,false]))),{cls:'sm'}),count),
  h('div.sandbox-grid',SANDBOX_OPTIONS.map(([id,name,desc])=>{const box=h('input',{type:'checkbox',checked:selected[id],onchange:e=>update({[id]:e.target.checked}),'aria-label':name});controls.set(id,box);return h('label.sandbox-choice',box,h('span',h('b',name),h('small',desc)));})),
  h('p.muted','As opções são independentes e podem ser alteradas em Empresa → Finanças. Os eventos econômicos continuam ativos. Limpar seleção desativa as facilidades, mas não desfaz compras, obras e pesquisas já concluídas.'));
 sync();return root;
}
