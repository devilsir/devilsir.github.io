// Coordena a navegação, o mapa de etapas, a cena 3D e os painéis.
// Painel da estação em painel_estacao.js · ficha do lote em ficha_lote.js · modais/menu em modais.js.
import { h, limpar, toast, virgula } from './dom.js';
import { icone } from './icones.js';
import { fmtH } from '../rotas/comum.js';
import { renderPainelEstacao, renderRequisitos } from './painel_estacao.js';
import { renderFichaLote } from './ficha_lote.js';
import { abrirModal, fecharModal, modalOpcoes, modalEscolherRota, modalFimRota, modalAjuda, modalDesafios, modalComparar, modalEtapas, modalConfirmar } from './modais.js';
import { MenuPrincipal } from './menu_principal.js';
import { Piloto } from './piloto.js';
import { EtiquetaGuia } from './etiqueta_guia.js';
import { cartela } from './jogo_hud.js';
import { medirRequisito, objetoDoPasso, executarPasso } from './passos.js';

const VELOCIDADES = [60, 600, 3600];

export class UI {
  constructor(app, lab) {
    this.app = app;
    this.lab = lab;
    this.esq = document.getElementById('painelEsq');
    this.dir = document.getElementById('painelDir');
    this.mapa = document.getElementById('mapa');
    this.hud = document.getElementById('cenaHud');
    this.maqAberta = new Set();
    this.vivos = []; // funções de atualização incremental
    this.grafTipo = 'brix';
    this.fichaAba = 'dados'; // 'dados' | 'graficos' | 'historico'
    this.ultimoLog = null;
    this._trocandoLab = false;
    app.on((tipo, d) => this.evento(tipo, d));
    this.aplicarTemaInterface(localStorage.getItem('dtc.interfaceTema'));
    this.menuPrincipal = new MenuPrincipal(this);
    this.piloto = new Piloto(this);
    this.etiqueta = new EtiquetaGuia(this);
    this.fichaManual = false; // a pessoa abriu ou fechou a ficha por conta própria
    this.ligarNavegacao();
    this.proximoVivos = 0;
    app.aoQuadroUI = anim => { this.atualizarVivos(anim); this.etiqueta.quadro(); };
    this.renderTudo();
  }

  evento(tipo, d) {
    if (tipo === 'etapa' || tipo === 'reset' || tipo === 'concluida' || tipo === 'local') {
      this.renderTudo();
      this.resetarRolagemEsq();
      this.menuPrincipal.atualizarFundo();
      if (tipo === 'etapa') this.anunciarEtapa(d);
    } else if (tipo === 'catalogoModelo') {
      this.noCatalogo((c) => { c.atualizarSelecaoCatalogoEsq(this); c.renderCatalogoDir(this, { preservarRolagem: false }); });
      this.renderHud();
    } else if (tipo === 'escolherRota') {
      this.renderTudo();
      this.abrirMenuPrincipal();
    } else if (tipo === 'amostras' || tipo === 'ensaios' || tipo === 'decisao') {
      if (this.app.local === 'catalogo') return;
      this.atualizarBadgesTopo();
      this.renderDir();
      if (this.app.local === 'fabrica') {
        this.renderReqs();
        this.atualizarBadgesColeta();
      } else {
        this.lab.render();
      }
    } else if (tipo === 'log') {
      this.logLinha(d);
    } else if (tipo === 'aviso') {
      toast(d.texto);
    } else if (tipo === 'carregandoLab') {
      this._marcarCarregandoLab(d);
    } else if (tipo === 'tempo') {
      this.relogio();
      this.atualizarHudEstado();
    } else if (tipo === 'clique') {
      this.clique(d);
    } else if (tipo === 'hover') {
      if (this.noLaboratorio()) this.lab.hoverInstrumento(d);
    } else if (tipo === 'segurar') {
      if (this.noLaboratorio()) this.lab.segurarInstrumento(d.info, d.obj, d.ev);
    }
  }

  /** O catálogo importa todos os modelos do projeto: a interface dele só é baixada quando alguém o abre. */
  noCatalogo(fn) {
    import('./catalogo_ui.js').then((c) => { if (this.app.local === 'catalogo') fn(c); }).catch((erro) => console.error(erro));
  }

