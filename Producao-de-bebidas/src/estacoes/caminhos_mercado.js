import { ENTRADA_MERCADO, FUNDOS_MERCADO, MOVEIS_MERCADO, obstaculosAmpliacao } from '../sim/layout_mercado.js';

export const dentroArea = (x,z,[a,b,c,d],margem=0) => x > a-margem && x < b+margem && z > c-margem && z < d+margem;
const distancia = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);

function cruzaArea(a,b,area) {
  let entrada = 0, saida = 1;
  for (let eixo=0;eixo<2;eixo++) {
    const min = area[eixo*2], max = area[eixo*2+1];
    const delta = b[eixo]-a[eixo];
    if (Math.abs(delta) < .00001) {
      if (a[eixo] <= min || a[eixo] >= max) return false;
      continue;
    }
    const t0 = (min-a[eixo])/delta, t1 = (max-a[eixo])/delta;
    entrada = Math.max(entrada,Math.min(t0,t1));
    saida = Math.min(saida,Math.max(t0,t1));
    if (saida <= entrada) return false;
  }
  return saida > entrada;
}

export function criarCaminhosMercado(decoracoes,nivel=0,moveis=MOVEIS_MERCADO.map(movel => movel.area),alas=obstaculosAmpliacao(nivel)) {
  const dentroMercado = ([x,z]) => x >= -5.83 && x <= 5.88 && z >= -FUNDOS_MERCADO[nivel]+.17 && z <= 8.28;
  const materiais = [...moveis,...decoracoes,...alas,
    [-6.25,-1.12,ENTRADA_MERCADO-.10,ENTRADA_MERCADO+.10],
    [1.12,6.25,ENTRADA_MERCADO-.10,ENTRADA_MERCADO+.10]];
  return criarCaminhosArea(materiais,dentroMercado,.22);
}

export function criarCaminhosArea(materiais,dentroMercado,margem=.19) {
  const areas = materiais.map(([a,b,c,d]) => [a-margem,b+margem,c-margem,d+margem]);
  const livre = (a,b) => !areas.some(area => cruzaArea(a,b,area));
  const e = .027;
  const cantos = areas.flatMap(([x0,x1,z0,z1]) => [
    [x0-e,z0-e],[x0-e,z1+e],[x1+e,z0-e],[x1+e,z1+e],
  ]).filter(p => dentroMercado(p) && !areas.some(area => dentroArea(...p,area)));
  const ligacoes = cantos.map(a => cantos.map(b => livre(a,b) ? distancia(a,b) : Infinity));

  function origemLivre(pos) {
    if (!areas.some(area => dentroArea(...pos,area))) return pos;
    const candidatos = areas.flatMap(([a,b,c,d]) => [[a-e,pos[1]],[b+e,pos[1]],[pos[0],c-e],[pos[0],d+e]]);
    return [...candidatos,...cantos]
      .filter(p => dentroMercado(p) && !areas.some(area => dentroArea(...p,area)))
      .sort((a,b) => distancia(a,pos)-distancia(b,pos))[0] ?? pos;
  }

  return {
    origemLivre,livre,contido:dentroMercado,
    buscar(origem, destino) {
      if (livre(origem,destino)) return [destino];
      const custo = cantos.map(p => livre(origem,p) ? distancia(origem,p) : Infinity);
      const visitado = new Set(), anteriores = Array(cantos.length).fill(-1);
      let melhor = Infinity, ultimo = -1;
      for (;;) {
        let i = -1, min = melhor;
        for (let j=0;j<custo.length;j++) {
          if (!visitado.has(j) && custo[j] < min) { i = j; min = custo[j]; }
        }
        if (i < 0) break;
        visitado.add(i);
        const fim = custo[i]+distancia(cantos[i],destino);
        if (fim < melhor && livre(cantos[i],destino)) { melhor = fim; ultimo = i; }
        ligacoes[i].forEach((peso,j) => {
          const novo = custo[i]+peso;
          if (novo < custo[j]) { custo[j] = novo; anteriores[j] = i; }
        });
      }
      if (ultimo < 0) return null;
      const trajeto = [destino];
      for (let i=ultimo;i>=0;i=anteriores[i]) trajeto.unshift(cantos[i]);
      return trajeto;
    },
  };
}

export function passoPessoa(pos,alvo,distancia,ocupantes,rota) {
  const dx = alvo[0]-pos.x, dz = alvo[1]-pos.z, falta = Math.hypot(dx,dz);
  if (falta < .005 || distancia <= 0) return 0;
  const passo = Math.min(distancia,falta), ux = dx/falta, uz = dz/falta;
  const origem = [pos.x,pos.z];
  for (const desvio of [0,.80,-.80,Math.PI/2,-Math.PI/2]) {
    const c = Math.cos(desvio), s = Math.sin(desvio);
    const x = pos.x+passo*(ux*c-uz*s), z = pos.z+passo*(uz*c+ux*s);
    if (rota && !rota.livre(origem,[x,z])) continue;
    const impedido = ocupantes.some(outro => {
      if (outro === pos || Math.abs(outro.y-pos.y) > .6) return false;
      const antes = Math.hypot(pos.x-outro.x,pos.z-outro.z);
      const depois = Math.hypot(x-outro.x,z-outro.z);
      return depois < .53 && depois < antes-.0001;
    });
    if (!impedido) { pos.x=x; pos.z=z; return passo; }
  }
  return 0;
}
