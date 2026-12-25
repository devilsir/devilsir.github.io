// Controlador da experiência 3D interativa do laboratório:
// - Overlays flutuantes no 3D: tooltip vivo de peça/botão, item "na mão", barra de estações da bancada e resultado flutuante;
// - Painel esquerdo limpo (3D-first): amostra ativa, guia contextual curto, vista ampliada/ocular e ações em lista recolhidas para acessibilidade.
import { movimentoReduzido } from '../render/movimento.js';
import { h, limpar, toast, virgula } from './dom.js';
import { icone } from './icones.js';
import { testeIodo, testeCO2 } from '../sim/instruments.js';
import { round } from '../sim/chem.js';
import { INSTR, metaInstrumento, instrumentosParaEnsaio } from './lab_catalogo.js';
import { desenharVistaInstrumento } from './lab_vistas.js';
import { abrirOcularNeubauer } from './neubauer.js';
import { criarControladorLupa3D } from './lupa3d.js';
import { controlesPrimeiraPessoa } from './controle_primeira_pessoa.js';
import { LISTA_CEPAS, CONTAMINANTES } from '../sim/leveduras.js';
import { ACOES_HIGIENE, estadoHigiene, executarHigiene } from '../sim/higiene.js';
import { marcarPasso } from './tutorial.js';
import { passoAtual } from './passos.js';
import { alvoPassoLab, proximoPassoLab } from './tutorial_lab.js';

const ESTACOES_DOCK = [
  ['geral', 'Bancada'],
  ['armarios_inf', 'Armários Inf.'],
  ['capela', 'Capelas (2)'],
  ['capela2', 'Capela 2'],
  ['descarte', 'Descarte'],
  ['chuveiro', 'Chuveiro'],
  ['seguranca', 'EPI e higiene'],
  ['geladeira', 'Geladeira'],
  ['picno', 'Balança'],
  ['refrat', 'Refrat.'],
  ['abbemat', 'Abbemat'],
  ['ph', 'pHmetro'],
  ['at', 'Bureta'],
  ['av', 'Acidez Vol.'],
  ['abv', 'ABValuer'],
  ['dens', 'Densím.'],
  ['iodo', 'Iodo'],
  ['co2', 'CO₂'],
  ['reagentes', 'Reagentes'],
  ['amostras', 'Amostras'],
  ['pia', 'Pia'],
  ['armario', 'Armário'],
  ['vacuo', 'Vácuo/Equip.'],
  ['gcms', 'GC-MS'],
  ['micro', 'Microscópio'],
  ['espectro', 'Espectrôm.'],
  ['alambique_lab', 'Alambique'],
  ['porta', 'Porta'],
];

export class Lab {
  constructor(app) {
    this.app = app;
    this.app.lab = this;
    this.instr = 'picno';
    this.dockAtivo = 'geral';
    this.amostraId = null;
    this.pendente = null;
    this.gotasSel = 3;
    this.padraoSel = 0.5;
    this.fatorSel = 10;
    this.tCO2 = 20;
    this.agitado = false;
    this.esq = document.getElementById('painelEsq');
    this.cenaEl = document.getElementById('cena');
    this._unsubLab3d = null;
    this._criarOverlays3D();
  }

  get I() { return this.app.inst; }
  get lab3d() { return this.app.lab3d || this.app.estacaoLab?.lab3d || null; }
  amostra() { return this.app.amostras.find((a) => a.id === this.amostraId) || null; }
  amostrasVisiveis() {
    const app = this.app;
    // Na aula, só as amostras do lote em estudo; as de outros lotes confundem.
    const doLote = (a) => a.lotId === app.lote.id || a.lotId.startsWith(`${app.lote.id}-`);
    if (app.rotaMod?.id !== 'vinho' || app.etapa?.id !== 'vinhedo') return app.modo === 'guiado' && app.lote ? app.amostras.filter(doLote) : app.amostras;
    const inicioSemana = app.estado.dados.ultimaVisita;
    return app.amostras.filter((a) => a.lotId === app.lote.id && a.etapaId === 'vinhedo' && a.t >= inicioSemana);
  }

  _criarOverlays3D() {
    if (!this.cenaEl) return;
    this.tipEl = h('div', { id: 'labTip', class: 'lab-tip', hidden: true, 'aria-hidden': 'true' });
    this.maoEl = h('div', { id: 'labMao', class: 'lab-mao', hidden: true, role: 'status', 'aria-live': 'polite' });
    this.dockEl = h('div', { id: 'labDock3d', class: 'lab-dock3d', hidden: true, role: 'toolbar', 'aria-label': 'Estações da bancada 3D' });
    this.trilhoDock = h('div',{id:'labDockOpcoes',class:'lab-dock-trilho'});
    const navegar = (direcao,rotulo) => h('button',{type:'button',class:'dock3d-seta','aria-label':rotulo,'aria-controls':this.trilhoDock.id,
      onclick:() => this.trilhoDock.scrollBy({left:direcao*Math.max(100,this.trilhoDock.clientWidth-48),
        behavior:movimentoReduzido() ? 'instant' : 'smooth'})},
      icone(direcao < 0 ? 'chevLeft' : 'chevRight',15));
    this.dockAnterior = navegar(-1,'Mostrar estações anteriores');
    this.dockProximo = navegar(1,'Mostrar próximas estações');
    this.dockEl.append(this.dockAnterior,this.trilhoDock,this.dockProximo);
    this.trilhoDock.addEventListener('scroll',() => this.atualizarSetasDock(),{passive:true});
    new ResizeObserver(() => this.atualizarSetasDock()).observe(this.trilhoDock);
    this.resFloatEl = h('div', { id: 'labRes3d', class: 'lab-res3d', hidden: true, role: 'region', 'aria-label': 'Resultado obtido' });
    this.explorarBt = h('button', { class: 'bt mini', type: 'button', 'aria-pressed': 'false', onclick: () => this.alternarExploracao() }, 'Explorar a pé');
    this.explorarAlvo = h('span', { class: 'walk-target', 'aria-live': 'polite' });
    this.explorarHud = h('div', { class: 'walk-hud', hidden: true }, this.explorarBt,
      h('button', { class: 'bt mini', type: 'button', onclick: () => this.app.jogo?.abrir('personagem') }, 'Personagem'));
    this.explorarTeclas = h('div', { class: 'walk-controls', hidden: true },
      h('span', { class: 'walk-instrucao' }, 'WASD · Arraste para olhar · E usar · C agachar · Espaço pular · Z zoom'),
      this.explorarAlvo,
      controlesPrimeiraPessoa(() => this.lab3d?.explorador));
    this.lupa3d = criarControladorLupa3D(this.app.motor);
    this.cenaEl.append(this.tipEl, this.maoEl, this.dockEl, this.resFloatEl, this.explorarHud, this.explorarTeclas);
  }

  alternarExploracao() {
    const explorar = this.lab3d?.explorador;
    if (!explorar) return;
    this.app.jogo?.ui.abaMovel('cena');
    explorar.alternar();
  }

  mudarExploracao() {
    const ativo = this.lab3d?.explorador?.ativo ?? false;
    const emCaminhada = ativo && this.app.local === 'lab';
    this.explorarBt.setAttribute('aria-pressed', String(ativo));
    this.explorarBt.textContent = ativo ? 'Câmera de bancada' : 'Explorar a pé';
    this.explorarTeclas.hidden = !ativo;
    this.cenaEl.classList.toggle('primeira-pessoa-lab', emCaminhada);
    document.body.classList.toggle('em-caminhada-lab', emCaminhada);
    if (!ativo) this.atualizarAlvoExploracao('');
  }

  atualizarAlvoExploracao(nome) {
    this.explorarAlvo.textContent = nome ? `E · ${nome}` : '';
    this.explorarAlvo.title = nome;
  }

  abrirLupaPF(estadoPF) {
    if (!estadoPF) return;
    if (!this.lupa3d && this.app.motor) this.lupa3d = criarControladorLupa3D(this.app.motor);
    this.lupa3d?.abrir(estadoPF);
  }

  fecharLupaPF() {
    this.lupa3d?.fechar();
  }

  _vincularLab3d() {
    const l3 = this.lab3d;
    if (!l3 || this._unsubLab3d) return;
    this._unsubLab3d = l3.on(() => {
      this.renderMao3D();
      this.renderGuiaEBadges();
    });
  }

  sincronizarOverlays() {
    const emLab = this.app.local === 'lab';
    if (!emLab) {
      if (this.tipEl) this.tipEl.hidden = true;
      if (this.maoEl) this.maoEl.hidden = true;
      if (this.dockEl) this.dockEl.hidden = true;
      if (this.resFloatEl) this.resFloatEl.hidden = true;
      this.explorarHud.hidden = true;
      this.explorarTeclas.hidden = true;
      this.cenaEl?.classList.remove('primeira-pessoa-lab');
      document.body.classList.remove('em-caminhada-lab');
      this.fecharLupaPF();
      return;
    }
    this._vincularLab3d();
    this.explorarHud.hidden = false;
    this.mudarExploracao();
    this.renderDock3D();
    this.renderMao3D();
    this.renderResFlutuante();
  }

