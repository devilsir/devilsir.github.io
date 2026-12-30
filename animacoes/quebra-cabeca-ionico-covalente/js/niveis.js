/* Desafios e catálogo de moléculas. Texto do jogo mora aqui. */
(function (raiz) {
  'use strict';
  const Q = raiz.Quimica;

  /* ================= IÔNICO =================
     pede: 'nome' ou 'formula'. A bandeja mostra "pecas" (as certas e as que confundem). */
  const PAINEIS_IONICOS = ['Um para um', 'Dobro e metade', 'Metal de carga variável', 'Proporções maiores'];
  const IONICOS = [
    { c: 'Na+', a: 'Cl-', pede: 'nome', pecas: 'Na+ Cl-', aviso: 'Arraste as peças para a mesa, ou só toque nelas.', fato: 'É o sal de cozinha. O par se repete para todos os lados no cristal, e a fórmula é a menor parte dele.' },
    { c: 'K+', a: 'Br-', pede: 'nome', pecas: 'K+ Na+ Br- Cl-', fato: 'Deixa passar o infravermelho: vira pastilha para analisar amostras no laboratório.' },
    { c: 'Mg2+', a: 'O2-', pede: 'nome', pecas: 'Na+ Mg2+ O2- OH-', fato: 'Só derrete perto de 2 850 °C, por isso reveste fornos.' },
    { c: 'Ag+', a: 'NO3-', pede: 'nome', pecas: 'Ag+ NO2- NO3- N3-', fato: 'Serve para achar cloreto na água: os dois formam AgCl, um pó branco.' },
    { c: 'Ba2+', a: 'SO42-', pede: 'nome', pecas: 'Ba2+ S2- SO32- SO42-', fato: 'Quase não dissolve, e por isso pode ser engolido como contraste no raio X.' },
    { c: 'Na+', a: 'HCO3-', pede: 'nome', pecas: 'Na+ CO32- HCO3- OH-', fato: 'No calor solta CO<sub>2</sub> e faz a massa do bolo crescer.' },

    { c: 'Ca2+', a: 'Cl-', pede: 'nome', pecas: 'Ca2+ K+ Cl- ClO-', aviso: 'Pode usar a mesma peça mais de uma vez.', fato: 'Puxa a umidade do ar: é o que enche os potes antimofo.' },
    { c: 'Ca2+', a: 'F-', pede: 'formula', pecas: 'Ca2+ Na+ F- O2-', fato: 'É a fluorita, o mineral que deu nome à fluorescência.' },
    { c: 'Mg2+', a: 'OH-', pede: 'nome', pecas: 'Mg2+ O2- OH- H-', fato: 'Misturado com água é o leite de magnésia, um antiácido.' },
    { c: 'Na+', a: 'CO32-', pede: 'nome', pecas: 'Na+ Ca2+ CO32- HCO3-', fato: 'É a barrilha, que entra na fabricação do vidro.' },
    { c: 'NH4+', a: 'SO42-', pede: 'nome', pecas: 'NH4+ N3- SO32- SO42-', fato: 'É um fertilizante que leva nitrogênio e enxofre para a planta.' },
    { c: 'Ca2+', a: 'ClO-', pede: 'nome', pecas: 'Ca2+ Cl- ClO- ClO3-', fato: 'É o cloro granulado das piscinas.' },

    { c: 'Fe2+', a: 'O2-', pede: 'formula', pecas: 'Fe2+ Fe3+ O2-', aviso: 'O mesmo metal pode ter duas cargas. A fórmula diz qual.', fato: 'O óxido vale 2\u2212, então aqui o ferro só pode ser 2+. O nome é óxido de ferro(II).' },
    { c: 'Fe3+', a: 'Cl-', pede: 'nome', pecas: 'Fe2+ Fe3+ Cl- ClO3-', fato: 'Corrói cobre e por isso grava as trilhas das placas de circuito.' },
    { c: 'Cu2+', a: 'SO42-', pede: 'nome', pecas: 'Cu+ Cu2+ SO42- SO32-', fato: 'Com água no cristal é azul; seco, fica branco.' },
    { c: 'Cu+', a: 'O2-', pede: 'formula', pecas: 'Cu+ Cu2+ O2- O22-', fato: 'É vermelho e entra na tinta que protege o casco dos navios.' },
    { c: 'Sn2+', a: 'F-', pede: 'nome', pecas: 'Sn2+ Sn4+ F- O2-', fato: 'Aparece no creme dental com o nome antigo: fluoreto estanoso.' },
    { c: 'Pb4+', a: 'O2-', pede: 'formula', pecas: 'Pb2+ Pb4+ O2- O22-', fato: 'Cobre a placa positiva da bateria do carro.' },

    { c: 'Al3+', a: 'O2-', pede: 'nome', pecas: 'Al3+ Mg2+ O2- OH-', fato: 'Com um pouco de cromo é rubi; com ferro e titânio é safira azul.' },
    { c: 'Fe3+', a: 'O2-', pede: 'formula', pecas: 'Fe2+ Fe3+ O2- OH-', fato: 'É a hematita, o minério de ferro mais usado no Brasil. Com água no cristal, é a ferrugem.' },
    { c: 'Al3+', a: 'SO42-', pede: 'nome', pecas: 'Al3+ S2- SO32- SO42-', fato: 'Na estação de tratamento, junta a sujeira da água em flocos.' },
    { c: 'Ca2+', a: 'PO43-', pede: 'nome', pecas: 'Ca2+ K+ P3- PO43-', fato: 'É parente do mineral que endurece ossos e dentes.' },
    { c: 'Fe3+', a: 'SO42-', pede: 'nome', pecas: 'Fe2+ Fe3+ SO42- S2-', fato: 'Também limpa a água: forma flocos que carregam a sujeira para o fundo.' },
    { c: 'Fe3+', a: 'FeCN64-', pede: 'nome', pecas: 'Fe2+ Fe3+ FeCN63- FeCN64-', fato: 'É o azul da Prússia, pigmento criado em Berlim por volta de 1706.' }
  ].map((n, i) => {
    const [kc, ka] = Q.proporcao(n.c, n.a), ids = Array(kc).fill(n.c).concat(Array(ka).fill(n.a)), r = Q.composto(ids);
    return Object.assign(n, { id: n.c + n.a, i, painel: Math.floor(i / 6), kc, ka, ids, formula: r.formula, nome: r.nome, agua: r.agua || '', pecas: n.pecas.split(' ') });
  });
  const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);

  function dicasIonicas(n) {
    const C = Q.IONS[n.c], A = Q.IONS[n.a], ion = Q.htmlIon;
    const um = n.pede === 'nome'
      ? maiuscula(A.nome) + ' é o ' + ion(A.id) + '. ' + (C.varia ? 'O (' + Q.ROMANO[C.q] + ') é a carga do ' + C.base + ': ' + C.q + '+.' : maiuscula(C.nome) + ' é o ' + ion(C.id) + '.')
      : 'A fórmula tem ' + n.ka + ' ' + ion(A.id) + ': ' + (n.ka * A.q) + '\u2212 no total. ' + (n.kc > 1 ? 'Divida entre ' + n.kc + ' ' + C.f + '.' : 'O ' + C.f + ' precisa valer ' + C.q + '+.');
    return [um, 'Use ' + n.kc + ' ' + ion(C.id) + ' e ' + n.ka + ' ' + ion(A.id) + '.'];
  }

  /* ================= COVALENTE ================= */

  /* Catálogo: o que o jogo sabe reconhecer. forma/ang/polar aparecem no cartão. */
  const CATALOGO = [
    ['[H][H]', 'H2', 'gás hidrogênio', 'linear', '', 0, 'A menor molécula que existe: dois prótons dividindo um par.'],
    ['Cl', 'HCl', 'cloreto de hidrogênio', 'linear', '', 1, 'Dissolvido em água é o ácido clorídrico, o mesmo do estômago.'],
    ['F', 'HF', 'fluoreto de hidrogênio', 'linear', '', 1, 'Dissolvido em água ataca o vidro.'],
    ['O', 'H2O', 'água', 'angular', '104,5°', 1, 'Os dois pares livres do oxigênio empurram os hidrogênios e a molécula dobra.'],
    ['S', 'H2S', 'sulfeto de hidrogênio', 'angular', '92°', 1, 'É o cheiro de ovo podre.'],
    ['N', 'NH3', 'amônia', 'piramidal', '107°', 1, 'O par livre do nitrogênio empurra os três hidrogênios para baixo.'],

    ['C', 'CH4', 'metano', 'tetraédrica', '109,5°', 0, 'É o principal gás do gás natural. Os quatro hidrogênios se afastam ao máximo.'],
    ['O=O', 'O2', 'gás oxigênio', 'linear', '', 0, 'Dois pares divididos: ligação dupla. É 21% do ar.'],
    ['O=C=O', 'CO2', 'dióxido de carbono', 'linear', '180°', 0, 'Cada ligação é polar, mas uma cancela a outra.'],
    ['N#N', 'N2', 'gás nitrogênio', 'linear', '', 0, 'Três pares divididos: das ligações mais fortes que há. É 78% do ar.'],
    ['C#N', 'HCN', 'cianeto de hidrogênio', 'linear', '180°', 1, 'Venenoso, com cheiro de amêndoa amarga.'],
    ['C=O', 'CH2O', 'metanal', 'trigonal plana', '\u2248120°', 1, 'Mais conhecido como formaldeído. Em água vira formol.'],

    ['CC', 'C2H6', 'etano', 'tetraédrica em cada C', '\u2248109,5°', 0, 'Ligação simples entre carbonos: as duas metades giram.'],
    ['C=C', 'C2H4', 'eteno', 'trigonal plana em cada C', '\u2248120°', 0, 'A dupla trava o giro e deixa tudo num plano. O gás amadurece frutas.'],
    ['C#C', 'C2H2', 'etino', 'linear', '180°', 0, 'É o acetileno do maçarico de solda.'],
    ['CO', 'CH3OH', 'metanol', 'tetraédrica no C, angular no O', '\u2248109°', 1, 'Álcool tóxico, usado como combustível e solvente.'],
    ['CCO', 'C2H5OH', 'etanol', 'tetraédrica no C, angular no O', '\u2248109°', 1, 'É o álcool da cana, do posto e do álcool 70.'],
    ['CC(=O)O', 'CH3COOH', 'ácido acético', 'trigonal plana no C da dupla', '\u2248120°', 1, 'É o ácido do vinagre.'],

    ['FB(F)F', 'BF3', 'trifluoreto de boro', 'trigonal plana', '120°', 0, 'O boro para em seis elétrons e fica bem assim: é exceção ao octeto.'],
    ['ClP(Cl)(Cl)(Cl)Cl', 'PCl5', 'pentacloreto de fósforo', 'bipirâmide trigonal', '90° e 120°', 0, 'O fósforo passa de oito elétrons: são dez ao redor dele.'],
    ['FS(F)(F)(F)(F)F', 'SF6', 'hexafluoreto de enxofre', 'octaédrica', '90°', 0, 'Doze elétrons ao redor do enxofre. O gás é cinco vezes mais pesado que o ar.'],
    ['O=S(=O)(O)O', 'H2SO4', 'ácido sulfúrico', 'tetraédrica no S', '\u2248109,5°', 1, 'É o ácido da bateria do carro e um dos produtos mais fabricados do mundo.'],
    ['[C]&[O]', 'CO', 'monóxido de carbono', 'linear', '', 1, 'O terceiro par vem inteiro do oxigênio: ligação dativa. O gás é tóxico e sem cheiro.'],
    ['[O]=O>[O]', 'O3', 'ozônio', 'angular', '117°', 1, 'Um par inteiro do oxigênio do meio prende o terceiro. As duas ligações acabam iguais.'],

    /* só na montagem livre */
    ['FF', 'F2', 'gás flúor', 'linear', '', 0], ['ClCl', 'Cl2', 'gás cloro', 'linear', '', 0, 'Dissolvido, desinfeta a água.'], ['BrBr', 'Br2', 'bromo', 'linear', '', 0], ['II', 'I2', 'iodo', 'linear', '', 0],
    ['Br', 'HBr', 'brometo de hidrogênio', 'linear', '', 1], ['I', 'HI', 'iodeto de hidrogênio', 'linear', '', 1], ['ICl', 'ICl', 'cloreto de iodo', 'linear', '', 1],
    ['OO', 'H2O2', 'água oxigenada', 'angular em cada O', '', 1, 'A ligação O\u2013O é fraca e por isso ela solta oxigênio.'], ['FOF', 'OF2', 'difluoreto de oxigênio', 'angular', '103°', 1], ['OCl', 'HClO', 'ácido hipocloroso', 'angular', '', 1, 'É quem mata os micróbios na água com cloro.'], ['ClOCl', 'Cl2O', 'óxido de dicloro', 'angular', '', 1],
    ['P', 'PH3', 'fosfina', 'piramidal', '93,5°', 1], ['ClP(Cl)Cl', 'PCl3', 'tricloreto de fósforo', 'piramidal', '100°', 1], ['FN(F)F', 'NF3', 'trifluoreto de nitrogênio', 'piramidal', '102°', 1], ['NN', 'N2H4', 'hidrazina', 'piramidal em cada N', '', 1, 'Já foi combustível de foguete.'],
    ['ClC(Cl)(Cl)Cl', 'CCl4', 'tetracloreto de carbono', 'tetraédrica', '109,5°', 0], ['ClC(Cl)Cl', 'CHCl3', 'clorofórmio', 'tetraédrica', '', 1], ['ClCCl', 'CH2Cl2', 'diclorometano', 'tetraédrica', '', 1], ['CCl', 'CH3Cl', 'clorometano', 'tetraédrica', '', 1],
    ['FC(F)(F)F', 'CF4', 'tetrafluoreto de carbono', 'tetraédrica', '109,5°', 0], ['CF', 'CH3F', 'fluorometano', 'tetraédrica', '', 1], ['CBr', 'CH3Br', 'bromometano', 'tetraédrica', '', 1], ['[Si]([H])([H])([H])[H]', 'SiH4', 'silano', 'tetraédrica', '109,5°', 0], ['Cl[Si](Cl)(Cl)Cl', 'SiCl4', 'tetracloreto de silício', 'tetraédrica', '109,5°', 0],
    ['S=C=S', 'CS2', 'dissulfeto de carbono', 'linear', '180°', 0], ['O=C=S', 'COS', 'sulfeto de carbonila', 'linear', '180°', 1], ['O=C(Cl)Cl', 'COCl2', 'fosgênio', 'trigonal plana', '', 1],
    ['O=S=O', 'SO2', 'dióxido de enxofre', 'angular', '119°', 1, 'Sai da queima do enxofre e forma chuva ácida.'], ['O=S(=O)=O', 'SO3', 'trióxido de enxofre', 'trigonal plana', '120°', 0], ['O=S(O)O', 'H2SO3', 'ácido sulfuroso', 'piramidal no S', '', 1], ['ClSCl', 'SCl2', 'dicloreto de enxofre', 'angular', '103°', 1],
    ['O=P(O)(O)O', 'H3PO4', 'ácido fosfórico', 'tetraédrica no P', '', 1, 'Dá o azedo dos refrigerantes de cola.'], ['O=P(Cl)(Cl)Cl', 'POCl3', 'oxicloreto de fósforo', 'tetraédrica', '', 1], ['FP(F)(F)(F)F', 'PF5', 'pentafluoreto de fósforo', 'bipirâmide trigonal', '90° e 120°', 0],
    ['ClB(Cl)Cl', 'BCl3', 'tricloreto de boro', 'trigonal plana', '120°', 0], ['ON(=O)>[O]', 'HNO3', 'ácido nítrico', 'trigonal plana no N', '', 1, 'Uma das ligações do nitrogênio é dativa.'], ['ON=O', 'HNO2', 'ácido nitroso', 'angular no N', '', 1], ['OC(=O)O', 'H2CO3', 'ácido carbônico', 'trigonal plana', '\u2248120°', 1, 'É o ácido da água com gás.'],
    ['CCC', 'C3H8', 'propano', 'tetraédrica em cada C', '', 0, 'Com o butano, é o gás do botijão.'], ['CC=C', 'C3H6', 'propeno', 'trigonal plana na dupla', '', null], ['CC#C', 'C3H4', 'propino', 'linear na tripla', '', null], ['C=C=C', 'C3H4', 'propadieno', 'linear no C do meio', '', 0],
    ['CCCC', 'C4H10', 'butano', 'tetraédrica em cada C', '', 0, 'Com o propano, é o gás do botijão.'], ['CC(C)C', 'C4H10', 'metilpropano', 'tetraédrica em cada C', '', 0],
    ['COC', 'CH3OCH3', 'éter dimetílico', 'angular no O', '', 1], ['CC=O', 'CH3CHO', 'etanal', 'trigonal plana no C da dupla', '', 1], ['C(=O)O', 'HCOOH', 'ácido fórmico', 'trigonal plana', '', 1, 'É o ácido da picada da formiga.'], ['CC(=O)C', 'CH3COCH3', 'propanona', 'trigonal plana no C da dupla', '', 1, 'É a acetona.'],
    ['CN', 'CH3NH2', 'metilamina', 'piramidal no N', '', 1], ['NC(=O)N', 'CO(NH2)2', 'ureia', 'trigonal plana no C', '', 1, 'Primeira substância da vida feita em laboratório, em 1828.'], ['CC#N', 'CH3CN', 'acetonitrila', 'linear no C da tripla', '', 1], ['CS', 'CH3SH', 'metanotiol', 'angular no S', '', 1, 'É o cheiro posto no gás de cozinha para denunciar vazamento.'],
    ['N>B(F)(F)F', 'NH3BF3', 'amônia\u2013trifluoreto de boro', 'tetraédrica no N e no B', '', 1, 'O par livre do nitrogênio completa o octeto do boro.']
  ].map(([s, f, nome, forma, ang, polar, fato]) => { const m = Q.ler(s); return { s, m, f, nome, forma, ang, polar: polar === null ? null : !!polar, fato: fato || '', sig: Q.assinatura(m) }; });
  const porAssinatura = new Map(CATALOGO.map(x => [x.sig, x]));
  const reconhecer = m => porAssinatura.get(Q.assinatura(m)) || null;

  const PAINEIS_COVALENTES = ['Um par dividido', 'Dois e três pares', 'Carbono com carbono', 'Exceções ao octeto'];
  const cov = (f, pede, atomos, dica1, dica2, extra) => {
    const x = CATALOGO.find(k => k.f === f); return Object.assign({ id: f, pede, atomos: atomos.split(' '), dicas: [dica1, dica2], alvo: x, formula: x.f, nome: x.nome, fato: x.fato }, extra);
  };
  const COVALENTES = [
    cov('H2', 'nome', 'H', 'Cada hidrogênio tem um elétron sozinho. Aproxime os dois.', 'Use 2 H com uma ligação simples.', { aviso: 'Ponha dois átomos na mesa e aproxime um do outro.' }),
    cov('HCl', 'nome', 'H Cl', 'O cloro tem sete elétrons: falta um.', 'Ligue 1 H a 1 Cl.'),
    cov('HF', 'nome', 'H F O', 'Fluoreto vem do flúor, que precisa de um elétron.', 'Ligue 1 H a 1 F.'),
    cov('H2O', 'nome', 'H O N', 'O oxigênio tem dois elétrons sozinhos.', 'Ligue 2 H ao mesmo O.'),
    cov('H2S', 'nome', 'H S O', 'O enxofre está logo abaixo do oxigênio e se liga do mesmo jeito.', 'Ligue 2 H ao mesmo S.'),
    cov('NH3', 'nome', 'H N C', 'O nitrogênio tem três elétrons sozinhos e um par livre.', 'Ligue 3 H ao mesmo N.'),

    cov('CH4', 'nome', 'H C O', 'O carbono tem quatro elétrons sozinhos.', 'Ligue 4 H ao mesmo C.'),
    cov('O2', 'nome', 'O H', 'Depois de ligar, ainda sobra um elétron em cada um. Toque na ligação.', 'Faça uma ligação dupla entre 2 O.', { aviso: 'Novidade: toque na ligação para dividir mais um par.' }),
    cov('CO2', 'nome', 'C O H', 'O carbono fica no meio.', 'Faça duas ligações duplas: O=C=O.'),
    cov('N2', 'nome', 'N H', 'Cada nitrogênio tem três elétrons sozinhos. Divida todos.', 'Faça uma ligação tripla entre 2 N.'),
    cov('HCN', 'formula', 'H C N O', 'O carbono fica no meio e usa os quatro elétrons.', 'H ligado ao C, e uma tripla entre C e N.'),
    cov('CH2O', 'formula', 'H C O', 'Os dois hidrogênios ficam no carbono.', 'Uma dupla entre C e O e dois H no C.'),

    cov('C2H6', 'nome', 'C H', '\u201cEt\u201d são dois carbonos. \u201cAno\u201d é só ligação simples.', 'Ligue C com C e complete cada um com 3 H.'),
    cov('C2H4', 'nome', 'C H', '\u201cEno\u201d é ligação dupla entre carbonos.', 'Dupla entre os C e 2 H em cada um.'),
    cov('C2H2', 'nome', 'C H', '\u201cIno\u201d é ligação tripla entre carbonos.', 'Tripla entre os C e 1 H em cada um.'),
    cov('CH3OH', 'nome', 'C H O', '\u201cOl\u201d é o grupo OH preso no carbono.', 'Um C com 3 H e um O. No O, mais 1 H.'),
    cov('C2H5OH', 'nome', 'C H O', 'Dois carbonos em linha e um OH na ponta.', 'C\u2013C\u2013O em linha. Complete os C com H e ponha 1 H no O.'),
    cov('CH3COOH', 'nome', 'C H O', 'Um dos carbonos segura os dois oxigênios: um com dupla, outro com OH.', 'CH<sub>3</sub> ligado a um C que tem =O e \u2013OH.'),

    cov('BF3', 'formula', 'B F', 'O boro só tem três elétrons para dividir.', 'Ligue 3 F ao mesmo B.'),
    cov('PCl5', 'formula', 'P Cl', 'O fósforo pode abrir o par livre e fazer cinco ligações.', 'Ligue 5 Cl ao mesmo P.'),
    cov('SF6', 'formula', 'S F', 'O enxofre pode abrir os dois pares livres e fazer seis ligações.', 'Ligue 6 F ao mesmo S.'),
    cov('H2SO4', 'nome', 'S O H', 'Os hidrogênios ficam nos oxigênios, não no enxofre.', 'No S: duas duplas com O e dois grupos OH.'),
    cov('CO', 'formula', 'C O', 'Faça a dupla e toque de novo na ligação: o oxigênio pode doar um par inteiro.', 'Três passos: simples, dupla e o par dativo.', { dativa: true, aviso: 'Aqui um átomo pode doar o par inteiro.' }),
    cov('O3', 'formula', 'O', 'Faça O=O primeiro. O oxigênio do meio doa um par inteiro ao terceiro.', 'Dupla entre dois O; aproxime o terceiro de um deles.', { dativa: true })
  ].map((n, i) => Object.assign(n, { i, painel: Math.floor(i / 6) }));

  raiz.Niveis = {
    ionico: IONICOS, covalente: COVALENTES, paineis: { ionico: PAINEIS_IONICOS, covalente: PAINEIS_COVALENTES }, dicasIonicas, reconhecer, CATALOGO, maiuscula,
    livreIonico: { cat: Object.values(Q.IONS).filter(i => i.sinal > 0).map(i => i.id), an: Object.values(Q.IONS).filter(i => i.sinal < 0).map(i => i.id) },
    livreCovalente: ['H', 'C', 'N', 'O', 'F', 'Cl', 'S', 'P', 'Br', 'I', 'B', 'Si']
  };
})(typeof window !== 'undefined' ? window : globalThis);
