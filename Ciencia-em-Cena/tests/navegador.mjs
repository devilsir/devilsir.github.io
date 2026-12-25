// Teste de ponta a ponta em Chrome de verdade, com mouse, toque e teclado.
// Joga as três salas até o fim em 1440 x 900 e em 390 x 844 (celular EMULADO).
// Uso: node tests/navegador.mjs [--so=desktop|celular|teclado] [--fotos]
// As três partes não dependem uma da outra e podem rodar ao mesmo tempo, em processos separados.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { servir } from "./servidor.mjs";
import { abrirChrome, novaPagina, dormir } from "./cdp.mjs";

const FOTOS = process.argv.includes("--fotos");
const SO = process.argv.find((a) => a.startsWith("--so="))?.slice(5);
const PASTA = fileURLToPath(new URL("../capturas/", import.meta.url));
await mkdir(PASTA, { recursive: true });
const srv = await servir(0);
const RAIZ = `http://127.0.0.1:${srv.address().port}/`;
const chrome = await abrirChrome();
let passou = 0;
let falhou = 0;

async function caso(nome, f) {
  try { await f(); passou++; console.log(`  ok   ${nome}`); }
  catch (e) { falhou++; console.log(`  FALHA ${nome}\n       ${String(e.message).split("\n").slice(0, 4).join("\n       ")}`); }
}

