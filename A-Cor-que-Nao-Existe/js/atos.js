/*
 * A Sala dos Prismas: roteiro dos sete atos.
 * Cada passo traz uma ideia e, em `faz`, o que a cena mostra enquanto a pessoa lê. `s` é a sala (prismas.js).
 */
(function (raiz) {
  'use strict';
  const { Otica: O } = raiz, RAD = Math.PI / 180;
  // o que acontece na segunda face, dentro do vidro: a luz sai ou fica presa
  const saida = (faces) => { const q = faces.find((f) => f.saida); if (!q) return ''; const n = (v) => (v / RAD).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); return `<p>Na outra face, chega a <b>${n(q.t1)}°</b>; o limite para sair é ${n(q.limite)}°. ${q.total ? '<b>Reflexão total</b>: a luz volta para dentro.' : 'Ela sai.'}</p>`; };
  raiz.roteiroDosAtos = (s) => {
    const { est, num, anima, muda, depois, deslizante, escolha, botoes, noFeixe, feixePor, nomeOnda, nomeRgb } = s;
    const roda = (n) => { est.qtd = n; est.papel = 0; s.atualizar('papel'); if (n < 4) { est.sel = -1; s.marcar('sel', -1); } };
    const semFeixe = () => ({ prismas: [], feixe: null });
    return [
      {
        nome: 'Rosácea', titulo: 'Rosácea', larga: true,
        passos: [
          { t: 'Siga o fio branco, no alto à esquerda. Ele passa por quatro [[prisma|prismas]], na ordem dos números, e sai como um arco‑íris. A cada prisma, as cores ficam <b>mais longe umas das outras</b>.', faz: () => { roda(4); anima('reflexo', 0, 900); muda(); } },
          { t: 'Por que elas não aparecem logo? Ao sair do primeiro prisma, as cores já têm [[dispersao|direções diferentes]], mas ainda estão empilhadas: no papel, a mancha é quase branca. Afaste o papel. O ângulo é o mesmo, e <b>a distância abre espaço</b>.', faz: () => { roda(1); est.papel = 55; s.atualizar('papel'); anima('reflexo', 0, 300); muda(1500); depois(4200, () => anima('papel', 560, 7000)); } },
          { t: 'A distância tem limite, então cada prisma ajuda com mais ângulo: desvia a luz em cerca de [[desvio60|60°]] e <b>abre mais o leque</b>. Veja o número crescer. O prisma seguinte precisa ser maior, para caber tudo.', faz: () => { roda(1); anima('reflexo', 0, 300); est.abertura = true; muda(1400); for (let i = 2; i <= 4; i++) depois(1300 + i * 1700, () => { est.qtd = i; muda(1300); }); } },
          { t: 'Surgem fios mais fracos, em todas as direções. Cada face de vidro devolve um pouco da luz: são [[reflexos|reflexos]]. Alguns ficam presos por [[total|reflexão total]] e escapam mais adiante.', faz: () => { roda(4); muda(); anima('reflexo', 1, 3200); } },
          { t: 'Agora é com você. <b>Arraste</b> um prisma ou <b>gire</b> pelo anel em volta dele. Um grau basta para a luz achar outro caminho.', faz: () => { roda(4); anima('reflexo', 0, 600); muda(); if (est.sel < 0) s.escolherPrisma(1); } }
        ],
        sair: () => { est.papel = 0; },
        nota: 'Real: os índices do vidro N‑SF10, a lei de Snell, a fração refletida em cada face e a reflexão total. O leque não foi exagerado: depois do primeiro prisma, são cerca de 6° entre o violeta e o vermelho. Simplificado: a luz corre num plano, o vidro não absorve nada e o ar tem uma névoa que deixa o feixe visível. O violeta mais extremo, abaixo de 416 nm, não é desenhado. O que separa as cores aqui é a dispersão, e não a [[difracao|difração]].',
        cena: () => { const r = s.rosacea(); return { ...r, prismas: r.prismas.slice(0, est.qtd), papel: est.qtd === 1 ? est.papel : 0 }; },
        controles: () => [deslizante('Distância do papel', 55, 600, 5, 'papel', 1, (v) => v ? `${num(v / 5)} larguras do feixe` : 'sem papel', () => { if (est.qtd !== 1) { est.qtd = 1; est.abertura = false; est.sel = -1; s.marcar('sel', -1); muda(900); } else muda(0); }), s.campoPrisma(), botoes([['Reflexos fracos', () => { anima('reflexo', est.reflexo > 0.5 ? 0 : 1, 900); return est.reflexo <= 0.5; }, () => est.reflexo > 0.5], ['Refazer a rosácea', () => { roda(4); est.abertura = false; muda(); }]])],
        leitura: () => est.sel < 0 ? '' : `<p>Prisma ${est.sel + 1} escolhido.</p>`
      },
      {
        nome: 'Branco', titulo: 'O branco é um encontro',
        passos: [
          { t: 'Entra branco e sai um leque: o vermelho se desvia menos; o violeta, mais. O prisma não pintou a luz. Ele <b>separou</b> o que já estava nela: o [[espectro|espectro]].', faz: () => { s.trem(1); muda(2200); } },
          { t: 'Um segundo prisma, virado ao contrário, desfaz o desvio. As cores param de se afastar e seguem <b>lado a lado</b>, cada uma no seu trilho.', faz: () => { s.trem(2); muda(2400); } },
          { t: 'Mais dois prismas fazem o caminho inverso. As cores voltam a ocupar o mesmo lugar, e o que vemos é <b>branco</b> outra vez.', faz: () => { s.trem(4); muda(2600); } },
          { t: 'A prova: uma placa barra <b>uma</b> das cores no meio do caminho. Sem essa cor, o encontro perde o [[equilibrio|equilíbrio]] e a saída ganha cor. Troque a cor barrada.', faz: () => { const ja = est.trem === 4; s.trem(4); muda(ja ? 0 : 2200); depois(1500, () => s.definir('falta', 'azul')); depois(5000, () => s.definir('falta', 'verde')); depois(8500, () => s.definir('falta', 'vermelho')); } }
        ],
        nota: 'Os prismas extras formam um espelho do primeiro trecho, por isso todas as faixas saem no mesmo lugar e na mesma direção. Os reflexos fracos das faces não são desenhados neste ato, mas a perda é calculada: depois de oito faces, sai pouco mais da metade da luz, com um pouco menos de violeta. A primeira face já devolve quase tudo o que as outras devolveriam, porque a luz que passa sai [[polarizacao|polarizada]]. Outra coisa: duas luzes podem parecer brancas com espectros diferentes. A de uma tela usa três bandas; a do dia, todas.',
        cena: () => ({ prismas: s.quarteto().slice(0, est.trem), feixe: feixePor(350, 235, 0, 15), placa: est.trem === 4 && est.falta !== 'nada' ? est.falta : null }), limpo: true,
        controles: () => [escolha('Prismas no caminho', [['1', 'Separar'], ['2', 'Alinhar'], ['4', 'Juntar']], String(est.trem), (v) => { est.trem = +v; muda(2200); s.ler(); }, 'trem'), escolha('Cor barrada pela placa', [['nada', 'Nenhuma'], ['azul', 'Azul'], ['verde', 'Verde'], ['vermelho', 'Vermelho']], est.falta, (v) => { est.falta = v; if (est.trem !== 4) { est.trem = 4; s.marcar('trem', '4'); muda(2200); } else muda(0); s.ler(); }, 'falta')],
        leitura: () => est.trem === 4 ? `<p>Saída: <b>${{ nada: 'branco', azul: 'amarelado, porque falta o azul', verde: 'magenta, porque falta o verde', vermelho: 'ciano, porque falta o vermelho' }[est.falta]}</b>.</p>` : ''
      },
      {
        nome: 'Refração', titulo: 'Refração', limpo: true,
        passos: [
          { t: 'As linhas são [[frente|frentes de onda]]. No vidro a luz é mais lenta. A ponta que entra primeiro freia primeiro, a outra continua depressa, e a linha inteira <b>gira</b>. Isso é [[refracao|refração]].', faz: () => { est.inclina = -30; est.vidro = 'flint'; s.atualizarCampos(); anima('larg', 130, 1200); anima('brilho', 0.16, 1200); est.frentes = true; } },
          { t: 'O tamanho do giro tem regra. Os ângulos são medidos a partir da [[normal|reta tracejada]], e a [[snell|lei de Snell]] liga um ao outro. Veja os números mudarem com a inclinação.', faz: () => { est.frentes = false; anima('larg', 22, 900); anima('brilho', 1, 900); depois(1500, () => anima('inclina', -44, 2600)); depois(4700, () => anima('inclina', -14, 3400)); depois(8700, () => anima('inclina', -30, 2000)); } },
          { t: 'O [[indice|índice]] do vidro não é igual para todas as cores: o violeta anda um pouco mais devagar e dobra mais. É a [[dispersao|dispersão]], e é ela que abre o leque.', faz: () => { est.frentes = false; est.corrida = true; anima('larg', 22, 500); anima('brilho', 1, 500); anima('inclina', -30, 700); } },
          { t: 'Compare os vidros. O [[flint|flint]] desvia e separa mais; o crown, menos. Depois, leve a inclinação para perto de <b>zero</b>: a luz entra no flint e não consegue sair pela outra face. É a [[total|reflexão total]].', faz: () => { est.frentes = false; anima('larg', 22, 500); anima('brilho', 1, 500); depois(900, () => s.definir('vidro', 'crown')); depois(4300, () => s.definir('vidro', 'flint')); } }
        ],
        sair: () => { est.frentes = est.corrida = false; est.larg = 22; est.brilho = 1; },
        nota: 'Índices calculados pela [[sellmeier|equação de Sellmeier]], com coeficientes da SCHOTT. A abertura do leque não foi exagerada. Pulsos e frentes de onda foram desacelerados e ampliados; a proporção entre a velocidade no ar e no vidro é a real. Os reflexos fracos não são desenhados neste ato.',
        cena: () => ({ prismas: [{ ...noFeixe(690, 430, -30 * RAD, 165), mat: est.vidro }], feixe: feixePor(690, 430, est.inclina * RAD, est.larg) }),
        controles: () => [deslizante('Inclinação do feixe', -62, 12, 0.5, 'inclina', 1, (v) => `${num(v, 1)}°`, () => { muda(0); s.ler(); }), escolha('Vidro', [['flint', 'Flint denso'], ['crown', 'Crown']], est.vidro, (v) => { est.vidro = v; muda(0); s.ler(); }, 'vidro')],
        leitura: () => {
          const f = O.primeiraFace(s.montar(), 550), v = O.indice(est.vidro, 420), r = O.indice(est.vidro, 660);
          return `<p class="formula">n<sub>1</sub> · sen θ<sub>1</sub> = n<sub>2</sub> · sen θ<sub>2</sub></p>${f && f.dentro ? `<p>No ar, θ<sub>1</sub> = <b>${num(f.t1 / RAD, 1)}°</b>. No vidro, θ<sub>2</sub> = <b>${num(f.t2 / RAD, 1)}°</b>.</p>` : '<p>O feixe não toca o prisma.</p>'}${saida(s.trajetoVerde())}<p>Índice: violeta <b>${num(v, 3)}</b>, vermelho <b>${num(r, 3)}</b>.</p>`;
        }
      },
      {
        nome: 'Absorbância', titulo: 'O que passa e o que fica', limpo: true, graos: true,
        passos: [
          { t: 'No recipiente há só água. Cada ponto é um pouco de luz verde, e todos atravessam. A [[transmitancia|transmitância]] é 100%.', faz: () => { s.definir('corante', 'magenta'); anima('conc', 0, 900); } },
          { t: 'Entra o [[corante|corante]] magenta. De cada 10 pontos verdes, só 1 sai do outro lado: a transmitância cai para 10%, e a [[absorbancia|absorbância]] é <b>1</b>.', faz: () => anima('conc', 1, 3200) },
          { t: 'Dobre o corante. Dos que sobrariam, passa de novo só 1 em 10: no total, <b>1 em 100</b>. A absorbância vai a <b>2</b>. Ela conta [[log|quantas vezes dividimos por dez]].', faz: () => anima('conc', 2, 3200) },
          { t: 'Olhe o leque depois do prisma: com o magenta, só o verde sumiu. O líquido não coloriu a luz, <b>retirou</b> uma parte dela. Troque o corante e a [[concentracao|concentração]].', faz: () => { s.definir('corante', 'magenta'); if (est.conc < 1) anima('conc', 1.5, 900); depois(6500, () => s.definir('corante', 'amarelo')); depois(10000, () => s.definir('corante', 'ciano')); depois(13500, () => s.definir('corante', 'magenta')); } }
        ],
        nota: 'A [[beer|lei de Beer‑Lambert]] diz que a absorbância cresce em proporção à concentração e ao caminho percorrido. As curvas dos três corantes são didáticas. Os pontos são sorteados com a transmitância calculada, então a contagem oscila em torno do valor esperado. Na Química, é assim que um [[especfoto|espectrofotômetro]] estima a concentração de uma solução. Reflexos não são desenhados neste ato.',
        cena: () => { const a = -24 * RAD; return { prismas: [noFeixe(850, 400, a, 125)], cuveta: { x: 560, y: 400 + 290 * Math.tan(24 * RAD), l: 96, a: 190, ang: a }, feixe: feixePor(850, 400, a, 30) }; },
        controles: () => [deslizante('Concentração do corante', 0, 3, 0.05, 'conc', 1, (v) => num(v, 2), () => { s.zerarGraos(); muda(0); s.ler(); }), escolha('Corante', Object.entries(O.CORANTES).map(([k, c]) => [k, c.nome]), est.corante, (v) => { est.corante = v; s.zerarGraos(); muda(0); s.ler(); }, 'corante')],
        leitura: () => {
          const c = O.CORANTES[est.corante], A = est.conc, T = O.transmitancia(A), X = (l) => 30 + (l - 400) * 0.96, l = []; for (let i = 400; i <= 700; i += 5) l.push(i);
          const d = (f) => l.map((v, i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${(88 - 76 * Math.max(0, Math.min(1, f(v)))).toFixed(1)}`).join('');
          return `<p>Em ${c.pico} nm, o pico deste corante: absorbância <b>${num(A, 2)}</b>, transmitância <b>${num(T * 100, T < 0.1 ? 1 : 0)}%</b>.</p>
          <svg viewBox="0 0 330 112" role="img" aria-label="Transmitância de 400 a 700 nanômetros. Cai a ${num(T * 100, 1)} por cento em ${c.pico} nanômetros."><line x1="30" x2="318" y1="88" y2="88"/><line x1="30" x2="318" y1="12" y2="12"/><text x="26" y="16" text-anchor="end">100</text><text x="26" y="92" text-anchor="end">0</text><path d="${d((v) => O.transmitancia(O.absorbancia(est.corante, A, v)))}"/><text x="30" y="106">400 nm</text><text x="318" y="106" text-anchor="end">700 nm</text></svg><p>Transmitância em cada faixa, em %.</p>`;
        }
      },
      {
        nome: 'RGB', titulo: 'Três luzes, uma tela', discos: true,
        passos: [
          { t: 'Um facho vermelho numa parede escura. O [[rgb|número]] diz a força da lâmpada: de 0, apagada, a 255, no máximo.', faz: () => { est.lupa = false; s.discosEm([[700, 440], [980, 330], [980, 590]]); anima('r', 255, 900); anima('g', 0, 900); anima('b', 0, 900); } },
          { t: 'Chega o verde. Onde os dois se cruzam, vemos <b>amarelo</b>. Não há lâmpada amarela: o olho [[aditiva|soma as luzes]].', faz: () => { est.lupa = false; anima('r', 255, 600); anima('g', 255, 1300); anima('b', 0, 600); depois(700, () => s.discosEm([[710, 440], [920, 440], [980, 640]])); } },
          { t: 'Com o azul, o centro fica <b>branco</b>. Em volta, os pares: amarelo, ciano e magenta.', faz: () => { est.lupa = false; anima('r', 255, 600); anima('g', 255, 600); anima('b', 255, 1300); depois(300, () => s.discosEm([[800, 350], [700, 520], [900, 520]])); } },
          { t: 'Sua tela faz o mesmo. Cada ponto tem três luzinhas, os [[subpixel|subpixels]]. De perto, vermelho e verde; de longe, <b>amarelo</b>. O azul está apagado.', faz: () => { est.lupa = true; est.tLupa = 0; anima('r', 255, 500); anima('g', 205, 500); anima('b', 0, 500); } },
          { t: 'Misture as suas cores e arraste os fachos. Três valores iguais dão cinza. E um aviso: [[srgb|o número não é a luz]].', faz: () => { est.lupa = false; s.discosEm([[800, 350], [700, 520], [900, 520]]); anima('r', 255, 700); anima('g', 120, 700); anima('b', 60, 700); } }
        ],
        sair: () => { est.lupa = false; },
        nota: 'Somar luzes é diferente de misturar tintas: cada tinta retira luz, cada lâmpada acrescenta. No padrão sRGB, 128 acende cerca de 22% da luz de 255. O desenho dos subpixels é um modelo: o formato varia de tela para tela.',
        cena: semFeixe,
        controles: () => [['Vermelho', 'r', '#ff3b30'], ['Verde', 'g', '#34d058'], ['Azul', 'b', '#3478f6']].map(([n, k, c]) => deslizante(n, 0, 255, 1, k, 1, (v) => String(Math.round(v)), () => s.ler(), c)),
        leitura: () => { const c = [est.r, est.g, est.b].map(Math.round); return `<i class="amostra" style="background:rgb(${c.join(' ')})"></i><p class="formula">rgb(${c.join(' ')})</p><p>${nomeRgb(c)}</p>`; }
      },
      {
        nome: 'RGBA', titulo: 'O quarto número', folhas: true,
        passos: [
          { t: 'A mesma pintura, duas vezes. Vamos pôr um vermelho na frente de cada uma, de dois jeitos. O <b>A</b> de RGBA é [[alfa|alfa]]: quanto a camada cobre. Em 0, ela é invisível.', faz: () => anima('alfa', 0, 700) },
          { t: 'Alfa 0,5: cada ponto da esquerda é <b>metade véu, metade pintura</b>. À direita, um vidro vermelho: ele só deixa passar parte da luz.', faz: () => anima('alfa', 0.5, 2800) },
          { t: 'Repare no miolo da flor. O véu <b>clareia</b> o preto, como uma tinta por cima. O vidro não consegue: ele só retira luz, e onde não há luz nada aparece.', faz: () => { anima('alfa', 0.75, 2200); est.lupaPreto = true; } },
          { t: 'Alfa 1: o véu esconde tudo. O vidro, mesmo mais grosso, ainda mostra a pintura. Alfa é uma <b>instrução de mistura</b>; transmitância é uma propriedade do material.', faz: () => anima('alfa', 1, 2600) }
        ],
        sair: () => { est.lupaPreto = false; },
        nota: 'À esquerda, o próprio navegador aplica rgba() sobre a pintura. À direita, a luz refletida é multiplicada pela transmitância de um vidro didático, faixa por faixa, e só depois vira cor. Os dois controles não têm uma equivalência exata.',
        cena: semFeixe,
        controles: () => [deslizante('Alfa e espessura do vidro', 0, 1, 0.01, 'alfa', 1, (v) => num(v, 2), () => { s.vestir(); s.ler(); })],
        leitura: () => `<p class="formula">α · véu + (1 − α) · pintura</p><p>${num(est.alfa * 100)}% do véu e ${num(100 - est.alfa * 100)}% da pintura. Um ponto preto vira <b>rgb(${[205, 32, 36].map((v) => Math.round(v * est.alfa)).join(' ')})</b>.</p>`
      },
      {
        nome: 'Doppler', titulo: 'A cor da pressa', ondas: true,
        passos: [
          { t: 'Uma fonte parada solta ondas de luz verde, uma após a outra. Elas se abrem em círculos com o <b>mesmo espaço</b> entre si. Os dois olhos veem a mesma cor.', faz: () => { est.modo = 'fonte'; est.ondas = null; est.nasce = false; anima('beta', 0, 900); } },
          { t: 'A fonte começa a andar. Cada onda nasce um pouco <b>mais à frente</b> do que a anterior e continua centrada nos pontinhos brancos, onde nasceu. Na frente, os círculos se apertam. Atrás, se afastam.', faz: () => { est.modo = 'fonte'; est.nasce = true; anima('beta', 0.17, 4200); } },
          { t: 'Cristas mais juntas significam [[nm|comprimento de onda]] menor: a cor vai para o <b>azul</b>. Mais espaçadas, para o <b>vermelho</b>. É o [[doppler|efeito Doppler]]. Cada olho só percebe quando a onda nova <b>chega</b> até ele.', faz: () => { est.modo = 'fonte'; est.nasce = false; depois(400, () => anima('beta', -0.17, 4200)); depois(6400, () => anima('beta', 0.17, 4200)); } },
          { t: 'Agora ela passa na frente de um olho só. Enquanto ela vem, ele vê azul; quando cruza, verde; indo embora, vermelho. Como a sirene que muda de tom, mas com cor.', faz: () => { est.modo = 'passa'; est.tPassa = 0; est.nasce = false; anima('beta', 0.22, 300); } },
          { t: 'Na prática, é assim que se mede a velocidade de uma estrela. As [[linhas|linhas do hidrogênio]] têm lugar fixo. Se aparecem [[redshift|deslocadas para o vermelho]], ela se afasta.', faz: () => { est.modo = 'estrela'; anima('beta', 0, 500); depois(1600, () => anima('beta', 0.12, 3600)); depois(7200, () => anima('beta', -0.12, 4200)); } },
          { t: 'E no dia a dia? A 100 km/h, a cor muda uma parte em dez milhões: ninguém percebe. Para ver a olho nu, só em [[velocidade|velocidades absurdas]]. Experimente.', faz: () => { est.modo = 'fonte'; est.nasce = true; anima('beta', 0.1, 1200); } }
        ],
        sair: () => { est.modo = 'fonte'; est.nasce = false; },
        nota: 'A fórmula é a [[relativistica|relativística]]. O tamanho e o ritmo das ondas foram mudados para caber na tela: ondas de luz verdadeiras têm menos de um milésimo de milímetro. Os olhos ficam parados e só a fonte anda; a cor que cada um vê é a da onda que está chegando a ele naquele instante. Mesmo quando a fonte passa de lado, a luz chega um pouco esticada: é o Doppler transversal, que só a relatividade prevê. As cores acima de 700 nm e abaixo de 400 nm [[invisivel|quase não são visíveis]].',
        cena: semFeixe,
        controles: () => [deslizante('Velocidade da fonte', -30, 30, 1, 'beta', 100, (v) => Math.round(v) ? `${num(Math.abs(v))}% da luz, ${est.modo === 'estrela' ? (v > 0 ? 'se afastando' : 'se aproximando') : v > 0 ? 'para a direita' : 'para a esquerda'}` : 'parada', () => { est.tPassa = 0; s.ler(); })],
        leitura: () => {
          if (est.modo === 'estrela') { const v = est.beta; return `<p>A estrela ${Math.abs(v) < 0.004 ? 'está <b>parada</b>: os riscos coincidem' : v > 0 ? '<b>se afasta</b>: os riscos vão para o vermelho' : '<b>se aproxima</b>: os riscos vão para o azul'}.</p>`; }
          if (est.modo === 'passa') return Math.abs(est.beta) < 0.005 ? '<p>A fonte está <b>parada</b> diante do olho, que vê 550 nm, verde.</p>' : `<p>A fonte cruza a tela a <b>${num(Math.abs(est.beta) * 100)}%</b> da velocidade da luz.</p>`;
          const d = O.doppler(550, -est.beta), e = O.doppler(550, est.beta); return `<p>A luz que sai agora chegará assim: à esquerda, <b>${num(e)} nm</b>, ${nomeOnda(e)}; à direita, <b>${num(d)} nm</b>, ${nomeOnda(d)}.</p>`;
        }
      }
    ];
  };
})(globalThis);
