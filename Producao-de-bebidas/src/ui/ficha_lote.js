// Painel direito (Ficha do lote): resumo físico do lote, sub-abas (Dados, Gráficos, Histórico), amostras e ensaios.
// Regra didática: propriedades químicas do lote só aparecem aqui quando MEDIDAS no laboratório.
import { h, limpar, virgula } from './dom.js';
import { icone } from './icones.js';
import { desenharGrafico } from './grafico.js';
import { fmtH } from '../rotas/comum.js';
import { round } from '../sim/chem.js';

function classeStatus(st = '') {
  const s = String(st).toLowerCase();
  if (s.includes('aprov') || s.includes('liber') || s.includes('conclu')) return 'ok';
  if (s.includes('reprov') || s.includes('descart') || s.includes('fora')) return 'erro';
  return '';
}

export function renderFichaLote(ui) {
  const app = ui.app;
  const l = app.lote;
  limpar(ui.dir);

  if (!l) {
    ui.dir.append(
      h(
        'div',
        { class: 'painel-topo' },
        h('div', { class: 'eyebrow' }, icone('clipboard', 12), 'Rastreabilidade'),
        h('h2', {}, 'Ficha do lote'),
      ),
      h(
        'div',
        { class: 'painel-corpo' },
        h(
          'div',
          { class: 'vazio-box', style: { marginTop: '12px' } },
          icone('clipboard', 24),
          h('strong', {}, 'Nenhum lote ativo'),
          h('span', {}, 'Inicie uma rota para gerar um lote numerado e acompanhar amostras, ensaios e histórico.'),
        ),
      ),
    );
    return;
  }

  const ams = app.amostras.filter((a) => a.lotId.startsWith(l.id));
  const ens = app.ensaios.filter((e) => e.lotId?.startsWith(l.id));
  const tipos = [...new Set(ens.map((e) => e.tipo.split(' (')[0]))];
  const aba = ui.fichaAba || 'dados';

  // 1) Cabeçalho fixo do lote + sub-abas
  const stats = h(
    'div',
    { class: 'lote-stats' },
    h('div', { class: 'stat-mini' }, h('span', {}, 'Volume'), h('strong', {}, `${round(l.props.volumeL, 1)} L`)),
    l.props.massaKg
      ? h('div', { class: 'stat-mini' }, h('span', {}, 'Massa'), h('strong', {}, `${round(l.props.massaKg, 0)} kg`))
      : h('div', { class: 'stat-mini' }, h('span', {}, 'Tempo de produção'), h('strong', {}, fmtH(app.tSim - l.criadoEm))),
  );

  const tabs = h(
    'div',
    { class: 'ficha-tabs', role: 'tablist', 'aria-label': 'Seções da ficha do lote' },
    ...[
      ['dados', 'Dados', ams.length + ens.length],
      ['graficos', 'Gráfico', tipos.length],
      ['historico', 'Histórico', l.historico.length],
    ].map(([id, rot, n]) => h(
      'button',
      {
        type: 'button',
        role: 'tab',
        'aria-selected': String(aba === id),
        onclick: () => { ui.fichaAba = id; ui.renderDir(); },
      },
      rot,
      n > 0 ? h('span', { class: 'tab-badge' }, String(n)) : '',
    )),
  );

  const topo = h(
    'div',
    { class: 'painel-topo' },
    h(
      'div',
      { class: 'lote-hero' },
      h(
        'div',
        { class: 'lote-hero-topo' },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '7px' } }, h('span', { class: 'lote-id' }, l.id), h('strong', { style: { fontSize: '14px' } }, l.nome)),
        h('span', { class: `status ${classeStatus(l.status)}` }, l.status),
      ),
      stats,
      !ens.length
        ? h('div', { class: 'nota-didatica' }, icone('flask', 14), h('span', {}, 'Dados químicos aparecem aqui apenas após medição no laboratório.'))
        : '',
    ),
    tabs,
  );

  // 2) Corpo rolável da aba ativa
  const corpo = h('div', { class: 'painel-corpo' });

  if (aba === 'dados') {
    const pedida = app.guiaAtivo && ui.passo?.instr ? ui.passo.amostra : null;
    const leitura = (e) => h('li', { class: e.resultado.valido === false ? 'inval' : '' }, h('span', {}, e.tipo.split(' (')[0]), h('strong', {}, virgula(e.resultado.texto)), e.resultado.valido === false ? h('em', {}, 'refazer') : '');
    const linha = (a) => {
      const es = ens.filter((e) => e.amostraId === a.id), agora = a.id === pedida;
      return h('li', { class: `am${agora ? ' pedida' : ''}` },
        h('div', { class: 'am-topo' }, h('span', { class: 'am-nome' }, a.pontoLabel), h('span', { class: 'am-meta', title: a.id }, `${fmtH(a.t - l.criadoEm)}`)),
        es.length ? h('ul', { class: 'am-leituras' }, ...es.map(leitura)) : h('p', { class: 'am-nada' }, agora ? 'O guia pede esta medição agora.' : 'Sem medição'),
        h('button', { type: 'button', class: agora ? 'bt mini destaque' : 'elo', onclick: async () => { ui.lab.selecionar(a.id); if (agora) ui.lab.instr = ui.passo.instr; if (app.local !== 'lab') await ui.abrirLab(agora ? ui.passo.instr : null, a.id); } }, agora ? 'Medir no laboratório' : 'Levar ao laboratório'));
    };
    const grupos = new Map();
    for (const a of ams) { if (!grupos.has(a.etapaId)) grupos.set(a.etapaId, []); grupos.get(a.etapaId).push(a); }
    const daqui = grupos.get(app.etapa?.id) ?? [];
    corpo.append(h('h3', {}, 'Amostras desta etapa'), daqui.length ? h('ul', { class: 'amostras' }, ...daqui.slice().reverse().map(linha)) : h('p', { class: 'am-nada' }, 'Nenhuma ainda.'));
    for (const [id, lista] of [...grupos].reverse()) {
      if (id === app.etapa?.id) continue;
      const titulo = app.rotaMod?.etapas.find((e) => e.id === id)?.titulo ?? 'Outras';
      corpo.append(h('details', { class: 'am-antigas' }, h('summary', {}, titulo, h('span', {}, String(lista.length))), h('ul', { class: 'amostras' }, ...lista.slice().reverse().map(linha))));
    }
    // Leituras do lote de demonstração não pertencem a nenhum frasco.
    const soltas = ens.filter((e) => !ams.some((a) => a.id === e.amostraId));
    if (soltas.length) corpo.append(h('details', { class: 'am-antigas' }, h('summary', {}, 'Leituras que já vieram com o lote', h('span', {}, String(soltas.length))), h('ul', { class: 'am-leituras' }, ...soltas.map((e) => h('li', {}, h('span', {}, e.pontoLabel ?? e.ponto), h('strong', {}, virgula(e.resultado.texto)))))));
  } else if (aba === 'graficos') {
    if (tipos.length) {
      if (!tipos.includes(ui.grafTipo)) ui.grafTipo = tipos[0];
      const sel = h(
        'select',
        { name: 'grandeza-grafico', style: { width: '100%' }, 'aria-label': 'Grandeza do gráfico', onchange: (e) => { ui.grafTipo = e.target.value; ui.renderDir(); } },
        ...tipos.map((t) => h('option', { value: t, selected: t === ui.grafTipo }, t)),
      );
      const cv = h('canvas', { class: 'grafico', width: 640, height: 400, role: 'img', 'aria-label': `Gráfico de ${ui.grafTipo} medido ao longo do tempo` });
      corpo.append(h('h3', {}, 'Evolução das medições'), sel, cv);
      requestAnimationFrame(() => desenharGrafico(cv, ens.filter((e) => e.tipo.startsWith(ui.grafTipo)), ui.grafTipo));
    } else {
      corpo.append(
        h(
          'div',
          { class: 'vazio-box', style: { marginTop: '8px' } },
          icone('chart', 22),
          h('strong', {}, 'Sem dados para o gráfico'),
          h('span', {}, 'Os gráficos são construídos automaticamente a partir dos ensaios que você registrar no laboratório.'),
        ),
      );
    }

    const ferm = app.ensaiosDe({ ponto: ['vinho', 'fermentando', 'mosto-fermentando'], tipo: 'brix' });
    if (ferm.length) {
      corpo.append(
        h('h3', {}, 'Planilha da fermentação'),
        h(
          'div',
          { class: 'cartao', style: { padding: '6px' } },
          h(
            'table',
            { class: 'planilha' },
            h('thead', {}, h('tr', {}, h('th', {}, 'Hora'), h('th', {}, '°Brix lido'), h('th', {}, 'Válido'))),
            h('tbody', {}, ...ferm.map((e) => h('tr', { class: e.resultado.valido ? '' : 'inval' }, h('td', {}, fmtH(e.t)), h('td', {}, e.resultado.valor ?? '—'), h('td', {}, e.resultado.valido ? '✓ sim' : '⚠ não')))),
          ),
        ),
      );
    }
  } else {
    corpo.append(h('h3', {}, 'Linha do tempo do lote', h('span', { class: 'fonte' }, `${l.historico.length}`)));
    if (l.historico.length) {
      corpo.append(
        h(
          'ol',
          { class: 'timeline', reversed: true },
          ...l.historico.slice(-24).reverse().map((x) => h('li', {}, h('span', { class: 'tl-t' }, fmtH(x.t - l.criadoEm)), virgula(x.acao))),
        ),
      );
    } else {
      corpo.append(h('div', { class: 'vazio-box' }, 'Nenhuma operação registrada ainda.'));
    }
  }

  ui.dir.append(topo, corpo);
}
