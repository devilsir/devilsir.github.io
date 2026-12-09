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
  const areas=materiais.map(([a,b,c,d])=>[a-margem,b+margem,c-margem,d+margem]);
  function livre(a,b) {
    const minX=Math.min(a[0],b[0]),maxX=Math.max(a[0],b[0]);
    const minZ=Math.min(a[1],b[1]),maxZ=Math.max(a[1],b[1]);
    for(let i=0;i<areas.length;i++) {
      const area=areas[i];
      if(maxX<area[0]||minX>area[1]||maxZ<area[2]||minZ>area[3])continue;
      if(cruzaArea(a,b,area))return false;
    }
    return true;
  }
  function foraDeObstaculo(p) {
    for(let i=0;i<areas.length;i++)if(dentroArea(p[0],p[1],areas[i]))return false;
    return true;
  }
  const e=.027;
  const cantos=areas.flatMap(([x0,x1,z0,z1])=>[
    [x0-e,z0-e],[x0-e,z1+e],[x1+e,z0-e],[x1+e,z1+e],
  ]).filter(p=>dentroMercado(p)&&foraDeObstaculo(p));
  const n=cantos.length, ligacoes=new Float64Array(n*n).fill(Infinity);
  for(let i=0;i<n;i++) {
    ligacoes[i*n+i]=0;
    for(let j=i+1;j<n;j++) {
      const a=cantos[i],b=cantos[j];
      if(livre(a,b))ligacoes[i*n+j]=ligacoes[j*n+i]=distancia(a,b);
    }
  }
  // Buffers reutilizados em buscas síncronas. Não devolvemos nenhuma referência
  // à fila temporária: cada personagem ainda possui sua própria lista de pontos.
  const custo=new Float64Array(n),visitado=new Uint8Array(n),anteriores=new Int32Array(n);
  const destinos=new Map();
  const LIMITE_DESTINOS=24;
  function dadosDestino(destino) {
    const chave=destino[0]+'|'+destino[1];
    const salvo=destinos.get(chave);
    if(salvo) {
      destinos.delete(chave);destinos.set(chave,salvo);
      return salvo;
    }
    if(destinos.size>=LIMITE_DESTINOS)destinos.delete(destinos.keys().next().value);
    const d={pesos:new Float64Array(n).fill(NaN),bloqueado:new Uint8Array(n)};
    destinos.set(chave,d);
    return d;
  }

  function origemLivre(pos) {
    if(foraDeObstaculo(pos))return pos;
    let melhor=Infinity, destino=pos;
    const escolher=p=>{
      if(!dentroMercado(p)||!foraDeObstaculo(p))return;
      const d=distancia(p,pos);
      if(d<melhor){melhor=d;destino=p;}
    };
    for(const [a,b,c,d] of areas) {
      escolher([a-e,pos[1]]);escolher([b+e,pos[1]]);
      escolher([pos[0],c-e]);escolher([pos[0],d+e]);
    }
    for(const p of cantos)escolher(p);
    return destino;
  }

  return {
    origemLivre,livre,contido:dentroMercado,
    buscar(origem,destino) {
      if(livre(origem,destino))return [destino];
      for(let i=0;i<n;i++)custo[i]=livre(origem,cantos[i])?distancia(origem,cantos[i]):Infinity;
      visitado.fill(0);anteriores.fill(-1);
      const fimCache=dadosDestino(destino);
      let melhor=Infinity,ultimo=-1;
      for(;;) {
        let i=-1,min=melhor;
        for(let j=0;j<n;j++) {
          if(!visitado[j]&&custo[j]<min){i=j;min=custo[j];}
        }
        if(i<0)break;
        visitado[i]=1;
        if(Number.isNaN(fimCache.pesos[i]))fimCache.pesos[i]=distancia(cantos[i],destino);
        const fim=min+fimCache.pesos[i];
        if(fim<melhor) {
          if(!fimCache.bloqueado[i])fimCache.bloqueado[i]=livre(cantos[i],destino)?1:2;
          if(fimCache.bloqueado[i]===1){melhor=fim;ultimo=i;}
        }
        const inicio=i*n;
        for(let j=0;j<n;j++){
          const novo=min+ligacoes[inicio+j];
          if(novo<custo[j]){custo[j]=novo;anteriores[j]=i;}
        }
      }
      if(ultimo<0)return null;
      const trajeto=[destino];
      for(let i=ultimo;i>=0;i=anteriores[i])trajeto.push(cantos[i]);
      return trajeto.reverse();
    },
  };
}

const desviosPessoa=[0,.80,-.80,Math.PI/2,-Math.PI/2].map(a=>[Math.cos(a),Math.sin(a)]);
export function passoPessoa(pos,alvo,distancia,ocupantes,rota) {
  const dx = alvo[0]-pos.x, dz = alvo[1]-pos.z, falta = Math.hypot(dx,dz);
  if (falta < .005 || distancia <= 0) return 0;
  const passo = Math.min(distancia,falta), ux = dx/falta, uz = dz/falta;
  const origem = [pos.x,pos.z];
  for (const [c,s] of desviosPessoa) {
    const x = pos.x+passo*(ux*c-uz*s), z = pos.z+passo*(uz*c+ux*s);
    if (rota && !rota.livre(origem,[x,z])) continue;
    const impedido = ocupantes.some(outro => {
      if (outro === pos || Math.abs(outro.y-pos.y) > .6) return false;
      if(Math.abs(x-outro.x)>=.53||Math.abs(z-outro.z)>=.53)return false;
      const antes = Math.hypot(pos.x-outro.x,pos.z-outro.z);
      const depois = Math.hypot(x-outro.x,z-outro.z);
      return depois < .53 && depois < antes-.0001;
    });
    if (!impedido) { pos.x=x; pos.z=z; return passo; }
  }
  return 0;
}
