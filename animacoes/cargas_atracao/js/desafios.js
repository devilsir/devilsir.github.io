/* Desafios: arme as cargas, lance q e chegue ao alvo. */
(function (raiz) {
  'use strict';
  const App = raiz.App, { caps, lista, montar, soltar, LIMITE } = raiz.Fases, { Mesa, RAIO } = raiz.Fisica, Som = raiz.Som, { painel, tela } = App.el;
  const EST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.200 2.650 5.500 6 .8-4.400 4.200 1.100 6L12 16.800l-5.350 2.900 1.100-6-4.400-4.200 6-.8z"/></svg>'.replace(/(\.\d)00/g, '$1').replace(/(\.\d\d)0/g, '$1');
  const bits = n => App.dados.fases[n] | 0, conta = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), PEGA = 4.2, TENTA = 3;

  const D = App.modos.desafios = {
    f: null,
    entrar(n) { n ? D.abrir(n) : D.mapa(); },
    sair() { D.f = null; },

    mapa() {
      D.f = null; App.rodando = false; App.sel = null; App.antes = null; App.soltarPeca(); App.tweens.length = 0; App.mesa.limpar(); App.cena.esquecer(); App.e = { camadas: {} };
      App.mesa.por('carga', { x: 3, y: 57, q: 3 }); App.mesa.por('carga', { x: 97, y: 3, q: -3 }); App.mesa.calcular().forcas();
      const tot = lista.reduce((s, f) => s + conta(bits(f.n)), 0), prox = lista.find(f => !(bits(f.n) & 1)); tela.hidden = false;
      App.html(tela, caps.map(([t, d], c) => `<section class="cap"><div><h3>${t}</h3><p>${d}</p></div><ol>${lista.slice(c * 5, c * 5 + 5).map(f => { const b = bits(f.n); return `<li><button type="button" class="fase ${b & 1 ? 'feita' : ''} ${f === prox ? 'proxima' : ''}" data-n="${f.n}" aria-label="Desafio ${f.n}, ${f.t}, ${conta(b)} de 3 estrelas">${f.n}<span aria-hidden="true">${[1, 2, 4].map(k => `<i class="${b & k ? 'on' : ''}"></i>`).join('')}</span></button></li>`; }).join('')}</ol></section>`).join(''));
      tela.scrollTop = 0; tela.onclick = ev => { const b = ev.target.closest('[data-n]'); if (b) { Som.toca('botao'); D.abrir(+b.dataset.n); } };
      App.html(painel, `<h2 class="surge">Leve q até o alvo</h2><p>Você não empurra q. Você coloca as cargas, solta e deixa a força elétrica trabalhar.</p><p class="menor">${tot ? `${tot} de ${lista.length * 3} estrelas` : 'Todos os desafios estão abertos. Comece por onde quiser.'}</p>${prox ? `<button type="button" class="bt ouro" data-d="abrir" data-n="${prox.n}">${tot ? 'Continuar' : 'Começar'}</button>` : ''}`);
      App.redoca(); App.remedir();
    },

    abrir(n) {
      const f = D.f = lista[n - 1]; D.lancou = 0; D.dica = false; D.fase = 'plano'; D.cent = false; D.previa = null; D.chP = ''; D.novas = 0; tela.hidden = true;
      App.soltarPeca(); App.sel = null; App.rodando = false; App.antes = null; App.historia.length = 0; App.tweens.length = 0; App.cena.esquecer();
      App.e = { camadas: { forcas: 'q' }, alvo: { x: f.alvo[0], y: f.alvo[1], r: f.alvo[2], cap: 0 }, centelha: f.centelha ? { x: f.centelha[0], y: f.centelha[1], o: 1 } : null };
      D.q = montar(App.mesa, f); App.ritmo = .6; D.mostraArea(); D.pintar(); App.redoca(); App.remedir();
    },
    mostraArea() { const f = D.f, a = f.area, tudo = a[2] > 90 && a[3] > 50; App.e.area = D.fase === 'plano' && !tudo && (D.sobram().length || App.mesa.corpos.some(c => !c.fixo)) ? { x: a[0], y: a[1], w: a[2], h: a[3] } : null; },

    /* peças que ainda estão na doca */
    sobram() { const u = App.mesa.corpos.filter(c => c.dono === 'voce'); const r = D.f.pecas.slice(); for (const c of u) { const i = r.indexOf(c.tipo === 'metal' ? 'metal' : c.q); if (i >= 0) r.splice(i, 1); } return r; },
    metas() { return [['Chegar ao alvo', 'q parada no círculo'], [D.f.centelha ? 'Pegar a centelha' : 'Sem abrir a dica'], [`Em até ${TENTA} lançamentos`]]; },
    pintar() {
      const f = D.f, b = bits(f.n), fim = D.fase === 'fim';
      App.html(painel, `<div class="conta-exp"><button type="button" class="lista" data-d="mapa"><svg viewBox="0 0 24 24" aria-hidden="true" style="margin-right:4px"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>Todos os desafios</button></div>
        <h2 class="surge">${f.n}. ${f.t}</h2>${fim ? `<p class="feito-t surge">${D.novas & 1 ? 'Você conseguiu.' : 'Conseguiu de novo.'}</p>` : `<p>${f.d}</p>`}
        <ul class="estrelas">${D.metas().map((m, i) => `<li class="${b & 1 << i && !(fim && D.novas & 1 << i) ? 'on' : ''}" data-e="${i}">${EST}${m[f.pare && i === 0 ? 1 : 0]}</li>`).join('')}</ul>
        ${fim ? `<div class="fila">${f.n < lista.length ? `<button type="button" class="bt ouro surge" data-d="abrir" data-n="${f.n + 1}">Próximo</button>` : '<button type="button" class="bt ouro surge" data-d="mapa">Ver todos</button>'}<button type="button" class="bt linha" data-d="abrir" data-n="${f.n}">Repetir</button></div>` : D.dica ? `<p class="dica surge">${f.dica}</p>` : '<button type="button" class="bt texto" data-d="dica">Ver dica</button>'}`);
    },

    area: () => ({ x: D.f.area[0], y: D.f.area[1], w: D.f.area[2], h: D.f.area[3] }),
    proibido: c => D.f && !D.f.pare && c.tipo !== 'q' ? { x: D.f.alvo[0], y: D.f.alvo[1], r: D.f.alvo[2] + c.R + .3 } : null,
    podePegar: c => !!D.f && D.fase === 'plano' && !c.fixo,
    podeMover: c => D.fase === 'plano' && !c.fixo,
    podeTirar: c => D.fase === 'plano' && c.dono === 'voce',
    aoMudar() { if (D.f) { D.q = App.mesa.corpos.find(c => c.tipo === 'q'); if (D.q) D.q.v0 = [D.f.q[3] || 0, D.f.q[4] || 0]; D.mostraArea(); } },

    chaveDoca: () => D.f ? `${D.f.n}${D.fase}${D.sobram().join()}` : 'mapa',
    doca() {
      if (!D.f || D.fase === 'fim') return ''; const c = App.sel, voa = D.fase === 'voo';
      const lanca = `<button type="button" class="bt ouro" data-a="soltar">${voa ? 'Parar' : 'Lançar'}</button>`;
      if (voa) return lanca;
      const resto = c ? App.inspetor(c, { fixaCarga: true, semFixar: true, semTirar: c.dono !== 'voce' }) : D.sobram().map(p => p === 'metal' ? `<button type="button" class="peca" data-pc="metal">${App.ret('metal', 'aluminio', 0)}Neutra</button>` : `<button type="button" class="peca" data-pc="${p}">${App.ret('carga', '', p)}${App.fQ(p, p % 1 ? 1 : 0)}</button>`).join('');
      return resto + (resto ? '<span class="risco"></span>' : '') + lanca + `<button type="button" class="bt linha" data-a="voltar">Recomeçar</button>`;
    },
    ligarDoca(d) { for (const b of d.querySelectorAll('[data-pc]')) { const p = b.dataset.pc; App.tirarDaDoca(b, (x, y, solto) => { const c = App.naVaga(p === 'metal' ? 'metal' : 'carga', { q: p === 'metal' ? 0 : +p, preso: true, dono: 'voce' }, x, y, solto, D.area()); return c; }); } },
    acoes: {
      soltar() { if (!D.f || D.fase === 'fim') return; if (D.fase === 'voo') { D.volta('', 0); return; } D.lancar(); },
      voltar() { if (D.f && D.fase !== 'fim') { const l = D.lancou, d = D.dica; Som.toca('tirar'); D.abrir(D.f.n); D.lancou = l; D.dica = d; if (d) D.pintar(); } }
    },

    lancar() {
      if (App.pega) return; const f = D.f; App.tweens.length = 0; D.plano = App.mesa.guardar(); D.fase = 'voo'; D.lancou++; D.perto = 1e9; D.cent = false; D.trilha = [[D.q.x, D.q.y]]; D.dentro = 0;
      App.escolher(null); App.e.fantasma = null; App.e.previa = null; App.mesa.t = 0; App.ritmo = .6; soltar(App.mesa, D.q); App.rodando = true; D.mostraArea(); Som.toca('lancar'); App.doca();
    },
    volta(msg, espera = .7) {
      App.rodando = false; D.fase = 'volta'; App.e.fantasma = D.trilha.length > 2 ? D.trilha.map((p, i) => [p[0], p[1], .35 + .65 * i / D.trilha.length]) : null; if (msg) { App.avisar(msg, 3200); Som.toca('erro'); }
      D.tVolta = espera; App.doca();
    },
    quadro(dt) {
      const f = D.f; if (!f) return; const q = D.q, m = App.mesa, e = App.e;
      if (e.centelha) e.centelha.o += ((D.cent ? 0 : 1) - e.centelha.o) * Math.min(1, dt * 12);
      if (D.fase === 'fim') { e.alvo.cap = Math.min(1, e.alvo.cap + dt * 1.3); return; }
      if (D.fase === 'volta') { if ((D.tVolta -= dt) <= 0) { D.fase = 'plano'; App.repor(D.plano); D.mostraArea(); App.redoca(); } return; }
      if (D.fase === 'plano') { D.prever(); return; }
      const [ax, ay, ar] = f.alvo, d = Math.hypot(q.x - ax, q.y - ay), v = Math.hypot(q.vx, q.vy), u = D.trilha[D.trilha.length - 1];
      App.ritmo = .6 + Math.min(1, Math.max(0, m.t - 2.2) * .35);        // voo comprido: o tempo acelera
      D.perto = Math.min(D.perto, d); if (Math.hypot(q.x - u[0], q.y - u[1]) > .8) D.trilha.push([q.x, q.y]);
      if (e.centelha && !D.cent && Math.hypot(q.x - e.centelha.x, q.y - e.centelha.y) < PEGA) { D.cent = true; App.cena.estouro(e.centelha.x, e.centelha.y, 22, [1, .82, .45], 30); App.cena.onda(e.centelha.x, e.centelha.y, .8); Som.toca('centelha'); }
      if (f.pare) { if (d > ar) { D.volta('q saiu do círculo. As forças não se cancelaram.'); return; } e.alvo.cap = 0; if (m.t >= f.pare) D.vencer(); return; }
      if (d < ar) { D.vencer(); return; }
      const grudou = m.t > .4 && v < 1.5 && m.corpos.some(c => c !== q && Math.hypot(c.x - q.x, c.y - q.y) < c.R + q.R + .4), longe = `Passou a ${App.br(Math.max(1, D.perto - ar), 0)} cm do alvo.`;
      if (grudou) D.volta(D.perto < 14 ? longe : 'q grudou e parou.'); else if (m.t > LIMITE || (m.t > 1.2 && v < .6)) D.volta(D.perto < 18 ? longe : 'q parou no caminho.');
    },
    vencer() {
      const f = D.f, ganhou = 1 | (f.centelha ? (D.cent ? 2 : 0) : (D.dica ? 0 : 2)) | (D.lancou <= TENTA ? 4 : 0), antes = bits(f.n);
      App.rodando = false; D.fase = 'fim'; D.novas = ganhou & ~antes; App.dados.fases[f.n] = antes | ganhou; App.gravar(); App.e.alvo.cap = .01; App.e.area = null; App.e.camadas = {};
      const [ax, ay] = f.alvo; App.levar(D.q, ax, ay, .35); D.q.vx = D.q.vy = 0; App.cena.estouro(ax, ay, 46, [1, .76, .40], 44); App.cena.estouro(ax, ay, 14, [1, .95, .8], 20); App.cena.onda(ax, ay, 1.3); Som.toca('vitoria');
      D.pintar(); App.redoca(); let k = 0;
      [0, 1, 2].forEach(i => { if (!(D.novas & 1 << i)) return; setTimeout(() => { if (D.fase !== 'fim' || D.f !== f) return; painel.querySelector(`[data-e="${i}"]`)?.classList.add('on'); Som.toca('estrela', i); }, 420 + 260 * k++); });
    },

    /* Começo do caminho, calculado com a mesma física. O resto é com o jogador. */
    prever() {
      const f = D.f; if (f.pare) return; const m = App.mesa, ch = m.corpos.map(c => `${c.x.toFixed(2)},${c.y.toFixed(2)},${c.q.toFixed(2)},${c.terra}`).join('|');
      if (ch === D.chP) return; D.chP = ch; const c = D.sim || (D.sim = new Mesa()); c.materiais = m.materiais; c.repor(m.guardar()); c.arrasto = m.arrasto;
      const q = c.corpos.find(b => b.tipo === 'q'); q.v0 = D.q.v0; soltar(c, q); const p = []; let ux = q.x, uy = q.y, s = 0;
      for (let i = 0; i < 260 && p.length < 15; i++) { c.passo(1 / 120); const d = Math.hypot(q.x - ux, q.y - uy); if ((s += d) >= 1.7) { p.push([q.x, q.y]); s = 0; } ux = q.x; uy = q.y; }
      App.e.previa = p.length > 2 ? p : null;
    },
    rotular() { if (D.f && D.fase !== 'fim' && D.fase !== 'volta') { if (D.f.pare) App.valores(); else for (const c of App.mesa.corpos) if (Math.abs(c.q) > .04 && c.tipo !== 'q') App.rotulo(c.x, c.y, App.fQ(c.q), 'q', 0, c.R * App.cena.escala + 14); } },
    aoTecla(ev, emBotao) { if (ev.key === 'Escape' && D.f && !App.sel) { D.mapa(); return true; } if (ev.key === 'Enter' && D.fase === 'fim' && D.f && !emBotao && D.f.n < lista.length) { D.abrir(D.f.n + 1); return true; } return false; }
  };
  painel.addEventListener('click', ev => {
    const b = ev.target.closest('[data-d]'); if (!b || App.modo !== D) return; Som.toca('botao');
    if (b.dataset.d === 'mapa') D.mapa(); else if (b.dataset.d === 'abrir') D.abrir(+b.dataset.n); else { D.dica = true; D.pintar(); }
  });
})(window);
