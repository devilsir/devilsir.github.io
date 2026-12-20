import test from "node:test";
import assert from "node:assert/strict";
import { INICIAL, COREOGRAFIAS, IMPROVISO } from "../js/dados/danca.js";
import { prever, ensaiar, ajustar, levar, compararCenas, improvisar, contar } from "../js/motores/danca.js";

test("8:4 continua 8:4 com duas passagens em cada sentido", () => {
  const r = ensaiar(INICIAL, COREOGRAFIAS.vaivem.ciclos);
  for (const q of r.quadros) assert.deepEqual(q.contagem, { A: 8, B: 4 });
  for (const t of r.trocas) assert.deepEqual([t.ab.length, t.ba.length], [2, 2]);
});

test("pessoas diferentes trocam a cada ciclo e os grupos mudam de integrantes", () => {
  const r = ensaiar(INICIAL, COREOGRAFIAS.vaivem.ciclos);
  for (let i = 1; i < r.trocas.length; i++) {
    const antes = new Set([...r.trocas[i - 1].ab, ...r.trocas[i - 1].ba]);
    for (const id of [...r.trocas[i].ab, ...r.trocas[i].ba]) assert.ok(!antes.has(id), `bailarino ${id} repetiu`);
  }
  const grupo = (q) => q.elenco.filter((b) => b.estado === "A").map((b) => b.id).join();
  assert.notEqual(grupo(r.quadros[0]), grupo(r.quadros.at(-1)));
});

test("parada: zero passagens nos dois sentidos", () => {
  const r = ensaiar(INICIAL, COREOGRAFIAS.parada.ciclos);
  assert.equal(r.trocas.flatMap((t) => [...t.ab, ...t.ba]).length, 0);
  assert.deepEqual(r.quadros.at(-1).contagem, { A: 8, B: 4 });
});

test("troca desigual muda a composição", () => {
  assert.deepEqual(prever(INICIAL, COREOGRAFIAS.desigual.ciclos).at(-1), { A: 4, B: 8 });
});

test("conservação e previsão = resultado em todos os ciclos 1 e 2 possíveis", () => {
  for (let a1 = 0; a1 <= 8; a1++) for (let b1 = 0; b1 <= 4; b1++) {
    const f = prever(INICIAL, [{ ab: a1, ba: b1 }])[1];
    for (let a2 = 0; a2 <= f.A; a2++) for (let b2 = 0; b2 <= f.B; b2++) {
      const c = [{ ab: a1, ba: b1 }, { ab: a2, ba: b2 }];
      const r = ensaiar(INICIAL, c);
      assert.deepEqual(r.quadros.map((q) => q.contagem), prever(INICIAL, c));
      for (const q of r.quadros) {
        assert.equal(q.elenco.length, 12);
        assert.equal(new Set(q.elenco.map((b) => b.id)).size, 12);
      }
    }
  }
});

test("valores impossíveis são bloqueados e o editor os reduz", () => {
  assert.throws(() => prever(INICIAL, [{ ab: 9, ba: 0 }]));
  assert.throws(() => prever(INICIAL, [{ ab: 0, ba: 5 }]));
  const r = ajustar(INICIAL, [{ ab: 8, ba: 0 }, { ab: 3, ba: 2 }, { ab: -1, ba: 99 }]);
  assert.deepEqual(r.ciclos, [{ ab: 8, ba: 0 }, { ab: 0, ba: 2 }, { ab: 0, ba: 10 }]);
  assert.deepEqual(r.ajustados, [1, 2]);
});

test("desafio: mesmas fotos, histórias diferentes", () => {
  const v = COREOGRAFIAS.vaivem.ciclos;
  const p = COREOGRAFIAS.parada.ciclos;
  const d = COREOGRAFIAS.desigual.ciclos;
  assert.deepEqual(compararCenas(INICIAL, v, p), { mesmoInicio: true, mesmoFim: true, meioDiferente: true });
  assert.equal(compararCenas(INICIAL, v, v).meioDiferente, false);
  assert.equal(compararCenas(INICIAL, v, d).mesmoFim, false);
});

