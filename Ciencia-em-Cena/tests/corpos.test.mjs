// Os intérpretes: moldes com a conta certa de grãos, poses sem furos e a troca de figurino
// que não cria nem perde ninguém.
import { test } from "node:test";
import assert from "node:assert/strict";

// o motor de grãos olha a página ao ser carregado; aqui basta uma página de mentira
const nada = () => {};
globalThis.window = { matchMedia: () => ({ matches: false, addEventListener: nada }), addEventListener: nada };
globalThis.document = { addEventListener: nada, createElement: () => ({ setAttribute: nada, append: nada, addEventListener: nada, getContext: () => null }) };
globalThis.localStorage = { getItem: () => null, setItem: nada };
const C = await import("../js/cenas/corpos.js");
const { JUNTAS } = await import("../js/nucleo/materia.js");

const elenco = { a: C.ossosDeA(), b: C.ossosDeB(), maestro: C.ossosDoMaestro(), nair: C.ossosDeNair(), tome: C.ossosDeTome(), mao: C.ossosDaMao(), metal: C.ossosDaColher(false), madeira: C.ossosDaColher(true) };

test("todo molde tem exatamente os grãos pedidos, em juntas que existem", () => {
  for (const [nome, ossos] of Object.entries(elenco)) {
    const m = C.molde(ossos, 1700);
    assert.equal(m.n, 1700, nome);
    for (let i = 0; i < m.dados.length; i += 12) {
      assert.ok(m.dados[i] < JUNTAS && m.dados[i + 1] < JUNTAS, `${nome}: junta fora da lista`);
      for (let k = 0; k < 12; k++) assert.ok(Number.isFinite(m.dados[i + k]), `${nome}: grão ${i / 12} sem lugar`);
    }
  }
});

test("trocar de A para B rearranja os mesmos grãos: a conta é igual dos dois lados", () => {
  assert.equal(C.molde(elenco.a, 1700).n, C.molde(elenco.b, 1700).n);
});

test("nenhuma pose deixa junta sem lugar, em toda a travessia, nos dois sentidos", () => {
  const poses = [C.regencia(3), C.regencia(3, { direita: 0.4, esquerda: 0.9, vaoD: 1.25, vaoE: 5 }), C.repousoA(2), C.repousoB(2), C.emPe(1), C.reverencia(1, C.emPe(1), 1), ...["fala", "mostra", "escuta"].map((gesto) => C.sentado(1, { gesto, voz: 1 }))];
  for (let u = 0; u <= 1.0001; u += 0.05) for (const s of [1, -1]) poses.push(C.travessia(Math.min(1, u), s, 7, 2));
  for (const p of poses) assert.ok(C.esqueleto(p).every(Number.isFinite));
});

test("a travessia começa num figurino e termina no outro", () => {
  assert.equal(C.travessia(0, 1, 0, 0).troca, 0);
  assert.equal(C.travessia(1, 1, 0, 0).troca, 1);
  assert.ok(C.travessia(0.5, 1, 0, 0).troca > 0 && C.travessia(0.5, 1, 0, 0).troca < 1, "a troca acontece no centro");
});

test("a mão do maestro volta ao mesmo ponto a cada nota, e o vão maior pede arco maior", () => {
  const y = (f, vao) => C.regencia(0, { direita: f, vaoD: vao }).maoD[1];
  assert.ok(Math.abs(y(0, 1.25) - y(1, 1.25)) < 1e-9);
  assert.ok(Math.abs(y(0, 1.25) - y(0, 5)) < 1e-9, "a batida não depende do vão");
  const alto = (vao) => Math.max(...Array.from({ length: 21 }, (_, i) => y(i / 20, vao)));
  assert.ok(alto(2.5) > alto(1.25));
});
