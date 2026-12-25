/* Menu: duas portas vivas. À esquerda, a mesma pintura troca de luz. À direita, a rosácea calculada em tempo real. */
(function () {
  'use strict';
  const pedido = new URLSearchParams(location.search);
  if (pedido.has('pular') || pedido.has('luz')) { location.replace('atelie.html' + location.search); return; } // endereços antigos do ateliê
  const $ = (id) => document.getElementById(id), corpo = document.body, CHAVE = 'a-cor-que-nao-existe.movimento', { Otica: O, Palco } = globalThis;
  const sistema = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let salvo = null; try { salvo = localStorage.getItem(CHAVE); } catch (_) { /* sem armazenamento */ }
  $('reduzido').checked = salvo ? salvo === 'nao' : sistema; $('aviso').hidden = !sistema || !!salvo;
  const parado = () => $('reduzido').checked;
  function mudou() { try { localStorage.setItem(CHAVE, parado() ? 'nao' : 'sim'); } catch (_) { /* idem */ } corpo.classList.toggle('reduzido', parado()); $('aviso').hidden = true; pedir(); }
  corpo.classList.toggle('reduzido', parado());
  $('reduzido').addEventListener('change', mudou); $('ligar').addEventListener('click', () => { $('reduzido').checked = false; mudou(); });

  /* esquerda: cada luz varre o papel por cima da anterior */
  const LUZES = ['azul', 'quente', 'verde', 'referencia'], cena = $('cena-pintura'); let n = 0;
  async function trocarLuz() {
    if (!parado() && !document.hidden) {
      const i = new Image(); i.alt = ''; i.src = `assets/papoula-${LUZES[n++ % LUZES.length]}.jpg`;
      try { await i.decode(); if (!parado()) { i.className = 'varre'; cena.append(i);
        i.addEventListener('animationend', () => { i.className = ''; while (cena.firstElementChild !== i) cena.firstElementChild.remove(); }, { once: true }); } } catch (_) { /* imagem indisponível: fica a anterior */ }
    }
    setTimeout(trocarLuz, 5200);
  }
  setTimeout(trocarLuz, 3600);

  /* direita */
  const palco = new Palco($('luz'), $('vidro')); palco.aoVoltar = () => pedir();
  const faixas = O.faixas(84, undefined, true), base = O.rosacea(800, 400, 1.1); let t = 0, frente = -1500, ultimo = 0, rodando = false, sujo = true;
  function tracar() {
    palco.limpar(); const corpos = base.prismas.map((p, i) => ({ pts: O.triangulo(p.x, p.y, p.r, p.ang + (parado() ? 0 : Math.sin(t * 0.23 + i * 1.9) * 0.006)), material: 'flint' })), faces = O.brilhoNasFaces();
    for (const f of faixas) O.tracar({ corpos, feixe: base.feixe, minimo: 0.02, reflexo: 0 }, f.l, (ax, ay, bx, by, cx, cy, dx, dy, sa, sb, o0, o1, d0, d1) => { palco.fita(ax, ay, bx, by, cx, cy, dx, dy, sa, sb, o0 - 1500, o1 - 1500, d0, d1, f.cor); faces.juntar((ax + bx) / 2, (ay + by) / 2, o0 - 1500, d0, f.cor); });
    faces.acender(palco, base.feixe.larg); return corpos;
  }
  function pedir() { sujo = true; if (!rodando && !document.hidden) { rodando = true; ultimo = performance.now(); requestAnimationFrame(laco); } }
  function laco(agora) {
    if (document.hidden) { rodando = false; return; }
    if (agora - ultimo < 1500) palco.ritmo(agora - ultimo);
    const dt = Math.max(0, Math.min(60, agora - ultimo)) / 1000; ultimo = agora; sujo = false; if (!parado()) t += dt;
    frente = parado() ? 1e6 : t < 1.6 ? -1500 : Math.min(1e6, Math.max(frente, -700) + dt * (frente > 4200 ? 1e6 : 1050));
    const corpos = tracar(); palco.cam = { x: 800, y: innerHeight > innerWidth ? 560 : 455, e: Math.min(palco.L / 980, palco.A / 900) * 1.08, w: 0 };
    Object.assign(palco.uni, { tempo: t, frente, pulso: parado() ? 0 : 0.6, nevoa: 0.85, perfil: 3.2, ganho: 3.6, expo: 2.3 }); palco.desenhar();
    const g = palco.g2, k = palco.dv; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, palco.L, palco.A);
    for (const c of corpos) { const p = c.pts.map((q) => palco.tela(...q)); g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.fillStyle = 'rgb(255 255 255 / .05)'; g.fill(); g.strokeStyle = 'rgb(255 255 255 / .6)'; g.lineWidth = 1.4; g.stroke(); }
    if (!parado() || sujo) requestAnimationFrame(laco); else rodando = false;
  }
  new ResizeObserver(() => { palco.medir(); pedir(); }).observe($('luz')); palco.medir(); pedir();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });

  for (const a of document.querySelectorAll('.porta')) a.addEventListener('click', (e) => { if (parado() || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return; e.preventDefault(); corpo.classList.add('saindo'); setTimeout(() => { if (globalThis.CentralPwaNav) globalThis.CentralPwaNav.navigate(a.href); else location.assign(a.href); }, 680); });
  addEventListener('pageshow', (e) => { if (e.persisted) corpo.classList.remove('saindo'); });
  globalThis.Menu = { palco, get frente() { return frente; } };
})();
