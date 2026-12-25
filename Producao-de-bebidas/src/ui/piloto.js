// "Assistir": a etapa se opera sozinha, passo a passo, com legendas e câmera, como num documentário.
// Qualquer um pode assumir o controle a qualquer momento, do ponto em que o filme parou.
import { h, limpar, virgula } from './dom.js';
import { icone } from './icones.js';
import { passoAtual, objetoDoPasso, executarPasso, medirDireto } from './passos.js';

const ACEL_MAX = 12000;

/** Vinhedo e maturação do vinho têm painel próprio; aqui eles viram passos comuns. */
function passoEspecial(app) {
  const { spec } = app.estacao, v = spec.fluxoVinhedo, m = spec.fluxoMaturacao;
  if (v) {
    const e = v.estado();
    if (e.colhida != null) return { proxima: true, texto: 'Uvas colhidas.' };
    if (e.parcelas.some((p) => p.brix == null)) return {
      texto: 'Coletando bagas e medindo o °Brix das três parcelas.', porque: 'Quanto mais açúcar na uva, mais álcool possível no vinho.', obj: v.parcelas3D?.[1],
      fazer: () => {
        if (v.estado().parcelas.some((p) => !p.amostra)) v.coletar();
        for (const p of v.estado().parcelas) if (p.brix == null) medirDireto(app, p.amostra, 'brix');
      },
      depois: () => `Parcelas com ${v.estado().parcelas.map((p) => virgula(p.brix)).join(' / ')} °Brix.`,
    };
    const nota = e.parcelas.map((p) => p.brix - p.podridao * 10), melhor = nota.indexOf(Math.max(...nota));
    if (e.parcelas[melhor].brix < 20 && e.dia < e.limite) return { texto: 'As uvas ainda têm pouco açúcar. Esperando 7 dias.', porque: 'Esperar traz açúcar, mas também podridão.', fazer: () => v.esperar() };
    return { texto: `Colhendo a parcela ${melhor + 1}.`, porque: 'Ela junta bom açúcar e pouca podridão.', fazer: () => v.colher(melhor), obj: v.parcelas3D?.[melhor] };
  }
  if (m) return m.definido() ? { proxima: true, texto: 'O vinho amadureceu.' } : { texto: 'Guardando o vinho por 6 meses.', porque: 'O tempo no barril arredonda os taninos e traz novos aromas.', fazer: () => m.confirmar(6), obj: m.recipiente3D() };
  return null;
}
/** Na aula o texto pede; no filme ele narra. */
const narrar = (p) => (p.id === 'bio-aplicar' ? 'Preparando e inoculando a levedura.' : p.instr ? `Medindo ${p.alvo.replace(/ \([^)]*\)+$/, '')}.` : p.texto.replace(/ e clique em .*$/, '.'));
export const passoDoFilme = (app) => passoEspecial(app) ?? passoAtual(app);

