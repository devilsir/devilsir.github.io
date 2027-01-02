import { P } from './models3d.js';

export const PATIO_DOOR_WIDTH=1.3;
export const patioDoorCenter=length=>length*.175;
export function wallSegments(left,right,center,width=PATIO_DOOR_WIDTH){
  if(center==null)return [[left,right]];
  const a=center-width/2,b=center+width/2;
  return [[left,Math.min(right,a)],[Math.max(left,b),right]].filter(([x,y])=>y-x>.001);
}
export const overlapsDoor=(left,right,center,width=PATIO_DOOR_WIDTH)=>center!=null&&left<center+width/2&&right>center-width/2;
export function patioDoor(k,x,z,depth=.085){
  const w=PATIO_DOOR_WIDTH;
  for(const s of [-1,1])k.caixa(.055,2.14,depth,P.grafite,x+s*(w/2-.0275),0,z,{b:0});
  k.caixa(w-.11,.065,depth,P.grafite,x,2.075,z,{b:0});
  k.caixa(w-.11,.025,depth+.06,P.aco,x,0,z,{b:.004});
  k.caixa(.032,2.0,depth,P.grafite,x,.03,z,{b:0});
  for(const s of [-1,1]){
    k.caixa(w/2-.09,1.97,.025,P.vidro,x+s*w/4,.06,z,{b:0});
    k.caixa(.025,.16,.045,P.cromo,x+s*.08,.95,z+.02,{b:0});
  }
}
