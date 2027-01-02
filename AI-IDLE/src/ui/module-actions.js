import {h,btn,num} from './dom.js';
import {MODULES} from '../data/hardware.js';
import {rotationInfo,resaleModule} from '../sim/infra.js';
export function moduleActions(st,m,{move,rotate,sell,confirmSale=msg=>globalThis.confirm(msg)}){
 const turn=rotationInfo(st,m.id),blocked=st.servers.some(v=>v.mod===m.id),refund=resaleModule(m),value='US$ '+num(refund,0);
 return h('div.module-controls',
 h('div.row',{style:{marginTop:'6px'}},
 btn('Mover',move,{cls:'sm'}),
 btn('Girar',rotate,{cls:'sm',title:turn.ok?'Girar 90° no lugar (R)':turn.msg,label:'Girar 90 graus no lugar'}),
 btn('Vender',()=>{if(!blocked&&confirmSale('Vender '+MODULES[m.t].n+' por '+value+'?'))sell();},{cls:'sm dng',disabled:blocked,title:blocked?'Retire os servidores antes de vender.':'Revenda: '+value})),
 h('p.muted',blocked?'Retire os servidores antes de vender.':'Revenda: '+value),
 !turn.ok?h('p.muted',turn.msg):null);
}
