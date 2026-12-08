// Painel direito (Ficha do lote): resumo físico do lote, sub-abas (Dados, Gráficos, Histórico), amostras e ensaios.
// Regra didática: propriedades químicas do lote só aparecem aqui quando MEDIDAS no laboratório.
import { h, limpar } from './dom.js';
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
      : h('div', { class: 'stat-mini' }, h('span', {}, 'Criado em'), h('strong', {}, fmtH(l.criadoEm))),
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
    corpo.append(h('h3', {}, 'Amostras coletadas', h('span', { class: 'fonte' }, `${ams.length}`)));
    if (ams.length) {
      const listaA = h('div', { class: 'lista-cards' });
      for (const a of ams.slice(-12).reverse()) {
        const pct = Math.max(0, Math.min(100, (a.volumeML / (a.volumeInicialML || 500)) * 100));
        listaA.append(
          h(
            'div',
            { class: 'amostra-card' },
            h(
              'div',
              { class: 'amostra-card-topo' },
              h('span', { class: 'amostra-id' }, a.id),
              h(
                'button',
                {
                  type: 'button',
                  class: 'bt mini destaque',
                  title: 'Selecionar esta amostra e abrir no laboratório',
                  onclick: async () => { ui.lab.selecionar(a.id); if (app.local !== 'lab') await ui.abrirLab(); },
                },
                icone('flask', 12),
                'Analisar',
              ),
            ),
            h('div', { class: 'amostra-ponto' }, a.pontoLabel, a.lotId !== l.id ? h('span', { class: 'fonte' }, ` · ${a.lotId}`) : ''),
            h('div', { class: 'amostra-meta' }, h('span', {}, `t = ${fmtH(a.t)}`), h('span', {}, `${round(a.volumeML, 0)} mL`)),
            h('div', { class: 'vol-barra', 'aria-hidden': 'true' }, h('i', { style: { width: `${pct}%` } })),
          ),
        );
      }
      corpo.append(listaA);
    } else {
      corpo.append(
        h(
          'div',
          { class: 'vazio-box' },
          icone('pipette', 20),
          h('span', {}, 'Nenhuma amostra coletada. Use os pontos de coleta na estação para trazer amostras ao laboratório.'),
        ),
      );
    }

    corpo.append(h('h3', {}, 'Ensaios registrados', h('span', { class: 'fonte' }, `${ens.length}`)));
    if (ens.length) {
      const listaE = h('div', { class: 'lista-cards' });
      for (const e of ens.slice(-14).reverse()) {
        const inv = e.resultado.valido === false;
        listaE.append(
          h(
            'div',
            { class: `ensaio-card${inv ? ' inval' : ''}` },
            h(
              'div',
              { class: 'ensaio-card-topo' },
              h('span', { class: 'ensaio-tipo' }, e.tipo),
              h('span', { class: `ensaio-pill ${inv ? 'inval' : 'ok'}` }, inv ? '⚠ problema' : '✓ válido'),
            ),
            h('div', { class: 'ensaio-val' }, e.resultado.texto),
            h('div', { class: 'amostra-meta' }, h('span', {}, `${e.amostraId} · ${e.pontoLabel || e.ponto}`), h('span', {}, fmtH(e.t))),
          ),
        );
      }
      corpo.append(listaE);
    } else {
      corpo.append(
        h(
          'div',
          { class: 'vazio-box' },
          icone('flask', 20),
          h('span', {}, 'Nenhum ensaio registrado. Meça uma amostra no laboratório e clique em “Registrar na ficha”.'),
        ),
      );
    }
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
          ...l.historico.slice(-24).reverse().map((x) => h('li', {}, h('span', { class: 'tl-t' }, fmtH(x.t)), x.acao)),
        ),
      );
    } else {
      corpo.append(h('div', { class: 'vazio-box' }, 'Nenhuma operação registrada ainda.'));
    }
  }

  ui.dir.append(topo, corpo);
}
