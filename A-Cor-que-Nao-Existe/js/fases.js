/*
 * A Galeria Apagada: as sete encomendas e a conta que as confere. Sem desenho, para os testes rodarem no Node.
 *
 * A mesa mede 1000 × 680. Cada feixe é traçado com a mesma óptica da Sala dos Prismas; o que entra na fenda vira um
 * espectro S(λ), e é ele que ilumina o quadro, com o mesmo S × R do ateliê. A encomenda é o quadro sob a luz da
 * solução guardada em cada fase, logo sempre existe um jeito de chegar a 100%.
 */
(function (raiz) {
  'use strict';
  const { Cor, DadosCIE, Otica: O } = raiz, RAD = Math.PI / 180, L = 1000, A = 680, PAREDE = 985;
  const BRANCAS = O.faixas(84, undefined, true), N = Cor.N, INI = Cor.INI;

  const FASES = [
    {
      id: 'mar', nome: 'A sala escura', quadro: 'mar', tintas: ['vermelho2', 'azul2', 'azul1', 'ocre', 'ceramica'],
      pedido: 'Este quadro está no escuro. Gire os dois [[espelho|espelhos]] e leve a luz branca até a fenda da parede.',
      feixes: [{ x: 0, y: 570, ang: 0, larg: 6 }], fendas: [{ y: 181, h: 46 }],
      blocos: [{ x: 700, y: 480, l: 22, a: 400 }],
      pecas: [{ tipo: 'espelho', x: 420, y: 570, ang: -78, l: 110 }, { tipo: 'espelho', x: 420, y: 170, ang: -12, l: 110 }],
      solucao: { pecas: [{ ang: -45 }, { ang: -45 }] },
      dicas: ['Comece pelo espelho 1, o de baixo. A luz precisa subir até o espelho 2.', 'A luz faz uma curva de 90° em cada espelho. Para isso, ele fica inclinado a 45°.'],
      fim: 'Com a luz branca, todas as tintas têm o que devolver: a vela devolve o vermelho, o mar devolve o azul.',
      pergunta: { t: 'E se chegasse só luz vermelha? O que ficaria mais claro?', ops: ['O mar', 'A vela'], certa: 1, luz: 'vermelha', por: 'Sob luz vermelha, a tinta da vela devolve quase tudo. A do mar quase não tem o que devolver.' }
    },
    {
      id: 'papoula', nome: 'Só o verde', quadro: 'papoula', tintas: ['vermelho2', 'verde2', 'azul2', 'papel', 'ceramica'],
      pedido: 'A encomenda quer as folhas claras e a papoula quase preta. Ponha o [[prisma|prisma]] no feixe e deixe só o verde entrar na fenda.',
      feixes: [{ x: 170, y: 640, ang: -62, larg: 5 }], fendas: [{ y: 270, h: 10 }],
      pecas: [{ tipo: 'prisma', x: 560, y: 520, ang: 20, r: 62, livre: true }],
      solucao: { pecas: [{ x: 375, y: 312, ang: -122 }] },
      dicas: ['Arraste o prisma para dentro do feixe. Depois gire devagar, até o leque de cores encontrar a parede.', 'Com o leque perto da fenda, use o giro fino: cada décimo de grau troca a cor que entra.'],
      fim: 'Você montou um [[monocromador|monocromador]]: prisma para separar, fenda para escolher. A tinta da papoula continua vermelha, mas não chegou vermelho para ela devolver.',
      pergunta: { t: 'A papoula ficou escura. O que mudou nela?', ops: ['A tinta', 'Só a luz que chega'], certa: 1, luz: 'referencia', por: 'Veja: com a luz branca de volta, o vermelho reaparece. A tinta nunca mudou.' }
    },
    {
      id: 'colinas', nome: 'Fim de tarde', quadro: 'colinas', tintas: ['vermelho2', 'verde2', 'azul1', 'ocre', 'ceramica'],
      pedido: 'Transforme o meio-dia em pôr do sol. Escolha o [[corante|corante]] de cada recipiente e quanto pôr.',
      feixes: [{ x: 0, y: 340, ang: 0, larg: 12 }], fendas: [{ y: 340, h: 26 }],
      pecas: [{ tipo: 'cuveta', x: 330, y: 340, ang: 0, l: 96, a: 170, corante: 'ciano', conc: 0.8, fixa: true }, { tipo: 'cuveta', x: 640, y: 340, ang: 0, l: 96, a: 170, corante: 'magenta', conc: 0, fixa: true }],
      solucao: { pecas: [{ corante: 'amarelo', conc: 1.3 }, { corante: 'magenta', conc: 0.5 }] },
      dicas: ['Cada corante retira uma faixa: o amarelo retira o azul, o magenta retira o verde, o ciano retira o vermelho.', 'O pôr do sol quase não tem azul e tem menos verde. Use bastante amarelo e um pouco de magenta.'],
      fim: 'Cada corante retirou uma parte da luz, e sobrou o alaranjado. A ordem dos recipientes não importa: o que passa pelos dois é o mesmo.',
      pergunta: { t: 'Com o dobro de corante amarelo, quanto do azul passaria?', ops: ['Metade do que passa agora', 'Muito menos que a metade'], certa: 1, solucao: { pecas: [{ corante: 'amarelo', conc: 2.6 }, { corante: 'magenta', conc: 0.5 }] }, por: 'Dobra a absorbância, não a luz barrada. Com absorbância 1,3 passam 5% do azul; com 2,6, só 0,25%.' }
    },
    {
      id: 'peixes', nome: 'Fora do arco-íris', quadro: 'peixes', tintas: ['vermelho2', 'verde2', 'azul2', 'papel', 'ceramica'],
      pedido: 'O peixe vermelho e o azul devem brilhar juntos, e as plantas, escurecer. Nenhuma cor do arco-íris faz isso sozinha. Use os dois feixes.',
      feixes: [{ x: 190, y: 765, ang: -78, larg: 5 }, { x: 190, y: -85, ang: 78, larg: 5 }], fendas: [{ y: 340, h: 11 }],
      pecas: [{ tipo: 'prisma', x: 260, y: 560, ang: -100, r: 60 }, { tipo: 'prisma', x: 260, y: 120, ang: 100, r: 60 }],
      solucao: { pecas: [{ ang: -126.2 }, { ang: 132 }] },
      dicas: ['Cada prisma cuida de uma cor. Comece com o 1 e faça entrar só o vermelho.', 'Agora gire o prisma 2 até o azul entrar pela mesma fenda. Vermelho e azul juntos dão magenta.'],
      fim: 'Essa luz é o magenta. Ele não existe no arco-íris: só aparece quando o olho recebe vermelho e azul ao mesmo tempo, sem verde.',
      pergunta: { t: 'Dá para fazer essa cor com uma única faixa do espectro?', ops: ['Sim, entre o azul e o vermelho', 'Não, é sempre mistura'], certa: 1, por: 'Entre o azul e o vermelho do espectro está o verde. O magenta é uma cor que o olho monta, não uma parada do arco-íris.' }
    },
    {
      id: 'vazio', nome: 'A tela vazia', quadro: 'vazio', contraste: true, tintas: ['cinza', 'ocre'],
      pedido: 'Há uma figura neste quadro, feita com [[metamerismo|duas tintas iguais]] sob luz branca. Encontre uma luz que as separe.',
      feixes: [{ x: 0, y: 190, ang: 0, larg: 5 }], fendas: [{ y: 190, h: 11 }],
      pecas: [{ tipo: 'prisma', x: 300, y: 420, ang: -90, r: 60, livre: true }, { tipo: 'espelho', x: 600, y: 560, ang: 10, l: 150, livre: true }],
      solucao: { pecas: [{ x: 275, y: 216, ang: -60 }, { x: 430, y: 480, ang: 14.35 }] },
      dicas: ['Ponha o prisma no feixe. As cores vão descer: use o espelho para mandá-las de volta à fenda.', 'Nem toda cor serve. Passe o leque devagar pela fenda e olhe para o quadro: o verde não mostra nada, o vermelho mostra tudo.'],
      fim: 'As duas tintas devolvem espectros diferentes, mas o olho soma tudo e, sob luz branca, o resultado empata. Com uma cor só, o empate acaba.',
      pergunta: { t: 'O que estava escondido?', ops: ['Uma chave', 'Uma gaivota', 'Um peixe'], certa: 1, por: 'É uma gaivota. Restauradores também trocam a luz para achar retoques que o olho não vê.' }
    },
    {
      id: 'lua', nome: 'A lanterna em fuga', quadro: 'lua', tintas: ['vermelho2', 'azul3', 'verde3', 'ocre', 'papel'],
      pedido: 'Esta lanterna só emite verde, e a lua vermelha pede vermelho. Mude a cor pela [[doppler|velocidade]] da lanterna e acerte a fenda com o prisma.',
      feixes: [{ x: 226, y: 606, ang: -64, larg: 6, onda: 532, sigma: 5 }], fendas: [{ y: 285, h: 12 }], movel: true, beta: 0,
      pecas: [{ tipo: 'prisma', x: 386, y: 343, ang: -119, r: 66 }],
      solucao: { beta: 0.19, pecas: [{ ang: -114.5 }] },
      dicas: ['Para a luz esticar e ir ao vermelho, a lanterna precisa se afastar.', 'Ao mudar de cor, a luz dobra menos no prisma e sai do alvo. Corrija com o giro.'],
      fim: 'Afastando-se a quase um quinto da velocidade da luz, a lanterna verde chega vermelha. Os astrônomos usam esse desvio para medir a velocidade das estrelas.',
      pergunta: { t: 'E se a lanterna viesse na nossa direção?', ops: ['A luz iria para o azul', 'A luz iria para o vermelho'], certa: 0, onda: 450, por: 'As ondas chegam mais juntas, e a cor vai para o azul. A lua vermelha apaga de novo.' }
    },
    {
      id: 'triptico', nome: 'Uma luz, três quadros', quadro: 'triptico', tintas: ['vermelho2', 'verde2', 'azul2', 'papel'],
      pedido: 'Última encomenda: um feixe só, dois prismas e três fendas. Cada quadro acende apenas com a própria cor.',
      feixes: [{ x: 545, y: 680, ang: -122, larg: 4 }], fendas: [{ y: 207, h: 11 }, { y: 232, h: 11 }, { y: 271, h: 11 }],
      pecas: [{ tipo: 'prisma', x: 431, y: 451, ang: -165, r: 58 }, { tipo: 'prisma', x: 539, y: 275, ang: -100, r: 84 }],
      solucao: { pecas: [{ ang: -182 }, { ang: -121.6 }] },
      dicas: ['Primeiro gire o prisma 1 até o leque acertar o prisma 2.', 'O prisma 2 abre mais o leque e aponta para a parede. Com ele quase no lugar, acerte os dois com o giro fino.'],
      fim: 'Uma luz branca só carregava as três cores. Você separou, guiou e entregou cada uma ao quadro que sabia devolvê-la.',
      pergunta: { t: 'E se as três luzes caíssem juntas em todos os quadros?', ops: ['Tudo ficaria quase branco', 'Todas as tintas voltariam'], certa: 1, luz: 'referencia', por: 'Juntas, as três refazem uma luz quase branca, e cada tinta volta a devolver a sua parte. Foi assim que começamos.' }
    }
  ];

  /* ---------- estado e corpos ---------- */
  const inicio = (f) => ({ beta: f.beta || 0, pecas: f.pecas.map((p) => ({ ...p })) });
  const resolver = (f, s = f.solucao) => { const e = inicio(f); Object.assign(e, { beta: s.beta ?? e.beta }); s.pecas.forEach((p, i) => Object.assign(e.pecas[i], p)); return e; };
  function corpos(f, e) {
    const c = e.pecas.map((p, i) => p.tipo === 'prisma' ? { pts: O.triangulo(p.x, p.y, p.r, p.ang * RAD), material: p.vidro || 'flint', i }
      : p.tipo === 'espelho' ? { pts: O.placa(p.x, p.y, p.l, 8, p.ang * RAD), material: 'vazio', espelho: true, i }
        : { pts: O.placa(p.x, p.y, p.l, p.a, p.ang * RAD), material: 'liquido', corante: p.corante, conc: p.conc, espessura: p.l, i });
    for (const b of f.blocos || []) c.push({ pts: O.placa(b.x, b.y, b.l, b.a, 0), material: 'vazio', bloqueia: [0, 1e4], bloco: true });
    c.push({ pts: O.placa(PAREDE + 7, A / 2, 14, 2400, 0), material: 'vazio', bloqueia: [0, 1e4], parede: true });
    return c;
  }
  const recuo = (q) => q.onda ? 0 : Math.cos(q.ang * RAD) < 0 ? 700 : 1800; // a luz branca vem de fora da mesa; a lanterna está nela
  /* Acomoda uma peça solta entre as outras, os blocos e a parede: dois corpos não ocupam o mesmo lugar. */
  function acomodar(f, e, n) {
    const p = e.pecas[n]; if (!p.livre) return true; const cs = corpos(f, e), eu = cs.find((c) => c.i === n), v = O.acomodar(eu.pts, cs.filter((c) => c !== eu).map((c) => c.pts), 3);
    if (!v) return false; p.x += v[0]; p.y += v[1]; return p.x >= 45 && p.y >= 30 && p.y <= A - 30;
  }
  const feixe = (q) => ({ x: q.x - Math.cos(q.ang * RAD) * recuo(q), y: q.y - Math.sin(q.ang * RAD) * recuo(q), ang: q.ang * RAD, larg: q.larg });
  /* Faixas de cada fonte: a branca é o D65; a lanterna é uma linha estreita, deslocada pelo efeito Doppler. */
  function faixasDe(q, beta) {
    if (!q.onda) return BRANCAS;
    const m = O.doppler(q.onda, beta), sg = O.doppler(q.sigma, beta), r = []; for (let i = -6; i <= 6; i++) { const l = m + i / 6 * 2.2 * sg, p = Cor.gau(l, m, sg) / 6; r.push({ l, cor: O.corDe(l).map((v) => v * p * 0.4) }); } return r;
  }

  /* Traça tudo. Devolve o espectro que entra em cada fenda; `emitir(feixe, faixa, ...fita)` serve ao desenho. */
  function medir(f, e, emitir) {
    const cs = corpos(f, e), entra = f.fendas.map(() => new Float64Array(N)), cor = f.fendas.map(() => [0, 0, 0]);
    for (const q of f.feixes) {
      const fx = feixe(q), bandas = faixasDe(q, e.beta), fr = f.fendas.map(() => new Float64Array(bandas.length));
      bandas.forEach((b, i) => O.tracar({ corpos: cs, feixe: fx, minimo: 0.02, reflexo: 0 }, b.l, (...s) => {
        const [ax, ay, , , cx, cy, dx, dy] = s, d1 = s[13]; emitir?.(q, b, s);
        if (Math.abs(cx - PAREDE) > 0.5 || Math.abs(dx - PAREDE) > 0.5) return;
        const h = Math.hypot(cx - ax, cy - ay) || 1, cos = Math.abs(cx - ax) / h, y0 = Math.min(cy, dy), y1 = Math.max(cy, dy);
        f.fendas.forEach((z, k) => { const w = Math.min(y1, z.y + z.h / 2) - Math.max(y0, z.y - z.h / 2); if (w > 0) { const v = d1 * w * cos / q.larg; fr[k][i] += v; b.cor.forEach((c, j) => { cor[k][j] += c * v; }); } });
      }));
      fr.forEach((r, k) => {
        if (q.onda) { const m = O.doppler(q.onda, e.beta), sg = O.doppler(q.sigma, e.beta), t = r.reduce((s, v) => s + v, 0) / r.length; if (t) for (let i = 0; i < N; i++) entra[k][i] += 100 * t * q.sigma / sg * Cor.gau(INI + i, m, sg); return; }
        for (let i = 0, j = 0; i < N; i++) { const l = INI + i; if (l < 410 || l > 704) continue; while (j < bandas.length - 2 && bandas[j + 1].l < l) j++; const a = bandas[j], b = bandas[j + 1], u = Math.max(0, Math.min(1, (l - a.l) / (b.l - a.l))); entra[k][i] += DadosCIE.d65[i] * (r[j] + (r[j + 1] - r[j]) * u); }
      });
    }
    return { corpos: cs, entra: entra.map((s, k) => ({ s, cor: cor[k], energia: s.reduce((a, b) => a + b, 0) })) };
  }

  /* ---------- conferência ---------- */
  const tinta = (f, id) => f.contraste ? Cor.AMOSTRAS[id === 'cinza' ? 0 : 1].r : Cor.TINTAS.find((t) => t.id === id).r;
  const ganho = (en, ref) => Math.max(0, Math.min(1, en / (ref * 0.92)));
  /* Luz pronta para pintar: cor do espectro que entrou e força relativa à da encomenda. */
  function acender(x, ref) {
    if (!(x.energia > ref * 0.004)) return null;
    const z = Cor.preparar({ id: 'fenda', brilho: 0.8, s: x.s }), g = ganho(x.energia, ref); z.exposicao *= (0.97 - 0.36 * Math.min(1, z.dessaturacao * 1.6)) / 0.8 * g ** 0.6; z.ganho = g; return z;
  }
  const assinar = (f, s) => { // aparência de cada tinta sob a luz, sem contar a força dela
    const z = { s, k: 1 }, b = Cor.xyz(null, z), t = b[0] + b[1] + b[2]; return f.tintas.flatMap((id) => Cor.xyz(tinta(f, id), z).map((v) => v / t));
  };
  const contraste = (x) => { if (!x.energia) return 0; const [a, b] = Cor.AMOSTRAS.map((q) => Cor.xyz(q.r, { s: x.s, k: 1 })[1]); return Math.abs(a - b) / Math.max(a, b); }; // diferença de claridade entre as duas tintas
  function encomenda(f) {
    const m = medir(f, resolver(f)); return m.entra.map((x) => ({ ...x, alvo: assinar(f, x.s), contraste: f.contraste ? contraste(x) : 0, luz: acender(x, x.energia) }));
  }
  /* Semelhança de 0 a 1 por fenda: aparência das tintas (ou contraste entre elas) × luz suficiente. */
  function conferir(f, m, enc) {
    return m.entra.map((x, k) => {
      const q = enc[k], g = ganho(x.energia, q.energia); if (g < 0.02) return 0;
      let c; if (f.contraste) c = Math.min(1, contraste(x) / (q.contraste * 0.95));
      else { const v = assinar(f, x.s); let d = 0, n = 0; v.forEach((p, i) => { d += (p - q.alvo[i]) ** 2; n += q.alvo[i] ** 2; }); c = Math.exp(-((Math.sqrt(d / n) / 0.5) ** 1.6)); }
      return c * Math.min(1, g / 0.9) ** 0.5;
    });
  }
  const APROVA = 0.8, CAPRICHO = 0.95;

  raiz.Fases = { FASES, L, A, PAREDE, APROVA, CAPRICHO, inicio, resolver, corpos, acomodar, feixe, recuo, medir, acender, encomenda, conferir, contraste, assinar };
})(globalThis);
