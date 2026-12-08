export const BARRIS_VINHO = {
  inox: { nome: 'Inox', cor: 0xb9cede, aroma: 'Fruta e frescor do próprio vinho', nota: 'O inox preserva o perfil do lote. A tampa e o controle de oxigênio continuam importantes.', ganho: 0 },
  frances: { nome: 'Carvalho francês', cor: 0xb17845, aroma: 'Especiarias, cedro e baunilha discreta', nota: 'A madeira e a tosta podem acrescentar especiarias. A intensidade depende do barril, do tempo e do vinho.', ganho: 9 },
  americano: { nome: 'Carvalho americano', cor: 0xd3a467, aroma: 'Baunilha, coco e tosta', nota: 'Lactonas do carvalho podem dar notas de coco. A tosta e o uso anterior mudam o resultado.', ganho: 7 },
  usado: { nome: 'Carvalho de segundo uso', cor: 0x795642, aroma: 'Fruta em destaque, madeira suave', nota: 'Um barril usado costuma ceder menos compostos aromáticos. O vinho ainda evolui durante o contato.', ganho: 5 },
};

export const GARRAFAS_VINHO = {
  bordalesa: { nome: 'Bordalesa verde', cor: 0x416044, ombro: .24, largura: 1, custo: 2, nota: 'Ombro alto. O vidro verde reduz parte da exposição à luz.' },
  borgonha: { nome: 'Borgonha verde-oliva', cor: 0x7a7739, ombro: .54, largura: 1.13, custo: 3, nota: 'Ombro inclinado, corpo mais largo. A forma por si só não altera o aroma.' },
  renana: { nome: 'Renana âmbar', cor: 0x98531e, ombro: .78, largura: .84, custo: 3, nota: 'Garrafa esguia. O vidro âmbar ajuda a proteger vinhos sensíveis à luz.' },
  transparente: { nome: 'Bordalesa transparente', cor: 0xc5dadd, ombro: .24, largura: 1, custo: 2, nota: 'Realça a cor do vinho. Proteja a garrafa da luz direta no armazenamento.' },
};

export const FECHAMENTOS_VINHO = {
  natural: { nome: 'Rolha natural', cor: 0xca9661, custo: 3, tipo: 'cortica', nota: 'Cortiça de peça única. A permeabilidade varia entre rolhas. Pode ocorrer contaminação por TCA.' },
  tecnica: { nome: 'Rolha técnica', cor: 0xa6774c, custo: 2, tipo: 'cortica', nota: 'Cortiça processada, com propriedades mais uniformes. A especificação de oxigênio depende do fabricante.' },
  sintetica: { nome: 'Rolha sintética', cor: 0xdfbc9b, custo: 2, tipo: 'polimero', nota: 'Vedação polimérica sem cortiça. A transferência de oxigênio depende do modelo.' },
  rosca: { nome: 'Tampa de rosca', cor: 0x9caab4, custo: 1, tipo: 'rosca', nota: 'Fecho metálico com junta. É usado em gargalos roscados, e a junta controla a transferência de oxigênio.' },
  vidro: { nome: 'Tampa de vidro', cor: 0xb1e3e8, custo: 4, tipo: 'vidro', nota: 'Peça rígida com anel vedante e acabamento de gargalo compatível.' },
};

export const TACAS_VINHO = {
  bordalesa: { nome: 'Taça bordalesa', boca: .80, bojo: 1, nota: 'Bojo amplo. Deixe espaço para girar o vinho e compare o aroma antes e depois.' },
  borgonha: { nome: 'Taça borgonha', boca: .66, bojo: 1.23, nota: 'Bojo largo e boca fechada. O espaço acima do líquido muda a concentração dos voláteis junto à borda.' },
  tulipa: { nome: 'Taça tulipa', boca: .62, bojo: .81, nota: 'Bojo estreito com boca afunilada. Experimente a mesma amostra à mesma temperatura nas três taças.' },
};

export const ESCOLHAS_VINHO = { barril: BARRIS_VINHO, garrafa: GARRAFAS_VINHO, fecho: FECHAMENTOS_VINHO, taca: TACAS_VINHO };
export const PERFIL_VINHO = { barril: 'inox', garrafa: 'bordalesa', fecho: 'natural', taca: 'bordalesa' };

export function perfilVinho(valores = {}) {
  return Object.fromEntries(Object.entries(PERFIL_VINHO).map(([chave, padrao]) => [chave,
    Object.hasOwn(ESCOLHAS_VINHO[chave], valores?.[chave]) ? valores[chave] : padrao]));
}
