// Modais e menu de opções: escolha de rota, fim de rota, ajuda, referências, desafios e comparação.
import { h, limpar, toast } from './dom.js';
import { icone } from './icones.js';
import { ROTAS } from '../rotas/indice.js';
import { fmtH } from '../rotas/comum.js';
import { QUALIDADE } from '../render/motor.js';
import { TEMAS, LUZES } from '../render/temas.js';

const CORES_ROTA = {
  vinho: ['#881337', '#fdf2f4'],
  cerveja: ['#b45309', '#fef9eb'],
  cachaca: ['#15803d', '#ecfdf3'],
  refrigerante: ['#0369a1', '#eff8ff'],
  hidromel: ['#ca8a04', '#fefce8'],
  uisque: ['#9a3412', '#fff7ed'],
  vodca: ['#0e7490', '#ecfeff'],
  gim: ['#0f766e', '#f0fdfa'],
};

let backdropLigado = false;
let fecharAtual;
let focoAnterior;

export function abrirModal(titulo, larga = false, subtitulo = '', aoFechar) {
  const m = document.getElementById('modal');
  const c = m.querySelector('.modal-caixa');
  if (m.hidden) focoAnterior = document.activeElement;
  fecharAtual = aoFechar;
  if (!backdropLigado) {
    m.addEventListener('click', (e) => { if (e.target === m) fecharModal(); });
    backdropLigado = true;
  }
  limpar(c);
  c.classList.remove('modal-vinicola');
  c.classList.toggle('larga', larga);
  c.append(
    h(
      'div',
      { class: 'modal-topo' },
      h(
        'div',
        {},
        h('h2', { id: 'modalTit' }, titulo),
        subtitulo ? h('p', { class: 'modal-sub' }, subtitulo) : '',
      ),
      h('button', { type: 'button', class: 'bt icone-so sutil', onclick: () => fecharModal(), 'aria-label': 'Fechar janela', title: 'Fechar (Esc)' }, icone('x', 16)),
    ),
  );
  m.setAttribute('aria-labelledby', 'modalTit');
  m.hidden = false;
  c.focus();
  return c;
}

export function fecharModal(navegando = false) {
  const modal = document.getElementById('modal');
  if (modal.hidden) return;
  modal.hidden = true;
  const callback = fecharAtual;
  fecharAtual = undefined;
  const foco = focoAnterior;
  focoAnterior = undefined;
  if (navegando) return;
  if (foco?.isConnected && !foco.closest('dialog:not([open])')) foco.focus({ preventScroll:true });
  else document.getElementById('btMenuPrincipal')?.focus({ preventScroll:true });
  callback?.();
}

