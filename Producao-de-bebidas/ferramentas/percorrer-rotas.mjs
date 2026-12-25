// Aluno automático: percorre as rotas inteiras seguindo o passo a passo da aula, sem navegador.
//   npm run rotas              verifica se todas as etapas podem ser concluídas só com o guia
//   npm run rotas -- --gravar  também regrava src/rotas/demos_estados.js (lotes da exploração livre)
//   npm run rotas -- cerveja   limita a uma rota e mostra cada passo
//   npm run rotas -- --saltos  entra direto em cada etapa (exploração livre), revê etapas prontas e reabre a aula salva
//   npm run rotas -- --erros=5 repete cada rota 5 vezes com um aluno que mexe onde não deve
import fs from 'node:fs';

const nada = () => {};
const ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'measureText' ? () => ({ width: 40 }) : /^create(Linear|Radial|Conic)Gradient$/.test(String(k)) ? () => ({ addColorStop: nada })
  : /ImageData$/.test(String(k)) ? (w = 1, h = 1, c, d) => ({ width: c ?? w, height: d ?? h, data: new Uint8ClampedArray((c ?? w) * (d ?? h) * 4 || 4) }) : nada), set: (o, k, v) => { o[k] = v; return true; } });
const memoria = new Map();
Object.assign(globalThis, {
  window: globalThis, devicePixelRatio: 1, addEventListener: nada, removeEventListener: nada, requestAnimationFrame: nada,
  matchMedia: () => ({ matches: false, addEventListener: nada }),
  localStorage: { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, String(v)), removeItem: (k) => memoria.delete(k) },
  document: { hidden: true, addEventListener: nada, removeEventListener: nada, documentElement: { classList: { toggle: nada, contains: () => false }, style: {} }, body: { classList: { contains: () => false } },
    createElement: () => ({ width: 300, height: 150, style: {}, getContext: () => ctx2d, addEventListener: nada, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener: nada }) },
});

const { App } = await import('../src/app/app.js');
const { ROTAS } = await import('../src/rotas/indice.js');
const { passoDoFilme } = await import('../src/ui/piloto.js');
const { executarPasso, medirDireto } = await import('../src/ui/passos.js');

const args = process.argv.slice(2), gravar = args.includes('--gravar'), rotas = args.filter((a) => !a.startsWith('--'));
const detalhar = rotas.length > 0;
const CASOS = [...ROTAS.map((r) => ({ id: r.id })), { id: 'vinho', opcoes: { tipo: 'branco' } }, { id: 'vinho', opcoes: { tipo: 'rose' } }].filter((c) => !detalhar || rotas.includes(c.id));

const motorFalso = () => ({ montarEstacao(e) { this.estacao = e; }, descartarEstacao: nada, focarObjeto: nada, irPara: nada, desejo: null });

