// Ferramentas usadas por todo o jogo: html``, sorteio, ícones, som e voz.
(() => {
  'use strict';
  const EB = (window.EB = window.EB || {});
  const { createElement } = React;

  /* ---------- html``: escreve telas como HTML, sem etapa de compilação ---------- */
  const memoria = new Map();
  const NOMES = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', maxlength: 'maxLength', autofocus: 'autoFocus' };
  // Cada valor ${x} vira a marca «n» enquanto o texto é analisado.
  const MARCA = /(«\d+»)/;

  const partes = texto => texto.split(MARCA).filter(Boolean).map(p => (p[0] === '«' && p.endsWith('»') ? { v: +p.slice(1, -1) } : p));

  function limparEspacos(t) {
    if (!t.includes('\n')) return t;
    const linhas = t.split('\n');
    return linhas.map((l, i) => {
      if (i) l = l.trimStart();
      if (i < linhas.length - 1) l = l.trimEnd();
      return l;
    }).filter(Boolean).join(' ');
  }

  function analisar(textos) {
    const fonte = textos.reduce((s, t, i) => s + (i ? '«' + (i - 1) + '»' : '') + t, '');
    const raiz = { filhos: [] };
    const pilha = [raiz];
    const etiqueta = /<!--[\s\S]*?-->|<[/][^>]*>|<(?:[^<>"]|"[^"]*")+>|[^<]+/g;
    let m;
    while ((m = etiqueta.exec(fonte))) {
      const t = m[0];
      const topo = pilha[pilha.length - 1];
      if (t.startsWith('<!--')) continue;
      if (t.startsWith('</')) { pilha.pop(); continue; }
      if (t[0] !== '<') {
        const limpo = limparEspacos(t);
        if (limpo) topo.filhos.push(...partes(limpo));
        continue;
      }
      const fecha = t.endsWith('/>');
      const miolo = t.slice(1, fecha ? -2 : -1);
      const nome = /^(«\d+»|[^\s]*)/.exec(miolo)[0];
      const no = { tag: nome ? partes(nome)[0] : '', props: [], filhos: [] };
      const atributo = /[.]{3}«(\d+)»|([^\s=]+)(?:=("[^"]*"|[^\s]+))?/g;
      const resto = miolo.slice(nome.length);
      let a;
      while ((a = atributo.exec(resto))) {
        if (a[1] !== undefined) { no.props.push({ espalha: +a[1] }); continue; }
        const bruto = a[3];
        no.props.push({ nome: a[2], valor: bruto === undefined ? true : partes(bruto[0] === '"' ? bruto.slice(1, -1) : bruto) });
      }
      topo.filhos.push(no);
      if (!fecha) pilha.push(no);
    }
    if (pilha.length !== 1) throw new Error('html`` com etiqueta sem fechar: ' + fonte.slice(0, 160));
    return raiz.filhos;
  }

  function montar(no, valores) {
    if (typeof no === 'string') return no;
    if (no.v !== undefined) return valores[no.v];
    const tag = typeof no.tag === 'object' ? valores[no.tag.v] : no.tag || React.Fragment;
    const props = {};
    for (const p of no.props) {
      if (p.espalha !== undefined) { Object.assign(props, valores[p.espalha]); continue; }
      // "class" vira className só em etiquetas de verdade; componentes recebem o nome como foi escrito
      const v = p.valor, nome = typeof tag === 'string' ? NOMES[p.nome] || p.nome : p.nome;
      if (v === true) props[nome] = true;
      else if (v.length === 1 && typeof v[0] === 'object') props[nome] = valores[v[0].v];
      else props[nome] = v.map(x => (typeof x === 'object' ? (valores[x.v] === false ? '' : valores[x.v] ?? '') : x)).join('');
    }
    return createElement(tag, props, ...no.filhos.map(f => montar(f, valores)));
  }

  EB.html = (textos, ...valores) => {
    let arvore = memoria.get(textos);
    if (!arvore) memoria.set(textos, (arvore = analisar(textos)));
    const saida = arvore.map(n => montar(n, valores));
    return saida.length === 1 ? saida[0] : createElement(React.Fragment, null, ...saida);
  };
  const html = EB.html;

  /* ---------- sorteio, cores e formatos ---------- */
  const semente = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  EB.sorteador = s => {
    let a = semente(s);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  EB.embaralhar = (lista, s = Math.random()) => {
    const r = EB.sorteador(s), l = lista.slice();
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  };
  // Embaralha os blocos de uma frase sem deixar o primeiro já no lugar.
  EB.embaralharFrase = (palavras, s) => {
    const blocos = palavras.map((word, id) => ({ word, id }));
    for (let i = 0; i < 30; i++) {
      const l = EB.embaralhar(blocos, s + '#' + i);
      if (l[0].word !== palavras[0]) return l;
    }
    return blocos.reverse();
  };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  EB.mistura = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  EB.alfa = (c, a) => 'rgba(' + rgb(c).join(',') + ',' + a + ')';
  // Data local. O jogo antigo usava a hora de Londres e virava o dia às 21h no Brasil.
  EB.hoje = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  EB.num = n => Math.round(n).toLocaleString('pt-BR');

  /* ---------- ícones de traço único ---------- */
  const TRACOS = {
    voltar: 'M15 5l-7 7 7 7', avancar: 'M9 5l7 7-7 7', fechar: 'M6 6l12 12M18 6L6 18', certo: 'M5 12.5l4.5 4.5L19 7.5', menu: 'M4 7h16M4 12h16M4 17h10',
    som: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', mudo: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
    cadeado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', espada: 'M20 4l-10.5 10.5M20 4h-4.5l-8 8M20 4v4.5l-8 8M6 12.5l5.500 5.500M8.500 15.500L4 20', fala: 'M4 5h16v11H11l-4.500 4v-4H4z',
    olho: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', elo: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1',
    traduz: 'M3.5 6h9M8 4v2M5 14c3-1.5 5-4 5.500-8M5.500 8.500c1 2 3 4 5 5M12 20l4-9.500L20 20M13.500 17h5', repetir: 'M19.500 10a8 8 0 1 0 .3 4.500M20 4.500V10h-5.500',
    coracao: 'M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z', escudo: 'M12 3.500l7.500 2.500v5.500c0 4.500-3 7.500-7.500 9-4.500-1.500-7.500-4.500-7.500-9V6z',
    raio: 'M13.500 3L6 13.500h5L10.500 21 18 10.500h-5z', relogio: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 2', frasco: 'M9.500 4h5M10.500 4v5.500L6 18a1.700 1.700 0 0 0 1.500 2.500h9A1.700 1.700 0 0 0 18 18l-4.500-8.500V4M8 15h8',
    livro: 'M12 6.500C10 5 7 4.500 4 5v13c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500v13', mochila: 'M7 9a5 5 0 0 1 10 0v11H7zM9.500 5V3.500h5V5M9.500 13.500h5V20',
    pessoa: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20c.800-4 3.700-6 7.500-6s6.700 2 7.500 6', medalha: 'M12 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM8.500 11L5.500 4h4L12 9.500 14.500 4h4l-3 7',
    placar: 'M5 20v-7h4v7M10 20V5h4v15M15 20V10h4v10', ajuste: 'M4 7h9M17 7h3M15 5v4M4 12h3M11 12h9M9 10v4M4 17h11M19 17h1M17 15v4', mapa: 'M9 5L3.500 7v12.500L9 17.500l6 2 5.500-2V5L15 7zM9 5v12.500M15 7v12.500',
    loja: 'M4.500 10.500V20h15v-9.500M3.500 9.500L5.500 4h13l2 5.500a2.800 2.800 0 0 1-5.700 0 2.800 2.800 0 0 1-5.600 0 2.800 2.800 0 0 1-5.700 0z', jogo: 'M8 7h8a5 5 0 0 1 5 5.500c-.300 4-3.500 6-5.500 3l-1-1.500h-5l-1 1.500c-2 3-5.200 1-5.500-3A5 5 0 0 1 8 7zM8 10v3.500M6.200 11.700h3.600M16 10.300v.100M17.800 12.700v.100',
    porta: 'M6 20V4h12v16M4 20h16M14.500 12v.100', estrela: 'M12 3.500l2.600 5.700 6.200.700-4.600 4.200 1.300 6.100L12 17.100l-5.500 3.100 1.300-6.100-4.600-4.200 6.200-.700z', caderno: 'M7 4h11v16H7zM4.500 8H8M4.500 12H8M4.500 16H8M11 9h4M11 13h4', lapis: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
    guarda: 'M3.500 13a8.500 8.500 0 0 1 17 0zM12 4.500V3M12 13v5.500a2 2 0 0 1-4 0', chave: 'M8 6.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11.500 12.500L20 18M16.500 15.700l-1.500 2.500', fragmento: 'M12 3l6 7-6 11-6-11zM6 10h12M12 3v18', moeda: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8l3 4-3 4-3-4z',
    cima: 'M12 19V5M6 11l6-6 6 6', baixo: 'M12 5v14M6 13l6 6 6-6', esquerda: 'M19 12H5M11 6l-6 6 6 6', direita: 'M5 12h14M13 6l6 6-6 6', ouvido: 'M7 9.500a5.500 5.500 0 1 1 11 0c0 3.500-3.500 4-3.500 7a3.300 3.300 0 0 1-6 1.800M10 9.500a2.500 2.500 0 0 1 5 0c0 1.500-1.500 2-2 3', pausa: 'M8.500 5v14M15.500 5v14',
  };
  EB.Icone = ({ nome, class: c = '' }) => html`<svg class="icone ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d=${TRACOS[nome] || TRACOS.fragmento} /></svg>`;

  /* ---------- som: um único AudioContext para o jogo inteiro ---------- */
  let ctx, saidaSfx, saidaMusica, relogio, proxima = 0, passo = 0, tema = 'neon', vol = { music: 35, sfx: 65 };

  function aplicarVolume() {
    if (!ctx) return;
    saidaSfx.gain.setTargetAtTime((vol.sfx / 100) * 0.5, ctx.currentTime, 0.05);
    saidaMusica.gain.setTargetAtTime((vol.music / 100) * 0.34, ctx.currentTime, 0.6);
  }
  function acordar() {
    if (!ctx) {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      if (!Contexto) return null;
      try { ctx = new Contexto(); } catch { return null; }
      saidaSfx = ctx.createGain();
      saidaMusica = ctx.createGain();
      saidaMusica.gain.value = 0;
      saidaSfx.connect(ctx.destination);
      saidaMusica.connect(ctx.destination);
      aplicarVolume();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function nota(f, quando, dura, { tipo = 'sine', g = 0.3, ataque = 0.008, alvo = saidaSfx, ate } = {}) {
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, quando);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, quando + dura);
    v.gain.setValueAtTime(0.0001, quando);
    v.gain.exponentialRampToValueAtTime(g, quando + ataque);
    v.gain.exponentialRampToValueAtTime(0.0001, quando + dura);
    o.connect(v).connect(alvo);
    o.start(quando);
    o.stop(quando + dura + 0.05);
  }
  const EFEITOS = {
    clique: t => nota(620, t, 0.07, { g: 0.12, ate: 760 }),
    bloco: t => { nota(392, t, 0.12, { tipo: 'triangle', g: 0.2 }); nota(784, t, 0.05, { g: 0.06 }); },
    certo: t => [523.25, 659.25, 783.99].forEach((f, i) => nota(f, t + i * 0.07, 0.35, { tipo: 'triangle', g: 0.22 })),
    erro: t => { nota(233, t, 0.22, { tipo: 'triangle', g: 0.22, ate: 196 }); nota(277, t, 0.22, { g: 0.08, ate: 220 }); },
    golpe: t => { nota(180, t, 0.18, { tipo: 'square', g: 0.09, ate: 60 }); nota(880, t + 0.02, 0.22, { tipo: 'triangle', g: 0.16, ate: 1320 }); },
    dano: t => nota(150, t, 0.28, { tipo: 'sawtooth', g: 0.12, ate: 55 }),
    vitoria: t => [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, t + i * 0.11, 0.7, { tipo: 'triangle', g: 0.2 })),
    moeda: t => { nota(987, t, 0.09, { g: 0.14 }); nota(1318, t + 0.07, 0.28, { g: 0.14 }); },
    pagina: t => nota(300, t, 0.16, { g: 0.09, ate: 460 }),
  };
  // Música: acordes lentos com uma melodia pentatônica sorteada, um tema por região.
  const TEMAS = {
    neon: { acordes: [[146.8, 220, 277.2, 329.6], [123.5, 185, 246.9, 293.7], [98, 146.8, 246.9, 293.7], [110, 164.8, 220, 277.2]], escala: [587.3, 659.3, 740, 880, 987.8], pulso: 3.6 },
    whisper: { acordes: [[130.8, 196, 246.9, 329.6], [110, 164.8, 220, 261.6], [87.3, 174.6, 220, 329.6], [98, 146.8, 246.9, 293.7]], escala: [523.3, 587.3, 659.3, 784, 880], pulso: 4.4 },
    clockwork: { acordes: [[110, 164.8, 220, 261.6], [87.3, 130.8, 220, 261.6], [98, 146.8, 196, 246.9], [82.4, 164.8, 207.7, 246.9]], escala: [440, 523.3, 587.3, 659.3, 784], pulso: 3.2 },
  };
  function agendar() {
    if (!ctx || vol.music <= 0 || document.hidden) return;
    const T = TEMAS[tema];
    if (proxima < ctx.currentTime) proxima = ctx.currentTime + 0.1;
    while (proxima < ctx.currentTime + 1.5) {
      T.acordes[passo % 4].forEach((f, i) => nota(f, proxima + i * 0.05, T.pulso * 1.5, { tipo: i ? 'sine' : 'triangle', g: 0.13, ataque: T.pulso * 0.45, alvo: saidaMusica }));
      for (let k = 0; k < 4; k++) if (Math.random() < 0.42) nota(T.escala[Math.floor(Math.random() * 5)], proxima + (k * T.pulso) / 4, 1.7, { g: 0.075, ataque: 0.02, alvo: saidaMusica });
      proxima += T.pulso;
      passo++;
    }
  }
  EB.som = {
    tocar(nome) {
      if (vol.sfx <= 0 || !acordar()) return;
      try { EFEITOS[nome]?.(ctx.currentTime + 0.005); } catch { /* áudio indisponível */ }
    },
    volume(s) { vol = { music: s.music, sfx: s.sfx }; aplicarVolume(); },
    tema(t) { if (TEMAS[t]) tema = t; },
    iniciar() { if (acordar() && !relogio) { relogio = setInterval(agendar, 500); agendar(); } },
  };

  /* ---------- voz em inglês ---------- */
  const temVoz = 'speechSynthesis' in window;
  let vozes = [];
  if (temVoz) {
    const ler = () => { vozes = speechSynthesis.getVoices(); };
    ler();
    speechSynthesis.addEventListener?.('voiceschanged', ler);
  }
  EB.voz = {
    existe: s => temVoz && s.voice > 0,
    falar(texto, s, { devagar = false, aoFim } = {}) {
      if (!EB.voz.existe(s)) { aoFim?.(); return false; }
      speechSynthesis.cancel();
      const f = new SpeechSynthesisUtterance(texto.replace(/(_ ?)+/g, ' blank ').replace(/[“”‘…]/g, ''));
      f.lang = 'en-US';
      f.rate = s.slowVoice || devagar ? 0.65 : 0.9;
      f.volume = s.voice / 100;
      f.voice = vozes.find(v => /^en-US/i.test(v.lang)) || vozes.find(v => /^en/i.test(v.lang)) || null;
      f.onend = f.onerror = () => aoFim?.();
      speechSynthesis.speak(f);
      return true;
    },
    calar() { if (temVoz) speechSynthesis.cancel(); },
  };

  // Temporizadores que morrem junto com a tela que os criou.
  EB.useRelogio = () => {
    const vivos = React.useRef(new Set());
    React.useEffect(() => {
      const v = vivos.current;
      return () => { v.forEach(clearTimeout); v.clear(); EB.voz.calar(); };
    }, []);
    return React.useCallback((f, ms) => {
      const id = setTimeout(() => { vivos.current.delete(id); f(); }, ms);
      vivos.current.add(id);
      return id;
    }, []);
  };
})();
