import {h,fill,btn,tag,num,usd,RES} from './dom.js';
import {PARTS} from '../data/hardware.js';
import {serverWatts} from '../sim/compute.js';
import * as I from '../sim/infra.js';

export function assemblyEditor(G,P){
  const S=G.S,opts=[],status=h('div.card',{'aria-live':'polite'}),action=btn('Montar',()=>{RES(I.assemble(S,P));refresh();G.rerender();},{cls:'pri'});
  let last='';
  const refresh=()=>{
    const q=I.assemblyQuote(S,P),key=JSON.stringify([q,opts.map(([id])=>I.inv(S,id))]);
    if(last===key)return;last=key;
    for(const [id,o] of opts){const t=PARTS[id].n+' (estoque '+I.inv(S,id)+')';if(o.textContent!==t)o.textContent=t;}
    action.disabled=!q.ok;status.className='card '+(q.ok?'good':'bad');
    fill(status,h('h4',q.errors.length?'Montagem indisponível':q.ok?'Montagem pronta':q.auto?'Caixa insuficiente':'Peças insuficientes'),q.errors.map(e=>h('div','✗ '+e)),q.errors.length?null:h('p',num(q.watts)+' W · '+PARTS[P.gpu[0]].vram*P.gpu[1]+' GB VRAM · '+PARTS[P.ram[0]].gb*P.ram[1]+' GB RAM'),
      q.parts.map(x=>h('div.row',h('span',PARTS[x.id].n),tag(x.stock+'/'+x.qty,x.missing?'b':'g'))),q.errors.length?null:h('p.muted','Valor de referência das peças: '+usd(q.value)+'. '+(q.auto?'Compra automática de peças faltantes: '+usd(q.extra)+'.':'Custo adicional de montagem: US$ 0.')));
  };
  const opt=(t,cur,on)=>h('select',{'aria-label':t,onchange:e=>{on(e.target.value);refresh();}},Object.entries(PARTS).filter(([,p])=>p.t===t).map(([id,p])=>{const o=h('option',{value:id,selected:id===cur},p.n);opts.push([id,o]);return o;}));
  const qty=(arr,max,label)=>{const change=e=>{arr[1]=e.target.value===''?0:Number(e.target.value);refresh();};return h('input',{type:'number',min:1,max,step:1,value:arr[1],style:{width:'72px'},'aria-label':label,oninput:change,onchange:change});};
  const root=h('div.hardware-assembly',{'data-live-readout':''},h('div.grid2',h('label.f','Placa/chassi',opt('board',P.board,v=>P.board=v)),h('label.f','Processador',opt('cpu',P.cpu,v=>P.cpu=v)),h('label.f','GPU',h('div.row',opt('gpu',P.gpu[0],v=>P.gpu[0]=v),qty(P.gpu,8,'Quantidade de GPUs'))),h('label.f','RAM',h('div.row',opt('ram',P.ram[0],v=>P.ram[0]=v),qty(P.ram,32,'Quantidade de RAM'))),h('label.f','SSD',h('div.row',opt('ssd',P.ssd[0],v=>P.ssd[0]=v),qty(P.ssd,8,'Quantidade de SSDs'))),h('label.f','Fonte',opt('psu',P.psu,v=>P.psu=v))),status,h('div.row',action,h('span.muted','Usa as peças do estoque, ou compra faltantes se a facilidade do sandbox estiver ativa.')));
  root._refreshReadout=refresh;refresh();return root;
}
export function hardwareBulk(G,installing){
  const S=G.S,k=installing?'hw.stockBulk':'hw.roleBulk',form=G.form;
  const records=()=>installing?S.stock.map(v=>({v,st:null})):S.sites.flatMap(st=>st.servers.map(v=>({v,st})));
  const sites=()=>S.sites.filter(s=>!installing||!s.building);
  let selected=new Set((form[k+'.ids']||[]).filter(id=>records().some(x=>x.v.id===id)));
  const roleKey=k+'.role',siteKey=k+'.site';
  let sid=form[siteKey]??(installing?(sites().find(s=>s.id===G.world?.site)||sites()[0])?.id:'all');
  if(!sites().some(s=>s.id===sid)&&sid!=='all')sid=installing?sites()[0]?.id:'all';
  let role=Object.hasOwn(I.SERVER_ROLES,form[roleKey])?form[roleKey]:'treino',confirming=false;
  const visible=()=>records().filter(x=>installing||sid==='all'||x.st.id===sid),list=h('div.hw-bulk-list'),summary=h('div',{'aria-live':'polite'}),results=h('div',{'aria-live':'polite'});
  const pick=h('button.btn.pri.sm',{type:'button',onclick:()=>{if(installing){const r=I.installBulk(S,[...selected],sid);report(r);for(const e of r.done)selected.delete(e.id);G.world?.rebuild?.();}else if(!confirming){confirming=true;refresh(true);return;}else{const r=I.changeServerRoles(S,[...selected],role);report(r);for(const id of r.changed)delete form['role.'+id];confirming=false;}persist();G.rerender();}},'Aplicar');
  const report=r=>{form[k+'.result']={msg:r.msg,skipped:r.skipped||[]};RES(r);};
  const persist=()=>{form[k+'.ids']=[...selected];form[siteKey]=sid;form[roleKey]=role;};
  let lastList='',lastSummary='';
  function refresh(force=false){
    const all=records();selected=new Set([...selected].filter(id=>all.some(x=>x.v.id===id)));persist();
    const rows=visible(),lk=JSON.stringify(rows.map(({v,st})=>[v.id,v.name,v.role,v.model,st?.id,selected.has(v.id)]));
    if(force||lk!==lastList){lastList=lk;fill(list,rows.length?rows.map(({v,st})=>h('label.hw-bulk-item',h('input',{type:'checkbox',checked:selected.has(v.id),'aria-label':'Selecionar '+v.name,onchange:e=>{e.target.checked?selected.add(v.id):selected.delete(v.id);confirming=false;refresh(true);}}),h('span',h('b',v.name),h('small',installing?num(serverWatts(v))+' W':st.name+' · '+I.SERVER_ROLES[v.role]+(v.model?' · '+v.model:''))))):h('p.muted','Nenhum equipamento neste filtro.'));}
    const ids=[...selected],plan=installing?I.installPreview(S,ids,sid):null,change=all.filter(x=>selected.has(x.v.id)&&x.v.role!==role),sk=JSON.stringify([ids,plan,change.map(x=>x.v.id),confirming]);
    if(force||sk!==lastSummary){lastSummary=sk;fill(summary,h('p',ids.length+' selecionado(s).'+(installing?' '+plan.done.length+' podem ser instalados; '+plan.skipped.length+' permanecerão no estoque.':' '+change.length+' mudarão de função.')),plan?.skipped.length?h('details',h('summary','Ver impedimentos'),plan.skipped.map(x=>h('p.muted',x.name+': '+x.why))):null,confirming?h('div.card.hl','Confirmar mudança para '+I.SERVER_ROLES[role]+'? Retirar capacidade de outras funções pode reduzir hospedagem, treino ou aluguel; os modelos e configurações ficam preservados.',btn('Cancelar',()=>{confirming=false;refresh(true);},{cls:'sm'})):null);pick.disabled=installing?!plan.done.length:!change.length;pick.textContent=installing?'Instalar '+plan.done.length:confirming?'Confirmar alteração':'Alterar função';}
  }
  const select=(opts,value,on,label)=>h('select',{'aria-label':label,onchange:e=>{on(e.target.value);confirming=false;refresh(true);}},opts.map(([v,n])=>h('option',{value:v,selected:v===value},n)));
  const root=h('div.card.hw-bulk',{'data-live-readout':''},h('h4',installing?'Instalar equipamentos em lote':'Alterar funções em lote'),h('label.f',installing?'Destino':'Filtrar instalação',select([...(installing?[]:[['all','Todas as instalações']]),...sites().map(s=>[s.id,s.name])],sid,v=>sid=v,'Instalação')),installing?null:h('label.f','Nova função',select(Object.entries(I.SERVER_ROLES),role,v=>role=v,'Nova função')),h('div.row',btn('Selecionar todos',()=>{selected=new Set(visible().map(x=>x.v.id));confirming=false;refresh(true);},{cls:'sm'}),btn('Limpar seleção',()=>{selected.clear();confirming=false;refresh(true);},{cls:'sm'})),list,summary,pick,results);
  if(form[k+'.result']){const r=form[k+'.result'];fill(results,h('p',r.msg),r.skipped.length?h('details',h('summary','Itens não alterados'),r.skipped.map(x=>h('p.muted',typeof x==='string'?x:x.name+': '+x.why))):null);}
  root._refreshReadout=()=>refresh();refresh(true);return root;
}