export async function percorrer({ id, opcoes }, { modo = 'guiado', aoEntrar = nada, sorte = null, de = 0, ate, app = new App(motorFalso()) } = {}) {
  const problemas = [], consultas = [];
  app.modo = modo;
  app.on((tipo, d) => { if (tipo === 'aviso') problemas.push(`${app.etapa?.id}: aviso "${d.texto}"`); });
  // Anota quais leituras de etapas anteriores cada etapa consulta: elas precisam acompanhar o lote de demonstração.
  const buscar = app.ensaiosDe.bind(app);
  app.ensaiosDe = (q = {}) => {
    const r = buscar(q);
    for (const e of r) if (e.etapaId !== app.etapa.id) (consultas[app.etapaIdx] ??= new Map()).set(`${e.ponto}|${e.tipo}`, e);
    return r;
  };
  if (!app.lote) await app.iniciarRota(id, { opcoes, etapa: de });
  const total = ate ?? app.rotaMod.etapas.length;
  let voltas = 0;
  for (let i = de; i < total; i++) {
    await aoEntrar(app, i, problemas);
    let anterior = '', iguais = 0, passos = 0, esperou = 0;
    for (;;) {
      const p = passoDoFilme(app);
      if (!p.espera && ++passos > 900) { problemas.push(`${app.etapa.id}: passou de 900 passos em "${p?.texto}"`); return { app, problemas, consultas, ate: i }; }
      if (p.proxima) break;
      if (p.refazer != null) {
        if (++voltas > 25) { problemas.push(`${app.etapa.id}: refazer sem fim: "${p.texto}"`); return { app, problemas, consultas, ate: i, voltas }; }
        if (detalhar) console.log(`   ${app.etapa.id}: REFAZER ${p.texto}`);
        i = p.refazer;
        await app.refazerEtapa(i);
        anterior = ''; passos = esperou = 0;
        continue;
      }
      if (sorte && sorte() < (p.espera ? .015 : .07)) { baguncar(app, sorte); continue; }
      const chave = JSON.stringify([p.maquina, p.id, p.ponto, p.instr, p.amostra, p.horas, p.decisao, p.texto]);
      iguais = chave === anterior && !p.horas ? iguais + 1 : 0;
      if (chave !== anterior && detalhar && !p.espera) console.log(`   ${app.etapa.id}: ${p.texto}${p.porque ? `  (${p.porque})` : ''}`);
      anterior = chave;
      if (p.espera) {
        if (!app.estacao.ativo?.()) { problemas.push(`${app.etapa.id}: o guia manda esperar, mas nada está ligado: "${p.texto}"`); return { app, problemas, consultas, ate: i }; }
        if (!(p.restaMin >= 0)) problemas.push(`${app.etapa.id}: espera sem previsão de tempo: "${p.texto}"`);
        app.acel = Math.min(3600, Math.max(60, (p.restaMin || 1) * 60));
        app.quadro({ t: 0, dt: .05, frame: 0 });
        if (++esperou > 800) { problemas.push(`${app.etapa.id}: espera sem fim: "${p.texto}"`); return { app, problemas, consultas, ate: i }; }
        continue;
      }
      if (iguais > 2) { problemas.push(`${app.etapa.id}: passo não resolve nada: "${p.texto}"`); return { app, problemas, consultas, ate: i }; }
      if (p.fazer) p.fazer();
      else if (p.instr) { if (!medirDireto(app, app.amostras.find((a) => a.id === p.amostra), p.ensaio)) problemas.push(`${app.etapa.id}: sem leitura para ${p.ensaio}`); }
      else if (p.decisao) {
        const d = app.etapa.decisao, o = d.opcoes.find((x) => x.id === p.resposta) ?? d.opcoes[0], r = o.aplicar(app) || {};
        if (p.resposta && o.id !== p.resposta) problemas.push(`${app.etapa.id}: resposta "${p.resposta}" não existe`);
        if (r.certo === false) problemas.push(`${app.etapa.id}: seguindo o guia, a decisão saiu errada: ${r.texto}`);
        app.decidir({ opcaoId: o.id, opcaoLabel: o.label, consequencia: r.texto, certo: r.certo ?? null, aceita: r.aceita !== false });
      } else if (!executarPasso(app, p)) problemas.push(`${app.etapa.id}: não consegui fazer "${p.texto}"`);
    }
    const etapa = app.etapa.id, r = app.concluirEtapa();
    if (!r.ok) { problemas.push(`${etapa}: o guia disse que terminou, mas não conclui: ${r.motivo}`); return { app, problemas, consultas, ate: i }; }
    if (i < total - 1) await app.irEtapa(i + 1);
  }
  return { app, problemas, consultas, ate: total };
}

/** Uma ação qualquer entre as que a tela permite, como faria quem está curioso ou distraído. */
function baguncar(app, sorte) {
  const um = (l) => l[Math.floor(sorte() * l.length)];
  const cs = app.estacao.maquinas.flatMap((m) => m.controles().map((c) => ({ m, c }))).filter(({ c }) => c.enabled !== false), dado = sorte();
  if (dado < .15 && app.estacao.tempo) { const h = um(app.estacao.tempo.botoes); if (detalhar) console.log(`   ~ avança ${h} h`); app.avancarTempo(h); return; }
  if (!cs.length) return;
  const { m, c } = um(cs);
  let v = null;
  if (c.tipo === 'toggle') v = !c.valor;
  else if (c.tipo === 'escolha') v = (([x]) => x)([um(c.opcoes)].flat());
  else if (c.tipo === 'slider') v = c.min + sorte() * (c.max - c.min);
  else if (c.tipo === 'dosagem') c.mudar(Math.round((c.valor || c.max * .05) * (.6 + sorte() * .7) * 10) / 10);
  if (detalhar) console.log(`   ~ mexe em ${m.id}/${c.id} = ${v ?? c.valor}`);
  c.acao(v);
}