export function abrirMenuOpcoes(ui, bt) {
  const m = document.getElementById('menu');
  if (!m.hidden) { m.hidden = true; bt.setAttribute('aria-expanded', 'false'); return; }
  const motor = ui.app.motor;
  const fechar = () => {
    m.hidden = true;
    bt.setAttribute('aria-expanded', 'false');
    document.getElementById('menuPrincipal').close();
  };

  const sel = (nome, rot, obj, atual, fn) => h(
    'label',
    {},
    h('span', {}, rot),
    h('select', { name: nome, onchange: (e) => fn(e.target.value) }, ...Object.entries(obj).map(([k, v]) => h('option', { value: k, selected: k === atual }, v.nome))),
  );

  const item = (icNome, rotulo, fn, { atalho = '', ativo = false, perigo = false } = {}) => h(
    'button',
    {
      type: 'button',
      class: `menu-item${ativo ? ' ativo' : ''}${perigo ? ' perigo' : ''}`,
      onclick: () => fn(),
    },
    h('span', { class: 'menu-item-esq' }, icone(icNome, 15), h('span', {}, rotulo)),
    atalho ? h('kbd', {}, atalho) : ativo ? h('span', { style: { fontSize: '12px', fontWeight: 700 } }, '✓') : '',
  );

  const lupaAtiva = !document.getElementById('lupa')?.hidden;

  limpar(m).append(
    h('div', { class: 'menu-sec' }, 'Visualização & tempo'),
    sel('tema-interface', 'Tema da interface', { escuro: { nome: 'Escuro' }, claro: { nome: 'Claro' } },
      document.body.classList.contains('interface-clara') ? 'claro' : 'escuro', (v) => ui.definirTemaInterface(v)),
    sel('qualidade', 'Qualidade 3D', QUALIDADE, motor.qualidade, (v) => motor.definirQualidade(v)),
    sel('tema', 'Estilo visual', TEMAS, document.body.dataset.tema || 'realista', (v) => { document.body.dataset.tema = v; motor.definirTema(v); }),
    sel('iluminacao', 'Iluminação', LUZES, motor.luzes, (v) => motor.definirLuzes(v)),
    ui.app.local === 'lab' ? sel('tema-lab', 'Cena do laboratório', { escuro: { nome: 'Escura' }, claro: { nome: 'Clara' } },
      motor.labEscuro ? 'escuro' : 'claro', (v) => motor.definirTemaLab(v === 'escuro')) : '',
    h(
      'label',
      {},
      h('span', {}, 'Velocidade'),
      h(
        'select',
        { name: 'velocidade', onchange: (e) => { ui.app.acel = Number(e.target.value); ui.relogio(); } },
        ...[[60, '×60 (1 s = 1 min)'], [600, '×600 (1 s = 10 min)'], [3600, '×3600 (1 s = 1 h)']].map(([v, t]) => h('option', { value: v, selected: ui.app.acel === v }, t)),
      ),
    ),
    h('hr'),
    h('div', { class: 'menu-sec' }, 'Ferramentas da cena'),
    item('scissors', 'Corte e transparência', () => {
      const v = motor.alternarCorte();
      ui.renderHud();
      toast(v ? 'Corte/transparência ligado' : 'Corte desligado');
      fechar();
    }, { atalho: 'C', ativo: motor.corte }),
    item('microscope', 'Lupa microscópica', () => { ui.alternarLupa(); fechar(); }, { ativo: lupaAtiva }),
    item('eyeOff', 'Modo apresentação', () => {
      document.body.classList.add('apresentacao');
      fechar();
      toast('Modo apresentação ativo — pressione H para restaurar a interface.');
    }, { atalho: 'H' }),
    item('cube', 'Catálogo de modelos 3D', async () => { fechar(); await ui.app.abrirCatalogo(); }),
    h('hr'),
    h('div', { class: 'menu-sec' }, 'Análise & referências'),
    item('scale', 'Comparar amostras e ensaios', () => { fechar(); ui.comparar(); }),
    item('book', 'Referências sobre vinho', () => { fechar(); modalReferencias(ui); }),
    item('help', 'Ajuda e atalhos de teclado', () => { fechar(); ui.ajuda(); }, { atalho: '?' }),
    h('hr'),
    item('rotate', 'Reiniciar toda a sessão', () => {
      if (confirm('Apagar todos os lotes, amostras e ensaios desta sessão?')) {
        ui.app.resetar();
        fechar();
        ui.escolherRota();
      }
    }, { perigo: true }),
  );

  m.hidden = false;
  bt.setAttribute('aria-expanded', 'true');
  m.querySelector('select')?.focus();
}

function cardRota(ui, r) {
  const [cor, bg] = CORES_ROTA[r.id] || ['#0f766e', '#f0fdfa'];
  return h(
    'button',
    {
      type: 'button',
      class: 'rota-card',
      style: { '--rc-cor': cor, '--rc-bg': bg },
      onclick: async () => {
        ui.fecharModal();
        await ui.app.iniciarRota(r.id);
        ui.atualizarLotes();
      },
    },
    h(
      'div',
      { class: 'rota-card-topo' },
      h('span', { class: 'rota-ic', 'aria-hidden': 'true' }, r.icone),
      r.obrigatoria ? h('span', { class: 'obrig' }, '✓ obrigatória') : h('span', { class: 'adicional' }, 'adicional'),
    ),
    h('strong', {}, r.nome),
    h('div', { class: 'rota-ini' }, `Início: ${r.inicio}`),
  );
}

