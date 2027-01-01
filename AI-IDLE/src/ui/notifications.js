import {timeAt,calendarDuration,calendarClock,CLOCK_EXPLANATION} from '../sim/calendar.js';
import { h, fill, btn, dateStr } from './dom.js';
import { icone } from './icones.js';
import { notificationList, unreadNotifications, markNotificationsRead, dismissNotification, clearNotifications } from '../sim/notifications.js';

export function createNotifications(G, navigate, closeOther) {
  const badge=h('span.notify-count',{hidden:true},'0');
  const trigger=h('button.notify-toggle',{type:'button','aria-label':'Notificações','aria-expanded':'false',title:'Notificações'},icone('sino',20),badge);
  const list=h('div.notify-list',{role:'list'}), empty=h('p.muted','Nenhuma notificação.');
  const drawer=h('aside.notify-drawer',{hidden:true,'aria-label':'Histórico de notificações'},
    h('header.notify-head',h('h3','Notificações'),h('button.iconbtn',{type:'button','aria-label':'Fechar notificações',onclick:()=>close()},icone('fechar',19))),
    h('div.notify-tools',btn('Limpar histórico',()=>{clearNotifications(G.S);update(true)},{cls:'sm'}),h('span.muted','As mensagens do diário são preservadas.')),list);
  let signature='';
  const close=()=>{drawer.hidden=true;trigger.setAttribute('aria-expanded','false');};
  const open=()=>{if(!G.S)return;closeOther();drawer.hidden=false;trigger.setAttribute('aria-expanded','true');markNotificationsRead(G.S);update(true);};
  trigger.addEventListener('click',()=>drawer.hidden?open():close());
  function update(force=false) {
    const S=G.S;if(!S)return;
    if(!drawer.hidden)markNotificationsRead(S);
    const n=unreadNotifications(S);badge.hidden=n===0;badge.textContent=n>99?'99+':String(n);
    trigger.setAttribute('aria-label',n?`Notificações, ${n} novas`:'Notificações');
    if(drawer.hidden)return;
    const records=notificationList(S), sig=records.map(x=>x.id).join('|');
    if(!force&&sig===signature)return;signature=sig;
    const sc=list.scrollTop;
    fill(list,records.length?records.map(x=>h('article.notify-card.'+x.kind,{role:'listitem'},
      h('div.notify-copy',h('small',dateStr(timeAt(S,x.h)),` · ${calendarClock(S,x.h)}`),h('p',x.text),
        (x.link==='noticias'&&G.replayNews&&S.news?.find(n=>n.h===x.h&&x.text.endsWith(n.t)))?btn('Rever telejornal',()=>{close();G.replayNews(S.news.find(n=>n.h===x.h&&x.text.endsWith(n.t)));},{cls:'sm'}):null,
        x.link&&x.link!=='missoes'?btn('Abrir',()=>{close();navigate(x);},{cls:'sm'}):x.link==='missoes'?btn('Ver metas',()=>{close();navigate({...x,link:'painel',tab:'Metas'});},{cls:'sm'}):null),
      h('button.notify-dismiss',{type:'button','aria-label':'Excluir notificação',title:'Excluir',onclick:()=>{dismissNotification(S,x.id);update(true)}},icone('fechar',15)))):empty);
    list.scrollTop=sc;
  }
  return {trigger,drawer,update,open,close,get opened(){return !drawer.hidden}};
}
