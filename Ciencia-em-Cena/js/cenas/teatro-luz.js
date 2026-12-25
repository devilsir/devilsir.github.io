// As Testemunhas em grãos de luz. Duas cenas: a conversa à mesa, filmada por uma câmera que
// se aproxima de quem fala, e a bancada, onde a mão de Nair encosta nas colheres.
// Na bancada, as centelhas que entram na colher seguem a energia calculada pelo modelo.

import { subirAoPalco, camera, plano, paleta, Molde, JUNTAS } from "../nucleo/materia.js";
import { movimentoReduzido } from "../nucleo/acesso.js";
import { sentado, misturar, esqueleto, frenteDe, poseDaMao, poseDaColher } from "./corpos.js";
import { interprete, CORES } from "./elenco.js";

const juntas = () => new Float32Array(JUNTAS * 3);
const PLANOS = { // de onde a câmera olha, para onde, e quanto abre
  rubrica: [[0, 1.36, 3.95], [0, 1.06, 0]],
  nair: [[0.85, 1.28, 2.45], [-0.4, 1.08, 0]],
  tome: [[-0.85, 1.32, 2.45], [0.4, 1.12, 0]],
};

function mesaPosta(J) {
  J.set([0, 0, 0, 0, 0.7, 0, 0, 0.745, 0, 0, 1.94, 0, 0, 1.8, 0, 0, 3.6, 0, 0, 1.8, 0]);
  return J;
}
/** Uma colher pequena, pousada na mesa. */
function pousada(x, z, k, vira) {
  const J = poseDaColher(juntas());
  const [c, s] = [Math.cos(vira), Math.sin(vira)];
  for (let i = 0; i < 3; i++) { const v = J[i * 3] * k; J[i * 3] = x + v * c; J[i * 3 + 1] = 0.765; J[i * 3 + 2] = z + v * s; }
  return J;
}

export class PecaDeLuz {
  constructor(lugar) {
    this.lugar = lugar;
    this.fala = "rubrica";
    this.desde = -9;
    this.dura = 0;
    this.cam = PLANOS.rubrica.map((v) => [...v]);
    this.gente = { nair: { gesto: "escuta", J: juntas(), u: 1, luz: 0.7 }, tome: { gesto: "escuta", J: juntas(), u: 1, luz: 0.7 } };
    this.mesa = mesaPosta(juntas());
    this.colheres = [["metal", pousada(-0.1, 0.24, 0.044, 0.25)], ["madeira", pousada(0.14, 0.36, 0.044, 0.1)]];
    this.V = new Float32Array(16);
  }

  entrar() {
    this.palco = subirAoPalco(this.lugar, (g) => this.quadro(g));
    this.lugar.classList.toggle("com-materia", !!this.palco);
  }
  sair() { this.palco?.parar(); this.palco = null; }

  /** Alguém começou a falar. dura: segundos até a última palavra. */
  dizer(quem, gesto, dura) {
    this.fala = quem;
    this.dura = dura;
    this.novo = true;
    for (const [q, p] of Object.entries(this.gente)) {
      const novo = q === quem ? gesto : "escuta";
      if (novo !== p.gesto) { p.antes = p.pose; p.gesto = novo; p.u = 0; }
    }
    this.palco?.pedir();
  }

  /** Em quem se tocou, com a câmera onde ela está agora. */
  quemEm(ev) {
    if (!this.palco || !ev.clientX) return null;
    const b = this.palco.el.getBoundingClientRect();
    const x = (2 * (ev.clientX - b.left)) / b.width - 1;
    const V = this.V;
    const perto = Object.entries({ nair: -0.8, tome: 0.8 }).map(([q, px]) => [q, Math.abs((V[0] * px + V[4] * 1.1 + V[12]) / (V[3] * px + V[7] * 1.1 + V[15]) - x)]).sort((a, c) => a[1] - c[1])[0];
    return perto[1] < 0.3 ? perto[0] : null;
  }

