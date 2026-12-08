import * as THREE from '../../../vendor/three.module.js';
import { caixa, cilindro, grupo, interativo, rotulo, torno, tubo, V } from '../../render/kit.js';
import { malha } from '../../render/temas.js';
import { ACOES_HIGIENE } from '../../sim/higiene.js';
import { etiqueta3D } from '../etiqueta3d.js';

export function montarSegurancaLab(app) {
  const posto = grupo('Equipamentos de proteção e higiene');
  const tampo = caixa(2.28, .052, .51, 'inoxEscovado');
  tampo.position.set(0, .975, .28);
  posto.add(tampo);
  for (const x of [-1, 1]) {
    const perna = caixa(.045, .96, .043, 'inoxEscuro');
    perna.position.set(x, .48, .36);
    posto.add(perna);
  }
  const trilho = caixa(2.22, .066, .052, 'madeiraClara', 0xa98560);
  trilho.position.set(0, 2.15, .07);
  posto.add(trilho);

  function placa(obj, titulo, subtitulo, w, h, y, z, faixa) {
    const cartao = etiqueta3D({ largura: w, altura: h, titulo, subtitulo, faixa, fundo: '#fffdf3', texto: '#0d202a', escalaTitulo: .44 });
    cartao.position.set(0, y, z);
    obj.add(cartao);
  }

  function expor(obj, nome, dica, pos, acao, epi) {
    obj.position.set(...pos);
    obj.name = nome;
    interativo(obj, { id: `lab:seguranca:${obj.id}`, instr: null, titulo: nome, descricao: dica, descricaoNoClique: false,
      dica: () => epi && app.lab3d?.explorador?.ativo ? 'Clique para vestir ou guardar.' : '',
      acao: acao ?? (() => {
        if (epi && app.lab3d?.explorador?.ativo) app.lab3d.explorador.equipar(epi);
        else app.lab?.avisar(dica);
      }) });
    posto.add(obj);
    if (pos[1] > 1.2 && pos[1] < 1.9) {
      const pino = caixa(.037, .025, .14, 'inoxEscuro');
      pino.position.set(pos[0], pos[1], .13);
      posto.add(pino);
    }
  }

  for (const [x, cor, corCostura, angulo] of [[-.78, 0xf2f3ed, 0xc4cbc4, -.09], [-.25, 0xd9e3de, 0xa6bbb1, .12]]) {
    const jaleco = grupo('Jaleco');
    const molde = new THREE.Shape();
    molde.moveTo(-.087,.037);
    molde.quadraticCurveTo(-.142,.003,-.192,-.038);
    molde.quadraticCurveTo(-.228,-.125,-.256,-.367);
    molde.quadraticCurveTo(-.231,-.395,-.195,-.381);
    molde.quadraticCurveTo(-.15,-.268,-.138,-.19);
    molde.quadraticCurveTo(-.132,-.40,-.174,-.733);
    molde.quadraticCurveTo(-.098,-.758,-.009,-.743);
    molde.quadraticCurveTo(.073,-.762,.164,-.732);
    molde.quadraticCurveTo(.133,-.49,.137,-.196);
    molde.quadraticCurveTo(.163,-.277,.196,-.389);
    molde.quadraticCurveTo(.236,-.397,.269,-.364);
    molde.quadraticCurveTo(.241,-.131,.196,-.035);
    molde.quadraticCurveTo(.138,.018,.087,.037);
    molde.quadraticCurveTo(.025,-.032,0,-.053);
    molde.quadraticCurveTo(-.067,-.023,-.087,.037);
    molde.closePath();
    const pano = new THREE.ExtrudeGeometry(molde, { depth: .026, bevelEnabled: true, bevelSegments: 3, bevelSize: .007, bevelThickness: .009, curveSegments: 12 });
    jaleco.add(malha(pano, 'tecido', cor));
    const carcaca = caixa(.015, .605, .009, 'tecido', corCostura);
    carcaca.position.set(.01, -.40, .026);
    jaleco.add(carcaca);
    for (const v of [-1, 1]) {
      const lapela = new THREE.Shape();
      lapela.moveTo(.082 * v,.025); lapela.lineTo(.12 * v,-.051);
      lapela.lineTo(.078 * v,-.082); lapela.lineTo(.093 * v,-.114);
      lapela.lineTo(.012 * v,-.213); lapela.lineTo(.03 * v,-.061); lapela.closePath();
      const frente = malha(new THREE.ExtrudeGeometry(lapela, { depth: .005, bevelEnabled: false }), 'tecido', cor);
      frente.position.z = .036;
      const bolso = caixa(.114, .101, .009, 'tecido', corCostura);
      bolso.position.set(.091 * v, -.52, .035);
      const bocaBolso = caixa(.112, .014, .008, 'tecido', cor);
      bocaBolso.position.set(.091 * v, -.47, .042);
      const punho = caixa(.066,.022,.034,'tecido',corCostura);
      punho.position.set(.232 * v,-.369,.013);
      punho.rotation.z = -.19 * v;
      jaleco.add(frente, bolso, bocaBolso, punho);
    }
    for (const y of [-.255,-.351,-.447,-.543,-.639]) {
      const botao = cilindro(.008,.008,.004,'plastico',0xfaf6ec,12);
      botao.rotation.x = Math.PI / 2;
      botao.position.set(.011,y,.043);
      jaleco.add(botao);
    }
    const peito = caixa(.077,.083,.011,'tecido',corCostura);
    peito.position.set(-.096,-.245,.036);
    jaleco.add(peito);
    const cabide = tubo([V(-.17, .006, 0), V(0, .087, 0), V(.17, .006, 0)], { raio: .012, chave: 'madeira', cor: 0x8c5b3a, flanges: false });
    const gancho = tubo([V(0, .085, 0), V(0, .163, 0), V(0,.192,-.025), V(0, .188, -.062), V(0, .15, -.071)], { raio: .006, chave: 'inox', flanges: false });
    jaleco.add(cabide, gancho);
    jaleco.rotation.y = angulo;
    expor(jaleco, 'Jaleco de laboratório', 'Protege a pele e a roupa contra respingos de rotina.', [x, 1.98, .19], null, 'jaleco');
  }

  const luvas = grupo('Caixa de luvas');
  const caixaLuvas = caixa(.27, .092, .16, 'plastico', 0x17627b);
  luvas.add(caixaLuvas);
  placa(luvas, 'LUVAS', 'NITRÍLICAS', .252, .082, 0, .0815, '#15556b');
  const boca = caixa(.16, .005, .034, 'plasticoEscuro');
  const ponta = caixa(.098, .013, .027, 'tecido', 0x8ce0e6);
  boca.position.y = .048; ponta.position.set(.016, .056, .003); ponta.rotation.z = .1;
  luvas.add(boca, ponta);
  for (let i = 0; i < 4; i++) {
    const dedo = tubo([V(-.024+i*.024,.05,.003),V(-.012+i*.021,.071,.005),V(-.017+i*.025,.065,.021)], { raio:.006,chave:'tecido',cor:0x95dfde,flanges:false });
    luvas.add(dedo);
  }
  expor(luvas, 'Caixa de luvas nitrílicas', 'Proteção das mãos. A luva precisa ser compatível com a atividade.', [-.81, 1.05, .25], null, 'luvas');

  const oculos = grupo('Óculos de proteção');
  const lente = malha(new THREE.CylinderGeometry(.137,.125,.079,24,1,true,-1.01,2.02), 'vidro', 0xc2e6ef);
  oculos.add(lente);
  for (const y of [-.04,.04]) {
    const aro = tubo([-1,-.68,-.33,0,.33,.68,1].map(a => V(.135*Math.sin(a),y,.135*Math.cos(a))),
      { raio:.006,chave:'plastico',cor:0x206779,flanges:false });
    oculos.add(aro);
  }
  oculos.add(tubo([V(-.114,.006,.072),V(-.133,.003,-.064),V(0,-.006,-.121),V(.133,.003,-.064),V(.114,.006,.072)],
    { raio:.009,chave:'tecido',cor:0x466772,flanges:false }));
  expor(oculos, 'Óculos de proteção', 'Proteção ocular contra respingos e partículas.', [.20, 1.76, .24], null, 'oculos');

  const viseira = grupo('Viseira de acrílico');
  const aba = malha(new THREE.CylinderGeometry(.157, .138, .236, 36, 1, true, -1.03, 2.06), 'vidro', 0xc0e8ef);
  const faixa = malha(new THREE.CylinderGeometry(.15, .15, .027, 24, 1, true, -1, 2), 'plastico', 0x187089);
  faixa.position.y = .115;
  viseira.add(aba, faixa);
  for (const lado of [-1, 1]) {
    const botao = cilindro(.015,.015,.009,'plastico',0x3b9a9b,14);
    botao.rotation.z = Math.PI/2;
    botao.position.set(lado*.138,.112,.064);
    viseira.add(botao);
  }
  expor(viseira, 'Viseira facial de acrílico', 'Proteção complementar da face contra respingos.', [.77, 1.80, .20], null, 'viseira');

  for (const [nome, dica, x, cor, mascaraSimples] of [
    ['Máscara respiratória', 'Peça facial filtrante representada na estação de EPI.', .10, 0xe4ebee, false],
    ['Máscara simples', 'Barreira para gotículas na rotina de higiene.', .43, 0x82c7dd, true],
  ]) {
    const mascara = grupo(nome);
    const frente = mascaraSimples ? caixa(.159, .093, .018, 'tecido', cor)
      : malha(new THREE.SphereGeometry(.088, 24, 14, 0, Math.PI), 'tecido', cor);
    if (!mascaraSimples) frente.scale.set(1, .69, .58);
    mascara.add(frente);
    if (mascaraSimples) for (const y of [-.027, 0, .027]) {
      const prega = caixa(.143, .004, .004, 'plastico', 0x66aabd);
      prega.position.set(0, y, .011); mascara.add(prega);
    }
    if (!mascaraSimples) mascara.add(tubo([V(0,.058,.013), V(0,.027,.047), V(0,-.016,.053), V(0,-.057,.014)],
      { raio:.0023,chave:'tecido',cor:0xb7c5c6,flanges:false }));
    for (const s of [-1, 1]) mascara.add(tubo([V(s * .072, .029, .003), V(s * .13, .005, -.024), V(s * .074, -.033, .005)], { raio: .0035, chave: 'plastico', cor: 0xf5f9fa, flanges: false }));
    expor(mascara, nome, dica, [x, 1.39, .23], null, mascaraSimples ? 'mascara' : 'pff');
  }

  const touca = grupo('Touca');
  const geoTouca = new THREE.SphereGeometry(.111, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const vertices = geoTouca.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
    const dobra = .007 * Math.cos(Math.atan2(z, x) * 12) * (1 - y / .111);
    vertices.setXYZ(i, x * (1 + dobra * 7), y * .55 + dobra, z * (1 + dobra * 7));
  }
  geoTouca.computeVertexNormals();
  touca.add(malha(geoTouca, 'tecido', 0xa9d0d1));
  touca.add(cilindro(.104, .104, .007, 'tecido', 0xd9eced, 28));
  expor(touca, 'Touca de proteção', 'Ajuda a evitar a queda de cabelos sobre a bancada e as amostras.', [.81, 1.34, .23], null, 'touca');

  const produtos = [
    ['alcool', 'Borrifador com álcool', 'ÁLCOOL', 'BORRIFADOR', -.36, '#19736b', 0xa7d7d0],
    ['sanitaria', 'Água sanitária', 'ÁGUA', 'SANITÁRIA', .12, '#145094', 0x345e83],
    ['sabao', 'Sabão líquido', 'SABÃO', 'LÍQUIDO', .62, '#614a88', 0xd1b7de],
  ];
  const bandeja = caixa(1.35,.019,.35,'inoxEscuro',0x566d72);
  bandeja.position.set(.17,1.012,.32);
  posto.add(bandeja);
  for (const y of [1.02,1.038]) {
    const borda = caixa(1.34,.009,.018,'inox',0x7c9197);
    borda.position.set(.17,y,.49);
    posto.add(borda);
  }
  for (const [id, nome, titulo, sub, x, cor, plastico] of produtos) {
    const frasco = grupo(nome);
    const perf = id === 'alcool' ? [[0,0],[.059,0],[.073,.019],[.066,.123],[.056,.17],[.041,.19],[.035,.212],[0,.212]]
      : id === 'sanitaria' ? [[0,0],[.087,0],[.097,.02],[.093,.159],[.08,.191],[.056,.212],[.047,.246],[0,.246]]
        : [[0,0],[.072,0],[.084,.017],[.079,.137],[.07,.168],[.039,.18],[0,.18]];
    const corpo = torno(perf, id === 'alcool' ? 'plasticoTranslucido' : 'plastico', plastico, 36);
    corpo.scale.z = id === 'alcool' ? .83 : .86;
    frasco.add(corpo);
    const largura = id === 'sanitaria' ? .181 : id === 'sabao' ? .159 : .138;
    placa(frasco, titulo, sub, largura, .129, .093, id === 'sanitaria' ? .086 : id === 'sabao' ? .076 : .061, cor);
    const altura = perf.at(-1)[1];
    const tampa = cilindro(.038, .046, .031, 'plastico', id === 'sanitaria' ? 0xe4decf : 0xf1f6f5, 24);
    tampa.position.y = altura + .014;
    frasco.add(tampa);
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      const ranhura = caixa(.005,.021,.005,'plastico',0xc0cdd0);
      ranhura.position.set(.042*Math.sin(a),altura+.012,.042*Math.cos(a));
      ranhura.rotation.y = a;
      frasco.add(ranhura);
    }
    if (id === 'alcool') {
      const bico = caixa(.118, .036, .053, 'plastico', 0x0b7770);
      bico.position.set(.027, .257, 0);
      const ponta = cilindro(.018,.018,.016,'plasticoEscuro',0x264e4f,18);
      ponta.rotation.z = Math.PI / 2;
      ponta.position.set(.09,.257,0);
      const gatilho = caixa(.014, .043, .021, 'plastico', 0x21495a);
      gatilho.position.set(.058, .222, .005); gatilho.rotation.z = -.40;
      frasco.add(bico, ponta, gatilho, tubo([V(0,.22,0), V(-.013,.13,.002), V(-.033,.03,-.01)], { raio:.003,chave:'plastico',cor:0xe4f3ed,flanges:false }));
    } else if (id === 'sabao') {
      frasco.add(tubo([V(0, .20, 0), V(0, .234, 0), V(.067, .234, 0), V(.071,.223,0)], { raio: .011, chave: 'plastico', cor: 0x634f79, flanges: false }));
    } else {
      frasco.add(tubo([V(.048,.182,-.006), V(.112,.203,-.006), V(.114,.261,-.006), V(.047,.233,-.006)], { raio:.013,chave:'plastico',cor:0x345e83,flanges:false }));
    }
    const dica = ACOES_HIGIENE.find(([acao]) => acao === id)[1];
    const tituloFlutuante = id === 'alcool' ? 'Álcool' : nome;
    const etiqueta = rotulo(tituloFlutuante,{ escala:.084, destaque:cor, distancia:2.95 });
    etiqueta.position.set(0,altura+.083,.068);
    frasco.add(etiqueta);
    expor(frasco, nome, dica, [x, 1.022, .31], () => app.lab?.aplicarHigiene(id));
  }

  posto.position.set(3.45, 0, 6.28);
  posto.rotation.y = Math.PI;
  return posto;
}