test("improviso: semente repetível, total conservado, taxas médias próximas após estabilizar", () => {
  const a = improvisar(INICIAL, IMPROVISO);
  assert.deepEqual(a, improvisar(INICIAL, IMPROVISO));
  assert.notDeepEqual(a.linhas, improvisar(INICIAL, { ...IMPROVISO, semente: 7 }).linhas);
  for (const l of a.linhas) assert.equal(l.A + l.B, 12);
  for (const semente of [1, 2, 3, 2024]) {
    const m = improvisar(INICIAL, { ...IMPROVISO, semente, ciclos: 4000 }).medias;
    assert.ok(Math.abs(m.ab - m.ba) < 0.05);
    assert.ok(Math.abs(m.A - 8) < 0.25);
  }
  assert.ok(new Set(a.linhas.map((l) => l.A)).size > 1, "as contagens devem flutuar");
});

test("contar lê o elenco, não a previsão", () => {
  assert.deepEqual(contar([{ estado: "A" }, { estado: "B" }, { estado: "B" }]), { A: 1, B: 2 });
});

test("improviso: todo começo chega perto da mesma proporção, com passagens iguais nos dois sentidos", () => {
  for (const inicial of [{ A: 1200, B: 0 }, { A: 0, B: 1200 }, { A: 800, B: 400 }]) {
    const r = improvisar(inicial, IMPROVISO);
    const total = inicial.A + inicial.B;
    assert.ok(Math.abs(r.medias.A / total - 2 / 3) < 0.02, `A = ${r.medias.A}`);
    assert.ok(Math.abs(r.medias.ab - r.medias.ba) / r.medias.ab < 0.02);
    assert.ok(r.linhas.every((l) => l.A + l.B === total));
  }
});

test("improviso: com mais gente, a oscilação relativa diminui", () => {
  const faixa = (k) => {
    const A = improvisar({ A: 8 * k, B: 4 * k }, IMPROVISO).linhas.slice(IMPROVISO.descarte).map((l) => l.A / (12 * k));
    return Math.max(...A) - Math.min(...A);
  };
  assert.ok(faixa(1) > faixa(10) && faixa(10) > faixa(100));
});

test("levar alguém pela mão cria a passagem dessa pessoa; trazer de volta desfaz", () => {
  const base = COREOGRAFIAS.vaivem.ciclos;
  const c = levar(INICIAL, base, 1, 7, "B");
  const r = ensaiar(INICIAL, c);
  assert.ok(r.trocas[1].ab.includes(7));
  assert.deepEqual(c.map((z) => [z.ab, z.ba]), [[2, 2], [3, 2], [2, 2], [2, 2]]);
  for (const q of r.quadros) assert.equal(q.contagem.A + q.contagem.B, 12);
  const volta = levar(INICIAL, c, 1, 7, "A");
  assert.deepEqual(volta.map((z) => [z.ab, z.ba]), base.map((z) => [z.ab, z.ba]));
  assert.deepEqual(base, COREOGRAFIAS.vaivem.ciclos, "a cena de partida não muda");
});

test("escolha que deixou de ser possível é trocada por alguém do grupo, sem perder a contagem", () => {
  const c = [{ ab: 1, ba: 0, quemAB: [12] }, { ab: 0, ba: 0 }, { ab: 0, ba: 0 }, { ab: 0, ba: 0 }]; // o nº 12 começa em B
  const r = ensaiar(INICIAL, c);
  assert.equal(r.trocas[0].ab.length, 1);
  assert.ok(!r.trocas[0].ab.includes(12));
  assert.deepEqual(ajustar(INICIAL, c).ciclos[0], c[0], "o ajuste guarda quem foi escolhido");
});