export function modalEscolherRota(ui) {
  const caixa = ui.modal(
    'Escolher rota de bebida',
    false,
    'Cada rota inicia um lote numerado do campo ou recebimento até o envase, com análises reais no laboratório.',
  );
  const obrig = ROTAS.filter((r) => r.obrigatoria);
  const adic = ROTAS.filter((r) => !r.obrigatoria);

  caixa.append(
    h('div', { class: 'rotas-sec' }, 'Rotas obrigatórias'),
    h('div', { class: 'rotas' }, ...obrig.map((r) => cardRota(ui, r))),
    h('div', { class: 'rotas-sec' }, 'Rotas adicionais'),
    h('div', { class: 'rotas' }, ...adic.map((r) => cardRota(ui, r))),
    h(
      'div',
      { class: 'modal-rodape-acoes' },
      h('span', { class: 'fonte' }, 'Quer praticar diagnósticos ou inspecionar peças 3D?'),
      h(
        'div',
        { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
        h('button', { type: 'button', class: 'bt mini', onclick: () => { ui.fecharModal(); ui.mudarModo('desafio'); } }, icone('award', 14), 'Modo Desafios'),
        h('button', { type: 'button', class: 'bt mini', onclick: async () => { ui.fecharModal(); await ui.app.abrirCatalogo(); } }, icone('cube', 14), 'Catálogo 3D'),
      ),
    ),
  );
}

export function modalFimRota(ui) {
  const app = ui.app;
  const l = app.lote;
  const c = ui.modal(`Rota concluída — ${l.id}`, false, `Resumo final da produção de ${l.nome}.`);
  const dec = app.decisoes.filter((d) => d.lotId === l.id);
  const ams = app.amostras.filter((a) => a.lotId.startsWith(l.id));
  const ens = app.ensaios.filter((e) => e.lotId?.startsWith(l.id));
  const okDec = dec.filter((d) => d.certo === true).length;

  c.append(
    h(
      'div',
      { class: 'resumo-grid' },
      h('div', { class: 'resumo-kpi' }, h('span', {}, 'Status final'), h('strong', {}, l.status)),
      h('div', { class: 'resumo-kpi' }, h('span', {}, 'Envasadas'), h('strong', {}, String(app.estado.dados.envase?.cont ?? 0))),
      h('div', { class: 'resumo-kpi' }, h('span', {}, 'Decisões adequadas'), h('strong', {}, `${okDec}/${dec.length}`)),
      h('div', { class: 'resumo-kpi' }, h('span', {}, 'Amostras / Ensaios'), h('strong', {}, `${ams.length} / ${ens.length}`)),
    ),
    h(
      'div',
      { class: 'acoes' },
      h('button', { type: 'button', class: 'bt destaque', onclick: () => { ui.fecharModal(); ui.escolherRota(); } }, icone('compass', 15), 'Iniciar nova rota / lote'),
      h('button', { type: 'button', class: 'bt', onclick: () => ui.fecharModal() }, 'Continuar inspecionando'),
    ),
  );
}

export function modalAjuda(ui) {
  const c = ui.modal('Ajuda e atalhos', false, 'Dicas rápidas para operar equipamentos, navegar na cena 3D e usar o laboratório.');
  c.append(
    h(
      'div',
      { class: 'ajuda-grid' },
      h(
        'div',
        { class: 'ajuda-bloco' },
        h('h3', {}, 'Cena 3D e câmera'),
        h(
          'ul',
          {},
          h('li', {}, 'Arraste para girar, use a roda do mouse (ou pinça) para aproximar e Shift + arrastar para deslocar.'),
          h('li', {}, 'Clique em qualquer máquina ou instrumento 3D para aproximar a câmera e abrir seus controles.'),
          h('li', {}, 'Com a cena focada, as setas giram e + / − aproximam.'),
        ),
      ),
      h(
        'div',
        { class: 'ajuda-bloco' },
        h('h3', {}, 'Atalhos de teclado'),
        h(
          'ul',
          {},
          h('li', {}, h('kbd', {}, 'L'), ' Alternar Laboratório / Estação'),
          h('li', {}, h('kbd', {}, 'C'), ' Ligar ou desligar Corte/transparência'),
          h('li', {}, h('kbd', {}, 'F'), ' Focar próxima máquina · ', h('kbd', {}, 'M'), ' Mapa da rota'),
          h('li', {}, h('kbd', {}, 'H'), ' Modo apresentação · ', h('kbd', {}, '?'), ' Ajuda · ', h('kbd', {}, 'Esc'), ' Fechar'),
        ),
      ),
      h(
        'div',
        { class: 'ajuda-bloco', style: { gridColumn: '1 / -1' } },
        h('h3', {}, 'Simulação, amostras e tempo'),
        h(
          'ul',
          {},
          h('li', {}, 'As amostras são fotografias congeladas (lote, ponto e horário) e não mudam se o tanque mudar depois.'),
          h('li', {}, 'Bombas e aquecedores avançam em tempo acelerado (clique na velocidade no rodapé para alternar ×60 / ×600 / ×3600). Fermentação e maturação avançam pelos botões ⏩.'),
          h('li', {}, 'Estados nunca dependem só de cor: há sempre ícones (✓ ⚠ ✖ ○) e descrições textuais.'),
        ),
      ),
    ),
  );
}

function modalReferencias(ui) {
  const fontes = [
    ['Embrapa Uva e Vinho · Processo de elaboração do vinho', 'https://www.embrapa.br/web/agencia-de-informacao-tecnologica/cultivos/uva-para-processamento/pos-producao/processamento-da-uva/aspectos-agroindustriais/vinho/processo-de-elaboracao'],
    ['OIV · Compêndio de métodos de análise de vinhos e mostos', 'https://www.oiv.int/standards/compendium-of-international-methods-of-wine-and-must-analysis'],
  ];
  ui.modal('Referências sobre vinho').append(
    h('ul', {}, ...fontes.map(([titulo, href]) => h('li', {}, h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, titulo)))),
  );
}

