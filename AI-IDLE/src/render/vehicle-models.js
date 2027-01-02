import * as THREE from 'three';
import {Lote} from './lote.js';
import {P,luz} from './models3d.js';
import {CAMADA,ESCALA} from './texturas.js';

export const TRAFFIC_SCALE=2;
export const VEHICLE_AXLES={
 car:{r:.163,center:.164,z:.395,ax:[-.60,.60],y:-.09,depth:.096},
 van:{r:.163,center:.164,z:.395,ax:[-.60,.60],y:-.09,depth:.096},
 bus:{r:.197,center:.168,z:.43,ax:[-1.05,1.08],y:0,depth:.125},
 truck:{r:.19,center:.115,z:.40,ax:[-1.30,-.85,1.05],y:0,depth:.115}
};
const glass={c:0x8fb4c9,r:.10,m:.12,q:'vd'},rubber={...P.borracha,l:'rubberTread'},chrome={...P.aco,l:'brushedTrim'},interior={c:0x54636d,r:.82,l:'furnitureUpholstery'},black=P.grafite;
const paint=c=>({c,r:.28,m:.37,l:'vehiclePaint'}),v=p=>new THREE.Vector3(...p),mix=(a,b,t)=>a+(b-a)*t,inter=(a,b,t)=>a.map((p,i)=>mix(p,b[i],t)),samples=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n));
export function surface(k,rows,m,expected){
 const B=k.buf[m.q||'op'];k._pre(0,0,0,{});const h=rows.length,w=rows[0].length,ids=[],aim=v(expected),es=ESCALA[CAMADA[m.l||'liso']],U=Array(w).fill(0),V=Array(h).fill(0);
 for(let j=1;j<w;j++)U[j]=U[j-1]+v(rows[Math.floor(h/2)][j]).distanceTo(v(rows[Math.floor(h/2)][j-1]));
 for(let i=1;i<h;i++)V[i]=V[i-1]+v(rows[i][Math.floor(w/2)]).distanceTo(v(rows[i-1][Math.floor(w/2)]));
 for(let i=0;i<h;i++){const a=[];for(let j=0;j<w;j++){const p=rows[i][j],du=v(rows[i][Math.min(w-1,j+1)]).sub(v(rows[i][Math.max(0,j-1)])),dv=v(rows[Math.min(h-1,i+1)][j]).sub(v(rows[Math.max(0,i-1)][j])),n=du.cross(dv);if(n.lengthSq()<1e-12)n.copy(aim);if(n.dot(aim)<0)n.negate();n.normalize();a.push(k._v(B,m,...p,...n.toArray(),U[j]/es,V[i]/es));}ids.push(a);}
 for(let i=0;i<h-1;i++)for(let j=0;j<w-1;j++){
  const a=ids[i][j],b=ids[i][j+1],c=ids[i+1][j+1],d=ids[i+1][j];
  const n=v(rows[i][j+1]).sub(v(rows[i][j])).cross(v(rows[i+1][j+1]).sub(v(rows[i][j])));
  if(n.lengthSq()<1e-13)continue;
  if(n.dot(aim)>=0)B.i.push(a,b,c,a,c,d);else B.i.push(a,c,b,a,d,c);
 }
}
const patch=(k,a,b,m,aim,n=3)=>surface(k,samples(0,1,n).map(t=>a.map((p,i)=>inter(p,b[i],t))),m,aim);
function profile(knots,x,col){let i=0;while(i<knots.length-2&&x>knots[i+1][0])i++;const a=knots[i],b=knots[i+1],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return mix(a[col],b[col],t*t*(3-2*t));}
function lowerShell(k,knots,m,axle,{door=null,base=.17}={}){
 const ar=axle.r+.018,lo=knots[0][0],hi=knots.at(-1)[0],xs=[...new Set([...samples(lo,hi,32),...knots.map(a=>a[0]),...axle.ax.flatMap(x=>samples(x-ar,x+ar,14)),...(door||[])].map(x=>+Math.max(lo,Math.min(hi,x)).toFixed(5)))].sort((a,b)=>a-b);
 const width=x=>profile(knots,x,1),top=x=>profile(knots,x,2),bottom=x=>Math.min(top(x)-.025,base+Math.max(0,...axle.ax.map(a=>Math.abs(x-a)<ar?Math.sqrt(Math.max(0,ar*ar-(x-a)**2)):0)));
 const rows=(s,xx)=>xx.map(x=>[[x,bottom(x),s*(width(x)-.029)],[x,mix(bottom(x),top(x),.23),s*width(x)],[x,mix(bottom(x),top(x),.76),s*width(x)],[x,top(x),s*(width(x)-.032)]]);
 for(const s of [-1,1]){
  const chunks=s<0&&door?[xs.filter(x=>x<=door[0]),xs.filter(x=>x>=door[1])]:[xs];
  for(const xx of chunks)if(xx.length>1){surface(k,rows(s,xx),m,[0,0,s]);surface(k,xx.map(x=>[[x,bottom(x),s*(width(x)-.029)],[x,bottom(x)-.006,s*(width(x)-.090)]]),black,[0,-1,0]);}
 }
 const deck=(xx,from=-1)=>{if(xx.length>1)surface(k,xx.map(x=>samples(from,1,6).map(t=>[x,top(x)+.013*(1-t*t),(width(x)-.032)*t])),m,[0,1,0]);};if(door){deck(xs.filter(x=>x<=door[0]));deck(xs.filter(x=>x>=door[1]));deck(xs.filter(x=>x>=door[0]&&x<=door[1]),-.12);}else deck(xs);
 for(const [x,s] of [[lo,-1],[hi,1]]){const low=samples(-1,1,6).map(t=>[x,bottom(x),t*(width(x)-.029)]),high=samples(-1,1,6).map(t=>[x,top(x)+.013*(1-t*t),t*(width(x)-.032)]);patch(k,low,high,m,[s,0,0],2);}
 k.caixa(hi-lo-.12,.055,.50,black,(lo+hi)/2,base-.055,0,{b:.009});
}
function cabin(k,spec,m,{door=null}={}){
 const {rear,front,bottomRear,bottomFront,yBottom,yTop,zBottom,zTop}=spec,xx=samples(rear,front,10);
 const roof=(x,t)=>[x,yTop-.012*t*t+.008*Math.sin(Math.PI*(x-rear)/(front-rear)),t*zTop];
 surface(k,xx.map(x=>samples(-1,1,8).map(t=>roof(x,t))),m,[0,1,0]);
 surface(k,xx.map(x=>samples(-1,1,4).map(t=>[x,roof(x,t)[1]-.024,t*zTop])),interior,[0,-1,0]);
 for(const s of [-1,1]){
  const p=(t,up)=>[(spec.sideFlat&&up&&t>.55&&t<.81?mix(bottomRear,bottomFront,t):mix(up?rear:bottomRear,up?front:bottomFront,t)),up?yTop-.015:yBottom,s*(up?zTop:zBottom)],ranges=s<0&&door?[[0,.18],[.205,.36],[.385,.56],[.57,(door[0]-bottomRear)/(bottomFront-bottomRear)],[(door[1]-bottomRear)/(bottomFront-bottomRear),.80],[.81,1]]:spec.intervals||[[0,.47],[.50,1]];
  for(const [a,b] of ranges){
   const xa=p(a,false)[0],xb=p(b,false)[0];if(s<0&&door&&xa<door[1]-1e-6&&xb>door[0]+1e-6)continue;
   patch(k,samples(a+.005,b-.005,5).map(t=>p(t,false)),samples(a+.005,b-.005,5).map(t=>p(t,true)),glass,[0,0,s],3);
   for(const t of [a,b])k.tubo([p(t,false),p(t,true)],spec.pillar||.015,black,{n:2,seg:5,tensao:0});
  }
  for(const t of [0,1])k.tubo([p(t,false),p(t,true)],spec.pillar||.015,m,{n:2,seg:6,tensao:0});
  k.tubo([[rear,yTop-.015,s*zTop],[front,yTop-.015,s*zTop]],.015,m,{n:2,seg:5,tensao:0});if(s<0&&door){for(const [a,b] of [[bottomRear+.012,door[0]],[door[1],bottomFront-.012]])k.tubo([[a,yBottom,s*zBottom],[b,yBottom,s*zBottom]],.017,m,{n:2,seg:5,tensao:0});}else k.tubo([[bottomRear,yBottom,s*zBottom],[bottomFront,yBottom,s*zBottom]],.017,m,{n:2,seg:5,tensao:0});
 }
 for(const [x,bx,s] of [[rear,bottomRear,-1],[front,bottomFront,1]]){
  const lo=samples(-1,1,8).map(t=>[bx-s*.010*t*t,yBottom,t*zBottom]),hi=samples(-1,1,8).map(t=>[x-s*.007*t*t,yTop-.018-.010*t*t,t*zTop]);
  patch(k,lo,hi,glass,[s,.25,0],4);k.tubo([lo[0],lo[4],lo[8]],.011,black,{n:4,seg:5});k.tubo([hi[0],hi[4],hi[8]],.013,m,{n:4,seg:5});
 }
}
function chairAt(k,x,y,z,w=.19,h=.14,d=.18){k.caixa(d,.05,w,interior,x,y,z,{b:.015});k.caixa(.045,h,w,interior,x-d/2+.006,y+.035,z,{rz:.12,b:.013});}
function wheelAtOrigin(k,a,s){
 const h=a.depth,r=a.r;
 k.cil(r*.975,r*.975,h,rubber,0,-h/2,0,18,{rx:Math.PI/2,b:.012});
 for(const z of [-h/2+.01,h/2-.01])k.toro(r*.80,.008,rubber,0,0,z,{s1:4,s2:16});
 k.cil(r*.65,r*.65,.012,chrome,0,-.006,s*(h/2+.001),16,{rx:Math.PI/2,b:.004});
 k.cil(r*.28,r*.28,.014,black,0,-.007,s*(h/2+.008),12,{rx:Math.PI/2,b:.003});
 for(let j=0;j<5;j++)k.em(0,0,s*(h/2+.009),0,0,j*Math.PI*2/5,k=>k.caixa(r*.45,.025,.009,chrome,r*.35,-.0125,0,{b:.003}));
}
const staticWheels=(k,id)=>{const a=VEHICLE_AXLES[id];for(const x of a.ax)for(const s of [-1,1])k.em(x,a.center,s*a.z,0,0,0,k=>wheelAtOrigin(k,a,s));};
export function vehicleWheels(R,root,id){const a=VEHICLE_AXLES[id],groups=[];for(const x of a.ax)for(const s of [-1,1]){const l=new Lote(),g=new THREE.Group();wheelAtOrigin(l,a,s);l.malhas(R,g,0,2);g.position.set(x,a.center+a.y,s*a.z);root.add(g);groups.push(g);}return {radius:a.r,groups,angle:0};}
export function rotateVehicleWheels(w,distance){if(!w||!Number.isFinite(distance)||distance===0)return;w.angle=(w.angle-distance/w.radius)%(Math.PI*2);for(const g of w.groups)g.rotation.z=w.angle;}
export function carModel(k,color,van=false,{dynamic=false}={}){
 const id=van?'van':'car',m=paint(color),a=VEHICLE_AXLES[id],knots=van?[[-.968,.36,.405],[-.78,.425,.455],[-.40,.442,.465],[.30,.442,.463],[.69,.43,.415],[.92,.365,.345],[.970,.315,.324]]:[[-.968,.34,.355],[-.78,.42,.405],[-.38,.442,.418],[.30,.442,.423],[.68,.43,.386],[.90,.37,.338],[.970,.31,.32]];
 lowerShell(k,knots,m,a,{base:.165});
 const spec=van?{rear:-.78,front:.18,bottomRear:-.86,bottomFront:.53,yBottom:.462,yTop:1.04,zBottom:.40,zTop:.354,pillar:.019}:{rear:-.61,front:.27,bottomRear:-.72,bottomFront:.53,yBottom:.423,yTop:.842,zBottom:.40,zTop:.327,pillar:.015};
 for(const x of [.08,-.32])for(const z of [-.20,.20])chairAt(k,x,spec.yBottom+.009,z,.23,van?.25:.23,.21);
 k.caixa(.17,.067,.68,black,.40,spec.yBottom+.003,0,{b:.014});const steeringX=van?.189:.139,steeringY=van?.670:.576;k.tubo([[.40,spec.yBottom+.035,-.20],[steeringX,steeringY,-.20]],.012,black,{n:3,seg:6,tensao:0});k.toro(van?.073:.049,van?.00135:.00085,black,steeringX,steeringY,-.20,{ry:Math.PI/2,s1:5,s2:14});cabin(k,spec,m);
 for(const s of [-1,1]){
  k.caixa(.105,.050,.07,m,.395,.495,s*.447,{b:.014});k.caixa(.011,.035,.055,glass,.347,.50,s*.446,{b:.003});
  for(const x of [-.34,.19])k.caixa(.10,.023,.018,chrome,x,spec.yBottom-.047,s*.437,{b:.004});
  k.tubo([[-.04,spec.yBottom-.021,s*.44],[-.045,.215,s*.44]],.0035,black,{seg:4,n:2,tensao:0});
  k.caixa(.020,.067,.153,black,.974,.274,s*.224,{b:.010});k.caixa(.011,.042,.132,luz(0xfff0d4,2.8),.986,.286,s*.224,{b:.007});
  k.caixa(.019,.060,.15,black,-.973,.279,s*.223,{b:.009});k.caixa(.010,.042,.128,luz(0xe64735,2.2),-.985,.290,s*.223,{b:.006});
  if(van)k.caixa(.025,.25,.016,m,-.48,.566,s*.366,{b:.003});
 }
 k.caixa(.025,.082,.43,black,.953,.209,0,{b:.008});for(let j=0;j<3;j++)k.caixa(.023,.009,.41,chrome,.969,.224+j*.022,0,{b:0});
 k.caixa(.024,.051,.185,P.papel,-.971,.225,0,{b:.004});k.caixa(.022,.034,.19,P.papel,.969,.176,0,{b:.004});
 k.caixa(.034,.065,.68,black,-.97,.14,0,{b:.012});if(!dynamic)staticWheels(k,id);
}
export function busModel(k,{dynamic=false}={}){
 const m=paint(0x3484a3),a=VEHICLE_AXLES.bus,knots=[[-1.78,.35,.66],[-1.66,.43,.70],[-1.32,.46,.72],[1.22,.46,.72],[1.63,.43,.70],[1.784,.35,.65]];
 lowerShell(k,knots,m,a,{door:[.34,.92],base:.197});
 const spec={rear:-1.56,front:1.55,bottomRear:-1.70,bottomFront:1.71,yBottom:.72,yTop:1.60,zBottom:.422,zTop:.408,pillar:.019,sideFlat:true,intervals:[[0,.18],[.205,.36],[.385,.545],[.57,.62],[.63,.79],[.81,1]]};
 k.caixa(1.98,.043,.74,black,-.65,.689,0,{b:.005});k.caixa(.72,.043,.74,black,1.28,.689,0,{b:.005});k.caixa(.58,.043,.33,black,.63,.689,.203,{b:.005});
 k.caixa(.18,.07,.68,m,-1.62,.655,0,{b:.012});k.caixa(.18,.07,.68,m,1.64,.655,0,{b:.012});k.caixa(.54,.055,.36,black,.63,.235,-.24,{b:.005});k.caixa(.54,.055,.22,chrome,.63,.43,-.28,{b:.006});k.caixa(.54,.052,.18,black,.63,.595,-.17,{b:.005});
 for(const x of [-1.28,-.85,-.42,-.01])for(const z of [-.265,.265])chairAt(k,x,.72,z,.225,.26,.26);
 chairAt(k,1.12,.72,.24,.23,.28,.24);k.caixa(.16,.09,.62,black,1.45,.72,0,{b:.013});k.tubo([[1.45,.80,.24],[1.23,.919,.24]],.017,black,{n:3,seg:6,tensao:0});k.toro(.075,.00135,black,1.23,.919,.24,{ry:Math.PI/2,s1:5,s2:16});cabin(k,spec,P.branco,{door:[.34,.92]});
 for(const s of [-1,1]){
  for(const x of [-1.38,-.81,-.25])k.caixa(.50,.05,.017,m,x,.735,s*.423,{b:.004});
  k.caixa(.04,.065,.080,black,1.43,.97,s*.50,{b:.009});k.tubo([[1.42,.92,s*.42],[1.46,.95,s*.52]],.013,chrome,{seg:5,n:3});
  k.caixa(.017,.075,.16,luz(0xfff0d0,2.7),1.794,.37,s*.28,{b:.009});k.caixa(.019,.13,.13,luz(0xe84035,2.1),-1.79,.34,s*.29,{b:.009});
  k.caixa(.02,.065,.59,chrome,s*1.771,.23,0,{b:.006});
 }
 k.caixa(.025,.12,.63,black,1.782,.52,0,{b:.008});for(let i=0;i<4;i++)k.caixa(.020,.012,.59,chrome,1.79,.535+i*.025,0,{b:0});
 k.caixa(1.03,.072,.58,{...P.claro,l:'vehicleComposite'},-.44,1.601,0,{b:.023});for(let i=0;i<5;i++)k.caixa(.05,.009,.42,P.malha,-.84+i*.17,1.680,0,{b:0});
 if(!dynamic)staticWheels(k,'bus');
}
export function truckModel(k,color,{dynamic=false}={}){
 const m=paint(0xe7e9e7),cargo={c:color,r:.65,m:.25,l:'vehicleCargo'},a=VEHICLE_AXLES.truck;
 lowerShell(k,[[.55,.34,.42],[.70,.43,.49],[1.15,.43,.53],[1.40,.36,.48]],m,{...a,ax:[1.05]},{base:.19});
 k.caixa(2.97,.10,.64,black,-.17,.13,0,{b:.013});
 for(const x of [-1.30,-.85])for(const s of [-1,1]){const r=.216,row=samples(0,Math.PI,14).map(t=>[x+Math.cos(t)*r,.19+Math.sin(t)*r,s*.449]);patch(k,row,row.map(([x,y,z])=>[x,y+.026,z-s*.06]),black,[0,1,s*.3],2);}
 const spec={rear:.67,front:1.19,bottomRear:.58,bottomFront:1.35,yBottom:.51,yTop:1.35,zBottom:.408,zTop:.36,pillar:.020};
 k.caixa(.76,.065,.79,m,.97,.455,0,{b:.015});for(const z of [-.20,.20])chairAt(k,1.02,.525,z,.245,.28,.22);k.caixa(.13,.085,.68,black,1.24,.53,0,{b:.015});k.tubo([[1.24,.60,-.20],[1.153,.751,-.20]],.014,black,{n:3,seg:6,tensao:0});k.toro(.084,.00155,black,1.153,.751,-.20,{ry:Math.PI/2,s1:5,s2:14});cabin(k,spec,m);
 const w=2.28,x=-.55,e=.92,h=1.115,y=.305;
 k.caixa(w,.045,e,black,x,y,0,{b:.006});k.caixa(w,.065,e,cargo,x,y+h-.065,0,{b:.011});k.caixa(.045,h-.11,e,cargo,x+w/2-.0225,y+.045,0,{b:.006});
 for(const s of [-1,1]){
  k.caixa(w,h-.11,.036,cargo,x,y+.045,s*(e-.036)/2,{b:.007});k.caixa(w,.033,.046,chrome,x,y+.04,s*.452,{b:.004});k.caixa(w,.035,.046,chrome,x,y+h-.065,s*.452,{b:.004});k.caixa(.035,h-.09,.047,chrome,x-w/2+.018,y+.045,s*.448,{b:.004});
  k.caixa(.045,.051,.083,chrome,1.00,.235,s*.405,{b:.006});k.caixa(.08,.055,.06,m,1.06,.735,s*.445,{b:.009});k.caixa(.03,.075,.16,luz(0xfff1d0,3),1.407,.35,s*.28,{b:.005});k.caixa(.03,.09,.13,luz(0xe43b33,2),-1.716,.23,s*.34,{b:.005});
 }
 for(let i=0;i<3;i++)k.caixa(.28,.22,.28,{c:0xbd986a,r:.85,l:'carton'},-.35+i*.28,.35,-.12,{b:.008});
 k.caixa(.08,.085,.81,chrome,-1.68,.285,0,{b:.006});k.caixa(.06,.045,.80,chrome,-1.68,1.352,0,{b:.004});
 k.caixa(.024,.105,.62,black,1.414,.25,0,{b:.005});for(let i=0;i<4;i++)k.caixa(.020,.009,.59,chrome,1.419,.273+i*.018,0,{b:0});
 if(!dynamic){staticWheels(k,'truck');for(let i=0;i<9;i++)k.caixa(.025,.11,.82,{...P.claro,l:'vehicleCargo'},-1.697,.36+i*.111,0,{b:.004});}
}
export function truckRollup(R,root){const slats=[];for(let j=0;j<9;j++){const l=new Lote(),g=new THREE.Group();l.caixa(.025,.108,.82,{...P.claro,l:'vehicleCargo'},0,-.054,0,{b:.003});l.caixa(.022,.010,.79,chrome,-.014,-.049,0,{b:0});l.malhas(R,g,0,2);root.add(g);slats.push(g);}const result={slats,amount:0};setTruckDoor(result,0);return result;}
export function setTruckDoor(door,amount){if(!door)return;door.amount=Math.max(0,Math.min(1,amount));for(const [i,g] of door.slats.entries()){const y=.414+i*.111+door.amount*1.03,stop=1.34,overflow=Math.max(0,y-stop);g.position.set(-1.697+overflow,Math.min(y,stop),0);g.rotation.z=Math.min(Math.PI/2,overflow/.075*Math.PI/2);}}

export function busDoors(R,root){
 const doors=[];
 for(const s of [-1,1]){
  const k=new Lote(),g=new THREE.Group();
  k.caixa(.275,.39,.036,P.grafite,0,0,0,{b:.008});
  k.caixa(.23,.78,.018,P.vidro,0,.41,-.004,{b:0});
  for(const side of [-1,1])k.caixa(.024,1.24,.038,P.grafite,side*.126,0,0,{b:.003});
  k.caixa(.275,.035,.038,P.grafite,0,1.205,0,{b:.003});
  k.malhas(R,g,0,2);g.position.set(.63+s*.14,.31,-.475);root.add(g);doors.push({g,s});
 }
 return doors;
}
export const setBusDoor=(doors,amount)=>{for(const o of doors||[])o.g.position.x=.63+o.s*(.14+.28*Math.max(0,Math.min(1,amount)));};
