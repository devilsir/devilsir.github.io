// Embalagem de transporte da venda, independente da garrafa, do rótulo e do preço.
const mod=(id,nome,resumo,forma,pegador,w,h,d,cor,marca,alca)=>Object.freeze({
  id,nome,resumo,forma,pegador,w,h,d,cor:Object.freeze(cor),marca,alca
});
export const EMBALAGENS_LOJA=Object.freeze({
  mercado:Object.freeze([
    mod('kraft','Sacola kraft da adega','Alta, de papel marrom, com selo bordô e gargalo aparente.','sacola','corda',.235,.35,.115,[0xb18455,0x95633e],0x652434,0x5a3927),
    mod('estojo','Estojo de presente','Caixa alta verde com fita dourada e fecho superior.','estojo','fita',.170,.399,.133,[0x2e5b45,0x3b6a50],0xd6a25e,0xac753f),
    mod('maleta','Maleta de garrafas','Cartão azul reforçado, com alça recortada e corpo largo.','triangular','rasgo',.300,.263,.160,[0x516d86,0x4e6685],0xd4c8a2,0x364a5c),
    mod('tecido','Bolsa de algodão','Bolsa bordô curva, com fundo firme e alças largas de tecido.','tecido','dupla',.262,.28,.105,[0x8b4355,0xa45462],0xe2ae7d,0x63334b),
  ]),
  praca:Object.freeze([
    mod('papel','Sacola da praça','Sacola baixa de papel, com losangos laranja.','sacola','corda',.274,.217,.170,[0xf2cc88,0xebae66],0x9b4429,0x976337),
    mod('caixa','Caixa de lanche','Cartão claro com tampa triangular e alça recortada.','triangular','rasgo',.270,.183,.192,[0xebe4c8,0xded2ae],0x6c8d52,0x4f6436),
    mod('cesta','Cestinha de feira','Trançado de fibra com formato baixo e uma alça em arco.','cesta','arco',.309,.157,.186,[0xb88751,0xa37446],0xeaca8d,0x7b4d2e),
    mod('ecobag','Ecobag do vale','Bolsa azul arredondada, com alças largas e reforço na base.','tecido','dupla',.237,.279,.093,[0x4f8392,0x477383],0xefbd8f,0x335b67),
  ])
});
const aa=(x,y)=>[x,y];
const perfis=Object.freeze({
  sacola:[aa(-.435,1),aa(.435,1),aa(.50,0),aa(-.50,0)],
  estojo:[aa(-.50,1),aa(.50,1),aa(.50,.025),aa(.40,0),aa(-.40,0),aa(-.50,.025)],
  triangular:[aa(-.50,1),aa(.50,1),aa(.50,.24),aa(.30,0),aa(-.30,0),aa(-.50,.24)],
  tecido:[aa(-.37,1),aa(.37,1),aa(.46,.92),aa(.495,.73),aa(.50,.44),aa(.43,.06),aa(.32,0),aa(-.32,0),aa(-.43,.06),aa(-.50,.44),aa(-.495,.73),aa(-.46,.92)],
  cesta:[aa(-.34,1),aa(.34,1),aa(.43,.86),aa(.475,.52),aa(.50,.07),aa(.47,0),aa(-.47,0),aa(-.50,.07),aa(-.475,.52),aa(-.43,.86)]
});
export function perfilSilhuetaEmbalagem(forma) {
  return (Object.hasOwn(perfis,forma)?perfis[forma]:perfis.sacola).map(p=>[...p]);
}
export const EMBALAGEM_VARIADA_LOJA=Object.freeze({id:'variar',nome:'Variar por cliente'});
function opcoes(local){return Object.hasOwn(EMBALAGENS_LOJA,local)?EMBALAGENS_LOJA[local]:null;}
export function modeloEmbalagemLoja(local,id){
  const lista=opcoes(local);
  return lista?.find(opt=>opt.id===id)??lista?.[0]??null;
}
export function embalagemLojaAtual(s,local){
  const lista=opcoes(local), id=lista?s?.embalagensLoja?.[local]:null;
  return id==='variar'?EMBALAGEM_VARIADA_LOJA:modeloEmbalagemLoja(local,id);
}
export function embalagemLojaParaVenda(s,local,semente=0){
  const atual=embalagemLojaAtual(s,local);
  if (atual?.id!=='variar') return atual;
  const lista=opcoes(local), n=Math.trunc(Number(semente)||0)>>>0, peso=local==='mercado'?23:37;
  let x=Math.imul((n^peso)^(n>>>15),0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return lista[((x^(x>>>16))>>>0)%lista.length];
}
export function normalizarEmbalagensLoja(s,valor=s.embalagensLoja){
  s.embalagensLoja=Object.fromEntries(Object.keys(EMBALAGENS_LOJA).map(local=>[
    local,valor?.[local]==='variar'?'variar':modeloEmbalagemLoja(local,valor?.[local]).id
  ]));
  return s.embalagensLoja;
}
export function escolherEmbalagemLoja(s,local,id) {
  const lista=opcoes(local);
  if (!s||!lista||id!=='variar'&&!lista.some(m=>m.id===id)) return false;
  if(embalagemLojaAtual(s,local).id===id) return true;
  normalizarEmbalagensLoja(s)[local]=id;
  return true;
}
