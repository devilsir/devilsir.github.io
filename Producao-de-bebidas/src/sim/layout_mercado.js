export const ENTRADA_MERCADO = 4.7;
export const PROFUNDIDADE_ADEGA = 2.82;
export const ESCADA_ADEGA = { x:5.05,minX:4.27,maxX:5.83,inicio:3.7,fim:-1.92,degraus:15 };
export const CORPO_BALCAO_MERCADO = {x:3.08,z:-3.23,largura:3.18,profundidade:1.06};
const {x:balcaoX,z:balcaoZ,largura:balcaoL,profundidade:balcaoP} = CORPO_BALCAO_MERCADO;
export const BALCAO_MERCADO = [balcaoX,balcaoZ+1.22];
export function posicaoBalcao(estado) {
  const pos = estado.organizacao?.['mercado:balcao'];
  return pos ? {...pos,angulo:pos.giro*Math.PI/2} : {x:balcaoX,z:balcaoZ,angulo:0,guardado:false};
}
export const FUNDOS_MERCADO = [5.5,9.7,13.9];
export const PRATELEIRAS_AMPLIACAO = [
  [], [[-3.56,-8.88],[3.56,-8.88]], [[-3.56,-13.08],[3.56,-13.08]],
];
export const CAPACIDADE_PRATELEIRA_MERCADO = 27;

export function distribuirGarrafasMercado(lotes,secoes) {
  const prateleiras = secoes.map(tipos => ({tipos,ocupacao:0,garrafas:new Map()}));
  for (const lote of lotes) {
    const tipo = lote.bebida !== 'vinho' ? 'bebida' : lote.barril === 'inox' ? 'vinho' : 'reserva';
    for (let i=0;i<lote.qtd;i++) {
      let melhor, custo = Infinity;
      for (const estante of prateleiras) {
        if (!estante.tipos || estante.ocupacao >= CAPACIDADE_PRATELEIRA_MERCADO) continue;
        const prioridade = estante.ocupacao + (estante.tipos.includes(tipo) ? 0 : CAPACIDADE_PRATELEIRA_MERCADO);
        if (prioridade < custo) { melhor = estante; custo = prioridade; }
      }
      if (!melhor) break;
      melhor.ocupacao++;
      melhor.garrafas.set(lote,(melhor.garrafas.get(lote) ?? 0)+1);
    }
  }
  return prateleiras.map(({garrafas}) => [...garrafas].map(([lote,qtd]) => ({...lote,qtd})));
}

export function obstaculosAmpliacao(nivel) {
  const barreiras = [];
  for (let i=1;i<=nivel;i++) {
    const z = -FUNDOS_MERCADO[i-1];
    barreiras.push([-6.05,-1.52,z-.1,z+.1],[1.52,6.05,z-.1,z+.1]);
    for (const [x,z] of PRATELEIRAS_AMPLIACAO[i]) barreiras.push([x-1.41,x+1.41,z-.29,z+.31]);
  }
  return barreiras;
}

export const MOVEIS_MERCADO = [
  { nome:'Prateleira', area:[-4.20,-3.61,-2.16,1.4] },
  { nome:'Prateleira', area:[-1.28,1,-1.29,-.66] },
  { nome:'Balcão', area:[balcaoX-balcaoL/2,balcaoX+balcaoL/2,balcaoZ-balcaoP/2,balcaoZ+balcaoP/2] },
  { nome:'Escada', area:[4.21,5.89,-1.93,3.71] },
];

const local = (nome,x,z,angulo=0) => ({ nome,x,z,angulo });
export const POSICOES_MERCADO = {
  plantas:[
    local('Fachada',0,5.28), local('Dentro das vitrines',0,3.7), local('Calçada',0,6.62),
  ],
  tapete:[
    local('Entrada',0,3.72), local('Corredor',-1.62,1.78), local('Frente do balcão',...BALCAO_MERCADO),
  ],
  quadros:[
    local('Parede do fundo',-2.7,-5.37), local('Parede esquerda',-5.88,-2.77,Math.PI/2), local('Parede direita',5.88,-3.64,-Math.PI/2),
  ],
  pendentes:[
    local('Salão da entrada',0,1.82), local('Centro do salão',0,-.38), local('Fundo do salão',0,-3.42),
  ],
  banco:[
    local('Junto à vitrine esquerda',-5.43,2.7), local('Parede esquerda ao fundo',-5.52,-3.76),
    local('Parede do fundo',1.08,-4.97,-Math.PI/2),
  ],
  degustacao:[
    local('Fundo à esquerda',-3.64,-3.34), local('Fundo central',1.42,-4.37), local('Salão da entrada',.40,1.69),
  ],
  fachada:[
    local('Centro da fachada',0,4.81), local('Extremidade esquerda',-3.34,4.81), local('Extremidade direita',3.34,4.81),
  ],
};

// Reservas incluem os acessórios que aparecem ao subir de nível.
const reservas = {
  plantas:[[-4.20,-1.75,-.32,.34],[1.75,4.20,-.32,.34]],
  banco:[[-.27,.26,-1.42,.85]],
  degustacao:[[-.92,.92,-.38,.38]],
};

export function posicaoDecoracao(estado,id) {
  const pos = estado.organizacao?.[`mercado:decoracao-${id}`];
  if (pos) return {...pos,angulo:pos.giro*Math.PI/2,nome:pos.guardado ? 'Depósito' : 'Posição personalizada'};
  return posicaoDecoracaoOriginal(estado,id);
}

export function posicaoDecoracaoOriginal(estado,id) {
  const locais = POSICOES_MERCADO[id];
  return locais[estado.posicoesDecoracao?.[id]] ?? locais[0];
}

export function pontoDecoracao(pos,x,z) {
  const cos = Math.cos(pos.angulo), sin = Math.sin(pos.angulo);
  return [pos.x+x*cos+z*sin,pos.z+z*cos-x*sin];
}

function areasDecoracao(id,pos) {
  return (reservas[id] ?? []).map(([x0,x1,z0,z1]) => {
    const cantos = [[x0,z0],[x0,z1],[x1,z0],[x1,z1]].map(([x,z]) => pontoDecoracao(pos,x,z));
    const xs = cantos.map(([x]) => x), zs = cantos.map(([,z]) => z);
    return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  });
}

export function obstaculosDecoracao(estado) {
  return Object.keys(reservas).flatMap(id => {
    const pos = posicaoDecoracao(estado,id);
    return estado.decoracoes[id] && !pos.guardado ? areasDecoracao(id,pos) : [];
  });
}

export function posicaoDisponivel(estado,id,indice) {
  const pos = POSICOES_MERCADO[id]?.[indice];
  if (!pos) return false;
  const areas = areasDecoracao(id,pos);
  const ocupadas = Object.keys(reservas).filter(outro => outro !== id && estado.decoracoes[outro] && !posicaoDecoracao(estado,outro).guardado)
    .flatMap(outro => areasDecoracao(outro,posicaoDecoracao(estado,outro)));
  return !areas.some(([x0,x1,z0,z1]) => ocupadas.some(([a,b,c,d]) => x0 < b+.18 && x1 > a-.18 && z0 < d+.18 && z1 > c-.18));
}
