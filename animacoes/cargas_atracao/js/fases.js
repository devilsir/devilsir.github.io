/* Os 30 desafios. Todos foram resolvidos por computador com a mesma física do jogo.
   q: [x, y, carga, vx?, vy?]   alvo: [x, y, raio]   centelha: [x, y]
   pecas: cargas (µC) que o jogador coloca; 'metal' é uma esfera neutra
   area: [x, y, largura, altura] onde ele pode mexer
   vidro: [x, y, largura, altura, movimento?]   corpos: [tipo, x, y, dados]  (solto: o jogador pode mover)
   pare: segundos que q precisa ficar dentro do alvo   par: peças que valem a terceira estrela */
(function (raiz) {
  'use strict';
  const caps = [
    ['Atração e repulsão', 'Iguais se afastam, opostas se aproximam.'],
    ['Distância', 'Metade da distância, quatro vezes a força.'],
    ['Soma de forças', 'Cada carga empurra. O que conta é a soma.'],
    ['Corpos neutros', 'Sem carga nenhuma, e mesmo assim atraem.'],
    ['Eletrização', 'Atrito, contato e indução.'],
    ['Tudo junto', 'O que você aprendeu, sem ajuda.']
  ];
  const F = [
    // 1. Atração e repulsão
    { t: 'Empurrão', d: 'Ponha a carga positiva atrás de q. Ela empurra.', q: [24, 30, 1], alvo: [80, 24, 5], centelha: [75, 7], pecas: [1.5], area: [3, 3, 17, 54], dica: 'Imagine uma reta do alvo até q. A carga vai na continuação dela, do outro lado de q.' },
    { t: 'Puxão', d: 'Agora só há uma carga negativa. Ela puxa q.', q: [18, 44, 1], alvo: [60, 20, 4.5], centelha: [31, 37], pecas: [-1.5], area: [70, 3, 27, 54], dica: 'q vai direto para a carga negativa. Ponha a carga na reta que sai de q e passa pelo alvo.' },
    { t: 'Contorno', d: 'O vidro barra q, mas não barra a força.', q: [14, 30, 1], alvo: [86, 30, 4.5], centelha: [33, 5], pecas: [1.5, -1.5], area: [3, 3, 94, 54], vidro: [[44, 15, 6, 30]], dica: 'Empurre q na diagonal para dar a volta no vidro. A negativa, perto do alvo, traz de volta.' },
    { t: 'Sinal trocado', d: 'Desta vez q é negativa.', q: [16, 46, -1], alvo: [78, 14, 4.5], centelha: [48, 16], pecas: [1.5], area: [58, 3, 39, 54], vidro: [[46, 32, 5, 28]], dica: 'Negativa é atraída por positiva. Há um caminho livre ao lado do vidro.' },
    { t: 'Portão', d: 'Passe pelo vão entre os vidros.', q: [18, 14, 1], alvo: [82, 46, 5], centelha: [40, 32], pecas: [1.5, 1.5], area: [3, 3, 34, 54], vidro: [[47, 0, 6, 23], [47, 37, 6, 23]], dica: 'q, o meio do vão e o alvo estão na mesma reta. Uma só carga resolve.' },
    // 2. Distância
    { t: 'Perto ganha de longe', d: 'A carga fixa é quatro vezes maior que a sua. Mas está longe.', q: [38, 30, 1], alvo: [16, 24, 4.5], centelha: [31, 17], pecas: [-1], area: [3, 3, 32, 54], corpos: [['carga', 94, 30, { q: -4 }]], dica: 'A força cai com o quadrado da distância. Chegue perto de q o bastante para vencer a carga de 4 µC.' },
    { t: 'Trilho', d: 'A sua carga só pode ficar dentro da faixa.', q: [22, 26, 1], alvo: [66, 27, 4.5], centelha: [35, 26], pecas: [-1.5], area: [30, 44, 67, 13], corpos: [['carga', 60, 8, { q: -1.5 }]], dica: 'A fixa puxa para um lado, a sua para o outro. Escolha a distância que faz as duas se compensarem.' },
    { t: 'De passagem', d: 'q já vem andando. Desvie q até o alvo.', q: [6, 34, 1, 52, 0], alvo: [84, 10, 5], centelha: [58, 20], pecas: [1.5], area: [30, 30, 40, 27], dica: 'Quanto mais perto q passar da sua carga, maior o desvio.' },
    { t: 'Meia-volta', d: 'Faça q contornar uma carga e voltar.', q: [94, 12, 1, -58, 0], alvo: [84, 46, 5.5], centelha: [64, 50], pecas: [-3], area: [3, 3, 66, 54], dica: 'q passa ao lado da carga negativa e é puxada em curva. Perto demais, ela gruda.' },
    { t: 'Fraca e forte', d: 'Uma carga fraca e uma forte. Cada uma no seu lugar.', q: [14, 46, 1], alvo: [86, 14, 5], centelha: [34, 44], pecas: [.5, -3], area: [3, 3, 94, 54], vidro: [[36, 36, 6, 24], [62, 0, 6, 22]], dica: 'A forte age de longe. A fraca só importa se estiver perto de q.' },
    // 3. Soma de forças
    { t: 'Diagonal', d: 'A fixa empurra para um lado. Falta o outro empurrão.', q: [20, 38, 1], alvo: [72, 12, 5], centelha: [47, 32], pecas: [1.5], area: [10, 45, 60, 12], corpos: [['carga', 8, 38, { q: 1.5 }]], dica: 'Uma força para a frente mais uma força de lado dá uma força na diagonal.' },
    { t: 'Equilíbrio', d: 'Segure q dentro do círculo por alguns segundos.', q: [50, 30, 1], alvo: [50, 30, 5], pecas: [2], pare: 2.5, area: [55, 3, 42, 54], corpos: [['carga', 14, 30, { q: 2 }]], dica: 'Cargas iguais, distâncias iguais, lados opostos.' },
    { t: 'Um quarto da carga', d: 'Equilibre 4 µC usando só 1 µC.', q: [50, 30, 1], alvo: [50, 30, 5], pecas: [1], pare: 2.5, area: [57, 3, 40, 54], corpos: [['carga', 5, 30, { q: 4 }]], dica: 'Com um quarto da carga, a força é igual na metade da distância.' },
    { t: 'Vai e vem', d: 'Um vidro de cada lado. O caminho faz duas curvas.', q: [12, 14, 1], alvo: [88, 16, 5.5], centelha: [65, 14], pecas: [1.5, -1.5, -1.5], area: [3, 3, 94, 54], vidro: [[32, 0, 6, 24], [62, 32, 6, 28]], dica: 'Uma carga para cada trecho. Pense em onde q deve estar quando cada uma passa a mandar.' },
    { t: 'Três forças', d: 'Duas cargas empurram na diagonal. Segure q com uma só.', q: [46, 30, 1], alvo: [46, 30, 5], pecas: [2], pare: 2.5, area: [52, 3, 45, 54], corpos: [['carga', 16, 8, { q: 2 }], ['carga', 16, 52, { q: 2 }]], dica: 'As partes de lado já se cancelam. Sobra um empurrão para a frente.' },
    // 4. Corpos neutros
    { t: 'Ímã de nada', d: 'A esfera de metal é neutra. Use-a para desviar q.', q: [6, 30, 1, 30, 0], alvo: [74, 42, 5], centelha: [89, 35], pecas: ['metal'], area: [24, 10, 40, 44], dica: 'q separa as cargas do metal, e o lado mais perto fica com o sinal contrário. Por isso atrai. O efeito só é forte bem de perto.' },
    { t: 'Metal no caminho', d: 'O metal parado tira q do caminho. Compense.', q: [14, 30, 1], alvo: [88, 30, 5], centelha: [59, 54], pecas: [1.5], area: [30, 3, 50, 20], corpos: [['carga', 5, 30, { q: 1.5 }], ['metal', 46, 38, {}]], dica: 'Ponha a sua carga do lado de lá, empurrando q na direção do metal só o bastante.' },
    { t: 'Entre dois isolantes', d: 'Isolantes neutros também atraem, um pouco menos.', q: [12, 44, 1], alvo: [88, 16, 5], centelha: [32, 11], pecas: [-1.5, 1], area: [3, 3, 94, 54], corpos: [['isolante', 40, 42, { mat: 'vidro' }], ['isolante', 56, 20, { mat: 'ambar' }]], vidro: [[46, 44, 5, 16]], dica: 'Mire o meio dos dois. Passar perto de um deles entorta o caminho.' },
    { t: 'Aterrado', d: 'O fio terra deixa o metal buscar carga na Terra. Ele puxa mais.', q: [14, 14, 1], alvo: [84, 42, 5], centelha: [64, 16], pecas: [1.5], area: [3, 3, 40, 54], corpos: [['metal', 52, 22, { terra: true }]], dica: 'Conte com o puxão do metal. Mire um pouco para o outro lado.' },
    { t: 'Curva no metal', d: 'q passa pelo vão só se fizer a curva.', q: [8, 16, 1, 34, 0], alvo: [70, 50, 5.5], centelha: [43, 31], pecas: ['metal', 1], area: [3, 3, 94, 54], vidro: [[56, 0, 6, 30]], dica: 'De perto, o metal neutro puxa q. A carga positiva pode empurrar do outro lado.' },
    // 5. Eletrização
    { t: 'Esfregue', d: 'Não há cargas prontas. Esfregue a lã no teflon.', q: [22, 44, 1], alvo: [82, 40, 5], centelha: [45, 55], pecas: [], area: [3, 3, 46, 54], corpos: [['isolante', 20, 14, { mat: 'la', solto: 1 }], ['isolante', 36, 14, { mat: 'teflon', solto: 1 }]], dica: 'A lã perde elétrons e fica positiva. Ponha a lã atrás de q e leve o teflon para longe.' },
    { t: 'Escolha o par', d: 'Você precisa de uma carga negativa forte.', q: [14, 40, 1], alvo: [58, 26, 4.5], centelha: [22, 31], pecas: [], area: [54, 3, 43, 54], corpos: [['isolante', 64, 10, { mat: 'pele', solto: 1 }], ['isolante', 76, 10, { mat: 'seda', solto: 1 }], ['isolante', 88, 10, { mat: 'teflon', solto: 1 }]], dica: 'Quanto mais distantes na série, mais carga passa. Pele e teflon são os extremos.' },
    { t: 'Meio a meio', d: 'Uma esfera tem 4 µC, a outra nada. Equilibre q entre as duas.', q: [50, 30, 1], alvo: [50, 30, 5], pecas: [], pare: 2.5, area: [3, 3, 94, 54], corpos: [['metal', 74, 12, { q: 4, solto: 1 }], ['metal', 86, 46, { mat: 'cobre', solto: 1 }]], dica: 'Encoste uma na outra: ficam 2 µC para cada. Depois é só pôr uma de cada lado, à mesma distância.' },
    { t: 'Sem encostar', d: 'Carregue o metal usando a carga fixa e o fio terra.', q: [14, 46, 1], alvo: [60, 40, 4.5], centelha: [32, 50], pecas: [], area: [36, 3, 61, 54], corpos: [['carga', 46, 8, { q: 3 }], ['metal', 82, 14, { solto: 1 }]], dica: 'Leve o metal para perto da carga fixa. Ligue o fio, desligue o fio e só então afaste. Ele fica negativo.' },
    { t: 'Empurra e puxa', d: 'O atrito dá duas cargas de sinais opostos. Use as duas.', q: [16, 14, 1], alvo: [86, 46, 5], centelha: [36, 37], pecas: [], area: [3, 3, 94, 54], corpos: [['isolante', 20, 48, { mat: 'pele', solto: 1 }], ['isolante', 34, 48, { mat: 'isopor', solto: 1 }]], vidro: [[44, 0, 6, 30]], dica: 'A pele fica positiva e empurra. O isopor fica negativo e puxa. O caminho livre é pelo lado aberto do vidro.' },
    // 6. Tudo junto
    { t: 'Rota longa', d: 'Uma carga atrapalha no meio do caminho.', q: [12, 48, 1], alvo: [88, 12, 4.5], centelha: [65, 55], pecas: [1.5, -1.5], area: [3, 3, 94, 54], corpos: [['carga', 50, 30, { q: 1 }]], vidro: [[28, 0, 6, 32]], dica: 'A fixa é positiva: ela desvia q para fora. Dá para aproveitar.' },
    { t: 'Portas que andam', d: 'Os vidros começam a andar quando você lança.', q: [12, 30, 1], alvo: [88, 30, 5], centelha: [26, 27], pecas: [1.5, -1.5], area: [3, 3, 94, 54], vidro: [[38, 18, 5, 24, { eixo: 'y', a: 15, w: 1.5 }], [62, 18, 5, 24, { eixo: 'y', a: 15, w: 1.5, fase: 2.4 }]], dica: 'Perto de q a carga empurra mais, e q cruza mais rápido. A posição da carga também acerta o tempo.' },
    { t: 'Uma só', d: 'Uma carga, um caminho estreito.', q: [12, 30, 1, 20, 0], alvo: [86, 50, 5], centelha: [50, 28], pecas: [2], area: [3, 3, 94, 54], vidro: [[44, 0, 6, 26], [44, 40, 6, 20], [66, 10, 6, 26]], dica: 'q já vem em frente. Falta um empurrão que a faça virar depois do primeiro vidro.' },
    { t: 'Espelho', d: 'q é negativa, e o metal puxa carga de qualquer sinal.', q: [14, 20, -1], alvo: [86, 20, 5.5], centelha: [27, 21], pecas: [1.5, -1], area: [3, 27, 94, 30], corpos: [['metal', 38, 8, {}], ['metal', 62, 8, { mat: 'cobre' }]], vidro: [[48, 0, 4, 14]], dica: 'Os dois metais atraem q, mesmo neutros. Contorne o vidro e volte no fim.' },
    { t: 'Mestre das cargas', d: 'Atrito, metal, vidro e uma carga para colocar.', q: [10, 50, 1], alvo: [90, 10, 4.5], centelha: [45, 55], pecas: [-1.5], area: [3, 3, 94, 54], corpos: [['isolante', 14, 10, { mat: 'vidro', solto: 1 }], ['isolante', 26, 10, { mat: 'teflon', solto: 1 }], ['metal', 50, 36, {}]], vidro: [[34, 0, 5, 26], [70, 26, 5, 34]], dica: 'O vidro esfregado no teflon fica positivo e serve de empurrão. A carga negativa termina o caminho.' }
  ];
  F.forEach((f, i) => { f.n = i + 1; f.cap = Math.floor(i / 5); });

  /* Monta a fase numa mesa. Usado pelo jogo e pelo teste. */
  function montar(mesa, f) {
    mesa.limpar(); mesa.arrasto = .16;
    for (const w of f.vidro || []) mesa.parede(w[0], w[1], w[2], w[3], w[4]);
    for (const [tipo, x, y, d] of f.corpos || []) mesa.por(tipo, { x, y, ...d, preso: true, fixo: !d.solto, dono: d.solto ? 'cena' : '' });
    const q = mesa.por('q', { x: f.q[0], y: f.q[1], q: f.q[2], preso: true, fixo: true });
    q.v0 = [f.q[3] || 0, f.q[4] || 0];
    mesa.calcular().forcas();
    return q;
  }
  function soltar(mesa, q) { for (const c of mesa.corpos) if (c !== q) c.preso = true; q.preso = q.fixo = false; q.vx = q.v0[0]; q.vy = q.v0[1]; }

  raiz.Fases = { caps, lista: F, montar, soltar, LIMITE: 12 };
})(typeof window !== 'undefined' ? window : globalThis);
