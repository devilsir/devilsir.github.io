/*
 * Bolinhas de ajuda. No texto, [[id|termo]] vira o termo seguido de um "?" que abre a explicação.
 * No HTML, basta <button class="q" data-q="id">. Toda explicação cabe em poucas frases.
 */
(function (raiz) {
  'use strict';
  const TERMOS = {
    espectro: ['Espectro', 'É a luz aberta em suas faixas, do violeta ao vermelho, como num arco-íris. Mostra quanto de cada faixa existe naquela luz.'],
    nm: ['Nanômetro (nm)', 'A luz se comporta como onda, e a distância entre duas cristas é o comprimento de onda. Ele é minúsculo: 1 nm é um milionésimo de milímetro. Perto de 450 nm vemos azul; perto de 550, verde; perto de 650, vermelho.'],
    faixa: ['Faixa', 'Um trecho do espectro. Aqui usamos três para facilitar a leitura: azul (400 a 500 nm), verde (500 a 600) e vermelho (600 a 700). Na realidade, uma cor passa à outra sem fronteira.'],
    prisma: ['Prisma', 'Um bloco de vidro com faces inclinadas entre si. Como a luz entra por uma face e sai por outra em ângulo diferente, o desvio não se desfaz na saída.'],
    desvio60: ['Por que 60°?', 'É uma combinação do formato do prisma, um triângulo de lados iguais, com este vidro, o N‑SF10. Em outro vidro, o desvio seria outro: num vidro comum, perto de 39°.'],
    espelho: ['Espelho', 'Devolve a luz com o mesmo ângulo em que ela chega. Se você gira o espelho 1 grau, o feixe gira 2. Por isso um ajuste pequeno leva a luz longe.'],
    monocromador: ['Monocromador', 'Aparelho que separa a luz em cores e deixa passar só uma faixa estreita por uma fenda. Laboratórios usam isso para descobrir como um material responde a cada cor.'],
    reflexos: ['Reflexos fracos', 'Toda vez que a luz encontra uma face de vidro, uma parte passa e outra volta, como quando você se vê numa vitrine. Aqui, a primeira face devolve mais ou menos um oitavo da luz; as seguintes, menos.'],
    polarizacao: ['Polarização', 'A onda de luz vibra de lado, em todas as direções. Numa face inclinada, o vidro devolve bem mais um tipo de vibração do que o outro. O que passa já saiu peneirado, e as faces seguintes devolvem cada vez menos. Óculos polarizados usam isso para tirar o reflexo da água.'],
    total: ['Reflexão total', 'Quando a luz tenta sair do vidro muito inclinada, ela não consegue: volta inteira para dentro. É assim que uma fibra óptica conduz a luz.'],
    equilibrio: ['Em equilíbrio', 'Com todas as faixas em quantidades parecidas, vemos branco. Se uma delas falta, o que sobra ganha cor: sem o azul, por exemplo, a luz fica amarelada.'],
    refracao: ['Refração', 'É a mudança de direção da luz ao passar de um material para outro, como do ar para o vidro. Por causa dela, um canudo parece quebrado dentro do copo.'],
    indice: ['Índice de refração (n)', 'Diz quantas vezes a luz é mais lenta no material do que no vácuo. No ar, vale quase 1; na água, 1,33; neste vidro, cerca de 1,73.'],
    frente: ['Frente de onda', 'Uma linha que liga os pontos da onda que estão no mesmo estágio, como a crista de uma onda no mar. A luz anda sempre na perpendicular a ela.'],
    normal: ['Reta normal', 'A linha tracejada, perpendicular à face do vidro. Os ângulos θ1 e θ2 são medidos a partir dela, e não da superfície.'],
    snell: ['Lei de Snell', 'A conta que prevê o desvio: o índice vezes o seno do ângulo dá o mesmo valor dos dois lados da face. Se o índice aumenta, o ângulo diminui.'],
    dispersao: ['Dispersão', 'O índice do vidro muda um pouco com a cor: é maior para o violeta do que para o vermelho. Por isso cada cor dobra um pouco diferente, e o leque se abre. O ângulo entre elas é pequeno, de poucos graus: para vê-las separadas, é preciso distância.'],
    difracao: ['Difração', 'É outro fenômeno, de nome parecido. A luz se espalha ao passar por uma fenda muito estreita ou por riscos finíssimos, e também separa cores: é o que se vê no verso de um CD. Aqui não há fendas. As cores se separam porque o vidro desvia cada uma de um jeito.'],
    flint: ['Flint e crown', 'Duas famílias de vidro óptico. O flint é mais denso, desvia mais e abre mais as cores. O crown é parecido com o vidro comum.'],
    transmitancia: ['Transmitância (T)', 'A fração da luz que atravessa. Se chegam 100 partes e saem 10, a transmitância é 0,10, ou 10%.'],
    absorbancia: ['Absorbância (A)', 'Outro jeito de dizer quanto foi barrado. Absorbância 0: passa tudo. 1: passa um décimo. 2: passa um centésimo. 3: um milésimo. É prática porque cresce em proporção ao corante.'],
    log: ['Por que o logaritmo?', 'O logaritmo conta quantas vezes dividimos por dez. Passou 1/10? Uma vez, então A = 1. Passou 1/100? Duas vezes, então A = 2.'],
    beer: ['Lei de Beer‑Lambert', 'A absorbância é proporcional à concentração do corante e ao caminho que a luz faz no líquido. Com o dobro de corante, o dobro de absorbância.'],
    concentracao: ['Concentração', 'Quanto corante há dissolvido no líquido. Aqui a escala é relativa: 1 é a quantidade que deixa passar um décimo da luz no pico do corante.'],
    corante: ['Corante', 'Uma substância que absorve só parte do espectro. O magenta retira o verde, o amarelo retira o azul e o ciano retira o vermelho. A cor que vemos é o que sobrou.'],
    rgb: ['RGB', 'Sigla em inglês de vermelho, verde e azul. São as três luzes que uma tela mistura. Cada uma recebe um número de 0, apagada, a 255, no máximo.'],
    subpixel: ['Subpixel', 'Cada ponto da tela é formado por três luzinhas lado a lado. De perto, elas são separadas; a uma certa distância, o olho não distingue e soma as três.'],
    aditiva: ['Somar luzes', 'Cada lâmpada acrescenta luz, então a mistura fica mais clara. Com tintas é o contrário: cada uma retira luz, e a mistura escurece.'],
    srgb: ['O número não é a luz', 'O olho percebe melhor diferenças no escuro. Por isso, o padrão sRGB reserva mais números para os tons escuros: 128 parece metade do caminho, mas acende cerca de 22% da luz.'],
    alfa: ['Alfa (α)', 'Um número de 0 a 1 que diz quanto a camada de cima cobre. Em 0, ela some; em 1, esconde tudo. Programas de imagem e páginas da web usam alfa para sobrepor figuras.'],
    doppler: ['Efeito Doppler', 'A mudança no ritmo com que as ondas chegam quando a fonte e o observador se aproximam ou se afastam. Com o som você já conhece: a sirene fica mais aguda ao chegar e mais grave ao ir embora.'],
    velocidade: ['Rápido assim?', 'A luz percorre cerca de 300 mil quilômetros por segundo. Dez por cento disso daria a volta na Terra em menos de um segundo e meio. Só nessas velocidades a mudança de cor seria visível a olho nu.'],
    linhas: ['Linhas do hidrogênio', 'O hidrogênio absorve certas cores muito precisas e deixa riscos escuros no espectro, sempre nos mesmos lugares. Se os riscos aparecem deslocados, a fonte se move em relação a nós.'],
    redshift: ['Desvio para o vermelho', 'Quando a fonte se afasta, todas as linhas vão para o lado vermelho. Nas galáxias distantes, a maior parte do desvio tem outra causa: a expansão do próprio espaço estica a luz no caminho.'],
    refletancia: ['Refletância', 'A fração da luz que a superfície devolve, em cada faixa. É uma característica da tinta. Trocar a lâmpada não muda esta curva.'],
    chega: ['Luz que chega', 'O espectro da lâmpada acesa. A altura mostra quanto ela envia em cada faixa, comparado com a faixa em que ela é mais forte.'],
    volta: ['Luz que volta', 'É a multiplicação das duas curvas de cima, faixa por faixa. Só existe cor para ver onde chega luz e a superfície reflete.'],
    referencia: ['Branca de referência', 'A luz D65, um padrão internacional parecido com a luz do dia. Serve de comparação para todas as outras lâmpadas.'],
    luminancia: ['Luminância relativa', 'Quão clara a região parece, de 0 a 100. O olho pesa mais o verde e menos o azul, e esta conta leva isso em consideração.'],
    metamerismo: ['Metamerismo', 'Duas superfícies com espectros diferentes que parecem ter a mesma cor sob uma luz e cores diferentes sob outra. É por isso que uma roupa pode combinar na loja e não combinar na rua.'],
    diferenca: ['Diferença calculada', 'Mede a distância entre duas cores, na escala CIELAB. Zero quer dizer iguais. Com valores em torno de 2 ou mais, muita gente já nota a diferença lado a lado.'],
    sellmeier: ['Equação de Sellmeier', 'Uma fórmula que os fabricantes de vidro óptico publicam para cada material. Com ela se calcula o índice de refração em qualquer cor.'],
    especfoto: ['Espectrofotômetro', 'Aparelho que faz passar luz de uma cor por uma amostra e mede quanto sai. A partir da absorbância, calcula quanto da substância há no líquido.'],
    relativistica: ['Fórmula relativística', 'A versão da conta que vale perto da velocidade da luz. Ela leva em conta que o tempo da fonte em movimento passa em outro ritmo para quem a observa.'],
    invisivel: ['Além do visível', 'Nosso olho enxerga mais ou menos de 400 a 700 nm. Antes disso vem o ultravioleta; depois, o infravermelho. São luz também, só que invisível para nós.'],
    observador: ['Observador padrão', 'Uma tabela que resume como o olho humano médio responde a cada comprimento de onda. Foi definida em 1931 pela CIE, a comissão internacional que cuida dos padrões de luz e cor.'],
    telasrgb: ['sRGB', 'O padrão que diz que cor a tela deve mostrar para cada trio de números RGB. Quase toda tela e página da web usa esse padrão.'],
    especular: ['Brilho especular', 'O reflexo de espelho, como o ponto de luz numa superfície envernizada. Ele tem a cor da lâmpada, não a do objeto.'],
    fluorescencia: ['Fluorescência', 'Alguns materiais absorvem luz de uma cor e devolvem de outra, como a tinta de marca‑texto. Por isso parecem brilhar.'],
    lanterna: ['Lanterna', 'A luz escolhida cai só no círculo. Fora dele, o quadro continua sob a branca de referência. Assim dá para comparar as duas luzes na mesma pintura. É um recurso da obra: numa sala de verdade, as duas luzes se somariam dentro do círculo.']
  };
  const ajuda = (id) => `<button type="button" class="q" data-q="${id}" aria-label="O que é: ${TERMOS[id][0]}" aria-expanded="false">?</button>`;
  const marcar = (t) => t.replace(/\[\[(\w+)\|([^\]]+)\]\]/g, (_, id, txt) => {
    if (!TERMOS[id]) throw new Error('termo sem explicação: ' + id);
    const i = txt.lastIndexOf(' ') + 1; // a bolinha não se separa da última palavra
    return `${txt.slice(0, i)}<span class="termo">${txt.slice(i)}${ajuda(id)}</span>`;
  });

  let caixa = null, dono = null;
  function fechar(focar) { if (!dono) return; dono.setAttribute('aria-expanded', 'false'); if (focar && dono.isConnected) dono.focus(); dono = null; caixa.hidden = true; }
  function abrir(b) {
    const id = b.dataset.q; if (!TERMOS[id]) return;
    if (!caixa) { caixa = document.createElement('div'); caixa.className = 'balao'; caixa.setAttribute('role', 'status'); }
    (b.closest('dialog') || document.body).append(caixa);
    fechar(); dono = b; b.setAttribute('aria-expanded', 'true');
    caixa.replaceChildren(Object.assign(document.createElement('b'), { textContent: TERMOS[id][0] }), Object.assign(document.createElement('p'), { textContent: TERMOS[id][1] }));
    caixa.hidden = false;
    const r = b.getBoundingClientRect(), L = Math.min(320, innerWidth - 24); caixa.style.width = `${L}px`;
    const h = caixa.offsetHeight, baixo = r.bottom + 10 + h < innerHeight - 8;
    caixa.style.left = `${Math.max(12, Math.min(innerWidth - L - 12, r.left + r.width / 2 - L / 2))}px`;
    caixa.style.top = `${baixo ? r.bottom + 10 : Math.max(8, r.top - h - 10)}px`;
    document.dispatchEvent(new CustomEvent('ajuda'));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('.q');
    if (b) { e.preventDefault(); e.stopPropagation(); if (dono === b) fechar(); else abrir(b); } else if (!e.target.closest?.('.balao')) fechar();
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dono) { e.preventDefault(); fechar(true); } }, true);
  addEventListener('resize', () => fechar()); document.addEventListener('scroll', () => fechar(), true);
  raiz.Glossario = { TERMOS, marcar, ajuda, fechar };
  for (const b of document.querySelectorAll('.q[data-q]')) { b.textContent = '?'; b.type = 'button'; b.setAttribute('aria-label', `O que é: ${TERMOS[b.dataset.q][0]}`); b.setAttribute('aria-expanded', 'false'); }
})(globalThis);
