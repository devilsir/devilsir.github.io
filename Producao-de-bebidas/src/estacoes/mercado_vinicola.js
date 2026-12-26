import { montarHigieneVisual } from './higiene_visual.js';
import { estadoHigieneSetor } from '../sim/higiene_setores.js';
import { mudouProjecao,projetarOrganizacao } from '../sim/projecoes_cena.js';
import * as THREE from '../../vendor/three.module.js';
import { caixa, grupo } from '../render/kit.js';
import { condicoesAdega, mercadoAberto } from '../sim/vinicola.js';
import { DECORACOES,efeitosDecoracao } from '../sim/catalogo_jogo.js';
import { CORPO_BALCAO_MERCADO, ENTRADA_MERCADO as ENTRADA, ESCADA_ADEGA as ESCADA, FUNDOS_MERCADO,
  MOVEIS_MERCADO, PROFUNDIDADE_ADEGA as PROFUNDIDADE, distribuirGarrafasMercado, obstaculosAmpliacao, pontoDecoracao,
  posicaoBalcao,posicaoDecoracao,posicaoDecoracaoOriginal,reservasFixasMercado,VITRINE_BASE_MERCADO,VITRINE_MEDIDAS_MERCADO } from '../sim/layout_mercado.js';
import { chaveGarrafas,obstaculosModulosAdega,POSICOES_ADEGA } from '../sim/adega.js';
import { SETORES_MAPA } from '../sim/mapa_vinicola.js';
import {montarRobosMercado} from './robos_campus.js';
import { montarCampus } from './campus_vinicola.js';
import { AREA_PISCINA_SALAO } from './salao_festas.js';
import { criarPercursoPiscina } from './piscina_exploracao.js';
const piscinaSalao=criarPercursoPiscina(AREA_PISCINA_SALAO);
import { acabamentoAdega, acabamentoEscada, acabamentoLoja, construtorAcabamentoLoja, montarAmpliacoes, OBSTACULOS_ADEGA } from './ambiente_mercado.js';
import { garrafasMercado } from './garrafas_mercado.js';
import { montarEstocagemAdega } from './estocagem_adega.js';
import { criarCaminhosArea, criarCaminhosMercado, dentroArea } from './caminhos_mercado.js';
import { criarClientesMercado } from './clientes_mercado.js';
import { montarDecoracoesMercado } from './decoracoes_mercado.js';
import { montarDecoracoesAdega, COLISAO_MOVEIS_DECORATIVOS_ADEGA } from './moveis_vinho_decorativos.js';
import { montarDetalhesLoja } from './detalhes_loja.js';
import { criarPlacaPlano } from './placas_proporcionais.js';
import { ExploracaoLab } from './lab/exploracao.js';
import { equipe3D } from './pessoas_vinicola.js';
import { criarOrganizacao } from './organizacao_3d.js';
import { caixaArredondada,montarCaixaMercado } from './caixa_mercado.js';
import { acabamentoEstante, enfeitesBalcao, vitrineClimatizada } from './mobilia_loja.js';
import { fundirPorMaterial } from '../render/refino.js';
import { montarExpansaoLoja3D } from './expansao_mercado_3d.js';
import { pausarMatrizesOcultas } from './visibilidade_interiores.js';

const escadaFixa = MOVEIS_MERCADO[3].area;

const perto = (pos,x,z,dist) => (pos.x-x)**2 + (pos.z-z)**2 < dist**2;
const naEscada = (x,z) => x > ESCADA.minX && x < ESCADA.maxX && z > ESCADA.fim && z < ESCADA.inicio;

function piso(x,z,anterior) {
  if (naEscada(x,z)) return -PROFUNDIDADE * Math.ceil((ESCADA.inicio-z) / (ESCADA.inicio-ESCADA.fim) * ESCADA.degraus) / ESCADA.degraus;
  if (z >= ESCADA.inicio) return 0;
  return anterior < -.1 ? -PROFUNDIDADE : 0;
}

