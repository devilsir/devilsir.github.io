// Controlador: estado do jogo, rotas, etapas, lotes, amostras, ensaios, decisões e tempo.
import { Lot, Sample, snapshot, mesmaComposicao } from '../sim/lot.js';
import { round } from '../sim/chem.js';
import { ROTAS } from '../rotas/indice.js';
import { trocarEtapa, voltarAoInicioDa, descartarProgresso, aulaSalva, esquecerAula, reabrirAula } from './progresso.js';

export class App {
  constructor(motor) {
    this.motor = motor;
    this.modo = 'guiado';
    this.ouvintes = new Set();
    this.lotes = new Map(); // id → Lot
    this.amostras = []; // Sample[]
    this.ensaios = []; // {id, amostraId, lotId, tipo, resultado, t, instrumento}
    this.decisoes = [];
    this.log = [];
    this.tSim = 0; // horas simuladas
    this.acel = 60; // 1 s real = 60 s de processo
    this.processoAtivo = false;
    this.rota = null; this.rotaMod = null; this.etapaIdx = 0; this.lote = null;
    this.estados = new Map(); // estado persistente por lote
    this.estacao = null; // estação montada
    this.local = 'fabrica'; // 'fabrica' | 'lab' | 'catalogo' | 'mercado'
    this.localAnterior = 'fabrica';
    this.catalogoEstado = { busca: '', categoria: 'todos', modeloId: 'planta-cana', girar: false, valores: {} };
    this.desafio = null;
    this.dicasLivre = false; // passo a passo opcional na exploração livre
    this.estacaoMontada = null; // estação da etapa, mesmo com o laboratório ou o catálogo em cena
    this._montada = null; // etapa cuja estação está em cena: { lote, idx, revisao }
    this.trocandoEtapa = false;
    this._viva = null; // etapa em andamento guardada enquanto outra é visitada
    this.seq = 0;
    motor.aoQuadro = (anim) => this.quadro(anim);
    motor.aoClicar = (info, obj, ev) => this.emitir('clique', { info, obj, ev });
    motor.aoHover = (info, obj, ev) => this.emitir('hover', { info, obj, ev });
    motor.aoSegurar = (info, obj, ev) => this.emitir('segurar', { info, obj, ev });
  }
  on(fn) { this.ouvintes.add(fn); return () => this.ouvintes.delete(fn); }
  emitir(tipo, dados = {}) { for (const f of this.ouvintes) f(tipo, dados); }
  registrar(txt, tipo = 'acao') {
    const item = { t: this.tSim, txt, tipo, etapa: this.etapa?.titulo || '' };
    this.log.push(item); if (this.log.length > 400) this.log.shift();
    if (this.lote && tipo !== 'sistema') this.lote.registrar(this.tSim, this.etapa?.titulo || '', txt);
    this.emitir('log', item);
  }
  /** O passo a passo aparece na aula e, se a pessoa pedir, na exploração livre. */
  get guiaAtivo() { return !this.desafio && !this.revisando && (this.modo === 'guiado' || (this.modo === 'livre' && this.dicasLivre)); }
  get revisando() { return this.estado?.revisando != null; }
  get etapa() { return this.rotaMod?.etapas[this.etapaIdx]; }
  get estado() { return this.lote ? this.estados.get(this.lote.id) : null; }

