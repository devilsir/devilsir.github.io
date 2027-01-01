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
  const p=fencePath(type,rot);
  return [p[0],p.at(-1)].some(([x,z])=>x===dx*.5&&z===dz*.5);
}