  quadro(g) {
    const { t, dt } = g;
    if (this.novo) { this.desde = t; this.novo = false; }
    const passou = t - this.desde;
    const falando = passou < this.dura && !movimentoReduzido();
    const alvo = PLANOS[this.fala] ?? PLANOS.rubrica;
    const k = dt ? 1 - Math.exp(-dt * 1.5) : 1;
    this.cam = this.cam.map((v, i) => v.map((x, j) => x + (alvo[i][j] - x) * k));
    const pr = g.W / g.H;
    const longe = Math.max(1, 1.5 / pr);
    const [olho, mira] = this.cam;
    const V = camera([(olho[0] + 0.16 * Math.sin(t * 0.17)) * longe, olho[1] + 0.05 * Math.sin(t * 0.23), olho[2] * longe], mira, 0.5, pr, [0, 0], this.V);
    const tam = g.H * 0.05;

    g.corpo(interprete("mesa", 3200), this.mesa, { V, cores: CORES.mesa, tam: tam * 0.9, L: [0, 1, 0.1], amb: 0.25, luz: 1.05, brasa: 0, opaco: 0.4 });
    for (const [nome, J] of this.colheres) g.corpo(interprete(nome, 500, 0.044), J, { V, cores: CORES[nome], frente: [0, 1, 0], tam: tam * 0.7, L: [0, 1, 0.2], luz: 1.3, brasa: 0 });

    for (const [quem, p] of Object.entries(this.gente)) {
      const nair = quem === "nair";
      const fala = this.fala === quem;
      p.u = dt ? Math.min(1, p.u + dt / 0.8) : 1;
      const voz = fala && falando ? 0.35 + 0.65 * Math.abs(Math.sin(passou * 8.2) * Math.sin(passou * 3.1 + 1)) : 0;
      let pose = sentado(t, { gesto: p.gesto, voz, lado: nair ? 1 : -1, alto: nair ? 0 : 1, f: nair ? 0 : 2 });
      if (p.u < 1 && p.antes) { const e = p.u * p.u * (3 - 2 * p.u); pose = misturar(p.antes, pose, e); }
      pose.olhar = [pose.olhar[0], pose.olhar[1] - 0.07 * voz];
      p.pose = { ...pose };
      const giro = (nair ? 1 : -1) * 1.02;
      const mostra = p.gesto === "mostra" ? Math.min(1, p.u * 1.4) : 1 - Math.min(1, p.u * 1.4);
      const cheio = p.gesto === "mostra" || (p.u < 1 && p.antes) ? mostra : 0;
      Object.assign(pose, {
        raiz: [nair ? -0.86 : 0.86, 0, -0.05], giro, cabo: !nair, coque: nair ? [0, 0.1, -0.14] : null,
        objeto: { lado: "D", dir: [0.25 * (1 - cheio), 0.08 + cheio, 0.5 * (1 - cheio) + 0.12], cabo: nair ? 0.15 : 0.13, ponta: 0.09 } });
      const alvoLuz = this.fala === "rubrica" ? 1 : fala ? 1.15 : 0.5;
      p.luz += (alvoLuz - p.luz) * (dt ? 1 - Math.exp(-dt * 3) : 1);
      const lado = nair ? 1 : -1;
      const luz = p.luz * (1 + 0.18 * voz);
      g.corpo(interprete(quem, 6000), esqueleto(pose, p.J), {
        V, frente: frenteDe(giro), cores: CORES[quem], tam, luz, L: [0.62 * lado, 0.66, 0.42], L2: [-0.55 * lado, 0.35, -0.75], C2: [0.12, 0.42, 0.7], amb: 0.24, brasa: fala ? 0.6 : 0.2, opaco: 0.72, silhueta: 0.62 });
    }
    g.poeira({ V, caixa: [1.7, 1.1, 1], cor: [1, 0.78, 0.5], foco: [0, 0.9, 0], tam: g.H * 0.02, luz: 0.9, n: 380 });
  }
}

// ---------- a bancada ----------
const POR_JOULE = 60; // centelhas por joule: a conta das centelhas é a conta do modelo
const JOULES = 22;
const ruido = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

/** Cada centelha entra quando a energia chega na vez dela. No metal elas se espalham; na madeira, ficam perto. */
function centelhas(metal) {
  const d = new Float32Array(POR_JOULE * JOULES * 12);
  for (let i = 0; i < POR_JOULE * JOULES; i++) {
    const r = (k) => ruido(i * 7.31 + k * 31.7);
    const lado = r(1) < 0.5 ? -1 : 1;
    const vai = metal ? r(5) ** 1.25 * (lado < 0 ? 3.7 : 3.7) : 0.25 + r(5) * 0.42;
    d.set([
      -1.25 + 0.75 * r(2), 0.16, (r(3) - 0.5) * 1.3, i / POR_JOULE,
      -0.9 + lado * vai, (r(6) - 0.5) * 0.16, (r(7) - 0.5) * 0.22, r(8),
      0.75 + 0.7 * r(9), r(10) < 0.6 ? 0 : 1, 0.5, 0], i * 12);
  }
  return new Molde(d);
}
const COR_DA_CENTELHA = paleta("#ff8a2e", "#ffd58a");
const mist = (a, b, u) => a + (b - a) * u;

