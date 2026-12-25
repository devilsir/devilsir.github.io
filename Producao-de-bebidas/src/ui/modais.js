// Modais: opções, escolha de rota, fim de rota, ajuda, referências, desafios e comparação.
import { h, limpar, toast, virgula } from './dom.js';
import { icone } from './icones.js';
import { ROTAS } from '../rotas/indice.js';
import { fmtH } from '../rotas/comum.js';
import { QUALIDADE } from '../render/motor.js';
import { TEMAS, LUZES } from '../render/temas.js';
import { OPCOES_MOVIMENTO, definirMovimento, escolhaMovimento } from '../render/movimento.js';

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
  c.className = 'modal-caixa';
  m.className = 'modal';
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
  // Com a janela aberta, teclado e leitor de tela não passeiam pelo que está atrás dela.
  for (const id of ['mapa', 'palco', 'rodape']) document.getElementById(id).inert = true;
  c.scrollTop = 0;
  c.focus();
  return c;
}

export function fecharModal(navegando = false) {
  const modal = document.getElementById('modal');
  if (modal.hidden) return;
  modal.hidden = true;
  for (const id of ['mapa', 'palco', 'rodape']) document.getElementById(id).inert = false;
  const callback = fecharAtual;
  fecharAtual = undefined;
  const foco = focoAnterior;
  focoAnterior = undefined;
  if (navegando) return;
  if (foco?.isConnected && !foco.closest('dialog:not([open])')) foco.focus({ preventScroll:true });
  else document.getElementById('btMenuPrincipal')?.focus({ preventScroll:true });
  callback?.();
}

export function modalOpcoes(ui, aoFechar) {
  const { app } = ui, { motor } = app;
  const c = ui.modal('Opções', false, '', aoFechar);
  const sel = (nome, rot, obj, atual, fn) => h('label', { class: 'opcao' }, h('span', {}, rot),
    h('select', { name: nome, onchange: (e) => fn(e.target.value) }, ...Object.entries(obj).map(([k, v]) => h('option', { value: k, selected: k === String(atual) }, v.nome))));
  const item = (icNome, rotulo, fn, { atalho = '', perigo = false } = {}) => h('button', { type: 'button', class: `opcao opcao-acao${perigo ? ' perigo' : ''}`, onclick: fn },
    h('span', {}, icone(icNome, 16), rotulo), atalho && h('kbd', {}, atalho));
  const seguir = (fn) => () => { ui.fecharModal(true); fn(); };
  const claroEscuro = { escuro: { nome: 'Escuro' }, claro: { nome: 'Claro' } };

  const apagar = item('rotate', 'Apagar os lotes desta sessão', () => {
    const confirmar = h('div', { class: 'opcao opcao-confirmar' }, h('span', {}, 'Apagar todos os lotes, amostras e ensaios?'),
      h('span', { class: 'acoes' },
        h('button', { type: 'button', class: 'bt perigo', onclick: () => { ui.fecharModal(true); app.resetar(); ui.abrirMenuPrincipal(); } }, 'Apagar'),
        h('button', { type: 'button', class: 'bt', onclick: () => { confirmar.replaceWith(apagar); apagar.focus(); } }, 'Manter')));
    apagar.replaceWith(confirmar);
    confirmar.querySelector('.bt:last-child').focus();
  }, { perigo: true });

  c.append(
    h('section', { class: 'opcoes-grupo' }, h('h3', {}, 'Imagem'),
      sel('qualidade', 'Qualidade 3D', QUALIDADE, motor.qualidade, (v) => motor.definirQualidade(v)),
      sel('movimento', 'Animações', OPCOES_MOVIMENTO, escolhaMovimento(), definirMovimento),
      sel('tema-interface', 'Tema dos painéis', claroEscuro, document.body.classList.contains('interface-clara') ? 'claro' : 'escuro', (v) => ui.definirTemaInterface(v)),
      sel('tema', 'Estilo da cena', TEMAS, document.body.dataset.tema || 'realista', (v) => { document.body.dataset.tema = v; motor.definirTema(v); }),
      sel('iluminacao', 'Iluminação', LUZES, motor.luzes, (v) => motor.definirLuzes(v)),
      sel('tema-lab', 'Laboratório', claroEscuro, motor.labEscuro ? 'escuro' : 'claro', (v) => motor.definirTemaLab(v === 'escuro'))),
    h('section', { class: 'opcoes-grupo' }, h('h3', {}, 'Simulação'),
      sel('velocidade', 'Velocidade do processo', { 60: { nome: '1 s = 1 min' }, 600: { nome: '1 s = 10 min' }, 3600: { nome: '1 s = 1 h' } }, app.acel, (v) => { app.acel = Number(v); ui.relogio(); }),
      app.estacao && item('eyeOff', 'Esconder a interface', seguir(() => {
        document.body.classList.add('apresentacao');
        toast('Interface escondida. Pressione H para mostrar de novo.');
      }), { atalho: 'H' }),
      app.amostras.length > 0 && item('scale', 'Comparar amostras e ensaios', seguir(() => ui.comparar())),
      item('book', 'Referências sobre vinho', seguir(() => modalReferencias(ui, aoFechar))),
      app.lotes.size > 0 && apagar),
  );
}

