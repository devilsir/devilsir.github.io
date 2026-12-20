export const modes = {
  visual: "Somente imagem",
  audio: "Somente áudio",
  both: "Comparar",
};
export const vocabulary = {
  pt: ["pato", "bato", "mato"],
  en: ["pat", "bat", "mat"],
};
export const languages =
  '<option value="pt">Português (Brasil)</option><option value="en">English</option>';
export function exercise(id) {
  if (["blocked", "angle", "blur"].includes(id)) id = "pt0";
  if (!/^(pt|en)[0-3]$/.test(id)) return "";
  const lang = id.slice(0, 2),
    i = Number(id[2]);
  return i === 3
    ? lang === "pt"
      ? "A janela ficou aberta."
      : "The window is still open."
    : vocabulary[lang][i];
}
export const unavailable =
  "Leitura labial automática ainda não validada. Transcrição automática por áudio desativada em ambos os idiomas.";
export const indeterminate = "[trecho indeterminado]";