  avisar(txt) {
    toast(txt);
  }

  registrarLeitura(a, r) {
    if (r.valido !== false && !r.erros?.length) this.analiseGuiadaRegistrada = { id: a.id, instr: this.instr };
    this.pendente = null;
    this.app.registrarEnsaio(a, r, metaInstrumento(this.instr)[1]);
    toast('Ensaio registrado na ficha do lote.');
    this.renderRes();
    this.renderResFlutuante();
    this.atualizarPassoGuiado();
  }

  aplicarHigiene(acao) {
    const dados = this.app.estado?.dados;
    const antes = estadoHigiene(dados);
    const estados = [antes.bancada, antes.utensilios];
    const mensagem = executarHigiene(dados, acao);
    this.atualizarHigiene();
    if (!mensagem) return;
    const depois = estadoHigiene(dados);
    if (estados[0] !== depois.bancada || estados[1] !== depois.utensilios) this.app.registrar(mensagem);
    this.avisar(mensagem);
  }

  atualizarHigiene() {
    if (!this.higieneStatus) return;
    const { bancada, utensilios } = estadoHigiene(this.app.estado?.dados);
    this.higieneStatus.textContent = `Bancada ${bancada} · Utensílios ${utensilios}`;
  }

  painelHigiene() {
    this.higieneStatus = h('p', { class: 'fonte', role: 'status' });
    this.atualizarHigiene();
    return h('details', { class: 'caderno-det', open: this.higieneAberta,
      ontoggle: (ev) => { this.higieneAberta = ev.target.open; } },
      h('summary', {}, 'EPI e higiene'),
      h('div', { class: 'caderno-corpo' }, this.higieneStatus,
        h('p', { class: 'fonte' }, 'O estado de higiene entra no risco de contaminação ao preparar o inóculo.'),
        h('button', { type: 'button', class: 'bt mini', onclick: () => this.focar('seguranca') }, 'Ver EPI e produtos em 3D'),
        h('button', { type: 'button', class: 'bt mini', onclick: () => this.alternarExploracao() }, 'Controlar o personagem'),
        ...ACOES_HIGIENE.map(([id, nome]) => h('button', { type: 'button', class: 'bt mini', onclick: () => this.aplicarHigiene(id) }, nome))));
  }

  selecionar(id) {
    this.amostraId = id;
    const a = this.amostra();
    if (this.I.ph.imerso === 'amostra') {
      this.I.ph.executar('retirar');
      toast('Eletrodo retirado da amostra anterior (lave antes de imergir na nova).');
    }
    for (const k of ['refrat', 'ph', 'at', 'av', 'picno', 'abv', 'dens', 'micro', 'espectro']) this.I[k].amostra = a;
    if (this.app.local === 'lab') this.render();
  }

  // ---------------- Eventos diretos vindos do motor 3D ----------------

  hoverInstrumento({ info, obj, ev } = {}) {
    if (!this.tipEl) return;
    clearTimeout(this._tipTimer);
    if (this.app.local !== 'lab' || !info) {
      this.tipEl.hidden = true;
      return;
    }
    const inter = info.interacao;
    let titulo = '';
    let dica = '';
    let badge = '';
    if (inter) {
      titulo = typeof inter.titulo === 'function' ? inter.titulo() : (inter.titulo || '');
      dica = typeof inter.dica === 'function' ? inter.dica() : (inter.dica || '');
      const circuito = this.lab3d?.circuitoDoObjeto(obj);
      if (this.lab3d?.temEnergia(circuito) === false) dica = 'Sem energia. Ligue a tomada deste aparelho.';
      else if (inter.segurar) badge = 'SEGURE = FLUXO';
    } else if (info.dica) {
      titulo = info.dica;
      dica = 'Toque/clique para aproximar a câmera';
    }
    if (!titulo) { this.tipEl.hidden = true; return; }

    limpar(this.tipEl).append(
      h('div', { class: 'lab-tip-topo' }, h('strong', {}, titulo), badge ? h('span', { class: 'lab-tip-badge' }, badge) : ''),
      inter?.descricao ? h('div', { class: 'lab-tip-dica' }, inter.descricao) : '',
      dica ? h('div', { class: 'lab-tip-dica' }, dica) : '',
    );
    this.tipEl.hidden = false;

    if (Number.isFinite(ev?.clientX) && this.cenaEl) {
      const r = this.cenaEl.getBoundingClientRect();
      const x = ev.clientX - r.left + 16;
      const y = ev.clientY - r.top + 16;
      const maxX = Math.max(12, r.width - this.tipEl.offsetWidth - 14);
      const maxY = Math.max(12, r.height - this.tipEl.offsetHeight - 14);
      this.tipEl.style.left = `${Math.min(maxX, Math.max(12, x))}px`;
      this.tipEl.style.top = `${Math.min(maxY, Math.max(12, y))}px`;
    }
    if (ev?.pointerType !== 'mouse' && window.matchMedia('(pointer: coarse)').matches) {
      this._tipTimer = setTimeout(() => { if (this.tipEl) this.tipEl.hidden = true; }, 4200);
    }
  }

  cliqueInstrumento(info, obj, ev) {
    if (!info) return;
    if (this.lab3d?.temEnergia(this.lab3d.circuitoDoObjeto(obj)) === false) {
      this.avisar('Sem energia. Ligue a tomada deste aparelho.');
      return;
    }
    if (info.interacao?.acao) {
      const inter = info.interacao;
      const dist = this.app.motor.orb.raio;
      const abbemat = inter.id?.startsWith('refrat:bench_');
      const aproximarAbbemat = abbemat && this.dockAtivo !== 'abbemat' && !this.lab3d?.explorador?.ativo;
      if (inter.instr && INSTR.some(([id]) => id === inter.instr)) {
        const mudou = this.instr !== inter.instr;
        this.instr = inter.instr;
        if (!abbemat && mudou && dist > 2.3 && !this.lab3d?.explorador?.ativo) this.focar(inter.instr);
      }
      inter.acao(ev, obj);
      if (aproximarAbbemat) {
        this.dockAtivo = 'abbemat';
        this.focar('abbemat');
      }
      if (inter.descricao && inter.descricaoNoClique !== false) this.avisar(inter.descricao);
      if (Number.isFinite(ev?.clientX)) {
        if (inter.ocultarDicaAposClique || !this.app.motor._visivelNaCena(obj)) this.app.motor.limparHover();
        else this.hoverInstrumento({ info, obj, ev });
      }
      this.renderDock3D();
      this.renderMao3D();
      return;
    }
    const k = (info.maquina || '').replace('inst:', '');
    if (info.dica && Number.isFinite(ev?.clientX) && window.matchMedia('(pointer: coarse)').matches) {
      this.hoverInstrumento({ info, obj, ev });
    }
    if (k === 'amostras') { this.focar('amostras'); return; }
    if (k === 'bureta') this.instr = this.I.bureta.erlen?.origem === 'av' ? 'av' : 'at';
    else if (INSTR.some(([id]) => id === k)) this.instr = k;
    this.render();
    this.focar(this.instr);
  }

  segurarInstrumento(info, obj, ev) {
    if (info?.interacao?.aoSegurar && this.lab3d?.temEnergia(this.lab3d.circuitoDoObjeto(obj)) !== false) {
      info.interacao.aoSegurar(ev, obj);
      this.renderDock3D();
    }
  }

  focar(chave = null) {
    const k = chave || this.instr;
    const est = this.app.estacao;
    if (est?.mercado || this.lab3d?.equipDisponivel?.(k) === false) return;
    if (est?.explorador?.ativo) est.explorador.alternar(false, { focar: false });
    if (est?.cameras?.[k]) {
      this.app.motor.irPara(est.cameras[k]);
      return;
    }
    const f = est?.focos;
    const alvo = f?.[k === 'at' ? 'bureta' : k];
    if (alvo) this.app.motor.focarObjeto(alvo, 0.9);
  }

  /** Executa uma ação originada de um clique 3D e sincroniza painel, zoom e resultado flutuante. */
  executar3D(fn, instrId = null) {
    if (instrId && INSTR.some(([id]) => id === instrId)) {
      const mudou = this.instr !== instrId;
      this.instr = instrId;
      if (mudou) this.render();
    }
    try {
      const r = fn();
      if (r && typeof r === 'object' && (r.tipo || r.erro)) {
        if (r.erro) toast(r.erro);
        else {
          this.pendente = r;
          toast(`Leitura: ${r.texto}`);
        }
        this.renderRes();
        this.renderResFlutuante();
      } else if (typeof r === 'string' && r) {
        toast(r);
      }
    } catch (e) {
      console.error(e);
      toast(`Erro: ${e.message}`);
    }
    this.montarPassos();
    this.renderGuiaEBadges();
    this.renderDock3D();
    this.renderMao3D();
    this.atualizar();
  }

