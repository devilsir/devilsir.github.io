export const CALENDAR_RATE=4;
export const HOUR_MS=36e5;
export const DAY_MS=24*HOUR_MS;
export const calendarOn=S=>Number.isFinite(S.calendar?.anchorHour);
export function timeAt(S,h=S.hour){
 const a=S.calendar?.anchorHour;
 const elapsed=Number.isFinite(a)&&h>a?a+(h-a)/CALENDAR_RATE:h;
 return S.start+elapsed*HOUR_MS;
}
export const calendarDay=S=>Math.floor(timeAt(S)/DAY_MS);
export const calendarElapsedDay=S=>calendarDay(S)-Math.floor(S.start/DAY_MS);
export const operationalNow=S=>S.start+S.hour*HOUR_MS;
export function operationHourAt(S,date){
 const elapsed=(date-S.start)/HOUR_MS,a=S.calendar?.anchorHour;
 return Number.isFinite(a)&&elapsed>a?a+(elapsed-a)*CALENDAR_RATE:elapsed;
}
export const calendarHours=h=>h/CALENDAR_RATE;
export const SPEEDS=Object.freeze([0,1,4,16,48]);
export function eventAge(S,e){
 return Number.isFinite(e.cal0)?calendarDay(S)-e.cal0:Math.floor(S.hour/24)-e.d0;
}
export function migrateCalendar(S){
 if(!calendarOn(S)){
  const oldDay=Math.floor(S.hour/24);
  S.calendar={anchorHour:S.hour,lastDay:Math.floor(operationalNow(S)/DAY_MS)};
  for(const e of S.events||[])if(!Number.isFinite(e.cal0))e.cal0=calendarDay(S)-Math.max(0,oldDay-e.d0);
 }
 return S.calendar;
}
export function calendarDuration(operationalHours){
 if(!Number.isFinite(operationalHours))return '—';
 const m=Math.max(0,Math.ceil(calendarHours(operationalHours)*60)),days=Math.floor(m/1440),hours=Math.floor((m%1440)/60),minutes=m%60;
 return [days?days+'d':'',hours?hours+'h':'',minutes?minutes+'min':''].filter(Boolean).join(' ')||'0h';
}
export const calendarClock=(S,h=S.hour)=>{const d=new Date(timeAt(S,h));return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');};
export const CLOCK_EXPLANATION='Calendário histórico: 4 horas operacionais equivalem a 1 hora no calendário. Pesquisas, obras, entregas e cobranças mantêm o ritmo operacional. 24 h operacionais = 6 h do calendário.';
