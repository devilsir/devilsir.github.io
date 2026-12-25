// Etiqueta do passo dentro da cena: segue o marcador dourado, vira seta na borda quando a peça está fora da vista
// e, com o painel recolhido (ou no celular), traz o botão do passo. Assim dá para fazer a aula olhando só o 3D.
import * as THREE from '../../vendor/three.module.js';
import { h, limpar, toast } from './dom.js';
import { icone } from './icones.js';
import { fmtH } from '../rotas/comum.js';
import { abrirDecisao } from './decisao.js';
import { executarPasso } from './passos.js';

/** Primeira frase do passo, sem o que só vale para o painel. */
const resumo = (t) => { const f = t.replace(/ e clique em .*$/, '').split(/(?<=[.?!])\s/)[0].replace(/\.$/, ''); return f.length > 74 ? `${f.slice(0, 72).trimEnd()}…` : f; };

export class EtiquetaGuia {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    ui.app.uiEtiqueta = this;
    this.p = new THREE.Vector3();
    this.seta = h('span', { class: 'etiq-seta', 'aria-hidden': 'true' }, icone('arrowRight', 16));
    this.texto = h('span', { class: 'etiq-texto' });
    this.acao = h('span', { class: 'etiq-acao' });
    this.el = h('div', { class: 'etiq', hidden: true }, this.seta, this.texto, this.acao);
    this.el.addEventListener('click', (e) => { if (this.fora && !e.target.closest('button')) this.app.motor.reenquadrarGuia(); });
    document.getElementById('cena').append(this.el);
  }

  /** `fazer` substitui a ação padrão do passo (usado pelo laboratório e pelo vinhedo). */
  definir(passo, { fazer = null, rotulo = null } = {}) {
    this.passo = passo;
    const chave = passo && JSON.stringify([passo.texto, rotulo, passo.espera]);
    if (!passo) { this.el.hidden = true; this.chave = null; return; }
    if (passo.espera) { const t = passo.texto; if (this.texto.textContent !== t) this.texto.textContent = t; }
    if (chave === this.chave || passo.espera && this.chave === 'espera') return;
    this.chave = passo.espera ? 'espera' : chave;
    this.texto.textContent = passo.espera ? passo.texto : resumo(passo.texto);
    this.el.classList.toggle('espera', !!passo.espera);
    const [nome, ic, fn] = this.botao(passo, fazer, rotulo) ?? [];
    limpar(this.acao);
    if (nome) this.acao.append(h('button', { type: 'button', class: 'etiq-bt', onclick: fn }, icone(ic, 14), nome));
  }

  botao(passo, fazer, rotulo) {
    const { app, ui } = this;
    if (fazer) return [rotulo ?? 'Fazer', 'check', fazer];
    const executar = () => { if (!executarPasso(app, passo)) toast('Este controle ainda não pode ser usado.'); ui.atualizarAgora(); };
    if (passo.espera) return null;
    if (passo.ponto) return ['Coletar', 'pipette', executar];
    if (passo.instr) return ['Medir', 'flask', () => ui.abrirLab(passo.instr, passo.amostra)];
    if (passo.decisao) return ['Decidir', 'scale', () => abrirDecisao(ui, app.etapa)];
    if (passo.proxima) return ['Seguir', 'arrowRight', () => ui.concluir()];
    if (passo.refazer != null) return ['Refazer', 'rotate', () => ui.recomecarEtapa(passo.refazer)];
    if (passo.horas) return [`Avançar ${fmtH(passo.horas)}`, 'fastForward', executar];
    if (passo.maquina) return ['Fazer', 'check', executar];
    return null;
  }

  quadro() {
    const { app, passo } = this, cena = this.el.parentElement;
    const some = !passo || !app.guiaAtivo || app.local === 'catalogo' || app.local === 'mercado' || document.body.classList.contains('assistindo') || !document.getElementById('modal').hidden;
    if (some) { this.el.hidden = true; return; }
    const w = cena.clientWidth, alt = cena.clientHeight, painel = !document.body.classList.contains('esq-fechado') && innerWidth > 900, { sinal, camera } = app.motor;
    // Sem peça para apontar, o cartão do painel já diz tudo; a etiqueta só aparece quando ele não está à vista.
    const solta = !sinal.visible;
    if (!w || solta && painel) { this.el.hidden = true; return; }
    this.el.hidden = false;
    this.el.classList.toggle('compacta', painel);
    this.el.classList.toggle('solta', solta);
    if (solta) { this.fora = false; this.seta.hidden = true; this.el.style.transform = ''; return; }
    this.p.copy(sinal.ancora).project(camera);
    const atras = this.p.z > 1, x = (this.p.x * .5 + .5) * w, y = (-this.p.y * .5 + .5) * alt, larg = this.el.offsetWidth, a = this.el.offsetHeight, borda = 12, topo = 46, base = alt - 78;
    this.fora = atras || x < 0 || x > w || y < -10 || y > alt;
    this.seta.hidden = !this.fora;
    let px = x - larg / 2, py = y - a - 6;
    if (this.fora) {
      const dx = (atras ? -1 : 1) * (x - w / 2), dy = (atras ? -1 : 1) * (y - alt / 2), k = Math.min((w / 2 - larg / 2 - borda) / Math.max(1, Math.abs(dx)), (alt / 2 - 90) / Math.max(1, Math.abs(dy)));
      px = w / 2 + dx * k - larg / 2; py = alt / 2 + dy * k - a / 2;
      this.seta.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    }
    px = Math.max(borda, Math.min(w - larg - borda, px)); py = Math.max(topo, Math.min(base - a, py));
    this.el.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px)`;
  }
}