  /** Ação da pia inox 3D: limpa/esvazia a vidraria do instrumento ativo ou da mão. */
  acaoPia3D() {
    const l3 = this.lab3d;
    const I = this.I;
    if (l3) {
      l3.st.piaJatoT = 1.15;
      l3.som.tocar('jato');
    }
    if (l3?.st.segurando) {
      const nome = l3.st.segurando.label;
      l3.soltar();
      toast(`Item guardado/lavado (${nome}).`);
      return;
    }
    const k = this.instr;
    if (k === 'picno') {
      if (l3?.st.balNoPrato === 'barquinha' || l3?.st.barquinhaSolido) {
        l3.limparBarquinha();
        toast('Barquinha esvaziada e limpa na pia.');
      } else if (I.picno.s.conteudo) {
        this.executar3D(() => I.picno.executar('esvaziar'), 'picno');
      } else {
        this.executar3D(() => I.picno.executar('lavar'), 'picno');
      }
      return;
    }
    if (k === 'at' || I.bureta.erlen) {
      this.executar3D(() => I.at.executar('descartar'), 'at');
      return;
    }
    if (k === 'av') {
      this.executar3D(() => I.av.executar('reset'), 'av');
      return;
    }
    if (k === 'dens') {
      this.executar3D(() => I.dens.executar('esvaziar'), 'dens');
      return;
    }
    if (k === 'abv') {
      if (I.abv.acoplado) I.abv.executar('retirar');
      this.executar3D(() => I.abv.executar('enxaguar'), 'abv');
      return;
    }
    if (k === 'ph') {
      if (I.ph.imerso) I.ph.executar('retirar');
      this.executar3D(() => I.ph.executar('lavar'), 'ph');
      return;
    }
    if (k === 'refrat') {
      if (!I.refrat.tampaAberta) I.refrat.executar('tampa');
      this.executar3D(() => I.refrat.executar('limpar'), 'refrat');
      return;
    }
    toast('Água correndo na pia.');
  }

  instrumentosPedidos() {
    const app = this.app;
    if (app.modo === 'desafio' || !app.etapa) return new Set();
    const out = new Set();
    for (const r of app.requisitos()) {
      if (r.ok) continue;
      for (const id of instrumentosParaEnsaio(r.ensaio, r.descricao)) out.add(id);
    }
    return out;
  }

  // ---------------- Overlays flutuantes no 3D ----------------

  renderMao3D() {
    if (!this.maoEl) return;
    const seg = this.lab3d?.st.segurando;
    if (this.app.local !== 'lab' || !seg) {
      this.maoEl.hidden = true;
      return;
    }
    limpar(this.maoEl).append(
      h('span', { class: 'lab-mao-cor', style: { background: seg.cor || '#38bdf8' }, 'aria-hidden': 'true' }),
      h('span', { class: 'lab-mao-txt' }, h('strong', {}, 'Na mão: '), seg.label, ' · clique no alvo luminoso'),
      h('button', { type: 'button', class: 'lab-mao-soltar', title: 'Soltar item (Esc)', onclick: () => this.lab3d?.soltar() }, 'Soltar'),
    );
    this.maoEl.hidden = false;
  }

  renderDock3D() {
    if (!this.dockEl) return;
    if (this.app.local !== 'lab') { this.dockEl.hidden = true; return; }
    const pedidos = this.instrumentosPedidos();
    const somOn = this.lab3d?.som?.ativo !== false;

    const disponiveis = ESTACOES_DOCK.filter(([id]) => this.lab3d?.equipDisponivel?.(id) !== false);
    const chave = `${this.dockAtivo}|${somOn}|${[...pedidos].join(',')}|${disponiveis.length}`;
    this.dockEl.hidden = false;
    if (this.trilhoDock.dataset.chave === chave) return;
    this.trilhoDock.dataset.chave = chave;
    const posicao = this.trilhoDock.scrollLeft;
    limpar(this.trilhoDock).append(
      ...disponiveis.map(([id, rot]) => {
        const ativo = id === (this.dockAtivo || this.instr);
        const ped = pedidos.has(id);
        return h(
          'button',
          {
            type: 'button',
            class: `dock3d-bt${ativo ? ' ativo' : ''}${ped ? ' pedido' : ''}`,
            title: ped ? `${rot} — pedido na etapa atual` : `Ir para ${rot} no 3D`,
            onclick: () => {
              this.dockAtivo = id;
              const instrumento = id === 'abbemat' ? 'refrat' : id;
              const selecionarInstr = INSTR.some(([k]) => k === instrumento);
              this.focar(id);
              if (selecionarInstr) {
                this.instr = instrumento;
                if (instrumento === 'refrat') this.I.refrat.modoLeitura = id === 'abbemat' ? 'digital' : 'optico';
                this.pendente = null;
                this.render();
              }
              if (selecionarInstr && this.app.guiaAtivo) this.atualizarPassoGuiado(true);
              this.renderDock3D();
            },
          },
          ped ? h('span', { class: 'dock3d-dot', 'aria-hidden': 'true' }) : '',
          rot,
        );
      }),
      h('span', { class: 'hud-sep', 'aria-hidden': 'true' }),
      h(
        'button',
        {
          type: 'button',
          class: `dock3d-bt${somOn ? '' : ' mudo'}`,
          title: somOn ? 'Desativar sons táteis do laboratório' : 'Ativar sons táteis do laboratório',
          onclick: () => {
            if (!this.lab3d) return;
            this.lab3d.som.ativo = !this.lab3d.som.ativo;
            this.renderDock3D();
          },
        },
        somOn ? '🔊' : '🔇',
      ),
    );
    this.trilhoDock.scrollLeft = posicao;
    this.atualizarSetasDock();
  }

  atualizarSetasDock() {
    const t = this.trilhoDock;
    this.dockAnterior.disabled = t.scrollLeft <= 1;
    this.dockProximo.disabled = t.scrollLeft+t.clientWidth >= t.scrollWidth-1;
  }

  renderResFlutuante() {
    if (!this.resFloatEl) return;
    const r = this.pendente;
    if (this.app.local !== 'lab' || !r) {
      this.resFloatEl.hidden = true;
      return;
    }
    const a = this.app.amostras.find((x) => x.id === r.amostraId) || this.amostra();
    const modo = this.app.modo;
    const mostraDiag = modo !== 'desafio' || this.app.desafio?.respondido;
    const ref = r.tipo === 'zero' || r.tipo === 'branco';

    limpar(this.resFloatEl).append(
      h(
        'div',
        { class: 'lab-res3d-topo' },
        h('span', { class: 'lab-res3d-tag' }, ref ? 'Referência' : 'Leitura obtida'),
        h('button', { type: 'button', class: 'lab-res3d-fechar', 'aria-label': 'Fechar leitura', onclick: () => { this.pendente = null; this.renderRes(); this.renderResFlutuante(); } }, '×'),
      ),
      h('div', { class: 'lab-res3d-val' }, virgula(r.texto)),
      r.calculo ? h('div', { class: 'lab-res3d-calc' }, r.calculo) : '',
      mostraDiag && r.erros?.length
        ? h('div', { class: 'lab-res3d-diag erro' }, '✖ ', r.erros.join('; '))
        : mostraDiag && !ref
          ? h('div', { class: 'lab-res3d-diag ok' }, '✓ Procedimento conforme')
          : '',
      !ref
        ? h(
          'button',
          {
            type: 'button',
            class: `bt mini ${r.erros?.length ? 'cobre' : 'sucesso'}`,
            style: { width: '100%', marginTop: '6px' },
            disabled: !a || null,
            onclick: () => this.registrarLeitura(a, r),
          },
          icone('clipboard', 14),
          'Registrar na ficha do lote',
        )
        : '',
    );
    this.resFloatEl.hidden = false;
  }

  // ---------------- Guia contextual 3D (curto e visual) ----------------

