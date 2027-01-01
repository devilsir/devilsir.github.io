import { h, fill } from './dom.js';
import { icone } from './icones.js';
import { localizarNoMenu } from './menu-search-index.js';

export function montarBuscaMenu(grupos,G) {
  const key='menu.query';
  const field=h('input.menu-search-input',{type:'search',placeholder:'Buscar em todos os menus',value:G.form[key]||'',maxlength:112,autocomplete:'off',spellcheck:false,'aria-label':'Buscar função em todos os menus','aria-controls':'menu-search-results','aria-describedby':'menu-search-feedback'});
  const feedback=h('p.menu-search-feedback',{id:'menu-search-feedback','aria-live':'polite',hidden:true});
  const list=h('ul.menu-search-results',{id:'menu-search-results',hidden:true});
  const clear=h('button.menu-search-clear',{type:'button',title:'Limpar busca','aria-label':'Limpar busca',hidden:!field.value,onclick:()=>{field.value='';G.form[key]='';update(false);field.focus();}},icone('fechar',16));
  let buttons=[], expanded=false, lastQuery='';
  const more=h('button.menu-search-more',{type:'button',hidden:true,onclick:()=>{expanded=!expanded;update(true);}},'Ver todos os resultados');
  const select=item=>{
    if(item.form)Object.assign(G.form,item.form);
    G.form[key]=''; if(item.panel)G.go(item.panel,item.tab);else G.openNotifications?.();
  };
  const update=(suggest=false)=>{
    const query=field.value.trim();if(query!==lastQuery){expanded=false;lastQuery=query;}G.form[key]=field.value;clear.hidden=!query;
    feedback.hidden=list.hidden=!query&&!suggest;
    if(feedback.hidden){buttons=[];fill(list);more.hidden=true;return;}
    const all=localizarNoMenu(grupos,query,query?null:5),results=expanded?all:all.slice(0,query?7:5);
    more.hidden=!query||all.length<=7;more.textContent=expanded?'Ver menos':'Ver todos os '+all.length+' resultados';
    feedback.textContent=query?(results.length?`${all.length} ${all.length===1?'resultado':'resultados'} em todos os menus · ${new Set(all.map(r=>r.group)).size} ${new Set(all.map(r=>r.group)).size===1?'categoria':'categorias'}`:'Nenhum resultado. Tente “contratar”, “entregas” ou “comprar GPU”.'):'Atalhos de todos os menus';
    buttons=results.map(item=>h('button.menu-search-result',{type:'button',onclick:()=>select(item),'data-menu-destination':item.key},
      icone(item.icon,18),h('span.menu-search-summary',h('strong',item.title),h('small',item.description)),h('span.menu-search-path',item.group,' › ',item.tab||'Histórico')));
    fill(list,buttons.map(b=>h('li',b)));
  };
  const root=h('form.menu-search',{role:'search',onsubmit:e=>{e.preventDefault();if(!e.isComposing)buttons[0]?.click();}},
    h('div.menu-search-field',icone('busca',17),field,clear),h('small.menu-search-scope','Busca global · Trabalho, IA, Servidores, Mundo, Empresa e Menu'),feedback,list,more);
  field.addEventListener('focus',()=>{if(!field.value.trim())update(true);});
  field.addEventListener('input',()=>update(true));
  root.addEventListener('keydown',e=>{
    if(e.isComposing||!buttons.length||!['ArrowDown','ArrowUp'].includes(e.key))return;
    const current=buttons.indexOf(document.activeElement);if(e.target!==field&&current<0)return;
    e.preventDefault();
    if(current<0){buttons[e.key==='ArrowDown'?0:buttons.length-1].focus();return;}
    const next=current+(e.key==='ArrowDown'?1:-1);if(next<0||next>=buttons.length)field.focus();else buttons[next].focus();
  });
  root.addEventListener('focusout',e=>{if(!field.value.trim()&&!root.contains(e.relatedTarget))update(false);});
  update(false);return root;
}
