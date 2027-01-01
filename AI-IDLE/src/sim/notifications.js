export const NOTIFICATION_LIMIT = 200;
export function notificationList(S) {
  if (!Array.isArray(S.notifications)) S.notifications = (S.log || []).slice(0, NOTIFICATION_LIMIT).map((l,i)=>({id:'legacy-'+i,h:l.h,kind:l.k,text:l.x,link:l.l,read:true}));
  return S.notifications;
}
export function addNotification(S, kind, text, link = null, tab = null, site = null) {
  if (!text) return;
  const list = notificationList(S);
  if (list[0]?.h === S.hour && list[0].text === text && list[0].kind === kind) return list[0];
  S.notificationSeq = (S.notificationSeq || 0) + 1;
  const n = { id: 'n'+S.notificationSeq, h: S.hour, kind, text, link, tab, site, read: false };
  list.unshift(n);
  if (list.length > NOTIFICATION_LIMIT) list.length = NOTIFICATION_LIMIT;
  return n;
}
export const unreadNotifications = S => notificationList(S).filter(n=>!n.read).length;
export function markNotificationsRead(S) { for(const n of notificationList(S)) n.read=true; }
export function dismissNotification(S, id) { const list=notificationList(S), i=list.findIndex(n=>n.id===id); if(i>=0) list.splice(i,1); }
export function clearNotifications(S) { S.notifications=[]; }
