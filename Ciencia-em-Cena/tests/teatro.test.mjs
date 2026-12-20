import test from "node:test";
import assert from "node:assert/strict";
import { MODELO, ENSAIOS, falaDoToque, CARTOES, TIPOS } from "../js/dados/teatro.js";
import { contato, erfcx, Bancada } from "../js/motores/contato.js";
import { autoriza, julgar, VEREDITOS } from "../js/motores/veredito.js";

const nova = (id = "base") => new Bancada({ ...MODELO, iniciais: ENSAIOS[id].iniciais });
const par = (obj, tObj = 22) => ({ tMao: 33, tObj, eMao: 1200, eObj: MODELO.materiais[obj].efusividade, h: MODELO.h, area: MODELO.area });

test("erfcx confere com valores tabelados", () => {
  for (const [x, v] of [[0, 1], [0.5, 0.6156903], [1, 0.4275836], [2, 0.2553957], [5, 0.1107046]])
    assert.ok(Math.abs(erfcx(x) - v) < 1e-6, `erfcx(${x}) = ${erfcx(x)}`);
});

test("energia é a integral do fluxo", () => {
  for (const obj of ["metal", "madeira"]) {
    const p = par(obj);
    let soma = 0;
    const n = 20000;
    for (let i = 0; i < n; i++) soma += contato(p, ((i + 0.5) * 10) / n).fluxo * (10 / n);
    assert.ok(Math.abs(soma - contato(p, 10).energia) / soma < 1e-3);
  }
});

test("mesma temperatura inicial: a pele perde energia mais depressa para o metal", () => {
  for (const t of [0.5, 1, 5, 10, 20]) {
    const m = contato(par("metal"), t);
    const w = contato(par("madeira"), t);
    assert.ok(m.fluxo > w.fluxo && m.energia > w.energia && m.pele < w.pele);
  }
});

test("sem diferença de temperatura não há troca", () => {
  const r = contato(par("metal", 33), 10);
  assert.equal(r.energia, 0);
  assert.equal(r.pele, 33);
});

test("medir antes do toque: 22,0 nas duas", () => {
  const b = nova();
  const m = b.medir("metal");
  const w = b.medir("madeira");
  assert.deepEqual([m.leitura, w.leitura, m.antes, w.antes], [22, 22, true, true]);
});

test("medir depois do toque já não informa a condição inicial", () => {
  const b = nova();
  b.tocar(["metal", "madeira"], 10);
  const m = b.medir("metal");
  const w = b.medir("madeira");
  assert.equal(m.antes, false);
  assert.ok(m.leitura > 22 && w.leitura > 22);
  assert.ok(w.leitura > m.leitura, "a superfície da madeira aquece mais");
  b.esperar(3600);
  assert.ok(b.temperatura("madeira") < 22.4);
});

test("outro ensaio: a madeira a 12 °C ainda retira energia mais devagar que o metal a 22 °C", () => {
  const b = nova("outro");
  const r = b.tocar(["metal", "madeira"], 10).resultados;
  const e = Object.fromEntries(r.map((x) => [x.obj, x.fim]));
  assert.ok(e.metal.energia > e.madeira.energia);
  assert.equal(falaDoToque(33 - e.metal.pele), "bem fria");
  assert.equal(falaDoToque(33 - e.madeira.pele), "fria");
});

test("evidência insuficiente nunca vira veredito sustentado", () => {
  const casos = [
    {},
    { relato: true },
    { relato: true, antes: { metal: 22 } },
    { relato: true, antes: { metal: 22, madeira: 22 } },
    { relato: true, energia: { metal: 10, madeira: 10 } },
    { relato: true, antes: { metal: 22, madeira: 22 }, energia: { metal: 5, madeira: 20 } },
  ];
  for (const ev of casos) {
    assert.equal(autoriza(ev).explicacao, false);
    for (const v of VEREDITOS.filter((x) => x.id !== "suspenso")) assert.notEqual(julgar(v.id, ev).status, "sustentado");
    assert.equal(julgar("suspenso", ev).status, "sustentado");
  }
});

test("com as três peças, sensação e temperatura ficam separadas", () => {
  const ev = { relato: true, antes: { metal: 22, madeira: 22 }, energia: { metal: 10, madeira: 10 } };
  assert.equal(julgar("explica", ev).status, "sustentado");
  assert.equal(julgar("fria", ev).status, "contrariado");
  assert.equal(julgar("imaginou", ev).status, "contrariado");
  assert.equal(julgar("suspenso", ev).status, "possivel");
});

test("todos os cartões têm categoria e justificativa", () => {
  for (const c of CARTOES) assert.ok(TIPOS[c.certo] && c.porque.length > 20);
  assert.deepEqual(new Set(CARTOES.map((c) => c.certo)), new Set(Object.keys(TIPOS)));
});
