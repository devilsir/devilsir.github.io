export const MODULOS_ADEGA = {
  barris:{nome:'Suporte de barris',custo:205,capacidade:90,unidade:'L'},
  colmeia:{nome:'Nichos de colmeia',custo:260,capacidade:28,unidade:'garrafas'},
  estante:{nome:'Estante de safras',custo:170,capacidade:27,unidade:'garrafas'},
};

export const POSICOES_ADEGA = {
  oeste:{nome:'Fundo esquerdo',x:-3.85,z:-4.85,angulo:0},
  centro:{nome:'Fundo central',x:-1.36,z:-4.85,angulo:0},
  leste:{nome:'Fundo direito',x:1.13,z:-4.85,angulo:0},
  lateral:{nome:'Lateral esquerda',x:-5.39,z:-.97,angulo:Math.PI/2},
  frente:{nome:'Parede da escada',x:1.22,z:.25,angulo:Math.PI},
};

export function ocupacaoAdega(s,local) {
  const modulo = s.modulosAdega[local];
  if (!modulo) return 0;
  return modulo.tipo === 'barris' ? Math.round(100*s.liberando.reduce((n,l) => n+(l.modulo === local ? l.litros : 0),0))/100
    : modulo.estoque.reduce((n,l) => n+l.qtd,0);
}

export function chaveGarrafas(lote) {
  return [lote.bebida,lote.safra ?? 0,lote.barril,lote.garrafa,lote.fecho,lote.rotulo,lote.variante ?? '',lote.qualidade,...(lote.origem === 'atacado' ? ['atacado'] : []),...(lote.loteId ? ['safra:'+lote.loteId] : []),...(lote.ajuste?.revisao?['ajuste:'+lote.ajuste.revisao]:[])].join('|');
}

export function obstaculosModulosAdega(s) {
  return Object.keys(s.modulosAdega).map(local => {
    const {x,z,angulo} = POSICOES_ADEGA[local];
    const lateral = angulo === Math.PI/2;
    const w = lateral ? .47 : 1.09, d = lateral ? 1.09 : .47;
    return [x-w,x+w,z-d,z+d];
  });
}