function cardRota(r, escolher) {
  return h('button', { type: 'button', class: 'rota-card', onclick: () => escolher(r.id) },
    h('span', { class: 'rota-ic', 'aria-hidden': 'true' }, r.icone),
    h('span', { class: 'rota-txt' }, h('strong', {}, r.nome), h('span', { class: 'rota-ini' }, r.inicio)));
}

// Máquinas que mais gente procura: na exploração livre, vão direto para a etapa certa.
const MAQUINAS = [['Vinhedo', 'vinho', 'vinhedo'], ['Moenda de cana', 'cachaca', 'moagem'], ['Alambique de cobre', 'cachaca', 'destilacao'], ['Tina de mosturação', 'cerveja', 'mostura'],
  ['Fermentador', 'cerveja', 'fermentacao'], ['Carbonatador', 'refrigerante', 'carbonatacao'], ['Coluna de retificação', 'gim', 'redestilacao'], ['Barris de carvalho', 'uisque', 'envelhecimento']];

export function modalEscolherRota(ui, modo = 'guiado', aoFechar) {
  const { app } = ui, livre = modo === 'livre';
  const caixa = ui.modal(livre ? 'Exploração livre' : 'Aula guiada', false, livre ? 'Escolha a bebida e depois a etapa, ou vá direto a uma máquina.' : 'Qual bebida você quer produzir?', aoFechar);
  const entrar = async (fn) => {
    ui.fecharModal(true);
    app.jogo?.sairModo();
    app.modo = livre ? 'livre' : 'guiado';
    app.desafio = null;
    await fn();
  };
  const lotes = livre ? [] : [...app.lotes.values()].filter((l) => !l.parent);
  const abrirEtapa = (id, i) => entrar(async () => { await app.iniciarRota(id, { etapa: i }); });
  const corpo = h('div');

  async function etapasDa(id) {
    const meta = ROTAS.find((r) => r.id === id), mod = (await meta.carregar()).default;
    limpar(corpo).append(h('button', { type: 'button', class: 'elo voltar-bebidas', onclick: bebidas }, icone('chevLeft', 14), 'Bebidas'),
      h('h3', { class: 'escolha-titulo', tabindex: -1 }, meta.nome), listaEtapas(mod.etapas.map((et, i) => ({ et, onclick: () => abrirEtapa(id, i) }))));
    corpo.querySelector('.escolha-titulo').focus();
  }
  function bebidas() {
    const escolher = (id) => (livre ? etapasDa(id) : abrirEtapa(id, 0));
    limpar(corpo).append(
      lotes.length ? h('section', { class: 'rotas-lotes' }, h('h3', {}, 'Continuar um lote'),
        ...lotes.map((l) => h('button', { type: 'button', class: 'bt', onclick: () => entrar(() => app.trocarLote(l.id)) }, `${l.nome} · ${l.id}`))) : '',
      h('div', { class: 'rotas' }, ...ROTAS.filter((r) => r.obrigatoria).map((r) => cardRota(r, escolher))),
      h('div', { class: 'rotas-sec' }, 'Destilados e hidromel'),
      h('div', { class: 'rotas' }, ...ROTAS.filter((r) => !r.obrigatoria).map((r) => cardRota(r, escolher))),
      livre ? h('section', { class: 'maquinas-atalho' }, h('h3', {}, 'Direto para a máquina'), h('div', {}, ...MAQUINAS.map(([nome, rota, etapa]) => h('button', { type: 'button', class: 'bt', onclick: async () => {
        const mod = (await ROTAS.find((r) => r.id === rota).carregar()).default;
        abrirEtapa(rota, mod.etapas.findIndex((e) => e.id === etapa));
      } }, nome)))) : '',
    );
  }
  bebidas();
  caixa.append(corpo);
}

function listaEtapas(itens) {
  return h('ol', { class: 'lista-etapas' }, ...itens.map(({ et, onclick, situacao = '', bloqueada = false, atual = false }, i) => h('li', {},
    h('button', { type: 'button', disabled: bloqueada, 'aria-current': atual ? 'step' : null, onclick }, h('span', { class: 'lista-etapas-n', 'aria-hidden': 'true' }, String(i + 1)),
      h('span', {}, h('strong', {}, et.titulo), h('small', {}, situacao || et.objetivo))))));
}

/** Todas as etapas da rota, com o estado de cada uma. */
export function modalEtapas(ui) {
  const { app } = ui, livre = app.modo === 'livre';
  const c = ui.modal(app.rotaMod.nome, false, livre ? 'Vá para qualquer etapa. Se precisar, um lote de demonstração já entra pronto.' : 'Etapas prontas podem ser revistas sem mudar o seu lote.');
  c.append(listaEtapas(app.rotaMod.etapas.map((et, i) => {
    const pode = app.podeIr(i), feita = app.estado.concluidas.has(i), atual = i === app.etapaIdx;
    return { et, atual, bloqueada: !pode.ok, situacao: atual ? 'Você está aqui' : livre ? '' : feita ? 'Concluída. Clique para rever' : pode.ok ? 'Em andamento' : i === app.etapaPendente + 1 ? pode.motivo : '', onclick: () => { ui.fecharModal(true); app.irEtapa(i); } };
  })));
}

