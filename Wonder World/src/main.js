const bootFallback = document.querySelector("#boot-fallback");
const bootStatus = document.querySelector("#boot-status");
const BOOT_MARKER = "atracao-final-boot-pending-v2";
const LAST_ERROR = "atracao-final-last-error-v2";
const query = new URLSearchParams(location.search);
const safeMode = query.get("safe") === "1";
function updateBootStatus(message) {
    if (bootStatus)
        bootStatus.textContent = message;
}
function browserDiagnostic() {
    const canvas = document.createElement("canvas");
    const webgl2 = Boolean(canvas.getContext("webgl2"));
    const webgl1 = Boolean(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
    return [
        `URL: ${location.href}`,
        `Modo seguro: ${safeMode ? "sim" : "não"}`,
        `WebGL 2: ${webgl2 ? "disponível" : "indisponível"}`,
        `WebGL 1: ${webgl1 ? "disponível" : "indisponível"}`,
        `Navegador: ${navigator.userAgent}`
    ].join("\n");
}
function safeModeUrl() {
    const next = new URL(location.href);
    next.searchParams.set("safe", "1");
    return next.toString();
}
let contextTimer = 0;
// Depois que o menu abre, o painel de inicialização sai da página. Erros e avisos
// posteriores precisam trazê-lo de volta, senão o jogo para sem explicação.
function reopenPanel() {
    if (bootFallback && !bootFallback.isConnected)
        document.body.appendChild(bootFallback);
}
function showContextLost() {
    if (!bootFallback)
        return;
    reopenPanel();
    bootFallback.innerHTML = `
    <div class="boot-fallback-panel">
      <div class="boot-fallback-kicker">SINAL INTERROMPIDO</div>
      <h1>ATRAÇÃO FINAL</h1>
      <div class="boot-fallback-spinner" aria-hidden="true"></div>
      <p>A placa de vídeo reiniciou. Recuperando a imagem…</p>
    </div>
  `;
    // O motor costuma se recuperar sozinho em um ou dois segundos.
    window.clearTimeout(contextTimer);
    contextTimer = window.setTimeout(() => showBootstrapError(new Error("O contexto WebGL foi perdido e não voltou. Tente o modo seguro.")), 9000);
}
function showBootstrapError(error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    const stack = error instanceof Error && error.stack ? error.stack : message;
    const report = `${stack}\n\n${browserDiagnostic()}`;
    console.error("ATRAÇÃO FINAL bootstrap failure", error);
    try {
        localStorage.setItem(LAST_ERROR, report);
        localStorage.removeItem(BOOT_MARKER);
    }
    catch {
        // Storage can be unavailable in strict privacy modes; the visible report still works.
    }
    if (!bootFallback)
        return;
    reopenPanel();
    bootFallback.classList.add("boot-fallback-error");
    bootFallback.innerHTML = `
    <div class="boot-fallback-panel">
      <div class="boot-fallback-kicker">FALHA DE INICIALIZAÇÃO</div>
      <h1>ATRAÇÃO FINAL</h1>
      <p>O jogo encontrou um erro antes de abrir o menu.</p>
      <pre>${escapeHtml(report)}</pre>
      <div class="boot-fallback-actions">
        <button id="boot-copy-error" type="button">COPIAR ERRO</button>
        <button id="boot-safe-mode" type="button">ABRIR MODO SEGURO</button>
        <button id="boot-reload" type="button">RECARREGAR</button>
      </div>
    </div>
  `;
    document.querySelector("#boot-reload")?.addEventListener("click", () => location.reload());
    document.querySelector("#boot-safe-mode")?.addEventListener("click", () => location.assign(safeModeUrl()));
    document.querySelector("#boot-copy-error")?.addEventListener("click", () => {
        void navigator.clipboard?.writeText(report);
    });
}
function showPreviousCrashRecovery() {
    if (!bootFallback)
        return;
    const lastError = localStorage.getItem(LAST_ERROR);
    const report = lastError ? escapeHtml(lastError) : escapeHtml(browserDiagnostic());
    bootFallback.innerHTML = `
    <div class="boot-fallback-panel">
      <div class="boot-fallback-kicker">RECUPERAÇÃO DE INICIALIZAÇÃO</div>
      <h1>ATRAÇÃO FINAL</h1>
      <p>A inicialização anterior foi interrompida antes do menu aparecer. Isso costuma indicar falha do WebGL ou do processo gráfico do navegador.</p>
      <pre>${report}</pre>
      <div class="boot-fallback-actions">
        <button id="boot-safe-mode" type="button">INICIAR MODO SEGURO</button>
        <button id="boot-normal-retry" type="button">TENTAR NORMALMENTE</button>
        <button id="boot-copy-error" type="button">COPIAR DIAGNÓSTICO</button>
      </div>
    </div>
  `;
    document.querySelector("#boot-safe-mode")?.addEventListener("click", () => location.assign(safeModeUrl()));
    document.querySelector("#boot-normal-retry")?.addEventListener("click", () => {
        localStorage.removeItem(BOOT_MARKER);
        const next = new URL(location.href);
        next.searchParams.set("retry", Date.now().toString());
        location.assign(next.toString());
    });
    document.querySelector("#boot-copy-error")?.addEventListener("click", () => {
        void navigator.clipboard?.writeText(lastError ?? browserDiagnostic());
    });
}
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character] ?? character);
}
let started = false;
// Com o jogo aberto, um erro isolado não deve derrubar a partida: fica registrado no
// console e no diagnóstico. Na inicialização ele continua aparecendo na tela.
function reportError(error) {
    if (!started) {
        showBootstrapError(error);
        return;
    }
    console.error("ATRAÇÃO FINAL erro durante o jogo", error);
    try {
        localStorage.setItem(LAST_ERROR, error instanceof Error ? error.stack ?? error.message : String(error));
    }
    catch {
        // Sem armazenamento, o console ainda guarda o registro.
    }
}
window.addEventListener("error", (event) => {
    // Aviso inofensivo do navegador quando a janela muda de tamanho.
    if (String(event.message).startsWith("ResizeObserver loop")) return;
    reportError(event.error ?? event.message);
});
window.addEventListener("unhandledrejection", (event) => reportError(event.reason));
const canvas = document.querySelector("#game-canvas");
const uiRoot = document.querySelector("#ui-root");
canvas?.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    showContextLost();
});
canvas?.addEventListener("webglcontextrestored", () => {
    window.clearTimeout(contextTimer);
    // Alguns quadros para o motor reenviar texturas e materiais.
    window.setTimeout(() => bootFallback?.remove(), 600);
});
let interruptedBoot = false;
try {
    const previous = Number(localStorage.getItem(BOOT_MARKER));
    interruptedBoot = Number.isFinite(previous) && Date.now() - previous < 10 * 60 * 1000 && !safeMode && !query.has("retry");
}
catch {
    interruptedBoot = false;
}
if (interruptedBoot) {
    showPreviousCrashRecovery();
}
else if (!canvas || !uiRoot) {
    showBootstrapError(new Error("Os elementos principais do jogo não foram encontrados no HTML."));
}
else {
    try {
        localStorage.setItem(BOOT_MARKER, String(Date.now()));
    }
    catch {
        // Continue even if storage is unavailable.
    }
    updateBootStatus(safeMode ? "Iniciando em modo seguro…" : "Carregando o motor 3D…");
    void import("./core/Game.js")
        .then(async ({ Game }) => {
        updateBootStatus("Inicializando o Wonder World…");
        const game = new Game(canvas, uiRoot);
        await game.initialize();
        try {
            localStorage.removeItem(BOOT_MARKER);
            localStorage.removeItem(LAST_ERROR);
        }
        catch {
            // No-op.
        }
        started = true;
        bootFallback?.remove();
    })
        .catch(showBootstrapError);
}