const texto = (p, sel) => p.js(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const estado = (p) => p.js(`JSON.parse(localStorage.getItem("ciencia-em-cena:v1") ?? "{}")`);
const notas = (p) => p.js("window.__cena.audio.registro.length");
const abrirDobra = (p, t) => p.js(`(() => { [...document.querySelectorAll("details")].find((d) => d.querySelector("summary").textContent.includes(${JSON.stringify(t)})).open = true; })()`);
const parte = (p, nome) => p.clicar(".atos button", nome);
const escolherSelect = (p, sel, v) => p.js(`(() => { const s = document.querySelector(${JSON.stringify(sel)}); s.value = ${JSON.stringify(String(v))}; s.dispatchEvent(new Event("change", { bubbles: true })); return s.value; })()`);
const semVazar = async (p, onde) => {
  const r = await p.js("[document.documentElement.scrollWidth, innerWidth]");
  assert.ok(r[0] <= r[1], `${onde}: rolagem lateral ${r}`);
};
const escrever = async (p, rotulo, t) => {
  await p.js(`(() => { const l = [...document.querySelectorAll("label")].find((x) => x.textContent.includes(${JSON.stringify(rotulo)})); document.getElementById(l.htmlFor).focus(); })()`);
  await p.digitar(t);
};
const foto = async (p, nome, rolar = null) => {
  if (!FOTOS) return;
  await p.ate("!document.querySelector('.entrando, .pano-de-boca, .cartela')", 9000); // a luz já subiu
  if (rolar) await p.js(`document.querySelector(${JSON.stringify(rolar)}).scrollIntoView({ block: "start" }), scrollBy(0, -14), 0`);
  else await p.js("scrollTo(0, 0), 0");
  await p.foto(`${PASTA}${nome}.jpg`);
};

async function visita(rotulo, op) {
  console.log(`\n== ${rotulo}`);
  const p = await novaPagina(chrome, op);
  const pre = op.movel ? "celular" : "desktop";
  await p.movimento("no-preference");
  await p.ir(RAIZ);
  await p.js("localStorage.clear(), 0"); // cada visita começa do zero
  await p.ir(`${RAIZ}?limpo`);

  await caso("a cortina fechada pergunta antes de tocar e de mexer; abrir revela o palco", async () => {
    assert.equal(await p.js("document.querySelector('.portas').inert"), true, "as portas esperam a cortina");
    assert.equal(await p.js("document.querySelectorAll('.ingresso button').length"), 2, "com ou sem movimento");
    await semVazar(p, "cortina");
    if (FOTOS) { await dormir(2600); await p.foto(`${PASTA}${pre}-00-cortina.jpg`); }
    await p.clicar(".abrir-cortina");
    assert.equal((await estado(p)).pref.movimento, "completo");
    assert.equal(await p.js("document.activeElement.tagName"), "H1");
    await p.ate("!document.querySelector('.fechado, .abrindo')", 9000);
    assert.equal(await p.js("document.querySelector('.portas').inert"), false);
  });

  await caso("foyer abre com três portas e sem rolagem lateral", async () => {
    await p.ir(RAIZ);
    assert.equal(await p.js("!!document.querySelector('.ingresso')"), false, "a cortina abre uma vez por visita");
    await p.cmd("Page.bringToFront"); // sem a aba na frente, o navegador não avisa quem recebeu o foco
    await p.js("document.querySelector('.porta-danca').focus()");
    assert.equal(await p.js("document.querySelector('.saguao').dataset.ato"), "1", "o número segue a porta escolhida");
    await p.js("document.querySelector('.porta-partitura').focus()");
    assert.equal(await p.js("document.querySelectorAll('a.porta').length"), 3);
    await semVazar(p, "foyer");
    if (FOTOS) { await p.js("document.activeElement.blur(), 0"); await dormir(3500); }
    await foto(p, `${pre}-0-foyer`);
  });

  // ---------------- SALA I ----------------
  await caso("Partitura: abre pela porta, com foco no título e sem áudio antes do gesto", async () => {
    await p.clicar("a.porta-partitura h2");
    await p.ate("location.hash === '#/partitura' && document.querySelector('h1')?.textContent === 'Partitura da Reação'");
    assert.equal(await p.js("document.activeElement.tagName"), "H1");
    assert.equal(await notas(p), 0);
    assert.equal(await p.js("document.querySelectorAll('.nota.oculta').length"), 20, "a resposta não aparece antes de tocar");
  });

  await caso("Partitura: palpite antes de ouvir avança o guia", async () => {
    assert.match(await texto(p, ".guia"), /Passo 1 de 3/);
    await p.clicar(".opcao", "Dez notas no mesmo ritmo");
    assert.match(await texto(p, ".guia"), /Passo 2 de 3/);
    assert.match(await texto(p, ".devolutiva"), /Palpite guardado/);
  });

  await caso("Partitura: 20 notas com pausa e retomada, uma vez cada, com visual sincronizado", async () => {
    await escolherSelect(p, ".controles select", 2);
    await p.clicar(".tocar");
    await dormir(2300);
    assert.equal(await p.js("document.body.classList.contains('ampliado')"), !op.movel, "em cena, o palco avança (no celular ele já ocupa a tela)");
    if (FOTOS && !op.movel) await p.foto(`${PASTA}${pre}-14-partitura-em-cena.jpg`);
    await p.clicar(".tocar");
    assert.equal(await texto(p, ".tocar"), "Tocar");
    assert.equal(await p.js("document.body.classList.contains('ampliado')"), false, "na pausa o painel volta");
    const t1 = await texto(p, ".cursor text");
    const n1 = await notas(p);
    await dormir(500);
    assert.equal(await texto(p, ".cursor text"), t1, "o cursor para na pausa");
    assert.equal(await notas(p), n1, "nenhuma nota na pausa");
    await p.clicar(".tocar");
    await p.ate("document.querySelector('.tocar').textContent === 'Tocar'", 14000);
    assert.equal(await notas(p), 20);
    const tipos = await p.js("window.__cena.audio.registro.map((r) => r.timbre)");
    assert.equal(tipos.filter((x) => x === "corda").length, 10);
    assert.equal(await p.js("document.querySelectorAll('.nota.oculta').length"), 0);
    assert.match(await texto(p, ".placar"), /Série A: 10 notas\s+Série B: 10 notas/);
    assert.deepEqual(await p.js("[...document.querySelectorAll('.frasco-n strong')].map((e) => e.textContent)"), ["10", "10"]);
    assert.match(await texto(p, ".nota-direcao"), /Você esperava o mesmo ritmo/);
    assert.match(await texto(p, ".guia"), /Passo 3 de 3/);
  });

  await caso("Partitura: errar oferece o trecho que resolve a dúvida", async () => {
    await p.clicar(".opcao", "Série B");
    const n = await notas(p);
    await p.clicar(".evidencia", "Ouvir só de 0 a 5 s");
    await p.ate("document.querySelector('.tocar').textContent === 'Tocar'", 6000);
    assert.equal((await notas(p)) - n, 5, "0 a 5 s: 4 notas de A e 1 de B");
  });

  await caso("Partitura: tocar na folha liga e pausa; arrastar a luz faz soar as notas por onde ela passa", async () => {
    await p.clicar(".folha svg");
    assert.equal(await texto(p, ".tocar"), "Pausar");
    await p.clicar(".folha svg");
    assert.equal(await texto(p, ".tocar"), "Tocar");
    await p.js("(() => { const r = document.querySelector('.regua'); r.value = 0; r.dispatchEvent(new Event('input', { bubbles: true })); })()");
    const n = await notas(p);
    await p.levar(".folha svg", ".folha svg", { fx: 0.05 });
    await p.js("(() => { const r = document.querySelector('.regua'); r.value = 0; r.dispatchEvent(new Event('input', { bubbles: true })); })()");
    assert.equal(await texto(p, ".cursor text"), "0,0 s");
    await p.levar(".folha svg", ".folha svg", { fx: 0.98 });
    assert.ok(parseFloat((await texto(p, ".cursor text")).replace(",", ".")) > 19, await texto(p, ".cursor text"));
    assert.ok((await notas(p)) - n >= 10, `soaram ${(await notas(p)) - n}`);
    assert.equal(await texto(p, ".tocar"), "Tocar", "soltar a luz não dispara a música");
  });

  await caso("Partitura: tocar na letra deixa só uma série, com mouse e com teclado", async () => {
    await p.clicar('[data-letra="A"]');
    assert.equal(await p.js("document.querySelector('[data-letra=A]').getAttribute('aria-pressed')"), "true");
    assert.doesNotMatch(await texto(p, ".placar"), /Série B/);
    await p.js("document.querySelector('[data-letra=A]').focus()");
    await p.tecla("Enter");
    assert.match(await texto(p, ".placar"), /Série A.*Série B/);
  });

  await caso("Partitura: régua do tempo leva o cursor", async () => {
    await parte(p, "Ler a curva");
    await p.js("(() => { const r = document.querySelector('.regua'); r.value = 10; r.dispatchEvent(new Event('input', { bubbles: true })); })()");
    assert.equal(await texto(p, ".cursor text"), "10,0 s");
    assert.match(await texto(p, ".placar"), /Série A: 7 notas\s+Série B: 3 notas/);
    await parte(p, "Escutar");
  });

  await caso("Partitura: responde, compara trechos e vê as taxas certas", async () => {
    await p.clicar(".opcao", "Série A");
    assert.match(await texto(p, ".devolutiva.sim"), /A tocou 4 notas e B tocou 1/);
    assert.match(await texto(p, ".guia"), /Parte completa/);
    assert.ok(await p.js("document.querySelector('[data-parte=escutar]').classList.contains('feita')"));
    await foto(p, `${pre}-1-partitura-escutar`, ".atos");
    await parte(p, "Ler a curva");
    await semVazar(p, "ler");
    await p.levar('[data-ponta="1"]', ".folha svg", { fx: op.movel ? 0.316 : 0.295, fy: 0.96 });
    assert.equal(await p.js("document.querySelector('[data-ponta=\"1\"]').getAttribute('aria-valuenow')"), "5", "a ponta para no segundo inteiro");
    assert.equal(await texto(p, ".tocar"), "Pausar", "soltar a ponta já toca o trecho");
    await p.clicar(".tocar");
    let l = await texto(p, ".leitura");
    assert.match(l, /A: 4 mmol ÷ 5 s = 0,8 mmol\/s/);
    assert.match(l, /B: 1 mmol ÷ 5 s = 0,2 mmol\/s/);
    assert.deepEqual(await p.js("[...document.querySelectorAll('.subida')].map((e) => e.textContent)"), ["+4 mmol", "+1 mmol"]);
    await escolherSelect(p, ".controles select", 0.5);
    assert.equal(await texto(p, ".leitura"), l, "a velocidade de reprodução não mexe nos dados");
    await p.clicar(".opcao", "Série B");
    l = await texto(p, ".leitura");
    assert.match(l, /A: 1 mmol ÷ 5 s = 0,2/);
    await escolherSelect(p, ".controles select", 2);
    const antes = await notas(p);
    await p.clicar(".tocar");
    await p.ate("document.querySelector('.tocar').textContent === 'Tocar'", 6000);
    assert.equal((await notas(p)) - antes, 5, "15 a 20 s: 1 nota de A e 4 de B");
    await escrever(p, "Como o total pode ser igual", "A correu no começo e B no fim.");
    await foto(p, `${pre}-2-partitura-ler`, ".atos");
  });

  await caso("Partitura: editor por arraste e teclado, finais fixos, desfazer", async () => {
    await parte(p, "Compor");
    await semVazar(p, "compor");
    await p.arrastar('[data-alca="1"] .alca-disco', 0, 90);
    assert.equal(await texto(p, ".tocar"), "Pausar", "soltar o ponto já toca a composição");
    await p.clicar(".tocar");
    let c = (await estado(p)).salas.partitura.composicao;
    assert.ok(c[1].n < 4, `o ponto desceu: ${JSON.stringify(c)}`);
    assert.deepEqual([c[0].n, c[3].n], [0, 10]);
    await p.js("document.querySelector('[data-alca=\"2\"]').focus()");
    await p.tecla("End");
    c = (await estado(p)).salas.partitura.composicao;
    assert.equal(c[2].n, 10);
    await p.tecla("Home");
    c = (await estado(p)).salas.partitura.composicao;
    assert.equal(c[2].n, c[1].n, "não desce abaixo do vizinho");
    assert.equal(await p.js("document.activeElement.dataset.alca"), "2", "o foco continua no ponto");
    assert.match(await texto(p, ".metas"), /Silêncio entre 5 e 15 sconseguiu/);
    assert.equal(await p.js("document.querySelectorAll('.serie-c .nota').length"), 10);
    await foto(p, `${pre}-3-partitura-compor`, ".atos");
    await p.clicar("button", "Desfazer");
    c = (await estado(p)).salas.partitura.composicao;
    assert.equal(c[2].n, 10);
    await p.clicar("button", "Voltar ao exemplo");
    c = (await estado(p)).salas.partitura.composicao;
    assert.deepEqual(c.map((x) => x.n), [0, 4, 9, 10]);
    await p.clicar("button", "Desfazer");
  });

  await caso("Partitura: ditado esconde a curva, dá dicas por trecho e se abre quando acerta", async () => {
    await p.clicar("button", "Começar um ditado");
    await p.clicar(".tocar");
    assert.equal(await p.js("document.querySelectorAll('.serie-e .curva').length"), 0, "a curva do ditado fica escondida");
    assert.equal(await p.js("document.querySelectorAll('.serie-e .nota:not(.oculta)').length"), 0);
    await semVazar(p, "ditado");
    for (let k = 0; k < 24; k++) { // segue as dicas, como uma pessoa faria
      await p.clicar(".ditado button", "Conferir");
      const dicas = await p.js("[...document.querySelectorAll('.ditado .metas span')].map((e) => e.textContent)");
      if (!dicas.length) break;
      const i = /mais|menos/.test(dicas[0]) ? 1 : 2;
      const sobe = /mais/.test(dicas[i - 1]);
      await p.js(`document.querySelector('[data-alca="${i}"]').focus()`);
      await p.tecla(sobe ? "ArrowUp" : "ArrowDown", 1);
    }
    assert.match(await texto(p, ".ditado .devolutiva"), /Você desenhou a curva de ouvido/);
    assert.equal(await p.js("document.querySelectorAll('.serie-e .curva').length"), 1, "a curva aparece");
    await p.clicar("button", "Voltar ao exemplo do app");
    await p.clicar("button", "Voltar ao exemplo");
    await p.clicar("button", "Desfazer");
  });

  await caso("Partitura: sem som, o visual continua e nenhuma nota é agendada", async () => {
    await p.clicar(".som");
    assert.equal(await texto(p, ".som"), "Som desligado");
    const n = await notas(p);
    await p.clicar(".tocar");
    await dormir(1500);
    assert.equal(await notas(p), n);
    assert.notEqual(await texto(p, ".cursor text"), "0,0 s");
    await p.clicar(".tocar");
    await p.clicar(".som");
  });

  await caso("Partitura: conclui; sair no meio da música encerra o som", async () => {
    await parte(p, "Concluir");
    await p.clicar(".fora .opcao", "O triturado libera");
    assert.ok(await p.js("!!document.querySelector('.fora .devolutiva.sim')"));
    await escrever(p, "Meu indício foi", "o espaço entre as notas");
    await p.clicar("button", "Concluir a sala");
    assert.equal((await estado(p)).salas.partitura.concluida, true);
    await parte(p, "Escutar");
    await p.clicar(".tocar");
    await dormir(900);
    await p.clicar(".salas-nav a", "Dança");
    await p.ate("document.querySelector('h1')?.textContent === 'Dança do Equilíbrio'");
    await dormir(400);
    const n = await notas(p);
    assert.equal(await p.js("window.__cena.audio.vozesAtivas()"), 0);
    await dormir(1200);
    assert.equal(await notas(p), n);
  });

  // ---------------- SALA II ----------------
  // Conta figurinos visíveis no palco; a soma nunca pode sair de 12.
  const VIGIA = `(() => { window.__v = { min: 99, max: 0, giros: 0, pos: new Set(), id: 0 }; const f = () => { const b = [...document.querySelectorAll(".bailarino")]; const a = b.filter((g) => g.querySelector(".fig-a").style.display !== "none").length; const z = b.filter((g) => g.querySelector(".fig-b").style.display !== "none").length; __v.min = Math.min(__v.min, a + z); __v.max = Math.max(__v.max, a + z); b.forEach((g) => __v.pos.add(g.getAttribute("transform"))); __v.id = requestAnimationFrame(f); }; f(); return 1; })()`;
  const palcoAgora = `(() => { const v = (c) => [...document.querySelectorAll(".bailarino ." + c)].filter((x) => x.style.display !== "none").length; return [v("fig-a"), v("fig-b")]; })()`;
  const ensaiarAteFim = async () => {
    await escolherSelect(p, ".palco-danca select", 2);
    await p.ate("document.querySelector('.tocar').textContent === 'Pausar'", 3000);
    await p.ate("document.querySelector('.tocar').textContent === 'Tocar'", 14000);
  };

  await caso("Dança: acompanhar um bailarino pelo palco e pela lista", async () => {
    await p.ate("!document.querySelector('.entrando')", 3000);
    await p.clicar('.bailarino[data-id="3"] .alvo-bailarino');
    assert.equal(await p.js("document.querySelector('#seguir').value"), "3");
    await escolherSelect(p, "#seguir", 1);
    assert.equal(await p.js("document.querySelector('.bailarino.seguido').dataset.id"), "1");
    assert.match(await texto(p, ".guia"), /Passo 2 de 3/);
  });

  await caso("Dança: 8 e 4 seguem 8 e 4 com trocas, e o total nunca sai de 12", async () => {
    await semVazar(p, "dança");
    const n = await notas(p);
    await p.js(VIGIA);
    await p.clicar(".centro-chao"); // toca no palco vazio
    await dormir(1350);
    await foto(p, `${pre}-4-danca-travessia`, ".atos");
    await ensaiarAteFim();
    const v = await p.js("cancelAnimationFrame(__v.id), { min: __v.min, max: __v.max, pos: __v.pos.size }");
    assert.deepEqual([v.min, v.max], [12, 12]);
    assert.ok(v.pos > 100, `movimento contínuo (${v.pos} posições)`);
    assert.deepEqual(await p.js(palcoAgora), [8, 4]);
    assert.equal(await p.js("document.querySelectorAll('.trocas li').length"), 4);
    assert.equal((await notas(p)) - n, 16, "uma nota por passagem");
    assert.match(await texto(p, ".historia"), /Nº 1: A → B.*em 4 ciclos/);
    assert.ok((await p.js("document.querySelector('.rastro').getAttribute('d').length")) > 100);
    await p.clicar(".opcao", "compensaram");
    assert.ok(await p.js("!!document.querySelector('.devolutiva.sim')"));
  });

  await caso("Dança: avançar um ciclo para na fronteira; rever repete o mesmo ciclo", async () => {
    await abrirDobra(p, "Mais opções");
    await p.clicar("button", "Voltar ao início");
    await p.clicar("button", "Avançar um ciclo");
    await p.ate("document.querySelector('.tocar').textContent === 'Tocar'", 5000);
    assert.match(await texto(p, ".placar"), /Ciclo 2 de 4/);
    const antes = await texto(p, ".trocas li span");
    await p.js("(() => { const d = document.querySelector('.trocas').closest('details'); d.open = true; })()");
    await p.clicar(".trocas button", "Rever");
    await p.ate("document.querySelector('.tocar').textContent === 'Tocar'", 5000);
    assert.equal(await texto(p, ".trocas li span"), antes);
  });

  await caso("Dança: arrastar pelo palco leva o tempo", async () => {
    await p.js("(() => { const r = document.querySelector('.regua'); r.value = 0; r.dispatchEvent(new Event('input', { bubbles: true })); })()");
    const antes = await texto(p, ".placar");
    await p.levar(".centro-chao", ".tablado-danca", { fx: 0.97, fy: 0.95 });
    assert.notEqual(await texto(p, ".placar"), antes);
  });

  await caso("Dança: levar alguém para o outro lado cria a passagem; trazer de volta desfaz", async () => {
    await parte(p, "Coreografar");
    const c = async () => (await estado(p)).salas.danca.cena?.map((z) => [z.ab, z.ba]);
    const rotulo = () => p.js("document.querySelector('.ciclo').getAttribute('aria-label')");
    assert.equal(await rotulo(), "Ciclo 1: 2 de A para B, 2 de B para A");
    await p.levar('.bailarino[data-id="7"] .alvo-bailarino', ".tablado-danca", { fx: 0.7, fy: 0.6 });
    assert.equal(await rotulo(), "Ciclo 1: 3 de A para B, 2 de B para A");
    assert.deepEqual(await p.js(palcoAgora), [7, 5], "o palco mostra o fim do ciclo");
    assert.equal(await p.js("document.querySelector('.bailarino[data-id=\"7\"] .fig-a').style.display"), "none", "foi o nº 7 que trocou");
    assert.deepEqual(await c(), [[3, 2], [2, 2], [2, 2], [2, 2]]);
    await p.levar('.bailarino[data-id="7"] .alvo-bailarino', ".tablado-danca", { fx: 0.25, fy: 0.6 });
    assert.equal(await rotulo(), "Ciclo 1: 2 de A para B, 2 de B para A");
    await p.clicar(".ciclo:nth-child(3)");
    assert.match(await texto(p, ".placar"), /Ciclo 3 de 4/);
    await p.clicar(".centro-chao");
    assert.match(await texto(p, ".placar"), /Ciclo 1 de 4/, "tocar ensaia desde o começo");
    await p.clicar(".centro-chao");
  });

  await caso("Dança: tudo parado mostra zero nos dois sentidos", async () => {
    await parte(p, "Coreografar");
    await semVazar(p, "coreografar");
    await p.clicar(".seletor button", "Tudo parado");
    const n = await notas(p);
    await p.clicar(".tocar");
    await ensaiarAteFim();
    assert.deepEqual(await p.js(palcoAgora), [8, 4]);
    assert.equal(await notas(p), n);
    const rot = await p.js("document.querySelectorAll('.paineis svg')[1].getAttribute('aria-label')");
    assert.equal((rot.match(/0 de A para B, 0 de B para A/g) ?? []).length, 4);
    assert.match(await texto(p, ".resultado"), /Houve 0 passagens/);
  });

  await caso("Dança: desencontro muda a composição e a previsão confere", async () => {
    await p.clicar(".seletor button", "Desencontro");
    assert.equal(await texto(p, ".previsto"), "?", "a previsão não entrega a resposta antes do ensaio");
    await p.js("(() => { const r = document.querySelector('#palpite-a'); r.value = 4; r.dispatchEvent(new Event('input', { bubbles: true })); })()");
    assert.equal(await p.js("document.querySelectorAll('.gente-palpite .em-a').length"), 4);
    await p.clicar(".tocar");
    await ensaiarAteFim();
    assert.match(await texto(p, ".previsto"), /7 A, 5 B/);
    assert.match(await p.js("document.querySelector('.resultado').parentElement.textContent"), /Seu palpite, 4 em A, se confirmou/);
    assert.deepEqual(await p.js(palcoAgora), [4, 8]);
    assert.match(await texto(p, ".resultado"), /Previsto: 4 A e 8 B. No palco: 4 A e 8 B/);
    await foto(p, `${pre}-5-danca-coreografar`, ".atos");
  });

  await caso("Dança: editor bloqueia troca impossível", async () => {
    await abrirDobra(p, "Montar a cena por números");
    for (let i = 0; i < 12; i++) {
      const livre = await p.js(`!document.querySelector('[data-foco="0ba1"]').disabled`);
      if (!livre) break;
      await p.clicar('[data-foco="0ba1"]');
    }
    const c = (await estado(p)).salas.danca.cena;
    assert.equal(c[0].ba, 4, "só havia 4 em B");
    assert.ok(await p.js(`document.querySelector('[data-foco="0ba1"]').disabled`));
  });

  await caso("Dança: movimento reduzido mantém os dois sentidos e a contagem", async () => {
    await p.clicar(".ajustes summary");
    await escolherSelect(p, "#aj-mov", "reduzido");
    await p.tecla("Escape");
    await p.clicar(".seletor button", "Vaivém");
    await p.js(VIGIA);
    await p.clicar(".tocar");
    await p.ate("[...document.querySelectorAll('.halo')].filter((h) => h.style.display !== 'none').length === 4", 4000);
    await foto(p, `${pre}-6-danca-reduzido`, ".atos");
    await ensaiarAteFim();
    const v = await p.js("cancelAnimationFrame(__v.id), { min: __v.min, max: __v.max, pos: __v.pos.size }");
    assert.deepEqual([v.min, v.max], [12, 12]);
    assert.ok(v.pos < 80, `poses discretas (${v.pos})`);
    assert.deepEqual(await p.js(palcoAgora), [8, 4]);
    await p.clicar(".ajustes summary");
    await escolherSelect(p, "#aj-mov", "completo");
    await p.tecla("Escape");
  });

  await caso("Dança: desafio das duas histórias e conclusão", async () => {
    await parte(p, "Duas histórias");
    await semVazar(p, "histórias");
    const nomes = await p.js("[...document.querySelectorAll('.painel select')][0].innerText.split('\\n')");
    const i = (n) => nomes.findIndex((x) => x.includes(n));
    const par = (a, b) => p.js(`(() => { const s = document.querySelectorAll(".painel select"); s[0].value = ${a}; s[0].dispatchEvent(new Event("change")); s[1].value = ${b}; s[1].dispatchEvent(new Event("change")); return document.querySelector(".comparacao > .devolutiva").textContent; })()`);
    assert.match(await par(i("Vaivém"), i("Desencontro")), /fim são diferentes/);
    assert.match(await par(i("Vaivém"), i("Vaivém")), /mesma história/);
    assert.match(await par(i("Vaivém"), i("Tudo parado")), /Achou/);
    await p.clicar(".opcao", "As passagens em cada sentido");
    await escrever(p, "por que uma foto não basta", "Ela não mostra quem passou.");
    await foto(p, `${pre}-7-danca-historias`, ".atos");
    await parte(p, "Concluir");
    await p.clicar(".opcao", "O que precisa ser igual é a rapidez");
    await p.clicar("summary", "o improviso");
    assert.match(await p.js("[...document.querySelectorAll('details')].find((d) => d.textContent.includes('improviso')).textContent"), /Em média, passaram/);
    await semVazar(p, "improviso");
    await p.clicar(".seletor button", "Todos em B");
    await p.clicar(".seletor button", "120");
    assert.match(await p.js("document.querySelector('.surge').getAttribute('aria-label')"), /começa em 0%/);
    await p.clicar(".fora .opcao", "Continuam entrando e saindo");
    await p.clicar("button", "Concluir a sala");
  });

  // ---------------- SALA III ----------------
  await caso("Teatro: depoimento inteiro, no ritmo do visitante, com releitura", async () => {
    await p.ir(`${RAIZ}#/teatro`, "document.querySelector('h1')?.textContent === 'As Testemunhas do Frio'");
    await semVazar(p, "depoimento");
    const f1 = await texto(p, ".texto-fala");
    await dormir(1200);
    assert.equal(await texto(p, ".texto-fala"), f1, "a fala não avança sozinha");
    if (op.movel) {
      for (let i = 0; i < 6; i++) await p.clicar(".cena-toque");
    } else { // no desktop, só teclado
      await p.js("document.querySelector('.cena-toque').focus()");
      await p.tecla("Enter", 6);
    }
    assert.match(await texto(p, ".texto-fala"), /olham para a direção/);
    await p.js("document.querySelector('.acoes-fala .regua').focus()");
    await p.tecla("ArrowLeft");
    assert.match(await texto(p, ".texto-fala"), /Imaginei nada/);
    await p.tecla("ArrowRight");
    await p.clicar(".lugar-nair .nair-avental"); // tocar em Nair faz a primeira pergunta a ela
    assert.match(await texto(p, ".texto-fala"), /fria na hora/);
    assert.match(await texto(p, ".pedido .nota-direcao"), /nenhuma temperatura foi medida/);
    await p.clicar(".pedido button", "mostra o que Nair sentiu");
    await foto(p, `${pre}-8-teatro-depoimento`, ".atos");
  });

  await caso("Teatro: com evidência insuficiente, o veredito fica em suspenso", async () => {
    await parte(p, "Revisão");
    await semVazar(p, "revisão");
    await p.clicar(".opcao", "As duas estavam à mesma temperatura");
    assert.match(await texto(p, ".julgado"), /^Em suspenso/);
    await p.clicar(".opcao", "estava a uma temperatura mais baixa");
    assert.match(await texto(p, ".julgado"), /^Em suspenso/);
    await p.clicar(".julgado button", "Voltar ao ensaio");
  });

  const tocarEsperar = async (b) => {
    await abrirDobra(p, "Fazer o ensaio por botões");
    await p.clicar(".acoes-ensaio button", b);
    await p.clicar("button", "Ir ao fim do toque");
    await p.ate("[...document.querySelectorAll('.acoes-ensaio button')].every((b) => !b.disabled)", 12000);
  };

  await caso("Teatro: palpite antes de medir", async () => {
    await p.clicar(".opcao", "A de metal vai marcar menos");
    assert.match(await texto(p, ".guia"), /Passo 2 de 3/);
  });

  await caso("Teatro: medir depois do toque não vale como condição inicial", async () => {
    await tocarEsperar("Tocar as duas");
    assert.match(await texto(p, ".comentario"), /tocar não mede temperatura/);
    await p.clicar(".acoes-ensaio button", "Medir o metal");
    await p.clicar(".acoes-ensaio button", "Medir a madeira");
    assert.match(await texto(p, ".comentario"), /a mão já passou por aqui/);
    const ev = (await estado(p)).salas.teatro.ev;
    assert.equal(ev.antes?.metal, undefined);
    assert.ok(ev.depois.madeira > ev.depois.metal);
  });

  await caso("Teatro: outro ensaio fica separado do caso da peça", async () => {
    await p.clicar("summary", "Outro ensaio");
    await p.clicar(".seletor button", "Outro ensaio");
    await p.clicar("#lente");
    const antes = JSON.stringify((await estado(p)).salas.teatro.ev);
    await p.clicar(".acoes-ensaio button", "Medir a madeira");
    await tocarEsperar("Tocar as duas");
    assert.match(await texto(p, ".comentario"), /apontam para colheres diferentes/);
    assert.equal(JSON.stringify((await estado(p)).salas.teatro.ev), antes);
    await p.clicar(".seletor button", "Caso da peça");
  });

  await caso("Teatro: prova completa, com medidas antes do toque e lente de energia", async () => {
    await p.levar(".objeto-termometro", '[data-posto="metal"]');
    await p.clicar(".objeto-termometro"); // o outro jeito: escolher e tocar na colher
    await p.clicar('[data-posto="madeira"]');
    assert.match(await texto(p, ".comentario"), /igual à outra, antes de qualquer toque/);
    assert.ok(await p.js("[...document.querySelectorAll('.nota-direcao')].some((e) => /Seu palpite era/.test(e.textContent))"));
    await p.segurar('[data-posto="metal"]', 120);
    assert.match(await texto(p, ".comentario"), /Continue segurando/, "um toque rápido não conta");
    await p.segurar('[data-posto="metal"]', 4600);
    assert.match(await texto(p, ".comentario"), /Observe também a outra colher/);
    if (FOTOS) await p.js("document.querySelector('.atos').scrollIntoView({ block: 'start' }), scrollBy(0, -14), 0");
    await p.segurar('[data-posto="madeira"]', 2200, async () => { if (FOTOS) await p.foto(`${PASTA}${pre}-9-teatro-ensaio.jpg`); await dormir(2400); });
    const n = await p.js("[...document.querySelectorAll('.posto')].map((x) => x.querySelectorAll('.fios-energia path').length)");
    assert.ok(n[0] > n[1] && n[1] > 0, `fios: ${n}`);
    await p.clicar(".lente .seletor button", "Temperatura da pele");
    assert.match(await p.js("document.querySelector('.lente-grafico svg').getAttribute('aria-label')"), /metal: 2\d(,\d)? graus na pele.*madeira: 3\d(,\d)? graus/);
    assert.match(await texto(p, ".guia"), /Parte completa/);
    assert.match(await texto(p, ".comentario"), /perdeu energia mais depressa para o metal/);
    await semVazar(p, "ensaio");
  });

  await caso("Teatro: cartões, ordem das evidências, veredito, contraprova e revisão", async () => {
    await parte(p, "Revisão");
    await p.segurar('[data-c="sensacao"]', 320); // toque demorado, sem arrastar
    assert.equal(await p.js("document.querySelector('[data-c=sensacao]').getAttribute('aria-pressed')"), "true", "um toque lento ainda escolhe o cartão");
    await p.segurar('[data-c="sensacao"]', 60);
    for (const [c, z] of [["mais fria na minha mão", "observacao"], ["marcaram 22 °C", "medicao"], ["perdeu energia", "inferencia"], ["na geladeira", "inferencia"], ["não diz o que Nair", "limite"], ["mesma sala", "limite"]]) {
      await p.clicar(".bandeja .cartao", c);
      await p.clicar(`[data-zona="${z}"]`);
    }
    assert.equal(await p.js("document.querySelectorAll('.zona .combina').length"), 6);
    const apoio = () => p.js("[...document.querySelectorAll('.processo li')].findIndex((l) => l.textContent.includes('não exige temperaturas iniciais diferentes'))");
    const a1 = await apoio();
    assert.ok(a1 > 0);
    const ordem = () => p.js("[...document.querySelectorAll('.puxador')].map((b) => b.dataset.m)");
    const o1 = await ordem();
    await p.js("document.querySelector('[data-m=energia]').focus()");
    await p.tecla("ArrowUp");
    const o2 = await ordem();
    assert.equal(o2.indexOf("energia"), o1.indexOf("energia") - 1);
    assert.equal(await p.js("document.activeElement.dataset.m"), "energia", "foco segue a evidência");
    await p.levar(".linha-evidencia:nth-child(1)", ".linha-evidencia:nth-child(2)", { fy: 0.95, espera: 260 });
    assert.deepEqual((await ordem()).slice(0, 2), [o2[1], o2[0]], "puxar a linha troca a ordem");
    await p.clicar(".opcao", "estava a uma temperatura mais baixa");
    assert.match(await texto(p, ".julgado"), /^Contrariado/);
    await p.clicar(".opcao", "As duas estavam à mesma temperatura");
    assert.match(await texto(p, ".julgado"), /^Sustentado/);
    assert.match(await texto(p, ".texto-fala"), /eu senti direito/);
    await p.clicar(".opcao", "Outra pessoa também acha");
    assert.ok(await p.js("[...document.querySelectorAll('.devolutiva')].some((d) => d.textContent.startsWith('Não contaria contra'))"));
    await p.clicar(".opcao", "14 °C no metal");
    await p.clicar(".fora .opcao", "O pé perde energia mais depressa");
    assert.match(await texto(p, ".guia"), /Parte completa/);
    await escrever(p, "Escreva o veredito", "As duas estavam iguais.");
    await p.clicar("button", "Guardar esta versão");
    await escrever(p, "Escreva o veredito", " Só vale nesta sala.");
    await p.clicar("button", "Guardar esta versão");
    assert.equal(await p.js("document.querySelectorAll('.versoes li').length"), 2);
    await foto(p, `${pre}-10-teatro-revisao`, ".atos");
    await p.clicar("button", "Concluir a sala");
  });

  // ---------------- APP INTEIRO ----------------
  await caso("Epílogo e caderno reúnem as três salas", async () => {
    await p.clicar(".encerramento a", "Epílogo");
    await p.ate("document.querySelector('h1')?.textContent === 'Epílogo'");
    await semVazar(p, "epílogo");
    assert.ok(!(await p.js("document.querySelector('.epilogo').textContent")).includes("ainda não concluiu"));
    await escolherSelect(p, "#ep-partitura-percebi", "As notas de B se apertavam no fim");
    await p.clicar("button", "Encerrar a visita");
    await foto(p, `${pre}-11-epilogo`);
    await p.clicar(".encerramento a", "Abrir o caderno");
    await p.ate("document.querySelector('h1')?.textContent === 'Caderno da visita'");
    const t = await texto(p, ".caderno");
    for (const x of ["Palpite antes de ouvir", "Ditados acertados", "Palpite antes de medir", "o espaço entre as notas", "Vaivém", "versão 2", "As notas de B se apertavam no fim"]) assert.ok(t.includes(x), `falta no caderno: ${x}`);
    await semVazar(p, "caderno");
    await p.clicar("button", "Copiar resumo");
    await p.ate("document.querySelector('.caderno [role=status]').textContent.length > 0");
    await foto(p, `${pre}-12-caderno`);
  });

  await caso("recarregar mantém o progresso; reiniciar uma sala não apaga as outras", async () => {
    await p.cmd("Page.reload");
    await dormir(300);
    await p.ate("document.querySelector('h1')?.textContent === 'Caderno da visita'");
    await p.clicar(".salas-nav a", "Dança");
    await p.ate("document.querySelector('h1')?.textContent === 'Dança do Equilíbrio'");
    await p.clicar("button", "Reiniciar esta sala");
    await p.clicar("button", "Apagar e recomeçar");
    await dormir(200);
    const e = await estado(p);
    assert.ok(!e.salas.danca.concluida && !e.salas.danca.ensaiadas);
    assert.ok(e.salas.partitura.concluida && e.salas.teatro.concluida && e.epilogo.concluida);
  });

  await caso("sem escolha no app, vale a preferência de movimento do aparelho", async () => {
    await p.clicar(".ajustes summary");
    await escolherSelect(p, "#aj-mov", "sistema");
    assert.equal(await p.js("document.documentElement.classList.contains('quieto')"), false);
    await p.movimento("reduce");
    await p.ate("document.documentElement.classList.contains('quieto')");
    assert.match(await p.js("document.querySelector('#aj-mov option').textContent"), /reduzido/);
    await p.movimento("no-preference");
    await p.tecla("Escape");
  });

  await caso("foyer mostra o andamento e oferece continuar", async () => {
    await p.clicar(".salas-nav a", "Dança");
    await p.ate("document.querySelector('.sala-danca')");
    await parte(p, "Coreografar");
    await p.ir(`${RAIZ}#/`, "!!document.querySelector('a.porta')");
    assert.equal(await texto(p, ".continuar"), "Continuar: Dança do Equilíbrio");
    assert.match(await texto(p, ".porta-partitura .selo"), /Concluída/);
    await p.clicar(".continuar");
    await p.ate("document.querySelector('[data-parte=coreografar]')?.getAttribute('aria-current') === 'step'");
  });

  await caso("link de aula abre direto numa parte", async () => {
    await p.ir(`${RAIZ}#/teatro?parte=revisao`, "document.querySelector('[data-parte=revisao]')?.getAttribute('aria-current') === 'step'");
    await semVazar(p, "link de parte");
    await parte(p, "Depoimento");
    assert.equal(await p.js("location.hash"), "#/teatro");
  });

  await caso("palco em tela cheia abre, continua jogável e volta", async () => {
    if (op.movel) return; // o navegador de celular emulado não tem a mesma tela cheia
    await p.ir(`${RAIZ}#/danca`, "!!document.querySelector('.sala-danca')");
    await parte(p, "Assistir");
    await p.cmd("Page.bringToFront"); // o navegador recusa tela cheia a abas em segundo plano
    await p.clicar(".tela-cheia");
    await p.ate("document.fullscreenElement?.classList.contains('palco-coluna')", 3000);
    await p.clicar(".tocar");
    assert.equal(await texto(p, ".tocar"), "Pausar");
    await dormir(1400);
    if (FOTOS) await p.foto(`${PASTA}${pre}-13-tela-cheia.jpg`);
    await p.clicar(".tocar");
    await p.clicar(".tela-cheia", "Sair");
    await p.ate("!document.fullscreenElement", 3000);
  });

  await caso("links diretos abrem cada sala; rota desconhecida volta ao foyer", async () => {
    for (const [r, t] of [["partitura", "Partitura da Reação"], ["danca", "Dança do Equilíbrio"], ["teatro", "As Testemunhas do Frio"], ["epilogo", "Epílogo"], ["sobre", "Sobre a exposição"], ["nada", "Ciência em Cena"]]) {
      await p.cmd("Page.navigate", { url: "about:blank" });
      await p.ir(`${RAIZ}#/${r}`, `document.querySelector('#conteudo h1')?.textContent === ${JSON.stringify(t)}`);
      await semVazar(p, r);
    }
  });

  await caso("visita guiada abre o glossário e recolhe as contas", async () => {
    await p.cmd("Page.navigate", { url: "about:blank" });
    await p.ir(RAIZ);
    await p.clicar(".modo button", "Visita guiada");
    await p.ir(`${RAIZ}#/partitura`, "document.querySelector('h1')?.textContent === 'Partitura da Reação'");
    await parte(p, "Ler a curva");
    await p.ate("!!document.querySelector('.contas')", 1500);
    assert.equal(await p.js("document.querySelector('.glossario').open"), true);
    assert.equal(await p.js("document.querySelector('.contas').open"), false);
    await p.js("document.querySelector('.contas summary').scrollIntoView({block:'center'}), 0");
  });

  await caso("alvos de toque com pelo menos 44 px nos botões", async () => {
    for (const r of ["partitura", "danca", "teatro"]) {
      await p.ir(`${RAIZ}#/${r}`, `document.querySelector('.sala-${r}')`);
      const n = await p.js("document.querySelectorAll('.atos button').length");
      for (let i = 0; i < n; i++) {
        await p.js(`document.querySelectorAll('.atos button')[${i}].click()`);
        const ruins = await p.js("[...document.querySelectorAll('main button, main select, .opcao, #topo a, #topo summary')].filter((b) => b.getClientRects().length && (b.getBoundingClientRect().height < 43.5)).map((b) => b.textContent.slice(0, 30) + ' ' + b.getBoundingClientRect().height)");
        assert.deepEqual(ruins, [], `${r}, parte ${i + 1}`);
        await semVazar(p, `${r} ${i}`);
      }
    }
  });

  await caso("nenhum erro de console e nenhum pedido para fora", async () => {
    assert.deepEqual(p.erros, []);
    assert.deepEqual(p.pedidos.filter((u) => !u.startsWith(RAIZ) && !u.startsWith("about:")), []);
  });
  await p.fechar();
}

async function tecladoETexto() {
  console.log("\n== teclado, dado corrompido e trocas rápidas");
  const p = await novaPagina(chrome, {});
  await caso("Tab percorre o foyer com foco visível e Enter abre a sala", async () => {
    await p.ir(RAIZ);
    await p.js("localStorage.clear(), 0");
    await p.ir(`${RAIZ}?t=1`);
    await p.tecla("Tab");
    assert.equal(await p.js("document.activeElement.textContent"), "Pular para o conteúdo");
    for (let i = 0; i < 12 && !(await p.js("document.activeElement.matches('.abrir-cortina')")); i++) await p.tecla("Tab");
    await p.tecla("Enter");
    await p.ate("!document.querySelector('.fechado, .abrindo')", 9000);
    for (let i = 0; i < 20 && !(await p.js("document.activeElement.matches('a.porta-teatro')")); i++) await p.tecla("Tab");
    assert.ok(await p.js("document.activeElement.matches('a.porta-teatro') && document.activeElement.matches(':focus-visible')"));
    await p.tecla("Enter");
    await p.ate("document.querySelector('h1')?.textContent === 'As Testemunhas do Frio'");
  });
  await caso("atalhos: espaço avança a fala, números mudam de parte, e dá para desligar", async () => {
    const f = await texto(p, ".texto-fala");
    await p.tecla(" ");
    assert.notEqual(await texto(p, ".texto-fala"), f);
    await p.tecla("2");
    assert.equal(await p.js("document.querySelector('.atos [aria-current]').dataset.parte"), "ensaio");
    await p.js("document.querySelector('#aj-atalhos').click()");
    await p.tecla("3");
    assert.equal(await p.js("document.querySelector('.atos [aria-current]').dataset.parte"), "ensaio");
    await p.js("document.querySelector('#aj-atalhos').click()");
    await p.ir(`${RAIZ}#/partitura`, "!!document.querySelector('.sala-partitura')");
    await p.tecla(" ");
    assert.equal(await texto(p, ".tocar"), "Pausar");
    await p.tecla(" ");
    assert.equal(await texto(p, ".tocar"), "Tocar");
    await p.ir(`${RAIZ}#/teatro`, "!!document.querySelector('.sala-teatro')");
  });
  await caso("Teatro, cena 3, só com teclado: cartão e zona", async () => {
    await p.js("[...document.querySelectorAll('.atos button')][2].focus()");
    await p.tecla("Enter");
    for (let i = 0; i < 10 && !(await p.js("document.activeElement.matches('.cartao')")); i++) await p.tecla("Tab");
    await p.tecla("Enter");
    assert.equal(await p.js("document.activeElement.getAttribute('aria-pressed')"), "true");
    for (let i = 0; i < 12 && !(await p.js("document.activeElement.matches('[data-zona=observacao]')")); i++) await p.tecla("Tab");
    await p.tecla("Enter");
    assert.equal(await p.js("document.querySelectorAll('.zona .combina').length"), 1);
    assert.ok(await p.js("document.activeElement.matches('.bandeja .cartao')"), "o foco vai ao próximo cartão");
  });
  await caso("Teatro: a mão de Nair também encosta com Espaço pressionado", async () => {
    await p.js("document.querySelector('[data-parte=ensaio]').click()");
    await p.js("document.querySelector('[data-posto=metal]').focus()");
    const tecla = { key: " ", code: "Space", windowsVirtualKeyCode: 32 };
    await p.cmd("Input.dispatchKeyEvent", { type: "keyDown", ...tecla, text: " " });
    await dormir(1300);
    assert.ok(await p.js("!!document.querySelector('.posto-metal .em-contato')"));
    await p.cmd("Input.dispatchKeyEvent", { type: "keyUp", ...tecla });
    await dormir(100);
    assert.ok(await p.js("!document.querySelector('.em-contato')"));
    assert.match(await texto(p, ".registro"), /Tocar a de metal por [2-5] s/);
    await p.js("document.querySelector('[data-parte=revisao]').click()");
  });
  await caso("arrastar um cartão até uma zona, com mouse real", async () => {
    await p.levar('[data-c="leitura"]', "[data-tipo=medicao]");
    assert.equal(await p.js("document.querySelector('[data-zona=medicao]').closest('.zona').querySelectorAll('.cartao').length"), 1);
  });
  await caso("progresso corrompido não trava a entrada", async () => {
    for (const lixo of ["{quebrado", "[]", '{"salas":{"partitura":{"composicao":[{"t":0,"n":9}]},"danca":{"cena":[{"ab":99,"ba":0}],"ensaiadas":[{"nome":"x"}]},"teatro":{"ev":7,"fala":99}}}']) {
      await p.js(`localStorage.setItem("ciencia-em-cena:v1", ${JSON.stringify(lixo)}), 0`);
      for (const r of ["partitura", "danca", "teatro", "caderno"]) {
        await p.cmd("Page.navigate", { url: "about:blank" });
        await p.ir(`${RAIZ}#/${r}`, "!!document.querySelector('#conteudo h1')");
        const n = await p.js("document.querySelectorAll('.atos button').length");
        for (let i = 0; i < n; i++) await p.js(`document.querySelectorAll('.atos button')[${i}].click()`);
      }
    }
    assert.deepEqual(p.erros, []);
  });
  await caso("trocar de sala depressa não deixa duas cenas nem dois sons", async () => {
    for (const r of ["partitura", "danca", "teatro", "partitura", "danca", "partitura"]) await p.js(`location.hash = "#/${r}", 0`);
    await p.ate("document.querySelector('.sala-partitura')");
    await dormir(400);
    assert.equal(await p.js("document.querySelectorAll('.sala').length"), 1);
    await p.clicar(".atos button", "Escutar");
    const antes = await notas(p);
    await escolherSelect(p, ".controles select", 2);
    await p.clicar(".tocar");
    await p.ate("document.querySelector('.tocar').textContent === 'Tocar'", 14000);
    assert.equal((await notas(p)) - antes, 20);
  });
  await caso("repetir um trecho toca as mesmas notas, sem acumular", async () => {
    await parte(p, "Ler a curva");
    await p.js("document.querySelector('[data-ponta=\"1\"]').focus()");
    await p.tecla("ArrowLeft", 15);
    assert.equal(await p.js("document.activeElement.getAttribute('aria-valuenow')"), "5", "a ponta anda com as setas e mantém o foco");
    await abrirDobra(p, "Mais opções");
    await p.clicar(".controles input[type=checkbox]");
    const n = await notas(p);
    await p.clicar(".tocar"); // 5 s a 2x = 2,5 s, mais 0,9 s de respiro
    await dormir(2500 + 900 + 2500 + 300);
    await p.clicar(".tocar");
    const tocadas = await p.js(`window.__cena.audio.registro.slice(${n})`);
    assert.ok(tocadas.length >= 10 && tocadas.length % 5 === 0, `voltas inteiras: ${tocadas.length} notas`);
    for (let i = 0; i < tocadas.length; i += 5) {
      const volta = tocadas.slice(i, i + 5);
      assert.deepEqual(volta.map((r) => r.timbre).sort(), ["corda", "corda", "corda", "corda", "madeira"]);
      const durou = Math.max(...volta.map((r) => r.em)) - Math.min(...volta.map((r) => r.em));
      assert.ok(Math.abs(durou - 1.875) < 0.12, `uma volta só, sem sobrepor: ${durou}`); // de 1,25 s a 5 s, a 2x
    }
  });
  await p.fechar();
}

try {
  if (!SO || SO === "desktop") await visita("desktop 1440 x 900, mouse e teclado", { largura: 1440, altura: 900 });
  if (!SO || SO === "celular") await visita("celular emulado 390 x 844, toque", { largura: 390, altura: 844, movel: true });
  if (!SO || SO === "teclado") await tecladoETexto();
} finally {
  await chrome.fechar();
  srv.close();
}
console.log(`\n${passou} passaram, ${falhou} falharam`);
process.exit(falhou ? 1 : 0);