export async function montarMercado(app, jogo, chegada='mercado', laboratorio, progresso) {
  const s = jogo.dados.atual;
  const mercado = { manual:false, pedido:null };
  const organizacao = criarOrganizacao(s,{mercado:() => [-5.8,5.8,-FUNDOS_MERCADO[s.ampliacaoMercado]+.18,4.48],
    campo:() => [-27.70,-8.3,-4.96,7.2],cantina:() => [-18.7,-3.3,15.12,26.47],
    lab:() => [6.42,23.58,15.10,25.27]});
  mercado.organizacao = organizacao;
  const g = grupo('Mercado e adega da vinícola');
  const loja = grupo('Loja');
  const porao = pausarMatrizesOcultas(grupo('Porão'));
  const cascoAdega = grupo('Estrutura da adega e da escada');
  porao.position.y = cascoAdega.position.y = -PROFUNDIDADE;
  // Paredes, lajes e degraus não são decoração: ficam visíveis nos dois níveis.
  // Só a mobília e os efeitos do porão são podados quando ficam fora da vista.
  g.add(loja,cascoAdega,porao);
  const madeira = 0x7e5238, dourado = 0xcbbb8e, parede = 0x6d7971, verde = 0x293d37, ferro = 0x2b3934;
  const add = (pai,obj,x,y,z) => { obj.position.set(x,y,z); pai.add(obj); return obj; };
  const bloco = (pai,w,h,d,x,y,z,chave='pintura',cor=parede) => {
    const obj = add(pai,caixa(w,h,d,chave,cor),x,y,z);
    if (chave.endsWith('Vinicola')) {
      const uv = obj.geometry.attributes.uv;
      const faces = [[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
      for (const [i,[a,b]] of faces.entries()) for (let j=0;j<4;j++) {
        const indice = i*4+j;
        uv.setXY(indice,uv.getX(indice)*a*.56,uv.getY(indice)*b*.56);
      }
    }
    return obj;
  };
  const casco = construtorAcabamentoLoja(bloco);
  const matVidro = new THREE.MeshStandardMaterial({ color:0xc1e1d5,roughness:.13,metalness:.08,transparent:true,opacity:.18,depthWrite:false });
  const vidro = (pai,w,h,x,y,z) => add(pai,new THREE.Mesh(new THREE.BoxGeometry(w,h,.035),matVidro),x,y,z);
  const placa = (pai,w,h,x,y,z,titulo,subtitulo,rot=0) => {
    const obj = add(pai,criarPlacaPlano({ largura:w,altura:h,titulo,subtitulo }),x,y,z);
    obj.rotation.y = rot;
    return obj;
  };
  const campus = await montarCampus(g,{s,jogo,add,bloco,placa,laboratorio,organizacao,progresso});
  app.motor.adiantar?.(g);
  await new Promise(ok => setTimeout(ok,0));
  const olhar = id => id === 'estufa' ? {theta:Math.PI/2,phi:1.65} : id === 'adega' ? {theta:.94,phi:1.61} : {theta:['lab','cantina','fabrica','concurso','salao'].includes(id) ? Math.PI : 0,phi:1.61};

  // A laje ao redor da escada deixa a abertura livre entre os dois níveis.
  casco(loja,10.43,.16,10.3,-.945,-.08,-.45,'piso');
  casco(loja,1.78,.16,3.68,5.16,-.08,-3.76,'piso');
  casco(loja,1.78,.16,1,5.16,-.08,4.2,'piso');
  bloco(loja,12.25,.16,3.7,0,-.082,6.55,'pedraVinicola',0xe4dbc2);
  const eixoDegraus=(ESCADA.inicio+ESCADA.fim)/2, comprimentoDegraus=ESCADA.inicio-ESCADA.fim;
  const tetoSobLaje=PROFUNDIDADE-.121, baseCasco=-.026;
  // Separe as faces que se sobrepõem sob a laje: coplanares, cintilam no rasante.
  const paredeFosso=bloco(cascoAdega,.13,tetoSobLaje-baseCasco,comprimentoDegraus+.048,
    ESCADA.minX-.069,(tetoSobLaje+baseCasco)/2,eixoDegraus,'pintura',parede);
  paredeFosso.name='Fechamento oeste contínuo da escada';
  const larguraOmbreira=5.960-ESCADA.maxX;
  const ombreira=casco(loja,larguraOmbreira,.16,comprimentoDegraus,
    ESCADA.maxX+larguraOmbreira/2,-.08,eixoDegraus,'piso');
  ombreira.name='Arremate da laje na lateral leste da escada';
  const tetoLoja = casco(loja,12.4,.20,10.64,0,3.25,-.46,'cobertura');
  tetoLoja.userData.neveSuperficie='telhado';
  // O pano e o lambril pertencem ao mesmo fechamento: os dois saem quando abre o portal.
  const paredeFundos = grupo('Fechamento original da loja');
  loja.add(paredeFundos);
  casco(paredeFundos,12.37,3.2,.18,0,1.6,-FUNDOS_MERCADO[0],'parede');
  bloco(paredeFundos,11.87,.68,.076,0,.34,-5.37,'pintura',verde);
  bloco(paredeFundos,11.87,.06,.098,0,.699,-5.36,'madeiraClara',madeira);
  bloco(loja,12.37,.52,.18,0,2.96,ENTRADA,'pintura',verde);
  for (const x of [-6.05,6.05]) casco(loja,.18,3.2,10.15,x,1.6,-.45,'parede');
  for (const x of [-5.92,5.92]) {
    bloco(loja,.081,.68,9.98,x,.342,-.47,'pintura',verde);
    bloco(loja,.094,.055,9.98,x,.69,-.47,'madeiraClara',madeira);
  }
  casco(loja,5.18,.04,9.72,-.37,.009,-.33,'corredor');
  for (const x of [-2.96,2.22]) bloco(loja,.035,.012,9.72,x,.033,-.33,'pintura',0xa88957);
  for (const x of [-5.94,-1.27,1.27,5.94]) bloco(loja,.105,2.68,.105,x,1.34,ENTRADA,'pintura',ferro);
  for (const x of [-3.62,3.62]) {
    vidro(loja,4.62,2.61,x,1.32,ENTRADA);
    for (const y of [.12,1.00,2.59]) bloco(loja,4.62,.045,.055,x,y,ENTRADA+.025,'pintura',ferro);
  }
  const letreiro = placa(loja,3.7,.44,0,2.97,ENTRADA+.097,s.nome,'MERCADO DA VINÍCOLA');
  bloco(loja,1.60,.30,.09,ESCADA.x,2.58,3.73,'madeiraClara',madeira);
  placa(loja,1.32,.20,ESCADA.x,2.58,3.781,'ADEGA ↓');
  for (const x of [.63,1.57]) bloco(loja,.026,.55,.029,x,2.87,3.09,'inoxEscuro',ferro);
  bloco(loja,1.24,.27,.05,1.1,2.56,3.09,'madeiraClara',madeira);
  placa(loja,1.18,.23,1.1,2.56,3.119,'RECEBIMENTO');

  const portas = [-1,1].map(lado => {
    const folha = add(loja,grupo('Porta automática de vidro'),lado*.62,0,ENTRADA-.07);
    vidro(folha,1.23,2.53,0,1.28,0);
    for (const y of [.04,1.05,2.54]) bloco(folha,1.23,.045,.064,0,y,0,'pintura',ferro);
    for (const x of [-.59,.59]) bloco(folha,.045,2.53,.063,x,1.29,0,'pintura',ferro);
    return folha;
  });
  bloco(loja,2.62,.066,.14,0,2.60,ENTRADA-.067,'pintura',ferro);
  const decoracoes = montarDecoracoesMercado(loja,{ add,bloco,placa,entrada:ENTRADA,letreiro });
  const vigasLoja = acabamentoLoja(loja,{add,bloco,placa,entrada:ENTRADA});
  const detalhesLoja = montarDetalhesLoja(loja,{add,bloco,placa});
  placa(paredeFundos,2.65,.33,-3.03,2.74,-5.39,'SELEÇÃO DA CASA','BEBIDAS DA VINÍCOLA');

  const prateleiras = [];
  function estante(pai,x,z,angulo,l,cor) {
    const movel = add(pai,grupo('Prateleira de vinhos'),x,0,z);
    movel.rotation.y = angulo;
    movel.userData.largura = l;
    bloco(movel,l,1.61,.063,0,.813,-.265,'madeira',0x574030);
    const divisorias = Math.ceil(l/.28);
    for (let i=1;i<divisorias;i++) bloco(movel,.009,1.54,.014,(i/divisorias-.5)*l,.85,-.228,'madeiraClara',cor);
    for (const lado of [-1,1]) {
      bloco(movel,.075,1.62,.54,l*.487*lado,.81,0,'madeiraClara',cor);
      bloco(movel,.074,1.66,.061,l*.486*lado,.83,.264,'madeiraClara',0xcba878);
      bloco(movel,.088,.131,.067,l*.486*lado,.08,.265,'inoxEscuro',ferro);
    }
    bloco(movel,l,.121,.551,0,.070,0,'madeira',0x66472f);
    bloco(movel,l+.055,.063,.59,0,1.648,0,'madeiraClara',0xc59c6e);
    bloco(movel,l+.022,.027,.575,0,1.696,0,'madeiraClara',cor);
    for (const y of [.14,.60,1.06,1.60]) {
      bloco(movel,l,.055,.55,0,y,0,'madeiraClara',cor);
      bloco(movel,l-.12,.04,.017,0,y+.013,.278,'madeira',0x493f32);
      bloco(movel,l-.13,.009,.019,0,y+.026,.291,'latao',bronzeEscuro);
      if (y > .14) bloco(movel,l-.20,.011,.036,0,y-.042,.183,'papel',0xffdfaa);
    }
    for (const y of [.15,.61,1.07]) for (const x of [-l*.26,0,l*.26]) {
      bloco(movel,.141,.044,.012,x,y,.298,'latao',bronzeEscuro);
      bloco(movel,.109,.026,.013,x,y,.305,'papel',0xe9dab0);
    }
    acabamentoEstante(movel,l,cor);
    // As garrafas chegam depois; até aqui o móvel é uma peça só por material.
    return fundirPorMaterial(movel);
  }
  const bronzeEscuro = 0x9d794c;
  prateleiras.push(estante(loja,-3.90,-.38,Math.PI/2,3.5,madeira), estante(loja,-.14,-.96,0,2.26,madeira));
  placa(prateleiras[0],2.20,.235,0,1.92,.25,'VINHOS DA CASA','TINTOS, ROSÉS E BRANCOS');
  placa(prateleiras[1],1.78,.235,0,1.92,.25,'SELEÇÃO DA LOJA','BEBIDAS ARTESANAIS');
  const ampliacoes = montarAmpliacoes(loja,{ add,bloco,placa,estante,casco });
  for(const a of ampliacoes)a.teto[0].userData.neveSuperficie='telhado';
  for(const {sala,parede} of ampliacoes) {
    pausarMatrizesOcultas(sala);
    pausarMatrizesOcultas(parede);
  }
  const expansao3D = montarExpansaoLoja3D(loja,{s,add,bloco,placa,estante});
  mercado.postosExtras=()=>expansao3D.current().caixas;
  mercado.prateleirasExtras=()=>expansao3D.prateleiras.filter(p=>p.posicao);
  const {x:balcaoX,z:balcaoZ,largura:balcaoL,profundidade:balcaoP} = CORPO_BALCAO_MERCADO;
  const balcao = add(loja,grupo('Balcão de atendimento'),balcaoX,0,balcaoZ);
  const frenteBalcao = balcaoP/2-.05;
  const higieneLoja=montarHigieneVisual(loja,{simulacao:s,locais:[
    {setor:'loja',ancora:balcao,superficies:[
      {x:-.61,y:1.044,z:.08,largura:1.01,profundidade:.65},
    ]},
    {setor:'loja',ancora:loja,superficies:[
      {x:-.67,y:.035,z:2.59,largura:2.10,profundidade:1.38,tipo:'piso'},
    ],apoio:{x:1.83,y:.018,z:2.71,tipo:'carrinho',funcionario:{x:-.60,z:.24,giro:0}}},
  ]});

  add(balcao,caixaArredondada(balcaoL-.15,.88,balcaoP-.12,.11,'madeiraClara',madeira),0,.48,0);
  bloco(balcao,balcaoL-.09,.12,balcaoP-.10,0,.08,0,'madeira',0x473526);
  add(balcao,caixaArredondada(balcaoL+.035,.074,balcaoP+.05,.12,'madeira',0x604831),0,.96,0);
  add(balcao,caixaArredondada(balcaoL,.052,balcaoP+.02,.12,'pedraVinicola',0xcabea5),0,1.018,0);
  bloco(balcao,balcaoL-.28,.67,.048,0,.51,frenteBalcao,'pintura',verde);
  for (let i=0;i<28;i++) {
    const x = (i/27-.5)*(balcaoL-.34);
    bloco(balcao,.054,.50,.027,x,.46,frenteBalcao+.026,'madeiraClara',i%3 ? 0x9d7550 : 0xc09669);
  }
  for (const y of [.223,.735]) bloco(balcao,balcaoL-.18,.027,.023,0,y,frenteBalcao+.047,'latao',dourado);
  bloco(balcao,1.35,.31,.055,0,.50,frenteBalcao+.06,'madeira',0x493f32);
  placa(balcao,1.28,.25,0,.50,frenteBalcao+.093,'BALCÃO','PAGAMENTO E RETIRADA');
  for (const x of [-1.20,.87]) {
    bloco(balcao,.66,.20,.022,x,.70,-frenteBalcao,'madeira',0x654632);
    bloco(balcao,.20,.027,.029,x,.70,-frenteBalcao-.021,'latao',dourado);
    bloco(balcao,.66,.41,.026,x,.37,-frenteBalcao-.010,'madeiraClara',madeira);
    bloco(balcao,.37,.026,.023,x,.49,-frenteBalcao-.029,'madeira',0x5d4030);
  }
  for (const lado of [-1,1]) {
    const x = lado*(balcaoL/2-.075);
    bloco(balcao,.031,.71,.71,x,.51,0,'madeira',0x614331);
    for (const z of [-.28,.28]) bloco(balcao,.035,.67,.031,x+lado*.023,.51,z,'latao',dourado);
  }
  balcao.add(enfeitesBalcao(balcaoL,frenteBalcao));
  fundirPorMaterial(balcao);
  const caixaLoja = montarCaixaMercado(balcao,{add,bloco,placa,s,mercado});
  const bandeja = add(balcao,grupo('Bandeja de retirada'),-.83,1.055,.14);
  bloco(bandeja,.62,.026,.35,0,0,0,'madeira',0x4c3530);
  for (const z of [-.164,.164]) bloco(bandeja,.62,.034,.024,0,.022,z,'madeiraClara',madeira);
  for (const x of [-.296,.296]) bloco(bandeja,.025,.034,.33,x,.022,0,'madeiraClara',madeira);
  for (const x of [-.55,.55]) bloco(balcao,.025,.91,.027,x,2.63,-.08,'inoxEscuro',ferro);
  bloco(balcao,1.20,.27,.055,0,2.22,-.08,'madeiraClara',madeira);
  placa(balcao,1.12,.21,0,2.22,-.047,'PAGAMENTO');
  const vitrine = grupo('Vitrine climatizada');
  add(vitrine,vitrineClimatizada(),-2.4,0,-4.94);
  placa(vitrine,1.65,.23,-2.4,1.22,-4.59,'VITRINE CLIMATIZADA');
  loja.add(vitrine);

  acabamentoEscada(g,ESCADA,PROFUNDIDADE,{ add,bloco });
  bloco(loja,.05,.075,5.63,ESCADA.minX,1.02,(ESCADA.inicio+ESCADA.fim)/2,'madeira',madeira);
  for (const z of [3.65,2.20,.80,-.52,-1.87]) bloco(loja,.064,1,.064,ESCADA.minX,.50,z,'pintura',ferro);
  bloco(loja,1.77,1.03,.08,5.14,.51,-1.92,'pintura',ferro);

  bloco(cascoAdega,12.25,.15,10.26,0,-.076,-.44,'pedraVinicola',0x8f8275).name='Piso estrutural da adega';
  const alturaAteLoja=PROFUNDIDADE+.021, paredesAdega = [
    bloco(cascoAdega,.18,2.74,10.27,-6,1.36,-.44,'cimento',0xb49678),
    // A parede leste alcança a de cima: uma junta de 9 cm ficava exposta no vão.
    bloco(cascoAdega,.226,alturaAteLoja-baseCasco,10.27,6.023,(alturaAteLoja+baseCasco)/2,-.44,'cimento',0xb49678),
    ...[-5.55,4.68].map(z => bloco(cascoAdega,12.0,2.74,.17,0,1.36,z,'cimento',0xb49678)),
    bloco(cascoAdega,10.3,2.74,.13,-.91,1.355,1.28,'cimento',0xb49678),
  ];
  ['Parede oeste da adega','Parede leste unida à loja','Parede do fundo da adega','Parede dianteira da adega','Divisória da adega'].forEach((n,i)=>paredesAdega[i].name=n);
  const equipamentosAdega = acabamentoAdega(porao,{ add,bloco,placa,paredes:paredesAdega,medir:() => condicoesAdega(s) });
  bloco(porao,.044,.29,.93,5.875,1.71,-1.76,'madeiraClara',madeira);
  placa(porao,.85,.22,5.847,1.71,-1.76,'SAÍDA ↑',null,-Math.PI/2);
  placa(porao,2.30,.40,5.87,2.22,-3.18,'ADEGA','MATURAÇÃO E GUARDA DE SAFRAS',-Math.PI/2);

  for (const z of [-3.75,.05,3.15]) for (const x of [-3.55,2.1])
    vigasLoja.push(bloco(loja,1.60,.04,.20,x,3.12,z,'papel',0xffdfae));
  add(loja,new THREE.PointLight(0xffdfa9,32,8,1.65),-1.85,2.82,-1.4);
  add(loja,new THREE.PointLight(0xffdfa9,24,8,1.65),2.65,2.82,1.4);
  for (const x of [-3.85,2.8]) {
    bloco(porao,.53,.048,.20,x,2.67,-3.20,'papel',0xffd894);
    add(porao,new THREE.PointLight(0xffcc94,11,6.6,1.65),x,2.34,-3.2);
  }

  await new Promise(ok => setTimeout(ok,0));
  const garrafas = garrafasMercado(s);
  const mesaAmostras = grupo('Amostras de vinho na mesa');
  loja.add(mesaAmostras);
  let ultimaMesa;
  function atualizarMesa() {
    const pos = posicaoDecoracao(s,'degustacao');
    const rotulo = `${pos.x}:${pos.z}:${pos.angulo}:${!!pos.guardado}:`+s.amostrasMesa.map(a => chaveGarrafas(a.lote)).join('\n');
    if (rotulo === ultimaMesa) return;
    ultimaMesa = rotulo;
    mesaAmostras.clear();
    if (!s.decoracoes.degustacao || pos.guardado) return;
    s.amostrasMesa.forEach(({lote},i) => {
      const [x,z] = pontoDecoracao(pos,-.48+i*.36,-.17);
      const garrafa = add(mesaAmostras,garrafas.frasco(lote),x,1.032,z);
      garrafa.rotation.y = pos.angulo;
    });
  }
  montarDecoracoesAdega(porao);
  const armazenamentoAdega = montarEstocagemAdega(porao,{add,bloco,placa,estante,garrafas});
  const tiposPrateleiras = [[['vinho'],['vinho','bebida','reserva']], [['vinho'],['reserva']], [['bebida'],['vinho','reserva','bebida']]];
  const expositores = [prateleiras,...ampliacoes.map(a => a.estantes)].flatMap((estantes,sala) => estantes.map((prateleira,i) => ({
    sala,id:`mercado:estante-${sala}-${i}`,tipos:tiposPrateleiras[sala][i],mostrar:garrafas.estante(prateleira),
  })));
  for (const extra of expansao3D.prateleiras) {
    const mostrar=garrafas.estante(extra.p);
    expositores.push({extra,tipos:['vinho','bebida','reserva'],mostrar(lotes){extra.lotes=lotes;mostrar(lotes);}});
  }
  const paredesDasAlas = () => obstaculosAmpliacao(s.ampliacaoMercado).filter((_,i) => i%4 < 2);
  organizacao.reservar('mercado',() => [...reservasFixasMercado(s),...expansao3D.current().reservas]);
  organizacao.registrar('mercado','balcao','Balcão de atendimento',balcao,{base:{x:balcaoX,z:balcaoZ,giro:0},
    medidas:[-balcaoL/2,balcaoL/2,-balcaoP/2,balcaoP/2],folga:[-balcaoL/2,balcaoL/2,-1.36,1.53]});
  for (const [sala,estantes] of [prateleiras,...ampliacoes.map(a => a.estantes)].entries()) {
    estantes.forEach((obj,i) => organizacao.registrar('mercado',`estante-${sala}-${i}`,
      sala ? `Prateleira da ala ${sala} · ${i+1}` : ['Estante de vinhos','Estante de bebidas'][i],obj,
      {disponivel:() => s.ampliacaoMercado >= sala}));
  }
  organizacao.registrar('mercado','vitrine','Vitrine climatizada',vitrine,{base:VITRINE_BASE_MERCADO,medidas:VITRINE_MEDIDAS_MERCADO,disponivel:() => !!s.equipamentos.vitrine});
  for (const [id,medidas] of Object.entries({banco:[-.27,.26,-1.42,.85],degustacao:[-.93,.93,-.39,.70],
    tapete:[-1.09,1.09,-.55,.55],plantas:[-4.2,4.2,-.34,.34]})) {
    organizacao.registrar('mercado',`decoracao-${id}`,DECORACOES[id].nome,null,{
      base:() => { const {x,z,angulo} = posicaoDecoracaoOriginal(s,id); return {x,z,giro:(Math.round(angulo/(Math.PI/2))+4)%4}; },
      medidas,disponivel:() => !!s.decoracoes[id],semColisao:id === 'tapete',
      objeto:decoracoes.suporte(id),aplicar:pos => decoracoes.aplicar(s,id,{...pos,angulo:pos.giro*Math.PI/2}),
      limite:id === 'plantas' ? () => [-5.9,5.9,-FUNDOS_MERCADO[s.ampliacaoMercado]+.18,8.10] : undefined,
      passagem:id === 'plantas' ? [[-4.2,-1.75,-.34,.34],[1.75,4.2,-.34,.34]] : undefined,
    });
  }
  mercado.pontoEstante = (sala,i,x,z) => {
    const item = organizacao.listar('mercado').find(m => m.chave === `mercado:estante-${sala}-${i}`);
    if (!item || item.pos.guardado) return null;
    const giroOriginal = !sala && i === 0 ? Math.PI/2 : 0;
    if (!s.organizacao[item.chave]) return {x,z,angulo:giroOriginal};
    return {...item.pos,angulo:giroOriginal+item.pos.giro*Math.PI/2};
  };
  let tempoMercado = 0, abertura = 0, chaveEquipe = '', chaveEstoque, equipes = [];
  let layout, beneficios, caminhos, caminhosAdega, chaveCaminhosAdega, obstaculos = [], alas = [], modulosNoPorao = [];
  const clientes = criarClientesMercado({ s,jogo,cena:g,mercado,rotas:() => caminhos,frasco:lote => garrafas.frasco(lote),atualizarMesa });
  function postoDoFuncionario(i,postos=clientes.postosComEquipe()) {
    const proprio=postos.find(p=>p.operador===i);
    if(proprio)return proprio;
    // Durante a interdição, o repositor pode aguardar junto ao titular, sem
    // dividir seu ponto de trabalho nem virar de costas para o salão.
    const principal=postos.find(p=>p.id==='principal'&&p.operador===0);
    return i===1&&s.fiscal.suspenso&&principal
      ? {...principal,id:'apoio-principal',operador:1,lateralOperador:-.73}:null;
  }
  mercado.caixaPronto = posto => {
    const [x,z]=pontoDecoracao(posto,posto.lateralOperador??0,posto.distanciaOperador);
    const operador=equipes[0]?.posicaoFuncionario(s.funcionarios.mercado[posto.operador]);
    return !!operador&&perto(operador,x,z,.52);
  };
  const explorador = new ExploracaoLab(app,g,[],{
    local:'mercado', inicio:SETORES_MAPA[chegada].inicio,
    olharInicial:olhar(chegada),
    podeAndar(x,z,visada=false) {
      const pos = explorador.pos;
      if (pos.y < -.12 && !naEscada(pos.x,pos.z)) {
        if (x <= -5.81 || x >= 5.85 || z < -5.30 || z >= 1.04) return false;
        const bloqueado = OBSTACULOS_ADEGA.some((area,i) => s.equipamentos[i === 0 ? 'lavagem' : 'climatizador'] && dentroArea(x,z,area,.12)) ||
          modulosNoPorao.some(area => dentroArea(x,z,area,.14) && !dentroArea(pos.x,pos.z,area,.14));
        return !bloqueado && (!naEscada(x,z) || pos.z <= ESCADA.fim);
      }
      if (naEscada(pos.x,pos.z) && pos.y < 0 || naEscada(x,z)) {
        if (naEscada(x,z)) {
          // A câmera não encosta na face interna e corta a parede pelo near plane.
          const margem=.10;
          if(x<ESCADA.minX+margem||x>ESCADA.maxX-margem)return false;
          return naEscada(pos.x,pos.z) || pos.z >= ESCADA.inicio || pos.y < -.12;
        }
        return z <= ESCADA.fim || z >= ESCADA.inicio;
      }
      const fundo = -FUNDOS_MERCADO[s.ampliacaoMercado];
      const lateral = Math.abs(x);
      if (lateral > 5.81 && lateral < 6.31 && z > fundo-.21 && z < 4.9) return false;
      if (lateral < 6.25 && z > fundo-.23 && z < fundo+.18) return false;
      if (lateral < 6.25 && z > 4.43 && z < 4.92 && lateral >= Math.max(.14, abertura*1.08)) return false;
      if (!campus.podeAndar(x,z,{ignorarPiscina:true})) return false;
      if (!visada && !piscinaSalao.podeCruzar(x,z,pos.x,pos.z)) return false;
      return !obstaculos.some(area => dentroArea(x,z,area,.13)) && !alas.some(area => dentroArea(x,z,area,.13));
    },
    agua:piscinaSalao.estado,
    piso:(x,z) => campus.pisoSalao(x,z)??piso(x,z,explorador.pos.y), suavizarPiso:true, usar:pos => usar(pos), alvos:laboratorio.grupo,
    sair:() => jogo.abrirMenu(),
  });

  // Plantas, fachada e portas também são da loja, mas ficam do lado de fora.
  let internas=null;
  const caixaPeca=new THREE.Box3();
  function mobiliaInterna() {
    return internas??=loja.children.filter(o=>o.isGroup&&!portas.includes(o)&&(caixaPeca.setFromObject(o).isEmpty()||caixaPeca.max.z<ENTRADA));
  }
  campus.definirMobiliaDaLoja(mobiliaInterna);
  const telaCampus = app.motor.renderer.domElement;
  const raioCampus = new THREE.Raycaster();
  const ponteiroCampus = new THREE.Vector2(), pecaCampus = new THREE.Vector3();
  let cliqueCampus, ponteiroLivro=null, livroEmFoco=null, proximoFocoLivro=0;
  function acharBotaoCampus(x,y,id=mercado.setor()) {
    const alvos=id==='adega' ? equipamentosAdega.botoes : campus.alvos(id);
    if(!alvos.length||jogo.menuAberto)return null;
    const r=telaCampus.getBoundingClientRect();
    if(r.width<=0||r.height<=0||x<r.left||x>r.right||y<r.top||y>r.bottom)return null;
    ponteiroCampus.set(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height);
    raioCampus.setFromCamera(ponteiroCampus,app.motor.camera);
    raioCampus.far=5.8;
    const validos=alvos.filter(({obj})=>{
      for(let p=obj;p;p=p.parent) if(!p.visible)return false;
      obj.getWorldPosition(pecaCampus);
      const q=explorador.pos;
      return Math.hypot(q.x-pecaCampus.x,q.z-pecaCampus.z)<2.76 && Math.abs(q.y-pecaCampus.y)<2.85;
    });
    if(!validos.length)return null;
    const hit=raioCampus.intersectObjects(validos.map(a=>a.obj),true)[0];
    if(!hit)return null;
    for(let p=hit.object;p;p=p.parent){
      const item=validos.find(a=>a.obj===p);
      if(item)return item;
    }
    return null;
  }
  const inicioCliqueCampus=e=>{
    if(e.button===0)cliqueCampus={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  const fimCliqueCampus=e=>{
    moverPonteiroCampus(e);
    const c=cliqueCampus;cliqueCampus=null;
    if(!c||c.id!==e.pointerId||Math.hypot(c.x-e.clientX,c.y-e.clientY)>6||!explorador.emCena())return;
    const item=acharBotaoCampus(e.clientX,e.clientY);
    if(item) acionarBotao3D(item);
  };
  function acionarBotao3D(item) {
    if(item.acao==='torneiraAdega')return equipamentosAdega.acionar();
    if(item.acao==='abrirLivroBiblioteca')limparPonteiroCampus();
    return campus.acionar(item);
  }
  const moverPonteiroCampus=e=>{
    if(e.pointerType==='touch'||!explorador.emCena()||mercado.setor()!=='biblioteca')return;
    ponteiroLivro={x:e.clientX,y:e.clientY,arrastando:!!e.buttons};
  };
  function mudarFocoLivro(id=null){
    if(id===livroEmFoco)return;
    livroEmFoco=id;
    campus.destacarLivro(id);
  }
  function limparPonteiroCampus(){ponteiroLivro=null;mudarFocoLivro();}
  function atualizarFocoLivro(anim,setor){
    if(!ponteiroLivro)return;
    if(!explorador.emCena()||setor!=='biblioteca'){limparPonteiroCampus();return;}
    if(ponteiroLivro.arrastando){mudarFocoLivro();return;}
    if(anim.t<proximoFocoLivro)return;
    proximoFocoLivro=anim.t+.070;
    const {x,y}=ponteiroLivro,item=acharBotaoCampus(x,y,setor);
    mudarFocoLivro(item?.acao==='abrirLivroBiblioteca'?item.livro:null);
  }
  telaCampus.addEventListener('pointermove',moverPonteiroCampus);
  telaCampus.addEventListener('pointerleave',limparPonteiroCampus);
  telaCampus.addEventListener('pointercancel',limparPonteiroCampus);
  telaCampus.addEventListener('pointerdown',inicioCliqueCampus);
  telaCampus.addEventListener('pointerup',fimCliqueCampus);
  function usar(pos) {
    const id = mercado.setor();
    if (['cantina','fabrica','estufa','concurso','salao','biblioteca','farmacia','adega','limpeza'].includes(id)) {
      const r=telaCampus.getBoundingClientRect();
      const alvo=acharBotaoCampus(r.left+r.width*.5,r.top+r.height*.5);
      if(alvo && acionarBotao3D(alvo))return;
    }
    if (id === 'limpeza') { jogo.abrir('higiene'); return; }
    if (id === 'cantina') { jogo.abrir('receitas'); return; }
    if (id === 'fabrica') { jogo.abrirFabrica(campus.postoFermentados(pos)); return; }
    if (id === 'estufa') { jogo.abrir('agro'); return; }
    if (id === 'concurso') { jogo.abrir('concursos'); return; }
    if (id === 'salao') { jogo.abrir('salao'); return; }
    if (id === 'biblioteca') { jogo.abrirBiblioteca(); return; }
    if (id === 'farmacia') { jogo.abrirFarmacia(); return; }
    if (id === 'praca') { jogo.abrir(id); return; }
    if (id === 'lab') {
      const motor = app.motor;
      const r = motor.renderer.domElement.getBoundingClientRect();
      const proximo = explorador.vista === 2 ? explorador.procurarAlvo() : null;
      if (proximo) { app.lab.cliqueInstrumento({interacao:proximo.inter},proximo.obj,{button:0}); return; }
      const alvo = explorador.vista === 2 ? null : motor.escolherAlvo(r.left+r.width/2,r.top+r.height/2);
      if (alvo?.interacao) app.lab.cliqueInstrumento(alvo.info,alvo.obj,{button:0});
      else app.lab.avisar('Aproxime-se do instrumento e olhe para ele.');
      return;
    }
    if (id === 'campo') {
      const talhao=campus.talhaoPerto(pos);
      if(talhao) {
        jogo.talhaoPlantacao=talhao;
        jogo.abrir('plantacao');
        jogo.focar('talhao-'+talhao);
      } else jogo.abrir('plantacao');
      return;
    }
    if (pos.y < -2.4) { jogo.abrir('adega'); return; }
    if (id === 'mercado' && s.decoracoes.degustacao) {
      const mesa = posicaoDecoracao(s,'degustacao');
      if (!mesa.guardado && perto(pos,mesa.x,mesa.z,1.34)) { jogo.abrir('degustacao'); return; }
    }
    if (!mercado.proximoBalcao()) return;
    if (!mercadoAberto(s)) { jogo.abrir(s.fiscal.suspenso ? 'eventos' : 'compras'); return; }
    if (!mercado.manual) mercado.manual = true;
    else if (mercado.pedido) mercado.concluir();
    jogo.renderVisita();
  }

  function sincronizar() {
    campus.sincronizar();
    const chave=[s.ampliacaoMercado,s.equipamentos.vitrine,s.progressaoLoja?.prateleiras,s.progressaoLoja?.caixas];
    for(const id in s.decoracoes)chave.push(id,s.decoracoes[id],s.posicoesDecoracao[id]);
    projetarOrganizacao(s.organizacao,['mercado'],chave);
    const mudouLayout=mudouProjecao(layout,chave);
    if(mudouLayout) {
      layout = chave;
      internas = null;
      organizacao.aplicar('mercado');
      decoracoes.atualizar(s);
      beneficios = efeitosDecoracao(s);
      alas = paredesDasAlas();
      const fixos=organizacao.obstaculos('mercado');
      expansao3D.sincronizar([...fixos,...alas,escadaFixa]);
      obstaculos = [...fixos,...expansao3D.current().colisoes];
      paredeFundos.visible = !s.ampliacaoMercado;
      detalhesLoja.painel.visible = paredeFundos.visible;
      ampliacoes.forEach(({sala,parede},i) => {
        sala.visible = s.ampliacaoMercado > i;
        parede.visible = s.ampliacaoMercado === i+1;
      });
      caminhos = criarCaminhosMercado(obstaculos,s.ampliacaoMercado,[escadaFixa],alas);
      clientes.reorganizar();
      const { x,y,z } = explorador.pos;
      if (y > -.12 && obstaculos.some(area => dentroArea(x,z,area,.13))) {
        const [livreX,livreZ] = caminhos.origemLivre([x,z]);
        explorador.pos.set(livreX,y,livreZ);
      }
    }
    equipamentosAdega.atualizar(s.equipamentos);
    const novoMapaAdega=[!!s.equipamentos.lavagem,!!s.equipamentos.climatizador,...Object.keys(s.modulosAdega)];
    if(mudouProjecao(chaveCaminhosAdega,novoMapaAdega)) {
      chaveCaminhosAdega=novoMapaAdega;
      modulosNoPorao=[...obstaculosModulosAdega(s),...COLISAO_MOVEIS_DECORATIVOS_ADEGA];
      const obstaculosAdega=[...modulosNoPorao,...OBSTACULOS_ADEGA.filter((_,i) => s.equipamentos[i===0?'lavagem':'climatizador'])];
      caminhosAdega=criarCaminhosArea(obstaculosAdega,([x,z]) => x>-5.78&&x<5.80&&z>-5.26&&z<.98);
    }
    armazenamentoAdega(s);
    vitrine.visible = !!s.equipamentos.vitrine;
    caixaLoja.sincronizar();
    atualizarMesa();
    const secoes = expositores.map(({id,sala,tipos,extra}) => (extra ? !!extra.posicao : sala <= s.ampliacaoMercado && !s.organizacao[id]?.guardado) ? tipos : null);
    const estoque=secoes.map(Boolean);
    for(const g of s.garrafas)estoque.push(g.bebida,g.barril,g.garrafa,g.fecho,g.rotulo,g.variante,g.estilo,g.qtd);
    if(mudouProjecao(chaveEstoque,estoque)) {
      chaveEstoque = estoque;
      distribuirGarrafasMercado(s.garrafas,secoes).forEach((lotes,i) => expositores[i].mostrar(lotes));
    }
    const funcionarios = [...s.funcionarios.mercado,...s.funcionarios.adega];
    const chaveFuncionarios = `${s.equipe.mercado}|${funcionarios.map(p => `${p.semente}:${p.treino}`).join(',')}`;
    if (chaveEquipe === chaveFuncionarios) return;
    chaveEquipe = chaveFuncionarios;
    equipes.forEach(equipe => equipe.dispose());
    equipes = ['mercado','adega'].map(id => equipe3D(id,s.funcionarios[id],id === 'mercado' ? {rotas:() => caminhos,atividade:(acao,bebida,i) => {
      if(acao==='atender') {
        const posto=postoDoFuncionario(i);
        return posto ? [...pontoDecoracao(posto,posto.lateralOperador??0,posto.distanciaOperador),posto.angulo+Math.PI]:null;
      }
      if (i !== 0) {
        if (acao !== 'pegar') return null;
        const central = i === 2;
        const estante = mercado.pontoEstante(0,Number(central),...(central ? [-.14,-.96] : [-3.90,-.38]));
        return estante ? [...pontoDecoracao(estante,i === 1 ? -.95 : .93,.78),estante.angulo] : null;
      }
      return null;
    }} : {rotas:() => caminhosAdega,atividade:(acao,bebida,i) => {
      if (acao === 'lavar') return [-4.13,-3.12+(i%3)*.39,Math.PI/2];
      const barris = Object.keys(s.modulosAdega).filter(id => s.modulosAdega[id].tipo === 'barris');
      const pos = POSICOES_ADEGA[barris[i%barris.length]];
      return pos ? [...pontoDecoracao(pos,[0,-.46,.49,-.83][i%4],.88),pos.angulo] : null;
    }}));
    g.add(...equipes.map(equipe => equipe.raiz));
  }

  mercado.concluir = (...args)=>s.concursos?.ativo||s.salaoFestas?.ativo ? false : clientes.concluir(...args);
  mercado.emAtendimento = () => !mercado.manual && clientes.emAtendimento();
  mercado.liberarBalcao = () => { mercado.manual = false; mercado.pedido = null; jogo.renderVisita(); };
  mercado.usar = () => usar(explorador.pos);
  mercado.alvoCampus = acharBotaoCampus;
  mercado.proximoBalcao = () => {
    const pos = posicaoBalcao(s);
    return !pos.guardado && explorador.pos.y > -.12 && (perto(explorador.pos,...pontoDecoracao(pos,0,1.22),1.5) ||
      perto(explorador.pos,...pontoDecoracao(pos,0,-1),1.15));
  };
  mercado.naAdega = () => explorador.pos.y < -2.4 && !naEscada(explorador.pos.x,explorador.pos.z);
  mercado.setor = () => {
    const {x,y,z} = explorador.pos;
    return mercado.naAdega() ? 'adega' : y < -.15 || Math.abs(x) < 6.2 && z <= 7.2 && z > -FUNDOS_MERCADO[s.ampliacaoMercado] ? 'mercado'
      : campus.setor(x,z) ?? 'campus';
  };
  mercado.irPara = id => {
    mercado.manual = false;
    mercado.pedido = null;
    explorador.limparMovimento();
    const {inicio,chegada} = SETORES_MAPA[id];
    explorador.pos.set(...(chegada ?? inicio));
    // Um móvel arrumado bem na chegada: a pessoa aparece na porta, como antes.
    if (chegada && !explorador.podeAndar(chegada[0],chegada[2])) explorador.pos.set(...inicio);
    explorador.mergulhando=false;
    explorador.salto=explorador.velY=0;
    explorador.pisoCamera = explorador.pos.y;
    Object.assign(app.motor.desejo.orb,olhar(id));
    explorador.antesQuadro({dt:0,t:app.motor.anim.t});
    app.motor.renderer.domElement.focus({preventScroll:true});
  };
  mercado.sincronizar = sincronizar;
  mercado.atualizarCeu = () => campus.atualizarCeu(app.motor.anim,true);
  mercado.abrirDia = () => {
    mercado.manual = false;
    mercado.pedido = null;
    clientes.reiniciarDia();
    mercado.atualizarCeu();
  };
  mercado.prepararOrganizacao = setor => {
    const restaurarCampus = campus.prepararOrganizacao(setor);
    const tetos = [tetoLoja,...vigasLoja,...ampliacoes.flatMap(a => a.teto),decoracoes.suporte('pendentes')];
    const visibilidades = tetos.map(teto => teto.visible);
    const amostrasVisiveis = mesaAmostras.visible;
    if (setor === 'mercado') for (const teto of tetos) teto.visible = false;
    mesaAmostras.visible = false;
    mercado.atualizarCeu();
    return () => {
      restaurarCampus();
      tetos.forEach((teto,i) => { teto.visible = visibilidades[i]; });
      mesaAmostras.visible = amostrasVisiveis;
      mercado.atualizarCeu();
    };
  };
  mercado.audioSalao = campus.audioSalao;
  mercado.recarregarInverno=campus.recarregarInverno;
  mercado.recolocarLab = campus.recolocarLab;
  mercado.separarLab = campus.separarLab;
  await new Promise(ok => setTimeout(ok,0));
  sincronizar();
  const robosMercado=montarRobosMercado({loja,porao,s,
    obstaculosLoja:()=>[...obstaculos,...alas,escadaFixa],
    obstaculosAdega:()=>[...modulosNoPorao,...OBSTACULOS_ADEGA.filter((_,i)=>s.equipamentos[i===0?'lavagem':'climatizador'])]});

  return {
    grupo:g, maquinas:[], pontos:[], explorador, mercado, raizLab:laboratorio.grupo, atualizarLab:campus.atualizarLab,
    renderizarVisiveis(render,camera){
      // O casco opaco fica fora deste corte; só o interior decorado é ocultado.
      // Não mude a lógica de estoque nem a visibilidade dos atores no tick.
      const p=camera.position,q=explorador.pos, estava=porao.visible;
      const juntoDaEscada=v=>v.x>=ESCADA.minX-2.0&&v.x<=ESCADA.maxX+2.0&&v.z>=ESCADA.fim-2.8&&v.z<=ESCADA.inicio+2.8;
      if(!app.motor.editorCena&&camera===app.motor.camera&&p.y>=0&&q.y>=-.10&&!juntoDaEscada(p)&&!juntoDaEscada(q))porao.visible=false;
      // De dentro de outro prédio, a loja aparece só por fora.
      const mobilia=campus.recolhido()?mobiliaInterna().filter(o=>o.visible):[];
      for(const o of mobilia)o.visible=false;
      try{campus.renderizarVisiveis(render,camera);}finally{porao.visible=estava;for(const o of mobilia)o.visible=true;}
    },
    tick(anim) {
      const { dt } = anim;
      if (!explorador.emCena()) return;
      if(!s.concursos?.ativo&&!s.salaoFestas?.ativo)tempoMercado += dt;
      caixaLoja.animar(tempoMercado);
      const { x,y } = explorador.pos;
      porao.visible = y < -.02 || Math.abs(x) < 6.2 && explorador.pos.z > -FUNDOS_MERCADO[s.ampliacaoMercado] && explorador.pos.z < 4.52;
      const portaAberta = campus.pertoDaPorta(ENTRADA) ||
        [explorador.pos,...clientes.pessoas.map(c => c.npc.raiz.position)].some(pos => pos.y > -.12 && perto(pos,0,ENTRADA,2.1));
      abertura = THREE.MathUtils.damp(abertura,Number(portaAberta),7,dt);
      portas.forEach((folha,i) => { folha.position.x = (i*2-1)*(.62 + abertura*1.33); });
      if (mercado.manual && (!mercado.proximoBalcao() || !mercadoAberto(s))) mercado.liberarBalcao();
      if(!s.concursos?.ativo&&!s.salaoFestas?.ativo)clientes.atualizar({ ...anim,t:tempoMercado },beneficios,explorador,equipes[0].posicoes());
      const postos=clientes.postosAbertos();
      expansao3D.animar(postos);
      const camHigiene=anim.camera?.position??explorador.pos;
      higieneLoja.atualizar(anim,{loja:{...estadoHigieneSetor(s,'loja'),
        visivel:y>-.8&&Math.abs(camHigiene.x)<15&&camHigiene.z>-18&&camHigiene.z<14}});
      robosMercado.tick(anim,{jogador:explorador.pos,ativo:!jogo.menuAberto&&!s.concursos?.ativo&&!s.salaoFestas?.ativo,
        mostrar:{loja:y>-.12,adega:porao.visible}});
      campus.tick(anim,porao.visible,y < -1.98);
      if (mercado.setor() === 'lab') laboratorio.tick(anim);
      const equipeCaixas=clientes.postosComEquipe(),vendasAbertas=mercadoAberto(s);
      equipes[0].animar(anim,pessoa => {
        const i=s.funcionarios.mercado.indexOf(pessoa);
        const posto=postoDoFuncionario(i,equipeCaixas);
        if (!posto) {
          const atividade=jogo.atividadeEquipe(s,'mercado',pessoa);
          return atividade.acao==='atender'?{fase:'espera',progresso:0}:atividade;
        }
        const cliente=vendasAbertas?clientes.atendimentos.get(posto.id):null;
        const atendendo=cliente?.fase==='atendimento';
        return {fase:atendendo?'trabalho':'posto',progresso:0,acao:'atender',chavePosto:posto.id,
          olharPara:atendendo?cliente.npc.raiz.position:null};
      },[explorador.pos,...clientes.pessoas.map(c => c.npc.raiz.position)]);
      if (porao.visible) equipes[1].animar(anim,pessoa => jogo.atividadeEquipe(s,'adega',pessoa),[explorador.pos]);
      equipamentosAdega.animar(dt,s.equipamentos,y < -.70,equipes[1].trabalhando('lavar'));
      const area = mercado.proximoBalcao() ? 'balcao' : mercado.setor();
      if (mercado.area !== area) { mercado.area = area; jogo.renderVisita(); }
    },
    posTick(anim) { const setor=mercado.setor(); atualizarFocoLivro(anim,setor); if (setor==='lab') laboratorio.posTick(anim); },
    dispose() {
      telaCampus.removeEventListener('pointerdown',inicioCliqueCampus);
      telaCampus.removeEventListener('pointerup',fimCliqueCampus);
      telaCampus.removeEventListener('pointermove',moverPonteiroCampus);
      telaCampus.removeEventListener('pointerleave',limparPonteiroCampus);
      telaCampus.removeEventListener('pointercancel',limparPonteiroCampus);
      limparPonteiroCampus();
      explorador.descartar();
      equipes.forEach(equipe => equipe.dispose());
      clientes.dispose();
      robosMercado.dispose();
      campus.dispose();
      caixaLoja.descartar();
      detalhesLoja.descartar();
      matVidro.dispose();
      garrafas.dispose();
      const materiaisLocais = new Set();
      g.traverse(obj => {
        if (obj.isInstancedMesh) obj.dispose();
        else if (obj.material?.map && !obj.userData.matKey) materiaisLocais.add(obj.material);
      });
      for (const mat of materiaisLocais) { mat.map.dispose(); mat.dispose(); }
    },
  };
}