  guiaAtual3D() {
    const I = this.I;
    const k = this.instr;
    const s3 = this.lab3d?.st;
    const a = this.amostra();

    if (k === 'picno') {
      const s = I.picno.s;
      const pills = [
        ['Seco', s.estado === 'seco'],
        ['20 °C', s.T <= 20.05],
        ['mp', s.mp != null],
        ['mH2O', s.mH2O != null],
        ['ma', s.ma != null],
        ['Capela fechada', !(s3?.balPortaEsq || s3?.balPortaDir)],
      ];
      let dica = 'Clique nos equipamentos na bancada: picnômetro, portas da balança, botões TARA / PESAR / CALC, banho 20 °C ou reagentes sólidos na prateleira.';
      if (s3?.balNoPrato === 'barquinha') {
        dica = 'Barquinha na balança: clique TARA para zerar, pegue Ácido cítrico ou K₂S₂O₅ na prateleira superior e clique na barquinha para despejar e pesar!';
      } else if (s.mp == null) {
        dica = s.estado !== 'seco'
          ? '1) Clique no frasco de Álcool 92,8° atrás da balança para lavar e secar o picnômetro.'
          : s3?.picnoLocal !== 'balanca'
            ? '2) Clique no picnômetro sobre o tapete para colocá-lo no prato da balança.'
            : '3) Feche as portas de vidro (se abertas) e aperte o botão verde PESAR na balança para obter mp.';
      } else if (s.mH2O == null) {
        dica = !s.conteudo
          ? '4) Clique na Pisseta de água destilada atrás da balança para encher o picnômetro.'
          : !s.tampa
            ? '5) Clique na tampa capilar ao lado para tampar e enxugar, e mergulhe no banho 20 °C.'
            : s.T > 20.05
              ? '6) Clique no Banho termostático inox (20 °C) para equilibrar a temperatura.'
              : s3?.picnoLocal !== 'balanca'
                ? '7) Clique no picnômetro para levá-lo à balança.'
                : '8) Aperte o botão verde PESAR para registrar mH2O.';
      } else if (s.ma == null) {
        dica = s.conteudo?.tipo === 'agua'
          ? '9) Clique no Álcool 92,8° ou na Pia para esvaziar e secar o picnômetro.'
          : !s.conteudo
            ? '10) Para fermentados, clique na chapa do micro-destilador à esquerda e complete o balão de 50 mL; ou pegue a amostra na estante e clique no picnômetro.'
            : !s.tampa
              ? '11) Clique na tampa capilar e equilibre no banho 20 °C.'
              : s3?.picnoLocal !== 'balanca'
                ? '12) Coloque o picnômetro no prato da balança.'
                : '13) Aperte PESAR para registrar ma.';
      } else {
        dica = 'Pesagens mp, mH2O e ma prontas! Clique no botão laranja CALC na balança (ou no caderno 3D) para consultar a Tabela 5.3.';
      }
      return { dica, pills, extra: s3?.balUltimoRegistro };
    }

    if (k === 'refrat') {
      const r = I.refrat, P = r.prisma;
      if (r.modoLeitura === 'digital') {
        return {
          dica: r.poco ? (r.poco.medido ? 'Registre a leitura na ficha do lote.' : 'Pressione START no refratômetro digital.')
            : 'Abra a tampa do Abbemat e clique no poço com a amostra na mão.',
          pills: [['Abbemat', true], ['Poço preenchido', !!r.poco]],
        };
      }
      const pills = [
        ['Tampa', !r.tampaAberta],
        ['Zero 0,0', r.zeroConferido],
        ['Foco', r.nitido],
        [`${r.escala[0]}–${r.escala[1]}°`, true],
      ];
      let dica = 'Opere o refratômetro em 3D: abra a tampa azul, limpe no papel, pingue água/amostra, gire a ocular e o parafuso de latão.';
      if (!r.zeroConferido) {
        dica = !r.tampaAberta && P.conteudo === 'agua'
          ? 'Gire o anel da ocular para focar e clique no parafuso de latão no topo até a linha bater em 0,0 °Brix.'
          : !r.tampaAberta
            ? 'Clique na tampa azul do prisma para abrir.'
            : P.sujo || P.gotas
              ? 'Clique no papel macio ao lado para limpar o prisma.'
              : 'Clique no frasquinho de água destilada ao lado para pingar no prisma (zero), depois feche a tampa.';
      } else if (P.conteudo !== 'amostra') {
        dica = !r.tampaAberta
          ? 'Zero OK! Abra a tampa azul, limpe no papel macio e clique na pipeta Pasteur para pingar a amostra.'
          : P.gotas
            ? 'Clique no papel macio para secar o prisma antes da amostra.'
            : 'Com a amostra na mão, clique no prisma aberto. Você também pode usar a pipeta Pasteur.';
      } else {
        dica = r.tampaAberta
          ? 'Clique na tampa azul para fechar sobre a amostra.'
          : !r.nitido
            ? 'Clique no anel de foco da ocular até a linha ficar nítida.'
            : 'Clique na lente azul da ponta da ocular para ler o °Brix!';
      }
      return { dica, pills };
    }

    if (k === 'ph') {
      const m = I.ph;
      const pills = [
        ['ON', m.ligado],
        ['pH 7', m.cal.p7],
        ['pH 4', m.cal.p4],
        ['Lavado', m.lavado],
        ['Estável', m.imerso ? m.t >= 20 : false],
      ];
      let dica = 'Clique nos botões físicos ON / CAL / LER, nos 4 béqueres coloridos e na pisseta de enxágue.';
      if (!m.ligado) dica = 'Clique no botão azul ON na frente do pHmetro para ligar o visor.';
      else if (!m.cal.p7) dica = m.imerso === 'b7' ? (m.t >= 20 ? 'Estável! Clique no botão verde CAL para confirmar pH 7,00.' : 'Aguarde o visor estabilizar ao vivo (ou clique +10s) e aperte CAL.') : 'Clique no béquer azul (pH 7) para imergir o eletrodo.';
      else if (!m.cal.p4) dica = !m.lavado && m.imerso !== 'b4' ? 'Clique na pisseta atrás do pHmetro (ou no béquer de água) para lavar o eletrodo.' : m.imerso === 'b4' ? (m.t >= 20 ? 'Estável! Clique no botão verde CAL para confirmar pH 4,00.' : 'Aguarde estabilizar (ou clique +10s) e aperte CAL.') : 'Clique no béquer vermelho (pH 4) para imergir.';
      else if (m.imerso !== 'amostra') dica = !m.lavado ? 'Lave o eletrodo clicando na pisseta antes de medir a amostra.' : 'Clique no béquer da amostra para imergir o eletrodo.';
      else dica = m.t >= 20 ? 'Leitura estável! Aperte o botão laranja LER na frente do pHmetro.' : 'Aguarde a leitura estabilizar ao vivo (ou clique +10s) e aperte LER.';
      return { dica, pills };
    }

    if (k === 'at') {
      const b = I.bureta;
      const pills = [
        ['NaOH', b.nivel > 0.1],
        ['Branco', I.at.branco != null],
        ['Erlen', !!b.erlen],
        ['Fenol', !!b.erlen?.fenol],
        ['V₀', b.leituraInicial != null],
      ];
      let dica = 'Clique no frasco NaOH, nas pipetas (5/10/25 mL), na pisseta (branco), na fenolftaleína e na torneira azul da bureta.';
      if (b.nivel <= 0.1) dica = 'Clique no frasco NaOH 0,1 N à esquerda (ou no topo da bureta) para encher e zerar.';
      else if (!b.erlen) dica = I.at.branco == null ? 'Clique na pisseta à direita para preparar o BRANCO, ou clique numa pipeta (5/10/25 mL) à esquerda para pipetar a amostra.' : 'Clique numa pipeta volumétrica (5, 10 ou 25 mL) à esquerda para carregar a amostra no Erlenmeyer.';
      else if (!b.erlen.fenol) dica = 'Clique no frasco âmbar de Fenolftaleína 1 % à direita para pingar 3 gotas.';
      else if (b.leituraInicial == null) dica = 'Clique no visor digital preso na haste da bureta para anotar o volume inicial (V₀).';
      else if (b.cor().rosa === 0) dica = 'Segure a torneira azul PTFE para fluxo rápido ou clique para gotejar (0,05 mL) até o primeiro rosa claro!';
      else dica = 'Viragem visível! Clique no visor digital da haste para anotar Vf e calcular a acidez.';
      return { dica, pills };
    }

    if (k === 'av') {
      const s = I.av.s;
      const pills = [
        ['Amostra', s.borbulhador > 0],
        ['Água', s.gerador > 0],
        ['Condens.', s.conectado],
        ['Manta', s.aquecendo],
        [`${s.destiladoML} mL`, s.destiladoML >= 100],
      ];
      let dica = 'Opere o Cazenave-Ferré no 3D: carregue borbulhador e gerador, conecte o condensador, ligue a manta e gire a torneira vermelha.';
      if (!s.borbulhador) dica = '1) Clique no borbulhador central para pipetar 10 mL da amostra.';
      else if (!s.gerador) dica = '2) Clique no balão sobre a manta azul para adicionar 250 mL de água destilada.';
      else if (!s.conectado) dica = '3) Clique no condensador Liebig inclinado para conectar o aparelho.';
      else if (!s.aquecendo) dica = '4) Clique no painel/dial frontal da manta aquecedora para ferver (torneira aberta purga CO₂).';
      else if (s.torneiraVapor === 'aberta') dica = '5) Clique na torneira vermelha no topo para FECHAR e passar o vapor pela amostra!';
      else if (s.destiladoML < 100) dica = `6) Clique no Erlenmeyer coletor à direita para recolher destilado (${s.destiladoML}/100 mL).`;
      else dica = '7) 100 mL recolhidos! Clique no botão TITULAR (ou no Erlenmeyer) para levar à bureta.';
      return { dica, pills };
    }

    if (k === 'abv') {
      const ab = I.abv;
      const nCal = [0, 0.2, 0.5, 1.0, 2.0].filter((p) => ab.calOK[p]).length;
      const pills = [
        ['POWER', ab.ligado],
        ['Warmup', ab.aquecimentoMin >= 5],
        [`Cal ${nCal}/5`, nCal === 5],
        ['Acoplado', ab.acoplado],
        ['AIR', ab.ar],
      ];
      let dica = 'Clique nos botões vermelhos POWER e AIR na lateral, nos 5 frascos padrão atrás, nas pipetas 1:1/1:10/1:100, no Batfoam e no frasco GL45.';
      if (!ab.ligado) dica = 'Clique no botão vermelho superior (POWER) na placa lateral preta do ABValuer.';
      else if (ab.inundado) dica = '⚠ Sensor inundado! Clique no visor OLED para secar o sensor.';
      else if (ab.aquecimentoMin < 5) dica = 'Aquecendo sensor ao vivo (clique no visor OLED se quiser adiantar +1 min).';
      else if (!ab.frasco) dica = 'Escolha um frasco padrão atrás (calibração), uma pipeta 1:1/1:10/1:100 (amostra) ou a pisseta de água pura.';
      else if (!ab.acoplado) dica = ab.frasco.tipo === 'amostra' && !ab.frasco.antiespuma ? 'Clique no conta-gotas Batfoam SB1 à esquerda (1 gota) e depois clique no frasco GL45 para acoplar.' : 'Clique no frasco GL45 para acoplar na vertical ao ABValuer.';
      else if (!ab.ar) dica = 'Clique no botão vermelho AIR na lateral preta para ligar a bomba (1 min).';
      else if (ab.tAr < 60) dica = 'Bomba AIR borbulhando ao vivo (ou clique no OLED para adiantar +15 s até 60 s).';
      else dica = ab.frasco.tipo === 'padrao' ? '1 min completo! Clique no furo correspondente (pinhole) na placa lateral para calibrar.' : ab.frasco.tipo === 'amostra' ? '1 min completo! Clique no visor OLED no topo para registrar a leitura!' : 'Limpeza em curso — clique no frasco GL45 para retirar quando o visor baixar de 0,03 %.';
      return { dica, pills };
    }

    if (k === 'dens') {
      const s = I.dens.s;
      const pills = [
        ['Proveta', s.proveta],
        ['Homog.', s.homog],
        ['Imerso', s.imerso],
        [`${s.T.toFixed(0)} °C`, s.proveta],
      ];
      let dica = !s.proveta
        ? 'Clique na proveta azul para encher com 250 mL da amostra.'
        : !s.homog
          ? 'Clique novamente na proveta para homogeneizar e remover bolhas.'
          : !s.imerso
            ? 'Escolha o fuso desejado no rack ao lado (ρ, Babo ou °GL) para imergir e clique no termômetro.'
            : 'Clique no fuso flutuando na proveta para ler no menisco!';
      return { dica, pills };
    }

    if (k === 'iodo') {
      return {
        dica: a ? 'Clique no frasco conta-gotas de Iodo/Lugol (ou no vidro de relógio) para pingar amostra + iodo!' : 'Selecione uma amostra primeiro.',
        pills: [['Amostra', !!a], ['Testado', !!I.ultimoIodo]],
      };
    }

    if (k === 'co2') {
      return {
        dica: !a ? 'Selecione uma amostra primeiro.' : !this.agitado ? 'Ajuste a temperatura na base azul (4–20 °C) e clique na garrafa para agitar em 3D!' : 'Pressão estabilizada! Clique no manômetro analógico no topo da garrafa para ler.',
        pills: [[`${this.tCO2} °C`, true], ['Agitado', this.agitado]],
      };
    }

    if (k === 'micro') {
      const m = I.micro;
      const obj = m.objetiva();
      const d = m.dadosLamina();
      return {
        dica: 'Clique no revólver (4×/10×/40×/100× óleo), na platina (Azul de Metileno / botão dir. = óleo), no foco e nas oculares para contar células e verificar contaminação!',
        pills: [
          [obj.poder + '×', true],
          ['Azul Met.', m.azulMetileno],
          ['Foco', m.nitidez() > 0.65],
          [`G${d.geracao}`, d.geracao <= 5],
          [d.seguranca.aprovado ? 'Segura' : 'Bloqueio', d.seguranca.aprovado],
        ],
      };
    }

    if (k === 'espectro') {
      const es = I.espectro;
      return {
        dica: !es.camaraFechada
          ? 'Clique no botão azul CLOSE (ou na cúpula) do Shimadzu Rayny EDX-720 para fechar a câmara motorizada e no monitor para alternar UV-Vis (OD600) ↔ EDX-720 (keV).'
          : 'Câmara fechada e travada! Clique no botão verde START no painel inclinado para realizar a varredura.',
        pills: [
          [es.modo === 'edx' ? 'EDX-720' : 'UV-Vis', true],
          ['Câmara', es.camaraFechada],
          ['Leitura', !!es.ultimaLeitura],
        ],
      };
    }

    return { dica: 'Clique diretamente nos equipamentos, botões e reagentes no 3D.', pills: [] };
  }

