// Foyer: a cortina se abre sobre um palco só. Os mesmos grãos de luz formam o maestro, a dupla
// de bailarinos e a mão que toca a colher. Cada número é a porta de uma sala.

import { h } from "../nucleo/dom.js";
import { situacao, todasConcluidas, pref, definirPref, partesFeitas } from "../nucleo/progresso.js";
import { aparelhoReduz, movimentoReduzido } from "../nucleo/acesso.js";
import { luzViva, luzCorre } from "../nucleo/luz-viva.js";
import { subirAoPalco, camera, temMateria, Molde, JUNTAS } from "../nucleo/materia.js";
import * as audio from "../nucleo/audio.js";
import { regencia, repousoA, repousoB, travessia, esqueleto, frenteDe, poseDaMao, poseDaColher } from "./corpos.js";
import { interprete, CORES, poseDaPauta } from "./elenco.js";
import { CORDAS, VEUS, CALOR, VELUDO } from "./quadros.js";

const PARTES = { partitura: 4, danca: 4, teatro: 3 };
const situacaoEmTexto = (sala) => {
  const n = partesFeitas(sala);
  return { nova: "", concluida: "Concluída", andamento: n ? `${n} de ${PARTES[sala]} partes` : "Você já começou" }[situacao(sala)];
};

const PORTAS = [
  { rota: "partitura", numero: "I", nome: "Partitura da Reação", quadro: CORDAS, cta: "Entrar e ouvir",
    pergunta: "Se duas reações produzem a mesma quantidade no final, elas foram igualmente rápidas?" },
  { rota: "danca", numero: "II", nome: "Dança do Equilíbrio", quadro: VEUS, cta: "Entrar e coreografar",
    pergunta: "Como as quantidades podem ficar constantes se as transformações continuam?" },
  { rota: "teatro", numero: "III", nome: "As Testemunhas do Frio", quadro: CALOR, cta: "Entrar e dirigir",
    pergunta: "A colher de metal parece mais fria. Isso prova que ela está a uma temperatura mais baixa?" },
];
const TEMPO_DO_ATO = 11; // s
const GRAOS = 6500; // por corpo; são dois corpos em cena, sempre os mesmos grãos

const juntas = () => new Float32Array(JUNTAS * 3);
const suave = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