export async function modalDesafios(ui) {
  const { DESAFIOS } = await import('../app/desafios.js');
  const c = ui.modal(
    'Desafios de controle de qualidade',
    false,
    'Cada desafio prepara um cenário investigativo oculto. Colete, analise no laboratório, decida e justifique.',
  );
  c.append(
    h(
      'div',
      { class: 'rotas' },
      ...DESAFIOS.map((d) => h(
        'button',
        {
          type: 'button',
          class: 'rota-card',
          style: { '--rc-cor': '#c86428', '--rc-bg': '#fdf2ea' },
          onclick: async () => { ui.fecharModal(); await d.iniciar(ui.app); ui.renderTudo(); },
        },
        h('div', { class: 'rota-card-topo' }, h('span', { class: 'rota-ic', 'aria-hidden': 'true' }, icone('award', 20)), h('span', { class: 'adicional' }, d.rotaNome)),
        h('strong', {}, d.titulo),
        h('div', { class: 'rota-ini' }, d.resumo),
      )),
    ),
  );
}

export function modalComparar(ui) {
  const app = ui.app;
  const c = ui.modal('Comparar amostras e ensaios', true, 'Tabela consolidada das últimas medições registradas por amostra.');
  const ams = app.amostras;
  if (!ams.length) {
    c.append(h('div', { class: 'vazio-box' }, icone('pipette', 22), 'Ainda não há amostras coletadas nesta sessão.'));
    return;
  }
  const tipos = [...new Set(app.ensaios.map((e) => e.tipo))];
  c.append(
    h(
      'table',
      {},
      h('thead', {}, h('tr', {}, h('th', {}, 'Amostra'), h('th', {}, 'Lote'), h('th', {}, 'Ponto'), h('th', {}, 'Coleta'), ...tipos.map((t) => h('th', {}, t)))),
      h(
        'tbody',
        {},
        ...ams.map((a) => h(
          'tr',
          {},
          h('td', {}, h('span', { class: 'amostra-id' }, a.id)),
          h('td', {}, a.lotId),
          h('td', {}, a.pontoLabel),
          h('td', {}, fmtH(a.t)),
          ...tipos.map((t) => {
            const e = app.ensaios.filter((x) => x.amostraId === a.id && x.tipo === t).at(-1);
            return h('td', { class: e?.resultado.valido === false ? 'est-alerta' : '' }, e ? `${e.resultado.valor ?? e.resultado.texto}` : '—');
          }),
        )),
      ),
    ),
  );
}
