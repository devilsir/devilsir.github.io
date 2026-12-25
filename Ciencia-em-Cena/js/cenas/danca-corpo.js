// O corpo de baile em grãos de luz. Cada bailarino é sempre o mesmo punhado de grãos: ao
// cruzar o centro eles se rearranjam de um figurino no outro, e o total não muda.
// Quem atravessa deixa os instantes anteriores no ar, como nas cronofotografias de Marey.

import { subirAoPalco, plano, JUNTAS } from "../nucleo/materia.js";
import { movimentoReduzido } from "../nucleo/acesso.js";
import { repousoA, repousoB, travessia, esqueleto, frenteDe, misturar } from "./corpos.js";
import { interprete, CORES } from "./elenco.js";

const GRAOS = 1700;
const SOBRA = 46; // px que a tela passa do palco para cada lado (igual ao CSS)
const RIM = { A: [0.62, 0.1, 0.42], B: [0.2, 0.3, 0.95] };
const ECOS = 4;

export class CorpoDeBaile {
  constructor(palco) {
    this.dono = palco;
    this.J = new Float32Array(JUNTAS * 3);
    this.V = new Float32Array(16);
    this.R = new Float32Array(16);
    this.tela = subirAoPalco(palco.el, (g) => this.quadro(g));
    palco.el.classList.toggle("com-materia", !!this.tela);
  }

  /** Traduz uma pose do palco (posição, estado, instante da travessia) em corpo. */
  corpo(q, id, t) {
    const f = id * 1.9;
    if (q.u > 0 && q.u < 1) return travessia(q.u, q.sentido === "ab" ? 1 : -1, t, f);
    const p = q.estado === "A" ? repousoA(t, f) : repousoB(t, f);
    p.giro = (q.estado === "A" ? 0.32 : -0.32) + 0.12 * Math.sin(t * 0.3 + f);
    p.salto = 0;
    p.troca = 1;
    if (q.naMao) { // no ar, levado pela pessoa: braços abertos e um giro quando troca de lado
      const outro = q.estado === "A" ? repousoB(t, f) : repousoA(t, f);
      const v = Math.min(1, q.virada);
      const e = v * v * (3 - 2 * v);
      p.giro += (1 - e) * Math.PI * 2;
      p.troca = e;
      p.saia = misturar(outro, p, e).saia;
      p.salto = 0.16;
    }
    return p;
  }

  desenhar(g, q, id, t, { luz = 1, solto = 0, reflexo = false, parte = 1, sombra = 0 }) {
    const { el, g: medida } = this.dono;
    const px = el.clientWidth / medida.W; // pixels por unidade do desenho
    const p = this.corpo(q, id, t);
    const escala = this.dono.escalaEm(q.y) * 90 * px;
    p.raiz = [0, p.salto ?? 0, 0];
    const V = plano(g.W, g.H, SOBRA + q.x * px, SOBRA + q.y * px, escala, 0.12, this.V);
    if (reflexo) { this.R.set(V); for (const i of [4, 5, 6, 7]) this.R[i] = -0.55 * V[i]; }
    // de onde os grãos vêm: do outro figurino, durante a troca
    const [de, para] = p.troca < 1 ? (q.estadoFinal === "B" ? ["a", "b"] : ["b", "a"]) : [q.estado.toLowerCase(), q.estado.toLowerCase()];
    g.corpo(interprete(para, GRAOS), esqueleto(p, this.J), {
      V: reflexo ? this.R : V, frente: frenteDe(p.giro), de: interprete(de, GRAOS), cores: CORES[para], coresDe: CORES[de], m: p.troca,
      tam: Math.max(2.1, escala * 0.037), luz, solto, parte, brasa: reflexo ? 0 : 0.5, opaco: reflexo ? 0.1 : 0.72, amb: 0.2, silhueta: sombra,
      L: [0.15, 0.85, 0.5], L2: [q.estado === "A" ? -0.8 : 0.8, 0.25, -0.55], C2: RIM[q.estado] });
  }

  quadro(g) {
    const dono = this.dono;
    if (!dono.rot || !dono.vivas) return;
    const parado = movimentoReduzido();
    const fila = [...dono.vivas].sort((a, b) => a[1].y - b[1].y || a[0] - b[0]);
    for (const [id, q] of fila) this.desenhar(g, q, id, g.t, { luz: 0.13, solto: 0.04, reflexo: true, parte: 0.3 });
    for (const [id, q] of fila) {
      const some = dono.seguido && dono.seguido !== id ? 0.5 : 1; // quem se acompanha fica sob o refletor
      if (!parado && q.u > 0.02 && q.u < 1) {
        for (let j = ECOS; j >= 1; j--) {
          const antes = dono.pose(id, dono.t - j * 0.085, false);
          if (antes.u > 0.01 && antes.u < 1) this.desenhar(g, antes, id, g.t, { luz: 0.5 * some * (1 - j / (ECOS + 1.5)), solto: 0.05 * j, parte: 0.45 });
        }
      }
      this.desenhar(g, q, id, g.t, { luz: some * (q.u > 0 && q.u < 1 ? 1.9 : 1.65) * (0.7 + 0.3 * Math.min(1, (q.y - dono.g.y.at(-1)) / (dono.g.y[0] - dono.g.y.at(-1)) + 0.15)), sombra: 0.7 });
    }
    g.poeira({ V: (this.P ??= new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])), caixa: [1, 1, 1], cor: [1, 0.6, 0.85], foco: [0, 0, 0], tam: 1.4, luz: 0.6, n: 260 });
  }

  pedir() { this.tela?.pedir(); }
  acertar() { this.tela?.acertar(); }
  parar() { this.tela?.parar(); }
}