/** Os três números. Cada um devolve os dois corpos da vez: { molde, juntas, frente, cores, de, m, ... }. */
function numeros() {
  const J = Array.from({ length: 3 }, () => [juntas(), juntas()]);
  const K = 0.34; // escala da mão
  const FILETE = [[-0.9, 0.3, 0.2], [0.6, 0.18, 0.05]];
  const calor = new Molde(Float32Array.from({ length: 700 * 12 }, (_, i) => {
    const g = Math.floor(i / 12);
    const r = (k) => { const x = Math.sin(g * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const lado = r(1) < 0.55 ? -1 : 1;
    return [
      (-0.95 + 0.5 * r(2)) * K, 1 + 0.1 * K, (r(3) - 0.5) * 1.5 * K, r(4) * 3.4,
      (-0.7 + lado * (r(5) ** 1.4) * (lado < 0 ? 3.6 : 3.3)) * K, 1 + (r(6) - 0.5) * 0.16 * K, (r(7) - 0.5) * 0.24 * K, r(8),
      0.8 + r(9), r(10) < 0.7 ? 0 : 1, r(11), 0][i % 12];
  }));
  const COR_CALOR = new Float32Array([1, 0.45, 0.1, 1, 0.8, 0.45, ...Array(12).fill(0)]);

  return [
    (t) => {
      const p = { ...regencia(t, { direita: (t * 0.72) % 1, esquerda: (t * 0.41) % 1, vaoD: 1.4, vaoE: 2.4 }), giro: 0.38 * Math.sin(t * 0.23) };
      return [
        { molde: interprete("maestro", GRAOS), juntas: esqueleto(p, J[0][0]), frente: frenteDe(p.giro), cores: CORES.maestro, C2: [0.5, 0.55, 0.75], opaco: 0.85, amb: 0.3 },
        { molde: interprete("pauta", GRAOS), juntas: poseDaPauta(t, J[0][1]), cores: CORES.pauta, C2: [0.5, 0.2, 0], amb: 1.1, opaco: 0, brasa: 0.5, semReflexo: true }];
    },
    (t) => {
      const volta = 8.5;
      const n = Math.floor(t / volta);
      const u = Math.min(1, Math.max(0, (t % volta) - 4.6) / 3.4);
      const dupla = [0, 1].map((k) => {
        const vai = (n + k) % 2 === 0; // quem está em A nesta volta
        const s = vai ? 1 : -1;
        const p = u > 0 && u < 1 ? travessia(u, s, t, k * 2) : { ...(vai === (u < 1) ? repousoA(t, k * 2) : repousoB(t, k * 2)), giro: 0, salto: 0, troca: u >= 1 ? 1 : 0 };
        const e = suave((u - 0.06) / 0.88);
        const x = s * (-0.78 + 1.56 * e);
        p.raiz = [x, p.salto, s * 0.5 * Math.sin(Math.PI * e) - 0.05];
        p.giro += -0.35 * Math.sign(x) * (1 - Math.sin(Math.PI * e));
        const [de, para] = vai ? ["a", "b"] : ["b", "a"];
        return { molde: interprete(para, GRAOS), de: interprete(de, GRAOS), cores: CORES[para], coresDe: CORES[de], m: p.troca, juntas: esqueleto(p, J[1][k]), frente: frenteDe(p.giro), C2: vai ? [0.55, 0.12, 0.5] : [0.2, 0.25, 0.8] };
      });
      return dupla;
    },
    (t) => {
      const v = t % 9.5;
      const toque = suave((v - 0.8) / 1.5) - suave((v - 7.4) / 1.5);
      const mao = poseDaMao(toque, t, J[2][0]);
      const colher = poseDaColher(J[2][1]);
      for (const a of [mao, colher]) for (let i = 0; i < JUNTAS; i++) { a[i * 3] = a[i * 3] * K + 0.05; a[i * 3 + 1] = a[i * 3 + 1] * K + 1; a[i * 3 + 2] *= K; }
      return [
        { molde: interprete("mao", GRAOS, K), juntas: mao, cores: CORES.mao, C2: [0.05, 0.3, 0.5] },
        { molde: interprete("metal", GRAOS, K), juntas: colher, frente: [0, 1, 0], cores: CORES.metal, C2: [0.08, 0.3, 0.5] },
        { calor, cores: COR_CALOR, relogio: v - 1.9, luz: suave((v - 1.6) / 0.8) * (1 - suave((v - 7.4) / 1.4)) }];
    },
  ];
}

/** O palco do foyer. Guarda qual número está em cena e leva os grãos de um para outro. */
function espetaculo(lugar, aoTrocar) {
  const cena = numeros();
  const V = new Float32Array(16);
  const V2 = new Float32Array(16);
  const s = { ato: 0, de: 0, m: 1, t0: 0, tDe: 0, solto: 0, alvoSolto: 0, px: 0, py: 0, mx: 0, my: 0, relogio: 0, preso: false };
  const desenhar = (g, L, de, m, luz, tam, V, reflexo) => {
    for (const k of [1, 0]) { // a pauta e a colher ficam atrás de quem atua
      const a = L[k];
      if (reflexo && a.semReflexo) continue;
      const extra = de ? { de: de[k].molde, juntasDe: de[k].juntas, frenteDe: de[k].frente ?? [0, 0, 1], coresDe: de[k].cores, m } : { de: a.de, coresDe: a.coresDe, m: a.m ?? 1 };
      g.corpo(a.molde, a.juntas, { V, tam, ...a, ...extra, luz, silhueta: reflexo || a.semReflexo ? 0 : 0.5, solto: Math.min(1, s.solto + (reflexo ? 0.05 : 0)), L: [0.3, 0.8, 0.52], L2: [-0.75, 0.3, -0.58] });
    }
    if (L[2] && !reflexo) g.fluxo(L[2].calor, { V, relogio: L[2].relogio, dur: 1.3, cores: L[2].cores, tam: tam * 1.1, luz: L[2].luz * (de ? m * m : 1) * (1 - s.solto), vento: [0.05, 0.12, 0.05], tremor: 0.003 });
  };
  const palco = subirAoPalco(lugar, (g) => {
    const { dt } = g;
    s.relogio += dt;
    if (!movimentoReduzido() && !s.preso && s.alvoSolto === 0 && s.relogio - s.t0 > TEMPO_DO_ATO) ir((s.ato + 1) % 3);
    s.m = dt ? Math.min(1, s.m + dt / 2.1) : 1;
    s.solto = dt ? s.solto + (s.alvoSolto - s.solto) * (1 - Math.exp(-dt * 1.25)) : s.alvoSolto;
    if (s.solto < 0.004) s.solto = 0;
    s.px += (s.mx - s.px) * Math.min(1, dt * 2.4);
    s.py += (s.my - s.py) * Math.min(1, dt * 2.4);
    const pr = g.W / g.H;
    const longe = 7.5 * Math.max(1, 0.86 / pr);
    camera([0.5 * Math.sin(g.t * 0.13) + s.px * 1.1, 1.3 - s.py * 0.35, longe], [0, 0.88, 0], 0.5, pr, [0, 0], V);
    V2.set(V);
    for (let i = 4; i < 8; i++) V2[i] = -V[i];
    const t = movimentoReduzido() ? [1.1, 2, 4.2][s.ato] : s.relogio - s.t0;
    const agora = cena[s.ato](t);
    let de = null;
    if (s.m < 1) de = cena[s.de](s.tDe + (s.relogio - s.t0)).map((x) => (x.de && x.m < 0.5 ? { ...x, molde: x.de, cores: x.coresDe } : x));
    const tam = g.H * 0.05;
    desenhar(g, agora, de, s.m, 0.13, tam * 1.5, V2, true);
    desenhar(g, agora, de, s.m, 1, tam, V, false);
    g.poeira({ V, caixa: [3.4, 2.2, 1.6], cor: [[1, 0.62, 0.25], [1, 0.5, 0.75], [0.6, 0.85, 1]][s.ato], foco: [0, -0.1, 0], tam: g.H * 0.02 });
  });
  if (!palco) return null;
  function ir(n) {
    if (n === s.ato) return;
    s.de = s.ato;
    s.tDe = s.relogio - s.t0;
    s.ato = n;
    s.t0 = s.relogio;
    s.m = 0;
    aoTrocar(n);
    palco.pedir();
  }
  return Object.assign(palco, {
    ir, estado: s,
    prender(v) { s.preso = v; if (!v) s.t0 = Math.max(s.t0, s.relogio - TEMPO_DO_ATO + 4); },
    dissolver(v, ja = false) { s.alvoSolto = v; if (ja) s.solto = v; palco.pedir(); },
    andamento: () => (s.preso || movimentoReduzido() ? 1 : Math.min(1, (s.relogio - s.t0) / TEMPO_DO_ATO)),
    olhar(x, y) { s.mx = x; s.my = y; },
  });
}

// ---------- a cortina ----------
const CHAVE_PANO = "ciencia-em-cena:pano";
const jaAbriu = () => { try { return sessionStorage.getItem(CHAVE_PANO) === "1"; } catch { return true; } };

/** O veludo. abrir() leva uns quatro segundos; qualquer gesto apressa. */
function cortinaViva(fechada) {
  const v = luzViva(VELUDO, { classe: "cortina-viva", escala: 0.8 });
  if (!fechada) return Object.assign(v, { abrir(fim) { fim(); } });
  v.p = 0;
  v.el.classList.add("pano-de-boca");
  v.abrir = (aoFim) => {
    const fim = () => { v.p = 1; v.antes = null; v.el.classList.remove("pano-de-boca"); v.acertar(); aoFim(); gestos.forEach((g) => window.removeEventListener(g, apressar)); };
    const gestos = ["pointerdown", "keydown", "wheel"];
    let pressa = 1;
    const apressar = () => { pressa = 4; };
    if (!luzCorre()) { fim(); return; }
    let inicio = null;
    let u = 0;
    setTimeout(() => gestos.forEach((g) => window.addEventListener(g, apressar, { passive: true })), 250);
    v.antes = (agora) => {
      const dt = Math.min(0.1, (agora - (inicio ?? agora)) / 1000);
      inicio = agora;
      u += (dt * pressa) / 4.4;
      const e = Math.max(0, (u - 0.2) / 0.8);
      v.p = e < 1 ? 1 - (1 - e * e * (3 - 2 * e)) ** 1.35 : 1;
      if (u >= 1) fim();
    };
    setTimeout(() => { if (v.antes) fim(); }, 8000); // aba em segundo plano não fica de cortina fechada
  };
  return v;
}

export function montar(raiz, ctx) {
  const guiado = pref().guiado;
  const fechada = !jaAbriu();
  const parada = PORTAS.find((p) => p.rota === pref().ultima && situacao(p.rota) === "andamento");
  const pano = cortinaViva(fechada);
  const fundos = PORTAS.map((p) => luzViva(p.quadro, { escala: 0.4 }));
  const lugar = h("div", { class: "saguao-palco" });
  let palco = null;

  const portas = PORTAS.map((p) => {
    const sit = situacao(p.rota);
    return h("a", { class: `porta porta-${p.rota}`, href: `#/${p.rota}` },
      h("span", { class: "porta-fio", "aria-hidden": "true" }, h("i", {})),
      h("h2", {}, h("span", { class: "porta-n" }, p.numero), " ", p.nome),
      h("div", { class: "legenda" },
        h("p", { class: "legenda-pergunta" }, p.pergunta),
        h("p", { class: "legenda-tempo" }, h("span", { class: "entrar" }, p.cta), sit !== "nova" && h("span", { class: `selo ${sit}` }, situacaoEmTexto(p.rota)))));
  });

  const saguao = h("div", { class: "saguao" });
  const mostrarAto = (n) => {
    saguao.dataset.ato = n;
    fundos.forEach((f, i) => { f.el.classList.toggle("aceso", i === n); if (i === n) f.dorme = false; else setTimeout(() => { f.dorme = !f.el.classList.contains("aceso"); }, 2200); });
    portas.forEach((el, i) => el.classList.toggle("em-cartaz", i === n));
    fundos[n].acertar();
  };
  const ir = (n) => (palco ? palco.ir(n) : mostrarAto(n));

  const entrar = (comMovimento) => {
    try { sessionStorage.setItem(CHAVE_PANO, "1"); } catch { /* sem guarda, a cortina volta na próxima visita */ }
    if (comMovimento) { definirPref({ movimento: "completo" }); audio.ativar(); audio.afinar(5.4); }
    else definirPref({ movimento: "reduzido" });
    ctx.ajustar("movimento");
    saguao.classList.replace("fechado", "abrindo");
    pano.acertar();
    palco?.acertar();
    palco?.dissolver(0, !comMovimento);
    cartaz.querySelector(".ingresso").remove();
    pano.abrir(() => { saguao.classList.remove("abrindo"); portasEl.inert = false; });
    const alvo = cartaz.querySelector("h1");
    alvo.setAttribute("tabindex", "-1");
    alvo.focus({ preventScroll: true });
  };

  const cartaz = h("section", { class: "cartaz" },
    h("h1", {}, "Ciência em Cena"),
    h("p", { class: "pergunta-mae" }, "O que você consegue perceber quando muda a forma de observar?"),
    fechada && h("div", { class: "ingresso" },
      h("button", { type: "button", class: "botao abrir-cortina", onClick: () => entrar(true) }, "Abrir a cortina"),
      h("p", { class: "dica" }, aparelhoReduz() ? "Com som e animações. Seu aparelho pede menos movimento, então a escolha é sua." : "Com som e animações."),
      h("button", { type: "button", class: "ligacao", onClick: () => entrar(false) }, "Prefiro a cena parada")),
    parada && h("a", { class: `botao continuar continuar-${parada.rota}`, href: `#/${parada.rota}` }, `Continuar: ${parada.nome}`));

  const portasEl = h("section", { class: "portas", "aria-label": "As três salas", inert: fechada }, portas);
  saguao.classList.toggle("fechado", fechada);
  saguao.append(
    h("div", { class: "saguao-fundos", "aria-hidden": "true" }, fundos.map((f) => f.el)),
    h("div", { class: "saguao-chao", "aria-hidden": "true" }),
    lugar, cartaz, portasEl, pano.el);

  raiz.append(saguao,
    h("section", { class: "visita" },
      h("p", { class: "visita-texto" }, "Três salas, abertas em qualquer ordem. Numa você ouve, noutra coreografa, na última dirige uma peça. Cada uma leva de 6 a 8 minutos."),
      h("div", { class: "modo", role: "group", "aria-label": "Jeito de visitar" },
        [[false, "Visita completa", "com números e contas à vista"], [true, "Visita guiada", "com palavras explicadas e menos números"]].map(([v, nome, dica]) =>
          h("button", {
            type: "button", "aria-pressed": String(guiado === v),
            onClick: async () => {
              const y = window.scrollY;
              definirPref({ guiado: v });
              await ctx.renderizar({ foco: false });
              if (!document.querySelector(".modo")) return; // a pessoa já saiu do foyer
              window.scrollTo(0, y);
              document.querySelectorAll(".modo button")[v ? 1 : 0]?.focus({ preventScroll: true });
            },
          }, h("strong", {}, nome), h("span", {}, dica)))),
      h("div", { class: "saida" },
        h("p", {}, todasConcluidas()
          ? "Você passou pelas três salas. O elenco espera no epílogo."
          : "Quando terminar, o epílogo compara o que você percebeu, mediu e deixou sem resposta."),
        !fechada && movimentoReduzido() && h("button", { type: "button", class: "botao-2", onClick: () => { definirPref({ movimento: "completo" }); ctx.renderizar(); } }, "Ligar as animações"),
        h("a", { class: todasConcluidas() ? "botao" : "botao-2", href: "#/epilogo" }, "Ir ao epílogo"),
        h("a", { class: "ligacao", href: "#/caderno" }, "Ver meu caderno"))));

  palco = temMateria() ? espetaculo(lugar, mostrarAto) : null;
  mostrarAto(0);
  if (fechada) palco?.dissolver(1, true);
  ctx.aoAjustar((o) => { if (o === "movimento") { pano.acertar(); palco?.acertar(); } });

  // o andamento de cada número, no fio de luz acima do nome
  let id = 0;
  const andar = () => {
    portas.forEach((el, i) => el.style.setProperty("--anda", i === palco.estado.ato ? palco.andamento().toFixed(3) : 0));
    id = setTimeout(andar, 120);
  };
  if (palco) andar();

  portas.forEach((el, i) => {
    el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { ir(i); palco?.prender(true); } });
    el.addEventListener("pointerleave", () => palco?.prender(false));
    el.addEventListener("focus", () => { ir(i); palco?.prender(true); });
    el.addEventListener("blur", () => palco?.prender(false));
  });
  lugar.addEventListener("click", () => ir((Number(saguao.dataset.ato) + 1) % 3));
  saguao.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") palco?.olhar(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5); });

  return () => { clearTimeout(id); palco?.parar(); [pano, ...fundos].forEach((v) => v.parar()); };
}
