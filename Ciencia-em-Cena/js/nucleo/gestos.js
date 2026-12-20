// Gestos diretos no palco: arrastar e segurar, com mouse, caneta ou dedo.
// O toque simples continua sendo o "click" do navegador, que também vale para teclado.

const MINIMO = 6; // px até um toque virar arraste

/**
 * Arrasta a partir de `el`.
 * espera: em tela de toque, segura este tempo (ms) antes de pegar. Assim a página ainda rola
 *   quando o dedo só passa por cima. 0 = pega no primeiro movimento.
 * aoPegar(ev) pode devolver false para recusar o gesto. Os demais recebem { x, y, dx, dy, alvo }.
 */
export function arrastar(el, { espera = 0, aoPegar, aoMover, aoSoltar }) {
  let vivo = null;
  // só um ouvinte não passivo consegue segurar a rolagem depois que o dedo pegou o objeto
  el.addEventListener("touchmove", (e) => { if (vivo?.pegou && e.cancelable) e.preventDefault(); }, { passive: false });

  el.addEventListener("dragstart", (e) => e.preventDefault()); // texto selecionado não pode roubar o gesto

  el.addEventListener("pointerdown", (ini) => {
    if (vivo || (ini.pointerType === "mouse" && ini.button !== 0)) return;
    const g = (vivo = { pegou: false, id: ini.pointerId });
    const segura = espera > 0 && ini.pointerType === "touch";
    let relogio = 0;
    const onde = (e) => ({ x: e.clientX, y: e.clientY, dx: e.clientX - ini.clientX, dy: e.clientY - ini.clientY });
    const pegar = () => {
      if (aoPegar?.(ini) === false) { fim(); return; }
      g.pegou = true;
      getSelection()?.removeAllRanges();
    };
    const mover = (e) => {
      if (e.pointerId !== g.id) return;
      const d = onde(e);
      const andou = Math.hypot(d.dx, d.dy);
      if (andou >= MINIMO) g.andou = true;
      if (!g.pegou) {
        if (segura) { if (andou > 10) fim(); return; }
        if (andou < MINIMO) return;
        pegar();
        if (!g.pegou) return;
      }
      aoMover?.(d);
    };
    const soltar = (e) => {
      if (e.pointerId !== g.id) return;
      const pegou = g.pegou;
      fim();
      if (!pegou) return;
      // um toque demorado, sem sair do lugar, ainda é um toque: larga o objeto e deixa o clique passar
      if (g.andou) engolirClique();
      aoSoltar?.(onde(e), e.type === "pointercancel" || !g.andou);
    };
    function fim() {
      clearTimeout(relogio);
      vivo = null;
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    }
    if (segura) relogio = setTimeout(() => { pegar(); if (g.pegou) aoMover?.(onde(ini)); }, espera);
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  });
}

/**
 * Para objetos que são redesenhados enquanto o dedo os puxa: segura a rolagem no próprio alvo
 * do toque, que continua recebendo os eventos mesmo depois de sair da página.
 */
export function segurarRolagem(ev) {
  ev.target.addEventListener("touchmove", (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
}

/** Soltar um arraste também gera um clique; ele não pode valer como toque. */
function engolirClique() {
  const parar = (e) => { e.stopPropagation(); e.preventDefault(); };
  window.addEventListener("click", parar, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", parar, true), 80);
}

/**
 * Segurar um botão: com o ponteiro, ou com Espaço e Enter.
 * aoComecar() pode devolver false. aoLargar(cancelado) vem uma vez por gesto.
 */
export function segurar(botao, { aoComecar, aoLargar }) {
  let ativo = false;
  const comecar = () => { if (!ativo) ativo = aoComecar() !== false; };
  const largar = (cancelado) => { if (ativo) { ativo = false; aoLargar(cancelado); } };
  botao.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    comecar();
    if (!ativo) return;
    const fim = (f) => {
      if (f.pointerId !== e.pointerId) return;
      window.removeEventListener("pointerup", fim);
      window.removeEventListener("pointercancel", fim);
      largar(f.type === "pointercancel");
    };
    window.addEventListener("pointerup", fim);
    window.addEventListener("pointercancel", fim);
  });
  botao.addEventListener("keydown", (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    if (!e.repeat) comecar();
    if (ativo) e.preventDefault();
  });
  botao.addEventListener("keyup", (e) => { if (ativo && (e.key === " " || e.key === "Enter")) { e.preventDefault(); largar(false); } });
  botao.addEventListener("blur", () => largar(false));
  botao.addEventListener("contextmenu", (e) => e.preventDefault()); // o toque longo é do app
  return { esquecer() { ativo = false; } };
}