const arredondar = (_, v) => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toPrecision(6)) : v);
if (process.argv[1]?.replaceAll('\\', '/').endsWith('percorrer-rotas.mjs')) {
  const ESTADOS = {}, erros = Number(args.find((a) => a.startsWith('--erros='))?.slice(8) ?? 0);
  let falhas = 0;
  const inicio = Number(args.find((a) => a.startsWith('--semente='))?.slice(10) ?? 1);
  for (let n = inicio; n < inicio + erros; n++) for (const caso of CASOS) {
    let s = n * 7919;
    const sorte = () => (s = (s * 48271) % 2147483647) / 2147483647;
    const nome = `${caso.id}${caso.opcoes ? ` ${caso.opcoes.tipo}` : ''} #${n}`;
    try {
      const { app, problemas, ate } = await percorrer(caso, { sorte });
      // Decisão errada e aviso são consequência justa de quem mexe onde não deve; beco sem saída não é.
      const becos = problemas.filter((x) => !/aviso "|decisão saiu errada|não consegui fazer/.test(x));
      falhas += becos.length;
      if (becos.length || detalhar) console.log(`${becos.length ? 'FALHA' : 'ok   '} ${nome}: ${ate}/${app.rotaMod.etapas.length}\n      ${becos.join('\n      ')}`);
    } catch (e) { falhas++; console.log(`FALHA ${nome}: ${e.stack.split('\n').slice(0, 4).join(' | ')}`); }
  }
  if (args.includes('--saltos')) {
    for (const caso of CASOS) {
      const nome = `${caso.id}${caso.opcoes ? ` ${caso.opcoes.tipo}` : ''}`, erradas = [];
      const meta = ROTAS.find((r) => r.id === caso.id), n = (await meta.carregar()).default.etapas.length;
      // 1) Exploração livre: cada etapa aberta sozinha precisa funcionar.
      for (let i = 0; i < n; i++) {
        const r = await percorrer(caso, { modo: 'livre', de: i, ate: i + 1 }).catch((e) => ({ problemas: [e.stack.split('\n').slice(0, 3).join(' | ')] }));
        erradas.push(...r.problemas.map((x) => `etapa ${i + 1} aberta direto: ${x}`));
      }
      // 2) Aula: em cada etapa, rever a primeira, mexer nela e voltar não pode mudar o lote; depois, fechar e reabrir.
      const foto = (a) => JSON.stringify([a.lote.props, a.estado.dados, a.amostras.length, a.ensaios.length, a.decisoes.length, a.tSim]);
      const meio = Math.floor(n / 2);
      const r = await percorrer(caso, { ate: meio, aoEntrar: async (a, i, p) => {
        if (!i) return;
        const antes = foto(a);
        await a.irEtapa(0);
        if (!a.revisando) p.push(`etapa ${i}: não abriu como revisão`);
        if (a.concluirEtapa().ok) p.push(`etapa ${i}: a revisão pôde ser concluída de novo`);
        for (const pt of a.estacao.pontos.slice(0, 1)) a.coletar(pt);
        if (a.estacao.tempo) a.avancarTempo(a.estacao.tempo.botoes[0]);
        await a.irEtapa(i);
        if (foto(a) !== antes) p.push(`etapa ${i}: rever mudou o lote`);
      } });
      erradas.push(...r.problemas.filter((x) => !/aviso/.test(x)).map((x) => `revisão: ${x}`));
      const b = new App(motorFalso());
      if (!b.aulaSalva) erradas.push('a aula não foi salva');
      else {
        await b.continuarAula();
        if (b.etapaIdx !== meio - 1 && b.etapaIdx !== meio) erradas.push(`reabriu na etapa ${b.etapaIdx}, esperado ${meio}`);
        const c = await percorrer(caso, { app: b, de: b.etapaIdx }).catch((e) => ({ problemas: [e.stack.split('\n').slice(0, 3).join(' | ')] }));
        erradas.push(...c.problemas.map((x) => `aula reaberta: ${x}`));
        if (b.aulaSalva) erradas.push('a aula terminada continuou salva');
      }
      falhas += erradas.length;
      console.log(`${erradas.length ? 'FALHA' : 'ok   '} ${nome}: ${n} etapas abertas direto, revisão e aula reaberta`);
      for (const x of erradas) console.log(`      ${x}`);
    }
    process.exit(falhas ? 1 : 0);
  }
  if (erros) { console.log(falhas ? `${falhas} beco(s) sem saída` : 'Nenhum beco sem saída.'); process.exit(falhas ? 1 : 0); }
  for (const caso of CASOS) {
    const nome = `${caso.id}${caso.opcoes ? ` ${caso.opcoes.tipo}` : ''}`;
    const { app, problemas, consultas, ate } = await percorrer(caso);
    const p = app.lote.props, total = app.rotaMod.etapas.length;
    falhas += problemas.length;
    console.log(`${problemas.length ? 'FALHA' : 'ok   '} ${nome}: ${ate}/${total} etapas, ${app.ensaios.length} ensaios, ${app.decisoes.length} decisões, ${app.estado.dados.envase?.cont ?? app.estado.dados.refer?.cont ?? '?'} unidades, ${p.abv.toFixed(1)} %, ${(app.tSim / 24).toFixed(0)} dias`);
    for (const x of problemas) console.log(`      ${x}`);
    if (caso.opcoes || !gravar) continue;
    ESTADOS[caso.id] = Object.fromEntries([...app.estado.fotos].filter(([i]) => i > 0).map(([i, f]) => [app.rotaMod.etapas[i].id, {
      props: f.props, dados: f.dados, opcoes: f.opcoes,
      leituras: [...(consultas[i]?.values() ?? [])].map(({ ponto, pontoLabel, etapaId, tipo, resultado: { valor, unidade, texto } }) => ({ ponto, pontoLabel, etapaId, tipo, valor, unidade, texto })),
    }]));
  }
  if (gravar && !falhas) {
    const texto = `// Gerado por "npm run rotas -- --gravar". Não edite à mão.\nexport const ESTADOS = {\n${Object.entries(ESTADOS).map(([rota, etapas]) => `${rota}: {\n${Object.entries(etapas).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v, arredondar)},\n`).join('')}},\n`).join('')}};\n`;
    fs.writeFileSync(new URL('../src/rotas/demos_estados.js', import.meta.url), texto.replace(/\n/g, '\r\n'));
    console.log(`demos_estados.js: ${(texto.length / 1024).toFixed(0)} KB`);
  }
  console.log(falhas ? `${falhas} problema(s)` : 'Todas as rotas chegam ao fim.');
  process.exit(falhas ? 1 : 0);
}
