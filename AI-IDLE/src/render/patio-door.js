import { P } from './models3d.js';
import {frameOpening} from './architecture.js';

export const PATIO_DOOR_WIDTH=1.3;
export const patioDoorCenter=length=>length*.175;
export function wallSegments(left,right,center,width=PATIO_DOOR_WIDTH){
  if(center==null)return [[left,right]];
  const a=center-width/2,b=center+width/2;
  return [[left,Math.min(right,a)],[Math.max(left,b),right]].filter(([x,y])=>y-x>.001);
}
export const overlapsDoor=(left,right,center,width=PATIO_DOOR_WIDTH)=>center!=null&&left<center+width/2&&right>center-width/2;
export function patioDoor(k,x,z,depth=.085){
  frameOpening(k,x,z,PATIO_DOOR_WIDTH,2.14,0,{depth,frame:.055,glass:true,open:true,mat:P.grafite});
}
