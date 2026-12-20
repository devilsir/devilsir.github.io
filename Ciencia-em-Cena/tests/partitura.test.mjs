import test from "node:test";
import assert from "node:assert/strict";
import { SERIES, COMPOSICAO_INICIAL } from "../js/dados/partitura.js";
import { passagens, taxaMedia, notasNoTrecho, moverPonto, valorEm, compararTrechos, validar, sortearDitado, conferirDitado } from "../js/motores/partitura.js";
import { sorteador } from "../js/motores/danca.js";
import { Relogio, Sequenciador } from "../js/nucleo/relogio.js";

const A = SERIES.A.pontos;
const B = SERIES.B.pontos;
const perto = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

test("cada série gera dez notas, na ordem, sem nota em t = 0 e com nota final em 20 s", () => {
  for (const p of [A, B]) {
    const e = passagens(p, 1);
    assert.equal(e.length, 10);
    assert.ok(e[0].t > 0);
    assert.equal(e.at(-1).t, 20);
    for (let i = 1; i < e.length; i++) assert.ok(e[i].t > e[i - 1].t);
    assert.deepEqual(e.map((x) => x.nivel), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  }
});

test("instantes interpolados conferem com a conta à mão", () => {
  const a = passagens(A, 1).map((e) => e.t);
  const b = passagens(B, 1).map((e) => e.t);
  [1.25, 2.5, 3.75, 5, 20 / 3, 25 / 3, 10, 12.5, 15, 20].forEach((t, i) => perto(a[i], t));
  [5, 7.5, 10, 35 / 3, 40 / 3, 15, 16.25, 17.5, 18.75, 20].forEach((t, i) => perto(b[i], t));
});

test("só as notas fora dos instantes amostrados são interpoladas", () => {
  assert.deepEqual(passagens(A).filter((e) => !e.interpolado).map((e) => e.t), [5, 10, 15, 20]);
  assert.deepEqual(passagens(B).filter((e) => !e.interpolado).map((e) => e.t), [5, 10, 15, 20]);
});

test("totais iguais e taxas médias do enunciado", () => {
  assert.equal(A.at(-1).n, B.at(-1).n);
  perto(taxaMedia(A, 0, 5), 0.8);
  perto(taxaMedia(B, 0, 5), 0.2);
  perto(taxaMedia(A, 15, 20), 0.2);
  perto(taxaMedia(B, 15, 20), 0.8);
  perto(taxaMedia(A, 0, 20), taxaMedia(B, 0, 20));
});

test("trechos vizinhos não contam a mesma nota duas vezes", () => {
  const e = passagens(A);
  const soma = [[0, 5], [5, 10], [10, 15], [15, 20]].map(([a, b]) => notasNoTrecho(e, a, b).length);
  assert.deepEqual(soma, [4, 3, 2, 1]);
});

test("Δn diferente muda a quantidade de notas, não a curva", () => {
  assert.equal(passagens(A, 2).length, 5);
  assert.equal(passagens(A, 0.5).length, 20);
  perto(valorEm(A, 7.5), 5.5);
});

test("patamar toca uma vez ao chegar ao nível, e não durante a espera", () => {
  const p = [{ t: 0, n: 0 }, { t: 5, n: 4 }, { t: 15, n: 4 }, { t: 20, n: 10 }];
  const e = passagens(p);
  assert.equal(e.length, 10);
  assert.equal(notasNoTrecho(e, 5, 15).length, 0);
  assert.equal(e[3].t, 5);
});

test("editor: extremos fixos e curva nunca decrescente", () => {
  let p = COMPOSICAO_INICIAL;
  assert.deepEqual(moverPonto(p, 0, 5), p);
  assert.deepEqual(moverPonto(p, 3, 2), p);
  p = moverPonto(p, 1, 99);
  assert.equal(p[1].n, p[2].n);
  p = moverPonto(p, 2, -99);
  assert.equal(p[2].n, p[1].n);
  for (let i = 0; i < 500; i++) {
    p = moverPonto(p, 1 + (i % 2), ((i * 7919) % 160) / 10 - 3);
    assert.ok(validar(p));
    assert.deepEqual([p[0].n, p[3].n], [0, 10]);
    assert.equal(passagens(p).length, 10);
  }
  assert.ok(!validar([{ t: 0, n: 3 }, { t: 1, n: 2 }]));
});

test("comparação entre original e nova composição", () => {
  const nova = moverPonto(COMPOSICAO_INICIAL, 1, 1);
  const c = compararTrechos(COMPOSICAO_INICIAL, nova, [0, 5, 15, 20]);
  assert.deepEqual(c.map((x) => [x.antes, x.depois]), [[4, 1], [5, 8], [1, 1]]);
});

// --- relógio e sequenciador, com tempo controlado ---
function montar(eventos, fim = 20) {
  let agora = 0;
  const relogio = new Relogio({ fim, agora: () => agora });
  const vistos = [];
  let fila = [];
  const soaram = [];
  const seq = new Sequenciador({
    relogio,
    eventos,
    aoPassar: (e) => vistos.push(e.k),
    agendar: (e, atraso) => fila.push({ k: e.k, em: agora + atraso }),
    cancelar: () => { fila = fila.filter((f) => f.em <= agora); },
  });
  const avancar = (dt, q = 1 / 60) => {
    const alvo = agora + dt;
    while (agora < alvo - 1e-9) {
      agora = Math.min(alvo, agora + q);
      for (const f of fila.filter((x) => x.em <= agora)) soaram.push(f);
      fila = fila.filter((x) => x.em > agora);
      seq.passo();
    }
  };
  return { relogio, seq, vistos, soaram, avancar };
}

test("tocar inteiro: cada nota passa e soa uma vez, no instante do dado", () => {
  const m = montar(passagens(A));
  m.seq.tocar();
  m.avancar(21);
  assert.deepEqual(m.vistos, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(m.soaram.map((x) => x.k), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  passagens(A).forEach((e, i) => perto(m.soaram[i].em, e.t, 0.02));
  assert.equal(m.relogio.tocando, false);
});

test("pausar e retomar não perde nem duplica notas, mesmo perto do evento", () => {
  const m = montar(passagens(A));
  m.seq.tocar();
  for (let i = 0; i < 60; i++) {
    m.avancar(0.37);
    m.seq.pausar();
    const p = m.relogio.posicao;
    m.avancar(0.5);
    assert.equal(m.relogio.posicao, p);
    m.seq.tocar();
    if (m.vistos.length === 10) break;
  }
  assert.deepEqual(m.vistos.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(m.soaram.slice(0, 10).map((x) => x.k), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test("velocidade muda a reprodução, não os tempos nem as taxas dos dados", () => {
  const antes = JSON.stringify(passagens(A));
  const m = montar(passagens(A));
  m.seq.velocidade(2);
  m.seq.tocar();
  m.avancar(10.1);
  assert.equal(m.vistos.length, 10);
  perto(m.soaram[0].em, 1.25 / 2, 0.02);
  assert.equal(JSON.stringify(passagens(A)), antes);
  perto(taxaMedia(A, 0, 5), 0.8);
});

test("trecho com repetição toca só o que pertence a ele", () => {
  const m = montar(passagens(A));
  m.seq.trecho(0, 5);
  m.relogio.laco = true;
  m.seq.tocar();
  m.avancar(5 + 0.9 + 5 + 0.3);
  assert.deepEqual(m.vistos, [1, 2, 3, 4, 1, 2, 3, 4]);
  assert.equal(m.soaram.length, 8);
});

test("duas séries compartilham um relógio", () => {
  const ev = [...passagens(A).map((e) => ({ ...e, k: "A" + e.k })), ...passagens(B).map((e) => ({ ...e, k: "B" + e.k }))];
  const m = montar(ev);
  m.seq.tocar();
  m.avancar(21);
  assert.equal(m.vistos.length, 20);
  assert.equal(new Set(m.vistos).size, 20);
});

// A placa de som e a tela têm relógios próprios. Aqui o som anda adiantado ou atrasado de propósito.
for (const [nome, desvio] of [["adiantado", 0.05], ["atrasado", -0.05], ["igual", 0]]) {
  test(`som ${nome} em relação à tela: pausar e retomar em qualquer instante não repete nem perde nota`, () => {
    for (let pausa = 0.02; pausa < 6; pausa += 0.037) {
      let agora = 0;
      let salto = 0; // o desvio aparece entre o agendamento e a pausa
      const som = () => agora + salto;
      const relogio = new Relogio({ fim: 6, agora: () => agora });
      const vozes = [];
      const seq = new Sequenciador({
        relogio,
        eventos: [1, 2, 3, 4, 5].map((t) => ({ t, k: t })),
        agendar: (e, atraso) => { const v = { k: e.k, em: som() + atraso }; vozes.push(v); return v; },
        cancelar: () => vozes.filter((v) => v.em > som() && !v.calada).map((v) => { v.calada = true; return v; }),
      });
      const andar = (ate) => { while (agora < ate) { agora += 1 / 60; seq.passo(); } };
      seq.tocar();
      andar(pausa);
      salto = desvio;
      seq.pausar();
      agora += 2;
      seq.tocar();
      andar(agora + 7);
      assert.deepEqual(vozes.filter((v) => !v.calada).map((v) => v.k), [1, 2, 3, 4, 5], `pausa em ${pausa.toFixed(3)} s`);
    }
  });
}

test("ditado: finais fixos, curva válida, nunca igual ao exemplo nem ao anterior", () => {
  const rnd = sorteador(7);
  let antes = COMPOSICAO_INICIAL;
  for (let i = 0; i < 500; i++) {
    const d = sortearDitado(rnd, COMPOSICAO_INICIAL, [antes]);
    assert.ok(validar(d));
    assert.deepEqual([d[0].n, d[3].n], [0, 10]);
    assert.notDeepEqual(d, COMPOSICAO_INICIAL);
    assert.notDeepEqual(d, antes);
    assert.equal(passagens(d).length, 10);
    antes = d;
  }
});

test("conferir o ditado diz, por trecho, se faltam ou sobram notas", () => {
  const d = [{ t: 0, n: 0 }, { t: 5, n: 2 }, { t: 15, n: 3 }, { t: 20, n: 10 }];
  const r = conferirDitado(d, COMPOSICAO_INICIAL); // 4, 5 e 1 notas
  assert.equal(r.certo, false);
  assert.deepEqual(r.trechos.map((t) => t.dica), ["menos", "menos", "mais"]);
  assert.equal(conferirDitado(d, d.map((p) => ({ ...p }))).certo, true);
});