  resetarRolagemEsq() {
    this.esq.scrollTop = 0;
    const corpo = this.esq.querySelector('.painel-corpo');
    if (corpo) corpo.scrollTop = 0;
  }

  ligarNavegacao() {
    const app = this.app;
    document.getElementById('btLab').onclick = () => this.alternarLab();

    const btDir = document.getElementById('btToggleDir');
    if (btDir) btDir.onclick = () => this.alternarPainelDir();

    document.querySelectorAll('#tabsMovel button').forEach((b) => (b.onclick = () => this.abaMovel(b.dataset.painel)));
    this.abaMovel('painelEsq');

    window.addEventListener('keydown', (e) => {
      if (this.app.motor.editorCena || this.app.motor.pausaCena && document.getElementById('modal').hidden) return;
      const alvo = e.target instanceof Element ? e.target : null;
      if (this.menuPrincipal.aberto) return;
      if (e.key === 'Escape' && document.body.classList.contains('assistindo')) { e.preventDefault(); this.piloto.parar(); return; }
      if (!document.getElementById('modal').hidden) {
        if (e.key === 'Escape') { e.preventDefault(); this.fecharModal(); }
        return;
      }
      if (e.key === 'Escape' && this.app.local === 'lab' && this.app.lab3d?.st.segurando) {
        this.app.lab3d.soltar();
        return;
      }
      if (alvo?.matches('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      // Na vinícola, os atalhos são do jogo; os do simulador não fazem sentido lá.
      if (this.app.local === 'mercado') { this.app.jogo.atalho(e); return; }
      if (e.key === 'l' || e.key === 'L') this.alternarLab();
      else if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('apresentacao');
      else if (e.key === 'c' || e.key === 'C') {
        const v = app.motor.alternarCorte();
        this.renderHud();
        toast(v ? 'Corte/transparência ligado' : 'Corte desligado');
      } else if (e.key === 'm' || e.key === 'M') this.mapa.querySelector('[aria-current]')?.focus();
      else if (e.key === 'f' || e.key === 'F') this.focarProxima();
      else if (e.key === '?') this.ajuda();
    });
  }

  aplicarTemaInterface(escolha) {
    document.body.classList.toggle('interface-clara', escolha === 'claro');
  }

  definirTemaInterface(escolha) {
    localStorage.setItem('dtc.interfaceTema', escolha);
    this.aplicarTemaInterface(escolha);
  }

  abrirMenuPrincipal() { this.menuPrincipal.abrir(); }

  alternarPainelEsq(forcar = null) {
    const fechado = forcar != null ? !forcar : !document.body.classList.contains('esq-fechado');
    document.body.classList.toggle('esq-fechado', fechado);
    this.renderHud();
  }

  alternarPainelDir(forcar = null) {
    this.fichaManual = true;
    this.mostrarFicha(forcar);
  }

  mostrarFicha(forcar = null) {
    const fechado = forcar != null ? !forcar : !document.body.classList.contains('dir-fechado');
    document.body.classList.toggle('dir-fechado', fechado);
    const bt = document.getElementById('btToggleDir');
    if (bt) {
      bt.setAttribute('aria-pressed', String(!fechado));
      bt.classList.toggle('ativo', !fechado);
    }
  }

  abaMovel(id) {
    document.getElementById('palco').dataset.aba = id;
    document.querySelectorAll('#tabsMovel button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.painel === id)));
  }

  _marcarCarregandoLab({ texto, titulo = 'Laboratório', dica = '', progresso = null }) {
    const bl = document.getElementById('btLab');
    const tela = document.getElementById('labCarregando');
    const on = !!texto;
    tela.hidden = !on;
    this.app.motor.coberto = on;
    tela.classList.toggle('com-progresso', progresso != null);
    if (progresso != null) tela.style.setProperty('--progresso', Math.min(1, progresso).toFixed(3));
    document.getElementById('cena').setAttribute('aria-busy', String(on));
    bl.disabled = on;
    if (on) {
      document.getElementById('labCarregandoTitulo').textContent = titulo;
      document.getElementById('labCarregandoEtapa').textContent = texto;
      document.getElementById('labCarregandoDica').textContent = dica;
      if (!bl.dataset.abrindo) { bl.dataset.abrindo = '1'; limpar(bl).append(icone('flask', 15), h('span', {}, 'Abrindo Lab…')); }
    } else { delete bl.dataset.abrindo; this.atualizarBadgesTopo(); }
  }

  async abrirLab(focoInstr = null, amostraId = null) {
    if (this.app.local === 'mercado') return this.app.jogo.visitar('lab');
    if (this._trocandoLab) return;
    this._trocandoLab = true;
    try {
      if (focoInstr) this.lab.instr = focoInstr;
      if (amostraId) this.lab.selecionar(amostraId);
      await this.app.abrirLab();
      if (focoInstr && this.app.local === 'lab' && !this.app.motor.temDestaqueGuia) this.lab.focar();
    } finally {
      this._trocandoLab = false;
    }
  }

  async alternarLab(focoInstr = null) {
    if (this.app.jogo?.campusPausado) return this.app.jogo.voltarCampus();
    if (this.app.local === 'mercado') return this.app.jogo.visitar('lab');
    if (focoInstr) return this.abrirLab(focoInstr);
    if (this._trocandoLab) return;
    this._trocandoLab = true;
    const entrando = this.app.local !== 'lab';
    try {
      if (entrando) await this.app.abrirLab();
      else await this.app.voltarFabrica();
    } finally {
      this._trocandoLab = false;
    }
  }

  opcoes(aoFechar) { modalOpcoes(this, aoFechar); }
  escolherRota(modo = this.app.modo, aoFechar) { modalEscolherRota(this, modo, aoFechar); }
  fimRota() { modalFimRota(this); }
  modal(titulo, larga = false, subtitulo = '', aoFechar) { return abrirModal(titulo, larga, subtitulo, aoFechar); }
  fecharModal(navegando = false) { fecharModal(navegando); }
  ajuda(aoFechar) { modalAjuda(this, aoFechar); }
  listaDesafios(aoFechar) { return modalDesafios(this, aoFechar); }
  comparar() { modalComparar(this); }

  atualizarBadgesTopo() {
    const app = this.app;
    const bl = document.getElementById('btLab');
    const emLab = app.local === 'lab';
    const nAm = app.lote ? app.amostras.filter((a) => a.lotId.startsWith(app.lote.id)).length : 0;
    const nEn = app.lote ? app.ensaios.filter((e) => e.lotId?.startsWith(app.lote.id)).length : 0;

    bl.setAttribute('aria-pressed', String(emLab));
    limpar(bl).append(
      icone(emLab ? 'arrowLeft' : 'flask', 15),
      h('span', {}, emLab ? app.jogo?.campusPausado ? 'Voltar ao mapa' : 'Voltar à estação' : 'Laboratório'),
      !emLab && nAm > 0 ? h('span', { class: 'pill-cont', title: `${nAm} amostra(s) coletada(s)` }, String(nAm)) : '',
    );

    const bf = document.getElementById('badgeFicha');
    if (bf) bf.textContent = nAm + nEn > 0 ? String(nAm + nEn) : '';
  }

  atualizarBadgesColeta() {
    const app = this.app;
    if (!app.lote) return;
    this.esq.querySelectorAll('[data-ponto-id]').forEach((btn) => {
      const pid = btn.dataset.pontoId;
      const n = app.amostras.filter((a) => a.lotId.startsWith(app.lote.id) && a.ponto === pid).length;
      const badge = btn.querySelector('.coleta-badge');
      if (!badge) return;
      badge.textContent = n > 0 ? `${n} coleta${n > 1 ? 's' : ''}` : 'Coletar';
      badge.classList.toggle('novo', n === 0);
    });
  }

  renderTudo() {
    if (!this.app.guiaAtivo) this.app.motor.destacarGuia(null);
    const emLoja = this.app.local === 'mercado';
    document.body.classList.toggle('visita-mercado',emLoja);
    document.body.classList.toggle('bancada-jogo',!!this.app.jogo?.campusPausado && this.app.local === 'lab');
    this.atualizarBadgesTopo();
    if (emLoja) {
      this.lab.sincronizarOverlays();
      limpar(this.hud);
      return;
    }
    this.renderMapa();
    this.renderHud();
    if (this.app.local === 'catalogo') {
      this.lab.sincronizarOverlays();
      this.noCatalogo((c) => { c.renderCatalogoEsq(this); c.renderCatalogoDir(this); });
    } else if (this.app.local === 'lab') {
      this.lab.render();
      this.renderDir();
    } else {
      this.lab.sincronizarOverlays();
      this.renderEsq();
      this.renderDir();
    }
    this.relogio();
  }

  renderMapa() {
    const app = this.app;
    limpar(this.mapa);
    if (!app.rotaMod) {
      this.mapa.append(
        h('div', { class: 'mapa-vazio' }, icone('compass', 15), 'Escolha uma rota de bebida para iniciar a simulação.'),
      );
      return;
    }

    const total = app.rotaMod.etapas.length;
    const feitas = app.estado.concluidas.size;
    const pct = Math.round(((feitas + (app.estado.concluidas.has(app.etapaIdx) ? 0 : 0.35)) / total) * 100);

    const btEsq = h('button', { class: 'mapa-nav', type: 'button', 'aria-label': 'Rolar etapas para a esquerda', title: 'Etapas anteriores' }, icone('chevLeft', 15));
    const btDir = h('button', { class: 'mapa-nav', type: 'button', 'aria-label': 'Rolar etapas para a direita', title: 'Próximas etapas' }, icone('chevRight', 15));
    const trilha = h('div', { class: 'mapa-trilha' });

    app.rotaMod.etapas.forEach((et, i) => {
      const feita = app.estado.concluidas.has(i);
      const atual = i === app.etapaIdx;
      const pode = app.podeIr(i).ok;
      const situacao = atual ? ' (atual)' : feita ? ' (concluída)' : pode ? '' : ` (bloqueada: ${app.podeIr(i).motivo})`;
      if (i) trilha.append(h('span', { class: `fio${feita && app.estado.concluidas.has(i - 1) || atual && app.estado.concluidas.has(i - 1) ? ' feito' : ''}`, 'aria-hidden': 'true' }));
      trilha.append(h('button', { type: 'button', class: `chip${feita ? ' feita' : ''}${pode ? '' : ' bloq'}`, 'aria-current': atual ? 'step' : null, 'aria-label': `${i + 1}. ${et.titulo}${situacao}`, title: `${i + 1}. ${et.titulo}${situacao}`, onclick: () => app.irEtapa(i) },
        h('span', { class: 'ic', 'aria-hidden': 'true' }, feita && !atual ? icone('check', 13) : String(i + 1)), atual ? h('span', { class: 'chip-nome' }, et.titulo) : ''));
    });

    const atualizarSetas = () => {
      const max = trilha.scrollWidth - trilha.clientWidth;
      const semOverflow = max <= 4;
      btEsq.hidden = semOverflow;
      btDir.hidden = semOverflow;
      btEsq.disabled = trilha.scrollLeft <= 2;
      btDir.disabled = trilha.scrollLeft >= max - 2;
    };

    btEsq.onclick = () => trilha.scrollBy({ left: -240, behavior: 'smooth' });
    btDir.onclick = () => trilha.scrollBy({ left: 240, behavior: 'smooth' });
    trilha.addEventListener('scroll', atualizarSetas, { passive: true });
    trilha.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        trilha.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    const barra = h('div', { class: 'mapa-barra', 'aria-hidden': 'true' }, h('i', { style: { width: `${Math.min(100, pct)}%` } }));

    this.mapa.append(
      h(
        'button',
        { class: 'mapa-rota', type: 'button', title: 'Trocar de rota ou de lote', onclick: () => this.escolherRota() },
        h('span', { 'aria-hidden': 'true' }, app.rota.icone),
        h('span', {}, app.rotaMod.nome),
        h('span', { class: 'mapa-prog-txt', title: `${feitas} de ${total} etapas concluídas` }, `${app.etapaIdx + 1}/${total}`),
      ),
      btEsq,
      trilha,
      btDir,
      h('button', { type: 'button', class: 'mapa-etapas', onclick: () => modalEtapas(this) }, icone('layers', 15), h('span', {}, 'Etapas')),
      barra,
    );

    requestAnimationFrame(() => {
      trilha.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
      atualizarSetas();
    });
  }

  renderHud() {
    if (!this.hud) return;
    const app = this.app;
    limpar(this.hud);
    if (!app.estacao) return;

    const emLab = app.local === 'lab';
    const emCat = app.local === 'catalogo';
    const esqFechado = document.body.classList.contains('esq-fechado');
    const lupaLigada = !document.getElementById('lupa')?.hidden;
    const corteLigado = app.motor.corte;

    const pillTxt = emLab
      ? 'Bancada do Laboratório'
      : emCat
        ? 'Catálogo de Modelos 3D'
        : this.textoEstado();

    const pill = h(
      'div',
      { class: `hud-pill${app.processoAtivo ? ' ativo' : ''}${emLab ? ' lab' : ''}${emCat ? ' cat' : ''}`, id: 'hudEstado', hidden: !pillTxt },
      h('span', { class: 'dot-vivo', 'aria-hidden': 'true' }),
      h('span', { class: 'hud-estado-txt' }, pillTxt),
    );

    const btEsqToggle = h(
      'button',
      {
        class: 'hud-bt hud-bt-esq',
        type: 'button',
        'aria-pressed': String(esqFechado),
        title: esqFechado ? 'Expandir painel de controles' : 'Recolher painel de controles para ampliar a cena 3D',
        onclick: () => this.alternarPainelEsq(),
      },
      icone('panelLeft', 14),
      h('span', {}, esqFechado ? 'Mostrar controles' : 'Ampliar 3D'),
    );

    const barra = h('div', { class: 'hud-barra', role: 'toolbar', 'aria-label': 'Ferramentas rápidas da cena 3D' }, btEsqToggle, h('span', { class: 'hud-sep hud-sep-esq', 'aria-hidden': 'true' }));

    barra.append(
      h(
        'button',
        {
          class: 'hud-bt',
          type: 'button',
          'aria-pressed': String(corteLigado),
          title: 'Alternar modo corte/transparência dos tanques (C)',
          onclick: () => {
            const v = app.motor.alternarCorte();
            this.renderHud();
            toast(v ? 'Corte/transparência ligado' : 'Corte desligado');
          },
        },
        icone('scissors', 14),
        h('span', {}, 'Corte'),
      ),
    );

    if (!emCat) {
      barra.append(
        h(
          'button',
          {
            class: 'hud-bt',
            type: 'button',
            'aria-pressed': String(lupaLigada),
            title: 'Lupa microscópica esquemática (açúcar, etanol, leveduras e CO₂)',
            onclick: () => this.alternarLupa(),
          },
          icone('microscope', 14),
          h('span', {}, 'Lupa'),
        ),
      );
    }

    if (!emCat && !emLab && (app.estacao.maquinas?.length || 0) > 1) {
      barra.append(
        h(
          'button',
          {
            class: 'hud-bt',
            type: 'button',
            title: 'Focar próxima máquina da estação (F)',
            onclick: () => this.focarProxima(),
          },
          icone('target', 14),
          h('span', {}, 'Próxima'),
        ),
      );
    }

    barra.append(
      h(
        'button',
        {
          class: 'hud-bt',
          type: 'button',
          title: 'Enquadrar visão geral da cena',
          onclick: () => {
            const cam = app.estacao?.reenquadrar?.() || app.estacao?.camera;
            if (cam) app.motor.irPara(cam);
          },
        },
        icone('focus', 14),
        h('span', {}, 'Enquadrar'),
      ),
    );

    this.hud.append(
      h(
        'div',
        { class: 'hud-topo' },
        pill,
        !lupaLigada
          ? h('div', { class: 'hud-dica-cam', 'aria-hidden': 'true' }, emLab ? 'Clique peças/botões · Segure torneira · Dir.: ação alt. · Arrastar: girar' : 'Arrastar: girar · Scroll: zoom · Clique: focar')
          : '',
      ),
      h('div', { class: 'hud-base' }, barra),
    );
  }

  /** Com o painel aberto, o nome da etapa já está à vista: a etiqueta só avisa que algo está ligado. */
  textoEstado() {
    const { app } = this, nome = document.body.classList.contains('esq-fechado') ? app.etapa?.titulo || 'Estação' : '';
    return [nome, app.processoAtivo && 'Em operação'].filter(Boolean).join(' · ');
  }

  atualizarHudEstado() {
    const pill = document.getElementById('hudEstado');
    if (!pill || this.app.local !== 'fabrica') return;
    pill.classList.toggle('ativo', this.app.processoAtivo);
    const txt = pill.querySelector('.hud-estado-txt');
    if (txt) txt.textContent = this.textoEstado();
    pill.hidden = !this.textoEstado();
  }

  renderEsq() { renderPainelEstacao(this); }
  renderReqs() { renderRequisitos(this); }
  renderDir() {
    renderFichaLote(this);
    // Ficha vazia ou em tela estreita só tira espaço da cena: ela abre sozinha com a primeira amostra, se couber.
    const { app } = this;
    if (this.fichaManual || !app.lote || app.modo === 'desafio' || app.local !== 'fabrica') return;
    // Na aula ela nunca abre sozinha: o cartão "Agora" já diz qual amostra medir.
    this.mostrarFicha(app.modo === 'livre' && innerWidth >= 1500 && app.amostras.some((a) => a.lotId.startsWith(app.lote.id)));
  }

  async concluir() {
    const app = this.app, ultima = app.etapaIdx === app.rotaMod.etapas.length - 1, r = app.concluirEtapa();
    if (!r.ok) {
      // Na exploração livre ninguém fica preso: a próxima etapa abre com um lote de demonstração.
      if (app.modo === 'livre' && !ultima) { await app.irEtapa(app.etapaIdx + 1); return; }
      toast(r.motivo, 4500);
      return;
    }
    if (!ultima) await app.irEtapa(app.etapaIdx + 1);
    else { this.fimRota(); this.renderTudo(); }
  }

  /** Cartela com o nome da etapa e o aviso do que foi carregado. */
  anunciarEtapa({ demo, revisao, retomada }) {
    const { app } = this;
    toast('');
    if (document.body.classList.contains('assistindo') || app.modo === 'desafio') return;
    cartela(app.etapa.titulo, revisao ? 'Revisão' : `Etapa ${app.etapaIdx + 1} de ${app.rotaMod.etapas.length}`);
    if (demo) toast('Um lote de demonstração já está pronto para esta etapa.');
    else if (retomada) toast('Etapa retomada de onde você parou.');
  }

  atualizarAgora() {
    if (this.app.trocandoEtapa) return;
    this.guiaEstacao?.();
    for (const f of this.vivos) { try { f(); } catch (e) { console.error(e); } }
  }

  /** Leva o olhar ao controle e à peça 3D do passo. */
  mostrarPasso(passo) {
    const linha = passo.id && this.esq.querySelector(`[data-maq="${CSS.escape(passo.maquina)}"] [data-id="${CSS.escape(passo.id)}"]`);
    linha?.closest('details')?.setAttribute('open', '');
    linha?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    (linha?.querySelector('input:not(:disabled), select:not(:disabled), button:not(:disabled)') ?? linha)?.focus?.({ preventScroll: true });
    const obj = objetoDoPasso(this.app, passo);
    if (obj) this.app.motor.destacarGuia(obj, { forcar: true });
  }

  assistir() { this.piloto.iniciar(); }

  medirAgora(r) {
    const e = medirRequisito(this.app, r);
    toast(e ? `Leitura: ${e.resultado.texto}.` : 'Ainda não há líquido para medir neste ponto.');
  }

  recomecarEtapa(i = this.app.etapaIdx) {
    const { app } = this, titulo = app.rotaMod.etapas[i].titulo, depois = [...app.estado.concluidas].some((k) => k > i);
    modalConfirmar(this, depois || i < app.etapaIdx ? `Refazer a partir de ${titulo}?` : `Recomeçar ${titulo}?`,
      depois ? 'As etapas seguintes, com amostras, ensaios e decisões, serão apagadas.' : 'O lote volta a ser como era ao entrar nesta etapa. Amostras e ensaios dela serão apagados.',
      depois ? 'Refazer daqui' : 'Recomeçar', () => app.refazerEtapa(i));
  }

  atualizarVivos(anim) {
    if (anim.frameFixo != null) { this.proximoVivos = 0; return; }
    if (anim.t < this.proximoVivos) return;
    this.proximoVivos = anim.t + .32;
    if (this.app.local === 'lab') {
      if (this.lab.zoom?.isConnected && this.lab.zoom.getClientRects().length) this.lab.atualizar();
      else if (this.app.guiaAtivo) this.lab.atualizarPassoGuiado();
      return;
    }
    if (this.app.local !== 'fabrica' || !this.app.estacao) return;
    for (const f of this.vivos) { try { f(); } catch (e) { console.error(e); } }
    this.relogio();
  }

  ciclarVelocidade() {
    const idx = VELOCIDADES.indexOf(this.app.acel);
    this.app.acel = VELOCIDADES[(idx + 1) % VELOCIDADES.length];
    this.relogio();
    toast(`Velocidade do processo ajustada para ×${this.app.acel}`);
  }

  relogio() {
    const r = document.getElementById('relogio');
    const app = this.app;
    limpar(r).append(
      h('span', { class: `rel-dot${app.processoAtivo ? ' ativo' : ''}`, 'aria-hidden': 'true' }),
      icone('clock', 13),
      h('span', {}, fmtH(app.tSim - (app.lote?.criadoEm ?? 0))),
      !app.processoAtivo ? '' : h(
        'button',
        {
          type: 'button',
          class: 'acel',
          title: 'Clique para alternar a velocidade do tempo acelerado (×60, ×600, ×3600)',
          onclick: () => this.ciclarVelocidade(),
        },
        icone('fastForward', 13), ` ×${app.acel}`,
      ),
      app.local === 'lab'
        ? h('span', { class: 'rel-local' }, '· Laboratório (processo em espera)')
        : app.local === 'catalogo'
          ? h('span', { class: 'rel-local' }, '· Catálogo 3D')
          : '',
    );
  }

  logLinha(item) {
    if (item.tipo === 'sistema') return; // troca de etapa já aparece no mapa, no painel e na cartela
    this.ultimoLog = item;
    const el = document.getElementById('logLinha');
    if (el) el.textContent = virgula(item.txt);
  }

  clique({ info, obj, ev }) {
    if (this.noLaboratorio()) { this.lab.cliqueInstrumento(info, obj, ev); return; }
    if (this.app.local === 'catalogo' || this.app.local === 'mercado') return;
    const est = this.app.estacao;
    // A peça que brilha é um botão: clicar nela coleta a amostra pedida ou aciona o controle do passo.
    if (this.passo?.ponto && this.alvoPasso) {
      let o = obj;
      while (o && o !== this.alvoPasso) o = o.parent;
      if (o && executarPasso(this.app, this.passo)) { this.atualizarAgora(); return; }
    } else if (this.passo?.maquina && this.passo.maquina === info.maquina && this.alvoPasso && !this.passo.espera) {
      const c = est.maquinas.find((x) => x.id === info.maquina)?.controles().find((x) => x.id === this.passo.id);
      if (c && c.enabled !== false && (c.tipo === 'toggle' || c.tipo === 'botao')) { executarPasso(this.app, this.passo); this.atualizarAgora(); return; }
    }
    if (this.clicarParcela && info.maquina?.startsWith('parcela:')) {
      this.clicarParcela(Number(info.maquina.slice('parcela:'.length)));
      return;
    }
    const m = est?.maquinas.find((x) => x.id === info.maquina);
    if (!m) return;
    this.maqAberta.add(m.id);
    if (info.controle) {
      const c = m.controles().find((x) => x.id === info.controle);
      if (c && c.enabled !== false && c.tipo === 'toggle') c.acao(!c.valor);
    }
    if (!this.app.guiaAtivo || !this.app.motor.temDestaqueGuia) this.app.motor.focarObjeto(m.obj);
    if (document.body.classList.contains('esq-fechado')) this.alternarPainelEsq(true);
    const det = this.esq.querySelector(`[data-maq="${CSS.escape(m.id)}"]`);
    if (det) {
      det.open = true;
      det.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      det.querySelector('summary')?.focus();
    }
    this.guiaEstacao?.();
    if (!ev || !info.controle || !this.app.guiaAtivo) this.abaMovel('painelEsq');
  }

  noLaboratorio() {
    const {local,estacao} = this.app;
    return local === 'lab' || local === 'mercado' && estacao?.mercado.setor() === 'lab';
  }

  focarProxima() {
    const ms = this.app.estacao?.maquinas || [];
    if (!ms.length) return;
    this.iFoco = ((this.iFoco ?? -1) + 1) % ms.length;
    this.clique({ info: { maquina: ms[this.iFoco].id } });
  }

  alternarLupa() {
    const el = document.getElementById('lupa');
    el.hidden = !el.hidden;
    import('./lupa.js').then((m) => (el.hidden ? m.parar() : m.iniciar(this.app)));
    this.renderHud();
  }
}
