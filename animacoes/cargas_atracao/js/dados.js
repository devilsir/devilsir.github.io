/* Materiais, experimentos guiados e perguntas. */
(function (raiz) {
  'use strict';

  /* Série triboelétrica: quem vem antes perde elétrons para quem vem depois. */
  const materiais = {
    pele: { nome: 'Pele de coelho', curto: 'Pele', ordem: 0, polar: .45 },
    vidro: { nome: 'Vidro', curto: 'Vidro', ordem: 1, polar: .6 },
    la: { nome: 'Lã', curto: 'Lã', ordem: 2, polar: .4 },
    seda: { nome: 'Seda', curto: 'Seda', ordem: 3, polar: .45 },
    madeira: { nome: 'Madeira', curto: 'Madeira', ordem: 4, polar: .5 },
    ambar: { nome: 'Âmbar', curto: 'Âmbar', ordem: 5, polar: .45 },
    isopor: { nome: 'Isopor', curto: 'Isopor', ordem: 6, polar: .35 },
    teflon: { nome: 'Teflon', curto: 'Teflon', ordem: 7, polar: .3 }
  };

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* `c` traz os corpos pelo nome dado em `cena`; `s` é a sonda. */
  const experimentos = [
    {
      id: 'sinais', t: 'Atração e repulsão',
      cena: m => ({ a: m.por('carga', { x: 36, y: 30, q: 2 }), b: m.por('carga', { x: 64, y: 30, q: 2 }) }),
      passos: [{ faca: 'Duas cargas positivas se empurram. Toque em uma delas e troque o sinal.', ok: c => c.a && c.b && c.a.q * c.b.q < 0 }],
      depois: 'Sinais opostos se atraem. Repare nas setas: têm sempre o mesmo tamanho. A força que uma faz na outra volta igual.'
    },
    {
      id: 'distancia', t: 'Metade da distância',
      cena: m => ({ a: m.por('carga', { x: 28, y: 30, q: 2, preso: true }), b: m.por('carga', { x: 68, y: 30, q: -2 }) }),
      passos: [{ faca: 'As cargas estão a 40 cm. Arraste a azul até 20 cm da vermelha e compare a força.', ok: c => c.a && c.b && dist(c.a, c.b) <= 21 }],
      depois: 'Eram 0,23 N e agora são perto de 0,90 N. Metade da distância, quatro vezes a força.'
    },
    {
      id: 'intensidade', t: 'O dobro da carga',
      cena: m => ({ a: m.por('carga', { x: 36, y: 30, q: 1 }), b: m.por('carga', { x: 60, y: 30, q: 1 }) }),
      passos: [{ faca: 'Toque em uma das cargas e dobre o valor dela, de 1 para 2 µC.', ok: c => c.a && c.b && Math.abs(c.a.q * c.b.q) >= 1.99 }],
      depois: 'O dobro da carga dá o dobro da força, e as duas setas crescem juntas. Dobre a outra também: a força fica quatro vezes a do começo.'
    },
    {
      id: 'soma', t: 'Soma de forças',
      cena: m => ({ a: m.por('carga', { x: 24, y: 26, q: 2, preso: true }), b: m.por('carga', { x: 52, y: 52, q: 2, preso: true }), c: m.por('carga', { x: 52, y: 26, q: 1 }) }),
      passos: [
        { faca: 'Toque na esfera do canto, entre as outras duas. As setas finas são as forças de cada carga. A grossa é a soma.', ok: (c, s, e) => e.sel && e.sel === c.c },
        { faca: 'Agora troque o sinal de uma das outras e veja a soma virar.', ok: c => c.a && c.b && c.a.q * c.b.q < 0 }
      ],
      depois: 'A força de cada carga não depende das outras. A resultante é a soma das setas, com direção e tudo.'
    },
    {
      id: 'nulo', t: 'Campo zero',
      cena: (m, e) => { e.sonda = { x: 50, y: 50 }; return { a: m.por('carga', { x: 24, y: 28, q: 2, preso: true }), b: m.por('carga', { x: 76, y: 28, q: 2, preso: true }) }; },
      passos: [{ faca: 'A sonda mede o campo elétrico. Arraste-a até um lugar onde ele seja zero.', ok: (c, s, e, m) => s && m.campo(s.x, s.y).m < .035 }],
      depois: 'No meio do caminho os dois empurrões se cancelam. Se uma das cargas fosse maior, esse ponto ficaria mais perto da menor.'
    },
    {
      id: 'neutro', t: 'O neutro também é atraído',
      cena: m => ({ a: m.por('carga', { x: 20, y: 30, q: 3, preso: true }), b: m.por('isolante', { x: 66, y: 30, mat: 'isopor' }) }),
      passos: [
        { faca: 'A bola de isopor é neutra. Leve a carga para perto dela e veja os pares + e − se orientarem.', ok: c => c.a && c.b && dist(c.a, c.b) < 17 },
        { faca: 'Agora aperte Soltar.', ok: c => c.a && c.b && dist(c.a, c.b) < c.a.R + c.b.R + .5 }
      ],
      depois: 'O lado de sinal contrário fica mais perto, então a atração ganha da repulsão. É assim que o pente atritado puxa papel.'
    },
    {
      id: 'atrito', t: 'Eletrização por atrito',
      cena: m => ({ a: m.por('isolante', { x: 34, y: 30, mat: 'la' }), b: m.por('isolante', { x: 62, y: 30, mat: 'teflon', preso: true }) }),
      passos: [{ faca: 'Arraste a lã por cima do teflon, para lá e para cá.', ok: c => c.a && c.b && Math.abs(c.a.q) > .9 }],
      depois: 'Os elétrons passaram da lã para o teflon. Ela ficou positiva, ele negativo, e a soma continua zero.'
    },
    {
      id: 'contato', t: 'Eletrização por contato',
      cena: m => ({ a: m.por('metal', { x: 32, y: 30, q: 4 }), b: m.por('metal', { x: 68, y: 30, mat: 'cobre', preso: true }) }),
      passos: [{ faca: 'A esfera de alumínio tem 4 µC. A de cobre é neutra. Encoste uma na outra.', ok: c => c.a && c.b && Math.abs(c.a.q - c.b.q) < .1 && Math.abs(c.a.q) > .5 }],
      depois: 'Esferas iguais dividem a carga ao meio: 2 µC para cada uma. Depois do contato elas se repelem.'
    },
    {
      id: 'inducao', t: 'Eletrização por indução',
      cena: m => ({ a: m.por('carga', { x: 18, y: 30, q: 3, preso: true }), b: m.por('metal', { x: 66, y: 30, preso: true }) }),
      passos: [
        { faca: 'Leve a carga positiva para perto do metal, sem encostar.', ok: c => c.a && c.b && dist(c.a, c.b) < 13 },
        { faca: 'Toque no metal e ligue o fio terra. Elétrons sobem pelo fio.', ok: c => c.b && c.b.terra },
        { faca: 'Desligue o fio, sem mexer na carga.', ok: c => c.b && !c.b.terra && c.b.q < -.3 },
        { faca: 'Agora afaste a carga.', ok: c => c.a && c.b && dist(c.a, c.b) > 26 }
      ],
      depois: 'O metal ficou negativo sem ninguém encostar nele. Na indução, o sinal final é sempre o contrário do sinal de quem induziu.'
    },
    {
      id: 'gaiola', t: 'Gaiola de Faraday',
      cena: (m, e) => { e.sonda = { x: 30, y: 48 }; return { a: m.por('carga', { x: 16, y: 26, q: 3, preso: true }), b: m.por('carga', { x: 86, y: 34, q: -3, preso: true }), g: m.por('gaiola', { x: 54, y: 28 }) }; },
      passos: [{ faca: 'O campo é forte entre as duas cargas. Leve a sonda para dentro da gaiola.', ok: (c, s, e, m) => s && m.naGaiola(s.x, s.y) }],
      depois: 'Dentro, o campo é zero: os elétrons da grade se arrumam até cancelar o que vem de fora. É por isso que um carro protege do raio.'
    }
  ];

  /* A primeira resposta é a certa; a ordem é embaralhada na hora.
     n: 0 fácil, 1 média, 2 difícil.  cena: corpos na mesa.  solta: anima depois da resposta. */
  const C = (x, y, q) => ['carga', x, y, { q }];
  const perguntas = [
    { n: 0, p: 'Duas cargas positivas são soltas perto uma da outra. O que acontece?', r: ['Elas se afastam', 'Elas se aproximam', 'Ficam paradas', 'Uma fica negativa'], e: 'Cargas de mesmo sinal se repelem.', cena: [C(42, 30, 1.5), C(58, 30, 1.5)], solta: 1 },
    { n: 0, p: 'Uma carga positiva e uma negativa são soltas perto uma da outra. O que acontece?', r: ['Elas se aproximam', 'Elas se afastam', 'Ficam paradas', 'As duas somem'], e: 'Cargas de sinais opostos se atraem.', cena: [C(32, 30, 1.5), C(68, 30, -1.5)], solta: 1 },
    { n: 0, p: 'E duas cargas negativas?', r: ['Elas se repelem', 'Elas se atraem', 'Não interagem', 'Depende do tamanho'], e: 'O que conta é serem iguais. Negativa com negativa também se repele.', cena: [C(42, 30, -1.5), C(58, 30, -1.5)], solta: 1 },
    { n: 0, p: 'Um corpo neutro tem…', r: ['cargas positivas e negativas em quantidades iguais', 'nenhuma carga', 'só nêutrons', 'só elétrons'], e: 'Neutro quer dizer equilibrado. As cargas continuam lá.', cena: [['isolante', 50, 30, { mat: 'madeira' }]] },
    { n: 0, p: 'Na eletrização por atrito, o que passa de um material para o outro?', r: ['Elétrons', 'Prótons', 'Nêutrons', 'Átomos inteiros'], e: 'Os prótons estão presos no núcleo. Quem muda de lugar são os elétrons.', cena: [['isolante', 40, 30, { mat: 'la' }], ['isolante', 60, 30, { mat: 'teflon' }]] },
    { n: 0, p: 'Um corpo que perdeu elétrons fica…', r: ['positivo', 'negativo', 'neutro', 'mais pesado'], e: 'Sem alguns elétrons, sobram prótons. A carga total fica positiva.', cena: [['isolante', 50, 30, { mat: 'la', q: 1.5 }]] },
    { n: 0, p: 'Em qual destes materiais os elétrons andam com facilidade?', r: ['Cobre', 'Vidro', 'Isopor', 'Madeira seca'], e: 'Metais são condutores: parte dos elétrons é livre para andar.', cena: [['metal', 50, 30, { mat: 'cobre' }]] },
    { n: 0, p: 'As linhas do campo elétrico…', r: ['saem das cargas positivas e chegam às negativas', 'saem das negativas e chegam às positivas', 'só ligam cargas iguais', 'são círculos em volta das cargas'], e: 'É uma convenção: a linha mostra para onde iria uma carga positiva.', cena: [C(32, 30, 2), C(68, 30, -2)], linhas: 1 },
    { n: 0, p: 'Quando duas cargas chegam mais perto, a força entre elas…', r: ['aumenta', 'diminui', 'não muda', 'troca de sentido'], e: 'Quanto menor a distância, maior a força.', cena: [C(42, 30, 2), C(58, 30, -2)] },
    { n: 0, p: 'A carga elétrica é medida em…', r: ['coulomb', 'newton', 'volt', 'ampère'], e: 'Coulomb (C) para carga. Newton é força, volt é potencial e ampère é corrente.' },
    { n: 0, p: 'O vidro foi esfregado na seda e ficou positivo. A seda…', r: ['ganhou elétrons', 'perdeu elétrons', 'ganhou prótons', 'continua neutra'], e: 'Os elétrons que saíram do vidro foram para a seda.', cena: [['isolante', 40, 30, { mat: 'vidro', q: 1 }], ['isolante', 62, 30, { mat: 'seda' }]] },
    { n: 0, p: 'Para que serve ligar um corpo carregado à Terra?', r: ['Para os elétrons entrarem ou saírem até ele descarregar', 'Para ele ganhar prótons', 'Para aumentar a carga dele', 'Para ele virar isolante'], e: 'A Terra é tão grande que recebe ou fornece elétrons sem mudar.', cena: [['metal', 50, 26, { terra: true }]] },

    { n: 1, p: 'A distância entre duas cargas dobra. A força fica…', r: ['um quarto do que era', 'metade do que era', 'o dobro', 'igual'], e: 'A força cai com o quadrado da distância: 2² = 4.', cena: [C(30, 30, 2), C(70, 30, -2)] },
    { n: 1, p: 'Uma das cargas dobra e a distância não muda. A força…', r: ['dobra', 'quadruplica', 'cai pela metade', 'não muda'], e: 'A força é proporcional ao produto das cargas. Dobrou um fator, dobrou o produto.', cena: [C(38, 30, 1), C(62, 30, 2)] },
    { n: 1, p: 'As duas cargas dobram e a distância não muda. A força fica…', r: ['quatro vezes maior', 'duas vezes maior', 'oito vezes maior', 'igual'], e: 'Dobro vezes dobro: quatro vezes.', cena: [C(38, 30, 2), C(62, 30, 2)] },
    { n: 1, p: 'Uma esfera de metal com 4 µC encosta em outra igual, neutra. Depois, cada uma tem…', r: ['2 µC', '4 µC', '1 µC', 'nenhuma carga'], e: 'Esferas iguais dividem a carga total ao meio.', cena: [['metal', 40, 30, { q: 4 }], ['metal', 62, 30, { mat: 'cobre' }]] },
    { n: 1, p: 'Por que um canudo atritado atrai um pedacinho de papel neutro?', r: ['Ele separa as cargas do papel, e o lado oposto fica mais perto', 'O papel ganha carga do ar', 'O canudo vira um ímã', 'A gravidade aumenta perto do canudo'], e: 'Isso é polarização. A parte atraída está mais perto do que a repelida, então a atração ganha.', cena: [C(36, 30, -3), ['isolante', 52, 30, { mat: 'isopor' }]], solta: 2 },
    { n: 1, p: 'Uma carga positiva chega perto de um metal neutro, sem encostar. O lado do metal mais próximo dela fica…', r: ['negativo', 'positivo', 'neutro', 'sem elétrons'], e: 'Os elétrons livres do metal são atraídos para o lado da carga positiva.', cena: [C(36, 30, 3), ['metal', 52, 30, {}]] },
    { n: 1, p: 'Na indução com fio terra, a carga final do metal é…', r: ['de sinal contrário ao do corpo que induziu', 'do mesmo sinal do corpo que induziu', 'sempre positiva', 'zero'], e: 'Se quem induz é positivo, elétrons sobem pelo fio e ficam no metal: ele termina negativo.', cena: [C(38, 32, 3), ['metal', 52, 30, { terra: true }]] },
    { n: 1, p: 'Duas forças iguais e perpendiculares agem sobre q. A resultante aponta…', r: ['para a diagonal entre as duas', 'na direção da primeira', 'na direção da segunda', 'para lugar nenhum: é zero'], e: 'Somando duas setas iguais em ângulo reto, a soma cai bem no meio delas.', cena: [C(26, 24, 1.5), C(50, 48, 1.5), ['q', 50, 24, { q: 1 }]], sel: 2 },
    { n: 1, p: 'Bem no meio de duas cargas positivas iguais, o campo elétrico é…', r: ['zero', 'o dobro do campo de uma', 'metade do campo de uma', 'infinito'], e: 'Os dois campos têm o mesmo tamanho e sentidos opostos.', cena: [C(26, 30, 2), C(74, 30, 2)], sonda: [50, 30] },
    { n: 1, p: 'O campo elétrico em um ponto mostra…', r: ['a força sobre uma carga positiva colocada ali', 'a massa da carga colocada ali', 'a velocidade da carga', 'a temperatura do lugar'], e: 'Campo é força por unidade de carga, na direção em que uma carga positiva seria empurrada.', cena: [C(40, 30, 2)], sonda: [60, 24] },
    { n: 1, p: 'Uma esfera de metal está carregada e isolada. Onde fica a carga em excesso?', r: ['Na superfície', 'No centro', 'Espalhada por todo o volume', 'Só na parte de baixo'], e: 'Cargas iguais se repelem e, no metal, podem se mover: vão o mais longe possível umas das outras.', cena: [['metal', 50, 30, { q: 3 }]] },
    { n: 1, p: 'Durante uma tempestade, por que é seguro ficar dentro do carro?', r: ['A carga fica na lataria e o campo dentro é quase zero', 'Os pneus de borracha isolam o carro', 'O vidro absorve o raio', 'O motor ligado afasta as cargas'], e: 'A lataria funciona como uma gaiola de Faraday. Uma borracha fina não segura um raio que atravessou quilômetros de ar.', cena: [C(16, 26, 3), ['gaiola', 56, 30, {}]] },

    { n: 2, p: 'Duas esferas iguais, com 8 µC e −2 µC, se tocam e se separam. Cada uma fica com…', r: ['3 µC', '5 µC', '6 µC', '10 µC'], e: 'A soma é 6 µC. Metade para cada uma.' },
    { n: 2, p: 'A força entre duas cargas é 36 N. A distância triplica. A nova força é…', r: ['4 N', '12 N', '9 N', '108 N'], e: 'Três vezes mais longe: 36 dividido por 3², que é 9.' },
    { n: 2, p: 'Entre uma carga de 4 µC e uma de 1 µC, ambas positivas, há um ponto de campo zero. Ele fica…', r: ['mais perto da de 1 µC', 'mais perto da de 4 µC', 'bem no meio', 'em cima da de 4 µC'], e: 'A maior ganha de longe, então o empate acontece perto da menor: a um terço do caminho, neste caso.', cena: [C(20, 30, 4), C(80, 30, 1)], sonda: [60, 30] },
    { n: 2, p: 'Duas cargas de 1 µC estão a 10 cm uma da outra. Com k = 9 × 10⁹, a força é…', r: ['0,9 N', '9 N', '0,09 N', '90 N'], e: '9 × 10⁹ × 10⁻⁶ × 10⁻⁶ ÷ 0,1² = 0,9 N.', cena: [C(45, 30, 1), C(55, 30, 1)] },
    { n: 2, p: 'Uma carga positiva é solta, parada. Ela anda para onde o potencial é…', r: ['menor', 'maior', 'igual', 'sempre zero'], e: 'O campo aponta para onde o potencial cai mais rápido, e a força na carga positiva segue o campo.', cena: [C(30, 30, 3), ['q', 42, 30, { q: 1 }]], solta: 2, potencial: 1 },
    { n: 2, p: 'Uma carga anda sobre uma linha equipotencial. O trabalho da força elétrica é…', r: ['zero', 'máximo', 'positivo', 'negativo'], e: 'Sem diferença de potencial, não há trabalho.', cena: [C(50, 30, 3)], potencial: 1 },
    { n: 2, p: 'Linhas de campo e linhas equipotenciais se cruzam…', r: ['sempre em ângulo reto', 'sempre a 45°', 'em qualquer ângulo', 'nunca'], e: 'O campo aponta para onde o potencial muda mais depressa, e isso é perpendicular à linha em que ele não muda.', cena: [C(34, 30, 2), C(66, 30, -2)], potencial: 1, linhas: 1 },
    { n: 2, p: 'Uma terceira carga chega perto de outras duas. A força entre as duas primeiras…', r: ['não muda', 'aumenta', 'diminui', 'some'], e: 'Cada par tem a sua força. A terceira só acrescenta novas forças à soma.', cena: [C(34, 38, 2), C(62, 38, -2), C(50, 14, 2)], sel: 0 },
    { n: 2, p: 'Uma carga positiva atrai um metal neutro. E uma carga negativa?', r: ['Também atrai', 'Repele', 'Não faz nada', 'Atrai só se encostar'], e: 'A separação de cargas se inverte junto com o sinal. O lado mais próximo é sempre o contrário.', cena: [C(38, 30, -3), ['metal', 54, 30, {}]] },
    { n: 2, p: 'Um bastão positivo atrai uma bolinha. Com certeza a bolinha é…', r: ['negativa ou neutra', 'negativa', 'neutra', 'positiva'], e: 'Atração não prova que há carga: corpos neutros também são atraídos. Só a repulsão prova.', cena: [C(34, 30, 3), ['isolante', 54, 30, { mat: 'isopor' }]] },
    { n: 2, p: 'Uma carga está no centro de uma gaiola de metal, e há outras cargas do lado de fora. A força que as de fora fazem nela é…', r: ['zero', 'a mesma de antes', 'o dobro', 'metade'], e: 'A gaiola cancela, lá dentro, o campo de tudo o que está fora.', cena: [['gaiola', 54, 30, {}], C(16, 30, 3), ['carga', 54, 30, { q: 1 }]] },
    { n: 2, p: 'O lado do metal voltado para uma carga ficou negativo. Quanto vale a carga total do metal, que era neutro e está isolado?', r: ['Zero', 'Negativa', 'Positiva', 'Depende do metal'], e: 'Nada entrou nem saiu. O outro lado ficou positivo na mesma medida.', cena: [C(36, 30, 3), ['metal', 50, 30, {}]] }
  ];

  raiz.Dados = { materiais, experimentos, perguntas };
})(typeof window !== 'undefined' ? window : globalThis);
