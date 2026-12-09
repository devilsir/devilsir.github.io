import { caixa, cilindro, esfera, grupo, torno } from '../render/kit.js';

export function mapaVinicola3D() {
  const mapa = grupo('Maquete da vinícola');
  function peca(obj, x, y, z) {
    obj.position.set(x,y,z);
    mapa.add(obj);
    return obj;
  }
  peca(caixa(3.7,.18,2.47,'pintura',0x243e37),0,-.06,0);
  peca(caixa(3.63,.042,2.39,'solo',0x63804d),0,.05,0);
  peca(caixa(3.56,.012,.22,'cimento',0xbeab89),0,.077,-.66);
  peca(caixa(.22,.015,1.38,'cimento',0xbeab89),.06,.079,.115);

  for (const z of [-.31,.035,.38,.725]) {
    peca(caixa(1.36,.038,.25,'solo',0x655241),-.99,.095,z);
    for (const x of [-1.62,-.99,-.36]) peca(caixa(.034,.40,.035,'madeira',0x9a7958),x,.286,z);
    for (const y of [.235,.388]) peca(caixa(1.29,.008,.009,'inoxEscuro',0x6a705f),-.99,y,z);
    for (let i=0;i<4;i++) {
      const x = -1.51+i*.34;
      peca(cilindro(.018,.025,.22,'colmo',0x694c39,8),x,.213,z);
      const folha = peca(esfera(.102,'folha',i % 2 ? 0x5b9a59 : 0x427954,12),x,.356,z);
      folha.scale.set(1.6,.76,.85);
      peca(esfera(.057,'uvaTinta',0x612c5c,12),x+.04,.262,z-.067).scale.y = 1.2;
    }
  }

  peca(caixa(1.54,.08,.73,'cimento',0x9c8b70),.86,.11,-.173);
  peca(caixa(1.51,.61,.68,'madeiraClara',0xb99564),.86,.415,-.173);
  for (const lado of [-1,1]) {
    const telha = peca(caixa(1.67,.061,.449,'pintura',0x944f42),.86,.753,-.173+lado*.201);
    telha.rotation.x = lado*.41;
    peca(caixa(.14,.14,.015,'vidro',0xa8d9df),.86+lado*.455,.555,-.519);
  }
  peca(caixa(.40,.38,.021,'madeira',0x4f3530),.86,.328,-.525);
  for (const x of [.70,.85,1.01]) peca(caixa(.007,.34,.005,'inoxEscuro',0x644836),x,.332,-.539);
  for (const x of [1.22,1.55]) {
    const tonel = peca(torno([[0,-.12],[.09,-.12],[.112,0],[.09,.12],[0,.12]],'madeira',0xaf774c,14),x,.202,-.704);
    tonel.rotation.x = Math.PI/2;
    for (const z of [-.78,-.63]) peca(cilindro(.099,.099,.014,'inoxEscuro',0x6b6259,14),x,.202,z).rotation.x = Math.PI/2;
  }

  peca(caixa(1.04,.052,.67,'cimento',0x97b3b4),.91,.103,.698);
  peca(caixa(1.02,.46,.035,'pintura',0x477980),.91,.336,1.02);
  for (const x of [.419,1.402]) peca(caixa(.044,.456,.66,'vidro',0x9acddd),x,.332,.698);
  for (const x of [.416,1.407]) for (const z of [.372,1.011]) peca(caixa(.035,.51,.035,'inoxEscuro',0x527177),x,.359,z);
  peca(caixa(.92,.053,.27,'bancada',0xbbd3d5),.91,.293,.847);
  for (const x of [.59,.79,.99,1.19]) {
    peca(cilindro(.023,.031,.095,'vidro',0x81c5c7,12),x,.368,.844);
    peca(cilindro(.024,.024,.013,'plasticoAzul',0x3a7493,12),x,.418,.844);
  }
  // As duas áreas novas também aparecem na miniatura da gestão.
  peca(caixa(.48,.31,.34,'pintura',0x52665f),-1.46,.235,-.94);
  peca(caixa(.52,.046,.39,'pintura',0x415850),-1.46,.412,-.94);
  peca(caixa(.49,.025,.31,'cimento',0xc4a575),1.41,.08,.235);
  peca(caixa(.42,.30,.31,'pintura',0x658d83),1.53,.23,-.69);
  peca(caixa(.47,.044,.35,'pintura',0x3b665d),1.53,.404,-.69);
  for(const x of [1.29,1.53]) {
    peca(cilindro(.011,.011,.18,'madeira',0x9d7452,8),x,.177,.235);
    peca(cilindro(.014,.096,.045,'pintura',0xb97351,12),x,.27,.235);
  }
  return mapa;
}