export class Piloto {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    this.ativo = false;
    this.texto = h('p', { class: 'filme-texto', role: 'status' });
    this.porque = h('p', { class: 'filme-porque' });
    this.acoes = h('div', { class: 'filme-acoes' });
    this.el = h('div', { class: 'filme', hidden: true }, h('div', { class: 'filme-legenda' }, this.texto, this.porque, this.acoes),
      h('button', { type: 'button', class: 'filme-sair', onclick: () => this.parar() }, icone('x', 15), h('span', {}, 'Assumir o controle'), h('kbd', {}, 'Esc')));
    document.getElementById('cena').append(this.el);
  }

  legenda(texto, porque = '') {
    if (this.texto.textContent !== texto) this.texto.textContent = texto;
    if (this.porque.textContent !== porque) this.porque.textContent = porque;
  }

  pausa(ms) {
    return new Promise((ok) => { this._soltar = ok; this._relogio = setTimeout(ok, ms); });
  }

  async iniciar() {
    const { app } = this;
    if (this.ativo || !app.estacao || app.modo !== 'livre') return;
    if (app.local === 'lab') await app.voltarFabrica();
    this.ativo = true;
    this.acel = app.acel;
    this.el.hidden = false;
    limpar(this.acoes);
    document.body.classList.add('assistindo');
    app.motor.redimensionar();
    this.legenda(app.etapa.titulo, app.etapa.objetivo);
    await this.pausa(2600);
    let repetidos = 0, anterior = '';
    try {
      while (this.ativo) {
        const etapa = app.etapa, passo = passoDoFilme(app);
        if (!passo) break;
        if (passo.proxima) { this.fim(); return; }
        // Um passo que não muda nada, repetido, é sinal de beco sem saída: melhor devolver o controle.
        const chave = JSON.stringify([passo.maquina, passo.id, passo.ponto, passo.instr, passo.amostra, passo.decisao, passo.espera ? 0 : passo.texto]);
        repetidos = chave === anterior && !passo.espera && !passo.horas ? repetidos + 1 : 0;
        anterior = chave;
        if (repetidos > 3) { this.legenda('Daqui em diante é com você.', passo.texto); await this.pausa(2500); break; }
        await this.rodar(passo);
        if (app.etapa !== etapa) break;
      }
    } catch (erro) { console.error(erro); }
    this.parar();
  }

  async rodar(passo) {
    const { app } = this, obj = passo.obj ?? objetoDoPasso(app, passo);
    if (passo.espera) {
      this.legenda(passo.texto, passo.porque);
      if (obj && this._foco !== obj) { this._foco = obj; app.motor.focarObjeto(obj, 2.8); }
      // A espera inteira cabe em poucos segundos, seja ela de minutos ou de horas. O ritmo é fixado no começo:
      // recalculado a cada volta, ele cairia junto com o que falta e a espera nunca acabaria.
      const alvo = (passo.restaMin ?? 10) * 60;
      this._ritmo = Math.max(this._ritmo ?? alvo / 6, alvo / 12);
      app.acel = Math.min(ACEL_MAX, Math.max(60, this._ritmo));
      await this.pausa(420);
      return;
    }
    app.acel = 60;
    this._ritmo = null;
    this.legenda(narrar(passo), passo.porque);
    if (obj && this._foco !== obj) { this._foco = obj; app.motor.focarObjeto(obj, 2.4); }
    else if (!obj && this._foco) { this._foco = null; app.motor.irPara(app.estacao.camera); }
    await this.pausa(1100 + Math.min(2600, (passo.texto.length + (passo.porque?.length ?? 0)) * 26));
    if (!this.ativo) return;
    if (passo.fazer) {
      passo.fazer();
      if (passo.depois) { this.legenda(passo.depois(), passo.porque); await this.pausa(1600); }
    }
    else if (passo.instr) {
      const e = medirDireto(app, app.amostras.find((a) => a.id === passo.amostra), passo.ensaio);
      if (e) this.legenda(`Leitura: ${virgula(e.resultado.texto)}.`, passo.porque);
      await this.pausa(1700);
      return;
    } else if (passo.decisao) { await this.decidir(passo); return; }
    else executarPasso(app, passo);
    await this.pausa(700);
  }

  async decidir(passo) {
    const { app } = this, d = app.etapa.decisao, o = d.opcoes.find((x) => x.id === passo.resposta) ?? d.opcoes[0];
    const r = o.aplicar(app) || {};
    app.decidir({ opcaoId: o.id, opcaoLabel: o.label, previsao: null, justificativa: d.justificativas?.[0] ?? null, justificativaTexto: '', consequencia: r.texto, certo: r.certo ?? null, aceita: r.aceita !== false });
    this.legenda(`Decisão: ${o.label}.`, virgula(r.texto));
    await this.pausa(3600);
  }

  fim() {
    const { app } = this, ultima = app.etapaIdx === app.rotaMod.etapas.length - 1;
    this.legenda(ultima ? 'Fim da rota.' : 'Etapa concluída.', ultima ? 'Do campo ao copo.' : `A seguir: ${app.rotaMod.etapas[app.etapaIdx + 1].titulo}.`);
    const seguir = async () => {
      this.parar();
      await this.ui.concluir();
      if (app.local === 'fabrica' && app.modo === 'livre') this.iniciar();
    };
    limpar(this.acoes).append(...(ultima ? [] : [h('button', { type: 'button', class: 'bt destaque', onclick: seguir }, 'Assistir à próxima')]),
      h('button', { type: 'button', class: 'bt', onclick: () => this.parar() }, 'Explorar esta etapa'));
    this.acoes.querySelector('button').focus({ preventScroll: true });
    app.acel = this.acel;
  }

  parar() {
    if (this.el.hidden) return;
    this.ativo = false;
    this._foco = this._ritmo = null;
    clearTimeout(this._relogio);
    this._soltar?.();
    this.app.acel = this.acel;
    this.el.hidden = true;
    limpar(this.acoes);
    document.body.classList.remove('assistindo');
    this.app.motor.redimensionar();
    this.ui.renderTudo();
  }
}
