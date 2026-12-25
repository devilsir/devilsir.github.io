/* A Cor que Não Existe: a experiência (abertura, bancada de luz, caderno, previsões e extra) */
(function () {
  'use strict';
  const { Cor, Pintura, NaturezaMorta, Graficos } = globalThis;
  const $ = (id) => document.getElementById(id);
  const corpo = document.body, pedido = new URLSearchParams(location.search);
  const pct = (v) => `${Math.round(v * 100)}%`;
  const dec = (v, n = 1) => v.toFixed(n).replace('.', ',');
  const REF = Cor.luzPorId('referencia');

  /* ---------- conteúdo ---------- */
  const REGIOES = {
    papoula: { nome: 'Papoula', ponto: [300, 262], ver: { referencia: 'vermelha', quente: 'vermelho-alaranjada', vermelha: 'vermelha e clara', verde: 'quase preta', azul: 'muito escura' } },
    folha: { nome: 'Folhas', ponto: [792, 640], ver: { referencia: 'verdes', quente: 'verde-oliva', vermelha: 'escuras, sem verde', verde: 'verdes e claras', azul: 'azul-escuras' } },
    tecido: { nome: 'Pano', ponto: [640, 1120], ver: { referencia: 'azul', quente: 'pardo acinzentado', vermelha: 'vinho muito escuro', verde: 'verde-escuro', azul: 'azul intenso' } },
    ceramica: { nome: 'Cerâmica', ponto: [568, 872], ver: { referencia: 'branca', quente: 'alaranjada clara', vermelha: 'vermelha', verde: 'verde', azul: 'azul' } }
  };
  // d = parte da luz incidente que a superfície devolve sob a luz atual
  const TEXTO = {
    papoula: {
      referencia: () => 'Chega luz de todas as faixas. A tinta devolve muito da vermelha e pouco do resto, por isso a vemos vermelha.',
      quente: () => 'Esta lâmpada tem mais vermelho do que azul, e é o vermelho que a tinta reflete melhor. A papoula parece mais clara em relação ao papel.',
      vermelha: (d) => `Quase tudo o que chega está na faixa que a tinta mais reflete, e ela devolve ${d}. O papel faz o mesmo, e o contraste entre os dois cai.`,
      verde: (d) => `Chega quase só verde, faixa em que esta curva é baixa. Voltam apenas ${d} da luz, e a papoula escurece.`,
      azul: (d) => `Chega quase só azul, e a tinta vermelha reflete pouco dessa faixa. Voltam apenas ${d} da luz.`
    },
    folha: {
      referencia: () => 'A curva tem um morro no meio: a tinta devolve mais do verde do que do azul ou do vermelho.',
      quente: () => 'Com pouco azul e muito vermelho chegando, o que volta pende para o amarelo. A curva da tinta é a mesma.',
      vermelha: (d) => `A lâmpada quase não envia verde, e a tinta devolve só ${d} do que chega. Sem luz verde, não há verde para voltar.`,
      verde: (d) => `A luz chega bem no morro da curva, e ${d} dela volta. As folhas clareiam em relação ao resto do quadro.`,
      azul: (d) => `No azul, a curva da folha é baixa: voltam ${d} da luz.`
    },
    tecido: {
      referencia: () => 'O pano devolve mais da faixa azul e pouco da verde e da vermelha.',
      quente: () => 'A lâmpada quente envia pouco azul, justamente a faixa que o pano reflete melhor. Sobra pouca cor para voltar.',
      vermelha: (d) => `O pano devolve ${d} da luz que chega. Por isso fica mais escuro do que a papoula, que aqui reflete muito mais.`,
      verde: (d) => `A banda verde pega a encosta da curva do pano. Voltam ${d} da luz, e ela é quase toda verde.`,
      azul: (d) => `A luz chega na parte alta da curva, e ${d} dela volta. O pano fica bem mais claro do que a papoula.`
    },
    ceramica: {
      referencia: () => 'A curva é quase plana: o esmalte devolve parte parecida de todas as faixas. Branco sob luz branca.',
      quente: () => 'Com a curva plana, o que volta repete o formato da lâmpada. A cerâmica toma a cor da luz quente.',
      vermelha: (d) => `A superfície devolve ${d} do que chega, e chega quase só vermelho. A cor que vemos é a da lâmpada.`,
      verde: (d) => `A superfície devolve ${d} do que chega, e chega quase só verde. Compare: a curva de baixo copia a de cima.`,
      azul: (d) => `A superfície devolve ${d} do que chega, e chega quase só azul. Ela continua entre as partes mais claras do quadro.`
    }
  };

  const PASSOS = [
    { id: 'observar', titulo: 'Observe', texto: 'Toque na papoula, nas folhas, no pano ou na cerâmica. Os riscos são a luz da lâmpada: alguns voltam, outros a tinta absorve. Os gráficos contam a mesma história em números.', luz: 'referencia' },
    { id: 'trocar', titulo: 'Troque a luz', texto: 'Escolha outra lâmpada na bancada. Nenhuma pincelada muda: as tintas são as mesmas, e só a luz que chega é outra. Na [[lanterna|lanterna]], ela cai só num pedaço.' },
    { id: 'ler', titulo: 'Afine a luz', texto: 'Arraste o controle de cores embaixo do quadro. A luz muda para a pintura inteira: clareia quem reflete aquela faixa, e o resto escurece. A região escolhida só define de quem são os gráficos.' },
    { id: 'prever1', titulo: 'Faça uma previsão', previsao: {
      luz: 'verde', onda: 530, regiao: 'ceramica', pergunta: 'O que acontece com a cerâmica branca sob luz verde?', acao: 'Testar sob luz verde',
      opcoes: ['Continua branca, porque ela é branca', 'Fica verde', 'Fica escura, quase preta'],
      volta: [
        'Repare no jarro da direita: ele não ficou branco. Ser branco é refletir todas as faixas, mas para voltar branca a luz precisa chegar branca.',
        'As duas provas mostram isso: o jarro tomou a cor da lâmpada.',
        'Repare no jarro da direita: ele segue entre as partes mais claras do quadro. Escuro ficaria algo que reflete pouco verde.'
      ],
      porque: (d) => `No gráfico, a curva do meio é quase plana: cerca de ${d} do que chega volta, em qualquer faixa. Como a lâmpada envia quase só verde, a luz que volta tem o mesmo desenho.`
    } },
    { id: 'prever2', titulo: 'Agora, a papoula', previsao: {
      luz: 'azul', onda: 470, regiao: 'papoula', pergunta: 'Por que a papoula escurece sob luz azul?', acao: 'Testar sob luz azul',
      opcoes: ['O azul da luz se mistura com a tinta vermelha e vira roxo escuro', 'Chega quase só azul, e essa tinta reflete pouco azul', 'A tinta vai perdendo o vermelho enquanto a luz azul está acesa'],
      volta: [
        'Nenhuma tinta foi misturada. A curva do meio é a mesma da prova fixa. A papoula escurece porque pouca luz volta, não porque surgiu outra tinta.',
        'O gráfico mostra o mesmo: o pico da lâmpada cai onde a curva da tinta é baixa.',
        'A curva do meio é a mesma da prova fixa: a tinta não perdeu nada. Acenda a branca e o vermelho volta inteiro.'
      ],
      porque: (d, c) => `A lâmpada quase não envia vermelho, a faixa que essa tinta reflete bem. Da luz que chega, só ${d} volta aos olhos; na cerâmica ao lado, voltam ${c}.`
    } },
    { id: 'extra', titulo: 'Duas tintas, uma cor', texto: 'Descoberta opcional. Sob a luz de referência, as duas amostras parecem uma só. Troque a lâmpada na bancada e olhe a emenda.', luz: 'referencia', solta: true },
    { id: 'fim', titulo: 'Antes de sair', texto: 'A cor que você viu não estava só na tinta nem só na lâmpada: apareceu no encontro das duas, e nos seus olhos. Apague a luz para conferir.' }
  ];

  /* ---------- estado ---------- */
  const est = { lanterna: false, foco: [300, 262], luz: REF, regiao: 'papoula', comparar: false, apagada: false, passo: 0, previsoes: {} };
  let quadro, curvas, pronto = false;
  const cache = new Map();
  const cimaTela = $('cima'), cima = cimaTela.getContext('2d'), baixo = $('baixo').getContext('2d');
  const fixaTela = $('prova-fixa').querySelector('canvas'), alvoFixo = $('prova-fixa').querySelector('.alvo');
  const trio = new Graficos.Trio($('trio'));
  const ENTRADA = corpo.dataset.estado;
  const cena = new globalThis.Encenacao({
    parede: document.querySelector('.parede'),
    ativo: () => !reduzido() && corpo.dataset.estado !== ENTRADA,
    provas: () => [$('prova'), $('prova-fixa')].filter((p) => !p.hidden && p.luzSala).map((p) => ({ folha: p.querySelector('.recorte'), ...p.luzSala }))
  });
  trio.animar = () => !reduzido() && !corpo.classList.contains('afinando');

  const consultaMov = matchMedia('(prefers-reduced-motion: reduce)');
  const reduzido = () => $('reduzido').checked;
  function aplicarMovimento() { corpo.classList.toggle('reduzido', reduzido()); cena.acordar(); }
  $('reduzido').checked = consultaMov.matches;
  consultaMov.addEventListener('change', () => { $('reduzido').checked = consultaMov.matches; aplicarMovimento(); if (consultaMov.matches) terminarAbertura(); });
  $('reduzido').addEventListener('change', () => { aplicarMovimento(); if (reduzido()) terminarAbertura(); });
  aplicarMovimento();

  function sala(elm, luz, f = 1) {
    elm.style.setProperty('--halo', Cor.css(Cor.SALA.parede, luz, f));
    elm.style.setProperty('--madeira', Cor.css(Cor.SALA.madeiraEscura, luz, f));
    elm.style.setProperty('--feixe', Cor.css(null, luz, f));
    elm.luzSala = { feixe: Cor.cor8(null, luz), fator: f };
    if (elm.id === 'prova') elm.closest('.parede').style.setProperty('--halo', Cor.css(Cor.SALA.parede, luz, f));
  }

  /* ---------- abertura: a pintura acontece de verdade, passo a passo ---------- */
  const TEMPO = { acender: 1500, fases: [4900, 4300, 1800], recuo: 1700 }; // 14,2 s no total
  const NOMES_FASE = ['Primeiro, a mancha', 'Depois, o gesto do pincel', 'Por fim, os detalhes'];
  let roteiro, feito, op, opT, relogio, ultimo, pausado, quadroRaf, calma;

  function prepararAbertura() {
    quadro = new Pintura.Quadro(NaturezaMorta.L, NaturezaMorta.A); viva = null;
    roteiro = NaturezaMorta.roteiro();
    const soma = [0, 0, 0];
    roteiro.forEach((p) => { soma[p.fase - 1] += p.dur; });
    let t = TEMPO.acender;
    roteiro.forEach((p) => { p.ini = t; t += p.dur / soma[p.fase - 1] * TEMPO.fases[p.fase - 1]; p.fim = t; });
    for (const p of roteiro) { const xs = p.o.pts.map((q) => q[0]), ys = p.o.pts.map((q) => q[1]); p.caixa = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
    feito = 0; opT = 0;
    op = quadro[roteiro[0].tipo](roteiro[0].o); // a primeira mancha é a mais pesada: fica pronta antes de a cena andar
    quadro.acender(REF, cima);
  }
  function avancarPintura(ate) {
    while (feito < roteiro.length && roteiro[feito].ini < ate) {
      const p = roteiro[feito];
      if (!op) { op = quadro[p.tipo](p.o); opT = 0; }
      const alvo = Math.min(1, (ate - p.ini) / (p.fim - p.ini));
      quadro.depositar(op, opT, alvo);
      opT = alvo;
      if (ate !== Infinity) quadro.acender(REF, cima, op.x0, op.y0, op.l, op.a);
      if (alvo < 1) break;
      op = null; feito++;
    }
  }
  const PINTADO = TEMPO.acender + TEMPO.fases.reduce((a, b) => a + b, 0), TOTAL = PINTADO + TEMPO.recuo;
  // a lâmpada falha uma vez antes de firmar
  const lampada = (t) => t < 260 ? 0 : t < 360 ? 0.45 : t < 620 ? 0.06 : Math.min(1, 0.06 + 0.94 * ((t - 620) / 880) ** 1.6);
  // a câmera olha para onde o pincel vai estar no próximo segundo
  function enquadrar(t) {
    const detalhe = t > PINTADO - TEMPO.fases[2], v = roteiro.filter((p) => p.fim > t && p.ini < t + (detalhe ? 320 : 1000)); if (!v.length) return null;
    const c = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...v.map((p) => p.caixa[i]))), peso = v.reduce((s, p) => s + p.dur, 0);
    const m = (i, j) => v.reduce((s, p) => s + (p.caixa[i] + p.caixa[j]) / 2 * p.dur, 0) / peso;
    return { x: m(0, 2), y: m(1, 3), l: Math.max(260, c[2] - c[0]), a: Math.max(260, c[3] - c[1]), max: v[0].fase === 3 ? 2.6 : 2.2 };
  }
  function quadroAbertura(agora) {
    if (pausado || pronto) return;
    const dt = agora - ultimo; relogio += dt; ultimo = agora;
    const claro = lampada(relogio);
    cimaTela.style.opacity = claro;
    sala($('prova'), REF, claro);
    avancarPintura(Math.min(relogio, PINTADO));
    const p = roteiro[Math.min(feito, roteiro.length - 1)], recuo = relogio >= PINTADO;
    const nome = relogio < TEMPO.acender ? 'A lâmpada acende' : recuo ? 'Pronta' : NOMES_FASE[p.fase - 1];
    if ($('fase').textContent !== nome) $('fase').textContent = nome;
    if (!calma) cena.camera($('cavalete'), $('folha'), recuo || relogio < 900 ? null : enquadrar(relogio), dt);
    if (recuo) corpo.classList.add('recuando');
    $('progresso').style.transform = `scaleX(${Math.min(1, relogio / TOTAL)})`;
    if (relogio >= TOTAL) terminarAbertura(); else quadroRaf = requestAnimationFrame(quadroAbertura);
  }
  function iniciarAbertura(rever = false) {
    pararPercurso();
    pronto = false; pausado = false; relogio = 0; cache.clear(); calma = reduzido();
    if (est.comparar) comparar(false);
    lanterna(false);
    est.apagada = false; est.luz = REF; corpo.classList.remove('apagada', 'recuando', 'afinando');
    marcarPausa();
    $('legenda-prova').textContent = 'No cavalete'; $('legenda-luz').textContent = REF.nome;
    prepararAbertura();
    if (!rever && (reduzido() || pedido.has('pular'))) { corpo.dataset.estado = 'abertura'; return terminarAbertura(); }
    cimaTela.style.opacity = 0; sala($('prova'), REF, 0);
    corpo.dataset.estado = 'abertura';
    cena.acordar();
    ultimo = performance.now();
    quadroRaf = requestAnimationFrame(quadroAbertura);
  }
  function terminarAbertura() {
    if (pronto || !roteiro) return;
    cancelAnimationFrame(quadroRaf);
    avancarPintura(Infinity);
    pronto = true;
    cimaTela.style.opacity = '';
    cena.soltar($('cavalete')); corpo.classList.remove('recuando');
    corpo.dataset.estado = 'atelie';
    if (!curvas) {
      const { T, K } = Pintura, { w, regiao } = quadro;
      curvas = {};
      for (const [id, n] of Object.entries(NaturezaMorta.REGIOES)) {
        // média das tintas realmente depositadas na região, sem os pretos e contornos
        const pesos = quadro.pesosMedios((p) => regiao[p] === n && w[p * K + T.preto] < 13000 && w[p * K + T.cinza] < 33000);
        curvas[id] = Object.freeze({ pesos, r: Cor.mistura(pesos) });
      }
    }
    pintar(cima, REF); pintar(fixaTela.getContext('2d'), REF);
    sala($('prova'), REF); sala($('prova-fixa'), REF);
    escolher(est.regiao, false);
    irPara(0, false);
    cena.acordar(); aquecer();
  }
  function marcarPausa() { $('pausar').textContent = pausado ? 'Continuar' : 'Pausar'; $('pausar').setAttribute('aria-pressed', pausado); }
  function pausar(v) {
    if (pronto || pausado === v) return;
    pausado = v; marcarPausa();
    if (!v) { ultimo = performance.now(); quadroRaf = requestAnimationFrame(quadroAbertura); }
  }
  $('pausar').addEventListener('click', () => pausar(!pausado));
  $('pular').addEventListener('click', () => { terminarAbertura(); $('guia-titulo').focus({ preventScroll: true }); });
  $('rever').addEventListener('click', () => { iniciarAbertura(true); if (!pronto) { scrollTo({ top: 0 }); $('pausar').focus({ preventScroll: true }); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(true); });

  /* ---------- luz ---------- */
  function tela(luz) {
    if (!cache.has(luz.id)) {
      const c = document.createElement('canvas');
      c.width = quadro.L; c.height = quadro.A;
      quadro.acender(luz, c.getContext('2d'));
      cache.set(luz.id, c);
    }
    return cache.get(luz.id);
  }
  const pintar = (ctx, luz) => { ctx.globalAlpha = 1; ctx.drawImage(tela(luz), 0, 0); };
  function aquecer() { // prepara as outras luzes nos intervalos, para a troca ser imediata
    const ocioso = globalThis.requestIdleCallback || ((f) => setTimeout(f, 120));
    const resto = Cor.LUZES.filter((l) => !cache.has(l.id));
    const passo = () => { const l = resto.shift(); if (!pronto) return; if (l) { tela(l); ocioso(passo); } else viva ||= prepararViva(); };
    ocioso(passo);
  }
  // versão de meia resolução: acompanha o arraste quadro a quadro
  let viva = null, fino = 0;
  function prepararViva() { const q = quadro.reduzir(), c = document.createElement('canvas'); c.width = q.L; c.height = q.A; return { q, c, g: c.getContext('2d') }; }

  function mostrarLuz() {
    clearTimeout(fino); corpo.classList.remove('afinando');
    if (est.lanterna) pintar(baixo, REF); else baixo.drawImage(cimaTela, 0, 0);
    corpo.classList.toggle('apagada', est.apagada);
    if (est.apagada) { cima.fillStyle = '#050505'; cima.fillRect(0, 0, quadro.L, quadro.A); }
    else if (est.luz.id === 'afinada') quadro.acender(est.luz, cima); else pintar(cima, est.luz);
    cimaTela.classList.remove('surge', 'some');
    if (!reduzido() && !est.lanterna) { void cimaTela.offsetWidth; cimaTela.classList.add(est.apagada ? 'some' : 'surge'); }
    iluminarSala();
  }
  cimaTela.addEventListener('animationend', () => cimaTela.classList.remove('surge', 'some'));
  const ajudaDaLuz = document.querySelector('#prova figcaption .q');
  function iluminarSala() {
    sala($('prova'), est.lanterna && !est.apagada ? REF : est.luz, est.apagada ? 0.02 : 1);
    sala($('prova-fixa'), REF);
    $('legenda-luz').textContent = est.apagada ? 'Luz apagada' : est.lanterna ? `Branca, com lanterna: ${est.luz.nome.toLowerCase()}` : est.luz.nome;
    ajudaDaLuz.hidden = est.apagada || est.lanterna || est.luz !== REF; // a explicação é da branca de referência
    $('onda-nome').textContent = est.luz.id === 'afinada' && !est.apagada ? `${est.luz.onda} nm, ${nomeDe(est.luz.onda)}` : 'arraste';
    corpo.classList.toggle('afinada', est.luz.id === 'afinada');
  }
  function acender(id, anunciar = true) {
    const luz = typeof id === 'string' ? Cor.luzPorId(id) : id, mudou = luz !== est.luz || est.apagada;
    pararPercurso();
    est.luz = luz; est.apagada = false;
    for (const i of document.querySelectorAll('#luzes input')) i.checked = i.value === luz.id;
    if (mudou) mostrarLuz();
    atualizar();
    if (mudou && pronto) soltarRaios(700, 60);
    if (anunciar) avisar();
  }

  /* Lanterna: a luz escolhida cai só num círculo; fora dele continua a branca. Os dois lados são cores calculadas. */
  function apontar(x, y) {
    est.foco = [Math.max(0, Math.min(960, x)), Math.max(0, Math.min(1200, y))];
    cimaTela.style.setProperty('--lx', `${est.foco[0] / 9.6}%`); cimaTela.style.setProperty('--ly', `${est.foco[1] / 12}%`);
  }
  function lanterna(v) {
    if (est.lanterna === v) return;
    est.lanterna = v; corpo.classList.toggle('lanterna', v);
    $('lanterna').setAttribute('aria-pressed', v); $('lanterna').textContent = v ? 'Iluminar o quadro todo' : 'Usar como lanterna';
    document.querySelector('.afinar label').textContent = v ? 'Luz da lanterna' : 'Luz sobre todo o quadro';
    if (v) apontar(...REGIOES[est.regiao].ponto);
    cimaTela.classList.remove('surge', 'some');
    if (v && est.luz === REF) return acender('azul');
    mostrarLuz(); atualizar();
  }
  $('lanterna').addEventListener('click', () => { lanterna(!est.lanterna); $('aviso').textContent = est.lanterna ? 'Lanterna ligada. Mova o ponteiro ou o dedo sobre a pintura, ou escolha uma região.' : 'A luz volta a cair sobre o quadro todo.'; });
  const mirar = (e) => { if (!est.lanterna) return; const b = cimaTela.getBoundingClientRect(); apontar((e.clientX - b.left) / b.width * 960, (e.clientY - b.top) / b.height * 1200); };
  cimaTela.addEventListener('pointermove', mirar); cimaTela.addEventListener('pointerdown', mirar);

  /* A luz afinada: o quadro responde enquanto a pessoa arrasta. */
  // nomes aproximados: no espectro, uma cor passa à outra sem fronteira
  const nomeDe = (l) => [[450, 'violeta'], [485, 'azul'], [500, 'ciano'], [565, 'verde'], [590, 'amarelo'], [625, 'laranja'], [701, 'vermelho']].find(([x]) => l < x)[1];
  let pedida = null, ultimoRaio = 0;
  function afinar(l, doPercurso = false) {
    if (!pronto) return;
    if (!doPercurso) pararPercurso();
    const agendada = pedida !== null; pedida = l;
    if (!agendada) requestAnimationFrame(() => {
      const l = pedida; pedida = null;
      if (!pronto) return;
      viva ||= prepararViva();
      est.luz = Cor.feixe(l); est.apagada = false;
      corpo.classList.add('afinando'); corpo.classList.remove('apagada');
      for (const i of document.querySelectorAll('#luzes input')) i.checked = false;
      cimaTela.classList.remove('surge', 'some');
      viva.q.acender(est.luz, viva.g);
      cima.drawImage(viva.c, 0, 0, quadro.L, quadro.A);
      $('onda').value = l; trio.onda = l;
      iluminarSala(); atualizar();
      const agora = performance.now();
      if (agora - ultimoRaio > 260) { ultimoRaio = agora; soltarRaios(0, 9, 260); }
      clearTimeout(fino);
      fino = setTimeout(() => { if (est.luz.id === 'afinada' && !est.apagada) quadro.acender(est.luz, cima); corpo.classList.remove('afinando'); }, 170);
    });
  }
  let percurso = 0;
  function pararPercurso() { if (!percurso) return; cancelAnimationFrame(percurso); percurso = 0; $('percorrer').textContent = 'Percorrer o espectro'; }
  function percorrer() {
    if (percurso) return pararPercurso();
    const t0 = performance.now(), DUR = 13000; let anterior = 0;
    $('percorrer').textContent = 'Parar';
    const passo = (agora) => {
      const t = (agora - t0) / DUR;
      if (t >= 1 || document.hidden) { pararPercurso(); if (t >= 1) acender('referencia'); return; }
      // sem movimento: paradas fixas em vez de deslizar
      const l = reduzido() ? 430 + Math.floor(Math.max(0, t) * 9) * 30 : Math.round((424 + 252 * Math.max(0, t)) / 2) * 2;
      if (l !== anterior) { anterior = l; afinar(l, true); }
      percurso = requestAnimationFrame(passo);
    };
    percurso = requestAnimationFrame(passo);
  }
  $('percorrer').addEventListener('click', percorrer);
  function soltarRaios(atraso, n, dur) {
    if (!curvas || est.apagada) return;
    const c = { ponto: REGIOES[est.regiao].ponto, r: curvas[est.regiao].r, atraso, n, dur };
    cena.lancar({ ...c, folha: $('prova').querySelector('.cena'), luz: est.luz });
    if (est.comparar) cena.lancar({ ...c, folha: $('prova-fixa').querySelector('.cena'), luz: REF });
  }
  function aproximar() {
    if (!est.lanterna) cena.aproximar([...document.querySelectorAll('.prova:not([hidden]) .cena')], REGIOES[est.regiao].ponto, est.comparar ? 1.4 : 1.55);
    soltarRaios(500, 80, 2200);
  }
  function comparar(v) {
    est.comparar = v;
    $('prova-fixa').hidden = !v;
    $('cavalete').classList.toggle('dupla', v);
    corpo.classList.toggle('comparando', v);
    $('comparar').setAttribute('aria-pressed', v);
    $('comparar').textContent = v ? 'Retirar a prova fixa' : 'Fixar a referência ao lado';
    $('legenda-prova').textContent = v ? 'Prova em exame' : 'No cavalete';
    if (pronto) atualizar();
  }
  $('comparar').addEventListener('click', () => { comparar(!est.comparar); $('aviso').textContent = est.comparar ? 'Duas provas lado a lado: referência fixa à esquerda, luz escolhida à direita.' : 'Uma prova no cavalete.'; });

  /* ---------- região ---------- */
  function escolher(id, anunciar = true) {
    est.regiao = id;
    corpo.classList.remove('convite');
    document.querySelector(`#regioes input[value="${id}"]`).checked = true;
    if (est.lanterna) apontar(...REGIOES[id].ponto);
    atualizar();
    if (anunciar) { aproximar(); avisar(); }
  }
  function tocar(e) {
    if (!pronto) return;
    const b = e.currentTarget.getBoundingClientRect(), f = quadro.L / b.width;
    const n = quadro.regiaoEm((e.clientX - b.left) * f, (e.clientY - b.top) * f, Math.max(16, 12 * f));
    const id = Object.keys(NaturezaMorta.REGIOES).find((k) => NaturezaMorta.REGIOES[k] === n);
    if (id) escolher(id); else $('aviso').textContent = 'Aqui é papel e fundo. Toque na papoula, nas folhas, no pano ou na cerâmica.';
  }
  cimaTela.addEventListener('click', tocar);
  fixaTela.addEventListener('click', tocar);

  /* ---------- leitura ---------- */
  const valor = (c, luz) => Cor.mediaFaixa(c, luz);
  function atualizar() {
    if (!curvas) return;
    const { luz, regiao } = est, r = curvas[regiao].r, info = REGIOES[regiao];
    const afinada = luz.id === 'afinada', d = Cor.devolve(r, luz);
    const vista = est.apagada ? 'sem luz, sem cor' : afinada ? `volta ${pct(d)}` : info.ver[luz.id];
    $('leitura-titulo').textContent = `${info.nome}: ${vista}`;
    $('leitura-texto').textContent = est.apagada
      ? 'Nenhuma luz chega, então nenhuma volta. A curva do meio continua ali, igual: a tinta está pronta para a próxima lâmpada.'
      : !afinada ? TEXTO[regiao][luz.id](pct(d))
        : d < 0.2 ? `Em ${luz.onda} nm, esta superfície absorve quase tudo. Por isso ela escurece, e o papel continua claro.`
          : d < 0.5 ? `Em ${luz.onda} nm, uma parte da luz volta e a outra fica na superfície: um meio-tom.`
            : `Em ${luz.onda} nm, esta superfície devolve a maior parte da luz e fica quase tão clara quanto o papel.`;
    const cor = est.apagada ? '#050505' : Cor.css(r, luz);
    $('volta-cor').style.background = cor;
    trio.desenhar({
      luz, r, apagada: est.apagada, corVolta: cor, referencia: est.comparar && luz !== REF ? REF : null,
      nomes: {
        chega: `Luz que chega: ${est.apagada ? 'apagada' : luz.nome}, ${resumo(est.apagada ? null : luz.s)}`,
        reflete: `Refletância da região ${info.nome}: ${Cor.FAIXAS.map((f) => `${f.nome} ${pct(valor(r, f))}`).join(', ')}. Esta curva não muda com a luz.`,
        volta: `Luz que volta: ${resumo(est.apagada ? null : r.map((v, i) => v * luz.s[i]), luz.pico)}`
      }
    });
    function resumo(c) { return c ? Cor.FAIXAS.map((f) => `${f.nome} ${pct(valor(c, f) / luz.pico)}`).join(', ') : 'zero em todas as faixas'; }
    const f0 = est.apagada ? 0 : 1;
    $('tabela').replaceChildren(...Cor.FAIXAS.map((f) => {
      const tr = document.createElement('tr');
      const a = valor(luz.s, f) / luz.pico * f0, c = valor(r, f), v = valor(r.map((x, i) => x * luz.s[i]), f) / luz.pico * f0;
      tr.innerHTML = `<th scope="row">${f.nome}, ${f.de}–${f.ate} nm</th><td>${pct(a)}</td><td>${pct(c)}</td><td>${pct(v)}</td>`;
      return tr;
    }));
    $('luminancia').innerHTML = est.apagada ? 'Luminância: zero.' : `Luminância relativa${globalThis.Glossario.ajuda('luminancia')} desta região: ${dec(Cor.xyz(r, luz)[1], 0)} de 100. O 100 é um branco perfeito sob esta mesma luz. Sob a referência, são ${dec(Cor.xyz(r, REF)[1], 0)}.`;
    for (const b of $('pontos').children) b.setAttribute('aria-pressed', b.dataset.regiao === regiao);
    const [x, y] = info.ponto;
    alvoFixo.style.left = `${x / 9.6}%`; alvoFixo.style.top = `${y / 12}%`;
    lerOnda(trio.onda);
    if (PASSOS[est.passo].id === 'extra') desenharExtra();
    if (PASSOS[est.passo].id === 'fim') rotularFim();
  }
  function lerOnda(l) {
    const v = trio.marcar(l);
    $('onda').setAttribute('aria-valuetext', `${l} nanômetros, ${nomeDe(l)}: chegam ${pct(v.chega)}, reflete ${pct(v.reflete)}, voltam ${pct(v.volta)}`);
    $('onda-texto').textContent = `${l} nm, ${nomeDe(l)}: chegam ${pct(v.chega)}, a superfície reflete ${pct(v.reflete)}, voltam ${pct(v.volta)}.`;
  }
  trio.aoLer = (l) => { if (est.luz.id !== 'afinada') lerOnda(l); };
  trio.aoAfinar = (l) => afinar(l);
  $('onda').addEventListener('input', (e) => afinar(+e.target.value));
  $('onda').addEventListener('change', () => setTimeout(avisar, 60));
  function avisar() { $('aviso').textContent = `${est.apagada ? 'Luz apagada' : 'Luz: ' + est.luz.nome}. ${$('leitura-titulo').textContent}. ${$('leitura-texto').textContent}`; }

  /* ---------- extra: par metamérico ---------- */
  let quadroExtra, tintasExtra;
  function desenharExtra() {
    const c = $('amostras').getContext('2d'), [a, b] = Cor.AMOSTRAS;
    if (!quadroExtra) {
      // as duas amostras ocupam o lugar de duas tintas do quadro só neste canvas
      tintasExtra = Cor.TINTAS.map((t) => t.id === 'vermelho1' ? a : t.id === 'azul1' ? b : t);
      quadroExtra = new Pintura.Quadro(720, 380, 23);
      const faixa = (id, x0, x1) => {
        for (const [y, dx] of [[74, 0], [134, 14], [194, -8], [254, 10], [306, -4]]) {
          const g = quadroExtra.gesto({ pts: id === 'vermelho1' ? [[x1, y], [(x0 + x1) / 2, y + 5], [x0 + dx, y - 3]] : [[x0, y], [(x0 + x1) / 2, y - 4], [x1 + dx, y + 4]], larg: 78, rampa: [id], perfil: () => 1, seco: 0.5, cob: 1, cerdas: 22 });
          quadroExtra.depositar(g, 0, 1);
        }
      };
      faixa('vermelho1', 60, 360); faixa('azul1', 360, 660);
      // emenda limpa: cada lado recebe uma camada cheia perto do encontro
      for (const [id, x] of [['vermelho1', 300], ['azul1', 420]]) quadroExtra.depositar(quadroExtra.gesto({ pts: [[x, 48], [x, 332]], larg: 120, rampa: [id], perfil: () => 1, seco: 0, cob: 1, cerdas: 30 }), 0, 1);
      quadroExtra.relevo = quadroExtra.relevo.map((v) => Math.min(1, v + 0.05));
      Graficos.par($('par'), a.r, b.r);
    }
    if (est.apagada) { c.fillStyle = '#050505'; c.fillRect(0, 0, 720, 380); } else quadroExtra.acender(est.luz, c, 0, 0, 720, 380, tintasExtra);
    const d = Cor.deltaE(a.r, b.r, est.luz);
    $('extra-texto').innerHTML = est.apagada ? 'Acenda uma lâmpada para comparar as amostras.'
      : d < 1 ? `Sob a ${est.luz.id === 'afinada' ? 'luz ' + est.luz.curto : est.luz.nome.toLowerCase()}, a diferença calculada${globalThis.Glossario.ajuda('diferenca')} é ${dec(d)}: o modelo não separa uma da outra, embora as curvas abaixo sejam diferentes.`
        : `Sob a luz ${est.luz.curto.toLowerCase()}, a diferença calculada${globalThis.Glossario.ajuda('diferenca')} sobe para ${dec(d)}. Esta lâmpada pesa faixas em que as duas curvas não coincidem.`;
  }

  /* ---------- guia ---------- */
  const botao = (txt, f, classe = 'botao') => { const b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = txt; b.addEventListener('click', f); return b; };
  function rotularFim() {
    const b = $('guia-extra').querySelector('button');
    if (b) b.textContent = est.apagada ? 'Acender de novo' : 'Apagar a luz';
    $('guia-texto').textContent = est.apagada ? 'No escuro, o quadro não envia cor nenhuma, e as tintas continuam no papel. Fique à vontade para acender outra lâmpada.' : PASSOS.at(-1).texto;
  }
  function irPara(i, focar = true) {
    pararPercurso();
    est.passo = Math.max(0, Math.min(PASSOS.length - 1, i));
    const p = PASSOS[est.passo], cx = $('guia-extra');
    $('guia-conta').textContent = `${est.passo + 1} de ${PASSOS.length}`;
    $('guia-titulo').textContent = p.titulo;
    $('guia-texto').innerHTML = globalThis.Glossario.marcar(p.texto || ''); $('guia-texto').hidden = !p.texto;
    cx.replaceChildren();
    $('voltar').disabled = est.passo === 0;
    $('avancar').hidden = est.passo === PASSOS.length - 1;
    $('avancar').textContent = PASSOS[est.passo + 1]?.id === 'extra' ? 'Ver o extra' : 'Avançar';
    $('extra').hidden = p.id !== 'extra'; $('leitura').hidden = p.id === 'extra';
    corpo.classList.toggle('convite', p.id === 'observar');
    if (p.previsao) previsao(p, cx);
    if (p.id === 'fim') {
      lanterna(false);
      cx.append(botao('Apagar a luz', () => { est.apagada = !est.apagada; mostrarLuz(); atualizar(); avisar(); }));
      const b = botao('Abrir a sala dos prismas', () => $('ir-prismas').click()); b.style.marginLeft = '10px'; cx.append(b);
    }
    if (p.id === 'extra' && est.comparar) comparar(false);
    if (p.luz) acender(p.luz, false); else if (est.apagada && p.id !== 'fim') acender(est.luz, false); else atualizar();
    if (focar) $('guia-titulo').focus({ preventScroll: innerWidth > 900 });
  }
  function previsao(p, cx) {
    const q = p.previsao, resposta = est.previsoes[p.id];
    if (resposta?.testada) return resultado(p, cx);
    // a pergunta começa sob a referência, com a região em vista
    if (est.comparar) comparar(false);
    lanterna(false);
    acender('referencia', false); escolher(q.regiao, false);
    const fs = document.createElement('fieldset'); fs.className = 'opcoes';
    const lg = document.createElement('legend'); lg.textContent = q.pergunta; fs.append(lg);
    const testar = botao(q.acao, () => {
      est.previsoes[p.id].testada = true;
      lanterna(false); comparar(true); acender(q.luz, false); escolher(q.regiao, false); lerOnda(q.onda); aproximar();
      resultado(p, cx);
      $('aviso').textContent = cx.textContent;
      if (innerWidth <= 900) $('cavalete').scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth', block: 'start' });
      else $('guia-titulo').focus({ preventScroll: true });
    });
    testar.disabled = !resposta;
    q.opcoes.forEach((t, i) => {
      const l = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span');
      r.type = 'radio'; r.name = p.id; r.value = i; r.checked = resposta?.i === i; s.textContent = t;
      r.addEventListener('change', () => { est.previsoes[p.id] = { i, testada: false }; testar.disabled = false; });
      l.append(r, s); fs.append(l);
    });
    cx.append(fs, testar);
  }
  function resultado(p, cx) {
    const q = p.previsao, { i } = est.previsoes[p.id];
    const d = document.createElement('div'); d.className = 'resultado';
    const ps = [['Você previu: ', q.opcoes[i] + '.'], ['', q.volta[i]], ['', q.porque(...[q.regiao, 'ceramica'].map((g) => pct(Cor.devolve(curvas[g].r, Cor.luzPorId(q.luz)))))]];
    for (const [f, t] of ps) { const e = document.createElement('p'); if (f) { const b = document.createElement('b'); b.textContent = f; e.append(b); } e.append(t); d.append(e); }
    cx.replaceChildren(d, botao('Prever de novo', () => { est.previsoes[p.id] = undefined; cx.replaceChildren(); previsao(p, cx); cx.querySelector('input').focus(); }, 'texto'));
  }
  $('avancar').addEventListener('click', () => irPara(est.passo + 1));
  $('voltar').addEventListener('click', () => irPara(est.passo - 1));

  $('recolher').addEventListener('click', () => {
    const r = document.querySelector('.sala').classList.toggle('recolhido');
    $('recolher').setAttribute('aria-expanded', !r);
    $('recolher').textContent = r ? 'Abrir o caderno' : 'Recolher o caderno';
  });
  $('ir-prismas').addEventListener('click', (e) => {
    if (reduzido() || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    e.preventDefault(); corpo.classList.add('saindo'); setTimeout(() => { if (globalThis.CentralPwaNav) globalThis.CentralPwaNav.navigate('prismas.html'); else location.assign('prismas.html'); }, 850);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) corpo.classList.remove('saindo'); });
  $('abrir-sobre').addEventListener('click', () => { pausar(true); $('sobre').showModal(); });
  $('sobre').addEventListener('click', (e) => { if (e.target === $('sobre')) $('sobre').close(); });

  /* ---------- montagem ---------- */
  for (const l of Cor.LUZES) {
    const lb = document.createElement('label'), i = document.createElement('input'), am = document.createElement('i');
    i.type = 'radio'; i.name = 'luz'; i.value = l.id; i.checked = l === REF; i.setAttribute('aria-label', l.nome);
    i.addEventListener('change', () => acender(l.id));
    i.addEventListener('click', () => { if (est.apagada) acender(l.id); });
    am.style.setProperty('--amostra', Cor.css(Cor.TINTAS[0].r, l)); am.append(Graficos.miniatura(l));
    lb.title = `${l.nome} (${l.nota})`; lb.append(i, am, l.curto);
    $('luzes').append(lb);
  }
  for (const [id, g] of Object.entries(REGIOES)) {
    const lb = document.createElement('label'), i = document.createElement('input');
    i.type = 'radio'; i.name = 'regiao'; i.value = id; i.addEventListener('change', () => escolher(id));
    lb.append(i, g.nome); $('regioes').append(lb);
    const b = botao('', () => escolher(id), ''), s = document.createElement('span');
    s.textContent = g.nome; b.dataset.regiao = id; b.setAttribute('aria-label', g.nome); b.append(s);
    b.style.left = `${g.ponto[0] / 9.6}%`; b.style.top = `${g.ponto[1] / 12}%`;
    $('pontos').append(b);
  }
  // faixa do espectro sob os gráficos: apoio visual, as faixas também têm nome e número
  const espectro = `linear-gradient(90deg, ${Array.from({ length: 31 }, (_, k) => `rgb(${globalThis.Encenacao.corOnda(400 + k * 10, 0.05).map((v) => Math.round(v * (0.45 + 0.4 * Math.sin(Math.PI * (k + 3) / 36)))).join(' ')})`).join(',')})`;
  corpo.style.setProperty('--espectro', espectro);

  globalThis.Atelie = { estado: est, get quadro() { return quadro; }, get curvas() { return curvas; }, get pronto() { return pronto; }, get relogio() { return relogio; }, acender, afinar, percorrer, escolher, comparar, irPara };

  /* ---------- entrada ---------- */
  const guardar = (v) => { try { localStorage.setItem('a-cor-que-nao-existe.movimento', v); } catch (_) { /* sem armazenamento, vale só nesta visita */ } };
  const bloquear = (v) => { document.querySelector('.topo').inert = v; document.querySelector('.sala').inert = v; };
  function entrar(comMovimento) {
    $('reduzido').checked = !comMovimento; guardar(comMovimento ? 'sim' : 'nao');
    bloquear(false); $('entrada').classList.add('saindo'); setTimeout(() => $('entrada').remove(), comMovimento ? 1400 : 0);
    iniciarAbertura(); aplicarMovimento();
    (pronto ? $('guia-titulo') : $('pular')).focus({ preventScroll: true });
  }
  $('reduzido').addEventListener('change', () => guardar(reduzido() ? 'nao' : 'sim'));
  let escolha = null; try { escolha = localStorage.getItem('a-cor-que-nao-existe.movimento'); } catch (_) { /* idem */ }
  if (pedido.has('entrar') && escolha) entrar(escolha === 'sim'); // veio do menu: a pergunta já foi respondida
  else if (pedido.has('pular')) {
    if (escolha) $('reduzido').checked = escolha === 'nao';
    $('entrada').remove(); iniciarAbertura(); aplicarMovimento();
  } else {
    bloquear(true); $('entrada-nota').hidden = !consultaMov.matches;
    $('entrar').addEventListener('click', () => entrar(true));
    $('entrar-calmo').addEventListener('click', () => entrar(false));
  }
  if (pronto) { // ligação direta, útil em aula: ?pular&luz=verde&regiao=papoula&comparar
    if (REGIOES[pedido.get('regiao')]) escolher(pedido.get('regiao'), false);
    if (Cor.luzPorId(pedido.get('luz'))) { irPara(1, false); acender(pedido.get('luz'), false); }
    if (pedido.has('comparar')) comparar(true);
  }
})();
