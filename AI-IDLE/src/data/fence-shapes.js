export const FENCE_PATHS = {
  barreira: [[-.5,0],[.5,0]],
  barreira_l: [[-.5,0],[0,0],[0,.5]],
  barreira_u: [[-.5,0],[-.32,0],[-.32,.38],[.32,.38],[.32,0],[.5,0]]
};

export function fencePath(type,rot=0) {
  const r=((rot%4)+4)%4;
  return (FENCE_PATHS[type]||FENCE_PATHS.barreira).map(([x,z])=>r===0?[x,z]:r===1?[-z,x]:r===2?[-x,-z]:[z,-x]);
}

export function fenceConnects(type,rot,dx,dz) {
  if(type!=='seguranca'&&!Object.hasOwn(FENCE_PATHS,type))return false;
  const p=fencePath(type,rot);
  return [p[0],p.at(-1)].some(([x,z])=>x===dx*.5&&z===dz*.5);
}

export function fenceRotation(type,preferred,mods,x,y,f=0,ignore=null) {
  if(type!=='seguranca'&&!Object.hasOwn(FENCE_PATHS,type))return preferred;
  const neighbors=mods.filter(m=>m.id!==ignore&&!m.wait&&(m.f||0)===f&&Math.abs(m.x-x)+Math.abs(m.y-y)===1&&(isFence(m.t)||m.t==='seguranca'&&fenceConnects(m.t,m.r,x-m.x,y-m.y)));
  const score=r=>neighbors.filter(m=>fenceConnects(type,r,m.x-x,m.y-y)).length;
  let best=preferred;
  for(let i=1;i<4;i++){
    const r=(preferred+i)%4;
    if(score(r)>score(best))best=r;
  }
  return best;
}

export const isFence=type=>Object.hasOwn(FENCE_PATHS,type);
const directions=[[1,0],[-1,0],[0,1],[0,-1]];
const rotatePoint=([x,z],r)=>r===0?[x,z]:r===1?[-z,x]:r===2?[-x,-z]:[z,-x];
const sameFloor=(a,b)=>(a.f||0)===(b.f||0);
export function fenceNeighbors(m,mods){
 return directions.filter(([dx,dz])=>mods.some(n=>n.id!==m.id&&!n.wait&&sameFloor(n,m)&&n.x===m.x+dx&&n.y===m.y+dz&&(isFence(n.t)||n.t==='seguranca'&&fenceConnects(n.t,n.r,-dx,-dz))));
}
export function fencePlan(m,mods){
 if(!isFence(m.t))return [];
 const adjacent=fenceNeighbors(m,mods),r=((m.r%4)+4)%4||0;
 if(!adjacent.length)return [fencePath(m.t,r)];
 const covers=q=>adjacent.filter(([dx,dz])=>fenceConnects(m.t,q,dx,dz)).length;
 let best=r;
 for(let i=1;i<4;i++){const q=(r+i)%4;if(covers(q)>covers(best))best=q;}
 if(covers(best)===adjacent.length)return [fencePath(m.t,best)];
 const ends=adjacent.map(([dx,dz])=>[dx*.5,dz*.5]);
 if(ends.length===2)return [[ends[0],[0,0],ends[1]]];
 return ends.map(end=>[[0,0],end]);
}
export function fenceLocalPlan(m,mods){
 const r=((m.r%4)+4)%4||0;
 return fencePlan(m,mods).map(path=>path.map(p=>rotatePoint(p,(4-r)%4)));
}
export function fencePlanConnects(m,mods,dx,dz){
 if(m.t==='seguranca')return fenceConnects(m.t,m.r,dx,dz);
 return fencePlan(m,mods).some(path=>[path[0],path.at(-1)].some(([x,z])=>x===dx*.5&&z===dz*.5));
}
