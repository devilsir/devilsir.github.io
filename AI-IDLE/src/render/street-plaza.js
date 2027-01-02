import {drawBikeLane} from './urban-activity.js';
import {P,tinta,luz} from './models3d.js';
import {districtReserved,crossAccess} from './street-layout.js';
export function cityAccess(w,h,ext,l,lake){
 const a=w/2,b=h/2,right=a+ext,west=-a-7.2,east=right+21.5;
 const lanes=[{x:west,start:-b-15,end:l.z+.06},{x:east,start:-b-15,end:l.z+.06}];
 const parking={x:west-3.4,z:l.z-3.9,w:3.4,h:5.8};
 const reserved=(x,z,pad=0)=>z>l.z-1.2-pad&&z<l.far+2.25+pad||districtReserved(l,x,z,pad)||crossAccess(l,x,z,pad)||lanes.some(r=>Math.abs(r.x-x)<2.45+pad&&z>r.start-pad&&z<r.end+pad)||Math.abs(x-parking.x)<parking.w/2+pad&&Math.abs(z-parking.z)<parking.h/2+pad;
 return {lanes,parking,reserved};
}
export function curbPieces(lo,hi,gaps){
 const out=[];let cursor=lo;
 for(const [a,b] of [...gaps].sort((x,y)=>x[0]-y[0])){
  if(b<=cursor||a>=hi)continue;if(a>cursor)out.push([cursor,Math.min(a,hi)]);cursor=Math.max(cursor,b);
 }
 if(cursor<hi)out.push([cursor,hi]);return out;
}
export function drawCityAccess(k,l,A,calc,asf,biome){
 const d=l.district;
 drawBikeLane(k,l);
 k.chao(d.x0,d.plaza0,d.x1,d.z1,-.059,calc);
 const border=tinta(l.style.trim,.86);
 k.chao(d.x0,d.plaza0+.04,d.x1,d.plaza0+.14,-.057,border);
 k.chao(d.x0,d.z1-.12,d.x1,d.z1,-.057,border);
 for(let x=d.x0+.4;x<d.x1-.2;x+=1.1)k.chao(x,d.plaza0+.15,x+.025,d.z1-.14,-.056,{...calc,k:.82});
 for(const shop of l.shop){
  const q=shop.apron;
  k.chao(q[0],q[1]+.16,q[2],q[3],-.055,{...calc,k:1.07});
  k.chao(shop.queue[0]-.33,shop.queue[1]-.08,shop.queue[0]+.33,shop.queue[1]+.08,-.053,border);
  k.chao(shop.x-1.42,shop.z-1.25,shop.x+1.42,shop.z+1.18,-.052,{...calc,k:.9});
 }
 const {parking:p}=A;
 for(const lane of A.lanes){
  const x=lane.x;
  k.chao(x-1.30,lane.start,x+1.30,lane.end,-.086,asf);
  k.chao(x-2.35,lane.start,x-1.31,lane.end,-.064,calc);
  k.chao(x+1.31,lane.start,x+2.35,lane.end,-.064,calc);
  for(let z=lane.start+.4;z<lane.end-1;z+=2.5)k.chao(x-.035,z,x+.035,z+1.05,-.084,P.papel);
 }
 k.chao(p.x-p.w/2,p.z-p.h/2,p.x+p.w/2,p.z+p.h/2,-.084,asf);
 k.chao(p.x+p.w/2,p.z-1.3,A.lanes[0].x-1.3,p.z+1.3,-.083,asf);
 for(let i=0;i<3;i++){const z=p.z-p.h/2+i*p.h/3;k.chao(p.x-p.w/2+.16,z,p.x+p.w/2-.16,z+.035,-.081,P.papel);}
 const bench=(x,z)=>{k.caixa(1.18,.055,.33,P.carvalho,x,.31,z,{b:.012});k.caixa(1.18,.32,.048,P.nogueira,x,.38,z+.15,{b:.015,rx:.15});for(const s of [-.44,.44]){k.caixa(.045,.35,.3,P.grafite,x+s,-.04,z,{b:.004});k.caixa(.05,.09,.32,P.aco,x+s,.36,z,{b:.006});}};
 for(const x of [d.x0+.8,d.x1-.8]){
  bench(x,d.z1-.35);
  k.caixa(.32,.45,.32,P.grafite,x+.78,-.045,d.z1-.35,{b:.035});k.caixa(.34,.065,.34,P.aco,x+.78,.40,d.z1-.35,{b:.008});
 }
 for(const x of [l.shop[0].x-2.25,l.shop[1].x+2.25]){
  const z=d.z1-.46;k.caixa(.60,.25,.60,P.concreto,x,-.045,z,{b:.025});k.caixa(.48,.018,.48,{...P.terra,k:.85},x,.205,z,{b:0});
  for(let i=0;i<3;i++)k.esf(.14,{c:biome.folha,r:.86},x+(i-1)*.145,.31,z,{sy:.65,seg:7});
 }
 for(const shop of l.shop){const x=shop.x-1.6,z=shop.z-1.5;k.cil(.023,.045,2.25,P.grafite,x,-.06,z,8);k.caixa(.20,.07,.33,P.grafite,x,2.17,z+.10,{b:.008});k.caixa(.15,.012,.24,luz(0xffdfb2,4),x,2.16,z+.10,{b:0});}
}
