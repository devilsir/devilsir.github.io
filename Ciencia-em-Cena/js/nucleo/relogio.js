// Um relógio por sala. Tudo que é sincronizado (cursor, notas, bailarinos, gráfico)
// lê a mesma posição. A velocidade de reprodução muda só o ritmo do relógio;
// os tempos dos dados nunca são reescritos.

const agoraPadrao = () => performance.now() / 1000;

export class Relogio {
  constructor({ inicio = 0, fim, agora = agoraPadrao, respiro = 0.9 }) {
    this.inicio = inicio;
    this.fim = fim;
    this.agora = agora;
    this.respiro = respiro; // pausa, em segundos reais, antes de repetir um trecho
    this.taxa = 1;
    this.laco = false;
    this.tocando = false;
    this._base = inicio;
    this._t0 = 0;
    this._chegou = null;
  }

  get posicao() {
    if (!this.tocando) return this._base;
    return Math.min(this.fim, this._base + (this.agora() - this._t0) * this.taxa);
  }

  _fixar(pos) {
    this._base = Math.min(this.fim, Math.max(this.inicio, pos));
    this._t0 = this.agora();
    this._chegou = null;
  }

  tocar() {
    if (this.tocando) return;
    this._fixar(this._base >= this.fim - 1e-9 ? this.inicio : this._base);
    this.tocando = true;
  }

  pausar() {
    if (!this.tocando) return;
    const p = this.posicao;
    this.tocando = false;
    this._fixar(p);
  }

  ir(pos) {
    this._fixar(pos);
  }

  velocidade(v) {
    const p = this.posicao;
    this.taxa = v;
    this._fixar(p);
  }

  trecho(inicio, fim) {
    const p = this.posicao;
    this.inicio = inicio;
    this.fim = fim;
    this._fixar(p < inicio || p >= fim ? inicio : p);
  }

  /** Avança um quadro. Diz se o trecho acabou ou recomeçou. */
  avancar() {
    if (!this.tocando) return { posicao: this._base, terminou: false, recomecou: false };
    const p = this.posicao;
    if (p < this.fim) return { posicao: p, terminou: false, recomecou: false };
    if (!this.laco) {
      this.tocando = false;
      this._fixar(this.fim);
      return { posicao: this.fim, terminou: true, recomecou: false };
    }
    if (this._chegou === null) this._chegou = this.agora();
    if (this.agora() - this._chegou >= this.respiro) {
      this._fixar(this.inicio);
      return { posicao: this.inicio, terminou: false, recomecou: true };
    }
    return { posicao: this.fim, terminou: false, recomecou: false };
  }
}

/**
 * Liga eventos {t} a um relógio. O visual dispara quando o cursor passa; o áudio é
 * agendado com pequena antecipação no relógio da placa de som. Cada evento soa uma
 * única vez por passagem, mesmo com pausa, retomada ou troca de velocidade.
 */
export class Sequenciador {
  constructor({ relogio, eventos = [], aoPassar = () => {}, agendar = () => {}, cancelar = () => {}, antecipacao = 0.12 }) {
    Object.assign(this, { relogio, aoPassar, agendar, cancelar, antecipacao });
    this._vozes = new Map(); // evento -> voz já entregue ao áudio
    this._jaSoou = new Set(); // soou um pouco antes do cursor; não repetir na retomada
    this.definirEventos(eventos);
    this._zerar();
  }

  definirEventos(eventos) {
    this.eventos = [...eventos].sort((a, b) => a.t - b.t);
    if (!this.relogio.tocando) this._zerar(); // eventos novos não herdam nada dos antigos
  }

  _zerar() {
    this._visto = this.relogio.posicao;
    this._agendado = this.relogio.posicao;
    this._vozes.clear();
    this._jaSoou.clear();
  }

  _ressincronizar(acao) {
    this.cancelar();
    acao();
    this._zerar();
  }

  /**
   * Pausar, retomar ou mudar a velocidade sem sair do lugar. O relógio da placa de som e o
   * da tela diferem alguns milissegundos: uma nota pode já ter soado com o cursor ainda antes
   * dela, ou ter sido cancelada com o cursor já depois. `cancelar` devolve as vozes que calou,
   * e com isso nenhuma nota repete nem se perde na fronteira.
   */
  _continuar(acao) {
    const canceladas = this.cancelar();
    const antes = this.relogio.posicao;
    acao();
    const pos = this.relogio.posicao;
    if (!Array.isArray(canceladas) || pos < antes - 1e-9) { this._zerar(); return; }
    let ag = Math.min(pos, this._agendado);
    for (const [e, voz] of this._vozes) if (voz && canceladas.includes(voz)) ag = Math.min(ag, e.t - 1e-6);
    for (const [e, voz] of this._vozes) if (voz && !canceladas.includes(voz) && e.t > ag) this._jaSoou.add(e);
    this._vozes.clear();
    this._agendado = ag;
    this._visto = Math.min(pos, this._visto);
  }

  tocar() { this._continuar(() => this.relogio.tocar()); }
  pausar() { this._continuar(() => this.relogio.pausar()); }
  ir(pos) { this._ressincronizar(() => this.relogio.ir(pos)); }
  velocidade(v) { this._continuar(() => this.relogio.velocidade(v)); }
  trecho(a, b) { this._ressincronizar(() => this.relogio.trecho(a, b)); }

  passo() {
    const r = this.relogio;
    if (!r.tocando) return { posicao: r.posicao, terminou: false, recomecou: false };
    const q = r.avancar();
    if (q.recomecou) {
      this.cancelar();
      this._zerar();
      return q;
    }
    const pos = q.posicao;
    const horizonte = Math.min(r.fim, pos + this.antecipacao * r.taxa);
    for (const e of this.eventos) {
      if (e.t > this._visto && e.t <= pos) this.aoPassar(e);
      if (e.t > this._agendado && e.t <= horizonte && !this._jaSoou.delete(e)) this._vozes.set(e, this.agendar(e, Math.max(0, (e.t - pos) / r.taxa)));
    }
    this._visto = pos;
    this._agendado = Math.max(this._agendado, horizonte);
    return q;
  }
}
