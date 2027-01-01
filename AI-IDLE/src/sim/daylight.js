import {timeAt,CALENDAR_RATE} from './calendar.js';
import { REGIONS } from '../data/regions.js';
import { DAY, clamp, idx, envelope, post, note, emit } from './core.js';
import { tempPacifico, chuvaPacifico } from './clima.js';

const RAD=Math.PI/180;
const zones={br:-3,us:-5,no:1,eu:0,in:5.5,gc:4,sg:8,cn:8,ke:3};
const amplitudes={br:4.2,us:5.5,no:3.4,eu:3.3,in:4.5,gc:6.5,sg:2.8,cn:5.1,ke:4.5};
const wet={br:[.55,.54,.45,.29,.18,.12,.11,.14,.21,.32,.44,.53],us:[.26,.27,.32,.35,.38,.4,.42,.39,.34,.28,.25,.26],no:[.32,.3,.31,.3,.31,.34,.36,.42,.46,.46,.42,.38],eu:[.52,.47,.43,.4,.38,.4,.44,.46,.48,.52,.55,.55],in:[.05,.04,.06,.08,.2,.68,.83,.82,.61,.21,.08,.06],gc:[.09,.1,.08,.05,.018,.008,.008,.008,.009,.025,.055,.09],sg:[.56,.46,.55,.58,.55,.45,.46,.5,.53,.62,.7,.68],cn:[.17,.2,.29,.36,.48,.61,.65,.59,.43,.25,.21,.17],ke:[.18,.17,.45,.64,.52,.24,.19,.2,.25,.46,.61,.38]};
const frac=x=>x-Math.floor(x);
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const hashString=s=>[...String(s)].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const hash=(seed,a,b=0)=>{let x=(seed^Math.imul(a|0,0x9e3779b1)^Math.imul(b|0,0x85ebca6b))>>>0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;return (x>>>0)/4294967296;};
export function localTime(S,reg,hour=S.hour){
  const ref=S.company?.region||reg, stamp=timeAt(S,hour)+((zones[reg]??0)-(zones[ref]??0))*36e5,absolute=(stamp-S.start)/36e5;
  return {hour:((absolute%24)+24)%24,day:Math.floor(absolute/24),date:new Date(stamp)};
}
export const formatLocalHour=h=>{const m=((Math.round(h*60)%1440)+1440)%1440;return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;};
function declination(date){
  const y=date.getUTCFullYear(),d=(date-Date.UTC(y,0,1))/DAY+1;
  return 23.44*Math.sin(2*Math.PI*(d-81)/365.2422)*RAD;
}
export function dayLight(S,reg,hour=S.hour){
  const time=localTime(S,reg,hour),lat=REGIONS[reg].lat*RAD,dec=declination(time.date),correction=REGIONS[reg].lon/15-(zones[reg]??0),angle=(time.hour+correction-12)*Math.PI/12;
  const x=-Math.cos(dec)*Math.sin(angle),y=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(angle),z=-(Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(angle));
  const daylight=smooth(-.07,.17,y),twilight=(1-smooth(.06,.34,Math.abs(y)))*smooth(-.25,-.045,y);
  const arc=Math.acos(clamp(-Math.tan(lat)*Math.tan(dec),-1,1)),halfDay=arc*12/Math.PI;
  return {...time,direction:[x,y,z],elevation:Math.asin(clamp(y,-1,1))/RAD,daylight,twilight,night:1-daylight,sun:Math.max(0,y),sunrise:12-halfDay-correction,sunset:12+halfDay-correction,period:y<-.12?'Noite':y<.12?(time.hour<12?'Amanhecer':'Anoitecer'):'Dia'};
}
export function subsolarPoint(S){
  const ref=S.company?.region||'br',utc=(timeAt(S)-S.start)/36e5-(zones[ref]??0),date=new Date(S.start+utc*36e5);
  const h=((utc%24)+24)%24,lon=((180+(12-h)*15)%360+360)%360-180;
  return {lat:declination(date)/RAD,lon};
}
export function weatherAt(S,reg,hour=S.hour){
  const t=localTime(S,reg,hour),R=REGIONS[reg],seed=(S.seed^hashString(reg))>>>0,day=Math.floor(S.start/DAY)+t.day,month=t.date.getUTCMonth(),wetness=clamp((wet[reg]?.[month]??.3)+chuvaPacifico(S,reg)*.08,.005,.95);
  const chosen=hash(seed,day,1)<wetness, start=5+hash(seed,day,2)*11, duration=2+hash(seed,day,3)*10;
  const rainShape=chosen?smooth(start-1.2,start+.6,t.hour)*(1-smooth(start+duration-1,start+duration+1,t.hour)):0;
  const cloudNoise=.5+.5*Math.sin(t.hour*.32+hash(seed,day,4)*Math.PI*2);
  let rain=rainShape*(.38+.47*hash(seed,day,5)),cloud=clamp(.12+.28*hash(seed,day,6)+.17*cloudNoise+rainShape*.48,0,1);
  let storm=chosen&&hash(seed,day,7)<(.14+wetness*.28)&&rainShape>.68 ? rainShape*.76:0,wind=clamp(.12+.20*hash(seed,day,8)+rain*.28+storm*.4,0,1),snow=0,heat=0,dry=0,dust=0,smoke=0,flood=0;
  for(const e of S.events||[]){
    if(!e.clima||(e.region&&e.region!==reg))continue;
    // Severe events belong to the simulated day, independent of rendering.
    const f=envelope(S,e),v=e.tempo?Math.min(1,f*2.5):f;
    if(v<=0)continue;
    if(e.clima==='chuva'){rain=Math.max(rain,v);cloud=Math.max(cloud,v*.95);wind=Math.max(wind,v*.35);}
    if(e.clima==='tempestade'){rain=Math.max(rain,v);cloud=Math.max(cloud,v);wind=Math.max(wind,v);storm=Math.max(storm,v);}
    if(e.clima==='enchente'){flood=Math.max(flood,v);rain=Math.max(rain,v*.7);cloud=Math.max(cloud,v*.8);wind=Math.max(wind,v*.3);}
    if(e.clima==='neve'){snow=Math.max(snow,v);cloud=Math.max(cloud,v*.75);wind=Math.max(wind,v*.45);}
    if(e.clima==='calor')heat=Math.max(heat,v);
    if(e.clima==='seca')dry=Math.max(dry,v);
    if(e.clima==='areia'){dust=Math.max(dust,v);wind=Math.max(wind,v);}
    if(e.clima==='fumaca'){smoke=Math.max(smoke,v);wind=Math.max(wind,v*.1);}
  }
  const season=Math.cos(2*Math.PI*((((t.date.getTime()/DAY)+10)%365.25)-200)/365.25)*(R.south?-1:1);
  const temp=R.temp+R.amp*season+(amplitudes[reg]||4)*(1-cloud*.40)*Math.cos(2*Math.PI*(t.hour-15)/24)+idx(S,'tempUp',reg)+tempPacifico(S,reg)+(hash(seed,day,9)-.5)*3-rain*1.8;
  if(temp<.5&&rain>0){snow=Math.max(snow,rain);rain=0;storm*=.35;}
  const label=storm>.45?'Tempestade':snow>.2?'Neve':rain>.18?'Chuva':dust>.25?'Tempestade de areia':smoke>.25?'Fumaça':heat>.4?'Onda de calor':dry>.5?'Seca':cloud>.6?'Nublado':cloud>.32?'Parcialmente nublado':'Céu aberto';
  return {rain,cloud,storm,wind,snow,heat,dry,dust,smoke,flood,temp,label};
}
export function lightningRisk(S,st,w){
  return w.storm>.45&&!st.building?clamp(.013*w.storm*(S.diff?.risk||1)/CALENDAR_RATE,0,.07):0;
}
export function strikeLightning(S,st,w,roll=hash(S.seed^hashString(st.id),S.hour,127)){
  if(st.live.out>0||roll>=lightningRisk(S,st,w))return false;
  const protectedClimate=!!S.protec?.clima, q=st.live;
  const duration=protectedClimate?1:2+Math.floor(hash(S.seed,S.hour,31)*4);
  const cost=Math.round((st.type==='datacenter'?900+Math.min(25000,Math.max(0,S.assets)*.0005):200)*(protectedClimate?.3:1));
  q.out=duration;q.outN=0;q.lightningAt=S.hour;
  post(S,'manutencao',-cost);
  note(S,'alerta',`Raio atingiu ${st.name}: interrupção de ${duration} h e reparos de US$ ${cost.toLocaleString('pt-BR')}.`+(protectedClimate?' O plano climático reduziu o dano.':''),'construir',{tab:'Instalação',site:st.id});
  emit('lightning',{site:st.id,hour:S.hour});emit('sfx','alarm');return true;
}
