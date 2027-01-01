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
  const neighbors=mods.filter(m=>m.id!==ignore&&!m.wait&&(m.f||0)===f&&Math.abs(m.x-x)+Math.abs(m.y-y)===1&&fenceConnects(m.t,m.r,x-m.x,y-m.y));
  const score=r=>neighbors.filter(m=>fenceConnects(type,r,m.x-x,m.y-y)).length;
  let best=preferred;
  for(let i=1;i<4;i++){
    const r=(preferred+i)%4;
    if(score(r)>score(best))best=r;
  }
  return best;
}