  renderGuiaEBadges() {
    if (!this.guiaBox) return;
    const { dica, pills, extra } = this.guiaAtual3D();
    const mostraDica = this.app.modo !== 'desafio';
    const mao = this.lab3d?.st.segurando;
    const abbemat = this.instr === 'refrat' && this.app.estacao?.focos?.refrat?.userData.abbemat;
    const r = this.I.refrat;
    const digital = r.modoLeitura === 'digital';
    const idAmostra = mao?.tipo === 'amostra' ? mao.amostraId : this.amostra()?.id;
    const aplicar = mao?.tipo === 'agua' ? digital && !r.poco?.agua
      : idAmostra && (digital || mao?.tipo === 'amostra') && (!digital || r.poco?.amostraId !== idAmostra);
    const leituraDigitalPendente = abbemat && digital && r.poco && !r.poco.medido;
    const acao = abbemat && aplicar ? [mao?.tipo === 'agua' ? 'Aplicar água no Abbemat' : 'Aplicar amostra no Abbemat', abbemat.aplicar]
      : leituraDigitalPendente ? ['Medir no Abbemat', abbemat.medir] : null;
    const chave = JSON.stringify([mostraDica, dica, pills, extra, acao?.[0], digital]);
    if (this.guiaBox.dataset.chave === chave) return;
    this.guiaBox.dataset.chave = chave;
    limpar(this.guiaBox);

    if (pills?.length) {
      this.guiaBox.append(
        h(
          'div',
          { class: 'lab-pills' },
          ...pills.map(([rot, ok]) => h('span', { class: `lab-pill${ok ? ' ok' : ''}` }, ok ? `✓ ${rot}` : `○ ${rot}`)),
        ),
      );
    }
    if (mostraDica && dica && !this.app.guiaAtivo) {
      this.guiaBox.append(h('div', { class: 'lab-guia-txt' }, icone('bulb', 14), h('span', {}, dica)));
    } else if (!mostraDica) {
      this.guiaBox.append(h('div', { class: 'fonte', style: { marginTop: '4px' } }, 'Modo desafio: opere os botões, vidrarias e reagentes diretamente no 3D.'));
    }
    if (extra) {
      this.guiaBox.append(h('div', { class: 'lab-extra-peso' }, '⚖ ', extra));
    }
    if (mostraDica && acao) {
      const bt = h('button', { type: 'button', class: 'bt mini', onclick: acao[1] }, acao[0]);
      marcarPasso(bt, this.app.guiaAtivo && digital && !this.pendente?.tipo);
      this.guiaBox.append(bt);
    }
  }

