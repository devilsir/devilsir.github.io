/*
 * O balão de conversa. Mostra uma coisa por vez: apresentação, tema, projeto.
 */
(function () {
  "use strict";

  const APRESENTACAO = "Olá, eu sou o Lucas. Trabalho com Blender, R, Python, JavaScript, Lua, JASS e IA. O que você quer ver?";

  function criar() {
    const caixa = document.getElementById("balao");
    const fala = document.getElementById("fala"), falaViva = document.getElementById("falaViva");
    const temas = document.getElementById("temas"), vitrine = document.getElementById("vitrine");
    const capa = document.getElementById("capa"), nome = document.getElementById("nomeProjeto"), texto = document.getElementById("textoProjeto");
    const abrirProjeto = document.getElementById("abrirProjeto"), contagem = document.getElementById("contagem");
    const anterior = document.getElementById("anterior"), proximo = document.getElementById("proximo");
    const voltar = document.getElementById("voltar"), fechar = document.getElementById("fechar"), rabicho = document.getElementById("rabicho");
    const dados = window.SOBRE_PROJETOS || [];
    const PASTA = "assets/capas/";

    let aberto = false, tema = null, indice = 0, digitando = 0, origem = null;

    const api = {
      aoMudar: () => {}, aoFalar: () => {},
      get aberto() { return aberto; },
      get altura() { return caixa.offsetHeight; },
      abrir, fechar: fecharBalao, mirar
    };

    function dizer(frase) {
      clearInterval(digitando);
      falaViva.textContent = frase;
      const calmo = document.documentElement.classList.contains("calmo");
      api.aoFalar(Math.min(4.2, 0.5 + frase.length * 0.032));
      // o texto inteiro já ocupa o espaço; só a parte dita fica visível, sem empurrar o resto
      const dito = document.createElement("span"), resto = document.createElement("span");
      resto.className = "por-dizer";
      fala.replaceChildren(dito, resto);
      if (calmo) { dito.textContent = frase; return; }
      const inicio = performance.now();
      const passo = () => {
        const n = Math.min(frase.length, Math.floor((performance.now() - inicio) / 26));
        dito.textContent = frase.slice(0, n);
        resto.textContent = frase.slice(n);
        if (n >= frase.length) clearInterval(digitando);
      };
      digitando = setInterval(passo, 30);
      passo();
    }

    function mostrarTemas(focar) {
      const de = tema;
      tema = null;
      caixa.dataset.etapa = "temas";
      vitrine.hidden = true; voltar.hidden = true; temas.hidden = false;
      dizer(APRESENTACAO);
      if (aberto) api.aoMudar(true);
      if (focar) (de === null ? temas.querySelector("button") : temas.children[de].querySelector("button")).focus({ preventScroll: true });
    }

    function mostrarTema(i) {
      tema = i; indice = 0;
      caixa.dataset.etapa = "projeto";
      temas.hidden = true; vitrine.hidden = false; voltar.hidden = false;
      dizer(dados[i].fala);
      mostrarProjeto(0);
      api.aoMudar(true);
      proximo.focus({ preventScroll: true });
    }

    function mostrarProjeto(sentido) {
      const itens = dados[tema].itens, p = itens[indice];
      nome.textContent = p.nome;
      texto.textContent = p.texto;
      contagem.textContent = `${indice + 1} de ${itens.length}`;
      abrirProjeto.href = p.link;
      abrirProjeto.setAttribute("aria-label", `Abrir ${p.nome} em nova aba`);
      const img = new Image();
      img.alt = ""; img.width = 720; img.height = 405; img.decoding = "async";
      img.src = PASTA + p.capa;
      img.className = sentido > 0 ? "vem-direita" : sentido < 0 ? "vem-esquerda" : "vem";
      img.onerror = () => capa.classList.add("vazia");
      capa.classList.remove("vazia");
      capa.replaceChildren(img);
      capa.href = p.link;
      // adianta a próxima capa
      new Image().src = PASTA + itens[(indice + 1) % itens.length].capa;
    }

    function andar(n) {
      if (tema === null) return;
      const total = dados[tema].itens.length;
      indice = (indice + n + total) % total;
      mostrarProjeto(n);
    }

    function abrir(de) {
      if (aberto) return;
      aberto = true; origem = de || document.activeElement;
      caixa.inert = false;
      caixa.classList.add("aberto");
      mostrarTemas(false);
      caixa.focus({ preventScroll: true });
    }
    function fecharBalao() {
      if (!aberto) return;
      aberto = false;
      clearInterval(digitando);
      caixa.inert = true;
      caixa.classList.remove("aberto");
      api.aoMudar(false);
      if (origem && origem.focus) origem.focus({ preventScroll: true });
    }

    // posiciona o rabicho na borda do balão que está virada para a boca
    function mirar(x, y) {
      const r = caixa.getBoundingClientRect(), deitado = innerWidth > innerHeight;
      if (deitado) {
        const t = Math.max(78, Math.min(r.height - 44, y - r.top));
        rabicho.style.transform = `translate(-43px, ${t - 41}px)`;
      } else {
        const t = Math.max(60, Math.min(r.width - 60, x - r.left));
        rabicho.style.transform = `translate(${t - 7}px, -47px) rotate(90deg)`;
      }
    }

    dados.forEach((d, i) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button";
      const t = document.createElement("span"), n = document.createElement("small"), mini = new Image();
      t.textContent = d.tema;
      n.textContent = `${d.itens.length} projetos`;
      mini.alt = ""; mini.loading = "lazy"; mini.width = 96; mini.height = 54; mini.src = PASTA + d.itens[0].capa;
      b.append(t, " ", n, mini);
      b.addEventListener("click", () => mostrarTema(i));
      li.append(b);
      temas.append(li);
    });

    voltar.addEventListener("click", () => mostrarTemas(true));
    fechar.addEventListener("click", fecharBalao);
    anterior.addEventListener("click", () => andar(-1));
    proximo.addEventListener("click", () => andar(1));
    document.addEventListener("keydown", (e) => {
      if (!aberto || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") { e.preventDefault(); tema === null ? fecharBalao() : mostrarTemas(true); }
      else if (tema !== null && e.key === "ArrowRight") { e.preventDefault(); andar(1); }
      else if (tema !== null && e.key === "ArrowLeft") { e.preventDefault(); andar(-1); }
    });

    // deslizar o dedo sobre a vitrine
    let toqueX = null, toqueY = 0, deslizou = false;
    vitrine.addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; toqueY = e.touches[0].clientY; deslizou = false; }, { passive: true });
    vitrine.addEventListener("touchend", (e) => {
      if (toqueX === null) return;
      const dx = e.changedTouches[0].clientX - toqueX, dy = e.changedTouches[0].clientY - toqueY;
      toqueX = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.6) { deslizou = true; andar(dx < 0 ? 1 : -1); setTimeout(() => { deslizou = false; }, 350); }
    }, { passive: true });
    vitrine.addEventListener("click", (e) => { if (deslizou) { e.preventDefault(); e.stopPropagation(); } }, true);

    caixa.inert = true;
    return api;
  }

  window.Balao = { criar };
})();
