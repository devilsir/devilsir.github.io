import {calendarDuration} from '../sim/calendar.js';
import {h,num,short} from './dom.js';
import {hudMetrics} from '../sim/hud-metrics.js';

const fmt=v=>v===null?'—':v>9999?'>'+num(9999)+'%':num(v,v>=100?0:1)+'%';
export function createHudReadouts(){
 const up=h('span.hud-change.hud-up',{'aria-hidden':'true'},'↑ —'),down=h('span.hud-change.hud-down',{'aria-hidden':'true'},'↓ —');
 const active=h('span.hud-change.hud-up',{'aria-hidden':'true'},'(0)'),delivered=h('span.hud-rate',{'aria-hidden':'true'},'0/24h op.');
 let usersBtn,taskBtn;
 const update=(S,users,jobs)=>{
  const m=hudMetrics(S),period=m.window===24?'últimas 24 horas operacionais (6h de calendário)':'desde início da medição ('+m.window+' h operacionais)';
  const usersTitle='Novas adesões: '+num(m.gained)+(m.up===null?' (sem base anterior)':' ('+fmt(m.up)+')')+'; cancelamentos/perdas: '+num(m.lost)+(m.down===null?' (sem base anterior)':' ('+fmt(m.down)+')')+'. '+period+'. Base registrada inicial: '+num(m.base)+'. Contas gratuitas e pagas por produto; migração entre planos e pausas temporárias não são novos usuários nem cancelamentos. Uma pessoa pode ter contas em produtos diferentes.';
  const jobTitle='Entregues corretamente: '+num(jobs)+'. '+num(m.active)+' encomenda(s) com equipe atribuída e sem bloqueio. '+num(m.delivered)+' entregas corretas: '+period+'. Tempo operacional, não tempo real; equivale a '+calendarDuration(m.window)+' de calendário.';
  const set=(el,txt)=>{if(el.textContent!==txt)el.textContent=txt;};
  const attr=(el,key,val)=>{if(!el.getAttribute||el.getAttribute(key)!==val)el.setAttribute(key,val);};
  set(up,'↑ '+(m.up===null&&m.gained?'+'+short(m.gained):fmt(m.up)));set(down,'↓ '+(m.down===null&&m.lost?'−'+short(m.lost):fmt(m.down)));set(active,'('+short(m.active)+')');set(delivered,short(m.delivered)+'/'+(m.window===24?'24':m.window)+'h op.');
  if(usersBtn){attr(usersBtn,'title',usersTitle);attr(usersBtn,'aria-label','Usuários ativos: '+num(users)+'. '+usersTitle);attr(usersBtn,'data-t',usersTitle);}
  if(taskBtn){attr(taskBtn,'title',jobTitle);attr(taskBtn,'aria-label',jobTitle);attr(taskBtn,'data-t',jobTitle);}
 };
 return {userLine:h('span.hud-metrics',up,down),taskLine:h('span.hud-metrics',active,delivered),bindUsers:el=>usersBtn=el,bindTasks:el=>taskBtn=el,update};
}
