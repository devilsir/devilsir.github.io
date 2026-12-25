// O concerto: grãos de luz atrás da folha. Cada nota solta um punhado de grãos que cai no
// frasco da sua série, e o maestro rege os dados: a mão direita dele bate com A, a esquerda
// com B. Tudo é função da posição da música: voltar no tempo desfaz o que se formou.

import { subirAoPalco, emPixels, plano, paleta, Molde, JUNTAS } from "../nucleo/materia.js";
import { movimentoReduzido } from "../nucleo/acesso.js";
import { passagens } from "../motores/partitura.js";
import { regencia, esqueleto, frenteDe } from "./corpos.js";
import { interprete, CORES } from "./elenco.js";

// o quanto a tela dos grãos passa do palco (igual ao CSS; no celular, nada para os lados)
const BORDA = { get x() { return window.innerWidth <= 720 ? 0 : 40; }, cima: 36 };
const POR_NOTA = 130;
const CAMPOS = 12;
const COR_DO_GRAO = paleta("#ff7a5c", "#ffeebf", "#ff8f6a", "#d9b98a");
const INDICE = { A: 0, B: 1, C: 2, E: 3 };
const ruido = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export class Concerto {
  constructor(lugar, { desenho, frascos, tocando }) {
    Object.assign(this, { lugar, desenho, frascos, tocando });
    this.graos = new Molde(new Float32Array(0));
    this.eventos = { A: [], B: [] };
    this.presenca = 0; // o maestro: 1 em cena, 0 desfeito em poeira
    this.regendo = 0;
    this.J = new Float32Array(JUNTAS * 3);
    this.V = new Float32Array(16);
    this.M = new Float32Array(16);
    this.palco = subirAoPalco(lugar, (g) => this.quadro(g));
    lugar.classList.toggle("com-materia", !!this.palco);
    this.obs = new ResizeObserver(() => this.montar());
    this.obs.observe(lugar);
  }

  /** Chamado quando as séries, a parte ou o tamanho mudam. */
  definir({ regente }) {
    this.regente = regente;
    this.montar();
  }

  /** Onde fica um elemento dentro do palco, sem contar a ampliação da cena. */
  caixa(el) {
    const a = this.lugar.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const k = a.width / (this.lugar.offsetWidth || 1) || 1;
    return { x: (b.left - a.left) / k, y: (b.top - a.top) / k, w: b.width / k, h: b.height / k };
  }

  montar() {
    if (!this.palco || !this.desenho.notas) return;
    const folha = this.caixa(this.desenho.el);
    const vasos = this.regente ? this.frascos.itens.map((i) => this.caixa(i.dentro)) : null;
    const d = [];
    const vivas = this.desenho.opcoes.series.filter((q) => !q.apagada && !q.segredo);
    for (const s of vivas) {
      const cor = INDICE[s.id] ?? 0;
      for (const e of passagens(s.pontos)) {
        const n = this.desenho.notas.get(s.id + e.k);
        const vaso = vasos?.[cor];
        if (!n || (!vaso && n.yc == null)) continue;
        for (let i = 0; i < (vaso ? POR_NOTA : 46); i++) {
          const r = (k) => ruido(e.k * 41.3 + i * 7.77 + k * 19.19 + cor * 101.7);
          const g = r(1) * 6.283;
          const x = folha.x + n.cx;
          if (vaso) {
            const alto = vaso.h / 10;
            const nivel = e.nivel - 1 + r(2);
            const curva = Math.min(1, (nivel * alto) / 16); // o fundo do frasco é arredondado
            d.push(x + Math.cos(g) * 8 * r(3), folha.y + n.yn + Math.sin(g) * 6 * r(3), 0, e.t,
              vaso.x + vaso.w * (0.5 + (r(4) - 0.5) * (0.62 + 0.36 * curva)), vaso.y + vaso.h - nivel * alto, 0, r(5));
          } else {
            d.push(x + Math.cos(g) * 5 * r(3), folha.y + n.yc + Math.sin(g) * 5 * r(3), 0, e.t,
              x + Math.cos(g) * 13 * Math.sqrt(r(6)), folha.y + n.yn + Math.sin(g) * 9 * Math.sqrt(r(6)), 0, r(5));
          }
          d.push(2.7 + 3.2 * r(7) ** 2, cor, vaso ? 1 : 0.3, 0);
        }
      }
      this.eventos[s.id] = passagens(s.pontos).map((e) => e.t);
    }
    for (const id of ["A", "B"]) if (!vivas.some((q) => q.id === id)) this.eventos[id] = [];
    this.graos.trocar(new Float32Array(d));
    this.area = this.caixa(this.frascos.el);
    this.palco.pedir();
  }

  /** Quanto falta para a próxima nota: 0 na batida, 1 na véspera da outra. */
  fase(id, pos) {
    const e = this.eventos[id];
    const i = e.findIndex((t) => t > pos);
    if (i < 0) return { f: null, vao: 1, desde: e.length ? pos - e.at(-1) : 9 };
    const antes = i ? e[i - 1] : 0;
    return { f: (pos - antes) / (e[i] - antes), vao: e[i] - antes, desde: i ? pos - antes : 9 };
  }

  quadro(g) {
    const { dt } = g;
    const pos = this.desenho.pos;
    const seguir = (v, alvo, k) => (dt ? v + (alvo - v) * (1 - Math.exp(-dt * k)) : alvo);
    this.presenca = seguir(this.presenca, this.regente ? 1 : 0, 2.2);
    const toca = this.tocando();
    this.regendo = seguir(this.regendo, toca || (movimentoReduzido() && pos > 0) ? 1 : 0, 5);
    emPixels(g.W, g.H, BORDA.x, BORDA.cima, this.V);

    const [a, b] = [this.fase("A", pos), this.fase("B", pos)];
    if (this.presenca > 0.01 && this.area?.h > 40) {
      const forca = this.regendo;
      const p = regencia(g.t, { direita: forca > 0.4 ? a.f : null, esquerda: forca > 0.4 ? b.f : null, vaoD: a.vao, vaoE: b.vao });
      if (dt) { // o braço tem peso: chega ao gesto, não pula para ele
        const k = 1 - Math.exp(-dt * (forca > 0.4 ? 22 : 5));
        this.maos ??= [p.maoD, p.maoE];
        this.maos = [p.maoD, p.maoE].map((m, i) => m.map((v, j) => this.maos[i][j] + (v - this.maos[i][j]) * k));
        [p.maoD, p.maoE] = this.maos;
      }
      p.giro = 0.1 * Math.sin(g.t * 0.4);
      const bate = Math.exp(-Math.min(a.desde, b.desde) * 6) * forca;
      const escala = Math.min(this.area.h / 1.14, 290);
      const ox = BORDA.x + this.area.x + this.area.w / 2;
      const oy = BORDA.cima + this.area.y + this.area.h + escala * 0.62;
      plano(g.W, g.H, ox, oy, escala, 0.06, this.M);
      g.corpo(interprete("maestro", 5200), esqueleto(p, this.J), {
        V: this.M, frente: frenteDe(p.giro), cores: CORES.maestro, tam: Math.max(3, escala * 0.021), opaco: 0.7, amb: 0.4, silhueta: 0.55 * this.presenca,
        luz: 1.2 + 0.7 * bate, solto: 1 - this.presenca, L: [0.1, 0.85, 0.5], L2: [-0.7, 0.2, -0.6], C2: [0.95, 0.42, 0.1], brasa: 0.8 });
    }
    g.fluxo(this.graos, { V: this.V, relogio: pos, dur: this.regente ? 1.5 : 0.55, cores: COR_DO_GRAO, luz: 1.35, vento: [70, -46, 0], tremor: movimentoReduzido() ? 0 : 1.1 });
    g.poeira({ V: this.poeiraV(g), caixa: [1, 1, 1], cor: [1, 0.62, 0.28], foco: [0, -0.2, 0], tam: 1.5, luz: 0.5 + 0.5 * this.regendo, n: 260 });
  }

  poeiraV() { return (this.P ??= new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])); }
  pedir() { this.palco?.pedir(); }
  acertar() { this.palco?.acertar(); this.montar(); }
  parar() { this.obs.disconnect(); this.palco?.parar(); this.graos.soltar(); }
}
