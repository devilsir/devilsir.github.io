// Progresso e preferências, só neste navegador. Sem conta, sem envio de dados.

const CHAVE = "ciencia-em-cena:v1";
export const SALAS = ["partitura", "danca", "teatro"];

const vazio = () => ({
  pref: { guiado: false, movimento: "sistema", volume: 0.7, mudo: false, atalhos: true, ultima: null },
  salas: { partitura: {}, danca: {}, teatro: {} },
  epilogo: {},
});

const objeto = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

function carregar() {
  const base = vazio();
  try {
    const lido = objeto(JSON.parse(localStorage.getItem(CHAVE) ?? "{}"));
    Object.assign(base.pref, objeto(lido.pref));
    for (const k of SALAS) base.salas[k] = objeto(objeto(lido.salas)[k]);
    base.epilogo = objeto(lido.epilogo);
    const v = Number(base.pref.volume);
    base.pref.volume = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.7;
  } catch { /* dado ilegível: começa do zero, sem travar a visita */ }
  return base;
}

let estado = carregar();
export let guardaFunciona = true;

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
    guardaFunciona = true;
  } catch {
    guardaFunciona = false; // modo privado ou armazenamento cheio: segue em memória
  }
}

export const pref = () => estado.pref;
export function definirPref(mudancas) {
  Object.assign(estado.pref, mudancas);
  salvar();
}

/** Acesso ao estado de uma sala (ou do epílogo), isolado das demais. */
export function gaveta(nome) {
  const ler = () => (nome === "epilogo" ? estado.epilogo : estado.salas[nome]);
  return {
    ler,
    gravar(mudancas) {
      const atual = ler();
      if (!atual.iniciada) atual.iniciada = true;
      Object.assign(atual, mudancas);
      salvar();
    },
    reiniciar() {
      if (nome === "epilogo") estado.epilogo = {};
      else estado.salas[nome] = {};
      salvar();
    },
  };
}

export const situacao = (sala) => {
  const e = estado.salas[sala];
  return e.concluida ? "concluida" : e.iniciada ? "andamento" : "nova";
};
/** Quantas partes da sala a pessoa já completou. */
export const partesFeitas = (sala) => {
  const c = estado.salas[sala].completas;
  return Array.isArray(c) ? new Set(c).size : 0;
};
export const todasConcluidas = () => SALAS.every((k) => estado.salas[k].concluida);

export function apagarTudo() {
  const p = estado.pref;
  estado = vazio();
  estado.pref = p;
  salvar();
}
