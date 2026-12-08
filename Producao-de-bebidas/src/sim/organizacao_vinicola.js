const limiteCoordenada = 100;

export function normalizarOrganizacao(valor) {
  if (!valor || typeof valor !== 'object') return {};
  return Object.fromEntries(Object.entries(valor).slice(0,200).filter(([id,p]) =>
    /^[\w:-]{1,90}$/.test(id) && p && [p.x,p.z].every(n => Number.isFinite(n) && Math.abs(n) <= limiteCoordenada) &&
    Number.isInteger(p.giro) && p.giro >= 0 && p.giro < 4,
  ).map(([id,p]) => [id,{x:p.x,z:p.z,giro:p.giro,guardado:!!p.guardado}]));
}

export function areaOrganizada([a,b,c,d],{x,z,giro}) {
  switch (giro) {
    case 1: return [x+c,x+d,z-b,z-a];
    case 2: return [x-b,x-a,z-d,z-c];
    case 3: return [x-d,x-c,z+a,z+b];
    default: return [x+a,x+b,z+c,z+d];
  }
}

export function sobrepoe([a,b,c,d],[e,f,g,h],m=.10) {
  return a < f+m && b > e-m && c < h+m && d > g-m;
}