export class MaosDeLuz {
  /** postos: { metal, madeira }, cada um com .svg (o desenho por baixo dos grãos). */
  constructor(lugar, postos) {
    Object.assign(this, { lugar, postos });
    this.estado = Object.fromEntries(Object.keys(postos).map((k) => [k, { toque: 0, luz: 0.35, joules: 0, frio: 0, encosta: false, lente: false, alvoJ: null, fluxo: centelhas(k === "metal"), J: juntas(), C: poseDaColher(juntas()), cor: new Float32Array(CORES.mao), V: new Float32Array(16) }]));
  }
  entrar() {
    this.palco = subirAoPalco(this.lugar, (g) => this.quadro(g));
    this.lugar.classList.toggle("com-materia", !!this.palco);
  }
  sair() { this.palco?.parar(); this.palco = null; }

  mostrar(k, m) { Object.assign(this.estado[k], m); this.palco?.pedir(); }

  quadro(g) {
    const { dt, t } = g;
    const tela = this.palco?.el ?? this.lugar;
    const a = tela.getBoundingClientRect();
    const escalaCss = a.width / (tela.clientWidth || 1) || 1;
    for (const [k, e] of Object.entries(this.estado)) {
      const seguir = (v, alvo, q) => (dt ? v + (alvo - v) * (1 - Math.exp(-dt * q)) : alvo);
      e.toque = seguir(e.toque, e.encosta ? 1 : 0, 9);
      e.luz = seguir(e.luz, e.encosta ? 1.3 : 0.7, 5);
      e.frio = seguir(e.frio, e.lente ? e.alvoFrio ?? 0 : 0, 6);
      e.brilho = seguir(e.brilho ?? 0, e.lente && e.joules > 0 ? 1 : 0, 5);
      // a colher fica no ponto (245, 140) do desenho do posto, com 50 unidades por medida do modelo
      const m = this.postos[k].svg.getScreenCTM();
      if (!m) continue;
      const V = plano(g.W, g.H, (m.a * 245 + m.e - a.left) / escalaCss, (m.d * 140 + m.f - a.top) / escalaCss, (m.a * 50) / escalaCss, 0.3, e.V);
      const px = (m.a * 50) / escalaCss;
      const tam = Math.max(2.1, px * 0.066);
      g.corpo(interprete(k, 3000), e.C, { V, frente: [0, 1, 0], cores: CORES[k], tam, L: [0.2, 0.9, 0.35], C2: [0.08, 0.3, 0.5], luz: 1.1, amb: 0.3, brasa: 0, opaco: 0.6, silhueta: 0.5 });
      if (e.brilho > 0.01) g.fluxo(e.fluxo, { V, relogio: e.joules, dur: k === "metal" ? 1.4 : 0.4, cores: COR_DA_CENTELHA, tam: tam * 1.2, luz: 1.5 * e.brilho, vento: [0.1, 0.25, 0.1], tremor: movimentoReduzido() ? 0 : 0.012 });
      // as pontas dos dedos vão do morno ao azul conforme a pele esfria no modelo
      const [q, f] = [CORES.mao, [0.2, 0.62, 1]];
      for (let i = 0; i < 3; i++) { e.cor[6 + i] = mist(q[6 + i], f[i], Math.min(1, e.frio * 1.25)); e.cor[i] = mist(q[i], f[i], e.frio * 0.3); }
      g.corpo(interprete("mao", 5600), poseDaMao(e.toque, t, e.J), { V, cores: e.cor, tam, luz: e.luz, L: [-0.1, 0.8, 0.6], L2: [0.7, 0.2, -0.6], C2: [0.1, 0.36, 0.6], amb: 0.26, brasa: 0.3, opaco: 0.8, silhueta: e.brilho > 0.01 ? 0.25 : 0.55 });
    }
    g.poeira({ V: (this.P ??= new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])), caixa: [1, 1, 1], cor: [0.5, 0.8, 1], foco: [0, 0, 0], tam: 1.3, luz: 0.5, n: 160 });
  }
}
