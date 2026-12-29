import {THREE as T} from './three-atlas.js';

export function semFace(geo,altura){
  const p=geo.attributes.position,i=geo.index.array,ix=[];
  for(let j=0;j<i.length;j+=3)if(p.getY(i[j])<altura&&p.getY(i[j+1])<altura&&p.getY(i[j+2])<altura)ix.push(i[j],i[j+1],i[j+2]);
  geo.setIndex(ix);geo.computeBoundingSphere();return geo;
}

export function ajustarReto(nome,p,i){
  if(!/^(Reto e canal anal|Esfíncter anal|Músculo puborretal|Levantador do ânus)/i.test(nome))return;
  for(const v of new Set(i)){
    const h=v*3,y=p[h+1]*1000,z=p[h+2]*1000;
    const a=Math.min(1,Math.max(0,(900-y)/66));
    const f=a*a*(3-2*a)*Math.max(0,Math.min(1,(45-z)/35));
    p[h+1]+=.010*f;
    p[h+2]-=.034*f;
  }
}