  atualizarPassoGuiado(forcarCamera = false) {
    const box = this.passoGuiadoBox;
    if (!box) return;
    const ativo = this.app.guiaAtivo;
    const a = this.amostra();
    const r = this.pendente;
    const registrado = this.analiseGuiadaRegistrada?.id === a?.id && this.analiseGuiadaRegistrada?.instr === this.instr;
    let texto, nome, executar, passo;
    if (ativo && r && !['zero', 'branco'].includes(r.tipo)) {
      if (r.valido === false || r.erros?.length) {
        texto = `Corrija a leitura antes de registrar. ${r.erros?.[0] ?? ''}`;
        nome = 'Refazer leitura';
        executar = () => { this.pendente = null; this.renderRes(); this.renderResFlutuante(); this.atualizarPassoGuiado(); };
      } else if (a) {
        texto = 'A leitura está pronta. Registre na ficha do lote.';
        nome = 'Salvar leitura na ficha';
        executar = () => this.resBox.querySelector('[data-guia-registrar]')?.click();
      }
    } else if (ativo && registrado) {
      const outra = this.app.etapa?.id === 'vinhedo' && this.instr === 'refrat'
        ? this.app.amostras.find(s => s.lotId === a.lotId && s.t === a.t && s.etapaId === 'vinhedo'
          && !this.app.ensaiosDe({ ponto: s.ponto, tipo: 'brix' }).some(e => e.amostraId === s.id && e.resultado.valido))
        : null;
      const seguinte = this.app.etapa?.id === 'vinhedo' ? null : passoAtual(this.app);
      texto = outra ? `Falta medir a próxima: ${outra.pontoLabel}.` : seguinte?.instr ? `Já que você está aqui, meça também ${seguinte.alvo}.` : 'Tudo medido. Volte à estação para continuar.';
      nome = outra || seguinte?.instr ? 'Medir a próxima' : 'Voltar à estação';
      executar = outra ? () => { this.selecionar(outra.id); this.render(); }
        : seguinte?.instr ? () => { this.instr = seguinte.instr; this.selecionar(seguinte.amostra); this.render(); this.focar(); this.atualizarPassoGuiado(true); }
          : () => this.app.voltarFabrica();
    } else if (ativo) {
      passo = proximoPassoLab(this.instr, this.I, a, { vinho: this.app.rotaMod?.id === 'vinho', agitado: this.agitado });
      if (passo) {
        texto = passo.texto;
        const seletor = `[data-guia-passo="${passo.id}"]`;
        const controle = this.passosBox?.querySelector(seletor);
        if (controle) {
          nome = !controle.disabled ? (controle.getAttribute('aria-label') || controle.textContent.trim()) : '';
          executar = () => {
            if (passo.padrao != null) this.padraoSel = passo.padrao;
            if (passo.fator != null) this.fatorSel = passo.fator;
            this.passosBox.querySelector(seletor)?.click();
          };
          if (controle.disabled && controle.dataset.guiaMotivo) texto += ` ${controle.dataset.guiaMotivo}`;
        }
      } else if (!a && this.instr !== 'micro' && this.instr !== 'espectro') {
        texto = 'Selecione uma amostra na bancada ou volte à estação para coletar.';
      }
    }
    const motor = this.app.motor;
    const est = this.app.estacaoLab;
    const alvo = passo ? motor.objetoInterativo(alvoPassoLab(this.instr,passo,this.I)) ?? est?.focos?.[this.instr]
      : ativo && !a && texto ? est?.focos?.amostras : null;
    const camera = est?.cameras?.[passo ? this.instr : 'amostras'];
    if (this.app.local === 'lab') motor.destacarGuia(alvo ?? null,{camera,forcar:forcarCamera});
    box.hidden = !texto;
    this.app.uiEtiqueta?.definir(ativo && texto ? { texto } : null, { fazer: nome ? executar : null, rotulo: nome && nome.length < 26 ? nome : 'Fazer' });
    const chave = `${texto ?? ''}|${nome ?? ''}|${a?.id ?? ''}|${this.instr}|${alvo?.id ?? ''}`;
    if (box.dataset.chave === chave) return;
    box.dataset.chave = chave;
    limpar(box);
    if (!texto) return;
    box.append(h('p', { class: 'agora-rotulo' }, registrado ? 'Leitura registrada' : 'Agora'), h('p', { class: 'agora-texto', role: 'status' }, texto),
      h('div', { class: 'agora-acoes' },
        nome && h('button', { class: 'bt destaque', type: 'button', onclick: executar }, nome),
        alvo && h('button', { class: nome ? 'elo' : 'bt', type: 'button', onclick: () => {
          est?.explorador?.alternar(false, { focar: false });
          motor.destacarGuia(alvo, { camera, forcar: true });
          this.app.jogo?.ui.abaMovel('cena');
        } }, 'Ver no 3D')));
  }

  // ---------------- Renderização do Painel Esquerdo (compacto, 3D-first) ----------------

  render() {
    const app = this.app;
    this._vincularLab3d();
    if (this.lab3d?.equipDisponivel?.(this.instr) === false) this.instr = 'refrat';
    const scrollAnt = this.esq.querySelector('.painel-corpo')?.scrollTop || 0;
    limpar(this.esq);

    const ams = this.amostrasVisiveis();
    if (!ams.some((x) => x.id === this.amostraId) && (ams.length || this.amostraId)) {
      this.selecionar(ams.at(-1)?.id ?? null);
      return;
    }
    const a = this.amostra();

    // 1) Cabeçalho compacto + seletor de amostra (sincronizado com os tubos 3D)
    const topo = h(
      'div',
      { class: 'painel-topo' },
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' } },
        h('div', { class: 'eyebrow', style: { marginBottom: 0 } }, icone('flask', 12), 'Bancada 3D'),
        h('button', { type: 'button', class: 'bt mini sutil', onclick: () => app.voltarFabrica() }, icone('arrowLeft', 13), 'Estação'),
      ),
      h('h2', {}, 'Laboratório'),
    );

    if (!ams.length) {
      topo.append(
        h(
          'div',
          { class: 'lab-vazio', style: { marginTop: '6px' } },
          h('div', {}, this.lab3d?.equipDisponivel?.('picno') === false ? 'Nenhuma amostra coletada. A bancada inicial tem refratômetro óptico, vidraria básica, água destilada e EPIs.'
            : 'Nenhuma amostra coletada ainda. Você pode pesar reagentes sólidos na balança 3D ou voltar à estação para coletar uma amostra.'),
          h('button', { type: 'button', class: 'bt cobre mini', onclick: () => app.voltarFabrica() }, icone('arrowLeft', 14), 'Voltar à estação para coletar'),
        ),
      );
    } else {
      const sel = h(
        'select',
        { name: 'amostra-bancada', class: 'lab-amostra-sel', 'aria-label': 'Amostra na bancada', onchange: (e) => this.selecionar(e.target.value) },
        ...ams.slice().reverse().map((x) => h('option', { value: x.id, selected: x.id === this.amostraId }, `${x.pontoLabel} · ${x.id}`)),
      );
      topo.append(
        h('div', { style: { marginTop: '6px' } }, sel),
        a ? h('div', { class: 'fonte', style: { marginTop: '4px' } }, `Restam ${round(a.volumeML, 0)} mL. Os tubos na estante 3D também trocam a amostra.`) : '',
      );
    }

    // 2) Corpo limpo focado em operar no 3D
    const corpo = h('div', { class: 'painel-corpo' });
    const pedidos = this.instrumentosPedidos();

    const abas = h(
      'div',
      { class: 'lab-grid', role: 'tablist', 'aria-label': 'Instrumentos da bancada 3D' },
      ...INSTR.filter(([id]) => this.lab3d?.equipDisponivel?.(id) !== false).map(([id, nome, , curto, sub]) => {
        const ped = pedidos.has(id);
        return h(
          'button',
          {
            class: 'lab-tab',
            role: 'tab',
            'aria-selected': String(id === this.instr),
            title: ped ? `${nome} — pedido nos requisitos da etapa atual` : nome,
            onclick: () => { this.instr = id; this.pendente = null; this.render(); this.focar(id); },
          },
          ped ? h('span', { class: 'pedida-dot', 'aria-hidden': 'true' }) : '',
          h('span', {}, curto || nome),
          h('small', {}, sub || ''),
        );
      }),
    );
    const guiado = app.guiaAtivo;
    if (guiado) {
      corpo.append(h('h3', {}, metaInstrumento(this.instr)[1]), h('details', { class: 'lab-acoes-det', open: this.trocaAberta || null, ontoggle: (e) => { this.trocaAberta = e.currentTarget.open; } },
        h('summary', {}, 'Trocar de instrumento'), abas));
    } else corpo.append(
      h('h3', {}, 'Instrumentos', pedidos.size ? h('span', { class: 'fonte', style: { color: 'var(--cobre)', fontWeight: 600 } }, '● pedido na etapa') : ''),
      abas,
    );

    // Guia visual curto do que clicar no 3D (substitui a parede de botões)
    this.guiaBox = h('div', { class: 'lab-guia3d' });
    corpo.append(this.guiaBox);
    this.passoGuiadoBox = h('section', { class: 'agora', 'aria-label': 'Próximo passo', hidden: true });
    const energia = this.painelEnergia();
    if (energia) corpo.append(energia);
    corpo.append(this.painelHigiene());

    // Vista óptica / display de precisão em tempo real
    const meta = metaInstrumento(this.instr);
    this.zoom = h('canvas', { class: 'zoom', width: this.instr === 'micro' ? 430 : 640, height: 400, role: 'img', 'aria-label': `Vista ampliada: ${meta[1]}` });
    this.zoomTxt = h('div', { class: 'zoom-leg', 'aria-live': 'polite' });

    corpo.append(
      h(
        'div',
        { class: 'zoom-card' },
        h(
          'div',
          { class: 'zoom-card-topo' },
          h('span', {}, meta[1]),
          h('small', { title: meta[2] }, meta[2]),
        ),
        this.zoom,
        this.zoomTxt,
        this.instr === 'micro' ? h('div', { class: 'neubauer-atalhos' },
          h('button', { type: 'button', class: 'bt mini', onclick: () => this.abrirOcular() }, 'Ampliar ocular'),
          h('button', { type: 'button', class: 'bt mini', onclick: () => this.focar('neubauer') }, 'Enquadrar câmara'),
        ) : null,
      ),
    );