export function modalConfirmar(ui, titulo, texto, rotulo, fn) {
  const c = ui.modal(titulo, false);
  const nao = h('button', { type: 'button', class: 'bt', onclick: () => ui.fecharModal() }, 'Deixar como está');
  c.append(h('p', { class: 'confirmar-texto' }, texto), h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'bt destaque', onclick: () => { ui.fecharModal(true); fn(); } }, rotulo), nao));
  nao.focus();
}

export function modalFimRota(ui) {
  toast('');
  const { app } = ui, l = app.lote, meu = (id) => id === l.id || id?.startsWith(`${l.id}-`);
  const decisoes = app.decisoes.filter((d) => d.lotId === l.id && d.aceita), ensaios = app.ensaios.filter((e) => meu(e.lotId) && !e.demonstracao);
  const avaliadas = decisoes.filter((d) => d.certo != null), certas = avaliadas.filter((d) => d.certo).length, validos = ensaios.filter((e) => e.resultado.valido !== false).length;
  const envase = app.estado.dados.envase?.cont ?? 0, etapa = (id) => app.rotaMod.etapas.findIndex((e) => e.id === id);
  const c = ui.modal(`${l.nome}: do campo ao copo`, false, certas === avaliadas.length ? 'Todas as suas decisões bateram com o que o lote mostrava.' : 'O lote chegou ao fim. Veja o que valeria decidir de outro jeito.');
  const numero = (rotulo, valor) => h('div', { class: 'resumo-kpi' }, h('span', {}, rotulo), h('strong', {}, valor));
  c.append(
    h('div', { class: 'resumo-grid' }, numero('Unidades envasadas', envase.toLocaleString('pt-BR')), numero('Decisões certas', `${certas} de ${avaliadas.length}`), numero('Ensaios válidos', `${validos} de ${ensaios.length}`), numero('Tempo de produção', fmtH(app.tSim - l.criadoEm))),
    decisoes.length ? h('section', {}, h('h3', {}, 'Suas decisões'), h('ol', { class: 'fim-decisoes' }, ...decisoes.map((d) => h('li', { 'data-certo': String(d.certo) },
      h('strong', {}, `${app.rotaMod.etapas[etapa(d.etapaId)]?.titulo ?? ''}: ${d.opcaoLabel}`), h('p', {}, virgula(d.consequencia)),
      d.certo === false && app.modo === 'guiado' ? h('button', { type: 'button', class: 'elo', onclick: () => { ui.fecharModal(true); app.irEtapa(etapa(d.etapaId)); } }, 'Rever esta etapa') : '')))) : '',
    h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'bt destaque', onclick: () => { ui.fecharModal(true); ui.escolherRota(); } }, 'Produzir outra bebida'),
      h('button', { type: 'button', class: 'bt', onclick: () => ui.fecharModal() }, 'Continuar aqui')),
  );
}

export function modalAjuda(ui, aoFechar) {
  const c = ui.modal('Ajuda', false, '', aoFechar);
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

function modalReferencias(ui, aoFechar) {
  const fontes = [
    ['Embrapa Uva e Vinho · Processo de elaboração do vinho', 'https://www.embrapa.br/web/agencia-de-informacao-tecnologica/cultivos/uva-para-processamento/pos-producao/processamento-da-uva/aspectos-agroindustriais/vinho/processo-de-elaboracao'],
    ['OIV · Compêndio de métodos de análise de vinhos e mostos', 'https://www.oiv.int/standards/compendium-of-international-methods-of-wine-and-must-analysis'],
  ];
  ui.modal('Referências sobre vinho', false, '', aoFechar).append(
    h('ul', {}, ...fontes.map(([titulo, href]) => h('li', {}, h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, titulo)))),
  );
}

export async function modalDesafios(ui, aoFechar) {
  const { DESAFIOS } = await import('../app/desafios.js');
  const c = ui.modal('Desafios', false, 'Colete, analise no laboratório, decida e justifique.', aoFechar);
  c.append(
    h('div', { class: 'rotas' }, ...DESAFIOS.map((d) => h('button', { type: 'button', class: 'rota-card', onclick: async () => {
      ui.fecharModal(true);
      ui.app.jogo?.sairModo();
      ui.app.modo = 'desafio';
      await d.iniciar(ui.app);
      ui.renderTudo();
    } },
    h('span', { class: 'rota-ic', 'aria-hidden': 'true' }, icone('award', 20)),
    h('span', { class: 'rota-txt' }, h('strong', {}, d.titulo), h('span', { class: 'rota-ini' }, `${d.rotaNome}. ${d.resumo}`))))),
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
