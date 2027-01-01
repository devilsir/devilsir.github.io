import {helpHeading} from './training-help.js';
import {h,btn,tag,num,pct,fill} from './dom.js';
import {DATA_CATEGORIES,sourceInfo,eligiblePretrain,trainingDataStats} from '../sim/lab.js';
import {familyName} from '../sim/model-versions.js';
import {modelBrand} from '../sim/branding.js';

export function selectedPretrain(G){
 const pre=G.S.datasets.filter(eligiblePretrain),valid=new Set(pre.map(d=>d.id)),prior=Array.isArray(G.form.trData)?G.form.trData:pre.slice(0,1).map(d=>d.id);
 const ids=[...new Set(prior)].filter(id=>valid.has(id));
 if(!Array.isArray(G.form.trData)||ids.length!==prior.length||ids.some((id,i)=>id!==prior[i]))G.form.trData=ids;
 const chosen=pre.filter(d=>ids.includes(d.id));
 return {pre,ids,chosen,stats:trainingDataStats(chosen)};
}
export function trainingDataPicker(G){
 const root=h('div.training-data-picker'),list=h('div.training-data-list'),count=h('p.muted');
 const current=()=>selectedPretrain(G),category=()=>G.form['tr.dataCat']||'all';
 const visible=()=>current().pre.filter(d=>category()==='all'||sourceInfo(d.src).category===category());
 const change=ids=>{G.form.trData=[...new Set(ids)];selectedPretrain(G);G.rerender();};
 const all=btn('Selecionar todos aptos',()=>change(current().pre.map(d=>d.id)),{cls:'sm'});
 const filtered=btn('Selecionar visíveis',()=>change([...current().ids,...visible().map(d=>d.id)]),{cls:'sm'});
 const clear=btn('Limpar seleção',()=>change([]),{cls:'sm'});
 function draw(){
  const {pre,ids,stats}=current(),shown=visible();
  count.textContent=ids.length+' de '+pre.length+' aptos selecionados · '+num(stats.total,2)+' bi brutos · '+num(stats.unique,2)+' bi únicos · '+shown.length+' visíveis';
  all.disabled=!pre.length||ids.length===pre.length;filtered.disabled=!shown.length||shown.every(d=>ids.includes(d.id));clear.disabled=!ids.length;
  fill(list,shown.length?shown.map(d=>{const meta=sourceInfo(d.src);return h('label.ck.training-dataset',h('input',{type:'checkbox',checked:ids.includes(d.id),'aria-label':d.n,onchange:e=>change(e.target.checked?[...current().ids,d.id]:current().ids.filter(id=>id!==d.id))}),h('span',h('b',d.n),h('small',DATA_CATEGORIES[meta.category]+' · '+meta.provider+' · '+num(d.tok,2)+' bi tokens · qualidade '+pct(d.q))));}):h('div.empty',pre.length?'Nenhum conjunto apto nesta categoria.':'Nenhum conjunto apto. Dados humanos ou em processamento não entram no pré-treino.'));
 }
 const categorySelect=h('select',{'aria-label':'Categoria do pré-treino',onchange:e=>{G.form['tr.dataCat']=e.target.value;draw();}},[['all','Todas as categorias'],...Object.entries(DATA_CATEGORIES)].map(([k,n])=>h('option',{value:k,selected:k===category()},n)));
 root.appendChild(h('label.f','Categoria',categorySelect));root.appendChild(h('div.row',all,filtered,clear));root.appendChild(count);root.appendChild(list);
 root.appendChild(h('p.muted','Os filtros não retiram conjuntos selecionados de outras categorias. Somente dados disponíveis para pré-treino entram nos totais.'));
 draw();return root;
}

export function modelFamilies(S){
 const map=new Map();
 for(const m of S.models||[]){const k=familyName(m.n);const old=map.get(k);if(!old||(m.versionSeq||0)>(old.versionSeq||0)||((m.versionSeq||0)===(old.versionSeq||0)&&(m.born||0)>(old.born||0)))map.set(k,m);}
 return [...map].sort((a,b)=>a[1].n.localeCompare(b[1].n,'pt-BR'));
}
export function trainingModelName(G){
 const key=G.form['tr.family']||'new',m=modelFamilies(G.S).find(([k])=>k===key)?.[1];
 if(!m&&key!=='new')G.form['tr.family']='new';
 return m?m.n.trim().replace(/\s+/g,' '):G.form['tr.n']||'Aurora';
}
export function trainingNamePicker(G){
 const families=modelFamilies(G.S),key=G.form['tr.family']||'new',selected=families.find(([k])=>k===key)?.[1];
 const input=h('input',{type:'text',value:G.form['tr.n']??'Aurora',maxLength:24,'aria-label':'Nome do novo modelo',oninput:e=>G.form['tr.n']=e.target.value});
 return h('div.training-name-picker',helpHeading(G,'nome','Família do modelo'),h('label.f',h('select',{'aria-label':'Família do modelo',onchange:e=>{G.form['tr.family']=e.target.value;G.rerender();}},[['new','Novo modelo'],...families.map(([id,m])=>[id,m.n.trim().replace(/\s+/g,' ')])].map(([id,n])=>h('option',{value:id,selected:(selected?key:'new')===id},n)))),
 selected?h('div',h('p.muted','Novo treinamento da família '+selected.n+'. A sequência de versões será incrementada sem sobrescrever as anteriores.'),btn('Usar identidade visual da família',()=>{G.form['tr.brand']=modelBrand(G.S,selected);G.rerender();},{cls:'sm'})):h('label.f','Nome do novo modelo',input),h('p.muted','Nome não altera desempenho. A identidade visual é independente; os ajustes e dados continuam sob seu controle.'));
}