  async iniciarRota(id, { novoLote = true, opcoes = {}, etapa = null } = {}) {
    const meta = ROTAS.find((r) => r.id === id);
    const mod = (await meta.carregar()).default; // rota carregada sob demanda
    this.rota = meta; this.rotaMod = mod;
    if (novoLote || !this.lote || this.lote.bebida !== id) {
      const lote = new Lot({ bebida: id, prefixo: mod.prefixo, nome: mod.nome, props: mod.loteInicial(opcoes), t: this.tSim });
      this.lotes.set(lote.id, lote);
      this.lote = lote;
      this.estados.set(lote.id, { etapa: 0, concluidas: new Set(), opcoes: { ...mod.opcoesPadrao, ...opcoes }, dados: {}, fotos: new Map(), revisando: null, real: null, saida: null });
    }
    this.etapaIdx = etapa ?? this.estado.etapa;
    this.registrar(`Rota ${mod.nome}: lote ${this.lote.id}`, 'sistema');
    await this.irEtapa(this.etapaIdx);
  }
  async trocarLote(loteId) {
    const l = this.lotes.get(loteId); if (!l) return;
    const meta = ROTAS.find((r) => r.id === l.bebida);
    this.rota = meta; this.rotaMod = (await meta.carregar()).default; this.lote = l;
    this.etapaIdx = this.estado.etapa;
    await this.irEtapa(this.etapaIdx);
  }
  podeIr(i) {
    if (this.modo === 'livre') return { ok: true };
    const st = this.estado;
    for (let k = 0; k < i; k++) if (!st.concluidas.has(k)) return { ok: false, motivo: `Conclua antes: ${this.rotaMod.etapas[k].titulo}` };
    return { ok: true };
  }
  async irEtapa(i) {
    const pode = this.podeIr(i);
    if (!pode.ok) { this.emitir('aviso', { texto: pode.motivo }); return false; }
    // Clicar na etapa em que já se está não pode reconstruí-la: isso apagava o que estava em andamento.
    if (this._montada?.lote === this.lote.id && this._montada.idx === i) {
      if (this.local === 'lab') await this.voltarFabrica();
      else if (this.local === 'catalogo') await this.voltarCatalogo();
      return true;
    }
    if (this.trocandoEtapa) return false;
    this.trocandoEtapa = true;
    let r;
    try { r = await trocarEtapa(this, i); } finally { this.trocandoEtapa = false; }
    if (!r.revisao) this.registrar(`Etapa: ${this.etapa.titulo}`, 'sistema');
    this.emitir('etapa', { etapa: this.etapa, ...r });
    return true;
  }
  /** Devolve a etapa (a atual, por padrão) ao estado de entrada e apaga o que veio depois dela. */
  async refazerEtapa(i = this.etapaIdx) {
    if (this.local === 'lab') await this.voltarFabrica();
    if (!voltarAoInicioDa(this, i)) return false;
    return this.irEtapa(i);
  }
  /** Primeira etapa ainda não concluída: é para ela que a revisão volta. */
  get etapaPendente() {
    const n = this.rotaMod?.etapas.length ?? 0;
    for (let k = 0; k < n; k++) if (!this.estado.concluidas.has(k)) return k;
    return n - 1;
  }
  /** Aula interrompida (página fechada no meio), pronta para continuar. */
  get aulaSalva() { return aulaSalva(); }
  async continuarAula() {
    const salva = aulaSalva(), meta = ROTAS.find((r) => r.id === salva?.rota);
    if (!meta) return false;
    if (this.lotes.has(salva.lote.id)) { this.modo = 'guiado'; this.desafio = null; await this.trocarLote(salva.lote.id); return true; }
    reabrirAula(this, salva, meta, (await meta.carregar()).default);
    await this.irEtapa(this.etapaIdx);
    return true;
  }
  async prepararLab(progresso = async () => {}) {
    if (this.estacaoLab) return this.estacaoLab;
    if (!this._preparandoLab) this._preparandoLab = import('../estacoes/laboratorio.js').then(({default:montarLab}) =>
      montarLab({app:this,progresso}));
    try { return this.estacaoLab = await this._preparandoLab; }
    finally { this._preparandoLab = null; }
  }
  async abrirLab() {
    if (this.local === 'lab') return;
    if (this._abrindoLab) return this._abrindoLab;
    this._abrindoLab = (async () => {
      const vindoDoCatalogo = this.local === 'catalogo';
      const aguardarPintura = async () => {
        if (typeof document !== 'undefined' && !document.hidden) {
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }
      };
      const progresso = async (texto) => {
        this.emitir('carregandoLab', { texto });
        await aguardarPintura();
      };
      await progresso(this.estacaoLab ? 'Abrindo a bancada 3D…' : 'Preparando a bancada 3D…');
      if (!this.estacaoLab) {
        try {
          await this.prepararLab(progresso);
        } catch (erro) {
          this.lab3d = null;
          this.emitir('aviso', { texto: 'O laboratório não carregou. Tente abrir novamente.' });
          console.error(erro);
          return;
        }
      }
      if (this.local === 'fabrica') {
        this.estacaoFabrica = this.estacao;
        this.camFabrica = { alvo: this.motor.desejo.alvo.clone(), ...this.motor.desejo.orb };
      }
      this.local = 'lab';
      this.estacao = this.estacaoLab;
      this.motor.montarEstacao(this.estacaoLab, vindoDoCatalogo);
      this.registrar('Entrou no laboratório', 'sistema');
      this.emitir('local');
      await aguardarPintura();
      await this.motor.pronto?.();
    })();
    try {
      await this._abrindoLab;
    } finally {
      this._abrindoLab = null;
      this.emitir('carregandoLab');
    }
  }
  async voltarFabrica() {
    if (this.jogo?.campusPausado) return this.jogo.voltarCampus();
    if (this.local !== 'lab') return;
    this.estacaoLab.explorador?.alternar(false, { focar: false });
    this.local = 'fabrica';
    this.estacao = this.estacaoFabrica;
    this.motor.montarEstacao(this.estacaoFabrica, false);
    if (this.camFabrica) this.motor.irPara(this.camFabrica);
    this.emitir('local');
  }
  async abrirCatalogo(modeloId = null) {
    // O campus não pode ser descartado pelo catálogo: a partida sai de cena antes.
    if (this.local === 'mercado' || this.jogo?.campusPausado) this.jogo.sairModo();
    const entrou = this.local !== 'catalogo';
    if (entrou) {
      if (this.local === 'lab') this.estacaoLab.explorador?.alternar(false, { focar: false });
      this.localAnterior = this.local;
      if (this.local === 'fabrica' && this.estacao) {
        this.estacaoFabrica = this.estacao;
        this.camFabrica = { alvo: this.motor.desejo.alvo.clone(), ...this.motor.desejo.orb };
      }
    }
    this.local = 'catalogo';
    if (entrou) this.emitir('carregandoLab', { titulo: 'Catálogo 3D', texto: 'Preparando os modelos…' });
    try {
      await this.selecionarModeloCatalogo(modeloId || this.catalogoEstado.modeloId, { emitirLocal: entrou });
    } finally { if (entrou) this.emitir('carregandoLab'); }
  }
  async selecionarModeloCatalogo(modeloId, { emitirLocal = false } = {}) {
    const { CATALOGO_MODELOS, montarCenaCatalogo, completarCatalogoJogo } = await import('../estacoes/catalogo3d.js');
    const corresponde=(m)=>m.id===modeloId||m.aliases?.includes(modeloId);
    if (modeloId?.startsWith('jogo-cena-') && !CATALOGO_MODELOS.some(corresponde)) await completarCatalogoJogo();
    const achado=CATALOGO_MODELOS.find(m=>m.id===modeloId)||CATALOGO_MODELOS.find(corresponde);
    if(!achado&&modeloId&&!emitirLocal&&this.estacao?.meta){
      this.emitir('aviso',{texto:'Esse modelo não foi encontrado no catálogo.'});
      return false;
    }
    const item = achado || CATALOGO_MODELOS[0];
    this.catalogoEstado.modeloId = item.id;
    this.catalogoEstado.valores = { ...(item.padrao || {}) };
    const descartarAnt = this.estacao !== this.estacaoFabrica && this.estacao !== this.estacaoLab;
    const cena = montarCenaCatalogo(item, this.catalogoEstado.valores, { getGirar: () => this.catalogoEstado.girar });
    this.estacao = cena;
    this.motor.montarEstacao(cena, descartarAnt);
    this.emitir(emitirLocal ? 'local' : 'catalogoModelo', { modeloId: item.id });
    if(!achado&&modeloId) this.emitir('aviso',{texto:'O modelo do link não foi encontrado. Escolha outro na lista.'});
    return !!achado||!modeloId;
  }
  async voltarCatalogo() {
    if (this.local !== 'catalogo') return;
    if (this.localAnterior === 'lab' && this.estacaoLab) {
      this.local = 'lab';
      this.estacao = this.estacaoLab;
      this.motor.montarEstacao(this.estacaoLab, true);
      this.emitir('local');
    } else if (this.estacaoFabrica) {
      this.local = 'fabrica';
      this.estacao = this.estacaoFabrica;
      this.motor.montarEstacao(this.estacaoFabrica, true);
      if (this.camFabrica) this.motor.irPara(this.camFabrica);
      this.emitir('local');
    } else {
      this.local = 'fabrica';
      this.motor.montarEstacao(null, true);
      this.estacao = null;
      this.emitir('escolherRota');
    }
  }
  contexto() {
    return { app: this, lote: this.lote, estado: this.estado, opcoes: this.estado.opcoes, dados: this.estado.dados, rota: this.rotaMod };
  }
  // ---------------- tempo ----------------
  quadro(anim) {
    this.jogo?.quadro(anim);
    if (this.trocandoEtapa) return; // a etapa já mudou, mas a estação nova ainda está carregando
    this.aoQuadroUI?.(anim);
    if (this.local !== 'fabrica' || !this.estacao) return;
    const ativo = this.estacao.ativo?.() ?? false;
    if (ativo && anim.dt > 0) {
      const dtMin = (anim.dt * this.acel) / 60;
      this.estacao.passo?.(dtMin);
      this.tSim += dtMin / 60;
    }
    if (ativo !== this.processoAtivo) { this.processoAtivo = ativo; this.emitir('tempo'); }
    this.estacao.cada?.(anim);
  }
  /** avanço explícito de tempo longo (fermentação, maturação) – só por ação do jogador */
  avancarTempo(h) {
    const st = this.estacao;
    if (!st?.avancar) return;
    const passos = Math.max(1, Math.round(h * 2));
    for (let i = 0; i < passos; i++) st.avancar(h / passos);
    this.tSim += h;
    this.registrar(`Tempo avançado ${h >= 24 ? round(h / 24, 1) + ' d' : h + ' h'} (tempo acelerado)`);
    this.emitir('tempo');
  }
  // ---------------- amostras ----------------
  coletar(ponto) {
    const p = ponto.get();
    if (!p) { this.emitir('aviso', { texto: ponto.motivoVazio || 'Nada para coletar neste ponto.' }); return null; }
    const loteRef = ponto.lote ? ponto.lote() : this.lote;
    // Coletar de novo sem nada ter mudado não cria outro frasco: completa o que já existe.
    const anterior = this.amostras.findLast((a) => a.lotId === loteRef.id && a.ponto === ponto.id);
    if (anterior && !this.desafio) {
      anterior.repetida = Math.abs(this.tSim - anterior.t) < 1 && mesmaComposicao(anterior.props, p);
      if (anterior.repetida) { anterior.volumeML = anterior.volumeInicialML; this.emitir('amostras'); return anterior; }
      // O líquido mudou e a amostra antiga nunca foi medida: a nova toma o lugar dela.
      if (!anterior.ensaios.length && anterior.etapaId === this.etapa.id) this.amostras.splice(this.amostras.indexOf(anterior), 1);
    }
    const s = new Sample({ lot: { id: loteRef.id, bebida: loteRef.bebida, props: p }, ponto: ponto.id, pontoLabel: ponto.label, t: this.tSim, volumeML: ponto.volumeML ?? 500, nota: ponto.nota || '' });
    s.etapa = this.etapa.titulo;
    s.etapaId = this.etapa.id;
    this.amostras.push(s);
    this.registrar(`Amostra ${s.id} coletada: ${ponto.label} (lote ${s.lotId})`);
    this.emitir('amostras');
    return s;
  }
  /** 'nova' | 'igual' (já coletada e nada mudou) | 'mudou' (há amostra, mas o líquido é outro) | 'vazio' */
  situacaoDoPonto(ponto) {
    const p = ponto.get();
    if (!p) return 'vazio';
    const id = (ponto.lote ? ponto.lote() : this.lote).id, a = this.amostras.findLast((x) => x.lotId === id && x.ponto === ponto.id);
    return !a ? 'nova' : Math.abs(this.tSim - a.t) < 1 && mesmaComposicao(a.props, p) ? 'igual' : 'mudou';
  }
  registrarEnsaio(amostra, resultado, instrumento) {
    const e = { id: `EN-${String(++this.seq).padStart(4, '0')}`, amostraId: amostra?.id ?? resultado.amostraId, lotId: amostra?.lotId, ponto: amostra?.ponto, pontoLabel: amostra?.pontoLabel, etapaId: amostra?.etapaId, tipo: resultado.tipo, resultado, t: this.tSim, tLote: this.tSim - (this.lote?.criadoEm ?? 0), instrumento, quando: new Date().toISOString() };
    this.ensaios.push(e);
    amostra?.ensaios.push(e.id);
    this.registrar(`Ensaio ${e.id} (${resultado.tipo}) da ${e.amostraId}: ${resultado.texto}`);
    this.emitir('ensaios', e);
    return e;
  }
  ensaiosDe({ lotId = this.lote?.id, ponto, tipo, etapaId } = {}) {
    return this.ensaios.filter((e) => (!lotId || e.lotId === lotId || e.lotId?.startsWith(`${lotId}-`)) && (!ponto || e.ponto === ponto || (Array.isArray(ponto) && ponto.includes(e.ponto))) && (!tipo || tipoBate(e.tipo, tipo)) && (!etapaId || e.etapaId === etapaId));
  }
  /** verifica requisitos de dados da etapa */
  requisitos(et = this.etapa) {
    return (et.requisitos || []).map((r) => {
      if (r.checar) { const c = r.checar(this); return { ...r, ok: !!c.ok, detalhe: c.texto || '' }; }
      const es = this.ensaiosDe({ ponto: r.ponto, tipo: r.ensaio });
      const validos = es.filter((e) => e.resultado.valido !== false);
      const ok = r.aceitaInvalido ? es.length > 0 : validos.length >= (r.n ?? 1);
      return { ...r, ok, n: es.length, validos: validos.length, ultimo: es.at(-1) };
    });
  }
  concluirEtapa() {
    const et = this.etapa;
    if (this.revisando) return { ok: false, motivo: 'Você está revendo uma etapa pronta.' };
    const req = this.requisitos();
    const faltam = req.filter((r) => !r.ok);
    if (faltam.length && this.modo !== 'livre') return { ok: false, motivo: `Faltam dados: ${faltam.map((f) => f.descricao).join('; ')}` };
    if (et.decisao && this.modo !== 'livre' && !this.decisoes.find((d) => d.lotId === this.lote.id && d.etapaId === et.id && d.aceita)) return { ok: false, motivo: 'Tome a decisão da etapa antes de avançar.' };
    const r = this.estacao.concluir ? this.estacao.concluir() : { ok: true };
    if (!r.ok) return r;
    this.estado.concluidas.add(this.etapaIdx);
    this.estado.saida = this.etapaIdx;
    if (this.modo === 'guiado' && this.etapaIdx === this.rotaMod.etapas.length - 1) esquecerAula();
    this.lote.registrar(this.tSim, et.titulo, `Etapa concluída: ${et.titulo}`);
    this.registrar(`✓ ${et.titulo} concluída`, 'sistema');
    this.emitir('concluida', { etapa: et });
    return { ok: true };
  }
  decidir(registro) {
    const d = { lotId: this.lote.id, etapaId: this.etapa.id, t: this.tSim, ...registro };
    this.decisoes.push(d);
    this.registrar(`Decisão (${d.etapaId.startsWith('desafio') ? 'desafio' : this.etapa.titulo}): ${registro.opcaoLabel} — ${registro.consequencia}`, 'decisao');
    if (d.etapaId.startsWith('desafio') && this.desafio) this.desafio.respondido = true;
    this.emitir('decisao', d);
    return d;
  }
  resetar() {
    // Sem lote não sobra estação em cena: antes, a última máquina continuava montada e rodando.
    this.estacaoLab?.explorador?.alternar(false, { focar: false });
    this.motor.montarEstacao(null, this.estacao !== this.estacaoLab);
    descartarProgresso(this);
    esquecerAula();
    this.estacao = this.estacaoMontada = this.estacaoFabrica = this.camFabrica = null;
    this.local = this.localAnterior = 'fabrica';
    this.processoAtivo = false;
    for (const k of ['lotes', 'estados']) this[k].clear();
    this.amostras.length = 0; this.ensaios.length = 0; this.decisoes.length = 0; this.log.length = 0;
    this.tSim = 0; this.lote = null; this.rota = null; this.rotaMod = null; this.desafio = null;
    this.emitir('reset');
  }
  resumoLote(l = this.lote) {
    return { id: l.id, bebida: l.bebida, status: l.status, volume: round(l.props.volumeL, 1), historico: l.historico.length, amostras: this.amostras.filter((a) => a.lotId.startsWith(l.id)).length };
  }
}

export function tipoBate(tipo, alvo) {
  if (Array.isArray(alvo)) return alvo.some((a) => tipoBate(tipo, a));
  return tipo === alvo || tipo.startsWith(alvo);
}
export { snapshot };