    this.resBox = h('div');
    corpo.append(this.resBox);

    // Controles em lista recolhidos por padrão (acessibilidade / teclado)
    this.passosBox = h('div', { class: 'passos' });
    corpo.append(
      h(
        'details',
        { class: 'caderno-det' },
        h('summary', {}, h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, icone('sliders', 13), 'Ações em lista (acessibilidade)'), icone('chevDown', 14)),
        h('div', { style: { marginTop: '8px' } }, this.passosBox),
      ),
    );

    this.logBox = h('ol', { class: 'fonte', reversed: true });
    corpo.append(
      h(
        'details',
        { class: 'caderno-det' },
        h('summary', {}, h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, icone('book', 13), 'Caderno do instrumento'), icone('chevDown', 14)),
        this.logBox,
      ),
    );

    this.esq.append(topo, corpo);
    if (guiado) this.esq.append(h('div', { class: 'painel-rodape' }, this.passoGuiadoBox));
    if (scrollAnt > 0) corpo.scrollTop = scrollAnt;

    this.renderGuiaEBadges();
    this.montarPassos();
    this.atualizar();
    this.renderRes();
    this.sincronizarOverlays();
  }

  inst() { return this.instr === 'at' ? this.I.at : this.I[this.instr]; }

  abrirOcular() {
    if (this.lab3d?.temEnergia('optica') === false) {
      this.avisar('Ligue a tomada do microscópio.');
      return;
    }
    abrirOcularNeubauer(this);
  }

  painelEnergia() {
    const lab = this.lab3d;
    if (!lab?.circuitos.size) return null;
    const circuitos = [...lab.circuitos].filter(([id]) => lab.circuitoDisponivel?.(id) !== false);
    if (!circuitos.length) { this.energia = null; return null; }
    const selecao = h('select', { name: 'circuito-laboratorio', 'aria-label': 'Tomada da bancada', onchange: () => {
      this.circuitoSelecionado = selecao.value;
      this.atualizarEnergia();
    } }, ...circuitos.map(([id,c]) => h('option', {value:id},`${c.titulo.replace(/^Tomada /,'')} · ${c.tensao}`)));
    selecao.value = circuitos.some(([id]) => id === this.circuitoSelecionado) ? this.circuitoSelecionado : circuitos[0][0];
    const comando = h('button', { type: 'button', class: 'bt mini', onclick: () => lab.alternarCircuito(selecao.value) });
    this.energia = { selecao, comando };
    this.atualizarEnergia(false);
    return h('details', { class: 'lab-acoes-det', open: this.energiaAberta || null, ontoggle: (e) => { this.energiaAberta = e.currentTarget.open; } },
      h('summary', {}, 'Alimentação elétrica'),
      h('div', { class: 'lab-circuito' }, selecao, comando),
    );
  }

  atualizarEnergia(renderizarPassos = true) {
    if (this.energia?.selecao) {
      const { selecao, comando } = this.energia;
      const ligado = this.lab3d.temEnergia(selecao.value);
      comando.textContent = ligado ? 'Desligar tomada' : 'Ligar tomada';
    }
    if (renderizarPassos) {
      this.montarPassos();
      this.atualizar();
    }
  }

  exec(fn) {
    this.executar3D(fn);
  }

  montarPassos() {
    const box = this.passosBox;
    if (!box) return;
    limpar(box);
    const I = this.I;
    const k = this.instr;
    const a = this.amostra();

    const add = (p, onclick, extra = null) => {
      const circuito = p.circuito ?? (
        k === 'ph' || k === 'abv' ? k :
          k === 'av' && ['aquecer', 'torneira', 'destilar'].includes(p.id) ? 'av' :
            k === 'picno' && p.id === 'banho' ? 'banho' :
              k === 'picno' && ['pesar', 'pesar_vazio'].includes(p.id) ? 'balanca' :
                ['micro', 'espectro'].includes(k) ? 'optica' : null
      );
      const semEnergia = this.lab3d?.temEnergia(circuito) === false;
      const b = h('button', { class: 'bt', type: 'button', disabled: !p.enabled || semEnergia,
        'data-guia-passo': p.id, 'data-guia-motivo': semEnergia ? 'Ligue a tomada deste aparelho.' : p.motivo, onclick }, p.label);
      const wrap = h(
        'div',
        { class: 'passo-item' },
        h('div', { class: 'passo-linha' }, b, extra),
        semEnergia ? h('div', { class: 'passo-motivo' }, 'Ligue a tomada deste aparelho.') :
          !p.enabled && p.motivo ? h('div', { class: 'passo-motivo' }, `○ ${p.motivo}`) : '',
      );
      box.append(wrap);
    };

    if (k === 'iodo') {
      add({ id: 'iodo', label: 'Pingar 1 gota da amostra + 1 gota de iodo na placa', enabled: !!a, motivo: 'Selecione uma amostra.' }, () => {
        if (!a.consumir(0.5)) return toast('Amostra insuficiente');
        const r = testeIodo(a);
        I.ultimoIodo = r;
        this.pendente = r;
        this.renderRes();
        this.renderResFlutuante();
        this.atualizar();
      });
      return;
    }

    if (k === 'co2') {
      box.append(
        h(
          'div',
          { class: 'passo-ajuste' },
          h('span', {}, 'Temperatura do frasco'),
          h('select', { name: 'temperatura-co2', 'aria-label': 'Temperatura do frasco', onchange: (e) => (this.tCO2 = Number(e.target.value)) }, ...[4, 10, 15, 20].map((t) => h('option', { value: t, selected: t === this.tCO2 }, `${t} °C`))),
        ),
      );
      add({ id: 'agitar-co2', label: 'Agitar o frasco até a pressão estabilizar', enabled: !!a, motivo: 'Selecione uma amostra.' }, () => { this.agitado = true; if (this.lab3d) this.lab3d.st.co2AgitaT = 1.2; toast('Frasco agitado: pressão estável.'); this.atualizar(); });
      add({ id: 'medir-co2', label: 'Ler manômetro e calcular volumes de CO₂', enabled: !!a, motivo: 'Selecione uma amostra.' }, () => {
        const r = testeCO2(a, { T: this.tCO2, agitado: this.agitado });
        I.ultimoCO2 = r;
        this.agitado = false;
        this.pendente = r;
        this.renderRes();
        this.renderResFlutuante();
      });
      return;
    }

    if (k === 'picno') {
      const P = I.picno;
      const destilado = a && P.s.destilado?.origem === a.id ? P.s.destilado : null;
      add({ id: 'picno-destilar', circuito: 'balanca', label: 'Micro-destilação: 50 mL → recolher ~60 % (fermentados)', enabled: !!a && !destilado?.ok, motivo: a ? 'Já há destilado preparado.' : 'Selecione uma amostra.' }, () => this.exec(() => P.destilar(a, 0.6)));
      add({ circuito: 'balanca', label: 'Micro-destilação interrompida cedo (~30 %)', enabled: !!a && !destilado, motivo: 'Já há destilado.' }, () => this.exec(() => P.destilar(a, 0.3)));
      add({ id: 'picno-completar', label: 'Completar o destilado a 50 mL com água destilada', enabled: !!destilado && !destilado.completado, motivo: 'Sem destilado ou já completado.' }, () => this.exec(() => P.completar()));
    }

    if (k === 'micro') {
      const m = I.micro;
      box.append(
        h(
          'div',
          { class: 'passo-ajuste' },
          h('span', {}, 'Cepa de referência (bancada)'),
          h(
            'select',
            {
              name: 'cepa-lamina',
              'aria-label': 'Cepa de referência na lâmina',
              onchange: (e) => { m.cepaDemo = e.target.value; this.atualizar(); },
            },
            ...LISTA_CEPAS.map((c) => h('option', { value: c.id, selected: c.id === m.cepaDemo }, c.nome)),
          ),
        ),
        h(
          'div',
          { class: 'passo-ajuste' },
          h('span', {}, 'Contaminante (teste visual)'),
          h(
            'select',
            {
              name: 'contaminante-lamina',
              'aria-label': 'Contaminante de teste na lâmina',
              onchange: (e) => { m.contaminanteDemo = e.target.value; m.contaminacaoDemo = e.target.value === 'nenhum' ? 0 : 0.44; this.atualizar(); },
            },
            ...Object.values(CONTAMINANTES).map((c) => h('option', { value: c.id, selected: c.id === m.contaminanteDemo }, c.nome)),
          ),
        ),
        h(
          'div',
          { class: 'passo-ajuste' },
          h('span', {}, 'Geração da Lama (cicatrizes)'),
          h(
            'select',
            {
              name: 'geracao-lama',
              'aria-label': 'Geração da lama',
              onchange: (e) => { m.geracaoDemo = Number(e.target.value); m.viabDemo = Math.max(0.4, 0.96 - (m.geracaoDemo - 1) * 0.06); this.atualizar(); },
            },
            ...[1, 2, 3, 4, 5, 6].map((g) => h('option', { value: g, selected: g === m.geracaoDemo }, `G${g}`)),
          ),
        ),
      );
    }

    if (k === 'espectro') {
      const es = I.espectro;
      box.append(
        h(
          'div',
          { class: 'passo-ajuste' },
          h('span', {}, 'Amostra de referência (se sem coleta)'),
          h(
            'select',
            {
              name: 'amostra-espectrometro',
              'aria-label': 'Amostra de referência espectrômetro',
              onchange: (e) => { es.bebidaDemo = e.target.value; this.atualizar(); },
            },
            ...[['cachaca', 'Cachaça / Caldo'], ['cerveja', 'Cerveja / Mosto'], ['vinho', 'Vinho / Uva'], ['hidromel', 'Hidromel']].map(
              ([v, r]) => h('option', { value: v, selected: v === es.bebidaDemo }, r),
            ),
          ),
        ),
      );
    }

    if (k === 'av') {
      for (const p of I.av.passos()) add(p, () => this.exec(() => I.av.executar(p.id)));
      if (I.bureta.erlen?.origem === 'av') {
        box.append(h('h3', {}, 'Titulação do destilado'));
        this.passosBureta(add, () => I.av.calcular(I.bureta.leituraInicial, I.bureta.leituraMenisco));
      }
      return;
    }

    if (k === 'at') {
      for (const p of I.at.passos()) {
        if (['fluxo', 'gota'].includes(p.id)) add(p, () => { I.bureta.ultimoGotejo = this.app.motor.anim.t; this.exec(() => I.at.executar(p.id)); });
        else add(p, () => this.exec(() => I.at.executar(p.id)));
      }
      return;
    }

    const inst = this.inst();
    for (const p of inst.passos()) {
      let extra = null;
      let arg = undefined;
      if (p.ajuste) {
        box.append(
          h(
            'div',
            { class: 'passo-item' },
            h(
              'div',
              { class: 'passo-ajuste' },
              h('span', {}, p.label),
              h(
                'span',
                { class: 'passo-ajuste-bts' },
                h('button', { type: 'button', class: 'bt mini', disabled: !p.enabled || null, 'data-guia-passo': `${p.id}:-`, 'aria-label': `${p.label}: diminuir`, onclick: () => this.exec(() => inst.executar(p.id, p.ajuste[0])) }, '−'),
                h('button', { type: 'button', class: 'bt mini', disabled: !p.enabled || null, 'data-guia-passo': `${p.id}:+`, 'aria-label': `${p.label}: aumentar`, onclick: () => this.exec(() => inst.executar(p.id, p.ajuste[1])) }, '+'),
              ),
            ),
            !p.enabled && p.motivo ? h('div', { class: 'passo-motivo' }, `○ ${p.motivo}`) : '',
          ),
        );
        continue;
      }
      if (p.arg === 'gotas') extra = h('select', { name: 'gotas', 'aria-label': 'Número de gotas', onchange: (e) => (this.gotasSel = Number(e.target.value)) }, ...[1, 2, 3, 4].map((n) => h('option', { value: n, selected: n === this.gotasSel }, `${n} gota${n > 1 ? 's' : ''}`)));
      if (p.arg === 'padrao') extra = h('select', { name: 'solucao-padrao', 'aria-label': 'Padrão', onchange: (e) => (this.padraoSel = Number(e.target.value)) }, ...[0, 0.2, 0.5, 1.0, 2.0].map((n) => h('option', { value: n, selected: n === this.padraoSel }, `${n.toFixed(1)} %${n ? '' : ' (água)'}`)));
      if (p.arg === 'fator') extra = h('select', { name: 'fator-diluicao', 'aria-label': 'Fator de diluição', onchange: (e) => (this.fatorSel = Number(e.target.value)) }, ...[1, 10, 100].map((n) => h('option', { value: n, selected: n === this.fatorSel }, n === 1 ? 'direta (150 mL)' : `1:${n} (${150 / n} mL)`)));
      add(p, () => {
        if (p.arg === 'gotas') arg = this.gotasSel;
        if (p.arg === 'padrao') arg = this.padraoSel;
        if (p.arg === 'fator') arg = this.fatorSel;
        this.exec(() => inst.executar(p.id, arg));
      }, extra);
    }

    if (k === 'picno') add({ id: 'picno-calcular', label: 'Calcular a densidade a 20 °C e o teor alcoólico', enabled: true }, () => this.exec(() => I.picno.resultado()));
  }

  passosBureta(add, calcular) {
    const b = this.I.bureta;
    add({ id: 'av-encher', label: 'Encher e zerar a bureta (NaOH 0,1 N)', enabled: true }, () => this.exec(() => b.encher()));
    add({ id: 'av-inicio', label: 'Anotar volume inicial (menisco)', enabled: b.leituraInicial == null && b.nivel > 0, motivo: 'Encha a bureta.' }, () => { b.leituraInicial = b.leituraMenisco; this.exec(() => null); });
    add({ id: 'av-fluxo', label: 'Torneira: fluxo rápido (0,50 mL)', enabled: b.nivel > 0, motivo: 'Bureta vazia.' }, () => { b.ultimoGotejo = this.app.motor.anim.t; b.gotejar(0.5); this.exec(() => null); });
    add({ id: 'av-gota', label: 'Torneira: gota a gota (0,05 mL)', enabled: b.nivel > 0, motivo: 'Bureta vazia.' }, () => { b.ultimoGotejo = this.app.motor.anim.t; b.gotejar(0.05); this.exec(() => null); });
    add({ id: 'av-fim', label: 'Anotar volume final e calcular', enabled: b.leituraInicial != null && b.dispensado > 0, motivo: 'Anote o volume inicial e titule.' }, () => this.exec(calcular));
    add({ label: 'Descartar e lavar o erlenmeyer', enabled: true }, () => { b.erlen = null; b.dispensado = 0; b.leituraInicial = null; this.exec(() => null); });
  }

  renderRes() {
    const box = this.resBox;
    if (!box) return;
    limpar(box);
    const r = this.pendente;
    if (!r) return;
    const modo = this.app.modo;
    const a = this.app.amostras.find((x) => x.id === r.amostraId) || this.amostra();

    box.append(
      h(
        'div',
        { class: 'res' },
        h('span', { class: 'eyebrow', style: { marginBottom: 0 } }, 'Leitura obtida'),
        h('div', { class: 'res-val' }, virgula(r.texto)),
        r.calculo ? h('div', { class: 'calc' }, r.calculo) : '',
        r.interferencia ? h('div', { style: { fontSize: '12.5px', color: 'var(--alerta)' } }, '⚠ ', r.interferencia) : '',
        r.sintomas?.length ? h('div', { class: 'fonte' }, 'Observado: ', r.sintomas.join(' · ')) : '',
      ),
    );

    if (modo !== 'desafio' || this.app.desafio?.respondido) {
      if (r.erros?.length) {
        box.append(h('div', { class: 'diag' }, h('strong', {}, '✖ Problema no preparo/medição: '), r.erros.join('; '), '. Refaça corrigindo o procedimento.'));
      } else if (r.tipo !== 'zero' && r.tipo !== 'branco') {
        box.append(h('div', { class: 'diag ok' }, '✓ Procedimento conforme o método.'));
      }
    } else {
      box.append(h('div', { class: 'fonte', style: { margin: '4px 0' } }, 'Modo desafio: o diagnóstico aparece depois da sua decisão.'));
    }

    if (r.tipo === 'zero' || r.tipo === 'branco') {
      box.append(h('div', { class: 'fonte', style: { margin: '4px 0 8px' } }, 'Leitura de referência (zero/branco): não precisa registrar na ficha.'));
      return;
    }

    box.append(
      h(
        'button',
        {
          type: 'button',
          class: `bt ${r.erros?.length ? 'cobre' : 'sucesso'}`,
          'data-guia-registrar': '',
          style: { width: '100%', marginTop: '4px' },
          disabled: !a || null,
          onclick: () => this.registrarLeitura(a, r),
        },
        icone('clipboard', 15),
        'Registrar na ficha do lote',
      ),
    );
  }

  atualizar() {
    if (!this.zoom) return;
    try {
      this.zoomTxt.textContent = desenharVistaInstrumento(this.zoom, this.instr, this.I, this.lab3d);
    } catch (e) {
      console.error(e);
    }
    this.renderGuiaEBadges();
    this.atualizarPassoGuiado();
    const inst = this.inst();
    if (inst?.log && this.logBox?.parentElement?.open) {
      const linhas = inst.log.slice(-8).reverse();
      const chave = JSON.stringify(linhas);
      if (this.logBox.dataset.chave !== chave) {
        this.logBox.dataset.chave = chave;
        limpar(this.logBox).append(...linhas.map((t) => h('li', {}, t)));
      }
    }
  }
}
